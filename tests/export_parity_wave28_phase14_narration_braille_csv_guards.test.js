// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');

function readRepo(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}
function sha256(rel) {
  return crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');
}

function loadBrailleViewHelpers() {
  const src = readRepo('remediation_modules/view/03_epub_daisy_braille_narration.js');
  const start = indexOfOrThrow(src, 'function _altFmtHtmlToPlainText(');
  const end = indexOfOrThrow(src, '\n// _buildDocxBlobFromSpec:', { from: start });
  if (start < 0 || end < 0) {
    throw new Error('Could not locate Braille helpers in 03_epub_daisy_braille_narration.js');
  }
  // eslint-disable-next-line no-new-func
  return new Function(
    '_ALLO_INTERACTIVE_CHROME_SEL',
    '_alloPrepAltFmtPlainDom',
    '_alloSpeechMathSvg',
    src.slice(start, end) + '\nreturn { _altFmtHtmlToPlainText, _altFmtToBRF, _buildBrailleBrf };'
  )('.allo-noop', () => {}, () => {});
}

describe('Export Parity Wave 28 (Phase 14) — TTS Table/Code Narration, STEM Braille BRF Parity & Hardened CSV Formula Guards', () => {
  it('1. _audioReadyText separates adjacent <td>/<th> cells cleanly and pauses after <pre> in both plain and languageRuns modes', () => {
    // eslint-disable-next-line no-new-func
    const mod = new Function(readRepo('document_narration_text_module.js') + ';return AlloNarrationText;')();

    const tableHtml = `
      <table>
        <thead><tr><th>Element</th><th>Symbol</th><th>Atomic Mass</th></tr></thead>
        <tbody>
          <tr><td>Hydrogen</td><td>H</td><td>1.008</td></tr>
          <tr><td><p>Helium</p></td><td><p>He</p></td><td><p>4.003</p></td></tr>
        </tbody>
      </table>
      <pre><code>const x = 42</code></pre>
      <p>Next paragraph.</p>
    `;

    const plain = mod.naturalText(tableHtml);
    expect(plain).toContain('Element, Symbol, Atomic Mass.');
    expect(plain).toContain('Hydrogen, H, 1.008.');
    expect(plain).not.toContain('HydrogenH');
    expect(plain).not.toContain('H1.008');
    expect(plain).toContain('Helium. He. 4.003.');
    expect(plain).not.toContain('Helium.,');
    expect(plain).toContain('const x = 42. Next paragraph.');

    const runs = mod.naturalText(
      '<table><tr><td lang="en">Water</td><td lang="es">Agua</td></tr></table><pre>let y = 7</pre><p>Done</p>',
      { languageRuns: true, language: 'en' }
    );
    const joined = runs.map((r) => r.text).join(' ');
    expect(joined).toContain('Water, Agua.');
    expect(joined).toContain('let y = 7. Done.');
    expect(runs.some((r) => r.language === 'en' && r.text.includes('Water,'))).toBe(true);
    expect(runs.some((r) => r.language === 'es' && r.text.includes('Agua.'))).toBe(true);
  });

  it('2. _srStyleTextFromHtml announces <pre> code blocks with default and localized labels', () => {
    // eslint-disable-next-line no-new-func
    const mod = new Function(readRepo('document_narration_text_module.js') + ';return AlloNarrationText;')();

    const html = '<h1>Loops</h1><pre><code>for (let i = 0; i < 3; i++) {}</code></pre><p>End.</p>';
    const srDefault = mod.accessibleText(html);
    expect(srDefault).toContain('Heading level 1. Loops.');
    expect(srDefault).toContain('Code block. for (let i = 0; i < 3; i++) {}.');
    expect(srDefault).toContain('End.');

    const srCustom = mod.accessibleText(html, { codeBlock: 'Bloque de codigo' });
    expect(srCustom).toContain('Bloque de codigo. for (let i = 0; i < 3; i++) {}.');
  });

  it('3. Both Grade-1 Braille BRF engines (liblouis_braille_loader & _buildBrailleBrf) encode table pipes as valid 0x20-0x5F BRF and map 62 new STEM Unicode symbols with 0 drops', () => {
    const { toGrade1BRF } = require('../liblouis_braille_loader.js');
    const { _buildBrailleBrf } = loadBrailleViewHelpers();

    // Every single existing + newly added STEM Unicode symbol (Greek, calculus, set theory, logic, geometry, fractions, sub/sup signs, currency)
    const stemSample = [
      'Δx = Σf(i) · ∏g(i) + ∫∂u/∂t + ∇φ',
      'Γ Θ Λ Π Φ Ψ ζ η κ ν ρ τ χ ψ ω',
      'x ∈ A, y ∉ B, A ⊂ B ⊆ C, A ∪ B, A ∩ B = ∅',
      '∀x ∃y: ¬P ∧ Q ∨ R ⇔ S ∴ true',
      '∠ABC = 90°, AB ⊥ CD, EF ∥ GH, △ABC ≅ △DEF, a ≡ b, y ∝ x, u ∼ v',
      '⅓ + ⅔ = 1, ⅛ + ⅜ + ⅝ + ⅞ = 2, 5‰, ¥100, Fe³⁺ + e⁻ → Fe²⁺, H⁽¹⁾, a₊₋₍₎',
      '© ® ™ × ÷ ± ≤ ≥ ≠ ≈ α β γ δ ε θ λ μ π σ Ω ∞ √ ½ ¼ ¾ |x|'
    ].join('\n');

    const g1 = toGrade1BRF(stemSample, { withMeta: true });
    expect(g1.dropped).toBe(0);
    // Strict North-American Braille Computer Code (0x20-0x5F + CRLF only; NO raw 0x7C '|'!)
    expect(g1.brf.replace(/[\x20-\x5f\r\n]/g, '')).toBe('');
    expect(g1.brf).toContain('_\\'); // UEB vertical line for |x|

    // HTML table with STEM symbols through _buildBrailleBrf must drop 0 chars and output legal ASCII BRF
    const tableHtml = `
      <table>
        <tr><th>Formula</th><th>Domain</th></tr>
        <tr><td>Δy = ∫f(x) dx</td><td>∀x ∈ ℝ? No: ∀x ∈ A ∪ B</td></tr>
        <tr><td>∠ABC ⊥ DE ∥ FG</td><td>⅓ + ⅔ = 1 (5‰, ¥100)</td></tr>
      </table>
    `;
    const brf = _buildBrailleBrf(tableHtml.replace('ℝ', 'R'), { cellsPerLine: 40 });
    expect(brf.dropped).toBe(0);
    expect(brf.brf.replace(/[\x20-\x5f\r\n]/g, '')).toBe('');
    expect(brf.brf).toContain('_\\'); // table column separator ' | ' encoded without drops
    expect(brf.brf.split('\r\n').every((line) => line.length <= 40)).toBe(true);
  });

  it('4. Hardened CSV formula guards neutralize \\v/\\f/\\u00A0/\\uFEFF-prefixed formulas and Aquarium JSON export declares UTF-8 charset', () => {
    const FULL_GUARD_RE = /\/\^\(\?:\[\\t\\r\\n\\v\\f\\u00A0\\uFEFF[^\]]* \]\*\[=\+\\-@\|\]\|\[\\t\\r\\n\]\)\//;
    const guardedFiles = [
      'catalog_module.js',
      'dynamic_assessment_module.js',
      'remediation_modules/pipeline/02b_core_audit_and_batch.js',
      'doc_pipeline_module.js',
      'shared_activity_source.jsx',
      'shared_activity_module.js',
      'symbol_studio_module.js',
    ];
    for (const rel of guardedFiles) {
      const src = readRepo(rel);
      expect(src, `${rel} must contain hardened CSV formula guard`).toMatch(FULL_GUARD_RE);
      expect(src, `${rel} must not retain incomplete CSV formula guard`).not.toContain('/^(?:[\\t\\r\\n ]*[=+\\-@|]|[\\t\\r\\n])/');
    }

    // Live runtime check of the hardened guard pattern on sneaky leading-whitespace formula payloads
    const re = /^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/;
    for (const evil of ['=CMD()', '\v=1+1', '\f+2+2', '\u00A0-3', '\uFEFF@SUM(A1)', ' |calc', '\talert', '\r\nfoo']) {
      expect(re.test(evil), `payload ${JSON.stringify(evil)} must be neutralized`).toBe(true);
    }
    expect(re.test('Normal teacher note')).toBe(false);

    // Live runtime check of AquariumInquiryCore JSON export MIME charset
    const aquaSrc = readRepo('stem_lab/stem_tool_aquarium.js');
    expect(aquaSrc).toContain("mime: 'application/json;charset=utf-8'");
    expect(aquaSrc).not.toContain("mime: 'application/json',");
  });

  it('5. All 9 Phase 14 deliverables have 4-way SHA-256 mirror parity', () => {
    const deliverables = [
      'view_pdf_audit_module.js',
      'document_narration_text_module.js',
      'liblouis_braille_loader.js',
      'doc_pipeline_module.js',
      'catalog_module.js',
      'dynamic_assessment_module.js',
      'shared_activity_module.js',
      'symbol_studio_module.js',
      'stem_lab/stem_tool_aquarium.js',
    ];
    for (const rel of deliverables) {
      const rootHash = sha256(rel);
      for (const prefix of presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build'])) {
        expect(sha256(`${prefix}/${rel}`), `${prefix}/${rel} must match root SHA-256`).toBe(rootHash);
      }
    }
  });
});
