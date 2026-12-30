import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const Builder = require('../packets_di_example_builder.js');
const Core = require('../packets_teach_studio_core.js');

describe('Custom DI contrast script, saved presets & Allopack QA queue CLI (2026-12-18)', () => {
  it('builds a strict-CSP, zero-script, XSS-escaped 1-page contrast guide with seed and tally columns', () => {
    const html = Builder.buildCustomContrastGuideHtml({
      title: 'Fraction <script>alert(1)</script> Contrast',
      studioLabel: 'Fraction <b>Studio</b>',
      focusSummary: '6 pairs · contrast-mix · seed 20261218',
      seed: 20261218,
      teacherNote: 'Ask "<img src=x onerror=alert(1)>" before revealing.',
      items: [
        '1/4 vs 1/8',
        { prompt: '2/3 vs 4/6', cue: 'Equal-whole <b>strips</b>', answer: '=' }
      ]
    });

    expect(html).toContain("default-src 'none'; style-src 'unsafe-inline'; script-src 'none'; img-src 'none'; connect-src 'none'; base-uri 'none'; form-action 'none'");
    expect(html).not.toMatch(/<script\b/i);
    expect(html).not.toContain('<img src=x');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(html).toContain('20261218');
    expect(html).toContain('Firm');
    expect(html).toContain('Review');
    expect(html).toContain('1/4 vs 1/8');
    expect(html).toContain('Check: =');
    expect(html).toContain('@page{size:letter;margin:0.45in}');
  });

  it('encodes and decodes builder presets safely while stripping prototype-pollution keys', () => {
    const raw = Builder.encodeBuilderPreset({
      name: 'Morning Warmup',
      studio: 'fr',
      values: { 'fr-gen-strategy': 'benchmark-half', 'fr-gen-count': '6' }
    });
    const decoded = Builder.decodeBuilderPreset(raw);
    expect(decoded.name).toBe('Morning Warmup');
    expect(decoded.studio).toBe('fr');
    expect(decoded.values['fr-gen-strategy']).toBe('benchmark-half');
    expect(decoded.values['fr-gen-count']).toBe('6');

    const hostile = '{"kind":"alloflow-di-builder-preset/1","name":"Bad","values":{"__proto__":{"polluted":true},"constructor":"x","prototype":"y","ok":"yes"}}';
    const safe = Builder.decodeBuilderPreset(hostile);
    expect(safe.values.ok).toBe('yes');
    expect(Object.prototype.hasOwnProperty.call(safe.values, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(safe.values, 'constructor')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(safe.values, 'prototype')).toBe(false);
    expect(({}).polluted).toBeUndefined();

    expect(Builder.decodeBuilderPreset('not-json')).toBeNull();
    expect(Builder.decodeBuilderPreset('x'.repeat(9000))).toBeNull();
    expect(Builder.decodeBuilderPreset('{"kind":"wrong/9"}')).toBeNull();
  });

  it('auto-mounts .di-builder-extras via CORE.mountShortcutToggle with save/load/delete presets and contrast-script download', () => {
    const dom = new JSDOM(`<!doctype html><html><body>
      <main>
        <h1>Teach Fraction Comparison</h1>
        <section id="fr-setup">
          <textarea id="fr-pairs">1/4 vs 1/8\n2/3 vs 4/6</textarea>
          <details id="fr-custom-builder" class="field">
            <summary>Build custom examples &amp; contrasts</summary>
            <select id="fr-gen-strategy">
              <option value="contrast-mix">Contrast mix</option>
              <option value="benchmark-half">Benchmark half</option>
            </select>
            <input type="number" id="fr-gen-count" value="6">
            <p id="fr-gen-status" role="status">Built: 6 pairs · contrast-mix · seed 20261218</p>
          </details>
        </section>
        <div id="tools"><button type="button" id="fr-board-toggle">Board</button></div>
      </main>
    </body></html>`, { url: 'https://example.test/packets-fraction-teach.html' });

    const w = dom.window;
    const d = w.document;
    w.AlloPacketDiBuilder = Builder;

    let capturedBlob = null;
    let lastDownload = '';
    w.URL.createObjectURL = (blob) => {
      capturedBlob = blob;
      return 'blob:test-di-script';
    };
    w.URL.revokeObjectURL = () => {};
    w.HTMLAnchorElement.prototype.click = function () {
      lastDownload = this.download || '';
    };

    Core.mountShortcutToggle(d, d.getElementById('tools'), { toggleId: 'fr-board-toggle' });
    // Idempotent second call
    Core.mountShortcutToggle(d, d.getElementById('tools'), { toggleId: 'fr-board-toggle' });

    const extras = d.querySelectorAll('.di-builder-extras');
    expect(extras.length).toBe(1);

    // Save preset
    const nameInput = d.querySelector('[data-builder-preset-name="1"]');
    const saveBtn = d.querySelector('[data-builder-action="save-preset"]');
    const loadBtn = d.querySelector('[data-builder-action="load-preset"]');
    const delBtn = d.querySelector('[data-builder-action="delete-preset"]');
    const sel = d.querySelector('[data-builder-preset-select="1"]');
    const printBtn = d.querySelector('[data-builder-action="print-script"]');

    d.getElementById('fr-gen-strategy').value = 'benchmark-half';
    d.getElementById('fr-gen-count').value = '8';
    nameInput.value = 'Grade 4 Half';
    saveBtn.click();
    expect(sel.value).toBe('Grade 4 Half');
    expect(w.localStorage.getItem('alloflow-di-builder-presets/1')).toContain('Grade 4 Half');

    // Change values, reload preset, confirm restoration + events fired
    d.getElementById('fr-gen-strategy').value = 'contrast-mix';
    d.getElementById('fr-gen-count').value = '4';
    let fired = 0;
    d.getElementById('fr-gen-strategy').addEventListener('change', () => { fired += 1; });
    loadBtn.click();
    expect(d.getElementById('fr-gen-strategy').value).toBe('benchmark-half');
    expect(d.getElementById('fr-gen-count').value).toBe('8');
    expect(fired).toBe(1);

    // Print 1-page contrast script download
    printBtn.click();
    expect(lastDownload).toMatch(/^Packets-di-script-fr-\d{4}-\d{2}-\d{2}\.html$/);
    expect(capturedBlob).toBeTruthy();

    // Delete preset
    delBtn.click();
    expect([...sel.options].some((o) => o.value === 'Grade 4 Half')).toBe(false);

    // Graceful no-op when AlloPacketDiBuilder is absent
    delete w.AlloPacketDiBuilder;
    expect(() => printBtn.click()).not.toThrow();

    dom.window.close();
  });

  it('audits docs/allopack-quality-2026-12-15/image-and-draft-coverage.json accurately via CLI', () => {
    const jsonRaw = execFileSync(process.execPath, ['dev-tools/audit_allopack_qa_queue.cjs', '--json'], { encoding: 'utf8' });
    const data = JSON.parse(jsonRaw);
    expect(data.totalPacks).toBe(101);
    expect(data.priority1SourceFidelity.count).toBe(1);
    expect(data.priority1SourceFidelity.packs[0].file).toBe('allopacks/current/source_media_literacy_grade7_8.allopack.json');
    expect(data.priority2ReviewStatusPending.count).toBe(10);
    expect(data.priority2ReviewStatusPending.exactStatusCount).toBe(2);
    expect(data.priority3VisualReviewPending.count).toBe(101);
    expect(data.priority3VisualReviewPending.nativeVisualReviewPendingCount).toBe(99);
    expect(data.embeddedImagePlacements).toBe(3492);
    expect(data.uniqueImages).toBe(1987);

    const mdOut = execFileSync(process.execPath, ['dev-tools/audit_allopack_qa_queue.cjs', '--markdown', '--priority-only'], { encoding: 'utf8' });
    expect(mdOut).toContain('Priority 1');
    expect(mdOut).toContain('source_media_literacy_grade7_8.allopack.json');
    expect(mdOut).toContain('3492');
  });
});
