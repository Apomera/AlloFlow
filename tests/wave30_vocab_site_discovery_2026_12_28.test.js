import { afterEach, describe, expect, it } from 'vitest';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_ROOT = path.join(ROOT, 'desktop', 'web-app', 'public');
const BUILD_ROOT = path.join(ROOT, 'desktop', 'web-app', 'build');

const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const sha256 = (filePath) => crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');

const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

function bootHtmlPage(htmlFile, scripts, opts = {}) {
  const html = read(htmlFile);
  const scrollCalls = [];
  const dom = new JSDOM(html, {
    url: opts.url || `https://alloflow.local/${htmlFile}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const win = dom.window;
  const doc = win.document;
  openWindows.push(win);

  const initialStyleCount = doc.querySelectorAll('style').length;

  win.TextEncoder = TextEncoder;
  win.TextDecoder = TextDecoder;
  win.URL.createObjectURL = () => 'blob:w30-test';
  win.URL.revokeObjectURL = () => {};
  win.HTMLAnchorElement.prototype.click = function () {};
  win.scrollTo = function () {};
  win.print = function () {};
  win.matchMedia = (query) => ({
    matches: opts.reducedMotion !== false && /prefers-reduced-motion\s*:\s*reduce/i.test(query),
    media: query,
    addEventListener() {},
    removeEventListener() {},
  });
  win.HTMLElement.prototype.scrollIntoView = function (arg) {
    scrollCalls.push({ id: this.id, tag: this.tagName, opts: arg });
  };
  if (typeof opts.beforeScripts === 'function') {
    opts.beforeScripts(win, doc);
  }

  const ctx = dom.getInternalVMContext();
  for (const s of scripts) {
    const code = typeof s === 'string' ? read(s) : s.code;
    const filename = typeof s === 'string' ? s : s.name;
    vm.runInContext(code, ctx, { filename });
  }
  doc.dispatchEvent(new win.Event('DOMContentLoaded', { bubbles: true }));
  return { dom, win, doc, scrollCalls, initialStyleCount };
}

describe('Wave 30: Vocab Studio, PPS Pilot Launch & Public Discovery/Manuals Hubs WCAG 2.2 AA, Okabe-Ito CVD & Keyboard Parity', () => {
  it('1. packets-vocab.js provides Okabe-Ito CVD toggle + word/row/step cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, and 0 host inline <style> tags', async () => {
    const scripts = [
      'packets-page.js',
      'packets_studio_helpers.js',
      'packets_teacher_drafts.js',
      'word_sounds_take_home_loader.js',
      'packets_verify_core.js',
      'packets_reopen.js',
      'packets_zip.js',
      'packets_handoff.js',
      'packets_my_words.js',
      { name: 'packets_vocab_bank_fixture.js', code: read('tests/fixtures/packets_vocab_bank_fixture.js') },
      'word_sounds_symbols_en.js',
      'reading_symbols_ext_en.js',
      'word_picture_semantic_en.js',
      'word_picture_matcher.js',
      'word_sounds_packet_builder.js',
      'packets_vocab_media.js',
      'packet_vocab_builder.js',
      'packets_word_starters.js',
      'packets_station_bilingual.js',
      'packets_voice_engine.js',
      'packets-vocab.js',
    ];
    const { win, doc, scrollCalls, initialStyleCount } = bootHtmlPage('packets-vocab.html', scripts);
    await new Promise((r) => setTimeout(r, 25));

    // Host CSP safety: 0 injected host inline <style> tags
    expect(doc.querySelectorAll('style').length).toBe(initialStyleCount);
    expect(doc.querySelectorAll('style').length).toBe(0);

    // Polite screen-reader announcer preserved (#packets-sr-status + #making-said)
    const sr = doc.getElementById('packets-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');

    const makingSaid = doc.getElementById('making-said');
    expect(makingSaid.getAttribute('aria-live')).toBe('polite');
    expect(makingSaid.getAttribute('aria-atomic')).toBe('true');

    // Okabe-Ito CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    // 'c' ignored inside textarea
    const wordsArea = doc.getElementById('f-words');
    wordsArea.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    // 'c' outside inputs toggles off
    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned off/i);

    // Non-color cues on step tabs, quick recipes, step 1 words & step 2 rows
    const stepTabs = doc.querySelectorAll('.step-tab[data-cvd-cue]');
    expect(stepTabs.length).toBe(3);
    expect(doc.querySelectorAll('[data-vocab-recipe][data-cvd-cue]').length).toBeGreaterThan(0);

    // Roving ArrowRight on .step-tab bar (does not trap Tab)
    stepTabs[0].focus();
    stepTabs[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(stepTabs[1]);

    // Enter words -> Step 1 word cues -> Step 2 row cues & reduced-motion scrollIntoView
    wordsArea.value = 'habitat\npredator\nprey\ncell\nbat';
    wordsArea.dispatchEvent(new win.Event('input', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 280));
    expect(doc.querySelectorAll('#words-list li[data-cvd-cue]').length).toBe(5);

    doc.getElementById('next-1').click();
    expect(doc.getElementById('step-2').hidden).toBe(false);
    expect(doc.querySelectorAll('#rows .v-row[data-cvd-cue]').length).toBe(5);
    expect(doc.querySelectorAll('#rows .v-mark[data-cvd-cue]').length).toBe(5);
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');
    expect(sr.textContent).toMatch(/Step 2 of 3/i);

    // Escape dismisses visible #reopen-note
    const rNote = doc.getElementById('reopen-note');
    rNote.hidden = false;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(rNote.hidden).toBe(true);
    expect(sr.textContent).toMatch(/Closed file notice/i);
  }, 20000);

  it('2. pps-launch.js provides Okabe-Ito CVD toggle + role/card/IT cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, 0 host inline <style> tags, and Quick-Start HTML parity', () => {
    const launcher = require(path.join(ROOT, 'pps-launch.js'));
    const { win, doc, initialStyleCount } = bootHtmlPage('pps-launch.html', [], {
      beforeScripts(w) {
        w.__ALLO_PPS_LAUNCHER_MANUAL_INIT__ = true;
      },
    });
    const ctrl = launcher.initLauncher(doc, win);

    // Host CSP safety: 0 injected host inline <style> tags & zero browser storage writes
    expect(doc.querySelectorAll('style').length).toBe(initialStyleCount);
    expect(doc.querySelectorAll('style').length).toBe(0);

    // Polite screen-reader announcer (#pps-sr-status + #search-status preserved)
    const sr = doc.getElementById('pps-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');
    expect(doc.getElementById('search-status').getAttribute('aria-live')).toBe('polite');
    expect(doc.getElementById('search-status').getAttribute('aria-atomic')).toBe('true');

    // Non-color cues on tabs, static cards, badges, and IT check items
    expect(doc.querySelectorAll('[role="tab"][data-cvd-cue]').length).toBe(5);
    expect(doc.querySelectorAll('.tool-card[data-cvd-cue]').length).toBe(25);
    expect(doc.querySelectorAll('.tool-badge[data-cvd-cue]').length).toBe(25);

    // Okabe-Ito CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    // 'c' ignored inside #tool-search input
    const searchInput = doc.getElementById('tool-search');
    searchInput.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    // 'c' outside inputs toggles off
    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned off/i);

    // Search + Escape dismissal
    ctrl.applySearch('Arabic');
    expect(doc.querySelectorAll('#search-results-grid .tool-card[data-cvd-cue]').length).toBeGreaterThan(0);
    expect(sr.textContent).toMatch(/Found \d+ matching tool/i);
    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(doc.getElementById('search-results-section').hidden).toBe(true);
    expect(sr.textContent).toMatch(/Search cleared/i);

    // IT readiness check items have non-color cues + Escape closes modal
    ctrl.openItCheckModal();
    expect(doc.querySelectorAll('#it-check-list .it-check-item[data-cvd-cue]').length).toBeGreaterThan(0);
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(doc.getElementById('it-check-modal').hidden).toBe(true);
    expect(sr.textContent).toMatch(/Closed dialog/i);

    // Roving ArrowRight on .hero-actions buttons (does not trap Tab)
    const heroBtns = Array.from(doc.querySelectorAll('.hero-actions button'));
    expect(heroBtns.length).toBeGreaterThanOrEqual(4);
    heroBtns[0].focus();
    heroBtns[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(heroBtns[1]);

    // Standalone Quick-Start HTML parity: monochrome default vs conditional Okabe-Ito CVD + reduced-motion + CSP
    const monoHtml = launcher.buildQuickStartCardHtml('k5', { cvdPalette: false });
    expect(monoHtml).toContain("default-src 'none'");
    expect(monoHtml).toContain("script-src 'none'");
    expect(monoHtml).toContain('@media (prefers-reduced-motion: reduce)');
    expect(monoHtml).toContain('@media (forced-colors: active)');
    expect(monoHtml).not.toContain('data-cvd-palette="okabe-ito"');

    const cvdHtml = launcher.buildQuickStartCardHtml('k5', { cvdPalette: true });
    expect(cvdHtml).toContain('data-cvd-palette="okabe-ito"');
    expect(cvdHtml).toContain('#0072B2');
    expect(cvdHtml).toContain('#D55E00');
    expect(cvdHtml).toContain('#009E73');
    expect(cvdHtml).toContain('@media (prefers-reduced-motion: reduce)');

    ctrl.destroy();
  });

  it('3. allopack-library.js provides Okabe-Ito CVD toggle + subject card cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, and 0 injected host inline <style> tags', () => {
    const { win, doc, scrollCalls, initialStyleCount } = bootHtmlPage('library.html', ['allopack-library.js'], {
      url: 'https://alloflow.dev/library',
    });

    // Host CSP safety: 0 new injected host inline <style> tags
    expect(doc.querySelectorAll('style').length).toBe(initialStyleCount);

    // Polite screen-reader announcer (#pack-sr-status + #pack-results + #pack-copy-status)
    const sr = doc.getElementById('pack-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');

    // Non-color cues on AlloPack category cards & metadata
    expect(doc.querySelectorAll('.pack-topic[data-cvd-cue]').length).toBeGreaterThan(0);
    expect(doc.querySelectorAll('.pack-topic-meta[data-cvd-cue]').length).toBeGreaterThan(0);

    // Okabe-Ito CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    // 'c' ignored inside #pack-search input
    const search = doc.getElementById('pack-search');
    search.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    // 'c' outside inputs toggles off
    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    // Filter updates announce politely + Escape clears filters
    search.value = 'water';
    search.dispatchEvent(new win.Event('input', { bubbles: true }));
    expect(sr.textContent).toMatch(/topics/i);
    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(search.value).toBe('');
    expect(sr.textContent).toMatch(/Filters cleared/i);

    // Roving ArrowRight on visible #pack-filters buttons (Clear filters <-> Colorblind palette)
    const formBtns = Array.from(doc.querySelectorAll('#pack-filters button')).filter((b) => !b.hidden && !b.disabled);
    expect(formBtns.length).toBeGreaterThanOrEqual(2);
    formBtns[0].focus();
    formBtns[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(formBtns[1]);

    // Show more respects prefers-reduced-motion: reduce
    const moreBtn = doc.querySelector('.pack-show-more');
    if (moreBtn && !moreBtn.hidden) {
      moreBtn.click();
      expect(scrollCalls.length).toBeGreaterThan(0);
      expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');
    }
  });

  it('4. manuals.js provides Okabe-Ito CVD toggle + audience/category cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, and 0 injected host inline <style> tags', () => {
    const { win, doc, scrollCalls, initialStyleCount } = bootHtmlPage('manuals.html', ['manuals.js'], {
      url: 'https://apomera.github.io/AlloFlow/manuals.html#school-leaders-guide',
    });

    // Host CSP safety: 0 new injected host inline <style> tags
    expect(doc.querySelectorAll('style').length).toBe(initialStyleCount);

    // Polite screen-reader announcer (#manual-sr-status + [data-manual-status])
    const sr = doc.getElementById('manual-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');

    // Hash target scroll respected prefers-reduced-motion: reduce
    if (scrollCalls.length > 0) {
      expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');
    }

    // Non-color cues on manual cards, category eyebrows, and audience filter buttons
    expect(doc.querySelectorAll('[data-manual-card][data-cvd-cue]').length).toBeGreaterThan(0);
    expect(doc.querySelectorAll('.manual-card__eyebrow[data-cvd-cue]').length).toBeGreaterThan(0);
    expect(doc.querySelectorAll('[data-manual-filter][data-cvd-cue]').length).toBeGreaterThanOrEqual(5);

    // Okabe-Ito CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    // 'c' ignored inside [data-manual-search]
    const search = doc.querySelector('[data-manual-search]');
    search.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    // 'c' outside inputs toggles off
    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    // Roving ArrowRight on [data-manual-filters] buttons (does not trap Tab)
    const filterBtns = Array.from(doc.querySelectorAll('[data-manual-filter]'));
    filterBtns[0].focus();
    filterBtns[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(filterBtns[1]);

    // Filter click announces politely + Escape closes open quick-help details or clears filters
    filterBtns[1].click();
    expect(sr.textContent).toMatch(/Showing \d+ of \d+ guides/i);

    const firstDetail = doc.querySelector('#quick-help details');
    firstDetail.open = true;
    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(firstDetail.open).toBe(false);
    expect(sr.textContent).toMatch(/Closed quick answer/i);

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(filterBtns[0].getAttribute('aria-pressed')).toBe('true');
    expect(sr.textContent).toMatch(/Search and filters cleared/i);
  });

  it('5. tool-finder.js provides Okabe-Ito CVD toggle + subject/category/AI cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, and 0 injected host inline <style> tags', async () => {
    const { win, doc, scrollCalls, initialStyleCount } = bootHtmlPage('tools.html', [
      'tool-catalog-data.js',
      'tool-finder.js',
      'tool-finder-core.js',
    ], {
      url: 'https://apomera.github.io/AlloFlow/tools.html#dir-earth-space-science',
    });
    await new Promise((r) => setTimeout(r, 10));

    // Host CSP safety: 0 new injected host inline <style> tags
    expect(doc.querySelectorAll('style').length).toBe(initialStyleCount);

    // Polite screen-reader announcer (#tool-finder-sr-status + #toolResultCount + #toolDirStatus)
    const sr = doc.getElementById('tool-finder-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');
    expect(doc.getElementById('toolDirStatus').getAttribute('aria-live')).toBe('polite');
    expect(doc.getElementById('toolDirStatus').getAttribute('aria-atomic')).toBe('true');

    // Non-color cues on tool cards, category labels, badges, directory groups & pills
    expect(doc.querySelectorAll('.tool-result-card[data-cvd-cue]').length).toBeGreaterThan(0);
    expect(doc.querySelectorAll('.tool-badge[data-cvd-cue]').length).toBeGreaterThan(0);
    expect(doc.querySelectorAll('.tool-directory-group[data-cvd-cue]').length).toBeGreaterThan(0);
    expect(doc.querySelectorAll('.tool-dir-pill[data-cvd-cue]').length).toBe(3);

    // Okabe-Ito CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    // 'c' ignored inside #toolSearch & #toolDirSearch
    const mainSearch = doc.getElementById('toolSearch');
    mainSearch.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    const dirSearch = doc.getElementById('toolDirSearch');
    dirSearch.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    // 'c' outside inputs toggles off
    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    // Roving ArrowRight on .tool-dir-pills (does not trap Tab)
    const dirPills = Array.from(doc.querySelectorAll('.tool-dir-pill'));
    dirPills[0].focus();
    dirPills[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(dirPills[1]);

    // Directory filter announces politely + Escape clears directory filter
    dirPills[1].click();
    expect(sr.textContent).toMatch(/STEM links/i);
    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(dirPills[0].getAttribute('aria-pressed')).toBe('true');
    expect(sr.textContent).toMatch(/STEM directory filters cleared/i);

    // Reduced-motion scroll check on hash navigation
    const firstGroupHeading = doc.querySelector('.tool-directory-group h3[id]');
    if (firstGroupHeading) {
      win.location.hash = '#' + firstGroupHeading.id;
      win.dispatchEvent(new win.HashChangeEvent('hashchange'));
      expect(scrollCalls.length).toBeGreaterThan(0);
      expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');
    }
  });

  it('6. maintains exact 3-copy SHA-256 mirror parity for mirrored hubs and keeps root-only site scripts uncopied in desktop/web-app', () => {
    const hasBuildDir = fs.existsSync(BUILD_ROOT);
    const mirrored = ['packets-vocab.js', 'pps-launch.js', 'allopack-library.js'];
    for (const rel of mirrored) {
      const rootFile = path.join(ROOT, rel);
      const pubFile = path.join(PUBLIC_ROOT, rel);
      const buildFile = path.join(BUILD_ROOT, rel);
      expect(fs.existsSync(rootFile), `root ${rel}`).toBe(true);
      expect(fs.existsSync(pubFile), `public ${rel}`).toBe(true);
      const h = sha256(rootFile);
      expect(sha256(pubFile), `public parity ${rel}`).toBe(h);
      if (hasBuildDir) {
        expect(fs.existsSync(buildFile), `build ${rel}`).toBe(true);
        expect(sha256(buildFile), `build parity ${rel}`).toBe(h);
      }
    }

    const rootOnly = ['manuals.js', 'tool-finder.js'];
    for (const rel of rootOnly) {
      expect(fs.existsSync(path.join(ROOT, rel)), `root ${rel}`).toBe(true);
      expect(fs.existsSync(path.join(PUBLIC_ROOT, rel)), `no unrequested public copy ${rel}`).toBe(false);
      expect(fs.existsSync(path.join(BUILD_ROOT, rel)), `no unrequested build copy ${rel}`).toBe(false);
    }
  });
});
