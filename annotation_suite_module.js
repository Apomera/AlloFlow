(function() {
'use strict';
if (typeof window === 'undefined') return;
if (window.AlloModules && window.AlloModules.AnnotationSuiteModule) { console.log('[CDN] AnnotationSuiteModule already loaded, skipping'); return; }
var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var require_stdin = __commonJS({
  "<stdin>"(exports, module) {
    (function(root, factory) {
      var api = factory();
      if (typeof module === "object" && module && module.exports) module.exports = api;
      if (root && (typeof root === "object" || typeof root === "function")) {
        try {
          root.AlloFlowAnnotationInquiryBridge = api;
        } catch (_) {
        }
      }
    })(typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : typeof self !== "undefined" ? self : null, function() {
      "use strict";
      var VERSION = "1.0.0";
      var hasOwn = Object.prototype.hasOwnProperty;
      var STANCES = Object.freeze(["supports", "complicates", "context", "language", "question"]);
      var COLORS = Object.freeze({ supports: "green", complicates: "pink", context: "blue", language: "yellow", question: "blue" });
      function safeStr(value) {
        if (value == null || typeof value === "symbol") return "";
        if (typeof value === "string") return value;
        if (typeof value === "number") return Number.isFinite(value) ? String(value) : "";
        if (typeof value === "boolean") return String(value);
        return "";
      }
      function safeNum(value) {
        if (typeof value === "number") return value;
        if (typeof value === "string" && value.trim() !== "") return Number(value);
        return NaN;
      }
      function clip(value, limit) {
        return safeStr(value).replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim().slice(0, limit || 500);
      }
      function safeUrl(value, limit) {
        var maxLen = limit || 500;
        var cleaned = clip(value, maxLen);
        if (!cleaned || /[\s"'<>\\]/.test(cleaned) || typeof URL !== "function") return "";
        try {
          var parsed = new URL(cleaned);
          if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
          if (parsed.username || parsed.password) return "";
          if (/[\s"'<>\\]/.test(parsed.href)) return "";
          return parsed.href.slice(0, maxLen);
        } catch (_) {
          return "";
        }
      }
      function redact(value) {
        return clip(value, 1800).replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[email omitted]").replace(/\b\d{3}-\d{2}-\d{4}\b/g, "[identifier omitted]").replace(/(?:\+?1[-.\s]?)?(?:\(\d{3}\)[-.\s]?|\b\d{3}[-.\s])\d{3}[-.\s]\d{4}\b/g, "[phone omitted]").replace(/\b[ACGTUN]{40,}\b/gi, "[nucleic-acid sequence omitted]").replace(/\b[ACDEFGHIKLMNPQRSTVWY]{40,}\b/gi, "[protein sequence omitted]");
      }
      function stableId(value) {
        var input = clip(value, 500).toLowerCase();
        var hash = 2166136261;
        for (var i = 0; i < input.length; i++) {
          hash ^= input.charCodeAt(i);
          hash = Math.imul(hash, 16777619);
        }
        return (hash >>> 0).toString(16).padStart(8, "0");
      }
      function createHandoff(input) {
        input = input && typeof input === "object" ? input : {};
        var source = input.source && typeof input.source === "object" ? input.source : {};
        var excerpts = (Array.isArray(input.excerpts) ? input.excerpts : []).slice(0, 10).map(function(row, index) {
          var rawIdx = safeNum(row && row.sentenceIndex);
          var sentenceIndex = Number.isFinite(rawIdx) && rawIdx >= 1 ? Math.min(1e6, Math.floor(rawIdx)) : index + 1;
          return { excerptId: "excerpt-" + (index + 1), sentenceIndex, excerpt: redact(row && row.excerpt).slice(0, 360) };
        }).filter(function(row) {
          return !!row.excerpt;
        });
        if (!excerpts.length) return { ok: false, reason: "At least one bounded concordance excerpt is required." };
        var stableUrl = safeUrl(source.stableUrl, 500);
        var sourceRecordId = clip(input.sourceRecordId, 180) || "text-" + stableId([clip(source.title, 180), clip(source.creator, 180), clip(source.edition, 220), stableUrl].join("|"));
        var queryTerm = redact(input.queryTerm).slice(0, 80);
        return { ok: true, handoff: {
          schemaVersion: 1,
          bridgeVersion: VERSION,
          handoffId: "annotation-handoff-" + stableId(sourceRecordId + "|" + queryTerm + "|" + excerpts.map(function(row) {
            return row.excerpt;
          }).join("|")),
          sourceRecordId,
          queryTerm,
          source: { title: redact(source.title).slice(0, 180), creator: redact(source.creator).slice(0, 180), edition: redact(source.edition).slice(0, 220), stableUrl, context: redact(source.context).slice(0, 1200) },
          excerpts,
          createdAt: clip(input.createdAt, 80) || (/* @__PURE__ */ new Date()).toISOString()
        } };
      }
      function createAnnotation(handoff, input) {
        input = input && typeof input === "object" ? input : {};
        if (!handoff || typeof handoff !== "object" || !Array.isArray(handoff.excerpts) || typeof handoff.handoffId !== "string" || !handoff.handoffId) {
          return { ok: false, reason: "A valid inquiry handoff is required." };
        }
        var excerptId = clip(input.excerptId, 80);
        if (!excerptId) return { ok: false, reason: "Choose a current excerpt." };
        var target = handoff.excerpts.find(function(row) {
          return row && row.excerptId === excerptId;
        });
        if (!target) return { ok: false, reason: "Choose a current excerpt." };
        var stance = typeof input.stance === "string" && STANCES.indexOf(input.stance) !== -1 ? input.stance : "language";
        var note = redact(input.note).slice(0, 900);
        if (note.length < 12) return { ok: false, reason: "Write an annotation of at least 12 characters." };
        var createdAt = clip(input.createdAt, 80) || (/* @__PURE__ */ new Date()).toISOString();
        return { ok: true, annotation: {
          id: clip(input.id, 120) || "inquiry-note-" + stableId(handoff.handoffId + "|" + excerptId + "|" + stance + "|" + note + "|" + createdAt),
          kind: "note",
          type: "inquiry",
          x: 32,
          y: 64 + handoff.excerpts.indexOf(target) * 76,
          content: note,
          color: hasOwn.call(COLORS, stance) ? COLORS[stance] : "yellow",
          author: "student",
          authorName: redact(input.authorName).slice(0, 80),
          createdAt,
          inquiryStance: stance,
          inquiryTarget: cloneTarget({ handoffId: handoff.handoffId, sourceRecordId: handoff.sourceRecordId, queryTerm: handoff.queryTerm, excerptId: target.excerptId, sentenceIndex: target.sentenceIndex, excerpt: target.excerpt })
        } };
      }
      function validateAnnotation(handoff, annotation) {
        if (!handoff || typeof handoff !== "object" || typeof handoff.handoffId !== "string" || !handoff.handoffId || !Array.isArray(handoff.excerpts)) return false;
        if (!annotation || typeof annotation !== "object" || annotation.kind !== "note" || !annotation.inquiryTarget || typeof annotation.inquiryTarget !== "object") return false;
        if (typeof annotation.inquiryStance !== "string" || STANCES.indexOf(annotation.inquiryStance) === -1 || typeof annotation.content !== "string" || clip(annotation.content, 900).length < 12) return false;
        var targetExcerptId = annotation.inquiryTarget.excerptId;
        if (typeof targetExcerptId !== "string" || !targetExcerptId) return false;
        return annotation.inquiryTarget.handoffId === handoff.handoffId && handoff.excerpts.some(function(row) {
          return row && row.excerptId === targetExcerptId;
        });
      }
      function cloneTarget(t2) {
        if (!t2 || typeof t2 !== "object") return null;
        var rawIdx = safeNum(t2.sentenceIndex);
        return {
          handoffId: clip(t2.handoffId, 120),
          sourceRecordId: clip(t2.sourceRecordId, 180),
          queryTerm: redact(t2.queryTerm).slice(0, 80),
          excerptId: clip(t2.excerptId, 80),
          sentenceIndex: Number.isFinite(rawIdx) && rawIdx >= 1 ? Math.min(1e6, Math.floor(rawIdx)) : 1,
          excerpt: redact(t2.excerpt).slice(0, 360)
        };
      }
      function summarizeForCapture(handoff, annotations) {
        var valid = (Array.isArray(annotations) ? annotations.slice(0, 200) : []).filter(function(annotation) {
          return validateAnnotation(handoff, annotation);
        }).slice(0, 20);
        var counts = {};
        STANCES.forEach(function(stance) {
          counts[stance] = valid.filter(function(annotation) {
            return annotation.inquiryStance === stance;
          }).length;
        });
        return {
          schemaVersion: 1,
          bridgeVersion: VERSION,
          handoffId: clip(handoff && handoff.handoffId, 120),
          sourceRecordId: clip(handoff && handoff.sourceRecordId, 180),
          queryTerm: redact(handoff && handoff.queryTerm).slice(0, 80),
          annotationCounts: counts,
          annotations: valid.map(function(annotation) {
            return { id: clip(annotation.id, 120), stance: annotation.inquiryStance, note: redact(annotation.content).slice(0, 900), target: cloneTarget(annotation.inquiryTarget) };
          })
        };
      }
      function toAnnotationSuitePayload(handoff, annotations) {
        var baseTitle = redact(handoff && handoff.source && handoff.source.title).slice(0, 180) || "Text Inquiry excerpts";
        var valid = (Array.isArray(annotations) ? annotations.slice(0, 200) : []).filter(function(annotation) {
          return validateAnnotation(handoff, annotation);
        }).slice(0, 20);
        return {
          docTitle: baseTitle + " \u2014 close reading",
          annotations: valid.map(function(annotation, idx) {
            var stance = annotation.inquiryStance;
            var rawX = safeNum(annotation.x);
            var rawY = safeNum(annotation.y);
            return {
              id: clip(annotation.id, 120) || "inquiry-note-" + stableId(String(idx) + "|" + clip(annotation.content, 120)),
              kind: "note",
              type: "inquiry",
              x: Number.isFinite(rawX) ? rawX : 32,
              y: Number.isFinite(rawY) ? rawY : 64 + idx * 76,
              content: redact(annotation.content).slice(0, 900),
              color: hasOwn.call(COLORS, stance) ? COLORS[stance] : "yellow",
              author: "student",
              authorName: redact(annotation.authorName).slice(0, 80),
              createdAt: clip(annotation.createdAt, 80),
              inquiryStance: stance,
              inquiryTarget: cloneTarget(annotation.inquiryTarget)
            };
          })
        };
      }
      return Object.freeze({ version: VERSION, stances: STANCES, createHandoff, createAnnotation, validateAnnotation, summarizeForCapture, toAnnotationSuitePayload });
    });
    var _alloW2PropT = null;
    function tr(key, fallback, params) {
      var fn = (typeof _alloW2PropT === "function" ? _alloW2PropT : null) || (typeof window !== "undefined" && typeof window.__alloT === "function" ? window.__alloT : null);
      var val = null;
      if (fn) {
        try {
          val = params !== void 0 ? fn(key, params) : fn(key);
        } catch (_) {
          val = null;
        }
      }
      var out = typeof val === "string" && val.trim() && val !== key ? val : fallback;
      if (params && typeof params === "object" && typeof out === "string") {
        Object.keys(params).forEach(function(name) {
          out = out.split("{" + name + "}").join(String(params[name]));
        });
      }
      return out;
    }
    let _lastAnnoId = 0;
    function nextAnnotationId() {
      const now = Date.now();
      _lastAnnoId = now > _lastAnnoId ? now : _lastAnnoId + 1;
      return _lastAnnoId;
    }
    const STICKER_ICONS = {
      star: "\u2B50",
      check: "\u2705",
      idea: "\u{1F4A1}",
      love: "\u2764\uFE0F",
      question: "\u2753",
      important: "\u2757",
      fire: "\u{1F525}",
      target: "\u{1F3AF}",
      thumbsup: "\u{1F44D}",
      party: "\u{1F389}",
      rocket: "\u{1F680}",
      flag: "\u{1F6A9}"
    };
    const STICKER_TYPES = [
      "star",
      "check",
      "idea",
      "love",
      "question",
      "important",
      "fire",
      "target",
      "thumbsup",
      "party",
      "rocket",
      "flag"
    ];
    const ANNOTATION_KINDS = ["sticker", "note", "highlight", "voice", "draw"];
    const _ANNO_T_FALLBACKS = {
      "a11y.save_note": "Save and close note",
      "a11y.delete_note": "Delete note",
      "a11y.note_content": "Note text",
      "a11y.note_template": "Note template",
      "a11y.close_voice_note": "Close voice note",
      "a11y.delete_voice_note": "Delete voice note",
      "a11y.cancel_recording": "Cancel recording",
      "a11y.stop_save_recording": "Stop and save recording",
      "a11y.delete_highlight": "Delete highlight",
      "a11y.delete_drawing": "Delete drawing",
      "a11y.clear_all_annotations": "Clear all annotations",
      "placeholders.type_note": "Type a note\u2026",
      "toolbar.stickers_tooltip": "Stickers: click anywhere to place a sticker",
      "toolbar.stickers_label": "Stickers",
      "toolbar.clear_stickers": "Clear all annotations"
    };
    let _hostT = null;
    const _captureHostT = (props) => {
      if (props && typeof props.t === "function") _alloW2PropT = props.t;
      if (props && typeof props.t === "function") _hostT = props.t;
    };
    function t(key, vars) {
      const fn = (typeof _hostT === "function" ? _hostT : null) || (typeof _alloW2PropT === "function" ? _alloW2PropT : null) || (typeof window !== "undefined" && typeof window.__alloT === "function" ? window.__alloT : null);
      let val = null;
      if (fn) {
        try {
          val = vars !== void 0 ? fn(key, vars) : fn(key);
        } catch (_) {
          val = null;
        }
      }
      if (typeof val === "string" && val.trim() && val !== key) return val;
      return Object.prototype.hasOwnProperty.call(_ANNO_T_FALLBACKS, key) ? _ANNO_T_FALLBACKS[key] : key;
    }
    const DRAW_COLORS = {
      red: "#dc2626",
      blue: "#2563eb",
      green: "#16a34a",
      yellow: "#ca8a04",
      black: "#111827"
    };
    const DRAW_COLOR_KEYS = ["red", "blue", "green", "yellow", "black"];
    const DRAW_WIDTHS = [2, 4, 6, 10];
    function safeDrawColor(color) {
      if (typeof color === "string") {
        if (Object.prototype.hasOwnProperty.call(DRAW_COLORS, color)) return DRAW_COLORS[color];
        const trimmed = color.trim();
        if (/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(trimmed)) return trimmed;
      }
      return "#dc2626";
    }
    const DRAW_SHAPES = ["free", "line", "arrow", "rect", "circle", "erase"];
    const DRAW_SHAPE_LABELS = {
      free: "Freehand",
      line: "Line",
      arrow: "Arrow",
      rect: "Rectangle",
      circle: "Circle",
      erase: "Eraser"
    };
    const DRAW_SHAPE_ICONS = {
      free: "\u270F\uFE0F",
      line: "\u2571",
      arrow: "\u279C",
      rect: "\u25AD",
      circle: "\u25CB",
      erase: "\u{1F9FD}"
    };
    const VOICE_MAX_SECONDS = 60;
    const VOICE_MAX_BYTES = 500 * 1024;
    function isSafeVoiceAudio(a) {
      if (!a || typeof a.audioBase64 !== "string" || !a.audioBase64.length || a.audioBase64.length > VOICE_MAX_BYTES) return false;
      if (!/^[A-Za-z0-9+/=]+$/.test(a.audioBase64)) return false;
      const mime = a.mimeType || "audio/webm";
      return typeof mime === "string" && /^audio\/[a-z0-9.+-]+(?:;codecs=[a-z0-9., -]+)?$/i.test(mime);
    }
    (function injectAnnotationSuiteStyles() {
      if (typeof document === "undefined" || !document.head || typeof document.getElementById !== "function" || typeof document.createElement !== "function") return;
      if (document.getElementById("alloflow-anno-suite-styles")) return;
      const s = document.createElement("style");
      s.id = "alloflow-anno-suite-styles";
      s.textContent = '@keyframes alloflow-anno-pulse { 0% { transform: scale(0.6); opacity: 1; } 100% { transform: scale(1.8); opacity: 0; } }\n@keyframes alloflow-undo-flash { 0% { background-color: rgba(99,102,241,0.55); transform: scale(0.94); } 60% { background-color: rgba(99,102,241,0.25); } 100% { background-color: transparent; transform: scale(1); } }\n.alloflow-undo-flash { animation: alloflow-undo-flash 0.45s ease-out; }\n[data-annotation-suite] button,[data-annotation-suite] a,[data-annotation-suite] input,[data-annotation-suite] select,[data-annotation-suite] textarea,[data-annotation-suite] summary,[data-annotation-suite] [role="button"]{touch-action:manipulation;}\n[data-annotation-suite] button:focus-visible,[data-annotation-suite] a:focus-visible,[data-annotation-suite] input:focus-visible,[data-annotation-suite] select:focus-visible,[data-annotation-suite] textarea:focus-visible,[data-annotation-suite] summary:focus-visible,[data-annotation-suite] [role="button"]:focus-visible{outline:2px solid #4f46e5;outline-offset:2px;}\n@media (hover: none){.alloflow-anno-touch-reveal{opacity:0.9 !important;}}\n@media screen {\n  /* Wave 26A: Annotation Suite full Reading-Theme (tinted/dim), Dark & High-Contrast parity */\n  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) :where([data-anno-sidebar="true"],[data-anno-search-bar="true"],[data-allo-note-expanded="true"],[data-allo-voice-expanded="true"],[data-allo-recording="true"]){background-color:var(--allo-rt-surface-raised,#fffaf5) !important;border-color:var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}\n  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) :where([data-anno-sidebar-header="true"],[data-anno-kind-filters="true"],[data-anno-study-drawer="true"],[data-allo-note-header="true"]){background-color:var(--allo-rt-surface-muted,#f6dcc9) !important;border-color:var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}\n  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-allo-voice-header="true"]{background-color:var(--allo-rt-link,#1e4ed2) !important;color:#ffffff !important;}\n  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-allo-recording-header="true"]{background-color:var(--allo-rt-err,#b21f24) !important;color:#ffffff !important;}\n  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) :where([data-anno-sidebar="true"],[data-allo-note-expanded="true"],[data-allo-voice-expanded="true"],[data-allo-recording="true"],[data-anno-sub-bar="true"]) :where(h2,h3,p,span,label,summary,div,textarea):not([data-anno-count-badge]):not([data-anno-width-bar]){color:var(--allo-rt-fg,#432714) !important;}\n  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) :is([data-allo-voice-header="true"][data-allo-voice-header="true"],[data-allo-recording-header="true"][data-allo-recording-header="true"]) :where(span,svg){color:#ffffff !important;}\n  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-allo-note-expanded="true"] textarea{background-color:var(--allo-rt-control,#fffaf5) !important;color:var(--allo-rt-fg,#432714) !important;}\n  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-anno-sidebar="true"] :where(input,select,a,details details){background-color:var(--allo-rt-control,#fffaf5) !important;border-color:var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}\n  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-anno-sidebar="true"] [data-anno-list-item]{background-color:var(--allo-rt-control,#fffaf5) !important;border-color:var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}\n  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-anno-sidebar="true"] [data-anno-study-drawer="true"] a{color:var(--allo-rt-link,#1e4ed2) !important;}\n  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) :where([data-annotation-suite],[data-allo-anno="true"]) :where(button,select):not([data-anno-swatch="true"]){background-color:var(--allo-rt-control,#fffaf5) !important;border:1px solid var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}\n  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-annotation-suite] button[data-anno-jump-btn="true"]{background-color:transparent !important;border:0 !important;color:inherit !important;}\n  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) :where([data-annotation-suite],[data-anno-sub-bar="true"]) button:is([data-anno-toolbar-btn="true"],[data-anno-filter-pill="true"],[data-anno-kind-filter])[aria-pressed="true"]{background-color:var(--allo-rt-link,#1e4ed2) !important;border-color:var(--allo-rt-link,#1e4ed2) !important;color:#ffffff !important;}\n  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) button[data-anno-toolbar-btn="true"]:not([aria-pressed="true"]){background-color:var(--allo-rt-control,#fffaf5) !important;border:1px solid var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}\n  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-anno-count-badge="true"]{background-color:var(--allo-rt-link,#1e4ed2) !important;color:#ffffff !important;}\n  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) button[data-allo-recording-stop="true"]{background-color:var(--allo-rt-err,#b21f24) !important;border-color:var(--allo-rt-err,#b21f24) !important;color:#ffffff !important;}\n  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) button[data-allo-anno-del="true"]{background-color:var(--allo-rt-control,#fffaf5) !important;border-color:var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}\n  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-anno-width-bar="true"]{background-color:var(--allo-rt-fg,#432714) !important;}\n  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :where([data-anno-sidebar="true"],[data-allo-note-expanded="true"],[data-allo-voice-expanded="true"],[data-allo-recording="true"]){color-scheme:dark;background-color:#1e293b !important;border-color:#475569 !important;color:#f8fafc !important;}\n  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-allo-note-expanded="true"][data-note-color="yellow"]{border-color:#eab308 !important;}\n  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-allo-note-expanded="true"][data-note-color="green"]{border-color:#22c55e !important;}\n  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-allo-note-expanded="true"][data-note-color="blue"]{border-color:#60a5fa !important;}\n  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-allo-note-expanded="true"][data-note-color="pink"]{border-color:#f472b6 !important;}\n  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :where([data-anno-sidebar-header="true"],[data-anno-search-bar="true"],[data-anno-kind-filters="true"],[data-anno-study-drawer="true"],[data-allo-note-header="true"]){background-color:#0f172a !important;border-color:#475569 !important;color:#f8fafc !important;}\n  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-allo-voice-header="true"]{background-color:#312e81 !important;color:#f8fafc !important;}\n  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-allo-recording-header="true"]{background-color:#991b1b !important;color:#ffffff !important;}\n  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :where([data-anno-sidebar="true"],[data-allo-note-expanded="true"],[data-allo-voice-expanded="true"],[data-allo-recording="true"],[data-anno-sub-bar="true"]) :where(h2,h3,p,span,label,summary,div,textarea):not([data-anno-count-badge]):not([data-anno-width-bar]){color:#f1f5f9 !important;}\n  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :where([data-anno-sidebar="true"],[data-allo-note-expanded="true"]) :where(input,textarea)::placeholder{color:#94a3b8 !important;opacity:1 !important;}\n  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-allo-note-expanded="true"] textarea{background-color:#0f172a !important;color:#f8fafc !important;}\n  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-anno-sidebar="true"] :where(input,select,a,details details){background-color:#0f172a !important;border-color:#475569 !important;color:#f8fafc !important;}\n  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-anno-sidebar="true"] [data-anno-study-drawer="true"] a{color:#93c5fd !important;border-color:#818cf8 !important;}\n  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-anno-sidebar="true"] [data-anno-study-drawer="true"] [data-anno-tag-chip="true"]{background-color:#1e293b !important;border-color:#818cf8 !important;color:#e0e7ff !important;}\n  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-anno-sidebar="true"] [data-anno-list-item="teacher"]{background-color:#1e1b4b !important;border-color:#818cf8 !important;color:#f8fafc !important;}\n  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-anno-sidebar="true"] [data-anno-list-item="student"]{background-color:#3b2606 !important;border-color:#f59e0b !important;color:#fef3c7 !important;}\n  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :where([data-annotation-suite],[data-allo-anno="true"]) :where(button,select):not([data-anno-swatch="true"]){background-color:#0f172a !important;border:1px solid #64748b !important;color:#f8fafc !important;}\n  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-annotation-suite] button[data-anno-jump-btn="true"]{background-color:transparent !important;border:0 !important;color:inherit !important;}\n  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :where([data-annotation-suite],[data-anno-sub-bar="true"]) button:is([data-anno-toolbar-btn="true"],[data-anno-filter-pill="true"],[data-anno-kind-filter])[aria-pressed="true"]{background-color:#4338ca !important;border-color:#a5b4fc !important;color:#ffffff !important;}\n  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) button[data-anno-toolbar-btn="true"]:not([aria-pressed="true"]){background-color:#1e293b !important;border:1px solid #64748b !important;color:#f8fafc !important;}\n  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-anno-count-badge="true"]{background-color:#4338ca !important;color:#ffffff !important;}\n  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) button[data-allo-recording-stop="true"]{background-color:#b91c1c !important;border-color:#fca5a5 !important;color:#ffffff !important;}\n  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) button[data-allo-anno-del="true"]{background-color:#0f172a !important;border-color:#94a3b8 !important;color:#f8fafc !important;}\n  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-anno-width-bar="true"]{background-color:#f8fafc !important;}\n  :is(.theme-contrast,[data-reading-theme="highContrast"]) :where([data-anno-sidebar="true"],[data-anno-search-bar="true"],[data-allo-note-expanded="true"],[data-allo-voice-expanded="true"],[data-allo-recording="true"],[data-anno-sidebar-header="true"],[data-anno-kind-filters="true"],[data-anno-study-drawer="true"],[data-allo-note-header="true"],[data-allo-voice-header="true"],[data-allo-recording-header="true"],[data-anno-list-item]){color-scheme:dark;background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}\n  :is(.theme-contrast,[data-reading-theme="highContrast"]) :where([data-anno-sidebar="true"],[data-allo-note-expanded="true"],[data-allo-voice-expanded="true"],[data-allo-recording="true"],[data-anno-sub-bar="true"]) :where(h2,h3,p,span,label,summary,div,textarea):not([data-anno-count-badge]):not([data-anno-width-bar]){color:#ffff00 !important;}\n  :is(.theme-contrast,[data-reading-theme="highContrast"]) :where([data-anno-sidebar="true"],[data-allo-note-expanded="true"]) :where(input,textarea)::placeholder{color:#cbd5e1 !important;opacity:1 !important;}\n  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-allo-note-expanded="true"] textarea{background-color:#000000 !important;color:#ffff00 !important;}\n  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-anno-sidebar="true"] :where(input,select,a,details details,[data-anno-tag-chip="true"]){background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}\n  :is(.theme-contrast,[data-reading-theme="highContrast"]) :where([data-annotation-suite],[data-allo-anno="true"]) :where(button,select):not([data-anno-swatch="true"]){background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}\n  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-annotation-suite] button[data-anno-jump-btn="true"]{background-color:transparent !important;border:0 !important;color:#ffff00 !important;}\n  :is(.theme-contrast,[data-reading-theme="highContrast"]) :where([data-annotation-suite],[data-anno-sub-bar="true"]) button:is([data-anno-toolbar-btn="true"],[data-anno-filter-pill="true"],[data-anno-kind-filter])[aria-pressed="true"]{background-color:#ffff00 !important;border:2px solid #ffff00 !important;color:#000000 !important;}\n  :is(.theme-contrast,[data-reading-theme="highContrast"]) :where([data-annotation-suite],[data-anno-sub-bar="true"]) button:is([data-anno-toolbar-btn="true"],[data-anno-filter-pill="true"],[data-anno-kind-filter])[aria-pressed="true"] :where(span,svg):not([data-anno-count-badge]){color:#000000 !important;}\n  :is(.theme-contrast,[data-reading-theme="highContrast"]) button[data-anno-toolbar-btn="true"]:not([aria-pressed="true"]){background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}\n  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-anno-count-badge="true"]{background-color:#ffff00 !important;color:#000000 !important;}\n  :is(.theme-contrast,[data-reading-theme="highContrast"]) button[aria-pressed="true"] [data-anno-count-badge="true"]{background-color:#000000 !important;color:#ffff00 !important;}\n  :is(.theme-contrast,[data-reading-theme="highContrast"]) button[data-allo-recording-stop="true"]{background-color:#ff8080 !important;border:2px solid #ff8080 !important;color:#000000 !important;}\n  :is(.theme-contrast,[data-reading-theme="highContrast"]) button[data-allo-anno-del="true"]{background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}\n  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-anno-width-bar="true"]{background-color:#ffff00 !important;}\n  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-allo-highlight-rect="true"]{background-color:rgba(255,255,0,0.22) !important;border-bottom-color:#00ffff !important;outline:1px solid #ffff00 !important;}\n  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :where([data-annotation-suite],[data-allo-anno="true"]) button:is(:disabled,[aria-disabled="true"]){background-color:#1e293b !important;border:2px dashed #64748b !important;color:#cbd5e1 !important;opacity:1 !important;cursor:not-allowed !important;}\n  :is(.theme-contrast,[data-reading-theme="highContrast"]) :where([data-annotation-suite],[data-allo-anno="true"]) button:is(:disabled,[aria-disabled="true"]),:is(.theme-contrast,[data-reading-theme="highContrast"]) :where([data-annotation-suite],[data-allo-anno="true"]) button:is(:disabled,[aria-disabled="true"]):hover{background-color:#000000 !important;background-image:none !important;border:2px dashed #94a3b8 !important;color:#e2e8f0 !important;opacity:1 !important;cursor:not-allowed !important;}\n  :is(.theme-contrast,[data-reading-theme="highContrast"]) :where([data-annotation-suite],[data-allo-anno="true"]) button:hover:not(:disabled):not([aria-disabled="true"]):not([data-anno-swatch="true"]){background-color:#00ff00 !important;background-image:none !important;color:#000000 !important;}\n  :is(.theme-contrast,[data-reading-theme="highContrast"]) :where([data-annotation-suite],[data-allo-anno="true"]) button:hover:not(:disabled):not([aria-disabled="true"]):not([data-anno-swatch="true"]) :where(span,svg){color:#000000 !important;}\n}\n[data-as-end="3"]{inset-inline-end:0.75rem;}\n@media (forced-colors: active){[data-annotation-suite] button:focus-visible,[data-annotation-suite] a:focus-visible,[data-annotation-suite] input:focus-visible,[data-annotation-suite] select:focus-visible,[data-annotation-suite] textarea:focus-visible,[data-annotation-suite] summary:focus-visible,[data-annotation-suite] [role="button"]:focus-visible{outline:2px solid Highlight !important;outline-offset:2px;}[data-annotation-suite] button[aria-pressed="true"]{background:Highlight !important;color:HighlightText !important;border:2px solid Highlight !important;forced-color-adjust:none;}[data-allo-highlight-rect="true"]{border-bottom:3px solid Mark !important;outline:1px solid Mark !important;}}\n@media (prefers-reduced-motion: reduce) { .alloflow-undo-flash { animation: none !important; } [data-annotation-suite],[data-annotation-suite] *,[data-annotation-suite] *::before,[data-annotation-suite] *::after{animation-duration:0.01ms !important;animation-iteration-count:1 !important;transition-duration:0.01ms !important;scroll-behavior:auto !important;} }\n@media print { [data-anno-sidebar="true"], [data-anno-sub-bar="true"], [data-anno-search-bar="true"], [data-allo-recording="true"], [data-anno-toolbar-btn="true"] { display: none !important; } }';
      document.head.appendChild(s);
    })();
    const NOTE_COLORS = {
      yellow: { fill: "#fef9c3", border: "#ca8a04", headerBg: "#fde047", text: "#422006" },
      green: { fill: "#dcfce7", border: "#16a34a", headerBg: "#86efac", text: "#052e16" },
      blue: { fill: "#dbeafe", border: "#2563eb", headerBg: "#93c5fd", text: "#172554" },
      pink: { fill: "#fce7f3", border: "#db2777", headerBg: "#f9a8d4", text: "#500724" }
    };
    const NOTE_COLOR_KEYS = ["yellow", "green", "blue", "pink"];
    const TEACHER_NOTE_TEMPLATES = [
      { get label() {
        return tr("annotation.ui.great_work", "Great work!");
      }, content: "\u2B50 Great work!" },
      { get label() {
        return tr("annotation.ui.strong_evidence", "Strong evidence");
      }, content: "\u2705 Strong use of evidence here." },
      { get label() {
        return tr("annotation.ui.clear_writing", "Clear writing");
      }, content: "\u2705 Clear, well-organized writing." },
      { get label() {
        return tr("annotation.ui.add_detail", "Add detail");
      }, content: "\u270F\uFE0F Can you add more specific detail or an example?" },
      { get label() {
        return tr("annotation.ui.cite_your_source", "Cite your source");
      }, content: "\u{1F4DA} Where did this come from? Add a citation." },
      { get label() {
        return tr("annotation.ui.try_again", "Try again");
      }, content: "\u{1F501} Take another look at this \u2014 what step would you revise?" },
      { get label() {
        return tr("annotation.ui.show_your_work", "Show your work");
      }, content: "\u{1F9EE} Show the steps that got you to this answer." },
      { get label() {
        return tr("annotation.ui.reflect", "Reflect");
      }, content: "\u{1F914} How would you explain this in your own words?" },
      { get label() {
        return tr("annotation.ui.talk_to_me", "Talk to me");
      }, content: "\u{1F4AC} Let\u2019s discuss this together at our next check-in." },
      { get label() {
        return tr("annotation.ui.connect_to_goal", "Connect to goal");
      }, content: "\u{1F3AF} How does this part connect back to our learning goal?" },
      { get label() {
        return tr("annotation.ui.sentence_starter", "Sentence starter");
      }, content: "\u{1F9E9} Try starting with: \u201CThis evidence shows that\u2026 because\u2026\u201D" }
    ];
    const STUDENT_NOTE_TEMPLATES = [
      { get label() {
        return tr("annotation.ui.question", "Question");
      }, content: "\u2753 I have a question about this: " },
      { get label() {
        return tr("annotation.ui.important", "Important");
      }, content: "\u2B50 This part feels important because " },
      { get label() {
        return tr("annotation.ui.summarize", "Summarize");
      }, content: "\u{1F4DD} In my own words, this means " },
      { get label() {
        return tr("annotation.ui.key_evidence", "Key evidence");
      }, content: "\u{1F50E} Evidence for the main idea: " },
      { get label() {
        return tr("annotation.ui.predict", "Predict");
      }, content: "\u{1F52E} I predict that next " },
      { get label() {
        return tr("annotation.ui.unclear", "Unclear");
      }, content: "\u{1F914} I want to clarify this part: " },
      { get label() {
        return tr("annotation.ui.vocab_clue", "Vocab clue");
      }, content: "\u{1F524} Context clue for this word: " },
      { get label() {
        return tr("annotation.ui.surprised", "Surprised");
      }, content: "\u{1F62F} This surprised me \u2014 I didn\u2019t expect this." },
      { get label() {
        return tr("annotation.ui.reminds_me_of", "Reminds me of");
      }, content: "\u{1F4A1} This reminds me of\u2026" },
      { get label() {
        return tr("annotation.ui.need_help", "Need help");
      }, content: "\u{1F64B} Can you help me with this part?" }
    ];
    const HIGHLIGHT_COLORS = {
      yellow: { fill: "rgba(250, 204, 21, 0.40)", border: "rgba(202, 138, 4, 0.72)", underline: "2px solid rgba(161, 98, 7, 0.85)" },
      green: { fill: "rgba(74, 222, 128, 0.36)", border: "rgba(22, 163, 74, 0.72)", underline: "2px dashed rgba(21, 128, 61, 0.85)" },
      blue: { fill: "rgba(96, 165, 250, 0.34)", border: "rgba(37, 99, 235, 0.72)", underline: "2px dotted rgba(29, 78, 216, 0.85)" },
      pink: { fill: "rgba(244, 114, 182, 0.34)", border: "rgba(219, 39, 119, 0.72)", underline: "3px double rgba(190, 24, 93, 0.85)" }
    };
    const HIGHLIGHT_COLOR_KEYS = ["yellow", "green", "blue", "pink"];
    const HIGHLIGHT_SCHEMES = {
      close_reading: {
        label: "Close Reading",
        tags: { yellow: "Main Idea", green: "Evidence", blue: "Question", pink: "Key Vocab" }
      },
      cer: {
        label: "Claim \xB7 Evidence \xB7 Reasoning",
        tags: { yellow: "Claim", green: "Evidence", blue: "Reasoning", pink: "Counterpoint" }
      },
      literary: {
        label: "Literary Analysis",
        tags: { yellow: "Theme", green: "Character", blue: "Craft / Device", pink: "Turning Point" }
      }
    };
    const HIGHLIGHT_SCHEME_KEYS = ["close_reading", "cer", "literary"];
    function migrateLegacyShape(annotations) {
      if (!Array.isArray(annotations)) return [];
      return annotations.map(function(a) {
        if (!a) return a;
        if (a.kind) return a;
        if (STICKER_TYPES.indexOf(a.type) !== -1) {
          return Object.assign({}, a, { kind: "sticker" });
        }
        return a;
      });
    }
    function buildStickerTitle(s) {
      const parts = [];
      if (s && s.author === "teacher") parts.push("Teacher feedback");
      else if (s && s.author === "student") parts.push(s.authorName || "Student");
      if (s && s.createdAt) {
        try {
          const d = new Date(s.createdAt);
          if (!isNaN(d.getTime())) parts.push(d.toLocaleDateString(void 0, { month: "short", day: "numeric" }));
        } catch (_) {
        }
      }
      return parts.join(" \u2022 ");
    }
    function makeDragHandler(s, hostFinder, onMove, wasDraggedRef) {
      return function(e) {
        if (!onMove) return;
        if (e.button !== void 0 && e.button !== 0) return;
        const host = hostFinder ? hostFinder(e.currentTarget) : null;
        if (!host) return;
        e.preventDefault();
        e.stopPropagation();
        const el = e.currentTarget;
        const parsedTop = parseFloat(el.style.top);
        const parsedLeft = parseFloat(el.style.left);
        const startTop = Number.isFinite(parsedTop) ? parsedTop : s.y;
        const startLeft = Number.isFinite(parsedLeft) ? parsedLeft : s.x;
        const offsetTop = startTop - s.y;
        const offsetLeft = startLeft - s.x;
        const startCX = e.clientX;
        const startCY = e.clientY;
        if (wasDraggedRef) wasDraggedRef.current = false;
        let didMove = false;
        const moveHandler = function(mv) {
          const dx = mv.clientX - startCX;
          const dy = mv.clientY - startCY;
          if (!didMove && (Math.abs(dx) > 2 || Math.abs(dy) > 2)) {
            didMove = true;
            if (wasDraggedRef) wasDraggedRef.current = true;
          }
          el.style.left = s.x + dx + offsetLeft + "px";
          el.style.top = s.y + dy + offsetTop + "px";
        };
        const cleanup = function() {
          window.removeEventListener("pointermove", moveHandler);
          window.removeEventListener("pointerup", upHandler);
          window.removeEventListener("pointercancel", cancelHandler);
          window.removeEventListener("blur", cancelHandler);
        };
        const cancelHandler = function() {
          cleanup();
          el.style.left = startLeft + "px";
          el.style.top = startTop + "px";
        };
        const upHandler = function(mv) {
          cleanup();
          if (!didMove) {
            el.style.left = startLeft + "px";
            el.style.top = startTop + "px";
            return;
          }
          const dx = mv.clientX - startCX;
          const dy = mv.clientY - startCY;
          const sw = host.scrollWidth || host.clientWidth || 999999;
          const sh = host.scrollHeight || host.clientHeight || 999999;
          const finalX = Math.max(0, Math.min(sw - 14, s.x + dx));
          const finalY = Math.max(0, Math.min(sh - 14, s.y + dy));
          onMove(s.id, finalX, finalY, true);
        };
        window.addEventListener("pointermove", moveHandler);
        window.addEventListener("pointerup", upHandler);
        window.addEventListener("pointercancel", cancelHandler);
        window.addEventListener("blur", cancelHandler);
      };
    }
    function announceAnnotationMove(message) {
      let live = document.getElementById("allo-annotation-move-status");
      if (!live) {
        live = document.createElement("div");
        live.id = "allo-annotation-move-status";
        live.className = "sr-only";
        live.style.cssText = "position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0";
        live.setAttribute("role", "status");
        live.setAttribute("aria-live", "polite");
        live.setAttribute("aria-atomic", "true");
        document.body.appendChild(live);
      }
      live.textContent = "";
      window.setTimeout(function() {
        live.textContent = message;
      }, 0);
    }
    function makeKeyboardMoveHandler(annotation, hostFinder, onMove, onActivate) {
      return function(e) {
        if (e && (e.isComposing || e.nativeEvent && e.nativeEvent.isComposing || e.keyCode === 229 || e.nativeEvent && e.nativeEvent.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey)) return;
        if ((e.key === "Enter" || e.key === " ") && onActivate) {
          e.preventDefault();
          onActivate();
          return;
        }
        const movement = {
          ArrowLeft: { x: -1, y: 0, label: "left" },
          ArrowRight: { x: 1, y: 0, label: "right" },
          ArrowUp: { x: 0, y: -1, label: "up" },
          ArrowDown: { x: 0, y: 1, label: "down" }
        }[e.key];
        if (!movement || !onMove) return;
        const host = hostFinder ? hostFinder(e.currentTarget) : null;
        if (!host) return;
        e.preventDefault();
        e.stopPropagation();
        const step = e.shiftKey ? 40 : 10;
        const sw = host.scrollWidth || host.clientWidth || 999999;
        const sh = host.scrollHeight || host.clientHeight || 999999;
        const nextX = Math.max(0, Math.min(sw - 14, annotation.x + movement.x * step));
        const nextY = Math.max(0, Math.min(sh - 14, annotation.y + movement.y * step));
        onMove(annotation.id, nextX, nextY, true);
        announceAnnotationMove(`Annotation moved ${movement.label}${e.shiftKey ? " by a larger step" : ""}.`);
      };
    }
    function findAnnoHost(el) {
      let cur = el;
      while (cur && cur !== document.body) {
        if (cur.getAttribute && cur.getAttribute("data-allo-anno-host") === "true") return cur;
        cur = cur.parentNode;
      }
      return null;
    }
    function _ownAnno(obj, key) {
      return typeof key === "string" && Object.prototype.hasOwnProperty.call(obj, key) ? obj[key] : void 0;
    }
    function _clampedOverlayLeft(desiredLeft, boxWidth, el) {
      const host = el ? findAnnoHost(el) : null;
      const hostWidth = host ? host.clientWidth || host.scrollWidth || 0 : 0;
      if (!hostWidth || hostWidth < boxWidth + 12) return Math.max(4, desiredLeft);
      return Math.max(4, Math.min(desiredLeft, hostWidth - boxWidth - 8));
    }
    function StickerNode({ s, draggable, onMove }) {
      if (!s) return null;
      const title = buildStickerTitle(s);
      const icon = _ownAnno(STICKER_ICONS, s.type) || "";
      const ringClass = s.author === "teacher" ? " ring-2 ring-indigo-400/70 rounded-full bg-white/80 p-0.5" : "";
      const isDraggable = !!(draggable && onMove);
      const pointerClass = isDraggable ? "" : " pointer-events-none";
      const dragClass = isDraggable ? " cursor-grab active:cursor-grabbing" : "";
      return /* @__PURE__ */ React.createElement(
        "div",
        {
          "data-allo-anno": "true",
          className: "absolute text-3xl drop-shadow-md animate-[ping_0.4s_ease-out_reverse_forwards] motion-reduce:animate-none select-none z-50 hover:scale-110 transition-transform motion-reduce:transition-none motion-reduce:transform-none" + pointerClass + dragClass + ringClass,
          style: { top: s.y - 15, left: s.x - 15, touchAction: isDraggable ? "none" : void 0 },
          title: title || icon,
          "aria-label": (title ? icon + " \u2014 " + title : icon) + (isDraggable ? tr("annotation.ui.use_arrow_keys_to_move_hold", ". Use arrow keys to move; hold Shift for a larger step.") : ""),
          onPointerDown: isDraggable ? makeDragHandler(s, findAnnoHost, onMove) : void 0,
          onKeyDown: isDraggable ? makeKeyboardMoveHandler(s, findAnnoHost, onMove) : void 0,
          tabIndex: isDraggable ? 0 : void 0,
          role: isDraggable ? "button" : void 0
        },
        icon
      );
    }
    function _annoCheckCrisisSafety(raw) {
      const s = String(raw == null ? "" : raw).normalize("NFKC").replace(/[\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g, "").trim();
      if (!s) return null;
      try {
        if (typeof window !== "undefined") {
          const rehearse = window.SelHub && typeof window.SelHub.safeRehearseCheck === "function" && window.SelHub.safeRehearseCheck || typeof window.safeRehearseCheck === "function" && window.safeRehearseCheck || null;
          if (rehearse) {
            const rr = rehearse(s);
            if (rr && (rr.blocked || rr.crisis || rr.isCrisis || rr.safe === false)) return { flagged: true, category: rr.category || "self_harm", severity: "critical" };
          }
          if (window.SelHub && typeof window.SelHub.scanForCrisis === "function") {
            const sr = window.SelHub.scanForCrisis(s);
            if (sr && (sr.flagged || sr.crisis || sr.isCrisis || sr.severity === "critical")) return { flagged: true, category: sr.category || "self_harm", severity: "critical" };
          }
          const checker = window.__alloShared && window.__alloShared.SafetyContentChecker || window.SafetyContentChecker || window.AlloModules && (window.AlloModules.SafetyChecker || window.AlloModules.SafetyContentChecker) || null;
          if (checker && typeof checker.check === "function") {
            const res = checker.check(s);
            if (Array.isArray(res)) {
              const hit = res.find(function(f) {
                return f && (f.severity === "critical" || f.severity === "high" || f.category === "self_harm" || f.category === "abuse_disclosure" || f.category === "harm_to_others" || f.category === "suicide" || f.category === "violence");
              });
              if (hit) return { flagged: true, category: hit.category || "safety", severity: hit.severity || "critical" };
            } else if (res && (res.isUnsafe || res.flagged || res.blocked || res.crisis || res.isCrisis || res.safe === false || res.hasCritical || res.severity === "critical")) {
              return { flagged: true, category: res.category || "safety", severity: res.severity || "critical" };
            }
          }
        }
      } catch (_) {
      }
      if (/\b(kill\s+my\s*self|suicid\w*|end\s+my\s+life|want\s+to\s+die|wanna\s+die|better\s+off\s+dead|hurt\s+my\s*self|self[\s-]*harm|cut(?:ting)?\s+my\s*self|overdos\w*\s+on|hang\s+my\s*self)\b/i.test(s)) {
        return { flagged: true, category: "self_harm", severity: "critical", matchedFallback: true };
      }
      if (/\b((?:my\s+(?:dad|mom|father|mother|stepdad|stepmom|uncle|aunt|brother|sister|parent|coach|teacher|babysitter|neighbor)\s+(?:hits?|beats?|hurts?|abuses?|touches?|molests?)\s+me)|(?:being\s+(?:abused|beaten|molested|hurt)\s+at\s+home)|(?:hits?\s+me\s+(?:at\s+home|every\s+day|all\s+the\s+time))|(?:touched\s+me\s+(?:inappropriately|badly|where))|(?:afraid\s+to\s+go\s+home)|(?:sexually\s+abused?))\b/i.test(s)) {
        return { flagged: true, category: "abuse_disclosure", severity: "critical", matchedFallback: true };
      }
      if (/\b(shoot\s+up\s+(?:the\s+)?school|bring\s+a\s+gun\s+to\s+school|kill\s+(?:my\s+)?(?:classmates|teacher|everyone|them)|bomb\s+(?:the\s+)?school|hurt\s+(?:my\s+)?(?:classmates|teacher|everyone)|stab\s+(?:someone|my\s+classmate|him|her|them))\b/i.test(s)) {
        return { flagged: true, category: "harm_to_others", severity: "critical", matchedFallback: true };
      }
      return null;
    }
    function serializeForStudentPersistence(annotations) {
      if (!Array.isArray(annotations) || annotations.length === 0) return [];
      const out = [];
      for (let i = 0; i < annotations.length && out.length < 60; i++) {
        const a = annotations[i];
        if (!a || typeof a !== "object") continue;
        if (a.author !== "student") continue;
        const copy = Object.assign({}, a);
        if (typeof copy.audioBase64 === "string" && copy.audioBase64.length > 15e4) {
          delete copy.audioBase64;
          copy.audioOmittedForSize = true;
        }
        out.push(copy);
      }
      return out;
    }
    function NoteBubble({ a, onChange, onDelete, draggable, onMove, isTeacher, onSafetyFlag }) {
      const [expanded, setExpanded] = React.useState(!(a && a.content));
      const [draft, setDraft] = React.useState(a && a.content || "");
      const [clampedLeft, setClampedLeft] = React.useState(null);
      const flaggedKeyRef = React.useRef("");
      const noteContent = a ? a.content : "";
      React.useEffect(function() {
        setDraft(noteContent || "");
      }, [noteContent]);
      const taRef = React.useRef(null);
      const boxRef = React.useRef(null);
      const collapsedRef = React.useRef(null);
      const prevExpandedRef = React.useRef(expanded);
      const isStudentNote = isTeacher !== true && (!a || a.author !== "teacher");
      const safetyHit = React.useMemo(function() {
        return isStudentNote ? _annoCheckCrisisSafety(draft) : null;
      }, [draft, isStudentNote]);
      React.useEffect(function() {
        if (!safetyHit) return;
        const key = String(a && a.id || "") + ":" + safetyHit.category + ":" + String(draft || "").trim().slice(0, 60);
        if (flaggedKeyRef.current === key) return;
        flaggedKeyRef.current = key;
        try {
          if (typeof onSafetyFlag === "function") {
            onSafetyFlag({ surface: "annotation-sticky-note", category: safetyHit.category, severity: safetyHit.severity, snippet: String(draft || "").trim().slice(0, 160) });
          }
        } catch (_) {
        }
      }, [safetyHit, a && a.id, draft, onSafetyFlag]);
      const wasDraggedRef = React.useRef(false);
      React.useEffect(function() {
        if (expanded) {
          if (boxRef.current && a) {
            setClampedLeft(_clampedOverlayLeft(a.x - 14, 260, boxRef.current));
          }
          if (taRef.current) {
            try {
              taRef.current.focus();
            } catch (_) {
            }
          }
        } else if (prevExpandedRef.current && collapsedRef.current) {
          try {
            collapsedRef.current.focus();
          } catch (_) {
          }
        }
        prevExpandedRef.current = expanded;
      }, [expanded, a && a.x]);
      if (!a) return null;
      const palette = _ownAnno(NOTE_COLORS, a.color) || NOTE_COLORS.yellow;
      const isEditable = typeof onChange === "function";
      const title = buildStickerTitle(a) || "Note";
      const commit = function() {
        if (isStudentNote) {
          const hit = _annoCheckCrisisSafety(draft);
          if (hit && typeof onSafetyFlag === "function") {
            const key = String(a && a.id || "") + ":" + hit.category + ":" + String(draft || "").trim().slice(0, 60);
            if (flaggedKeyRef.current !== key) {
              flaggedKeyRef.current = key;
              try {
                onSafetyFlag({ surface: "annotation-sticky-note", category: hit.category, severity: hit.severity, snippet: String(draft || "").trim().slice(0, 160) });
              } catch (_) {
              }
            }
          }
        }
        setExpanded(false);
        if (draft !== a.content && typeof onChange === "function") {
          onChange(a.id, { content: draft });
        }
      };
      if (!expanded) {
        const isDraggable = !!(draggable && onMove);
        const handleDown = isDraggable ? makeDragHandler(a, findAnnoHost, onMove, wasDraggedRef) : void 0;
        const handleClick = function() {
          if (wasDraggedRef.current) {
            wasDraggedRef.current = false;
            return;
          }
          setExpanded(true);
        };
        return /* @__PURE__ */ React.createElement(
          "div",
          {
            ref: collapsedRef,
            "data-allo-anno": "true",
            className: "absolute z-50 select-none transition-transform motion-reduce:transition-none motion-reduce:transform-none " + (isDraggable ? "cursor-grab active:cursor-grabbing hover:scale-110" : "cursor-pointer hover:scale-110"),
            style: { top: a.y - 14, left: a.x - 14, width: 28, height: 28, touchAction: isDraggable ? "none" : void 0 },
            title: (a.content ? a.content + " \u2014 " : "") + title,
            "aria-label": tr("annotation.ui.sticky_note_from", "Sticky note from") + " " + title + (a.content ? ": " + a.content : "") + (isDraggable ? tr("annotation.ui.use_arrow_keys_to_move_hold", ". Use arrow keys to move; hold Shift for a larger step.") : ""),
            onPointerDown: handleDown,
            onClick: handleClick,
            onKeyDown: makeKeyboardMoveHandler(a, findAnnoHost, isDraggable ? onMove : null, function() {
              setExpanded(true);
            }),
            tabIndex: 0,
            role: "button"
          },
          /* @__PURE__ */ React.createElement(
            "div",
            {
              className: "w-full h-full rounded-md flex items-center justify-center text-sm shadow-md",
              style: { background: palette.fill, border: "2px solid " + palette.border, color: palette.text }
            },
            "\u{1F4DD}"
          )
        );
      }
      return /* @__PURE__ */ React.createElement(
        "div",
        {
          ref: boxRef,
          "data-allo-note-expanded": "true",
          "data-note-color": a.color || "yellow",
          "data-allo-anno": "true",
          className: "absolute z-50 select-text shadow-lg rounded-lg",
          style: {
            top: a.y - 14,
            left: clampedLeft !== null ? clampedLeft : Math.max(4, a.x - 14),
            minWidth: 180,
            maxWidth: "min(260px, calc(100vw - 1.5rem))",
            background: palette.fill,
            border: "2px solid " + palette.border,
            color: palette.text
          },
          onClick: function(e) {
            e.stopPropagation();
          },
          onKeyDown: function(e) {
            if (e && (e.isComposing || e.nativeEvent && e.nativeEvent.isComposing || e.keyCode === 229)) return;
            if (e.key === "Escape" && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
              e.preventDefault();
              e.stopPropagation();
              commit();
            }
          }
        },
        /* @__PURE__ */ React.createElement(
          "div",
          {
            "data-allo-note-header": "true",
            className: "flex items-center justify-between gap-2 px-2 py-1 text-xs font-bold uppercase tracking-wide rounded-t-lg",
            style: { background: palette.headerBg || palette.border, color: palette.text, borderBottom: "1px solid " + palette.border }
          },
          /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "\u{1F4DD} "), a.author === "teacher" ? tr("annotation.ui.teacher_note", "Teacher note") : a.authorName || tr("annotation.ui.student_note", "Student note")),
          /* @__PURE__ */ React.createElement("div", { "data-anno-note-actions": "true", onKeyDown: function(e) {
            if (e.defaultPrevented || e.isComposing || e.nativeEvent && e.nativeEvent.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
            if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
            const btns = Array.from(e.currentTarget.querySelectorAll("button:not([disabled])")).filter((b) => !b.hidden && b.getAttribute("aria-hidden") !== "true");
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
            btns[next] && btns[next].focus();
          }, className: "flex items-center gap-1" }, /* @__PURE__ */ React.createElement(
            "button",
            {
              type: "button",
              onClick: commit,
              className: "inline-flex min-h-6 min-w-6 items-center justify-center px-1.5 py-0.5 rounded bg-white/85 hover:bg-white text-xs font-bold",
              style: { color: palette.text },
              "aria-label": t("a11y.save_note") || "Save note",
              title: isEditable ? tr("annotation.ui.save_close", "Save & close") : tr("annotation.ui.close", "Close")
            },
            "\u2713"
          ), typeof onDelete === "function" && /* @__PURE__ */ React.createElement(
            "button",
            {
              type: "button",
              onMouseDown: function(e) {
                e.preventDefault();
              },
              onClick: function() {
                onDelete(a.id);
              },
              className: "inline-flex min-h-6 min-w-6 items-center justify-center px-1.5 py-0.5 rounded bg-white/85 hover:bg-red-100 text-xs font-bold",
              style: { color: palette.text },
              "aria-label": t("a11y.delete_note") || "Delete note",
              title: tr("annotation.ui.delete", "Delete")
            },
            "\u2715"
          ))
        ),
        /* @__PURE__ */ React.createElement(
          "textarea",
          {
            ref: taRef,
            value: draft,
            readOnly: !isEditable,
            onChange: function(e) {
              if (isEditable) setDraft(e.target.value);
            },
            onBlur: function(e) {
              const box = e.currentTarget && e.currentTarget.closest && e.currentTarget.closest("[data-allo-note-expanded]");
              if (box && e.relatedTarget && box.contains(e.relatedTarget)) return;
              commit();
            },
            onKeyDown: function(e) {
              if (e && (e.isComposing || e.nativeEvent && e.nativeEvent.isComposing || e.keyCode === 229)) return;
              if (e.key === "Escape" && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey || (e.ctrlKey || e.metaKey) && e.key === "Enter") {
                e.preventDefault();
                e.stopPropagation();
                commit();
              }
            },
            placeholder: t("placeholders.type_note"),
            rows: 3,
            className: "w-full p-2 text-xs resize-y bg-transparent outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-600",
            style: { color: palette.text, minHeight: 60 },
            "aria-label": t("a11y.note_content") || "Note content"
          }
        ),
        safetyHit && /* @__PURE__ */ React.createElement(
          "div",
          {
            role: "alert",
            "data-allo-note-safety-notice": "true",
            className: "mx-2 mb-1.5 rounded border border-amber-500 bg-amber-50 px-2 py-1 text-xs leading-snug text-amber-950"
          },
          /* @__PURE__ */ React.createElement("strong", null, tr("annotation.safety_title", "Support is available.")),
          " ",
          tr("annotation.safety_body", "If you feel unsafe or overwhelmed, talk with a trusted adult, teacher, or school counselor. In the US & Canada call or text 988 anytime.")
        ),
        isEditable && /* @__PURE__ */ React.createElement(
          "div",
          {
            "data-allo-note-footer": "true",
            className: "flex items-center justify-between gap-2 px-2 pb-1.5 text-xs",
            style: { color: palette.text }
          },
          /* @__PURE__ */ React.createElement("span", null, tr("annotation.ui.esc_to_save", "Esc to save")),
          draft.length > 0 && /* @__PURE__ */ React.createElement("span", { className: "tabular-nums" }, draft.length, " ", tr("annotation.ui.chars", "chars"))
        )
      );
    }
    function VoiceNoteBubble({ a, onDelete, draggable, onMove }) {
      const [expanded, setExpanded] = React.useState(false);
      const [clampedLeft, setClampedLeft] = React.useState(null);
      const boxRef = React.useRef(null);
      const collapsedRef = React.useRef(null);
      const closeBtnRef = React.useRef(null);
      const prevExpandedRef = React.useRef(false);
      const wasDraggedRef = React.useRef(false);
      React.useEffect(function() {
        if (expanded) {
          if (boxRef.current && a) {
            setClampedLeft(_clampedOverlayLeft(a.x - 14, 300, boxRef.current));
          }
          if (closeBtnRef.current) {
            try {
              closeBtnRef.current.focus();
            } catch (_) {
            }
          }
        } else if (prevExpandedRef.current && collapsedRef.current) {
          try {
            collapsedRef.current.focus();
          } catch (_) {
          }
        }
        prevExpandedRef.current = expanded;
      }, [expanded, a && a.x]);
      if (!a) return null;
      const title = buildStickerTitle(a) || "Voice note";
      const dur = typeof a.durationSec === "number" ? Math.round(a.durationSec) : null;
      const hasAudio = isSafeVoiceAudio(a);
      const isT = a.author === "teacher";
      const accent = isT ? "#4f46e5" : "#b45309";
      if (!expanded) {
        const isDraggable = !!(draggable && onMove);
        const handleDown = isDraggable ? makeDragHandler(a, findAnnoHost, onMove, wasDraggedRef) : void 0;
        const handleClick = function() {
          if (wasDraggedRef.current) {
            wasDraggedRef.current = false;
            return;
          }
          setExpanded(true);
        };
        return /* @__PURE__ */ React.createElement(
          "div",
          {
            ref: collapsedRef,
            "data-allo-anno": "true",
            className: "absolute z-50 select-none transition-transform motion-reduce:transition-none motion-reduce:transform-none " + (isDraggable ? "cursor-grab active:cursor-grabbing hover:scale-110" : "cursor-pointer hover:scale-110"),
            style: { top: a.y - 14, left: a.x - 14, width: 28, height: 28, touchAction: isDraggable ? "none" : void 0 },
            title: title + (dur != null ? " \u2022 " + dur + "s" : ""),
            "aria-label": tr("annotation.ui.voice_note_from", "Voice note from") + " " + title + (dur != null ? ", " + dur + (" " + tr("annotation.ui.seconds", "seconds")) : "") + (isDraggable ? tr("annotation.ui.use_arrow_keys_to_move_hold", ". Use arrow keys to move; hold Shift for a larger step.") : ""),
            onPointerDown: handleDown,
            onClick: handleClick,
            onKeyDown: makeKeyboardMoveHandler(a, findAnnoHost, isDraggable ? onMove : null, function() {
              setExpanded(true);
            }),
            tabIndex: 0,
            role: "button"
          },
          /* @__PURE__ */ React.createElement(
            "div",
            {
              className: "w-full h-full rounded-md flex items-center justify-center text-sm shadow-md",
              style: { background: "white", border: "2px solid " + accent, color: accent }
            },
            "\u{1F3A4}"
          )
        );
      }
      return /* @__PURE__ */ React.createElement(
        "div",
        {
          ref: boxRef,
          "data-allo-note-expanded": "true",
          "data-allo-voice-expanded": "true",
          "data-allo-anno": "true",
          className: "absolute z-50 select-text shadow-lg rounded-lg",
          style: {
            top: a.y - 14,
            left: clampedLeft !== null ? clampedLeft : Math.max(4, a.x - 14),
            minWidth: 240,
            maxWidth: "min(320px, calc(100vw - 1.5rem))",
            background: "white",
            border: "2px solid " + accent,
            color: "#1e293b"
          },
          onClick: function(e) {
            e.stopPropagation();
          },
          onKeyDown: function(e) {
            if (e && (e.isComposing || e.nativeEvent && e.nativeEvent.isComposing || e.keyCode === 229)) return;
            if (e.key === "Escape" && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
              e.preventDefault();
              e.stopPropagation();
              setExpanded(false);
            }
          }
        },
        /* @__PURE__ */ React.createElement(
          "div",
          {
            "data-allo-voice-header": "true",
            className: "flex items-center justify-between gap-2 px-2 py-1 text-xs font-bold uppercase tracking-wide rounded-t-lg",
            style: { background: accent, color: "white" }
          },
          /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "\u{1F3A4} "), isT ? tr("annotation.ui.teacher_voice_note", "Teacher voice note") : a.authorName || tr("annotation.ui.voice_note", "Voice note"), dur != null ? " \u2022 " + dur + "s" : ""),
          /* @__PURE__ */ React.createElement("div", { "data-anno-voice-actions": "true", onKeyDown: function(e) {
            if (e.defaultPrevented || e.isComposing || e.nativeEvent && e.nativeEvent.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
            if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
            const btns = Array.from(e.currentTarget.querySelectorAll("button:not([disabled])")).filter((b) => !b.hidden && b.getAttribute("aria-hidden") !== "true");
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
            btns[next] && btns[next].focus();
          }, className: "flex items-center gap-1" }, /* @__PURE__ */ React.createElement(
            "button",
            {
              ref: closeBtnRef,
              type: "button",
              onClick: function() {
                setExpanded(false);
              },
              className: "inline-flex min-h-6 min-w-6 items-center justify-center px-1.5 py-0.5 rounded bg-white/90 hover:bg-white text-xs font-bold",
              style: { color: accent },
              "aria-label": t("a11y.close_voice_note") || "Close voice note",
              title: tr("annotation.ui.close", "Close")
            },
            "\u2713"
          ), typeof onDelete === "function" && /* @__PURE__ */ React.createElement(
            "button",
            {
              type: "button",
              onClick: function() {
                onDelete(a.id);
              },
              className: "inline-flex min-h-6 min-w-6 items-center justify-center px-1.5 py-0.5 rounded bg-white/90 hover:bg-red-100 text-xs font-bold",
              style: { color: accent },
              "aria-label": t("a11y.delete_voice_note") || "Delete voice note",
              title: tr("annotation.ui.delete", "Delete")
            },
            "\u2715"
          ))
        ),
        /* @__PURE__ */ React.createElement("div", { className: "p-2" }, hasAudio ? /* @__PURE__ */ React.createElement(
          "audio",
          {
            controls: true,
            preload: "metadata",
            "aria-label": tr("annotation.ui.voice_note_playback", "Voice note playback") + ": " + title,
            src: "data:" + (a.mimeType || "audio/webm") + ";base64," + a.audioBase64,
            className: "w-full",
            style: { height: 32 }
          }
        ) : /* @__PURE__ */ React.createElement("div", { className: "text-xs text-slate-600 italic px-1 py-2" }, tr("annotation.ui.no_audio_attached_recording_may_have", "No audio attached (recording may have failed).")))
      );
    }
    function RecordingOverlay({ x, y, elapsedSec, onStop, onCancel }) {
      const pct = Math.min(100, (elapsedSec || 0) / VOICE_MAX_SECONDS * 100);
      const boxRef = React.useRef(null);
      const stopBtnRef = React.useRef(null);
      const [clampedLeft, setClampedLeft] = React.useState(null);
      React.useEffect(function() {
        if (boxRef.current) {
          setClampedLeft(_clampedOverlayLeft((x || 0) - 14, 280, boxRef.current));
        }
        if (stopBtnRef.current) {
          try {
            stopBtnRef.current.focus();
          } catch (_) {
          }
        }
        announceAnnotationMove(tr("annotation.ui.voice_recording_started_sr", "Voice note recording started."));
      }, []);
      return /* @__PURE__ */ React.createElement(
        "div",
        {
          ref: boxRef,
          "data-allo-anno": "true",
          "data-allo-recording": "true",
          "data-help-key": "annotation_recording_overlay",
          className: "absolute z-[55] shadow-xl rounded-lg",
          role: "region",
          "aria-label": tr("annotation.ui.voice_note_recording_in_progress", "Voice note recording in progress"),
          style: {
            top: (y || 0) - 14,
            left: clampedLeft !== null ? clampedLeft : Math.max(4, (x || 0) - 14),
            minWidth: 220,
            maxWidth: "min(280px, calc(100vw - 1.5rem))",
            background: "white",
            border: "2px solid #dc2626"
          },
          onClick: function(e) {
            e.stopPropagation();
          },
          onKeyDown: function(e) {
            if (e && (e.isComposing || e.nativeEvent && e.nativeEvent.isComposing || e.keyCode === 229)) return;
            if (e.key === "Escape" && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey && typeof onCancel === "function") {
              e.preventDefault();
              e.stopPropagation();
              onCancel();
            }
          }
        },
        /* @__PURE__ */ React.createElement("div", { "data-allo-recording-header": "true", className: "flex items-center gap-2 px-3 py-2 text-xs font-bold rounded-t-lg", style: { background: "#b91c1c", color: "white" } }, /* @__PURE__ */ React.createElement("span", { className: "inline-block w-2 h-2 rounded-full bg-white animate-pulse motion-reduce:animate-none", "aria-hidden": "true" }), /* @__PURE__ */ React.createElement("span", null, tr("annotation.ui.recording", "RECORDING")), /* @__PURE__ */ React.createElement("span", { className: "ms-auto font-mono" }, Math.floor(elapsedSec || 0), "s / ", VOICE_MAX_SECONDS, "s")),
        /* @__PURE__ */ React.createElement("div", { className: "px-3 py-2" }, /* @__PURE__ */ React.createElement("div", { className: "w-full h-1.5 rounded-full bg-slate-200 overflow-hidden", role: "progressbar", "aria-label": tr("annotation.ui.voice_note_recording_time", "Voice note recording time"), "aria-valuemin": 0, "aria-valuemax": VOICE_MAX_SECONDS, "aria-valuenow": Math.min(VOICE_MAX_SECONDS, Math.floor(elapsedSec || 0)) }, /* @__PURE__ */ React.createElement("div", { className: "h-full bg-red-600 transition-all motion-reduce:transition-none", style: { width: pct + "%" } })), /* @__PURE__ */ React.createElement("div", { "data-allo-recording-actions": "true", onKeyDown: function(e) {
          if (e.defaultPrevented || e.isComposing || e.nativeEvent && e.nativeEvent.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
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
          btns[next] && btns[next].focus();
        }, className: "flex items-center justify-end gap-2 mt-2" }, /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            onClick: onCancel,
            className: "min-h-11 px-3 py-1.5 rounded text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600",
            "aria-label": t("a11y.cancel_recording") || "Cancel recording"
          },
          tr("annotation.ui.cancel", "Cancel")
        ), /* @__PURE__ */ React.createElement(
          "button",
          {
            ref: stopBtnRef,
            type: "button",
            "data-allo-recording-stop": "true",
            "data-help-key": "annotation_recording_stop",
            onClick: onStop,
            className: "min-h-11 px-3.5 py-1.5 rounded text-xs font-bold text-white bg-red-700 hover:bg-red-800 flex items-center gap-1.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600",
            "aria-label": t("a11y.stop_save_recording") || "Stop and save recording"
          },
          /* @__PURE__ */ React.createElement("span", { className: "inline-block w-2 h-2 bg-white", "aria-hidden": "true" }),
          " ",
          tr("annotation.ui.stop", "Stop")
        )))
      );
    }
    function HighlightOverlay({ a, onDelete }) {
      const [hovered, setHovered] = React.useState(false);
      if (!a || !Array.isArray(a.rects) || a.rects.length === 0) return null;
      const palette = _ownAnno(HIGHLIGHT_COLORS, a.color) || HIGHLIGHT_COLORS.yellow;
      const title = buildStickerTitle(a) || "Highlight";
      const tagPrefix = typeof a.tag === "string" && a.tag.trim() ? "[" + a.tag.trim() + "] " : "";
      const titleText = tagPrefix + (a.text ? '"' + a.text.slice(0, 80) + (a.text.length > 80 ? "\u2026" : "") + '"  ' : "") + title;
      return /* @__PURE__ */ React.createElement(React.Fragment, null, a.rects.map(function(r, idx) {
        return /* @__PURE__ */ React.createElement(
          "div",
          {
            role: "img",
            key: a.id + ":" + idx,
            "data-allo-highlight-rect": "true",
            "data-allo-anno": "true",
            className: "absolute pointer-events-none z-40",
            style: {
              top: r.y,
              left: r.x,
              width: r.w,
              height: r.h,
              background: palette.fill,
              borderRadius: 2,
              boxSizing: "border-box",
              borderBottom: palette.underline || "1px solid " + palette.border
            },
            title: titleText,
            "aria-label": tr("annotation.ui.highlight", "Highlight:") + " " + titleText
          }
        );
      }), a.rects.slice(1).map(function(r, idx) {
        return /* @__PURE__ */ React.createElement(
          "div",
          {
            key: a.id + ":hit:" + idx,
            "data-allo-anno": "true",
            className: "absolute pointer-events-auto z-30",
            style: { top: r.y, left: r.x, width: r.w, height: r.h, background: "transparent" },
            onMouseEnter: function() {
              setHovered(true);
            },
            onMouseLeave: function() {
              setHovered(false);
            }
          }
        );
      }), /* @__PURE__ */ React.createElement(
        "div",
        {
          "data-allo-anno": "true",
          "data-help-key": "annotation_highlight_overlay",
          className: "group absolute pointer-events-auto z-30",
          style: {
            top: a.rects[0].y,
            left: a.rects[0].x,
            width: a.rects[0].w,
            height: a.rects[0].h,
            background: "transparent"
          },
          onMouseEnter: function() {
            setHovered(true);
          },
          onMouseLeave: function() {
            setHovered(false);
          }
        },
        typeof onDelete === "function" && /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            "data-allo-anno-del": "true",
            "data-help-key": "annotation_highlight_delete",
            onClick: function(e) {
              e.stopPropagation();
              onDelete(a.id);
            },
            className: "alloflow-anno-touch-reveal absolute pointer-events-auto group-hover:opacity-100 group-focus-within:opacity-100 hover:opacity-100 focus:opacity-100 focus-visible:opacity-100 transition-opacity motion-reduce:transition-none " + (hovered ? "opacity-100" : "opacity-0"),
            style: {
              top: -12,
              right: -12,
              width: 24,
              height: 24,
              borderRadius: "50%",
              background: "white",
              border: "1px solid " + palette.border,
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#475569",
              lineHeight: 1,
              zIndex: 50
            },
            "aria-label": t("a11y.delete_highlight") || "Delete highlight",
            title: tr("annotation.ui.delete_highlight", "Delete highlight")
          },
          "\u2715"
        )
      ));
    }
    function DrawingOverlay({ a, onDelete }) {
      if (!a) return null;
      const shape = a.shape || "free";
      const stroke = safeDrawColor(a.color);
      const w = typeof a.width === "number" ? a.width : 4;
      let bbx = a.x, bby = a.y, bbw = a.w, bbh = a.h;
      if (bbx == null || bby == null || bbw == null || bbh == null) {
        if (Array.isArray(a.points) && a.points.length > 0) {
          let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
          for (let i = 0; i < a.points.length; i++) {
            const p = a.points[i];
            if (p.x < minX) minX = p.x;
            if (p.y < minY) minY = p.y;
            if (p.x > maxX) maxX = p.x;
            if (p.y > maxY) maxY = p.y;
          }
          bbx = minX - w;
          bby = minY - w;
          bbw = maxX - minX + w * 2;
          bbh = maxY - minY + w * 2;
        } else {
          return null;
        }
      }
      const pad = w + 6;
      const svgX = bbx - pad, svgY = bby - pad;
      const svgW = bbw + pad * 2, svgH = bbh + pad * 2;
      const localX = (worldX) => (worldX - svgX).toFixed(1);
      const localY = (worldY) => (worldY - svgY).toFixed(1);
      let shapeNode = null;
      if (shape === "free") {
        if (!Array.isArray(a.points) || a.points.length < 2) return null;
        let d = "";
        for (let i = 0; i < a.points.length; i++) {
          d += (i === 0 ? "M" : " L") + localX(a.points[i].x) + " " + localY(a.points[i].y);
        }
        shapeNode = /* @__PURE__ */ React.createElement("path", { d, fill: "none", stroke, strokeWidth: w, strokeLinecap: "round", strokeLinejoin: "round" });
      } else if (shape === "line" || shape === "arrow") {
        const sx = a.start && a.start.x != null ? a.start.x : bbx;
        const sy = a.start && a.start.y != null ? a.start.y : bby;
        const ex = a.end && a.end.x != null ? a.end.x : bbx + bbw;
        const ey = a.end && a.end.y != null ? a.end.y : bby + bbh;
        const lineEl = /* @__PURE__ */ React.createElement("line", { x1: localX(sx), y1: localY(sy), x2: localX(ex), y2: localY(ey), stroke, strokeWidth: w, strokeLinecap: "round" });
        if (shape === "arrow") {
          const dx = ex - sx, dy = ey - sy;
          const len = Math.sqrt(dx * dx + dy * dy) || 1;
          const ux = dx / len, uy = dy / len;
          const px = -uy, py = ux;
          const ah = Math.max(8, Math.min(24, w * 3));
          const tipX = ex, tipY = ey;
          const baseX = ex - ux * ah, baseY = ey - uy * ah;
          const v1x = baseX + px * (ah * 0.5), v1y = baseY + py * (ah * 0.5);
          const v2x = baseX - px * (ah * 0.5), v2y = baseY - py * (ah * 0.5);
          shapeNode = /* @__PURE__ */ React.createElement(React.Fragment, null, lineEl, /* @__PURE__ */ React.createElement(
            "polygon",
            {
              points: [
                localX(tipX) + "," + localY(tipY),
                localX(v1x) + "," + localY(v1y),
                localX(v2x) + "," + localY(v2y)
              ].join(" "),
              fill: stroke,
              stroke,
              strokeWidth: 1,
              strokeLinejoin: "round"
            }
          ));
        } else {
          shapeNode = lineEl;
        }
      } else if (shape === "rect") {
        shapeNode = /* @__PURE__ */ React.createElement("rect", { x: localX(bbx + w), y: localY(bby + w), width: Math.max(1, bbw - w * 2), height: Math.max(1, bbh - w * 2), fill: "none", stroke, strokeWidth: w, strokeLinejoin: "round" });
      } else if (shape === "circle") {
        const cx = bbx + bbw / 2, cy = bby + bbh / 2;
        const rx = Math.max(1, (bbw - w * 2) / 2);
        const ry = Math.max(1, (bbh - w * 2) / 2);
        shapeNode = /* @__PURE__ */ React.createElement("ellipse", { cx: localX(cx), cy: localY(cy), rx, ry, fill: "none", stroke, strokeWidth: w });
      }
      const shapeLabel = _ownAnno(DRAW_SHAPE_LABELS, shape) || "Drawing";
      const title = buildStickerTitle(a) || shapeLabel;
      return /* @__PURE__ */ React.createElement(
        "div",
        {
          role: "group",
          "data-allo-anno": "true",
          "data-help-key": "annotation_drawing_overlay",
          className: "absolute pointer-events-none z-40",
          style: { top: svgY, left: svgX, width: svgW, height: svgH },
          "aria-label": shapeLabel + ": " + title,
          title
        },
        /* @__PURE__ */ React.createElement("svg", { width: svgW, height: svgH, style: { display: "block", overflow: "visible" }, "aria-hidden": "true" }, shapeNode),
        typeof onDelete === "function" && /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            "data-allo-anno-del": "true",
            "data-help-key": "annotation_drawing_delete",
            onClick: function(e) {
              e.stopPropagation();
              onDelete(a.id);
            },
            className: "alloflow-anno-touch-reveal absolute pointer-events-auto opacity-0 hover:opacity-100 focus:opacity-100 focus-visible:opacity-100 transition-opacity motion-reduce:transition-none",
            style: {
              top: 0,
              right: 0,
              width: 24,
              height: 24,
              borderRadius: "50%",
              background: "white",
              border: "1px solid " + stroke,
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#475569",
              lineHeight: 1
            },
            "aria-label": t("a11y.delete_drawing") || "Delete drawing",
            title: tr("annotation.ui.delete_drawing", "Delete drawing")
          },
          "\u2715"
        )
      );
    }
    const ERASER_RADIUS = 18;
    function _distToSegmentSq(px, py, x1, y1, x2, y2) {
      const vx = x2 - x1, vy = y2 - y1;
      const lenSq = vx * vx + vy * vy;
      if (lenSq <= 1e-4) {
        const dx2 = px - x1, dy2 = py - y1;
        return dx2 * dx2 + dy2 * dy2;
      }
      const tParam = Math.max(0, Math.min(1, ((px - x1) * vx + (py - y1) * vy) / lenSq));
      const projX = x1 + tParam * vx;
      const projY = y1 + tParam * vy;
      const dx = px - projX, dy = py - projY;
      return dx * dx + dy * dy;
    }
    function _annotationHit(a, px, py, radius) {
      if (!a) return false;
      const r = radius || ERASER_RADIUS;
      const rSq = r * r;
      if (a.kind === "draw") {
        const shape = a.shape || "free";
        if (shape === "free" && Array.isArray(a.points) && a.points.length > 0) {
          if (a.points.length === 1) {
            const dx = px - a.points[0].x, dy = py - a.points[0].y;
            return dx * dx + dy * dy <= rSq;
          }
          for (let i = 0; i < a.points.length - 1; i++) {
            const p1 = a.points[i], p2 = a.points[i + 1];
            if (_distToSegmentSq(px, py, p1.x, p1.y, p2.x, p2.y) <= rSq) return true;
          }
          return false;
        }
        if ((shape === "line" || shape === "arrow") && a.start && a.end) {
          return _distToSegmentSq(px, py, a.start.x, a.start.y, a.end.x, a.end.y) <= rSq;
        }
      }
      if (a.kind === "highlight" && Array.isArray(a.rects)) {
        for (let i = 0; i < a.rects.length; i++) {
          const rect = a.rects[i];
          if (px >= rect.x - r && px <= rect.x + rect.w + r && py >= rect.y - r && py <= rect.y + rect.h + r) return true;
        }
        return false;
      }
      if (a.kind === "sticker" || a.kind === "note" || a.kind === "voice") {
        const cx = a.x || 0, cy = a.y || 0;
        const dx = px - cx, dy = py - cy;
        return Math.sqrt(dx * dx + dy * dy) <= 18 + r;
      }
      if (a.kind === "draw" && a.x != null && a.y != null && a.w != null && a.h != null) {
        return px >= a.x - r && px <= a.x + a.w + r && py >= a.y - r && py <= a.y + a.h + r;
      }
      return false;
    }
    function DrawingCapture({ active, color, width, shape, onCommit, onErase, annotations, isTeacher }) {
      const [stroke, setStroke] = React.useState(null);
      const strokeRef = React.useRef(null);
      const [eraseCursor, setEraseCursor] = React.useState(null);
      const [surfaceDims, setSurfaceDims] = React.useState(null);
      const hostRef = React.useRef(null);
      const drawingRef = React.useRef(false);
      React.useEffect(function() {
        if (!active) {
          drawingRef.current = false;
          strokeRef.current = null;
          setStroke(null);
          setEraseCursor(null);
          setSurfaceDims(null);
          return void 0;
        }
        const syncDims = function() {
          const parent = hostRef.current && (findAnnoHost(hostRef.current) || hostRef.current.parentElement);
          if (!parent) return;
          const w = parent.scrollWidth || parent.clientWidth || 0;
          const h = parent.scrollHeight || parent.clientHeight || 0;
          if (w > 0 && h > 0) setSurfaceDims({ width: w, height: h });
        };
        syncDims();
        if (typeof window !== "undefined") window.addEventListener("resize", syncDims);
        return function() {
          if (typeof window !== "undefined") window.removeEventListener("resize", syncDims);
        };
      }, [active]);
      const sh = shape || "free";
      const isErase = sh === "erase";
      if (!active) return null;
      const c = safeDrawColor(color);
      function getXY(e, host) {
        const rect = host.getBoundingClientRect();
        return { x: e.clientX - rect.left + (host.scrollLeft || 0), y: e.clientY - rect.top + (host.scrollTop || 0) };
      }
      function performErase(x, y) {
        if (!Array.isArray(annotations) || typeof onErase !== "function") return;
        for (let i = 0; i < annotations.length; i++) {
          const a = annotations[i];
          if (!a) continue;
          if (isTeacher !== true && a.author !== "student") continue;
          if (_annotationHit(a, x, y, ERASER_RADIUS)) {
            onErase(a.id);
          }
        }
      }
      function pointerDown(e) {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        e.preventDefault();
        e.stopPropagation();
        drawingRef.current = true;
        const host = e.currentTarget;
        const { x, y } = getXY(e, host);
        try {
          host.setPointerCapture(e.pointerId);
        } catch (_) {
        }
        if (isErase) {
          setEraseCursor({ x, y });
          performErase(x, y);
          return;
        }
        const initial = sh === "free" ? { shape: "free", points: [{ x, y }], color, width } : { shape: sh, start: { x, y }, end: { x, y }, color, width };
        strokeRef.current = initial;
        setStroke(initial);
      }
      function pointerMove(e) {
        if (drawingRef.current) {
          e.preventDefault();
          e.stopPropagation();
        }
        const host = e.currentTarget;
        const { x, y } = getXY(e, host);
        if (isErase) {
          setEraseCursor({ x, y });
          if (drawingRef.current) {
            e.preventDefault();
            e.stopPropagation();
            performErase(x, y);
          }
          return;
        }
        if (!drawingRef.current) return;
        const prev = strokeRef.current;
        if (!prev) return;
        let next;
        if (prev.shape === "free") {
          const last = prev.points[prev.points.length - 1];
          if (last && Math.abs(last.x - x) < 1.2 && Math.abs(last.y - y) < 1.2) return;
          next = Object.assign({}, prev, { points: prev.points.concat([{ x, y }]) });
        } else {
          next = Object.assign({}, prev, { end: { x, y } });
        }
        strokeRef.current = next;
        setStroke(next);
      }
      function pointerUp(e) {
        if (!drawingRef.current) {
          if (isErase) setEraseCursor(null);
          return;
        }
        e.preventDefault();
        e.stopPropagation();
        drawingRef.current = false;
        try {
          e.currentTarget.releasePointerCapture(e.pointerId);
        } catch (_) {
        }
        if (isErase) {
          return;
        }
        const prev = strokeRef.current || stroke;
        strokeRef.current = null;
        setStroke(null);
        if (!prev || typeof onCommit !== "function") return;
        if (prev.shape === "free") {
          if (prev.points.length < 2) return;
          onCommit(prev);
        } else {
          const dx = prev.end.x - prev.start.x, dy = prev.end.y - prev.start.y;
          if (Math.abs(dx) < 2 && Math.abs(dy) < 2) return;
          onCommit(prev);
        }
      }
      function pointerLeave() {
        if (isErase) setEraseCursor(null);
      }
      const renderPreview = () => {
        if (!stroke) return null;
        if (stroke.shape === "free") {
          let d = "";
          for (let i = 0; i < stroke.points.length; i++) {
            const p = stroke.points[i];
            d += (i === 0 ? "M" : " L") + p.x.toFixed(1) + " " + p.y.toFixed(1);
          }
          return /* @__PURE__ */ React.createElement("path", { d, fill: "none", stroke: c, strokeWidth: width, strokeLinecap: "round", strokeLinejoin: "round" });
        }
        const sx = stroke.start.x, sy = stroke.start.y, ex = stroke.end.x, ey = stroke.end.y;
        if (stroke.shape === "line") {
          return /* @__PURE__ */ React.createElement("line", { x1: sx, y1: sy, x2: ex, y2: ey, stroke: c, strokeWidth: width, strokeLinecap: "round" });
        }
        if (stroke.shape === "arrow") {
          const dx = ex - sx, dy = ey - sy;
          const len = Math.sqrt(dx * dx + dy * dy) || 1;
          const ux = dx / len, uy = dy / len, qx = -uy, qy = ux;
          const ah = Math.max(8, Math.min(24, width * 3));
          const baseX = ex - ux * ah, baseY = ey - uy * ah;
          const v1x = baseX + qx * (ah * 0.5), v1y = baseY + qy * (ah * 0.5);
          const v2x = baseX - qx * (ah * 0.5), v2y = baseY - qy * (ah * 0.5);
          return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("line", { x1: sx, y1: sy, x2: ex, y2: ey, stroke: c, strokeWidth: width, strokeLinecap: "round" }), /* @__PURE__ */ React.createElement("polygon", { points: ex + "," + ey + " " + v1x + "," + v1y + " " + v2x + "," + v2y, fill: c, stroke: c, strokeWidth: 1 }));
        }
        if (stroke.shape === "rect") {
          const rx = Math.min(sx, ex), ry = Math.min(sy, ey);
          const rw = Math.abs(ex - sx), rh = Math.abs(ey - sy);
          return /* @__PURE__ */ React.createElement("rect", { x: rx, y: ry, width: rw, height: rh, fill: "none", stroke: c, strokeWidth: width });
        }
        if (stroke.shape === "circle") {
          const cx = (sx + ex) / 2, cy = (sy + ey) / 2;
          const rx = Math.abs(ex - sx) / 2, ry = Math.abs(ey - sy) / 2;
          return /* @__PURE__ */ React.createElement("ellipse", { cx, cy, rx, ry, fill: "none", stroke: c, strokeWidth: width });
        }
        return null;
      };
      const cursorStyle = isErase ? "cell" : "crosshair";
      return /* @__PURE__ */ React.createElement(
        "div",
        {
          role: "group",
          ref: hostRef,
          "data-allo-anno": "true",
          className: "absolute inset-0 z-[60]",
          style: {
            cursor: cursorStyle,
            touchAction: "none",
            minWidth: surfaceDims ? surfaceDims.width : "100%",
            minHeight: surfaceDims ? surfaceDims.height : "100%"
          },
          onPointerDown: pointerDown,
          onPointerMove: pointerMove,
          onPointerUp: pointerUp,
          onPointerCancel: pointerUp,
          onPointerLeave: pointerLeave,
          "aria-label": isErase ? tr("annotation.ui.eraser_surface", "Eraser surface") : tr("annotation.ui.drawing_surface", "Drawing surface")
        },
        stroke && /* @__PURE__ */ React.createElement("svg", { width: "100%", height: "100%", style: { display: "block", position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }, "aria-hidden": "true" }, renderPreview()),
        isErase && eraseCursor ? /* @__PURE__ */ React.createElement(
          "div",
          {
            "aria-hidden": "true",
            style: {
              position: "absolute",
              top: eraseCursor.y - ERASER_RADIUS,
              left: eraseCursor.x - ERASER_RADIUS,
              width: ERASER_RADIUS * 2,
              height: ERASER_RADIUS * 2,
              border: "2px dashed #ef4444",
              borderRadius: "50%",
              background: "rgba(239,68,68,0.08)",
              pointerEvents: "none"
            }
          }
        ) : null
      );
    }
    function Overlay({ annotations, mode, isTeacher, onNoteChange, onNoteDelete, onHighlightDelete, onVoiceDelete, onDrawDelete, onMove, onSafetyFlag, t: hostT }) {
      if (typeof hostT === "function") _alloW2PropT = hostT;
      if (typeof hostT === "function") _captureHostT({ t: hostT });
      if (!Array.isArray(annotations) || annotations.length === 0) return null;
      const migrated = migrateLegacyShape(annotations);
      const dragMode = !mode || mode === "off";
      function canModify(a) {
        if (isTeacher) return true;
        return !!(a && a.author === "student");
      }
      function canDrag(a) {
        if (!dragMode || !onMove) return false;
        return canModify(a);
      }
      return /* @__PURE__ */ React.createElement(React.Fragment, null, migrated.map(function(a) {
        if (!a) return null;
        const allowed = canModify(a);
        if (a.kind === "note") {
          return /* @__PURE__ */ React.createElement(NoteBubble, { key: a.id, a, isTeacher, onSafetyFlag, onChange: allowed ? onNoteChange : void 0, onDelete: allowed ? onNoteDelete : void 0, draggable: canDrag(a), onMove });
        }
        if (a.kind === "highlight") {
          return /* @__PURE__ */ React.createElement(HighlightOverlay, { key: a.id, a, onDelete: allowed ? onHighlightDelete : void 0 });
        }
        if (a.kind === "voice") {
          if (a.pending) return null;
          return /* @__PURE__ */ React.createElement(VoiceNoteBubble, { key: a.id, a, onDelete: allowed ? onVoiceDelete : void 0, draggable: canDrag(a), onMove });
        }
        if (a.kind === "draw") {
          return /* @__PURE__ */ React.createElement(DrawingOverlay, { key: a.id, a, onDelete: allowed ? onDrawDelete : void 0 });
        }
        return /* @__PURE__ */ React.createElement(StickerNode, { key: a.id, s: a, draggable: canDrag(a), onMove });
      }));
    }
    function Toolbar(props) {
      if (props && typeof props.t === "function") _alloW2PropT = props.t;
      const Smile = window.AlloIcons && window.AlloIcons.Smile || null;
      const StickyNote = window.AlloIcons && window.AlloIcons.StickyNote || null;
      const Highlighter = window.AlloIcons && window.AlloIcons.Highlighter || null;
      const Mic = window.AlloIcons && window.AlloIcons.Mic || null;
      const Trash2 = window.AlloIcons && window.AlloIcons.Trash2 || null;
      const tt = typeof props.t === "function" ? props.t : (k) => t(k);
      _captureHostT(props);
      let mode = props.mode;
      if (mode == null) mode = props.isStickerMode ? "sticker" : "";
      const stickerType = props.stickerType || "star";
      const noteColor = props.noteColor || "yellow";
      const highlightColor = props.highlightColor || "yellow";
      const highlightScheme = _ownAnno(HIGHLIGHT_SCHEMES, props.highlightScheme) ? props.highlightScheme : "close_reading";
      const activeScheme = HIGHLIGHT_SCHEMES[highlightScheme] || HIGHLIGHT_SCHEMES.close_reading;
      const onSetMode = props.onSetMode || function() {
      };
      const onPickType = props.onPickType || function() {
      };
      const onPickNoteColor = props.onPickNoteColor || function() {
      };
      const onPickHighlightColor = props.onPickHighlightColor || function() {
      };
      const onPickHighlightScheme = props.onPickHighlightScheme || function() {
      };
      const onClear = props.onClear || function() {
      };
      const onPickTemplate = props.onPickTemplate || function() {
      };
      const noteTemplate = props.noteTemplate || "";
      const isTeacher = !!props.isTeacher;
      const drawColor = props.drawColor || "red";
      const drawWidth = typeof props.drawWidth === "number" ? props.drawWidth : 4;
      const drawShape = props.drawShape || "free";
      const onPickDrawColor = props.onPickDrawColor || function() {
      };
      const onPickDrawWidth = props.onPickDrawWidth || function() {
      };
      const onPickDrawShape = props.onPickDrawShape || function() {
      };
      const templateSet = isTeacher ? TEACHER_NOTE_TEMPLATES : STUDENT_NOTE_TEMPLATES;
      const onToggleMode = props.onToggleMode;
      const toggleStickerMode = function() {
        if (onToggleMode) {
          onToggleMode();
          return;
        }
        onSetMode(mode === "sticker" ? "" : "sticker");
      };
      const toggleNoteMode = function() {
        onSetMode(mode === "note" ? "" : "note");
      };
      const toggleHighlightMode = function() {
        onSetMode(mode === "highlight" ? "" : "highlight");
      };
      const toggleVoiceMode = function() {
        onSetMode(mode === "voice" ? "" : "voice");
      };
      const toggleDrawMode = function() {
        onSetMode(mode === "draw" ? "" : "draw");
      };
      return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          "data-anno-toolbar-btn": "true",
          onClick: toggleStickerMode,
          className: "min-h-11 min-w-11 py-2 rounded-full transition-all motion-reduce:transition-none flex items-center justify-center gap-1 text-xs font-bold px-2.5 me-1 " + (mode === "sticker" ? "bg-indigo-100 text-indigo-800 ring-2 ring-indigo-200" : "text-slate-700 hover:bg-slate-100"),
          title: tt("toolbar.stickers_tooltip"),
          "aria-pressed": mode === "sticker"
        },
        Smile ? /* @__PURE__ */ React.createElement(Smile, { size: 14 }) : /* @__PURE__ */ React.createElement("span", null, "\u{1F642}"),
        " ",
        tt("toolbar.stickers_label")
      ), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          "data-anno-toolbar-btn": "true",
          onClick: toggleNoteMode,
          className: "min-h-11 min-w-11 py-2 rounded-full transition-all motion-reduce:transition-none flex items-center justify-center gap-1 text-xs font-bold px-2.5 me-1 " + (mode === "note" ? "bg-amber-100 text-amber-900 ring-2 ring-amber-300" : "text-slate-700 hover:bg-slate-100"),
          title: tr("annotation.ui.sticky_note_click_anywhere_to_leave", "Sticky note: click anywhere to leave a note"),
          "aria-pressed": mode === "note"
        },
        StickyNote ? /* @__PURE__ */ React.createElement(StickyNote, { size: 14 }) : /* @__PURE__ */ React.createElement("span", null, "\u{1F4DD}"),
        " ",
        tr("annotation.ui.note", "Note")
      ), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          "data-anno-toolbar-btn": "true",
          onClick: toggleHighlightMode,
          className: "min-h-11 min-w-11 py-2 rounded-full transition-all motion-reduce:transition-none flex items-center justify-center gap-1 text-xs font-bold px-2.5 me-1 " + (mode === "highlight" ? "bg-yellow-100 text-yellow-900 ring-2 ring-yellow-300" : "text-slate-700 hover:bg-slate-100"),
          title: tr("annotation.ui.highlighter_select_text_to_highlight", "Highlighter: select text to highlight"),
          "aria-pressed": mode === "highlight"
        },
        Highlighter ? /* @__PURE__ */ React.createElement(Highlighter, { size: 14 }) : /* @__PURE__ */ React.createElement("span", null, "\u{1F58D}"),
        " ",
        tr("annotation.ui.highlight_2", "Highlight")
      ), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          "data-anno-toolbar-btn": "true",
          onClick: toggleVoiceMode,
          className: "min-h-11 min-w-11 py-2 rounded-full transition-all motion-reduce:transition-none flex items-center justify-center gap-1 text-xs font-bold px-2.5 me-1 " + (mode === "voice" ? "bg-red-100 text-red-800 ring-2 ring-red-200" : "text-slate-700 hover:bg-slate-100"),
          title: tr("annotation.ui.voice_note_click_to_start_recording", "Voice note: click to start recording (max 60s, stays local)"),
          "aria-pressed": mode === "voice"
        },
        Mic ? /* @__PURE__ */ React.createElement(Mic, { size: 14 }) : /* @__PURE__ */ React.createElement("span", null, "\u{1F3A4}"),
        " ",
        tr("annotation.ui.voice", "Voice")
      ), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          "data-anno-toolbar-btn": "true",
          onClick: toggleDrawMode,
          className: "min-h-11 min-w-11 py-2 rounded-full transition-all motion-reduce:transition-none flex items-center justify-center gap-1 text-xs font-bold px-2.5 me-1 " + (mode === "draw" ? "bg-fuchsia-100 text-fuchsia-800 ring-2 ring-fuchsia-200" : "text-slate-700 hover:bg-slate-100"),
          title: tr("annotation.ui.drawing_freehand_pen_overlay", "Drawing: freehand pen overlay"),
          "aria-pressed": mode === "draw"
        },
        /* @__PURE__ */ React.createElement("span", null, "\u270F\uFE0F"),
        " ",
        tr("annotation.ui.draw", "Draw")
      ), mode === "sticker" && /* @__PURE__ */ React.createElement("div", { "data-anno-sub-bar": "true", className: "flex items-center gap-1 animate-in motion-reduce:animate-none slide-in-from-left-2 duration-200 border-s border-slate-200 ps-1" }, STICKER_TYPES.map(function(type) {
        return /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            "aria-label": type,
            "aria-pressed": stickerType === type,
            key: type,
            onClick: function() {
              onPickType(type);
            },
            className: "w-6 h-6 flex items-center justify-center rounded-full text-sm hover:scale-125 transition-transform motion-reduce:transition-none motion-reduce:transform-none " + (stickerType === type ? "bg-indigo-50 shadow-sm scale-110 ring-1 ring-indigo-200" : "opacity-60 hover:opacity-100")
          },
          STICKER_ICONS[type]
        );
      }), /* @__PURE__ */ React.createElement("div", { className: "w-px h-4 bg-slate-200 mx-1" }), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          onClick: onClear,
          className: "w-6 h-6 inline-flex items-center justify-center text-slate-700 hover:text-red-700 rounded-full",
          title: tt("toolbar.clear_stickers"),
          "aria-label": tt("toolbar.clear_stickers")
        },
        Trash2 ? /* @__PURE__ */ React.createElement(Trash2, { size: 12 }) : /* @__PURE__ */ React.createElement("span", null, "\u{1F5D1}")
      )), mode === "note" && /* @__PURE__ */ React.createElement("div", { "data-anno-sub-bar": "true", className: "flex items-center gap-1 animate-in motion-reduce:animate-none slide-in-from-left-2 duration-200 border-s border-slate-200 ps-1" }, NOTE_COLOR_KEYS.map(function(key) {
        const palette = NOTE_COLORS[key];
        return /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            key,
            "data-anno-swatch": "true",
            "aria-label": tr("annotation.ui.note_color", "Note color") + " " + key,
            "aria-pressed": noteColor === key,
            onClick: function() {
              onPickNoteColor(key);
            },
            className: "w-6 h-6 rounded transition-transform motion-reduce:transition-none motion-reduce:transform-none hover:scale-125 " + (noteColor === key ? "ring-2 ring-amber-500 scale-110" : "opacity-70 hover:opacity-100"),
            style: { background: palette.fill, border: "2px solid " + palette.border },
            title: key
          }
        );
      }), /* @__PURE__ */ React.createElement("div", { className: "w-px h-4 bg-slate-200 mx-1" }), /* @__PURE__ */ React.createElement(
        "select",
        {
          value: noteTemplate,
          onChange: function(e) {
            onPickTemplate(e.target.value);
          },
          className: "text-xs font-bold bg-amber-50 text-amber-900 border border-amber-300 rounded px-1.5 py-0.5 cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-400 max-w-[150px]",
          "aria-label": tt("a11y.note_template"),
          title: noteTemplate ? tr("annotation.ui.template_active_next_note_auto_fills", "Template active: next note auto-fills") : tr("annotation.ui.pick_a_template_to_auto_fill", "Pick a template to auto-fill the next note"),
          style: { minHeight: 24 }
        },
        /* @__PURE__ */ React.createElement("option", { value: "" }, tr("annotation.ui.custom_type", "Custom (type)")),
        templateSet.map(function(tmpl) {
          return /* @__PURE__ */ React.createElement("option", { key: tmpl.label, value: tmpl.content }, tmpl.label);
        })
      ), /* @__PURE__ */ React.createElement("div", { className: "w-px h-4 bg-slate-200 mx-1" }), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          onClick: onClear,
          className: "w-6 h-6 inline-flex items-center justify-center text-slate-700 hover:text-red-700 rounded-full",
          title: tr("annotation.ui.clear_all_annotations", "Clear all annotations"),
          "aria-label": tt("a11y.clear_all_annotations")
        },
        Trash2 ? /* @__PURE__ */ React.createElement(Trash2, { size: 12 }) : /* @__PURE__ */ React.createElement("span", null, "\u{1F5D1}")
      )), mode === "highlight" && /* @__PURE__ */ React.createElement("div", { "data-anno-sub-bar": "true", className: "flex items-center gap-1 animate-in motion-reduce:animate-none slide-in-from-left-2 duration-200 border-s border-slate-200 ps-1" }, HIGHLIGHT_COLOR_KEYS.map(function(key) {
        const palette = HIGHLIGHT_COLORS[key];
        const tagName = activeScheme && activeScheme.tags ? activeScheme.tags[key] : "";
        return /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            key,
            "data-anno-swatch": "true",
            "aria-label": tr("annotation.ui.highlight_color", "Highlight color") + " " + key + (tagName ? " \u2014 " + tagName : ""),
            "aria-pressed": highlightColor === key,
            onClick: function() {
              onPickHighlightColor(key);
            },
            className: "w-6 h-6 rounded transition-transform motion-reduce:transition-none motion-reduce:transform-none hover:scale-125 " + (highlightColor === key ? "ring-2 ring-yellow-500 scale-110" : "opacity-70 hover:opacity-100"),
            style: { background: palette.fill, border: "2px solid " + palette.border, borderBottom: palette.underline || "2px solid " + palette.border },
            title: tagName ? key + ": " + tagName : key
          }
        );
      }), /* @__PURE__ */ React.createElement(
        "select",
        {
          "data-anno-highlight-scheme": "true",
          value: highlightScheme,
          onChange: function(e) {
            onPickHighlightScheme(e.target.value);
          },
          className: "text-xs font-bold bg-yellow-50 text-amber-900 border border-amber-300 rounded px-1.5 py-0.5 cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-400 max-w-[140px]",
          "aria-label": tr("annotation.ui.highlight_study_scheme", "Highlight study scheme"),
          title: tr("annotation.ui.highlight_study_scheme_tip", "Assign study meaning to highlight colors"),
          style: { minHeight: 24 }
        },
        HIGHLIGHT_SCHEME_KEYS.map(function(sk) {
          return /* @__PURE__ */ React.createElement("option", { key: sk, value: sk }, HIGHLIGHT_SCHEMES[sk].label);
        })
      ), activeScheme && activeScheme.tags && activeScheme.tags[highlightColor] && /* @__PURE__ */ React.createElement("span", { className: "text-xs font-semibold text-slate-700 px-1", "aria-live": "polite" }, activeScheme.tags[highlightColor]), /* @__PURE__ */ React.createElement("div", { className: "w-px h-4 bg-slate-200 mx-1" }), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          onClick: onClear,
          className: "w-6 h-6 inline-flex items-center justify-center text-slate-700 hover:text-red-700 rounded-full",
          title: tr("annotation.ui.clear_all_annotations", "Clear all annotations"),
          "aria-label": tt("a11y.clear_all_annotations")
        },
        Trash2 ? /* @__PURE__ */ React.createElement(Trash2, { size: 12 }) : /* @__PURE__ */ React.createElement("span", null, "\u{1F5D1}")
      )), mode === "draw" && /* @__PURE__ */ React.createElement("div", { "data-anno-sub-bar": "true", className: "flex items-center gap-1 animate-in motion-reduce:animate-none slide-in-from-left-2 duration-200 border-s border-slate-200 ps-1" }, DRAW_SHAPES.map(function(sh) {
        const isErase = sh === "erase";
        return /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            key: sh,
            "aria-label": DRAW_SHAPE_LABELS[sh] || sh,
            "aria-pressed": drawShape === sh,
            onClick: function() {
              onPickDrawShape(sh);
            },
            className: "flex items-center justify-center rounded transition-transform motion-reduce:transition-none motion-reduce:transform-none hover:scale-125 " + (drawShape === sh ? isErase ? "ring-2 ring-red-500 scale-110 bg-red-50" : "ring-2 ring-fuchsia-500 scale-110 bg-fuchsia-50" : "opacity-70 hover:opacity-100"),
            style: { width: 24, height: 24, fontSize: 14 },
            title: DRAW_SHAPE_LABELS[sh]
          },
          /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, DRAW_SHAPE_ICONS[sh])
        );
      }), drawShape !== "erase" ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "w-px h-4 bg-slate-200 mx-1" }), DRAW_COLOR_KEYS.map(function(key) {
        const c = DRAW_COLORS[key];
        return /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            key,
            "data-anno-swatch": "true",
            "aria-label": tr("annotation.ui.draw_color", "Draw color") + " " + key,
            "aria-pressed": drawColor === key,
            onClick: function() {
              onPickDrawColor(key);
            },
            className: "w-6 h-6 rounded-full transition-transform motion-reduce:transition-none motion-reduce:transform-none hover:scale-125 " + (drawColor === key ? "ring-2 ring-fuchsia-500 scale-110" : "opacity-70 hover:opacity-100"),
            style: { background: c, border: "2px solid " + c },
            title: key
          }
        );
      }), (function() {
        const isCustom = DRAW_COLOR_KEYS.indexOf(drawColor) === -1;
        const currentHex = safeDrawColor(drawColor);
        return /* @__PURE__ */ React.createElement(
          "label",
          {
            className: "relative w-6 h-6 rounded-full overflow-hidden transition-transform motion-reduce:transition-none motion-reduce:transform-none hover:scale-125 cursor-pointer " + (isCustom ? "ring-2 ring-fuchsia-500 scale-110" : "opacity-70 hover:opacity-100"),
            style: {
              // Rainbow gradient hint that this swatch picks any color
              background: "conic-gradient(red, yellow, lime, cyan, blue, magenta, red)",
              border: "2px solid " + (isCustom ? currentHex : "#94a3b8")
            },
            title: tr("annotation.ui.pick_any_color", "Pick any color"),
            "aria-label": tr("annotation.ui.pick_a_custom_draw_color", "Pick a custom draw color")
          },
          isCustom ? /* @__PURE__ */ React.createElement(
            "span",
            {
              "aria-hidden": "true",
              style: {
                position: "absolute",
                inset: 0,
                background: currentHex,
                borderRadius: "50%"
              }
            }
          ) : null,
          /* @__PURE__ */ React.createElement(
            "input",
            {
              type: "color",
              value: currentHex,
              onChange: function(e) {
                onPickDrawColor(e.target.value);
              },
              className: "absolute inset-0 opacity-0 cursor-pointer",
              style: { width: "100%", height: "100%" },
              "aria-label": tr("annotation.ui.pick_any_color", "Pick any color")
            }
          )
        );
      })(), /* @__PURE__ */ React.createElement("div", { className: "w-px h-4 bg-slate-200 mx-1" }), DRAW_WIDTHS.map(function(w) {
        return /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            key: "w" + w,
            "aria-label": tr("annotation.ui.line_width", "Line width") + " " + w + "px",
            "aria-pressed": drawWidth === w,
            onClick: function() {
              onPickDrawWidth(w);
            },
            className: "flex items-center justify-center rounded transition-transform motion-reduce:transition-none motion-reduce:transform-none hover:scale-125 " + (drawWidth === w ? "ring-2 ring-fuchsia-500 scale-110 bg-fuchsia-50" : "opacity-70 hover:opacity-100"),
            style: { width: 24, height: 24 },
            title: w + "px"
          },
          /* @__PURE__ */ React.createElement("span", { "data-anno-width-bar": "true", style: { display: "inline-block", width: 12, height: w, borderRadius: w / 2, background: "#374151" } })
        );
      })) : null, /* @__PURE__ */ React.createElement("div", { className: "w-px h-4 bg-slate-200 mx-1" }), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          onClick: onClear,
          className: "w-6 h-6 inline-flex items-center justify-center text-slate-700 hover:text-red-700 rounded-full",
          title: tr("annotation.ui.clear_all_annotations", "Clear all annotations"),
          "aria-label": tt("a11y.clear_all_annotations")
        },
        Trash2 ? /* @__PURE__ */ React.createElement(Trash2, { size: 12 }) : /* @__PURE__ */ React.createElement("span", null, "\u{1F5D1}")
      )));
    }
    function createStickerFromClick(hostEl, evt, opts) {
      if (!hostEl || !evt) return null;
      const target = evt.target;
      if (!target) return null;
      if (target.tagName === "BUTTON" || target.tagName === "INPUT" || target.tagName === "TEXTAREA") return null;
      if (target.closest && target.closest("button")) return null;
      const rect = hostEl.getBoundingClientRect();
      const x = evt.clientX - rect.left + (hostEl.scrollLeft || 0);
      const y = evt.clientY - rect.top + (hostEl.scrollTop || 0);
      const o = opts || {};
      return {
        id: nextAnnotationId(),
        kind: "sticker",
        type: o.stickerType || "star",
        x,
        y,
        author: o.isTeacher ? "teacher" : "student",
        authorName: !o.isTeacher ? o.authorName || "" : "",
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      };
    }
    function createNoteFromClick(hostEl, evt, opts) {
      if (!hostEl || !evt) return null;
      const target = evt.target;
      if (!target) return null;
      if (target.tagName === "BUTTON" || target.tagName === "INPUT" || target.tagName === "TEXTAREA") return null;
      if (target.closest && target.closest("button")) return null;
      if (target.closest && target.closest("[data-allo-note-expanded]")) return null;
      const rect = hostEl.getBoundingClientRect();
      const x = evt.clientX - rect.left + (hostEl.scrollLeft || 0);
      const y = evt.clientY - rect.top + (hostEl.scrollTop || 0);
      const o = opts || {};
      const color = _ownAnno(NOTE_COLORS, o.color) ? o.color : "yellow";
      return {
        id: nextAnnotationId(),
        kind: "note",
        x,
        y,
        // Template support: if caller passes a pre-filled content string
        // (from the Templates picker), use it. Otherwise start empty and let
        // the inline editor open for typing.
        content: typeof o.templateContent === "string" ? o.templateContent : "",
        color,
        author: o.isTeacher ? "teacher" : "student",
        authorName: !o.isTeacher ? o.authorName || "" : "",
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      };
    }
    function createDrawingFromStroke(stroke, opts) {
      if (!stroke) return null;
      const o = opts || {};
      const shape = stroke.shape || "free";
      const w = typeof stroke.width === "number" ? stroke.width : 4;
      const color = _ownAnno(DRAW_COLORS, stroke.color) ? stroke.color : safeDrawColor(stroke.color);
      const base = {
        id: nextAnnotationId(),
        kind: "draw",
        shape,
        color,
        width: w,
        author: o.isTeacher ? "teacher" : "student",
        authorName: !o.isTeacher ? o.authorName || "" : "",
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      if (shape === "free") {
        if (!Array.isArray(stroke.points) || stroke.points.length < 2) return null;
        let minX2 = Infinity, minY2 = Infinity, maxX2 = -Infinity, maxY2 = -Infinity;
        for (let i = 0; i < stroke.points.length; i++) {
          const p = stroke.points[i];
          if (p.x < minX2) minX2 = p.x;
          if (p.y < minY2) minY2 = p.y;
          if (p.x > maxX2) maxX2 = p.x;
          if (p.y > maxY2) maxY2 = p.y;
        }
        return Object.assign(base, {
          points: stroke.points.slice(),
          x: minX2 - w,
          y: minY2 - w,
          w: maxX2 - minX2 + w * 2,
          h: maxY2 - minY2 + w * 2
        });
      }
      if (!stroke.start || !stroke.end) return null;
      const sx = stroke.start.x, sy = stroke.start.y;
      const ex = stroke.end.x, ey = stroke.end.y;
      if (Math.abs(ex - sx) < 2 && Math.abs(ey - sy) < 2) return null;
      const minX = Math.min(sx, ex), minY = Math.min(sy, ey);
      const maxX = Math.max(sx, ex), maxY = Math.max(sy, ey);
      return Object.assign(base, {
        start: { x: sx, y: sy },
        end: { x: ex, y: ey },
        x: minX - w,
        y: minY - w,
        w: maxX - minX + w * 2,
        h: maxY - minY + w * 2
      });
    }
    function createVoicePlaceholder(hostEl, evt, opts) {
      if (!hostEl || !evt) return null;
      const target = evt.target;
      if (!target) return null;
      if (target.tagName === "BUTTON" || target.tagName === "INPUT" || target.tagName === "TEXTAREA") return null;
      if (target.closest && target.closest("button")) return null;
      if (target.closest && target.closest("[data-allo-anno]")) return null;
      const rect = hostEl.getBoundingClientRect();
      const x = evt.clientX - rect.left + (hostEl.scrollLeft || 0);
      const y = evt.clientY - rect.top + (hostEl.scrollTop || 0);
      const o = opts || {};
      return {
        id: nextAnnotationId(),
        kind: "voice",
        x,
        y,
        audioBase64: null,
        // filled by attachAudioToVoiceNote on stop
        mimeType: null,
        durationSec: null,
        pending: true,
        // flag: don't render the bubble until audio attached
        author: o.isTeacher ? "teacher" : "student",
        authorName: !o.isTeacher ? o.authorName || "" : "",
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      };
    }
    function attachAudioToVoiceNote(annotations, id, payload) {
      if (!Array.isArray(annotations)) return annotations;
      const ab = payload && payload.audioBase64 || "";
      if (!ab) {
        return annotations.filter(function(a) {
          return a && a.id !== id;
        });
      }
      if (ab.length > VOICE_MAX_BYTES) {
        return { error: "too-large", size: ab.length, list: annotations.filter(function(a) {
          return a && a.id !== id;
        }) };
      }
      return annotations.map(function(a) {
        if (!a || a.id !== id) return a;
        return Object.assign({}, a, {
          audioBase64: ab,
          mimeType: payload.mimeType || "audio/webm",
          durationSec: typeof payload.durationSec === "number" ? payload.durationSec : null,
          pending: false
        });
      });
    }
    function createHighlightFromSelection(hostEl, selection, opts) {
      if (!hostEl || !selection) return null;
      if (selection.isCollapsed) return null;
      if (selection.rangeCount === 0) return null;
      const text = (selection.toString() || "").trim();
      if (!text) return null;
      const range = selection.getRangeAt(0);
      if (!range) return null;
      const anchor = range.commonAncestorContainer;
      if (!anchor) return null;
      const anchorEl = anchor.nodeType === 1 ? anchor : anchor.parentNode;
      if (!anchorEl || !hostEl.contains(anchorEl)) return null;
      const clientRects = range.getClientRects();
      if (!clientRects || clientRects.length === 0) return null;
      const hostRect = hostEl.getBoundingClientRect();
      const scrollLeft = hostEl.scrollLeft || 0;
      const scrollTop = hostEl.scrollTop || 0;
      const rects = [];
      for (let i = 0; i < clientRects.length; i++) {
        const cr = clientRects[i];
        if (cr.width <= 1 || cr.height <= 1) continue;
        rects.push({
          x: Math.round(cr.left - hostRect.left + scrollLeft),
          y: Math.round(cr.top - hostRect.top + scrollTop),
          w: Math.round(cr.width),
          h: Math.round(cr.height)
        });
      }
      if (rects.length === 0) return null;
      const o = opts || {};
      const color = _ownAnno(HIGHLIGHT_COLORS, o.color) ? o.color : "yellow";
      const cleanTag = typeof o.tag === "string" ? o.tag.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 40) : "";
      const entry = {
        id: nextAnnotationId(),
        kind: "highlight",
        rects,
        text: text.slice(0, 500),
        // cap to keep saved JSON manageable
        color,
        author: o.isTeacher ? "teacher" : "student",
        authorName: !o.isTeacher ? o.authorName || "" : "",
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      if (cleanTag) entry.tag = cleanTag;
      return entry;
    }
    function importAnnotations(existing, payload, opts) {
      const o = opts || {};
      const out = { list: Array.isArray(existing) ? existing.slice() : [], added: 0, skipped: 0, error: null };
      if (!payload || typeof payload !== "object") {
        out.error = "no-payload";
        return out;
      }
      let incoming = null;
      if (Array.isArray(payload)) incoming = payload;
      else if (payload && Array.isArray(payload.annotations)) incoming = payload.annotations;
      if (!incoming || incoming.length > 1e3) {
        out.error = "bad-shape";
        return out;
      }
      const point = function(v) {
        return !!v && typeof v === "object" && !Array.isArray(v) && Number.isFinite(v.x) && Number.isFinite(v.y) && Math.abs(v.x) <= 1e5 && Math.abs(v.y) <= 1e5;
      };
      const rect = function(v) {
        return point(v) && Number.isFinite(v.w) && Number.isFinite(v.h) && v.w >= 0 && v.h >= 0 && v.w <= 1e5 && v.h <= 1e5;
      };
      const existingIds = /* @__PURE__ */ new Set();
      out.list.forEach(function(a) {
        if (a && a.id != null) existingIds.add(String(a.id));
      });
      const docTitle = !Array.isArray(payload) && typeof payload.docTitle === "string" ? payload.docTitle.slice(0, 200) : "";
      incoming.forEach(function(raw) {
        if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
          out.skipped++;
          return;
        }
        const kind = typeof raw.kind === "string" && raw.kind ? raw.kind : STICKER_TYPES.includes(raw.type) ? "sticker" : "";
        if (!ANNOTATION_KINDS.includes(kind)) {
          out.skipped++;
          return;
        }
        if (["content", "text", "authorName", "color", "tag", "createdAt", "importedFrom"].some(function(name) {
          return raw[name] != null && typeof raw[name] !== "string";
        })) {
          out.skipped++;
          return;
        }
        if (kind === "highlight") {
          if (!Array.isArray(raw.rects) || !raw.rects.length && !validCardAnchor(raw.anchor) || raw.rects.length > 1e3 || !raw.rects.every(rect)) {
            out.skipped++;
            return;
          }
        } else {
          if (!point(raw)) {
            out.skipped++;
            return;
          }
          if (kind === "sticker" && !STICKER_TYPES.includes(raw.type)) {
            out.skipped++;
            return;
          }
          if (kind === "voice" && (raw.pending || typeof raw.audioBase64 !== "string" || raw.audioBase64.length > VOICE_MAX_BYTES || !/^[A-Za-z0-9+/=]+$/.test(raw.audioBase64) || !/^audio\/[a-z0-9.+-]+(?:;codecs=[a-z0-9., -]+)?$/i.test(raw.mimeType || "audio/webm"))) {
            out.skipped++;
            return;
          }
          if (kind === "draw") {
            const shape = raw.shape || "free";
            const validDraw = rect(raw) && DRAW_SHAPES.includes(shape) && shape !== "erase" && Number.isFinite(raw.width) && raw.width > 0 && raw.width <= 100 && (shape === "free" ? Array.isArray(raw.points) && raw.points.length >= 2 && raw.points.length <= 2e4 && raw.points.every(point) : point(raw.start) && point(raw.end));
            if (!validDraw) {
              out.skipped++;
              return;
            }
          }
        }
        let id = typeof raw.id === "string" && raw.id && !/^(__proto__|constructor|prototype)$/.test(raw.id) ? raw.id.slice(0, 120) : typeof raw.id === "number" && Number.isFinite(raw.id) ? raw.id : null;
        if (id == null || existingIds.has(String(id))) {
          do {
            id = nextAnnotationId() + "-" + Math.random().toString(36).slice(2, 8);
          } while (existingIds.has(String(id)));
        }
        existingIds.add(String(id));
        let author = raw.author === "teacher" || raw.author === "student" ? raw.author : "student";
        let authorName = typeof raw.authorName === "string" ? raw.authorName.slice(0, 120) : "";
        if (o.forceAuthor) {
          author = o.forceAuthor === "teacher" || o.forceAuthor === "student" ? o.forceAuthor : "student";
          if (o.forceAuthorName != null) authorName = String(o.forceAuthorName).slice(0, 120);
        }
        const merged = {
          id,
          kind,
          author,
          authorName,
          createdAt: typeof raw.createdAt === "string" ? raw.createdAt.slice(0, 64) : (/* @__PURE__ */ new Date()).toISOString(),
          // Mark as imported so future diff tools can tell where it came from.
          importedFrom: docTitle || (typeof raw.importedFrom === "string" ? raw.importedFrom.slice(0, 200) : "") || "unknown",
          importedAt: (/* @__PURE__ */ new Date()).toISOString()
        };
        if (typeof raw.content === "string") merged.content = raw.content.slice(0, 2e4);
        if (typeof raw.text === "string") merged.text = raw.text.slice(0, 2e4);
        if (typeof raw.color === "string") {
          if (kind === "draw") merged.color = _ownAnno(DRAW_COLORS, raw.color) ? raw.color : safeDrawColor(raw.color);
          else if (kind === "note") merged.color = _ownAnno(NOTE_COLORS, raw.color) ? raw.color : "yellow";
          else if (kind === "highlight") merged.color = _ownAnno(HIGHLIGHT_COLORS, raw.color) ? raw.color : "yellow";
          else merged.color = raw.color.slice(0, 64);
        }
        if (typeof raw.tag === "string") {
          const cleanTag = raw.tag.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 40);
          if (cleanTag) merged.tag = cleanTag;
        }
        if (kind !== "highlight") {
          merged.x = raw.x;
          merged.y = raw.y;
        } else if (point(raw)) {
          merged.x = raw.x;
          merged.y = raw.y;
        }
        if (kind === "sticker") merged.type = raw.type;
        if (kind === "highlight") {
          merged.rects = raw.rects.map(function(r) {
            return { x: r.x, y: r.y, w: r.w, h: r.h };
          });
          if (validCardAnchor(raw.anchor)) {
            merged.anchor = {
              version: 1,
              start: { field: raw.anchor.start.field, offset: raw.anchor.start.offset },
              end: { field: raw.anchor.end.field, offset: raw.anchor.end.offset },
              quote: raw.anchor.quote
            };
          }
        }
        if (kind === "voice") {
          merged.audioBase64 = raw.audioBase64;
          merged.mimeType = String(raw.mimeType || "audio/webm").slice(0, 80);
          if (Number.isFinite(raw.durationSec) && raw.durationSec >= 0 && raw.durationSec <= VOICE_MAX_SECONDS * 2) {
            merged.durationSec = raw.durationSec;
          }
        }
        if (kind === "draw") {
          const shape = raw.shape || "free";
          merged.w = raw.w;
          merged.h = raw.h;
          merged.shape = shape;
          merged.width = raw.width;
          if (shape === "free") {
            merged.points = raw.points.map(function(p) {
              return { x: p.x, y: p.y };
            });
          } else {
            merged.start = { x: raw.start.x, y: raw.start.y };
            merged.end = { x: raw.end.x, y: raw.end.y };
          }
        }
        out.list.push(merged);
        out.added++;
      });
      return out;
    }
    function focusAnnotation(hostEl, a) {
      if (!hostEl || !a) return;
      let fx = a.x, fy = a.y;
      if (a.kind === "highlight" && Array.isArray(a.rects) && a.rects.length > 0) {
        fx = a.rects[0].x + (a.rects[0].w || 0) / 2;
        fy = a.rects[0].y + (a.rects[0].h || 0) / 2;
      }
      if (typeof fy === "number" && typeof hostEl.scrollTo === "function") {
        const targetTop = Math.max(0, fy - (hostEl.clientHeight || 0) * 0.3);
        try {
          hostEl.scrollTo({ top: targetTop, behavior: typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        } catch (_) {
          hostEl.scrollTop = targetTop;
        }
      }
      try {
        const reduceMotion = typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const pulse = document.createElement("div");
        pulse.setAttribute("data-allo-anno", "true");
        pulse.setAttribute("aria-hidden", "true");
        pulse.style.cssText = "position:absolute;top:" + (fy - 24) + "px;left:" + (fx - 24) + "px;width:48px;height:48px;border-radius:50%;border:3px solid #6366f1;pointer-events:none;z-index:60;" + (reduceMotion ? "" : "animation:alloflow-anno-pulse 1.2s ease-out forwards;");
        hostEl.appendChild(pulse);
        setTimeout(function() {
          try {
            pulse.remove();
          } catch (_) {
          }
        }, 1300);
      } catch (_) {
      }
      try {
        const label = annotationPreview(a);
        if (label) announceAnnotationMove(tr("annotation.ui.focused_annotation_sr", "Focused annotation: {v1}", { v1: label }));
      } catch (_) {
      }
    }
    function countByAuthor(annotations) {
      const out = { teacher: 0, student: 0, total: 0 };
      if (!Array.isArray(annotations)) return out;
      const migrated = migrateLegacyShape(annotations);
      migrated.forEach(function(a) {
        if (!a) return;
        out.total++;
        if (a.author === "teacher") out.teacher++;
        else out.student++;
      });
      return out;
    }
    function annotationPreview(a) {
      if (!a) return "";
      const kind = a.kind || "sticker";
      if (kind === "sticker") return (_ownAnno(STICKER_ICONS, a.type) || "") + " " + (a.type || "sticker");
      if (kind === "note") {
        const c = (a.content || "").trim();
        return "\u{1F4DD} " + (c ? c.length > 60 ? c.slice(0, 60) + "\u2026" : c : "(empty note)");
      }
      if (kind === "highlight") {
        const c = (a.text || "").trim();
        const tagPrefix = typeof a.tag === "string" && a.tag.trim() ? "[" + a.tag.trim() + "] " : "";
        return "\u{1F58D} " + tagPrefix + (c ? '"' + (c.length > 60 ? c.slice(0, 60) + "\u2026" : c) + '"' : "(highlight)");
      }
      if (kind === "voice") {
        const d = typeof a.durationSec === "number" ? Math.round(a.durationSec) + "s" : "";
        return "\u{1F3A4} Voice note" + (d ? " (" + d + ")" : "");
      }
      if (kind === "draw") {
        return "\u270F\uFE0F " + (_ownAnno(DRAW_SHAPE_LABELS, a.shape || "free") || "Drawing");
      }
      return "";
    }
    function _annoCreatedAtMs(value) {
      if (typeof value === "number" && Number.isFinite(value)) return value;
      if (typeof value === "string" && value.trim()) {
        const parsed = Date.parse(value);
        if (Number.isFinite(parsed)) return parsed;
      }
      return 0;
    }
    function _annoVerticalPos(a) {
      if (!a) return Infinity;
      if (a.kind === "highlight" && Array.isArray(a.rects) && a.rects.length > 0 && Number.isFinite(a.rects[0].y)) {
        return a.rects[0].y;
      }
      return Number.isFinite(a.y) ? a.y : Infinity;
    }
    function _buildStudyGuideMarkdown(list) {
      const ordered = list.slice().sort(function(a, b) {
        return _annoVerticalPos(a) - _annoVerticalPos(b) || _annoCreatedAtMs(a.createdAt) - _annoCreatedAtMs(b.createdAt);
      });
      const lines = ["# Study Notes & Highlights", ""];
      const highlights = ordered.filter(function(a) {
        return a && a.kind === "highlight" && (a.text || "").trim();
      });
      const notes = ordered.filter(function(a) {
        return a && a.kind === "note" && (a.content || "").trim();
      });
      if (highlights.length) {
        lines.push("## Key Highlights");
        highlights.forEach(function(h) {
          const tag = typeof h.tag === "string" && h.tag.trim() ? "**[" + h.tag.trim() + "]** " : "";
          lines.push("- " + tag + '"' + String(h.text || "").replace(/\s+/g, " ").trim() + '"');
        });
        lines.push("");
      }
      if (notes.length) {
        lines.push("## Reflections & Notes");
        notes.forEach(function(n) {
          const who = n.author === "teacher" ? "Teacher" : n.authorName || "Student";
          lines.push("- **" + who + ":** " + String(n.content || "").replace(/\s+/g, " ").trim());
        });
        lines.push("");
      }
      if (!highlights.length && !notes.length) {
        lines.push("_Add highlights or notes to build your study guide._");
      }
      return lines.join("\n");
    }
    function Sidebar(props) {
      if (props && typeof props.t === "function") _alloW2PropT = props.t;
      _captureHostT(props);
      const ChevronRight = window.AlloIcons && window.AlloIcons.ChevronRight || null;
      const X = window.AlloIcons && window.AlloIcons.X || null;
      const annotations = Array.isArray(props.annotations) ? migrateLegacyShape(props.annotations) : [];
      const isTeacher = !!props.isTeacher;
      const onFocus = props.onFocus || function() {
      };
      const onDelete = props.onDelete || function() {
      };
      const onClose = props.onClose || function() {
      };
      const onImport = typeof props.onImport === "function" ? props.onImport : null;
      const [filter, setFilter] = React.useState("all");
      const [kindFilter, setKindFilter] = React.useState("all");
      const [sortBy, setSortBy] = React.useState("author");
      const [searchQuery, setSearchQuery] = React.useState("");
      const [recalledIds, setRecalledIds] = React.useState({});
      const [studyStatus, setStudyStatus] = React.useState("");
      const [isSpeaking, setIsSpeaking] = React.useState(false);
      const prevFocusRef = React.useRef(null);
      React.useEffect(function() {
        prevFocusRef.current = typeof document !== "undefined" ? document.activeElement : null;
        return function() {
          try {
            if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel();
          } catch (_) {
          }
          try {
            if (prevFocusRef.current && typeof prevFocusRef.current.focus === "function" && document.contains(prevFocusRef.current)) {
              prevFocusRef.current.focus();
            }
          } catch (_) {
          }
        };
      }, []);
      const counts = countByAuthor(annotations);
      const kindCounts = { note: 0, highlight: 0, sticker: 0, voice: 0, draw: 0 };
      annotations.forEach(function(a) {
        if (!a) return;
        const k = a.kind || "sticker";
        if (Object.prototype.hasOwnProperty.call(kindCounts, k)) kindCounts[k] += 1;
      });
      const activeKinds = ANNOTATION_KINDS.filter(function(k) {
        return kindCounts[k] > 0;
      });
      const kindMeta = {
        note: { icon: "\u{1F4DD}", label: tr("annotation.ui.notes", "Notes") },
        highlight: { icon: "\u{1F58D}", label: tr("annotation.ui.highlights", "Highlights") },
        sticker: { icon: "\u2B50", label: tr("annotation.ui.stickers", "Stickers") },
        voice: { icon: "\u{1F3A4}", label: tr("annotation.ui.voice", "Voice") },
        draw: { icon: "\u270F\uFE0F", label: tr("annotation.ui.drawings", "Drawings") }
      };
      const normalizedQuery = searchQuery.trim().toLowerCase();
      const visible = annotations.filter(function(a) {
        if (!a) return false;
        if (filter === "teacher" && a.author !== "teacher") return false;
        if (filter === "student" && a.author !== "student") return false;
        if (filter === "mine" && (isTeacher ? a.author !== "teacher" : a.author !== "student")) return false;
        const k = a.kind || "sticker";
        if (kindFilter !== "all" && k !== kindFilter) return false;
        if (normalizedQuery) {
          const hay = [
            annotationPreview(a),
            buildStickerTitle(a),
            a.content || "",
            a.text || "",
            a.tag || "",
            k
          ].join(" ").toLowerCase();
          if (hay.indexOf(normalizedQuery) === -1) return false;
        }
        return true;
      });
      visible.sort(function(a, b) {
        if (sortBy === "reading") {
          const dy = _annoVerticalPos(a) - _annoVerticalPos(b);
          if (dy !== 0 && Number.isFinite(dy)) return dy;
          return _annoCreatedAtMs(a.createdAt) - _annoCreatedAtMs(b.createdAt);
        }
        if (sortBy === "newest") {
          return _annoCreatedAtMs(b.createdAt) - _annoCreatedAtMs(a.createdAt);
        }
        if (a.author === "teacher" !== (b.author === "teacher")) {
          return a.author === "teacher" ? -1 : 1;
        }
        const dt = _annoCreatedAtMs(b.createdAt) - _annoCreatedAtMs(a.createdAt);
        if (dt !== 0) return dt;
        return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
      });
      const studyItems = React.useMemo(function() {
        return annotations.filter(function(a) {
          return a && (a.kind === "highlight" && (a.text || "").trim() || a.kind === "note" && (a.content || "").trim());
        });
      }, [annotations]);
      const studyMarkdown = React.useMemo(function() {
        return _buildStudyGuideMarkdown(studyItems);
      }, [studyItems]);
      const [studyBlobUrl, setStudyBlobUrl] = React.useState("");
      React.useEffect(function() {
        if (!studyItems.length || typeof URL === "undefined" || typeof URL.createObjectURL !== "function" || typeof Blob === "undefined") {
          setStudyBlobUrl("");
          return void 0;
        }
        let url = "";
        try {
          url = URL.createObjectURL(new Blob([studyMarkdown], { type: "text/markdown;charset=utf-8" }));
          setStudyBlobUrl(url);
        } catch (_) {
          setStudyBlobUrl("");
        }
        return function() {
          if (url) {
            try {
              URL.revokeObjectURL(url);
            } catch (_) {
            }
          }
        };
      }, [studyItems.length, studyMarkdown]);
      const strategyBalance = React.useMemo(function() {
        const tagMap = /* @__PURE__ */ Object.create(null);
        let hlCount = 0;
        let noteCount = 0;
        studyItems.forEach(function(a) {
          if (a.kind === "highlight") {
            hlCount += 1;
            const label = typeof a.tag === "string" && a.tag.trim() || (HIGHLIGHT_SCHEMES.close_reading.tags[a.color] || "Highlight");
            tagMap[label] = (tagMap[label] || 0) + 1;
          } else if (a.kind === "note") {
            noteCount += 1;
          }
        });
        const nudge = hlCount >= 3 && noteCount === 0 ? tr("annotation.ui.study_nudge_add_note", "Tip: You have several highlights \u2014 add a summary or question note in your own words to lock in recall.") : studyItems.length >= 2 ? tr("annotation.ui.study_nudge_self_check", "Use the self-check cards below to test your memory before peeking.") : "";
        return { hlCount, noteCount, tags: Object.keys(tagMap).map(function(k) {
          return { label: k, count: tagMap[k] };
        }), nudge };
      }, [studyItems]);
      const handleStudyAction = function(action) {
        if (!action) return;
        if (action === "copy") {
          (async function() {
            var copied = false;
            try {
              if (typeof window !== "undefined" && typeof window.alloCopyText === "function") {
                try {
                  copied = !!await window.alloCopyText(studyMarkdown);
                } catch (_) {
                  copied = false;
                }
              }
              if (!copied) {
                try {
                  if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
                    await navigator.clipboard.writeText(studyMarkdown);
                    copied = true;
                  }
                } catch (_) {
                }
              }
              if (!copied && typeof document !== "undefined" && document.body) {
                var ta = document.createElement("textarea");
                ta.value = studyMarkdown;
                ta.setAttribute("readonly", "");
                ta.setAttribute("aria-hidden", "true");
                ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0;pointer-events:none";
                document.body.appendChild(ta);
                try {
                  ta.select();
                  copied = !!(typeof document.execCommand === "function" && document.execCommand("copy"));
                } finally {
                  ta.remove();
                }
              }
            } catch (_) {
              copied = false;
            }
            if (copied) {
              setStudyStatus(tr("annotation.ui.study_notes_copied", "Study notes copied to clipboard."));
              announceAnnotationMove(tr("annotation.ui.study_notes_copied", "Study notes copied to clipboard."));
            } else {
              setStudyStatus(tr("annotation.ui.study_copy_failed", "Could not copy automatically \u2014 use Export study guide instead."));
            }
          })();
          return;
        }
        if (action === "tts") {
          try {
            const _annoMuted = typeof window !== "undefined" && ((typeof window.__alloIsGlobalMuted === "function" ? !!window.__alloIsGlobalMuted() : !!(window._alloGlobalMute || window.__alloGlobalMute || window.__alloGlobalMuted)) || typeof window.__alloIsTtsOff === "function" && window.__alloIsTtsOff() || (() => {
              try {
                return JSON.parse(window.localStorage.getItem("alloflow_ai_config") || "{}").ttsProvider === "off";
              } catch (_) {
                return false;
              }
            })());
            if (_annoMuted) {
              setIsSpeaking(false);
              setStudyStatus(tr("annotation.ui.study_tts_muted", "Read-aloud is muted or turned off in settings."));
              return;
            }
            if (typeof window === "undefined" || !window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== "function") {
              setStudyStatus(tr("annotation.ui.study_tts_unavailable", "Read-aloud is not available in this browser."));
              return;
            }
            window.speechSynthesis.cancel();
            const plain = studyItems.map(function(a) {
              return a.kind === "highlight" ? (a.tag ? a.tag + ": " : "") + a.text : a.content;
            }).join(". ");
            const utt = new window.SpeechSynthesisUtterance(plain);
            utt.lang = String(typeof document !== "undefined" && document.documentElement && document.documentElement.lang || "en").trim() || "en";
            if (typeof window.__alloVoiceVolume === "number" && isFinite(window.__alloVoiceVolume)) utt.volume = Math.max(0, Math.min(1, window.__alloVoiceVolume));
            if (typeof window.__alloPlaybackRate === "number" && isFinite(window.__alloPlaybackRate)) utt.rate = Math.max(0.5, Math.min(2, window.__alloPlaybackRate));
            utt.onend = function() {
              setIsSpeaking(false);
            };
            utt.onerror = function() {
              setIsSpeaking(false);
            };
            setIsSpeaking(true);
            setStudyStatus(tr("annotation.ui.study_reading_aloud", "Reading your study notes aloud."));
            window.speechSynthesis.speak(utt);
          } catch (_) {
            setIsSpeaking(false);
          }
          return;
        }
        if (action === "stop_tts") {
          try {
            if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel();
          } catch (_) {
          }
          setIsSpeaking(false);
          setStudyStatus(tr("annotation.ui.study_read_aloud_stopped", "Read-aloud stopped."));
        }
      };
      const hasSidebarFilters = filter !== "all" || kindFilter !== "all" || !!normalizedQuery;
      const resetSidebarFilters = function() {
        setFilter("all");
        setKindFilter("all");
        setSearchQuery("");
      };
      const Pill = function(key, label, count) {
        const active = filter === key;
        return /* @__PURE__ */ React.createElement(
          "button",
          {
            key,
            type: "button",
            "data-anno-filter-pill": "true",
            onClick: function() {
              setFilter(key);
            },
            className: "min-h-6 px-2 py-0.5 rounded-full text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 " + (active ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"),
            "aria-pressed": active
          },
          label,
          " ",
          count > 0 ? "(" + count + ")" : ""
        );
      };
      const mineCount = isTeacher ? counts.teacher : counts.student;
      return /* @__PURE__ */ React.createElement(
        "div",
        {
          "data-annotation-suite": "true",
          "data-anno-sidebar": "true",
          "data-as-end": "3",
          className: "fixed top-16 end-3 z-[60] bg-white border border-slate-300 rounded-xl shadow-2xl flex flex-col",
          style: { width: 300, maxWidth: "calc(100vw - 1.5rem)", maxHeight: "calc(100vh - 120px)" },
          role: "region",
          "aria-labelledby": "annotation-list-title",
          onKeyDown: function(e) {
            if (!e || e.defaultPrevented || e.isComposing || e.nativeEvent && e.nativeEvent.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
            if (e.key === "Escape") {
              try {
                if (e.target && typeof e.target.matches === "function" && e.target.matches("select:open")) return;
              } catch (_) {
              }
              const openDetails = e.target && typeof e.target.closest === "function" ? e.target.closest("details[open]") : null;
              if (openDetails && e.currentTarget.contains(openDetails)) {
                e.preventDefault();
                e.stopPropagation();
                openDetails.open = false;
                const sum = openDetails.querySelector(":scope > summary");
                if (sum && typeof sum.focus === "function") sum.focus({ preventScroll: true });
                return;
              }
              e.preventDefault();
              e.stopPropagation();
              if (searchQuery) setSearchQuery("");
              else onClose();
            }
          }
        },
        /* @__PURE__ */ React.createElement("div", { "data-anno-sidebar-header": "true", className: "flex items-center justify-between gap-2 px-3 py-2 border-b border-slate-200 bg-slate-50 rounded-t-xl" }, /* @__PURE__ */ React.createElement("h2", { id: "annotation-list-title", className: "text-xs font-bold text-slate-800" }, /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "\u{1F4CB} "), tr("annotation.ui.annotations", "Annotations"), " ", /* @__PURE__ */ React.createElement("span", { className: "text-slate-600 font-normal" }, "(", hasSidebarFilters ? visible.length + "/" + counts.total : counts.total, ")")), /* @__PURE__ */ React.createElement("div", { "data-anno-sidebar-actions": "true", onKeyDown: function(e) {
          if (e.defaultPrevented || e.isComposing || e.nativeEvent && e.nativeEvent.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
          if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
          const btns = Array.from(e.currentTarget.querySelectorAll("button:not([disabled])")).filter((b) => !b.hidden && b.getAttribute("aria-hidden") !== "true");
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
          btns[next] && btns[next].focus();
        }, className: "flex items-center gap-1" }, onImport && /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            onClick: onImport,
            className: "min-h-6 px-2 py-0.5 text-xs font-bold text-slate-700 hover:text-indigo-700 rounded hover:bg-white border border-slate-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600",
            "aria-label": tr("annotation.ui.import_annotations_from_a_saved_file", "Import annotations from a saved file"),
            title: tr("annotation.ui.import_annotations_from_a_file_e", "Import annotations from a file (e.g., a student's downloaded annotations)")
          },
          /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "\u{1F4C2} "),
          tr("annotation.ui.import", "Import")
        ), /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            onClick: onClose,
            className: "inline-flex min-h-6 min-w-6 items-center justify-center p-1 text-slate-700 hover:text-red-700 rounded-full hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600",
            "aria-label": tr("annotation.ui.close_annotation_list", "Close annotation list"),
            title: tr("annotation.ui.close", "Close")
          },
          X ? /* @__PURE__ */ React.createElement(X, { size: 14, "aria-hidden": "true" }) : /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "\u2715")
        ))),
        /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap items-center justify-between gap-1 px-3 py-2 border-b border-slate-200" }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap items-center gap-1", role: "group", "aria-label": tr("annotation.ui.filter_annotations", "Filter annotations") }, Pill("all", "All", counts.total), Pill("teacher", "Teacher", counts.teacher), isTeacher ? Pill("student", "Students", counts.student) : Pill("mine", "Mine", mineCount)), annotations.length >= 2 && /* @__PURE__ */ React.createElement(
          "select",
          {
            "data-anno-sidebar-sort": "true",
            value: sortBy,
            onChange: function(e) {
              setSortBy(e.target.value);
            },
            "aria-label": tr("annotation.ui.sort_annotations", "Sort annotations"),
            className: "min-h-6 rounded border border-slate-300 bg-white px-1.5 py-0.5 text-xs font-semibold text-slate-700"
          },
          /* @__PURE__ */ React.createElement("option", { value: "author" }, tr("annotation.ui.sort_teacher_first", "Teacher first")),
          /* @__PURE__ */ React.createElement("option", { value: "reading" }, tr("annotation.ui.sort_reading_order", "Reading order")),
          /* @__PURE__ */ React.createElement("option", { value: "newest" }, tr("annotation.ui.sort_newest", "Newest"))
        )),
        activeKinds.length >= 2 && /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap items-center gap-1 px-3 py-1.5 border-b border-slate-200 bg-slate-50/70", role: "group", "aria-label": tr("annotation.ui.filter_by_annotation_type", "Filter by annotation type"), "data-anno-kind-filters": "true" }, activeKinds.map(function(k) {
          const info = kindMeta[k];
          const active = kindFilter === k;
          return /* @__PURE__ */ React.createElement(
            "button",
            {
              key: k,
              type: "button",
              "data-anno-kind-filter": k,
              onClick: function() {
                setKindFilter(active ? "all" : k);
              },
              "aria-pressed": active,
              className: "min-h-6 px-2 py-0.5 rounded-full text-xs font-semibold transition-colors motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 " + (active ? "bg-indigo-100 text-indigo-800 border border-indigo-300" : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100")
            },
            /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, info.icon, " "),
            info.label,
            " (",
            kindCounts[k],
            ")"
          );
        })),
        annotations.length >= 4 && /* @__PURE__ */ React.createElement("div", { "data-anno-search-bar": "true", className: "px-3 py-2 border-b border-slate-200 bg-white" }, /* @__PURE__ */ React.createElement("div", { className: "relative flex items-center" }, /* @__PURE__ */ React.createElement(
          "input",
          {
            type: "search",
            "data-anno-sidebar-search": "true",
            value: searchQuery,
            onChange: function(e) {
              setSearchQuery(e.target.value);
            },
            onKeyDown: function(e) {
              if (e.isComposing || e.nativeEvent && e.nativeEvent.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
              if (e.key === "Escape" && searchQuery) {
                e.preventDefault();
                e.stopPropagation();
                if (e.nativeEvent && typeof e.nativeEvent.stopPropagation === "function") e.nativeEvent.stopPropagation();
                setSearchQuery("");
              }
            },
            placeholder: tr("annotation.ui.find_annotation", "Find annotation\u2026"),
            "aria-label": tr("annotation.ui.search_annotations", "Search annotations"),
            className: "w-full min-h-11 rounded-lg border border-slate-300 bg-white px-2.5 pe-8 text-xs text-slate-800 placeholder:text-slate-600 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
          }
        ), searchQuery && /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            "data-anno-sidebar-search-clear": "true",
            onClick: function(e) {
              var prev = e.currentTarget.previousElementSibling;
              setSearchQuery("");
              try {
                prev && typeof prev.focus === "function" && prev.focus();
              } catch (_) {
              }
            },
            "aria-label": tr("annotation.ui.clear_annotation_search", "Clear annotation search"),
            className: "absolute end-1 inline-flex min-h-6 min-w-6 items-center justify-center rounded text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
          },
          X ? /* @__PURE__ */ React.createElement(X, { size: 12, "aria-hidden": "true" }) : /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "\u2715")
        ))),
        studyItems.length > 0 && /* @__PURE__ */ React.createElement("details", { "data-anno-study-drawer": "true", className: "border-b border-slate-200 bg-indigo-50/40 px-3 py-1.5 text-xs text-slate-800" }, /* @__PURE__ */ React.createElement("summary", { className: "min-h-11 content-center cursor-pointer font-bold text-indigo-900 py-0.5" }, tr("annotation.ui.study_tools_summary", "Study guide & self-check ({v1})", { v1: studyItems.length })), /* @__PURE__ */ React.createElement("div", { className: "mt-2 space-y-2 pb-1" }, strategyBalance.tags.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-1" }, strategyBalance.tags.map(function(entry) {
          return /* @__PURE__ */ React.createElement("span", { key: entry.label, "data-anno-tag-chip": "true", className: "rounded-full bg-white border border-indigo-200 px-2 py-0.5 text-xs font-semibold text-indigo-900" }, entry.label, ": ", entry.count);
        })), strategyBalance.nudge && /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-700 leading-snug" }, strategyBalance.nudge), /* @__PURE__ */ React.createElement("div", { className: "space-y-1 max-h-36 overflow-y-auto" }, studyItems.slice(0, 6).map(function(item, idx) {
          const key = String(item.id != null ? item.id : idx);
          const checked = !!recalledIds[key];
          const promptText = item.kind === "highlight" ? tr("annotation.ui.recall_highlight_prompt", "Why did you mark {v1}?", { v1: item.tag || tr("annotation.ui.this_passage", "this passage") }) : tr("annotation.ui.recall_note_prompt", "Recall your note #{v1}", { v1: idx + 1 });
          const answerText = item.kind === "highlight" ? item.text : item.content;
          return /* @__PURE__ */ React.createElement("details", { key, "data-anno-recall-item": key, className: "rounded border border-slate-200 bg-white px-2 py-1" }, /* @__PURE__ */ React.createElement("summary", { className: "min-h-11 content-center cursor-pointer font-semibold text-slate-800" }, promptText), /* @__PURE__ */ React.createElement("p", { className: "mt-1 text-xs text-slate-700 break-words" }, answerText), /* @__PURE__ */ React.createElement("label", { className: "mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-900 cursor-pointer" }, /* @__PURE__ */ React.createElement(
            "input",
            {
              type: "checkbox",
              checked,
              onChange: function(e) {
                const nextVal = e.target.checked;
                setRecalledIds(function(prev) {
                  return Object.assign({}, prev, { [key]: nextVal });
                });
              }
            }
          ), /* @__PURE__ */ React.createElement("span", null, tr("annotation.ui.got_it_recall", "Got it"))));
        })), /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap items-center gap-1.5 pt-1" }, studyBlobUrl && /* @__PURE__ */ React.createElement(
          "a",
          {
            href: studyBlobUrl,
            download: "study-notes.md",
            className: "inline-flex min-h-6 items-center rounded border border-indigo-300 bg-white px-2 py-0.5 text-xs font-bold text-indigo-800 hover:bg-indigo-50"
          },
          tr("annotation.ui.export_study_guide_md", "Export study guide (.md)")
        ), /* @__PURE__ */ React.createElement(
          "select",
          {
            "data-anno-study-action": "true",
            value: "",
            onChange: function(e) {
              const val = e.target.value;
              e.target.value = "";
              handleStudyAction(val);
            },
            "aria-label": tr("annotation.ui.study_guide_actions", "Study guide actions"),
            className: "min-h-6 rounded border border-slate-300 bg-white px-1.5 py-0.5 text-xs font-semibold text-slate-800"
          },
          /* @__PURE__ */ React.createElement("option", { value: "" }, tr("annotation.ui.more_study_actions", "More actions\u2026")),
          /* @__PURE__ */ React.createElement("option", { value: "copy" }, tr("annotation.ui.copy_study_notes", "Copy study notes")),
          !isSpeaking ? /* @__PURE__ */ React.createElement("option", { value: "tts" }, tr("annotation.ui.read_notes_aloud", "Read notes aloud")) : /* @__PURE__ */ React.createElement("option", { value: "stop_tts" }, tr("annotation.ui.stop_reading_aloud", "Stop reading aloud"))
        )), studyStatus && /* @__PURE__ */ React.createElement("p", { role: "status", "aria-atomic": "true", className: "text-xs font-semibold text-indigo-900" }, studyStatus))),
        /* @__PURE__ */ React.createElement("div", { className: "overflow-y-auto flex-1 px-1 py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-indigo-600", style: { minHeight: 100 }, role: "list", "aria-label": tr("annotation.ui.annotations", "Annotations"), tabIndex: 0 }, visible.length === 0 && /* @__PURE__ */ React.createElement("div", { role: "listitem", className: "px-3 py-6 text-center text-xs text-slate-600 italic" }, /* @__PURE__ */ React.createElement("div", null, tr("annotation.ui.no_annotations_match_this_filter", "No annotations match this filter.")), hasSidebarFilters && /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            "data-anno-sidebar-reset": "true",
            onClick: resetSidebarFilters,
            className: "mt-2 inline-flex min-h-11 items-center justify-center rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-bold not-italic text-indigo-700 hover:bg-indigo-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
          },
          tr("annotation.ui.reset_filters", "Reset filters")
        )), visible.map(function(a) {
          const isTeacherAnno = a.author === "teacher";
          const canDelete = isTeacher || a.author === "student";
          const title = buildStickerTitle(a);
          return /* @__PURE__ */ React.createElement(
            "div",
            {
              key: a.id,
              role: "listitem",
              "data-anno-list-item": isTeacherAnno ? "teacher" : "student",
              className: "group px-2 py-1.5 mb-0.5 rounded-md text-xs transition-colors motion-reduce:transition-none " + (isTeacherAnno ? "bg-indigo-50/60 hover:bg-indigo-100 border-s-2 border-indigo-400" : "bg-amber-50/40 hover:bg-amber-100 border-s-2 border-amber-300")
            },
            /* @__PURE__ */ React.createElement("div", { className: "flex items-start justify-between gap-2" }, /* @__PURE__ */ React.createElement(
              "button",
              {
                type: "button",
                "data-anno-jump-btn": "true",
                onClick: function() {
                  onFocus(a.id);
                },
                className: "min-h-6 flex-1 min-w-0 rounded text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600",
                "aria-label": tr("annotation.ui.jump_to", "Jump to") + " " + annotationPreview(a) + (" " + tr("annotation.ui.from", "from") + " ") + title
              },
              /* @__PURE__ */ React.createElement("div", { className: "font-medium text-slate-800 truncate" }, annotationPreview(a)),
              /* @__PURE__ */ React.createElement("div", { className: "text-xs text-slate-600 mt-0.5 truncate" }, title || (isTeacherAnno ? tr("annotation.ui.teacher", "Teacher") : tr("annotation.ui.student", "Student")))
            ), canDelete && /* @__PURE__ */ React.createElement(
              "button",
              {
                type: "button",
                onClick: function(e) {
                  e.stopPropagation();
                  onDelete(a.id);
                },
                className: "inline-flex min-h-6 min-w-6 items-center justify-center p-0.5 text-slate-700 hover:text-red-700 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600",
                "aria-label": tr("annotation.ui.delete", "Delete") + " " + annotationPreview(a),
                title: tr("annotation.ui.delete", "Delete")
              },
              X ? /* @__PURE__ */ React.createElement(X, { size: 12, "aria-hidden": "true" }) : /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "\u2715")
            ))
          );
        }))
      );
    }
    function updateAnnotation(annotations, id, patch) {
      if (!Array.isArray(annotations)) return annotations;
      return annotations.map(function(a) {
        if (!a || a.id !== id) return a;
        return Object.assign({}, a, patch || {});
      });
    }
    function removeAnnotation(annotations, id) {
      if (!Array.isArray(annotations)) return annotations;
      return annotations.filter(function(a) {
        return a && a.id !== id;
      });
    }
    const CARD_TEXT_FIELD = "$card";
    function _isExcludedAnnoTextNode(node, content) {
      for (let el = node && node.parentElement; el && el !== content; el = el.parentElement) {
        const tag = el.tagName;
        if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT") return true;
        if (el.hasAttribute && (el.hasAttribute("data-allo-anno") || el.hasAttribute("data-allo-note-expanded") || el.hasAttribute("data-annotation-suite"))) return true;
      }
      return false;
    }
    function cardTextIndex(content) {
      const doc = content.ownerDocument;
      const nodes = [], fields = /* @__PURE__ */ new Map(), parts = [];
      for (const el of content.querySelectorAll("[data-allo-highlight-field]")) {
        const key = el.getAttribute("data-allo-highlight-field");
        if (key && key !== CARD_TEXT_FIELD && key.length <= 160) fields.set(key, fields.has(key) ? null : { el, start: null, end: null });
      }
      const walker = doc.createTreeWalker(
        content,
        4
        /* SHOW_TEXT */
      );
      let node, length = 0;
      while (node = walker.nextNode()) {
        if (!node.length || _isExcludedAnnoTextNode(node, content)) continue;
        let nearestField = CARD_TEXT_FIELD;
        const end = length + node.length;
        for (let el = node.parentElement; el && el !== content; el = el.parentElement) {
          const key = el.getAttribute("data-allo-highlight-field"), field = fields.get(key);
          if (!field || field.el !== el) continue;
          if (nearestField === CARD_TEXT_FIELD) nearestField = key;
          if (field.start === null) field.start = length;
          field.end = end;
        }
        nodes.push({ node, start: length, end, field: nearestField });
        parts.push(node.data);
        length = end;
      }
      fields.set(CARD_TEXT_FIELD, { start: 0, end: length });
      const offsetAt = (container, offset) => {
        if (container && container.nodeType === 3) {
          const hit = nodes.find((n) => n.node === container);
          if (hit) return hit.start + Math.max(0, Math.min(offset, hit.node.length));
        }
        const boundary = doc.createRange();
        boundary.selectNodeContents(content);
        boundary.setEnd(container, offset);
        let acc = 0;
        for (let i = 0; i < nodes.length; i++) {
          const run = nodes[i];
          if (boundary.comparePoint(run.node, run.node.length) <= 0) {
            acc = run.end;
          } else {
            break;
          }
        }
        return acc;
      };
      const endpoint = (offset, endPoint) => {
        const run = nodes.find((n) => endPoint ? n.start < offset && offset <= n.end : n.start <= offset && offset < n.end);
        return run ? { field: run.field, offset: offset - fields.get(run.field).start } : null;
      };
      return { text: parts.join(""), nodes, fields, offsetAt, endpoint };
    }
    function validCardAnchor(anchor) {
      const point = (p) => p && typeof p.field === "string" && p.field.length > 0 && p.field.length <= 160 && Number.isInteger(p.offset) && p.offset >= 0 && p.offset <= 2e5;
      return anchor && anchor.version === 1 && point(anchor.start) && point(anchor.end) && typeof anchor.quote === "string" && anchor.quote.length <= 65536 && !!anchor.quote.trim();
    }
    function captureCardAnchor(content, range, index) {
      if (!content.contains(range.startContainer) || !content.contains(range.endContainer)) return null;
      const first = index.offsetAt(range.startContainer, range.startOffset);
      const last = index.offsetAt(range.endContainer, range.endOffset);
      const anchor = { version: 1, start: index.endpoint(first, false), end: index.endpoint(last, true), quote: index.text.slice(first, last) };
      return validCardAnchor(anchor) ? anchor : null;
    }
    function anchoredTextOffsets(index, anchor) {
      const first = index.fields.get(anchor.start.field), last = index.fields.get(anchor.end.field);
      if (!first || !last || first.start === null || last.start === null) return null;
      const start = first.start + anchor.start.offset, end = last.start + anchor.end.offset;
      const inFields = (s, e) => s >= first.start && s < first.end && e > last.start && e <= last.end && s < e;
      if (inFields(start, end) && index.text.slice(start, end) === anchor.quote) return { start, end };
      return uniqueCardQuote(index.text, anchor.quote, first.start, last.end, inFields);
    }
    function uniqueCardQuote(text, quote, start, end, accepts) {
      if (end <= start || !quote.trim()) return null;
      const canonical = [], rawOffsets = [];
      for (let i = start; i < end; i++) {
        const ch = /\s/u.test(text[i]) ? " " : text[i];
        if (ch === " " && canonical[canonical.length - 1] === " ") continue;
        rawOffsets.push(i);
        canonical.push(ch);
      }
      rawOffsets.push(end);
      const haystack = canonical.join(""), needle = quote.replace(/\s+/gu, " ");
      let result = null;
      for (let i = haystack.indexOf(needle); i >= 0; i = haystack.indexOf(needle, i + 1)) {
        const s = rawOffsets[i], e = rawOffsets[i + needle.length];
        if (accepts && !accepts(s, e)) continue;
        if (result) return null;
        result = { start: s, end: e };
      }
      return result;
    }
    function cardHighlightRects(host, index, anchor) {
      const selection = anchoredTextOffsets(index, anchor);
      if (!selection) return [];
      const hostBox = host.getBoundingClientRect();
      const left = hostBox.left + host.clientLeft - host.scrollLeft;
      const top = hostBox.top + host.clientTop - host.scrollTop;
      const range = host.ownerDocument.createRange(), boxes = [];
      for (const run of index.nodes) {
        if (run.end <= selection.start) continue;
        if (run.start >= selection.end) break;
        range.setStart(run.node, Math.max(selection.start, run.start) - run.start);
        range.setEnd(run.node, Math.min(selection.end, run.end) - run.start);
        for (const r of range.getClientRects()) {
          if (r.width > 0 && r.height > 0) boxes.push({ x: r.left - left, y: r.top - top, w: r.width, h: r.height });
        }
      }
      boxes.sort((a, b) => Math.abs(a.y - b.y) < 1 ? a.x - b.x : a.y - b.y);
      const lines = [];
      for (const box of boxes) {
        const prev = lines[lines.length - 1];
        if (prev && Math.abs(prev.y - box.y) < 1 && Math.abs(prev.h - box.h) < 1 && box.x <= prev.x + prev.w + 1 && box.x >= prev.x - 1) {
          prev.w = Math.max(prev.w, box.x + box.w - prev.x);
        } else lines.push(box);
      }
      return lines;
    }
    function recoverableLegacyHighlight(a) {
      return a && a.kind === "highlight" && !a.anchor && typeof a.text === "string" && a.text.length < 500 && !!a.text.trim() && Array.isArray(a.rects) && a.rects.length > 0;
    }
    function cardHighlightCandidate(a) {
      return a && a.kind === "highlight" && (validCardAnchor(a.anchor) || recoverableLegacyHighlight(a));
    }
    function sameHighlightBounds(oldRects, currentRects) {
      if (!oldRects.length || !currentRects.length) return false;
      const bounds = (rects) => rects.reduce((b, r) => [Math.min(b[0], r.x), Math.min(b[1], r.y), Math.max(b[2], r.x + r.w), Math.max(b[3], r.y + r.h)], [Infinity, Infinity, -Infinity, -Infinity]);
      const oldBox = bounds(oldRects), nextBox = bounds(currentRects);
      return oldBox.every((edge, i) => Math.abs(edge - nextBox[i]) <= 3);
    }
    function legacyCardAnchor(content, host, index, a, cache) {
      if (cache.has(a)) return cache.get(a);
      const match = uniqueCardQuote(index.text, a.text, 0, index.text.length);
      if (!match) return null;
      const anchor = { version: 1, start: index.endpoint(match.start, false), end: index.endpoint(match.end, true), quote: index.text.slice(match.start, match.end) };
      if (!validCardAnchor(anchor)) return null;
      const rects = cardHighlightRects(host, index, anchor);
      if (!rects.length) return null;
      if (content.dataset.alloHighlightComplete !== "true" && !sameHighlightBounds(a.rects, rects)) return null;
      cache.set(a, anchor);
      return anchor;
    }
    function measureCardHighlights(content, host, annotations, snapshot, recoveryCache) {
      if (!content || !host || !annotations.some(cardHighlightCandidate)) return annotations;
      const index = cardTextIndex(content);
      const measured = annotations.map((a) => {
        if (!cardHighlightCandidate(a)) return a;
        const anchor = validCardAnchor(a.anchor) ? a.anchor : legacyCardAnchor(content, host, index, a, recoveryCache);
        if (!anchor) return a;
        const rects = cardHighlightRects(host, index, anchor);
        if (!rects.length && snapshot) return a.anchor ? a : { ...a, anchor };
        if (a.anchor === anchor && Array.isArray(a.rects) && a.rects.length === rects.length && rects.every((r, i) => a.rects[i] && ["x", "y", "w", "h"].every((k) => Math.abs(a.rects[i][k] - r[k]) < 0.1))) return a;
        return { ...a, anchor, rects };
      });
      return measured.every((a, i) => a === annotations[i]) ? annotations : measured;
    }
    function useCardHighlightLayout(content, host, annotations, recoveryCache) {
      const [display, setDisplay] = React.useState(null);
      React.useLayoutEffect(() => {
        if (!content || !host || !annotations.some(cardHighlightCandidate)) {
          setDisplay(null);
          return;
        }
        const doc = content.ownerDocument, win = doc.defaultView;
        let disposed = false, frame = 0;
        const measure = () => {
          frame = 0;
          if (!disposed) setDisplay(measureCardHighlights(content, host, annotations, false, recoveryCache));
        };
        const schedule = () => {
          if (!disposed && !frame) frame = win.requestAnimationFrame(measure);
        };
        measure();
        const resize = win.ResizeObserver ? new win.ResizeObserver(schedule) : null;
        if (resize) {
          resize.observe(content);
          resize.observe(host);
        }
        const mutations = new win.MutationObserver(schedule);
        mutations.observe(content, { subtree: true, childList: true, characterData: true, attributes: true });
        for (let el = host; el; el = el.parentElement) mutations.observe(el, { attributes: true, attributeFilter: ["class", "style", "dir", "lang", "data-awp-reading-theme"] });
        win.addEventListener("resize", schedule);
        content.addEventListener("load", schedule, true);
        if (doc.fonts) {
          doc.fonts.ready.then(schedule);
          doc.fonts.addEventListener("loadingdone", schedule);
        }
        return () => {
          disposed = true;
          if (frame) win.cancelAnimationFrame(frame);
          resize?.disconnect();
          mutations.disconnect();
          win.removeEventListener("resize", schedule);
          content.removeEventListener("load", schedule, true);
          doc.fonts?.removeEventListener("loadingdone", schedule);
        };
      }, [content, host, annotations, recoveryCache]);
      return display || annotations;
    }
    function Workspace(props) {
      if (props && typeof props.t === "function") _alloW2PropT = props.t;
      const hostEl = props.hostEl || null;
      const layerEl = props.layerEl || hostEl;
      const annotations = Array.isArray(props.annotations) ? props.annotations : [];
      const contentEl = props.contentEl || null;
      const localRecovery = React.useRef(null);
      if (!localRecovery.current) localRecovery.current = /* @__PURE__ */ new WeakMap();
      const recoveryCache = props.recoveryCache || localRecovery.current;
      const displayAnnotations = useCardHighlightLayout(contentEl, hostEl, annotations, recoveryCache);
      const isTeacher = props.isTeacher !== false;
      const authorName = props.authorName || "";
      _captureHostT(props);
      const tt = typeof props.t === "function" ? props.t : function(k) {
        return t(k);
      };
      const toast = typeof props.onToast === "function" ? props.onToast : function() {
      };
      const [mode, setMode] = React.useState("");
      const [stickerType, setStickerType] = React.useState("star");
      const [noteColor, setNoteColor] = React.useState("yellow");
      const [highlightColor, setHighlightColor] = React.useState("yellow");
      const [highlightScheme, setHighlightScheme] = React.useState("close_reading");
      const [noteTemplate, setNoteTemplate] = React.useState("");
      const [drawColor, setDrawColor] = React.useState("red");
      const [drawWidth, setDrawWidth] = React.useState(4);
      const [drawShape, setDrawShape] = React.useState("free");
      const [showList, setShowList] = React.useState(false);
      const [recording, setRecording] = React.useState(null);
      const fallbackHistoryRef = React.useRef(null);
      if (!fallbackHistoryRef.current) fallbackHistoryRef.current = /* @__PURE__ */ new Map();
      const history = props.historyStore || fallbackHistoryRef.current;
      if (!history.has(props.documentKey)) history.set(props.documentKey, []);
      const undoRef = React.useRef(history.get(props.documentKey));
      const [undoCount, setUndoCount] = React.useState(undoRef.current.length);
      const onChangeRef = React.useRef(props.onChange);
      onChangeRef.current = props.onChange;
      const documentKeyRef = React.useRef(props.documentKey);
      documentKeyRef.current = props.documentKey;
      const prevDocRef = React.useRef({ key: props.documentKey, list: annotations });
      const latest = React.useRef(annotations);
      latest.current = annotations;
      const aliveRef = React.useRef(true);
      const recorderRef = React.useRef(null);
      const requestRef = React.useRef(null);
      const inputRef = React.useRef(null);
      const timersRef = React.useRef({ tick: null, cap: null });
      const emit = function(next, targetKey) {
        const key = arguments.length > 1 ? targetKey : documentKeyRef.current;
        if (key === documentKeyRef.current) latest.current = next;
        if (typeof onChangeRef.current === "function") onChangeRef.current(next, key);
      };
      const canEdit = function(a) {
        return !!a && (isTeacher || a.author === "student");
      };
      const commit = function(next, srMessage) {
        if (next === latest.current || next.length === latest.current.length && next.every(function(a, i) {
          return a === latest.current[i];
        })) return;
        undoRef.current.push(latest.current);
        if (undoRef.current.length > 50) undoRef.current.shift();
        setUndoCount(undoRef.current.length);
        emit(next);
        if (srMessage) announceAnnotationMove(srMessage);
      };
      const undo = function() {
        if (recorderRef.current || requestRef.current) {
          toast(tr("toasts.cancel_active_recording_before_undoing", "Stop or cancel the recording before undoing."), "warning");
          return;
        }
        const prev = undoRef.current.pop();
        setUndoCount(undoRef.current.length);
        if (prev) {
          emit(prev);
          announceAnnotationMove(tr("annotation.ui.undo_complete_sr", "Undid last annotation change."));
        }
      };
      const clearTimers = function() {
        if (timersRef.current.tick) clearInterval(timersRef.current.tick);
        if (timersRef.current.cap) clearTimeout(timersRef.current.cap);
        timersRef.current = { tick: null, cap: null };
      };
      const stopTracks = function(stream) {
        if (stream) stream.getTracks().forEach(function(track) {
          track.stop();
        });
      };
      const dropVoice = function(cur) {
        const withoutPending = function(list) {
          return list.filter(function(a) {
            return a && a.id !== cur.id;
          });
        };
        const bucket = cur.undoBucket || undoRef.current;
        for (let i = 0; i < bucket.length; i++) bucket[i] = withoutPending(bucket[i]);
        const isSameDoc = !("documentKey" in cur) || documentKeyRef.current === cur.documentKey;
        let restored = null;
        if (isSameDoc) {
          restored = latest.current;
          if (latest.current.some(function(a) {
            return a && a.id === cur.id;
          })) {
            restored = withoutPending(latest.current);
            emit(restored, cur.documentKey);
          }
        } else if (prevDocRef.current && prevDocRef.current.key === cur.documentKey && Array.isArray(prevDocRef.current.list)) {
          restored = prevDocRef.current.list;
          if (prevDocRef.current.list.some(function(a) {
            return a && a.id === cur.id;
          })) {
            restored = withoutPending(prevDocRef.current.list);
            emit(restored, cur.documentKey);
          }
        }
        if (restored && bucket.length > 0) {
          const top = bucket[bucket.length - 1];
          if (Array.isArray(top) && top.length === restored.length && top.every(function(a, i) {
            return a === restored[i];
          })) {
            bucket.pop();
          }
        }
        if (bucket === undoRef.current && aliveRef.current) setUndoCount(undoRef.current.length);
      };
      const stopVoice = function(cancel) {
        requestRef.current = null;
        const cur = recorderRef.current;
        clearTimers();
        if (aliveRef.current) setRecording(null);
        if (!cur) return;
        if (cancel) {
          cur.cancelled = true;
          dropVoice(cur);
          recorderRef.current = null;
        }
        if (!cur.stopping) {
          cur.stopping = true;
          cur.elapsed = Math.min(VOICE_MAX_SECONDS, (Date.now() - cur.started) / 1e3);
          try {
            cur.recorder.stop();
          } catch (_) {
            cur.cancelled = true;
            dropVoice(cur);
            recorderRef.current = null;
          }
        }
        stopTracks(cur.stream);
      };
      React.useEffect(function() {
        return function() {
          stopVoice(true);
        };
      }, [props.documentKey]);
      React.useEffect(function() {
        const store = props.historyStore || fallbackHistoryRef.current;
        if (!store.has(props.documentKey)) store.set(props.documentKey, []);
        const bucket = store.get(props.documentKey);
        undoRef.current = bucket;
        setUndoCount(bucket.length);
      }, [props.documentKey, props.historyStore]);
      React.useEffect(function() {
        prevDocRef.current = { key: props.documentKey, list: annotations };
      }, [props.documentKey, annotations]);
      const startVoice = async function(placeholder) {
        if (recorderRef.current || requestRef.current) return;
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
          toast(tr("errors.microphone_access_denied", "The microphone is not available."), "error");
          return;
        }
        const request = {};
        requestRef.current = request;
        let stream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        } catch (_) {
          if (aliveRef.current && requestRef.current === request) {
            requestRef.current = null;
            toast(tr("errors.microphone_access_denied", "The microphone is not available."), "error");
          }
          return;
        }
        if (!aliveRef.current || requestRef.current !== request) {
          stopTracks(stream);
          return;
        }
        requestRef.current = null;
        let recorder;
        try {
          recorder = new MediaRecorder(stream);
        } catch (_) {
          stopTracks(stream);
          toast(tr("errors.microphone_access_denied", "The microphone is not available."), "error");
          return;
        }
        const cur = { recorder, stream, chunks: [], id: placeholder.id, started: Date.now(), cancelled: false, stopping: false, documentKey: documentKeyRef.current, undoBucket: undoRef.current };
        recorderRef.current = cur;
        recorder.ondataavailable = function(event) {
          if (!cur.cancelled && event.data && event.data.size > 0) cur.chunks.push(event.data);
        };
        recorder.onerror = function() {
          stopVoice(true);
          toast(tr("toasts.voice_recording_failed_audio_captured", "The recording failed: no audio was captured."), "error");
        };
        recorder.onstop = function() {
          stopTracks(stream);
          if (cur.cancelled || !aliveRef.current || documentKeyRef.current !== cur.documentKey) return;
          const mimeType = recorder.mimeType || cur.chunks[0] && cur.chunks[0].type || "audio/webm";
          const reader = new FileReader();
          reader.onloadend = function() {
            if (cur.cancelled || !aliveRef.current || documentKeyRef.current !== cur.documentKey) return;
            recorderRef.current = null;
            const base64 = String(reader.result || "").split(",")[1];
            if (!base64) {
              dropVoice(cur);
              toast(tr("toasts.voice_recording_failed_audio_captured", "The recording failed: no audio was captured."), "error");
              return;
            }
            const payload = { audioBase64: base64, mimeType, durationSec: cur.elapsed };
            const next = attachAudioToVoiceNote(latest.current, cur.id, payload);
            if (next && next.error === "too-large") {
              dropVoice(cur);
              toast(tr("toasts.voice_note_too_long_save", "That voice note is too long to save."), "warning");
              return;
            }
            const bucket = cur.undoBucket || undoRef.current;
            for (let i = 0; i < bucket.length; i++) bucket[i] = attachAudioToVoiceNote(bucket[i], cur.id, payload);
            emit(next, cur.documentKey);
            announceAnnotationMove(tr("annotation.ui.voice_note_saved_sr", "Voice note saved."));
          };
          reader.readAsDataURL(new Blob(cur.chunks, { type: mimeType }));
        };
        try {
          recorder.start();
        } catch (_) {
          recorderRef.current = null;
          stopTracks(stream);
          toast(tr("errors.microphone_access_denied", "The microphone is not available."), "error");
          return;
        }
        commit(latest.current.concat([placeholder]));
        setRecording({ id: placeholder.id, x: placeholder.x, y: placeholder.y, elapsedSec: 0 });
        timersRef.current.tick = setInterval(function() {
          setRecording(function(r) {
            return r ? Object.assign({}, r, { elapsedSec: (Date.now() - cur.started) / 1e3 }) : r;
          });
        }, 250);
        timersRef.current.cap = setTimeout(function() {
          stopVoice(false);
        }, VOICE_MAX_SECONDS * 1e3);
      };
      React.useEffect(function() {
        aliveRef.current = true;
        return function() {
          aliveRef.current = false;
          stopVoice(true);
        };
      }, []);
      React.useEffect(function() {
        if (!props.showTools) {
          setMode("");
          setShowList(false);
          stopVoice(true);
        }
      }, [props.showTools]);
      React.useEffect(function() {
        if (typeof props.onModeChange === "function") props.onModeChange(mode);
      }, [mode]);
      const changeMode = function(next) {
        if (mode === "voice" && next !== "voice") stopVoice(true);
        setMode(next);
      };
      const importFile = async function(event) {
        const file = event.target.files && event.target.files[0];
        event.target.value = "";
        if (!file) return;
        try {
          if (file.size > 10 * 1024 * 1024) throw new Error("size");
          const payload = JSON.parse(await file.text(), function(k, v) {
            return k === "__proto__" || k === "constructor" || k === "prototype" ? void 0 : v;
          });
          if (!aliveRef.current) return;
          const incoming = Array.isArray(payload) ? payload : payload && payload.annotations;
          if (!Array.isArray(incoming) || incoming.length > 1e3) throw new Error("shape");
          const point = function(v) {
            return v && Number.isFinite(v.x) && Number.isFinite(v.y) && Math.abs(v.x) <= 1e5 && Math.abs(v.y) <= 1e5;
          };
          const rect = function(v) {
            return point(v) && Number.isFinite(v.w) && Number.isFinite(v.h) && v.w >= 0 && v.h >= 0 && v.w <= 1e5 && v.h <= 1e5;
          };
          const clean = incoming.filter(function(a) {
            if (!a || typeof a !== "object" || Array.isArray(a)) return false;
            const kind = a.kind || (STICKER_TYPES.includes(a.type) ? "sticker" : "");
            if (!ANNOTATION_KINDS.includes(kind)) return false;
            if (["content", "text", "authorName", "color", "tag"].some(function(name) {
              return a[name] != null && typeof a[name] !== "string";
            })) return false;
            if (kind === "highlight") return Array.isArray(a.rects) && (a.rects.length > 0 || validCardAnchor(a.anchor)) && a.rects.length <= 1e3 && a.rects.every(rect);
            if (!point(a)) return false;
            if (kind === "sticker") return STICKER_TYPES.includes(a.type);
            if (kind === "voice") return !a.pending && typeof a.audioBase64 === "string" && a.audioBase64.length <= VOICE_MAX_BYTES && /^[A-Za-z0-9+/=]+$/.test(a.audioBase64) && /^audio\/[a-z0-9.+-]+(?:;codecs=[a-z0-9., -]+)?$/i.test(a.mimeType || "audio/webm");
            if (kind === "draw") return rect(a) && DRAW_SHAPES.includes(a.shape || "free") && a.shape !== "erase" && Number.isFinite(a.width) && a.width > 0 && a.width <= 100 && ((a.shape || "free") === "free" ? Array.isArray(a.points) && a.points.length >= 2 && a.points.length <= 2e4 && a.points.every(point) : point(a.start) && point(a.end));
            return true;
          });
          if (incoming.length && !clean.length) throw new Error("shape");
          const result = importAnnotations(latest.current, { docTitle: typeof payload.docTitle === "string" ? payload.docTitle : "", annotations: clean }, isTeacher ? {} : { forceAuthor: "student", forceAuthorName: authorName });
          if (result.error) throw new Error(result.error);
          commit(result.list, tr("annotation.ui.imported_annotations_sr", "Imported {v1} annotations.", { v1: result.added }));
        } catch (_) {
          if (aliveRef.current) toast(tr("annotation.import_error", "Choose a saved annotations JSON file under 10 MB."), "error");
        }
      };
      const saveAnnotations = function() {
        let url;
        try {
          const visible = measureCardHighlights(contentEl, hostEl, latest.current, true, recoveryCache);
          const payload = { docTitle: props.title || String(props.documentKey || "Card"), documentKey: props.documentKey, annotations: visible.filter(function(a) {
            return a && !a.pending;
          }) };
          if (typeof props.onExport === "function") {
            props.onExport(payload);
            return;
          }
          const slug = String(props.title || props.documentKey || "card").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "card";
          url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" }));
          const link = document.createElement("a");
          link.href = url;
          link.download = slug + "-annotations.json";
          document.body.appendChild(link);
          try {
            link.click();
          } finally {
            link.remove();
            setTimeout(function() {
              try {
                URL.revokeObjectURL(url);
              } catch (_) {
              }
            }, 1500);
          }
        } catch (_) {
          if (url) URL.revokeObjectURL(url);
          toast(tr("toasts.could_not_save_annotations", "Could not save annotations. Try a different browser."), "error");
        }
      };
      React.useEffect(function() {
        if (!hostEl) return void 0;
        const opts = { isTeacher, authorName };
        const activeSchemeObj = _ownAnno(HIGHLIGHT_SCHEMES, highlightScheme) || HIGHLIGHT_SCHEMES.close_reading;
        const activeHighlightTag = activeSchemeObj && activeSchemeObj.tags ? activeSchemeObj.tags[highlightColor] : "";
        const commitSelectionHighlight = function() {
          const selection = window.getSelection && window.getSelection();
          if (!selection || selection.isCollapsed) return false;
          const next = createHighlightFromSelection(hostEl, selection, Object.assign({ color: highlightColor, tag: activeHighlightTag || void 0 }, opts));
          if (!next) return false;
          if (contentEl) {
            const index = cardTextIndex(contentEl);
            const anchor = captureCardAnchor(contentEl, selection.getRangeAt(0), index);
            if (!anchor) return false;
            next.anchor = anchor;
            next.rects = cardHighlightRects(hostEl, index, anchor);
            if (!next.rects.length) return false;
          }
          commit(latest.current.concat([next]), tr("annotation.ui.highlight_added_sr", "Highlight added."));
          try {
            selection.removeAllRanges();
          } catch (_) {
          }
          return true;
        };
        const click = function(event) {
          if (!mode || mode === "draw" || mode === "highlight") return;
          if (event.target && event.target.closest && event.target.closest("button,input,textarea,select,a,[contenteditable],audio,[data-allo-note-expanded]")) return;
          if (layerEl && layerEl !== hostEl && layerEl.contains(event.target)) return;
          let next = null;
          if (mode === "sticker") next = createStickerFromClick(hostEl, event, Object.assign({ stickerType }, opts));
          else if (mode === "note") next = createNoteFromClick(hostEl, event, Object.assign({ color: noteColor, templateContent: noteTemplate || void 0 }, opts));
          else if (mode === "voice") {
            if (recorderRef.current) return;
            const placeholder = createVoicePlaceholder(hostEl, event, opts);
            if (placeholder) startVoice(placeholder);
            return;
          }
          if (next) commit(latest.current.concat([next]), mode === "note" ? tr("annotation.ui.note_added_sr", "Note added.") : tr("annotation.ui.sticker_added_sr", "Sticker added."));
        };
        const pointerUp = function() {
          if (mode !== "highlight") return;
          commitSelectionHighlight();
        };
        const keyUp = function(event) {
          if (mode !== "highlight") return;
          if (event && event.shiftKey && event.key !== "Shift") return;
          commitSelectionHighlight();
        };
        const keyDown = function(event) {
          if (!props.showTools || !event || event.isComposing || event.keyCode === 229) return;
          if (!event.altKey || !event.shiftKey || event.ctrlKey || event.metaKey) return;
          const target = event.target;
          if (target && target.closest && target.closest("input,textarea,select,[contenteditable]")) return;
          const k = String(event.key || "").toLowerCase();
          if (k === "h") {
            if (commitSelectionHighlight()) {
              event.preventDefault();
              event.stopPropagation();
            }
          } else if (k === "n") {
            event.preventDefault();
            event.stopPropagation();
            const hostRect = hostEl.getBoundingClientRect();
            let x = Math.max(24, (hostEl.clientWidth || 240) / 2) + (hostEl.scrollLeft || 0);
            let y = 40 + (hostEl.scrollTop || 0);
            try {
              const sel = window.getSelection && window.getSelection();
              if (sel && sel.rangeCount > 0) {
                const box = sel.getRangeAt(0).getBoundingClientRect();
                if (box && (box.width > 0 || box.height > 0)) {
                  x = Math.max(16, box.left - hostRect.left + (hostEl.scrollLeft || 0));
                  y = Math.max(16, box.top - hostRect.top + (hostEl.scrollTop || 0));
                }
              }
            } catch (_) {
            }
            const created = {
              id: nextAnnotationId(),
              kind: "note",
              x,
              y,
              content: typeof noteTemplate === "string" && noteTemplate ? noteTemplate : "",
              color: _ownAnno(NOTE_COLORS, noteColor) ? noteColor : "yellow",
              author: isTeacher ? "teacher" : "student",
              authorName: !isTeacher ? authorName || "" : "",
              createdAt: (/* @__PURE__ */ new Date()).toISOString()
            };
            commit(latest.current.concat([created]), tr("annotation.ui.note_added_sr", "Note added."));
          }
        };
        hostEl.addEventListener("click", click);
        hostEl.addEventListener("pointerup", pointerUp);
        hostEl.addEventListener("keyup", keyUp);
        hostEl.addEventListener("keydown", keyDown);
        return function() {
          hostEl.removeEventListener("click", click);
          hostEl.removeEventListener("pointerup", pointerUp);
          hostEl.removeEventListener("keyup", keyUp);
          hostEl.removeEventListener("keydown", keyDown);
        };
      }, [hostEl, layerEl, contentEl, props.showTools, mode, stickerType, noteColor, noteTemplate, highlightColor, highlightScheme, isTeacher, authorName]);
      const ReactDOMRef = window.ReactDOM;
      const portal = function(node, target) {
        return target && ReactDOMRef && ReactDOMRef.createPortal ? ReactDOMRef.createPortal(node, target) : null;
      };
      const remove = function(id) {
        const item = latest.current.find(function(a) {
          return a && a.id === id;
        });
        if (canEdit(item)) {
          if (recorderRef.current && recorderRef.current.id === id) stopVoice(true);
          else commit(removeAnnotation(latest.current, id), tr("annotation.ui.annotation_deleted_sr", "Annotation deleted."));
        }
      };
      const total = annotations.length;
      return /* @__PURE__ */ React.createElement(React.Fragment, null, props.showTools && /* @__PURE__ */ React.createElement("div", { "data-annotation-suite": "true", "data-allo-anno-workspace": true, className: "flex flex-wrap items-center gap-1" }, /* @__PURE__ */ React.createElement(
        Toolbar,
        {
          mode,
          stickerType,
          noteColor,
          highlightColor,
          highlightScheme,
          noteTemplate,
          drawColor,
          drawWidth,
          drawShape,
          isTeacher,
          onSetMode: changeMode,
          onPickType: setStickerType,
          onPickNoteColor: setNoteColor,
          onPickHighlightColor: setHighlightColor,
          onPickHighlightScheme: setHighlightScheme,
          onPickTemplate: setNoteTemplate,
          onPickDrawColor: setDrawColor,
          onPickDrawWidth: setDrawWidth,
          onPickDrawShape: setDrawShape,
          onClear: function() {
            stopVoice(true);
            commit(latest.current.filter(function(a) {
              return !canEdit(a);
            }), tr("annotation.ui.annotations_cleared_sr", "Cleared annotations."));
          },
          t: tt
        }
      ), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          "data-allo-undo-btn": "true",
          onClick: undoCount ? undo : void 0,
          disabled: !undoCount,
          className: "min-h-11 min-w-11 py-2 rounded-full flex items-center justify-center gap-1 text-xs font-bold px-2.5 " + (undoCount ? "text-slate-700 hover:bg-slate-100" : "text-slate-600 cursor-not-allowed"),
          "aria-label": tr("annotation.undo_aria", "Undo last annotation")
        },
        tr("annotation.undo_button", "\u21A9 Undo")
      ), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          "data-anno-toolbar-btn": "true",
          "aria-pressed": showList,
          onClick: function() {
            setShowList(function(v) {
              return !v;
            });
          },
          className: "min-h-11 min-w-11 py-2 rounded-full flex items-center justify-center gap-1 text-xs font-bold px-2.5 " + (showList ? "bg-slate-200 text-slate-800" : "text-slate-700 hover:bg-slate-100"),
          "aria-label": tr("annotation.toggle_list_aria", "Toggle annotation list")
        },
        tr("annotation.list_button", "\u{1F4CB} List"),
        total > 0 && /* @__PURE__ */ React.createElement("span", { "data-anno-count-badge": "true", className: "ms-0.5 bg-indigo-600 text-white text-xs font-bold rounded-full px-1.5 py-0.5 leading-none" }, total)
      ), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: saveAnnotations, className: "min-h-11 min-w-11 px-3 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded inline-flex items-center justify-center", "aria-label": tr("annotation.save_aria", "Save annotations") }, tr("annotation.save_button", "Save annotations")), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: function() {
        if (inputRef.current) inputRef.current.click();
      }, className: "min-h-11 min-w-11 px-3 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded inline-flex items-center justify-center", "aria-label": tr("annotation.import_aria", "Import annotations") }, tr("annotation.import_button", "Import")), /* @__PURE__ */ React.createElement("input", { ref: inputRef, type: "file", accept: ".json,application/json", hidden: true, onChange: importFile, "aria-label": tr("annotation.import_aria", "Import annotations") })), portal(
        /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(
          Overlay,
          {
            annotations: displayAnnotations,
            mode,
            isTeacher,
            onSafetyFlag: props.onSafetyFlag,
            t: tt,
            onMove: function(id, x, y) {
              if (canEdit(latest.current.find(function(a) {
                return a && a.id === id;
              }))) commit(updateAnnotation(latest.current, id, { x: Math.max(0, x), y: Math.max(0, y) }));
            },
            onNoteChange: function(id, patch) {
              if (canEdit(latest.current.find(function(a) {
                return a && a.id === id;
              }))) commit(updateAnnotation(latest.current, id, patch));
            },
            onNoteDelete: remove,
            onHighlightDelete: remove,
            onVoiceDelete: remove,
            onDrawDelete: remove
          }
        ), mode === "draw" && /* @__PURE__ */ React.createElement(
          DrawingCapture,
          {
            active: true,
            color: drawColor,
            width: drawWidth,
            shape: drawShape,
            annotations: displayAnnotations,
            isTeacher,
            onCommit: function(stroke) {
              const next = createDrawingFromStroke(stroke, { isTeacher, authorName });
              if (next) commit(latest.current.concat([next]), tr("annotation.ui.drawing_added_sr", "Drawing added."));
            },
            onErase: remove
          }
        ), recording && /* @__PURE__ */ React.createElement(RecordingOverlay, { x: recording.x, y: recording.y, elapsedSec: recording.elapsedSec, onStop: function() {
          stopVoice(false);
        }, onCancel: function() {
          stopVoice(true);
        } })),
        layerEl
      ), showList && portal(
        /* @__PURE__ */ React.createElement(
          Sidebar,
          {
            annotations,
            isTeacher,
            t: tt,
            onClose: function() {
              setShowList(false);
            },
            onFocus: function(id) {
              const target = displayAnnotations.find(function(a) {
                return a && a.id === id;
              });
              if (target && hostEl && (target.kind !== "highlight" || target.rects?.length)) focusAnnotation(hostEl, target);
            },
            onImport: function() {
              if (inputRef.current) inputRef.current.click();
            },
            onDelete: remove
          }
        ),
        props.sidebarEl || layerEl
      ));
    }
    function mountWorkspace(container, options) {
      const RD = window.ReactDOM;
      if (!container || !RD || !window.React) return null;
      const root = RD.createRoot ? RD.createRoot(container) : null;
      let current = Object.assign({}, options || {});
      const historyStore = /* @__PURE__ */ new Map();
      const cardRecoveries = /* @__PURE__ */ new Map();
      const recoveryForCard = () => {
        if (!cardRecoveries.has(current.documentKey)) cardRecoveries.set(current.documentKey, /* @__PURE__ */ new WeakMap());
        return cardRecoveries.get(current.documentKey);
      };
      let destroyed = false;
      const render = function(synchronous) {
        if (destroyed) return;
        const element = React.createElement(Workspace, Object.assign({}, current, { key: String(current.documentKey || ""), historyStore, recoveryCache: recoveryForCard() }));
        if (root && synchronous && RD.flushSync) RD.flushSync(function() {
          root.render(element);
        });
        else if (root) root.render(element);
        else RD.render(element, container);
      };
      render();
      return {
        snapshotAnnotations: function() {
          return measureCardHighlights(current.contentEl, current.hostEl, Array.isArray(current.annotations) ? current.annotations : [], true, recoveryForCard());
        },
        update: function(patch) {
          const next = Object.assign({}, current, patch || {});
          const boundary = next.documentKey !== current.documentKey || current.showTools && !next.showTools;
          current = next;
          render(boundary);
        },
        destroy: function() {
          if (destroyed) return;
          destroyed = true;
          try {
            if (root) root.unmount();
            else RD.unmountComponentAtNode(container);
          } catch (_) {
          }
          historyStore.clear();
          cardRecoveries.clear();
        }
      };
    }
    window.AlloModules = window.AlloModules || {};
    function WorkspaceLayers({
      annotations,
      mode,
      isTeacher,
      onSafetyFlag,
      setAnnotations,
      color,
      width,
      shape,
      authorName,
      playSound,
      recording,
      onStop,
      onCancel,
      showSidebar,
      onClose,
      onImport,
      contentAreaRef,
      onSidebarDelete
    }) {
      const remove = (id) => setAnnotations((prev) => removeAnnotation(prev, id));
      const update = (id, patch) => setAnnotations((prev) => updateAnnotation(prev, id, patch));
      const commit = (stroke) => {
        const next = createDrawingFromStroke(stroke, { isTeacher, authorName });
        if (!next) return;
        setAnnotations((prev) => [...prev, next]);
        playSound("click");
      };
      const focus = (id) => {
        const target = (annotations || []).find((a) => a && a.id === id);
        if (target && contentAreaRef.current) focusAnnotation(contentAreaRef.current, target);
      };
      return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(
        Overlay,
        {
          annotations,
          mode,
          isTeacher,
          onSafetyFlag,
          onMove: (id, x, y) => update(id, { x: Math.max(0, x), y: Math.max(0, y) }),
          onNoteChange: update,
          onNoteDelete: remove,
          onHighlightDelete: remove,
          onVoiceDelete: remove,
          onDrawDelete: remove
        }
      ), mode === "draw" && /* @__PURE__ */ React.createElement(
        DrawingCapture,
        {
          active: true,
          color,
          width,
          shape,
          annotations,
          isTeacher,
          onCommit: commit,
          onErase: remove
        }
      ), recording && /* @__PURE__ */ React.createElement(
        RecordingOverlay,
        {
          x: recording.x,
          y: recording.y,
          elapsedSec: recording.elapsedSec,
          onStop,
          onCancel
        }
      ), showSidebar && /* @__PURE__ */ React.createElement(
        Sidebar,
        {
          annotations,
          isTeacher,
          onClose,
          onImport,
          onFocus: focus,
          onDelete: onSidebarDelete
        }
      ));
    }
    window.AlloModules.AnnotationSuite = {
      WorkspaceLayers,
      InquiryBridge: window.AlloFlowAnnotationInquiryBridge || null,
      STICKER_ICONS,
      STICKER_TYPES,
      ANNOTATION_KINDS,
      NOTE_COLORS,
      NOTE_COLOR_KEYS,
      HIGHLIGHT_COLORS,
      HIGHLIGHT_COLOR_KEYS,
      HIGHLIGHT_SCHEMES,
      HIGHLIGHT_SCHEME_KEYS,
      DRAW_COLORS,
      DRAW_COLOR_KEYS,
      DRAW_WIDTHS,
      DRAW_SHAPES,
      DRAW_SHAPE_LABELS,
      DRAW_SHAPE_ICONS,
      ERASER_RADIUS,
      TEACHER_NOTE_TEMPLATES,
      STUDENT_NOTE_TEMPLATES,
      VOICE_MAX_SECONDS,
      VOICE_MAX_BYTES,
      StickerNode,
      NoteBubble,
      HighlightOverlay,
      VoiceNoteBubble,
      RecordingOverlay,
      DrawingOverlay,
      DrawingCapture,
      Overlay,
      Toolbar,
      Sidebar,
      Workspace,
      mountWorkspace,
      createStickerFromClick,
      createNoteFromClick,
      createHighlightFromSelection,
      createVoicePlaceholder,
      createDrawingFromStroke,
      attachAudioToVoiceNote,
      importAnnotations,
      updateAnnotation,
      removeAnnotation,
      buildStickerTitle,
      migrateLegacyShape,
      focusAnnotation,
      countByAuthor,
      annotationPreview,
      serializeForStudentPersistence
    };
  }
});
require_stdin();
window.AlloModules = window.AlloModules || {};
window.AlloModules.AnnotationSuiteModule = true;
console.log('[AnnotationSuite] Toolbar + Overlay + helpers registered');
})();
