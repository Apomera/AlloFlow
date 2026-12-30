(function() {
'use strict';
if (typeof window === 'undefined') return;
if (window.AlloModules && window.AlloModules.KeyConceptMapModule) { console.log('[CDN] KeyConceptMapModule already loaded, skipping'); return; }
// WCAG 2.1/2.2 AA: respect prefers-reduced-motion scoped strictly to Key Concept Map (no global * pollution)
if (typeof document !== 'undefined' && document.head && !document.getElementById("key-concept-map-module-a11y")) {
  var _s = document.createElement("style");
  _s.id = "key-concept-map-module-a11y";
  _s.textContent = "@media (prefers-reduced-motion: reduce) { [data-key-concept-map=\"true\"], [data-key-concept-map=\"true\"] *, [data-key-concept-map=\"true\"] *::before, [data-key-concept-map=\"true\"] *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; } }";
  document.head.appendChild(_s);
}
var React = window.React || (typeof React !== 'undefined' ? React : null);
if (!React) return;
var useRef = React.useRef;
var useState = React.useState;
const _CONCEPT_ACCENTS = [
  { badge: "#4f46e5", ring: "rgba(99,102,241,0.28)", border: "#6366f1" },
  // indigo
  { badge: "#0f766e", ring: "rgba(20,184,166,0.28)", border: "#14b8a6" },
  // teal
  { badge: "#e11d48", ring: "rgba(244,63,94,0.28)", border: "#f43f5e" },
  // rose
  { badge: "#b45309", ring: "rgba(245,158,11,0.28)", border: "#f59e0b" },
  // amber
  { badge: "#7c3aed", ring: "rgba(139,92,246,0.28)", border: "#8b5cf6" },
  // violet
  { badge: "#0369a1", ring: "rgba(14,165,233,0.28)", border: "#0ea5e9" }
  // sky
];
const _conceptAccentFor = (i) => {
  const idx = Number.isFinite(i) ? Math.abs(Math.floor(i)) : 0;
  return _CONCEPT_ACCENTS[idx % _CONCEPT_ACCENTS.length];
};
let _kcmInstanceSeq = 0;
const _kcmT = (t, key, fallback) => {
  try {
    const v = t && t(key);
    return v && v !== key ? v : fallback;
  } catch (_) {
    return fallback;
  }
};
const _kcmSafeText = (v) => {
  if (v == null || typeof v === "boolean") return "";
  if (typeof v === "string") return v;
  if (typeof v === "number") return Number.isFinite(v) ? String(v) : "";
  if (typeof v === "object") {
    const candidate = v.text ?? v.title ?? v.label ?? v.term ?? v.detail ?? v.name;
    return typeof candidate === "string" ? candidate : typeof candidate === "number" && Number.isFinite(candidate) ? String(candidate) : "";
  }
  return "";
};
const _kcmSafeBranch = (b) => b && typeof b === "object" && !Array.isArray(b) ? b : { title: "", items: [] };
const _kcmBranchTitle = (b) => _kcmSafeText(b && b.title).trim();
const _kcmBranchItems = (b) => b && Array.isArray(b.items) ? b.items : [];
const _kcmExtractConnections = (b, bi, branches) => {
  if (!b || typeof b !== "object") return [];
  const raw = Array.isArray(b.connectsTo) ? b.connectsTo : Array.isArray(b.connections) ? b.connections : [];
  if (!raw.length) return [];
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  raw.forEach((entry) => {
    let targetIdx = -1;
    let label = "";
    let targetSpec = entry;
    if (entry && typeof entry === "object" && !Array.isArray(entry)) {
      targetSpec = entry.target ?? entry.to ?? entry.branchIndex ?? entry.index ?? entry.id ?? "";
      label = _kcmSafeText(entry.label ?? entry.relation ?? entry.reason).trim();
    }
    if (typeof targetSpec === "number" && Number.isInteger(targetSpec)) {
      targetIdx = targetSpec;
    } else if (typeof targetSpec === "string") {
      const trimmed = targetSpec.trim();
      if (/^b(\d+)$/i.test(trimmed)) {
        targetIdx = Number(trimmed.slice(1));
      } else if (/^\d+$/.test(trimmed)) {
        targetIdx = Number(trimmed);
      } else if (trimmed) {
        const lower = trimmed.toLowerCase();
        targetIdx = branches.findIndex((cand) => _kcmBranchTitle(cand).toLowerCase() === lower);
      }
    }
    if (targetIdx < 0 || targetIdx >= branches.length || targetIdx === bi) return;
    const dedupeKey = `${targetIdx}|${label.toLowerCase()}`;
    if (seen.has(dedupeKey)) return;
    seen.add(dedupeKey);
    out.push({
      targetIdx,
      targetTitle: _kcmBranchTitle(branches[targetIdx]),
      label
    });
  });
  return out;
};
const _kcmContentFingerprint = (mainStr, mainEnStr, branches) => {
  const parts = [mainStr, mainEnStr, String(branches.length)];
  for (let i = 0; i < branches.length; i++) {
    const b = branches[i];
    const title = _kcmBranchTitle(b);
    const items = _kcmBranchItems(b);
    const itemSample = items.map((it) => _kcmSafeText(it)).join("");
    const connLen = b && Array.isArray(b.connectsTo) ? b.connectsTo.length : b && Array.isArray(b.connections) ? b.connections.length : 0;
    parts.push(`${title}${items.length}${connLen}${itemSample}`);
  }
  return parts.join("");
};
const _kcmIsImeOrModifier = (e) => {
  if (!e) return true;
  if (e.isComposing || e.nativeEvent && e.nativeEvent.isComposing || e.keyCode === 229) return true;
  if (e.ctrlKey || e.metaKey || e.altKey) return true;
  return false;
};
const _deriveSpine = (main, branches) => {
  const list = Array.isArray(branches) ? branches.map(_kcmSafeBranch) : [];
  const mainStr = _kcmSafeText(main);
  const countOf = (b) => b && Array.isArray(b.items) ? b.items.length : 0;
  const engine = typeof window !== "undefined" && window.AlloModules && window.AlloModules.ConceptGraphEngine;
  if (engine && typeof engine.adaptGenerated === "function" && typeof engine.deriveOutline === "function") {
    try {
      const graph = engine.adaptGenerated({ main: mainStr, branches: list, structureType: "Key Concept Map" });
      const byId = /* @__PURE__ */ Object.create(null);
      graph.nodes.forEach((n) => {
        byId[n.id] = n;
      });
      const derived = engine.deriveOutline(graph);
      const order = derived && Array.isArray(derived.order) ? derived.order : [];
      const rows2 = [];
      order.forEach((id) => {
        const n = byId[id];
        if (!n || n.type === "item") return;
        const bi = n.type === "branch" && /^b(\d+)$/.test(n.id) ? Number(n.id.slice(1)) : -1;
        const rawTitle = bi >= 0 ? _kcmBranchTitle(list[bi]) : "";
        const rawLabel = bi >= 0 ? rawTitle || _kcmSafeText(n.label) : _kcmSafeText(n.label);
        rows2.push({
          id: n.id,
          type: n.type,
          branchIdx: bi,
          label: rawLabel,
          items: bi >= 0 ? countOf(list[bi]) : 0
        });
      });
      if (rows2.length) return rows2;
    } catch (_) {
    }
  }
  const rows = [{ id: "root", type: "main", branchIdx: -1, label: mainStr, items: 0 }];
  list.forEach((b, bi) => {
    rows.push({
      id: "b" + bi,
      type: "branch",
      branchIdx: bi,
      label: _kcmBranchTitle(b),
      items: countOf(b)
    });
  });
  return rows;
};
const KeyConceptMapView = React.memo(({ branches, main, main_en, BranchItem, t }) => {
  const containerRef = useRef(null);
  const centerRef = useRef(null);
  const leftRefs = useRef([]);
  const rightRefs = useRef([]);
  const cardFocusRefs = useRef([]);
  const prevLayoutSigRef = useRef("");
  const [lines, setLines] = useState([]);
  const [dims, setDims] = useState({ w: 0, h: 0 });
  const [focusedBranch, setFocusedBranch] = useState(null);
  const [activeCardIdx, setActiveCardIdx] = useState(null);
  const [studyMode, setStudyMode] = useState(false);
  const [recallMode, setRecallMode] = useState("details");
  const [revealedBranches, setRevealedBranches] = useState(() => /* @__PURE__ */ new Set());
  const [confidentBranches, setConfidentBranches] = useState(() => /* @__PURE__ */ new Set());
  const [liveAnnouncement, setLiveAnnouncement] = useState("");
  const uidRef = useRef(null);
  if (uidRef.current == null) uidRef.current = ++_kcmInstanceSeq;
  const uid = uidRef.current;
  const mainStr = _kcmSafeText(main);
  const mainEnStr = _kcmSafeText(main_en);
  const rawBranches = Array.isArray(branches) ? branches : [];
  const safeBranches = React.useMemo(() => rawBranches.map(_kcmSafeBranch), [rawBranches]);
  const contentFingerprint = React.useMemo(
    () => _kcmContentFingerprint(mainStr, mainEnStr, safeBranches),
    [mainStr, mainEnStr, safeBranches]
  );
  const mid = Math.ceil(safeBranches.length / 2);
  const left = safeBranches.slice(0, mid);
  const right = safeBranches.slice(mid);
  const branchConnections = React.useMemo(
    () => safeBranches.map((b, bi) => _kcmExtractConnections(b, bi, safeBranches)),
    [safeBranches]
  );
  const allCrossLinks = React.useMemo(() => {
    const links = [];
    branchConnections.forEach((conns, fromIdx) => {
      conns.forEach((c) => {
        links.push({
          fromIdx,
          fromTitle: _kcmBranchTitle(safeBranches[fromIdx]),
          toIdx: c.targetIdx,
          toTitle: c.targetTitle,
          label: c.label
        });
      });
    });
    return links;
  }, [branchConnections, safeBranches]);
  React.useEffect(() => {
    setFocusedBranch(null);
    setActiveCardIdx(null);
    setStudyMode(false);
    setRecallMode("details");
    setRevealedBranches(/* @__PURE__ */ new Set());
    setConfidentBranches(/* @__PURE__ */ new Set());
    setLiveAnnouncement("");
  }, [contentFingerprint]);
  const branchWord = _kcmT(t, "a11y.branch", "Branch");
  const detailsWord = _kcmT(t, "a11y.details", "details");
  const toggleRevealBranch = (bi) => {
    setRevealedBranches((prev) => {
      const next = new Set(prev);
      const willReveal = !next.has(bi);
      if (willReveal) next.add(bi);
      else next.delete(bi);
      const bTitle = _kcmBranchTitle(safeBranches[bi]);
      const label = bTitle ? `${branchWord} ${bi + 1}: ${bTitle}` : `${branchWord} ${bi + 1}`;
      setLiveAnnouncement(
        willReveal ? `${_kcmT(t, "concept_map.announced_revealed", "Revealed")} ${label}` : `${_kcmT(t, "concept_map.announced_hidden", "Hidden")} ${label}`
      );
      return next;
    });
  };
  const toggleConfidentBranch = (bi) => {
    setConfidentBranches((prev) => {
      const next = new Set(prev);
      const marked = !next.has(bi);
      if (marked) next.add(bi);
      else next.delete(bi);
      setLiveAnnouncement(
        `${_kcmT(t, "concept_map.confident_progress", "Confident")}: ${next.size}/${safeBranches.length}`
      );
      return next;
    });
  };
  const focusBranchByIndex = (bi) => {
    setFocusedBranch((prev) => {
      const next = prev === bi ? null : bi;
      if (next === null) {
        setLiveAnnouncement(_kcmT(t, "concept_map.announced_focus_all", "Showing all branches"));
      } else {
        const isTitleMasked = studyMode && recallMode === "titles" && !revealedBranches.has(next);
        const bTitle = isTitleMasked ? "" : _kcmBranchTitle(safeBranches[next]);
        setLiveAnnouncement(
          `${_kcmT(t, "concept_map.announced_focused", "Focused on")} ${bTitle ? `${branchWord} ${next + 1}: ${bTitle}` : `${branchWord} ${next + 1}`}`
        );
      }
      return next;
    });
  };
  const handleCardKeyDown = (e, bi) => {
    if (_kcmIsImeOrModifier(e)) return;
    if (e.target !== e.currentTarget) return;
    const count = safeBranches.length;
    if (!count) return;
    let targetIdx = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      targetIdx = (bi + 1) % count;
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      targetIdx = (bi - 1 + count) % count;
    } else if (e.key === "Home") {
      targetIdx = 0;
    } else if (e.key === "End") {
      targetIdx = count - 1;
    } else if (e.key === "Escape" && focusedBranch !== null) {
      e.preventDefault();
      setFocusedBranch(null);
      setLiveAnnouncement(_kcmT(t, "concept_map.announced_focus_all", "Showing all branches"));
      return;
    }
    if (targetIdx !== null) {
      e.preventDefault();
      const targetEl = cardFocusRefs.current[targetIdx];
      if (targetEl && typeof targetEl.focus === "function") {
        targetEl.focus();
      }
    }
  };
  const spine = React.useMemo(() => _deriveSpine(mainStr, safeBranches), [mainStr, safeBranches]);
  React.useLayoutEffect(() => {
    const compute = () => {
      const c = containerRef.current;
      const center = centerRef.current;
      if (!c || !center) return;
      const cRect = c.getBoundingClientRect();
      if (cRect.width === 0 || cRect.height === 0) return;
      const centerRect = center.getBoundingClientRect();
      const centerX = centerRect.left + centerRect.width / 2 - cRect.left;
      const centerY = centerRect.top + centerRect.height / 2 - cRect.top;
      const centerR = centerRect.width / 2;
      const newLines = [];
      const buildLine = (el, side, idx, branchIdx) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const cardY = r.top + r.height / 2 - cRect.top;
        const cardX = side === "left" ? r.right - cRect.left : r.left - cRect.left;
        const dx = cardX - centerX, dy = cardY - centerY;
        const dist = Math.hypot(dx, dy) || 1;
        const bubbleX = centerX + dx / dist * centerR;
        const bubbleY = centerY + dy / dist * centerR;
        const midX = (bubbleX + cardX) / 2;
        const cp1x = midX, cp1y = bubbleY;
        const cp2x = midX, cp2y = cardY;
        const polyLen = Math.hypot(cp1x - bubbleX, cp1y - bubbleY) + Math.hypot(cp2x - cp1x, cp2y - cp1y) + Math.hypot(cardX - cp2x, cardY - cp2y);
        const pathLen = Math.max(120, Math.ceil(polyLen + 32));
        newLines.push({
          key: side + "-" + idx,
          branchIdx,
          d: `M ${bubbleX} ${bubbleY} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${cardX} ${cardY}`,
          bubbleX,
          bubbleY,
          cardX,
          cardY,
          pathLen,
          accent: _conceptAccentFor(branchIdx),
          // Stagger the draw animation so lines appear one after another left→right.
          delayMs: 120 + branchIdx * 110
        });
      };
      leftRefs.current.length = left.length;
      rightRefs.current.length = right.length;
      cardFocusRefs.current.length = safeBranches.length;
      leftRefs.current.forEach((el, i) => buildLine(el, "left", i, i));
      rightRefs.current.forEach((el, i) => buildLine(el, "right", i, i + mid));
      const sig = `${Math.round(cRect.width)}x${Math.round(cRect.height)}|` + newLines.map((l) => `${l.key}:${Math.round(l.bubbleX)},${Math.round(l.bubbleY)},${Math.round(l.cardX)},${Math.round(l.cardY)}`).join(";");
      if (sig === prevLayoutSigRef.current) return;
      prevLayoutSigRef.current = sig;
      setLines(newLines);
      setDims({ w: cRect.width, h: cRect.height });
    };
    compute();
    const rafId = typeof requestAnimationFrame === "function" ? requestAnimationFrame(compute) : null;
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(compute) : null;
    if (ro) {
      if (containerRef.current) ro.observe(containerRef.current);
      if (centerRef.current) ro.observe(centerRef.current);
      leftRefs.current.forEach((el) => {
        if (el) ro.observe(el);
      });
      rightRefs.current.forEach((el) => {
        if (el) ro.observe(el);
      });
    }
    if (typeof window !== "undefined") window.addEventListener("resize", compute);
    return () => {
      if (rafId !== null && typeof cancelAnimationFrame === "function") cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      if (typeof window !== "undefined") window.removeEventListener("resize", compute);
    };
  }, [safeBranches.length, contentFingerprint, mid, studyMode, recallMode, revealedBranches.size, confidentBranches.size]);
  const allRevealed = safeBranches.length > 0 && revealedBranches.size >= safeBranches.length;
  const allConfident = safeBranches.length > 0 && confidentBranches.size >= safeBranches.length;
  const renderBranchFooter = (bi, conns, isRevealed) => {
    const showConfToggle = studyMode && isRevealed;
    const showLinkPrompt = focusedBranch === bi || studyMode && isRevealed;
    const showConns = conns.length > 0 && !(studyMode && recallMode === "titles" && !isRevealed);
    if (!showConfToggle && !showLinkPrompt && !showConns) return null;
    return /* @__PURE__ */ React.createElement("div", { className: "mt-2 pt-2 border-t border-slate-200/80 px-3 pb-2.5 space-y-1.5 text-start bg-slate-50/80 rounded-b-2xl" }, showConns && /* @__PURE__ */ React.createElement("div", { "data-kcm-connections": bi, className: "flex flex-wrap items-center gap-1" }, /* @__PURE__ */ React.createElement("span", { className: "text-xs font-bold text-slate-700" }, _kcmT(t, "concept_map.connects_to_label", "Connects to"), ":"), conns.map((c, ci) => {
      const targetLabel = c.targetTitle || `${branchWord} ${c.targetIdx + 1}`;
      return /* @__PURE__ */ React.createElement(
        "span",
        {
          key: `${c.targetIdx}-${ci}`,
          className: "inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-900"
        },
        /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "\u2192"),
        /* @__PURE__ */ React.createElement("span", null, c.label ? `${c.label}: ${targetLabel}` : targetLabel)
      );
    })), showLinkPrompt && /* @__PURE__ */ React.createElement("p", { "data-kcm-link-prompt": bi, className: "text-xs italic text-slate-700 leading-snug" }, conns.length > 0 ? _kcmT(t, "concept_map.explain_cross_link_prompt", "Explain in your own words how this branch connects to the central idea and linked branches.") : _kcmT(t, "concept_map.explain_link_prompt", "Explain in your own words how this branch connects to the central idea.")), showConfToggle && /* @__PURE__ */ React.createElement(
      "label",
      {
        "data-kcm-confidence-toggle": bi,
        "data-help-key": "concept_map_confidence_check",
        className: "min-h-11 inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer select-none"
      },
      /* @__PURE__ */ React.createElement(
        "input",
        {
          type: "checkbox",
          checked: confidentBranches.has(bi),
          onChange: () => toggleConfidentBranch(bi),
          className: "h-4 w-4 rounded border-indigo-400 text-indigo-700 focus-visible:ring-2 focus-visible:ring-indigo-600"
        }
      ),
      /* @__PURE__ */ React.createElement("span", null, _kcmT(t, "concept_map.got_it", "Got it \u2014 I recalled this"))
    ));
  };
  const renderBranchCardContent = (b, bi, accent) => {
    const isRevealed = !studyMode || revealedBranches.has(bi);
    const conns = branchConnections[bi] || [];
    if (isRevealed) {
      return /* @__PURE__ */ React.createElement("div", { className: "rounded-2xl overflow-hidden" }, typeof BranchItem === "function" ? /* @__PURE__ */ React.createElement(BranchItem, { branch: b, bIdx: bi }) : null, renderBranchFooter(bi, conns, true));
    }
    const items = _kcmBranchItems(b);
    const detailCount = items.length;
    const bTitle = _kcmBranchTitle(b);
    const isReverseTitleMode = recallMode === "titles";
    return /* @__PURE__ */ React.createElement(
      "div",
      {
        "data-kcm-masked-branch": bi,
        "data-kcm-recall-mode": recallMode,
        className: "rounded-2xl border-2 bg-white p-4 shadow-sm text-start space-y-2.5",
        style: { borderColor: accent.border }
      },
      isReverseTitleMode ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "font-bold text-sm text-indigo-900 pe-6" }, _kcmT(t, "concept_map.hidden_branch_title", "Identify this branch")), detailCount > 0 ? /* @__PURE__ */ React.createElement("ul", { className: "list-disc ps-4 space-y-1 text-xs text-slate-700" }, items.slice(0, 4).map((it, ii) => {
        const txt = _kcmSafeText(it).trim();
        return txt ? /* @__PURE__ */ React.createElement("li", { key: ii }, txt) : null;
      }), detailCount > 4 && /* @__PURE__ */ React.createElement("li", { className: "italic text-slate-600" }, `+${detailCount - 4} ${_kcmT(t, "concept_map.more_clues", "more clues")}`)) : /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-700" }, _kcmT(t, "concept_map.recall_title_hint", "Recall which main branch belongs here."))) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "font-bold text-sm text-slate-800 pe-6" }, bTitle || `${branchWord} ${bi + 1}`), detailCount > 0 && /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-700" }, detailCount, " ", detailsWord), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-700" }, _kcmT(t, "concept_map.recall_prompt_details", "Pause and recall the key ideas before revealing."))),
      /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          "data-kcm-reveal-branch": bi,
          "data-help-key": "concept_map_reveal_branch",
          onClick: () => toggleRevealBranch(bi),
          className: "min-h-11 w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-300 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-900 hover:bg-indigo-100 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
        },
        /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "\u{1F441}"),
        /* @__PURE__ */ React.createElement("span", null, isReverseTitleMode ? _kcmT(t, "concept_map.reveal_title", "Reveal branch title") : _kcmT(t, "concept_map.reveal_details", "Reveal details"))
      ),
      renderBranchFooter(bi, conns, false)
    );
  };
  const getCardStyle = (bi, accent) => {
    const isActive = activeCardIdx === bi || focusedBranch === bi;
    return {
      boxShadow: isActive ? `0 0 0 4px ${accent.ring}` : `0 0 0 0 ${accent.ring}`,
      "--tw-ring-color": accent.border
    };
  };
  return /* @__PURE__ */ React.createElement(
    "div",
    {
      "data-key-concept-map": "true",
      "data-help-key": "concept_map_view",
      role: "group",
      "aria-label": `${_kcmT(t, "a11y.concept_map", "Concept map")}: ${mainStr}`,
      className: "max-w-7xl mx-auto my-8 px-4"
    },
    /* @__PURE__ */ React.createElement("div", { className: "sr-only" }, /* @__PURE__ */ React.createElement("p", null, `${_kcmT(t, "a11y.concept_map", "Concept map")}: ${mainStr}${mainEnStr ? ` (${mainEnStr})` : ""}. ${safeBranches.length} ${_kcmT(t, "a11y.branches", "branches")}.`), /* @__PURE__ */ React.createElement("ol", null, spine.filter((r) => r.type === "branch").map((r, i) => {
      const cleanLabel = (r.label || "").trim();
      const fallbackHeading = `${branchWord} ${i + 1}`;
      const hasDistinctTitle = Boolean(cleanLabel) && cleanLabel.toLowerCase() !== fallbackHeading.toLowerCase();
      return /* @__PURE__ */ React.createElement("li", { key: r.id }, `${branchWord} ${i + 1}${hasDistinctTitle ? `: ${cleanLabel}` : ""}${r.items ? ` (${r.items} ${detailsWord})` : ""}`);
    }))),
    /* @__PURE__ */ React.createElement("style", null, `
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
                    [data-key-concept-map="true"] .alloflow-concept-line-primary {
                        stroke: CanvasText !important;
                    }
                    [data-key-concept-map="true"] .alloflow-concept-bubble {
                        border-color: CanvasText !important;
                    }
                }
                /* With the animation removed, the inline start state (dash offset,
                    opacity 0) would stick and hide every line and dot \u2014 show the end state. */
                @media (prefers-reduced-motion: reduce) {
                    [data-key-concept-map="true"], [data-key-concept-map="true"] * {
                        transition-duration: 0.01ms !important;
                        scroll-behavior: auto !important;
                    }
                    .alloflow-concept-line-primary, .alloflow-concept-endpoint, .alloflow-concept-bubble {
                        animation: none !important;
                        transition: none !important;
                    }
                    .alloflow-concept-line-primary { stroke-dasharray: none !important; stroke-dashoffset: 0 !important; }
                    .alloflow-concept-endpoint { opacity: 1 !important; }
                }
                .reduce-motion .alloflow-concept-line-primary,
                .reduce-motion .alloflow-concept-endpoint,
                .reduce-motion .alloflow-concept-bubble {
                    animation: none !important;
                    transition: none !important;
                }
                .reduce-motion .alloflow-concept-line-primary { stroke-dasharray: none !important; stroke-dashoffset: 0 !important; }
                .reduce-motion .alloflow-concept-endpoint { opacity: 1 !important; }
                @media screen {
                    html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body [data-key-concept-map="true"] {
                        color: var(--allo-rt-fg, #1f2937) !important;
                    }
                    html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body [data-key-concept-map="true"] :where(div, section, article, aside, details, li):is([class*="bg-"], [style*="background"]):not(.alloflow-concept-bubble):not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]) {
                        background-color: var(--allo-rt-surface, #faf5eb) !important;
                        background-image: none !important;
                        color: var(--allo-rt-fg, #1f2937) !important;
                        border-color: var(--allo-rt-border, #cbd5e1) !important;
                    }
                    html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body [data-key-concept-map="true"] :where(h1, h2, h3, h4, p, span, label, li, strong, summary):not(.alloflow-concept-bubble):not(.alloflow-concept-bubble *):not(.text-white) {
                        color: var(--allo-rt-fg, #1f2937) !important;
                    }
                    html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body [data-key-concept-map="true"] :where(button:not(.alloflow-concept-bubble):not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]), input:not([type="checkbox"]):not([type="radio"]), select, textarea) {
                        background-color: var(--allo-rt-control, var(--allo-rt-surface-raised, #fffdf8)) !important;
                        color: var(--allo-rt-fg, #1f2937) !important;
                        border-color: var(--allo-rt-border, #94a3b8) !important;
                    }
                    html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body [data-key-concept-map="true"] button:is([class*="bg-indigo-6"], [class*="bg-indigo-7"]) {
                        background-color: #3730a3 !important;
                        color: #ffffff !important;
                        border-color: #312e81 !important;
                    }
                    html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body [data-key-concept-map="true"] .alloflow-concept-bubble,
                    html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body [data-key-concept-map="true"] .alloflow-concept-bubble * {
                        color: #ffffff !important;
                    }
                    :is(html.dark body, html.theme-dark body, html[data-reading-theme="dark"] body, html body.dark, html body.theme-dark, html body[data-reading-theme="dark"], html body .dark, html body .theme-dark, html body [data-reading-theme="dark"]) [data-key-concept-map="true"]:not(:where(.allo-rt-light *)) {
                        color: #f1f5f9 !important;
                    }
                    :is(html.dark body, html.theme-dark body, html[data-reading-theme="dark"] body, html body.dark, html body.theme-dark, html body[data-reading-theme="dark"], html body .dark, html body .theme-dark, html body [data-reading-theme="dark"]) [data-key-concept-map="true"]:not(:where(.allo-rt-light *)) :where(div, section, article, aside, details, li):is([class*="bg-"], [style*="background"]):not(.alloflow-concept-bubble):not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]) {
                        background-color: #1e293b !important;
                        background-image: none !important;
                        color: #f1f5f9 !important;
                        border-color: #475569 !important;
                    }
                    :is(html.dark body, html.theme-dark body, html[data-reading-theme="dark"] body, html body.dark, html body.theme-dark, html body[data-reading-theme="dark"], html body .dark, html body .theme-dark, html body [data-reading-theme="dark"]) [data-key-concept-map="true"]:not(:where(.allo-rt-light *)) :where(h1, h2, h3, h4, p, span, label, li, strong, summary):not(.alloflow-concept-bubble):not(.alloflow-concept-bubble *) {
                        color: #f1f5f9 !important;
                    }
                    :is(html.dark body, html.theme-dark body, html[data-reading-theme="dark"] body, html body.dark, html body.theme-dark, html body[data-reading-theme="dark"], html body .dark, html body .theme-dark, html body [data-reading-theme="dark"]) [data-key-concept-map="true"]:not(:where(.allo-rt-light *)) :where(button:not(.alloflow-concept-bubble):not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]), input:not([type="checkbox"]):not([type="radio"]), select, textarea) {
                        background-color: #0f172a !important;
                        color: #f8fafc !important;
                        border-color: #64748b !important;
                    }
                    :is(html.dark body, html.theme-dark body, html[data-reading-theme="dark"] body, html body.dark, html body.theme-dark, html body[data-reading-theme="dark"], html body .dark, html body .theme-dark, html body [data-reading-theme="dark"]) [data-key-concept-map="true"]:not(:where(.allo-rt-light *)) .alloflow-concept-bubble,
                    :is(html.dark body, html.theme-dark body, html[data-reading-theme="dark"] body, html body.dark, html body.theme-dark, html body[data-reading-theme="dark"], html body .dark, html body .theme-dark, html body [data-reading-theme="dark"]) [data-key-concept-map="true"]:not(:where(.allo-rt-light *)) .alloflow-concept-bubble * {
                        background-color: #312e81 !important;
                        color: #ffffff !important;
                        border-color: #818cf8 !important;
                    }
                    :is(html.theme-contrast body, html[data-reading-theme="highContrast"] body, html body.theme-contrast, html body[data-reading-theme="highContrast"], html body .theme-contrast, html body [data-reading-theme="highContrast"]) [data-key-concept-map="true"]:not(:where(.allo-rt-light *)) {
                        background-color: #000000 !important;
                        color: #ffffff !important;
                    }
                    :is(html.theme-contrast body, html[data-reading-theme="highContrast"] body, html body.theme-contrast, html body[data-reading-theme="highContrast"], html body .theme-contrast, html body [data-reading-theme="highContrast"]) [data-key-concept-map="true"]:not(:where(.allo-rt-light *)) :where(div, section, article, aside, details, li, .alloflow-concept-bubble):is([class*="bg-"], [style*="background"], .alloflow-concept-bubble) {
                        background-color: #000000 !important;
                        background-image: none !important;
                        color: #ffffff !important;
                        border: 2px solid #ffff00 !important;
                    }
                    :is(html.theme-contrast body, html[data-reading-theme="highContrast"] body, html body.theme-contrast, html body[data-reading-theme="highContrast"], html body .theme-contrast, html body [data-reading-theme="highContrast"]) [data-key-concept-map="true"]:not(:where(.allo-rt-light *)) :where(h1, h2, h3, h4, p, span, label, li, strong, summary) {
                        color: #ffffff !important;
                    }
                    :is(html.theme-contrast body, html[data-reading-theme="highContrast"] body, html body.theme-contrast, html body[data-reading-theme="highContrast"], html body .theme-contrast, html body [data-reading-theme="highContrast"]) [data-key-concept-map="true"]:not(:where(.allo-rt-light *)) :where(button, input:not([type="checkbox"]):not([type="radio"]), select, textarea) {
                        background-color: #000000 !important;
                        color: #ffff00 !important;
                        border: 2px solid #ffff00 !important;
                    }
                    :is(html.theme-contrast body, html[data-reading-theme="highContrast"] body, html body.theme-contrast, html body[data-reading-theme="highContrast"], html body .theme-contrast, html body [data-reading-theme="highContrast"]) [data-key-concept-map="true"]:not(:where(.allo-rt-light *)) :focus-visible {
                        outline: 3px solid #ffff00 !important;
                        outline-offset: 2px !important;
                    :is(html.dark body, html.theme-dark body, html[data-reading-theme="dark"] body, html body.dark, html body.theme-dark, html body[data-reading-theme="dark"]) [data-key-concept-map="true"]:not(:where(.allo-rt-light *)) button:is(:disabled,[aria-disabled="true"]) { background-color: #1e293b !important; color: #cbd5e1 !important; border: 2px dashed #64748b !important; opacity: 1 !important; cursor: not-allowed !important; }
                    :is(html.theme-contrast body, html[data-reading-theme="highContrast"] body, html body.theme-contrast, html body[data-reading-theme="highContrast"], html body .theme-contrast, html body [data-reading-theme="highContrast"]) [data-key-concept-map="true"]:not(:where(.allo-rt-light *)) button:is(:disabled,[aria-disabled="true"]), :is(html.theme-contrast body, html[data-reading-theme="highContrast"] body, html body.theme-contrast, html body[data-reading-theme="highContrast"], html body .theme-contrast, html body [data-reading-theme="highContrast"]) [data-key-concept-map="true"]:not(:where(.allo-rt-light *)) button:is(:disabled,[aria-disabled="true"]):hover { background-color: #000000 !important; color: #e2e8f0 !important; border: 2px dashed #94a3b8 !important; opacity: 1 !important; cursor: not-allowed !important; }
                }
                [data-kcm-end-neg="3"] { inset-inline-end: -0.75rem; }
                [data-kcm-start-neg="3"] { inset-inline-start: -0.75rem; }
                }
                @media print {
                    .alloflow-concept-line-primary, .alloflow-concept-endpoint, .alloflow-concept-bubble {
                        animation: none !important;
                        stroke-dasharray: none !important;
                        stroke-dashoffset: 0 !important;
                    }
                    .alloflow-concept-endpoint { opacity: 1 !important; }
                    .alloflow-concept-bubble {
                        box-shadow: none !important;
                    }
                }
            `),
    safeBranches.length >= 1 && /* @__PURE__ */ React.createElement("div", { "data-kcm-toolbar": true, className: "no-print mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3 py-2" }, safeBranches.length >= 2 ? /* @__PURE__ */ React.createElement("div", { "data-kcm-focus-group": "true", role: "group", "aria-label": _kcmT(t, "concept_map.focus_branch_aria", "Focus a branch"), onKeyDown: (e) => {
      if (e.defaultPrevented || _kcmIsImeOrModifier(e)) return;
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
      const btns = Array.from(e.currentTarget.querySelectorAll("button:not([disabled])"));
      const cur = btns.indexOf(e.target);
      if (cur < 0 || btns.length < 2) return;
      let rtl = false;
      try {
        rtl = getComputedStyle(e.currentTarget).direction === "rtl";
      } catch (_) {
        rtl = false;
      }
      let next = cur;
      if (e.key === "Home") next = 0;
      else if (e.key === "End") next = btns.length - 1;
      else if (e.key === "ArrowRight" && !rtl || e.key === "ArrowLeft" && rtl) next = (cur + 1) % btns.length;
      else next = (cur - 1 + btns.length) % btns.length;
      e.preventDefault();
      btns[next]?.focus();
    }, className: "flex flex-wrap items-center gap-1.5" }, /* @__PURE__ */ React.createElement("span", { className: "text-xs font-bold text-indigo-900 me-1" }, _kcmT(t, "concept_map.focus_label", "Focus"), ":"), /* @__PURE__ */ React.createElement(
      "button",
      {
        type: "button",
        "data-kcm-focus-all": true,
        "data-help-key": "concept_map_focus_branch",
        "aria-pressed": focusedBranch === null,
        onClick: () => {
          setFocusedBranch(null);
          setLiveAnnouncement(_kcmT(t, "concept_map.announced_focus_all", "Showing all branches"));
        },
        className: `min-h-11 rounded-lg px-3 py-1.5 text-xs font-bold border transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${focusedBranch === null ? "bg-indigo-700 text-white border-indigo-700" : "bg-white text-indigo-800 border-indigo-200 hover:bg-indigo-100"}`
      },
      _kcmT(t, "common.all", "All")
    ), safeBranches.map((b, bi) => {
      const accent = _conceptAccentFor(bi);
      const isActive = focusedBranch === bi;
      const isTitleMasked = studyMode && recallMode === "titles" && !revealedBranches.has(bi);
      const bTitle = isTitleMasked ? "" : _kcmBranchTitle(b);
      const focusAria = bTitle ? `${branchWord} ${bi + 1}: ${bTitle}` : `${branchWord} ${bi + 1}`;
      return /* @__PURE__ */ React.createElement(
        "button",
        {
          key: bi,
          type: "button",
          "data-kcm-focus-branch": bi,
          "data-help-key": "concept_map_focus_branch",
          "aria-pressed": isActive,
          "aria-label": focusAria,
          title: bTitle || `${branchWord} ${bi + 1}`,
          onClick: () => focusBranchByIndex(bi),
          className: "min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg px-2.5 py-1.5 text-xs font-black border-2 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 " + (isActive ? "text-white" : "bg-white text-slate-800 hover:bg-slate-50"),
          style: isActive ? { backgroundColor: accent.badge, borderColor: accent.badge } : { borderColor: accent.border }
        },
        bi + 1
      );
    })) : /* @__PURE__ */ React.createElement("div", null), /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap items-center gap-2" }, /* @__PURE__ */ React.createElement(
      "button",
      {
        type: "button",
        "data-kcm-study-toggle": true,
        "data-help-key": "concept_map_self_test",
        "aria-pressed": studyMode,
        onClick: () => {
          setStudyMode((prev) => {
            const next = !prev;
            if (next) {
              setRevealedBranches(/* @__PURE__ */ new Set());
              setConfidentBranches(/* @__PURE__ */ new Set());
              setLiveAnnouncement(_kcmT(t, "concept_map.announced_study_on", "Self-test mode on"));
            } else {
              setLiveAnnouncement(_kcmT(t, "concept_map.announced_study_off", "Self-test mode off"));
            }
            return next;
          });
        },
        className: `min-h-11 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold border transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${studyMode ? "bg-indigo-700 text-white border-indigo-700" : "bg-white text-indigo-800 border-indigo-300 hover:bg-indigo-100"}`
      },
      /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, studyMode ? "\u2713" : "\u{1F9E0}"),
      /* @__PURE__ */ React.createElement("span", null, studyMode ? _kcmT(t, "concept_map.exit_self_test", "Exit self-test") : _kcmT(t, "concept_map.self_test", "Self-test"))
    ), studyMode && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(
      "span",
      {
        "data-kcm-study-progress": true,
        role: "status",
        "aria-live": "polite",
        className: "inline-flex min-h-9 items-center rounded-full border border-indigo-200 bg-white px-2.5 py-1 text-xs font-bold text-indigo-900"
      },
      `${revealedBranches.size}/${safeBranches.length} ${_kcmT(t, "concept_map.revealed_short", "revealed")}`
    ), /* @__PURE__ */ React.createElement(
      "select",
      {
        "data-kcm-recall-mode": true,
        "data-help-key": "concept_map_recall_mode",
        "aria-label": _kcmT(t, "concept_map.recall_mode_aria", "Self-test recall mode"),
        value: recallMode,
        onChange: (e) => {
          const mode = e.target.value === "titles" ? "titles" : "details";
          setRecallMode(mode);
          setRevealedBranches(/* @__PURE__ */ new Set());
          setConfidentBranches(/* @__PURE__ */ new Set());
          setLiveAnnouncement(
            mode === "titles" ? _kcmT(t, "concept_map.recall_titles", "Recall branch titles") : _kcmT(t, "concept_map.recall_details", "Recall details")
          );
        },
        className: "min-h-11 rounded-lg border border-indigo-300 bg-white px-2.5 py-1.5 text-xs font-bold text-indigo-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
      },
      /* @__PURE__ */ React.createElement("option", { value: "details" }, _kcmT(t, "concept_map.recall_details", "Recall details")),
      /* @__PURE__ */ React.createElement("option", { value: "titles" }, _kcmT(t, "concept_map.recall_titles", "Recall branch titles"))
    ), /* @__PURE__ */ React.createElement(
      "button",
      {
        type: "button",
        "data-kcm-reveal-all": true,
        "data-help-key": "concept_map_reveal_all",
        onClick: () => {
          const nextRevealed = allRevealed ? /* @__PURE__ */ new Set() : new Set(safeBranches.map((_, bi) => bi));
          setRevealedBranches(nextRevealed);
          setLiveAnnouncement(
            allRevealed ? _kcmT(t, "concept_map.hide_all", "Hide all") : _kcmT(t, "concept_map.reveal_all", "Reveal all")
          );
        },
        className: "min-h-11 inline-flex items-center gap-1 rounded-lg border border-indigo-300 bg-white px-3 py-1.5 text-xs font-bold text-indigo-800 hover:bg-indigo-100 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
      },
      allRevealed ? _kcmT(t, "concept_map.hide_all", "Hide all") : `${_kcmT(t, "concept_map.reveal_all", "Reveal all")} (${revealedBranches.size}/${safeBranches.length})`
    ), /* @__PURE__ */ React.createElement(
      "span",
      {
        "data-kcm-confidence-count": true,
        className: `inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold border ${allConfident ? "bg-emerald-700 text-white border-emerald-700" : "bg-white text-slate-800 border-indigo-200"}`
      },
      allConfident ? `\u2713 ${_kcmT(t, "concept_map.all_confident", "All branches recalled!")}` : `${confidentBranches.size}/${safeBranches.length} ${_kcmT(t, "concept_map.confident_progress", "Confident")}`
    )))),
    /* @__PURE__ */ React.createElement(
      "div",
      {
        ref: containerRef,
        className: "relative my-4 flex flex-col md:flex-row items-stretch justify-center"
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "hidden md:block absolute inset-0 pointer-events-none",
          "aria-hidden": "true",
          style: {
            zIndex: 0,
            background: "radial-gradient(ellipse 55% 65% at 50% 50%, rgba(165,180,252,0.18) 0%, rgba(199,210,254,0.08) 35%, transparent 70%)"
          }
        }
      ),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "md:hidden absolute inset-y-0 left-1/2 -translate-x-1/2 w-[3px] rounded-full pointer-events-none",
          "aria-hidden": "true",
          style: {
            zIndex: 2,
            background: "linear-gradient(to bottom, transparent 0%, rgba(129,140,248,0.55) 10%, rgba(129,140,248,0.55) 90%, transparent 100%)"
          }
        }
      ),
      /* @__PURE__ */ React.createElement(
        "svg",
        {
          className: "hidden md:block absolute inset-0 pointer-events-none",
          style: { zIndex: 5, overflow: "visible" },
          width: dims.w || "100%",
          height: dims.h || "100%",
          viewBox: `0 0 ${dims.w || 1} ${dims.h || 1}`,
          "aria-hidden": "true"
        },
        /* @__PURE__ */ React.createElement("defs", null, lines.map((l) => /* @__PURE__ */ React.createElement(
          "linearGradient",
          {
            key: l.key,
            id: `alloflow-concept-line-${uid}-${l.key}`,
            gradientUnits: "userSpaceOnUse",
            x1: Math.min(l.bubbleX, l.cardX),
            y1: 0,
            x2: Math.max(l.bubbleX, l.cardX),
            y2: 0
          },
          /* @__PURE__ */ React.createElement("stop", { offset: "0%", stopColor: "#6366f1", stopOpacity: "0.9" }),
          /* @__PURE__ */ React.createElement("stop", { offset: "100%", stopColor: "#a5b4fc", stopOpacity: "0.55" })
        )), /* @__PURE__ */ React.createElement("filter", { id: `alloflow-concept-line-glow-${uid}`, filterUnits: "userSpaceOnUse", x: 0, y: 0, width: dims.w || 1, height: dims.h || 1 }, /* @__PURE__ */ React.createElement("feGaussianBlur", { stdDeviation: "1.5" }))),
        lines.map((l) => {
          const dimmed = focusedBranch !== null && focusedBranch !== l.branchIdx;
          const highlighted = focusedBranch !== null && focusedBranch === l.branchIdx;
          return /* @__PURE__ */ React.createElement("g", { key: l.key, style: { opacity: dimmed ? 0.16 : 1, transition: "opacity 180ms ease" } }, /* @__PURE__ */ React.createElement("path", { d: l.d, fill: "none", stroke: "#c7d2fe", strokeWidth: highlighted ? 8 : 6, strokeLinecap: "round", opacity: 0.35, filter: `url(#alloflow-concept-line-glow-${uid})` }), /* @__PURE__ */ React.createElement(
            "path",
            {
              d: l.d,
              fill: "none",
              stroke: `url(#alloflow-concept-line-${uid}-${l.key})`,
              strokeWidth: highlighted ? 3.5 : 2.5,
              strokeLinecap: "round",
              className: "alloflow-concept-line-primary",
              style: {
                "--allo-draw-len": String(l.pathLen),
                strokeDasharray: `${l.pathLen} ${l.pathLen}`,
                animation: `alloflow-concept-draw 0.9s ease-out ${l.delayMs}ms forwards`,
                strokeDashoffset: l.pathLen
              }
            }
          ), /* @__PURE__ */ React.createElement(
            "circle",
            {
              cx: l.cardX,
              cy: l.cardY,
              r: 5,
              fill: l.accent.border,
              stroke: "#ffffff",
              strokeWidth: 2,
              className: "alloflow-concept-endpoint",
              style: {
                transformOrigin: `${l.cardX}px ${l.cardY}px`,
                animation: `alloflow-concept-dot-in 0.35s ease-out ${l.delayMs + 800}ms both`,
                opacity: 0
              }
            }
          ), /* @__PURE__ */ React.createElement(
            "circle",
            {
              cx: l.bubbleX,
              cy: l.bubbleY,
              r: 3,
              fill: "#ffffff",
              opacity: 0.85,
              className: "alloflow-concept-endpoint",
              style: {
                transformOrigin: `${l.bubbleX}px ${l.bubbleY}px`,
                animation: `alloflow-concept-dot-in 0.3s ease-out ${l.delayMs}ms both`,
                opacity: 0
              }
            }
          ));
        })
      ),
      /* @__PURE__ */ React.createElement("div", { className: "flex-1 flex flex-col justify-between gap-8 py-4 z-10" }, left.map((b, i) => {
        const a = _conceptAccentFor(i);
        const dimmed = focusedBranch !== null && focusedBranch !== i;
        const isTitleMasked = studyMode && recallMode === "titles" && !revealedBranches.has(i);
        const bTitle = isTitleMasked ? "" : _kcmBranchTitle(b);
        return /* @__PURE__ */ React.createElement(
          "div",
          {
            key: i,
            ref: (el) => {
              leftRefs.current[i] = el;
            },
            className: `flex items-center justify-end group w-full transition-opacity motion-reduce:transition-none ${dimmed ? "opacity-60" : "opacity-100"}`
          },
          /* @__PURE__ */ React.createElement(
            "div",
            {
              ref: (el) => {
                cardFocusRefs.current[i] = el;
              },
              tabIndex: 0,
              role: "group",
              "aria-label": bTitle ? `${branchWord} ${i + 1}: ${bTitle}` : `${branchWord} ${i + 1}`,
              className: "w-full max-w-xs relative rounded-2xl transition-all motion-reduce:transition-none duration-200 hover:scale-[1.02] motion-reduce:hover:scale-100 focus-visible:outline-none focus-visible:ring-4",
              style: getCardStyle(i, a),
              onClick: (e) => {
                if (dimmed && e.target === e.currentTarget) focusBranchByIndex(i);
              },
              onKeyDown: (e) => handleCardKeyDown(e, i),
              onMouseEnter: () => setActiveCardIdx(i),
              onMouseLeave: (e) => {
                if (typeof document !== "undefined" && document.activeElement && (e.currentTarget === document.activeElement || e.currentTarget.contains(document.activeElement))) return;
                setActiveCardIdx((prev) => prev === i ? null : prev);
              },
              onFocus: () => setActiveCardIdx(i),
              onBlur: (e) => {
                if (e.relatedTarget && e.currentTarget.contains(e.relatedTarget)) return;
                setActiveCardIdx((prev) => prev === i ? null : prev);
              }
            },
            /* @__PURE__ */ React.createElement(
              "div",
              {
                "data-kcm-end-neg": "3",
                className: "absolute -top-3 -end-3 w-9 h-9 rounded-full text-white text-sm font-black flex items-center justify-center shadow-lg border-[3px] border-white z-20",
                style: { backgroundColor: a.badge },
                "aria-hidden": "true"
              },
              i + 1
            ),
            renderBranchCardContent(b, i, a)
          )
        );
      })),
      /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-center px-8 md:px-16 z-20 my-4 md:my-0 shrink-0" }, /* @__PURE__ */ React.createElement(
        "div",
        {
          ref: centerRef,
          "aria-hidden": "true",
          className: "alloflow-concept-bubble relative min-w-52 min-h-52 max-w-[16rem] p-3 rounded-full flex flex-col items-center justify-center text-center border-[6px] border-white transition-transform motion-reduce:transition-none duration-500 hover:scale-105 motion-reduce:hover:scale-100",
          style: {
            background: "radial-gradient(circle at 30% 30%, #4f46e5 0%, #4338ca 50%, #312e81 100%)",
            boxShadow: "0 0 50px rgba(99,102,241,0.45), 0 10px 30px rgba(67,56,202,0.25), inset 0 -10px 30px rgba(30,27,75,0.25)",
            animation: "alloflow-concept-breathe 4.2s ease-in-out infinite"
          }
        },
        /* @__PURE__ */ React.createElement("h3", { className: "font-black text-white text-base leading-tight relative z-10 drop-shadow-lg line-clamp-4 px-3" }, mainStr),
        mainEnStr && /* @__PURE__ */ React.createElement("p", { className: "text-xs text-white mt-1.5 relative z-10 font-bold line-clamp-1 px-3" }, "(", mainEnStr, ")")
      )),
      /* @__PURE__ */ React.createElement("div", { className: "flex-1 flex flex-col justify-between gap-8 py-4 z-10" }, right.map((b, i) => {
        const idx = i + mid;
        const a = _conceptAccentFor(idx);
        const dimmed = focusedBranch !== null && focusedBranch !== idx;
        const isTitleMasked = studyMode && recallMode === "titles" && !revealedBranches.has(idx);
        const bTitle = isTitleMasked ? "" : _kcmBranchTitle(b);
        return /* @__PURE__ */ React.createElement(
          "div",
          {
            key: idx,
            ref: (el) => {
              rightRefs.current[i] = el;
            },
            className: `flex items-center justify-start group w-full transition-opacity motion-reduce:transition-none ${dimmed ? "opacity-60" : "opacity-100"}`
          },
          /* @__PURE__ */ React.createElement(
            "div",
            {
              ref: (el) => {
                cardFocusRefs.current[idx] = el;
              },
              tabIndex: 0,
              role: "group",
              "aria-label": bTitle ? `${branchWord} ${idx + 1}: ${bTitle}` : `${branchWord} ${idx + 1}`,
              className: "w-full max-w-xs relative rounded-2xl transition-all motion-reduce:transition-none duration-200 hover:scale-[1.02] motion-reduce:hover:scale-100 focus-visible:outline-none focus-visible:ring-4",
              style: getCardStyle(idx, a),
              onClick: (e) => {
                if (dimmed && e.target === e.currentTarget) focusBranchByIndex(idx);
              },
              onKeyDown: (e) => handleCardKeyDown(e, idx),
              onMouseEnter: () => setActiveCardIdx(idx),
              onMouseLeave: (e) => {
                if (typeof document !== "undefined" && document.activeElement && (e.currentTarget === document.activeElement || e.currentTarget.contains(document.activeElement))) return;
                setActiveCardIdx((prev) => prev === idx ? null : prev);
              },
              onFocus: () => setActiveCardIdx(idx),
              onBlur: (e) => {
                if (e.relatedTarget && e.currentTarget.contains(e.relatedTarget)) return;
                setActiveCardIdx((prev) => prev === idx ? null : prev);
              }
            },
            /* @__PURE__ */ React.createElement(
              "div",
              {
                "data-kcm-start-neg": "3",
                className: "absolute -top-3 -start-3 w-9 h-9 rounded-full text-white text-sm font-black flex items-center justify-center shadow-lg border-[3px] border-white z-20",
                style: { backgroundColor: a.badge },
                "aria-hidden": "true"
              },
              idx + 1
            ),
            renderBranchCardContent(b, idx, a)
          )
        );
      }))
    ),
    safeBranches.length > 0 && /* @__PURE__ */ React.createElement(
      "details",
      {
        "data-kcm-outline-drawer": true,
        "data-help-key": "concept_map_linear_outline",
        onKeyDown: (e) => {
          if (e.key !== "Escape" || e.defaultPrevented || !e.currentTarget.open || _kcmIsImeOrModifier(e)) return;
          e.preventDefault();
          e.stopPropagation();
          e.currentTarget.open = false;
          e.currentTarget.querySelector(":scope > summary")?.focus({ preventScroll: true });
        },
        className: "mt-4 rounded-xl border border-slate-200 bg-white/95 px-4 py-2.5 text-start shadow-sm"
      },
      /* @__PURE__ */ React.createElement("summary", { className: "min-h-11 flex items-center justify-between gap-2 cursor-pointer text-xs font-bold text-indigo-900 select-none" }, /* @__PURE__ */ React.createElement("span", null, _kcmT(t, "concept_map.linear_outline_toggle", "Linear outline & connections")), /* @__PURE__ */ React.createElement("span", { className: "text-slate-600 font-semibold" }, `${safeBranches.length} ${_kcmT(t, "a11y.branches", "branches")}${allCrossLinks.length ? ` \u2022 ${allCrossLinks.length} ${_kcmT(t, "concept_map.connections_count_label", "links")}` : ""}`)),
      /* @__PURE__ */ React.createElement("div", { className: "mt-3 pt-3 border-t border-slate-200 space-y-3 text-xs text-slate-800" }, /* @__PURE__ */ React.createElement("p", { className: "font-bold text-indigo-950" }, `${_kcmT(t, "concept_map.central_idea_label", "Central idea")}: ${mainStr}${mainEnStr ? ` (${mainEnStr})` : ""}`), /* @__PURE__ */ React.createElement("ol", { className: "space-y-2 list-decimal ps-5" }, spine.filter((r) => r.type === "branch").map((r, si) => {
        const bi = r.branchIdx >= 0 ? r.branchIdx : si;
        const b = safeBranches[bi];
        const isRevealed = !studyMode || revealedBranches.has(bi);
        const hideTitle = studyMode && recallMode === "titles" && !isRevealed;
        const hideDetails = studyMode && recallMode === "details" && !isRevealed;
        const bTitle = hideTitle ? _kcmT(t, "concept_map.hidden_branch_title", "Identify this branch") : _kcmBranchTitle(b) || `${branchWord} ${bi + 1}`;
        const items = _kcmBranchItems(b);
        return /* @__PURE__ */ React.createElement("li", { key: r.id, className: "space-y-1" }, /* @__PURE__ */ React.createElement("span", { className: "font-bold text-slate-900" }, bTitle), hideDetails ? /* @__PURE__ */ React.createElement("p", { className: "italic text-slate-600" }, _kcmT(t, "concept_map.details_hidden_self_test", "Details hidden while self-test is active.")) : items.length > 0 && /* @__PURE__ */ React.createElement("ul", { className: "list-disc ps-4 space-y-0.5 text-slate-700" }, items.map((it, ii) => {
          const txt = _kcmSafeText(it).trim();
          return txt ? /* @__PURE__ */ React.createElement("li", { key: ii }, txt) : null;
        })));
      })), allCrossLinks.length > 0 && !(studyMode && !allRevealed && recallMode === "titles") && /* @__PURE__ */ React.createElement("div", { className: "pt-2 border-t border-slate-200 space-y-1" }, /* @__PURE__ */ React.createElement("p", { className: "font-bold text-indigo-900" }, _kcmT(t, "concept_map.cross_links_heading", "Cross-branch connections")), /* @__PURE__ */ React.createElement("ul", { className: "list-disc ps-4 space-y-0.5 text-slate-700" }, allCrossLinks.map((lnk, li) => /* @__PURE__ */ React.createElement("li", { key: li }, `${lnk.fromTitle || `${branchWord} ${lnk.fromIdx + 1}`} \u2192 ${lnk.label ? `${lnk.label}: ` : ""}${lnk.toTitle || `${branchWord} ${lnk.toIdx + 1}`}`)))))
    ),
    /* @__PURE__ */ React.createElement("div", { role: "status", "aria-live": "polite", "aria-atomic": "true", className: "sr-only" }, liveAnnouncement)
  );
});
if (typeof window !== "undefined") {
  window.AlloModules = window.AlloModules || {};
  window.AlloModules.KeyConceptMapView = KeyConceptMapView;
}
window.AlloModules = window.AlloModules || {};
window.AlloModules.KeyConceptMapView = (typeof KeyConceptMapView !== 'undefined') ? KeyConceptMapView : null;
window.AlloModules.KeyConceptMapModule = true;
console.log('[KeyConceptMapModule] KeyConceptMapView registered');
})();
