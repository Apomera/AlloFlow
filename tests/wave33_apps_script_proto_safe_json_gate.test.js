import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'desktop', 'web-app', 'public');

function findBareJsonParseCalls(src) {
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
            if (!/^JSON\.stringify\s*\(/.test(inner) && inner.length > 0) {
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

const CANONICAL_APPS_SCRIPT_FILES = [
  'apps_script/educator_evaluation/Code.gs',
  'apps_script/educator_evaluation_share/Code.gs',
  'apps_script/educator_evaluation_share/Index.html',
  'apps_script/leadership_hub_backup/Code.gs',
  'apps_script/school_rewards/Code.gs',
  'apps_script/school_rewards/Portal.html',
  'apps_script/session_mailbox/Code.gs',
  'apps_script/walkthrough_records/Code.gs',
];

const SHIPPED_DELIVERABLES = [
  'mailbox_script_source_module.js',
  'walkthrough_script_source_module.js',
  'school_rewards_module.js',
  'school-rewards-practice.html',
  'apps_script/educator_evaluation_share/Code.gs',
  'apps_script/educator_evaluation_share/Index.html',
  'apps_script/school_rewards/Code.gs',
  'apps_script/school_rewards/Portal.html',
  'apps_script/session_mailbox/Code.gs',
  'apps_script/walkthrough_records/Code.gs',
];

describe('Wave 33 — 100% Apps Script Backend & Portal Prototype-Safe JSON.parse Gate', () => {
  it('enforces zero bare single-argument untrusted JSON.parse calls across all canonical apps_script/ files', () => {
    const violations = [];
    for (const rel of CANONICAL_APPS_SCRIPT_FILES) {
      const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      if (/\.html$/i.test(rel)) {
        const re = /<script\b(?![^>]*\bsrc\s*=)(?![^>]*type\s*=\s*["']application\/(?:json|ld\+json)["'])[^>]*>([\s\S]*?)<\/script>/gi;
        let m;
        while ((m = re.exec(src)) !== null) {
          const hits = findBareJsonParseCalls(m[1]);
          if (hits.length) violations.push(`${rel}: ${hits.join('; ')}`);
        }
      } else {
        const hits = findBareJsonParseCalls(src);
        if (hits.length) violations.push(`${rel}: ${hits.join('; ')}`);
      }
    }
    expect(violations).toEqual([]);
  });

  it('keeps all 10 Wave 33 shipped deliverables byte-identical to desktop/web-app/public mirrors', () => {
    for (const rel of SHIPPED_DELIVERABLES) {
      const rootBuf = fs.readFileSync(path.join(ROOT, rel));
      const pubBuf = fs.readFileSync(path.join(PUBLIC_DIR, rel));
      expect(pubBuf.equals(rootBuf), `${rel} desktop mirror drift`).toBe(true);
    }
  });

  it('keeps ALLO_MB_SCRIPT_SHA256 and ALLO_MB_SCRIPT_BYTES identical across AlloFlowANTI.txt, desktop/web-app/src/AlloFlowANTI.txt, and desktop/web-app/src/App.jsx', () => {
    const extract = (rel) => {
      const txt = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      return {
        sha: (txt.match(/const ALLO_MB_SCRIPT_SHA256 = '([a-f0-9]{64})';/) || [])[1],
        bytes: (txt.match(/const ALLO_MB_SCRIPT_BYTES = (\d+);/) || [])[1],
      };
    };
    const rootHost = extract('AlloFlowANTI.txt');
    expect(rootHost.sha).toMatch(/^[a-f0-9]{64}$/);
    expect(Number(rootHost.bytes)).toBeGreaterThan(50000);
    expect(extract('desktop/web-app/src/AlloFlowANTI.txt')).toEqual(rootHost);
    expect(extract('desktop/web-app/src/App.jsx')).toEqual(rootHost);
  });
});
