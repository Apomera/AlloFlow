import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const MAX_SCAN_BYTES = 2 * 1024 * 1024;

function listPacketsFiles() {
  return readdirSync(ROOT)
    .filter((f) => /^(packets|packet_|pae-study)/.test(f) && /\.(html|js)$/i.test(f))
    .filter((f) => {
      const full = join(ROOT, f);
      const st = statSync(full);
      return st.isFile() && st.size <= MAX_SCAN_BYTES;
    })
    .sort();
}

function findUntaggedHtmlSvgs(html, fileName) {
  const findings = [];
  const withoutScripts = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (m) =>
    m.replace(/[^\r\n]/g, ' ')
  );
  const withoutComments = withoutScripts.replace(/<!--[\s\S]*?-->/g, (m) =>
    m.replace(/[^\r\n]/g, ' ')
  );
  const re = /<svg\b[^>]*>/gi;
  let m;
  while ((m = re.exec(withoutComments)) !== null) {
    const tag = m[0];
    if (!/(aria-hidden|aria-label|aria-labelledby|\brole\s*=)/i.test(tag)) {
      const ln = withoutComments.slice(0, m.index).split(/\r?\n/).length;
      findings.push(`${fileName}:${ln}: untagged HTML <svg>: ${tag.slice(0, 120)}`);
    }
  }
  return findings;
}

function findUntaggedJsSvgs(src, fileName) {
  const findings = [];
  const lines = src.split(/\r?\n/);

  // 1. Literal <svg ...> markup inside JS strings (excluding regexes, comments,
  //    DOMParser('<svg></svg>') namespace probes, and xmlns-injection string helpers).
  const re = /(['"`])([^'"`\r\n]*<svg(?=\s|>)[^'"`\r\n]*)/gi;
  let m;
  while ((m = re.exec(src)) !== null) {
    const full = src.slice(m.index, Math.min(src.length, m.index + 320));
    const ln = src.slice(0, m.index).split(/\r?\n/).length;
    const lineText = lines[ln - 1].trim();
    if (lineText.startsWith('//') || lineText.startsWith('*')) continue;
    // Namespace probe: DOMParser().parseFromString('<svg></svg>', 'text/html')
    if (/parseFromString\s*\(\s*['"]<svg><\/svg>['"]/.test(lineText)) continue;
    // String/regex prefix-replace helpers that inject xmlns or width/height onto an already-tagged SVG
    if (/\.replace\s*\(\s*(?:['"]<svg|\/\^?(?:\\s\*)?<(?:\\s\*)?svg\\b\/[a-z]*\s*,)/.test(lineText) || /\.indexOf\s*\(\s*['"]<svg/.test(lineText)) continue;
    if (fileName === 'packets_my_words.js' && /ensureSvgXmlns/.test(lines.slice(Math.max(0, ln - 5), ln + 1).join('\n'))) continue;
    if (/^['"`]<svg\s*['"`]/.test(full)) continue;
    if (/^['"`]<svg\/>['"`]/.test(full)) continue;
    if (!/(aria-hidden|aria-label|aria-labelledby|\brole\s*=)/i.test(full)) {
      findings.push(`${fileName}:${ln}: untagged JS <svg> string: ${lineText.slice(0, 140)}`);
    }
  }

  // 2. DOM-created createElementNS(..., 'svg') / svgEl(..., 'svg', ...) elements
  lines.forEach((line, idx) => {
    if (/(?:createElementNS\([^)]*,\s*['"]svg['"]\)|\b(?:svgEl|el|n|node|make|mk|svgNode)\s*\([^)]*['"]svg['"])/i.test(line)) {
      const ctx = lines.slice(Math.max(0, idx - 12), Math.min(lines.length, idx + 15)).join('\n');
      if (!/(aria-hidden|aria-label|aria-labelledby|['"]role['"]|\brole\s*:)/i.test(ctx)) {
        findings.push(`${fileName}:${idx + 1}: untagged DOM-created <svg>: ${line.trim().slice(0, 140)}`);
      }
    }
  });

  return findings;
}

describe('Packets SVG Accessibility Gate (zero untagged <svg> elements)', () => {
  it('finds 0 untagged <svg> elements across all packets*, packet_*, and pae-study* .html/.js files (<= 2MB)', () => {
    const files = listPacketsFiles();
    expect(files.length).toBeGreaterThan(40);

    const violations = [];
    for (const f of files) {
      const txt = readFileSync(join(ROOT, f), 'utf8');
      if (f.endsWith('.html')) {
        violations.push(...findUntaggedHtmlSvgs(txt, f));
      } else {
        violations.push(...findUntaggedJsSvgs(txt, f));
      }
    }

    expect(violations, violations.join('\n')).toEqual([]);
  });

  it('runtime-verifies printable and live SVG outputs in math studios carry role="img", focusable="false", and descriptive aria-label', () => {
    const fracStudio = require('../packets_fraction_teach_studio.js');
    const wpStudio = require('../packets_word_problem_teach_studio.js');
    const mathModels = require('../packets_math_models.js')();

    const pair = fracStudio.analyzePair(3, 4, 2, 3);
    const fracWsHtml = fracStudio.buildFractionWorksheetHtml([pair], { title: 'Fraction Check' });
    const fracDoc = new JSDOM(fracWsHtml).window.document;
    const fracSvgs = [...fracDoc.querySelectorAll('svg')];
    expect(fracSvgs.length).toBeGreaterThan(0);
    for (const svg of fracSvgs) {
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('focusable')).toBe('false');
      expect(svg.getAttribute('aria-label')).toContain('3/4');
      expect(svg.getAttribute('aria-label')).toContain('2/3');
    }

    const wpEntries = [
      wpStudio.PRESETS[0].entries[0],
      wpStudio.PRESETS[0].entries[2],
      wpStudio.PRESETS[1].entries[0]
    ];
    const wpWsHtml = wpStudio.buildSchemaWorksheetHtml(wpEntries, { title: 'Word Problems' });
    const wpDoc = new JSDOM(wpWsHtml).window.document;
    const wpSvgs = [...wpDoc.querySelectorAll('svg')];
    expect(wpSvgs.length).toBe(3);
    for (const svg of wpSvgs) {
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('focusable')).toBe('false');
      expect(String(svg.getAttribute('aria-label') || '').trim().length).toBeGreaterThan(10);
    }

    // Visual math model drawings in packets_math_models.js are either aria-hidden="true" (accompanied by live text/table)
    // or role="img" with aria-label on printable mats.
    const nlTask = mathModels.task({ kind: 'line', start: 7, distance: 6, ones: false }, [3, 3]);
    const nlDoc = new JSDOM(nlTask.drawing).window.document;
    const nlSvg = nlDoc.querySelector('svg');
    expect(nlSvg).toBeTruthy();
    expect(nlSvg.getAttribute('aria-hidden')).toBe('true');
    expect(nlSvg.getAttribute('focusable')).toBe('false');
  });
});
