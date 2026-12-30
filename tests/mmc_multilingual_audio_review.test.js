import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const require2 = createRequire(import.meta.url);
const ROOT = process.cwd();

const REVIEW_HTML_PATH = resolve(ROOT, 'review_kits', 'pps-multilingual-audio-review.html');
const REVIEW_JS_PATH = resolve(ROOT, 'review_kits', 'pps-multilingual-audio-review.js');
const REVIEW_CSS_PATH = resolve(ROOT, 'review_kits', 'pps-multilingual-audio-review.css');
const HEADERS_PATH = resolve(ROOT, '_headers');
const LAUNCH_HTML_PATH = resolve(ROOT, 'pps-launch.html');
const LAUNCH_JS_PATH = resolve(ROOT, 'pps-launch.js');
const BUNDLER_PATH = resolve(ROOT, 'dev-tools', 'build_pps_district_bundle.cjs');

const MIRROR_DIRS = [
  ROOT,
  resolve(ROOT, 'desktop', 'web-app', 'public'),
  resolve(ROOT, 'desktop', 'web-app', 'build')
];

const AXE_OPTS = {
  runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
  rules: {
    // JSDOM does not compute real CSS visual contrast; palette tokens enforce AA+/AAA ratios.
    'color-contrast': { enabled: false }
  }
};

const htmlRaw = readFileSync(REVIEW_HTML_PATH, 'utf8');
const jsRaw = readFileSync(REVIEW_JS_PATH, 'utf8');
const cssRaw = readFileSync(REVIEW_CSS_PATH, 'utf8');

let mmcReview;
let ppsBundler;
let trustEvidence;
let axe;
let activeController = null;

beforeAll(() => {
  window.__ALLO_MMC_REVIEW_NO_AUTO_INIT__ = true;
  mmcReview = require2(REVIEW_JS_PATH);
  ppsBundler = require2(BUNDLER_PATH);
  trustEvidence = require2(resolve(ROOT, 'dev-tools', 'generate_pps_trust_evidence.cjs'));
  axe = require2('axe-core');
});

afterEach(() => {
  if (activeController && typeof activeController.destroy === 'function') {
    activeController.destroy();
    activeController = null;
  }
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.lang = 'en';
  document.documentElement.dir = 'ltr';
  document.head.innerHTML = '';
  document.body.innerHTML = '';
  try {
    window.history.replaceState(null, '', '/review_kits/pps-multilingual-audio-review.html');
  } catch (_) {}
});

function buildSampleManifests() {
  return {
    '../allopedia_audio/manifest.json': {
      schemaVersion: 1,
      voiceTier: 'Chirp3-HD + Gemini-TTS',
      clips: {
        'sea-otter-so': {
          file: 'sea-otter-so.mp3',
          articleId: 'sea-otter',
          category: 'animals',
          lang: 'so',
          languageCode: 'so-SO',
          voice: 'Leda',
          bytes: 38400,
          sha256: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'
        },
        'sea-otter-ar': {
          file: 'sea-otter-ar.mp3',
          articleId: 'sea-otter',
          category: 'animals',
          lang: 'ar',
          languageCode: 'ar-XA',
          voice: 'ar-XA-Chirp3-HD-Aoede',
          bytes: 39100,
          sha256: 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb'
        }
      }
    },
    '../pae_multilingual_audio/manifest.json': {
      languages: ['en', 'es', 'ar', 'so', 'sw'],
      phraseCount: 60,
      clipCount: 720,
      clips: {
        'ar/pb-lab-01': {
          file: 'ar/pb-lab-01.mp3',
          lang: 'ar',
          phraseId: 'pb-lab-01',
          category: 'learning-lab',
          voice: 'Kore',
          text: 'أنا على قائمة الانتظار لفصول اللغة الإنجليزية ESOL.',
          bytes: 18400,
          sha256: 'cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc'
        },
        'so/pb-lab-01': {
          file: 'so/pb-lab-01.mp3',
          lang: 'so',
          phraseId: 'pb-lab-01',
          category: 'learning-lab',
          voice: 'Leda',
          text: 'Waxaan ku jiraa liiska sugitaanka ee fasalka ESOL.',
          bytes: 17900,
          sha256: 'dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd'
        },
        'sw/pb-lab-01': {
          file: 'sw/pb-lab-01.mp3',
          lang: 'sw',
          phraseId: 'pb-lab-01',
          category: 'learning-lab',
          voice: 'Aoede',
          text: 'Niko kwenye orodha ya kusubiri ya madarasa ya ESOL.',
          bytes: 17100,
          sha256: 'eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee'
        }
      }
    },
    '../pae_audio/manifest.json': {
      model: 'gemini-3.8-flash-tts',
      clipCount: 237,
      clips: {
        'esol-esol-l1-01': {
          file: 'esol-esol-l1-01.mp3',
          category: 'esol_workforce',
          itemId: 'esol-l1-01',
          voice: 'Kore',
          bytes: 113472,
          sha256: 'ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff'
        }
      }
    },
    '../phs_hilo_audio/manifest.json': {
      bank: 'phs_hilo_audio',
      count: 30,
      clips: {
        hilo_marine_trades: {
          id: 'hilo_marine_trades',
          file: 'hilo_marine_trades.mp3',
          title: 'Steam-Bending Cedar on the Bath Waterfront',
          voice: 'en-US-Chirp3-HD-Charon',
          languageCode: 'en-US',
          bytes: 137613,
          sha256: '1111111111111111111111111111111111111111111111111111111111111111'
        }
      }
    },
    '../orf_model_audio/manifest.json': {
      bank: 'orf_model_audio',
      count: 18,
      clips: {
        'orf-g1-fall': {
          id: 'orf-g1-fall',
          file: 'orf-g1-fall.mp3',
          title: 'Red Apples in the Basket',
          voice: 'en-US-Chirp3-HD-Aoede',
          languageCode: 'en-US',
          bytes: 113901,
          sha256: '2222222222222222222222222222222222222222222222222222222222222222'
        }
      }
    }
  };
}

function createMockFetch(manifestMap) {
  return vi.fn(async (url) => {
    if (Object.prototype.hasOwnProperty.call(manifestMap, url)) {
      const payload = manifestMap[url];
      if (payload instanceof Error) throw payload;
      if (payload === null) {
        return { ok: false, status: 404, json: async () => ({}) };
      }
      return { ok: true, status: 200, json: async () => payload };
    }
    return { ok: false, status: 404, json: async () => ({}) };
  });
}

async function mountReviewDom({ urlSuffix = '', manifests = buildSampleManifests(), onExportCsv } = {}) {
  try {
    window.history.replaceState(null, '', '/review_kits/pps-multilingual-audio-review.html' + urlSuffix);
  } catch (_) {}
  const parsed = new DOMParser().parseFromString(htmlRaw, 'text/html');
  document.documentElement.lang = parsed.documentElement.lang || 'en';
  document.documentElement.dir = parsed.documentElement.dir || 'ltr';
  document.head.innerHTML = '';
  const titleEl = document.createElement('title');
  titleEl.textContent = parsed.title;
  document.head.appendChild(titleEl);
  document.body.innerHTML = parsed.body.innerHTML;

  const mockFetch = createMockFetch(manifests);
  // JSDOM does not implement HTMLMediaElement.prototype.play; stub cleanly.
  const audioEl = document.getElementById('mmc-audio-player');
  if (audioEl) {
    audioEl.play = vi.fn(() => Promise.resolve());
    audioEl.pause = vi.fn();
  }

  activeController = mmcReview.initMmcAudioReview(document, window, {
    fetch: mockFetch,
    onExportCsv
  });
  await activeController.ready;
  return { controller: activeController, mockFetch, audioEl };
}

describe('MMC Audio Review — Strict CSP, zero-inline, zero-external-URL, zero-storage, and zero-PII contracts', () => {
  it('enforces exact strict CSP, noindex/no-referrer, zero inline scripts/styles/handlers, zero external URLs, zero innerHTML, and zero storage writes', () => {
    const expectedCsp = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; media-src 'self' blob:; connect-src 'self'; form-action 'none'; base-uri 'none'";
    expect(htmlRaw).toContain(`content="${expectedCsp}"`);
    expect(htmlRaw).toContain('<meta name="referrer" content="no-referrer">');
    expect(htmlRaw).toContain('<meta name="robots" content="noindex, nofollow">');

    const parsed = new DOMParser().parseFromString(htmlRaw, 'text/html');
    const scripts = [...parsed.querySelectorAll('script')];
    expect(scripts).toHaveLength(1);
    expect(scripts[0].getAttribute('src')).toBe('./pps-multilingual-audio-review.js');
    expect(scripts[0].textContent.trim()).toBe('');

    expect(parsed.querySelectorAll('style')).toHaveLength(0);
    const stylesheets = [...parsed.querySelectorAll('link[rel="stylesheet"]')];
    expect(stylesheets).toHaveLength(1);
    expect(stylesheets[0].getAttribute('href')).toBe('./pps-multilingual-audio-review.css');

    const allEls = [...parsed.querySelectorAll('*')];
    expect(allEls.filter((el) => el.hasAttribute('style'))).toEqual([]);
    expect(
      allEls.flatMap((el) => [...el.attributes].filter((a) => /^on[a-z]+/i.test(a.name)))
    ).toEqual([]);

    // Zero external URLs across HTML, JS, CSS
    expect(htmlRaw).not.toMatch(/https?:\/\//i);
    expect(jsRaw).not.toMatch(/https?:\/\//i);
    expect(cssRaw).not.toMatch(/https?:\/\//i);

    // Zero DOM HTML injection and zero browser storage writes
    expect(jsRaw).not.toMatch(/\.innerHTML\s*=|\.outerHTML\s*=|insertAdjacentHTML/);
    expect(jsRaw).not.toMatch(/localStorage|sessionStorage|document\.cookie|indexedDB/);
    expect(jsRaw).not.toMatch(/setAttribute\s*\(\s*['"]style['"]/);
  });

  it('contains zero sensitive paths, GCP project IDs, SA emails, or keys across all owned files', () => {
    const ownedPaths = [
      REVIEW_HTML_PATH,
      REVIEW_JS_PATH,
      REVIEW_CSS_PATH,
      HEADERS_PATH,
      LAUNCH_HTML_PATH,
      LAUNCH_JS_PATH,
      BUNDLER_PATH
    ];
    for (const filePath of ownedPaths) {
      const text = readFileSync(filePath, 'utf8');
      expect(trustEvidence.scanSensitiveHits(text), filePath).toEqual([]);
    }
  });
});

describe('MMC Audio Review — _headers, PPS district bundler nested audio support, pps-launch copy, and 3-way mirror parity', () => {
  it('adds /pae_multilingual_audio/* immutable caching in _headers and preserves /review_kits/* noindex', () => {
    const headersText = readFileSync(HEADERS_PATH, 'utf8');
    expect(headersText).toMatch(/\/pae_multilingual_audio\/\*\r?\n\s+Cache-Control:\s*public,\s*max-age=31536000,\s*immutable\r?\n\s+X-Content-Type-Options:\s*nosniff/);
    expect(headersText).toMatch(/\/review_kits\/\*\r?\n\s+X-Robots-Tag:\s*noindex,\s*nofollow/);
  });

  it('registers pae_multilingual_audio in build_pps_district_bundle.cjs and recursively collects nested <lang>/*.mp3 + manifest.json cleanly', () => {
    const dirNames = ppsBundler.PPS_AUDIO_DIRS.map((d) => d.dir);
    expect(dirNames).toContain('pae_multilingual_audio');
    expect(dirNames).toContain('pae_prelit_audio');
    expect(dirNames).toContain('allopedia_audio');
    expect(dirNames).toContain('pae_audio');
    expect(dirNames).toContain('phs_hilo_audio');
    expect(dirNames).toContain('orf_model_audio');

    const generatedHeaders = ppsBundler.headersText(['packets.html'], ['pps-launch.html']);
    expect(generatedHeaders).toContain('/pae_multilingual_audio/*');
    expect(generatedHeaders).toContain('/pae_prelit_audio/*');
    expect(generatedHeaders).toContain('/phs_hilo_audio/*');
    expect(generatedHeaders).toContain('/orf_model_audio/*');

    // Synthetic nested <lang>/*.mp3 test for collectAudioDirFiles
    const tmpRoot = mkdtempSync(join(tmpdir(), 'pps-nested-audio-'));
    try {
      const base = join(tmpRoot, 'pae_multilingual_audio');
      mkdirSync(join(base, 'ar'), { recursive: true });
      mkdirSync(join(base, 'so'), { recursive: true });
      mkdirSync(join(base, 'es'), { recursive: true });
      writeFileSync(join(base, 'manifest.json'), JSON.stringify({ clipCount: 3 }), 'utf8');
      writeFileSync(join(base, 'ar', 'pb-lab-01.mp3'), Buffer.from('ID3-ar'));
      writeFileSync(join(base, 'so', 'pb-lab-01.mp3'), Buffer.from('ID3-so'));
      writeFileSync(join(base, 'es', 'pb-lab-01.mp3'), Buffer.from('ID3-es'));

      const res = ppsBundler.collectAudioDirFiles('pae_multilingual_audio', tmpRoot);
      expect(res.dir).toBe('pae_multilingual_audio');
      expect(res.mp3Count).toBe(3);
      expect(res.count).toBe(4);
      expect(res.bySubdir).toEqual({ ar: 1, es: 1, so: 1 });
      expect(res.files).toEqual([
        'pae_multilingual_audio/ar/pb-lab-01.mp3',
        'pae_multilingual_audio/es/pb-lab-01.mp3',
        'pae_multilingual_audio/manifest.json',
        'pae_multilingual_audio/so/pb-lab-01.mp3'
      ]);

      // Fails cleanly when top-level manifest.json is absent
      const noManifest = join(tmpRoot, 'broken_audio', 'en');
      mkdirSync(noManifest, { recursive: true });
      writeFileSync(join(noManifest, 'clip.mp3'), Buffer.from('ID3'));
      expect(() => ppsBundler.collectAudioDirFiles('broken_audio', tmpRoot)).toThrow(/Missing manifest\.json/);
    } finally {
      rmSync(tmpRoot, { recursive: true, force: true });
    }
  });

  it('updates pps-launch.html and pps-launch.js card copy and verifies 3-way mirror parity for all owned browser deliverables', () => {
    const launchHtml = readFileSync(LAUNCH_HTML_PATH, 'utf8');
    const launchJs = readFileSync(LAUNCH_JS_PATH, 'utf8');

    expect(launchHtml).toContain('624 studio MP3s (all 6 langs incl. Somali)');
    expect(launchJs).toContain('624 studio MP3s (all 6 langs incl. Somali)');
    expect(launchHtml).toContain('16 languages &middot; Guided learning');
    expect(launchJs).toContain('16 languages \\u00b7 Guided learning');
    for (const page of [launchHtml, launchJs]) {
      expect(page).toContain('Waitlist Bridge');
      expect(page).toContain('Start a guided lesson with pictures and sound.');
    }

    const mirroredRelPaths = [
      'pps-launch.html',
      'pps-launch.js',
      'review_kits/pps-multilingual-audio-review.html',
      'review_kits/pps-multilingual-audio-review.js',
      'review_kits/pps-multilingual-audio-review.css'
    ];
    for (const relPath of mirroredRelPaths) {
      const rootBytes = readFileSync(resolve(ROOT, relPath));
      for (const dir of MIRROR_DIRS) {
        const target = resolve(dir, relPath);
        expect(existsSync(target), `Missing mirror ${relPath} in ${dir}`).toBe(true);
        expect(readFileSync(target).equals(rootBytes), `Mirror byte parity for ${relPath} in ${dir}`).toBe(true);
      }
    }
  });
});

describe('MMC Audio Review — Interactive filtering, RTL Arabic flip, graceful manifest fallback, playback speed, and formula-guarded CSV', () => {
  it('fetches all 6 local manifests on demand, gracefully skips unavailable manifests, and supports bank/language/status filtering', async () => {
    const partialManifests = buildSampleManifests();
    partialManifests['../pae_multilingual_audio/manifest.json'] = null; // simulate 404 before generation completes
    partialManifests['../pae_prelit_audio/manifest.json'] = null; // simulate 404 while SLIFE glosses synthesize

    const { controller, mockFetch } = await mountReviewDom({ manifests: partialManifests });
    expect(mockFetch).toHaveBeenCalledTimes(6);
    expect(mockFetch.mock.calls.map((c) => c[0])).toEqual([
      '../allopedia_audio/manifest.json',
      '../pae_multilingual_audio/manifest.json',
      '../pae_prelit_audio/manifest.json',
      '../pae_audio/manifest.json',
      '../phs_hilo_audio/manifest.json',
      '../orf_model_audio/manifest.json'
    ]);

    const state = controller.getState();
    expect(state.bankStates.allopedia.status).toBe('loaded');
    expect(state.bankStates.pae_multilingual.status).toBe('unavailable');
    expect(state.bankStates.pae_prelit.status).toBe('unavailable');
    expect(state.bankStates.pae_en.status).toBe('loaded');
    expect(state.bankStates.phs_hilo.status).toBe('loaded');
    expect(state.bankStates.orf_model.status).toBe('loaded');

    // Total loaded clips = 2 AlloPedia + 1 PAE EN + 1 PHS + 1 ORF = 5
    expect(controller.getFilteredClips()).toHaveLength(5);
    expect(document.getElementById('mmc-summary-total').textContent).toBe('5');
  });

  it('flips documentElement to dir="rtl" and lang="ar" when Arabic is selected and restores dir="ltr" on Somali or All', async () => {
    await mountReviewDom();
    expect(document.documentElement.dir).toBe('ltr');

    const langSelect = document.getElementById('mmc-lang-select');
    langSelect.value = 'ar';
    langSelect.dispatchEvent(new Event('change', { bubbles: true }));

    expect(document.documentElement.dir).toBe('rtl');
    expect(document.documentElement.lang).toBe('ar');
    const cards = [...document.querySelectorAll('.clip-card')];
    expect(cards.length).toBe(2); // sea-otter-ar + ar/pb-lab-01
    expect(cards.every((c) => c.getAttribute('data-lang') === 'ar')).toBe(true);
    expect(cards[0].querySelector('.clip-title').getAttribute('dir')).toBe('rtl');

    // Switch to Somali (so) -> LTR
    langSelect.value = 'so';
    langSelect.dispatchEvent(new Event('change', { bubbles: true }));
    expect(document.documentElement.dir).toBe('ltr');
    expect(document.documentElement.lang).toBe('so');
    expect(document.querySelectorAll('.clip-card')).toHaveLength(2);
  });

  it('plays MP3s on demand with 0.85x / 1.0x speed toggle, records Approve/Flag/Note in tab memory, and guards CSV against formula injection', async () => {
    const exported = [];
    const { audioEl } = await mountReviewDom({
      onExportCsv: (payload) => exported.push(payload)
    });

    // Zero eager MP3 src before clicking Play
    expect(audioEl.getAttribute('src')).toBeNull();
    expect(audioEl.getAttribute('preload')).toBe('none');

    // Toggle 0.85x Slow Audition
    const speed085 = document.getElementById('mmc-speed-085');
    const speed100 = document.getElementById('mmc-speed-100');
    speed085.click();
    expect(speed085.getAttribute('aria-pressed')).toBe('true');
    expect(speed100.getAttribute('aria-pressed')).toBe('false');
    expect(audioEl.playbackRate).toBe(0.85);

    // Play first clip on demand
    const firstCard = document.querySelector('.clip-card');
    const playBtn = firstCard.querySelector('[data-action="play"]');
    playBtn.click();
    expect(audioEl.getAttribute('src')).toMatch(/^\.\.\/.*\.mp3$/);
    expect(audioEl.play).toHaveBeenCalledTimes(1);
    expect(audioEl.playbackRate).toBe(0.85);

    // Toggle back to 1.0x mid-playback
    speed100.click();
    expect(audioEl.playbackRate).toBe(1);

    // Approve first clip & flag second clip with formula-injection payload in note
    const cards = [...document.querySelectorAll('.clip-card')];
    cards[0].querySelector('[data-action="approve"]').click();

    const secondCard = document.querySelectorAll('.clip-card')[1];
    secondCard.querySelector('[data-action="flag"]').click();
    const noteInput = document.querySelectorAll('.clip-card')[1].querySelector('[data-action="note"]');
    noteInput.value = '=CMD|\' /C calc\'!A0, check vowel';
    noteInput.dispatchEvent(new Event('input', { bubbles: true }));

    expect(document.getElementById('mmc-summary-reviewed').textContent).toBe('2');
    expect(document.getElementById('mmc-summary-approved').textContent).toBe('1');
    expect(document.getElementById('mmc-summary-flagged').textContent).toBe('1');

    // Export CSV
    document.getElementById('mmc-export-csv-btn').click();
    expect(exported).toHaveLength(1);
    expect(exported[0].rowCount).toBe(2);
    expect(exported[0].csv).toContain("\"'=CMD|' /C calc'!A0, check vowel\"");
    expect(exported[0].csv).toContain(',approved,');
    expect(exported[0].csv).toContain(',flagged,');
  });

  it('neutralizes all OWASP CSV formula-injection triggers (=, +, -, @, \\t, \\r) in sanitizeCsvCell', () => {
    expect(mmcReview.sanitizeCsvCell('=SUM(A1:A5)')).toBe("'=SUM(A1:A5)");
    expect(mmcReview.sanitizeCsvCell('+1+1')).toBe("'+1+1");
    expect(mmcReview.sanitizeCsvCell('-2*3')).toBe("'-2*3");
    expect(mmcReview.sanitizeCsvCell('@HYPERLINK("x")')).toBe('"\'@HYPERLINK(""x"")"');
    expect(mmcReview.sanitizeCsvCell('\t=1+1')).toBe("'\t=1+1");
    expect(mmcReview.sanitizeCsvCell('\r=1+1')).toBe('"\'\r=1+1"');
    expect(mmcReview.sanitizeCsvCell('  =IMPORTXML("a","b")')).toBe('"\'  =IMPORTXML(""a"",""b"")"');
    expect(mmcReview.sanitizeCsvCell('Clear Somali pronunciation')).toBe('Clear Somali pronunciation');
  });

  it('parses all 6 real on-disk audio manifests into exactly 2,157 normalized audition clips (624 + 720 + 528 + 237 + 30 + 18)', () => {
    const bankFiles = [
      ['allopedia', 'allopedia_audio/manifest.json', 624],
      ['pae_multilingual', 'pae_multilingual_audio/manifest.json', 720],
      ['pae_prelit', 'pae_prelit_audio/manifest.json', 528],
      ['pae_en', 'pae_audio/manifest.json', 237],
      ['phs_hilo', 'phs_hilo_audio/manifest.json', 30],
      ['orf_model', 'orf_model_audio/manifest.json', 18]
    ];
    let grandTotal = 0;
    for (const [bankId, relManifest, expectedCount] of bankFiles) {
      const json = JSON.parse(readFileSync(resolve(ROOT, relManifest), 'utf8'));
      const clips = mmcReview.normalizeManifestClips(bankId, json);
      expect(clips.length, `${bankId} clip count`).toBe(expectedCount);
      grandTotal += clips.length;
    }
    expect(grandTotal).toBe(2157);
  });
});

describe('MMC Audio Review — axe-core WCAG 2.1 AA Accessibility Audit', () => {
  it('passes axe-core with ZERO violations in English LTR, Arabic RTL, and High-Contrast modes', async () => {
    // 1. Default English LTR
    await mountReviewDom();
    const ltrResults = await axe.run(document.documentElement, AXE_OPTS);
    expect(
      ltrResults.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.html).join(' | ')}`),
      'axe-core violations in English LTR'
    ).toEqual([]);

    // 2. Arabic RTL with approved/flagged clips
    const langSelect = document.getElementById('mmc-lang-select');
    langSelect.value = 'ar';
    langSelect.dispatchEvent(new Event('change', { bubbles: true }));
    const firstApprove = document.querySelector('[data-action="approve"]');
    if (firstApprove) firstApprove.click();

    const rtlResults = await axe.run(document.documentElement, AXE_OPTS);
    expect(
      rtlResults.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.html).join(' | ')}`),
      'axe-core violations in Arabic RTL'
    ).toEqual([]);

    // 3. High-Contrast Mode
    document.getElementById('mmc-contrast-btn').click();
    expect(document.documentElement.getAttribute('data-theme')).toBe('high-contrast');
    const hcResults = await axe.run(document.documentElement, AXE_OPTS);
    expect(
      hcResults.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.html).join(' | ')}`),
      'axe-core violations in High-Contrast mode'
    ).toEqual([]);
  });
});
