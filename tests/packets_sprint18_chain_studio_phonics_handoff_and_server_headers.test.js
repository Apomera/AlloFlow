import { afterEach, describe, expect, it } from 'vitest';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const chainStudio = require('../packets_chain_teach_studio.js');
const lessonBlock = require('../packets_lesson_block.js');
const resultsReader = require('../packets_results_reader.js');
const districtRelease = require('../dev-tools/build_district_release.cjs');

const read = (file) => readFileSync(file, 'utf8');
const openWindows = [];
const tempDirs = [];

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
  while (tempDirs.length) {
    try { rmSync(tempDirs.pop(), { recursive: true, force: true }); } catch (_) {}
  }
});

describe('Sprint 18: Word-Chaining Studio, Phonics Maker Draft Handoffs, and Turnkey Server Headers Bundle', () => {
  it('computes exact grapheme diffs (start/swap/add/delete), exports Add-up-results manipulation CSV, and renders zero-script cut-apart tile sheet', async () => {
    const dStart = chainStudio.computeChainDiff('', 'cat');
    expect(dStart.kind).toBe('start');
    expect(dStart.nextTiles).toEqual(['c', 'a', 't']);

    const dSwap = chainStudio.computeChainDiff('cat', 'chat');
    expect(dSwap.kind).toBe('swap');
    expect(dSwap.nextTiles).toEqual(['ch', 'a', 't']);
    expect(dSwap.changedIndices).toEqual([0]);

    const dAdd = chainStudio.computeChainDiff('rain', 'train');
    expect(dAdd.kind).toBe('add');
    expect(dAdd.changedIndices).toEqual([0]);

    const dDel = chainStudio.computeChainDiff('train', 'rain');
    expect(dDel.kind).toBe('delete');

    const csv = chainStudio.buildChainResultCsv({
      title: 'Digraph Swaps',
      learners: ['BlueFox', 'RedPanda'],
      startedAt: Date.now() - 45000,
      finishedAt: Date.now(),
      steps: [
        { diff: dStart, marksByLearner: { BlueFox: true, RedPanda: true } },
        { diff: dSwap, marksByLearner: { BlueFox: true, RedPanda: false } }
      ]
    });
    const parsed = await resultsReader.read(csv, { name: 'word-chain.csv' });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions).toHaveLength(2);
    const byCode = Object.fromEntries(parsed.sessions.map((s) => [s.learner, s]));
    expect(byCode.BlueFox.items[1].activity).toBe('manipulation');
    expect(byCode.BlueFox.items[1].correct).toBe(true);
    expect(byCode.RedPanda.items[1].correct).toBe(false);

    const sheetHtml = chainStudio.buildChainSheetHtml(['cat', 'chat', 'chip'], {
      title: 'Digraph <Chain>',
      learners: 'BlueFox, RedPanda'
    });
    expect(sheetHtml).toContain("default-src 'none'; script-src 'none'");
    expect(sheetHtml).not.toContain('<script');
    expect(sheetHtml).toContain('Digraph &lt;Chain&gt;');
    expect(sheetHtml).toContain('<span class="cut-tile">ch</span>');
  });

  it('boots packets-chain-teach.html with strict offline CSP, #learners=/#words= pre-fill, RTL Arabic strip, changed-tile highlight, and Phonics Maker + Spelling handoffs', async () => {
    const html = read('packets-chain-teach.html');
    expect(html).toContain("connect-src 'none'");
    expect(html).toContain("style-src 'self'");
    const dom = new JSDOM(html, {
      url: 'https://packets.test/packets-chain-teach.html#learners=BlueFox%2CRedPanda&words=cat,chat,chip',
      runScripts: 'outside-only'
    });
    const w = dom.window, d = w.document;
    openWindows.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;

    const ctx = dom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_station_bilingual.js', 'packets_handoff.js', 'packets_teach_studio_core.js', 'packets_chain_teach_studio.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }

    expect(d.getElementById('wc-learner').value).toBe('BlueFox, RedPanda');
    expect(d.getElementById('wc-words').value).toBe('cat, chat, chip');
    expect(w.location.hash).toBe('');

    const drafts = [];
    w.AlloPacketHandoff = {
      redirectDraft: (draft, href) => {
        drafts.push({ draft, href });
        return Promise.resolve(true);
      }
    };

    d.getElementById('wc-home-lang').value = 'ar';
    d.getElementById('wc-start').click();
    expect(d.getElementById('wc-live').hidden).toBe(false);
    expect(d.getElementById('wc-bilingual-bar').dir).toBe('rtl');

    // Step 1 (cat): reveal -> all Got it
    d.getElementById('wc-reveal').click();
    d.getElementById('wc-got-it').click();

    // Step 2 (chat): reveal highlights changed 'ch' tile -> RedPanda misses -> correction
    d.getElementById('wc-reveal').click();
    const tiles = d.querySelectorAll('#wc-tiles .wc-tile');
    expect(tiles[0].textContent).toBe('ch');
    expect(tiles[0].classList.contains('wc-tile-changed')).toBe(true);
    const chips = d.querySelectorAll('#wc-group-marks .wc-student-chip');
    expect(chips).toHaveLength(2);
    chips[1].click();
    d.getElementById('wc-save-group-turn').click();
    expect(d.getElementById('wc-correction').hidden).toBe(false);
    d.getElementById('wc-fix-continue').click();

    // Step 3 (chip): reveal -> all Got it -> Done!
    d.getElementById('wc-reveal').click();
    d.getElementById('wc-got-it').click();
    expect(d.getElementById('wc-done').hidden).toBe(false);
    expect(d.getElementById('wc-to-spelling').getAttribute('href')).toBe(
      'packets-spelling-teach.html#learners=BlueFox%2CRedPanda&words=cat%2Cchat%2Cchip'
    );

    d.getElementById('wc-open-phonics-maker').click();
    await new Promise((r) => setTimeout(r, 10));
    expect(drafts).toHaveLength(1);
    expect(drafts[0].href).toBe('packets-make.html');
    expect(drafts[0].draft.kind).toBe('word_sounds');
    expect(drafts[0].draft.words).toEqual(['cat', 'chat', 'chip']);
    expect(drafts[0].draft.activities).toEqual(['manipulation', 'decoding', 'mapping']);
    expect(drafts[0].draft.homeLanguages).toEqual(['ar']);

    expect(read('packets-page.js')).toContain("'packets-chain-teach.html'");
    expect(lessonBlock.STUDIO_CATALOG.chain.href).toBe('packets-chain-teach.html');
  });

  it('hands off dictated words, small-group codes, and home language from packets-spelling-teach.html directly into Phonics & Spelling Maker', async () => {
    const dom = new JSDOM(read('packets-spelling-teach.html'), {
      url: 'https://packets.test/packets-spelling-teach.html',
      runScripts: 'outside-only'
    });
    const w = dom.window, d = w.document;
    openWindows.push(w);
    const ctx = dom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_station_bilingual.js', 'packets_handoff.js', 'packets_teach_studio_core.js', 'packets_spelling_teach_studio.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }

    const drafts = [];
    w.AlloPacketHandoff = {
      redirectDraft: (draft, href) => {
        drafts.push({ draft, href });
        return Promise.resolve(true);
      }
    };

    d.getElementById('st-learner').value = 'BlueFox, GreenOwl';
    d.getElementById('st-home-lang').value = 'es';
    d.getElementById('st-start').click();
    d.getElementById('st-finish-early').click();
    d.getElementById('st-open-phonics-maker').click();
    await new Promise((r) => setTimeout(r, 10));

    expect(drafts).toHaveLength(1);
    expect(drafts[0].href).toBe('packets-make.html');
    expect(drafts[0].draft.kind).toBe('word_sounds');
    expect(drafts[0].draft.activities).toEqual(['mapping', 'spelling_bee', 'word_scramble']);
    expect(drafts[0].draft.words).toContain('ship');
    expect(drafts[0].draft.studentCodes).toEqual(['BlueFox', 'GreenOwl']);
    expect(drafts[0].draft.homeLanguages).toEqual(['es']);
  });

  it('auto-bundles Nginx, Apache, and IIS security header configs strictly outside site/ in build_district_release.cjs', () => {
    const tmp = mkdtempSync(path.join(tmpdir(), 'alloflow-sprint18-rel-'));
    tempDirs.push(tmp);
    const relOut = path.join(tmp, 'airgap-release');
    const res = districtRelease.buildRelease({
      out: relOut,
      offlineOnly: true,
      pages: ['packets.html', 'packets-verify.html', 'packets-about.html'],
      log: () => {}
    });
    expect(res.ok).toBe(true);
    expect(existsSync(res.itDocs.serverHeaders.nginx)).toBe(true);
    expect(existsSync(res.itDocs.serverHeaders.apache)).toBe(true);
    expect(existsSync(res.itDocs.serverHeaders.iis)).toBe(true);
    expect(readFileSync(res.itDocs.serverHeaders.nginx, 'utf8')).toContain('X-Frame-Options "DENY"');
    expect(readFileSync(res.itDocs.serverHeaders.apache, 'utf8')).toContain('Referrer-Policy "no-referrer"');
    expect(readFileSync(res.itDocs.serverHeaders.iis, 'utf8')).toContain('<configuration>');
    expect(readFileSync(res.summaryPath, 'utf8')).toContain('docs/server-headers/');
    expect(existsSync(path.join(res.siteDir, 'web.config'))).toBe(false);
    expect(existsSync(path.join(res.siteDir, 'docs'))).toBe(false);
  }, 30000);
});
