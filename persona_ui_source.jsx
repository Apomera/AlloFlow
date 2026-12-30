// persona_ui_source.jsx — InteractiveBlueprintCard, HarmonyMeter, CharacterColumn
// Extracted from AlloFlowANTI.txt for CDN modularization

var LanguageContext = window.AlloLanguageContext;
var useState = React.useState; var useEffect = React.useEffect; var useRef = React.useRef;
var useContext = React.useContext; var useMemo = React.useMemo; var useCallback = React.useCallback;
var _lazyIcon = function(name) { return function(props) { var I = window.AlloIcons && window.AlloIcons[name]; return I ? React.createElement(I, props) : null; }; };
var AlertTriangle = _lazyIcon('AlertTriangle');
var CheckCircle2 = _lazyIcon('CheckCircle2');
var ChevronDown = _lazyIcon('ChevronDown');
var ChevronUp = _lazyIcon('ChevronUp');
var GripVertical = _lazyIcon('GripVertical');
var Copy = _lazyIcon('Copy');
var Download = _lazyIcon('Download');
var Lock = _lazyIcon('Lock');
var Pencil = _lazyIcon('Pencil');
var Plus = _lazyIcon('Plus');
var RefreshCw = _lazyIcon('RefreshCw');
var Search = _lazyIcon('Search');
var Sparkles = _lazyIcon('Sparkles');
var Trash2 = _lazyIcon('Trash2');
var _personaStepIdSeq = 0;
var _personaUiAiUsable = function(kind) {
    try {
        if (typeof window === 'undefined') return false;
        if (window.__alloOfflineOnly === true || window.__alloStudentAiDisabled === true || window.__alloAiSecretsLocked === true || window._alloQrBlocked === true || window.hideStudentAiFeatures === true) return false;
        var qm = window.__alloQrStudentMode;
        if (qm === true || (qm && typeof qm === 'object' && (qm.active === true || qm.aiDisabled === true || qm.aiPolicy === 'off' || qm.allowAi === false || qm.aiEnabled === false))) return false;
        var mp = window.ALLOFLOW_MANAGED_AI_POLICY;
        if (mp && typeof mp === 'object' && (mp.enabled === false || mp.disabled === true || mp.allowAi === false || mp.aiEnabled === false || mp.mode === 'disabled' || mp.mode === 'off' || (Array.isArray(mp.connections) && mp.connections.length === 0))) return false;
        var sp = window.StudentPolicy || (window.AlloModules && window.AlloModules.StudentPolicy);
        if (sp && typeof sp === 'object' && (sp.disabled === true || sp.aiDisabled === true || sp.allowAi === false || sp.aiEnabled === false || (typeof sp.isAiHidden === 'function' && sp.isAiHidden()) || (typeof sp.isAiAllowed === 'function' && !sp.isAiAllowed(kind || 'text')))) return false;
        if (window.callGemini && window.callGemini._alloQrBlocked === true) return false;
        if (kind === 'images' && window.callImagen && window.callImagen._alloQrBlocked === true) return false;
        if (typeof window.__alloAiUsable === 'function') return Boolean(window.__alloAiUsable(kind));
        if (kind === 'images') return typeof window.callImagen === 'function' && !window.callImagen._alloQrBlocked;
        return typeof window.callGemini === 'function' && !window.callGemini._alloQrBlocked;
    } catch (_) {
        return false;
    }
};
var _usePersonaAiConfigTick = function() {
    var st = useState(0);
    var setTick = st[1];
    useEffect(function() {
        if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return undefined;
        var bump = function() { setTick(function(n) { return (n + 1) % 1000000; }); };
        var evs = ['alloflow:ai-config-changed', 'alloflow:student-ai-config-changed', 'alloflow:ai-key-lock-changed', 'storage'];
        evs.forEach(function(ev) { window.addEventListener(ev, bump); });
        return function() { evs.forEach(function(ev) { window.removeEventListener(ev, bump); }); };
    }, []);
};

var _pSay = function(t, key, fallback, opts) {
    try {
        if (typeof t !== 'function' || !key) return fallback;
        var val = opts ? t(key, opts) : t(key);
        return typeof val === 'string' && val && val !== key ? val : fallback;
    } catch (_) {
        return fallback;
    }
};

var _ensurePersonaUiA11yCss = function() {
    if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
    if (document.getElementById('allo-persona-ui-a11y-css')) return;
    var style = document.createElement('style');
    style.id = 'allo-persona-ui-a11y-css';
    style.textContent =
        '[data-persona-ui="true"] button,[data-persona-ui="true"] a,[data-persona-ui="true"] summary,[data-persona-ui="true"] [role="button"],[data-persona-ui="true"] input,[data-persona-ui="true"] select,[data-persona-ui="true"] textarea{touch-action:manipulation}' +
        '[data-persona-ui="true"] :focus-visible{outline:2px solid #4f46e5;outline-offset:2px}' +
        ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-persona-ui="true"] :focus-visible{outline:2px solid #ffff00!important;outline-offset:2px!important}' +
        '@media screen{' +
        '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-persona-ui="true"]{background-color:var(--allo-rt-surface,#faf3e0)!important;background-image:none!important;color:var(--allo-rt-fg,#1f2937)!important;border-color:var(--allo-rt-border,#d6cbb3)!important}' +
        '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-persona-ui="true"] :where(div,section,article,aside,details,summary,p,span,li):is([class*="bg-"],[style*="background-color"]):not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-emerald-6"]):not([class*="bg-emerald-7"]):not([class*="bg-blue-6"]):not([class*="bg-blue-7"]):not([class*="bg-purple-6"]):not([class*="bg-purple-7"]):not([class*="bg-red-6"]):not([class*="bg-red-7"]):not([class*="bg-slate-8"]):not([class*="bg-slate-9"]){background-color:var(--allo-rt-surface-raised,#f4ead1)!important;background-image:none!important;color:var(--allo-rt-fg,#1f2937)!important;border-color:var(--allo-rt-border,#d6cbb3)!important}' +
        '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-persona-ui="true"] :where(h1,h2,h3,h4,p,span,label,li,div,strong,summary):not(.text-white):not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-emerald-6"]):not([class*="bg-emerald-7"]):not([class*="bg-blue-6"]):not([class*="bg-blue-7"]):not([class*="bg-purple-6"]):not([class*="bg-purple-7"]):not([class*="bg-red-6"]):not([class*="bg-red-7"]){color:var(--allo-rt-fg,#1f2937)!important}' +
        '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-persona-ui="true"] :where(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),select,textarea){background-color:var(--allo-rt-surface,#faf3e0)!important;color:var(--allo-rt-fg,#1f2937)!important;border-color:var(--allo-rt-border,#94a3b8)!important}' +
        '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-persona-ui="true"] :where(button:not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-emerald-6"]):not([class*="bg-emerald-7"]):not([class*="bg-blue-6"]):not([class*="bg-blue-7"]):not([class*="bg-purple-6"]):not([class*="bg-purple-7"]):not([class*="bg-red-6"]):not([class*="bg-red-7"])){background-color:var(--allo-rt-surface,#faf3e0)!important;color:var(--allo-rt-fg,#1f2937)!important;border-color:var(--allo-rt-border,#cbd5e1)!important}' +
        '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-persona-ui="true"] :is(button[class*="bg-indigo-6"],button[class*="bg-indigo-7"],button[class*="bg-blue-6"],button[class*="bg-blue-7"],button[class*="bg-purple-6"],button[class*="bg-purple-7"]){background-color:#3730a3!important;color:#ffffff!important;border-color:#312e81!important}' +
        '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-persona-ui="true"] :is(button[class*="bg-indigo-6"],button[class*="bg-indigo-7"],button[class*="bg-blue-6"],button[class*="bg-blue-7"],button[class*="bg-purple-6"],button[class*="bg-purple-7"]) *{color:#ffffff!important}' +
        ':is(.theme-dark,html.dark,.dark,[data-reading-theme="dark"]) [data-persona-ui="true"]{background-color:#0f172a!important;background-image:none!important;color:#f1f5f9!important;border-color:#334155!important;color-scheme:dark}' +
        ':is(.theme-dark,html.dark,.dark,[data-reading-theme="dark"]) [data-persona-ui="true"] :where(div,section,article,aside,details,summary,p,span,li):is([class*="bg-"],[style*="background-color"]):not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-emerald-6"]):not([class*="bg-emerald-7"]):not([class*="bg-blue-6"]):not([class*="bg-blue-7"]):not([class*="bg-purple-6"]):not([class*="bg-purple-7"]):not([class*="bg-red-6"]):not([class*="bg-red-7"]){background-color:#1e293b!important;background-image:none!important;color:#f1f5f9!important;border-color:#475569!important}' +
        ':is(.theme-dark,html.dark,.dark,[data-reading-theme="dark"]) [data-persona-ui="true"] .opacity-70{opacity:0.95!important}' +
        ':is(.theme-dark,html.dark,.dark,[data-reading-theme="dark"]) [data-persona-ui="true"] :where(h1,h2,h3,h4,p,span,label,li,div,strong,summary):not(.text-white){color:#e2e8f0!important}' +
        ':is(.theme-dark,html.dark,.dark,[data-reading-theme="dark"]) [data-persona-ui="true"] :where(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),select,textarea){background-color:#020617!important;color:#f8fafc!important;border-color:#475569!important}' +
        ':is(.theme-dark,html.dark,.dark,[data-reading-theme="dark"]) [data-persona-ui="true"] :where(button:not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-emerald-6"]):not([class*="bg-emerald-7"]):not([class*="bg-blue-6"]):not([class*="bg-blue-7"]):not([class*="bg-purple-6"]):not([class*="bg-purple-7"]):not([class*="bg-red-6"]):not([class*="bg-red-7"])){background-color:#1e293b!important;color:#f8fafc!important;border-color:#475569!important}' +
        ':is(.theme-dark,html.dark,.dark,[data-reading-theme="dark"]) [data-persona-ui="true"] :is(button[class*="bg-indigo-6"],button[class*="bg-indigo-7"],button[class*="bg-blue-6"],button[class*="bg-blue-7"],button[class*="bg-purple-6"],button[class*="bg-purple-7"]){background-color:#4338ca!important;color:#ffffff!important;border-color:#818cf8!important}' +
        ':is(.theme-dark,html.dark,.dark,[data-reading-theme="dark"]) [data-persona-ui="true"] :is(button[class*="bg-indigo-6"],button[class*="bg-indigo-7"],button[class*="bg-blue-6"],button[class*="bg-blue-7"],button[class*="bg-purple-6"],button[class*="bg-purple-7"]) *{color:#ffffff!important}' +
        ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-persona-ui="true"]{background-color:#000000!important;background-image:none!important;color:#ffffff!important;border:2px solid #ffff00!important;color-scheme:dark}' +
        ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-persona-ui="true"] :where(div,section,article,aside,details,summary,p,span,li):is([class*="bg-"],[style*="background-color"]){background-color:#000000!important;background-image:none!important;color:#ffffff!important;border-color:#ffff00!important}' +
        ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-persona-ui="true"] .opacity-70{opacity:1!important}' +
        ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-persona-ui="true"] :where(h1,h2,h3,h4,p,span,label,li,div,strong,summary){color:#ffffff!important}' +
        ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-persona-ui="true"] :where(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),select,textarea){background-color:#000000!important;color:#ffffff!important;border:2px solid #ffff00!important}' +
        ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-persona-ui="true"] :where(button){background-color:#000000!important;background-image:none!important;color:#ffff00!important;border:2px solid #ffff00!important}' +
        ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-persona-ui="true"] :where(button) *{color:#ffff00!important}' +
        'html body :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-persona-ui="true"] button:is([aria-pressed="true"],[class*="bg-indigo-6"],[class*="bg-indigo-7"],[class*="bg-blue-6"],[class*="bg-blue-7"],[class*="bg-purple-6"],[class*="bg-purple-7"]){background-color:#ffff00!important;color:#000000!important;border-color:#ffff00!important}' +
        'html body :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-persona-ui="true"] button:is([aria-pressed="true"],[class*="bg-indigo-6"],[class*="bg-indigo-7"],[class*="bg-blue-6"],[class*="bg-blue-7"],[class*="bg-purple-6"],[class*="bg-purple-7"]) *{color:#000000!important}' +
        ':is(.theme-dark,html.dark,.dark,[data-reading-theme="dark"]) [data-persona-ui="true"] button:is(:disabled,[aria-disabled="true"]){background-color:#1e293b!important;color:#cbd5e1!important;border:2px dashed #64748b!important;opacity:1!important;cursor:not-allowed!important}' +
        ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-persona-ui="true"] button:is(:disabled,[aria-disabled="true"]),:is(.theme-contrast,[data-reading-theme="highContrast"]) [data-persona-ui="true"] button:is(:disabled,[aria-disabled="true"]):hover{background-color:#000000!important;background-image:none!important;color:#e2e8f0!important;border:2px dashed #94a3b8!important;opacity:1!important;cursor:not-allowed!important}' +
        ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-persona-ui="true"] button:is(:disabled,[aria-disabled="true"]) *,:is(.theme-contrast,[data-reading-theme="highContrast"]) [data-persona-ui="true"] button:is(:disabled,[aria-disabled="true"]):hover *{color:#e2e8f0!important}' +
        '}' +
        '@media (forced-colors: active){[data-persona-ui="true"] :focus-visible{outline:2px solid Highlight !important;outline-offset:2px !important}}' +
        '@media (prefers-reduced-motion: reduce){[data-persona-ui="true"],[data-persona-ui="true"] *{animation-duration:0.001ms !important;animation-iteration-count:1 !important;transition-duration:0.001ms !important;scroll-behavior:auto !important}}';
    document.head.appendChild(style);
};
try { _ensurePersonaUiA11yCss(); } catch (_) {}

const GoldenThreadPanel = ({ config, isEditing, onUpdate }) => {
    const { t } = useContext(LanguageContext);
    useEffect(() => { _ensurePersonaUiA11yCss(); }, []);
    const [newConcept, setNewConcept] = useState('');
    const [newTerm, setNewTerm] = useState('');
    const [focusDetailsOpen, setFocusDetailsOpen] = useState(Boolean(isEditing));
    const [threadStatus, setThreadStatus] = useState('');
    useEffect(() => {
        if (isEditing) setFocusDetailsOpen(true);
    }, [isEditing]);
    const dna = (config && config.lessonDNA) || null;
    if (!dna && !isEditing) return null;
    const eq = dna && typeof dna.essentialQuestion === 'string' ? dna.essentialQuestion.slice(0, 1200) : '';
    const concepts = (dna && Array.isArray(dna.goldenThread) ? dna.goldenThread : []).slice(0, 30).reduce((list, value) => {
        if (typeof value === 'string' && value.trim()) list.push(value.trim().slice(0, 200));
        return list;
    }, []);
    const terms = (dna && Array.isArray(dna.keyTerms) ? dna.keyTerms : []).slice(0, 60).reduce((list, value) => {
        if (typeof value === 'string' && value.trim()) list.push(value.trim().slice(0, 200));
        return list;
    }, []);
    const hasAny = eq.trim() || concepts.length > 0 || terms.length > 0;
    if (!hasAny && !isEditing) return null;
    const writeDNA = (patch) => {
        const nextDNA = Object.assign({ essentialQuestion: '', goldenThread: [], keyTerms: [] }, dna || {}, patch);
        if (typeof onUpdate === 'function') onUpdate(Object.assign({}, config, { lessonDNA: nextDNA }));
    };
    const addConcept = () => {
        const v = (newConcept || '').trim().slice(0, 200);
        if (!v) return;
        if (concepts.indexOf(v) !== -1) { setNewConcept(''); return; }
        writeDNA({ goldenThread: concepts.concat([v]) });
        setNewConcept('');
        setThreadStatus(`Added concept "${v}".`);
    };
    const removeConcept = (idx) => {
        const removed = concepts[idx];
        writeDNA({ goldenThread: concepts.filter(function(_, i) { return i !== idx; }) });
        if (removed) setThreadStatus(`Removed concept "${removed}".`);
    };
    const addTerm = () => {
        const v = (newTerm || '').trim().slice(0, 200);
        if (!v) return;
        if (terms.indexOf(v) !== -1) { setNewTerm(''); return; }
        writeDNA({ keyTerms: terms.concat([v]) });
        setNewTerm('');
        setThreadStatus(`Added vocabulary term "${v}".`);
    };
    const removeTerm = (idx) => {
        const removed = terms[idx];
        writeDNA({ keyTerms: terms.filter(function(_, i) { return i !== idx; }) });
        if (removed) setThreadStatus(`Removed vocabulary term "${removed}".`);
    };
    const totalFocusItems = concepts.length + terms.length;
    return (
        <div data-persona-ui="true" data-help-key="golden_thread_panel" className="mb-4 p-3 rounded-lg bg-gradient-to-br from-amber-50 to-yellow-50 border border-amber-200">
            <div data-golden-thread-status="true" role="status" aria-live="polite" aria-atomic="true" className="sr-only">{threadStatus}</div>
            <div className="flex items-center gap-2 mb-2">
                <Sparkles size={14} aria-hidden="true" className="text-amber-600 fill-current" />
                <h5 className="text-xs font-bold text-amber-900 uppercase tracking-wider">{_pSay(t, 'blueprint.lesson_focus', 'Lesson focus')}</h5>
                {isEditing && <span className="text-xs text-amber-900 italic ms-auto">{_pSay(t, 'persona.edits_apply_before_generation', 'Edits apply before generation')}</span>}
            </div>
            <div className="mb-2">
                <p className="text-xs font-bold text-amber-900 uppercase tracking-wider mb-0.5">{_pSay(t, 'persona.essential_question', 'Essential Question')}</p>
                {isEditing ? (
                    <textarea
                        data-help-key="golden_thread_essential_question"
                        aria-label={_pSay(t, 'persona.essential_question', 'Essential Question')}
                        value={eq}
                        onChange={(e) => writeDNA({ essentialQuestion: e.target.value.slice(0, 1200) })}
                        maxLength={1200}
                        placeholder={_pSay(t, 'persona.essential_question_placeholder', 'The ONE main learning question students will answer...')}
                        rows={2}
                        className="min-h-11 w-full text-sm text-slate-800 italic bg-white border border-amber-300 rounded p-1.5 focus:border-amber-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 resize-none"
                    />
                ) : (
                    eq ? <p className="text-sm text-slate-800 italic leading-relaxed">"{eq}"</p> : <p className="text-xs text-slate-700 italic">{_pSay(t, 'persona.none_set', '(none set)')}</p>
                )}
            </div>
            <details data-testid="bp-lesson-focus-details" open={focusDetailsOpen} onToggle={(e) => setFocusDetailsOpen(e.currentTarget.open)} className="group/focus border-t border-amber-200 pt-1">
              <summary data-help-key="golden_thread_details_toggle" className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded text-xs font-semibold text-amber-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 [&::-webkit-details-marker]:hidden">
                <span>
                  {_pSay(t, 'blueprint.concepts_and_vocabulary', 'Concepts and vocabulary')}
                  {totalFocusItems > 0 && <span className="ms-1.5 px-1.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-950 font-bold">{totalFocusItems}</span>}
                </span>
                <ChevronDown size={14} aria-hidden="true" className="shrink-0 transition-transform motion-reduce:transition-none group-open/focus:rotate-180" />
              </summary>
            <div className="mb-2">
                <p className="text-xs font-bold text-amber-900 uppercase tracking-wider mb-1">{_pSay(t, 'persona.core_concepts', 'Core Concepts')}</p>
                <div className="flex flex-wrap gap-1 items-center">
                    {concepts.map(function(c, i) {
                        return (
                            <span key={i} className="inline-flex items-center gap-1 text-xs px-2 py-0.5 bg-white border border-amber-200 text-amber-900 rounded-full">
                                {c}
                                {isEditing && (
                                    <button
                                        type="button"
                                        data-help-key="golden_thread_core_concepts"
                                        onClick={() => removeConcept(i)}
                                        aria-label={_pSay(t, 'persona.remove_concept_aria', 'Remove concept ' + c, { concept: c })}
                                        className="ms-1 min-w-11 min-h-11 inline-flex items-center justify-center rounded-full text-amber-900 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 font-bold leading-none"
                                    >×</button>
                                )}
                            </span>
                        );
                    })}
                    {isEditing && (
                        <span className="inline-flex items-center gap-1">
                            <input
                                type="text"
                                data-help-key="golden_thread_core_concepts"
                                aria-label={_pSay(t, 'persona.add_concept_placeholder', 'Add concept')}
                                value={newConcept}
                                maxLength={200}
                                onChange={(e) => setNewConcept(e.target.value)}
                                onKeyDown={(e) => { if (e.key === 'Enter' && !e.isComposing && !(e.nativeEvent && e.nativeEvent.isComposing) && e.keyCode !== 229 && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); addConcept(); } }}
                                placeholder={_pSay(t, 'persona.add_concept_placeholder', '+ add concept')}
                                className="min-h-11 text-xs px-3 py-1 bg-white border border-amber-300 rounded-full focus:border-amber-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 w-36"
                            />
                            {newConcept.trim().length > 0 && (
                                <button
                                    type="button"
                                    data-golden-add-concept="true"
                                    data-help-key="golden_thread_core_concepts"
                                    onClick={addConcept}
                                    aria-label={_pSay(t, 'persona.add_concept_btn', 'Add concept')}
                                    className="min-h-11 px-3 rounded-full bg-amber-800 text-white text-xs font-bold hover:bg-amber-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-1"
                                >
                                    {_pSay(t, 'common.add', 'Add')}
                                </button>
                            )}
                        </span>
                    )}
                    {!isEditing && concepts.length === 0 && <span className="text-xs text-slate-700 italic">{_pSay(t, 'persona.none_set', '(none set)')}</span>}
                </div>
            </div>
            <div>
                <p className="text-xs font-bold text-amber-900 uppercase tracking-wider mb-1">{_pSay(t, 'persona.key_vocabulary', 'Key Vocabulary')}</p>
                <div className="flex flex-wrap gap-1 items-center">
                    {terms.map(function(term, i) {
                        return (
                            <span key={i} className="inline-flex items-center gap-1 text-xs px-2 py-0.5 bg-white border border-indigo-200 text-indigo-900 rounded-full font-medium">
                                {term}
                                {isEditing && (
                                    <button
                                        type="button"
                                        data-help-key="golden_thread_key_vocabulary"
                                        onClick={() => removeTerm(i)}
                                        aria-label={_pSay(t, 'persona.remove_term_aria', 'Remove term ' + term, { term: term })}
                                        className="ms-1 min-w-11 min-h-11 inline-flex items-center justify-center rounded-full text-indigo-900 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 font-bold leading-none"
                                    >×</button>
                                )}
                            </span>
                        );
                    })}
                    {isEditing && (
                        <span className="inline-flex items-center gap-1">
                            <input
                                type="text"
                                data-help-key="golden_thread_key_vocabulary"
                                aria-label={_pSay(t, 'persona.add_term_placeholder', 'Add term')}
                                value={newTerm}
                                maxLength={200}
                                onChange={(e) => setNewTerm(e.target.value)}
                                onKeyDown={(e) => { if (e.key === 'Enter' && !e.isComposing && !(e.nativeEvent && e.nativeEvent.isComposing) && e.keyCode !== 229 && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); addTerm(); } }}
                                placeholder={_pSay(t, 'persona.add_term_placeholder', '+ add term')}
                                className="min-h-11 text-xs px-3 py-1 bg-white border border-indigo-300 rounded-full focus:border-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 w-36"
                            />
                            {newTerm.trim().length > 0 && (
                                <button
                                    type="button"
                                    data-golden-add-term="true"
                                    data-help-key="golden_thread_key_vocabulary"
                                    onClick={addTerm}
                                    aria-label={_pSay(t, 'persona.add_term_btn', 'Add vocabulary term')}
                                    className="min-h-11 px-3 rounded-full bg-indigo-700 text-white text-xs font-bold hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1"
                                >
                                    {_pSay(t, 'common.add', 'Add')}
                                </button>
                            )}
                        </span>
                    )}
                    {!isEditing && terms.length === 0 && <span className="text-xs text-slate-700 italic">{_pSay(t, 'persona.none_set', '(none set)')}</span>}
                </div>
            </div>
            </details>
        </div>
    );
};

const InteractiveBlueprintCard = React.memo(({ config, run, isRunning, onStopRun, onRebuildStep, onOpenErrorLog, onCopyDiagnostics, onDownloadDiagnostics, summarizeFailureReason, onPreviewStep, onSaveTemplate, onUpdate, onConfirm, onCancel }) => {
  const { t } = useContext(LanguageContext);
  useEffect(() => { _ensurePersonaUiA11yCss(); }, []);
  _usePersonaAiConfigTick();
  const aiTextUsable = _personaUiAiUsable('text');
  const [items, setItems] = useState([]);
  const [draggedItemIndex, setDraggedItemIndex] = useState(null);
  const [reorderStatus, setReorderStatus] = useState('');
  const [diagCopied, setDiagCopied] = useState(false);
  const diagCopyTimerRef = useRef(null);
  useEffect(() => () => {
    if (diagCopyTimerRef.current) clearTimeout(diagCopyTimerRef.current);
  }, []);
  const [isEditing, setIsEditing] = useState(false);
  useEffect(() => {
    if (isRunning) setIsEditing(false);
  }, [isRunning]);
  // Save-as-template review state. `directivePolicy` is {uiId: 'blank'} for
  // rows the teacher chose NOT to carry forward; anything absent means keep.
  const [showTemplateSave, setShowTemplateSave] = useState(false);
  const [templateName, setTemplateName] = useState('');
  const [directivePolicy, setDirectivePolicy] = useState({});
  // Which rows have their "what is this?" description expanded. A LIST, not a
  // single id: a teacher deciding between two proposed tools wants both open at
  // once, which is the whole reason for asking. Grouped with the other state so
  // it can never drift below a render-time reader (the TDZ crash class the
  // deploy gates do not catch).
  const [openDescIds, setOpenDescIds] = useState([]);
  const [planDetailsOpen, setPlanDetailsOpen] = useState(config?.instructionalContext?.adaptedTextPolicy === 'prohibited');
  useEffect(() => {
    if (config?.instructionalContext?.adaptedTextPolicy === 'prohibited') setPlanDetailsOpen(true);
  }, [config?.instructionalContext?.adaptedTextPolicy]);
  const getReadableToolLabel = (id) => String(id || '')
    .split('-')
    .map(part => part ? part.charAt(0).toUpperCase() + part.slice(1) : '')
    .join(' ');
  const getPlanInstructionalText = (type, existing) => {
    const hasExisting = existing && typeof existing === 'object';
    if (!hasExisting && type !== 'simplified' && type !== 'analysis') return null;
    const defaults = type === 'simplified'
      ? { role: 'supplemental', form: 'adapted' }
      : (type === 'analysis' ? { role: 'primary', form: 'original' } : {});
    const candidate = {
      schemaVersion: 1,
      role: defaults.role || 'unspecified',
      form: defaults.form || 'original',
      sourceArtifactId: null,
      primaryArtifactId: null,
      designationSource: 'workflow-default',
      replacementAuthorization: { authorized: false, source: 'none' },
      complexity: {
        requestedGrade: config?.instructionalContext?.instructionalGrade || config?.globalSettings?.gradeLevel || '',
        calibrationTarget: '', measuredGrade: null, method: '', status: 'unavailable',
        contentFingerprint: '', measuredAt: '',
        language: config?.globalSettings?.language || config?.globalSettings?.leveledTextLanguage || 'English',
      },
      ...(hasExisting ? existing : {}),
    };
    const contextModule = window.AlloModules?.InstructionalContext;
    return contextModule && typeof contextModule.normalizeInstructionalText === 'function'
      ? contextModule.normalizeInstructionalText(candidate)
      : candidate;
  };
  const getPlanItems = (cfg) => {
    if (!cfg) return [];
    const rawPlan = Array.isArray(cfg.resourcePlan) && cfg.resourcePlan.length > 0
      ? cfg.resourcePlan
      : (Array.isArray(cfg.recommendedResources) ? cfg.recommendedResources : []);
    return rawPlan.map((item, idx) => {
      const type = typeof item === 'string' ? item : (item && (item.tool || item.type || item.toolId || item.resourceType || item.id));
      if (!type) return null;
      const toolDirective = (cfg.toolDirectives && Object.prototype.hasOwnProperty.call(cfg.toolDirectives, type) && typeof cfg.toolDirectives[type] === 'string')
        ? cfg.toolDirectives[type]
        : "";
      const directive = typeof item === 'string'
        ? toolDirective
        : (item.directive || item.instructions || item.customInstructions || toolDirective);
      return {
        id: (typeof item === 'object' && item.uiId) || `step-${idx}-${type}`,
        type,
        directive,
        instructionalText: getPlanInstructionalText(type, typeof item === 'object' && item ? item.instructionalText : null),
        generationAction: typeof item === 'object' && item ? item.generationAction : null,
        generationIdentity: typeof item === 'object' && item ? item.generationIdentity : null,
        generationVariants: typeof item === 'object' && item && Array.isArray(item.generationVariants) ? item.generationVariants : [],
        existingArtifactId: typeof item === 'object' && item ? item.existingArtifactId : null,
        variantKey: typeof item === 'object' && item ? item.variantKey : null,
        explicitVariantKey: typeof item === 'object' && item ? item.explicitVariantKey : null,
        variantKeyDerived: !!(typeof item === 'object' && item && item.variantKeyDerived === true),
        sourceFingerprint: typeof item === 'object' && item ? item.sourceFingerprint : null,
        sourceArtifactId: typeof item === 'object' && item ? item.sourceArtifactId : null,
        contextFingerprint: typeof item === 'object' && item ? item.contextFingerprint : null,
        contextInputsFingerprint: typeof item === 'object' && item ? item.contextInputsFingerprint : null,
        contextFingerprintDerived: !!(typeof item === 'object' && item && item.contextFingerprintDerived === true),
        generationPolicy: typeof item === 'object' && item ? item.generationPolicy : null,
        novelResource: !!(typeof item === 'object' && item && item.novelResource === true),
        suppressedGenerationVariants: typeof item === 'object' && item && Array.isArray(item.suppressedGenerationVariants) ? item.suppressedGenerationVariants : [],
        generationMatrixUnavailable: !!(typeof item === 'object' && item && item.generationMatrixUnavailable === true),
        activityMode: typeof item === 'object' && item ? item.activityMode : null,
        activityConfig: typeof item === 'object' && item ? item.activityConfig : null,
      };
    }).filter(Boolean);
  };
  useEffect(() => {
    setItems(getPlanItems(config));
  }, [config]);
  const syncChanges = (newItems) => {
    const existingTextContext = config?.instructionalContext || {};
    const acceptedItems = existingTextContext.adaptedTextPolicy === 'prohibited'
      ? newItems.filter(item => item && item.type !== 'simplified')
      : newItems;
    setItems(acceptedItems);
    // Carry the row identity back into the config. Without this every teacher
    // edit re-derived positional ids and broke the plan<->resource binding.
    const resourcePlan = acceptedItems.map(i => ({
      tool: i.type,
      directive: i.directive || "",
      uiId: i.id,
      instructionalText: getPlanInstructionalText(i.type, i.instructionalText),
      generationAction: i.generationAction || null,
      generationIdentity: i.generationIdentity || null,
      generationVariants: Array.isArray(i.generationVariants) ? i.generationVariants : [],
      existingArtifactId: i.existingArtifactId || null,
      variantKey: i.variantKey || null,
      explicitVariantKey: i.explicitVariantKey || null,
      variantKeyDerived: i.variantKeyDerived === true,
      sourceFingerprint: i.sourceFingerprint || null,
      sourceArtifactId: i.sourceArtifactId || null,
      contextFingerprint: i.contextFingerprint || null,
      contextInputsFingerprint: i.contextInputsFingerprint || null,
      contextFingerprintDerived: i.contextFingerprintDerived === true,
      generationPolicy: i.generationPolicy || null,
      novelResource: i.novelResource === true,
      suppressedGenerationVariants: Array.isArray(i.suppressedGenerationVariants) ? i.suppressedGenerationVariants : [],
      generationMatrixUnavailable: i.generationMatrixUnavailable === true,
      activityMode: i.activityMode || null,
      activityConfig: i.activityConfig || null,
    }));
    const toolDirectives = resourcePlan.reduce((acc, curr) => {
      if (!acc[curr.tool]) acc[curr.tool] = curr.directive || "";
      return acc;
    }, {});
    const newConfig = {
      ...config,
      instructionalContext: {
        ...existingTextContext,
        adaptedTextPolicy: existingTextContext.adaptedTextPolicy === 'prohibited'
          ? 'prohibited'
          : (resourcePlan.some(row => row.tool === 'simplified') ? 'include' : 'omit'),
        adaptedTextPolicySource: existingTextContext.adaptedTextPolicy === 'prohibited'
          ? 'standard' : 'educator',
        textAccessReason: existingTextContext.adaptedTextPolicy === 'prohibited'
          ? 'sourced-adaptation-prohibition' : 'educator-choice',
      },
      resourcePlan,
      recommendedResources: resourcePlan.map(i => i.tool),
      toolDirectives
    };
    if (typeof onUpdate === 'function') onUpdate(newConfig);
  };
  const handleDragStart = (e, index) => {
    setDraggedItemIndex(index);
    e.dataTransfer.effectAllowed = "move";
  };
  const handleDragOver = (e, index) => {
    e.preventDefault();
    if (draggedItemIndex === null || draggedItemIndex === index) return;
    const newItems = [...items];
    const draggedItem = newItems[draggedItemIndex];
    newItems.splice(draggedItemIndex, 1);
    newItems.splice(index, 0, draggedItem);
    setDraggedItemIndex(index);
    syncChanges(newItems);
  };
  const handleDragEnd = () => {
    setDraggedItemIndex(null);
  };
  const handleMoveItem = (index, delta) => {
    const nextIndex = index + delta;
    if (nextIndex < 0 || nextIndex >= items.length) return;
    const newItems = [...items];
    const [movedItem] = newItems.splice(index, 1);
    newItems.splice(nextIndex, 0, movedItem);
    syncChanges(newItems);
    setReorderStatus(t('blueprint.moved_position', { position: nextIndex + 1 }) || `Moved plan step to position ${nextIndex + 1}.`);
  };
  const handleTypeChange = (index, newType) => {
    if (newType === 'simplified' && config?.instructionalContext?.adaptedTextPolicy === 'prohibited') return;
    const newItems = items.map((item, i) => i !== index ? item : {
      ...item,
      type: newType,
      // A resource-type change is a new instructional designation. Do not carry
      // an adapted-text role onto a quiz (or vice versa).
      instructionalText: getPlanInstructionalText(newType, null),
      generationAction: null,
      generationIdentity: null,
      generationVariants: [],
      existingArtifactId: null,
      variantKey: null,
      explicitVariantKey: null,
      variantKeyDerived: false,
      generationPolicy: null,
      novelResource: false,
      suppressedGenerationVariants: [],
      generationMatrixUnavailable: false,
    });
    syncChanges(newItems);
  };
  const handleDirectiveChange = (index, newText) => {
    const newItems = items.map((item, i) => i !== index ? item : {
      ...item,
      directive: newText,
      // A directive is part of a repeatable resource's purpose identity. Clear
      // the reviewed matrix so the shared resolver recomputes new/reuse/variant
      // status before execution instead of applying a stale identity.
      generationAction: null,
      generationIdentity: null,
      generationVariants: [],
      existingArtifactId: null,
      variantKey: null,
      explicitVariantKey: null,
      variantKeyDerived: false,
      generationPolicy: null,
      novelResource: false,
      suppressedGenerationVariants: [],
      generationMatrixUnavailable: false,
    });
    syncChanges(newItems);
  };
  const handleDelete = (index) => {
    const newItems = items.filter((_, i) => i !== index);
    syncChanges(newItems);
  };
  const handleAddStep = () => {
    const defaultType = config?.instructionalContext?.adaptedTextPolicy === 'prohibited'
      ? 'glossary' : 'simplified';
    const newItem = {
        id: `new-${Date.now()}-${++_personaStepIdSeq}`,
        type: defaultType,
        directive: 'New step...',
        instructionalText: getPlanInstructionalText(defaultType, null),
    };
    syncChanges([...items, newItem]);
  };
  const toolOptions = useMemo(() => {
    const catalogModule = window.AlloModules?.ToolCatalog;
    const catalog = (catalogModule && catalogModule.TOOL_CATALOG) || window.TOOL_CATALOG;
    if (Array.isArray(catalog) && catalog.length > 0) {
      return catalog.map(entry => {
        const localized = entry.sidebarKey ? t(entry.sidebarKey) : "";
        const fallbackLabel = entry.id === 'dbq' ? 'DBQ' : getReadableToolLabel(entry.id);
        return {
          value: entry.id,
          label: (localized && localized !== entry.sidebarKey) ? localized : (entry.label || fallbackLabel),
          // TOOL_CATALOG.description is a REQUIRED one-sentence "what it does",
          // already written for every catalog tool and keyed by the same id the
          // plan rows use — so this is wiring, not new copy. It exists for the
          // LLM prompt, hence English-only; the t() lookup lets a translation
          // land later without touching this code.
          desc: t('tool_desc.' + entry.id) || entry.description || ''
        };
      });
    }
    return [
      { value: 'analysis', label: t('sidebar.tool_analysis') || 'Analysis' },
      { value: 'simplified', label: t('sidebar.tool_simplified') || 'Adapted Text' },
      { value: 'glossary', label: t('sidebar.tool_glossary') || 'Glossary' },
      { value: 'outline', label: t('sidebar.tool_outline') || 'Outline' },
      { value: 'image', label: t('sidebar.tool_visual') || 'Visual' },
      { value: 'quiz', label: t('sidebar.tool_quiz') || 'Quiz' },
      { value: 'sentence-frames', label: t('sidebar.tool_scaffolds') || 'Writing Supports' },
      { value: 'brainstorm', label: t('sidebar.tool_brainstorm') || 'Brainstorm' },
      { value: 'timeline', label: t('sidebar.tool_timeline') || 'Timeline' },
      { value: 'concept-sort', label: t('sidebar.tool_concept') || 'Concept Sort' },
      { value: 'adventure', label: t('sidebar.tool_adventure') || 'Adventure' },
      { value: 'faq', label: t('sidebar.tool_faq') || 'FAQ' },
      { value: 'persona', label: t('sidebar.tool_persona') || 'Persona Chat' },
      { value: 'dbq', label: 'DBQ' },
      { value: 'note-taking', label: t('sidebar.tool_note_taking') || 'Note Taking' },
      { value: 'anchor-chart', label: t('sidebar.tool_anchor_chart') || 'Anchor Chart' },
      { value: 'math', label: t('sidebar.tool_math') || 'STEAM Lab' },
      { value: 'lesson-plan', label: t('sidebar.tool_lesson') || 'Lesson Plan' },
      { value: 'gemini-bridge', label: t('sidebar.tool_bridge') || 'Interactive App' },
      { value: 'alignment-report', label: t('sidebar.tool_alignment') || 'Lesson Audit' },
    ];
  }, [t]);
  const getToolLabel = (type) => {
      const opt = toolOptions.find(o => o.value === type);
      return opt ? opt.label : type;
  };
  const getToolDesc = (type) => {
      const opt = toolOptions.find(o => o.value === type);
      return (opt && opt.desc) || '';
  };
  const toggleDesc = (id) => setOpenDescIds(prev =>
      prev.indexOf(id) === -1 ? prev.concat([id]) : prev.filter(x => x !== id));
  const hasFailureDiagnostics = Boolean(run && Object.values(run.rows || {}).some(row =>
      row && ['partial', 'failed', 'interrupted', 'stopped'].includes(row.status)));
  const blueprintSettings = config?.globalSettings || {};
  const blueprintTextContext = config?.instructionalContext || {};
  const blueprintAdaptedPolicy = blueprintTextContext.adaptedTextPolicy
      || (items.some(item => item && item.type === 'simplified') ? 'include' : 'omit');
  const blueprintPrimaryAccess = blueprintTextContext.primaryTextAccess || 'available';
  const blueprintVariants = items.flatMap(item => Array.isArray(item.generationVariants) ? item.generationVariants : []);
  const blueprintMatrixModuleReady = (() => {
      try {
          const matrix = typeof window !== 'undefined' && window.AlloModules
              ? window.AlloModules.GenerationMatrix : null;
          return !!(matrix && typeof matrix.resolveGenerationMatrix === 'function');
      } catch (_) { return false; }
  })();
  const plannedMatrixUnavailable = items.some(item => item && item.generationMatrixUnavailable === true);
  const runtimeMatrixUnavailable = !!(run && (
      run.generationMatrixUnavailable === true
      || (run.generationMatrixUnavailable === undefined && Object.values(run.rows || {}).some(row =>
          row && row.generationMatrixUnavailable === true))
  ));
  // A run record is authoritative once execution has been attempted. Before
  // that, retain the reviewed row marker and also detect a live module-load
  // failure so a legacy plan cannot promise a matrix that is not present.
  const blueprintMatrixUnavailable = run && typeof run.generationMatrixUnavailable === 'boolean'
      ? runtimeMatrixUnavailable
      : (plannedMatrixUnavailable || !blueprintMatrixModuleReady);
  const blueprintMatrixReady = !blueprintMatrixUnavailable && items.length > 0
      && items.every(item => Array.isArray(item.generationVariants) && item.generationVariants.length > 0);
  const matrixRetryPending = !!(run && run.retryable === true
      && run.reasonCode === 'generation-matrix-unavailable');
  const runRows = Object.values(run?.rows || {}).filter(Boolean);
  const runHasFinished = !isRunning && !!run && (run.done === true
      || ['completed', 'partial', 'failed', 'interrupted', 'stopped'].includes(run.status));
  // Count steps, not audience versions. A previously successful step with a
  // missing output still needs attention, including partially missing fan-out.
  const completedRunSteps = runRows.filter(row => row.status === 'landed'
      && !row.resourceMissing
      && !(Array.isArray(row.missingResourceIds) && row.missingResourceIds.length)
      && !(Array.isArray(row.variantResults) && row.variantResults.some(variant =>
          variant && variant.status !== 'landed'))).length;
  const showRunOutcome = runHasFinished && !matrixRetryPending && runRows.length > 0;
  const allRunStepsComplete = completedRunSteps === runRows.length;
  const generateActionLabel = isRunning
      ? (t('blueprint.status_running') || 'Building...')
      : matrixRetryPending
          ? (t('blueprint.matrix_unavailable_retry_short') || 'Retry generation planning')
          : runHasFinished
              ? (t('blueprint.run_plan_again') || 'Run plan again')
              : (t('blueprint.generate_resources') || 'Generate resources');
  const blueprintExpectedCalls = blueprintVariants.filter(variant => variant && variant.action !== 'reuse').length;
  const blueprintReuseCount = blueprintVariants.filter(variant => variant && variant.action === 'reuse').length;
  const blueprintGrades = Array.from(new Set(blueprintVariants.map(variant => variant && variant.grade).filter(Boolean)));
  const blueprintLanguages = Array.from(new Set(blueprintVariants.map(variant => variant && variant.language).filter(Boolean)));
  const configuredLanguages = blueprintSettings.leveledTextLanguage === 'All Selected Languages'
      ? Array.from(new Set(['English', ...(Array.isArray(blueprintSettings.selectedLanguages) ? blueprintSettings.selectedLanguages : [])]))
      : [blueprintSettings.leveledTextLanguage || blueprintSettings.language || 'English'];
  const resolvedTranslationTarget = blueprintSettings.resolvedTranslationTarget || blueprintSettings.translationTarget || null;
  const embeddedGlossaryLanguages = items.some(item => item && item.type === 'glossary')
      ? Array.from(new Set(Array.isArray(blueprintSettings.selectedLanguages) ? blueprintSettings.selectedLanguages.filter(Boolean) : []))
      : [];
  const sourceSelection = (run && run.sourceSelection) || config?.sourcePolicy || null;
  const staleSettingNames = run && Array.isArray(run.staleSettings) ? run.staleSettings : [];
  const _settingNameMap = {
      gradeLevel: 'grade', language: 'primary language', selectedLanguages: 'output languages',
      studentInterests: 'student interests', targetStandards: 'standards', translationMode: 'translation policy',
      currentUiLanguage: 'interface language', differentiationRange: 'differentiation range',
      differentiationTypes: 'differentiated resources', differentiationCustomGrades: 'custom grades',
      dokLevel: 'DOK level', useEmojis: 'emoji preference', textFormat: 'text format',
      imageGenerationStyle: 'image style', imageAspectRatio: 'image aspect ratio',
  };
  const readableSettingName = (field) => (Object.prototype.hasOwnProperty.call(_settingNameMap, field)
    ? _settingNameMap[field]
    : String(field || '').replace(/([A-Z])/g, ' $1').trim());
  return (
    <div data-persona-ui="true" data-help-key="blueprint_card_panel" className="bg-white border-2 border-indigo-100 rounded-xl p-4 my-2 shadow-sm w-full min-w-0 max-w-2xl">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-3 pb-3 border-b border-indigo-50">
        <div className="flex min-w-0 flex-1 basis-56 items-start gap-3">
            <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600">
                <Sparkles size={18} aria-hidden="true" />
            </div>
            <div>
                <h4 className="font-bold text-indigo-900 text-sm">
                    {_pSay(t, 'blueprint.header', 'Lesson Blueprint')} {isEditing ? `(${_pSay(t, 'common.edit', 'Edit')})` : ""}
                </h4>
                <p className="text-xs text-slate-600">
                    {isEditing ? (_pSay(t, 'blueprint.drag_instruction', 'Drag steps to reorder.') + ' ' + _pSay(t, 'blueprint.keyboard_reorder_instruction', 'Use Move up and Move down to reorder without dragging.')) : isRunning ? _pSay(t, 'fullpack.running_help', 'Follow progress below. Keep this page open while resources are created.') : (runHasFinished ? _pSay(t, 'blueprint.results_overview_help', 'Review your resources below. Use Edit plan to make changes.') : _pSay(t, 'blueprint.overview_help', 'Review the resources below, then generate. Use Edit plan to make changes.'))}
                </p>
            </div>
        </div>
        {/* Disabled during a run: editing cannot corrupt the run (the executor
            iterates its own snapshot), but it makes the board LIE — a removed
            row's status vanishes while its resource still generates, and added
            rows render as never-run under a "running" banner. */}
        <div className="flex flex-wrap items-center gap-1.5">
        {hasFailureDiagnostics && typeof onOpenErrorLog === 'function' && (
            <button
                type="button"
                data-testid="bp-open-error-log"
                onClick={onOpenErrorLog}
                className="inline-flex min-h-11 items-center gap-1.5 p-2 rounded-lg text-xs font-bold border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
                title={_pSay(t, 'blueprint.open_error_log', 'Open error log')}
                aria-label={_pSay(t, 'blueprint.open_error_log', 'Open error log')}
            >
                <AlertTriangle size={14} aria-hidden="true" /><span>{_pSay(t, 'blueprint.open_error_log', 'Open error log')}</span>
            </button>
        )}
        <button
            type="button"
            data-help-key="blueprint_edit_toggle_btn"
            aria-pressed={isEditing}
            aria-label={isEditing ? _pSay(t, 'blueprint.done_editing', 'Done editing') : _pSay(t, 'blueprint.edit_plan', 'Edit plan')}
            disabled={!!isRunning}
            title={isRunning ? _pSay(t, 'blueprint.wait_for_run', 'Wait for the run to finish (or stop it) before editing.') : undefined}
            onClick={() => setIsEditing(prev => !prev)}
            className={`min-h-11 p-2 rounded-lg text-xs font-bold transition-colors motion-reduce:transition-none flex items-center gap-2 border disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${isEditing ? 'bg-indigo-100 text-indigo-800 border-indigo-300' : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'}`}
        >
            {isEditing ? <CheckCircle2 size={14} aria-hidden="true"/> : <Pencil size={14} aria-hidden="true"/>}
            {isEditing ? _pSay(t, 'blueprint.done_editing', 'Done editing') : _pSay(t, 'blueprint.edit_plan', 'Edit plan')}
        </button>
        </div>
      </div>
      {blueprintMatrixUnavailable && (
          <div data-testid="bp-matrix-unavailable-warning" role="alert" className="mb-3 rounded-lg border border-amber-400 bg-amber-50 p-2.5 text-xs leading-relaxed text-amber-950">
              <div className="font-bold">{t('blueprint.matrix_unavailable_title') || 'Generation planning is still loading.'}</div>
              <div className="mt-0.5">
                  {t('blueprint.matrix_unavailable_detail') || 'Blueprint is paused: exact duplicate checks and grade/language versions must be resolved before any resources can run. Nothing is generated while this warning is shown.'}
              </div>
              {matrixRetryPending && (
                  <div className="mt-1 font-semibold" data-testid="bp-matrix-retry-guidance">
                      {t('blueprint.matrix_unavailable_retry') || 'Choose Generate again to retry after generation planning finishes loading.'}
                  </div>
              )}
          </div>
      )}
      <div data-testid="bp-plan-overview" className="mb-3 text-xs leading-relaxed text-slate-700">
          <p className="font-bold text-slate-800">{items.length} {t('blueprint.resources_in_plan') || 'resources in this plan'}</p>
          <div className="mt-0.5">
              <span className="font-semibold">{t('blueprint.audience') || 'Audience'}:</span>{' '}
              {blueprintGrades.length ? blueprintGrades.join(', ') : (blueprintSettings.gradeLevel || config?.instructionalContext?.instructionalGrade || t('fullpack.current_grade') || 'Current grade')}
              {' · '}
              <span className="font-semibold">{t('blueprint.output_languages') || 'Output languages'}:</span>{' '}
              {(blueprintLanguages.length ? blueprintLanguages : configuredLanguages).join(', ')}
          </div>
      </div>
      <details data-testid="bp-generation-matrix-summary" open={planDetailsOpen} onToggle={(e) => setPlanDetailsOpen(e.currentTarget.open)} className="group/plan-details mb-3 rounded-lg border border-slate-200 text-xs leading-relaxed text-slate-700">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-lg px-2.5 py-2 font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 [&::-webkit-details-marker]:hidden">
          {t('blueprint.plan_details') || 'Generation and text settings'}
          <ChevronDown size={14} aria-hidden="true" className="shrink-0 transition-transform motion-reduce:transition-none group-open/plan-details:rotate-180" />
        </summary>
        <div className="border-t border-slate-200 p-2.5">
          <p className="mb-2">{t('blueprint.details_help') || 'Check how source text, reading levels, languages, and existing resources will be used.'}</p>
          <div className="font-bold">{t('blueprint.generation_impact') || 'Generation impact'}</div>
          <div className="mt-1" data-testid="bp-text-access-summary">
              <span className="font-semibold">{t('blueprint.primary_text_access') || 'Source text'}:</span>{' '}
              {blueprintPrimaryAccess === 'required'
                  ? (t('blueprint.primary_text_required') || 'required primary text')
                  : (t('blueprint.primary_text_available') || 'available as the primary reference')}
              {' · '}
              <span className="font-semibold">{t('blueprint.adapted_text') || 'Adapted Text'}:</span>{' '}
              {blueprintAdaptedPolicy === 'include'
                  ? (t('blueprint.adapted_included') || 'included as a supplemental companion')
                  : (blueprintAdaptedPolicy === 'prohibited'
                      ? (t('blueprint.adapted_prohibited') || 'not included because a sourced standard prohibits adaptation')
                      : (t('blueprint.adapted_omitted') || 'omitted by educator choice'))}
          </div>
          <div className="mt-0.5">
              {blueprintMatrixUnavailable
                  ? (t('blueprint.matrix_unavailable_summary') || 'Exact call, reuse, and audience-version counts are unavailable; Blueprint will not generate until the planner is ready.')
                  : blueprintMatrixReady
                  ? `${blueprintExpectedCalls} ${t('blueprint.new_generations') || 'new generations'} · ${blueprintReuseCount} ${t('blueprint.reused_outputs') || 'existing outputs reused'}`
                  : (t('blueprint.matrix_refresh_pending') || 'The exact reuse and variant matrix will be refreshed before generation because this plan was edited.')}
          </div>
          {blueprintSettings.translationMode && (
              <div className="mt-0.5" data-testid="bp-translation-impact">
                  <span className="font-semibold">{t('blueprint.translation_policy') || 'Translation policy'}:</span>{' '}
                  {String(blueprintSettings.translationMode)}
                  {' · '}
                  <span className="font-semibold">{t('blueprint.attached_translation') || 'Attached translation'}:</span>{' '}
                  {resolvedTranslationTarget || (t('blueprint.translation_off') || 'off / no target resolved')}
                  {embeddedGlossaryLanguages.length
                      ? ` · ${t('blueprint.embedded_glossary_languages') || 'Embedded glossary languages'}: ${embeddedGlossaryLanguages.join(', ')}`
                      : ''}
              </div>
          )}
        </div>
      </details>
      {run?.settingsStale && (
          <div data-testid="bp-settings-stale-notice" role="status" className="mb-3 rounded-lg border border-amber-300 bg-amber-50 p-2 text-xs text-amber-950">
              <span className="font-bold">{t('blueprint.reviewed_settings_used') || 'Reviewed settings are being used.'}</span>{' '}
              {t('blueprint.settings_changed_since_review') || 'Universal Settings changed after this Blueprint was reviewed'}
              {staleSettingNames.length ? `: ${staleSettingNames.map(readableSettingName).join(', ')}.` : '.'}
          </div>
      )}
      {sourceSelection?.divergentFromLatestAnalysis && (
          <div data-testid="bp-source-choice-notice" role="status" className="mb-3 rounded-lg border border-violet-200 bg-violet-50 p-2 text-xs text-violet-950">
              <span className="font-bold">{t('blueprint.current_source_selected') || 'Current source selected.'}</span>{' '}
              {t('blueprint.source_differs_from_analysis') || 'It differs from the latest analyzed original, so Blueprint uses the current source and rechecks reuse before generation.'}
          </div>
      )}
      {run?.persistenceWarning && (
          <div data-testid="bp-storage-warning" role="status" className="mb-3 rounded-lg border border-amber-300 bg-amber-50 p-2 text-xs text-amber-950">
              <span className="font-bold">{t('blueprint.saved_run_warning') || 'Saved-run warning'}:</span> {run.persistenceWarning}
          </div>
      )}
      <GoldenThreadPanel config={config} isEditing={isEditing} onUpdate={onUpdate} />
      {/* ── Aggregate run progress + Stop ──
          The only progress signal used to be scattered per-row badges, and in a
          ~24rem panel an eight-step plan meant scrolling to count green chips.
          One line answers "how far along, what is it doing right now, and how do
          I stop it". aria-live=polite on the TEXT (not the container with the
          button, so the Stop control is not re-announced every step). Stop is
          cooperative — the executor checks the signal between steps — hence
          "after this step" in the label, which is a promise the code keeps. */}
      {isRunning && run && run.rows && (() => {
          const _rows = Object.keys(run.rows).map(k => run.rows[k]);
          const _total = _rows.length;
          const _settled = _rows.filter(r => r && (r.status === 'landed' || r.status === 'partial' || r.status === 'failed' || r.status === 'interrupted')).length;
          const _active = _rows.find(r => r && r.status === 'running');
          const _pct = _total > 0 ? Math.round((_settled / _total) * 100) : 0;
          return (
              <div data-testid="bp-run-progress" className="mb-3 p-2.5 rounded-lg bg-indigo-50 border border-indigo-200 space-y-2">
                  <div className="flex items-center gap-2">
                      <RefreshCw size={13} className="text-indigo-600 animate-spin motion-reduce:animate-none shrink-0" aria-hidden="true" />
                      <p className="flex-grow text-xs text-indigo-900 font-medium" aria-live="polite">
                          {(_pSay(t, 'blueprint.progress_line', `Building — ${_settled} of ${_total} steps finished`, { done: _settled, total: _total }))}
                          {_active ? ` · ${getToolLabel(_active.tool)}` : ''}
                      </p>
                      {typeof onStopRun === 'function' && (
                          <button
                              type="button"
                              data-testid="bp-stop-run"
                              data-help-key="blueprint_stop_run_btn"
                              onClick={onStopRun}
                              className="shrink-0 min-h-11 text-xs font-bold px-2.5 py-1.5 rounded border border-red-300 text-red-700 bg-white hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                              title={_pSay(t, 'blueprint.stop_run_hint', 'Finishes the step in progress, then stops. Finished resources are kept.')}
                          >
                              {_pSay(t, 'blueprint.stop_run', 'Stop after this step')}
                          </button>
                      )}
                  </div>
                  <div
                      role="progressbar"
                      aria-label={_pSay(t, 'blueprint.run_progress_label', 'Blueprint generation progress')}
                      aria-valuemin={0}
                      aria-valuemax={Math.max(1, _total)}
                      aria-valuenow={_settled}
                      aria-valuetext={_active
                          ? _pSay(t, 'blueprint.run_progress_valuetext_active', `${_settled} of ${_total} steps finished (${_pct}%), currently building ${getToolLabel(_active.tool)}`, { done: _settled, total: _total, pct: _pct, tool: getToolLabel(_active.tool) })
                          : _pSay(t, 'blueprint.run_progress_valuetext', `${_settled} of ${_total} steps finished (${_pct}%)`, { done: _settled, total: _total, pct: _pct })}
                      className="w-full h-2 rounded-full bg-indigo-100 overflow-hidden"
                  >
                      <div className="h-full rounded-full bg-indigo-600 transition-all motion-reduce:transition-none" style={{ width: `${_pct}%` }} />
                  </div>
              </div>
          );
      })()}
      {showRunOutcome && (
          <div data-testid="bp-run-outcome" role="status" aria-live="polite" aria-atomic="true"
              className={`mb-3 rounded-lg border p-3 text-xs leading-relaxed ${allRunStepsComplete ? 'border-emerald-200 bg-emerald-50 text-emerald-950' : 'border-amber-300 bg-amber-50 text-amber-950'}`}>
              <p className="font-bold">{t('blueprint.run_summary') || 'Run summary'}{' · '}
                  {t('blueprint.completed_steps', { done: completedRunSteps, total: runRows.length }) || `${completedRunSteps} of ${runRows.length} steps complete.`}
              </p>
              <p className="mt-1">{allRunStepsComplete
                  ? (t('blueprint.completed_help') || 'Use Preview below to review a resource.')
                  : (t('blueprint.unfinished_help') || 'Use Rebuild on an unfinished step, or run the plan again. Finished resources are kept.')}</p>
          </div>
      )}
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">{reorderStatus}</div>
      {isEditing ? (
          <>
            <div data-help-key="blueprint_resource_list" className="space-y-2 mb-4 max-h-[300px] overflow-y-auto custom-scrollbar pe-1">
                {items.map((item, idx) => (
                    <div
                        key={item.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, idx)}
                        onDragOver={(e) => handleDragOver(e, idx)}
                        onDragEnd={handleDragEnd}
                        role="group"
                        aria-label={t('blueprint.step_position_aria', { position: idx + 1, total: items.length }) || `Plan step ${idx + 1} of ${items.length}`}
                        className={`group flex items-start gap-2 p-3 rounded-lg border-2 transition-all motion-reduce:transition-none ${draggedItemIndex === idx ? 'opacity-50 border-dashed border-indigo-300 bg-indigo-50' : 'bg-slate-50 border-slate-200 hover:border-indigo-200'}`}
                    >
                        <div className="mt-1 flex flex-col items-center gap-1 text-slate-600 cursor-grab active:cursor-grabbing hover:text-indigo-700">
                            <GripVertical size={16} aria-hidden="true" />
                            <button type="button" onClick={() => handleMoveItem(idx, -1)} disabled={idx === 0} className="w-7 h-7 min-w-11 min-h-11 inline-flex items-center justify-center rounded border border-slate-400 bg-white text-indigo-700 hover:bg-indigo-50 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600" aria-label={t('blueprint.move_up_aria', { position: idx + 1 }) || `Move plan step ${idx + 1} up`}><ChevronUp size={16} aria-hidden="true" /></button>
                            <button type="button" onClick={() => handleMoveItem(idx, 1)} disabled={idx === items.length - 1} className="w-7 h-7 min-w-11 min-h-11 inline-flex items-center justify-center rounded border border-slate-400 bg-white text-indigo-700 hover:bg-indigo-50 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600" aria-label={t('blueprint.move_down_aria', { position: idx + 1 }) || `Move plan step ${idx + 1} down`}><ChevronDown size={16} aria-hidden="true" /></button>
                        </div>
                        <div className="min-w-0 flex-grow grid grid-cols-1 gap-2">
                            <div className="col-span-1">
                                <select aria-label={`${_pSay(t, 'common.selection', 'Resource type')} ${idx + 1}`}
                                    value={item.type}
                                    onChange={(e) => handleTypeChange(idx, e.target.value)}
                                    className="min-h-11 w-full text-xs font-bold text-slate-700 bg-white border border-slate-400 rounded p-1.5 focus:border-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                >
                                    {toolOptions.map(opt => (
                                        <option
                                            key={opt.value}
                                            value={opt.value}
                                            disabled={opt.value === 'simplified' && blueprintAdaptedPolicy === 'prohibited'}
                                        >{opt.label}</option>
                                    ))}
                                </select>
                                {/* Swapping a step meant choosing blind between 20
                                    bare tool names. The catalog already carries a
                                    one-sentence "what it does" for each, so say it
                                    right where the choice is made. aria-live: the
                                    text changes as a result of the select, so a
                                    screen-reader user hears the new tool's purpose
                                    instead of silence. */}
                                {getToolDesc(item.type) && (
                                    <p className="mt-1 text-xs leading-snug text-slate-600" aria-live="polite">
                                        {getToolDesc(item.type)}
                                    </p>
                                )}
                            </div>
                            <div className="col-span-1">
                                <textarea aria-label={_pSay(t, 'fullpack.instruction', 'Instruction') + ': ' + getToolLabel(item.type)}
                                    rows={2}
                                    value={item.directive}
                                    onChange={(e) => handleDirectiveChange(idx, e.target.value)}
                                    className="min-h-11 w-full resize-y text-xs text-slate-700 bg-white border border-slate-400 rounded p-1.5 focus:border-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 placeholder:italic"
                                    placeholder={_pSay(t, 'blueprint.placeholder_instruction', 'Optional focus or instructions for this step...')}
                                />
                            </div>
                        </div>
                        <button
                            type="button"
                            aria-label={`${_pSay(t, 'common.delete', 'Delete')}: ${getToolLabel(item.type)} (${idx + 1})`}
                            onClick={() => handleDelete(idx)}
                            className="mt-1.5 min-w-11 min-h-11 inline-flex items-center justify-center text-slate-700 hover:text-red-700 hover:bg-red-50 p-1 rounded transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                            title={_pSay(t, 'blueprint.remove_step_tooltip', 'Remove step')}
                        >
                            <Trash2 size={14} aria-hidden="true" />
                        </button>
                    </div>
                ))}
            </div>
            <button type="button" data-help-key="blueprint_add_step_btn" aria-label={_pSay(t, 'blueprint.add_step', 'Add step')}
                onClick={handleAddStep}
                className="min-h-11 w-full py-2 border-2 border-dashed border-slate-300 rounded-lg text-slate-700 text-xs font-bold hover:bg-slate-50 hover:text-indigo-700 hover:border-indigo-300 transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 flex items-center justify-center gap-2 mb-4"
            >
                <Plus size={14} aria-hidden="true" /> {_pSay(t, 'blueprint.add_step', 'Add step')}
            </button>
          </>
      ) : (
          <div data-help-key="blueprint_resource_list_review" className="space-y-3 mb-4">
              {items.map((item, idx) => {
                  // Per-resource visual identity comes from the ONE existing
                  // registry (_ALLO_STATION_STYLES in the host, mirrored to
                  // window). Without it every plan row was an identical grey
                  // circle + indigo pill, so a twelve-step plan read as twelve
                  // copies of the same thing. Guarded call + inert fallback:
                  // a bare reference would be a ReferenceError in this module,
                  // and the host mirror may not have run yet on first paint.
                  const _st = (typeof window !== 'undefined' && typeof window._alloStationStyle === 'function')
                      ? window._alloStationStyle(item.type)
                      : null;
                  // Execution status for THIS row, keyed by the Stage 2 uiId —
                  // never by position, because normalizePlanItems reorders the
                  // plan (analysis first, lesson-plan last) and a positional
                  // lookup would label the wrong rows.
                  const _rowRun = (run && run.rows && Object.prototype.hasOwnProperty.call(run.rows, item.id) && run.rows[item.id]) || null;
                  const _status = _rowRun && _rowRun.status;
                  const _statusMap = {
                      planned:     { label: _pSay(t, 'blueprint.status_planned', 'Planned'),        icon: '○', cls: 'bg-slate-100 text-slate-700 border-slate-300' },
                      running:     { label: _pSay(t, 'blueprint.status_running', 'Building...'),    icon: '◌', cls: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
                      landed:      { label: _pSay(t, 'blueprint.status_landed', 'Done'),            icon: '✓', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
                      partial:     { label: _pSay(t, 'blueprint.status_partial', 'Partial'),        icon: '!', cls: 'bg-amber-50 text-amber-900 border-amber-300' },
                      failed:      { label: _pSay(t, 'blueprint.status_failed', 'Failed'),          icon: '×', cls: 'bg-red-50 text-red-800 border-red-200' },
                      interrupted: { label: _pSay(t, 'blueprint.status_interrupted', 'Interrupted'), icon: '!', cls: 'bg-amber-50 text-amber-900 border-amber-300' },
                  };
                  const _statusStyle = (typeof _status === 'string' && Object.prototype.hasOwnProperty.call(_statusMap, _status)) ? _statusMap[_status] : null;
                  // Raw provider text can include credentials, prompt excerpts,
                  // or student context. Keep it in the credential-redacted local
                  // Error Reporter; this shared classifier is the only text the
                  // visible card or portable diagnostics may expose.
                  const _safeFailure = (() => {
                      if (!_rowRun || !_rowRun.failReason) return null;
                      try {
                          const summary = typeof summarizeFailureReason === 'function'
                              ? summarizeFailureReason(_rowRun.failReason)
                              : null;
                          if (summary && typeof summary.summary === 'string') return summary;
                      } catch (_) {}
                      return { code: 'generation-failure', summary: 'Generation failed; detailed text remains only in the on-device error log.' };
                  })();
                  // Audit coverage. Only meaningful once an audit has actually
                  // run, so nothing is shown before that — a plan-wide "not
                  // audited" would be noise, not information.
                  //
                  // Coverage is by artifact ID, not merely by row. A matrix row
                  // can land several grade/language artifacts, so every surviving
                  // output must be present in the audit scope. Legacy rows retain
                  // the singular resourceId fallback.
                  const _auditIds = (run && run.audit && Array.isArray(run.audit.resourceIds)) ? run.audit.resourceIds : null;
                  const _isAuditRow = !!(run && run.audit && run.audit.rowUiId === item.id);
                  // A resource trimmed out of history by MAX_OFFLINE_ITEMS is
                  // gone. Claiming it is "Audited" would assert coverage of
                  // something that no longer exists — say it is missing instead.
                  const _missing = !!(_rowRun && _rowRun.resourceMissing);
                  // A row whose resource was trimmed from history used to render
                  // "DONE" and "RESOURCE GONE" side by side, which reads as a
                  // contradiction: the teacher is told the step succeeded and that
                  // its output does not exist. "Resource gone" is the load-bearing
                  // half (Preview is already suppressed for these rows and Rebuild
                  // is still offered), so drop the success badge and keep one
                  // truthful signal instead of two conflicting ones.
                  const _suppressStatusBadge = _missing && (_status === 'landed' || _status === 'partial');
                  const _claimedArtifactIds = _rowRun && Array.isArray(_rowRun.resourceIds) && _rowRun.resourceIds.length
                      ? _rowRun.resourceIds.filter(Boolean)
                      : (_rowRun && _rowRun.resourceId ? [_rowRun.resourceId] : []);
                  const _missingArtifactIds = new Set((_rowRun && Array.isArray(_rowRun.missingResourceIds)
                      ? _rowRun.missingResourceIds : []).map(value => String(value)));
                  const _survivingArtifactIds = _claimedArtifactIds.filter(value => !_missingArtifactIds.has(String(value)));
                  const _allSurvivingArtifactsAudited = _survivingArtifactIds.length > 0
                      && _survivingArtifactIds.every(value => _auditIds && _auditIds.indexOf(value) !== -1);
                  const _auditBadge = _missing
                      ? { label: t('blueprint.resource_missing') || 'Resource gone', cls: 'bg-slate-100 text-slate-700 border-slate-300' }
                      : (!_auditIds || _isAuditRow || (_status !== 'landed' && _status !== 'partial')) ? null
                      : _allSurvivingArtifactsAudited
                          ? { label: t('blueprint.audit_covered') || 'Audited', cls: 'bg-teal-50 text-teal-700 border-teal-200' }
                          : { label: t('blueprint.audit_stale') || 'Not in audit', cls: 'bg-amber-50 text-amber-800 border-amber-200' };
                  const _generationVariants = Array.isArray(item.generationVariants) ? item.generationVariants : [];
                  const _newVariants = _generationVariants.filter(variant => variant && variant.action !== 'reuse');
                  const _reusedVariants = _generationVariants.filter(variant => variant && variant.action === 'reuse');
                  const _variantGrades = Array.from(new Set(_generationVariants.map(variant => variant && variant.grade).filter(Boolean)));
                  const _variantLanguages = Array.from(new Set(_generationVariants.map(variant => variant && variant.language).filter(Boolean)));
                  const _runtimeVariants = _rowRun && Array.isArray(_rowRun.variantResults) ? _rowRun.variantResults : [];
                  const _rowMatrixUnavailable = _rowRun && typeof _rowRun.generationMatrixUnavailable === 'boolean'
                      ? _rowRun.generationMatrixUnavailable
                      : (!!(item && item.generationMatrixUnavailable === true) || !blueprintMatrixModuleReady);
                  const _missingRuntimeResourceIds = new Set((_rowRun && Array.isArray(_rowRun.missingResourceIds)
                      ? _rowRun.missingResourceIds : []).map(value => String(value)));
                  const _runtimeArtifactId = (variant) => variant && (variant.resourceId || variant.artifactId) || null;
                  const _runtimeArtifactMissing = (variant) => {
                      const artifactId = _runtimeArtifactId(variant);
                      return !!(artifactId && _missingRuntimeResourceIds.has(String(artifactId)));
                  };
                  const _successfulRuntimeVariants = _runtimeVariants.filter(variant => variant && variant.status === 'landed'
                      && _runtimeArtifactId(variant) && !_runtimeArtifactMissing(variant));
                  const _failedRuntimeVariants = _runtimeVariants.filter(variant => variant && (variant.status === 'failed' || variant.status === 'interrupted'));
                  const _missingRuntimeVariants = _runtimeVariants.filter(_runtimeArtifactMissing);
                  const _previewSelection = (variant) => ({
                      variantId: variant && variant.variantId || null,
                      generationIdentity: variant && variant.generationIdentity || null,
                      grade: variant && variant.grade || null,
                      language: variant && variant.language || null,
                      action: variant && variant.action || null,
                      status: variant && variant.status || null,
                      resourceId: variant && (variant.resourceId || variant.artifactId) || null,
                      artifactId: variant && (variant.artifactId || variant.resourceId) || null,
                      resourceIds: _rowRun && Array.isArray(_rowRun.resourceIds) ? _rowRun.resourceIds.slice() : [],
                  });
                  return (
                  <div key={item.id} className="flex gap-3 items-start p-3 bg-slate-50 rounded-lg border border-slate-100 border-l-4" style={_st ? { borderLeftColor: _st.stroke } : undefined}>
                      <div
                          className="border font-bold w-6 h-6 flex items-center justify-center rounded-full text-xs shrink-0 mt-0.5"
                          style={_st ? { backgroundColor: _st.fill, borderColor: _st.stroke, color: _st.stroke } : { backgroundColor: '#fff', borderColor: '#94a3b8', color: '#475569' }}
                      >
                          {_st ? <span aria-hidden="true">{_st.icon}</span> : (idx + 1)}
                      </div>
                      <div className="min-w-0 flex-grow break-words">
                          <span
                              className="text-xs font-bold px-2 py-0.5 rounded border uppercase tracking-wider inline-flex items-center gap-1 w-fit mb-1"
                              // WCAG 1.4.3: the station registry's `stroke` is a
                              // GRAPHICAL colour (designed for SVG station
                              // glyphs, where 3:1 suffices). Using it as label
                              // TEXT failed 4.5:1 on 27 of 29 tool families —
                              // brainstorm was 2.07:1. Colour identity stays in
                              // the fill, border and accent stripe; the text
                              // itself is slate-700, >=9.26:1 on every fill.
                              style={_st ? { backgroundColor: _st.fill, borderColor: _st.stroke, color: '#334155' } : { backgroundColor: '#eef2ff', borderColor: '#e0e7ff', color: '#4338ca' }}
                          >
                              <span className="opacity-70 font-normal">{idx + 1}</span>
                              {getToolLabel(item.type)}
                          </span>
                          {/* The failure reason rides on the badge as a title:
                              SUPPLEMENTARY only. A title is not reliably announced
                              by screen readers, so the authoritative record stays
                              the per-step warnLog line the executor emits. */}
                          {_statusStyle && !_suppressStatusBadge && (
                              <span
                                  className={`ms-2 inline-flex items-center gap-1 text-xs font-bold px-1.5 py-0.5 rounded border uppercase tracking-wider ${_statusStyle.cls}`}
                                  role="status"
                                  aria-live={_status === 'running' ? 'polite' : 'off'}
                                  title={(_safeFailure && _safeFailure.summary) || undefined}
                              >
                                  <span aria-hidden="true">{_statusStyle.icon}</span>
                                  <span>{_statusStyle.label}</span>
                              </span>
                          )}
                          {_auditBadge && (
                              <span
                                  className={`ms-1 text-xs font-bold px-1.5 py-0.5 rounded border uppercase tracking-wider ${_auditBadge.cls}`}
                                  data-testid="bp-audit-badge"
                              >
                                  {_auditBadge.label}
                              </span>
                          )}
                          {/* "What is this resource?" — a real button element, so it is
                              keyboard-operable by construction. A div with
                              role="button" + tabIndex and no onKeyDown is the
                              announce-but-dead defect class this repo has a
                              22-site backlog of; do not convert it.
                              Collapsed by default: the chat panel is ~24rem and
                              eight always-on descriptions would bury the plan. */}
                          {getToolDesc(item.type) && (
                              <button
                                  type="button"
                                  onClick={() => toggleDesc(item.id)}
                                  aria-expanded={openDescIds.indexOf(item.id) !== -1}
                                  aria-controls={`bp-desc-${item.id}`}
                                  data-testid="bp-desc-toggle"
                                  data-help-key="blueprint_resource_desc_toggle"
                                  className="ms-1 inline-flex min-h-11 items-center rounded border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                  title={t('blueprint.what_is_this') || 'What does this resource do?'}
                                  aria-label={`${t('blueprint.what_is_this') || 'What does this resource do?'}: ${getToolLabel(item.type)}`}
                              >
                                  {t('blueprint.about_resource') || 'About'}
                              </button>
                          )}
                          {/* Rebuild ONE row. Only offered once a run has
                              touched this row — before that there is nothing to
                              rebuild, and offering it would invite duplicate
                              work on a plan that has never been generated. */}
                          {/* Preview only what actually exists: a row that never
                              landed has nothing to show, and one whose resource
                              was trimmed from history would open an empty pane. */}
                          {typeof onPreviewStep === 'function' && (_status === 'landed' || _status === 'partial') && !_missing
                              && _runtimeVariants.length <= 1 && (
                              <button
                                  type="button"
                                  data-testid="bp-preview-btn"
                                  data-help-key="blueprint_preview_step_btn"
                                  onClick={() => {
                                      const selection = _successfulRuntimeVariants.length
                                          ? _previewSelection(_successfulRuntimeVariants[0])
                                          : _previewSelection({
                                          status: 'landed',
                                          resourceId: _rowRun && _rowRun.resourceId,
                                          artifactId: _rowRun && _rowRun.resourceId,
                                          action: _rowRun && _rowRun.generationAction,
                                      });
                                      onPreviewStep(item.id, selection.resourceId, selection);
                                  }}
                                  title={t('blueprint.preview_step') || 'Preview this resource'}
                                  aria-label={`${t('blueprint.preview_step') || 'Preview this resource'}: ${getToolLabel(item.type)}`}
                                  className="ms-1 inline-flex min-h-11 items-center text-xs font-bold px-2.5 py-1 rounded border border-slate-300 text-slate-700 hover:bg-slate-100 hover:border-slate-400 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                              >
                                  {t('blueprint.preview_step_short') || 'Preview'}
                              </button>
                          )}
                          {typeof onRebuildStep === 'function' && _status && _status !== 'running' && (
                              <button
                                  type="button"
                                  data-testid="bp-rebuild-btn"
                                  disabled={!!isRunning || !aiTextUsable}
                                  data-help-key="blueprint_rebuild_step_btn"
                                  onClick={() => onRebuildStep(item.id)}
                                  title={t('blueprint.rebuild_step') || 'Rebuild just this step'}
                                  aria-label={`${t('blueprint.rebuild_step') || 'Rebuild just this step'}: ${getToolLabel(item.type)}`}
                                  className="ms-1 inline-flex min-h-11 items-center text-xs font-bold px-2.5 py-1 rounded border border-slate-300 text-slate-700 hover:bg-slate-100 hover:border-slate-400 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed"
                              >
                                  {t('blueprint.rebuild_step_short') || 'Rebuild'}
                              </button>
                          )}
                          {/* What the TOOL does (from the catalog) — distinct from
                              the directive below, which is what THIS step asks it
                              to do. Kept visually quieter and non-italic so the
                              two never read as one sentence. */}
                          {openDescIds.indexOf(item.id) !== -1 && getToolDesc(item.type) && (
                              <p id={`bp-desc-${item.id}`} data-testid="bp-desc-body"
                                 className="mb-1 text-xs leading-snug text-slate-600 bg-white border border-slate-200 rounded p-2">
                                  {getToolDesc(item.type)}
                              </p>
                          )}
                          {/* Explain the failure without rendering raw provider
                              text. The category remains actionable and portable;
                              credential-redacted technical details stay in the
                              on-device Error Reporter for deeper diagnosis. */}
                          {(_status === 'partial' || _status === 'failed' || _status === 'interrupted') && _safeFailure && (
                              <p data-testid="bp-fail-reason"
                                 data-failure-code={_safeFailure.code}
                                 className="mb-1 text-xs leading-snug text-red-800 bg-red-50 border border-red-200 rounded p-2">
                                  <span className="font-bold">{_safeFailure.summary}</span>
                                  <span className="block mt-1 opacity-80 break-words">
                                      {t('blueprint.failure_log_help') || 'Technical details remain in the on-device error log; copied and downloaded diagnostics are sanitized.'}
                                  </span>
                              </p>
                          )}
                          <p className="text-sm text-slate-700 leading-relaxed italic">
                              "{item.directive || "No specific instructions."}"
                          </p>
                          {item.type === 'analysis' && _reusedVariants.length > 0 && !_newVariants.length && <p
                              data-testid="bp-source-check-reused" className="mt-1 text-xs font-semibold text-emerald-800">
                              {t('blueprint.analysis_reused') || 'Already checked, reused'}
                          </p>}
                          <details data-testid="bp-row-details" className="group/row-details mt-1">
                            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded text-xs font-medium text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 [&::-webkit-details-marker]:hidden">
                              {t('blueprint.row_details') || 'Generation details'}
                              <ChevronDown size={13} aria-hidden="true" className="shrink-0 transition-transform motion-reduce:transition-none group-open/row-details:rotate-180" />
                            </summary>
                          <p
                              data-testid="bp-row-generation-impact"
                              data-resource-key={item.id}
                              data-matrix-status={_rowMatrixUnavailable ? 'unavailable' : (_generationVariants.length ? 'ready' : 'pending')}
                              className="mt-1 text-xs leading-relaxed text-sky-900"
                          >
                              {_rowMatrixUnavailable
                                  ? <span data-testid="bp-row-matrix-unavailable">{t('blueprint.row_matrix_unavailable') || 'Waiting for generation planning. This row will not run until exact duplicate and audience-version checks are available.'}</span>
                                  : item.type === 'analysis' && _reusedVariants.length && !_newVariants.length
                                  ? (t('blueprint.analysis_reused') || 'Already checked, reused')
                                  : _generationVariants.length
                                  ? `${_newVariants.length} ${t('blueprint.new_versions') || 'new'} / ${_reusedVariants.length} ${t('blueprint.reused_versions') || 'reused'}${_variantGrades.length ? `; ${_variantGrades.join(', ')}` : ''}${_variantLanguages.length ? `; ${_variantLanguages.join(', ')}` : ''}${item.type === 'glossary' && embeddedGlossaryLanguages.length ? `; ${t('blueprint.embedded_languages') || 'embedded'}: ${embeddedGlossaryLanguages.join(', ')}` : ''}`
                                  : (t('blueprint.row_matrix_pending') || 'Reuse and audience variants will be checked before generation.')}
                          </p>
                            {_runtimeVariants.some(variant => variant && (variant.artifactId || variant.resourceId)) && <ul className="mt-1 space-y-1 break-all text-xs text-slate-600">
                              {_runtimeVariants.map((variant, index) => variant && (variant.artifactId || variant.resourceId) ? <li key={variant.generationIdentity || index}>{t('blueprint.artifact_id') || 'Artifact'}: {variant.artifactId || variant.resourceId}</li> : null)}
                            </ul>}
                          </details>
                          {(_runtimeVariants.length > 1 || _failedRuntimeVariants.length > 0 || _missingRuntimeVariants.length > 0) && (
                              <div data-testid="bp-variant-results" className="mt-2 rounded border border-slate-200 bg-white p-2">
                                  <div className="mb-1 text-xs font-bold text-slate-700">
                                      {_successfulRuntimeVariants.length} {t('blueprint.variant_successful') || 'successful'}
                                      {' · '}{_failedRuntimeVariants.length} {t('blueprint.variant_unsuccessful') || 'failed or interrupted'}
                                  </div>
                                  {_missingRuntimeVariants.length > 0 && (
                                      <div className="mb-1 text-xs font-semibold text-amber-800">
                                          {_missingRuntimeVariants.length} {t('blueprint.variant_unavailable') || 'successful version unavailable in the workspace'}
                                      </div>
                                  )}
                                  <ul className="space-y-1">
                                      {_runtimeVariants.map((variant, variantIndex) => {
                                          const artifactId = variant && (variant.artifactId || variant.resourceId) || null;
                                          const isMissingArtifact = _runtimeArtifactMissing(variant);
                                          const isSuccessful = !!(variant && variant.status === 'landed' && artifactId && !isMissingArtifact);
                                          let safeVariantReason = null;
                                          if (!isSuccessful && variant && variant.reason && typeof summarizeFailureReason === 'function') {
                                              try { safeVariantReason = summarizeFailureReason(variant.reason); } catch (_) {}
                                          }
                                          const audience = [variant && variant.grade, variant && variant.language].filter(Boolean).join(' · ')
                                              || (t('blueprint.default_audience') || 'Default audience');
                                          return (
                                              <li
                                                  key={(variant && (variant.variantId || variant.generationIdentity)) || `${item.id}-runtime-${variantIndex}`}
                                                  data-testid="bp-variant-result"
                                                  data-variant-status={isMissingArtifact ? 'missing' : (variant && variant.status || 'unknown')}
                                                  data-artifact-id={artifactId || ''}
                                                  className={`rounded border px-2 py-1 text-xs ${isSuccessful ? 'border-emerald-200 bg-emerald-50 text-emerald-950' : 'border-amber-200 bg-amber-50 text-amber-950'}`}
                                              >
                                                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
                                                      <span className="font-bold">{isSuccessful
                                                          ? (t('blueprint.status_landed') || 'Done')
                                                          : (isMissingArtifact
                                                              ? (t('blueprint.resource_missing') || 'Resource gone')
                                                              : (variant && variant.status === 'interrupted'
                                                                  ? (t('blueprint.status_interrupted') || 'Interrupted')
                                                                  : (t('blueprint.status_failed') || 'Failed')))}</span>
                                                      <span>{audience}</span>
                                                      {isSuccessful && typeof onPreviewStep === 'function' && (
                                                          <button
                                                              type="button"
                                                              data-testid="bp-preview-variant-btn"
                                                              aria-label={`${t('blueprint.preview_step') || 'Preview this resource'}: ${getToolLabel(item.type)} (${audience})`}
                                                              onClick={() => {
                                                                  const selection = _previewSelection(variant);
                                                                  onPreviewStep(item.id, selection.resourceId, selection);
                                                              }}
                                                              className="ms-auto inline-flex min-h-11 items-center rounded border border-emerald-300 bg-white px-2.5 py-1 font-bold text-emerald-800 hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                                                          >
                                                              {t('blueprint.preview_step_short') || 'Preview'}
                                                          </button>
                                                      )}
                                                  </div>
                                                  {!isSuccessful && (
                                                      <div className="mt-0.5 opacity-85">
                                                          {isMissingArtifact
                                                              ? (t('blueprint.variant_missing') || 'This successful version is no longer in the workspace. Rebuild the step to create it again.')
                                                              : (safeVariantReason && safeVariantReason.summary)
                                                                  || (t('blueprint.variant_failure_safe') || 'This variant did not finish; technical details remain in the on-device error log.')}
                                                      </div>
                                                  )}
                                              </li>
                                          );
                                      })}
                                  </ul>
                              </div>
                          )}
                      </div>
                  </div>
                  );
              })}
              {items.length === 0 && (
                  <div data-testid="bp-empty-plan" className="text-center text-slate-600 text-sm py-4">
                      <p>{_pSay(t, 'blueprint.empty_plan', 'No resources in this plan yet.')}</p>
                      <p className="mt-1 text-xs">{_pSay(t, 'blueprint.empty_plan_help', 'Choose Edit plan, then Add step to add a resource.')}</p>
                  </div>
              )}
          </div>
      )}
      {!aiTextUsable && !(typeof window !== 'undefined' && window.__alloStudentAiDisabled === true) && (() => {
          const Notice = (typeof window !== 'undefined' && ((window.AlloModules && window.AlloModules.AlloAiSetupNotice) || window.AlloAiSetupNotice)) || null;
          return Notice ? <div className="mb-3"><Notice t={t} /></div> : null;
      })()}
      <div className="flex gap-3 pt-3 border-t border-slate-100">
          <button
              type="button"
              data-help-key="blueprint_cancel_btn"
              disabled={!!isRunning}
              aria-label={_pSay(t, 'common.cancel', 'Cancel')}
            onClick={onCancel}
            className="flex-1 min-h-11 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-lg transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {_pSay(t, 'blueprint.cancel', 'Cancel')}
          </button>
          {/* Disabled during a run. The mutex already rejects a second run
              safely (and now sits above the config setters), but a live-looking
              Generate that only produces a toast still reads as broken. The
              label changes too, so the state is visible without hovering. */}
          <button
              type="button"
              data-help-key="blueprint_generate_pack_btn"
              aria-label={generateActionLabel}
              aria-busy={isRunning ? 'true' : undefined}
            disabled={!!isRunning || items.length === 0 || !aiTextUsable}
            onClick={() => { setIsEditing(false); if (typeof onConfirm === 'function') onConfirm(); }}
            className="flex-[2] min-h-11 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 disabled:cursor-not-allowed text-white rounded-lg text-xs font-bold shadow-md transition-transform motion-reduce:transition-none active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 flex items-center justify-center gap-2"
          >
            <Sparkles size={14} aria-hidden="true" className="text-amber-200 fill-current"/> {generateActionLabel}
          </button>
      </div>
      {/* Save as template + the directive review.
          A template keeps the PATTERN and drops this lesson's content. The
          structure (which tools, in what order) is always portable. Directives
          are not: "focus on tier-2 academic vocabulary" travels, "define
          photosynthesis, chloroplast, stomata" does not — and no heuristic
          separates them reliably, so the teacher decides, per row, here.
          Shown side by side on purpose: choosing which directives generalise
          is a comparison task, which a linear chat would make harder. */}
      {typeof onSaveTemplate === 'function' && items.length > 0 && !isEditing && (
        <div className="pt-3 border-t border-slate-100" data-testid="bp-template-save">
          {!showTemplateSave ? (
            <button
              type="button"
              data-testid="bp-template-save-open"
              data-help-key="blueprint_save_template_btn"
              onClick={() => {
                setTemplateName('');
                setDirectivePolicy({});
                setShowTemplateSave(true);
              }}
              className="min-h-11 text-xs font-bold px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              {_pSay(t, 'blueprint.save_template', 'Save as template')}
            </button>
          ) : (
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700" htmlFor="bp-template-name">
                {_pSay(t, 'blueprint.template_name_label', 'Template name')}
              </label>
              <input
                id="bp-template-name"
                data-testid="bp-template-name"
                type="text"
                value={templateName}
                maxLength={80}
                onChange={(e) => setTemplateName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                  if (e.key === 'Escape') {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowTemplateSave(false);
                  } else if (e.key === 'Enter' && templateName.trim()) {
                    e.preventDefault();
                    onSaveTemplate({ name: templateName.trim(), directives: directivePolicy });
                    setShowTemplateSave(false);
                  }
                }}
                placeholder={_pSay(t, 'blueprint.template_name_placeholder', 'e.g. Vocabulary-first informational text')}
                className="min-h-11 w-full text-sm border border-slate-300 rounded p-1.5 focus:border-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              />
              <p className="text-xs text-slate-600">
                {_pSay(t, 'blueprint.template_directive_help', 'Keep the instructions that would suit any topic. Clear the ones that describe THIS lesson.')}
              </p>
              <ul className="space-y-1 max-h-48 overflow-y-auto">
                {items.filter((it) => (it.directive || '').trim()).map((it) => {
                  const keep = (Object.prototype.hasOwnProperty.call(directivePolicy, it.id) ? directivePolicy[it.id] : undefined) !== 'blank';
                  return (
                    <li key={it.id} className="flex items-start gap-2 text-xs">
                      <input
                        type="checkbox"
                        id={`bp-tpl-dir-${it.id}`}
                        data-testid="bp-template-directive"
                        checked={keep}
                        onChange={() => setDirectivePolicy((prev) => Object.assign({}, prev, { [it.id]: keep ? 'blank' : 'keep' }))}
                        className="mt-2 w-5 h-5 rounded border-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                      />
                      <label htmlFor={`bp-tpl-dir-${it.id}`} className="min-h-11 flex-grow cursor-pointer py-2">
                        <span className="font-bold">{getToolLabel(it.type)}</span>
                        <span className={keep ? 'text-slate-700' : 'text-slate-600 line-through'}> — "{it.directive}"</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
              <div className="flex gap-2">
                <button
                  type="button"
                  data-testid="bp-template-save-confirm"
                  disabled={!templateName.trim()}
                  onClick={() => {
                    onSaveTemplate({ name: templateName.trim(), directives: directivePolicy });
                    setShowTemplateSave(false);
                  }}
                  className="min-h-11 text-xs font-bold px-3 py-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                >
                  {_pSay(t, 'blueprint.template_save_confirm', 'Save template')}
                </button>
                <button
                  type="button"
                  data-testid="bp-template-save-cancel"
                  onClick={() => setShowTemplateSave(false)}
                  className="min-h-11 text-xs font-bold px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                >
                  {_pSay(t, 'common.cancel', 'Cancel')}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      {run && (typeof onCopyDiagnostics === 'function' || typeof onDownloadDiagnostics === 'function') && (
        <details data-testid="bp-troubleshooting" className="group/support mt-3 border-t border-slate-200 text-xs text-slate-600">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded pt-2 font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 [&::-webkit-details-marker]:hidden">
            {_pSay(t, 'fullpack.troubleshooting', 'Troubleshooting')}
            <ChevronDown size={14} aria-hidden="true" className="shrink-0 transition-transform motion-reduce:transition-none group-open/support:rotate-180" />
          </summary>
          <p className="my-2 leading-relaxed">{_pSay(t, 'fullpack.troubleshooting_help', 'Technical details for investigating a generation problem.')}</p>
          <div className="flex flex-wrap items-center gap-2">
        {run && typeof onCopyDiagnostics === 'function' && (
            <button
                type="button"
                data-testid="bp-copy-diagnostics"
                onClick={() => {
                  onCopyDiagnostics();
                  setDiagCopied(true);
                  if (diagCopyTimerRef.current) clearTimeout(diagCopyTimerRef.current);
                  diagCopyTimerRef.current = setTimeout(() => setDiagCopied(false), 2000);
                }}
                className="inline-flex min-h-11 items-center gap-1.5 p-2 rounded-lg text-xs font-bold border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                title={_pSay(t, 'blueprint.copy_diagnostics', 'Copy sanitized Blueprint diagnostics')}
                aria-label={_pSay(t, 'blueprint.copy_diagnostics', 'Copy sanitized Blueprint diagnostics')}
            >
                <Copy size={14} aria-hidden="true" />{diagCopied ? _pSay(t, 'common.copied', 'Copied!') : _pSay(t, 'fullpack.copy_diagnostics', 'Copy diagnostics')}
            </button>
        )}
        {run && typeof onDownloadDiagnostics === 'function' && (
            <button
                type="button"
                data-testid="bp-download-diagnostics"
                onClick={onDownloadDiagnostics}
                className="inline-flex min-h-11 items-center gap-1.5 p-2 rounded-lg text-xs font-bold border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                title={_pSay(t, 'blueprint.download_diagnostics', 'Download Blueprint diagnostic report')}
                aria-label={_pSay(t, 'blueprint.download_diagnostics', 'Download Blueprint diagnostic report')}
            >
                <Download size={14} aria-hidden="true" />{_pSay(t, 'fullpack.download_report', 'Download report')}
            </button>
        )}
            <span data-bp-copy-status="true" role="status" aria-live="polite" className="sr-only">
              {diagCopied ? _pSay(t, 'blueprint.diagnostics_copied', 'Sanitized Blueprint diagnostics copied.') : ''}
            </span>
          </div>
        </details>
      )}
    </div>
  );
});

const HarmonyMeter = ({ score }) => {
    const { t } = useContext(LanguageContext);
    useEffect(() => { _ensurePersonaUiA11yCss(); }, []);
    const numericScore = Number(score);
    const safeScore = Number.isFinite(numericScore) ? Math.max(0, Math.min(100, Math.round(numericScore))) : 0;
    const harmonyLabel = _pSay(t, 'persona.harmony_label', 'Harmony');
    const harmonyScoreText = _pSay(t, 'persona.harmony_score', `${safeScore}%`, { score: safeScore });
    const commonGroundText = _pSay(t, 'persona.common_ground', 'Common Ground Found!');
    const harmonyDescriptor = safeScore >= 80 ? commonGroundText : (safeScore >= 50 ? 'Building consensus' : 'Diverging perspectives');
    return (
    <div data-persona-ui="true" className="w-full max-w-md mx-auto bg-white/80 backdrop-blur-sm p-2.5 rounded-xl border border-indigo-200 shadow-sm animate-in motion-reduce:animate-none slide-in-from-top-2">
        <div className="flex justify-between items-end mb-1 px-1">
            <span className="text-xs font-black uppercase tracking-widest text-indigo-800">{harmonyLabel}</span>
            <span className="text-xs font-bold text-indigo-900">{harmonyScoreText}</span>
        </div>
        <div role="progressbar" aria-label={harmonyLabel} aria-valuemin={0} aria-valuemax={100} aria-valuenow={safeScore} aria-valuetext={`${safeScore}% — ${harmonyDescriptor}`} className="h-3 w-full bg-slate-200 rounded-full overflow-hidden relative">
            <div
                className="h-full bg-gradient-to-r from-red-500 via-amber-400 to-emerald-600 transition-all motion-reduce:transition-none duration-1000 ease-out"
                style={{ width: `${safeScore}%` }}
            ></div>
            <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-white/70 z-10" aria-hidden="true"></div>
        </div>
        {safeScore >= 80 && (
            <div role="status" className="text-center mt-1 text-xs font-bold text-emerald-800 animate-pulse motion-reduce:animate-none">
                <span aria-hidden="true">✓ </span>{commonGroundText}
            </div>
        )}
    </div>
    );
};

const CharacterColumn = React.memo(({ character, side, onRetryPortrait }) => {
    const { t } = useContext(LanguageContext);
    useEffect(() => { _ensurePersonaUiA11yCss(); }, []);
    _usePersonaAiConfigTick();
    if (!character) return <div className="flex-1 bg-slate-50/50"></div>;
    const safeNumber = (value, min, max, fallback) => {
        const number = Number(value);
        return Number.isFinite(number) ? Math.max(min, Math.min(max, Math.round(number))) : fallback;
    };
    const characterName = typeof character.name === 'string' && character.name.trim() ? character.name.trim().slice(0, 120) : _pSay(t, 'persona.character_fallback', 'Character');
    const characterRole = typeof character.role === 'string' ? character.role.trim().slice(0, 160) : '';
    const safeColumnAvatarUrl = (raw) => {
        if (typeof raw !== 'string') return null;
        const s = raw.trim();
        if (!s || s.length > 5000000) return null;
        if (/^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i.test(s)) return s;
        if (/^blob:/i.test(s)) {
            try { const u = new URL(s); return u.protocol === 'blob:' ? s : null; } catch (_) { return null; }
        }
        if (/^(?:\.\.?\/|\/[^/])[^\\\s<>"]*$/.test(s) && !/(?:^|\/)\.\.(?:\/|$)/.test(s)) return s;
        try {
            const u = new URL(s);
            return (u.protocol === 'https:' && !u.username && !u.password) ? u.href : null;
        } catch (_) { return null; }
    };
    const characterAvatarUrl = safeColumnAvatarUrl(character.avatarUrl);
    const rapport = safeNumber(character.rapport ?? character.initialRapport, 0, 100, 30);
    const xp = safeNumber(character.accumulatedXP, 0, 300, 0);
    const rapportLabel = _pSay(t, 'persona.rapport_label', 'Rapport');
    const xpLabel = _pSay(t, 'common.xp', 'XP');
    const rapportDescriptor = rapport >= 70 ? 'High trust' : (rapport >= 40 ? 'Growing trust' : 'Building trust');
    // Active objectives first — what the student can still pursue belongs on
    // top; completed secrets settle to the bottom (matches single-mode order
    // and quest-log convention).
    const sortedQuests = (Array.isArray(character.quests) ? character.quests : []).slice(0, 6).reduce((list, quest, index) => {
        if (!quest || typeof quest !== 'object' || typeof quest.text !== 'string' || !quest.text.trim()) return list;
        list.push({
            id: String(quest.id ?? ('q' + (index + 1))).slice(0, 80),
            text: quest.text.trim().slice(0, 500),
            difficulty: safeNumber(quest.difficulty, 0, 100, 20),
            isCompleted: quest.isCompleted === true
        });
        return list;
    }, []).sort((a, b) => {
        if (a.isCompleted === b.isCompleted) return 0;
        return a.isCompleted ? 1 : -1;
    });
    const completedQuestCount = sortedQuests.filter((q) => q.isCompleted).length;
    return (
    <div data-persona-ui="true" className="flex flex-col items-center text-center h-full p-2">
        <div className={`
            w-full max-w-[280px] aspect-[3/4] rounded-2xl border-4 shadow-lg mb-4 overflow-hidden relative bg-white group
            ${side === 'left' ? 'border-indigo-200' : 'border-rose-200'}
        `}>
            {characterAvatarUrl ? (
                <img loading="lazy"
                    src={characterAvatarUrl}
                    alt={characterName}
                    className={`w-full h-full object-cover transition-all motion-reduce:transition-none duration-700 ${character.isUpdating ? 'blur-sm scale-105' : 'scale-100'}`}
                />
            ) : (
                <div className="w-full h-full bg-slate-100 flex flex-col items-center justify-center gap-2 p-4">
                    <span className="text-3xl text-slate-600 font-bold" aria-hidden="true">?</span>
                    {onRetryPortrait && _personaUiAiUsable('images') && (
                        <button
                            type="button"
                            aria-label={_pSay(t, 'persona.generate_portrait_for', `Generate portrait for ${characterName}`, { name: characterName })}
                            onClick={() => onRetryPortrait(character)}
                            disabled={Boolean(character.isUpdating)}
                            aria-busy={character.isUpdating ? 'true' : 'false'}
                            className={`min-h-11 px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 shadow-sm hover:shadow-md cursor-pointer z-10 relative disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:shadow-sm ${
                                side === 'left'
                                ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                                : 'bg-rose-600 hover:bg-rose-700 text-white'
                            }`}
                        >
                            <RefreshCw size={12} aria-hidden="true" />
                            {_pSay(t, 'persona.generate_portrait', 'Generate Portrait')}
                        </button>
                    )}
                </div>
            )}
            {character.isUpdating && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-[1px] z-30 pointer-events-auto" role="status" aria-live="polite" aria-label={_pSay(t, 'persona.status_generating_portrait', `Generating portrait for ${characterName}`, { name: characterName })}>
                    <RefreshCw size={32} aria-hidden="true" className="text-white animate-spin motion-reduce:animate-none"/>
                </div>
            )}
            <div className="absolute bottom-0 left-0 right-0 bg-black/75 backdrop-blur-md p-2 text-white border-t border-white/15">
                <h3 className="break-words [overflow-wrap:anywhere] font-black text-lg leading-none mb-1">{characterName}</h3>
                {characterRole && <p className="break-words [overflow-wrap:anywhere] text-xs font-bold uppercase tracking-wider text-slate-100">{characterRole}</p>}
            </div>
        </div>
        <div className="w-full max-w-[260px] px-2">
            <div className="flex justify-between text-xs font-bold text-slate-700 uppercase mb-1">
                <span>{rapportLabel}</span>
                <span className={`${rapport >= 70 ? 'text-emerald-800' : 'text-slate-700'}`}>{rapport}%</span>
            </div>
            <div role="progressbar" aria-label={`${rapportLabel}: ${characterName}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={rapport} aria-valuetext={_pSay(t, 'persona.rapport_valuetext', `${characterName} rapport: ${rapport}% (${rapportDescriptor})`, { name: characterName, rapport, descriptor: rapportDescriptor })} className="w-full h-2 bg-slate-200 rounded-full overflow-hidden border border-slate-400">
                <div
                    className={`h-full transition-all motion-reduce:transition-none duration-500 ${side === 'left' ? 'bg-indigo-600' : 'bg-rose-600'}`}
                    style={{ width: `${rapport}%` }}
                ></div>
            </div>
        </div>
        <div className="w-full max-w-[260px] px-2 mt-3">
            <div className="flex justify-between text-xs font-bold text-slate-700 uppercase mb-1"><span>{xpLabel}</span><span>{xp}/300</span></div>
            <div role="progressbar" aria-label={(() => { const v = t('persona.xp_progress', { name: characterName, xp }); return typeof v === 'string' && v && v !== 'persona.xp_progress' ? v : `${characterName} XP: ${xp} of 300`; })()} aria-valuemin={0} aria-valuemax={300} aria-valuenow={xp} aria-valuetext={_pSay(t, 'persona.xp_valuetext', `${characterName} XP: ${xp} of 300 (${Math.round((xp / 300) * 100)}%)`, { name: characterName, xp, pct: Math.round((xp / 300) * 100) })} className="w-full h-2 bg-slate-200 rounded-full overflow-hidden border border-slate-400">
                <div className="h-full bg-amber-600 transition-all motion-reduce:transition-none duration-500" style={{ width: `${(xp / 300) * 100}%` }} />
            </div>
        </div>
        <div tabIndex={sortedQuests.length > 0 ? 0 : undefined} className="w-full max-w-[280px] text-start flex-1 min-h-0 overflow-y-auto custom-scrollbar mt-4 px-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest mb-2 flex items-center justify-between gap-1">
                 <span className="inline-flex items-center gap-1"><Search size={10} aria-hidden="true"/> {_pSay(t, 'persona.objectives_label', 'Objectives')}</span>
                 {sortedQuests.length > 0 && (
                     <span data-character-objectives-summary="true" className="px-1.5 py-0.5 rounded-full bg-slate-100 border border-slate-300 text-slate-700 font-bold normal-case tracking-normal">
                         {completedQuestCount}/{sortedQuests.length}
                     </span>
                 )}
            </h4>
            <div className="space-y-2">
                {sortedQuests.map((q, i) => {
                    const isLocked = rapport < q.difficulty;
                    const completedLabel = _pSay(t, 'common.completed', 'Completed');
                    const lockedLabel = _pSay(t, 'common.locked', 'Locked');
                    return (
                        <div key={q.id || i} className={`
                            p-2.5 rounded border text-xs leading-tight transition-all motion-reduce:transition-none relative overflow-hidden
                            ${q.isCompleted
                                ? 'bg-green-50 border-green-300 text-green-900'
                                : isLocked
                                    ? 'bg-slate-50 border-slate-300 text-slate-700'
                                    : 'bg-white border-indigo-200 text-slate-700'}
                        `}>
                            <div className="flex gap-2 items-start relative z-10">
                                 <div className="mt-0.5 shrink-0">
                                    {q.isCompleted ? <CheckCircle2 size={12} aria-hidden="true"/> :
                                     isLocked ? <Lock size={12} aria-hidden="true"/> :
                                     <div aria-hidden="true" className="w-3 h-3 border-2 border-indigo-300 rounded-full"></div>}
                                 </div>
                                 <div className="flex-grow">
                                     <span className={`break-words [overflow-wrap:anywhere] font-bold block ${q.isCompleted ? 'line-through text-emerald-900' : ''}`}>
                                         {q.isCompleted ? <span className="sr-only">{completedLabel}: </span> : isLocked ? <span className="sr-only">{lockedLabel}: </span> : null}
                                         {q.text}
                                     </span>
                                     {!q.isCompleted && isLocked && (
                                         <span className="text-xs uppercase font-bold text-slate-700 mt-1 block">
                                             {_pSay(t, 'persona.inquiry.bonus', 'Optional story bonus at rapport')} {q.difficulty}
                                         </span>
                                     )}
                                 </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    </div>
    );
});

window.AlloModules = window.AlloModules || {};
window.AlloModules.InteractiveBlueprintCard = InteractiveBlueprintCard;
window.AlloModules.HarmonyMeter = HarmonyMeter;
window.AlloModules.CharacterColumn = CharacterColumn;
window.AlloModules.PersonaUIModule = true;
console.log('[PersonaUIModule] 3 components registered');
