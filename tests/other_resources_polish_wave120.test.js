import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';
import { presentCopies } from './helpers/build_mirrors.js';

const WAVE120_TOOLS = [
  'stem_lab/stem_tool_applab.js',
  'stem_lab/stem_tool_coasterlab.js',
  'stem_lab/stem_tool_dinolab.js',
  'stem_lab/stem_tool_cephalopodlab.js',
  'stem_lab/stem_tool_weldlab.js',
  'stem_lab/stem_tool_machinelab.js',
  'stem_lab/stem_tool_fieldjourneys.js',
  'stem_lab/stem_tool_treelab.js',
];

function readRepoFile(relPath) {
  return readFileSync(resolve(process.cwd(), relPath), 'utf8');
}

function assertMirrorsMatch(relPath) {
  const src = readRepoFile(relPath);
  for (const prefix of presentCopies(['desktop/web-app/public/', 'desktop/web-app/build/', 'desktop/app-build/'])) {
    expect(readRepoFile(prefix + relPath), prefix + relPath).toBe(src);
  }
  return src;
}

function countUntypedReactButtons(src) {
  const n = src.length;
  let untyped = 0;
  let i = 0;
  function skipString(idx) {
    const q = src[idx++];
    while (idx < n) {
      if (src[idx] === '\\') { idx += 2; continue; }
      if (src[idx] === q) return idx + 1;
      idx++;
    }
    return idx;
  }
  function skipTemplate(idx) {
    idx++;
    while (idx < n) {
      if (src[idx] === '\\') { idx += 2; continue; }
      if (src[idx] === '`') return idx + 1;
      if (src[idx] === '$' && src[idx + 1] === '{') {
        idx += 2;
        let depth = 1;
        while (idx < n && depth > 0) {
          const ch = src[idx];
          if (ch === "'" || ch === '"') idx = skipString(idx);
          else if (ch === '`') idx = skipTemplate(idx);
          else if (ch === '/' && src[idx + 1] === '/') { idx = src.indexOf('\n', idx); if (idx < 0) idx = n; }
          else if (ch === '/' && src[idx + 1] === '*') { idx = src.indexOf('*/', idx + 2); idx = idx < 0 ? n : idx + 2; }
          else { if (ch === '{') depth++; else if (ch === '}') depth--; idx++; }
        }
        continue;
      }
      idx++;
    }
    return idx;
  }
  function skipWS(idx) {
    while (idx < n) {
      if (/\s/.test(src[idx])) { idx++; continue; }
      if (src[idx] === '/' && src[idx + 1] === '/') { idx = src.indexOf('\n', idx); if (idx < 0) return n; continue; }
      if (src[idx] === '/' && src[idx + 1] === '*') { idx = src.indexOf('*/', idx + 2); if (idx < 0) return n; idx += 2; continue; }
      break;
    }
    return idx;
  }
  function hasTopLevelTypeProp(openBraceIdx) {
    let idx = openBraceIdx + 1;
    let depth = 1;
    while (idx < n && depth > 0) {
      const ch = src[idx];
      if (ch === "'" || ch === '"') {
        if (depth === 1) {
          const endS = skipString(idx);
          const strVal = src.slice(idx + 1, endS - 1);
          const after = skipWS(endS);
          if (strVal === 'type' && src[after] === ':') return true;
          idx = endS;
          continue;
        }
        idx = skipString(idx); continue;
      }
      if (ch === '`') { idx = skipTemplate(idx); continue; }
      if (ch === '/' && src[idx + 1] === '/') { idx = src.indexOf('\n', idx); if (idx < 0) return false; continue; }
      if (ch === '/' && src[idx + 1] === '*') { idx = src.indexOf('*/', idx + 2); if (idx < 0) return false; idx += 2; continue; }
      if (ch === '{') { depth++; idx++; continue; }
      if (ch === '}') { depth--; if (depth === 0) return false; idx++; continue; }
      if (depth === 1 && /[A-Za-z_$]/.test(ch)) {
        const startId = idx;
        while (idx < n && /[A-Za-z0-9_$]/.test(src[idx])) idx++;
        const id = src.slice(startId, idx);
        const after = skipWS(idx);
        if (id === 'type' && src[after] === ':') return true;
        continue;
      }
      idx++;
    }
    return true;
  }
  const fnNames = new Set(['createElement', 'el', 'h', 'ce', '_e']);
  while (i < n) {
    const ch = src[i];
    if (ch === "'" || ch === '"') { i = skipString(i); continue; }
    if (ch === '`') { i = skipTemplate(i); continue; }
    if (ch === '/' && src[i + 1] === '/') { i = src.indexOf('\n', i); if (i < 0) break; continue; }
    if (ch === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i + 2); if (i < 0) break; i += 2; continue; }
    if (/[A-Za-z_$]/.test(ch)) {
      const start = i;
      while (i < n && /[A-Za-z0-9_$]/.test(src[i])) i++;
      const ident = src.slice(start, i);
      if (!fnNames.has(ident)) continue;
      const prevNonWs = src.slice(Math.max(0, start - 20), start).trimEnd();
      if (ident === 'createElement' && prevNonWs.endsWith('document.')) continue;
      if (ident !== 'createElement' && prevNonWs.endsWith('.')) continue;
      const p1 = skipWS(i);
      if (src[p1] !== '(') continue;
      const p2 = skipWS(p1 + 1);
      if (src[p2] !== "'" && src[p2] !== '"') continue;
      const endStr = skipString(p2);
      if (src.slice(p2 + 1, endStr - 1) !== 'button') continue;
      const pComma = skipWS(endStr);
      if (src[pComma] !== ',') continue;
      const pArg2 = skipWS(pComma + 1);
      if (src[pArg2] === '{') {
        if (!hasTopLevelTypeProp(pArg2)) untyped++;
      } else if (src.slice(pArg2, pArg2 + 4) === 'null' && !/[A-Za-z0-9_$]/.test(src[pArg2 + 4] || '')) {
        untyped++;
      }
      continue;
    }
    i++;
  }
  return untyped;
}

describe('Other Resources Polish — Wave 120 (8 clean STEM Lab interactive tools: App Lab, Coaster Lab, Dino Lab, Cephalopod Lab, Weld Lab, Machine Lab, Field Journeys, Tree Lab)', () => {
  it('maintains 4-way mirror parity, touch-action: manipulation, forced-colors, prefers-reduced-motion, and 0 untyped React buttons across all 8 tools', () => {
    for (const rel of WAVE120_TOOLS) {
      const src = assertMirrorsMatch(rel);
      expect(src, rel + ' touch-action').toMatch(/touch-action\s*:\s*manipulation/i);
      expect(src, rel + ' forced-colors').toMatch(/@media\s*\(\s*forced-colors\s*:\s*active\s*\)/i);
      expect(src, rel + ' reduced-motion').toMatch(/@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/i);
      expect(countUntypedReactButtons(src), rel + ' untyped React buttons').toBe(0);
    }
  });

  it('keeps Coaster Lab CLAB_HTML mutations intact with 0 untyped buttons, typed recovery button, touch-action, and guarded keydowns', () => {
    const src = readRepoFile('stem_lab/stem_tool_coasterlab.js');
    expect(src.match(/<button\b(?![^>]*\btype\s*=)[^>]*>/gi) || []).toEqual([]);
    expect(src).toContain("btn.type = 'button';");
    expect(src).toContain('if (e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;');
    expect(src).toContain("if(event.defaultPrevented || event.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;");
    expect(src).toContain("aiInput.addEventListener('keydown', e => { if(e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;");
    expect(src).toContain("rq.num.addEventListener('keydown', e => { if(e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;");

    // Verify all CLAB_HTML.replace() chains still inject every dynamic button cleanly
    const startIdx = src.indexOf('var CLAB_HTML = ');
    const endIdx = src.indexOf('function clabBuildSettings(');
    expect(startIdx).toBeGreaterThan(-1);
    expect(endIdx).toBeGreaterThan(startIdx);
    const snippet = 'var CLAB_CSS = "";\n' + src.slice(startIdx, endIdx) + '\nCLAB_HTML;';
    const evaluatedHtml = vm.runInNewContext(snippet);
    for (const id of [
      'clab-btnRun', 'clab-btnRide', 'clab-btnFx', 'clab-btnCheck', 'clab-btnImport',
      'clab-btnStartSimple', 'clab-btnPhysicsPit', 'clab-btnStationView', 'clab-btnTrainView',
      'clab-btnVectors', 'clab-btnComfort', 'clab-btnPacketExport', 'clab-btnPacketImport',
      'clab-btnSceneFocus', 'clab-btnUndo', 'clab-btnRedo', 'clab-rqRead', 'clab-rqNext',
    ]) {
      expect(evaluatedHtml, 'injected control ' + id).toContain('id="' + id + '"');
    }
    expect(evaluatedHtml.match(/<button\b(?![^>]*\btype\s*=)[^>]*>/gi) || []).toEqual([]);
  });

  it('hardens Dino Lab, Cephalopod Lab, and Weld Lab printable/overlay HTML buttons, no-referrer exports, and keydown guards', () => {
    const dino = readRepoFile('stem_lab/stem_tool_dinolab.js');
    expect(dino).toContain("dinoA11ySt.id = 'allo-dinolab-a11y-css';");
    expect(dino.match(/<button\b(?![^>]*\btype\s*=)[^>]*>/gi) || []).toEqual([]);
    expect((dino.match(/<meta name="referrer" content="no-referrer">/g) || []).length).toBe(3);
    expect(dino).toContain('event.defaultPrevented || event.isComposing || event.keyCode === 229');
    expect(dino).toContain('ev.defaultPrevented || ev.isComposing || ev.keyCode === 229');

    const ceph = readRepoFile('stem_lab/stem_tool_cephalopodlab.js');
    expect(ceph.match(/<button\b(?![^>]*\btype\s*=)[^>]*>/gi) || []).toEqual([]);
    expect(ceph).toContain('<button type="button" id="cl-dive-again"');
    expect(ceph).toContain('<button type="button" id="cl-pick-species"');
    expect(ceph).toContain('if(!e||e.defaultPrevented||e.isComposing||e.keyCode===229||e.ctrlKey||e.metaKey||e.altKey)return;');
    expect(ceph).toContain('if(!inspection.active||!e||e.defaultPrevented||e.isComposing||e.keyCode===229||e.ctrlKey||e.metaKey||e.altKey)return;');

    const weld = readRepoFile('stem_lab/stem_tool_weldlab.js');
    expect(weld).toContain('<meta name="referrer" content="no-referrer"><title>\' + esc(REPORT_TITLE)');
    expect(weld).toContain('<p class="np"><button type="button" id="wl-print-now">');
    // Both form submit buttons must stay type: 'submit'
    expect(weld).toContain("h('button', { type: 'submit', className: 'px-4 py-2 rounded-lg bg-fuchsia-700");
    expect(weld).toContain("type: 'submit',\n                    'data-weld-coach-submit': 'true'");
  });

  it('hardens App Lab, Machine Lab, Field Journeys, and Tree Lab CSS and keyboard guards', () => {
    const app = readRepoFile('stem_lab/stem_tool_applab.js');
    expect(app).toContain('[data-stem-tool-shell="appLab"] :where(button,a,label,input,select,textarea,summary){touch-action:manipulation}');
    expect(app).toContain('if (ev.defaultPrevented || ev.ctrlKey || ev.metaKey || ev.altKey) return;');
    expect(app).toContain("if (ev.key === 'Enter' && !ev.defaultPrevented && !ev.ctrlKey && !ev.metaKey && !ev.altKey && !ev.shiftKey");

    const mach = readRepoFile('stem_lab/stem_tool_machinelab.js');
    expect(mach).toContain('[data-stem-tool-shell=\\"machineLab\\"] :where(button,a,label,input,select,textarea,summary){touch-action:manipulation}');
    expect(mach).toContain('if (ev.defaultPrevented || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;');
    expect(mach).toContain('if (!e || e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey');

    const fj = readRepoFile('stem_lab/stem_tool_fieldjourneys.js');
    expect(fj).toContain(':where(button,a,summary,input,select,textarea,label){touch-action:manipulation}');
    expect(fj).toContain(':where(button,a,summary,input,select,textarea):focus-visible{outline:3px solid Highlight!important;outline-offset:2px}');
    expect(fj).toContain('animation-iteration-count:1!important');

    const tree = readRepoFile('stem_lab/stem_tool_treelab.js');
    expect(tree).toContain("a11ySt.id = 'allo-treelab-a11y-css';");
    expect(tree).toContain('if (e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;');
    expect(tree).toContain('if (e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;');
  });
});
