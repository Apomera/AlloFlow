import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const siteBuilder = require(path.join(ROOT, 'dev-tools', 'build_packets_site.cjs'));
const verifier = require(path.join(ROOT, 'dev-tools', 'verify_district_build.cjs'));

// Even a two-page site includes the hub's 11,000+ local recordings. Allow
// the same time as the full site test for copying and verifying them.
const diskBuildTimeout = 300000;
const createdDirs = [];
afterEach(() => {
  while (createdDirs.length) {
    fs.rmSync(createdDirs.pop(), { recursive: true, force: true });
  }
  vi.restoreAllMocks();
}, diskBuildTimeout);

function runPacketsPageOnHtml(html, pathname) {
  const pageJs = fs.readFileSync(path.join(ROOT, 'packets-page.js'), 'utf8');
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const openCalls = [];
  const win = {
    document: doc,
    location: { protocol: 'https:', host: 'packets.school.edu', hostname: 'packets.school.edu', pathname: pathname || '/packets-district-setup.html', search: '', hash: '' },
    open: (url, target, features) => { openCalls.push({ url, target, features }); return null; },
    addEventListener: () => {},
    MutationObserver: window.MutationObserver,
    innerWidth: 1280,
  };
  new Function('window', 'document', pageJs)(win, doc);
  return { doc, win, openCalls };
}

describe('Sprint 37: Air-gapped Mode A offline-only build, link pruning, subset builds & IT page', () => {
  it('includes the on-demand activities and recordings each page can open by itself', () => {
    const needed = {
      make: ['packets_pathway_book_audio/steps_01_04.js', 'packets_pathway_book_audio/steps_13_16.js',
        'packets_heart_words_en.js', 'packets_decodable_studio.js', 'packets_cognate_bridge.js', 'packets_sound_wall_card.js'],
      lesson: ['packet_manipulative_builder.js'],
      'math-routines': ['kokoro_fast_tts_loader.js', 'runtime_assets/tts/heart_v2g_noint8.onnx'],
      'area-model-teach': ['packets_math_render.js', 'packets_math_visual_practice.js'],
      'chain-teach': ['packets_heart_words_en.js', 'word_sounds_take_home_loader.js'],
      'fluency-teach': ['packet_read_along_builder.js', 'packets_literacy_desk_cards.js'],
      'morphology-teach': ['packet_morphology_builder.js', 'word_sounds_take_home_loader.js'],
      'sentence-teach': ['packet_choice_builder.js', 'packet_sort_write_adapters.js'],
      'spelling-teach': ['packets_heart_words_en.js', 'word_sounds_take_home_loader.js'],
      maze: ['packet_read_along_builder.js', 'packets_family_note.js'],
      playlist: ['packet_math_placement_builder.js', 'packet_math_secondary_builder.js', 'packets_read_aloud_math_secondary.js'],
      'read-along': ['packets_family_note.js', 'packets_literacy_desk_cards.js'],
    };
    for (const [id, assets] of Object.entries(needed)) {
      const page = 'packets-' + id + '.html';
      const plan = siteBuilder.plan({ pages: ['packets.html', page], offlineOnly: true, slimVoices: true });
      expect(plan.pages).toEqual([page, 'packets.html']);
      for (const file of assets) expect(plan.files.has(file), page + ' needs ' + file).toBe(true);
      expect(plan.files.has('runtime_assets/tts/hadley.onnx')).toBe(false);
    }
  }, 30000);

  it('keeps individual offline activities independent, including the older lab worker', () => {
    const single = id => siteBuilder.plan({ pages: ['packets.html', 'packets-' + id + '.html'] });
    const typing = single('typing');
    expect(typing.pages).toEqual(['packets-typing.html', 'packets.html']);
    for (const file of ['packets-guided-reader.css', 'packets_guided_reader.js', 'packets-offline-sw.js', 'packets-typing-sw.js',
      'packets-typing-vpat.html', 'packets-vpat.html', 'packets_vpat_data.js', 'packets_at_report.js', 'packets_family_privacy.js']) {
      expect(typing.files.has(file), file).toBe(true);
    }
    expect(typing.files.has('packets-stem-host.js')).toBe(false);
    const lab = single('algebra');
    const tools = [...lab.files.keys()].filter(f => f.includes('/stem_tool_'));
    expect(tools).toEqual(['packets_runtime/stem_lab/stem_tool_algebracas.js']);
    expect(lab.files.has('packets_runtime/stem_lab/stem_graph_access.js')).toBe(true);
    expect(lab.files.has('packets-typing.js')).toBe(false);
    expect(lab.legacyLabWorker).toContain('stem_tool_algebracas.js');
    expect(lab.legacyLabWorker).not.toContain('stem_tool_calculus.js');
    expect(single('magnetism').files.has('packets_runtime/stem_lab/stem_graph_access.js')).toBe(false);
  }, 15000);

  it('succeeds on narrow --pages subset builds loading packets-print-cards.js without packets-results.html', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'allo-s37-sub-'));
    createdDirs.push(tmp);
    const out = path.join(tmp, 'site');
    const built = siteBuilder.build({
      out,
      pages: ['packets.html', 'packets-morphology-teach.html', 'packets-district-setup.html', 'packets-typing.html', 'packets-algebra.html'],
      offlineOnly: true,
      quiet: true,
    });
    expect(built.count).toBeGreaterThan(5);
    expect(fs.existsSync(path.join(out, 'packets_zip.js'))).toBe(true);
    const olderLab = fs.readFileSync(path.join(out, 'packets-stem-sw.js'), 'utf8');
    expect(olderLab).toContain('stem_tool_algebracas.js');
    expect(olderLab).not.toContain('stem_tool_calculus.js');
    for (const file of ['packets-typing-vpat.html', 'packets-vpat.html']) {
      expect(fs.readFileSync(path.join(out, file), 'utf8')).toContain('<meta name="alloflow-offline-only" content="1">');
    }
    const audit = verifier.verifyBuild({ site: out, offlineOnly: true });
    expect(audit.ok).toBe(true);
  }, diskBuildTimeout);

  it('stamps alloflow-offline-only meta tag on --offline-only builds and fails verification if stripped', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'allo-s37-off-'));
    createdDirs.push(tmp);
    const out = path.join(tmp, 'site');
    siteBuilder.build({
      out,
      pages: ['packets.html', 'packets-district-setup.html', 'packets-morphology-teach.html', 'packets-quiz-export.html', 'packets-it.html'],
      offlineOnly: true,
      quiet: true,
    });

    for (const page of ['index.html', 'packets.html', 'packets-district-setup.html', 'packets-morphology-teach.html', 'packets-quiz-export.html', 'packets-it.html', 'allopedia-k3.html', 'pae-study.html', 'pae-library.html']) {
      const builtHtml = fs.readFileSync(path.join(out, page), 'utf8');
      expect(builtHtml).toContain('<meta name="alloflow-offline-only" content="1">');
    }
    expect(verifier.verifyBuild({ site: out, offlineOnly: true }).ok).toBe(true);

    const adultPage = path.join(out, 'pae-study.html');
    const studyHtml = fs.readFileSync(adultPage, 'utf8');
    fs.writeFileSync(adultPage, studyHtml.replace("connect-src 'none'", "connect-src https://example.org"));
    expect(verifier.verifyBuild({ site: out, offlineOnly: true }).errors.some(e =>
      e.includes('external origin') && e.includes('pae-study.html'))).toBe(true);
    fs.writeFileSync(adultPage, studyHtml);

    // Tamper: strip meta tag from packets-it.html -> verifier must catch it
    const itPath = path.join(out, 'packets-it.html');
    fs.writeFileSync(itPath, fs.readFileSync(itPath, 'utf8').replace('<meta name="alloflow-offline-only" content="1">', ''), 'utf8');
    const tampered = verifier.verifyBuild({ site: out, offlineOnly: true });
    expect(tampered.ok).toBe(false);
    expect(tampered.errors.some((e) => e.includes('alloflow-offline-only'))).toBe(true);
  }, diskBuildTimeout);

  it('prunes omitted links, hides Drive-upload buttons, and redirects studio Form Builder handoffs to packets-quiz-export.html in offline-only mode', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'allo-s37-dom-'));
    createdDirs.push(tmp);
    const out = path.join(tmp, 'site');
    siteBuilder.build({
      out,
      pages: ['packets.html', 'packets-district-setup.html', 'packets-morphology-teach.html', 'packets-quiz-export.html'],
      offlineOnly: true,
      quiet: true,
    });

    // 1. District Setup built for Mode A
    const dsBuilt = fs.readFileSync(path.join(out, 'packets-district-setup.html'), 'utf8');
    const ds = runPacketsPageOnHtml(dsBuilt, '/packets-district-setup.html');
    expect(ds.win.AlloPacketPage.isOfflineOnly()).toBe(true);
    const topLink = ds.doc.querySelector('a.top-link');
    expect(topLink.getAttribute('href')).toBe('packets-quiz-export.html');
    expect(topLink.textContent).toBe('Offline Quiz & Paper Builder');
    const feedbackLink = ds.doc.querySelector('a[href*="packets-feedback.html"]');
    expect(feedbackLink.hidden).toBe(true);
    expect(ds.doc.querySelectorAll('a[href^="packets-drive.html"]:not([hidden])').length).toBe(0);

    // 2. Morphology Studio built for Mode A
    const morphBuilt = fs.readFileSync(path.join(out, 'packets-morphology-teach.html'), 'utf8');
    const morph = runPacketsPageOnHtml(morphBuilt, '/packets-morphology-teach.html');
    expect(morph.doc.getElementById('mt-send-drive').hidden).toBe(true);
    expect(morph.doc.getElementById('mt-done-open-form').textContent).toBe('Open in Offline Quiz & Paper Builder');
    // Clicking studio Quiz Builder calls window.open('packets-drive.html#form-title=...') -> redirected to packets-quiz-export.html!
    morph.win.open('packets-drive.html#form-title=Morph%20Check&form-lines=Q1%20%7C%20*A%20%7C%20B', '_blank', 'noopener');
    expect(morph.openCalls).toEqual([
      { url: 'packets-quiz-export.html#form-title=Morph%20Check&form-lines=Q1%20%7C%20*A%20%7C%20B', target: '_blank', features: 'noopener' },
    ]);

    // 3. Normal (non-offline) source page remains completely unchanged
    const normalDs = runPacketsPageOnHtml(fs.readFileSync(path.join(ROOT, 'packets-district-setup.html'), 'utf8'), '/packets-district-setup.html');
    expect(normalDs.win.AlloPacketPage.isOfflineOnly()).toBe(false);
    expect(normalDs.doc.querySelector('a.top-link').getAttribute('href')).toBe('packets-drive.html');
    expect(normalDs.doc.querySelector('a[href*="packets-feedback.html"]').hidden).toBe(false);
  }, diskBuildTimeout);

  it('updates packets-it.html with District Setup, Offline Quiz Builder, and Mode B0 Mailbox Lite while preserving IT guide invariants', () => {
    const itHtml = fs.readFileSync(path.join(ROOT, 'packets-it.html'), 'utf8');
    const doc = new DOMParser().parseFromString(itHtml, 'text/html');
    expect(doc.querySelector('a[href="packets-district-setup.html"]')).toBeTruthy();
    expect(doc.querySelector('a[href="packets-quiz-export.html"]')).toBeTruthy();
    expect(itHtml).toContain('Mailbox Lite');
    expect(itHtml).toContain('"oauthScopes": []');
    expect(doc.body.textContent.replace(/#learner=\w*/g, '')).not.toMatch(/\blearners?\b/i);
    expect([...doc.querySelectorAll('h2')].map((h) => h.textContent.trim())).toEqual([
      'Where the data goes',
      'Check it yourself',
      'The facts, for a privacy review',
      'Known limits',
    ]);
  });
});
