import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'desktop', 'web-app', 'public');

const WAVE32_STEMS = [
  'admin_hub',
  'allo_commands',
  'alt_text',
  'applied_challenge',
  'communications_studio',
  'educator_evaluation',
  'family_announcements',
  'games',
  'live_aac',
  'meeting_docs',
  'note_taking_templates',
  'school_rewards',
  'seating_chart',
  'story_forge',
  'teacher',
  'udl_walkthrough',
  'view_educator_hub_modal',
  'view_export_preview',
  'view_faq',
  'view_learning_hub_modal',
  'view_lesson_plan',
  'view_lesson_teaching_script',
  'view_misc_panels',
  'view_persona_chat',
  'view_simplified',
  'view_visual_supports_modal',
];

function findBareJsonParseCalls(src, file) {
  const n = src.length;
  const hits = [];
  let i = 0;
  function skipString(pos) {
    const q = src[pos]; pos++;
    while (pos < n) {
      const ch = src[pos];
      if (ch === '\\') { pos += 2; continue; }
      if (q === '`' && ch === '$' && src[pos + 1] === '{') {
        pos += 2; let depth = 1;
        while (pos < n && depth > 0) {
          const c2 = src[pos];
          if (c2 === '\'' || c2 === '"' || c2 === '`') { pos = skipString(pos); continue; }
          if (c2 === '/' && src[pos + 1] === '/') { pos = skipLineComment(pos); continue; }
          if (c2 === '/' && src[pos + 1] === '*') { pos = skipBlockComment(pos); continue; }
          if (c2 === '{') depth++; else if (c2 === '}') depth--;
          pos++;
        }
        continue;
      }
      if (ch === q) return pos + 1;
      pos++;
    }
    return pos;
  }
  function skipLineComment(pos) { while (pos < n && src[pos] !== '\n') pos++; return pos; }
  function skipBlockComment(pos) { pos += 2; while (pos < n && !(src[pos] === '*' && src[pos + 1] === '/')) pos++; return pos + 2; }
  function isRegexStart(pos) {
    let p = pos - 1; while (p >= 0 && /\s/.test(src[p])) p--;
    if (p < 0) return true;
    const prev = src[p];
    if ('(,=:[!&|?{};+-*~^%<>'.includes(prev)) return true;
    const before = src.slice(Math.max(0, p - 10), p + 1);
    return /(?:^|[^\w$])(?:return|typeof|void|delete|throw|case|in|of|else|do|yield|await)$/.test(before);
  }
  function skipRegex(pos) {
    pos++; let inClass = false;
    while (pos < n) {
      const ch = src[pos];
      if (ch === '\\') { pos += 2; continue; }
      if (ch === '[') inClass = true; else if (ch === ']') inClass = false;
      else if (ch === '/' && !inClass) { pos++; while (pos < n && /[a-z]/i.test(src[pos])) pos++; return pos; }
      else if (ch === '\n') return pos;
      pos++;
    }
    return pos;
  }
  function scanCallArgs(openParenPos) {
    let p = openParenPos + 1, parenDepth = 1, bracketDepth = 0, braceDepth = 0, topCommas = 0;
    while (p < n && parenDepth > 0) {
      const ch = src[p];
      if (ch === '\'' || ch === '"' || ch === '`') { p = skipString(p); continue; }
      if (ch === '/' && src[p + 1] === '/') { p = skipLineComment(p); continue; }
      if (ch === '/' && src[p + 1] === '*') { p = skipBlockComment(p); continue; }
      if (ch === '/' && isRegexStart(p)) { p = skipRegex(p); continue; }
      if (ch === '(') parenDepth++;
      else if (ch === ')') { parenDepth--; if (parenDepth === 0) return { closeParenPos: p, topCommas }; }
      else if (ch === '[') bracketDepth++; else if (ch === ']') bracketDepth--;
      else if (ch === '{') braceDepth++; else if (ch === '}') braceDepth--;
      else if (ch === ',' && parenDepth === 1 && bracketDepth === 0 && braceDepth === 0) topCommas++;
      p++;
    }
    return null;
  }

  while (i < n) {
    const ch = src[i];
    if (ch === '\'' || ch === '"' || ch === '`') { i = skipString(i); continue; }
    if (ch === '/' && src[i + 1] === '/') { i = skipLineComment(i); continue; }
    if (ch === '/' && src[i + 1] === '*') { i = skipBlockComment(i); continue; }
    if (ch === '/' && isRegexStart(i)) { i = skipRegex(i); continue; }
    if (ch === 'J' && src.startsWith('JSON.parse', i)) {
      const prevCh = i > 0 ? src[i - 1] : '';
      if (!/[\w$.]/.test(prevCh)) {
        let j = i + 10; while (j < n && /\s/.test(src[j])) j++;
        if (src[j] === '(') {
          const res = scanCallArgs(j);
          if (res && res.topCommas === 0) {
            const inner = src.slice(j + 1, res.closeParenPos).trim();
            const prefix = src.slice(Math.max(0, i - 35), i);
            const isStoryForgeSanitizedMarker = file === 'story_forge_source.jsx' && inner === 'saved' && /sanitizeStoryForgeProject\s*\(\s*$/.test(prefix);
            if (!/^JSON\.stringify\s*\(/.test(inner) && !isStoryForgeSanitizedMarker && inner.length > 0) {
              const line = src.slice(0, i).split('\n').length;
              hits.push(`L${line}: JSON.parse(${inner.slice(0, 60)})`);
            }
          }
        }
      }
    }
    i++;
  }
  return hits;
}

describe('Wave 32 — Main-App Feature & View 26-Module Prototype-Safe JSON.parse Gate', () => {
  it('enforces zero bare single-argument untrusted JSON.parse calls across all 26 Wave 32 *_source.jsx files', () => {
    const violations = [];
    for (const stem of WAVE32_STEMS) {
      const file = `${stem}_source.jsx`;
      const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
      const hits = findBareJsonParseCalls(src, file);
      if (hits.length) violations.push(`${file}: ${hits.join('; ')}`);
    }
    expect(violations).toEqual([]);
  });

  it('compiled Wave 32 *_module.js bundles include prototype-pollution revivers and match desktop/web-app/public byte-for-byte', () => {
    const deliverables = [...WAVE32_STEMS.map((s) => `${s}_module.js`), 'educator_evaluation_standalone.js'];
    for (const file of deliverables) {
      const rootBuf = fs.readFileSync(path.join(ROOT, file));
      const pubBuf = fs.readFileSync(path.join(PUBLIC_DIR, file));
      expect(pubBuf.equals(rootBuf), `${file} desktop mirror drift`).toBe(true);
      expect(rootBuf.toString('utf8'), `${file} missing __proto__ reviver`).toContain('__proto__');
    }
  });
});
