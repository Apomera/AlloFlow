import { Blob } from 'node:buffer';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const root = resolve(import.meta.dirname, '..');
const page = readFileSync(resolve(root, 'desktop/web-app/public/pae-library.html'), 'utf8');
const data = JSON.parse(page.match(/<script id="pae-bank" type="application\/json">(.*?)<\/script>/)[1]);
const scriptBody = page.match(/<script>([\s\S]*?)<\/script>\s*<\/body>/)[1];
const sha256 = (bytes, enc = 'hex') => createHash('sha256').update(bytes).digest(enc);
const sessions = [];

function openWaveB({ scores, beforeParse, html = page, url = 'http://localhost/pae-library.html' } = {}) {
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
  it('preserves strict CSP SHA-256, zero storage/network/eval/URL invariants, 16-lang Wave B i18n, and 237 total studio audio IDs', () => {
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
    expect(/\beval\s*\(|\bFunction\s*\(/.test(scriptBody)).toBe(false);
    expect(/https?:\/\//i.test(scriptBody)).toBe(false);

    // 16 PAE languages have all >=97 keys including Wave B UI strings
    expect(data.i18n.order).toHaveLength(16);
    expect(Object.keys(data.i18n.languages.en.strings).length).toBeGreaterThanOrEqual(97);
    for (const code of data.i18n.order) {
      expect(data.i18n.languages[code].strings.prelitTitle.length).toBeGreaterThan(3);
      expect(data.i18n.languages[code].strings.diagnosticTitle.length).toBeGreaterThan(3);
      expect(data.i18n.languages[code].strings.tvmTitle.length).toBeGreaterThan(3);
      expect(data.i18n.languages[code].strings.playlistTitle.length).toBeGreaterThan(3);
      const strings = data.i18n.languages[code].strings;
      for (const key of ['practiceOnly', 'officialProgram', 'reviewNotice', 'practiceTime', 'practiceDays', 'practiceLessons', 'exportPracticeCsv']) {
        expect(strings[key].trim().length, code + '.' + key).toBeGreaterThan(0);
      }
      expect(strings).not.toHaveProperty('exportWioaCsv');
      expect(JSON.stringify(strings)).not.toMatch(/\b(?:TVM|WIOA|MaineSTARS|MSG)\b/i);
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

    // A strong practice result is evidence for discussion only.
    for (let i = 0; i < 10; i += 1) {
      const drill = data.prelitPhonics.audioMatchDrills[i];
      $('prelit-drill-choices').querySelector(`[data-prelit-choice="${drill.answerIndex}"]`).click();
      expect($('prelit-drill-fb').textContent).toContain('Correct');
      click('prelit-drill-next');
    }
    expect($('prelit-progress').textContent).toBe('10 of 12 audio drills matched');
    click('studio-tab-hours');
    const prelit = $('tvm-tbody').querySelector('[data-tvm-check="tvm-prelit-phonics"]');
    expect(prelit.checked).toBe(false);
    expect(prelit.closest('tr').textContent).toContain('10/10 audio matches correct');
    expect($('tvm-total-hours').textContent).toBe('0 of 26 units reviewed');
    expect($('hours-total').textContent).toBe('0.00 hrs logged (0 min)');
  });

  it('delivers all 14 Northstar Digital Literacy modules (70 tasks) and generates zero-script personal records with actual results and a certification disclaimer', async () => {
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
    expect(certHtml).toContain('4 / 5 practice tasks correct (80%)');
    expect(certHtml).toContain('does not grant Northstar certification');
    expect(certHtml).toContain(data.i18n.languages.en.strings.practiceOnly);
    expect(certHtml).not.toMatch(/Mastery Achieved|5 \/ 5 practice tasks|Verified Mastery|proxy hours/i);

    // Return to dashboard -> certificate button also appears on the completed module card
    click('diglit-done-btn');
    click('studio-tab-diglit');
    const cardCertBtn = $('diglit-grid').querySelector('[data-northstar-cert="dl-excel-sheets"]');
    expect(cardCertBtn).not.toBeNull();
  });

  it('compares two 15-item practice checks and saves raw scores and a study plan without assigning placement or credit', async () => {
    const downloads = [];
    const { $, click } = openWaveB({
      beforeParse(w) {
        w.Blob = Blob;
        w.URL.createObjectURL = blob => { downloads.push(blob); return 'blob:diag-' + downloads.length; };
        w.URL.revokeObjectURL = vi.fn();
        w.HTMLAnchorElement.prototype.click = vi.fn();
      },
    });

    // 1. Answer the first four questions correctly on Form A.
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
    expect($('diag-summary-kpis').textContent).toContain('Form A practice');
    expect($('diag-summary-kpis').textContent).not.toMatch(/CASAS|EFL|NRS|200–204/i);
    expect(data.diagnosticTvm.diagnostic).not.toHaveProperty('eflScale');
    // Study plan has weak strands with 1-click jump buttons
    const jumpBtn = $('diag-study-plan').querySelector('[data-plan-jump-tab]');
    expect(jumpBtn).not.toBeNull();
    const targetTab = jumpBtn.dataset.planJumpTab;
    jumpBtn.click();
    expect($(targetTab).hidden).toBe(false);
    click('studio-tab-dashboard');

    // 2. Answer 11 of 15 correctly on Form B.
    click('diag-start-b');
    for (let i = 0; i < 15; i += 1) {
      $('diag-palette').children[i].click();
      const item = data.diagnosticTvm.diagnostic.formB[i];
      const pick = i < 11 ? item.answerIndex : (item.answerIndex + 1) % 4;
      $('diag-choices').querySelector(`input[value="${pick}"]`).click();
    }
    click('diag-submit');
    expect($('diag-gain-panel').hidden).toBe(false);
    const comparison = 'Form A 4/15 → Form B 11/15';
    expect($('diag-gain-headline').textContent).toBe(comparison);
    expect($('diag-gain-metrics').textContent).toContain('/3 → ');
    expect($('diag-msg-badge').textContent).toBe('More correct answers on Form B');
    expect($('diag-gain-panel').textContent).not.toMatch(/pts|CASAS|EFL|MSG|skill gain achieved/i);
    expect($('tvm-tbody').querySelector('[data-tvm-check="tvm-diagnostic-check"]').checked).toBe(false);

    // 3. Export Zero-Script Printable Pre/Post Growth Summary
    click('diag-print-growth');
    expect(downloads).toHaveLength(1);
    const growthHtml = await downloads[0].text();
    expect(growthHtml).toContain("script-src 'none'");
    expect(/<script\b/i.test(growthHtml)).toBe(false);
    expect(growthHtml).toContain(comparison);
    expect(growthHtml).toContain('11 of 15 correct');
    expect(growthHtml).toContain(data.diagnosticTvm.disclaimer);
    expect(growthHtml).not.toMatch(/CASAS pts|EFL levels|MSG|skill gain achieved/i);

    // 4. Reopen the learner's copy. Persist only practice data.
    click('save');
    click('confirm-private-file');
    const savedHtml = await downloads[1].text();
    const reopened = openWaveB({ html: savedHtml });
    expect(reopened.$('diag-gain-panel').hidden).toBe(false);
    expect(reopened.$('diag-gain-headline').textContent).toBe(comparison);
    const seed = JSON.parse(savedHtml.match(/<script id="pae-start" type="application\/json">(.*?)<\/script>/)[1]);
    expect(seed.diagResults.formA.rawScore).toBe(4);
    expect(seed.diagResults.formB.rawScore).toBe(11);
    for (const result of Object.values(seed.diagResults)) {
      expect(Object.keys(result).sort()).toEqual(['date', 'rawScore', 'strands']);
    }
    expect(seed.studyLog).toBeUndefined();
  });

  it('keeps 26 teacher review records manual and separate from practice time in print, CSV, and a saved copy', async () => {
    const downloads = [];
    const { win, $, click } = openWaveB({
      url: 'http://localhost/pae-library.html#playlist=PAE-ESOL1',
      scores: { tvmOverrides: { 'tvm-diagnostic-check': true } },
      beforeParse(w) {
        w.Blob = Blob;
        w.URL.createObjectURL = blob => { downloads.push(blob); return 'blob:tvm-' + downloads.length; };
        w.URL.revokeObjectURL = vi.fn();
        w.HTMLAnchorElement.prototype.click = vi.fn();
      },
    });
    click('studio-tab-hours');
    expect($('tvm-tbody').querySelectorAll('tr')).toHaveLength(26);

    // A legacy override or learner self-check cannot mark a teacher review.
    const assigned = $('assigned-playlist-units').querySelector('[data-assigned-unit="tvm-esol-l1-l2"] input');
    assigned.click();
    expect($('tvm-total-hours').textContent).toBe('0 of 26 units reviewed');
    expect($('tvm-tbody').querySelectorAll('input:checked')).toHaveLength(0);
    for (const unit of data.diagnosticTvm.tvmCatalog.units) {
      for (const key of ['tvmProxyHours', 'masteryThresholdPct', 'maineStarsCode']) expect(unit).not.toHaveProperty(key);
      expect(unit.verificationEvidence.trim().length).toBeGreaterThan(0);
    }
    // A teacher records two informal discussions.
    $('tvm-tbody').querySelector('[data-tvm-check="tvm-diagnostic-check"]').click();
    $('tvm-tbody').querySelector('[data-tvm-check="tvm-esol-l1-l2"]').click();
    expect($('tvm-total-hours').textContent).toBe('2 of 26 units reviewed');
    expect($('hours-total').textContent).toBe('0.00 hrs logged (0 min)');

    // Inject CSV formula payload into learner code
    $('learner-code').value = '=HYPERLINK("http://evil","x")';
    $('learner-code').dispatchEvent(new win.Event('input'));

    // Print the informal review notes only when requested.
    click('tvm-print-sheet');
    expect(downloads).toHaveLength(1);
    const sheetHtml = await downloads[0].text();
    expect(sheetHtml).toContain("script-src 'none'");
    expect(/<script\b/i.test(sheetHtml)).toBe(false);
    expect(sheetHtml).toContain('Teacher Review Record');
    expect(sheetHtml).toContain(data.i18n.languages.en.strings.reviewNotice);
    expect(sheetHtml.match(/Review noted /g)).toHaveLength(2);
    expect(sheetHtml.match(/Awaiting review/g)).toHaveLength(24);
    expect(sheetHtml).not.toMatch(/Signature|TVM|MaineSTARS|verification model|verified mastery|DE-ESOL|proxy hours/i);

    // The CSV keeps the same boundaries and formula protection.
    click('tvm-export-csv');
    expect(downloads).toHaveLength(2);
    const csv = await downloads[1].text();
    const lines = csv.trim().split(/\r?\n/);
    expect(lines).toHaveLength(27);
    expect(lines[0]).toBe('learner_code,export_date,unit_id,unit_title,category,learner_checklist,practice_evidence,review_note,discussion_prompt,record_type');
    expect(csv).toContain('"\'=HYPERLINK(""http://evil"",""x"")"');
    expect(csv).toContain('"tvm-esol-l1-l2"');
    expect(csv.match(/"Informal review only"/g)).toHaveLength(26);
    expect(csv.match(/Review noted /g)).toHaveLength(2);
    expect(csv).not.toMatch(/MaineSTARS|WIOA|verified mastery|proxy_hours|mastery_pct/i);

    click('save');
    click('confirm-private-file');
    const reopened = openWaveB({ html: await downloads[2].text() });
    expect(reopened.$('tvm-total-hours').textContent).toBe('2 of 26 units reviewed');
    const restored = reopened.$('assigned-playlist-units').querySelector('[data-assigned-unit="tvm-esol-l1-l2"] input');
    expect(restored.checked).toBe(true);
    restored.click();
    expect(reopened.$('tvm-total-hours').textContent).toBe('1 of 26 units reviewed');
    expect(reopened.$('tvm-tbody').textContent).toContain('Changed since review');
    reopened.click('pae-next-student-btn');
    expect(reopened.$('tvm-total-hours').textContent).toBe('0 of 26 units reviewed');
    expect(reopened.$('assigned-playlist-banner').hidden).toBe(true);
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
    expect($('playlist-share-link').value).toBe('http://localhost/pae-study.html#playlist=PAE-MATH6');
    expect($('playlist-hours-badge').textContent).toBe('3 units');
    for (const playlist of data.diagnosticTvm.cohortPlaylists) expect(playlist).not.toHaveProperty('weeklyHours');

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
    expect(slipHtml).toContain($('playlist-share-link').value);
    expect(slipHtml).toContain(data.i18n.languages.en.strings.practiceOnly);
    expect(slipHtml).not.toMatch(/hrs\/wk|proxy.hours|MaineSTARS|TVM|WIOA/i);

    // Auto-load on page open when location.hash contains #playlist=PAE-ESOL3
    const learnerView = openWaveB({ url: 'http://localhost/pae-library.html#playlist=PAE-ESOL3' });
    expect(learnerView.$('assigned-playlist-banner').hidden).toBe(false);
    expect(learnerView.$('assigned-playlist-code').textContent).toBe('PAE-ESOL3');
    expect(learnerView.$('assigned-playlist-units').children).toHaveLength(3);
    // Automatically switched to tab-esol (first unit in PAE-ESOL3)
    expect(learnerView.$('tab-esol').hidden).toBe(false);
  });
});
