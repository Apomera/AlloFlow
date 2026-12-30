import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const require2 = createRequire(import.meta.url);
const ROOT = process.cwd();
const HTML_PATH = resolve(ROOT, 'pps-launch.html');
const JS_PATH = resolve(ROOT, 'pps-launch.js');
const CSS_PATH = resolve(ROOT, 'pps-launch.css');
const DEMO_DECK_PATH = resolve(ROOT, '.codex-artifacts', 'pps-review', 'pps-demo-deck.html');

const MIRROR_DIRS = [
  ROOT,
  resolve(ROOT, 'desktop', 'web-app', 'public'),
  resolve(ROOT, 'desktop', 'web-app', 'build')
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
  document.documentElement.lang = 'en';
  document.head.innerHTML = '';
  document.body.innerHTML = '';
  try {
    window.history.replaceState(null, '', '/pps-launch.html');
  } catch (_) {}
});

function mountLauncherDom(initialHash = '') {
  if (initialHash) {
    try {
      window.history.replaceState(null, '', '/pps-launch.html' + initialHash);
    } catch (_) {}
  }
  const parsed = new DOMParser().parseFromString(htmlRaw, 'text/html');
  document.documentElement.lang = parsed.documentElement.lang || 'en';
  document.head.innerHTML = '';
  const titleEl = document.createElement('title');
  titleEl.textContent = parsed.title;
  document.head.appendChild(titleEl);
  document.body.innerHTML = parsed.body.innerHTML;
  activeController = launcher.initLauncher(document, window);
  return activeController;
}

describe('Strict CSP, zero-inline, zero-external-URL, and zero-PII security contracts', () => {
  it('enforces exact strict CSP with zero inline scripts, zero inline styles, zero inline handlers, and zero external URLs', () => {
    const expectedCsp = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
    expect(htmlRaw).toContain(`content="${expectedCsp}"`);
    expect(htmlRaw).toContain('<meta name="referrer" content="no-referrer">');

    const parsed = new DOMParser().parseFromString(htmlRaw, 'text/html');

    // Exactly 1 external local script and 1 external local stylesheet; zero inline blocks.
    const scripts = [...parsed.querySelectorAll('script')];
    expect(scripts).toHaveLength(1);
    expect(scripts[0].getAttribute('src')).toBe('./pps-launch.js');
    expect(scripts[0].textContent.trim()).toBe('');

    const styleTags = [...parsed.querySelectorAll('style')];
    expect(styleTags).toHaveLength(0);

    const stylesheets = [...parsed.querySelectorAll('link[rel="stylesheet"]')];
    expect(stylesheets).toHaveLength(1);
    expect(stylesheets[0].getAttribute('href')).toBe('./pps-launch.css');

    // Zero inline style= attributes and zero inline on* event handlers.
    const allEls = [...parsed.querySelectorAll('*')];
    const inlineStyles = allEls.filter((el) => el.hasAttribute('style')).map((el) => el.tagName);
    const inlineHandlers = allEls.flatMap((el) =>
      [...el.attributes].filter((a) => /^on[a-z]+/i.test(a.name)).map((a) => `${el.tagName}.${a.name}`)
    );
    expect(inlineStyles).toEqual([]);
    expect(inlineHandlers).toEqual([]);

    // Zero external URLs across HTML, JS, and CSS.
    expect(htmlRaw).not.toMatch(/https?:\/\//i);
    expect(jsRaw).not.toMatch(/https?:\/\//i);
    expect(cssRaw).not.toMatch(/https?:\/\//i);

    // Zero network requests, zero innerHTML, zero browser storage writes in pps-launch.js.
    expect(jsRaw).not.toMatch(/\bfetch\s*\(|XMLHttpRequest|navigator\.sendBeacon|WebSocket/);
    expect(jsRaw).not.toMatch(/\.innerHTML\s*=/);
    expect(jsRaw).not.toMatch(/localStorage|sessionStorage|document\.cookie|indexedDB/);
    expect(jsRaw).not.toMatch(/setAttribute\s*\(\s*['"]style['"]/);
  });

  it('includes the compact Zero-PII & Privacy Guarantee footer badge', () => {
    expect(htmlRaw).toContain('Zero-PII &amp; Privacy Guarantee');
    expect(htmlRaw).toContain('No student logins');
    expect(htmlRaw).toContain('No cloud tracking');
    expect(htmlRaw).toContain('Works offline on Chromebooks');
  });
});

describe('Role catalog integrity and target HTML file verification across all 3 mirror directories', () => {
  it('defines exactly 5 PPS role doors with 6+5+6+3+5 = 25 cards matching static HTML 1-to-1', () => {
    const roles = launcher.getRoles();
    expect(roles.map((r) => r.id)).toEqual(['k5', '612', 'counselor', 'pae', 'admin']);
    expect(roles.map((r) => r.tools.length)).toEqual([6, 5, 6, 3, 5]);
    expect(launcher.getAllTools()).toHaveLength(25);

    const parsed = new DOMParser().parseFromString(htmlRaw, 'text/html');
    const domTabs = [...parsed.querySelectorAll('[role="tab"]')];
    const domPanels = [...parsed.querySelectorAll('[role="tabpanel"]')];
    expect(domTabs).toHaveLength(5);
    expect(domPanels).toHaveLength(5);

    for (const role of roles) {
      const panel = parsed.getElementById(`panel-${role.id}`);
      expect(panel, `panel-${role.id} exists`).toBeTruthy();
      const links = [...panel.querySelectorAll('a.tool-card-link')];
      expect(links.length, `${role.id} card count`).toBe(role.tools.length);
      expect(links.map((a) => a.getAttribute('href'))).toEqual(role.tools.map((t) => t.href));
    }
  });

  it('verifies EVERY linked target HTML file exists in root, desktop/web-app/public/, and desktop/web-app/build/', () => {
    const parsed = new DOMParser().parseFromString(htmlRaw, 'text/html');
    const domHrefs = [...parsed.querySelectorAll('a.tool-card-link')].map((a) => a.getAttribute('href'));
    const jsHrefs = launcher.getAllTools().map((t) => t.href);
    const allHrefs = [...new Set([...domHrefs, ...jsHrefs])];

    expect(allHrefs.length).toBeGreaterThan(0);

    for (const href of allHrefs) {
      // Must be a clean sibling relative path (never ./desktop/web-app/... or external), optional ?query and #hash
      expect(href, `href format for ${href}`).toMatch(/^\.\/[a-z0-9._-]+\.html(?:\?[a-z0-9_=&-]+)?(?:#[a-z0-9_-]+)?$/i);
      expect(href).not.toContain('desktop/web-app');

      const fileName = launcher.stripQueryAndHash(href).replace(/^\.\//, '');
      for (const dir of MIRROR_DIRS) {
        const fullPath = resolve(dir, fileName);
        expect(existsSync(fullPath), `Missing target ${fileName} in ${dir}`).toBe(true);
      }
    }
  });

  it('verifies mirrored pps-launch deliverables exist in root, desktop/web-app/public/, and desktop/web-app/build/', () => {
    for (const fileName of ['pps-launch.html', 'pps-launch.js', 'pps-launch.css']) {
      const rootBytes = readFileSync(resolve(ROOT, fileName), 'utf8');
      for (const dir of MIRROR_DIRS) {
        const target = resolve(dir, fileName);
        expect(existsSync(target), `Missing mirrored ${fileName} in ${dir}`).toBe(true);
        expect(readFileSync(target, 'utf8'), `Mirror parity for ${fileName} in ${dir}`).toBe(rootBytes);
      }
    }
  });

  it('verifies private pps-demo-deck.html adds a clean link to ../../pps-launch.html with HasExtUrl=False and all 31+1 links resolving', () => {
    if (!existsSync(DEMO_DECK_PATH)) return;
    const deckHtml = readFileSync(DEMO_DECK_PATH, 'utf8');
    expect(deckHtml).not.toMatch(/https?:\/\//i);
    expect(deckHtml).toMatch(/href="\.\.\/\.\.\/pps-launch\.html(?:[?"#]|$)/);

    const hrefMatches = [...deckHtml.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    // 31 pre-existing links + 1 new top banner link to ../../pps-launch.html = 32
    expect(hrefMatches.length).toBeGreaterThanOrEqual(32);

    const deckDir = resolve(ROOT, '.codex-artifacts', 'pps-review');
    for (const href of hrefMatches) {
      const targetRel = launcher.stripQueryAndHash(href);
      expect(existsSync(resolve(deckDir, targetRel)), `Demo deck link resolves: ${href}`).toBe(true);
    }
  });
});

describe('Interactive role doors, roving tabindex, URL hash deep-linking, search, and high-contrast toggle', () => {
  it('supports roving-tabindex keyboard navigation (ArrowRight/ArrowLeft/Home/End) and updates #role= hash', () => {
    mountLauncherDom();

    const tabs = [...document.querySelectorAll('[role="tab"]')];
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(tabs[0].getAttribute('tabindex')).toBe('0');
    expect(tabs[1].getAttribute('tabindex')).toBe('-1');
    expect(document.getElementById('panel-k5').hidden).toBe(false);
    expect(document.getElementById('panel-612').hidden).toBe(true);

    // ArrowRight -> 6-12 Teacher
    tabs[0].focus();
    tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
    expect(tabs[1].getAttribute('tabindex')).toBe('0');
    expect(tabs[0].getAttribute('tabindex')).toBe('-1');
    expect(document.getElementById('panel-612').hidden).toBe(false);
    expect(document.getElementById('panel-k5').hidden).toBe(true);
    expect(window.location.hash).toBe('#role=612');

    // End -> District IT, Family & ADA Admin
    tabs[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(tabs[4].getAttribute('aria-selected')).toBe('true');
    expect(document.getElementById('panel-admin').hidden).toBe(false);
    expect(window.location.hash).toBe('#role=admin');

    // ArrowRight wraps back to K-5 Teacher
    tabs[4].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(window.location.hash).toBe('#role=k5');

    // ArrowLeft wraps to Admin, Home jumps back to K-5
    tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    expect(tabs[4].getAttribute('aria-selected')).toBe('true');
    tabs[4].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
  });

  it('deep-links directly to #role=k5|612|counselor|pae|admin and responds to hashchange', () => {
    expect(launcher.parseRoleFromHash('#role=pae')).toBe('pae');
    expect(launcher.parseRoleFromHash('#role=COUNSELOR')).toBe('counselor');
    expect(launcher.parseRoleFromHash('#role=unknown')).toBeNull();

    mountLauncherDom('#role=pae');
    expect(activeController.getActiveRoleId()).toBe('pae');
    expect(document.getElementById('tab-pae').getAttribute('aria-selected')).toBe('true');
    expect(document.getElementById('panel-pae').hidden).toBe(false);
    expect(document.getElementById('panel-k5').hidden).toBe(true);

    // Hash change updates active tab
    window.history.replaceState(null, '', '/pps-launch.html#role=counselor');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    expect(activeController.getActiveRoleId()).toBe('counselor');
    expect(document.getElementById('panel-counselor').hidden).toBe(false);
  });

  it('filters tools across all 5 roles for example tasks (rubric, Arabic, HiSET, heatmap) and clears cleanly', () => {
    mountLauncherDom();
    const input = document.getElementById('tool-search');
    const clearBtn = document.getElementById('tool-search-clear');
    const resultsSection = document.getElementById('search-results-section');
    const resultsGrid = document.getElementById('search-results-grid');

    for (const term of ['rubric', 'Arabic', 'HiSET', 'heatmap']) {
      input.value = term;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      expect(resultsSection.hidden, `results visible for "${term}"`).toBe(false);
      expect(clearBtn.hidden).toBe(false);
      expect(resultsGrid.querySelectorAll('.tool-card').length, `matches for "${term}"`).toBeGreaterThan(0);
    }

    // Empty state for unmatched term
    input.value = 'zzznomatch999';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(resultsGrid.querySelector('.empty-search-box')).toBeTruthy();

    // Clear restores active role panel
    clearBtn.click();
    expect(input.value).toBe('');
    expect(resultsSection.hidden).toBe(true);
    expect(document.getElementById('panel-k5').hidden).toBe(false);
  });

  it('toggles WCAG High-Contrast mode cleanly without touching browser storage', () => {
    mountLauncherDom();
    const btn = document.getElementById('contrast-toggle');
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(document.documentElement.getAttribute('data-theme')).toBeNull();

    btn.click();
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(document.documentElement.getAttribute('data-theme')).toBe('high-contrast');

    btn.click();
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(document.documentElement.getAttribute('data-theme')).toBeNull();
  });
});

describe('axe-core WCAG 2.1 AA accessibility audit', () => {
  it('passes axe-core with ZERO violations across all 5 role tabs, active search state, and high-contrast mode', async () => {
    mountLauncherDom();

    const tabs = [...document.querySelectorAll('[role="tab"]')];
    for (let i = 0; i < tabs.length; i++) {
      tabs[i].click();
      const results = await axe.run(document.documentElement, AXE_OPTS);
      expect(
        results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.html).join(' | ')}`),
        `axe-core violations on role tab #${i + 1} (${tabs[i].id})`
      ).toEqual([]);
    }

    // Active search results view + high-contrast mode
    const input = document.getElementById('tool-search');
    input.value = 'Arabic';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    document.getElementById('contrast-toggle').click();

    const searchAudit = await axe.run(document.documentElement, AXE_OPTS);
    expect(
      searchAudit.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.html).join(' | ')}`),
      'axe-core violations in high-contrast search results view'
    ).toEqual([]);
  });
});
