import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

describe('share-loop attribution and non-blocking launcher', () => {
  it('removes the blocking bookmark modal from launch.html and shows an inline tip', () => {
    const html = readFileSync(resolve(ROOT, 'launch.html'), 'utf8');
    const dom = new JSDOM(html);
    const doc = dom.window.document;
    expect(doc.getElementById('interstitial')).toBeNull();
    const tip = doc.getElementById('bookmark-tip');
    expect(tip).toBeTruthy();
    expect(tip.textContent).toContain('bookmark this page');
    dom.window.close();
  });

  it('adds toggleable attribution to LessonFileEnvelope HTML without breaking read()', () => {
    const env = require(resolve(ROOT, 'lesson_file_envelope_module.js'));
    const withCredit = env.build(JSON.stringify({ sourceTopic: 'Volcanoes', history: [] }), { title: 'Volcanoes' });
    expect(withCredit).toContain('data-af-credit');
    expect(withCredit).toContain('Made free with AlloFlow');
    expect(withCredit).toContain('alloflow.dev');
    expect(env.read(withCredit).ok).toBe(true);

    const withoutCredit = env.build(JSON.stringify({ sourceTopic: 'Volcanoes', history: [] }), { title: 'Volcanoes', includeAttribution: false });
    expect(withoutCredit).not.toContain('data-af-credit');
    expect(env.read(withoutCredit).ok).toBe(true);
  });

  it('adds toggleable attribution to Sound Skills Check and CBM examiner print sheets while keeping connect-src none', () => {
    const sc = require(resolve(ROOT, 'packet_sound_check_builder.js'));
    const scDefault = sc.buildOfflineHtml({ form: 'A', startLevel: 3, mode: 'adult' });
    expect(scDefault.html).toContain('data-af-credit');
    expect(scDefault.html).toContain('Made free with AlloFlow');
    expect(scDefault.html).toContain("connect-src 'none'");

    const scHidden = sc.buildOfflineHtml({ form: 'A', startLevel: 3, mode: 'adult', includeAttribution: false });
    expect(scHidden.html).not.toContain('data-af-credit');
    expect(scHidden.html).toContain("connect-src 'none'");

    const cbm = require(resolve(ROOT, 'packet_check_builder.js'));
    const banks = { LNF: { K: { A: { letters: ['m', 's', 'a', 't', 'r', 'p', 'b', 'c', 'd', 'f'] } } } };
    const cbmDefault = cbm.buildLiteracyCbmExaminerHtml('LNF', 'K-A', { banks });
    expect(cbmDefault.html).toContain('data-af-credit');
    expect(cbmDefault.html).toContain('alloflow.dev');
    const cbmHidden = cbm.buildLiteracyCbmExaminerHtml('LNF', 'K-A', { banks, includeAttribution: false });
    expect(cbmHidden.html).not.toContain('data-af-credit');
  });

  it('keeps MTSS/IEP Word progress reports free of app attribution banners', () => {
    const resultsJs = readFileSync(resolve(ROOT, 'packets-results.js'), 'utf8');
    expect(resultsJs).not.toContain('Made free with AlloFlow');
  });
});
