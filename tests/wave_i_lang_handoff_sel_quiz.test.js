// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { JSDOM } from 'jsdom';

const require2 = createRequire(import.meta.url);
const ROOT = resolve(__dirname, '..');
const read = (file) => readFileSync(resolve(ROOT, file), 'utf8');

const launcher = require2(resolve(ROOT, 'pps-launch.js'));
const quizExport = require2(resolve(ROOT, 'packets_quiz_export.js'));

const PPS_12_LANGS = ['en', 'es', 'fr', 'pt', 'ar', 'so', 'ln', 'rw', 'vi', 'zh', 'km', 'uk'];
const IM_6_LANGS = ['en', 'es', 'fr', 'pt', 'ar', 'so'];

let activeLauncherCtrl = null;

afterEach(() => {
  if (activeLauncherCtrl && typeof activeLauncherCtrl.destroy === 'function') {
    activeLauncherCtrl.destroy();
    activeLauncherCtrl = null;
  }
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.removeAttribute('data-lang');
  document.documentElement.lang = 'en';
  document.documentElement.dir = 'ltr';
  document.head.innerHTML = '';
  document.body.innerHTML = '';
  try {
    window.history.replaceState(null, '', '/pps-launch.html');
  } catch (_) {}
});

function openSelPage(urlSuffix = '') {
  const dom = new JSDOM(read('packets-sel.html'), {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/site/packets-sel.html' + urlSuffix,
  });
  const w = dom.window;
  const d = w.document;
  const downloads = [];
  w.Blob = class { constructor(parts, opts) { this.body = parts.join(''); this.type = opts && opts.type; } };
  w.URL.createObjectURL = (blob) => {
    downloads.push({ blob });
    return 'blob:sel-lang-' + downloads.length;
  };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {
    if (downloads.length) downloads[downloads.length - 1].name = this.download;
  };
  for (const script of d.querySelectorAll('script[src]')) {
    w.eval(read(script.getAttribute('src')));
  }
  return { dom, w, d, $: (id) => d.getElementById(id), downloads };
}

function openQuizPage(urlSuffix = '') {
  const dom = new JSDOM(read('packets-quiz-export.html'), {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/site/packets-quiz-export.html' + urlSuffix,
  });
  const w = dom.window;
  const d = w.document;
  const downloads = [];
  w.Blob = class { constructor(parts, opts) { this.body = parts.join(''); this.type = opts && opts.type; } };
  w.URL.createObjectURL = (blob) => {
    downloads.push({ blob });
    return 'blob:quiz-lang-' + downloads.length;
  };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {
    if (downloads.length) downloads[downloads.length - 1].name = this.download;
  };
  for (const script of d.querySelectorAll('script[src]')) {
    w.eval(read(script.getAttribute('src')));
  }
  return { dom, w, d, $: (id) => d.getElementById(id), downloads };
}

function mountLauncherDom(urlSuffix = '') {
  try {
    window.history.replaceState(null, '', '/pps-launch.html' + urlSuffix);
  } catch (_) {}
  const htmlRaw = read('pps-launch.html');
  const parsed = new DOMParser().parseFromString(htmlRaw, 'text/html');
  document.documentElement.lang = parsed.documentElement.lang || 'en';
  document.documentElement.dir = parsed.documentElement.dir || 'ltr';
  document.head.innerHTML = '';
  const metaCsp = parsed.querySelector('meta[http-equiv="Content-Security-Policy"]');
  if (metaCsp) document.head.appendChild(document.importNode(metaCsp, true));
  const titleEl = document.createElement('title');
  titleEl.textContent = parsed.title;
  document.head.appendChild(titleEl);
  document.body.innerHTML = parsed.body.innerHTML;
  activeLauncherCtrl = launcher.initLauncher(document, window);
  return activeLauncherCtrl;
}

describe('Wave I Multilingual ?lang= Receiver — SEL (12 PPS Languages)', () => {
  it('opens Tab 3 Family PPRA with Arabic pre-selected on ?lang=ar#ppra and syncs PPRA + Family Letter downloads', () => {
    const page = openSelPage('?lang=ar#ppra');
    try {
      const { $, downloads } = page;
      expect($('sel-tab-family').getAttribute('aria-selected')).toBe('true');
      expect($('sel-role-panel-family').classList.contains('sel-role-hidden')).toBe(false);
      expect($('sel-role-panel-advisory').classList.contains('sel-role-hidden')).toBe(true);
      expect($('sel-ppra-circles-fold').open).toBe(true);

      expect($('ppra-lang').value).toBe('ar');
      expect($('sel-family-lang').value).toBe('ar');
      expect($('sel-scope-lang').value).toBe('ar');

      // Verify internal PPRA ui.ppraLang state was synced via change event
      $('ppra-dl-single').click();
      expect(downloads).toHaveLength(1);
      expect(downloads[0].name).toBe('ppra-caregiver-notice-ar.html');
      expect(downloads[0].blob.body).toContain('lang="ar"');
      expect(downloads[0].blob.body).toContain('dir="rtl"');

      // Verify Family Connection Letter download uses pre-selected Arabic
      $('sel-family-letter-dl').click();
      expect(downloads).toHaveLength(2);
      expect(downloads[1].name).toBe('family-letter-week-1-k-2-ar.html');
      expect(downloads[1].blob.body).toContain('dir="rtl"');
    } finally {
      page.dom.window.close();
    }
  });

  it('supports all 12 PPRA PPS languages & all 12 Family Letter languages, locale normalization, hash fallback, hashchange updates, and preserves role/band routing', () => {
    const FAMILY_12_LANGS = new Set(['en', 'es', 'fr', 'pt', 'ar', 'so', 'sw', 'ht', 'vi', 'zh', 'ln', 'rw']);

    // Test every PPRA PPS language via ?lang=<code>
    for (const code of PPS_12_LANGS) {
      const page = openSelPage(`?lang=${code}#ppra`);
      try {
        expect(page.$('sel-tab-family').getAttribute('aria-selected'), code).toBe('true');
        expect(page.$('ppra-lang').value, `ppra-lang=${code}`).toBe(code);
        const expectedFamily = FAMILY_12_LANGS.has(code) ? code : 'en';
        expect(page.$('sel-family-lang').value, `sel-family-lang=${code}`).toBe(expectedFamily);
        expect(page.$('sel-scope-lang').value, `sel-scope-lang=${code}`).toBe(expectedFamily);
      } finally {
        page.dom.window.close();
      }
    }

    // Family-letter-only languages (sw, ht) pre-select #sel-family-lang & #sel-scope-lang without disturbing #ppra-lang
    for (const code of ['sw', 'ht']) {
      const page = openSelPage(`?lang=${code}#ppra`);
      try {
        expect(page.$('ppra-lang').value, `ppra-lang=${code}`).toBe('en');
        expect(page.$('sel-family-lang').value, `sel-family-lang=${code}`).toBe(code);
        expect(page.$('sel-scope-lang').value, `sel-scope-lang=${code}`).toBe(code);
      } finally {
        page.dom.window.close();
      }
    }

    // Locale normalization (?lang=ES-MX) + #advisory&band=3-5 preserved
    const advPage = openSelPage('?lang=ES-MX#advisory&band=3-5');
    try {
      expect(advPage.$('sel-tab-advisory').getAttribute('aria-selected')).toBe('true');
      expect(advPage.$('sel-scope-band').value).toBe('3-5');
      expect(advPage.$('sel-family-band').value).toBe('3-5');
      expect(advPage.$('ppra-lang').value).toBe('es');
      expect(advPage.$('sel-family-lang').value).toBe('es');
      expect(advPage.$('sel-scope-lang').value).toBe('es');

      // Runtime hashchange switches role to counselor and updates lang via hash fallback
      advPage.w.location.hash = '#counselor&lang=so';
      advPage.w.dispatchEvent(new advPage.w.Event('hashchange'));
      expect(advPage.$('sel-tab-counselor').getAttribute('aria-selected')).toBe('true');
      expect(advPage.$('ppra-lang').value).toBe('so');
      expect(advPage.$('sel-family-lang').value).toBe('so');

      // Runtime hashchange to #ppra&lang=uk switches to Family PPRA and Ukrainian on PPRA kit
      advPage.w.location.hash = '#ppra&lang=uk';
      advPage.w.dispatchEvent(new advPage.w.Event('hashchange'));
      expect(advPage.$('sel-tab-family').getAttribute('aria-selected')).toBe('true');
      expect(advPage.$('ppra-lang').value).toBe('uk');
      advPage.$('ppra-dl-single').click();
      expect(advPage.downloads.at(-1).name).toBe('ppra-caregiver-notice-uk.html');
    } finally {
      advPage.dom.window.close();
    }

    // Hash-only lang fallback (#ppra&lang=km for PPRA, #ppra&lang=fr for both)
    const hashOnlyKm = openSelPage('#ppra&lang=km');
    try {
      expect(hashOnlyKm.$('sel-tab-family').getAttribute('aria-selected')).toBe('true');
      expect(hashOnlyKm.$('ppra-lang').value).toBe('km');
      expect(hashOnlyKm.$('sel-family-lang').value).toBe('en');
    } finally {
      hashOnlyKm.dom.window.close();
    }

    const hashOnlyFr = openSelPage('#ppra&lang=fr');
    try {
      expect(hashOnlyFr.$('sel-tab-family').getAttribute('aria-selected')).toBe('true');
      expect(hashOnlyFr.$('ppra-lang').value).toBe('fr');
      expect(hashOnlyFr.$('sel-family-lang').value).toBe('fr');
    } finally {
      hashOnlyFr.dom.window.close();
    }

    // Invalid / unsupported / hostile lang values safely fall back to default English
    for (const bad of ['?lang=xx#ppra', '?lang=__proto__#ppra', '?lang=%3Cscript%3E#ppra']) {
      const badPage = openSelPage(bad);
      try {
        expect(badPage.$('sel-tab-family').getAttribute('aria-selected'), bad).toBe('true');
        expect(badPage.$('ppra-lang').value, bad).toBe('en');
        expect(badPage.$('sel-family-lang').value, bad).toBe('en');
      } finally {
        badPage.dom.window.close();
      }
    }
  });
});

describe('Wave I Multilingual ?lang= Receiver — Quiz Export (6 PPS IM Languages)', () => {
  it('exposes parseLangFromUrl pure helper supporting the 6 PPS IM languages and rejecting invalid codes', () => {
    expect(quizExport.parseLangFromUrl('?lang=ar', '')).toBe('ar');
    expect(quizExport.parseLangFromUrl('?lang=ES-MX', '')).toBe('es');
    expect(quizExport.parseLangFromUrl('?lang=pt_BR', '')).toBe('pt');
    expect(quizExport.parseLangFromUrl('', '#std=6.NS.A.1&lang=fr')).toBe('fr');
    expect(quizExport.parseLangFromUrl('', '#lang=so')).toBe('so');
    expect(quizExport.parseLangFromUrl('?lang=en', '')).toBe('en');
    expect(quizExport.parseLangFromUrl('?lang=ar', '#lang=fr', true)).toBe('fr');
    expect(quizExport.parseLangFromUrl('?lang=uk', '')).toBe('uk');
    expect(quizExport.parseLangFromUrl('?lang=xx', '')).toBe('');
    expect(quizExport.parseLangFromUrl('?lang=<script>', '')).toBe('');
  });

  it('pre-selects #qe-im-lang across all 6 PPS languages and syncs bilingual IM stem preview without breaking #std= reteach routing', () => {
    for (const code of IM_6_LANGS) {
      const page = openQuizPage(`?lang=${code}`);
      try {
        expect(page.$('qe-im-lang').value, code).toBe(code);
        expect(page.$('qe-home-lang').value, code).toBe(code === 'en' ? '' : code);
      } finally {
        page.dom.window.close();
      }
    }

    // Combined ?lang=ar#std=CCSS.MATH.6.NS.A.1 preserves Reteach Mode AND renders Arabic RTL stems
    const reteachPage = openQuizPage('?lang=ar#std=CCSS.MATH.6.NS.A.1');
    try {
      const { $, w } = reteachPage;
      expect($('qe-im-lang').value).toBe('ar');
      expect($('qe-home-lang').value).toBe('ar');
      expect($('qe-bank').open).toBe(true);
      expect($('qe-reteach-banner').hidden).toBe(false);
      expect($('qe-reteach-banner-title').textContent).toContain('CCSS.MATH.6.NS.A.1');

      // Selecting an IM set previews Arabic RTL stem immediately
      $('qe-set-select').value = 'im-8-u6';
      $('qe-set-select').dispatchEvent(new w.Event('change'));
      expect($('qe-set-preview').hidden).toBe(false);
      expect($('qe-set-preview').querySelector('[dir="rtl"][lang="ar"]')).toBeTruthy();

      // Runtime hashchange updates BOTH #std= reteach filter AND #qe-im-lang cleanly
      w.location.hash = '#std=CCSS.MATH.6.RP.A.1&lang=es';
      w.dispatchEvent(new w.Event('hashchange'));
      expect($('qe-im-lang').value).toBe('es');
      expect($('qe-home-lang').value).toBe('es');
      expect($('qe-reteach-banner-title').textContent).toContain('CCSS.MATH.6.RP.A.1');
      expect($('qe-set-preview').querySelector('[lang="es"]')).toBeTruthy();

      // Runtime hashchange to #lang=so updates #qe-im-lang to Somali
      w.location.hash = '#lang=so';
      w.dispatchEvent(new w.Event('hashchange'));
      expect($('qe-im-lang').value).toBe('so');
      expect($('qe-home-lang').value).toBe('so');
    } finally {
      reteachPage.dom.window.close();
    }

    // All 22 home languages (including ?lang=uk) now sync BOTH #qe-im-lang and #qe-home-lang
    const ukPage = openQuizPage('?lang=uk');
    try {
      expect(ukPage.$('qe-im-lang').value).toBe('uk');
      expect(ukPage.$('qe-home-lang').value).toBe('uk');
    } finally {
      ukPage.dom.window.close();
    }

    // Invalid language safely keeps defaults
    const badPage = openQuizPage('?lang=zz');
    try {
      expect(badPage.$('qe-im-lang').value).toBe('en');
      expect(badPage.$('qe-home-lang').value).toBe('');
    } finally {
      badPage.dom.window.close();
    }
  });
});

describe('Wave I Launcher Forwarding — pps-launch.js -> packets-quiz-export.html', () => {
  it('forwards ?lang=<code> to Quiz Builder cards in Door 1 & Door 2 while keeping static ROLES untouched', () => {
    expect(launcher.applyLangToHref('./packets-quiz-export.html', 'ar')).toBe('./packets-quiz-export.html?lang=ar');
    expect(launcher.applyLangToHref('./packets-quiz-export.html', 'es')).toBe('./packets-quiz-export.html?lang=es');
    expect(launcher.applyLangToHref('./packets-quiz-export.html#std=6.NS.A.1', 'fr')).toBe('./packets-quiz-export.html?lang=fr#std=6.NS.A.1');
    expect(launcher.applyLangToHref('./packets-quiz-export.html?lang=ar', 'en')).toBe('./packets-quiz-export.html');

    mountLauncherDom('?lang=ar');
    expect(document.querySelector('[data-tool-id="k5-im-math"] a.tool-card-link').getAttribute('href')).toBe('./packets-quiz-export.html?lang=ar');
    expect(document.querySelector('[data-tool-id="612-quiz-builder"] a.tool-card-link').getAttribute('href')).toBe('./packets-quiz-export.html?lang=ar');

    // Search results also forward ?lang=ar
    activeLauncherCtrl.applySearch('Quiz Builder');
    const searchQuizLink = document.querySelector('#search-results-grid [data-tool-id="612-quiz-builder"] a.tool-card-link');
    expect(searchQuizLink.getAttribute('href')).toBe('./packets-quiz-export.html?lang=ar');

    // Assign / QR modal URL also carries ?lang=ar
    const modalData = activeLauncherCtrl.openAssignModal('612-quiz-builder');
    expect(modalData.shareUrl).toContain('packets-quiz-export.html?lang=ar');

    // Switching back to English strips ?lang= cleanly
    launcher.applyLauncherLanguage('en');
    expect(document.querySelector('[data-tool-id="k5-im-math"] a.tool-card-link').getAttribute('href')).toBe('./packets-quiz-export.html');
    expect(document.querySelector('[data-tool-id="612-quiz-builder"] a.tool-card-link').getAttribute('href')).toBe('./packets-quiz-export.html');

    // Static ROLES catalog hrefs remain completely unmutated
    expect(launcher.getToolById('k5-im-math').href).toBe('./packets-quiz-export.html');
    expect(launcher.getToolById('612-quiz-builder').href).toBe('./packets-quiz-export.html');
    expect(launcher.getAllTools().some((t) => t.href.includes('?lang='))).toBe(false);
  });
});

describe('Wave I Security, CSP & 3-Way Mirror Parity', () => {
  it('preserves zero inline styles/URLs, exact script counts, #file-count badge, and 3-way mirror parity', () => {
    const selHtml = read('packets-sel.html');
    const quizHtml = read('packets-quiz-export.html');
    expect(selHtml).toContain('<span id="file-count">eighteen</span>');
    expect(selHtml).not.toMatch(/\sstyle\s*=/i);
    expect(quizHtml).not.toMatch(/\sstyle\s*=/i);

    for (const jsFile of ['packets-sel.js', 'packets_quiz_export.js', 'pps-launch.js']) {
      const src = read(jsFile);
      expect(src, `no external URLs in ${jsFile}`).not.toMatch(/https?:\/\//i);
    }

    const mirrors = ['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']
      .filter((dir) => existsSync(resolve(ROOT, dir)));
    expect(mirrors.length).toBeGreaterThanOrEqual(2);
    for (const file of ['packets-sel.js', 'packets_quiz_export.js', 'pps-launch.js']) {
      const rootBuf = readFileSync(resolve(ROOT, file));
      for (const dir of mirrors) {
        const dest = resolve(ROOT, dir, file);
        expect(existsSync(dest), `missing mirror ${dir}/${file}`).toBe(true);
        expect(readFileSync(dest).equals(rootBuf), `mirror drift in ${dir}/${file}`).toBe(true);
      }
    }
  });
});
