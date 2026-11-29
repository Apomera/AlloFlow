// key_concept_map_source.jsx — Concept Map / Mind Map view CDN module
// Extracted from AlloFlowANTI.txt 2026-04-21 (v2 audit recommendation A).
// Contents:
//   _CONCEPT_ACCENTS — 6-color accent palette (indigo/teal/rose/amber/violet/sky)
//   _conceptAccentFor — modular picker from _CONCEPT_ACCENTS
//   KeyConceptMapView — SVG-overlay Bezier curves from a center bubble to branch cards
//
// Used by renderOutlineContent when view type is 'Key Concept Map' or 'Mind Map'.
// Pure props-driven: takes { branches, main, main_en, BranchItem } — no component state.
// BranchItem is itself a component, passed in as a prop from renderOutlineContent.
//
// Dependencies: React (hooks: useRef, useState, useLayoutEffect), ResizeObserver,
// requestAnimationFrame, window — all standard browser/React globals.

const _CONCEPT_ACCENTS = [
    { badge: '#4f46e5', ring: 'rgba(99,102,241,0.28)',  border: '#6366f1' }, // indigo
    { badge: '#0f766e', ring: 'rgba(20,184,166,0.28)',  border: '#14b8a6' }, // teal
    { badge: '#e11d48', ring: 'rgba(244,63,94,0.28)',   border: '#f43f5e' }, // rose
    { badge: '#b45309', ring: 'rgba(245,158,11,0.28)',  border: '#f59e0b' }, // amber
    { badge: '#7c3aed', ring: 'rgba(139,92,246,0.28)',  border: '#8b5cf6' }, // violet
    { badge: '#0369a1', ring: 'rgba(14,165,233,0.28)',  border: '#0ea5e9' }, // sky
];
const _conceptAccentFor = (i) => {
    const idx = Number.isFinite(i) ? Math.abs(Math.floor(i)) : 0;
    return _CONCEPT_ACCENTS[idx % _CONCEPT_ACCENTS.length];
};
// Per-instance suffix for SVG gradient/filter ids, so two maps on a page don't share them.
let _kcmInstanceSeq = 0;

// Optional-t resolver. The host passes ctx.t, which is SINGLE-ARG and returns the
// key itself (or undefined) when a string is missing, so a bare t(k) can render
// "undefined" into the a11y tree. Always go through this.
const _kcmT = (t, key, fallback) => {
    try {
        const v = t && t(key);
        return (v && v !== key) ? v : fallback;
    } catch (_) { return fallback; }
};

// ── Accessible spine ────────────────────────────────────────────────────────
// Every other organizer view (Throughline, ConceptGraph3D, Memory Palace) treats a
// linear reading order as its accessible source of truth. This view had none: the
// SVG is aria-hidden and the branch cards sit in two flex columns, so a screen
// reader hears the LEFT half of the branches, then the hub, then the right half —
// i.e. the main concept is announced midway, after half the content it explains.
// The spine states the whole up front and fixes that ordering.
//
// The acg engine owns the canonical order (deriveOutline = cycle-safe topo sort),
// so use it when loaded — that also makes branch `connectsTo` links order the
// spine by dependency rather than by column position. KeyConceptMap is lazily
// loaded and does NOT depend on the engine, so a document-order fallback keeps the
// spine working standalone. Never throws: a spine failure must not take the map down.
//
// Deliberately lists the main concept and branch TITLES (plus each branch's detail
// count), not every item. The items are already reachable in the cards, so
// repeating them here would double the reading length for no new information.
const _deriveSpine = (main, branches) => {
    const list = Array.isArray(branches) ? branches : [];
    const countOf = (b) => (b && Array.isArray(b.items)) ? b.items.length : 0;
    const engine = (typeof window !== 'undefined') && window.AlloModules && window.AlloModules.ConceptGraphEngine;

    if (engine && typeof engine.adaptGenerated === 'function' && typeof engine.deriveOutline === 'function') {
        try {
            const graph = engine.adaptGenerated({ main, branches: list, structureType: 'Key Concept Map' });
            const byId = Object.create(null);
            graph.nodes.forEach((n) => { byId[n.id] = n; });
            const derived = engine.deriveOutline(graph);
            const order = (derived && Array.isArray(derived.order)) ? derived.order : [];
            const rows = [];
            order.forEach((id) => {
                const n = byId[id];
                if (!n || n.type === 'item') return;
                // adaptGenerated names branch nodes 'b<index>' — recover the index so the
                // spine's detail counts stay aligned with the source branch.
                const bi = (n.type === 'branch' && /^b(\d+)$/.test(n.id)) ? Number(n.id.slice(1)) : -1;
                rows.push({
                    id: n.id,
                    type: n.type,
                    label: n.label || '',
                    items: bi >= 0 ? countOf(list[bi]) : 0,
                });
            });
            if (rows.length) return rows;
        } catch (_) { /* fall through to document order */ }
    }

    const rows = [{ id: 'root', type: 'main', label: main == null ? '' : String(main), items: 0 }];
    list.forEach((b, bi) => {
        rows.push({
            id: 'b' + bi,
            type: 'branch',
            label: (b && b.title != null) ? String(b.title) : '',
            items: countOf(b),
        });
    });
    return rows;
};

const KeyConceptMapView = React.memo(({ branches, main, main_en, BranchItem, t }) => {
    const containerRef = useRef(null);
    const centerRef = useRef(null);
    const leftRefs = useRef([]);
    const rightRefs = useRef([]);
    const [lines, setLines] = useState([]);
    const [dims, setDims] = useState({ w: 0, h: 0 });
    const [focusedBranch, setFocusedBranch] = useState(null);
    const [studyMode, setStudyMode] = useState(false);
    const [revealedBranches, setRevealedBranches] = useState(() => new Set());
    const uidRef = useRef(null);
    if (uidRef.current == null) uidRef.current = ++_kcmInstanceSeq;
    const uid = uidRef.current;

    const safeBranches = Array.isArray(branches) ? branches : [];
    const mid = Math.ceil(safeBranches.length / 2);
    const left = safeBranches.slice(0, mid);
    const right = safeBranches.slice(mid);

    React.useEffect(() => {
        setFocusedBranch(null);
        setStudyMode(false);
        setRevealedBranches(new Set());
    }, [main, branches]);

    const toggleRevealBranch = (bi) => {
        setRevealedBranches((prev) => {
            const next = new Set(prev);
            if (next.has(bi)) next.delete(bi);
            else next.add(bi);
            return next;
        });
    };

    const spine = React.useMemo(() => _deriveSpine(main, safeBranches), [main, safeBranches]);
    const branchWord = _kcmT(t, 'a11y.branch', 'Branch');

    React.useLayoutEffect(() => {
        const compute = () => {
            const c = containerRef.current;
            const center = centerRef.current;
            if (!c || !center) return;
            const cRect = c.getBoundingClientRect();
            const centerRect = center.getBoundingClientRect();
            const centerX = centerRect.left + centerRect.width / 2 - cRect.left;
            const centerY = centerRect.top + centerRect.height / 2 - cRect.top;
            const centerR = centerRect.width / 2;

            const newLines = [];
            const buildLine = (el, side, idx, branchIdx) => {
                if (!el) return;
                const r = el.getBoundingClientRect();
                const cardY = r.top + r.height / 2 - cRect.top;
                // Connect to the side of the card nearest the bubble so the line lands on the edge.
                const cardX = side === 'left' ? (r.right - cRect.left) : (r.left - cRect.left);
                // Anchor the line on the bubble's circumference along the direction vector to the card.
                const dx = cardX - centerX, dy = cardY - centerY;
                const dist = Math.hypot(dx, dy) || 1;
                const bubbleX = centerX + (dx / dist) * centerR;
                const bubbleY = centerY + (dy / dist) * centerR;
                // Bezier control points pull horizontally so curves enter the bubble tangent-ish
                // and exit the card horizontally — reads as a graceful S-curve rather than a V.
                const midX = (bubbleX + cardX) / 2;
                const cp1x = midX, cp1y = bubbleY;
                const cp2x = midX, cp2y = cardY;
                newLines.push({
                    key: side + '-' + idx,
                    branchIdx,
                    d: `M ${bubbleX} ${bubbleY} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${cardX} ${cardY}`,
                    bubbleX, bubbleY, cardX, cardY,
                    accent: _conceptAccentFor(branchIdx),
                    // Stagger the draw animation so lines appear one after another left→right.
                    delayMs: 120 + branchIdx * 110,
                });
            };
            leftRefs.current.length = left.length;
            rightRefs.current.length = right.length;
            leftRefs.current.forEach((el, i) => buildLine(el, 'left', i, i));
            rightRefs.current.forEach((el, i) => buildLine(el, 'right', i, i + mid));
            setLines(newLines);
            setDims({ w: cRect.width, h: cRect.height });
        };
        // Run twice on mount — once for initial sync paint, once after fonts/images settle.
        compute();
        const rafId = typeof requestAnimationFrame === 'function' ? requestAnimationFrame(compute) : null;
        const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(compute) : null;
        if (ro && containerRef.current) ro.observe(containerRef.current);
        if (typeof window !== 'undefined') window.addEventListener('resize', compute);
        return () => {
            if (rafId !== null && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId);
            if (ro) ro.disconnect();
            if (typeof window !== 'undefined') window.removeEventListener('resize', compute);
        };
    }, [safeBranches.length, main, main_en, mid, studyMode, revealedBranches.size]);

    const allRevealed = safeBranches.length > 0 && revealedBranches.size >= safeBranches.length;
    const renderBranchCardContent = (b, bi, accent) => {
        if (!studyMode || revealedBranches.has(bi)) {
            return typeof BranchItem === 'function' ? <BranchItem branch={b} bIdx={bi} /> : null;
        }
        const detailCount = Array.isArray(b && b.items) ? b.items.length : 0;
        return (
            <div
                data-kcm-masked-branch={bi}
                className="rounded-2xl border-2 bg-white p-4 shadow-sm text-left space-y-2.5"
                style={{ borderColor: accent.border }}
            >
                <div className="font-bold text-sm text-slate-800 pr-6">{b && b.title ? b.title : `${branchWord} ${bi + 1}`}</div>
                {detailCount > 0 && (
                    <p className="text-xs text-slate-600">
                        {detailCount} {_kcmT(t, 'a11y.details', 'details')}
                    </p>
                )}
                <button
                    type="button"
                    data-kcm-reveal-branch={bi}
                    onClick={() => toggleRevealBranch(bi)}
                    className="min-h-11 w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-300 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-800 hover:bg-indigo-100 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                >
                    <span aria-hidden="true">👁</span>
                    <span>{_kcmT(t, 'concept_map.reveal_details', 'Reveal details')}</span>
                </button>
            </div>
        );
    };

    return (
        <div
            data-key-concept-map="true"
            role="group"
            aria-label={`${_kcmT(t, 'a11y.concept_map', 'Concept map')}: ${main || ''}`}
            className="max-w-7xl mx-auto my-8 px-4"
        >
            {/* Accessible spine — see _deriveSpine. First in DOM so the main concept is
                announced before any branch, which the two-column visual order otherwise
                prevents. Visually hidden only; it is real text, not an aria-label, so it
                survives translation and copy/paste. */}
            <div className="sr-only">
                <p>{`${_kcmT(t, 'a11y.concept_map', 'Concept map')}: ${main || ''}${main_en ? ` (${main_en})` : ''}. ${safeBranches.length} ${_kcmT(t, 'a11y.branches', 'branches')}.`}</p>
                <ol>
                    {spine.filter(r => r.type === 'branch').map((r, i) => (
                        <li key={r.id}>
                            {`${branchWord} ${i + 1}: ${r.label}${r.items ? ` (${r.items} ${_kcmT(t, 'a11y.details', 'details')})` : ''}`}
                        </li>
                    ))}
                </ol>
            </div>

            {/* One-off keyframes for line-draw + bubble breathe. Scoped via unique prefix so
                this doesn't clash with any other animation in the app. */}
            <style>{`
                @keyframes alloflow-concept-draw {
                    from { stroke-dashoffset: var(--allo-draw-len, 2000); }
                    to   { stroke-dashoffset: 0; }
                }
                @keyframes alloflow-concept-dot-in {
                    0%   { opacity: 0; transform: scale(0.2); }
                    100% { opacity: 1; transform: scale(1); }
                }
                @keyframes alloflow-concept-breathe {
                    0%, 100% { box-shadow: 0 0 50px rgba(99,102,241,0.45), 0 10px 30px rgba(67,56,202,0.25), inset 0 -10px 30px rgba(30,27,75,0.25); }
                    50%      { box-shadow: 0 0 70px rgba(99,102,241,0.6),  0 12px 34px rgba(67,56,202,0.32), inset 0 -10px 30px rgba(30,27,75,0.25); }
                }
                [data-key-concept-map="true"] :where(button, a, summary, input, select, textarea, label, [role="group"][tabindex]) {
                    touch-action: manipulation;
                }
                [data-key-concept-map="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible {
                    outline: 2px solid #4f46e5;
                    outline-offset: 2px;
                }
                @media (forced-colors: active) {
                    [data-key-concept-map="true"] :focus-visible {
                        outline: 2px solid Highlight !important;
                        outline-offset: 2px !important;
                    }
                }
                /* With the animation removed, the inline start state (dash offset 2000,
                    opacity 0) would stick and hide every line and dot — show the end state. */
                @media (prefers-reduced-motion: reduce) {
                    [data-key-concept-map="true"], [data-key-concept-map="true"] * {
                        transition-duration: 0.01ms !important;
                        scroll-behavior: auto !important;
                    }
                    .alloflow-concept-line-primary, .alloflow-concept-endpoint, .alloflow-concept-bubble {
                        animation: none !important;
                        transition: none !important;
                    }
                    .alloflow-concept-line-primary { stroke-dasharray: none !important; }
                    .alloflow-concept-endpoint { opacity: 1 !important; }
                }
                .reduce-motion .alloflow-concept-line-primary,
                .reduce-motion .alloflow-concept-endpoint,
                .reduce-motion .alloflow-concept-bubble {
                    animation: none !important;
                    transition: none !important;
                }
                .reduce-motion .alloflow-concept-line-primary { stroke-dasharray: none !important; }
                .reduce-motion .alloflow-concept-endpoint { opacity: 1 !important; }
                @media print {
                    .alloflow-concept-line-primary, .alloflow-concept-endpoint, .alloflow-concept-bubble {
                        animation: none !important;
                        stroke-dasharray: none !important;
                    }
                    .alloflow-concept-endpoint { opacity: 1 !important; }
                    .alloflow-concept-bubble {
                        box-shadow: none !important;
                    }
                }
            `}</style>

            {/* Soft radial backdrop — subtle "halo" behind the whole map, reinforces the center */}
            {safeBranches.length >= 2 && (
                <div data-kcm-toolbar className="no-print mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3 py-2">
                    <div role="group" aria-label={_kcmT(t, 'concept_map.focus_branch_aria', 'Focus a branch')} className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-bold text-indigo-900 mr-1">{_kcmT(t, 'concept_map.focus_label', 'Focus')}:</span>
                        <button
                            type="button"
                            data-kcm-focus-all
                            aria-pressed={focusedBranch === null}
                            onClick={() => setFocusedBranch(null)}
                            className={`min-h-11 rounded-lg px-3 py-1.5 text-xs font-bold border transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${focusedBranch === null ? 'bg-indigo-700 text-white border-indigo-700' : 'bg-white text-indigo-800 border-indigo-200 hover:bg-indigo-100'}`}
                        >
                            {_kcmT(t, 'common.all', 'All')}
                        </button>
                        {safeBranches.map((b, bi) => {
                            const accent = _conceptAccentFor(bi);
                            const isActive = focusedBranch === bi;
                            return (
                                <button
                                    key={bi}
                                    type="button"
                                    data-kcm-focus-branch={bi}
                                    aria-pressed={isActive}
                                    aria-label={`${branchWord} ${bi + 1}: ${(b && b.title) || ''}`}
                                    title={(b && b.title) || `${branchWord} ${bi + 1}`}
                                    onClick={() => setFocusedBranch(prev => (prev === bi ? null : bi))}
                                    className={'min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg px-2.5 py-1.5 text-xs font-black border-2 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ' + (isActive ? 'text-white' : 'bg-white text-slate-800 hover:bg-slate-50')}
                                    style={isActive ? { backgroundColor: accent.badge, borderColor: accent.badge } : { borderColor: accent.border }}
                                >
                                    {bi + 1}
                                </button>
                            );
                        })}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            data-kcm-study-toggle
                            aria-pressed={studyMode}
                            onClick={() => {
                                setStudyMode((prev) => {
                                    if (!prev) setRevealedBranches(new Set());
                                    return !prev;
                                });
                            }}
                            className={`min-h-11 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold border transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${studyMode ? 'bg-indigo-700 text-white border-indigo-700' : 'bg-white text-indigo-800 border-indigo-300 hover:bg-indigo-100'}`}
                        >
                            <span aria-hidden="true">{studyMode ? '✓' : '🧠'}</span>
                            <span>{studyMode ? _kcmT(t, 'concept_map.exit_self_test', 'Exit self-test') : _kcmT(t, 'concept_map.self_test', 'Self-test')}</span>
                        </button>
                        {studyMode && (
                            <button
                                type="button"
                                data-kcm-reveal-all
                                onClick={() => setRevealedBranches(allRevealed ? new Set() : new Set(safeBranches.map((_, bi) => bi)))}
                                className="min-h-11 inline-flex items-center gap-1 rounded-lg border border-indigo-300 bg-white px-3 py-1.5 text-xs font-bold text-indigo-800 hover:bg-indigo-100 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                            >
                                {allRevealed
                                    ? _kcmT(t, 'concept_map.hide_all', 'Hide all')
                                    : `${_kcmT(t, 'concept_map.reveal_all', 'Reveal all')} (${revealedBranches.size}/${safeBranches.length})`}
                            </button>
                        )}
                    </div>
                </div>
            )}

            <div
                ref={containerRef}
                className="relative my-4 flex flex-col md:flex-row items-stretch justify-center"
            >
            <div
                className="hidden md:block absolute inset-0 pointer-events-none"
                aria-hidden="true"
                style={{
                    zIndex: 0,
                    background: 'radial-gradient(ellipse 55% 65% at 50% 50%, rgba(165,180,252,0.18) 0%, rgba(199,210,254,0.08) 35%, transparent 70%)',
                }}
            />

            {/* Mobile connector spine — on phones/tablets the radial SVG below is hidden and the
                branch cards stack vertically, which used to drop every connecting line. This soft
                vertical trunk threads behind the stack (visible in the gaps between cards and behind
                the hub bubble) so the branches stay visibly tied to the central concept. Desktop keeps
                the full Bézier SVG. */}
            <div
                className="md:hidden absolute inset-y-0 left-1/2 -translate-x-1/2 w-[3px] rounded-full pointer-events-none"
                aria-hidden="true"
                style={{
                    zIndex: 2,
                    background: 'linear-gradient(to bottom, transparent 0%, rgba(129,140,248,0.55) 10%, rgba(129,140,248,0.55) 90%, transparent 100%)',
                }}
            />

            {/* SVG overlay — pointer-events-none so cards remain interactive */}
            <svg
                className="hidden md:block absolute inset-0 pointer-events-none"
                style={{ zIndex: 5, overflow: 'visible' }}
                width={dims.w || '100%'}
                height={dims.h || '100%'}
                viewBox={`0 0 ${dims.w || 1} ${dims.h || 1}`}
                aria-hidden="true"
            >
                {/* Gradient and glow are in user space: a card level with the bubble gets a flat
                    line whose bounding box is 0 px tall, and bounding-box units then paint
                    NOTHING (the middle branches had no visible connector). */}
                <defs>
                    {lines.map(l => (
                        <linearGradient key={l.key} id={`alloflow-concept-line-${uid}-${l.key}`} gradientUnits="userSpaceOnUse"
                            x1={Math.min(l.bubbleX, l.cardX)} y1={0} x2={Math.max(l.bubbleX, l.cardX)} y2={0}>
                            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.9" />
                            <stop offset="100%" stopColor="#a5b4fc" stopOpacity="0.55" />
                        </linearGradient>
                    ))}
                    <filter id={`alloflow-concept-line-glow-${uid}`} filterUnits="userSpaceOnUse" x={0} y={0} width={dims.w || 1} height={dims.h || 1}>
                        <feGaussianBlur stdDeviation="1.5" />
                    </filter>
                </defs>
                {lines.map(l => {
                    const dimmed = focusedBranch !== null && focusedBranch !== l.branchIdx;
                    const highlighted = focusedBranch !== null && focusedBranch === l.branchIdx;
                    return (
                    <g key={l.key} style={{ opacity: dimmed ? 0.16 : 1, transition: 'opacity 180ms ease' }}>
                        {/* Soft outer glow — always drawn in full */}
                        <path d={l.d} fill="none" stroke="#c7d2fe" strokeWidth={highlighted ? 8 : 6} strokeLinecap="round" opacity={0.35} filter={`url(#alloflow-concept-line-glow-${uid})`} />
                        {/* Primary stroke — animated draw-in */}
                        <path
                            d={l.d}
                            fill="none"
                            stroke={`url(#alloflow-concept-line-${uid}-${l.key})`}
                            strokeWidth={highlighted ? 3.5 : 2.5}
                            strokeLinecap="round"
                            className="alloflow-concept-line-primary"
                            style={{
                                strokeDasharray: '2000 2000',
                                animation: `alloflow-concept-draw 0.9s ease-out ${l.delayMs}ms forwards`,
                                strokeDashoffset: 2000,
                            }}
                        />
                        {/* Endpoint dot at the card — color matches the card's accent badge */}
                        <circle
                            cx={l.cardX}
                            cy={l.cardY}
                            r={5}
                            fill={l.accent.border}
                            stroke="#ffffff"
                            strokeWidth={2}
                            className="alloflow-concept-endpoint"
                            style={{
                                transformOrigin: `${l.cardX}px ${l.cardY}px`,
                                animation: `alloflow-concept-dot-in 0.35s ease-out ${l.delayMs + 800}ms both`,
                                opacity: 0,
                            }}
                        />
                        {/* Endpoint dot at the bubble edge — softer, smaller */}
                        <circle
                            cx={l.bubbleX}
                            cy={l.bubbleY}
                            r={3}
                            fill="#ffffff"
                            opacity={0.85}
                            className="alloflow-concept-endpoint"
                            style={{
                                transformOrigin: `${l.bubbleX}px ${l.bubbleY}px`,
                                animation: `alloflow-concept-dot-in 0.3s ease-out ${l.delayMs}ms both`,
                                opacity: 0,
                            }}
                        />
                    </g>
                    );
                })}
            </svg>

            {/* Left column */}
            <div className="flex-1 flex flex-col justify-between gap-8 py-4 z-10">
                {left.map((b, i) => {
                    const a = _conceptAccentFor(i);
                    const dimmed = focusedBranch !== null && focusedBranch !== i;
                    return (
                        <div
                            key={i}
                            ref={el => { leftRefs.current[i] = el; }}
                            className={`flex items-center justify-end group w-full transition-opacity motion-reduce:transition-none ${dimmed ? 'opacity-35' : 'opacity-100'}`}
                        >
                            <div
                                tabIndex={0}
                                role="group"
                                aria-label={`${branchWord} ${i + 1}: ${(b && b.title) || ''}`}
                                className="w-full max-w-xs relative rounded-2xl transition-all motion-reduce:transition-none duration-200 hover:scale-[1.02] motion-reduce:hover:scale-100 focus-visible:outline-none focus-visible:ring-4"
                                style={{ boxShadow: `0 0 0 0 ${a.ring}`, '--tw-ring-color': a.border }}
                                onMouseEnter={(e) => { e.currentTarget.style.boxShadow = `0 0 0 4px ${a.ring}`; }}
                                onMouseLeave={(e) => { if (typeof document !== 'undefined' && document.activeElement && (e.currentTarget === document.activeElement || e.currentTarget.contains(document.activeElement))) return; e.currentTarget.style.boxShadow = `0 0 0 0 ${a.ring}`; }}
                                onFocus={(e) => { e.currentTarget.style.boxShadow = `0 0 0 4px ${a.ring}`; }}
                                onBlur={(e) => { if (e.relatedTarget && e.currentTarget.contains(e.relatedTarget)) return; e.currentTarget.style.boxShadow = `0 0 0 0 ${a.ring}`; }}
                            >
                                <div
                                    className="absolute -top-3 -right-3 w-9 h-9 rounded-full text-white text-sm font-black flex items-center justify-center shadow-lg border-[3px] border-white z-20"
                                    style={{ backgroundColor: a.badge }}
                                    aria-hidden="true"
                                >
                                    {i + 1}
                                </div>
                                {renderBranchCardContent(b, i, a)}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Center bubble. md:px-16 keeps the flat line to each column's middle card
                long enough to see past the bubble border and endpoint dots. */}
            <div className="flex items-center justify-center px-8 md:px-16 z-20 my-4 md:my-0 shrink-0">
                {/* aria-hidden: the hub's text is already carried by the sr-only spine above,
                    where it lands BEFORE the branches. Leaving it exposed would announce the
                    main concept a second time, halfway through the branch list. */}
                <div
                    ref={centerRef}
                    aria-hidden="true"
                    className="alloflow-concept-bubble relative w-52 h-52 rounded-full flex flex-col items-center justify-center text-center border-[6px] border-white transition-transform motion-reduce:transition-none duration-500 hover:scale-105 motion-reduce:hover:scale-100"
                    style={{
                        background: 'radial-gradient(circle at 30% 30%, #4f46e5 0%, #4338ca 50%, #312e81 100%)',
                        boxShadow: '0 0 50px rgba(99,102,241,0.45), 0 10px 30px rgba(67,56,202,0.25), inset 0 -10px 30px rgba(30,27,75,0.25)',
                        animation: 'alloflow-concept-breathe 4.2s ease-in-out infinite',
                    }}
                >
                    <h3 className="font-black text-white text-base leading-tight relative z-10 drop-shadow-lg line-clamp-4 px-3">
                        {main}
                    </h3>
                    {main_en && <p className="text-[11px] text-white mt-1.5 relative z-10 font-bold line-clamp-1 px-3">({main_en})</p>}
                </div>
            </div>

            {/* Right column */}
            <div className="flex-1 flex flex-col justify-between gap-8 py-4 z-10">
                {right.map((b, i) => {
                    const idx = i + mid;
                    const a = _conceptAccentFor(idx);
                    const dimmed = focusedBranch !== null && focusedBranch !== idx;
                    return (
                        <div
                            key={idx}
                            ref={el => { rightRefs.current[i] = el; }}
                            className={`flex items-center justify-start group w-full transition-opacity motion-reduce:transition-none ${dimmed ? 'opacity-35' : 'opacity-100'}`}
                        >
                            <div
                                tabIndex={0}
                                role="group"
                                aria-label={`${branchWord} ${idx + 1}: ${(b && b.title) || ''}`}
                                className="w-full max-w-xs relative rounded-2xl transition-all motion-reduce:transition-none duration-200 hover:scale-[1.02] motion-reduce:hover:scale-100 focus-visible:outline-none focus-visible:ring-4"
                                style={{ boxShadow: `0 0 0 0 ${a.ring}`, '--tw-ring-color': a.border }}
                                onMouseEnter={(e) => { e.currentTarget.style.boxShadow = `0 0 0 4px ${a.ring}`; }}
                                onMouseLeave={(e) => { if (typeof document !== 'undefined' && document.activeElement && (e.currentTarget === document.activeElement || e.currentTarget.contains(document.activeElement))) return; e.currentTarget.style.boxShadow = `0 0 0 0 ${a.ring}`; }}
                                onFocus={(e) => { e.currentTarget.style.boxShadow = `0 0 0 4px ${a.ring}`; }}
                                onBlur={(e) => { if (e.relatedTarget && e.currentTarget.contains(e.relatedTarget)) return; e.currentTarget.style.boxShadow = `0 0 0 0 ${a.ring}`; }}
                            >
                                <div
                                    className="absolute -top-3 -left-3 w-9 h-9 rounded-full text-white text-sm font-black flex items-center justify-center shadow-lg border-[3px] border-white z-20"
                                    style={{ backgroundColor: a.badge }}
                                    aria-hidden="true"
                                >
                                    {idx + 1}
                                </div>
                                {renderBranchCardContent(b, idx, a)}
                            </div>
                        </div>
                    );
                })}
            </div>
            </div>
        </div>
    );
});


// ─── Registration ───────────────────────────────────────────────────────────
if (typeof window !== 'undefined') {
    window.AlloModules = window.AlloModules || {};
    window.AlloModules.KeyConceptMapView = KeyConceptMapView;
}
console.log('[KeyConceptMapModule] KeyConceptMapView registered.');
