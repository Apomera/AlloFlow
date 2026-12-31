import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const require2 = createRequire(import.meta.url);
const ROOT = process.cwd();
const HTML_PATH = resolve(ROOT, 'pps-launch.html');
const JS_PATH = resolve(ROOT, 'pps-launch.js');
const CSS_PATH = resolve(ROOT, 'pps-launch.css');

const MIRROR_DIRS = [
  ROOT,
  resolve(ROOT, 'desktop', 'web-app', 'public'),
  ...(existsSync(resolve(ROOT, 'desktop', 'web-app', 'build')) ? [resolve(ROOT, 'desktop', 'web-app', 'build')] : [])
];

const EXPECTED_12_LANGS = [
  { code: 'en', label: 'English', dir: 'ltr' },
  { code: 'es', label: 'Español', dir: 'ltr' },
  { code: 'fr', label: 'Français', dir: 'ltr' },
  { code: 'pt', label: 'Português', dir: 'ltr' },
  { code: 'ar', label: 'العربية', dir: 'rtl' },
  { code: 'so', label: 'Soomaali', dir: 'ltr' },
  { code: 'ln', label: 'Lingála', dir: 'ltr' },
  { code: 'rw', label: 'Ikinyarwanda', dir: 'ltr' },
  { code: 'vi', label: 'Tiếng Việt', dir: 'ltr' },
  { code: 'zh', label: '中文', dir: 'ltr' },
  { code: 'km', label: 'ភាសាខ្មែរ', dir: 'ltr' },
  { code: 'uk', label: 'Українська', dir: 'ltr' }
];

const htmlRaw = readFileSync(HTML_PATH, 'utf8');
const jsRaw = readFileSync(JS_PATH, 'utf8');
const cssRaw = readFileSync(CSS_PATH, 'utf8');

let launcher;
let axe;
let activeController = null;

const AXE_OPTS = {
  runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
  rules: {
    // JSDOM does not compute real CSS visual contrast; palette tokens enforce AAA contrast ratios.
    'color-contrast': { enabled: false }
  }
};

beforeAll(() => {
  launcher = require2(JS_PATH);
  axe = require2('axe-core');
});

afterEach(() => {
  if (activeController && typeof activeController.destroy === 'function') {
    activeController.destroy();
    activeController = null;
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

function mountLauncherDom(urlSuffix = '') {
  try {
    window.history.replaceState(null, '', '/pps-launch.html' + urlSuffix);
  } catch (_) {}
  const parsed = new DOMParser().parseFromString(htmlRaw, 'text/html');
  document.documentElement.lang = parsed.documentElement.lang || 'en';
  document.documentElement.dir = parsed.documentElement.dir || 'ltr';
  document.head.innerHTML = '';
  const metaCsp = parsed.querySelector('meta[http-equiv="Content-Security-Policy"]');
  if (metaCsp) {
    document.head.appendChild(document.importNode(metaCsp, true));
  }
  const titleEl = document.createElement('title');
  titleEl.textContent = parsed.title;
  document.head.appendChild(titleEl);
  document.body.innerHTML = parsed.body.innerHTML;
  activeController = launcher.initLauncher(document, window);
  return activeController;
}

describe('Wave H Door 3 SpEd PLAAFP & 12-Language Family IEP Prep Card', () => {
  it('adds the dedicated ./packets-rti.html#plaafp card in Door 3 (Counselor & SpEd) bringing total to 25 cards', () => {
    const counselor = launcher.getRoleById('counselor');
    expect(counselor).toBeTruthy();
    expect(counselor.tools).toHaveLength(6);
    expect(launcher.getAllTools()).toHaveLength(25);

    const plaafpTool = launcher.getToolById('counselor-plaafp-iep');
    expect(plaafpTool).toBeTruthy();
    expect(plaafpTool.roleId).toBe('counselor');
    expect(plaafpTool.href).toBe('./packets-rti.html#plaafp');
    expect(plaafpTool.title).toBe('SpEd PLAAFP Evidence Bridge & 12-Language Family IEP Prep');
    expect(plaafpTool.description).toContain('DMGroup-aligned progress summaries');
    expect(plaafpTool.description).toContain('12-language caregiver IEP preparation sheets');

    mountLauncherDom('#role=counselor');
    const card = document.querySelector('#panel-counselor [data-tool-id="counselor-plaafp-iep"]');
    expect(card).toBeTruthy();
    expect(card.querySelector('a.tool-card-link').getAttribute('href')).toBe('./packets-rti.html#plaafp');
    expect(card.querySelector('.tool-card-path').textContent).toBe('packets-rti.html#plaafp');
    expect(card.querySelector('.tool-assign-btn').getAttribute('data-assign-tool')).toBe('counselor-plaafp-iep');

    // Searchable by PLAAFP and DMGroup
    const matches = launcher.filterTools('PLAAFP');
    expect(matches.map((m) => m.id)).toContain('counselor-plaafp-iep');
  });
});

describe('Wave H 12-Language PPS Switcher, RTL Arabic, URL Init, and Multilingual Link Forwarding', () => {
  it('exports all 12 PPS vital-document languages on PPS_LANGUAGES matching #pps-lang-select 1-to-1', () => {
    expect(Array.isArray(launcher.PPS_LANGUAGES)).toBe(true);
    expect(launcher.PPS_LANGUAGES).toHaveLength(12);
    expect(
      launcher.PPS_LANGUAGES.map((l) => ({ code: l.code, label: l.label, dir: l.dir }))
    ).toEqual(EXPECTED_12_LANGS);

    mountLauncherDom();
    const select = document.getElementById('pps-lang-select');
    expect(select).toBeTruthy();
    expect(select.value).toBe('en');
    const options = [...select.querySelectorAll('option')].map((o) => ({
      code: o.value,
      label: o.textContent
    }));
    expect(options).toEqual(EXPECTED_12_LANGS.map(({ code, label }) => ({ code, label })));
  });

  it('localizes hero, search, top-bar buttons, all 5 role doors, card actions, and privacy footer across all 12 languages', () => {
    mountLauncherDom();
    const enTitle = document.querySelector('.hero-title').textContent;
    const enSubtitle = document.querySelector('.hero-subtitle').textContent;
    const enPrivacyTag = document.getElementById('privacy-badge-tag').textContent;

    for (const lang of EXPECTED_12_LANGS) {
      const result = launcher.applyLauncherLanguage(lang.code);
      expect(result.code).toBe(lang.code);
      expect(result.dir).toBe(lang.dir);
      expect(document.documentElement.lang).toBe(lang.code);
      expect(document.documentElement.dir).toBe(lang.dir);
      expect(document.getElementById('pps-lang-select').value).toBe(lang.code);

      const heroTitle = document.querySelector('.hero-title').textContent.trim();
      const heroSubtitle = document.querySelector('.hero-subtitle').textContent.trim();
      const searchLabel = document.querySelector('label[for="tool-search"]').textContent.trim();
      const searchPlaceholder = document.getElementById('tool-search').getAttribute('placeholder').trim();
      const tourBtn = document.getElementById('tour-btn').textContent.trim();
      const qsBtn = document.getElementById('quickstart-btn').textContent.trim();
      const itBtn = document.getElementById('it-check-btn').textContent.trim();
      const contrastBtn = document.getElementById('contrast-toggle').textContent.trim();
      const privacyTag = document.getElementById('privacy-badge-tag').textContent.trim();
      const privacyText = document.getElementById('privacy-badge-text').textContent.trim();

      for (const val of [heroTitle, heroSubtitle, searchLabel, searchPlaceholder, tourBtn, qsBtn, itBtn, contrastBtn, privacyTag, privacyText]) {
        expect(val.length, `Non-empty UI label in ${lang.code}`).toBeGreaterThan(0);
      }

      // All 5 Role Door tab labels & panel descriptions localized
      for (const roleId of ['k5', '612', 'counselor', 'pae', 'admin']) {
        const tabTitle = document.querySelector(`#tab-${roleId} .role-tab-title`).textContent.trim();
        const panelTitle = document.querySelector(`#panel-${roleId} .panel-title`).textContent.trim();
        const panelSummary = document.querySelector(`#panel-${roleId} .panel-summary`).textContent.trim();
        const panelQsBtn = document.querySelector(`#panel-${roleId} .panel-quickstart-btn`).textContent.trim();
        expect(tabTitle).toBe(panelTitle);
        expect(panelSummary.length).toBeGreaterThan(10);
        expect(panelQsBtn.length).toBeGreaterThan(3);
      }

      // Card open/assign action labels localized (with RTL arrow for Arabic)
      const firstOpen = document.querySelector('.tool-card-open').textContent;
      const firstAssign = document.querySelector('.tool-assign-btn').textContent.trim();
      expect(firstAssign.length).toBeGreaterThan(2);
      if (lang.dir === 'rtl') {
        expect(firstOpen).toContain('\u2190');
      } else {
        expect(firstOpen).toContain('\u2192');
      }

      if (lang.code !== 'en') {
        expect(heroSubtitle, `Localized subtitle for ${lang.code}`).not.toBe(enSubtitle);
        expect(privacyTag, `Localized privacy tag for ${lang.code}`).not.toBe(enPrivacyTag);
        expect(heroTitle.length).toBeGreaterThan(5);
      } else {
        expect(heroTitle).toBe(enTitle);
        expect(heroSubtitle).toBe(enSubtitle);
        expect(privacyTag).toBe(enPrivacyTag);
      }
    }
  });

  it('auto-sets dir="rtl" and lang="ar" on Arabic selection and via ?lang=ar / #lang=ar initial load', () => {
    // 1. ?lang=ar initial load
    mountLauncherDom('?lang=ar');
    expect(document.documentElement.lang).toBe('ar');
    expect(document.documentElement.dir).toBe('rtl');
    expect(document.getElementById('pps-lang-select').value).toBe('ar');
    expect(document.querySelector('.hero-title').textContent).toContain('بورتلاند');

    activeController.destroy();
    activeController = null;

    // 2. ?lang=pt initial load -> LTR Portuguese
    mountLauncherDom('?lang=pt');
    expect(document.documentElement.lang).toBe('pt');
    expect(document.documentElement.dir).toBe('ltr');
    expect(document.getElementById('pps-lang-select').value).toBe('pt');
    expect(document.getElementById('it-check-btn').textContent).toContain('Chromebook');

    activeController.destroy();
    activeController = null;

    // 3. #role=counselor&lang=ar hash init
    mountLauncherDom('#role=counselor&lang=ar');
    expect(activeController.getActiveRoleId()).toBe('counselor');
    expect(document.documentElement.lang).toBe('ar');
    expect(document.documentElement.dir).toBe('rtl');

    // 4. Switching via #pps-lang-select dropdown back to English restores dir="ltr" and lang="en"
    const select = document.getElementById('pps-lang-select');
    select.value = 'en';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    expect(document.documentElement.lang).toBe('en');
    expect(document.documentElement.dir).toBe('ltr');
    expect(document.querySelector('.hero-title').textContent).toBe('AlloFlow — Portland Public Schools Toolkit');
  });

  it('forwards ?lang=<code> cleanly to pae-study.html, allopedia-k3.html, and packets-sel.html while preserving hashes and static ROLES', () => {
    // Pure helper checks
    expect(launcher.applyLangToHref('./pae-study.html', 'ar')).toBe('./pae-study.html?lang=ar');
    expect(launcher.applyLangToHref('./pae-study.html#coach', 'ar')).toBe('./pae-study.html?lang=ar#coach');
    expect(launcher.applyLangToHref('./allopedia-k3.html', 'pt')).toBe('./allopedia-k3.html?lang=pt');
    expect(launcher.applyLangToHref('./packets-sel.html', 'so')).toBe('./packets-sel.html?lang=so');
    expect(launcher.applyLangToHref('./packets-sel.html#ppra', 'uk')).toBe('./packets-sel.html?lang=uk#ppra');
    expect(launcher.applyLangToHref('./pae-study.html?lang=ar#coach', 'en')).toBe('./pae-study.html#coach');
    expect(launcher.applyLangToHref('./packets-rti.html#plaafp', 'ar')).toBe('./packets-rti.html#plaafp');
    expect(launcher.applyLangToHref('./index.html?launch=typing', 'ar')).toBe('./index.html?launch=typing');

    // DOM forwarding on Arabic load
    mountLauncherDom('?lang=ar');
    expect(document.querySelector('[data-tool-id="k5-allopedia"] a.tool-card-link').getAttribute('href')).toBe('./allopedia-k3.html?lang=ar');
    expect(document.querySelector('[data-tool-id="k5-sel-advisory"] a.tool-card-link').getAttribute('href')).toBe('./packets-sel.html?lang=ar');
    expect(document.querySelector('[data-tool-id="counselor-mtss-rollup"] a.tool-card-link').getAttribute('href')).toBe('./packets-sel.html?lang=ar');
    expect(document.querySelector('[data-tool-id="counselor-ppra-letters"] a.tool-card-link').getAttribute('href')).toBe('./packets-sel.html?lang=ar#ppra');
    expect(document.querySelector('[data-tool-id="pae-learner-mode"] a.tool-card-link').getAttribute('href')).toBe('./pae-study.html?lang=ar');
    expect(document.querySelector('[data-tool-id="pae-coach-tools"] a.tool-card-link').getAttribute('href')).toBe('./pae-study.html?lang=ar#coach');

    // Non-multilingual links stay untouched
    expect(document.querySelector('[data-tool-id="counselor-plaafp-iep"] a.tool-card-link').getAttribute('href')).toBe('./packets-rti.html#plaafp');
    expect(document.querySelector('[data-tool-id="k5-typing"] a.tool-card-link').getAttribute('href')).toBe('./index.html?launch=typing');
    expect(document.querySelector('[data-tool-id="admin-ada-workbench"] a.tool-card-link').getAttribute('href')).toBe('./ada-title2-workbench.html');

    // Dynamic search cards also forward ?lang=ar
    activeController.applySearch('AlloPedia');
    const searchLink = document.querySelector('#search-results-grid [data-tool-id="k5-allopedia"] a.tool-card-link');
    expect(searchLink.getAttribute('href')).toBe('./allopedia-k3.html?lang=ar');

    // Switching back to English strips ?lang= cleanly
    launcher.applyLauncherLanguage('en');
    expect(document.querySelector('[data-tool-id="pae-coach-tools"] a.tool-card-link').getAttribute('href')).toBe('./pae-study.html#coach');
    expect(document.querySelector('[data-tool-id="counselor-ppra-letters"] a.tool-card-link').getAttribute('href')).toBe('./packets-sel.html#ppra');
    expect(document.querySelector('[data-tool-id="k5-allopedia"] a.tool-card-link').getAttribute('href')).toBe('./allopedia-k3.html');

    // Static ROLES catalog hrefs remain completely unmutated
    const staticHrefs = launcher.getAllTools().map((t) => t.href);
    expect(staticHrefs).toContain('./pae-study.html');
    expect(staticHrefs).toContain('./pae-study.html#coach');
    expect(staticHrefs).toContain('./allopedia-k3.html');
    expect(staticHrefs).toContain('./packets-sel.html');
    expect(staticHrefs).toContain('./packets-sel.html#ppra');
    expect(staticHrefs).toContain('./packets-rti.html#plaafp');
    expect(staticHrefs.some((h) => h.includes('?lang='))).toBe(false);
  });
});

describe('Wave H Strict CSP, Security, RTL CSS, 3-Way Mirror Parity, and axe-core Audit (English & Arabic RTL)', () => {
  it('preserves strict CSP, zero inline scripts/styles/handlers, zero innerHTML, zero external URLs, zero storage, RTL CSS, and 3-way mirrors', () => {
    const expectedCsp = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
    expect(htmlRaw).toContain(`content="${expectedCsp}"`);
    expect(htmlRaw).not.toMatch(/https?:\/\//i);
    expect(jsRaw).not.toMatch(/https?:\/\//i);
    expect(cssRaw).not.toMatch(/https?:\/\//i);
    expect(jsRaw).not.toMatch(/\.innerHTML\s*=/);
    expect(jsRaw).not.toMatch(/localStorage|sessionStorage|document\.cookie|indexedDB/);
    expect(jsRaw).not.toMatch(/\bfetch\s*\(|XMLHttpRequest|navigator\.sendBeacon|WebSocket/);
    expect(jsRaw).not.toMatch(/setAttribute\s*\(\s*['"]style['"]/);
    expect(cssRaw).toContain('html[dir="rtl"]');

    const parsed = new DOMParser().parseFromString(htmlRaw, 'text/html');
    expect(parsed.querySelectorAll('script')).toHaveLength(1);
    expect(parsed.querySelectorAll('style')).toHaveLength(0);
    const allEls = [...parsed.querySelectorAll('*')];
    expect(allEls.filter((el) => el.hasAttribute('style'))).toEqual([]);
    expect(allEls.flatMap((el) => [...el.attributes].filter((a) => /^on[a-z]+/i.test(a.name)))).toEqual([]);

    for (const fileName of ['pps-launch.html', 'pps-launch.js', 'pps-launch.css']) {
      const rootBytes = readFileSync(resolve(ROOT, fileName), 'utf8');
      for (const dir of MIRROR_DIRS) {
        const target = resolve(dir, fileName);
        expect(existsSync(target), `Missing ${fileName} in ${dir}`).toBe(true);
        expect(readFileSync(target, 'utf8'), `Mirror parity for ${fileName} in ${dir}`).toBe(rootBytes);
      }
    }
  });

  it('passes axe-core WCAG 2.1 AA with ZERO violations in both English (LTR) and Arabic (RTL, all doors + search + high contrast)', async () => {
    // 1. English LTR (including Door 3 with new SpEd PLAAFP card)
    mountLauncherDom('#role=counselor');
    const enAudit = await axe.run(document.documentElement, AXE_OPTS);
    expect(
      enAudit.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.html).join(' | ')}`),
      'axe-core violations in English LTR'
    ).toEqual([]);

    activeController.destroy();
    activeController = null;

    // 2. Arabic RTL across default door, Door 3 (PLAAFP), active search, and high contrast
    mountLauncherDom('?lang=ar');
    expect(document.documentElement.dir).toBe('rtl');
    expect(document.documentElement.lang).toBe('ar');

    const arDefaultAudit = await axe.run(document.documentElement, AXE_OPTS);
    expect(
      arDefaultAudit.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.html).join(' | ')}`),
      'axe-core violations in Arabic RTL default view'
    ).toEqual([]);

    document.getElementById('tab-counselor').click();
    const arCounselorAudit = await axe.run(document.documentElement, AXE_OPTS);
    expect(
      arCounselorAudit.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.html).join(' | ')}`),
      'axe-core violations in Arabic RTL Door 3'
    ).toEqual([]);

    activeController.applySearch('PLAAFP');
    document.getElementById('contrast-toggle').click();
    const arSearchHcAudit = await axe.run(document.documentElement, AXE_OPTS);
    expect(
      arSearchHcAudit.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.html).join(' | ')}`),
      'axe-core violations in Arabic RTL search + high-contrast'
    ).toEqual([]);
  });
});
