// Text undo/redo hotkey rewire (2026-07-02). Ctrl/Cmd+Z used to be consumed
// exclusively by ANNOTATION undo (and only outside text fields), so undoing a
// text change — the thing users actually reach for — did nothing. Pins:
//   1. The global text undo/redo system exists in AlloFlowANTI.txt and owns
//      Ctrl+Z / Ctrl+Y / Ctrl+Shift+Z (with IME + native-undo carve-outs).
//   2. The old annotation-only Ctrl+Z binding is gone; annotation undo remains
//      reachable via its button and as the empty-history fallback.
//   3. The three tracked textareas carry data-allo-textundo in BOTH the source
//      and compiled module of each view pair.
//   4. handleFormatText gained h3/numlist, and the icon registry now actually
//      contains Bold/Italic/Highlighter (the toolbar icons were invisible
//      because window.AlloIcons never included them).
import { describe, it, expect } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
// Host files (ANTI, its mirror, App.jsx) come back with the code moved out of them (host_handlers_source.jsx,
// allo_command_context_source.js, CDN view sources) put back; every other file reads unchanged.
import { readFileSync } from './helpers/host_source.js';
import { resolve } from 'node:path';

const read = (p) => readFileSync(resolve(process.cwd(), p), 'utf8');
const anti = read('AlloFlowANTI.txt');

describe('global text undo/redo system (AlloFlowANTI.txt)', () => {
  it('records input/analysis/simplified domains through one recorder', () => {
    expect(anti).toContain("const _recordTextChange = (domain, id, prev, next, instanceId = '')");
    expect(anti).toContain("_recordTextChange('input', '', h.prevInput, inputText);");
    expect(anti).toContain("_recordTextChange('analysis', generatedContent.id,");
    expect(anti).toContain("_recordTextChange('simplified', generatedContent.id,");
  });
  it('starts undo at the loaded text and discards both stacks on a learner change or a same-name import', () => {
    const ref = { current: { undo: [], redo: [], prevInput: null } };
    const start = anti.indexOf('const _textUndoLiveRef = ');
    const render = new Function('React', 'useRef', 'textUndoRef', 'textUndoScope', 'inputText', 'history', 'generatedContent',
      anti.slice(start, indexOfOrThrow(anti, 'const _readTextDomain = ', { from: start })));
    const run = fn => fn();
    const show = (scope, text) => render({ useLayoutEffect: run, useEffect: run }, value => ({ current: value }), ref, scope, text, [], null);
    show('one', 'first source');
    show('one', 'source edit');
    expect(ref.current.undo.map(step => step.value)).toEqual(['first source']);
    ref.current.redo.push({ domain: 'analysis', value: 'another passage' });
    show('two', 'second source');
    expect(ref.current).toMatchObject({ undo: [], redo: [], prevInput: 'second source' });
    show('two', 'second edit');
    expect(ref.current.undo.map(step => step.value)).toEqual(['second source']);
    // A delayed builder draft may finish after the scope has already changed.
    ref.current.resetForProject = true;
    show('two', 'replacement');
    expect(ref.current).toMatchObject({ undo: [], redo: [], prevInput: 'replacement' });
    show('two', 'replacement edit');
    expect(ref.current.undo.map(step => step.value)).toEqual(['replacement']);
  });
  it('undoes quick edits to repeated readings separately and skips removed copies on redo', () => {
    const textUndoRef = { current: { undo: [], redo: [] } };
    const start = anti.indexOf('const _recordTextChange = ');
    const record = new Function('textUndoRef', anti.slice(start, indexOfOrThrow(anti, 'React.useEffect(', { from: start }))
      + '\nreturn _recordTextChange;')(textUndoRef);
    const first = { id: 'repeated', type: 'simplified', _artifactInstanceId: 'artifact-first-row', data: 'first' };
    const second = { ...first, _artifactInstanceId: 'artifact-second-row', data: 'second' };
    const live = { history: [first, second], generatedContent: first };
    const deps = { textUndoRef, _textUndoLiveRef: { current: live }, _recordTextChange: record,
      get generatedContent() { return live.generatedContent; },
      setHistory: fn => { live.history = fn(live.history); },
      setGeneratedContent: fn => { live.generatedContent = fn(live.generatedContent); },
      supportDraftSessionRef: { current: null }, getArtifactInstanceId: item => item._artifactInstanceId,
      _alloArtifactMatchesInstanceId: (item, id) => item._artifactInstanceId === id,
      _applySimplifiedTextMutation: (item, data) => ({ ...item, data }), t: key => key,
      _textDomainLabel: () => 'reading', addToast() {} };
    const h = new Function(read('host_handlers_source.jsx') + '\nreturn createHostHandlers;')()(deps);
    deps._readTextDomain = h._readTextDomain;
    h.handleSimplifiedTextChange('one');
    live.generatedContent = second;
    h.handleSimplifiedTextChange('two');
    const { undo, redo } = textUndoRef.current;
    expect(undo).toHaveLength(2);
    expect(h._shiftTextStack(undo, redo, 'undo')).toBe(true);
    expect(live.history.map(item => item.data)).toEqual(['one', 'second']);
    expect(h._shiftTextStack(undo, redo, 'undo')).toBe(true);
    expect(live.history.map(item => item.data)).toEqual(['first', 'second']);
    expect(live.generatedContent.data).toBe('second');
    expect(h._shiftTextStack(redo, undo, 'redo')).toBe(true);
    expect(live.history.map(item => item.data)).toEqual(['one', 'second']);
    live.history = live.history.slice(0, 1);
    expect(h._shiftTextStack(redo, undo, 'redo')).toBe(false);
    expect(live.history[0].data).toBe('one');
  });

  it('binds Ctrl/Cmd+Z undo and Ctrl+Y / Ctrl+Shift+Z redo with IME + native-undo carve-outs', () => {
    expect(anti).toContain("const isUndo = k === 'z' && !e.shiftKey;");
    expect(anti).toContain("const isRedo = (k === 'z' && e.shiftKey) || k === 'y';");
    expect(anti).toContain('if (e.isComposing) return;');
    expect(anti).toContain('if (inField && !tracked) return;');
    expect(anti).toContain("el.closest('[data-allo-textundo]')");
  });
  it('the old annotation-only Ctrl+Z binding is gone, but the button + fallback remain', () => {
    expect(anti).not.toContain('// redo is reserved');
    expect(anti).toContain('if (annotationUndoStackRef.current.length > 0) { handleAnnotationUndo(); return true; }');
    expect(anti).toContain('data-allo-undo-btn="true"');
  });
  it('undo/redo announce themselves (toast + SR) and cap retained history', () => {
    expect(anti).toContain("t('toasts.text_undone', { domain: label })");
    expect(anti).toContain("t('toasts.nothing_redo_yet')");
    expect(anti).toContain('h.undo.length > 60 || (total > 8000000');
  });
  it('the annotation tooltip no longer advertises Ctrl/Cmd+Z', () => {
    expect(anti).not.toContain("available) — Ctrl/Cmd+Z");
  });
});

describe('tracked textareas carry data-allo-textundo (source + compiled module)', () => {
  const pairs = [
    ['view_sidebar_panels_source.jsx', 'view_sidebar_panels_module.js', 'input'],
    ['view_analysis_source.jsx', 'view_analysis_module.js', 'analysis'],
    ['view_simplified_source.jsx', 'view_simplified_module.js', 'simplified'],
  ];
  for (const [srcFile, modFile, scope] of pairs) {
    it(`${scope}: ${srcFile} + ${modFile}`, () => {
      expect(read(srcFile)).toContain(`data-allo-textundo="${scope}"`);
      // view_simplified_module.js is built without whitespace since 14a2d9cfa (09-26): allow either spacing.
      expect(read(modFile)).toMatch(new RegExp(`"data-allo-textundo":\\s*"${scope}"`));
    });
  }
});

describe('toolbar formats + icon registry', () => {
  it('handleFormatText supports h3 and numlist', () => {
    const eh = read('export_handlers_module.js');
    expect(eh).toContain("case 'h3':");
    expect(eh).toContain("case 'numlist':");
  });
  it('window.AlloIcons finally includes Bold/Italic/Highlighter (both registry copies)', () => {
    const blocks = anti.match(/window\.AlloIcons = \{[\s\S]*?\n\s*\};/g) || [];
    // 2026-12-14: cf737513fd folded the two copies into one registerAlloIcons(), called at render and from the
    // effect backstop (pinned in icon_registry_gate.test.js), so one literal serves both.
    expect(blocks.length).toBe(1);
    expect(anti.indexOf('function registerAlloIcons() {')).toBeGreaterThan(-1);
    expect(anti.indexOf('function registerAlloIcons() {')).toBeLessThan(anti.indexOf(blocks[0]));
    expect(anti).toContain("if (typeof window !== 'undefined' && !window.AlloIcons) registerAlloIcons();");
    expect(anti).toContain('React.useEffect(registerAlloIcons, []);');
    for (const block of blocks) {
      expect(block).toContain('Bold');
      expect(block).toContain('Italic');
      expect(block).toContain('Highlighter');
    }
  });
  it('both editors expose H3 + numbered-list buttons in source and module', () => {
    for (const f of ['view_analysis_source.jsx', 'view_simplified_source.jsx', 'view_analysis_module.js', 'view_simplified_module.js']) {
      const s = read(f);
      expect(s, f).toContain("handleFormatText('h3'");
      expect(s, f).toContain("handleFormatText('numlist'");
      expect(s, f).toContain("_lazyIcon('ListOrdered')");
    }
  });
});
