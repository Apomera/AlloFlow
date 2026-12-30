import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// 2026-09-13, Aaron: "Sometimes AlloFlow resources do not appear in the Document Builder right
// away." On a cold session the doc pipeline factory (3.4 MB), the preview writer (inside the
// 890 KB view module) and the view's iframe land after the builder opens; the host's render
// effect polled for the factory alone, for ~3 s, then rendered through a closure captured
// before the pipeline instance existed (its generateFullPackHTML is the `() => ''` stub), so
// the iframe stayed blank until an unrelated dependency changed. These pins keep the
// readiness gate, the closure refresh and the collapsible reader toolbar in place.
const host = readFileSync('AlloFlowANTI.txt', 'utf8');
const pipeline = readFileSync('doc_pipeline_source.jsx', 'utf8');
const view = readFileSync('view_export_preview_source.jsx', 'utf8');

const slice = (text, startMarker, endMarker) => {
  const start = text.indexOf(startMarker);
  expect(start, startMarker).toBeGreaterThan(0);
  const end = text.indexOf(endMarker, start);
  expect(end, endMarker).toBeGreaterThan(start);
  return text.slice(start, end);
};

describe('Document Builder first open waits for every lazily loaded piece', () => {
  const effect = slice(host, 'const [builderPreviewReadyTick, setBuilderPreviewReadyTick] = useState(0);', 'const setExportConfigAndRefresh =');

  it('polls for the pipeline factory, the preview writer and the iframe together', () => {
    expect(effect).toContain("typeof window.AlloModules.createDocPipeline === 'function'");
    expect(effect).toContain('window.AlloModules.ExportPreviewHelpers');
    expect(effect).toContain('const iframe = exportPreviewRef.current;');
    expect(effect).toContain('if (factoryReady && writerReady && iframe) {');
  });

  it('waits up to the lazy-module ceiling instead of three seconds', () => {
    const patience = effect.match(/if \(attempts >= (\d+)\) \{ updateExportPreview\(\); return; \}/);
    expect(patience).not.toBeNull();
    expect(Number(patience[1]) * 150).toBeGreaterThanOrEqual(60000);
    expect(effect).toContain('setTimeout(tryRender, 150);');
  });

  it('re-renders once so the writer runs with a closure that holds the live pipeline', () => {
    // The render closure only sees the pipeline instance built in its own render; the callback
    // must list it as a dependency and the effect must force a render when its closure predates it.
    const callback = slice(host, 'const updateExportPreview = React.useCallback(() => {', '_docPipelineLiveDepsRef.current.updateExportPreview = updateExportPreview;');
    expect(callback).toMatch(/\}, \[[^\]]*\b_docPipeline\]\);\s*$/);
    expect(effect).toContain('const closureHasPipeline = !!_docPipeline;');
    expect(effect).toContain('setBuilderPreviewReadyTick((n) => n + 1);');
    expect(effect).toMatch(/\[showExportPreview, history, [^\]]*updateExportPreview, builderPreviewReadyTick\]\);/);
    // Bounded: a pipeline that never materialises must not spin the tick forever.
    expect(effect).toContain('_builderPreviewTickCountRef.current < 3');
  });

  it('shows a note in the iframe while the tools load, never over a rendered document', () => {
    expect(effect).toContain('data-allo-preview-pending="1"');
    expect(effect).toContain('if (doc.body.children.length) return;');
    expect(effect).toContain('if (iframe && !factoryReady) _writeBuilderPreviewPendingNote(iframe);');
  });
});

describe('Document Builder loads the selected memory cards before a first preview', () => {
  const request = slice(host, 'const builderCardRulesLoading =', 'const retryExportPreviewView =');
  const wait = slice(host, 'const [waitingForBuilderCards, setWaitingForBuilderCards]', 'const [builderWorkspaceMode, setBuilderWorkspaceMode]');
  const card = { type: 'memory-aid' };

  function start(items, mode = 'print', included = true, alreadyOpen = false) {
    const registry = new EventTarget();
    const entry = { status: 'pending' };
    const results = [];
    let timer, cleanup;
    Object.assign(registry, {
      AlloModules: {}, __alloModuleRegistry: { MemoryAidModule: entry },
      __alloPromoteModule: () => true,
      setTimeout: (resume, delay) => { timer = { resume, delay }; return 1; },
      clearTimeout: () => { timer = null; },
    });
    const setWaiting = value => results.push(value);
    const open = new Function('window', 'showExportPreview', 'exportConfig', 'setWaitingForBuilderCards',
      request + 'return requestExportPreviewModules;');
    open(registry, alreadyOpen, { includeMemoryAid: included }, setWaiting)(items, mode);
    const observe = new Function('window', 'showExportPreview', 'useState', 'React', request + wait);
    observe(registry, true, () => [results.at(-1), setWaiting], { useEffect: fn => { cleanup = fn(); } });
    return { results, entry, registry, cleanup, timer: () => timer };
  }

  it('skips the wait for other resources, excluded cards, slides and an open editor', () => {
    expect(readFileSync('host_handlers_source.jsx', 'utf8')).toContain('requestExportPreviewModules(selection.items, mode)');
    for (const run of [start([{ type: 'quiz' }]), start([card], 'print', false), start([card], 'slides'), start([card], 'html', true, true)]) {
      expect(run.results).toEqual([]);
      expect(run.timer()).toBeUndefined();
    }
  });

  it.each(['loaded', 'failed'])('resumes when card rules settle as %s', status => {
    const run = start([card]);
    const changed = () => run.registry.dispatchEvent(new Event('alloflow:module-registry-changed'));
    changed();
    expect(run.results).toEqual([true]);
    run.entry.status = status;
    if (status === 'loaded') run.registry.AlloModules.MemoryAid = { exportRules: {} };
    changed();
    run.cleanup();
    changed();
    expect(run.timer()).toBeNull();
    expect(run.results).toEqual([true, false]);
  });

  it('keeps the fallback available on a slow connection and releases the listener on close', () => {
    const slow = start([card]);
    expect(slow.timer().delay).toBeLessThanOrEqual(2000);
    slow.timer().resume();
    slow.cleanup();
    expect(slow.results).toEqual([true, false]);
    const closed = start([card]);
    closed.cleanup();
    closed.entry.status = 'loaded';
    closed.registry.dispatchEvent(new Event('alloflow:module-registry-changed'));
    expect(closed.results).toEqual([true]);
    expect(closed.timer()).toBeNull();
  });
});

describe('exported reading tools tray collapses at every width and remembers the choice', () => {
  it('shows the Tools toggle on wide screens too and hides the panel when collapsed', () => {
    expect(pipeline).toContain('.alloflow-tools-toggle { display: flex;');
    expect(pipeline).toContain('.alloflow-reading-tools-shell:not(.expanded) .alloflow-tools-panel { display: none; }');
    // The mobile tray rules stay so narrow screens keep their scrollable panel.
    expect(pipeline).toContain("matchMedia('(max-width: 720px)')");
  });

  it('persists the open/closed state per device and only on a reader click', () => {
    const script = slice(pipeline, '// Reading Tools - collapsible tray.', '// Reading Tools - text size, font, line spacing, and letter spacing.');
    expect(script).toContain("var KEY = 'alloflow-reading-tools-open';");
    // 674ad195a5: a reader click still writes the choice, now honoring the learner workspace
    // (persist:false writes nothing; a named learner gets a per-nickname key).
    expect(script).toMatch(/if \(remember\) \{\s*try \{\s*var _wsT = window\.__alloflowLearnerWorkspace;\s*if \(!_wsT \|\| _wsT\.persist !== false\) \{\s*var _scKeyT = [^\n]*;\s*localStorage\.setItem\(_scKeyT, v \? '1' : '0'\);/);
    expect(script).toContain("if (saved === '1' || saved === '0') setExpanded(saved === '1', false);");
    expect(script).toContain("setExpanded(!shell.classList.contains('expanded'), true);");
  });
});

describe('Document Builder heading', () => {
  it('sets the current document title a step lighter than near-black', () => {
    expect(view).toContain('<h3 id="builder-current-document-title" className="truncate text-sm font-semibold text-slate-700"');
  });
});

describe('compact reading tools layout and builder zoom scaling', () => {
  it('combines the tools toggle and HUD actions in one top bar and splits annotation actions so buttons never wrap vertically', () => {
    expect(pipeline).toContain('<div class="alloflow-tools-topbar">');
    expect(pipeline).toContain('.alloflow-tools-topbar .alloflow-hud-bar { padding: 0; background: transparent; border-bottom: 0; }');
    expect(pipeline).toContain('.alloflow-tools-topbar > .alloflow-hud-bar { display: contents; }');
    expect(pipeline).toContain('class="alloflow-reading-tools-group alloflow-anno-actions-group"');
    expect(pipeline).toMatch(/\.alloflow-rt-btn \{[^}]*white-space: nowrap;/);
    expect(pipeline).toMatch(/\.alloflow-reading-tools-label \{[^}]*align-self: stretch;/);
  });

  it('caps the sticky reading tools shell scale in Document Builder when zoomed above 110% and keeps PDF preview WYSIWYG', () => {
    expect(view).toContain('function _builderEditorZoomCss(zoom)');
    expect(view).toContain('.alloflow-reading-tools-shell { zoom:');
    expect(view).toContain('.alloflow-reading-tools-shell :focus:not(:focus-visible) { outline: none !important; }');
    expect(view).toContain('.alloflow-reading-tools-shell #alloflow-learner-status { display: none !important; }');
    expect(view).toContain("'.alloflow-reading-tools-shell{display:none!important;}'");
  });

  it('keeps sidebar resource labels untruncated, balances Glossary mode pills, allows dismissing the brand tip, and marks the status bar for AlloBot clearance', () => {
    expect(view).toContain('data-builder-status-bar="true"');
    expect(view).toContain("alloflow-bottom-chrome-change");
    expect(view).toContain('className="ms-6 mb-1.5 grid grid-cols-2 gap-1"');
    expect(view).toContain('alloflow_builder_brand_tip_dismissed');
    expect(view).toContain('className="grid grid-cols-2 gap-1" data-help-key="doc_builder_format"');
    expect(view).toContain('group-open:rotate-90');
    expect(view).toContain('resourceItems.length > _builderResourceOptions(history, t).length');
    expect(view).toContain('let hasEditableSelection');
    expect(view).toContain("mobileSettingsOpen && !isFocusMode ? 'bg-indigo-100 text-indigo-900 ring-1 ring-indigo-300");
  });

  it('themes and gates the storage notice and polishes the exported Glossary table', () => {
    expect(pipeline).toContain('var hasInteractiveWork =');
    expect(pipeline).toContain('alloflow-storage-note-close');
    expect(pipeline).toContain('html[data-alloflow-theme="dark"] .alloflow-storage-note');
    expect(pipeline).toContain('html[data-alloflow-theme="hc"] .alloflow-storage-note');
    expect(pipeline).toContain('.alloflow-glossary-section tbody .gloss-img-cell { background: transparent !important;');
    expect(pipeline).toContain('html[data-alloflow-theme="hc"] .alloflow-tools-topbar { gap: 4px 4px !important;');
    expect(pipeline).toContain('html[data-alloflow-theme="sepia"] .export-header, html[data-alloflow-theme="sepia"] .brand-header');
    expect(pipeline).toContain("if (gItem.tier === 2) tier = _gl('glossary.label_tier2', 'Academic');");
    expect(pipeline).toContain('html[data-alloflow-theme="sepia"] .resource-header');
    expect(pipeline).toContain('html[data-alloflow-theme="hc"] .resource-header');
    expect(pipeline).toContain('.alloflow-toc a:focus-visible');
    expect(pipeline).toContain('.alloflow-toc li { margin: 0 !important;');
    expect(pipeline).toContain('.a11y-badge summary strong { display: inline; margin-bottom: 0; }');
    expect(pipeline).toContain('html[data-alloflow-theme="dark"] .alloflow-glossary-section tbody .gloss-img-cell img, html[data-alloflow-theme="dark"] .alloflow-glossary-card img { background: #f8fafc !important;');
    expect(pipeline).toContain('html[data-alloflow-theme="sepia"] .alloflow-glossary-section tbody td[data-gloss-label]::before { color: #6b5334 !important; }');
    expect(pipeline).toContain('html[data-alloflow-theme="hc"] .alloflow-glossary-section tbody td[data-gloss-label]::before { color: #000000 !important; }');
    expect(pipeline).toContain('.section:not(.alloflow-teacher-plan):not([style*="padding"]):not(.alloflow-glossary-section) > .resource-header');
    expect(pipeline).toContain("var hasInteractiveWork = !!document.querySelector('[data-allo-response-key], .quiz-box input, .question[data-correct], .interactive-textarea, .interactive-blank, .alloflow-cloze-input, #alloflow-save-submission-btn');");
    expect(pipeline).toContain('html[data-alloflow-theme="hc"] .alloflow-export-save-tools { background: transparent !important; border: 0 !important;');
    expect(pipeline).toContain('html[data-alloflow-theme="sepia"] .quiz-reset-btn');
    expect(pipeline).toContain('html[data-alloflow-theme="hc"] .quiz-reset-btn');
    expect(pipeline).toContain('html[data-alloflow-theme="hc"] .alloflow-cs-place-btn:disabled');
    expect(pipeline).toContain('html[data-alloflow-theme="sepia"] .alloflow-note-cue');
    expect(pipeline).toContain('html[data-alloflow-theme="hc"] .alloflow-anchor-card');
    expect(pipeline).toContain('html[data-alloflow-theme="sepia"] .alloflow-tl-card');
    expect(pipeline).toContain('html[data-alloflow-theme="hc"] .alloflow-faq-item');
    expect(pipeline).toContain('html[data-alloflow-theme="dark"] .memory-aid-export article > section');
    expect(pipeline).toContain('html[data-alloflow-theme="sepia"] .alloflow-math-sym-btn');
    expect(pipeline).toContain('html[data-alloflow-theme="hc"] .alloflow-dbq-doc-head');
    expect(view).toContain('data-builder-display-modes');
    expect(view).toContain('border-inline-start:1px solid rgba(255,255,255,0.28);');
    expect(view).toContain('data-builder-settings-close');
    expect(view).toContain('.allo-docsuite #builder-quick-access-customize > div { z-index:115; }');
    expect(view).toContain('.allo-docsuite .builder-ribbon-tabs [role="tablist"] { flex:1 1 auto; min-width:0; }');
    expect(view).toContain('.allo-docsuite .builder-ribbon-tabs [aria-selected="false"] { display:none; }');
    expect(view).toContain('.allo-docsuite #builder-ribbon-overflow { display:block;');
    expect(view).toContain('ribbonTabs.filter(([tab]) => tab !== activeRibbonTab)');
    expect(view).toContain('data-builder-show-tab={tab} aria-controls={`builder-ribbon-panel-${tab}`}');
    expect(view).toContain('details > summary:is([class*="bg-indigo-6"],[class*="bg-indigo-7"])');
    expect(view).toContain('button:is(:disabled,[aria-disabled="true"]){background-color:#000000!important;color:#cbd5e1!important;border:2px dashed #cbd5e1!important;opacity:1!important}');
    expect(view).toContain(':where(input,select,textarea):disabled{background-color:#000000!important;color:#cbd5e1!important;border:2px dashed #cbd5e1!important;opacity:1!important}');
    expect(view).toContain("labelNode?.querySelectorAll('.block,div,p').forEach(node => node.before(' '));");
    expect(view).toContain('relative mx-2 h-10 min-w-64 flex-1 cursor-crosshair select-none overflow-visible rounded border border-slate-400');
    expect(view).toContain('className="shrink-0 whitespace-nowrap text-xs text-slate-500">{tool.section}</span>');
    expect(view).toContain('table,thead,tbody,tfoot,tr,th,td)[class*="bg-"]');
    expect(view).toContain('#document-builder-navigation [role="tab"][aria-selected="true"]');
    expect(view).toContain('.allo-docsuite #document-builder-navigation { position:absolute; inset:0; z-index:45; width:100% !important; max-width:100% !important; border-right:0; }');
    expect(view).toContain('id="builder-navigation-panel-references" role="tabpanel" aria-labelledby="builder-navigation-tab-references" aria-label={t("export_preview.accessibility.document_references") || "Document references"} className="flex min-h-0 flex-1 flex-col overflow-y-auto"');
    expect(view).toContain('.allo-docsuite .builder-tool-tray:has(#builder-styles-manager[open]) { min-height:min(17rem,50dvh); }');
    expect(view).toContain('.allo-docsuite .builder-tool-tray:has(#builder-document-templates[open]) { min-height:min(26rem,58dvh); }');
    expect(view).toContain(':not([class*="bg-black/"]):not([class*="bg-slate-950/"])');
    expect(view).toContain('[aria-current="location"]');
    expect(view).toContain('className="absolute start-0 top-full z-50 mt-1 w-72 max-w-[calc(100vw-1.5rem)]');
  });
});
