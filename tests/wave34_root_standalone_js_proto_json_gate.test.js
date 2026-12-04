import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve('.');
const PUBLIC_ROOT = path.join(ROOT, 'desktop', 'web-app', 'public');

const WAVE34_SOURCE_FILES = [
  // 18 direct shipped standalone modules
  'ai_backend_module.js',
  'arcade_mode_boss_encounter.js',
  'arcade_mode_concept_pictionary.js',
  'behavior_lens_learning_module.js',
  'behavior_lens_module.js',
  'behavior_lens_workspace_module.js',
  'classroom_import_service.js',
  'error_reporter_module.js',
  'learning_web_registry_module.js',
  'live_polling_module.js',
  'mathlive_loader.js',
  'onboarding_helpers_module.js',
  'piper_tts_loader.js',
  'poet_tree_module.js',
  'report_writer_module.js',
  'sre_loader.js',
  'student_analytics_module.js',
  'walkthrough_copilot_standalone.js',
  // 13 helper/source files embedded into rebuilt bundles
  'allo_command_context_source.js',
  'allobot_evidence.js',
  'concept_quest_solo_storage.js',
  'maine_sld_practice_core.js',
  'maine_sld_state_reference_core.js',
  'connected_escape_room_pending.js',
  'connected_escape_room_reflection.js',
  'lesson_board_heal.js',
  'lesson_board_responses.js',
  'lesson_board_results.js',
  'lesson_board_session.js',
  'lesson_board_support.js',
  'lesson_board_transfer.js',
  // 4 standalone root/guide helper libraries
  'reader_place_store.js',
  'stem_tool_epidemic.js',
  'syllable_prep_core.js',
  'docs/teacher-guide/guide-search.js',
  // Direct generated outputs verified alongside sources
  'allo_command_context_module.js',
  'guide/guide-search.js',
];

const WAVE34_MIRRORED_DELIVERABLES = [
  'ai_backend_module.js',
  'arcade_mode_boss_encounter.js',
  'arcade_mode_concept_pictionary.js',
  'behavior_lens_learning_module.js',
  'behavior_lens_module.js',
  'behavior_lens_workspace_module.js',
  'classroom_import_service.js',
  'error_reporter_module.js',
  'learning_web_registry_module.js',
  'live_polling_module.js',
  'mathlive_loader.js',
  'onboarding_helpers_module.js',
  'piper_tts_loader.js',
  'poet_tree_module.js',
  'report_writer_module.js',
  'sre_loader.js',
  'student_analytics_module.js',
  'walkthrough_copilot_standalone.js',
  'allo_command_context_module.js',
  'udl_chat_module.js',
  'concept_quest_solo_module.js',
  'maine_sld_practice_module.js',
  'connected_escape_room_module.js',
  'lesson_board_module.js',
  'view_simplified_module.js',
];

function findBareJsonParseCalls(src) {
  const n = src.length;
  const hits = [];
  let i = 0;

  function skipString(pos) {
    const q = src[pos];
    pos++;
    while (pos < n) {
      const ch = src[pos];
      if (ch === '\\') { pos += 2; continue; }
      if (q === '`' && ch === '$' && src[pos + 1] === '{') {
        pos += 2;
        let depth = 1;
        while (pos < n && depth > 0) {
          const c2 = src[pos];
          if (c2 === '\'' || c2 === '"' || c2 === '`') { pos = skipString(pos); continue; }
          if (c2 === '/' && src[pos + 1] === '/') { pos = skipLineComment(pos); continue; }
          if (c2 === '/' && src[pos + 1] === '*') { pos = skipBlockComment(pos); continue; }
          if (c2 === '{') depth++;
          else if (c2 === '}') depth--;
          pos++;
        }
        continue;
      }
      if (ch === q) return pos + 1;
      pos++;
    }
    return pos;
  }

  function skipLineComment(pos) {
    while (pos < n && src[pos] !== '\n') pos++;
    return pos;
  }

  function skipBlockComment(pos) {
    pos += 2;
    while (pos < n && !(src[pos] === '*' && src[pos + 1] === '/')) pos++;
    return pos + 2;
  }

  function isRegexStart(pos) {
    let p = pos - 1;
    while (p >= 0 && /\s/.test(src[p])) p--;
    if (p < 0) return true;
    const prev = src[p];
    if ('(,=:[!&|?{};+-*~^%<>'.includes(prev)) return true;
    const before = src.slice(Math.max(0, p - 10), p + 1);
    return /(?:^|[^\w$])(?:return|typeof|void|delete|throw|case|in|of|else|do|yield|await)$/.test(before);
  }

  function skipRegex(pos) {
    pos++;
    let inClass = false;
    while (pos < n) {
      const ch = src[pos];
      if (ch === '\\') { pos += 2; continue; }
      if (ch === '[') inClass = true;
      else if (ch === ']') inClass = false;
      else if (ch === '/' && !inClass) {
        pos++;
        while (pos < n && /[a-z]/i.test(src[pos])) pos++;
        return pos;
      } else if (ch === '\n') return pos;
      pos++;
    }
    return pos;
  }

  function scanCallArgs(openParenPos) {
    let p = openParenPos + 1;
    let parenDepth = 1;
    let bracketDepth = 0;
    let braceDepth = 0;
    let topCommas = 0;
    while (p < n && parenDepth > 0) {
      const ch = src[p];
      if (ch === '\'' || ch === '"' || ch === '`') { p = skipString(p); continue; }
      if (ch === '/' && src[p + 1] === '/') { p = skipLineComment(p); continue; }
      if (ch === '/' && src[p + 1] === '*') { p = skipBlockComment(p); continue; }
      if (ch === '/' && isRegexStart(p)) { p = skipRegex(p); continue; }
      if (ch === '(') parenDepth++;
      else if (ch === ')') {
        parenDepth--;
        if (parenDepth === 0) return { closeParenPos: p, topCommas };
      } else if (ch === '[') bracketDepth++;
      else if (ch === ']') bracketDepth--;
      else if (ch === '{') braceDepth++;
      else if (ch === '}') braceDepth--;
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
        let j = i + 10;
        while (j < n && /\s/.test(src[j])) j++;
        if (src[j] === '(') {
          const res = scanCallArgs(j);
          if (res && res.topCommas === 0) {
            const inner = src.slice(j + 1, res.closeParenPos).trim();
            if (!/^JSON\.stringify\s*\(/.test(inner) && inner.length > 0) {
              const line = src.slice(0, i).split('\n').length;
              hits.push({ line, expr: inner.replace(/\s+/g, ' ').slice(0, 60) });
            }
          }
        }
      }
    }
    i++;
  }
  return hits;
}

describe('Wave 34: Standalone root & guide JS prototype-safe JSON.parse gate', () => {
  it('has zero bare JSON.parse calls across all 37 Wave 34 source and generated files', () => {
    const violations = [];
    for (const rel of WAVE34_SOURCE_FILES) {
      const full = path.join(ROOT, rel);
      expect(fs.existsSync(full), `Missing file: ${rel}`).toBe(true);
      const hits = findBareJsonParseCalls(fs.readFileSync(full, 'utf8'));
      if (hits.length) {
        violations.push(`${rel}: ${hits.map((h) => `L${h.line}(${h.expr})`).join(', ')}`);
      }
    }
    expect(violations).toEqual([]);
  });

  it('keeps all 25 shipped Wave 34 deliverables byte-identical to desktop/web-app/public mirrors and guide-search.js in sync', () => {
    for (const rel of WAVE34_MIRRORED_DELIVERABLES) {
      const rootBuf = fs.readFileSync(path.join(ROOT, rel));
      const pubBuf = fs.readFileSync(path.join(PUBLIC_ROOT, rel));
      expect(Buffer.compare(rootBuf, pubBuf), `Public mirror drift: ${rel}`).toBe(0);
    }
    const srcGuide = fs.readFileSync(path.join(ROOT, 'docs/teacher-guide/guide-search.js'), 'utf8');
    const outGuide = fs.readFileSync(path.join(ROOT, 'guide/guide-search.js'), 'utf8');
    expect(outGuide.trimEnd()).toBe(srcGuide.trimEnd());
  });

  it('runtime: syllable_prep_core.parseAiReply strips prototype-pollution keys from AI JSON', () => {
    const api = require('../syllable_prep_core.js');
    const malicious = '{"__proto__":{"pollutedW34":true},"constructor":{"prototype":{"pollutedW34":true}},"beautiful":["beau","ti","ful"]}';
    const res = api.parseAiReply(malicious, ['beautiful'], () => ['beau', 'ti', 'ful']);
    expect(({}).pollutedW34).toBeUndefined();
    expect(Object.prototype.hasOwnProperty.call(res, '__proto__')).toBe(false);
    expect(res.beautiful).toMatchObject({ word: 'beautiful', parts: ['beau', 'ti', 'ful'], source: 'ai', check: false });
  });

  it('runtime: connected_escape_room_pending & reflection safely parse payloads with prototype-pollution keys', async () => {
    const { restorePending } = await import('../connected_escape_room_pending.js');
    const { readReflection, reflectionKey } = await import('../connected_escape_room_reflection.js');
    const room = { id: 'room-1', nodes: [{ id: 'n1' }] };
    const maliciousPending = JSON.stringify({
      attemptId: 'att-1',
      requestId: 'req-1',
      nodeId: 'n1',
      kind: 'choice',
      value: 'a',
    }).replace('{', '{"__proto__":{"pollutedW34":true},"constructor":{"x":1},');
    const restored = restorePending(room, 'att-1', maliciousPending);
    expect(({}).pollutedW34).toBeUndefined();
    if (restored) {
      expect(Object.prototype.hasOwnProperty.call(restored, '__proto__')).toBe(false);
      expect(Object.prototype.hasOwnProperty.call(restored, 'constructor')).toBe(false);
    }

    const scope = { learner: 's1', roomId: 'room-1', text: 'sample' };
    const key = reflectionKey(room, scope);
    const store = new Map([[key, '{"__proto__":{"pollutedW34":true},"version":1,"text":"My reflection"}']]);
    const storage = { getItem: (k) => store.get(k) || null, setItem: (k, v) => store.set(k, v) };
    const refl = readReflection(storage, room, scope);
    expect(({}).pollutedW34).toBeUndefined();
    expect(refl).toEqual({ text: 'My reflection', status: 'saved' });
  });

  it('runtime: reader_place_store safely loads localStorage payloads containing prototype-pollution keys', () => {
    const src = fs.readFileSync(path.join(ROOT, 'reader_place_store.js'), 'utf8');
    const ctx = vm.createContext({ Map, Set, Array, Object, Number, String, JSON, Math, Date, Promise, RegExp, Error, console });
    vm.runInContext(src + '\nthis.__createReadingPlaceStore = createReadingPlaceStore;', ctx);
    const data = new Map([
      ['alloflow_reading_places_v1', '{"__proto__":{"pollutedW34":true},"constructor":{"bad":1},"student-1|doc1|fp1":{"paragraph":2,"snippet":"hi","resume":true,"responses":{},"at":1000}}'],
    ]);
    const store = ctx.__createReadingPlaceStore({
      getStorage: () => ({
        getItem: (k) => (data.has(k) ? data.get(k) : null),
        setItem: (k, v) => data.set(k, v),
      }),
    });
    const loaded = store.load({ learner: 'student-1', itemId: 'doc1', fingerprint: 'fp1', text: 'hello world' });
    expect(({}).pollutedW34).toBeUndefined();
    expect(loaded.status).toBe('saved');
    expect(loaded.place?.paragraph).toBe(2);
  });

  it('runtime: lesson_board_heal & lesson_board_transfer reject/strip prototype keys without polluting Object.prototype', async () => {
    const heal = await import('../lesson_board_heal.js');
    const transfer = await import('../lesson_board_transfer.js');
    const read = heal.readBoardJson('{"__proto__":{"pollutedW34":true},"constructor":1,"prototype":{"x":1},"title":"Water Cycle"}');
    expect(({}).pollutedW34).toBeUndefined();
    expect(Object.keys(read.value)).toEqual(['title']);
    expect(() => transfer.parseBoardFile('{"__proto__":{"pollutedW34":true},"format":"alloflow-lesson-board","version":1}')).toThrow();
    expect(({}).pollutedW34).toBeUndefined();
  });
});
