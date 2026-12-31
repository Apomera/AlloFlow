(function() {
'use strict';
if (typeof window === 'undefined' || !window || typeof window !== 'object') return;
if (window.AlloModules && window.AlloModules.DocumentExportersModule) return;
var warnLog = (typeof window !== 'undefined' && window.warnLog) || console.warn.bind(console);
var debugLog = (typeof window !== 'undefined' && (window.__alloDebugLog || window.debugLog)) || function(){};
function _ensureDocxLib() {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (window.docx && window.docx.Document && window.docx.Packer) return Promise.resolve(window.docx);
  if (document.getElementById("docxlib-cdn")) {
    return new Promise((resolve) => {
      const t0 = Date.now();
      const t = setInterval(() => {
        if (window.docx && window.docx.Packer) {
          clearInterval(t);
          resolve(window.docx);
        } else if (Date.now() - t0 > 15e3) {
          clearInterval(t);
          resolve(window.docx || null);
        }
      }, 100);
    });
  }
  if (window._isDesktopBundledApp === true) return Promise.resolve(null);
  const urls = [
    "https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.js",
    "https://unpkg.com/docx@8.5.0/build/index.umd.js"
  ];
  const docxSri = "sha384-4xaIisuLEy2lo2HkB2C4rEf7v8jbTb2kuogX6TkuEt9feTWKBSFSOzsqNNbV+sKh";
  return new Promise((resolve) => {
    const tryAt = (i) => {
      if (i >= urls.length) {
        resolve(null);
        return;
      }
      const s = document.createElement("script");
      s.id = "docxlib-cdn";
      s.src = urls[i];
      s.integrity = docxSri;
      s.crossOrigin = "anonymous";
      s.referrerPolicy = "no-referrer";
      s.async = true;
      s.onload = () => resolve(window.docx && window.docx.Packer ? window.docx : null);
      s.onerror = () => {
        try {
          s.remove();
        } catch (_) {
        }
        tryAt(i + 1);
      };
      document.head.appendChild(s);
    };
    tryAt(0);
  });
}
let _ommlToolsPromise = null;
async function _latexToOmml(latex, opts) {
  try {
    const o = opts && typeof opts === "object" ? opts : {};
    const displayMode = o.displayMode !== false;
    const rawMathml = typeof o.mathml === "string" && /<math[\s>]/i.test(o.mathml) ? o.mathml : "";
    if (!latex && !rawMathml || typeof window === "undefined") return null;
    if (window._isDesktopBundledApp === true) return null;
    const _loc = window.location;
    if (_loc && /^(localhost|127\.0\.0\.1|\[::1\])$/i.test(_loc.hostname || "") && String(_loc.pathname || "").indexOf("/app/") === 0) return null;
    if (!_ommlToolsPromise) {
      _ommlToolsPromise = (async () => {
        if (!window.temml || !window.temml.renderToString) {
          await new Promise((resolve, reject) => {
            const urls = ["https://cdn.jsdelivr.net/npm/temml@0.10.34/dist/temml.min.js", "https://unpkg.com/temml@0.10.34/dist/temml.min.js"];
            const temmlSri = "sha384-ISVKFwYYJAOKPcfkYhBVHjUVYLIiuwCEo/+yfuDsetu3KNavSmw5JEelaaIEItLj";
            const tryAt = (i) => {
              if (i >= urls.length) {
                reject(new Error("temml load failed"));
                return;
              }
              const s = document.createElement("script");
              s.integrity = temmlSri;
              s.crossOrigin = "anonymous";
              s.referrerPolicy = "no-referrer";
              s.src = urls[i];
              s.onload = () => window.temml ? resolve(null) : reject(new Error("temml missing after load"));
              s.onerror = () => {
                try {
                  s.remove();
                } catch (_) {
                }
                tryAt(i + 1);
              };
              document.head.appendChild(s);
            };
            tryAt(0);
          });
        }
        const _ommlUrl = "https://cdn.jsdelivr.net/npm/mathml2omml@0.5.0/+esm";
        const mod = await import(
          /* webpackIgnore: true */
          _ommlUrl
        );
        const mml2omml = mod.mml2omml || mod.default && mod.default.mml2omml || mod.default;
        if (typeof mml2omml !== "function") throw new Error("mathml2omml export shape unexpected");
        return { mml2omml };
      })();
      _ommlToolsPromise.catch(() => {
        _ommlToolsPromise = null;
      });
    }
    const tools = await _ommlToolsPromise;
    const mathmlFull = rawMathml || window.temml.renderToString(String(latex), { displayMode });
    const m = mathmlFull.match(/<math[\s\S]*<\/math>/);
    if (!m) return null;
    let omml = tools.mml2omml(m[0]);
    if (!omml || typeof omml !== "string" || !/<m:o/.test(omml)) return null;
    if (!displayMode && /<m:oMathPara\b/i.test(omml)) {
      const innerMath = omml.match(/<m:oMath\b[\s\S]*<\/m:oMath>/i);
      if (innerMath) omml = innerMath[0];
    }
    if (!/xmlns:m=/.test(omml)) omml = omml.replace(/<m:(oMathPara|oMath)/, '<m:$1 xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"');
    return omml;
  } catch (_) {
    return null;
  }
}
function _viewSanitizeMarkupForExport(html, pipeline) {
  const factory = typeof window !== "undefined" && window.AlloModules && window.AlloModules.createDocPipeline;
  const helper = pipeline && pipeline.sanitizeRemediationHtml || factory && factory.sanitizeRemediationHtml;
  if (typeof helper !== "function") throw new Error("Remediation security module is still loading. Please retry in a moment.");
  const clean = helper(String(html == null ? "" : html));
  if (typeof clean !== "string" || !clean.trim()) throw new Error("The markup could not be sanitized safely.");
  return clean;
}
function _htmlToDocxSpec(html) {
  const opts = arguments.length > 1 ? arguments[1] : null;
  const _cleanXml = (s) => String(s == null ? "" : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, "");
  const _stripTeacherOnly = !!(opts && opts.includeTeacherOnly === false);
  const doc = new DOMParser().parseFromString(html || "", "text/html");
  if (typeof _alloPrepareStaticFields === "function") _alloPrepareStaticFields(doc, true);
  if (_stripTeacherOnly) {
    const _docxTeacherSel = typeof _ALLO_TEACHER_ONLY_SEL === "string" ? _ALLO_TEACHER_ONLY_SEL : ".teacher-view,[data-allo-teacher-only],[data-teacher-only],.teacher-only,.answer-key,.alloflow-teacher-copy-banner,.alloflow-cs-answer-key,.alloflow-glossary-worksheet-key,.alloflow-venn-completed-reference,.alloflow-math-solution,.alloflow-fluency-key,.alloflow-teacher-plan,.alloflow-teacher-annotations,.alloflow-teacher-annotations-by-resource,.alloflow-quiz-feedback,.alloflow-quiz-explanation-reveal,.alloflow-qa-reveal,.memory-aid-coach-hint,.alloflow-dbq-thesis-starter,.alloflow-math-reveal-all,.alloflow-glossary-reveal-all,.alloflow-gm-check-btn,.alloflow-gm-feedback,.alloflow-match-check-btn,.alloflow-match-feedback,.alloflow-teacher-notes,.alloflow-rubric-key,.alloflow-model-answer,.alloflow-sample-response,.alloflow-scoring-guide,#alloflow-interactive-object-profile,[data-teacher-note],[data-answer-key]";
    doc.querySelectorAll(_docxTeacherSel).forEach((el) => el.remove());
  }
  doc.querySelectorAll(".alloflow-venn-activity").forEach((act) => {
    const zones = act.querySelector(".alloflow-venn-digital-zones");
    if (!zones || !act.querySelector(".alloflow-venn-card")) return;
    const names = Array.from(zones.querySelectorAll(".alloflow-venn-zone > h4")).map((h) => (h.textContent || "").replace(/\s+/g, " ").trim()).filter(Boolean);
    const p = doc.createElement("p");
    p.textContent = act.getAttribute("data-venn-copy-paper") || "Write the group each item belongs in: " + names.join(", ") + ".";
    const placed = Array.from(zones.querySelectorAll(".alloflow-venn-card"));
    zones.replaceWith(p);
    const bank = act.querySelector(".alloflow-venn-bank");
    placed.forEach((card) => (bank || p.parentNode).appendChild(card));
  });
  doc.querySelectorAll("details.diagram-text-fallback[data-allo-activity-text]").forEach((d) => d.remove());
  const _headTitleText = _cleanXml((doc.querySelector("head > title") || {}).textContent || "").trim();
  const _h1TitleText = _cleanXml((doc.querySelector("h1") || {}).textContent || "").trim();
  const title = (_headTitleText || _h1TitleText || "Accessible document").slice(0, 200) || "Accessible document";
  const lang = (doc.documentElement.getAttribute("lang") || "en").trim() || "en";
  const _dirAttr = ((doc.documentElement.getAttribute("dir") || doc.body && doc.body.getAttribute("dir") || "") + "").toLowerCase();
  const rtl = _dirAttr === "rtl" || _dirAttr !== "ltr" && /^(ar|he|iw|fa|prs|ur|ps|sd|ug|yi|dv|ckb|ku)([-_]|$)/i.test(lang);
  const blocks = [];
  const counts = { headings: 0, paragraphs: 0, images: 0, tables: 0, lists: 0, links: 0 };
  const _fnIdByUid = {};
  const _fnIdByHref = {};
  const _fnDefs = {};
  const SKIP = { SCRIPT: 1, STYLE: 1, BUTTON: 1, AUDIO: 1, VIDEO: 1, TEMPLATE: 1, NOSCRIPT: 1, IFRAME: 1, CANVAS: 1 };
  const _INLINE_TERM_RE = /\balloflow-inline-term\b/;
  const _isInlineTermBtn = (el) => !!(el && el.tagName === "BUTTON" && _INLINE_TERM_RE.test(el.className && String(el.className) || el.getAttribute && el.getAttribute("class") || ""));
  doc.querySelectorAll(".alloflow-ws-words").forEach((wrap) => {
    Array.from(wrap.querySelectorAll("button.alloflow-ws-word")).forEach((btn, idx) => {
      const span = doc.createElement("span");
      span.className = "alloflow-ws-word-text";
      span.textContent = (idx > 0 ? " \xB7 " : " ") + (btn.textContent || "").trim();
      btn.replaceWith(span);
    });
  });
  doc.querySelectorAll(".alloflow-cloze-wordbank, .alloflow-sf-wordbank").forEach((wrap) => {
    Array.from(wrap.querySelectorAll("button.alloflow-cloze-chip, button.alloflow-sf-chip")).forEach((btn, idx) => {
      const span = doc.createElement("span");
      span.className = "alloflow-wordbank-chip-text";
      span.textContent = (idx > 0 ? " \xB7 " : "") + (btn.textContent || "").replace(/^\+\s*/, "").trim();
      btn.replaceWith(span);
    });
  });
  doc.querySelectorAll("button.alloflow-mindmap-toggle").forEach((btn) => {
    const p = doc.createElement("p");
    const strong = doc.createElement("strong");
    strong.textContent = (btn.textContent || "").replace(/\s+/g, " ").trim();
    p.appendChild(strong);
    btn.replaceWith(p);
  });
  const _CHROME_CLS_RE = /allo-block-controls|allo-block-remove|allo-img-controls|allo-file-btn|alloflow-reading-tools-shell|alloflow-hud-bar|alloflow-step-pager|alloflow-term-popover|alloflow-export-prompt-overlay|alloflow-save-bar|alloflow-turnin-bar|alloflow-keycap|alloflow-quiz-feedback|alloflow-quiz-check-btn|alloflow-save-status|alloflow-cloze-controls|alloflow-venn-controls|alloflow-venn-status|alloflow-venn-place-button|alloflow-venn-screen-instructions|alloflow-cs-controls|alloflow-cs-actions|alloflow-tl-controls|alloflow-tl-arrows|alloflow-glossary-controls|alloflow-glossary-card-controls|alloflow-glossary-card-actions|alloflow-glossary-card-status|alloflow-glossary-progress|alloflow-glossary-progress-bar|alloflow-glossary-mastered|alloflow-glossary-empty-filter|alloflow-glossary-screen-instructions|alloflow-glossary-selftest-progress|alloflow-gm-controls|alloflow-gm-status|alloflow-faq-controls|alloflow-dir-controls|alloflow-cornell-controls|alloflow-ws-controls|alloflow-ws-toolbar|alloflow-ws-reset|alloflow-ws-progress|alloflow-math-symbolbar|alloflow-math-symbar|alloflow-math-controls|alloflow-dbq-evidence-tracker|alloflow-export-save-tools/;
  const _readSelectedOptionText = (sel) => {
    if (!sel) return "";
    const opts2 = sel.options ? Array.from(sel.options) : Array.from(sel.querySelectorAll("option"));
    const selOpt = sel.selectedOptions && sel.selectedOptions[0];
    const hasVal = (o) => o && !o.disabled && String(o.getAttribute && o.getAttribute("value") != null ? o.getAttribute("value") : o.value != null ? o.value : o.textContent || "").trim() !== "";
    if (sel.multiple) {
      return opts2.filter((o) => o.selected && hasVal(o) && !o.closest('[hidden], [aria-hidden="true"], optgroup[disabled]')).map((o) => String(o.textContent || o.value || "").replace(/\s+/g, " ").trim()).join(", ");
    }
    const chosen = (hasVal(selOpt) ? selOpt : null) || opts2.find((o) => (o.selected || o.hasAttribute("selected")) && hasVal(o)) || null;
    return chosen ? String(chosen.textContent || chosen.value || "").replace(/\s+/g, " ").trim() : "";
  };
  doc.querySelectorAll("ol.alloflow-flow-steps").forEach((ol) => {
    const out = [];
    Array.from(ol.children).forEach((li) => {
      const head = li.querySelector(".alloflow-flow-step-head");
      if (!head) return;
      const text = (el) => String(el && el.textContent || "").replace(/\s+/g, " ").trim();
      const routes = Array.from(li.querySelectorAll(".alloflow-flow-route")).map((r) => {
        const label = text(r.querySelector(".alloflow-flow-route-label"));
        return (label ? label + ": " : "") + (_readSelectedOptionText(r.querySelector("select")) || "_".repeat(12));
      });
      const headCopy = head.cloneNode(true);
      headCopy.querySelectorAll(".alloflow-flow-translation").forEach((t) => t.insertAdjacentText("beforebegin", " "));
      const p = doc.createElement("p");
      p.textContent = [text(headCopy)].concat(routes).join(" \u2014 ");
      out.push(p);
      const details = li.querySelector(".alloflow-flow-details");
      if (details) out.push(details);
    });
    if (out.length) ol.replaceWith(...out);
  });
  const _isControlEl = (el) => {
    if (_isInlineTermBtn(el)) return false;
    if (el && el.id === "alloflow-term-popover") return true;
    const upperTag = String(el.tagName || "").toUpperCase();
    if (upperTag === "SUMMARY" && el.parentElement && el.parentElement.classList && el.parentElement.classList.contains("alloflow-glossary-cell")) return true;
    if (upperTag === "ANNOTATION" || upperTag === "ANNOTATION-XML") return true;
    if (upperTag === "DEL" && el.hasAttribute && el.hasAttribute("data-allo-change-id") || el.getAttribute && el.getAttribute("data-allo-change-kind") === "structure-delete") return true;
    if (upperTag === "SELECT" && typeof el.matches === "function" && el.matches("select.alloflow-cs-response, select.alloflow-venn-response")) return false;
    if (el.hasAttribute && (el.hasAttribute("hidden") || el.hasAttribute("data-allo-page-element") || el.hasAttribute("data-allo-footnote-backlink"))) return true;
    if (el.getAttribute && el.getAttribute("aria-hidden") === "true") return true;
    if (upperTag === "INPUT" && String(el.getAttribute("type") || "").toLowerCase() === "hidden") return true;
    if (upperTag === "SVG" && el.closest && el.closest(".alloflow-inline-chart")) return true;
    const cls = el.className && String(el.className) || "";
    if (el.matches && el.matches(".slide .slide-num") && /^\s*\d+\s*\/\s*\d+\s*$/.test(el.textContent || "")) return true;
    if (upperTag === "A" && (/\b(?:allo-)?skip-link\b/i.test(cls) || /^#(?:main-content|main|content|a11y-report-main)$/i.test(String(el.getAttribute("href") || "").trim()) && /^\s*skip\s+to\b/i.test(String(el.textContent || "")))) return true;
    if (SKIP[upperTag]) return true;
    if (el.getAttribute && el.getAttribute("contenteditable") === "false" && !(el.hasAttribute && (el.hasAttribute("data-allo-page-break") || el.hasAttribute("data-allo-section-break") || el.hasAttribute("data-allo-toc"))) && !(el.querySelector && el.querySelector(".alloflow-venn-card, .alloflow-cs-strip, input, select, textarea"))) return true;
    return _CHROME_CLS_RE.test(cls);
  };
  const _mathReadableText = (mathEl) => {
    if (!mathEl) return "";
    const _cleanSp = (s) => _cleanXml(String(s || "")).replace(/\s+/g, " ").trim();
    const spoken = _cleanSp(mathEl.getAttribute("aria-label") || mathEl.getAttribute("alttext") || "");
    if (spoken) return spoken;
    const _mathAtom = (s) => /^[A-Za-z0-9.]+$/.test(s) ? s : "(" + s + ")";
    const _mathBase = (s) => /^[A-Za-z0-9.]+$/.test(s) || Array.from(s).length === 1 ? s : "(" + s + ")";
    const _mathScript = (s) => /^-?[A-Za-z0-9]+$/.test(s) ? s : "(" + s + ")";
    const _OVER_ACCENT = { "\xAF": "bar", "\u203E": "bar", "\u02C9": "bar", "_": "bar", "^": "hat", "\u02C6": "hat", "~": "tilde", "\u02DC": "tilde", "\u2192": "vec", "\u20D7": "vec", "\u02D9": "dot", "\xA8": "ddot" };
    const walkMath = (node) => {
      if (!node) return "";
      if (node.nodeType === 3) return _cleanXml(node.textContent || "");
      if (node.nodeType !== 1) return "";
      const t = (node.tagName || "").toLowerCase();
      if (t === "annotation" || t === "annotation-xml") return "";
      if (t === "mspace") return " ";
      const ch = Array.from(node.children || []);
      if (t === "mfrac" && ch.length >= 2) return "(" + _cleanSp(walkMath(ch[0])) + ")/(" + _cleanSp(walkMath(ch[1])) + ")";
      if (t === "msup" && ch.length >= 2) {
        const b = _cleanSp(walkMath(ch[0]));
        const e = _cleanSp(walkMath(ch[1]));
        return b ? _mathAtom(b) + "^" + _mathScript(e) : e;
      }
      if (t === "msub" && ch.length >= 2) {
        const b = _cleanSp(walkMath(ch[0]));
        const s = _cleanSp(walkMath(ch[1]));
        return b ? _mathAtom(b) + "_" + _mathScript(s) : s;
      }
      if (t === "msubsup" && ch.length >= 3) {
        const b = _cleanSp(walkMath(ch[0]));
        const s = _cleanSp(walkMath(ch[1]));
        const e = _cleanSp(walkMath(ch[2]));
        return b ? _mathAtom(b) + "_" + _mathScript(s) + "^" + _mathScript(e) : "";
      }
      if (t === "munderover" && ch.length >= 3) {
        const b = _cleanSp(walkMath(ch[0]));
        const u = _cleanSp(walkMath(ch[1]));
        const o = _cleanSp(walkMath(ch[2]));
        return b ? _mathBase(b) + (u ? "_" + _mathScript(u) : "") + (o ? "^" + _mathScript(o) : "") : _cleanSp(u + " " + o);
      }
      if (t === "munder" && ch.length >= 2) {
        const b = _cleanSp(walkMath(ch[0]));
        const u = _cleanSp(walkMath(ch[1]));
        return b && u ? _mathBase(b) + "_" + _mathScript(u) : b || u;
      }
      if (t === "mover" && ch.length >= 2) {
        const b = _cleanSp(walkMath(ch[0]));
        const o = _cleanSp(walkMath(ch[1]));
        if (b && _OVER_ACCENT[o]) return _OVER_ACCENT[o] + "(" + b + ")";
        return b && o ? _mathBase(b) + "^" + _mathScript(o) : b || o;
      }
      if (t === "mtable") {
        const rows = ch.map((row) => {
          const rt = (row.tagName || "").toLowerCase();
          if (rt === "mtr" || rt === "mlabeledtr") {
            const cells = Array.from(row.children || []).map((c) => _cleanSp(walkMath(c))).filter(Boolean);
            return cells.join(", ");
          }
          return _cleanSp(walkMath(row));
        }).filter(Boolean);
        return rows.length ? "[" + rows.join("; ") + "]" : "";
      }
      if (t === "mfenced") {
        const open = node.getAttribute("open") != null ? node.getAttribute("open") : "(";
        const close = node.getAttribute("close") != null ? node.getAttribute("close") : ")";
        const seps = Array.from(String(node.getAttribute("separators") != null ? node.getAttribute("separators") : ",").replace(/\s+/g, ""));
        const parts = ch.map((c) => _cleanSp(walkMath(c)));
        let out = "";
        for (let i = 0; i < parts.length; i++) {
          if (i > 0) {
            const sep = seps.length ? seps[Math.min(i - 1, seps.length - 1)] : "";
            out += sep ? sep + " " : " ";
          }
          out += parts[i];
        }
        return open + out + close;
      }
      if (t === "msqrt") {
        const inner = _cleanSp(Array.from(node.childNodes || []).map(walkMath).join(""));
        return inner ? "sqrt(" + inner + ")" : "";
      }
      if (t === "mroot" && ch.length >= 2) {
        const b = _cleanSp(walkMath(ch[0]));
        const idx = _cleanSp(walkMath(ch[1]));
        return b && idx ? "root(" + idx + ", " + b + ")" : b;
      }
      if (t === "mphantom") return "";
      if (t === "menclose") {
        const notation = String(node.getAttribute("notation") || "").toLowerCase();
        const inner = _cleanSp(Array.from(node.childNodes || []).map(walkMath).join(""));
        return notation.includes("radical") && inner ? "sqrt(" + inner + ")" : inner;
      }
      if (t === "mmultiscripts" && ch.length >= 1) {
        const base = _cleanSp(walkMath(ch[0]));
        const preIdx = ch.findIndex((c, idx) => idx > 0 && String(c.localName || c.tagName || "").toLowerCase() === "mprescripts");
        const readPair = (a, b) => {
          const sub = a && String(a.localName || a.tagName || "").toLowerCase() !== "none" ? _cleanSp(walkMath(a)) : "";
          const sup = b && String(b.localName || b.tagName || "").toLowerCase() !== "none" ? _cleanSp(walkMath(b)) : "";
          return (sub ? "_" + _mathScript(sub) : "") + (sup ? "^" + _mathScript(sup) : "");
        };
        const preStr = preIdx !== -1 ? readPair(ch[preIdx + 1], ch[preIdx + 2]) : "";
        const postSlice = preIdx === -1 ? ch.slice(1) : ch.slice(1, preIdx);
        const postStr = postSlice.length ? readPair(postSlice[0], postSlice[1]) : "";
        return preStr + _mathAtom(base) + postStr;
      }
      return Array.from(node.childNodes || []).map(walkMath).join("");
    };
    return _cleanSp(walkMath(mathEl)) || _cleanSp(mathEl.getAttribute("data-allo-latex") || "");
  };
  const fieldTargets = /* @__PURE__ */ new Set();
  for (const link of doc.querySelectorAll('a[href^="#"]')) {
    const id = link.getAttribute("href").slice(1);
    if (/^[a-z_][\w.-]*$/i.test(id) && !/^(?:h|dtbfn)\d+$/i.test(id)) fieldTargets.add(id);
  }
  const keepFieldTarget = (field, run) => {
    if (run && typeof opts?.onStaticField === "function") opts.onStaticField();
    if (run && field.id && fieldTargets.delete(field.id)) run.fieldId = field.id;
  };
  const inlineRuns = (el, fmt) => {
    fmt = fmt || {};
    const ownLang = el && el.getAttribute && (el.getAttribute("lang") || el.getAttribute("xml:lang"));
    if (ownLang && !fmt.lang) fmt = { ...fmt, lang: ownLang };
    let out = [];
    const kids = el.childNodes || [];
    for (let i = 0; i < kids.length; i++) {
      const n = kids[i];
      if (n.nodeType === 3) {
        const txt = _cleanXml(n.textContent || "").replace(/\s+/g, " ");
        if (txt) out.push({ text: txt, bold: !!fmt.bold, italic: !!fmt.italic, underline: !!fmt.underline, strike: !!fmt.strike, highlight: !!fmt.highlight, code: !!fmt.code, lang: fmt.lang || null, link: fmt.link || null, sup: !!fmt.sup, sub: !!fmt.sub });
        continue;
      }
      if (n.nodeType !== 1 || _isControlEl(n)) continue;
      const tag = String(n.tagName || "").toUpperCase();
      if (tag === "SUP" && (n.classList && n.classList.contains("allo-fn-ref") || n.hasAttribute && n.hasAttribute("data-allo-footnote-ref"))) {
        const _fuid = n.getAttribute("data-fn-uid");
        const _hrefEl = n.querySelector && n.querySelector('a[href^="#"]');
        const _fhref = _hrefEl && _hrefEl.getAttribute("href") || n.getAttribute("href") || (_fuid ? "#fn-" + _fuid : "");
        const _fid = _fuid && _fnIdByUid[_fuid] || _fhref && _fnIdByHref[_fhref];
        if (_fid) {
          out.push({ footnoteId: _fid });
          continue;
        }
      }
      if (tag === "A") {
        const _ahref = n.getAttribute && n.getAttribute("href");
        if (_ahref && _fnIdByHref[_ahref] && !(n.closest && n.closest('section.allo-footnotes, [data-allo-footnotes="1"]'))) {
          out.push({ footnoteId: _fnIdByHref[_ahref] });
          continue;
        }
      }
      if (tag === "BR") {
        out.push({ br: true });
        continue;
      }
      if (tag === "IMG") {
        const _src = n.getAttribute("src") || "", _rawAlt = n.getAttribute("alt"), _role = (n.getAttribute("role") || "").toLowerCase();
        const _decorative = _role === "presentation" || _role === "none" || _rawAlt === "";
        const _alt = _decorative ? "" : _cleanXml(_rawAlt || "").trim(), _data = /^data:image\//.test(_src);
        if (_alt || _data) {
          out.push({ img: { src: _data ? _src : null, alt: _alt, decorative: _decorative, width: n.getAttribute("width"), height: n.getAttribute("height") } });
          counts.images++;
        }
        continue;
      }
      if (tag === "MATH") {
        const mText = _mathReadableText(n);
        const mLatex = _cleanXml(n.getAttribute && n.getAttribute("data-allo-latex") || "").trim();
        const mXml = n.outerHTML && String(n.outerHTML).trim() || "";
        if (mText || mLatex) out.push({ text: " " + (mText || mLatex) + " ", ...mLatex ? { latex: mLatex } : {}, ...mXml ? { mathml: mXml } : {}, bold: !!fmt.bold, italic: false, underline: false, code: false, lang: fmt.lang || null, link: null });
        continue;
      }
      if (tag === "SPAN" && n.classList && n.classList.contains("math-symbol") && n.getAttribute && n.getAttribute("data-allo-latex")) {
        const sLatex = _cleanXml(n.getAttribute("data-allo-latex") || "").trim();
        const sText = _cleanXml(n.textContent || n.getAttribute("aria-label") || sLatex).replace(/\s+/g, " ").trim();
        if (sLatex || sText) {
          out.push({ text: sText || sLatex, ...sLatex ? { latex: sLatex } : {}, bold: !!fmt.bold, italic: !!fmt.italic, underline: !!fmt.underline, lang: fmt.lang || null, link: fmt.link || null });
          continue;
        }
      }
      if (tag === "INPUT") {
        const inType = String(n.getAttribute("type") || "text").toLowerCase();
        if (/^(hidden|password|file)$/.test(inType)) continue;
        if (inType === "checkbox" || inType === "radio") {
          const isChecked = !!(n.checked || n.hasAttribute("checked"));
          out.push({ text: isChecked ? "\u2611 " : "\u2610 ", bold: !!fmt.bold, italic: !!fmt.italic, underline: false, link: null });
        } else {
          const val = _cleanXml((typeof n.value === "string" && n.value ? n.value : n.getAttribute("value")) || "").trim();
          if (val) {
            out.push({ text: " " + val + " ", bold: !!fmt.bold, italic: !!fmt.italic, underline: true, lang: fmt.lang || null, link: null });
          } else {
            const _wm = (n.getAttribute("style") || "").match(/width:\s*(\d+)ch/);
            const w = Math.max(6, Math.min(40, parseInt(_wm && _wm[1] || n.getAttribute("size") || "12", 10) || 12));
            out.push({ text: " " + "_".repeat(w) + " ", bold: false, italic: false, underline: false, link: null });
          }
        }
        keepFieldTarget(n, out[out.length - 1]);
        continue;
      }
      if (tag === "TEXTAREA") {
        const first = out.length;
        const val = _cleanXml((typeof n.value === "string" && n.value ? n.value : n.textContent) || "").trim();
        if (val) {
          const taLines = val.split(/\r?\n/);
          taLines.forEach((line, li) => {
            if (li > 0) out.push({ br: true });
            if (line) out.push({ text: line, bold: !!fmt.bold, italic: false, underline: false, lang: fmt.lang || null, link: null });
          });
        } else {
          out.push({ text: " " + "_".repeat(24) + " ", bold: false, italic: false, underline: false, link: null });
        }
        keepFieldTarget(n, out[first]);
        continue;
      }
      if (tag === "SELECT") {
        const first = out.length;
        const chosenText = _cleanXml(_readSelectedOptionText(n));
        const isHid = n.hasAttribute && n.hasAttribute("hidden") || n.getAttribute && n.getAttribute("aria-hidden") === "true" || !!(n.style && n.style.display === "none");
        if (isHid) {
          if (chosenText) {
            out.push({ text: " \u2014 " + chosenText, bold: !!fmt.bold, italic: !!fmt.italic, underline: true, lang: fmt.lang || null, link: null });
          }
        } else if (chosenText) {
          out.push({ text: " " + chosenText + " ", bold: !!fmt.bold, italic: !!fmt.italic, underline: true, lang: fmt.lang || null, link: null });
        } else {
          out.push({ text: " " + "_".repeat(14) + " ", bold: false, italic: false, underline: false, link: null });
        }
        keepFieldTarget(n, out[first]);
        continue;
      }
      const _rawAnchorHref = tag === "A" ? String(n.getAttribute("href") || "").trim() : "";
      const _normAnchorHref = _rawAnchorHref.replace(/[\u0000-\u0020]+/g, "");
      const _safeAnchorHref = _rawAnchorHref && /^(?:https?:|mailto:|#)/i.test(_normAnchorHref) ? _rawAnchorHref : null;
      const isNewLink = !!(_safeAnchorHref && !fmt.link);
      if (isNewLink) counts.links++;
      out = out.concat(inlineRuns(n, {
        bold: fmt.bold || tag === "B" || tag === "STRONG",
        italic: fmt.italic || tag === "I" || tag === "EM",
        underline: fmt.underline || tag === "U",
        link: fmt.link || _safeAnchorHref || null,
        // Superscript/subscript (2026-06-13): footnote anchors (<sup>),
        // exponents (x²), ordinals, and chemical formulae (H₂O) were
        // flattening to baseline in docx/pptx. Thread vertical alignment.
        sup: fmt.sup || tag === "SUP",
        sub: fmt.sub || tag === "SUB",
        strike: fmt.strike || tag === "S" || tag === "DEL",
        highlight: fmt.highlight || tag === "MARK",
        code: fmt.code || tag === "CODE" || tag === "KBD" || tag === "SAMP",
        lang: n.getAttribute && (n.getAttribute("lang") || n.getAttribute("xml:lang")) || fmt.lang || null
      }));
    }
    return out;
  };
  const _runsText = (runs) => runs.map((r) => r.text || "").join("").trim();
  const pushParagraph = (runs, opts2) => {
    if (_runsText(runs)) {
      blocks.push({ type: "paragraph", runs, ...opts2 && opts2.hanging ? { hanging: true } : {}, ...opts2 && opts2.centered ? { centered: true } : {}, ...opts2 && opts2.indented ? { indented: true } : {}, ...opts2 && opts2.quote ? { quote: true } : {}, ...opts2 && opts2.caption ? { caption: true } : {}, ...opts2 && opts2.codeBlock ? { codeBlock: true } : {} });
      counts.paragraphs++;
    }
  };
  const pushMixedParagraph = (el, opts2) => {
    let pending = [];
    const flush = () => {
      if (pending.length) {
        pushParagraph(inlineRuns({ childNodes: pending }, {}), opts2);
        pending = [];
      }
    };
    const visit = (parent) => {
      for (const child of Array.from(parent.childNodes || [])) {
        if (child.nodeType === 1 && child.tagName === "IMG") {
          flush();
          pushImage(child, "");
        } else if (child.nodeType === 1 && child.querySelector && child.querySelector("img")) {
          flush();
          visit(child);
          flush();
        } else pending.push(child);
      }
    };
    visit(el);
    flush();
  };
  const pushImage = (img, fallbackAlt) => {
    const src = img.getAttribute("src") || "";
    const rawAlt = img.getAttribute("alt");
    const role = (img.getAttribute("role") || "").toLowerCase();
    const decorative = role === "presentation" || role === "none" || rawAlt === "";
    const alt = decorative ? "" : _cleanXml(rawAlt || fallbackAlt || "").trim();
    blocks.push({ type: "image", src: /^data:image\//.test(src) ? src : null, alt, decorative, width: img.getAttribute("width"), height: img.getAttribute("height"), latex: img.getAttribute("data-allo-latex") || null });
    counts.images++;
  };
  const listItems = (listEl, level, items, ordered) => {
    const isOrd = ordered !== void 0 ? !!ordered : String(listEl.tagName || "").toUpperCase() === "OL";
    const kids = listEl.children || [];
    const listRows = Array.from(kids).filter((k) => k.tagName === "LI");
    const ordinals = isOrd ? _alloListOrdinals(listEl, listRows) : [];
    let previous = null;
    const blockTags = /* @__PURE__ */ new Set(["P", "DIV", "BLOCKQUOTE", "PRE"]);
    for (let i = 0; i < listRows.length; i++) {
      const li = listRows[i];
      if (_isControlEl(li)) continue;
      const runs = [];
      let inlineBuf = [];
      const flushBuf = (needBr) => {
        if (!inlineBuf.length) return;
        const seg = inlineRuns({ childNodes: inlineBuf }, {});
        inlineBuf = [];
        if (!seg.length) return;
        if (needBr && runs.length && !runs[runs.length - 1].br) runs.push({ br: true });
        runs.push(...seg);
      };
      const liNodes = li.childNodes || [];
      for (let k = 0; k < liNodes.length; k++) {
        const c = liNodes[k];
        if (c.nodeType === 1 && (c.tagName === "UL" || c.tagName === "OL")) continue;
        if (c.nodeType === 1 && blockTags.has(String(c.tagName || "").toUpperCase())) {
          flushBuf(true);
          const bSeg = inlineRuns(c, {});
          if (bSeg.length) {
            if (runs.length && !runs[runs.length - 1].br) runs.push({ br: true });
            runs.push(...bSeg);
          }
        } else {
          inlineBuf.push(c);
        }
      }
      flushBuf(runs.length > 0);
      if (_runsText(runs) || runs.some((r) => r.img)) {
        const item = { runs, level, ordered: isOrd };
        if (isOrd) {
          const ordinal = ordinals[i];
          if (previous === null || ordinal !== previous + 1) item.numberStart = ordinal;
          previous = ordinal;
        }
        items.push(item);
      }
      for (let j = 0; j < li.children.length; j++) {
        const chTag = String(li.children[j].tagName || "").toUpperCase();
        if (chTag === "UL" || chTag === "OL") listItems(li.children[j], level + 1, items, chTag === "OL");
      }
    }
  };
  const walk = (el) => {
    const _INLINE = { SPAN: 1, B: 1, STRONG: 1, I: 1, EM: 1, U: 1, A: 1, SUP: 1, SUB: 1, CODE: 1, SMALL: 1, MARK: 1, ABBR: 1, CITE: 1, Q: 1, S: 1, DEL: 1, INS: 1, BR: 1, WBR: 1, TIME: 1, BDI: 1, BDO: 1, KBD: 1, SAMP: 1, VAR: 1 };
    let _pending = [];
    const _flushInline = () => {
      if (_pending.length) {
        pushParagraph(inlineRuns({ childNodes: _pending }, {}));
        _pending = [];
      }
    };
    const kids = el.childNodes || [];
    for (let i = 0; i < kids.length; i++) {
      const n = kids[i];
      if (n.nodeType === 3) {
        if ((n.nodeValue || "").trim()) _pending.push(n);
        continue;
      }
      if (n.nodeType !== 1 || _isControlEl(n)) continue;
      const tag = n.tagName;
      const upperTag = String(tag || "").toUpperCase();
      if (upperTag !== "IMG" && _INLINE[upperTag] || upperTag === "INPUT" || upperTag === "SELECT" || upperTag === "MATH" || _isInlineTermBtn(n)) {
        _pending.push(n);
        continue;
      }
      _flushInline();
      if (n.classList && n.classList.contains("allo-footnotes") || n.getAttribute && n.getAttribute("data-allo-footnotes") === "1" && Object.keys(_fnDefs).length > 0) continue;
      if (n.classList && n.classList.contains("allo-block-pagebreak") || n.hasAttribute && (n.hasAttribute("data-allo-page-break") || n.hasAttribute("data-allo-section-break"))) {
        blocks.push({ type: "pagebreak" });
        if (n.classList && n.classList.contains("slide")) {
          walk(n);
        }
        continue;
      }
      if (n.classList && n.classList.contains("slide")) {
        if (blocks.length && blocks[blocks.length - 1].type !== "pagebreak") blocks.push({ type: "pagebreak" });
        walk(n);
        continue;
      }
      if (n.classList && n.classList.contains("slide-title")) {
        const sRuns = inlineRuns(n, {});
        if (_runsText(sRuns)) {
          blocks.push({ type: "heading", level: 2, runs: sRuns });
          counts.headings++;
        }
        continue;
      }
      if (upperTag === "TEXTAREA") {
        pushParagraph(inlineRuns({ childNodes: [n] }, {}));
        continue;
      }
      const _selectedOptionText = (sel) => _readSelectedOptionText(sel);
      if (n.classList && n.classList.contains("alloflow-venn-card")) {
        const btn = n.querySelector(".alloflow-venn-card-button");
        const label = _cleanXml((btn ? btn.textContent : n.textContent) || "").replace(/\s+/g, " ").trim();
        const placed = _cleanXml(_selectedOptionText(n.querySelector("select.alloflow-venn-response")));
        if (label) pushParagraph([{ text: label + " \u2014 " + (placed || "_".repeat(12)) }]);
        continue;
      }
      if (n.classList && n.classList.contains("alloflow-cs-strip")) {
        const stripImg = n.querySelector("img");
        const clone = n.cloneNode ? n.cloneNode(true) : null;
        if (clone && clone.querySelectorAll) {
          clone.querySelectorAll('.alloflow-cs-controls,.alloflow-cs-actions,select,[hidden],[aria-hidden="true"]').forEach((c) => c.remove());
        }
        const label = _cleanXml((clone ? clone.textContent : n.textContent) || "").replace(/\s+/g, " ").trim();
        const placed = _cleanXml(_selectedOptionText(n.querySelector("select.alloflow-cs-response, select.alloflow-response-input")));
        if (stripImg) pushImage(stripImg, label);
        if (label) pushParagraph([{ text: label + " \u2014 " + (placed || "_".repeat(12)) }]);
        continue;
      }
      if (n.classList && n.classList.contains("alloflow-bilingual-split")) {
        const splitCols = Array.from(n.children || []).filter((ch) => ch && ch.nodeType === 1 && !_isControlEl(ch));
        if (splitCols.length === 2) {
          const buildColRuns = (colEl) => {
            const colLang = colEl.getAttribute("lang") || null;
            const outRuns = [];
            const colKids = Array.from(colEl.children || []).filter((ch) => ch && ch.nodeType === 1 && !_isControlEl(ch));
            if (colKids.length) {
              colKids.forEach((childEl) => {
                const seg = inlineRuns(childEl, colLang ? { lang: colLang } : {});
                if (seg.length) {
                  if (outRuns.length) outRuns.push({ br: true });
                  outRuns.push(...seg);
                }
              });
            }
            if (!outRuns.length) {
              outRuns.push(...inlineRuns(colEl, colLang ? { lang: colLang } : {}));
            }
            return outRuns;
          };
          const colA = buildColRuns(splitCols[0]);
          const colB = buildColRuns(splitCols[1]);
          if (_runsText(colA) || _runsText(colB)) {
            const labelA = _cleanXml(splitCols[0].getAttribute("data-lang-label") || splitCols[0].getAttribute("lang") || "Column 1").trim() || "Column 1";
            const labelB = _cleanXml(splitCols[1].getAttribute("data-lang-label") || splitCols[1].getAttribute("lang") || "Column 2").trim() || "Column 2";
            blocks.push({
              type: "table",
              bilingualSplit: true,
              rows: [
                {
                  header: true,
                  cells: [
                    { runs: [{ text: labelA, bold: true }], header: true, scope: "col", colSpan: 1, rowSpan: 1 },
                    { runs: [{ text: labelB, bold: true }], header: true, scope: "col", colSpan: 1, rowSpan: 1 }
                  ]
                },
                {
                  header: false,
                  cells: [
                    { runs: colA.length ? colA : [{ text: "" }], header: false, scope: "", colSpan: 1, rowSpan: 1 },
                    { runs: colB.length ? colB : [{ text: "" }], header: false, scope: "", colSpan: 1, rowSpan: 1 }
                  ]
                }
              ]
            });
            counts.tables++;
            continue;
          }
        }
      }
      if (n.classList && n.classList.contains("alloflow-venn-print-only") && n.closest && n.closest(".alloflow-venn-activity") && n.closest(".alloflow-venn-activity").querySelector(".alloflow-venn-card")) continue;
      const _inTitlePage = n.closest && n.closest(".allo-titlepage");
      const h = /^H([1-6])$/.exec(tag);
      if (h) {
        const runs = inlineRuns(n, {});
        if (_runsText(runs)) {
          blocks.push({ type: "heading", level: parseInt(h[1], 10), runs, ..._inTitlePage ? { centered: true } : {} });
          counts.headings++;
        }
        continue;
      }
      if (tag === "PRE") {
        const preRaw = _cleanXml(n.textContent || "").replace(/^\n+|\n+$/g, "");
        const preLines = preRaw.split(/\r?\n/);
        const preRuns = [];
        preLines.forEach((line, idx) => {
          if (idx > 0) preRuns.push({ br: true });
          preRuns.push({ text: line || " ", code: true });
        });
        pushParagraph(preRuns, { centered: !!_inTitlePage, codeBlock: true });
        continue;
      }
      if (tag === "P" || tag === "BLOCKQUOTE" || tag === "DT" || tag === "DD" || tag === "FIGCAPTION" || tag === "CAPTION") {
        if ((tag === "BLOCKQUOTE" || tag === "DD") && n.querySelector && n.querySelector("p, ul, ol, pre, blockquote, table, h1, h2, h3, h4, h5, h6")) {
          walk(n);
          continue;
        }
        const isRef = n.classList && n.classList.contains("allo-ref-entry") || n.closest && n.closest('.allo-references, [data-allo-bibliography="1"]');
        const isQuote = !isRef && (tag === "BLOCKQUOTE" || !!(n.closest && n.closest("blockquote")));
        const isIndented = !isRef && (isQuote || tag === "DD" || !!(n.closest && n.closest("dd")));
        if (tag === "P" && n.querySelector && n.querySelector("img")) pushMixedParagraph(n, { hanging: !!isRef, centered: !!_inTitlePage, indented: isIndented, ...isQuote ? { quote: true } : {} });
        else pushParagraph(inlineRuns(n, tag === "DT" ? { bold: true } : {}), { hanging: !!isRef, centered: !!_inTitlePage, indented: isIndented, ...isQuote ? { quote: true } : {} });
        continue;
      }
      if (tag === "UL" || tag === "OL") {
        const items = [];
        listItems(n, 0, items, tag === "OL");
        if (items.length) {
          blocks.push({ type: "list", ordered: tag === "OL", items });
          counts.lists++;
        }
        continue;
      }
      if (tag === "TABLE") {
        const rows = [];
        const trs = Array.from(n.querySelectorAll("tr")).filter((tr) => tr.closest("table") === n);
        for (let r = 0; r < trs.length; r++) {
          const tr = trs[r];
          const cells = [];
          let allTh = tr.children.length > 0;
          for (let c = 0; c < tr.children.length; c++) {
            const cell = tr.children[c];
            if (cell.tagName !== "TH" && cell.tagName !== "TD") continue;
            if (cell.tagName !== "TH") allTh = false;
            const cellCopy = cell.cloneNode(true);
            Array.from(cellCopy.querySelectorAll("table")).forEach((nested) => nested.remove());
            const cellBlockKids = Array.from(cellCopy.children || []).filter((ch) => /^(P|DIV|UL|OL|BLOCKQUOTE|PRE|H[1-6])$/i.test(ch.tagName || ""));
            let cellRuns;
            if (cellBlockKids.length > 1 || cellBlockKids.length === 1 && /^(UL|OL)$/i.test(cellBlockKids[0].tagName || "")) {
              cellRuns = [];
              const appendBlockRuns = (el2) => {
                if (/^(UL|OL)$/i.test(el2.tagName || "")) {
                  const directLis = Array.from(el2.children || []).filter((li) => li.tagName === "LI");
                  const isOrd = el2.tagName === "OL";
                  const isRev = isOrd && el2.hasAttribute("reversed");
                  const startNum = isOrd ? parseInt(el2.getAttribute("start") || "", 10) : NaN;
                  let curNum = Number.isFinite(startNum) ? startNum : isRev ? directLis.length : 1;
                  directLis.forEach((li) => {
                    if (isOrd) {
                      const valAttr = parseInt(li.getAttribute("value") || "", 10);
                      if (Number.isFinite(valAttr)) curNum = valAttr;
                    }
                    if (cellRuns.length) cellRuns.push({ br: true });
                    cellRuns.push({ text: isOrd ? curNum + ". " : "\u2022 " });
                    cellRuns.push(...inlineRuns(li, {}));
                    if (isOrd) curNum += isRev ? -1 : 1;
                  });
                  return;
                }
                const sub = inlineRuns(el2, {});
                if (sub.length) {
                  if (cellRuns.length) cellRuns.push({ br: true });
                  cellRuns.push(...sub);
                }
              };
              Array.from(cellCopy.childNodes || []).forEach((ch) => {
                if (ch.nodeType === 3) {
                  const t = _cleanXml(ch.nodeValue || "").replace(/\s+/g, " ").trim();
                  if (t) {
                    if (cellRuns.length) cellRuns.push({ br: true });
                    cellRuns.push({ text: t });
                  }
                } else if (ch.nodeType === 1 && !_isControlEl(ch)) {
                  appendBlockRuns(ch);
                }
              });
            } else {
              cellRuns = inlineRuns(cellCopy, {});
            }
            cells.push({
              runs: cellRuns,
              header: cell.tagName === "TH",
              scope: (cell.getAttribute("scope") || "").toLowerCase(),
              colSpan: Math.max(1, parseInt(cell.getAttribute("colspan") || "1", 10) || 1),
              rowSpan: Math.max(1, parseInt(cell.getAttribute("rowspan") || "1", 10) || 1)
            });
          }
          if (cells.length) rows.push({ header: allTh || tr.parentNode && tr.parentNode.tagName === "THEAD", cells });
        }
        const cap = Array.from(n.children || []).find((child) => child.tagName === "CAPTION");
        const capText = cap ? _cleanXml(cap.textContent || "").replace(/\s+/g, " ").trim() : "";
        if (rows.length) {
          blocks.push({ type: "table", rows, ...capText ? { caption: capText } : {} });
          counts.tables++;
        }
        if (cap) pushParagraph(inlineRuns(cap, { italic: true }), { caption: true });
        Array.from(n.querySelectorAll("table")).filter((nested) => nested !== n && nested.parentElement.closest("table") === n).forEach((nested) => walk({ childNodes: [nested] }));
        continue;
      }
      if (tag === "IMG") {
        pushImage(n, "");
        continue;
      }
      if (tag === "FIGURE") {
        const img = n.querySelector("img");
        const svg = !img ? n.querySelector("svg") : null;
        const cap = n.querySelector("figcaption");
        const tables = Array.from(n.querySelectorAll("table")).filter((tbl) => tbl.closest("figure") === n && tbl.parentElement.closest("table") === null);
        if (img) pushImage(img, cap ? String(cap.textContent || "").trim() : "");
        else if (svg && !(svg.closest && svg.closest(".alloflow-inline-chart"))) {
          const svgLabel = (svg.getAttribute("aria-label") || svg.querySelector("title") && svg.querySelector("title").textContent || "").replace(/\s+/g, " ").trim();
          if (svgLabel) pushParagraph([{ text: "[Diagram: " + svgLabel + "]", italic: true }]);
        }
        if (n.classList && n.classList.contains("vp-panel")) {
          const vpLabels = Array.from(n.querySelectorAll(".vp-label, .vp-label-user")).map((el2) => _cleanXml(el2.textContent || "").replace(/\s+/g, " ").trim()).filter(Boolean);
          if (vpLabels.length) {
            blocks.push({ type: "list", ordered: false, items: vpLabels.map((txt) => ({ runs: [{ text: txt }], level: 0, ordered: false })) });
            counts.lists++;
          }
          const vpExtra = Array.from(n.children || []).filter((ch) => ch.nodeType === 1 && (ch.classList.contains("vp-motion-steps") || ch.classList.contains("vp-challenge-bank") || ch.classList.contains("vp-challenge-blanks") || !_stripTeacherOnly && ch.classList.contains("answer-key")));
          if (vpExtra.length) vpExtra.forEach((ch) => walk({ childNodes: [ch] }));
        }
        if (cap) pushParagraph(inlineRuns(cap, { italic: true }));
        const figDetails = Array.from(n.children || []).filter((ch) => ch.nodeType === 1 && ch.tagName === "DETAILS" && !_isControlEl(ch));
        if (figDetails.length) {
          figDetails.forEach((dtl) => {
            const dtlClone = dtl.cloneNode(true);
            Array.from(dtlClone.querySelectorAll("table")).forEach((tbl) => tbl.remove());
            walk({ childNodes: [dtlClone] });
          });
        }
        if (tables.length) tables.forEach((tbl) => walk({ childNodes: [tbl] }));
        continue;
      }
      if (upperTag === "SVG") {
        const svgLabel = (n.getAttribute("aria-label") || n.querySelector && n.querySelector("title") && n.querySelector("title").textContent || "").replace(/\s+/g, " ").trim();
        const svgScope = n.closest && n.closest(".section") || n.parentElement;
        const hasFallbackSibling = !!(svgScope && svgScope.querySelector("details.diagram-text-fallback"));
        if (svgLabel && !hasFallbackSibling) pushParagraph([{ text: "[Diagram: " + svgLabel + "]", italic: true }]);
        continue;
      }
      if (upperTag === "LEGEND") {
        pushParagraph(inlineRuns(n, { bold: true }));
        continue;
      }
      if (upperTag === "DL") {
        walk(n);
        continue;
      }
      if (tag === "HR") {
        _flushInline();
        blocks.push({ type: "hr" });
        continue;
      }
      if (tag === "DIV" || tag === "MAIN" || tag === "SECTION" || tag === "ARTICLE" || tag === "HEADER" || tag === "FOOTER" || tag === "NAV" || tag === "ASIDE" || tag === "FORM" || tag === "FIELDSET") {
        if (n.querySelector && n.querySelector("h1,h2,h3,h4,h5,h6,p,ul,ol,table,figure,img,blockquote,dl,dt,dd,pre,div,section,article,fieldset,legend,textarea,input,select,math,[data-allo-page-break],.alloflow-venn-card,.alloflow-cs-strip")) walk(n);
        else pushParagraph(inlineRuns(n, {}));
        continue;
      }
      if (tag === "DETAILS") {
        if (n.classList && n.classList.contains("allo-math-source")) continue;
        if (n.classList && n.classList.contains("diagram-text-fallback")) {
          const sec = n.closest && n.closest(".section") || n.parentElement;
          const visual = sec && sec.querySelector(".diagram-visual, .venn-visual");
          const visualIsSvgOnly = !!(visual && visual.querySelector("svg") && !visual.querySelector("ul,ol,table,p,h3,h4"));
          if (visual && !visualIsSvgOnly) continue;
        }
        _flushInline();
        const _isCompanionPanel = !!(n.classList && (n.classList.contains("allo-chart-data") || n.classList.contains("allo-image-desc")));
        const _dk = [];
        const _dkids = n.childNodes || [];
        for (let _di = 0; _di < _dkids.length; _di++) {
          const _dn = _dkids[_di];
          const _tn = (_dn.tagName || "").toUpperCase();
          if (_dn.nodeType === 1 && _tn === "SUMMARY") {
            if (!_isCompanionPanel) pushParagraph(inlineRuns(_dn, { bold: true }));
            continue;
          }
          if (_dn.nodeType === 1 && _tn === "MATH") {
            const _mTxt = _mathReadableText(_dn);
            if (_mTxt) pushParagraph([{ text: _mTxt }]);
            continue;
          }
          _dk.push(_dn);
        }
        walk({ childNodes: _dk });
        continue;
      }
      pushParagraph(inlineRuns(n, {}));
    }
    _flushInline();
  };
  try {
    const _fnSec = doc.querySelector('section.allo-footnotes, [data-allo-footnotes="1"]');
    if (_fnSec) {
      let _fnSeq = 0;
      Array.from(_fnSec.querySelectorAll("li[data-fn-uid], li[id]")).forEach((li) => {
        const uid = li.getAttribute("data-fn-uid") || "";
        const lid = li.getAttribute("id") || "";
        if (!uid && !lid) return;
        if (uid && _fnIdByUid[uid] || lid && _fnIdByHref["#" + lid]) return;
        const id = ++_fnSeq;
        if (uid) _fnIdByUid[uid] = id;
        if (lid) _fnIdByHref["#" + lid] = id;
        const _txtEl = li.querySelector(".allo-fn-text") || li;
        const _runs = inlineRuns(_txtEl, {});
        _fnDefs[id] = _runs && _runs.length ? _runs : [{ text: _cleanXml(li.textContent || "").replace(/↩/g, "").trim() }];
      });
    }
  } catch (_) {
  }
  walk(doc.body);
  return { title, lang, rtl, blocks, counts, footnotes: _fnDefs };
}
function _alloListOrdinals(list, items) {
  const reversed = list.hasAttribute("reversed");
  const integer = (node, name, fallback) => {
    const text = String(node.getAttribute(name) || "").trim();
    const parsed = Number(text);
    return /^[+-]?\d+$/.test(text) && Number.isSafeInteger(parsed) ? parsed : fallback;
  };
  let number = integer(list, "start", reversed ? items.length : 1);
  return items.map((item) => {
    const ordinal = integer(item, "value", number);
    number = ordinal + (reversed ? -1 : 1);
    return ordinal;
  });
}
function _alloPrefixPlainListNumbers(root) {
  root.querySelectorAll("ol").forEach((list) => {
    const items = Array.from(list.children).filter((item) => item.tagName === "LI");
    _alloListOrdinals(list, items).forEach((number, i) => {
      items[i].insertBefore(list.ownerDocument.createTextNode(number + ". "), items[i].firstChild);
    });
  });
}
function _expXmlEsc(s) {
  return String(s == null ? "" : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function _odtLangStyleName(lang) {
  return "T_Lang_" + String(lang || "").replace(/[^A-Za-z0-9]/g, "_").slice(0, 48);
}
function _odtRuns(runs, footnotes) {
  return (runs || []).map((r) => {
    if (!r) return "";
    if (r.footnoteId != null) {
      const _fnRuns = footnotes && footnotes[r.footnoteId] || [];
      const _body = _odtRuns(_fnRuns, footnotes) || _expXmlEsc(String(r.footnoteId));
      const _fid = _expXmlEsc(String(r.footnoteId));
      const _fnSeen = _odtRuns._fnSeen;
      const _fnKey = String(r.footnoteId);
      const _useN = _fnSeen ? (_fnSeen.get(_fnKey) || 0) + 1 : 1;
      if (_fnSeen) _fnSeen.set(_fnKey, _useN);
      const _noteId = _useN > 1 ? "ftn" + _fid + "_" + _useN : "ftn" + _fid;
      return '<text:note text:id="' + _noteId + '" text:note-class="footnote"><text:note-citation>' + _fid + '</text:note-citation><text:note-body><text:p text:style-name="Standard">' + _body + "</text:p></text:note-body></text:note>";
    }
    if (r.br) return "<text:line-break/>";
    if (r.img) {
      const _imgMap = _odtRuns._imageBySrc;
      const _asset = _imgMap && r.img.src ? _imgMap.get(r.img.src) : null;
      if (_asset) {
        const _sz = _imageDisplayPx(_asset, r.img.width, r.img.height);
        const _wIn = Math.min(4.5, Math.max(0.2, _sz.width / 96)).toFixed(2);
        const _hIn = Math.min(4.5, Math.max(0.2, _sz.height / 96)).toFixed(2);
        const _seq = _odtRuns._inlineImgSeq = (_odtRuns._inlineImgSeq || 0) + 1;
        const _isDeco = r.img.decorative === true || r.img.alt === "";
        const _altXml = _isDeco ? "" : "<svg:title>" + _expXmlEsc(r.img.alt || "Image") + "</svg:title><svg:desc>" + _expXmlEsc(r.img.alt || "Image") + "</svg:desc>";
        return '<draw:frame draw:name="InlineImage' + _seq + '" text:anchor-type="as-char" svg:width="' + _wIn + 'in" svg:height="' + _hIn + 'in" draw:z-index="0"><draw:image xlink:href="' + _expXmlEsc(_asset.path) + '" xlink:type="simple" xlink:show="embed" xlink:actuate="onLoad"/>' + _altXml + "</draw:frame>";
      }
      return r.img.alt ? _expXmlEsc("[Image: " + r.img.alt + "]") : "";
    }
    const _rawText = typeof r.text === "string" && r.text ? r.text : r.latex ? String(r.latex) : r.mathml ? String(r.mathml).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : null;
    if (typeof _rawText !== "string") return "";
    let t = _expXmlEsc(_rawText);
    if (r.code) {
      t = t.replace(/\t/g, "<text:tab/>").replace(/^ +/, (m) => "<text:s" + (m.length > 1 ? ' text:c="' + m.length + '"' : "") + "/>").replace(/ {2,}/g, (m) => " <text:s" + (m.length > 2 ? ' text:c="' + (m.length - 1) + '"' : "") + "/>");
    }
    if (r.sub) t = '<text:span text:style-name="T_Sub">' + t + "</text:span>";
    if (r.sup) t = '<text:span text:style-name="T_Sup">' + t + "</text:span>";
    if (r.code) t = '<text:span text:style-name="T_Code">' + t + "</text:span>";
    if (r.mathml || r.latex) t = '<text:span text:style-name="T_Math">' + t + "</text:span>";
    if (r.strike) t = '<text:span text:style-name="T_Strike">' + t + "</text:span>";
    if (r.highlight) t = '<text:span text:style-name="T_Highlight">' + t + "</text:span>";
    if (r.underline) t = '<text:span text:style-name="T_Underline">' + t + "</text:span>";
    if (r.italic) t = '<text:span text:style-name="T_Italic">' + t + "</text:span>";
    if (r.bold) t = '<text:span text:style-name="T_Bold">' + t + "</text:span>";
    if (r.lang) t = '<text:span text:style-name="' + _odtLangStyleName(r.lang) + '">' + t + "</text:span>";
    if (r.link) t = '<text:a xlink:href="' + _expXmlEsc(r.link) + '">' + t + "</text:a>";
    if (r.fieldId) t = '<text:bookmark text:name="' + _expXmlEsc(r.fieldId) + '"/>' + t;
    return t;
  }).join("");
}
function _buildNestedListXml(items, listOpenTag, itemOpen, itemCloseTag, listCloseTag, wrapperItemOpen) {
  let out = "";
  let depth = 0;
  const open = [];
  const closeStack = [];
  const orderedStack = [];
  const openTagFor = (it) => typeof listOpenTag === "function" ? listOpenTag(it) : listOpenTag;
  const closeTagFor = (it) => typeof listCloseTag === "function" ? listCloseTag(it) : listCloseTag;
  const wrapOpen = wrapperItemOpen || (itemCloseTag === "</text:list-item>" ? "<text:list-item>" : "<li>");
  for (const it of items || []) {
    const L = Math.max(1, (it && it.level || 0) + 1);
    const itOrd = it && it.ordered !== void 0 ? !!it.ordered : void 0;
    while (depth > L) {
      if (open[depth]) {
        out += itemCloseTag;
        open[depth] = false;
      }
      out += closeStack[depth] || closeTagFor(it);
      depth--;
    }
    if (depth === L && (Number.isSafeInteger(it?.numberStart) || itOrd !== void 0 && orderedStack[depth] !== void 0 && orderedStack[depth] !== itOrd)) {
      if (open[depth]) {
        out += itemCloseTag;
        open[depth] = false;
      }
      out += closeStack[depth] || closeTagFor(it);
      depth--;
    }
    while (depth < L) {
      if (depth > 0 && !open[depth]) {
        out += wrapOpen;
        open[depth] = true;
      }
      out += openTagFor(it);
      depth++;
      closeStack[depth] = closeTagFor(it);
      orderedStack[depth] = itOrd;
      open[depth] = false;
    }
    if (open[depth]) out += itemCloseTag;
    out += itemOpen(it);
    open[depth] = true;
  }
  while (depth > 0) {
    if (open[depth]) {
      out += itemCloseTag;
      open[depth] = false;
    }
    out += closeStack[depth] || closeTagFor(null);
    depth--;
  }
  return out;
}
function _dataImageInfo(src) {
  const match = /^data:(image\/(?:png|jpeg|jpg|gif|webp));base64,([a-z0-9+/=\r\n]+)$/i.exec(String(src || ""));
  if (!match) return null;
  try {
    const mime = match[1].toLowerCase().replace("image/jpg", "image/jpeg");
    const base64 = match[2].replace(/\s+/g, "");
    const bin = atob(base64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    let width = 0, height = 0;
    if (mime === "image/png" && bytes.length >= 24 && bytes[0] === 137 && bytes[1] === 80) {
      width = (bytes[16] << 24 | bytes[17] << 16 | bytes[18] << 8 | bytes[19]) >>> 0;
      height = (bytes[20] << 24 | bytes[21] << 16 | bytes[22] << 8 | bytes[23]) >>> 0;
    } else if (mime === "image/gif" && bytes.length >= 10) {
      width = bytes[6] | bytes[7] << 8;
      height = bytes[8] | bytes[9] << 8;
    } else if (mime === "image/jpeg" && bytes.length > 4) {
      let pos = 2;
      while (pos + 8 < bytes.length) {
        if (bytes[pos] !== 255) {
          pos++;
          continue;
        }
        const marker = bytes[pos + 1], size = bytes[pos + 2] << 8 | bytes[pos + 3];
        if ([192, 193, 194, 195, 197, 198, 199, 201, 202, 203, 205, 206, 207].includes(marker)) {
          height = bytes[pos + 5] << 8 | bytes[pos + 6];
          width = bytes[pos + 7] << 8 | bytes[pos + 8];
          break;
        }
        if (size < 2) break;
        pos += 2 + size;
      }
    }
    return { mime, ext: mime === "image/jpeg" ? "jpg" : mime.slice(6), base64, bytes, width, height };
  } catch (_) {
    return null;
  }
}
function _imageDisplayPx(info, widthAttr, heightAttr) {
  const attrW = Math.max(0, parseInt(widthAttr, 10) || 0), attrH = Math.max(0, parseInt(heightAttr, 10) || 0);
  const ratio = info && info.width > 0 && info.height > 0 ? info.width / info.height : 0;
  let width = attrW || (info && info.width >= 32 ? info.width : 480);
  let height = attrH || (ratio ? Math.round(width / ratio) : Math.round(width * 0.66));
  if (attrH && !attrW && ratio) width = Math.round(height * ratio);
  if (attrW && !attrH && ratio) height = Math.round(width / ratio);
  const scale = Math.min(1, 600 / Math.max(1, width), 720 / Math.max(1, height));
  return { width: Math.max(24, Math.round(width * scale)), height: Math.max(24, Math.round(height * scale)) };
}
const _CJK_LANGS = /* @__PURE__ */ new Set(["zh", "ja", "ko", "yue", "wuu"]);
const _CTL_LANGS = /* @__PURE__ */ new Set(["ar", "fa", "he", "iw", "ps", "sd", "ug", "ur", "yi", "hi", "bn", "ta", "te", "ml", "kn", "mr", "gu", "pa", "or", "si", "th", "lo", "km", "my", "bo", "am", "ti"]);
function _parseOdtBcp47(langTag) {
  const raw = String(langTag || "").trim();
  const parts = raw.split(/[-_]/).filter(Boolean);
  const primary = /^[A-Za-z]{2,3}$/.test(parts[0] || "") ? parts[0].toLowerCase() : "none";
  const rest = parts.slice(1);
  const scriptPart = rest.find((p) => /^[A-Za-z]{4}$/.test(p));
  const script = scriptPart ? scriptPart[0].toUpperCase() + scriptPart.slice(1).toLowerCase() : "";
  const regionPart = rest.find((p) => /^(?:[A-Za-z]{2}|[0-9]{3})$/.test(p));
  const country = regionPart ? regionPart.toUpperCase() : "";
  const foAttrs = 'fo:language="' + _expXmlEsc(primary) + '"' + (country ? ' fo:country="' + _expXmlEsc(country) + '"' : "") + (script ? ' fo:script="' + _expXmlEsc(script) + '"' : "");
  const asianAttrs = _CJK_LANGS.has(primary) ? ' style:language-asian="' + _expXmlEsc(primary) + '"' + (country ? ' style:country-asian="' + _expXmlEsc(country) + '"' : "") + (script ? ' style:script-asian="' + _expXmlEsc(script) + '"' : "") : "";
  const complexAttrs = _CTL_LANGS.has(primary) ? ' style:language-complex="' + _expXmlEsc(primary) + '"' + (country ? ' style:country-complex="' + _expXmlEsc(country) + '"' : "") + (script ? ' style:script-complex="' + _expXmlEsc(script) + '"' : "") : "";
  return { raw, primary, script, country, foAttrs, asianAttrs, complexAttrs, allAttrs: foAttrs + asianAttrs + complexAttrs };
}
function _htmlToOdtContentXml(html, imageAssets, opts) {
  const spec = _htmlToDocxSpec(html, opts);
  const _isRtl = !!spec.rtl;
  const body = [];
  const _odtLangs = /* @__PURE__ */ new Set();
  const _collectLangs = (runs) => (runs || []).forEach((run) => {
    if (run && run.lang) _odtLangs.add(run.lang);
  });
  for (const block of spec.blocks || []) {
    _collectLangs(block.runs);
    (block.items || []).forEach((item) => _collectLangs(item.runs));
    (block.rows || []).forEach((row) => (row.cells || []).forEach((cell) => _collectLangs(cell.runs)));
  }
  Object.keys(spec.footnotes || {}).forEach((key) => _collectLangs(spec.footnotes[key]));
  const _odtLangStyles = Array.from(_odtLangs).map((language) => {
    const _parsed = _parseOdtBcp47(language);
    return '<style:style style:name="' + _odtLangStyleName(language) + '" style:family="text"><style:text-properties ' + _parsed.allAttrs + "/></style:style>";
  }).join("");
  const imageBySrc = new Map((imageAssets || []).map((asset) => [asset.src, asset]));
  const _prevFnSeen = _odtRuns._fnSeen;
  const _prevImgMap = _odtRuns._imageBySrc;
  const _prevInlineImgSeq = _odtRuns._inlineImgSeq;
  _odtRuns._fnSeen = /* @__PURE__ */ new Map();
  _odtRuns._imageBySrc = imageBySrc;
  _odtRuns._inlineImgSeq = 0;
  let tableSeq = 0, imageFrameSeq = 0;
  let _anyCellRtl = false;
  const _odtIsRtlLang = (lang) => !!(lang && /^(?:ar|he|iw|fa|prs|ur|ps|sd|ug|yi|dv|ckb|ku)(?:-|$)/i.test(String(lang)));
  const _pStyle = _isRtl ? "Standard_RTL" : "Standard";
  const _pIndentStyle = _isRtl ? "P_Indent_RTL" : "P_Indent";
  const _odtBrand = opts && opts.brand && !opts.academic && typeof opts.brand === "object" ? opts.brand : null;
  const _odtBrandHdr = _odtBrand ? String(_odtBrand.headerText || _odtBrand.name || "").trim() : "";
  const _odtBrandFtr = _odtBrand ? String(_odtBrand.footerText || "").trim() : "";
  const _odtBrandLogoAsset = _odtBrand && typeof _odtBrand.logoDataUrl === "string" ? imageBySrc.get(_odtBrand.logoDataUrl) : null;
  if (_odtBrandHdr || _odtBrandLogoAsset) {
    let _brandLogoXml = "";
    if (_odtBrandLogoAsset) {
      const _lr = _odtBrandLogoAsset.width > 0 && _odtBrandLogoAsset.height > 0 ? _odtBrandLogoAsset.width / _odtBrandLogoAsset.height : 1;
      let _lh = 0.42;
      let _lw = _lh * _lr;
      if (_lw > 1.6) {
        _lw = 1.6;
        _lh = Math.max(0.18, _lw / _lr);
      }
      const _logoAlt = _expXmlEsc(String(_odtBrand.logoAlt || _odtBrand.name || "School logo"));
      _brandLogoXml = '<draw:frame draw:name="BrandLogo" text:anchor-type="as-char" svg:width="' + _lw.toFixed(3) + 'in" svg:height="' + _lh.toFixed(3) + 'in" draw:z-index="0"><draw:image xlink:href="' + _expXmlEsc(_odtBrandLogoAsset.path) + '" xlink:type="simple" xlink:show="embed" xlink:actuate="onLoad"/><svg:title>' + _logoAlt + "</svg:title><svg:desc>" + _logoAlt + "</svg:desc></draw:frame>";
    }
    body.push('<text:p text:style-name="' + (_isRtl ? "P_TableHeader_RTL" : "P_TableHeader") + '">' + _brandLogoXml + (_brandLogoXml && _odtBrandHdr ? " " : "") + (_odtBrandHdr ? _expXmlEsc(_odtBrandHdr) : "") + "</text:p>");
  }
  try {
    for (const b of spec.blocks || []) {
      if (b.type === "heading") {
        const lvl = Math.min(6, Math.max(1, b.level || 1));
        const _hStyle = _isRtl ? "Heading_20_" + lvl + "_RTL" : "Heading_20_" + lvl;
        body.push('<text:h text:style-name="' + _hStyle + '" text:outline-level="' + lvl + '">' + _odtRuns(b.runs, spec.footnotes) + "</text:h>");
      } else if (b.type === "paragraph") {
        const _paraStyleName = b.codeBlock ? "P_Code" : b.quote ? _isRtl ? "P_Quote_RTL" : "P_Quote" : b.caption ? _isRtl ? "P_Caption_RTL" : "P_Caption" : b.indented ? _pIndentStyle : _pStyle;
        body.push('<text:p text:style-name="' + _paraStyleName + '">' + _odtRuns(b.runs, spec.footnotes) + "</text:p>");
      } else if (b.type === "hr") {
        body.push('<text:p text:style-name="P_Hr"/>');
      } else if (b.type === "list") {
        body.push(_buildNestedListXml(
          b.items,
          (it) => '<text:list text:style-name="' + ((it && it.ordered !== void 0 ? it.ordered : b.ordered) ? "L_Number" : "L_Bullet") + '">',
          (it) => "<text:list-item" + (Number.isSafeInteger(it.numberStart) && it.numberStart >= 1 && it.numberStart !== 1 ? ' text:start-value="' + it.numberStart + '"' : "") + '><text:p text:style-name="' + _pStyle + '">' + _odtRuns(it.runs, spec.footnotes) + "</text:p>",
          "</text:list-item>",
          "</text:list>"
        ));
      } else if (b.type === "table") {
        const _rows0 = b.rows || [];
        const _simPend = [];
        let cols = 1;
        for (const _sr of _rows0) {
          let _sc = 0, _sci = 0;
          const _scells = _sr.cells || [];
          while (_sci < _scells.length || _sc < _simPend.length) {
            if ((_simPend[_sc] || 0) > 0) {
              _simPend[_sc]--;
              _sc++;
              continue;
            }
            if (_sci >= _scells.length) {
              _sc++;
              continue;
            }
            const _cell = _scells[_sci++];
            const _cs = Math.max(1, _cell.colSpan || 1), _rs = Math.max(1, _cell.rowSpan || 1);
            if (_rs > 1) for (let _k = 0; _k < _cs; _k++) _simPend[_sc + _k] = (_simPend[_sc + _k] || 0) + (_rs - 1);
            _sc += _cs;
          }
          if (_sc > cols) cols = _sc;
        }
        const _pend = [];
        const _odtRow = (r) => {
          let out = "<table:table-row>";
          const cells = r.cells || [];
          let col = 0, ci = 0;
          while (col < cols) {
            if ((_pend[col] || 0) > 0) {
              out += "<table:covered-table-cell/>";
              _pend[col]--;
              col++;
              continue;
            }
            if (ci >= cells.length) {
              out += '<table:table-cell table:style-name="TableCell"/>';
              col++;
              continue;
            }
            const c = cells[ci++];
            if (!c) break;
            const cs = Math.max(1, c.colSpan || 1), rs = Math.max(1, c.rowSpan || 1);
            const _cellStyle = c.header ? "TableHeaderCell" : "TableCell";
            const _cellRtl = _isRtl || Array.isArray(c.runs) && c.runs.some((run) => run && _odtIsRtlLang(run.lang));
            if (_cellRtl) _anyCellRtl = true;
            const _paraStyle = _cellRtl ? c.header ? "P_TableHeader_RTL" : "Standard_RTL" : c.header ? "P_TableHeader" : "Standard";
            out += '<table:table-cell table:style-name="' + _cellStyle + '" office:value-type="string"' + (cs > 1 ? ' table:number-columns-spanned="' + cs + '"' : "") + (rs > 1 ? ' table:number-rows-spanned="' + rs + '"' : "") + '><text:p text:style-name="' + _paraStyle + '">' + _odtRuns(c.runs, spec.footnotes) + "</text:p></table:table-cell>";
            if (cs > 1) out += Array(cs - 1).fill("<table:covered-table-cell/>").join("");
            if (rs > 1) for (let k = 0; k < cs; k++) _pend[col + k] = (_pend[col + k] || 0) + (rs - 1);
            col += cs;
          }
          return out + "</table:table-row>";
        };
        const _rows = _rows0;
        const _dataRows = _rows.filter((row) => !row.header);
        let _headerCols = 0;
        if (_dataRows.length) {
          while (_headerCols < cols && _dataRows.every((row) => {
            const cell = (row.cells || [])[_headerCols];
            return !!(cell && cell.header && cell.scope === "row" && Math.max(1, cell.colSpan || 1) === 1);
          })) _headerCols++;
        }
        const _colXml = (_headerCols > 0 ? '<table:table-header-columns><table:table-column table:number-columns-repeated="' + _headerCols + '"/></table:table-header-columns>' : "") + (cols > _headerCols ? '<table:table-column table:number-columns-repeated="' + (cols - _headerCols) + '"/>' : "");
        let _hdr = 0;
        while (_hdr < _rows.length && _rows[_hdr].header) _hdr++;
        const _hdrXml = _hdr > 0 ? "<table:table-header-rows>" + _rows.slice(0, _hdr).map(_odtRow).join("") + "</table:table-header-rows>" : "";
        body.push('<table:table table:name="Table' + ++tableSeq + '"' + (_isRtl ? ' table:style-name="Table_RTL"' : "") + ">" + _colXml + _hdrXml + _rows.slice(_hdr).map(_odtRow).join("") + "</table:table>");
      } else if (b.type === "image") {
        const asset = b.src ? imageBySrc.get(b.src) : null;
        if (asset) {
          const size = _imageDisplayPx(asset, b.width, b.height);
          const widthIn = Math.max(0.25, size.width / 96).toFixed(3);
          const heightIn = Math.max(0.25, size.height / 96).toFixed(3);
          const _isDeco = b.decorative === true || b.alt === "";
          const _altXml = _isDeco ? "" : "<svg:title>" + _expXmlEsc(b.alt || "Image") + "</svg:title><svg:desc>" + _expXmlEsc(b.alt || "Image") + "</svg:desc>";
          body.push('<text:p text:style-name="' + _pStyle + '"><draw:frame draw:name="Image' + ++imageFrameSeq + '" text:anchor-type="as-char" svg:width="' + widthIn + 'in" svg:height="' + heightIn + 'in" draw:z-index="0"><draw:image xlink:href="' + _expXmlEsc(asset.path) + '" xlink:type="simple" xlink:show="embed" xlink:actuate="onLoad"/>' + _altXml + "</draw:frame></text:p>");
        } else if (b.alt) body.push('<text:p text:style-name="' + _pStyle + '">[Image: ' + _expXmlEsc(b.alt) + "]</text:p>");
      } else if (b.type === "pagebreak") {
        body.push('<text:p text:style-name="P_PageBreak"/>');
      }
    }
  } finally {
    _odtRuns._fnSeen = _prevFnSeen;
    _odtRuns._imageBySrc = _prevImgMap;
    _odtRuns._inlineImgSeq = _prevInlineImgSeq;
  }
  if (_odtBrandFtr) {
    body.push('<text:p text:style-name="' + _pStyle + '">' + _expXmlEsc(_odtBrandFtr) + "</text:p>");
  }
  const _odtRtlStyles = _isRtl || _anyCellRtl ? '<style:style style:name="Standard_RTL" style:family="paragraph" style:parent-style-name="Standard"><style:paragraph-properties style:writing-mode="rl-tb" fo:text-align="end"/></style:style>' + [1, 2, 3, 4, 5, 6].map((n) => '<style:style style:name="Heading_20_' + n + '_RTL" style:family="paragraph" style:parent-style-name="Heading_20_' + n + '"><style:paragraph-properties style:writing-mode="rl-tb" fo:text-align="end"/></style:style>').join("") + '<style:style style:name="P_TableHeader_RTL" style:family="paragraph"><style:paragraph-properties style:writing-mode="rl-tb" fo:text-align="end"/><style:text-properties fo:font-weight="bold"/></style:style><style:style style:name="Table_RTL" style:family="table"><style:table-properties style:writing-mode="rl-tb"/></style:style>' : "";
  return '<?xml version="1.0" encoding="UTF-8"?>\n<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0" xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0" xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0" xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0" xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0" xmlns:xlink="http://www.w3.org/1999/xlink" office:version="1.2">\n<office:automatic-styles><style:style style:name="T_Bold" style:family="text"><style:text-properties fo:font-weight="bold"/></style:style><style:style style:name="T_Italic" style:family="text"><style:text-properties fo:font-style="italic"/></style:style><style:style style:name="T_Sub" style:family="text"><style:text-properties style:text-position="sub 58%"/></style:style><style:style style:name="T_Sup" style:family="text"><style:text-properties style:text-position="super 58%"/></style:style><style:style style:name="T_Code" style:family="text"><style:text-properties style:font-name="Liberation Mono"/></style:style><style:style style:name="T_Math" style:family="text"><style:text-properties style:font-name="Cambria Math" fo:font-style="italic"/></style:style><style:style style:name="T_Strike" style:family="text"><style:text-properties style:text-line-through-style="solid"/></style:style><style:style style:name="T_Highlight" style:family="text"><style:text-properties fo:background-color="#FFF59D"/></style:style><style:style style:name="T_Underline" style:family="text"><style:text-properties style:text-underline-style="solid" style:text-underline-width="auto" style:text-underline-color="font-color"/></style:style>' + _odtLangStyles + '<style:style style:name="P_TableHeader" style:family="paragraph"><style:text-properties fo:font-weight="bold"/></style:style><style:style style:name="P_Indent" style:family="paragraph" style:parent-style-name="Standard"><style:paragraph-properties fo:margin-left="0.5in"/></style:style><style:style style:name="P_Quote" style:family="paragraph" style:parent-style-name="Standard"><style:paragraph-properties fo:margin-left="0.4in" fo:padding-left="0.12in" fo:border-left="2.5pt solid #6366F1" fo:margin-top="0.06in" fo:margin-bottom="0.06in"/></style:style><style:style style:name="P_Code" style:family="paragraph" style:parent-style-name="Standard"><style:paragraph-properties fo:background-color="#F8FAFC" fo:border="0.75pt solid #CBD5E1" fo:padding="0.08in" fo:margin-top="0.06in" fo:margin-bottom="0.06in" style:writing-mode="lr-tb"/><style:text-properties style:font-name="Liberation Mono" fo:font-size="10pt"/></style:style><style:style style:name="P_Caption" style:family="paragraph" style:parent-style-name="Standard"><style:paragraph-properties fo:margin-top="0.04in" fo:margin-bottom="0.08in"/><style:text-properties fo:font-style="italic" fo:font-size="10.5pt" fo:color="#475569"/></style:style><style:style style:name="P_Hr" style:family="paragraph" style:parent-style-name="Standard"><style:paragraph-properties fo:border-bottom="0.75pt solid #CBD5E1" fo:margin-top="0.08in" fo:margin-bottom="0.08in"/></style:style>' + (_isRtl ? '<style:style style:name="P_Indent_RTL" style:family="paragraph" style:parent-style-name="Standard_RTL"><style:paragraph-properties fo:margin-right="0.5in" style:writing-mode="rl-tb" fo:text-align="end"/></style:style><style:style style:name="P_Quote_RTL" style:family="paragraph" style:parent-style-name="Standard_RTL"><style:paragraph-properties fo:margin-right="0.4in" fo:padding-right="0.12in" fo:border-right="2.5pt solid #6366F1" style:writing-mode="rl-tb" fo:text-align="end"/></style:style><style:style style:name="P_Caption_RTL" style:family="paragraph" style:parent-style-name="Standard_RTL"><style:paragraph-properties fo:margin-top="0.04in" fo:margin-bottom="0.08in" style:writing-mode="rl-tb" fo:text-align="end"/><style:text-properties fo:font-style="italic" fo:font-size="10.5pt" fo:color="#475569"/></style:style>' : "") + _odtRtlStyles + '<style:style style:name="TableCell" style:family="table-cell"><style:table-cell-properties fo:border="0.75pt solid #94A3B8" fo:padding="0.06in"/></style:style><style:style style:name="TableHeaderCell" style:family="table-cell"><style:table-cell-properties fo:background-color="#E2E8F0" fo:border="0.75pt solid #64748B" fo:padding="0.06in"/></style:style><style:style style:name="P_PageBreak" style:family="paragraph"><style:paragraph-properties fo:break-before="page"/></style:style><text:list-style style:name="L_Bullet">' + ["\u2022", "\u25E6", "\u25AA", "\u2022", "\u25E6"].map((ch, idx) => '<text:list-level-style-bullet text:level="' + (idx + 1) + '" text:bullet-char="' + ch + '"><style:list-level-properties text:space-before="' + ((idx + 1) * 0.25).toFixed(2) + 'in" text:min-label-width="0.25in"/></text:list-level-style-bullet>').join("") + '</text:list-style><text:list-style style:name="L_Number">' + [1, 2, 3, 4, 5].map((lvl) => '<text:list-level-style-number text:level="' + lvl + '" style:num-format="1" text:num-suffix="."><style:list-level-properties text:space-before="' + (lvl * 0.25).toFixed(2) + 'in" text:min-label-width="0.25in"/></text:list-level-style-number>').join("") + "</text:list-style></office:automatic-styles>\n<office:body><office:text>" + body.join("\n") + "</office:text></office:body>\n</office:document-content>";
}
function _htmlToOdtPackageParts(html, opts) {
  const spec = _htmlToDocxSpec(html, opts);
  const images = [], seen = /* @__PURE__ */ new Map();
  if (opts && opts.brand && !opts.academic && typeof opts.brand.logoDataUrl === "string" && !seen.has(opts.brand.logoDataUrl)) {
    const bInfo = _dataImageInfo(opts.brand.logoDataUrl);
    if (bInfo) {
      const bAsset = { src: opts.brand.logoDataUrl, path: "Pictures/brand-logo." + bInfo.ext, mime: bInfo.mime, base64: bInfo.base64, width: bInfo.width, height: bInfo.height, isBrandLogo: true };
      images.push(bAsset);
      seen.set(opts.brand.logoDataUrl, bAsset);
    }
  }
  const _registerOdtImageSrc = (src) => {
    if (!src || seen.has(src)) return;
    const info = _dataImageInfo(src);
    if (!info) return;
    const asset = { src, path: "Pictures/image-" + (images.length + 1) + "." + info.ext, mime: info.mime, base64: info.base64, width: info.width, height: info.height };
    images.push(asset);
    seen.set(src, asset);
  };
  const _harvestRunsImages = (runs) => {
    for (const r of runs || []) {
      if (r && r.img && r.img.src) _registerOdtImageSrc(r.img.src);
    }
  };
  for (const block of spec.blocks || []) {
    if (block.type === "image" && block.src) _registerOdtImageSrc(block.src);
    if (block.runs) _harvestRunsImages(block.runs);
    if (Array.isArray(block.items)) block.items.forEach((it) => _harvestRunsImages(it && it.runs));
    if (Array.isArray(block.rows)) block.rows.forEach((row) => (row && row.cells || []).forEach((c) => _harvestRunsImages(c && c.runs)));
  }
  Object.keys(spec.footnotes || {}).forEach((k) => _harvestRunsImages(spec.footnotes[k]));
  return { contentXml: _htmlToOdtContentXml(html, images, opts), images };
}
function _buildOdtManifestXml(images) {
  const entries = (images || []).map((image) => '<manifest:file-entry manifest:full-path="' + _expXmlEsc(image.path) + '" manifest:media-type="' + _expXmlEsc(image.mime) + '"/>').join("");
  return '<?xml version="1.0" encoding="UTF-8"?>\n<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.2"><manifest:file-entry manifest:full-path="/" manifest:media-type="application/vnd.oasis.opendocument.text"/><manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/><manifest:file-entry manifest:full-path="styles.xml" manifest:media-type="text/xml"/><manifest:file-entry manifest:full-path="meta.xml" manifest:media-type="text/xml"/>' + entries + "</manifest:manifest>";
}
const _ODT_STYLES_XML = '<?xml version="1.0" encoding="UTF-8"?>\n<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0" xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" office:version="1.2"><office:styles><style:default-style style:family="paragraph"><style:text-properties style:font-name="Liberation Serif" fo:font-size="12pt"/></style:default-style><style:style style:name="Standard" style:family="paragraph" style:class="text"/>' + ["1", "2", "3", "4", "5", "6"].map((n) => '<style:style style:name="Heading_20_' + n + '" style:display-name="Heading ' + n + '" style:family="paragraph" style:parent-style-name="Standard" style:class="text"><style:text-properties fo:font-weight="bold" fo:font-size="' + (20 - (n - 1) * 2) + 'pt"/></style:style>').join("") + "</office:styles></office:document-styles>";
function _docxTableWidths(rows, total) {
  const text = (c) => c && Array.isArray(c.runs) ? c.runs.map((r) => r && r.text || "").join("") : "";
  const placed = [];
  let cols = 0;
  const busy = [];
  (rows || []).forEach((row, ri) => {
    const at = [];
    let col = 0;
    (row.cells || []).forEach((c) => {
      while (busy[ri] && busy[ri][col]) col++;
      const span = Math.max(1, Number(c && c.colSpan) || 1), down = Math.max(1, Number(c && c.rowSpan) || 1);
      for (let r = ri; r < ri + down; r++) {
        busy[r] = busy[r] || [];
        for (let k = col; k < col + span; k++) busy[r][k] = true;
      }
      at.push({ col, span, len: text(c).length });
      col += span;
    });
    cols = Math.max(cols, col, (busy[ri] || []).length);
    placed.push(at);
  });
  cols = Math.max(1, cols);
  const weight = new Array(cols).fill(4);
  placed.forEach((at) => at.forEach((p) => {
    if (p.span === 1) weight[p.col] = Math.max(weight[p.col], Math.min(60, p.len));
  }));
  const min = 720;
  let columns;
  if (cols * min >= total) columns = new Array(cols).fill(Math.floor(total / cols));
  else {
    const spare = total - cols * min, sum = weight.reduce((a, b) => a + b, 0);
    columns = weight.map((w) => min + Math.floor(spare * w / sum));
  }
  columns[cols - 1] += total - columns.reduce((a, b) => a + b, 0);
  const byRow = new Map((rows || []).map((row, ri) => [row, placed[ri]]));
  const cellWidth = (row, ci) => {
    const p = (byRow.get(row) || [])[ci];
    if (!p) return Math.floor(total / cols);
    let w = 0;
    for (let k = p.col; k < Math.min(cols, p.col + p.span); k++) w += columns[k];
    return w || Math.floor(total / cols);
  };
  return { columns, cellWidth };
}
function _expDtbookRuns(runs) {
  return (runs || []).map((r) => {
    if (!r) return "";
    if (r.footnoteId != null) {
      const _fid = _expXmlEsc(String(r.footnoteId));
      return '<noteref idref="#dtbfn' + _fid + '">' + _fid + "</noteref>";
    }
    if (r.br) return "<br/>";
    if (r.img) return r.img.alt ? _expXmlEsc("[Image: " + r.img.alt + "]") : "";
    if (typeof r.text !== "string") return "";
    let t = _expXmlEsc(r.text);
    if (r.sub) t = "<sub>" + t + "</sub>";
    if (r.sup) t = "<sup>" + t + "</sup>";
    if (r.code) t = "<code>" + t + "</code>";
    if (r.strike) t = '<span class="strikethrough">' + t + "</span>";
    if (r.highlight) t = '<span class="highlight">' + t + "</span>";
    if (r.italic) t = "<em>" + t + "</em>";
    if (r.bold) t = "<strong>" + t + "</strong>";
    if (r.lang) t = '<span xml:lang="' + _expXmlEsc(r.lang) + '">' + t + "</span>";
    if (r.link) t = '<a href="' + _expXmlEsc(r.link) + '">' + t + "</a>";
    if (r.fieldId) t = '<span id="' + _expXmlEsc(r.fieldId) + '">' + t + "</span>";
    return t;
  }).join("");
}
function _htmlToDtbookXml(html, lang, uid, publisher, onStaticField) {
  const spec = _htmlToDocxSpec(html, { onStaticField });
  const L = lang || spec.lang || "en";
  const title = _expXmlEsc(spec.title || "Document");
  const out = [];
  let depth = 0;
  let headingSeq = 0;
  let _lastTableCaption = "";
  const hasBlockHeadings = (spec.blocks || []).some((b) => b && b.type === "heading");
  let _fallbackH1Used = false;
  const ensureContentLevel = () => {
    if (depth === 0) {
      out.push("<level1>");
      if (!hasBlockHeadings && !_fallbackH1Used) {
        _fallbackH1Used = true;
        out.push('<h1 id="h1">' + title + "</h1>");
      } else {
        out.push("<h1>" + title + "</h1>");
      }
      depth = 1;
    }
  };
  for (const b of spec.blocks || []) {
    if (b.type === "heading") {
      _lastTableCaption = "";
      const rawLvl = Math.min(6, Math.max(1, b.level || 1));
      const lvl = Math.min(rawLvl, depth + 1);
      while (depth >= lvl) {
        out.push("</level" + depth + ">");
        depth--;
      }
      while (depth < lvl) {
        depth++;
        out.push("<level" + depth + ">");
      }
      const _h = _expDtbookRuns(b.runs);
      out.push("<h" + lvl + ' id="h' + ++headingSeq + '">' + (_h || title) + "</h" + lvl + ">");
    } else if (b.type === "paragraph") {
      const _pPlain = (b.runs || []).map((r) => r && r.text || "").join("").replace(/\s+/g, " ").trim();
      if (b.caption && _lastTableCaption && _pPlain === _lastTableCaption) {
        _lastTableCaption = "";
        continue;
      }
      _lastTableCaption = "";
      ensureContentLevel();
      if (b.codeBlock) {
        const _codeLines = [[]];
        (b.runs || []).forEach((r) => {
          if (r && r.br) _codeLines.push([]);
          else _codeLines[_codeLines.length - 1].push(r);
        });
        out.push('<linegroup class="code-block">' + _codeLines.map((ln) => "<line>" + (_expDtbookRuns(ln) || " ") + "</line>").join("") + "</linegroup>");
      } else {
        const _pInner = _expDtbookRuns(b.runs);
        out.push(b.quote ? "<blockquote><p>" + _pInner + "</p></blockquote>" : "<p>" + _pInner + "</p>");
      }
    } else if (b.type === "hr") {
      _lastTableCaption = "";
      ensureContentLevel();
      out.push('<p class="thematic-break">---</p>');
    } else if (b.type === "list") {
      _lastTableCaption = "";
      ensureContentLevel();
      out.push(_buildNestedListXml(
        b.items,
        (it) => '<list type="' + ((it && it.ordered !== void 0 ? it.ordered : b.ordered) ? "ol" : "ul") + '"' + (Number.isSafeInteger(it?.numberStart) && it.numberStart >= 1 && it.numberStart !== 1 ? ' start="' + it.numberStart + '"' : "") + ">",
        (it) => "<li>" + _expDtbookRuns(it.runs),
        "</li>",
        "</list>"
      ));
    } else if (b.type === "table") {
      ensureContentLevel();
      const _dtbCap = b.caption ? "<caption>" + _expXmlEsc(b.caption) + "</caption>" : "";
      _lastTableCaption = b.caption ? String(b.caption).replace(/\s+/g, " ").trim() : "";
      out.push("<table>" + _dtbCap + (b.rows || []).map((r) => "<tr>" + (r.cells || []).map((c) => {
        const tg = c.header ? "th" : "td";
        const cs = Math.max(1, c.colSpan || 1), rs = Math.max(1, c.rowSpan || 1);
        const sc = c.header && /^(?:row|col|rowgroup|colgroup)$/i.test(String(c.scope || "").trim()) ? ' scope="' + String(c.scope).trim().toLowerCase() + '"' : "";
        return "<" + tg + sc + (cs > 1 ? ' colspan="' + cs + '"' : "") + (rs > 1 ? ' rowspan="' + rs + '"' : "") + ">" + _expDtbookRuns(c.runs) + "</" + tg + ">";
      }).join("") + "</tr>").join("") + "</table>");
    } else if (b.type === "image") {
      _lastTableCaption = "";
      ensureContentLevel();
      if (b.alt) out.push("<p>[Image: " + _expXmlEsc(b.alt) + "]</p>");
    }
  }
  while (depth > 0) {
    out.push("</level" + depth + ">");
    depth--;
  }
  const _fnKeys = spec.footnotes ? Object.keys(spec.footnotes) : [];
  if (_fnKeys.length) {
    out.push("<level1><h1>Notes</h1>");
    for (const _k of _fnKeys) {
      const _fid = _expXmlEsc(String(_k));
      out.push('<note id="dtbfn' + _fid + '"><p>' + (_expDtbookRuns(spec.footnotes[_k]) || "") + "</p></note>");
    }
    out.push("</level1>");
  }
  const bodyInner = out.join("\n") || '<level1><h1 id="h1">' + title + "</h1></level1>";
  return '<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE dtbook PUBLIC "-//NISO//DTD dtbook 2005-3//EN" "http://www.daisy.org/z3986/2005/dtbook-2005-3.dtd">\n<dtbook xmlns="http://www.daisy.org/z3986/2005/dtbook/" version="2005-3" xml:lang="' + _expXmlEsc(L) + '"' + (spec.rtl ? ' dir="rtl"' : "") + '>\n<head><meta name="dc:Title" content="' + title + '"/><meta name="dc:Language" content="' + _expXmlEsc(L) + '"/><meta name="dc:Publisher" content="' + _expXmlEsc(publisher || "AlloFlow") + '"/><meta name="dc:Format" content="ANSI/NISO Z39.86-2005"/><meta name="dtb:uid" content="' + _expXmlEsc(uid || "alloflow-daisy") + '"/></head>\n<book><bodymatter>' + bodyInner + "</bodymatter></book>\n</dtbook>";
}
function _htmlToDaisyNcx(html, title, uid, lang) {
  const spec = _htmlToDocxSpec(html);
  const L = lang || spec.lang || "en";
  const heads = (spec.blocks || []).filter((b) => b.type === "heading");
  const stack = [];
  let maxDepth = 1;
  let i = 0;
  const navChunks = [];
  heads.forEach((h) => {
    i++;
    const rawLvl = Math.min(6, Math.max(1, h.level || 1));
    const curDepth = stack.length ? stack[stack.length - 1] : 0;
    const lvl = Math.min(rawLvl, curDepth + 1);
    while (stack.length && stack[stack.length - 1] >= lvl) {
      stack.pop();
      navChunks.push("</navPoint>");
    }
    if (lvl > maxDepth) maxDepth = lvl;
    const label = _expXmlEsc((h.runs || []).map((r) => r.text || "").join("") || "Section " + i);
    navChunks.push('<navPoint id="np' + i + '" playOrder="' + i + '"><navLabel><text>' + label + '</text></navLabel><content src="book.smil#par' + i + '"/>');
    stack.push(lvl);
  });
  while (stack.length) {
    stack.pop();
    navChunks.push("</navPoint>");
  }
  const navPoints = navChunks.join("\n");
  return '<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE ncx PUBLIC "-//NISO//DTD ncx 2005-1//EN" "http://www.daisy.org/z3986/2005/ncx-2005-1.dtd">\n<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1" xml:lang="' + _expXmlEsc(L) + '"' + (spec.rtl ? ' dir="rtl"' : "") + '>\n<head><meta name="dtb:uid" content="' + _expXmlEsc(uid || "alloflow-daisy") + '"/><meta name="dtb:generator" content="AlloFlow"/><meta name="dtb:depth" content="' + maxDepth + '"/><meta name="dtb:totalPageCount" content="0"/><meta name="dtb:maxPageNumber" content="0"/></head>\n<docTitle><text>' + _expXmlEsc(title || spec.title || "Document") + "</text></docTitle>\n<navMap>" + (navPoints || '<navPoint id="np1" playOrder="1"><navLabel><text>' + _expXmlEsc(title || "Document") + '</text></navLabel><content src="book.smil#par1"/></navPoint>') + "</navMap>\n</ncx>";
}
function _htmlToDaisySmil(html, uid) {
  const spec = _htmlToDocxSpec(html);
  const heads = (spec.blocks || []).filter((b) => b.type === "heading");
  const pars = heads.length ? heads.map((_, i) => '<par id="par' + (i + 1) + '"><text src="dtbook.xml#h' + (i + 1) + '"/></par>').join("\n") : '<par id="par1"><text src="dtbook.xml#h1"/></par>';
  return '<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE smil PUBLIC "-//NISO//DTD dtbsmil 2005-2//EN" "http://www.daisy.org/z3986/2005/dtbsmil-2005-2.dtd">\n<smil xmlns="http://www.w3.org/2001/SMIL20/"><head><meta name="dtb:uid" content="' + _expXmlEsc(uid || "alloflow-daisy") + // seq id + dtb:generator: both flagged by ZedVal 2.1 (DTD/RNG requires
  // seq@id; generator is a Schematron recommendation). (zedval-2026-07-17)
  '"/><meta name="dtb:generator" content="AlloFlow"/><meta name="dtb:totalElapsedTime" content="0:00:00"/></head><body><seq id="seq1" dur="0:00:00">' + pars + "</seq></body></smil>";
}
const _DAISY_OPF_XML = (title, lang, uid, publisher) => '<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE package PUBLIC "+//ISBN 0-9673008-1-9//DTD OEB 1.2 Package//EN" "http://openebook.org/dtds/oeb-1.2/oebpkg12.dtd">\n<package xmlns="http://openebook.org/namespaces/oeb-package/1.0/" unique-identifier="uid">\n<metadata><dc-metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:Title>' + _expXmlEsc(title) + "</dc:Title><dc:Date>" + (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) + "</dc:Date><dc:Language>" + _expXmlEsc(lang || "en") + '</dc:Language><dc:Format>ANSI/NISO Z39.86-2005</dc:Format><dc:Identifier id="uid">' + _expXmlEsc(uid || "alloflow-daisy") + "</dc:Identifier><dc:Publisher>" + _expXmlEsc(publisher || "AlloFlow") + '</dc:Publisher></dc-metadata><x-metadata><meta name="dtb:multimediaType" content="textNCX"/><meta name="dtb:multimediaContent" content="text"/><meta name="dtb:totalTime" content="0:00:00"/></x-metadata></metadata>\n<manifest><item id="opf" href="package.opf" media-type="text/xml"/><item id="dtbook" href="dtbook.xml" media-type="application/x-dtbook+xml"/><item id="ncx" href="navigation.ncx" media-type="application/x-dtbncx+xml"/><item id="smil" href="book.smil" media-type="application/smil"/></manifest>\n<spine><itemref idref="smil"/></spine>\n</package>';
function _moClock(sec) {
  const s = typeof sec === "number" && isFinite(sec) && sec > 0 ? sec : 0;
  return Math.round(s * 1e3) / 1e3 + "s";
}
const _ALLO_INTERACTIVE_CHROME_SEL = ".alloflow-cloze-controls,.alloflow-cs-controls,.alloflow-cs-actions,.alloflow-venn-controls,.alloflow-venn-status,.alloflow-venn-place-button,.alloflow-venn-screen-instructions,.alloflow-tl-controls,.alloflow-tl-arrows,.alloflow-glossary-controls,.alloflow-glossary-card-controls,.alloflow-glossary-card-actions,.alloflow-glossary-card-status,.alloflow-glossary-progress,.alloflow-glossary-progress-bar,.alloflow-glossary-mastered,.alloflow-glossary-empty-filter,.alloflow-glossary-screen-instructions,.alloflow-glossary-selftest-progress,details.alloflow-glossary-cell > summary,.alloflow-gm-controls,.alloflow-gm-status,.alloflow-faq-controls,.alloflow-dir-controls,.alloflow-cornell-controls,.alloflow-ws-controls,.alloflow-ws-toolbar,.alloflow-ws-reset,.alloflow-ws-progress,.alloflow-quiz-feedback,.alloflow-quiz-check-btn,.alloflow-math-symbolbar,.alloflow-math-symbar,.alloflow-math-controls,.alloflow-dbq-evidence-tracker,.alloflow-export-save-tools,.alloflow-save-status";
function _alloTeacherOnlySel() {
  return typeof _ALLO_TEACHER_ONLY_SEL === "string" ? _ALLO_TEACHER_ONLY_SEL : ".teacher-view, [data-allo-teacher-only], [data-teacher-only], .teacher-only, .answer-key, .alloflow-teacher-copy-banner, .alloflow-cs-answer-key, .alloflow-glossary-worksheet-key, .alloflow-venn-completed-reference, .alloflow-math-solution, .alloflow-fluency-key, .alloflow-teacher-plan, .alloflow-teacher-annotations, .alloflow-teacher-annotations-by-resource, .alloflow-quiz-feedback, .alloflow-quiz-explanation-reveal, .alloflow-qa-reveal, .memory-aid-coach-hint, .alloflow-dbq-thesis-starter, .alloflow-math-reveal-all, .alloflow-glossary-reveal-all, .alloflow-gm-check-btn, .alloflow-gm-feedback, .alloflow-match-check-btn, .alloflow-match-feedback, .alloflow-teacher-notes, .alloflow-rubric-key, .alloflow-model-answer, .alloflow-sample-response, .alloflow-scoring-guide, #alloflow-interactive-object-profile, [data-teacher-note], [data-answer-key]";
}
function _alloSpeechMathSvg(root, opts) {
  if (typeof _replaceAccessibleMathAndSvgForSpeech === "function") {
    _replaceAccessibleMathAndSvgForSpeech(root, opts);
    return;
  }
  if (!root || !root.querySelectorAll) return;
  const doc = opts && opts.doc || root.ownerDocument || document;
  if (!(opts && opts.includeTeacherOnly)) {
    root.querySelectorAll(_alloTeacherOnlySel()).forEach((el) => {
      try {
        el.remove();
      } catch (_) {
      }
    });
  }
  const makeNode = (txt) => {
    const clean = String(txt || "").replace(/\s+/g, " ").trim();
    return doc.createTextNode(clean ? " " + clean + " " : "");
  };
  root.querySelectorAll("math").forEach((mathEl) => {
    try {
      if (mathEl.closest && mathEl.closest('[hidden], [aria-hidden="true"]')) {
        mathEl.remove();
        return;
      }
      const readable = typeof _alloLinearizeSpeechMath === "function" ? _alloLinearizeSpeechMath(mathEl) : (() => {
        let txt = String(mathEl.getAttribute("aria-label") || mathEl.getAttribute("alttext") || "").replace(/\s+/g, " ").trim();
        if (!txt) {
          const clone = mathEl.cloneNode(true);
          if (clone.querySelectorAll) clone.querySelectorAll("annotation, annotation-xml").forEach((a) => a.remove());
          txt = String(clone.textContent || "").replace(/\s+/g, " ").trim() || String(mathEl.getAttribute("data-allo-latex") || "").replace(/\s+/g, " ").trim();
        }
        return txt;
      })();
      mathEl.replaceWith(makeNode(readable));
    } catch (_) {
    }
  });
  root.querySelectorAll("svg").forEach((svgEl) => {
    try {
      if (svgEl.closest && svgEl.closest(".alloflow-inline-chart")) {
        svgEl.remove();
        return;
      }
      if (svgEl.getAttribute("aria-hidden") === "true" || svgEl.getAttribute("role") === "presentation" || svgEl.getAttribute("role") === "none" || svgEl.closest && svgEl.closest('[hidden], [aria-hidden="true"]')) {
        svgEl.remove();
        return;
      }
      const label = String(svgEl.getAttribute("aria-label") || Array.from(svgEl.querySelectorAll("title, desc")).map((n) => (n.textContent || "").trim()).filter(Boolean).join(". ")).replace(/\s+/g, " ").trim();
      if (label) svgEl.replaceWith(makeNode(label));
      else svgEl.remove();
    } catch (_) {
    }
  });
}
function _alloPrepareStaticFields(root, addLabels, options) {
  if (!root || !root.querySelectorAll) return;
  root.querySelectorAll("template").forEach((t) => t.remove());
  const controls = root.querySelectorAll("input,textarea,select");
  if (!controls.length) return;
  const concealed = /* @__PURE__ */ new Set();
  const hides = (style) => style && (/^none$/i.test(style.display) || /^(hidden|collapse)$/i.test(style.visibility) || /^hidden$/i.test(style.getPropertyValue("content-visibility")));
  const owner = root.ownerDocument || root;
  const selectors = /* @__PURE__ */ new Set();
  let cssBudget = 512 * 1024;
  for (const style of owner.querySelectorAll("style")) {
    const css = style.textContent || "";
    if (!/^(?:all|screen)?$/i.test((style.getAttribute("media") || "").trim()) || !/(?:none|hidden|collapse)\b/i.test(css)) continue;
    cssBudget -= css.length;
    if (cssBudget < 0) throw new Error("Too much embedded CSS to check form visibility safely.");
    const sheet = new window.CSSStyleSheet();
    sheet.replaceSync(css);
    for (const rule of sheet.cssRules) {
      if (!rule.selectorText || !hides(rule.style)) continue;
      for (const selector of rule.selectorText.split(",")) {
        const s = selector.trim();
        if (!s || s.length > 160 || !/^[\w.#*>\[\]"'= -]+$/.test(s) || s.split(/[ >]+/).length > 4) continue;
        selectors.add(s);
        if (selectors.size > 256) throw new Error("Too many embedded selectors to check form visibility safely.");
      }
    }
  }
  if (selectors.size) owner.querySelectorAll(Array.from(selectors).join(",")).forEach((el) => concealed.add(el));
  const labelled = addLabels ? new Set(Array.from(root.querySelectorAll("label[for]"), (l) => l.getAttribute("for"))) : null;
  const hidden = (field) => {
    const placement = field.matches("select.alloflow-cs-response") && field.closest(".alloflow-cs-strip,.alloflow-cs-card") || field.matches("select.alloflow-venn-response") && field.closest(".alloflow-venn-card");
    for (let el = field; el; el = el.parentElement) {
      if (el.hasAttribute("hidden") && !(el === field && placement)) return true;
      if (/^true$/i.test(String(el.getAttribute("aria-hidden") || "").trim())) return true;
      if (hides(el.style) || concealed.has(el)) return true;
    }
    return false;
  };
  for (const field of controls) {
    if (options?.blankPasswordWidgets && field.localName === "input" && field.type === "password") {
      if (hidden(field)) {
        field.remove();
        continue;
      }
      field.removeAttribute("value");
      field.value = "";
      continue;
    }
    if (field.localName === "input" && /^(hidden|file|password|image|button|submit|reset)$/i.test((field.getAttribute("type") || "").trim()) || /(?:^|\s)(?:one-time-code|current-password|new-password|cc-\S+)(?:\s|$)/i.test(field.getAttribute("autocomplete") || "") || hidden(field)) {
      field.remove();
      continue;
    }
    if (addLabels && !field.closest("label") && !labelled.has(field.id) && !field.hasAttribute("aria-labelledby") && !field.hasAttribute("hidden")) {
      const prompt = (field.getAttribute("placeholder") || "").trim();
      const promptInSpan = options?.readAlong && !String(field.value || "").trim() && field.matches("input,textarea");
      const label = (field.getAttribute("aria-label") || field.getAttribute("data-label") || (promptInSpan ? "" : prompt)).trim();
      if (promptInSpan && label === prompt) continue;
      if (label) field.before(field.ownerDocument.createTextNode(label + " "));
    }
  }
}
function _alloChosenSelectText(sel) {
  if (!sel) return "";
  const opts = sel.options ? Array.from(sel.options) : Array.from(sel.querySelectorAll("option"));
  const selOpt = sel.selectedOptions && sel.selectedOptions[0];
  const hasVal = (o) => o && !o.disabled && String(o.getAttribute && o.getAttribute("value") != null ? o.getAttribute("value") : o.value != null ? o.value : o.textContent || "").trim() !== "";
  if (sel.multiple) {
    return opts.filter((o) => o.selected && hasVal(o) && !o.closest('[hidden], [aria-hidden="true"], optgroup[disabled]')).map((o) => String(o.textContent || o.value || "").replace(/\s+/g, " ").trim()).join(", ");
  }
  const chosen = (hasVal(selOpt) ? selOpt : null) || opts.find((o) => (o.selected || o.hasAttribute("selected")) && hasVal(o)) || null;
  return chosen ? String(chosen.textContent || chosen.value || "").replace(/\s+/g, " ").trim() : "";
}
function _alloUnwrapInlineTermsToSpan(doc, root) {
  if (!doc || !root || !root.querySelectorAll) return;
  root.querySelectorAll("button.alloflow-inline-term").forEach((btn) => {
    const span = doc.createElement("span");
    span.className = "alloflow-inline-term";
    if (btn.lang) span.lang = btn.lang;
    if (btn.dir) span.dir = btn.dir;
    ["data-allo-term", "data-allo-def", "title"].forEach((attr) => {
      const val = btn.getAttribute(attr);
      if (val) span.setAttribute(attr, val);
    });
    span.textContent = btn.textContent || "";
    btn.replaceWith(span);
  });
  root.querySelectorAll(".alloflow-ws-words").forEach((wrap) => {
    Array.from(wrap.querySelectorAll("button.alloflow-ws-word")).forEach((btn, idx) => {
      const span = doc.createElement("span");
      span.className = "alloflow-ws-word-text";
      span.textContent = (idx > 0 ? " \xB7 " : " ") + (btn.textContent || "").trim();
      btn.replaceWith(span);
    });
  });
  root.querySelectorAll(".alloflow-cloze-wordbank, .alloflow-sf-wordbank, .alloflow-cloze-bank, .alloflow-sf-bank").forEach((wrap) => {
    Array.from(wrap.querySelectorAll("button.alloflow-cloze-chip, button.alloflow-sf-chip")).forEach((btn, idx) => {
      const span = doc.createElement("span");
      span.className = "alloflow-wordbank-chip-text";
      span.textContent = (idx > 0 ? " \xB7 " : "") + (btn.textContent || "").replace(/^\+\s*/, "").trim();
      btn.replaceWith(span);
    });
  });
  root.querySelectorAll("button.alloflow-cloze-chip, button.alloflow-sf-chip").forEach((btn) => {
    const span = doc.createElement("span");
    span.className = "alloflow-wordbank-chip-text";
    span.textContent = (btn.textContent || "").replace(/^\+\s*/, "").trim();
    btn.replaceWith(span);
  });
  root.querySelectorAll("button.alloflow-mindmap-toggle").forEach((btn) => {
    const p = doc.createElement("p");
    const strong = doc.createElement("strong");
    strong.textContent = (btn.textContent || "").replace(/\s+/g, " ").trim();
    p.appendChild(strong);
    btn.replaceWith(p);
  });
}
function _alloDedupeVennActivityDom(root) {
  if (!root || !root.querySelectorAll) return;
  const doc = root.ownerDocument || root;
  root.querySelectorAll(".alloflow-venn-activity").forEach((act) => {
    if (act.querySelector(".alloflow-venn-card")) {
      act.querySelectorAll(".alloflow-venn-print-only, .alloflow-venn-screen-instructions").forEach((el) => el.remove());
      act.querySelectorAll(".alloflow-venn-card").forEach((card) => {
        const btn = card.querySelector("button.alloflow-venn-card-button");
        if (!btn) return;
        const sel = card.querySelector("select.alloflow-venn-response");
        const chosenText = _alloChosenSelectText(sel);
        const p = doc.createElement("p");
        p.className = "alloflow-venn-card-text";
        p.textContent = (btn.textContent || "").replace(/\s+/g, " ").trim() + (chosenText ? " \u2014 " + chosenText : "");
        btn.replaceWith(p);
        if (sel) sel.remove();
      });
    }
  });
}
function _alloStaticContainer(doc, element, tag) {
  const container = doc.createElement(tag);
  for (const name of ["id", "lang", "dir", "class", "hidden", "aria-hidden"]) {
    if (element.hasAttribute(name)) container.setAttribute(name, element.getAttribute(name));
  }
  while (element.firstChild) container.appendChild(element.firstChild);
  element.replaceWith(container);
  return container;
}
function _alloReplaceFormControlsForText(doc, root, blankToken, alloFieldsOnly, emitEmptyBlank, onStaticField, readAlong = false) {
  if (!doc || !root || !root.querySelectorAll) return;
  const alloSel = "input[data-allo-field],textarea[data-allo-field],select[data-allo-field],input[data-allo-response-key],textarea[data-allo-response-key],select[data-allo-response-key],.alloflow-response-input,.alloflow-response-select,.interactive-blank,.interactive-textarea,.alloflow-cs-response,.alloflow-venn-response";
  const replaceText = (el, text) => {
    if (typeof onStaticField === "function") onStaticField();
    const prev = el.previousSibling;
    if (prev && /^\S/.test(text) && (prev.nodeType === 1 || /\S$/.test(prev.nodeValue || ""))) el.before(" ");
    if (/\S$/.test(text) && /^[\p{L}\p{N}]/u.test(el.nextSibling?.nodeValue || "")) el.after(" ");
    const block = el.localName === "textarea" && el.parentElement?.matches("body,main,div,section,article,fieldset");
    if (alloFieldsOnly || !readAlong && !block && !el.id && !el.lang && !el.dir) {
      el.replaceWith(doc.createTextNode(text));
      return;
    }
    const replacement = doc.createElement(block && !readAlong ? "p" : "span");
    if (readAlong) replacement.className = "allo-static-control";
    if (el.id) replacement.id = el.id;
    if (el.lang) replacement.lang = el.lang;
    if (el.dir) replacement.dir = el.dir;
    replacement.textContent = text;
    el.replaceWith(replacement);
  };
  if (!alloFieldsOnly) root.querySelectorAll("label").forEach((label) => {
    const span = _alloStaticContainer(doc, label, "span");
    if (readAlong) span.classList.add("allo-static-label");
  });
  const emptyText = (el) => readAlong && (el.getAttribute("placeholder") || "").trim() || blankToken;
  root.querySelectorAll("input,textarea,select").forEach((el) => {
    const tag = (el.tagName || "").toLowerCase();
    const isHidden = el.hasAttribute("hidden") || el.getAttribute("aria-hidden") === "true" || el.style && (el.style.display === "none" || el.style.visibility === "hidden");
    const isAlloField = !alloFieldsOnly || typeof el.matches === "function" && el.matches(alloSel);
    if (emitEmptyBlank === false && !isAlloField) {
      el.remove();
      return;
    }
    if (tag === "input") {
      const type = String(el.getAttribute("type") || "text").toLowerCase();
      if (type === "hidden" || type === "password" || type === "file" || type === "button" || type === "submit" || type === "reset") {
        el.remove();
        return;
      }
      if (type === "radio" || type === "checkbox") {
        if (isHidden) {
          el.remove();
          return;
        }
        const checked = el.checked || el.hasAttribute("checked");
        if (!alloFieldsOnly) replaceText(el, type === "radio" ? checked ? "(x) " : "( ) " : checked ? "[x] " : "[ ] ");
        else el.remove();
        return;
      }
      if (isHidden) {
        el.remove();
        return;
      }
      const val = String(el.value || el.getAttribute("value") || "").trim();
      if (val) replaceText(el, val);
      else if (emitEmptyBlank !== false && isAlloField) replaceText(el, emptyText(el));
      else el.remove();
      return;
    }
    if (tag === "textarea") {
      if (isHidden) {
        el.remove();
        return;
      }
      const val = String(el.value || el.textContent || "").trim();
      const outTxt = val || (emitEmptyBlank !== false && isAlloField ? emptyText(el) : "");
      if (!outTxt) {
        el.remove();
        return;
      }
      replaceText(el, outTxt);
      return;
    }
    if (tag === "select") {
      const chosenTxt = _alloChosenSelectText(el);
      if (isHidden) {
        if (chosenTxt && typeof el.matches === "function" && el.matches("select.alloflow-cs-response, select.alloflow-venn-response")) {
          replaceText(el, " \u2014 " + chosenTxt);
        } else {
          el.remove();
        }
        return;
      }
      if (chosenTxt) replaceText(el, chosenTxt);
      else if (emitEmptyBlank !== false && isAlloField) replaceText(el, blankToken);
      else el.remove();
    }
  });
}
function _alloStaticReadAlongControls(doc) {
  const root = doc.body || doc;
  _alloPrepareStaticFields(root, true, { readAlong: true });
  root.querySelectorAll("form").forEach((form) => _alloStaticContainer(doc, form, "div"));
  _alloReplaceFormControlsForText(doc, root, "_____", false, true, null, true);
  root.querySelectorAll("button").forEach((el) => {
    const text = (el.textContent || el.getAttribute("aria-label") || "").trim();
    const span = _alloStaticContainer(doc, el, "span");
    span.classList.add("allo-static-control");
    span.textContent = text;
  });
}
function _buildMoSmil(segments, durations, ext, hasAudio) {
  const _ext = ext || "mp3";
  const _has = (i) => !hasAudio || hasAudio[i];
  const pars = (segments || []).map((s, idx) => {
    const text = '<text src="content.xhtml#' + _expXmlEsc(s.id) + '"/>';
    if (!_has(idx)) return '<par id="par' + (idx + 1) + '">' + text + "</par>";
    const dur = durations && durations[idx] || 0;
    return '<par id="par' + (idx + 1) + '">' + text + '<audio src="audio/seg' + (idx + 1) + "." + _ext + '" clipBegin="' + _moClock(0) + '" clipEnd="' + _moClock(dur) + '"/></par>';
  }).join("\n");
  return '<?xml version="1.0" encoding="utf-8"?>\n<smil xmlns="http://www.w3.org/ns/SMIL" xmlns:epub="http://www.idpf.org/2007/ops" version="3.0">\n<body><seq epub:textref="content.xhtml">' + pars + "</seq></body>\n</smil>";
}
const _EPUB_NAV_LABELS_MAP = {
  en: { nav: "Navigation", toc: "Table of Contents", landmarks: "Landmarks", bodymatter: "Start of Content" },
  es: { nav: "Navegaci\xF3n", toc: "\xCDndice", landmarks: "Puntos de referencia", bodymatter: "Inicio del contenido" },
  fr: { nav: "Navigation", toc: "Table des mati\xE8res", landmarks: "Rep\xE8res", bodymatter: "D\xE9but du contenu" },
  de: { nav: "Navigation", toc: "Inhaltsverzeichnis", landmarks: "Orientierungspunkte", bodymatter: "Beginn des Inhalts" },
  pt: { nav: "Navega\xE7\xE3o", toc: "Sum\xE1rio", landmarks: "Pontos de refer\xEAncia", bodymatter: "In\xEDcio do conte\xFAdo" },
  it: { nav: "Navigazione", toc: "Indice", landmarks: "Punti di riferimento", bodymatter: "Inizio del contenuto" },
  ar: { nav: "\u0627\u0644\u062A\u0646\u0642\u0644", toc: "\u062C\u062F\u0648\u0644 \u0627\u0644\u0645\u062D\u062A\u0648\u064A\u0627\u062A", landmarks: "\u0645\u0639\u0627\u0644\u0645 \u0627\u0644\u0645\u0633\u062A\u0646\u062F", bodymatter: "\u0628\u062F\u0627\u064A\u0629 \u0627\u0644\u0645\u062D\u062A\u0648\u0649" },
  he: { nav: "\u05E0\u05D9\u05D5\u05D5\u05D8", toc: "\u05EA\u05D5\u05DB\u05DF \u05E2\u05E0\u05D9\u05D9\u05E0\u05D9\u05DD", landmarks: "\u05E0\u05E7\u05D5\u05D3\u05D5\u05EA \u05E6\u05D9\u05D5\u05DF", bodymatter: "\u05EA\u05D7\u05D9\u05DC\u05EA \u05D4\u05EA\u05D5\u05DB\u05DF" },
  zh: { nav: "\u5BFC\u822A", toc: "\u76EE\u5F55", landmarks: "\u5730\u6807", bodymatter: "\u6B63\u6587\u5F00\u59CB" },
  ja: { nav: "\u30CA\u30D3\u30B2\u30FC\u30B7\u30E7\u30F3", toc: "\u76EE\u6B21", landmarks: "\u30E9\u30F3\u30C9\u30DE\u30FC\u30AF", bodymatter: "\u672C\u6587\u306E\u958B\u59CB" },
  ko: { nav: "\uD0D0\uC0C9", toc: "\uBAA9\uCC28", landmarks: "\uB79C\uB4DC\uB9C8\uD06C", bodymatter: "\uBCF8\uBB38 \uC2DC\uC791" },
  vi: { nav: "\u0110i\u1EC1u h\u01B0\u1EDBng", toc: "M\u1EE5c l\u1EE5c", landmarks: "\u0110i\u1EC3m m\u1ED1c", bodymatter: "B\u1EAFt \u0111\u1EA7u n\u1ED9i dung" },
  ru: { nav: "\u041D\u0430\u0432\u0438\u0433\u0430\u0446\u0438\u044F", toc: "\u0421\u043E\u0434\u0435\u0440\u0436\u0430\u043D\u0438\u0435", landmarks: "\u041E\u0440\u0438\u0435\u043D\u0442\u0438\u0440\u044B", bodymatter: "\u041D\u0430\u0447\u0430\u043B\u043E \u0441\u043E\u0434\u0435\u0440\u0436\u0430\u043D\u0438\u044F" },
  uk: { nav: "\u041D\u0430\u0432\u0456\u0433\u0430\u0446\u0456\u044F", toc: "\u0417\u043C\u0456\u0441\u0442", landmarks: "\u041E\u0440\u0456\u0454\u043D\u0442\u0438\u0440\u0438", bodymatter: "\u041F\u043E\u0447\u0430\u0442\u043E\u043A \u0437\u043C\u0456\u0441\u0442\u0443" }
};
function _getEpubNavMeta(lang, isRtl) {
  const key = String(lang || "en").toLowerCase().split(/[-_]/)[0];
  const matched = !!_EPUB_NAV_LABELS_MAP[key];
  return {
    labels: _EPUB_NAV_LABELS_MAP[key] || _EPUB_NAV_LABELS_MAP.en,
    langAttr: matched ? _expXmlEsc(lang || "en") : "en",
    dirAttr: matched ? isRtl ? "rtl" : "ltr" : "ltr"
  };
}
const _ALLO_DOC_EXPORT_WCAG_CSS = ':focus-visible{outline:3px solid #1d4ed8;outline-offset:2px}@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}@media (forced-colors: active){:focus-visible{outline:3px solid Highlight!important;outline-offset:2px}a,button,[role="button"]{forced-color-adjust:auto}}';
function _ensureAccessibleExportHtml(html) {
  const src = String(html == null ? "" : html);
  if (!src) return src;
  if (src.includes('data-allo-wcag-css="1"') || src.includes("prefers-reduced-motion") && src.includes("forced-colors") && src.includes(":focus-visible")) {
    return src;
  }
  const styleTag = '<style type="text/css" data-allo-wcag-css="1">' + _ALLO_DOC_EXPORT_WCAG_CSS + "</style>";
  if (/<\/head>/i.test(src)) return src.replace(/<\/head>/i, styleTag + "</head>");
  if (/<head\b[^>]*>/i.test(src)) return src.replace(/<head\b[^>]*>/i, (m) => m + styleTag);
  if (/<body\b[^>]*>/i.test(src)) return src.replace(/<body\b[^>]*>/i, (m) => "<head>" + styleTag + "</head>" + m);
  return styleTag + src;
}
function _announceDocumentExportStatus(message, level) {
  const text = String(message == null ? "" : message).trim();
  if (!text) return "";
  const lv = level === "warning" || level === "error" ? level : "info";
  try {
    if (typeof document !== "undefined" && document && document.body && typeof document.createElement === "function") {
      let region = document.getElementById("allo-document-export-status");
      if (!region) {
        region = document.createElement("div");
        region.id = "allo-document-export-status";
        region.setAttribute("role", "status");
        region.setAttribute("aria-live", "polite");
        region.setAttribute("aria-atomic", "true");
        region.style.position = "absolute";
        region.style.width = "1px";
        region.style.height = "1px";
        region.style.overflow = "hidden";
        region.style.clip = "rect(0, 0, 0, 0)";
        region.style.whiteSpace = "nowrap";
        region.style.border = "0";
        document.body.appendChild(region);
      }
      region.setAttribute("data-allo-export-level", lv);
      region.textContent = text;
    }
  } catch (_) {
  }
  try {
    if (typeof window !== "undefined" && window && typeof window.announceToSR === "function") {
      window.announceToSR(text);
    }
  } catch (_) {
  }
  return text;
}
function _buildMoNavXhtml(title, lang, isRtl, headings) {
  const L = String(lang || "en").trim() || "en";
  const rtl = !!isRtl || /^(?:ar|fa|he|iw|ps|sd|ug|ur|yi)(?:-|$)/i.test(L);
  const { labels, langAttr, dirAttr } = _getEpubNavMeta(L, rtl);
  const rtlAttr = rtl ? ' dir="rtl"' : "";
  const validHeadings = Array.isArray(headings) ? headings.filter((h) => h && h.id && h.text) : [];
  const tocOl = (() => {
    if (!validHeadings.length) return '<ol><li><a href="content.xhtml">' + _expXmlEsc(title || "Document") + "</a></li></ol>";
    const parts = ["<ol>"];
    const stack = [];
    for (const h of validHeadings) {
      const rawLvl = Math.min(6, Math.max(1, parseInt(h.level, 10) || 1));
      const curDepth = stack.length;
      const lvl = Math.min(rawLvl, curDepth + 1);
      const linkXml = '<a href="content.xhtml#' + _expXmlEsc(h.id) + '">' + _expXmlEsc(h.text) + "</a>";
      if (lvl > curDepth) {
        if (curDepth > 0) parts.push("<ol>");
        parts.push("<li>" + linkXml);
        stack.push(lvl);
      } else {
        while (stack.length > lvl) {
          parts.push("</li></ol>");
          stack.pop();
        }
        parts.push("</li><li>" + linkXml);
      }
    }
    while (stack.length > 0) {
      parts.push("</li></ol>");
      stack.pop();
    }
    return parts.join("");
  })();
  return '<?xml version="1.0" encoding="utf-8"?>\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="' + _expXmlEsc(L) + '" xml:lang="' + _expXmlEsc(L) + '"' + rtlAttr + '><head><title lang="' + langAttr + '" dir="' + dirAttr + '">' + _expXmlEsc(labels.nav) + '</title><style type="text/css">nav li{margin:0.5em 0}nav a{display:inline-block;min-width:24px;min-height:24px}' + _ALLO_DOC_EXPORT_WCAG_CSS + '</style></head><body><main><nav epub:type="toc" role="doc-toc"><h1 lang="' + langAttr + '" dir="' + dirAttr + '">' + _expXmlEsc(labels.toc) + "</h1>" + tocOl + '</nav><nav epub:type="landmarks" role="navigation" aria-labelledby="landmarks-heading"><h2 id="landmarks-heading" lang="' + langAttr + '" dir="' + dirAttr + '">' + _expXmlEsc(labels.landmarks) + '</h2><ol><li><a epub:type="bodymatter" href="content.xhtml">' + _expXmlEsc(labels.bodymatter) + "</a></li></ol></nav></main></body></html>";
}
function _buildMoOpf(title, lang, segments, totalSec, modifiedIso, ext, mime, hasAudio, contentProperties, opts) {
  const _ext = ext || "mp3";
  const _mime = mime || "audio/mpeg";
  const _allowedProps = /* @__PURE__ */ new Set(["svg", "mathml", "remote-resources"]);
  const _contentProps = Array.isArray(contentProperties) ? contentProperties.filter((p) => _allowedProps.has(p)) : [];
  const _contentPropAttr = _contentProps.length ? ' properties="' + Array.from(new Set(_contentProps)).join(" ") + '"' : "";
  const _isRtl = !!(opts && opts.rtl) || /^(?:ar|fa|he|iw|ps|sd|ug|ur|yi)(?:-|$)/i.test(String(lang || "").trim());
  const _has = (i) => !hasAudio || hasAudio[i];
  const audioItems = (segments || []).map((s, i) => {
    if (!_has(i)) return "";
    const href = s && typeof s.audioHref === "string" && s.audioHref ? s.audioHref : "audio/seg" + (i + 1) + "." + _ext;
    const remoteAttr = /^(?:https?:)?\/\//i.test(href) || opts && opts.remoteAudio ? ' properties="remote-resources"' : "";
    return '<item id="aud' + (i + 1) + '" href="' + _expXmlEsc(href) + '" media-type="' + _mime + '"' + remoteAttr + "/>";
  }).filter(Boolean).join("\n");
  const _moBrand = opts && opts.brand && typeof opts.brand === "object" ? opts.brand : typeof _resolveActiveBrandForOffice === "function" ? _resolveActiveBrandForOffice(null) : null;
  const _moCreator = _moBrand && _moBrand.name ? _moBrand.name : "AlloFlow Document Pipeline";
  const _moPublisherTag = _moBrand && _moBrand.name ? "<dc:publisher>" + _expXmlEsc(_moBrand.name + " (via AlloFlow)") + "</dc:publisher>" : "";
  return '<?xml version="1.0" encoding="UTF-8"?>\n<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid" xml:lang="' + _expXmlEsc(lang || "en") + '"' + (_isRtl ? ' dir="rtl"' : "") + ' prefix="media: http://www.idpf.org/epub/vocab/overlays/#">\n<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">\n<dc:identifier id="uid">alloflow-mo-' + Date.now() + "</dc:identifier><dc:title>" + _expXmlEsc(title) + "</dc:title><dc:language>" + _expXmlEsc(lang || "en") + "</dc:language><dc:creator>" + _expXmlEsc(_moCreator) + "</dc:creator>" + _moPublisherTag + '<meta property="dcterms:modified">' + _expXmlEsc(modifiedIso || (/* @__PURE__ */ new Date()).toISOString().replace(/\.\d+Z/, "Z")) + '</meta><meta property="media:duration">' + _moClock(totalSec) + '</meta><meta property="media:duration" refines="#smil">' + _moClock(totalSec) + '</meta><meta property="media:active-class">-epub-media-overlay-active</meta><meta property="schema:accessMode">textual</meta><meta property="schema:accessMode">auditory</meta><meta property="schema:accessModeSufficient">textual,auditory</meta><meta property="schema:accessibilityFeature">readingOrder</meta><meta property="schema:accessibilityFeature">synchronizedAudioText</meta><meta property="schema:accessibilityFeature">structuralNavigation</meta><meta property="schema:accessibilityFeature">tableOfContents</meta>' + (_contentProps.includes("mathml") ? '<meta property="schema:accessibilityFeature">MathML</meta>' : "") + '<meta property="schema:accessibilityHazard">none</meta><meta property="schema:accessibilitySummary">Read-along ebook: AlloFlow text-to-speech narration synchronized to the text via EPUB3 Media Overlays.</meta></metadata>\n<manifest>\n<item id="content" href="content.xhtml" media-type="application/xhtml+xml"' + _contentPropAttr + ' media-overlay="smil"/>\n<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>\n<item id="smil" href="content.smil" media-type="application/smil+xml"/>\n' + audioItems + "\n</manifest>\n<spine" + (_isRtl ? ' page-progression-direction="rtl"' : "") + '><itemref idref="content"/></spine>\n</package>';
}
function validateEpubStructure(files) {
  const issues = [];
  const f = files || {};
  const err = (code, message) => issues.push({ severity: "error", code, message });
  const warn = (code, message) => issues.push({ severity: "warning", code, message });
  const has = (p) => p != null && Object.prototype.hasOwnProperty.call(f, p) && f[p] != null;
  const get = (p) => has(p) ? String(f[p]) : "";
  const resolveRel = (base, src) => {
    let clean = String(src || "").replace(/[?#].*$/, "");
    if (!clean) return null;
    try {
      clean = decodeURIComponent(clean);
    } catch (_) {
    }
    const baseDir = base.indexOf("/") >= 0 ? base.replace(/\/[^/]*$/, "") : "";
    const parts = (baseDir ? baseDir.split("/") : []).concat(clean.split("/"));
    const out = [];
    for (const seg of parts) {
      if (seg === "" || seg === ".") continue;
      if (seg === "..") out.pop();
      else out.push(seg);
    }
    return out.join("/");
  };
  const xhtmlIds = /* @__PURE__ */ new Map();
  const xhtmlLinks = /* @__PURE__ */ new Map();
  const decodeFragment = (value) => {
    try {
      return decodeURIComponent(value);
    } catch (_) {
      return value;
    }
  };
  const xmlError = (p) => {
    if (typeof DOMParser === "undefined") return null;
    try {
      const d = new DOMParser().parseFromString(get(p), "application/xml");
      const pe = d.getElementsByTagName("parsererror")[0];
      if (!pe && /\.xhtml?$/i.test(p)) {
        xhtmlIds.set(p, new Set(Array.from(d.querySelectorAll("[id]"), (el) => el.getAttribute("id"))));
        xhtmlLinks.set(p, Array.from(d.querySelectorAll("a[href],area[href]"), (el) => el.getAttribute("href")));
        for (const label of d.querySelectorAll("label[for]")) {
          const target = d.getElementById(label.getAttribute("for"));
          if (!target || !/^(button|input|meter|output|progress|select|textarea)$/i.test(target.localName) || target.localName === "input" && target.getAttribute("type") === "hidden") {
            err("xhtml-label-target", p + " contains a label without a matching form control.");
          }
        }
      }
      return pe ? String(pe.textContent || "XML parse error").replace(/\s+/g, " ").trim().slice(0, 200) : null;
    } catch (_) {
      return "Unable to parse the packaged XML.";
    }
  };
  if (!has("mimetype")) err("mimetype-missing", "OCF requires a 'mimetype' entry.");
  else if (get("mimetype").trim() !== "application/epub+zip") err("mimetype-wrong", "mimetype must be exactly 'application/epub+zip'.");
  const CONTAINER = "META-INF/container.xml";
  let opfPath = null;
  if (!has(CONTAINER)) err("container-missing", "META-INF/container.xml is required.");
  else {
    const xe = xmlError(CONTAINER);
    if (xe) err("container-malformed", "container.xml is not well-formed XML: " + xe);
    const m = get(CONTAINER).match(/full-path\s*=\s*"([^"]+)"/);
    if (!m) err("rootfile-missing", "container.xml declares no rootfile full-path.");
    else {
      opfPath = m[1];
      if (!has(opfPath)) err("rootfile-unresolved", "container rootfile '" + opfPath + "' is not in the package.");
    }
  }
  if (opfPath && has(opfPath)) {
    const opf = get(opfPath);
    const xe = xmlError(opfPath);
    if (xe) err("opf-malformed", "content.opf is not well-formed XML: " + xe);
    const items = /* @__PURE__ */ Object.create(null);
    let im;
    const itemRe = /<item\b([^>]*?)\/?>/g;
    while (im = itemRe.exec(opf)) {
      const a = im[1];
      const id = (a.match(/\bid\s*=\s*"([^"]*)"/) || [])[1];
      const href = (a.match(/\bhref\s*=\s*"([^"]*)"/) || [])[1];
      if (!id || !href) continue;
      const obj = {
        id,
        href,
        props: (a.match(/\bproperties\s*=\s*"([^"]*)"/) || [])[1] || "",
        mediaType: (a.match(/\bmedia-type\s*=\s*"([^"]*)"/) || [])[1] || "",
        overlay: (a.match(/\bmedia-overlay\s*=\s*"([^"]*)"/) || [])[1] || "",
        resolved: resolveRel(opfPath, href)
      };
      items[id] = obj;
      const isRemoteRes = /\bremote-resources\b/.test(obj.props) && /^https:\/\//i.test(href);
      if (!isRemoteRes && !has(obj.resolved)) err("manifest-href-unresolved", "manifest item '" + id + "' href '" + href + "' is not in the package.");
    }
    let sm, spineCount = 0;
    const spineRe = /<itemref\b([^>]*?)\/?>/g;
    while (sm = spineRe.exec(opf)) {
      spineCount++;
      const idref = (sm[1].match(/\bidref\s*=\s*"([^"]*)"/) || [])[1];
      if (!idref || !items[idref]) err("spine-idref-unresolved", "spine itemref '" + (idref || "") + "' has no matching manifest item.");
    }
    if (spineCount === 0) err("spine-empty", "OPF spine has no itemref.");
    if (!Object.keys(items).some((id) => /\bnav\b/.test(items[id].props))) err("nav-missing", 'OPF manifest has no properties="nav" navigation document.');
    const overlayItems = Object.keys(items).map((id) => items[id]).filter((it) => it.overlay);
    for (const it of overlayItems) {
      const ov = items[it.overlay];
      if (!ov) err("overlay-unresolved", "item '" + it.id + "' media-overlay='" + it.overlay + "' has no matching manifest item.");
      else if (!/smil/i.test(ov.mediaType)) warn("overlay-mediatype", "media-overlay target '" + it.overlay + "' is not application/smil+xml.");
    }
    if (overlayItems.length && !/property\s*=\s*"media:duration"/.test(opf)) err("duration-missing", "media overlays are declared but no media:duration metadata is present.");
    const manifestByPath = new Set(Object.keys(items).map((k) => items[k].resolved).filter(Boolean));
    for (const id of Object.keys(items)) {
      const it = items[id];
      if (/xhtml\+xml/i.test(it.mediaType) && has(it.resolved)) {
        const xeX = xmlError(it.resolved);
        if (xeX) err("xhtml-malformed", it.href + " is not well-formed XML: " + xeX);
        let imgM;
        const imgSrcRe = /<img\b[^>]*?\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)')/gi;
        const xhtmlStr = get(it.resolved);
        while (imgM = imgSrcRe.exec(xhtmlStr)) {
          const imgSrc = String(imgM[1] || imgM[2] || "").trim();
          if (!imgSrc || /^(?:data:|https?:|\/\/)/i.test(imgSrc)) continue;
          const target = resolveRel(it.resolved, imgSrc);
          if (!target || !has(target)) err("xhtml-resource-missing", it.href + " references image '" + imgSrc + "' not in the package.");
          else if (!manifestByPath.has(target)) err("xhtml-resource-unmanifested", it.href + " references image '" + imgSrc + "' missing from OPF manifest.");
        }
      }
    }
    const idsOf = (path) => {
      if (!xhtmlIds.has(path)) {
        const ids = /* @__PURE__ */ new Set();
        get(path).replace(/\sid\s*=\s*(["'])([^"']+)\1/g, (_, quote, id) => {
          ids.add(id);
          return _;
        });
        xhtmlIds.set(path, ids);
      }
      return xhtmlIds.get(path);
    };
    for (const id of Object.keys(items)) {
      const it = items[id];
      if (!/smil/i.test(it.mediaType) || !has(it.resolved)) continue;
      const smil = get(it.resolved);
      const xe2 = xmlError(it.resolved);
      if (xe2) err("smil-malformed", it.href + " is not well-formed XML: " + xe2);
      let tm;
      const tRe = /<text\b[^>]*?\bsrc\s*=\s*"([^"]+)"/g;
      while (tm = tRe.exec(smil)) {
        const src = tm[1], hash = src.indexOf("#"), target = resolveRel(it.resolved, src);
        if (!has(target)) {
          err("smil-text-target-missing", "SMIL text src '" + src + "' points to a file not in the package.");
          continue;
        }
        if (hash >= 0) {
          const frag = src.slice(hash + 1);
          if (frag && !idsOf(target).has(frag)) err("smil-text-id-missing", "SMIL text src '" + src + "' references id '" + frag + "' absent from " + target + ".");
        }
      }
      let am;
      const aRe = /<audio\b[^>]*?\bsrc\s*=\s*"([^"]+)"/g;
      while (am = aRe.exec(smil)) {
        const target = resolveRel(it.resolved, am[1]);
        if (!has(target)) err("smil-audio-missing", "SMIL audio src '" + am[1] + "' is not in the package (a missing clip invalidates the whole EPUB).");
      }
    }
    for (const id of Object.keys(items)) {
      const it = items[id];
      const nav = /\bnav\b/.test(it.props);
      if (!nav && !/xhtml\+xml/i.test(it.mediaType) || !has(it.resolved)) continue;
      const links = xhtmlLinks.get(it.resolved) || [];
      if (!xhtmlLinks.has(it.resolved)) {
        get(it.resolved).replace(/<(?:a|area)\b[^>]*?\shref\s*=\s*(["'])([^"']+)\1/gi, (_, quote, href) => {
          links.push(href);
          return _;
        });
      }
      for (const raw of links) {
        const href = String(raw || "").trim();
        if (!href || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) continue;
        const hash = href.indexOf("#");
        const target = /^[#?]/.test(href) ? it.resolved : resolveRel(it.resolved, href);
        const code = nav ? "nav" : "xhtml";
        if (!target || !has(target)) {
          err(code + "-target-missing", it.href + " links to a missing file in the package.");
          continue;
        }
        if (hash >= 0) {
          const frag = decodeFragment(href.slice(hash + 1));
          if (frag && /\.xhtml?$/i.test(target) && !idsOf(target).has(frag)) err(code + "-id-missing", it.href + " links to missing id '" + frag.slice(0, 120) + "' in " + target + ".");
        }
      }
    }
  }
  return { valid: issues.filter((i) => i.severity === "error").length === 0, issues };
}
function _altFmtHtmlLang(html) {
  return (typeof html === "string" && html.match(/<html[^>]*lang=["']([^"']+)["']/i) || [])[1] || "en";
}
function _altFmtUid(prefix) {
  const rand = globalThis.crypto && typeof globalThis.crypto.randomUUID === "function" ? globalThis.crypto.randomUUID() : Date.now() + "-" + Math.random().toString(16).slice(2);
  return (prefix || "alloflow-") + rand;
}
function _altFmtDecodeDataImage(src) {
  const match = /^data:(image\/(?:png|jpeg|jpg|gif|webp|svg\+xml));base64,([a-z0-9+/=\s]+)$/i.exec(String(src || "").trim());
  if (!match) return null;
  try {
    const mime = match[1].toLowerCase().replace("image/jpg", "image/jpeg");
    const ext = mime === "image/jpeg" ? "jpg" : mime === "image/svg+xml" ? "svg" : mime.slice(6);
    const base64 = match[2].replace(/\s+/g, "");
    const bin = atob(base64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    if (mime === "image/svg+xml") {
      const svgText = typeof TextDecoder !== "undefined" ? new TextDecoder("utf-8", { fatal: false }).decode(bytes) : bin;
      if (/<(?:script|foreignObject|iframe|object|embed)\b|\bon[a-z]+\s*=|(?:javascript|vbscript)\s*:|data\s*:\s*text\/html/i.test(svgText)) {
        return null;
      }
    }
    return { mime, ext, base64, bytes };
  } catch (_) {
    return null;
  }
}
function _altFmtXhtmlFromHtml(html, opts) {
  let xhtml;
  try {
    const d = new DOMParser().parseFromString(String(html), "text/html");
    if (!(opts && opts.includeTeacherOnly)) {
      d.querySelectorAll(_alloTeacherOnlySel()).forEach((el) => {
        try {
          el.remove();
        } catch (_) {
        }
      });
    }
    _alloPrepareStaticFields(d, true);
    _alloDedupeVennActivityDom(d);
    d.querySelectorAll("form").forEach((form) => _alloStaticContainer(d, form, "div"));
    d.querySelectorAll('.alloflow-reading-tools-shell,.alloflow-hud-bar,#alloflow-step-pager,#alloflow-term-popover,.alloflow-term-popover,.alloflow-export-prompt-overlay,.alloflow-save-bar,.alloflow-turnin-bar,.alloflow-keycap,#allo-builder-view-filter,#allo-builder-paper-css,.alloflow-inline-chart svg,annotation,annotation-xml,[data-allo-footnote-backlink],details.allo-math-source,script,iframe,object,embed,base,del[data-allo-change-id],[data-allo-change-kind="structure-delete"],' + _ALLO_INTERACTIVE_CHROME_SEL).forEach((el) => el.remove());
    d.querySelectorAll("ins[data-allo-change-id]").forEach((ins) => {
      const p = ins.parentNode;
      if (p) {
        while (ins.firstChild) p.insertBefore(ins.firstChild, ins);
        p.removeChild(ins);
      }
    });
    _alloReplaceFormControlsForText(d, d.body || d, " ___ ", false, true, opts?.onStaticField);
    _alloUnwrapInlineTermsToSpan(d, d);
    d.querySelectorAll("button.alloflow-ws-cell").forEach((btn) => {
      const span = d.createElement("span");
      span.className = "alloflow-ws-static-cell";
      span.textContent = btn.textContent || "";
      btn.replaceWith(span);
    });
    d.querySelectorAll("button,select,input,textarea").forEach((el) => el.remove());
    d.querySelectorAll("*").forEach((el) => {
      Array.from(el.attributes || []).forEach((attr) => {
        const name = attr.name.toLowerCase();
        const val = String(attr.value || "").trim();
        const normVal = val.replace(/[\u0000-\u0020]+/g, "");
        if (name.startsWith("on") || name === "formaction" || name === "srcdoc") {
          el.removeAttribute(attr.name);
          return;
        }
        if ((name === "href" || name === "xlink:href" || name === "action") && /^(?:javascript|vbscript|data|file):/i.test(normVal)) {
          el.removeAttribute(attr.name);
        } else if (name === "src") {
          const isSafeImgData = /^data:image\/(?:png|jpeg|jpg|gif|webp|svg\+xml)(?:;charset=[^;,]+)?(?:;base64)?,/i.test(normVal);
          const isUnsafeSvg = /^data:image\/svg\+xml/i.test(normVal) && !_altFmtDecodeDataImage(normVal);
          if (/^(?:javascript|vbscript|file):/i.test(normVal) || /^data:/i.test(normVal) && (!isSafeImgData || isUnsafeSvg)) {
            el.removeAttribute(attr.name);
          }
        }
      });
    });
    d.querySelectorAll("li[role]").forEach((li) => {
      const r = String(li.getAttribute("role") || "").trim().toLowerCase();
      if (r === "doc-footnote" || r === "doc-endnote") {
        li.removeAttribute("role");
        const sec = li.closest && li.closest("section");
        if (sec && !sec.hasAttribute("role")) sec.setAttribute("role", "doc-endnotes");
      }
    });
    d.querySelectorAll('link[rel~="stylesheet"][href]').forEach((link) => {
      const href = String(link.getAttribute("href") || "").trim();
      if (/^(?:https?:)?\/\//i.test(href)) link.remove();
    });
    d.querySelectorAll("style").forEach((style) => {
      const css = (style.textContent || "").replace(/[<\\]/g, "");
      style.textContent = css.replace(/@import\s+[^;\n}]+;?/gi, "").replace(/@font-face\s*\{[^}]*(?:https?:|\/\/)[^}]*\}/gi, "").replace(/url\(\s*(['"]?)(?:https?:)?\/\/[^)]+\)/gi, "none").replace(/image-set\s*\([^)]*\)/gi, "none").replace(/expression\s*\([^)]*\)/gi, "none").replace(/(?:javascript|vbscript)\s*:/gi, "");
    });
    d.querySelectorAll("svg").forEach((svg) => {
      if ((!svg.namespaceURI || svg.namespaceURI === "http://www.w3.org/1999/xhtml") && !svg.getAttribute("xmlns")) {
        svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      }
    });
    if (opts && Array.isArray(opts.imageAssets)) {
      const _seenImg = /* @__PURE__ */ new Map();
      d.querySelectorAll("img[src]").forEach((img) => {
        const rawSrc = String(img.getAttribute("src") || "").trim();
        if (!/^data:image\//i.test(rawSrc)) return;
        let asset = _seenImg.get(rawSrc);
        if (!asset) {
          const info = _altFmtDecodeDataImage(rawSrc);
          if (!info) return;
          const idx = opts.imageAssets.length + 1;
          const href = "images/img-" + idx + "." + info.ext;
          asset = { id: "img-" + idx, href, path: "OEBPS/" + href, mime: info.mime, base64: info.base64, bytes: info.bytes };
          opts.imageAssets.push(asset);
          _seenImg.set(rawSrc, asset);
        }
        img.setAttribute("src", asset.href);
      });
    }
    const usedIds = /* @__PURE__ */ new Set();
    Array.from(d.querySelectorAll("[id]")).forEach((el) => {
      const raw = String(el.getAttribute("id") || "").trim();
      const base = raw.replace(/\s+/g, "-") || "allo-id";
      let cand = base;
      let dup = 1;
      while (usedIds.has(cand)) {
        cand = base + "-" + dup;
        dup += 1;
      }
      usedIds.add(cand);
      if (cand !== el.getAttribute("id")) el.setAttribute("id", cand);
    });
    let secSeq = 0;
    d.querySelectorAll("h1,h2,h3,h4,h5,h6").forEach((h) => {
      if (!h.getAttribute("id")) {
        let candidate;
        do {
          secSeq += 1;
          candidate = "sec-" + secSeq;
        } while (usedIds.has(candidate));
        h.setAttribute("id", candidate);
        usedIds.add(candidate);
      }
    });
    xhtml = new XMLSerializer().serializeToString(d.documentElement).replace(/\sxmlns="([^"]+)"(?=[^<>]*\sxmlns="\1")/g, "");
  } catch (_) {
    if (/<(?:input|textarea|select|template)\b/i.test(String(html))) throw new Error("Could not safely convert the form fields for EPUB.");
    xhtml = String(html).replace(/(<li\b[^>]*?)\s+role=(["'])\s*doc-(?:footnote|endnote)\s*\2/gi, "$1").replace(/<br>/g, "<br/>").replace(/<hr>/g, "<hr/>").replace(/<img([^>]*[^/])>/g, "<img$1/>").replace(/&nbsp;/g, "&#160;");
  }
  if (!/^<html\b[^>]*\sxmlns=/i.test(xhtml)) xhtml = xhtml.replace(/^<html\b/i, '<html xmlns="http://www.w3.org/1999/xhtml"');
  return xhtml.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, "");
}
function _buildEpubPackageFiles(html, opts) {
  const o = opts || {};
  const title = String(o.title || "document");
  const lang = o.lang || _altFmtHtmlLang(html);
  const uid = o.uid || _altFmtUid("alloflow-");
  const nowIso = o.modifiedIso || (/* @__PURE__ */ new Date()).toISOString();
  const xmlTitle = _expXmlEsc(title);
  const isRtl = /<(?:html|body)\b[^>]*\bdir\s*=\s*['"]?rtl\b/i.test(String(html || "")) || /^(?:ar|fa|prs|he|iw|ps|sd|ug|ur|yi|dv|ckb|ku)(?:-|$)/i.test(String(lang || ""));
  const externalizeImages = o.externalizeImages !== false;
  const imageAssets = [];
  let contentXhtml = _altFmtXhtmlFromHtml(html, externalizeImages ? Object.assign({}, o, { imageAssets }) : o);
  if (!/^<html\b[^>]*\blang=/i.test(contentXhtml)) {
    contentXhtml = contentXhtml.replace(/^<html\b/i, '<html lang="' + _expXmlEsc(lang) + '"');
  }
  if (!/^<html\b[^>]*\bxml:lang=/i.test(contentXhtml)) {
    contentXhtml = contentXhtml.replace(/^<html\b/i, '<html xml:lang="' + _expXmlEsc(lang) + '"');
  }
  if (isRtl && !/^<html\b[^>]*\bdir=/i.test(contentXhtml)) {
    contentXhtml = contentXhtml.replace(/^<html\b/i, '<html dir="rtl"');
  }
  contentXhtml = _ensureAccessibleExportHtml(contentXhtml);
  const props = [];
  if (/<svg\b/i.test(String(contentXhtml || ""))) props.push("svg");
  if (/<math\b/i.test(String(contentXhtml || ""))) props.push("mathml");
  if (/<(?:img|audio|video|source|object|iframe)\b[^>]*(?:src|data)\s*=\s*["']?(?:https?:)?\/\//i.test(contentXhtml)) props.push("remote-resources");
  const propAttr = props.length ? ' properties="' + props.join(" ") + '"' : "";
  const imageManifestItems = imageAssets.map((asset) => '    <item id="' + _expXmlEsc(asset.id) + '" href="' + _expXmlEsc(asset.href) + '" media-type="' + _expXmlEsc(asset.mime) + '"/>').join("\n");
  const { labels: _navLabels, langAttr: _navLangAttr, dirAttr: _navDirAttr } = _getEpubNavMeta(lang, isRtl);
  let chapterEntries = null;
  if (o.splitChapters === true) {
    const headCloseIdx = String(contentXhtml).search(/<\/head>/i);
    const bodySearchStart = headCloseIdx >= 0 ? headCloseIdx : 0;
    const bodyRelM = String(contentXhtml).slice(bodySearchStart).match(/<body([^>]*)>([\s\S]*)<\/body>/i);
    if (bodyRelM) {
      let spineParts = [];
      try {
        if (typeof DOMParser === "function" && typeof XMLSerializer === "function") {
          const parsedXhtml = new DOMParser().parseFromString("<!doctype html><html><body>" + bodyRelM[2] + "</body></html>", "text/html");
          const rootChildren = Array.from(parsedXhtml.body.childNodes);
          const topElChildren = Array.from(parsedXhtml.body.children);
          const containerEl = topElChildren.length === 1 && String(topElChildren[0].tagName || "").toLowerCase() === "main" ? topElChildren[0] : parsedXhtml.body;
          const directNodes = Array.from(containerEl.childNodes);
          const isTopChapter = (n) => n && n.nodeType === 1 && String(n.tagName || "").toLowerCase() === "section" && String(n.getAttribute("role") || "").toLowerCase() === "doc-chapter";
          const chapterNodes = directNodes.filter(isTopChapter);
          if (chapterNodes.length >= 2) {
            const xs = new XMLSerializer();
            const serializeNode = (node) => {
              const raw = xs.serializeToString(node);
              return raw.replace(/^(<[a-zA-Z][\w:-]*\b[^>]*?)\sxmlns="http:\/\/www\.w3\.org\/1999\/xhtml"/, "$1");
            };
            const firstChapIdx = directNodes.findIndex(isTopChapter);
            let lastChapIdx = -1;
            for (let k = directNodes.length - 1; k >= 0; k--) {
              if (isTopChapter(directNodes[k])) {
                lastChapIdx = k;
                break;
              }
            }
            const hasSubstantive = (nodes) => nodes.some((n) => n.nodeType === 1 || n.nodeType === 3 && String(n.textContent || "").trim().length > 0);
            const frontNodes = directNodes.slice(0, firstChapIdx);
            const backNodes = directNodes.slice(lastChapIdx + 1);
            if (hasSubstantive(frontNodes)) {
              spineParts.push({ id: "frontmatter", href: "frontmatter.xhtml", markup: frontNodes.map(serializeNode).join("") });
            }
            let chapNum = 0;
            let betweenBuf = [];
            for (let k = firstChapIdx; k <= lastChapIdx; k++) {
              const node = directNodes[k];
              if (isTopChapter(node)) {
                chapNum++;
                const prefix = hasSubstantive(betweenBuf) ? betweenBuf.map(serializeNode).join("") : "";
                betweenBuf = [];
                spineParts.push({ id: "chapter-" + chapNum, href: "chapter-" + chapNum + ".xhtml", markup: prefix + serializeNode(node) });
              } else {
                betweenBuf.push(node);
              }
            }
            if (hasSubstantive(betweenBuf)) backNodes.unshift(...betweenBuf);
            if (hasSubstantive(backNodes)) {
              spineParts.push({ id: "backmatter", href: "backmatter.xhtml", markup: backNodes.map(serializeNode).join("") });
            }
            void rootChildren;
          }
        }
      } catch (_) {
        spineParts = [];
      }
      if (spineParts.length >= 2) {
        const idToHref = /* @__PURE__ */ new Map();
        for (const part of spineParts) {
          part.markup.replace(/\bid="([^"]+)"/g, (_m, idVal) => {
            if (idVal && !idToHref.has(idVal)) idToHref.set(idVal, part.href);
            return _m;
          });
        }
        const headPrefix = contentXhtml.slice(0, bodySearchStart + bodyRelM.index);
        chapterEntries = spineParts.map((part) => {
          const rewrittenMarkup = part.markup.replace(/\bhref="#([^"]+)"/g, (full, targetId) => {
            let key = targetId;
            try {
              key = decodeURIComponent(targetId);
            } catch (_) {
            }
            const targetHref = idToHref.get(key);
            if (!targetHref || targetHref === part.href) return full;
            return 'href="' + targetHref + "#" + targetId + '"';
          });
          const doc = headPrefix + "<body" + bodyRelM[1] + ">" + (/<main[\s>]/i.test(rewrittenMarkup) ? rewrittenMarkup : "<main>" + rewrittenMarkup + "</main>") + "</body>\n</html>";
          const cProps = [];
          if (/<svg\b/i.test(doc)) cProps.push("svg");
          if (/<math\b/i.test(doc)) cProps.push("mathml");
          if (/<(?:img|audio|video|source|object|iframe)\b[^>]*(?:src|data)\s*=\s*["']?(?:https?:)?\/\//i.test(doc)) cProps.push("remote-resources");
          return { id: part.id, href: part.href, doc, propAttr: cProps.length ? ' properties="' + cProps.join(" ") + '"' : "" };
        });
      }
    }
  }
  const contentManifestXml = chapterEntries ? chapterEntries.map((ch) => '    <item id="' + ch.id + '" href="' + ch.href + '" media-type="application/xhtml+xml"' + ch.propAttr + "/>").join("\n") : '    <item id="content" href="content.xhtml" media-type="application/xhtml+xml"' + propAttr + "/>";
  const spineItemrefsXml = chapterEntries ? chapterEntries.map((ch) => '<itemref idref="' + ch.id + '"/>').join("") : '<itemref idref="content"/>';
  const _epubBrand = typeof _resolveActiveBrandForOffice === "function" ? _resolveActiveBrandForOffice(o.brand) : o.brand && typeof o.brand === "object" ? o.brand : null;
  const _epubCreator = _epubBrand && _epubBrand.name ? _epubBrand.name : "AlloFlow Document Pipeline";
  const _epubPublisherLine = _epubBrand && _epubBrand.name ? "    <dc:publisher>" + _expXmlEsc(_epubBrand.name + " (via AlloFlow)") + "</dc:publisher>\n" : "";
  const opf = '<?xml version="1.0" encoding="UTF-8"?>\n<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid" xml:lang="' + _expXmlEsc(lang) + '"' + (isRtl ? ' dir="rtl"' : "") + '>\n  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">\n    <dc:identifier id="uid">' + _expXmlEsc(uid) + "</dc:identifier>\n    <dc:title>" + xmlTitle + "</dc:title>\n    <dc:language>" + _expXmlEsc(lang) + "</dc:language>\n    <dc:creator>" + _expXmlEsc(_epubCreator) + "</dc:creator>\n" + _epubPublisherLine + "    <dc:date>" + nowIso.split("T")[0] + '</dc:date>\n    <meta property="dcterms:modified">' + nowIso.replace(/\.\d+Z/, "Z") + '</meta>\n    <meta property="schema:accessMode">textual</meta>\n    <meta property="schema:accessMode">visual</meta>\n    <meta property="schema:accessModeSufficient">textual</meta>\n    <meta property="schema:accessibilityFeature">structuralNavigation</meta>\n    <meta property="schema:accessibilityFeature">tableOfContents</meta>\n    <meta property="schema:accessibilityFeature">readingOrder</meta>\n    <meta property="schema:accessibilityFeature">alternativeText</meta>\n' + (props.includes("mathml") ? '    <meta property="schema:accessibilityFeature">MathML</meta>\n' : "") + '    <meta property="schema:accessibilityHazard">none</meta>\n    <meta property="schema:accessibilitySummary">Document exported by AlloFlow with navigation. Review the content, reading order, descriptions, and verification reports before distributing.</meta>\n  </metadata>\n  <manifest>\n' + contentManifestXml + '\n    <item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>\n' + (imageManifestItems ? imageManifestItems + "\n" : "") + "  </manifest>\n  <spine" + (isRtl ? ' page-progression-direction="rtl"' : "") + ">" + spineItemrefsXml + "</spine>\n</package>";
  const decodeXmlEntities = (s) => String(s == null ? "" : s).replace(/&#x([0-9a-f]+);|&#(\d+);|&(quot|apos|lt|gt|amp);/gi, (full, hex, dec, named) => {
    if (hex) {
      const cp = parseInt(hex, 16);
      return Number.isFinite(cp) && cp > 0 ? String.fromCodePoint(cp) : full;
    }
    if (dec) {
      const cp = parseInt(dec, 10);
      return Number.isFinite(cp) && cp > 0 ? String.fromCodePoint(cp) : full;
    }
    const k = String(named || "").toLowerCase();
    return k === "quot" ? '"' : k === "apos" ? "'" : k === "lt" ? "<" : k === "gt" ? ">" : k === "amp" ? "&" : full;
  });
  const navEsc = (s) => _expXmlEsc(decodeXmlEntities(s));
  const headingSources = chapterEntries ? chapterEntries.flatMap((ch) => [...String(ch.doc).matchAll(/<h([1-6])[^>]*\bid="([^"]*)"[^>]*>([\s\S]*?)<\/h\1>/gi)].map((m) => ({ lvl: parseInt(m[1], 10) || 1, href: ch.href + "#" + navEsc(m[2]), rawText: m[3] }))) : [...String(contentXhtml).matchAll(/<h([1-6])[^>]*\bid="([^"]*)"[^>]*>([\s\S]*?)<\/h\1>/gi)].map((m) => ({ lvl: parseInt(m[1], 10) || 1, href: "content.xhtml#" + navEsc(m[2]), rawText: m[3] }));
  const firstDocHref = chapterEntries ? chapterEntries[0].href : "content.xhtml";
  const navOl = (() => {
    if (!headingSources.length) return '<ol><li><a href="' + firstDocHref + '">' + _expXmlEsc(_navLabels.bodymatter) + "</a></li></ol>";
    const parts = ["<ol>"];
    const stack = [];
    for (const m of headingSources) {
      const rawLvl = m.lvl;
      const curDepth = stack.length;
      const lvl = Math.min(rawLvl, curDepth + 1);
      const href = m.href;
      const label = navEsc(m.rawText.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim()) || "Section";
      if (lvl > curDepth) {
        if (curDepth > 0) parts.push("<ol>");
        parts.push('<li><a href="' + href + '">' + label + "</a>");
        stack.push(lvl);
      } else {
        while (stack.length > lvl) {
          parts.push("</li></ol>");
          stack.pop();
        }
        parts.push('</li>\n<li><a href="' + href + '">' + label + "</a>");
      }
    }
    while (stack.length > 1) {
      parts.push("</li></ol>");
      stack.pop();
    }
    if (stack.length === 1) parts.push("</li>");
    parts.push("</ol>");
    return parts.join("");
  })();
  const landmarksNav = '<nav epub:type="landmarks" role="navigation" aria-labelledby="landmarks-heading"><h2 id="landmarks-heading" lang="' + _navLangAttr + '" dir="' + _navDirAttr + '">' + _expXmlEsc(_navLabels.landmarks) + '</h2><ol><li><a epub:type="bodymatter" href="' + firstDocHref + '">' + _expXmlEsc(_navLabels.bodymatter) + "</a></li></ol></nav>";
  const files = {
    "mimetype": "application/epub+zip",
    "META-INF/container.xml": '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>',
    "OEBPS/content.opf": opf,
    ...chapterEntries ? Object.fromEntries(chapterEntries.map((ch) => ["OEBPS/" + ch.href, ch.doc])) : { "OEBPS/content.xhtml": contentXhtml },
    "OEBPS/nav.xhtml": '<?xml version="1.0" encoding="UTF-8"?>\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="' + _expXmlEsc(lang) + '" xml:lang="' + _expXmlEsc(lang) + '"' + (isRtl ? ' dir="rtl"' : "") + '>\n<head><title lang="' + _navLangAttr + '" dir="' + _navDirAttr + '">' + _expXmlEsc(_navLabels.nav) + '</title><style type="text/css">nav li{margin:0.5em 0}nav a{display:inline-block;min-width:24px;min-height:24px}' + _ALLO_DOC_EXPORT_WCAG_CSS + '</style></head>\n<body><main><nav epub:type="toc" role="doc-toc"><h1 lang="' + _navLangAttr + '" dir="' + _navDirAttr + '">' + _expXmlEsc(_navLabels.toc) + "</h1>" + navOl + "</nav>" + landmarksNav + "</main></body>\n</html>"
  };
  const binaryFiles = {};
  for (const asset of imageAssets) {
    files[asset.path] = asset.bytes;
    binaryFiles[asset.path] = asset.base64;
  }
  let validation;
  try {
    validation = validateEpubStructure(files);
  } catch (_) {
    validation = { valid: false, issues: [{ severity: "error", code: "epub-check-unavailable", message: "The EPUB structural check did not finish." }] };
  }
  _announceDocumentExportStatus("EPUB export ready for " + title + ".", "info");
  return { files, binaryFiles, title, lang, uid, headings: headingSources.length, images: imageAssets.length, chapters: chapterEntries ? chapterEntries.length : 1, validation, storeFirst: "mimetype" };
}
function _buildDaisyPackageFiles(html, opts) {
  const o = opts || {};
  let cleanHtml = String(html == null ? "" : html);
  if (!(o && o.includeTeacherOnly) && cleanHtml && typeof DOMParser !== "undefined") {
    try {
      const d = new DOMParser().parseFromString(cleanHtml, "text/html");
      let removed = false;
      d.querySelectorAll(_alloTeacherOnlySel()).forEach((el) => {
        try {
          el.remove();
          removed = true;
        } catch (_) {
        }
      });
      if (removed && d.documentElement) cleanHtml = d.documentElement.outerHTML;
    } catch (_) {
    }
  }
  const title = String(o.title || "document");
  const lang = o.lang || _altFmtHtmlLang(cleanHtml);
  const uid = o.uid || _altFmtUid("urn:uuid:");
  const _daisyBrand = typeof _resolveActiveBrandForOffice === "function" ? _resolveActiveBrandForOffice(o.brand) : null;
  const _daisyPublisher = _daisyBrand && _daisyBrand.name ? _daisyBrand.name + " (via AlloFlow)" : "AlloFlow";
  return {
    files: {
      "dtbook.xml": _htmlToDtbookXml(cleanHtml, lang, uid, _daisyPublisher, o.onStaticField),
      "navigation.ncx": _htmlToDaisyNcx(cleanHtml, title, uid, lang),
      "book.smil": _htmlToDaisySmil(cleanHtml, uid),
      "package.opf": _DAISY_OPF_XML(title, lang, uid, _daisyPublisher)
    },
    title,
    lang,
    uid
  };
}
function _alloPrepAltFmtPlainDom(d, opts) {
  if (typeof _alloPrepareStaticFields === "function") _alloPrepareStaticFields(d, true);
  d.querySelectorAll("button.alloflow-inline-term").forEach((btn) => {
    try {
      btn.replaceWith(d.createTextNode(btn.textContent || ""));
    } catch (_) {
    }
  });
  d.querySelectorAll(".alloflow-ws-words").forEach((wrap) => {
    Array.from(wrap.querySelectorAll("button.alloflow-ws-word")).forEach((btn, idx) => {
      try {
        btn.replaceWith(d.createTextNode((idx > 0 ? " \xB7 " : " ") + (btn.textContent || "").trim()));
      } catch (_) {
      }
    });
  });
  d.querySelectorAll(".alloflow-cloze-wordbank, .alloflow-sf-wordbank, .alloflow-cloze-bank, .alloflow-sf-bank").forEach((wrap) => {
    Array.from(wrap.querySelectorAll("button.alloflow-cloze-chip, button.alloflow-sf-chip")).forEach((btn, idx) => {
      try {
        btn.replaceWith(d.createTextNode((idx > 0 ? " \xB7 " : "") + (btn.textContent || "").replace(/^\+\s*/, "").trim()));
      } catch (_) {
      }
    });
  });
  d.querySelectorAll("button.alloflow-cloze-chip, button.alloflow-sf-chip").forEach((btn) => {
    try {
      btn.replaceWith(d.createTextNode((btn.textContent || "").replace(/^\+\s*/, "").trim() + " "));
    } catch (_) {
    }
  });
  d.querySelectorAll("button.alloflow-mindmap-toggle").forEach((btn) => {
    try {
      btn.replaceWith(d.createTextNode("\n" + (btn.textContent || "").replace(/\s+/g, " ").trim() + "\n"));
    } catch (_) {
    }
  });
  if (!(opts && opts.includeTeacherOnly)) {
    d.querySelectorAll(_alloTeacherOnlySel()).forEach((el) => {
      try {
        el.remove();
      } catch (_) {
      }
    });
  }
  _alloDedupeVennActivityDom(d);
  _alloReplaceFormControlsForText(d, d.body || d, " ___ ", false, true, opts?.onStaticField);
}
function _altFmtHtmlToPlainText(html, opts) {
  if (!html || typeof html !== "string") return "";
  try {
    const d = new DOMParser().parseFromString(String(html), "text/html");
    _alloPrepAltFmtPlainDom(d, opts);
    d.querySelectorAll('script, style, title, head, .allo-block-controls, .allo-block-remove, .a11y-inspect-badge, [data-allo-crop-ui], details.allo-math-source, annotation, annotation-xml, [data-allo-footnote-backlink], .alloflow-reading-tools-shell, .alloflow-hud-bar, #alloflow-step-pager, #alloflow-term-popover, .alloflow-term-popover, .alloflow-export-prompt-overlay, .alloflow-save-bar, .alloflow-turnin-bar, .alloflow-keycap, .alloflow-inline-chart svg, [hidden], [aria-hidden="true"], button, select, input, textarea, del[data-allo-change-id],[data-allo-change-kind="structure-delete"], ' + _ALLO_INTERACTIVE_CHROME_SEL).forEach((el) => {
      try {
        el.remove();
      } catch (_) {
      }
    });
    d.querySelectorAll("sup, sub").forEach((el) => {
      try {
        if (el.closest && el.closest('math, a[role="doc-noteref"], [data-allo-footnote-ref]')) return;
        const txt = String(el.textContent || "").trim();
        if (!txt) return;
        const tag = String(el.tagName || "").toLowerCase();
        if (tag === "sup" && /^(?:st|nd|rd|th)$/i.test(txt)) {
          const prev = el.previousSibling;
          const prevTxt = prev && prev.nodeType === 3 ? String(prev.nodeValue || "") : "";
          if (/\d\s*$/.test(prevTxt)) return;
        }
        el.replaceWith(d.createTextNode((tag === "sup" ? "^" : "_") + txt));
      } catch (_) {
      }
    });
    _alloSpeechMathSvg(d.body || d, { doc: d, includeTeacherOnly: !!(opts && opts.includeTeacherOnly) });
    d.querySelectorAll("img").forEach((img) => {
      try {
        const alt = String(img.getAttribute("alt") || "").replace(/\s+/g, " ").trim();
        if (alt) img.replaceWith(d.createTextNode(" [Image: " + alt + "] "));
        else img.remove();
      } catch (_) {
      }
    });
    d.querySelectorAll("tr").forEach((tr) => {
      try {
        const cells = Array.from(tr.children || []).filter((c) => {
          const t = String(c.tagName || "").toLowerCase();
          return t === "td" || t === "th";
        });
        cells.forEach((cell, idx) => {
          if (idx < cells.length - 1) cell.appendChild(d.createTextNode(" | "));
        });
      } catch (_) {
      }
    });
    d.querySelectorAll("details.allo-chart-data > summary, details.allo-image-desc > summary").forEach((el) => {
      try {
        el.remove();
      } catch (_) {
      }
    });
    d.querySelectorAll("h1,h2,h3,h4,h5,h6").forEach((el) => {
      try {
        el.insertAdjacentText("beforebegin", "\n\n");
        el.appendChild(d.createTextNode("\n"));
      } catch (_) {
      }
    });
    d.querySelectorAll("hr").forEach((el) => {
      try {
        el.replaceWith(d.createTextNode("\n---\n"));
      } catch (_) {
      }
    });
    d.querySelectorAll("pre").forEach((el) => {
      try {
        el.insertAdjacentText("beforebegin", "\n");
      } catch (_) {
      }
    });
    if (typeof _alloPrefixPlainListNumbers === "function") _alloPrefixPlainListNumbers(d);
    d.querySelectorAll("p,li,tr,caption,figcaption,blockquote,div,dt,dd,pre,br").forEach((el) => {
      try {
        el.appendChild(d.createTextNode("\n"));
      } catch (_) {
      }
    });
    return (d.body && d.body.textContent || "").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  } catch (_) {
    if (/<(?:input|textarea|select|template)\b/i.test(String(html))) throw new Error("Could not safely convert the form fields for Braille.");
    return String(html).replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<[^>]*>/g, "\n").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&#?[a-z0-9]+;/gi, " ").replace(/\n{3,}/g, "\n\n").trim();
  }
}
const _BRF_DIGIT = { "1": "A", "2": "B", "3": "C", "4": "D", "5": "E", "6": "F", "7": "G", "8": "H", "9": "I", "0": "J" };
const _BRF_PUNCT = {
  ",": "1",
  ";": "2",
  ":": "3",
  ".": "4",
  "!": "6",
  "?": "8",
  "(": '"<',
  ")": '">',
  "'": "'",
  "-": "-",
  "/": "_/",
  "*": '"9',
  "&": "@&",
  "+": '"6',
  "=": '"7',
  "<": "@<",
  ">": "@>",
  "%": ".0",
  "^": "@5",
  "~": "@9",
  "[": ".<",
  "]": ".>",
  "{": "_<",
  "}": "_>",
  "_": "..-",
  "@": "@A",
  "#": "_?",
  "$": "@S",
  "\\": "_*",
  "|": "_\\"
};
const _BRF_SMART = {
  "\u2018": "'",
  "\u2019": "'",
  "\u2013": "-",
  "\u2014": "-",
  "\u2011": "-",
  "\u2026": "...",
  "\xA0": " ",
  "\u202F": " ",
  "\u2009": " ",
  "\u2002": " ",
  "\u2003": " ",
  "\u2007": " ",
  "\xAD": "",
  "\u200B": "",
  "\uFEFF": "",
  "\u2022": "*",
  "\xA9": "(c)",
  "\xAE": "(R)",
  "\u2122": "(TM)",
  "\xA7": "sec. ",
  "\u20AC": "EUR ",
  "\xA3": "GBP ",
  "\xA2": " cents",
  "\xA5": "JPY ",
  "\u2030": " per mille",
  "\u2032": "'",
  "\u2033": '"',
  "\xD7": " * ",
  "\xF7": " / ",
  "\u2212": "-",
  "\xB1": "+/-",
  "\u2264": "<=",
  "\u2265": ">=",
  "\u2260": "!=",
  "\u2248": "~=",
  "\xB0": " deg",
  "\u2192": " -> ",
  "\u2190": " <- ",
  "\u2194": " <-> ",
  "\u21CC": " <-> ",
  "\u21D2": " => ",
  "\u21D4": " <=> ",
  "\xB2": "^2",
  "\xB3": "^3",
  "\xB9": "^1",
  "\u2070": "^0",
  "\u2074": "^4",
  "\u2075": "^5",
  "\u2076": "^6",
  "\u2077": "^7",
  "\u2078": "^8",
  "\u2079": "^9",
  "\u207A": "^+",
  "\u207B": "^-",
  "\u207D": "^(",
  "\u207E": "^)",
  "\u2080": "0",
  "\u2081": "1",
  "\u2082": "2",
  "\u2083": "3",
  "\u2084": "4",
  "\u2085": "5",
  "\u2086": "6",
  "\u2087": "7",
  "\u2088": "8",
  "\u2089": "9",
  "\u208A": "+",
  "\u208B": "-",
  "\u208D": "(",
  "\u208E": ")",
  "\u03B1": "alpha",
  "\u03B2": "beta",
  "\u03B3": "gamma",
  "\u03B4": "delta",
  "\u03B5": "epsilon",
  "\u03B6": "zeta",
  "\u03B7": "eta",
  "\u03B8": "theta",
  "\u03BA": "kappa",
  "\u03BB": "lambda",
  "\u03BC": "mu",
  "\u03BD": "nu",
  "\u03C0": "pi",
  "\u03C1": "rho",
  "\u03C3": "sigma",
  "\u03C4": "tau",
  "\u03C6": "phi",
  "\u03C7": "chi",
  "\u03C8": "psi",
  "\u03C9": "omega",
  "\u0393": "Gamma",
  "\u0394": "Delta",
  "\u0398": "Theta",
  "\u039B": "Lambda",
  "\u03A0": "Pi",
  "\u03A3": "Sigma",
  "\u03A6": "Phi",
  "\u03A8": "Psi",
  "\u03A9": "Omega",
  "\u221E": "infinity",
  "\u221A": "sqrt",
  "\u2211": "sum ",
  "\u220F": "prod ",
  "\u222B": "integral ",
  "\u2202": "partial ",
  "\u2207": "nabla ",
  "\u22C5": " * ",
  "\xB7": " * ",
  "\u221D": " proportional to ",
  "\u2261": " equiv ",
  "\u2245": " congruent to ",
  "\u223C": " ~ ",
  "\u2208": " in ",
  "\u2209": " not in ",
  "\u2282": " subset ",
  "\u2286": " subseteq ",
  "\u222A": " union ",
  "\u2229": " intersect ",
  "\u2205": "empty set",
  "\u2200": "for all ",
  "\u2203": "there exists ",
  "\xAC": "not ",
  "\u2227": " and ",
  "\u2228": " or ",
  "\u2234": "therefore ",
  "\u2220": "angle ",
  "\u22A5": " perpendicular to ",
  "\u2225": " parallel to ",
  "\u25B3": "triangle ",
  "\xBD": "1/2",
  "\xBC": "1/4",
  "\xBE": "3/4",
  "\u2153": "1/3",
  "\u2154": "2/3",
  "\u215B": "1/8",
  "\u215C": "3/8",
  "\u215D": "5/8",
  "\u215E": "7/8"
};
const _BRF_SMART_RE = new RegExp("[" + Object.keys(_BRF_SMART).map((k) => k.replace(/[\\\]^-]/g, "\\$&")).join("") + "]", "g");
const _BRF_OPEN_QUOTE = "\uE000", _BRF_CLOSE_QUOTE = "\uE001";
const _BRF_PREFIX = /[#,;@_^".]$/;
function _brfHardSplit(word, into, cells) {
  if (/^#[A-J14]+$/.test(word)) {
    while (word.length > cells) {
      into.push(word.slice(0, cells - 1) + '"');
      word = word.slice(cells - 1);
    }
    if (word) into.push(word);
    return;
  }
  while (word.length > cells) {
    let cut = cells;
    while (cut > 1 && _BRF_PREFIX.test(word.slice(0, cut))) cut--;
    into.push(word.slice(0, cut));
    word = word.slice(cut);
  }
  if (word) into.push(word);
}
function _brfWrap(line, into, cells) {
  if (line.length <= cells) {
    into.push(line);
    return;
  }
  const words = line.split(" ");
  let cur = "";
  for (let word of words) {
    if (word.length > cells) {
      if (cur) {
        into.push(cur);
        cur = "";
      }
      _brfHardSplit(word, into, cells);
      continue;
    }
    if (!cur) cur = word;
    else if (cur.length + 1 + word.length <= cells) cur += " " + word;
    else {
      into.push(cur);
      cur = word;
    }
  }
  if (cur) into.push(cur);
}
function _brfScriptForChar(ch) {
  const cp = ch ? ch.codePointAt(0) : 0;
  if (!cp) return "Other non-ASCII symbols";
  if (cp >= 1536 && cp <= 1791 || cp >= 1872 && cp <= 1919 || cp >= 2208 && cp <= 2303 || cp >= 64336 && cp <= 65023 || cp >= 65136 && cp <= 65279) return "Arabic";
  if (cp >= 1424 && cp <= 1535 || cp >= 64285 && cp <= 64335) return "Hebrew";
  if (cp >= 1024 && cp <= 1327 || cp >= 11744 && cp <= 11775 || cp >= 42560 && cp <= 42655) return "Cyrillic";
  if (cp >= 880 && cp <= 1023 || cp >= 7936 && cp <= 8191) return "Greek";
  if (cp >= 19968 && cp <= 40959 || cp >= 13312 && cp <= 19903 || cp >= 63744 && cp <= 64255 || cp >= 12288 && cp <= 12351) return "CJK (Chinese/Japanese)";
  if (cp >= 12352 && cp <= 12543 || cp >= 12784 && cp <= 12799) return "Japanese Kana";
  if (cp >= 44032 && cp <= 55215 || cp >= 4352 && cp <= 4607 || cp >= 12592 && cp <= 12687) return "Hangul (Korean)";
  if (cp >= 2304 && cp <= 2431) return "Devanagari";
  if (cp >= 2432 && cp <= 2559) return "Bengali";
  if (cp >= 2560 && cp <= 2687) return "Gurmukhi";
  if (cp >= 2688 && cp <= 2815) return "Gujarati";
  if (cp >= 2944 && cp <= 3071) return "Tamil";
  if (cp >= 3072 && cp <= 3199) return "Telugu";
  if (cp >= 3584 && cp <= 3711) return "Thai";
  if (cp >= 6016 && cp <= 6143) return "Khmer";
  if (cp >= 4096 && cp <= 4255) return "Myanmar";
  if (cp >= 4608 && cp <= 4991) return "Ethiopic (Amharic/Tigrinya)";
  if (cp >= 1328 && cp <= 1423) return "Armenian";
  if (cp >= 4256 && cp <= 4351) return "Georgian";
  if (cp >= 128 && cp <= 591 || cp >= 7680 && cp <= 7935) return "Extended Latin";
  return "Other non-ASCII symbols";
}
function _summarizeBrailleOmissions(droppedCount, scriptCounts, extraMeta) {
  const count = Math.max(0, Number(droppedCount) || 0);
  const counts = scriptCounts && typeof scriptCounts === "object" ? scriptCounts : {};
  const diacriticsSimplified = Math.max(0, Number(extraMeta && extraMeta.diacriticsSimplified) || 0);
  const scripts = Object.entries(counts).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([script, dropped]) => ({
    script,
    count: dropped,
    nonLatin: script !== "Extended Latin" && script !== "Other non-ASCII symbols"
  }));
  const nonLatinEntries = scripts.filter((s) => s.nonLatin);
  const nonLatinDroppedCount = nonLatinEntries.reduce((sum, s) => sum + s.count, 0);
  const recommendedAlternatives = count > 0 ? ["Tagged HTML", "Accessible Word (DOCX)", "EPUB 3", "Audio Narration"] : [];
  const scriptList = scripts.map((s) => s.script + " (" + s.count + ")").join(", ");
  const warningText = count > 0 ? "Grade-1 BRF omits " + count + " character(s)" + (scriptList ? " [" + scriptList + "]" : "") + " that have no uncontracted English braille equivalent. Review the -REVIEW.brf file with a braille specialist, or use " + recommendedAlternatives.join(", ") + " to preserve all scripts." : "";
  const diacriticsNote = diacriticsSimplified > 0 ? "Grade-1 ASCII BRF simplified " + diacriticsSimplified + " Latin diacritic mark(s) to base letters; verify accented words with a braille transcriber." : "";
  return {
    hasOmissions: count > 0,
    hasNonLatinOmissions: nonLatinDroppedCount > 0,
    droppedCount: count,
    nonLatinDroppedCount,
    diacriticsSimplified,
    diacriticsNote,
    scripts,
    nonLatinScripts: nonLatinEntries.map((s) => s.script),
    recommendedAlternatives,
    warningText
  };
}
function _altFmtToBRF(src, opts) {
  const cells = opts && opts.cellsPerLine || 40;
  let norm = String(src == null ? "" : src).replace(/[\u201c\u00ab]/g, _BRF_OPEN_QUOTE).replace(/[\u201d\u00bb]/g, _BRF_CLOSE_QUOTE);
  norm = norm.replace(_BRF_SMART_RE, (c) => _BRF_SMART[c] || "");
  let diacriticsSimplified = 0;
  try {
    const nfd = norm.normalize("NFD");
    const stripped = nfd.replace(/([A-Za-z])([\u0300-\u036f]+)/g, (_, base, marks) => {
      diacriticsSimplified += marks.length;
      return base;
    });
    norm = stripped.normalize("NFC");
  } catch (_) {
  }
  const out = [];
  let dropped = 0;
  const droppedScripts = /* @__PURE__ */ Object.create(null);
  for (const line of norm.replace(/\r\n?/g, "\n").split("\n")) {
    const chars = Array.from(line);
    let bl = "";
    let numMode = false;
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      if (ch >= "0" && ch <= "9") {
        if (!numMode) {
          bl += "#";
          numMode = true;
        }
        bl += _BRF_DIGIT[ch];
        continue;
      }
      if (numMode && (ch === "," || ch === ".")) {
        bl += _BRF_PUNCT[ch];
        continue;
      }
      if (numMode && ch >= "a" && ch <= "j") bl += ";";
      numMode = false;
      if (ch >= "a" && ch <= "z") {
        bl += ch.toUpperCase();
        continue;
      }
      if (ch >= "A" && ch <= "Z") {
        let end = i;
        while (end < chars.length && chars[end] >= "A" && chars[end] <= "Z") end++;
        const prevIsLetter = i > 0 && /[A-Za-z]/.test(chars[i - 1]);
        const nextIsLetter = end < chars.length && /[A-Za-z]/.test(chars[end]);
        const nextIsAposLower = end + 1 < chars.length && chars[end] === "'" && chars[end + 1] >= "a" && chars[end + 1] <= "z";
        if (!prevIsLetter && !nextIsLetter && end - i >= 2) {
          bl += ",," + chars.slice(i, end).join("") + (nextIsAposLower ? ",'" : "");
          i = end - 1;
        } else bl += "," + ch;
        continue;
      }
      if (ch === " " || ch === "	") {
        bl += " ";
        continue;
      }
      if (ch === _BRF_OPEN_QUOTE) {
        bl += "8";
        continue;
      }
      if (ch === _BRF_CLOSE_QUOTE) {
        bl += "0";
        continue;
      }
      if (ch === '"') {
        const prev = i > 0 ? chars[i - 1] : "";
        bl += !prev || /\s|[([{]/.test(prev) ? "8" : "0";
        continue;
      }
      if (_BRF_PUNCT[ch] !== void 0) {
        bl += _BRF_PUNCT[ch];
        continue;
      }
      dropped++;
      const scriptName = _brfScriptForChar(ch);
      droppedScripts[scriptName] = (droppedScripts[scriptName] || 0) + 1;
    }
    _brfWrap(bl, out, cells);
  }
  const brf = out.join("\r\n");
  if (opts && opts.withMeta) {
    const scriptsCopy = Object.assign({}, droppedScripts);
    return { brf, dropped, diacriticsSimplified, droppedScripts: scriptsCopy, omissionSummary: _summarizeBrailleOmissions(dropped, scriptsCopy, { diacriticsSimplified }) };
  }
  return brf;
}
function _buildBrailleBrf(html, opts) {
  const text = _altFmtHtmlToPlainText(html, opts);
  const r = _altFmtToBRF(text, Object.assign({ withMeta: true }, opts || {}));
  if (r.dropped > 0) {
    _announceDocumentExportStatus("Braille export ready with " + r.dropped + " omitted character" + (r.dropped === 1 ? "" : "s") + ".", "warning");
  } else {
    _announceDocumentExportStatus("Braille export ready.", "info");
  }
  return {
    brf: r.brf,
    dropped: r.dropped,
    droppedScripts: r.droppedScripts,
    omissionSummary: r.omissionSummary,
    text,
    grade: 1,
    code: "North American Braille Computer Code (uncontracted)"
  };
}
function _inspectBrailleExport(html, opts) {
  return _buildBrailleBrf(html, opts).omissionSummary;
}
function _ommlEsc(s) {
  return String(s == null ? "" : s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function _mathmlToOmmlXml(mathmlStr) {
  if (!mathmlStr || typeof mathmlStr !== "string") return "";
  if (typeof DOMParser !== "function") return "";
  try {
    const doc = new DOMParser().parseFromString(mathmlStr, "text/html");
    const mathEl = doc.querySelector("math");
    if (!mathEl) return "";
    const emitRun = (text, plain) => {
      const cleaned = String(text == null ? "" : text).replace(/\s+/g, " ");
      if (!cleaned.trim()) return "";
      const rPr = plain ? "<m:rPr><m:nor/></m:rPr>" : "";
      return "<m:r>" + rPr + '<m:t xml:space="preserve">' + _ommlEsc(cleaned) + "</m:t></m:r>";
    };
    const convert = (node) => {
      if (!node) return "";
      if (node.nodeType === 3) return emitRun(node.nodeValue || "", false);
      if (node.nodeType !== 1) return "";
      const tag = String(node.localName || node.tagName || "").toLowerCase();
      if (tag === "annotation" || tag === "annotation-xml") return "";
      const elKids = Array.from(node.children || []).filter((c) => {
        const ct = String(c.localName || c.tagName || "").toLowerCase();
        return ct !== "annotation" && ct !== "annotation-xml";
      });
      if (tag === "mi" || tag === "mn" || tag === "mo" || tag === "ms") return emitRun(node.textContent || "", false);
      if (tag === "mtext") return emitRun(node.textContent || "", true);
      if (tag === "mspace") return emitRun(" ", true);
      if (tag === "mfrac" && elKids.length >= 2) {
        return "<m:f><m:num>" + convert(elKids[0]) + "</m:num><m:den>" + convert(elKids[1]) + "</m:den></m:f>";
      }
      if (tag === "msup" && elKids.length >= 2) {
        return "<m:sSup><m:e>" + convert(elKids[0]) + "</m:e><m:sup>" + convert(elKids[1]) + "</m:sup></m:sSup>";
      }
      if (tag === "msub" && elKids.length >= 2) {
        return "<m:sSub><m:e>" + convert(elKids[0]) + "</m:e><m:sub>" + convert(elKids[1]) + "</m:sub></m:sSub>";
      }
      if (tag === "msubsup" && elKids.length >= 3) {
        return "<m:sSubSup><m:e>" + convert(elKids[0]) + "</m:e><m:sub>" + convert(elKids[1]) + "</m:sub><m:sup>" + convert(elKids[2]) + "</m:sup></m:sSubSup>";
      }
      if (tag === "msqrt") {
        const inner = elKids.length ? elKids.map(convert).join("") : emitRun(node.textContent || "", false);
        return '<m:rad><m:radPr><m:degHide m:val="1"/></m:radPr><m:deg/><m:e>' + inner + "</m:e></m:rad>";
      }
      if (tag === "mroot" && elKids.length >= 2) {
        return "<m:rad><m:deg>" + convert(elKids[1]) + "</m:deg><m:e>" + convert(elKids[0]) + "</m:e></m:rad>";
      }
      if (tag === "mfenced") {
        const open = node.getAttribute("open") != null ? node.getAttribute("open") : "(";
        const close = node.getAttribute("close") != null ? node.getAttribute("close") : ")";
        return '<m:d><m:dPr><m:begChr m:val="' + _ommlEsc(open) + '"/><m:endChr m:val="' + _ommlEsc(close) + '"/></m:dPr><m:e>' + elKids.map(convert).join("") + "</m:e></m:d>";
      }
      if (tag === "munder" && elKids.length >= 2) {
        return "<m:limLow><m:e>" + convert(elKids[0]) + "</m:e><m:lim>" + convert(elKids[1]) + "</m:lim></m:limLow>";
      }
      if (tag === "mover" && elKids.length >= 2) {
        return "<m:limUpp><m:e>" + convert(elKids[0]) + "</m:e><m:lim>" + convert(elKids[1]) + "</m:lim></m:limUpp>";
      }
      if (tag === "munderover" && elKids.length >= 3) {
        return "<m:limUpp><m:e><m:limLow><m:e>" + convert(elKids[0]) + "</m:e><m:lim>" + convert(elKids[1]) + "</m:lim></m:limLow></m:e><m:lim>" + convert(elKids[2]) + "</m:lim></m:limUpp>";
      }
      if (tag === "mtable") {
        const rows = elKids.filter((c) => String(c.localName || c.tagName || "").toLowerCase() === "mtr" || String(c.localName || c.tagName || "").toLowerCase() === "mlabeledtr");
        const mrXml = rows.map((rowEl) => {
          const cells = Array.from(rowEl.children || []).filter((c) => String(c.localName || c.tagName || "").toLowerCase() === "mtd");
          return "<m:mr>" + cells.map((cellEl) => "<m:e>" + convert(cellEl) + "</m:e>").join("") + "</m:mr>";
        }).join("");
        if (mrXml) return "<m:m>" + mrXml + "</m:m>";
      }
      if (tag === "menclose") {
        const notation = String(node.getAttribute("notation") || "longdiv").toLowerCase();
        const inner = elKids.length ? elKids.map(convert).join("") : emitRun(node.textContent || "", false);
        if (notation.includes("radical")) {
          return '<m:rad><m:radPr><m:degHide m:val="1"/></m:radPr><m:deg/><m:e>' + inner + "</m:e></m:rad>";
        }
        if (notation.includes("strike")) {
          const pr = '<m:borderBoxPr><m:hideTop m:val="1"/><m:hideBot m:val="1"/><m:hideLeft m:val="1"/><m:hideRight m:val="1"/>' + (notation.includes("updiagonalstrike") ? '<m:strikeBLTR m:val="1"/>' : "") + (notation.includes("downdiagonalstrike") ? '<m:strikeTLBR m:val="1"/>' : "") + (notation.includes("horizontalstrike") ? '<m:strikeH m:val="1"/>' : "") + (notation.includes("verticalstrike") ? '<m:strikeV m:val="1"/>' : "") + "</m:borderBoxPr>";
          return "<m:borderBox>" + pr + "<m:e>" + inner + "</m:e></m:borderBox>";
        }
        return "<m:borderBox><m:e>" + inner + "</m:e></m:borderBox>";
      }
      if (tag === "mmultiscripts" && elKids.length >= 1) {
        const baseXml = convert(elKids[0]);
        const preIdx = elKids.findIndex((c, idx) => idx > 0 && String(c.localName || c.tagName || "").toLowerCase() === "mprescripts");
        const postKids = (preIdx === -1 ? elKids.slice(1) : elKids.slice(1, preIdx)).filter((c) => String(c.localName || c.tagName || "").toLowerCase() !== "none");
        const preKids = preIdx === -1 ? [] : elKids.slice(preIdx + 1);
        let core = baseXml;
        if (preKids.length >= 2) {
          const preSub = String(preKids[0].localName || preKids[0].tagName || "").toLowerCase() === "none" ? "" : convert(preKids[0]);
          const preSup = String(preKids[1].localName || preKids[1].tagName || "").toLowerCase() === "none" ? "" : convert(preKids[1]);
          core = "<m:sPre><m:sub>" + preSub + "</m:sub><m:sup>" + preSup + "</m:sup><m:e>" + core + "</m:e></m:sPre>";
        }
        const rawPost = preIdx === -1 ? elKids.slice(1) : elKids.slice(1, preIdx);
        if (rawPost.length >= 2 && postKids.length > 0) {
          const postSub = String(rawPost[0].localName || rawPost[0].tagName || "").toLowerCase() === "none" ? "" : convert(rawPost[0]);
          const postSup = String(rawPost[1].localName || rawPost[1].tagName || "").toLowerCase() === "none" ? "" : convert(rawPost[1]);
          if (postSub && postSup) core = "<m:sSubSup><m:e>" + core + "</m:e><m:sub>" + postSub + "</m:sub><m:sup>" + postSup + "</m:sup></m:sSubSup>";
          else if (postSup) core = "<m:sSup><m:e>" + core + "</m:e><m:sup>" + postSup + "</m:sup></m:sSup>";
          else if (postSub) core = "<m:sSub><m:e>" + core + "</m:e><m:sub>" + postSub + "</m:sub></m:sSub>";
        }
        return core;
      }
      if (tag === "mphantom") {
        const inner = elKids.length ? elKids.map(convert).join("") : emitRun(node.textContent || "", false);
        return '<m:phant><m:phantPr><m:show m:val="0"/></m:phantPr><m:e>' + inner + "</m:e></m:phant>";
      }
      return Array.from(node.childNodes || []).map(convert).join("");
    };
    const body = convert(mathEl);
    if (!body) return "";
    return '<m:oMath xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math">' + body + "</m:oMath>";
  } catch (_) {
    return "";
  }
}
async function _rasterizeSvgToPngDataUrl(svgMarkup, opts) {
  if (!svgMarkup || typeof svgMarkup !== "string") return null;
  if (typeof document === "undefined" || typeof Image === "undefined" || typeof Blob === "undefined" || typeof URL === "undefined" || typeof URL.createObjectURL !== "function") return null;
  const scale = Math.max(1, Math.min(3, Number(opts && opts.scale) || 2));
  try {
    const cleanSvg = svgMarkup.replace(/<script\b[\s\S]*?<\/script>/gi, "").replace(/<foreignObject\b[\s\S]*?<\/foreignObject>/gi, "").replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "").replace(/(?:xlink:)?href\s*=\s*(?:"\s*javascript:[^"]*"|'\s*javascript:[^']*')/gi, "");
    if (!/<svg\b/i.test(cleanSvg)) return null;
    const vbMatch = cleanSvg.match(/viewBox\s*=\s*["']\s*[\d.-]+\s+[\d.-]+\s+([\d.]+)\s+([\d.]+)\s*["']/i);
    const wMatch = cleanSvg.match(/\bwidth\s*=\s*["']\s*([\d.]+)/i);
    const hMatch = cleanSvg.match(/\bheight\s*=\s*["']\s*([\d.]+)/i);
    const width = Math.max(40, Math.min(1600, Math.round(Number(opts && opts.width || wMatch && wMatch[1] || vbMatch && vbMatch[1] || 640))));
    const height = Math.max(40, Math.min(1200, Math.round(Number(opts && opts.height || hMatch && hMatch[1] || vbMatch && vbMatch[2] || 360))));
    const withXmlns = /xmlns=/.test(cleanSvg) ? cleanSvg : cleanSvg.replace(/<svg\b/i, '<svg xmlns="http://www.w3.org/2000/svg"');
    const url = URL.createObjectURL(new Blob([withXmlns], { type: "image/svg+xml;charset=utf-8" }));
    try {
      const png = await new Promise((resolve) => {
        const img = new Image();
        const timer = setTimeout(() => resolve(null), 2e3);
        img.onload = () => {
          clearTimeout(timer);
          try {
            const canvas = document.createElement("canvas");
            canvas.width = Math.round(width * scale);
            canvas.height = Math.round(height * scale);
            const ctx = canvas.getContext && canvas.getContext("2d");
            if (!ctx) {
              resolve(null);
              return;
            }
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.scale(scale, scale);
            ctx.drawImage(img, 0, 0, width, height);
            const dataUrl = canvas.toDataURL("image/png");
            resolve(/^data:image\/png;base64,/.test(dataUrl) ? dataUrl : null);
          } catch (_) {
            resolve(null);
          }
        };
        img.onerror = () => {
          clearTimeout(timer);
          resolve(null);
        };
        img.src = url;
      });
      return png;
    } finally {
      setTimeout(() => {
        try {
          URL.revokeObjectURL(url);
        } catch (_) {
        }
      }, 1500);
    }
  } catch (_) {
    return null;
  }
}
async function _rasterizeInlineSvgsInHtmlForOffice(html) {
  if (!html || typeof html !== "string" || !/<svg\b/i.test(html) || typeof DOMParser !== "function") return html;
  try {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const svgs = Array.from(doc.querySelectorAll("svg")).filter((svg) => {
      if (svg.getAttribute("aria-hidden") === "true") return false;
      const role = String(svg.getAttribute("role") || "").toLowerCase();
      if (role === "presentation" || role === "none") return false;
      return !!(svg.getAttribute("aria-label") || svg.querySelector("title, desc") || svg.closest("figure, .alloflow-inline-chart, .alloflow-diagram"));
    });
    if (!svgs.length) return html;
    let changed = false;
    for (const svg of svgs.slice(0, 12)) {
      const alt = String(svg.getAttribute("aria-label") || svg.querySelector("title") && svg.querySelector("title").textContent || "Diagram").replace(/\s+/g, " ").trim();
      const png = await _rasterizeSvgToPngDataUrl(svg.outerHTML, { scale: 2 });
      if (!png) continue;
      const img = doc.createElement("img");
      img.setAttribute("src", png);
      img.setAttribute("alt", alt);
      const w = svg.getAttribute("width");
      const h = svg.getAttribute("height");
      if (w && /^\d+(?:\.\d+)?$/.test(w)) img.setAttribute("width", w);
      if (h && /^\d+(?:\.\d+)?$/.test(h)) img.setAttribute("height", h);
      svg.replaceWith(img);
      changed = true;
    }
    return changed ? "<!DOCTYPE html>" + doc.documentElement.outerHTML : html;
  } catch (_) {
    return html;
  }
}
function _resolveActiveBrandForOffice(explicitBrand) {
  let profile = explicitBrand || null;
  if (!profile && typeof window !== "undefined" && window.AlloModules && window.AlloModules.BrandProfile && typeof window.AlloModules.BrandProfile.getActiveBrandProfile === "function") {
    try {
      profile = window.AlloModules.BrandProfile.getActiveBrandProfile();
    } catch (_) {
      profile = null;
    }
  }
  if (!profile || typeof profile !== "object") return null;
  const cleanHex = (v, fb) => {
    const h = String(v || "").trim().replace(/^#/, "");
    if (/^[0-9a-f]{6}$/i.test(h)) return h.toUpperCase();
    if (/^[0-9a-f]{3}$/i.test(h)) return h.replace(/./g, (c) => c + c).toUpperCase();
    return fb;
  };
  const colors = profile.colors || {};
  const name = String(profile.name || "").trim();
  const headerText = String(profile.headerText || profile.tagline || name || "").trim();
  const footerText = String(profile.footerText || (name ? "Prepared by " + name : "")).trim();
  if (!name && !headerText && !footerText) return null;
  const rawLogo = String(profile.logoDataUrl || "").trim();
  const safeLogo = /^data:image\/(?:png|jpeg|jpg|gif|webp);base64,[a-z0-9+/=\s]+$/i.test(rawLogo) ? rawLogo : "";
  return {
    name,
    headerText,
    footerText,
    headingHex: cleanHex(colors.heading, "1E3A8A"),
    bodyHex: cleanHex(colors.body, "1E293B"),
    bgHex: cleanHex(colors.bg, "FFFFFF"),
    borderHex: cleanHex(colors.cardBorder, "CBD5E1"),
    font: String(profile.fonts && profile.fonts.body || "").split(",")[0].replace(/['"]/g, "").trim() || "Calibri",
    logoDataUrl: safeLogo
  };
}
async function _buildDocxBlobFromSpec(spec, d, mode) {
  const academic = !!(mode && mode.academic);
  const _rtl = !!spec.rtl;
  const HEADING = { 1: d.HeadingLevel.HEADING_1, 2: d.HeadingLevel.HEADING_2, 3: d.HeadingLevel.HEADING_3, 4: d.HeadingLevel.HEADING_4, 5: d.HeadingLevel.HEADING_5, 6: d.HeadingLevel.HEADING_6 };
  const _inlineOmmlCache = /* @__PURE__ */ new Map();
  if (typeof _latexToOmml === "function" && d.ImportedXmlComponent && typeof d.ImportedXmlComponent.fromXmlString === "function") {
    const _collectLatexRuns = (runs) => (Array.isArray(runs) ? runs : []).forEach((r) => {
      if (r && r.latex && !_inlineOmmlCache.has(r.latex)) _inlineOmmlCache.set(r.latex, null);
    });
    (spec.blocks || []).forEach((b) => {
      if (b.runs) _collectLatexRuns(b.runs);
      if (b.items) b.items.forEach((it) => _collectLatexRuns(it.runs));
      if (b.rows) b.rows.forEach((row) => (row.cells || []).forEach((c) => _collectLatexRuns(c.runs)));
    });
    Object.values(spec.footnotes || {}).forEach((fnRuns) => _collectLatexRuns(fnRuns));
    for (const lx of _inlineOmmlCache.keys()) {
      try {
        const xml = await _latexToOmml(lx, { displayMode: false });
        if (xml) _inlineOmmlCache.set(lx, xml);
      } catch (_) {
      }
    }
  }
  const runsTo = (runs) => runs.map((r) => {
    if (r.br) return new d.TextRun({ break: 1 });
    if (r.latex && _inlineOmmlCache.get(r.latex) && d.ImportedXmlComponent && typeof d.ImportedXmlComponent.fromXmlString === "function") {
      try {
        return d.ImportedXmlComponent.fromXmlString(_inlineOmmlCache.get(r.latex));
      } catch (_) {
      }
    }
    if (r.mathml && typeof _mathmlToOmmlXml === "function" && d.ImportedXmlComponent && typeof d.ImportedXmlComponent.fromXmlString === "function") {
      try {
        const directOmml = _mathmlToOmmlXml(r.mathml);
        if (directOmml) return d.ImportedXmlComponent.fromXmlString(directOmml);
      } catch (_) {
      }
    }
    if (r.img) {
      const info = _dataImageInfo(r.img.src);
      const _inlineDeco = r.img.decorative === true || r.img.alt === "";
      if (info) {
        try {
          const size = _imageDisplayPx(info, r.img.width, r.img.height), scale = Math.min(1, 160 / Math.max(1, size.width));
          const _inlineAlt = _inlineDeco ? "" : r.img.alt || "Image";
          return new d.ImageRun({ data: info.bytes, transformation: { width: Math.round(size.width * scale), height: Math.round(size.height * scale) }, altText: { title: _inlineAlt, description: _inlineAlt, name: (_inlineAlt || "decorative").slice(0, 60) } });
        } catch (_) {
        }
      }
      return new d.TextRun({ text: !_inlineDeco && r.img.alt ? "[Image: " + r.img.alt + "]" : "", italics: true });
    }
    if (r.footnoteId) {
      return typeof d.FootnoteReferenceRun === "function" ? new d.FootnoteReferenceRun(r.footnoteId) : new d.TextRun({ text: String(r.footnoteId), superScript: true });
    }
    const isExternalLink = !!(r.link && /^(?:https?:|mailto:|tel:)/i.test(String(r.link).trim()));
    const _runRtl = _rtl || !!(r.lang && /^(?:ar|he|iw|fa|prs|ur|ps|sd|ug|yi|dv|ckb|ku)(?:-|$)/i.test(String(r.lang)));
    const tr = new d.TextRun({ text: r.text, bold: !!r.bold, italics: !!r.italic, underline: r.underline ? {} : void 0, strike: !!r.strike, highlight: r.highlight ? d.HighlightColor && d.HighlightColor.YELLOW || "yellow" : void 0, font: r.code ? "Courier New" : void 0, language: r.lang ? { value: r.lang } : void 0, superScript: !!r.sup, subScript: !!r.sub, style: isExternalLink ? "Hyperlink" : void 0, ..._runRtl ? { rightToLeft: true } : {} });
    return isExternalLink ? new d.ExternalHyperlink({ link: r.link, children: [tr] }) : tr;
  });
  const _P = (opts) => new d.Paragraph(_rtl ? { bidirectional: true, ...opts } : opts);
  const _officeBrand = typeof _resolveActiveBrandForOffice === "function" ? _resolveActiveBrandForOffice(spec && spec.brand) : null;
  const children = [];
  const _lang = spec.lang || "en";
  const _olStarts = [];
  for (const b of spec.blocks) {
    if (b.type === "heading") {
      const hp = { heading: HEADING[b.level] || d.HeadingLevel.HEADING_6, children: runsTo(b.runs) };
      if ((academic && b.level === 1 || b.centered) && d.AlignmentType) hp.alignment = d.AlignmentType.CENTER;
      children.push(_P(hp));
    } else if (b.type === "pagebreak") children.push(_P({ children: [new d.PageBreak()] }));
    else if (b.type === "hr") {
      children.push(_P({
        border: { bottom: { style: d.BorderStyle && d.BorderStyle.SINGLE || "single", size: 6, space: 1, color: "CBD5E1" } },
        spacing: { before: 120, after: 120 },
        children: []
      }));
    } else if (b.type === "paragraph") {
      const pp = { children: runsTo(b.runs) };
      if (b.hanging) pp.indent = { left: 720, hanging: 720 };
      else if (b.indented) pp.indent = { left: 720 };
      if (b.quote && !academic) {
        const _qSide = _rtl ? "right" : "left";
        pp.border = { [_qSide]: { style: d.BorderStyle && d.BorderStyle.SINGLE || "single", size: 18, space: 8, color: _officeBrand && _officeBrand.headingHex || "6366F1" } };
      } else if (b.codeBlock && !academic) {
        const _cbEdge = { style: d.BorderStyle && d.BorderStyle.SINGLE || "single", size: 4, space: 6, color: "CBD5E1" };
        pp.border = { top: _cbEdge, bottom: _cbEdge, left: _cbEdge, right: _cbEdge };
        pp.shading = { fill: "F8FAFC" };
        pp.indent = { left: 240, right: 240 };
        pp.bidirectional = false;
      }
      if (b.centered && d.AlignmentType) pp.alignment = d.AlignmentType.CENTER;
      if (b.caption) {
        pp.style = "Caption";
        pp.keepNext = true;
      }
      children.push(_P(pp));
    } else if (b.type === "list") {
      const _olRefs = {};
      let _prevOrd = null;
      let _prevLvl = -1;
      for (const it of b.items) {
        const _isOrd = it && it.ordered !== void 0 ? !!it.ordered : !!b.ordered;
        const _lvl = it.level || 0;
        if (_isOrd) {
          if (!_olRefs[_lvl] || _lvl > _prevLvl || _lvl === _prevLvl && !_prevOrd || Number.isSafeInteger(it.numberStart)) {
            _olRefs[_lvl] = "allo-ol-" + _olStarts.length;
            _olStarts.push(Number.isSafeInteger(it.numberStart) ? it.numberStart : 1);
          }
          for (const k of Object.keys(_olRefs)) {
            if (Number(k) > _lvl) delete _olRefs[k];
          }
        }
        _prevOrd = _isOrd;
        _prevLvl = _lvl;
        children.push(_P({
          children: runsTo(it.runs),
          ..._isOrd ? { numbering: { reference: _olRefs[_lvl], level: Math.min(_lvl, 4) } } : { bullet: { level: Math.min(_lvl, 8) } }
        }));
      }
    } else if (b.type === "table" && b.rows.length) {
      const _tw = _docxTableWidths(b.rows, 9026);
      const _hasRowHeaders = b.rows.some((row) => Array.isArray(row.cells) && row.cells.some((c, ci) => ci === 0 && (c.scope === "row" || !row.header && c.header)));
      children.push(new d.Table({
        style: "TableGrid",
        width: { size: 9026, type: d.WidthType.DXA },
        columnWidths: _tw.columns,
        ...b.caption ? { caption: b.caption } : {},
        ..._hasRowHeaders ? { firstColumn: true } : {},
        // RTL (#2): flip the table's visual column order for right-to-left documents.
        ..._rtl ? { visuallyRightToLeft: true } : {},
        rows: b.rows.map((row) => new d.TableRow({
          tableHeader: !!row.header,
          cantSplit: true,
          children: row.cells.map((c, ci) => {
            const isRowHdr = c.scope === "row" || !row.header && ci === 0 && !!c.header;
            const isHeaderCell = !!c.header || isRowHdr;
            const _cellRtl = _rtl || Array.isArray(c.runs) && c.runs.some((run) => run && run.lang && /^(?:ar|he|iw|fa|prs|ur|ps|sd|ug|yi|dv|ckb|ku)(?:-|$)/i.test(String(run.lang)));
            return new d.TableCell({
              width: { size: _tw.cellWidth(row, ci), type: d.WidthType.DXA },
              // Merged cells (A5): columnSpan → OOXML gridSpan; rowSpan → vMerge chain.
              // The spec's HTML source omits covered cells, matching the docx lib contract.
              ...c.colSpan > 1 ? { columnSpan: c.colSpan } : {},
              ...c.rowSpan > 1 ? { rowSpan: c.rowSpan } : {},
              ...isRowHdr ? { rowHeader: true, shading: { fill: "F1F5F9", type: d.ShadingType && d.ShadingType.CLEAR || "clear" } } : {},
              children: [new d.Paragraph({ ..._cellRtl ? { bidirectional: true } : {}, children: runsTo(isHeaderCell ? c.runs.map((run) => ({ ...run, bold: true })) : c.runs) })]
            });
          })
        }))
      }));
    } else if (b.type === "image") {
      let placed = false;
      if (b.src) {
        try {
          const info = _dataImageInfo(b.src);
          if (!info) throw new Error("Unsupported image data");
          const size = _imageDisplayPx(info, b.width, b.height);
          const _isDecorative = b.decorative === true || b.alt === "";
          const _imgAlt = _isDecorative ? "" : b.alt || "Image";
          children.push(_P({ children: [new d.ImageRun({ data: info.bytes, transformation: size, altText: { title: _imgAlt, description: _imgAlt, name: (_imgAlt || "decorative").slice(0, 60) } })] }));
          placed = true;
        } catch (_) {
        }
      }
      if (!placed && b.decorative !== true) children.push(_P({ children: [new d.TextRun({ text: "[Image: " + (b.alt || "no description available") + "]", italics: true })] }));
      if (b.latex && typeof _latexToOmml === "function") {
        try {
          const omml = await _latexToOmml(b.latex);
          if (omml && d.ImportedXmlComponent && typeof d.ImportedXmlComponent.fromXmlString === "function") {
            children.push(_P({ children: [d.ImportedXmlComponent.fromXmlString(omml)] }));
            children.push(_P({ children: [new d.TextRun({ text: "Editable equation (AI-transcribed from the image above \u2014 verify before reuse).", italics: true, size: 16 })] }));
          }
        } catch (_) {
        }
      }
    }
  }
  const _brandSectionChrome = {};
  if (_officeBrand && !academic) {
    if ((_officeBrand.headerText || _officeBrand.logoDataUrl) && typeof d.Header === "function") {
      const _hdrRuns = [];
      if (_officeBrand.logoDataUrl && typeof _dataImageInfo === "function" && typeof d.ImageRun === "function") {
        try {
          const _logoInfo = _dataImageInfo(_officeBrand.logoDataUrl);
          if (_logoInfo && _logoInfo.bytes) {
            const _rawW = _logoInfo.width > 0 ? _logoInfo.width : 84;
            const _rawH = _logoInfo.height > 0 ? _logoInfo.height : 28;
            const _logoScale = Math.min(140 / Math.max(1, _rawW), 28 / Math.max(1, _rawH), 1);
            const _lw = Math.max(16, Math.round(_rawW * _logoScale));
            const _lh = Math.max(14, Math.round(_rawH * _logoScale));
            const _logoAlt = String(_officeBrand.name || "School logo").slice(0, 60);
            _hdrRuns.push(new d.ImageRun({
              data: _logoInfo.bytes,
              transformation: { width: _lw, height: _lh },
              altText: { title: _logoAlt, description: _logoAlt, name: _logoAlt }
            }));
            if (_officeBrand.headerText) _hdrRuns.push(new d.TextRun({ text: "   ", size: 18 }));
          }
        } catch (_) {
        }
      }
      if (_officeBrand.headerText) {
        _hdrRuns.push(new d.TextRun({ text: _officeBrand.headerText, bold: true, size: 18, color: _officeBrand.headingHex, ..._rtl ? { rightToLeft: true } : {} }));
      }
      if (_hdrRuns.length) {
        _brandSectionChrome.headers = {
          default: new d.Header({
            children: [_P({ children: _hdrRuns })]
          })
        };
      }
    }
    if (_officeBrand.footerText && typeof d.Footer === "function") {
      _brandSectionChrome.footers = {
        default: new d.Footer({
          children: [_P({
            children: [new d.TextRun({ text: _officeBrand.footerText, size: 16, color: "475569", ..._rtl ? { rightToLeft: true } : {} })]
          })]
        })
      };
    }
  }
  const _docOpts = {
    title: spec.title,
    creator: _officeBrand && _officeBrand.name ? _officeBrand.name + " (via AlloFlow)" : "AlloFlow",
    // The counter belongs to a list, independent of the paragraph's indentation.
    numbering: { config: (_olStarts.length ? _olStarts : [1]).map((start, i) => ({
      reference: "allo-ol-" + i,
      levels: [0, 1, 2, 3, 4].map((l) => ({
        level: l,
        start,
        format: d.LevelFormat.DECIMAL,
        text: "%" + (l + 1) + ".",
        alignment: d.AlignmentType.START
      }))
    })) },
    // Document default language (w:lang in docDefaults) — Word's Accessibility
    // Checker flags a .docx with no document language. Follows the CONTENT language
    // (spec.lang, read from the source <html lang>), not the UI language.
    styles: { default: { document: { run: { language: { value: _lang } } } } },
    sections: [{
      // Academic modes: 1-inch margins (1440 twips) — APA/MLA/Chicago standard.
      ...academic ? { properties: { page: { margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } } } : {},
      ..._brandSectionChrome,
      children: children.length ? children : [new d.Paragraph({ children: [new d.TextRun({ text: " " })] })]
    }]
  };
  if (spec.footnotes && Object.keys(spec.footnotes).length && typeof d.FootnoteReferenceRun === "function") {
    const _fn = {};
    for (const id of Object.keys(spec.footnotes)) {
      try {
        _fn[id] = { children: [_P({ children: runsTo(spec.footnotes[id]) })] };
      } catch (_) {
      }
    }
    if (Object.keys(_fn).length) _docOpts.footnotes = _fn;
  }
  if (academic) {
    const _acHead = { font: "Times New Roman", size: 24, bold: true, color: "000000" };
    _docOpts.styles = { default: {
      document: {
        // academic mode replaces the whole styles block, so re-carry the document
        // language (w:lang) here too — otherwise the academic path drops it.
        run: { font: "Times New Roman", size: 24, language: { value: _lang } },
        paragraph: { spacing: { line: 480, lineRule: d.LineRuleType && d.LineRuleType.AUTO || "auto" } }
      },
      heading1: { run: _acHead },
      heading2: { run: _acHead },
      heading3: { run: _acHead },
      heading4: { run: _acHead },
      heading5: { run: _acHead },
      heading6: { run: _acHead }
    } };
  }
  const docFile = new d.Document(_docOpts);
  return d.Packer.toBlob(docFile);
}
function _ensurePptxLib() {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (window.PptxGenJS) return Promise.resolve(window.PptxGenJS);
  if (document.getElementById("pptxlib-cdn")) {
    return new Promise((resolve) => {
      const t0 = Date.now();
      const t = setInterval(() => {
        if (window.PptxGenJS) {
          clearInterval(t);
          resolve(window.PptxGenJS);
        } else if (Date.now() - t0 > 15e3) {
          clearInterval(t);
          resolve(window.PptxGenJS || null);
        }
      }, 100);
    });
  }
  if (window._isDesktopBundledApp === true) return Promise.resolve(null);
  const urls = [
    "https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js",
    "https://unpkg.com/pptxgenjs@3.12.0/dist/pptxgen.bundle.js"
  ];
  const pptxSri = "sha384-Cck14aA9cifjYolcnjebXRfWGkz5ltHMBiG4px/j8GS+xQcb7OhNQWZYyWjQ+UwQ";
  return new Promise((resolve) => {
    const tryAt = (i) => {
      if (i >= urls.length) {
        resolve(null);
        return;
      }
      const s = document.createElement("script");
      s.id = "pptxlib-cdn";
      s.src = urls[i];
      s.integrity = pptxSri;
      s.crossOrigin = "anonymous";
      s.referrerPolicy = "no-referrer";
      s.async = true;
      s.onload = () => resolve(window.PptxGenJS || null);
      s.onerror = () => {
        try {
          s.remove();
        } catch (_) {
        }
        tryAt(i + 1);
      };
      document.head.appendChild(s);
    };
    tryAt(0);
  });
}
function _docxSpecToSlides(spec) {
  const slides = [];
  let cur = null;
  let breakPending = false;
  const runLanguage = (runs) => {
    const first = (runs || []).find((r) => r && String(r.text || "").trim());
    return first && first.lang ? { lang: first.lang } : {};
  };
  const MAX_LINES = 13;
  const runsText = (runs) => (runs || []).map((r) => r.br ? " " : r.img ? r.img.alt ? "[Image: " + r.img.alt + "]" : "" : r.text || "").join("").replace(/\s+/g, " ").trim();
  const extractRichRuns = (runs) => {
    if (!Array.isArray(runs) || !runs.length) return null;
    const hasFmt = runs.some((r) => r && (r.lang || r.bold || r.italic || r.underline || r.strike || r.sup || r.sub || r.highlight || r.code || r.link && /^https?:\/\/|^mailto:/i.test(String(r.link))));
    if (!hasFmt) return null;
    const out = [];
    for (const r of runs) {
      if (!r) continue;
      const t = r.br ? " " : r.img ? r.img.alt ? "[Image: " + r.img.alt + "]" : "" : String(r.text || "");
      if (!t) continue;
      const seg = { text: t };
      if (r.lang) seg.lang = r.lang;
      if (r.bold) seg.bold = true;
      if (r.italic) seg.italic = true;
      if (r.underline) seg.underline = true;
      if (r.strike) seg.strike = true;
      if (r.sup) seg.sup = true;
      if (r.sub) seg.sub = true;
      if (r.highlight) seg.highlight = true;
      if (r.code) seg.code = true;
      if (r.link && /^https?:\/\/|^mailto:/i.test(String(r.link))) seg.link = String(r.link);
      out.push(seg);
    }
    return out.length ? out : null;
  };
  const extractLinks = (runs) => {
    const out = [];
    for (const r of runs || []) {
      if (r && r.link && /^https?:\/\/|^mailto:/i.test(String(r.link))) {
        out.push({ text: String(r.text || r.link).trim(), url: String(r.link) });
      }
    }
    return out;
  };
  const noteFootnoteRefs = (runs) => {
    if (!cur || !spec || !spec.footnotes) return;
    for (const r of runs || []) {
      if (!r || r.footnoteId == null) continue;
      const fnEntry = spec.footnotes[r.footnoteId];
      if (!fnEntry) continue;
      const fnText = Array.isArray(fnEntry) ? runsText(fnEntry) : typeof fnEntry === "string" ? fnEntry : runsText(fnEntry.runs);
      if (!fnText) continue;
      if (!cur.notes) cur.notes = [];
      const line = "[" + r.footnoteId + "] " + fnText;
      if (!cur.notes.includes(line)) cur.notes.push(line);
    }
  };
  let baseTitle = "", titleLanguage = {};
  const newSlide = (title, continuation, language) => {
    if (!continuation) {
      baseTitle = String(title || spec.title || "Document").trim() || "Document";
      titleLanguage = language || {};
    }
    breakPending = false;
    cur = { title: continuation ? baseTitle + " (cont.)" : baseTitle, ...titleLanguage, items: [], lineEst: 0 };
    slides.push(cur);
  };
  const estimateLines = (text, width) => {
    const chars = Math.max(28, width || 78);
    return Math.max(1, String(text || "").split(/\n/).reduce((sum, line) => sum + Math.max(1, Math.ceil(line.length / chars)), 0));
  };
  const splitText = (text, maxChars) => {
    const value = String(text || "").trim();
    if (!value) return [];
    const chunks = [];
    let remaining = value;
    const limit = Math.max(120, maxChars || 650);
    while (remaining.length > limit) {
      let at = remaining.lastIndexOf(" ", limit);
      if (at < Math.floor(limit * 0.55)) at = remaining.indexOf(" ", limit);
      if (at < 1) at = limit;
      chunks.push(remaining.slice(0, at).trim());
      remaining = remaining.slice(at).trim();
    }
    if (remaining) chunks.push(remaining);
    return chunks;
  };
  const pushItem = (item, lines) => {
    const needed = Math.max(1, Math.min(MAX_LINES, lines || 1));
    if (!cur) newSlide(spec.title || "Document", false);
    else if (breakPending || cur.items.length && cur.lineEst + needed > MAX_LINES) newSlide(cur.title, true);
    cur.items.push(item);
    cur.lineEst += needed;
  };
  let logicalImages = 0, logicalTables = 0, logicalBullets = 0;
  for (const b of spec.blocks || []) {
    if (b.type === "heading") {
      const text = runsText(b.runs);
      if (!text) continue;
      if (b.level <= 2) newSlide(text, false, runLanguage(b.runs));
      else splitText(text, 420).forEach((part) => pushItem({ kind: "subhead", text: part, ...runLanguage(b.runs) }, Math.min(3, estimateLines(part, 70) + 1)));
    } else if (b.type === "paragraph") {
      if (b.codeBlock) {
        const codeRaw = (b.runs || []).map((r) => r.br ? "\n" : r.text || "").join("").replace(/^\n+|\n+$/g, "");
        if (codeRaw) {
          pushItem({ kind: "code", text: codeRaw }, Math.min(10, estimateLines(codeRaw, 72) + 1));
          noteFootnoteRefs(b.runs);
        }
        continue;
      }
      const text = runsText(b.runs);
      const links = extractLinks(b.runs);
      const parts = splitText(text, 650);
      const richRuns = parts.length === 1 ? extractRichRuns(b.runs) : null;
      parts.forEach((part, pi) => {
        pushItem({ kind: "text", text: part, ...runLanguage(b.runs), ...b.quote ? { quote: true } : {}, ...b.caption ? { caption: true } : {}, ...richRuns ? { richRuns } : {}, ...pi === 0 && links.length ? { links } : {} }, estimateLines(part, b.quote ? 68 : 76));
        if (pi === 0) noteFootnoteRefs(b.runs);
      });
    } else if (b.type === "list") {
      for (const item of b.items || []) {
        const text = runsText(item.runs);
        const links = extractLinks(item.runs);
        const parts = splitText(text, 480);
        const richRuns = parts.length === 1 ? extractRichRuns(item.runs) : null;
        const itemOrdered = (item.ordered !== void 0 ? item.ordered : b.ordered) === true;
        const numberStart = Number.isSafeInteger(item.numberStart) && item.numberStart >= 1 ? item.numberStart : void 0;
        parts.forEach((part, pi) => {
          pushItem({ kind: "bullet", text: part, ...runLanguage(item.runs), level: Math.min(item.level || 0, 4), ordered: itemOrdered, ...pi === 0 && numberStart !== void 0 ? { numberStart } : {}, ...richRuns ? { richRuns } : {}, ...pi === 0 && links.length ? { links } : {} }, estimateLines(part, 68 - Math.min(item.level || 0, 4) * 6));
          if (pi === 0) noteFootnoteRefs(item.runs);
          logicalBullets++;
        });
      }
    } else if (b.type === "table") {
      const rows = (b.rows || []).map((r) => ({ header: !!r.header, cells: (r.cells || []).map((c) => ({ text: runsText(c.runs), ...runLanguage(c.runs), header: !!c.header, scope: c.scope || "", colSpan: c.colSpan || 1, rowSpan: c.rowSpan || 1 })) }));
      if (!rows.length) continue;
      logicalTables++;
      const tableColumns = Math.max(1, ...rows.map((row) => row.cells.reduce((sum, c) => sum + Math.max(1, c.colSpan || 1), 0)));
      const tableCharsPerLine = Math.max(22, Math.floor(120 / tableColumns));
      const headerRows = [];
      while (headerRows.length < rows.length && rows[headerRows.length].header) headerRows.push(rows[headerRows.length]);
      const bodyRows = rows.slice(headerRows.length);
      const pages = [];
      let page = headerRows.slice(), lineCount = headerRows.reduce((sum, row) => sum + Math.max(1, ...row.cells.map((c) => estimateLines(c.text, tableCharsPerLine))), 0);
      let activeRowSpanLeft = 0;
      for (const row of bodyRows.length ? bodyRows : headerRows.length ? [] : rows) {
        const rowLines = Math.min(5, Math.max(1, ...row.cells.map((c) => estimateLines(c.text, tableCharsPerLine))));
        if (page.length > headerRows.length && activeRowSpanLeft === 0 && lineCount + rowLines > 11) {
          pages.push(page);
          page = headerRows.slice();
          lineCount = headerRows.length;
        }
        page.push(row);
        lineCount += rowLines;
        const maxSpan = row.cells.reduce((mx, c) => Math.max(mx, Math.max(1, c.rowSpan || 1)), 1);
        activeRowSpanLeft = Math.max(activeRowSpanLeft - 1, maxSpan - 1);
      }
      if (page.length) pages.push(page);
      pages.forEach((pageRows) => pushItem({ kind: "table", rows: pageRows, repeatHeader: headerRows.length }, Math.min(10, pageRows.reduce((sum, row) => sum + Math.max(1, ...row.cells.map((c) => estimateLines(c.text, tableCharsPerLine))), 0) + 1)));
    } else if (b.type === "image") {
      logicalImages++;
      pushItem({ kind: "image", src: b.src || null, alt: b.alt || "", decorative: b.decorative === true, width: b.width, height: b.height }, 8);
    } else if (b.type === "pagebreak") {
      if (cur && cur.items.length) breakPending = true;
    } else if (b.type === "hr") {
      if (cur && cur.items.length && !breakPending) pushItem({ kind: "hr" }, 1);
    }
  }
  const counts = { slides: slides.length, images: logicalImages, tables: logicalTables, bullets: logicalBullets, titled: slides.filter((slide) => !!slide.title).length };
  return { title: spec.title, lang: spec.lang, rtl: !!spec.rtl, slides, counts };
}
const _PPTX_THEMES = {
  classic: { label: "Classic Light", bg: "FFFFFF", title: "1F2937", body: "111827", tableHeadFill: "E5E7EB", tableBorder: "CBD5E1", font: "Arial" },
  midnight: { label: "Midnight", bg: "0F172A", title: "C7D2FE", body: "E2E8F0", tableHeadFill: "1E293B", tableBorder: "64748B", font: "Arial" },
  sunrise: { label: "Sunrise", bg: "FFF7ED", title: "7C2D12", body: "431407", tableHeadFill: "FFEDD5", tableBorder: "FDBA74", font: "Georgia" },
  forest: { label: "Forest", bg: "F0FDF4", title: "14532D", body: "052E16", tableHeadFill: "DCFCE7", tableBorder: "4ADE80", font: "Arial" },
  highcontrast: { label: "High Contrast", bg: "FFFFFF", title: "000000", body: "000000", tableHeadFill: "D4D4D4", tableBorder: "000000", font: "Arial" }
};
function _pptxHexLum(hex) {
  const h = String(hex || "").replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
  const f = (i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(0) + 0.7152 * f(2) + 0.0722 * f(4);
}
function _pptxContrast(a, b) {
  const la = _pptxHexLum(a), lb = _pptxHexLum(b);
  if (la == null || lb == null) return 0;
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
function _sanitizePptxTheme(raw) {
  const base = _PPTX_THEMES.classic;
  const t = { ...base, ...raw || {} };
  for (const k of ["bg", "title", "body", "tableHeadFill", "tableBorder"]) {
    t[k] = String(t[k] || base[k]).replace("#", "").toUpperCase();
    if (!/^[0-9A-F]{6}$/.test(t[k])) t[k] = base[k];
  }
  const snapTo = (c, against) => _pptxContrast(c, against) >= 4.5 ? c : _pptxContrast("000000", against) >= _pptxContrast("FFFFFF", against) ? "000000" : "FFFFFF";
  t.title = snapTo(t.title, t.bg);
  t.body = snapTo(t.body, t.bg);
  t.tableHeadText = snapTo(t.body, t.tableHeadFill);
  t.linkColor = _pptxContrast("0563C1", t.bg) >= 4.5 ? "0563C1" : _pptxContrast("93C5FD", t.bg) >= 4.5 ? "93C5FD" : snapTo("0563C1", t.bg);
  t.highlightBg = "FFF59D";
  t.highlightText = snapTo(t.body, t.highlightBg);
  t.font = typeof t.font === "string" && t.font.trim() ? t.font.trim().slice(0, 40) : "Arial";
  return t;
}
async function _buildPptxBlobFromSlides(deck, P, theme) {
  const _pptxBrand = typeof _resolveActiveBrandForOffice === "function" ? _resolveActiveBrandForOffice(deck && deck.brand) : null;
  const _effectiveTheme = theme || (_pptxBrand ? {
    bg: _pptxBrand.bgHex,
    title: _pptxBrand.headingHex,
    body: _pptxBrand.bodyHex,
    tableBorder: _pptxBrand.borderHex,
    font: _pptxBrand.font
  } : void 0);
  const th = _sanitizePptxTheme(_effectiveTheme);
  const p = new P();
  try {
    p.title = deck.title || "Accessible deck";
    p.subject = "Slide deck prepared with AlloFlow accessibility tools; not a certification of conformance";
    p.author = _pptxBrand && _pptxBrand.name ? _pptxBrand.name : "AlloFlow";
    p.company = _pptxBrand && _pptxBrand.name ? _pptxBrand.name : "AlloFlow";
  } catch (_) {
  }
  try {
    p.layout = "LAYOUT_16x9";
  } catch (_) {
  }
  const validLang = (raw) => {
    const tag = String(raw || "").trim().replace(/_/g, "-");
    return /^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/.test(tag) ? tag : "";
  };
  const docLang = validLang(deck.lang) || "en-US";
  const languageOptions = (raw) => {
    const lang = validLang(raw) || docLang;
    const rtlMode = lang === docLang ? !!deck.rtl : /^(?:ar|he|iw|fa|prs|ur|ps|sd|ug|yi|dv|ckb|syr)(?:-|$)/i.test(lang);
    return { lang, rtlMode, align: rtlMode ? "right" : "left" };
  };
  const defaults = languageOptions(docLang);
  try {
    p.lang = docLang;
    p.rtlMode = !!deck.rtl;
  } catch (_) {
  }
  const _pptxFooterLabel = _pptxBrand && (_pptxBrand.footerText || _pptxBrand.headerText || _pptxBrand.name) ? (deck.title || "Accessible deck") + " \xB7 " + (_pptxBrand.footerText || _pptxBrand.headerText || _pptxBrand.name) : deck.title || "Accessible deck";
  const _pptxLogoDataUrl = _pptxBrand && typeof _pptxBrand.logoDataUrl === "string" && /^data:image\/(?:png|jpe?g|gif|webp);base64,/i.test(_pptxBrand.logoDataUrl) ? _pptxBrand.logoDataUrl : null;
  let hasTitleMaster = false;
  try {
    if (typeof p.defineSlideMaster === "function") {
      const masterObjects = [
        { placeholder: { options: { name: "slideTitle", type: "title", x: _pptxLogoDataUrl && deck.rtl ? 1.95 : 0.5, y: 0.22, w: _pptxLogoDataUrl ? 7.55 : 8.65, h: 0.72, fontSize: 27, bold: true, color: th.title, fontFace: th.font, fit: "shrink", margin: 0.02, valign: "mid", ...defaults }, text: "" } },
        { line: { x: 0.5, y: 1.02, w: 9, h: 0, line: { color: th.tableBorder, pt: 1 } } },
        { text: { text: _pptxFooterLabel, options: { ...defaults, x: 0.5, y: 5.28, w: 7.7, h: 0.18, fontSize: 8, color: th.body, transparency: 28, margin: 0, fit: "shrink" } } },
        { slideNumber: { x: 9, y: 5.25, w: 0.45, h: 0.2, fontSize: 9, color: th.body, align: "right" } }
      ];
      if (_pptxLogoDataUrl) {
        masterObjects.splice(1, 0, {
          image: {
            data: _pptxLogoDataUrl.replace(/^data:/, ""),
            x: deck.rtl ? 0.5 : 8.15,
            y: 0.24,
            w: 1.35,
            h: 0.65,
            sizing: { type: "contain", w: 1.35, h: 0.65 }
          }
        });
      }
      p.defineSlideMaster({
        title: "ALLOFLOW_CONTENT",
        background: { color: th.bg },
        margin: [0.25, 0.5, 0.35, 0.5],
        objects: masterObjects
      });
      hasTitleMaster = true;
    }
  } catch (_) {
  }
  for (const s of deck.slides) {
    const slide = hasTitleMaster ? p.addSlide("ALLOFLOW_CONTENT") : p.addSlide();
    try {
      slide.background = { color: th.bg };
    } catch (_) {
    }
    let y = s.title ? 1.16 : 0.35;
    if (s.title) {
      slide.addText(s.title, hasTitleMaster ? { placeholder: "slideTitle", ...languageOptions(s.lang) } : { x: 0.5, y: 0.22, w: 9, h: 0.72, fontSize: 27, bold: true, color: th.title, fontFace: th.font, fit: "shrink", margin: 0.02, ...languageOptions(s.lang) });
    }
    let runs = [];
    const estimateRunLines = (run) => {
      const width = 78 - (run.kind === "bullet" ? Math.min(run.level || 0, 4) * 7 : 0);
      return Math.max(1, Math.ceil(String(run.text || "").length / Math.max(32, width))) + (run.kind === "subhead" ? 1 : 0);
    };
    const pushRichRuns = (targetArr, richRuns, baseOpts, isQuote) => {
      const lastIdx = richRuns.length - 1;
      richRuns.forEach((seg, idx) => {
        const segOpts = {
          lang: validLang(seg.lang) || baseOpts.lang,
          rtlMode: baseOpts.rtlMode,
          align: baseOpts.align,
          fontSize: baseOpts.fontSize,
          ...idx === 0 && baseOpts.bullet ? { bullet: baseOpts.bullet } : {},
          ...idx === 0 && baseOpts.hanging !== void 0 ? { hanging: baseOpts.hanging } : {},
          ...seg.bold || baseOpts.bold ? { bold: true } : {},
          ...seg.italic || isQuote ? { italic: true } : {},
          ...seg.underline || seg.link ? { underline: true } : {},
          ...seg.strike ? { strike: true } : {},
          ...seg.sup ? { superscript: true } : {},
          ...seg.sub ? { subscript: true } : {},
          ...seg.highlight ? { highlight: th.highlightBg } : {},
          ...seg.code ? { fontFace: "Courier New" } : {},
          ...seg.link ? { hyperlink: { url: seg.link }, color: seg.highlight ? th.highlightText : th.linkColor } : seg.highlight ? { color: th.highlightText } : isQuote ? { color: th.title } : {},
          breakLine: idx === lastIdx,
          ...idx === lastIdx && baseOpts.paraSpaceAfterPt ? { paraSpaceAfterPt: baseOpts.paraSpaceAfterPt } : {}
        };
        targetArr.push({ text: seg.text, options: segOpts });
      });
    };
    const flushText = () => {
      if (!runs.length) return;
      const lineCount = runs.reduce((sum, run) => sum + estimateRunLines(run), 0);
      const available = Math.max(0.45, 5.12 - y);
      const h = Math.min(available, Math.max(0.55, lineCount * 0.27 + 0.12));
      const textRunsPayload = [];
      for (const r of runs) {
        const bulletIndent = 16 + Math.min(r.level || 0, 4) * 14;
        const bulletSpec = r.kind === "bullet" ? r.ordered ? { type: "number", numberType: "arabicPeriod", ...Number.isSafeInteger(r.numberStart) && r.numberStart >= 1 ? { numberStartAt: r.numberStart } : {}, indent: bulletIndent } : { indent: bulletIndent } : void 0;
        const baseOpts = { ...languageOptions(r.lang), bullet: bulletSpec, hanging: r.kind === "bullet" ? 4 : void 0, bold: r.kind === "subhead", ...r.caption ? { italic: true } : {}, fontSize: r.kind === "subhead" ? 19 : r.caption ? 12.5 : 15.5, breakLine: true, paraSpaceAfterPt: r.kind === "subhead" ? 5 : r.caption ? 4 : 3 };
        if (Array.isArray(r.richRuns) && r.richRuns.length) {
          pushRichRuns(textRunsPayload, r.richRuns, baseOpts, !!r.caption);
        } else if (Array.isArray(r.links) && r.links.length === 1 && r.links[0].text === r.text) {
          textRunsPayload.push({ text: r.text, options: Object.assign({}, baseOpts, { hyperlink: { url: r.links[0].url } }) });
        } else {
          textRunsPayload.push({ text: r.text, options: baseOpts });
          if (Array.isArray(r.links) && r.links.length) {
            for (const lk of r.links) {
              textRunsPayload.push({ text: lk.text + " (" + lk.url + ")", options: { ...languageOptions(r.lang), fontSize: 12.5, breakLine: true, hyperlink: { url: lk.url }, color: th.linkColor, underline: true } });
            }
          }
        }
      }
      slide.addText(
        textRunsPayload,
        { x: 0.55, y, w: 8.9, h, valign: "top", color: th.body, fontFace: th.font, fit: "shrink", margin: 0.04, breakLine: false, ...defaults }
      );
      y += h + 0.08;
      runs = [];
    };
    for (const it of s.items) {
      if (it.kind === "text" && !it.quote || it.kind === "bullet" || it.kind === "subhead") {
        runs.push(it);
        continue;
      }
      flushText();
      if (it.kind === "text" && it.quote) {
        const qLines = estimateRunLines(it);
        const qAvail = Math.max(0.45, 5.12 - y);
        const qH = Math.min(qAvail, Math.max(0.5, qLines * 0.27 + 0.14));
        if (typeof slide.addShape === "function" && p.ShapeType && p.ShapeType.rect) {
          try {
            slide.addShape(p.ShapeType.rect, { x: deck.rtl ? 9.39 : 0.55, y, w: 0.06, h: qH, fill: { color: th.title }, line: { color: th.title, width: 0 } });
          } catch (_) {
          }
        }
        const quotePayload = [];
        const qOpts = { ...languageOptions(it.lang), italic: true, fontSize: 15, color: th.title, breakLine: true, paraSpaceAfterPt: 4 };
        if (Array.isArray(it.richRuns) && it.richRuns.length) {
          pushRichRuns(quotePayload, it.richRuns, qOpts, true);
        } else if (Array.isArray(it.links) && it.links.length === 1 && it.links[0].text === it.text) {
          quotePayload.push({ text: it.text, options: Object.assign({}, qOpts, { hyperlink: { url: it.links[0].url } }) });
        } else {
          quotePayload.push({ text: it.text, options: qOpts });
          if (Array.isArray(it.links) && it.links.length) {
            for (const lk of it.links) {
              quotePayload.push({ text: lk.text + " (" + lk.url + ")", options: { ...languageOptions(it.lang), fontSize: 12.5, italic: true, breakLine: true, hyperlink: { url: lk.url }, color: th.linkColor, underline: true } });
            }
          }
        }
        slide.addText(
          quotePayload,
          { x: deck.rtl ? 0.55 : 0.72, y, w: 8.62, h: qH, valign: "top", color: th.title, fontFace: th.font, fit: "shrink", margin: 0.04, breakLine: false, ...languageOptions(it.lang) }
        );
        y += qH + 0.1;
      } else if (it.kind === "code") {
        const cLines = Math.max(1, String(it.text || "").split(/\n/).reduce((sum, ln) => sum + Math.max(1, Math.ceil(ln.length / 72)), 0));
        const cAvail = Math.max(0.55, 5.12 - y);
        const cH = Math.min(cAvail, Math.max(0.55, cLines * 0.24 + 0.18));
        slide.addText(
          String(it.text || ""),
          { x: 0.55, y, w: 8.9, h: cH, valign: "top", fontFace: "Courier New", fontSize: 12.5, color: th.body, fill: { color: th.tableHeadFill }, line: { color: th.tableBorder, width: 0.75 }, margin: 0.08, fit: "shrink", lang: docLang, align: "left", rtlMode: false }
        );
        y += cH + 0.12;
      } else if (it.kind === "hr") {
        if (typeof slide.addShape === "function" && p.ShapeType && p.ShapeType.line) {
          try {
            slide.addShape(p.ShapeType.line, { x: 0.55, y: y + 0.08, w: 8.9, h: 0, line: { color: th.tableBorder, width: 1 } });
          } catch (_) {
          }
        }
        y += 0.2;
      } else if (it.kind === "table" && it.rows.length) {
        const tableRows = it.rows.map((r) => r.cells.map((c) => {
          const text = typeof c === "string" ? c : c && c.text || "";
          const colSpan = c && c.colSpan || 1, rowSpan = c && c.rowSpan || 1;
          return { text, options: { ...r.header || c && c.header ? { bold: true, fill: th.tableHeadFill, color: th.tableHeadText } : {}, ...colSpan > 1 ? { colspan: colSpan } : {}, ...rowSpan > 1 ? { rowspan: rowSpan } : {}, margin: 0.035, valign: "middle", ...languageOptions(c && c.lang) } };
        }));
        const columnCount = Math.max(1, ...it.rows.map((row) => row.cells.reduce((sum, c) => sum + Math.max(1, c && c.colSpan || 1), 0)));
        const fontSize = Math.max(9, Math.min(12, 13 - Math.max(0, columnCount - 3) * 0.6));
        const hasFirstRow = Boolean(it.rows[0] && (it.rows[0].header || Array.isArray(it.rows[0].cells) && it.rows[0].cells.every((c) => c && c.header)));
        const hasFirstCol = it.rows.some((row) => Array.isArray(row.cells) && row.cells[0] && (row.cells[0].scope === "row" || !row.header && row.cells[0].header));
        slide.addTable(tableRows, {
          ...defaults,
          x: 0.55,
          y,
          w: 8.9,
          fontSize,
          border: { type: "solid", color: th.tableBorder, pt: 0.6 },
          color: th.body,
          fontFace: th.font,
          margin: 0.035,
          autoPage: false,
          firstRow: hasFirstRow,
          firstCol: hasFirstCol
        });
        const rowLines = it.rows.reduce((sum, row) => sum + Math.max(1, ...row.cells.map((cell) => Math.ceil(String(cell && cell.text || cell || "").length / Math.max(16, Math.floor(68 / columnCount))))), 0);
        y += Math.min(3.9, Math.max(0.55, rowLines * 0.28)) + 0.15;
      } else if (it.kind === "image") {
        let placed = false;
        const isDeco = it.decorative === true;
        const boxH = Math.max(1.2, Math.min(3.75, 5.1 - y));
        if (it.src && /^data:image\//.test(it.src)) {
          try {
            const data = it.src.replace(/^data:/, "");
            slide.addImage({ data, x: 0.6, y, w: 8.8, h: boxH, sizing: { type: "contain", x: 0.6, y, w: 8.8, h: boxH }, altText: isDeco ? "" : it.alt || "Image" });
            y += boxH + 0.12;
            placed = true;
          } catch (_) {
          }
        }
        if (!placed && !isDeco) {
          slide.addText("[Image: " + (it.alt || "no description available") + "]", { x: 0.55, y, w: 8.9, h: 0.55, italic: true, fontSize: 13.5, color: th.body, fit: "shrink", margin: 0.04, ...defaults });
          y += 0.62;
        }
      }
    }
    flushText();
    if (Array.isArray(s.notes) && s.notes.length && typeof slide.addNotes === "function") {
      slide.addNotes(s.notes.join("\n"));
    }
  }
  return p.write({ outputType: "blob" });
}
const _ALLO_TEACHER_ONLY_SEL = ".teacher-view, [data-allo-teacher-only], [data-teacher-only], .teacher-only, .answer-key, .alloflow-teacher-copy-banner, .alloflow-cs-answer-key, .alloflow-glossary-worksheet-key, .alloflow-venn-completed-reference, .alloflow-math-solution, .alloflow-fluency-key, .alloflow-teacher-plan, .alloflow-teacher-annotations, .alloflow-teacher-annotations-by-resource, .alloflow-quiz-feedback, .alloflow-quiz-explanation-reveal, .alloflow-qa-reveal, .memory-aid-coach-hint, .alloflow-dbq-thesis-starter, .alloflow-math-reveal-all, .alloflow-glossary-reveal-all, .alloflow-gm-check-btn, .alloflow-gm-feedback, .alloflow-match-check-btn, .alloflow-match-feedback, .alloflow-teacher-notes, .alloflow-rubric-key, .alloflow-model-answer, .alloflow-sample-response, .alloflow-scoring-guide, #alloflow-interactive-object-profile, [data-teacher-note], [data-answer-key]";
function _alloLinearizeSpeechMath(mathEl) {
  if (!mathEl) return "";
  const cleanSp = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
  const explicit = cleanSp(mathEl.getAttribute && (mathEl.getAttribute("aria-label") || mathEl.getAttribute("alttext")) || "");
  if (explicit) return explicit;
  const mathAtom = (s) => /^[A-Za-z0-9.]+$/.test(s) ? s : "(" + s + ")";
  const mathBase = (s) => /^[A-Za-z0-9.]+$/.test(s) || Array.from(s).length === 1 ? s : "(" + s + ")";
  const mathScript = (s) => /^-?[A-Za-z0-9]+$/.test(s) ? s : "(" + s + ")";
  const OVER_ACCENT = { "\xAF": "bar", "\u203E": "bar", "\u02C9": "bar", "_": "bar", "^": "hat", "\u02C6": "hat", "~": "tilde", "\u02DC": "tilde", "\u2192": "vec", "\u20D7": "vec", "\u02D9": "dot", "\xA8": "ddot" };
  const walkMath = (node, depth = 0) => {
    if (!node || depth > 64) return "";
    if (node.nodeType === 3) return String(node.nodeValue || node.textContent || "");
    if (node.nodeType !== 1) return "";
    const nextDepth = depth + 1;
    const t = String(node.tagName || "").toLowerCase();
    if (t === "annotation" || t === "annotation-xml") return "";
    if (t === "mspace") return " ";
    const ch = Array.from(node.children || []);
    if (t === "mfrac" && ch.length >= 2) {
      const num = cleanSp(walkMath(ch[0], nextDepth));
      const den = cleanSp(walkMath(ch[1], nextDepth));
      return num || den ? "(" + num + ")/(" + den + ")" : "";
    }
    if (t === "msup" && ch.length >= 2) {
      const b = cleanSp(walkMath(ch[0], nextDepth));
      const e = cleanSp(walkMath(ch[1], nextDepth));
      return b ? mathAtom(b) + "^" + mathScript(e) : e;
    }
    if (t === "msub" && ch.length >= 2) {
      const b = cleanSp(walkMath(ch[0], nextDepth));
      const s = cleanSp(walkMath(ch[1], nextDepth));
      return b ? mathAtom(b) + "_" + mathScript(s) : s;
    }
    if (t === "msubsup" && ch.length >= 3) {
      const b = cleanSp(walkMath(ch[0], nextDepth));
      const s = cleanSp(walkMath(ch[1], nextDepth));
      const e = cleanSp(walkMath(ch[2], nextDepth));
      return b ? mathAtom(b) + "_" + mathScript(s) + "^" + mathScript(e) : "";
    }
    if (t === "munderover" && ch.length >= 3) {
      const b = cleanSp(walkMath(ch[0], nextDepth));
      const u = cleanSp(walkMath(ch[1], nextDepth));
      const o = cleanSp(walkMath(ch[2], nextDepth));
      return b ? mathBase(b) + (u ? "_" + mathScript(u) : "") + (o ? "^" + mathScript(o) : "") : cleanSp(u + " " + o);
    }
    if (t === "munder" && ch.length >= 2) {
      const b = cleanSp(walkMath(ch[0], nextDepth));
      const u = cleanSp(walkMath(ch[1], nextDepth));
      return b && u ? mathBase(b) + "_" + mathScript(u) : b || u;
    }
    if (t === "mover" && ch.length >= 2) {
      const b = cleanSp(walkMath(ch[0], nextDepth));
      const o = cleanSp(walkMath(ch[1], nextDepth));
      if (b && Object.prototype.hasOwnProperty.call(OVER_ACCENT, o)) return OVER_ACCENT[o] + "(" + b + ")";
      return b && o ? mathBase(b) + "^" + mathScript(o) : b || o;
    }
    if (t === "mtable") {
      const rows = ch.map((row) => {
        const rt = String(row.tagName || "").toLowerCase();
        if (rt === "mtr" || rt === "mlabeledtr") {
          const cells = Array.from(row.children || []).map((c) => cleanSp(walkMath(c, nextDepth))).filter(Boolean);
          return cells.join(", ");
        }
        return cleanSp(walkMath(row, nextDepth));
      }).filter(Boolean);
      return rows.length ? "[" + rows.join("; ") + "]" : "";
    }
    if (t === "mfenced") {
      const open = node.getAttribute("open") != null ? node.getAttribute("open") : "(";
      const close = node.getAttribute("close") != null ? node.getAttribute("close") : ")";
      const seps = Array.from(String(node.getAttribute("separators") != null ? node.getAttribute("separators") : ",").replace(/\s+/g, ""));
      const parts = ch.map((c) => cleanSp(walkMath(c, nextDepth)));
      let out = "";
      for (let i = 0; i < parts.length; i++) {
        if (i > 0) {
          const sep = seps.length ? seps[Math.min(i - 1, seps.length - 1)] : "";
          out += sep ? sep + " " : " ";
        }
        out += parts[i];
      }
      return open + out + close;
    }
    if (t === "msqrt") {
      const inner = cleanSp(Array.from(node.childNodes || []).map((child) => walkMath(child, nextDepth)).join(""));
      return inner ? "sqrt(" + inner + ")" : "";
    }
    if (t === "mroot" && ch.length >= 2) {
      const b = cleanSp(walkMath(ch[0], nextDepth));
      const idx = cleanSp(walkMath(ch[1], nextDepth));
      return b && idx ? "root(" + idx + ", " + b + ")" : b;
    }
    if (t === "mphantom") return "";
    if (t === "menclose") {
      const notation = String(node.getAttribute && node.getAttribute("notation") || "").toLowerCase();
      const inner = cleanSp(Array.from(node.childNodes || []).map((child) => walkMath(child, nextDepth)).join(""));
      return notation.includes("radical") && inner ? "sqrt(" + inner + ")" : inner;
    }
    if (t === "mmultiscripts" && ch.length >= 1) {
      const base = cleanSp(walkMath(ch[0], nextDepth));
      const preIdx = ch.findIndex((c, idx) => idx > 0 && String(c.tagName || "").toLowerCase() === "mprescripts");
      const readPair = (a, b) => {
        const sub = a && String(a.tagName || "").toLowerCase() !== "none" ? cleanSp(walkMath(a, nextDepth)) : "";
        const sup = b && String(b.tagName || "").toLowerCase() !== "none" ? cleanSp(walkMath(b, nextDepth)) : "";
        return (sub ? "_" + mathScript(sub) : "") + (sup ? "^" + mathScript(sup) : "");
      };
      const preStr = preIdx !== -1 ? readPair(ch[preIdx + 1], ch[preIdx + 2]) : "";
      const postSlice = preIdx === -1 ? ch.slice(1) : ch.slice(1, preIdx);
      const postStr = postSlice.length ? readPair(postSlice[0], postSlice[1]) : "";
      return preStr + mathAtom(base) + postStr;
    }
    return Array.from(node.childNodes || []).map((child) => walkMath(child, nextDepth)).join("");
  };
  return cleanSp(walkMath(mathEl, 0)) || cleanSp(mathEl.getAttribute && mathEl.getAttribute("data-allo-latex") || "");
}
function _replaceAccessibleMathAndSvgForSpeech(root, opts) {
  if (!root || !root.querySelectorAll) return;
  const doc = opts && opts.doc || root.ownerDocument || (typeof document !== "undefined" ? document : null);
  if (!doc) return;
  const includeTeacherOnly = !!(opts && opts.includeTeacherOnly);
  const preserveLanguageNodes = !!(opts && opts.preserveLanguageNodes);
  if (!includeTeacherOnly) {
    root.querySelectorAll(_ALLO_TEACHER_ONLY_SEL).forEach((el) => {
      try {
        el.remove();
      } catch (_) {
      }
    });
  }
  const makeSpokenNode = (sourceEl, labelText) => {
    const clean = String(labelText || "").replace(/\s+/g, " ").trim();
    if (!clean) return doc.createTextNode("");
    if (preserveLanguageNodes) {
      const span = doc.createElement("span");
      span.setAttribute("data-allo-spoken-media", "1");
      const lang = sourceEl && sourceEl.getAttribute && (sourceEl.getAttribute("lang") || sourceEl.getAttribute("xml:lang"));
      if (lang) span.setAttribute("lang", lang);
      span.textContent = " " + clean + " ";
      return span;
    }
    return doc.createTextNode(" " + clean + " ");
  };
  root.querySelectorAll("math").forEach((mathEl) => {
    try {
      if (mathEl.closest && mathEl.closest('[hidden], [aria-hidden="true"]')) {
        mathEl.remove();
        return;
      }
      const readable = _alloLinearizeSpeechMath(mathEl);
      mathEl.replaceWith(makeSpokenNode(mathEl, readable));
    } catch (_) {
    }
  });
  root.querySelectorAll("svg").forEach((svgEl) => {
    try {
      if (svgEl.closest && svgEl.closest(".alloflow-inline-chart")) {
        svgEl.remove();
        return;
      }
      if (svgEl.getAttribute("aria-hidden") === "true" || svgEl.getAttribute("role") === "presentation" || svgEl.getAttribute("role") === "none" || svgEl.closest && svgEl.closest('[hidden], [aria-hidden="true"]')) {
        svgEl.remove();
        return;
      }
      const label = String(
        svgEl.getAttribute("aria-label") || Array.from(svgEl.querySelectorAll("title, desc")).map((n) => (n.textContent || "").trim()).filter(Boolean).join(". ")
      ).replace(/\s+/g, " ").trim();
      if (label) svgEl.replaceWith(makeSpokenNode(svgEl, label));
      else svgEl.remove();
    } catch (_) {
    }
  });
}
function _alloCollectTableHeaderContext(tableEl) {
  const rows = Array.from(tableEl.querySelectorAll("tr")).filter((tr) => !tr.closest || tr.closest("table") === tableEl);
  const idMap = /* @__PURE__ */ new Map();
  tableEl.querySelectorAll("th[id], td[id]").forEach((cell) => {
    if (cell.closest && cell.closest("table") !== tableEl) return;
    const id = String(cell.getAttribute("id") || "").trim();
    if (id && !idMap.has(id)) idMap.set(id, cell);
  });
  const busy = [];
  const colHeaders = [];
  const rowHeaders = [];
  const placements = [];
  let cols = 0;
  let inLeadingHeaderRows = true;
  for (let ri = 0; ri < rows.length; ri++) {
    const tr = rows[ri];
    const directCells = Array.from(tr.children || []).filter((c) => {
      const t = String(c.tagName || "").toLowerCase();
      return t === "td" || t === "th";
    });
    const inThead = Boolean(tr.parentElement && String(tr.parentElement.tagName || "").toLowerCase() === "thead");
    const allTh = directCells.length > 0 && directCells.every((c) => String(c.tagName || "").toLowerCase() === "th");
    if (!inThead && !allTh) inLeadingHeaderRows = false;
    let col = 0;
    const rowEntries = [];
    for (let ci = 0; ci < directCells.length; ci++) {
      const cell = directCells[ci];
      while (busy[ri] && busy[ri][col]) col++;
      const colSpan = Math.min(100, Math.max(1, parseInt(cell.getAttribute && cell.getAttribute("colspan"), 10) || 1));
      const rowSpan = Math.min(100, Math.max(1, parseInt(cell.getAttribute && cell.getAttribute("rowspan"), 10) || 1));
      for (let r = ri; r < ri + rowSpan; r++) {
        busy[r] = busy[r] || [];
        for (let k = col; k < col + colSpan; k++) busy[r][k] = true;
      }
      const isTh = String(cell.tagName || "").toLowerCase() === "th";
      const scope = String(cell.getAttribute && cell.getAttribute("scope") || "").trim().toLowerCase();
      const isExplicitRowHeader = isTh && (scope === "row" || scope === "rowgroup");
      const isExplicitColHeader = isTh && (scope === "col" || scope === "colgroup");
      const isColHeader = isExplicitColHeader || isTh && !isExplicitRowHeader && (inThead || allTh && inLeadingHeaderRows || allTh && colSpan > 1);
      const isRowHeader = isExplicitRowHeader || isTh && !isColHeader;
      if (isColHeader) {
        for (let k = col; k < col + colSpan; k++) {
          colHeaders[k] = colHeaders[k] || [];
          if (!colHeaders[k].includes(cell)) colHeaders[k].push(cell);
        }
      }
      if (isRowHeader) {
        for (let r = ri; r < ri + rowSpan; r++) {
          rowHeaders[r] = rowHeaders[r] || [];
          if (!rowHeaders[r].includes(cell)) rowHeaders[r].push(cell);
        }
      }
      rowEntries.push({ cell, ri, col, colSpan, rowSpan, isColHeader, isRowHeader });
      col += colSpan;
    }
    if (col > cols) cols = col;
    if (busy[ri] && busy[ri].length > cols) cols = busy[ri].length;
    placements.push(rowEntries);
  }
  const rowInfo = /* @__PURE__ */ new Map();
  const dedupeHeaders = (list, selfCell) => {
    const out = [];
    const seen = /* @__PURE__ */ new Set();
    for (const h of list) {
      if (!h || h === selfCell || seen.has(h)) continue;
      const txt = String(h.textContent || "").replace(/\s+/g, " ").trim();
      if (!txt) continue;
      seen.add(h);
      out.push(h);
      if (out.length >= 4) break;
    }
    return out;
  };
  for (let ri = 0; ri < rows.length; ri++) {
    const entries = placements[ri];
    const isHeaderOnlyRow = entries.length > 0 && entries.every((e) => e.isColHeader);
    const cellHeaders = /* @__PURE__ */ new Map();
    for (const e of entries) {
      const explicitIds = String(e.cell.getAttribute && e.cell.getAttribute("headers") || "").trim().split(/\s+/).filter(Boolean);
      let headers = [];
      if (explicitIds.length) {
        for (const id of explicitIds) {
          const ref = idMap.get(id);
          if (ref) headers.push(ref);
        }
      } else if (!isHeaderOnlyRow) {
        const rList = e.isRowHeader ? [] : rowHeaders[ri] || [];
        const cList = [];
        for (let k = e.col; k < e.col + e.colSpan; k++) {
          for (const ch of colHeaders[k] || []) cList.push(ch);
        }
        headers = [...rList, ...cList];
      }
      cellHeaders.set(e.cell, dedupeHeaders(headers, e.cell));
    }
    rowInfo.set(rows[ri], { isHeaderOnlyRow, cellHeaders });
  }
  return { rows, cols, rowInfo };
}
function _audioReadyText(html, narrationOptions) {
  const options = narrationOptions || {};
  const Parser = typeof DOMParser === "function" ? DOMParser : typeof window !== "undefined" && typeof window.DOMParser === "function" ? window.DOMParser : null;
  if (!Parser) return options.languageRuns ? [] : "";
  const doc = new Parser().parseFromString(html || "", "text/html");
  const root = doc.body || doc.documentElement;
  if (!root) return options.languageRuns ? [] : "";
  let _preamble = "";
  let preambleRuns = [];
  const _noteParts = [];
  root.querySelectorAll("[data-allo-translation-note], [data-allo-plain-note]").forEach((_note) => {
    if (_note.hasAttribute("hidden") || _note.getAttribute("aria-hidden") === "true" || _note.style && (_note.style.display === "none" || _note.style.visibility === "hidden") || _note.closest && _note.closest('[hidden], [aria-hidden="true"]')) return;
    const _clone = _note.cloneNode(true);
    if (_clone.querySelectorAll) {
      _clone.querySelectorAll('script, style, button, input, select, textarea, [hidden], [aria-hidden="true"]').forEach((el) => el.remove());
      _clone.querySelectorAll("[style]").forEach((el) => {
        if (el.style.display === "none" || el.style.visibility === "hidden") el.remove();
      });
      if (!options.includeTeacherOnly) {
        _clone.querySelectorAll(_ALLO_TEACHER_ONLY_SEL).forEach((el) => el.remove());
      }
    }
    const _nt = (_clone.textContent || "").replace(/\s+/g, " ").trim();
    if (_nt) {
      const _punct = /[.!?]$/.test(_nt) ? " " : ". ";
      _noteParts.push(_nt + _punct);
      if (options.languageRuns) {
        const _noteLang = _narrationLanguageOf(_note, options.language);
        preambleRuns.push(..._narrationTextRuns(_clone, _noteLang), { text: _punct, language: _noteLang });
      }
    }
  });
  _preamble = _noteParts.join("");
  _narrationPrepareDocument(doc, options);
  root.querySelectorAll("[data-allo-translation-note], [data-allo-plain-note], details.allo-chart-data > summary, details.allo-image-desc > summary").forEach((el) => el.remove());
  if (!options.languageRuns) {
    root.querySelectorAll("details em, figcaption em").forEach((el) => {
      if (/verify|AI-estimated|AI-generated|Transcribed from the image/i.test(el.textContent || "")) el.remove();
    });
  }
  const imageText = (node, caption, alt) => {
    if (!options.languageRuns) return doc.createTextNode((caption ? caption.textContent.trim() : alt) ? "Image: " + (caption ? caption.textContent.trim() : alt) + ". " : "");
    const span = doc.createElement("span");
    span.lang = _narrationLanguageOf(caption || node, options.language);
    if (caption) {
      const clone = caption.cloneNode(true);
      span.append(...Array.from(clone.childNodes));
    } else span.textContent = alt;
    if (span.textContent.trim()) span.append(doc.createTextNode(". "));
    return span;
  };
  root.querySelectorAll("figure").forEach((fig) => {
    const img = fig.querySelector("img");
    const cap = fig.querySelector("figcaption");
    if (fig.hasAttribute("data-img-placeholder") || fig.hasAttribute("data-img-idx") && !img) {
      const d = cap && cap.textContent.trim() || "";
      fig.replaceWith(options.languageRuns ? imageText(fig, cap, d) : doc.createTextNode(d ? "Image: " + d + ". " : ""));
      return;
    }
    if (img) {
      const alt = (img.getAttribute("alt") || "").trim();
      const role = img.getAttribute("role");
      const isPres = role === "presentation" || role === "none" || img.getAttribute("aria-hidden") === "true";
      const capText = cap ? cap.textContent.trim() : "";
      if (options.languageRuns) {
        if (capText && alt && alt.replace(/\s+/g, " ").toLowerCase() === capText.replace(/\s+/g, " ").toLowerCase()) {
          img.remove();
        }
        return;
      }
      const cleanAlt = isPres ? "" : alt;
      const say = capText && cleanAlt && cleanAlt.replace(/\s+/g, " ").toLowerCase() !== capText.replace(/\s+/g, " ").toLowerCase() ? capText + ". " + cleanAlt : capText || cleanAlt;
      const replacement = doc.createTextNode(say ? "Image: " + say + ". " : "");
      if (cap) cap.remove();
      img.replaceWith(replacement);
    }
  });
  root.querySelectorAll("img").forEach((img) => {
    const role = img.getAttribute("role");
    const isPres = role === "presentation" || role === "none" || img.getAttribute("aria-hidden") === "true";
    const alt = isPres ? "" : (img.getAttribute("alt") || "").trim();
    img.replaceWith(options.languageRuns ? imageText(img, null, alt) : doc.createTextNode(alt ? "Image: " + alt + ". " : ""));
  });
  _alloPrefixPlainListNumbers(root);
  if (options.repeatTableHeaders || options.announceTableHeaders) {
    root.querySelectorAll("table").forEach((table) => {
      const ctx = _alloCollectTableHeaderContext(table);
      const pendingInsertions = [];
      ctx.rows.forEach((tr) => {
        const info = ctx.rowInfo.get(tr);
        if (!info || info.isHeaderOnlyRow) return;
        const cells = Array.from(tr.children || []).filter((c) => {
          const t = String(c.tagName || "").toLowerCase();
          return t === "td" || t === "th";
        });
        cells.forEach((cell) => {
          const hdrs = info.cellHeaders.get(cell) || [];
          if (!hdrs.length || !(cell.textContent || "").trim()) return;
          const frag = doc.createDocumentFragment();
          hdrs.forEach((h, hIdx) => {
            if (hIdx > 0) frag.appendChild(doc.createTextNode(", "));
            if (options.languageRuns) {
              const span = doc.createElement("span");
              span.lang = _narrationLanguageOf(h, options.language);
              span.append(...Array.from(h.cloneNode(true).childNodes));
              frag.appendChild(span);
            } else {
              frag.appendChild(doc.createTextNode((h.textContent || "").replace(/\s+/g, " ").trim()));
            }
          });
          frag.appendChild(doc.createTextNode(": "));
          pendingInsertions.push({ cell, frag });
        });
      });
      pendingInsertions.forEach(({ cell, frag }) => {
        cell.insertBefore(frag, cell.firstChild);
      });
    });
  }
  root.querySelectorAll("p, h1, h2, h3, h4, h5, h6, li, blockquote, pre, dd, dt, tr, caption, figcaption, summary, .alloflow-cs-strip, .alloflow-tl-strip").forEach((el) => {
    el.appendChild(doc.createTextNode(". "));
  });
  root.querySelectorAll("tr").forEach((tr) => {
    const cells = Array.from(tr.children || []).filter((c) => {
      const t = String(c.tagName || "").toLowerCase();
      return t === "td" || t === "th";
    });
    cells.forEach((cell, idx) => {
      if (idx < cells.length - 1) {
        const trimmed = (cell.textContent || "").trim();
        if (trimmed) cell.appendChild(doc.createTextNode(/[.,;:!?]$/.test(trimmed) ? " " : ", "));
      }
    });
  });
  if (options.languageRuns) return _narrationMergeRuns([...preambleRuns, ..._narrationTextRuns(root, options.language)], true);
  return _preamble + (root.textContent || "").replace(/\s+/g, " ").replace(/\s+([.,;:!?])/g, "$1").replace(/([.!?])\s*\.+/g, "$1").replace(/\.{2,}/g, ".").trim();
}
const _DOC_MODE_CSS_BASE = '.prose,main{font-family:"Times New Roman",Times,Georgia,serif;font-size:12pt;line-height:2}.allo-references>.allo-ref-entry,.allo-references li,.allo-footnotes li{padding-left:2.5em;text-indent:-2.5em}.allo-references{margin-top:2em}.allo-footnotes{margin-top:2em}.allo-footnotes hr{border:none;border-top:1px solid #000;width:30%;margin:1em 0}.allo-fn-ref{font-size:0.7em;vertical-align:super;line-height:0}';
const DOC_MODES = {
  standard: { id: "standard", label: "Standard", icon: "\u{1F4C4}", blurb: "Default document formatting \u2014 all blocks, no citation style applied.", academic: false, css: "" },
  apa: { id: "apa", label: "APA 7", icon: "\u{1F393}", blurb: "APA 7th edition: Times New Roman 12pt, double-spaced, centered bold title, hanging-indent References.", academic: true, refHeading: "References", citation: "(Author, Year)", css: _DOC_MODE_CSS_BASE + "main h1{text-align:center;font-weight:bold}main h2{font-weight:bold}" },
  mla: { id: "mla", label: "MLA 9", icon: "\u{1F4DD}", blurb: "MLA 9th edition: Times New Roman 12pt, double-spaced, centered Works Cited heading, hanging indent.", academic: true, refHeading: "Works Cited", citation: "(Author 12)", css: _DOC_MODE_CSS_BASE + "main h1{text-align:center;font-weight:normal}.allo-references h2{text-align:center;font-weight:normal}" },
  chicago: { id: "chicago", label: "Chicago", icon: "\u{1F4DA}", blurb: "Chicago (notes\u2013bibliography): Times New Roman 12pt, double-spaced, footnotes, hanging-indent Bibliography.", academic: true, refHeading: "Bibliography", citation: "\xB9", css: _DOC_MODE_CSS_BASE + "main h1{text-align:center}.allo-references h2{text-align:center}" }
};
async function _buildAccessibleOfficeExport({ html, title, format, includeTeacherOnly, brand }) {
  if (!html || typeof html !== "string") throw new Error("No document content is available.");
  const specOpts = includeTeacherOnly === false ? { includeTeacherOnly: false } : void 0;
  const safeTitle = String(title || "AlloFlow Document").replace(/[\\/:*?"<>|]+/g, "-").trim().substring(0, 100) || "AlloFlow Document";
  if (format === "pptx") {
    const P = await _ensurePptxLib();
    if (!P) throw new Error("The PowerPoint library could not load. Check the connection and try again.");
    const preparedHtml = typeof _rasterizeInlineSvgsInHtmlForOffice === "function" ? await _rasterizeInlineSvgsInHtmlForOffice(html) : html;
    const spec = _htmlToDocxSpec(preparedHtml, specOpts);
    if (title) spec.title = String(title);
    const deck = _docxSpecToSlides(spec);
    if (brand) deck.brand = brand;
    if (!deck.slides.length) throw new Error("The document has no content that can be exported to slides.");
    const blob2 = await _buildPptxBlobFromSlides(deck, P);
    return {
      blob: blob2,
      fileName: safeTitle + ".pptx",
      counts: deck.counts,
      message: "PowerPoint prepared from the current document. Review slide layout and image descriptions before sharing."
    };
  }
  if (format === "docx") {
    const d = await _ensureDocxLib();
    if (!d) throw new Error("The Word export library could not load. Check the connection and try again.");
    const preparedHtml = typeof _rasterizeInlineSvgsInHtmlForOffice === "function" ? await _rasterizeInlineSvgsInHtmlForOffice(html) : html;
    const spec = _htmlToDocxSpec(preparedHtml, specOpts);
    if (brand) spec.brand = brand;
    const blob2 = await _buildDocxBlobFromSpec(spec, d, DOC_MODES.standard);
    return {
      blob: blob2,
      fileName: safeTitle + "-accessible.docx",
      message: "Word file prepared. In Word, choose Review > Check Accessibility before sharing.",
      counts: spec.counts
    };
  }
  if (format !== "odt") throw new Error("Unsupported Office export format.");
  if (!window.JSZip) throw new Error("The compression library is still loading.");
  const zip = new window.JSZip();
  const preparedOdtHtml = typeof _rasterizeInlineSvgsInHtmlForOffice === "function" ? await _rasterizeInlineSvgsInHtmlForOffice(html) : html;
  const resolvedOdtBrand = typeof _resolveActiveBrandForOffice === "function" ? _resolveActiveBrandForOffice(brand) : brand || null;
  const odtOpts = Object.assign({}, specOpts || {}, resolvedOdtBrand ? { brand: resolvedOdtBrand } : {});
  const odtParts = _htmlToOdtPackageParts(preparedOdtHtml, Object.keys(odtOpts).length ? odtOpts : void 0);
  zip.file("mimetype", "application/vnd.oasis.opendocument.text", { compression: "STORE" });
  zip.file("META-INF/manifest.xml", _buildOdtManifestXml(odtParts.images));
  zip.file("content.xml", odtParts.contentXml);
  odtParts.images.forEach((image) => zip.file(image.path, image.base64, { base64: true }));
  const lang = ((html.match(/<html[^>]*lang=["']([^"']+)["']/i) || [])[1] || "en").trim();
  const parsedOdtLang = _parseOdtBcp47(lang);
  const rtl = /<(?:html|body)[^>]*\bdir=["']rtl/i.test(html) || !/<(?:html|body)[^>]*\bdir=["']ltr/i.test(html) && /^(?:ar|he|iw|fa|prs|ur|ps|sd|ug|yi|dv|ckb|ku)(?:[-_]|$)/i.test(lang);
  let styles = _ODT_STYLES_XML.replace('<style:text-properties style:font-name="Liberation Serif" fo:font-size="12pt"/>', '<style:text-properties style:font-name="Liberation Serif" fo:font-size="12pt" ' + parsedOdtLang.allAttrs + "/>");
  if (rtl) styles = styles.replace('<style:default-style style:family="paragraph">', '<style:default-style style:family="paragraph"><style:paragraph-properties style:writing-mode="rl-tb"/>');
  zip.file("styles.xml", styles);
  const odtCreator = resolvedOdtBrand && resolvedOdtBrand.name ? resolvedOdtBrand.name : "AlloFlow";
  zip.file("meta.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<office:document-meta xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:meta="urn:oasis:names:tc:opendocument:xmlns:meta:1.0" xmlns:dc="http://purl.org/dc/elements/1.1/" office:version="1.2"><office:meta><meta:generator>AlloFlow</meta:generator><dc:creator>' + _expXmlEsc(odtCreator) + "</dc:creator><dc:title>" + _expXmlEsc(safeTitle) + "</dc:title><dc:language>" + _expXmlEsc(lang) + "</dc:language></office:meta></office:document-meta>");
  const blob = await zip.generateAsync({ type: "blob", mimeType: "application/vnd.oasis.opendocument.text" });
  return {
    blob,
    fileName: safeTitle + "-accessible.odt",
    message: "OpenDocument file prepared. Check it in LibreOffice or Word before sharing."
  };
}
function _narrationLanguageOf(node, fallback) {
  if (!node) return fallback || "en";
  let el = node.nodeType === 1 ? node : node.parentElement;
  while (el) {
    const l = (el.lang || el.getAttribute && (el.getAttribute("lang") || el.getAttribute("xml:lang")) || "").trim();
    if (l) return l;
    el = el.parentElement;
  }
  return fallback || "en";
}
function _alloProjectSpeech(root, fallback) {
  const doc = root.ownerDocument || root;
  const words = {
    en: ["checked", "not checked", "blank", "superscript", "subscript"],
    es: ["marcado", "sin marcar", "en blanco", "super\xEDndice", "sub\xEDndice"],
    fr: ["coch\xE9", "non coch\xE9", "vide", "exposant", "indice"],
    de: ["ausgew\xE4hlt", "nicht ausgew\xE4hlt", "leer", "hochgestellt", "tiefgestellt"],
    it: ["selezionato", "non selezionato", "vuoto", "apice", "pedice"],
    pt: ["marcado", "desmarcado", "em branco", "sobrescrito", "subscrito"],
    ar: ["\u0645\u062D\u062F\u062F", "\u063A\u064A\u0631 \u0645\u062D\u062F\u062F", "\u0641\u0627\u0631\u063A", "\u0631\u0645\u0632 \u0639\u0644\u0648\u064A", "\u0631\u0645\u0632 \u0633\u0641\u0644\u064A"],
    ru: ["\u043E\u0442\u043C\u0435\u0447\u0435\u043D\u043E", "\u043D\u0435 \u043E\u0442\u043C\u0435\u0447\u0435\u043D\u043E", "\u043F\u0443\u0441\u0442\u043E", "\u0432\u0435\u0440\u0445\u043D\u0438\u0439 \u0438\u043D\u0434\u0435\u043A\u0441", "\u043D\u0438\u0436\u043D\u0438\u0439 \u0438\u043D\u0434\u0435\u043A\u0441"],
    uk: ["\u043F\u043E\u0437\u043D\u0430\u0447\u0435\u043D\u043E", "\u043D\u0435 \u043F\u043E\u0437\u043D\u0430\u0447\u0435\u043D\u043E", "\u043F\u043E\u0440\u043E\u0436\u043D\u044C\u043E", "\u0432\u0435\u0440\u0445\u043D\u0456\u0439 \u0456\u043D\u0434\u0435\u043A\u0441", "\u043D\u0438\u0436\u043D\u0456\u0439 \u0456\u043D\u0434\u0435\u043A\u0441"],
    vi: ["\u0111\xE3 ch\u1ECDn", "ch\u01B0a ch\u1ECDn", "tr\u1ED1ng", "ch\u1EC9 s\u1ED1 tr\xEAn", "ch\u1EC9 s\u1ED1 d\u01B0\u1EDBi"],
    zh: ["\u5DF2\u9009\u4E2D", "\u672A\u9009\u4E2D", "\u7A7A\u767D", "\u4E0A\u6807", "\u4E0B\u6807"],
    nl: ["aangevinkt", "niet aangevinkt", "leeg", "superscript", "subscript"],
    pl: ["zaznaczone", "niezaznaczone", "puste", "indeks g\xF3rny", "indeks dolny"],
    tr: ["i\u015Faretli", "i\u015Faretli de\u011Fil", "bo\u015F", "\xFCst simge", "alt simge"],
    sv: ["markerad", "inte markerad", "tom", "upph\xF6jd", "neds\xE4nkt"]
  };
  let unsupported = 0;
  root.querySelectorAll("input,textarea,select,sup,sub").forEach((el) => {
    if (el.closest('math,svg,button,script,template,[hidden],[aria-hidden="true"]') || el.style.display === "none" || el.style.visibility === "hidden") return;
    const tag = el.tagName.toLowerCase();
    const type = (el.getAttribute("type") || "text").trim().toLowerCase();
    const lang = _narrationLanguageOf(el, fallback);
    const base = lang.toLowerCase().split("-")[0];
    const local = Object.prototype.hasOwnProperty.call(words, base) ? words[base] : null;
    const cue = (index, alt) => {
      if (local) return local[index];
      unsupported++;
      return alt;
    };
    if (tag === "sup" || tag === "sub") {
      const supText = (el.textContent || "").trim();
      if (!supText || el.closest('a[role="doc-noteref"],[data-allo-footnote-ref]')) return;
      if (tag === "sup" && base === "en" && /^(?:st|nd|rd|th)$/i.test(supText)) {
        const prev = el.previousSibling;
        const prevText = prev && prev.nodeType === 3 ? String(prev.nodeValue || "") : prev && prev.textContent ? String(prev.textContent) : "";
        if (/\d\s*$/.test(prevText)) {
          _alloStaticContainer(doc, el, "span");
          return;
        }
      }
      const container = _alloStaticContainer(doc, el, "span");
      container.prepend(" " + (tag === "sup" ? cue(3, "^") : cue(4, "_")) + " ");
      container.append(" ");
      return;
    }
    if (tag === "input" && /^(hidden|button|image|submit|reset|password|file)$/.test(type)) {
      el.remove();
      return;
    }
    if (/(?:^|\s)(?:one-time-code|current-password|new-password|cc-\S+)(?:\s|$)/i.test(el.getAttribute("autocomplete") || "")) {
      el.remove();
      return;
    }
    let value;
    if (tag === "input" && /^(checkbox|radio)$/.test(type)) {
      value = el.hasAttribute("checked") ? cue(0, "[x]") : cue(1, "[ ]");
    } else {
      value = (el.getAttribute("aria-valuetext") || (tag === "textarea" ? el.textContent : tag === "select" ? _alloChosenSelectText(el) : el.getAttribute("value")) || "").trim();
      if (!value) value = cue(2, "___");
    }
    const span = doc.createElement("span");
    if (el.id) span.id = el.id;
    if (el.lang) span.lang = el.lang;
    const label = !el.closest("label") && !(el.labels && el.labels.length) ? (el.getAttribute("aria-label") || "").trim() : "";
    span.textContent = " " + (label ? label + ", " : "") + value + ". ";
    el.replaceWith(span);
  });
  return unsupported;
}
function _narrationPrepareDocument(doc, options) {
  if (typeof _alloPrepareStaticFields === "function") _alloPrepareStaticFields(doc, false);
  _alloDedupeVennActivityDom(doc);
  _alloProjectSpeech(doc.body || doc, options?.language);
  _alloReplaceFormControlsForText(doc, doc.body || doc, " blank ", true, !(options && options.languageRuns));
  doc.querySelectorAll("button.alloflow-inline-term").forEach((btn) => {
    const span = doc.createElement("span");
    if (btn.lang) span.lang = btn.lang;
    span.textContent = btn.textContent || "";
    btn.replaceWith(span);
  });
  doc.querySelectorAll(".alloflow-ws-words").forEach((wrap) => {
    Array.from(wrap.querySelectorAll("button.alloflow-ws-word")).forEach((btn, idx) => {
      const span = doc.createElement("span");
      span.className = "alloflow-ws-word-text";
      span.textContent = (idx > 0 ? ", " : " ") + (btn.textContent || "").trim();
      btn.replaceWith(span);
    });
  });
  doc.querySelectorAll(".alloflow-cloze-wordbank, .alloflow-sf-wordbank, .alloflow-cloze-bank, .alloflow-sf-bank").forEach((wrap) => {
    Array.from(wrap.querySelectorAll("button.alloflow-cloze-chip, button.alloflow-sf-chip")).forEach((btn, idx) => {
      const span = doc.createElement("span");
      span.className = "alloflow-wordbank-chip-text";
      span.textContent = (idx > 0 ? ", " : "") + (btn.textContent || "").replace(/^\+\s*/, "").trim();
      btn.replaceWith(span);
    });
  });
  doc.querySelectorAll("button.alloflow-cloze-chip, button.alloflow-sf-chip").forEach((btn) => {
    const span = doc.createElement("span");
    span.className = "alloflow-wordbank-chip-text";
    span.textContent = (btn.textContent || "").replace(/^\+\s*/, "").trim();
    btn.replaceWith(span);
  });
  doc.querySelectorAll("button.alloflow-mindmap-toggle").forEach((btn) => {
    const p = doc.createElement("p");
    p.textContent = (btn.textContent || "").replace(/\s+/g, " ").trim();
    btn.replaceWith(p);
  });
  doc.querySelectorAll('script,style,button,input,select,textarea,audio,video,template,[hidden],[aria-hidden="true"],.allo-img-controls,[data-alloflow-picker],[data-alloflow-nomsg],[data-allo-footnote-backlink],details.allo-math-source,.allo-skip-link,a.skip-link,#allo-reader-bar,#allo-reader-ruler,.alloflow-reading-tools-shell,.alloflow-hud-bar,#alloflow-term-popover,.alloflow-term-popover,.alloflow-export-prompt-overlay,.alloflow-save-bar,.alloflow-turnin-bar,.alloflow-keycap,.alloflow-inline-chart svg,annotation,annotation-xml,[data-allo-latex-src],del[data-allo-change-id],[data-allo-change-kind="structure-delete"],' + _ALLO_INTERACTIVE_CHROME_SEL).forEach((node) => node.remove());
  doc.querySelectorAll("[style]").forEach((node) => {
    if (node.style.display === "none" || node.style.visibility === "hidden") node.remove();
  });
  _replaceAccessibleMathAndSvgForSpeech(doc.body || doc, { doc, includeTeacherOnly: !!(options && options.includeTeacherOnly), preserveLanguageNodes: !!(options && options.languageRuns) });
}
function _narrationTextRuns(node, fallback) {
  const runs = [];
  const visit = (n, depth = 0) => {
    if (!n || depth > 64) return;
    const language = _narrationLanguageOf(n, fallback);
    if (n.nodeType === 3) {
      runs.push({ text: n.textContent, language });
      return;
    }
    if (n.nodeType !== 1) return;
    if (n.tagName.toLowerCase() === "img") {
      const alt = (n.getAttribute("alt") || "").trim();
      if (alt && n.getAttribute("role") !== "presentation" && n.getAttribute("role") !== "none" && n.getAttribute("aria-hidden") !== "true") runs.push({ text: alt + ". ", language });
      return;
    }
    if (/^(math|svg)$/i.test(n.tagName)) {
      const tag = n.tagName.toLowerCase();
      if (tag === "svg" && (n.getAttribute("aria-hidden") === "true" || n.getAttribute("role") === "presentation" || n.getAttribute("role") === "none" || n.closest && n.closest(".alloflow-inline-chart"))) return;
      const description = tag === "math" ? _alloLinearizeSpeechMath(n) : n.getAttribute("aria-label") || n.getAttribute("alttext") || Array.from(n.querySelectorAll("title,desc")).map((el) => el.textContent.trim()).filter(Boolean).join(". ");
      if (description) runs.push({ text: description + ". ", language });
      return;
    }
    Array.from(n.childNodes).forEach((child) => visit(child, depth + 1));
  };
  visit(node, 0);
  if (runs.length) {
    runs[0].text = runs[0].text.trimStart();
    runs[runs.length - 1].text = runs[runs.length - 1].text.trimEnd();
  }
  return runs;
}
function _narrationMergeRuns(input, natural) {
  if (!Array.isArray(input)) return [];
  const runs = [];
  for (const item of input) {
    if (!item || !item.text) continue;
    const previous = runs[runs.length - 1];
    if (previous && (previous.language === item.language || !/[\p{L}\p{N}\p{S}]/u.test(item.text))) previous.text += item.text;
    else runs.push({ ...item });
  }
  if (runs.length > 1 && !/[\p{L}\p{N}\p{S}]/u.test(runs[0].text)) {
    runs[1].text = runs[0].text + runs[1].text;
    runs.shift();
  }
  return runs.map((run) => ({ ...run, text: (natural ? run.text.replace(/\s+/g, " ").replace(/\s+([.,;:!?])/g, "$1").replace(/([.!?])\s*\.+/g, "$1").replace(/\.{2,}/g, ".") : run.text).trim() })).filter((run) => run.text);
}
function _srStyleTextFromHtml(html, spokenLabels, narrationOptions) {
  const options = narrationOptions || {};
  const hasOwn = Object.prototype.hasOwnProperty;
  const isSafeKey = (k) => typeof k === "string" && k !== "__proto__" && k !== "constructor" && k !== "prototype";
  const say = (node, key, fallback, n) => {
    const primary = _narrationLanguageOf(node, options.language).split("-")[0].toLowerCase();
    const byLang = options.languageRuns && options.labelsByLanguage && typeof options.labelsByLanguage === "object" ? options.labelsByLanguage : null;
    const local = options.languageRuns ? byLang && isSafeKey(primary) && hasOwn.call(byLang, primary) ? byLang[primary] : null : spokenLabels && typeof spokenLabels === "object" ? spokenLabels : null;
    const oneKey = key + "One";
    let phrase = null;
    if (local && typeof local === "object") {
      if (Number(n) === 1 && isSafeKey(oneKey) && hasOwn.call(local, oneKey) && typeof local[oneKey] === "string") phrase = local[oneKey];
      else if (isSafeKey(key) && hasOwn.call(local, key) && typeof local[key] === "string") phrase = local[key];
    }
    return phrase ? n !== void 0 ? phrase.replace(/\{n\}/g, String(n)) : phrase : fallback;
  };
  const Parser = typeof DOMParser === "function" ? DOMParser : typeof window !== "undefined" && typeof window.DOMParser === "function" ? window.DOMParser : null;
  if (!Parser) return options.languageRuns ? [] : "";
  const doc = new Parser().parseFromString(html || "", "text/html");
  _narrationPrepareDocument(doc, options);
  const inlineText = (node, depth = 0) => {
    if (!node || depth > 64) return "";
    if (node.nodeType === 3) return node.textContent || "";
    if (node.nodeType !== 1) return "";
    if (node.tagName.toLowerCase() === "img") {
      const role = node.getAttribute("role");
      if (role === "presentation" || role === "none" || node.getAttribute("aria-hidden") === "true") return "";
      const alt = (node.getAttribute("alt") || "").trim();
      return alt ? " " + alt + " " : "";
    }
    return Array.from(node.childNodes).map((child) => inlineText(child, depth + 1)).join("");
  };
  const readable = (node) => options.languageRuns ? _narrationTextRuns(node, options.language).some((run) => run.text.trim()) : !!inlineText(node, 0).trim();
  const out = [], runs = [];
  const add = (node, ...parts) => {
    out.push(parts.map((part) => typeof part === "string" ? part : inlineText(part, 0).replace(/\s+/g, " ").trim()).join(""));
    if (options.languageRuns) {
      if (runs.length) runs.push({ text: "\n\n", language: _narrationLanguageOf(node, options.language) });
      for (const part of parts) runs.push(...typeof part === "string" ? [{ text: part, language: _narrationLanguageOf(node, options.language) }] : _narrationTextRuns(part, options.language));
    }
  };
  const walk = (el, depth = 0) => {
    if (!el || !el.childNodes || depth > 64) return;
    for (const node of Array.from(el.childNodes)) {
      if (node.nodeType !== 1) {
        if (node.nodeType === 3 && node.textContent.trim()) add(el, node);
        continue;
      }
      const tag = node.tagName.toLowerCase(), txt = readable(node);
      if (/^h[1-6]$/.test(tag)) {
        if (txt) add(node, say(node, "heading", "Heading level " + tag[1], tag[1]) + ". ", node, ".");
        continue;
      }
      if (tag === "pre") {
        if (txt && !node.closest("table")) add(node, say(node, "codeBlock", "Code block") + ". ", node, ".");
        continue;
      }
      if (tag === "p" || tag === "blockquote" || tag === "figcaption") {
        if (txt && !node.closest("table")) add(node, node);
        continue;
      }
      if (tag === "dt" || tag === "dd" || node.classList?.contains("alloflow-cs-strip") || node.classList?.contains("alloflow-tl-strip")) {
        if (txt) add(node, node, ".");
        continue;
      }
      if (tag === "ul" || tag === "ol") {
        const emitList = (listEl, listDepth = 0) => {
          if (!listEl || listDepth > 64) return;
          const lTag = listEl.tagName.toLowerCase();
          const items = Array.from(listEl.children).filter((c) => c.tagName && c.tagName.toLowerCase() === "li");
          const ordinals = lTag === "ol" ? _alloListOrdinals(listEl, items) : [];
          add(listEl, say(listEl, lTag === "ul" ? "list" : "numbered", (lTag === "ul" ? "List, " : "Numbered list, ") + items.length + " item" + (items.length === 1 ? "" : "s"), items.length) + ".");
          items.forEach((li, i) => {
            const prefix = (lTag === "ul" ? say(li, "bullet", "Bullet") : say(li, "item", "Item " + ordinals[i], ordinals[i])) + ". ";
            const nestedLists = Array.from(li.querySelectorAll("ul,ol")).filter((sub) => sub.parentElement && sub.parentElement.closest("li") === li);
            if (!nestedLists.length) {
              if (readable(li)) add(li, prefix, li, ".");
              return;
            }
            const ownClone = li.cloneNode(true);
            ownClone.querySelectorAll("ul,ol").forEach((sub) => sub.remove());
            if (readable(ownClone)) add(li, prefix, ownClone, ".");
            nestedLists.forEach((sub) => emitList(sub, listDepth + 1));
          });
          add(listEl, say(listEl, "listEnd", "List end") + ".");
        };
        emitList(node, 0);
        continue;
      }
      if (tag === "table") {
        const repeatHeaders = !!(options.repeatTableHeaders || options.announceTableHeaders);
        const tableCtx = repeatHeaders && typeof _alloCollectTableHeaderContext === "function" ? _alloCollectTableHeaderContext(node) : null;
        const rows = tableCtx ? tableCtx.rows : Array.from(node.querySelectorAll("tr")).filter((tr) => !tr.closest || tr.closest("table") === node);
        let cols = tableCtx ? tableCtx.cols : 0;
        if (!tableCtx) {
          for (let ri = 0; ri < rows.length; ri++) {
            const rowCols = Array.from(rows[ri].children).reduce((sum, c) => sum + Math.min(100, Math.max(1, parseInt(c.getAttribute && c.getAttribute("colspan"), 10) || 1)), 0);
            if (rowCols > cols) cols = rowCols;
          }
        }
        const cap = Array.from(node.children || []).find((c) => c.tagName && c.tagName.toLowerCase() === "caption") || null;
        add(node, say(node, "table", "Table"), ...cap && cap.textContent.trim() ? [", ", cap] : [], ", " + say(node, "rows", rows.length + " row" + (rows.length === 1 ? "" : "s"), rows.length) + ", " + say(node, "columns", cols + " column" + (cols === 1 ? "" : "s"), cols) + ".");
        rows.forEach((row, i) => {
          const cells = Array.from(row.children).filter((c) => readable(c));
          if (!cells.length) return;
          const rInfo = tableCtx && tableCtx.rowInfo ? tableCtx.rowInfo.get(row) : null;
          const cellParts = cells.flatMap((cell, index) => {
            const hdrs = rInfo && !rInfo.isHeaderOnlyRow && rInfo.cellHeaders && rInfo.cellHeaders.get(cell) || [];
            const parts = [];
            if (index) parts.push(". ");
            if (hdrs.length) {
              hdrs.forEach((h, hIdx) => {
                if (hIdx) parts.push(", ");
                parts.push(h);
              });
              parts.push(": ");
            }
            parts.push(cell);
            return parts;
          });
          add(row, say(row, "row", "Row " + (i + 1), i + 1) + ". ", ...cellParts, ".");
        });
        add(node, say(node, "tableEnd", "Table end") + ".");
        continue;
      }
      if (tag === "img") {
        const alt = (node.getAttribute("alt") || "").trim();
        if (node.getAttribute("role") !== "presentation" && node.getAttribute("role") !== "none" && alt) add(node, say(node, "image", "Image") + ". " + alt + ".");
        continue;
      }
      if (options.languageRuns && (tag === "math" || tag === "svg" || node.getAttribute("data-allo-spoken-media") === "1")) {
        add(node, node);
        continue;
      }
      if (tag === "details") {
        const sum = Array.from(node.children || []).find((c) => c.tagName && c.tagName.toLowerCase() === "summary") || null;
        if (sum && sum.textContent.trim()) add(node, say(node, "disclosure", "Disclosure section") + ", ", sum, ".");
        walk(node, depth + 1);
        continue;
      }
      if (tag === "summary" && (node.parentElement?.tagName || "").toLowerCase() === "details") continue;
      walk(node, depth + 1);
    }
  };
  walk(doc.body || doc.documentElement, 0);
  return options.languageRuns ? _narrationMergeRuns(runs, false) : out.join("\n\n");
}
async function _epubCoreAudioBlob(blob) {
  if (!blob || !blob.size) return null;
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const isWav = bytes.length > 44 && bytes[0] === 82 && bytes[1] === 73 && bytes[2] === 70 && bytes[3] === 70 && bytes[8] === 87 && bytes[9] === 65 && bytes[10] === 86 && bytes[11] === 69;
  if (!isWav) {
    const isMp3 = /mpeg|mp3/i.test(blob.type || "") || bytes[0] === 73 && bytes[1] === 68 && bytes[2] === 51 || bytes[0] === 255 && (bytes[1] & 224) === 224;
    return isMp3 ? new Blob([bytes], { type: "audio/mpeg" }) : null;
  }
  let fmt = null, dataStart = 0, dataLen = 0;
  for (let pos = 12; pos + 8 <= bytes.length; ) {
    const size = (bytes[pos + 4] | bytes[pos + 5] << 8 | bytes[pos + 6] << 16 | bytes[pos + 7] << 24) >>> 0;
    if (pos + 8 + size > bytes.length) break;
    if (bytes[pos] === 102 && bytes[pos + 1] === 109 && bytes[pos + 2] === 116 && bytes[pos + 3] === 32 && size >= 16) {
      fmt = {
        format: bytes[pos + 8] | bytes[pos + 9] << 8,
        channels: bytes[pos + 10] | bytes[pos + 11] << 8,
        sampleRate: (bytes[pos + 12] | bytes[pos + 13] << 8 | bytes[pos + 14] << 16 | bytes[pos + 15] << 24) >>> 0,
        bits: bytes[pos + 22] | bytes[pos + 23] << 8
      };
    }
    if (bytes[pos] === 100 && bytes[pos + 1] === 97 && bytes[pos + 2] === 116 && bytes[pos + 3] === 97) {
      dataStart = pos + 8;
      dataLen = Math.min(size, bytes.length - dataStart);
      break;
    }
    pos += 8 + size + size % 2;
  }
  const encoder = typeof window !== "undefined" && window.AlloModules && window.AlloModules.AudioHelpers && window.AlloModules.AudioHelpers.pcmToMp3;
  if (!fmt || fmt.format !== 1 || fmt.channels !== 1 || fmt.bits !== 16 || !dataStart || !dataLen || typeof encoder !== "function") return null;
  const pcmBytes = bytes.slice(dataStart, dataStart + dataLen);
  const pcm = new Int16Array(pcmBytes.buffer, pcmBytes.byteOffset, Math.floor(pcmBytes.byteLength / 2));
  const mp3 = await encoder(pcm, fmt.sampleRate, 64);
  return mp3 && mp3.size ? new Blob([mp3], { type: "audio/mpeg" }) : null;
}
async function _concatAudioBlobs(blobs) {
  if (!blobs || blobs.length === 0) return null;
  if (blobs.length === 1) return blobs[0];
  const first = new Uint8Array(await blobs[0].arrayBuffer());
  const isWav = first.length > 12 && first[0] === 82 && first[1] === 73 && first[2] === 70 && first[3] === 70 && // 'RIFF'
  first[8] === 87 && first[9] === 65 && first[10] === 86 && first[11] === 69;
  const formatFlags = [isWav];
  for (let i = 1; i < blobs.length; i++) {
    const head = new Uint8Array(await blobs[i].slice(0, 12).arrayBuffer());
    formatFlags.push(head.length > 11 && head[0] === 82 && head[1] === 73 && head[2] === 70 && head[3] === 70 && head[8] === 87 && head[9] === 65 && head[10] === 86 && head[11] === 69);
  }
  if (formatFlags.some((flag) => flag !== isWav)) return null;
  if (!isWav) {
    const family = (blob) => /mpeg|mp3/i.test(blob.type || "") ? "mpeg" : (blob.type || "").toLowerCase() || "unknown";
    const firstFamily = family(blobs[0]);
    if (blobs.some((blob) => family(blob) !== firstFamily)) return null;
    return new Blob(blobs, { type: blobs[0].type || "audio/mpeg" });
  }
  const _parsePcm = function(buf) {
    if (buf.length <= 44 || buf[0] !== 82 || buf[1] !== 73 || buf[2] !== 70 || buf[3] !== 70 || buf[8] !== 87 || buf[9] !== 65 || buf[10] !== 86 || buf[11] !== 69) return null;
    let format = 0, channels = 0, rate = 0, bits = 0, dataStart = 0, dataLen = 0;
    for (let pos = 12; pos + 8 <= buf.length; ) {
      const size = (buf[pos + 4] | buf[pos + 5] << 8 | buf[pos + 6] << 16 | buf[pos + 7] << 24) >>> 0;
      if (pos + 8 + size > buf.length) return null;
      if (buf[pos] === 102 && buf[pos + 1] === 109 && buf[pos + 2] === 116 && buf[pos + 3] === 32 && size >= 16) {
        format = buf[pos + 8] | buf[pos + 9] << 8;
        channels = buf[pos + 10] | buf[pos + 11] << 8;
        rate = (buf[pos + 12] | buf[pos + 13] << 8 | buf[pos + 14] << 16 | buf[pos + 15] << 24) >>> 0;
        bits = buf[pos + 22] | buf[pos + 23] << 8;
      } else if (buf[pos] === 100 && buf[pos + 1] === 97 && buf[pos + 2] === 116 && buf[pos + 3] === 97) {
        dataStart = pos + 8;
        dataLen = size;
      }
      pos += 8 + size + size % 2;
    }
    return format && channels && rate && bits && dataStart ? { dataStart, len: dataLen, format, channels, rate, bits } : null;
  };
  let total = 0, signature = null;
  for (let i = 0; i < blobs.length; i++) {
    const buf = i === 0 ? first : new Uint8Array(await blobs[i].arrayBuffer());
    const m = _parsePcm(buf);
    if (!m || m.format !== 1 || m.channels !== 1 || m.bits !== 16) return null;
    if (!signature) signature = { rate: m.rate, format: m.format, channels: m.channels, bits: m.bits };
    else if (m.rate !== signature.rate || m.format !== signature.format || m.channels !== signature.channels || m.bits !== signature.bits) return null;
    total += m.len;
  }
  if (!signature || total === 0) return null;
  const sampleRate = signature.rate, numCh = signature.channels, bps = signature.bits;
  const blockAlign = numCh * bps / 8, byteRate = sampleRate * blockAlign;
  const outBuf = new ArrayBuffer(44 + total);
  const dv = new DataView(outBuf);
  const ws = function(o, s) {
    for (let k = 0; k < s.length; k++) dv.setUint8(o + k, s.charCodeAt(k));
  };
  ws(0, "RIFF");
  dv.setUint32(4, 36 + total, true);
  ws(8, "WAVE");
  ws(12, "fmt ");
  dv.setUint32(16, 16, true);
  dv.setUint16(20, 1, true);
  dv.setUint16(22, numCh, true);
  dv.setUint32(24, sampleRate, true);
  dv.setUint32(28, byteRate, true);
  dv.setUint16(32, blockAlign, true);
  dv.setUint16(34, bps, true);
  ws(36, "data");
  dv.setUint32(40, total, true);
  const outPcm = new Uint8Array(outBuf, 44);
  let poff = 0;
  for (let i = 0; i < blobs.length; i++) {
    const buf = new Uint8Array(await blobs[i].arrayBuffer());
    const m = _parsePcm(buf);
    if (!m) return null;
    outPcm.set(buf.subarray(m.dataStart, m.dataStart + m.len), poff);
    poff += m.len;
  }
  return new Blob([outBuf], { type: "audio/wav" });
}
window.AlloModules = window.AlloModules || {};
window.AlloModules.AccessibleOfficeExport = {
  build: _buildAccessibleOfficeExport,
  mathmlToOmml: _mathmlToOmmlXml,
  rasterizeSvgToPng: _rasterizeSvgToPngDataUrl,
  resolveBrand: _resolveActiveBrandForOffice,
  htmlToDocxSpec: _htmlToDocxSpec,
};
window.AlloModules.AltFormatExports = {
  epub: _buildEpubPackageFiles,
  daisy: _buildDaisyPackageFiles,
  braille: _buildBrailleBrf,
  brailleOmissionSummary: _inspectBrailleExport,
  plainText: _altFmtHtmlToPlainText,
  staticReadAlongControls: _alloStaticReadAlongControls,
  validateEpub: validateEpubStructure,
  ensureAccessibleHtml: _ensureAccessibleExportHtml,
  announceStatus: _announceDocumentExportStatus,
};
window.AlloModules.DocumentNarrationExports = {
  naturalText: _audioReadyText, accessibleText: _srStyleTextFromHtml,
  prepareFields: _alloPrepareStaticFields,
  projectSpeech: _alloProjectSpeech,
  sanitize: _viewSanitizeMarkupForExport, concat: _concatAudioBlobs,
  epubAudio: _epubCoreAudioBlob, smil: _buildMoSmil, opf: _buildMoOpf, nav: _buildMoNavXhtml,
};
window.AlloModules.DocumentExportersModule = true;
})();
