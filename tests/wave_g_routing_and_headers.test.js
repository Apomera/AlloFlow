import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const require2 = createRequire(import.meta.url);
const ROOT = process.cwd();
const HTML_PATH = resolve(ROOT, 'pps-launch.html');
const JS_PATH = resolve(ROOT, 'pps-launch.js');
const REDIRECTS_PATH = resolve(ROOT, '_redirects');
const HEADERS_PATH = resolve(ROOT, '_headers');

const MIRROR_DIRS = [
  ROOT,
  resolve(ROOT, 'desktop', 'web-app', 'public'),
  resolve(ROOT, 'desktop', 'web-app', 'build')
];

const htmlRaw = readFileSync(HTML_PATH, 'utf8');
const jsRaw = readFileSync(JS_PATH, 'utf8');
const redirectsRaw = readFileSync(REDIRECTS_PATH, 'utf8');
const headersRaw = readFileSync(HEADERS_PATH, 'utf8');

let launcher;
let activeController = null;

beforeAll(() => {
  launcher = require2(JS_PATH);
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

function parseHeadersFile(rawText) {
  const lines = rawText.split(/\r?\n/);
  const blocks = [];
  let current = null;
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    if (!/^\s/.test(line)) {
      current = { route: trimmed, directives: [] };
      blocks.push(current);
    } else if (current) {
      current.directives.push(trimmed);
    }
  }
  return blocks;
}

function mountWithFakeWindow(fakeLocation) {
  const parsed = new DOMParser().parseFromString(htmlRaw, 'text/html');
  document.documentElement.lang = parsed.documentElement.lang || 'en';
  document.head.innerHTML = '';
  const titleEl = document.createElement('title');
  titleEl.textContent = parsed.title;
  document.head.appendChild(titleEl);
  document.body.innerHTML = parsed.body.innerHTML;

  const fakeWin = {
    location: Object.assign({ search: '', hash: '' }, fakeLocation),
    history: {
      replaceState(_state, _title, url) {
        if (typeof url === 'string' && url.startsWith('#')) {
          fakeWin.location.hash = url;
        }
      }
    },
    addEventListener() {},
    removeEventListener() {},
    navigator: window.navigator,
    innerWidth: 1280,
    innerHeight: 800
  };

  activeController = launcher.initLauncher(document, fakeWin);
  return { controller: activeController, fakeWin };
}

describe('Wave G resolveAppEntryHref: production root vs /app/ vs 127.0.0.1 vs file:', () => {
  const launchKeys = ['typing', 'word-sounds', 'symbol-studio', 'educator-hub', 'family-survey'];

  it('resolves deployed production site-root URLs to /app/?launch=<key>', () => {
    const prodRootLocs = [
      { protocol: 'https:', hostname: 'alloflow-cdn.pages.dev', pathname: '/pps-launch.html' },
      { protocol: 'https:', hostname: 'alloflow-cdn.pages.dev', pathname: '/pps-launch' },
      { protocol: 'https:', hostname: 'alloflow.org', pathname: '/' },
      { protocol: 'http:', hostname: 'pps.example.org', pathname: '/pps-launch.html' }
    ];

    for (const loc of prodRootLocs) {
      for (const key of launchKeys) {
        expect(launcher.resolveAppEntryHref(key, loc)).toBe(`/app/?launch=${key}`);
      }
    }

    // Properly URI-encodes launchKey values
    expect(
      launcher.resolveAppEntryHref('custom key', {
        protocol: 'https:',
        hostname: 'alloflow-cdn.pages.dev',
        pathname: '/pps-launch.html'
      })
    ).toBe('/app/?launch=custom%20key');
  });

  it('keeps sibling ./index.html?launch=<key> when already inside /app/ or /desktop/web-app/', () => {
    const appSubdirLocs = [
      { protocol: 'https:', hostname: 'alloflow-cdn.pages.dev', pathname: '/app/pps-launch.html' },
      { protocol: 'https:', hostname: 'alloflow-cdn.pages.dev', pathname: '/app/' },
      { protocol: 'https:', hostname: 'alloflow-cdn.pages.dev', pathname: '/app' },
      { protocol: 'https:', hostname: 'alloflow-cdn.pages.dev', pathname: '/desktop/web-app/build/pps-launch.html' },
      { protocol: 'https:', hostname: 'alloflow-cdn.pages.dev', pathname: '/desktop/web-app/public/pps-launch.html' }
    ];

    for (const loc of appSubdirLocs) {
      for (const key of launchKeys) {
        expect(launcher.resolveAppEntryHref(key, loc)).toBe(`./index.html?launch=${key}`);
        // Even with preferAppSubdir: true, /app/ and /desktop/web-app/ keep ./index.html?launch=
        expect(launcher.resolveAppEntryHref(key, loc, { preferAppSubdir: true })).toBe(`./index.html?launch=${key}`);
      }
    }

    // String pathname forms
    expect(launcher.resolveAppEntryHref('typing', '/app/pps-launch.html')).toBe('./index.html?launch=typing');
    expect(launcher.resolveAppEntryHref('typing', '/desktop/web-app/build/pps-launch.html')).toBe('./index.html?launch=typing');
  });

  it('keeps sibling ./index.html?launch=<key> on 127.0.0.1, localhost, and file: unless preferAppSubdir is set', () => {
    const localLocs = [
      { protocol: 'http:', hostname: '127.0.0.1', pathname: '/pps-launch.html' },
      { protocol: 'http:', hostname: 'localhost', pathname: '/pps-launch.html' },
      { protocol: 'http:', hostname: '::1', pathname: '/pps-launch.html' },
      { protocol: 'file:', hostname: '', pathname: '/C:/Users/teacher/pps-launch.html' },
      { protocol: 'file:', hostname: '', pathname: '/Users/teacher/AlloFlow/pps-launch.html' }
    ];

    for (const loc of localLocs) {
      for (const key of launchKeys) {
        expect(launcher.resolveAppEntryHref(key, loc)).toBe(`./index.html?launch=${key}`);
      }
    }

    // Explicit opt-in overrides local/string root detection
    expect(
      launcher.resolveAppEntryHref(
        'typing',
        { protocol: 'http:', hostname: '127.0.0.1', pathname: '/pps-launch.html' },
        { preferAppSubdir: true }
      )
    ).toBe('/app/?launch=typing');
    expect(
      launcher.resolveAppEntryHref('educator-hub', '/pps-launch.html', { preferAppSubdir: true })
    ).toBe('/app/?launch=educator-hub');
    expect(
      launcher.resolveAppEntryHref('family-survey', '/pps-launch.html', { isRootMarketingHost: true })
    ).toBe('/app/?launch=family-survey');
  });

  it('wires resolveAppEntryHref into static cards, search result cards, Tour Step 2 links, and Assign share URLs on production root without mutating ROLES', () => {
    const prodLocation = {
      protocol: 'https:',
      hostname: 'alloflow-cdn.pages.dev',
      pathname: '/pps-launch.html',
      href: 'https://alloflow-cdn.pages.dev/pps-launch.html'
    };
    const { controller, fakeWin } = mountWithFakeWindow(prodLocation);

    // 1. Static cards with ?launch= rewrite to /app/?launch=...
    const expectedCards = [
      ['k5-typing', '/app/?launch=typing'],
      ['k5-word-sounds', '/app/?launch=word-sounds'],
      ['counselor-symbol-studio', '/app/?launch=symbol-studio'],
      ['admin-educator-workspace', '/app/?launch=educator-hub'],
      ['admin-family-survey', '/app/?launch=family-survey']
    ];
    for (const [toolId, expectedHref] of expectedCards) {
      const link = document.querySelector(`[data-tool-id="${toolId}"] a.tool-card-link`);
      expect(link, `card link for ${toolId}`).toBeTruthy();
      expect(link.getAttribute('href')).toBe(expectedHref);
    }

    // Non-index.html cards stay untouched sibling links
    expect(document.querySelector('[data-tool-id="k5-allopedia"] a.tool-card-link').getAttribute('href')).toBe('./allopedia-k3.html');
    expect(document.querySelector('[data-tool-id="pae-learner-mode"] a.tool-card-link').getAttribute('href')).toBe('./pae-study.html');
    expect(document.querySelector('[data-tool-id="admin-ada-workbench"] a.tool-card-link').getAttribute('href')).toBe('./ada-title2-workbench.html');

    // 2. Dynamic search results cards also resolve to /app/?launch=...
    controller.applySearch('typing');
    const searchTypingLink = document.querySelector('#search-results-grid [data-tool-id="k5-typing"] a.tool-card-link');
    expect(searchTypingLink).toBeTruthy();
    expect(searchTypingLink.getAttribute('href')).toBe('/app/?launch=typing');
    controller.applySearch('');

    // 3. Tour Step 2 links resolve to /app/?launch=... while Steps 3 & 4 stay sibling links
    controller.openTourModal(1);
    expect(document.getElementById('tour-open-educator-hub').getAttribute('href')).toBe('/app/?launch=educator-hub');
    expect(document.getElementById('tour-open-family-survey').getAttribute('href')).toBe('/app/?launch=family-survey');
    controller.goToTourStep(2);
    expect(document.getElementById('tour-try-sample-heatmap').getAttribute('href')).toBe('./packets-results.html');
    controller.goToTourStep(3);
    expect(document.getElementById('tour-open-pae-lab').getAttribute('href')).toBe('./pae-study.html');

    // 4. Assign/QR share URL points to /app/?launch=... rather than root marketing index.html
    expect(launcher.resolveToolShareUrl('./index.html?launch=typing', fakeWin)).toBe(
      'https://alloflow-cdn.pages.dev/app/?launch=typing'
    );

    // 5. Static ROLES catalog and TOUR_STEPS defaults remain untouched ./index.html?launch=...
    const catalogHrefs = launcher.getAllTools().map((t) => t.href);
    expect(catalogHrefs).toContain('./index.html?launch=typing');
    expect(catalogHrefs).toContain('./index.html?launch=educator-hub');
    expect(catalogHrefs).toContain('./index.html?launch=family-survey');
    expect(catalogHrefs).toContain('./index.html?launch=symbol-studio');
    expect(catalogHrefs).toContain('./index.html?launch=word-sounds');
  });

  it('keeps sibling ./index.html?launch=... links when mounted inside /app/pps-launch.html on production', () => {
    const appLocation = {
      protocol: 'https:',
      hostname: 'alloflow-cdn.pages.dev',
      pathname: '/app/pps-launch.html',
      href: 'https://alloflow-cdn.pages.dev/app/pps-launch.html'
    };
    const { controller, fakeWin } = mountWithFakeWindow(appLocation);

    expect(document.querySelector('[data-tool-id="k5-typing"] a.tool-card-link').getAttribute('href')).toBe(
      './index.html?launch=typing'
    );
    controller.openTourModal(1);
    expect(document.getElementById('tour-open-educator-hub').getAttribute('href')).toBe('./index.html?launch=educator-hub');
    expect(document.getElementById('tour-open-family-survey').getAttribute('href')).toBe('./index.html?launch=family-survey');
    expect(launcher.resolveToolShareUrl('./index.html?launch=typing', fakeWin)).toBe(
      'https://alloflow-cdn.pages.dev/app/index.html?launch=typing'
    );
  });
});

describe('Wave G Cloudflare Pages _redirects PPS vanity routes & generated block integrity', () => {
  it('defines all 5 PPS vanity redirects cleanly with zero duplicate routes', () => {
    const expectedRules = [
      '/pps /app/pps-launch.html 302',
      '/pps-tour /app/pps-launch.html?tour=1 302',
      '/pae /pae-study.html 302',
      '/ada /ada-title2-workbench.html 302',
      '/k3 /allopedia-k3.html 302'
    ];

    const nonCommentLines = redirectsRaw
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('#'));

    for (const rule of expectedRules) {
      expect(nonCommentLines, `Missing redirect rule: ${rule}`).toContain(rule);
    }

    // Zero duplicate source paths across the entire _redirects file
    const seenSources = new Map();
    const duplicates = [];
    for (const line of nonCommentLines) {
      const source = line.split(/\s+/)[0];
      if (seenSources.has(source)) {
        duplicates.push(source);
      } else {
        seenSources.set(source, line);
      }
    }
    expect(duplicates).toEqual([]);
  });

  it('keeps the generated STEM deep-links block and Pack links block completely intact', () => {
    const stemStart = redirectsRaw.indexOf('# __ALLO_STEM_DEEP_LINKS_BEGIN__');
    const stemEnd = redirectsRaw.indexOf('# __ALLO_STEM_DEEP_LINKS_END__');
    expect(stemStart).toBeGreaterThanOrEqual(0);
    expect(stemEnd).toBeGreaterThan(stemStart);

    const stemBlock = redirectsRaw.slice(stemStart, stemEnd);
    expect(stemBlock).toContain('/water-cycle /app/?tool=waterCycle 302');
    expect(stemBlock).toContain('/typing-practice /app/?tool=typingPractice 302');
    expect(stemBlock).not.toContain('/pps ');
    expect(stemBlock).not.toContain('/pps-tour ');
    expect(stemBlock).not.toContain('/pae ');
    expect(stemBlock).not.toContain('/ada ');
    expect(stemBlock).not.toContain('/k3 ');

    const packStart = redirectsRaw.indexOf('# __ALLO_PACK_LINKS_BEGIN__');
    const packEnd = redirectsRaw.indexOf('# __ALLO_PACK_LINKS_END__');
    expect(packStart).toBeGreaterThan(stemEnd);
    expect(packEnd).toBeGreaterThan(packStart);

    // PPS vanity redirects sit cleanly after the generated Pack links block
    const tail = redirectsRaw.slice(packEnd);
    expect(tail).toContain('/pps /app/pps-launch.html 302');
    expect(tail).toContain('/pps-tour /app/pps-launch.html?tour=1 302');
    expect(tail).toContain('/pae /pae-study.html 302');
    expect(tail).toContain('/ada /ada-title2-workbench.html 302');
    expect(tail).toContain('/k3 /allopedia-k3.html 302');
  });

  it('keeps _redirects mirrored in parity across root, desktop/web-app/public, and desktop/web-app/build', () => {
    const buildDir = resolve(ROOT, 'desktop', 'web-app', 'build');
    for (const dir of MIRROR_DIRS) {
      if (dir === buildDir && !existsSync(buildDir)) continue;
      const target = resolve(dir, '_redirects');
      expect(existsSync(target), `Missing _redirects in ${dir}`).toBe(true);
      expect(readFileSync(target, 'utf8'), `_redirects parity in ${dir}`).toBe(redirectsRaw);
    }
  });
});

describe('Wave G Cloudflare Pages _headers security & cache rules', () => {
  it('enforces immutable audio caching, strict PPS/ADA framing & referrer headers, and no-cache offline SW rules with zero duplicate blocks', () => {
    const blocks = parseHeadersFile(headersRaw);
    const routeCounts = new Map();
    const byRoute = new Map();

    for (const block of blocks) {
      routeCounts.set(block.route, (routeCounts.get(block.route) || 0) + 1);
      byRoute.set(block.route, block.directives);
    }

    // Zero duplicate route blocks anywhere in _headers
    const dupRoutes = [...routeCounts.entries()].filter(([, count]) => count > 1).map(([route]) => route);
    expect(dupRoutes).toEqual([]);

    // Immutable studio audio rules
    for (const audioRoute of ['/pae_audio/*', '/allopedia_audio/*']) {
      const directives = byRoute.get(audioRoute);
      expect(directives, `Missing _headers block for ${audioRoute}`).toBeTruthy();
      expect(directives).toContain('Cache-Control: public, max-age=31536000, immutable');
      expect(directives).toContain('X-Content-Type-Options: nosniff');
    }

    // Strict security headers for PPS launcher & ADA workbench
    for (const secRoute of ['/pps-launch*', '/ada-title2-workbench*']) {
      const directives = byRoute.get(secRoute);
      expect(directives, `Missing _headers block for ${secRoute}`).toBeTruthy();
      expect(directives).toContain('X-Frame-Options: DENY');
      expect(directives).toContain('Referrer-Policy: no-referrer');
      expect(directives).toContain('X-Content-Type-Options: nosniff');
    }

    // Offline service worker no-cache rules
    for (const swRoute of ['/pae-offline-sw.js', '/allopedia-offline-sw.js']) {
      const directives = byRoute.get(swRoute);
      expect(directives, `Missing _headers block for ${swRoute}`).toBeTruthy();
      expect(directives).toContain('Cache-Control: no-cache');
      expect(directives).toContain('X-Content-Type-Options: nosniff');
    }

    // Existing core blocks preserved
    expect(byRoute.get('/*')).toContain('X-Content-Type-Options: nosniff');
    expect(byRoute.get('/app/*')).toContain('X-Frame-Options: SAMEORIGIN');
  });

  it('preserves strict CSP invariants and 3-way mirror parity for pps-launch.js', () => {
    expect(jsRaw).not.toMatch(/https?:\/\//i);
    expect(jsRaw).not.toMatch(/\.innerHTML\s*=/);
    expect(jsRaw).not.toMatch(/localStorage|sessionStorage|document\.cookie|indexedDB/);
    expect(jsRaw).not.toMatch(/\bfetch\s*\(|XMLHttpRequest|navigator\.sendBeacon|WebSocket/);
    expect(jsRaw).not.toMatch(/setAttribute\s*\(\s*['"]style['"]/);

    const buildDir = resolve(ROOT, 'desktop', 'web-app', 'build');
    for (const dir of MIRROR_DIRS) {
      if (dir === buildDir && !existsSync(buildDir)) continue;
      const target = resolve(dir, 'pps-launch.js');
      expect(existsSync(target), `Missing pps-launch.js in ${dir}`).toBe(true);
      expect(readFileSync(target, 'utf8'), `pps-launch.js mirror parity in ${dir}`).toBe(jsRaw);
    }
  });
});
