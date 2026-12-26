var AlloNarrationText = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // _tmp_narration_text.jsx
  var tmp_narration_text_exports = {};
  __export(tmp_narration_text_exports, {
    accessibleText: () => _srStyleTextFromHtml,
    naturalText: () => _audioReadyText,
    prepareFields: () => _alloPrepareStaticFields,
    projectSpeech: () => _alloProjectSpeech,
    sanitize: () => _viewSanitizeMarkupForExport
  });
  function _viewSanitizeMarkupForExport(html, pipeline) {
    const factory = typeof window !== "undefined" && window.AlloModules && window.AlloModules.createDocPipeline;
    const helper = pipeline && pipeline.sanitizeRemediationHtml || factory && factory.sanitizeRemediationHtml;
    if (typeof helper !== "function") throw new Error("Remediation security module is still loading. Please retry in a moment.");
    const clean = helper(String(html == null ? "" : html));
    if (typeof clean !== "string" || !clean.trim()) throw new Error("The markup could not be sanitized safely.");
    return clean;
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
  var _ALLO_INTERACTIVE_CHROME_SEL = ".alloflow-cloze-controls,.alloflow-cs-controls,.alloflow-cs-actions,.alloflow-venn-controls,.alloflow-venn-status,.alloflow-venn-place-button,.alloflow-venn-screen-instructions,.alloflow-tl-controls,.alloflow-tl-arrows,.alloflow-glossary-controls,.alloflow-glossary-card-controls,.alloflow-glossary-card-actions,.alloflow-glossary-card-status,.alloflow-glossary-progress,.alloflow-glossary-progress-bar,.alloflow-glossary-mastered,.alloflow-glossary-empty-filter,.alloflow-glossary-screen-instructions,.alloflow-glossary-selftest-progress,details.alloflow-glossary-cell > summary,.alloflow-gm-controls,.alloflow-gm-status,.alloflow-faq-controls,.alloflow-dir-controls,.alloflow-cornell-controls,.alloflow-ws-controls,.alloflow-ws-toolbar,.alloflow-ws-reset,.alloflow-ws-progress,.alloflow-quiz-feedback,.alloflow-quiz-check-btn,.alloflow-math-symbolbar,.alloflow-math-symbar,.alloflow-math-controls,.alloflow-dbq-evidence-tracker,.alloflow-export-save-tools,.alloflow-save-status";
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
  var _ALLO_TEACHER_ONLY_SEL = ".teacher-view, [data-allo-teacher-only], [data-teacher-only], .teacher-only, .answer-key, .alloflow-teacher-copy-banner, .alloflow-cs-answer-key, .alloflow-glossary-worksheet-key, .alloflow-venn-completed-reference, .alloflow-math-solution, .alloflow-fluency-key, .alloflow-teacher-plan, .alloflow-teacher-annotations, .alloflow-teacher-annotations-by-resource, .alloflow-quiz-feedback, .alloflow-quiz-explanation-reveal, .alloflow-qa-reveal, .memory-aid-coach-hint, .alloflow-dbq-thesis-starter, .alloflow-math-reveal-all, .alloflow-glossary-reveal-all, .alloflow-gm-check-btn, .alloflow-gm-feedback, .alloflow-match-check-btn, .alloflow-match-feedback, .alloflow-teacher-notes, .alloflow-rubric-key, .alloflow-model-answer, .alloflow-sample-response, .alloflow-scoring-guide, #alloflow-interactive-object-profile, [data-teacher-note], [data-answer-key]";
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
  return __toCommonJS(tmp_narration_text_exports);
})();
