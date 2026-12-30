'use strict';

/**
 * AlloFlow Review Hotspot Analyzer & Screen-Reader Speech-Walkthrough Generator (Wave 34).
 *
 * Pure, zero-dependency CommonJS module helping human reviewers focus attention where
 * automation cannot substitute: draft alt text, rescued tables, low-confidence OCR,
 * form controls / ungrouped radios & checkboxes, kerning glitches, untranslated
 * placeholders, and external links — plus a chapter-tagged simulated speech walkthrough
 * timed at 150 WPM (1x) and 325 WPM (2.2x experienced screen-reader speed).
 *
 * Honesty & Scope: Automated hotspot analysis and simulated speech walkthroughs assist
 * human triage and QA only. They NEVER replace real NVDA/JAWS/VoiceOver testing by
 * people with disabilities and NEVER certify WCAG 2.2 AA or PDF/UA conformance.
 */

let MessyHeuristics = null;
try {
  MessyHeuristics = require('./messy_pdf_heuristics.cjs');
} catch (_) {
  MessyHeuristics = null;
}
let ComprehensiveQa = null;
try {
  ComprehensiveQa = require('./remediation_comprehensive_qa.cjs');
} catch (_) {
  ComprehensiveQa = null;
}
let ImageReview = null;
try {
  ImageReview = require('./remediation_image_review.cjs');
} catch (_) {
  ImageReview = null;
}

const HOTSPOT_TYPES = Object.freeze([
  'DRAFT_ALT_TEXT',
  'RESCUED_TABLE',
  'LOW_CONF_OCR',
  'FORM_FIELD',
  'UNGROUPED_RADIO_CHECKBOX',
  'POTENTIAL_KERNING',
  'UNTRANSLATED_PLACEHOLDER',
  'UNVERIFIED_EXTERNAL_LINK',
  'BROKEN_MATH',
]);

const GENERIC_LINK_TEXT_RE = /^(?:click here|here|read more|more|learn more|link|this link|details|download|view|open|pdf|document)$/i;
const DRAFT_ALT_RE = /\b(?:draft\s+(?:extracted\s+visual|alt\s+text|image\s+description)|awaiting\s+human\s+review|human\s+review\s+required|todo\b|placeholder|image\s+from\s+source|auto[- ]?generated\s+alt)\b/i;
const DATE_PLACEHOLDER_RUN_RE = /^(?:M\s+M\s+D\s+D\s+Y\s+Y(?:\s+Y\s+Y)?|D\s+D\s+M\s+M\s+Y\s+Y(?:\s+Y\s+Y)?|Y\s+Y\s+Y\s+Y\s+M\s+M\s+D\s+D)$/i;
const MATH_ERROR_SPEECH_RE = /\b(?:ParseError|KaTeX\s+parse\s+error|Unexpected\s+end\s+of\s+input|Expected\s+[^.,;]{1,40}\s+got\s+[^.,;]{1,40}EOF|backslash\s+(?:frac|binom|sqrt|dots))\b/i;
const PLACEHOLDER_TOKEN_RE = /(?:\[\s*TODO\b|\bFIXME\b|\bREPLACE_ME\b|\bLOREM\s+IPSUM\b|@@MATH_\d+@@|\{\{[^}\n]{1,60}\}\}|\[\[(?![^\]]{1,40}\]\s*$)[^\]\n]{1,60}\]\]|\bTBD\b)/gi;
const LOW_CONF_PCT_RE = /mean\s+confidence[:\s]+(\d+(?:\.\d+)?)\s*%/i;
const OCR_MARKER_RE = /\b(?:draft\s+ocr\s+transcription|requires[_\s]+ocr(?:[_\s]+or[_\s]+vision[_\s]+transcription)?|low[- ]conf(?:idence)?\s+ocr|vision\s+transcription\s+required)\b/i;
const SPACED_RUN_LINE_RE = /\b(?:[A-Za-z][ \t]){3,}[A-Za-z]\b/g;
const FAUX_BOLD_TOKEN_RE = /([A-Za-z])\1{3,}/g;
const NON_ENGLISH_ENGLISH_LEAK_RE = /\b(?:Click here to|Please read the following instructions carefully|The quick brown fox|This document has not yet been translated)\b/i;

const OVERLAY_STYLE_MARKER = 'data-allo-hotspot-css="1"';
const OVERLAY_SECTION_MARKER = 'data-allo-hotspot-overlay="1"';

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeJsonForScript(value) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function decodeHtmlEntities(str) {
  return String(str || '').replace(/&(nbsp|amp|lt|gt|quot|apos|#(\d+)|#x([0-9a-f]+));/gi, (_w, name, dec, hex) => {
    const low = name.toLowerCase();
    if (low === 'nbsp') return ' ';
    if (low === 'amp') return '&';
    if (low === 'lt') return '<';
    if (low === 'gt') return '>';
    if (low === 'quot') return '"';
    if (low === 'apos') return "'";
    const cp = dec !== undefined ? parseInt(dec, 10) : parseInt(hex, 16);
    if (Number.isSafeInteger(cp) && cp > 0 && cp <= 0x10ffff && (cp < 0xd800 || cp > 0xdfff)) {
      return cp === 0xa0 ? ' ' : String.fromCodePoint(cp);
    }
    return ' ';
  });
}

function parseAttrs(attrString) {
  const attrs = Object.create(null);
  const re = /([A-Za-z_:][A-Za-z0-9_.:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let m;
  while ((m = re.exec(String(attrString || ''))) !== null) {
    const key = m[1].toLowerCase();
    const val = m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : m[4] !== undefined ? m[4] : '';
    attrs[key] = decodeHtmlEntities(val);
  }
  return attrs;
}

function stripInjectedOverlay(html) {
  return String(html || '')
    .replace(/<style\b[^>]*data-allo-hotspot-css="1"[^>]*>[\s\S]*?<\/style>\r?\n?/gi, '')
    .replace(/\r?\n?<section\b[^>]*data-allo-hotspot-overlay="1"[^>]*>[\s\S]*?<\/section>/gi, '');
}

function stripAlloInteractiveChrome(html) {
  // Strip AlloFlow interactive widgets (UDL bar, karaoke, low-vision bar, lang switcher, bilingual review)
  // while deliberately preserving `.allo-unsigned-banner` OCR draft notices for LOW_CONF_OCR detection.
  const src = String(html || '');
  const openRe = /<(nav|section|div|aside)\b([^>]*)>/gi;
  const isWidget = (attrs) => (
    /\bdata-allo-(?:udl-bar|udl-mask|low-vision-bar|karaoke|lang-switcher|bilingual-review|bi-en-pane)\b/i.test(attrs)
    || /\bid\s*=\s*(?:"allo-(?:lv-bar|udl-mask|reader-bar)"|'allo-(?:lv-bar|udl-mask|reader-bar)')/i.test(attrs)
    || /\bclass\s*=\s*(?:"[^"]*\b(?:allo-lv-bar|allo-udl-bar|allo-udl-mask|allo-karaoke|allo-lang-switcher)\b[^"]*"|'[^']*\b(?:allo-lv-bar|allo-udl-bar|allo-udl-mask|allo-karaoke|allo-lang-switcher)\b[^']*')/i.test(attrs)
  );
  let out = '';
  let pos = 0;
  let m;
  while ((m = openRe.exec(src)) !== null) {
    if (m.index < pos) continue;
    if (!isWidget(m[2] || '')) continue;
    const tag = m[1].toLowerCase();
    out += src.slice(pos, m.index) + ' ';
    const nestedRe = new RegExp('<(/?)' + tag + '\\b[^>]*>', 'gi');
    nestedRe.lastIndex = openRe.lastIndex;
    let depth = 1;
    let t;
    while ((t = nestedRe.exec(src)) !== null) {
      if (t[1] === '/') {
        depth -= 1;
        if (depth === 0) { pos = nestedRe.lastIndex; break; }
      } else if (!/\/\s*>$/.test(t[0])) {
        depth += 1;
      }
    }
    if (depth > 0) { pos = src.length; break; }
    openRe.lastIndex = pos;
  }
  return out + src.slice(pos);
}

function stripCodeAndHead(html) {
  return stripAlloInteractiveChrome(
    stripInjectedOverlay(html)
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/<(script|style|head|noscript|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ')
  );
}

function textContent(fragment) {
  return decodeHtmlEntities(String(fragment || '').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function countWords(str) {
  const t = String(str || '').trim();
  if (!t) return 0;
  return t.split(/\s+/).filter(Boolean).length;
}

function isCalendarOrSnellen(line) {
  const norm = String(line || '').trim().replace(/\s+/g, ' ');
  if (!norm) return false;
  if (DATE_PLACEHOLDER_RUN_RE.test(norm)) return true;
  if (MessyHeuristics) {
    if (MessyHeuristics.isCalendarWeekdayRun(norm)) return true;
    if (MessyHeuristics.isSnellenEyeChartLine(norm)) return true;
  } else {
    if (norm === 'M T W T F' || norm === 'S M T W T F S') return true;
    if (/^(?:E|F P|T O Z|L P E D|P E C F D|E D F C Z P|F E L O P Z D|D E F P O T E C)$/i.test(norm)) return true;
  }
  return false;
}

function getDocumentTitleAndLang(html) {
  const src = String(html || '');
  const htmlTagM = /<html\b([^>]*)>/i.exec(src);
  const htmlAttrs = htmlTagM ? parseAttrs(htmlTagM[1]) : Object.create(null);
  const lang = String(htmlAttrs.lang || 'en').trim().toLowerCase() || 'en';
  const titleM = /<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(src);
  let title = titleM ? textContent(titleM[1]) : '';
  if (!title) {
    const h1M = /<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(src);
    title = h1M ? textContent(h1M[1]) : 'Untitled Document';
  }
  return { title, lang };
}

function extractBalancedRanges(html, tagName) {
  const ranges = [];
  const lower = String(html || '').toLowerCase();
  const openToken = '<' + tagName.toLowerCase();
  const closeToken = '</' + tagName.toLowerCase();
  let pos = 0;
  while (pos < lower.length) {
    const idx = lower.indexOf(openToken, pos);
    if (idx === -1) break;
    const after = lower[idx + openToken.length];
    if (after && !/[\s/>]/.test(after)) {
      pos = idx + openToken.length;
      continue;
    }
    const gt = html.indexOf('>', idx);
    if (gt === -1) break;
    let depth = 1;
    let scan = gt + 1;
    let end = html.length;
    while (scan < lower.length && depth > 0) {
      const nextOpen = lower.indexOf(openToken, scan);
      const nextClose = lower.indexOf(closeToken, scan);
      if (nextClose === -1) {
        scan = html.length;
        break;
      }
      if (nextOpen !== -1 && nextOpen < nextClose) {
        const na = lower[nextOpen + openToken.length];
        if (!na || /[\s/>]/.test(na)) depth++;
        scan = nextOpen + openToken.length;
      } else {
        const ca = lower[nextClose + closeToken.length];
        const cgt = html.indexOf('>', nextClose);
        if (!ca || /[\s>]/.test(ca)) {
          depth--;
          if (depth === 0) {
            end = cgt === -1 ? html.length : cgt + 1;
            break;
          }
        }
        scan = cgt === -1 ? html.length : cgt + 1;
      }
    }
    ranges.push({ start: idx, end, contentStart: gt + 1, raw: html.slice(idx, end) });
    pos = end;
  }
  return ranges;
}

function extractLabelForMap(bodyHtml) {
  const labelFor = new Map();
  const labelRe = /<label\b([^>]*)>([\s\S]*?)<\/label>/gi;
  let m;
  while ((m = labelRe.exec(bodyHtml)) !== null) {
    const attrs = parseAttrs(m[1]);
    const txt = textContent(m[2]);
    if (attrs.for && txt) labelFor.set(attrs.for, txt);
  }
  return labelFor;
}

function extractIdTextMap(bodyHtml) {
  const map = new Map();
  const re = /<[A-Za-z][A-Za-z0-9:-]*\b([^>]*\bid\s*=\s*(?:"([^"]+)"|'([^']+)')[^>]*)>([\s\S]*?)<\/[A-Za-z][A-Za-z0-9:-]*>/gi;
  let m;
  while ((m = re.exec(bodyHtml)) !== null) {
    const id = m[2] || m[3];
    if (id && !map.has(id)) {
      const txt = textContent(m[4]);
      if (txt) map.set(id, txt);
    }
  }
  return map;
}

function precomputeChoiceGroups(bodyHtml) {
  const groups = [];
  const fieldsets = extractBalancedRanges(bodyHtml, 'fieldset');
  for (const fsRange of fieldsets) {
    const legM = /<legend\b[^>]*>([\s\S]*?)<\/legend>/i.exec(fsRange.raw);
    const lbl = legM ? textContent(legM[1]) : '';
    if (lbl) groups.push({ start: fsRange.start, end: fsRange.end, groupLabel: lbl });
  }
  for (const tag of ['div', 'section', 'span']) {
    const ranges = extractBalancedRanges(bodyHtml, tag);
    for (const r of ranges) {
      const openGt = r.raw.indexOf('>');
      if (openGt === -1) continue;
      const openTag = r.raw.slice(0, openGt);
      const attrs = parseAttrs(openTag.replace(/^<[A-Za-z0-9:-]+/, ''));
      const role = String(attrs.role || '').toLowerCase();
      if (role !== 'radiogroup' && role !== 'group') continue;
      if (attrs['aria-label'] || attrs['aria-labelledby']) {
        groups.push({
          start: r.start,
          end: r.end,
          groupLabel: attrs['aria-label'] || ('#' + attrs['aria-labelledby']),
        });
      }
    }
  }
  return groups;
}

function isInsideNamedFieldset(bodyHtml, offset, precomputedGroups) {
  const groups = Array.isArray(precomputedGroups) ? precomputedGroups : precomputeChoiceGroups(bodyHtml);
  for (const g of groups) {
    if (offset >= g.start && offset <= g.end) {
      return { grouped: true, groupLabel: g.groupLabel };
    }
  }
  return { grouped: false, groupLabel: '' };
}

function parseFormControls(bodyHtml) {
  const labelFor = extractLabelForMap(bodyHtml);
  const idText = extractIdTextMap(bodyHtml);
  const choiceGroups = precomputeChoiceGroups(bodyHtml);
  const controls = [];
  const ctrlRe = /<(input|select|textarea)\b([^>]*)>/gi;
  let m;
  while ((m = ctrlRe.exec(bodyHtml)) !== null) {
    const tag = m[1].toLowerCase();
    const attrs = parseAttrs(m[2]);
    const type = tag === 'input' ? String(attrs.type || 'text').toLowerCase() : tag;
    if (type === 'hidden') continue;

    let label = '';
    let labelSource = 'missing';
    if (attrs['aria-label']) {
      label = attrs['aria-label'].trim();
      labelSource = 'aria-label';
    } else if (attrs['aria-labelledby']) {
      const parts = attrs['aria-labelledby'].split(/\s+/).map((id) => idText.get(id) || '').filter(Boolean);
      if (parts.length) {
        label = parts.join(' ');
        labelSource = 'aria-labelledby';
      }
    } else if (attrs.id && labelFor.has(attrs.id)) {
      label = labelFor.get(attrs.id);
      labelSource = 'label[for]';
    } else {
      const wrapBefore = bodyHtml.slice(Math.max(0, m.index - 240), m.index);
      const openLabelIdx = wrapBefore.toLowerCase().lastIndexOf('<label');
      const closeLabelIdx = wrapBefore.toLowerCase().lastIndexOf('</label');
      if (openLabelIdx !== -1 && openLabelIdx > closeLabelIdx) {
        const afterEnd = bodyHtml.indexOf('</label>', m.index);
        if (afterEnd !== -1) {
          const snippet = bodyHtml.slice(Math.max(0, m.index - 240) + openLabelIdx, afterEnd + 8);
          const lblTxt = textContent(snippet);
          if (lblTxt) {
            label = lblTxt;
            labelSource = 'wrapping-label';
          }
        }
      }
    }
    if (!label && attrs.title) {
      label = attrs.title.trim();
      labelSource = 'title';
    }

    const isChoice = type === 'radio' || type === 'checkbox';
    const grp = isChoice ? isInsideNamedFieldset(bodyHtml, m.index, choiceGroups) : { grouped: true, groupLabel: '' };
    controls.push({
      tag,
      type,
      id: attrs.id || '',
      name: attrs.name || '',
      label,
      labelSource,
      required: Object.prototype.hasOwnProperty.call(attrs, 'required') || attrs['aria-required'] === 'true',
      grouped: grp.grouped,
      groupLabel: grp.groupLabel,
      offset: m.index,
    });
  }
  return controls;
}

function classifyReviewTier(counts, totalHotspots, lowConfMin) {
  const highRisk =
    counts.LOW_CONF_OCR > 0 ||
    counts.BROKEN_MATH > 0 ||
    counts.UNGROUPED_RADIO_CHECKBOX > 0 ||
    counts.FORM_FIELD >= 4 ||
    (lowConfMin !== null && lowConfMin < 80) ||
    totalHotspots >= 10;
  if (highRisk) return { reviewTier: 'full_at_15m', estimatedReviewMinutes: 15 };

  const moderateRisk =
    counts.DRAFT_ALT_TEXT > 0 ||
    counts.RESCUED_TABLE > 0 ||
    counts.POTENTIAL_KERNING > 0 ||
    counts.UNTRANSLATED_PLACEHOLDER > 0 ||
    counts.FORM_FIELD > 0 ||
    counts.UNVERIFIED_EXTERNAL_LINK >= 3 ||
    totalHotspots >= 3;
  if (moderateRisk) return { reviewTier: 'hotspot_pass_5m', estimatedReviewMinutes: 5 };

  return { reviewTier: 'quick_pass_2m', estimatedReviewMinutes: 2 };
}

/**
 * Deterministically analyzes an HTML document for human-attention hotspots.
 */
function analyzeReviewHotspots(html, opts = {}) {
  const rawHtml = String(html || '');
  const { title, lang } = getDocumentTitleAndLang(rawHtml);
  const bodyHtml = stripCodeAndHead(rawHtml);
  const maxItems = Math.max(10, Math.min(200, Number(opts.maxItems) || 100));

  const counts = Object.create(null);
  for (const t of HOTSPOT_TYPES) counts[t] = 0;
  const items = [];
  const pushItem = (type, severity, detail, snippet) => {
    counts[type] += 1;
    if (items.length < maxItems) {
      items.push({
        type,
        severity,
        detail,
        ...(snippet ? { snippet: String(snippet).slice(0, 140) } : {}),
      });
    }
  };

  // 1. DRAFT_ALT_TEXT (placeholder/draft alt, canonical ImageReview draft patterns, draft figcaptions, or missing alt on <img>)
  const isDraftAlt = (val) => DRAFT_ALT_RE.test(val) || Boolean(ImageReview && typeof ImageReview.isDraftDescription === 'function' && ImageReview.isDraftDescription(val));
  const imgRe = /<img\b([^>]*)>/gi;
  let im;
  let imgIndex = 0;
  while ((im = imgRe.exec(bodyHtml)) !== null) {
    imgIndex++;
    const attrs = parseAttrs(im[1]);
    const hasAlt = Object.prototype.hasOwnProperty.call(attrs, 'alt');
    const alt = hasAlt ? String(attrs.alt).trim() : '';
    const isDecorative = hasAlt && alt === '' && (attrs.role === 'presentation' || attrs['aria-hidden'] === 'true' || !DRAFT_ALT_RE.test(String(attrs.src || '')));
    if (!hasAlt) {
      pushItem('DRAFT_ALT_TEXT', 'high', `Image #${imgIndex} is missing an alt attribute.`, attrs.src || '');
    } else if (!isDecorative && isDraftAlt(alt)) {
      pushItem('DRAFT_ALT_TEXT', 'medium', `Image #${imgIndex} carries draft/placeholder alt text pending human review.`, alt);
    }
  }
  const figCapRe = /<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/gi;
  let fcm;
  let figCapIdx = 0;
  while ((fcm = figCapRe.exec(bodyHtml)) !== null) {
    figCapIdx++;
    const cap = textContent(fcm[1]);
    if (cap && isDraftAlt(cap)) {
      pushItem('DRAFT_ALT_TEXT', 'medium', `Figure caption #${figCapIdx} contains draft review instructions.`, cap);
    }
  }

  // 2. RESCUED_TABLE
  const tableRanges = extractBalancedRanges(bodyHtml, 'table');
  for (let i = 0; i < tableRanges.length; i++) {
    const tr = tableRanges[i];
    const capM = /<caption\b[^>]*>([\s\S]*?)<\/caption>/i.exec(tr.raw);
    const capTxt = capM ? textContent(capM[1]) : '';
    const beforeCtx = bodyHtml.slice(Math.max(0, tr.start - 400), tr.start);
    const isRescued =
      /\bdata-allo-(?:auto-)?rescued\b|\ballo-auto-rescued-tables\b|\bw25-table-wrap\b|\bw25-recovered\b/i.test(beforeCtx + ' ' + tr.raw.slice(0, 200)) ||
      /\b(?:recovered|rescued|data table\s+\d+|reconstructed)\b/i.test(capTxt);
    if (isRescued) {
      pushItem('RESCUED_TABLE', 'medium', `Table #${i + 1} was algorithmically recovered — verify headers, row spans, and numbers.`, capTxt || `Table ${i + 1}`);
    }
  }

  // 3. LOW_CONF_OCR
  const plain = textContent(bodyHtml);
  let lowConfMin = null;
  const confM = LOW_CONF_PCT_RE.exec(plain);
  if (confM) {
    const conf = parseFloat(confM[1]);
    if (Number.isFinite(conf)) {
      lowConfMin = conf;
      if (conf < 85) {
        pushItem('LOW_CONF_OCR', conf < 70 ? 'high' : 'medium', `OCR mean confidence reported as ${conf}% (below 85% review threshold).`, confM[0]);
      }
    }
  }
  const ocrM = OCR_MARKER_RE.exec(plain);
  if (ocrM && (lowConfMin === null || lowConfMin >= 85)) {
    pushItem('LOW_CONF_OCR', 'high', 'Document carries an OCR or vision-transcription draft marker requiring proofreading.', ocrM[0]);
  }

  // 4. FORM_FIELD & 5. UNGROUPED_RADIO_CHECKBOX
  const controls = parseFormControls(bodyHtml);
  for (const ctrl of controls) {
    const labelDesc = ctrl.label ? `"${ctrl.label.slice(0, 50)}"` : '(unlabeled)';
    pushItem(
      'FORM_FIELD',
      ctrl.label ? 'low' : 'high',
      `Form control <${ctrl.tag} type="${ctrl.type}"> ${labelDesc} (${ctrl.labelSource}).`,
      ctrl.name || ctrl.id || ctrl.type
    );
    if ((ctrl.type === 'radio' || ctrl.type === 'checkbox') && !ctrl.grouped) {
      pushItem(
        'UNGROUPED_RADIO_CHECKBOX',
        'high',
        `Choice input (${ctrl.type}) ${labelDesc} is not grouped inside a <fieldset> with <legend> or labeled group.`,
        ctrl.name || ctrl.id || ctrl.type
      );
    }
  }

  // 6. POTENTIAL_KERNING (line-by-line horizontal whitespace, preserving calendar/Snellen rows)
  const blockText = decodeHtmlEntities(
    bodyHtml
      .replace(/<\/?(?:p|div|li|tr|td|th|h[1-6]|br|section|article|caption|figcaption)[^>]*>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
  );
  const seenKern = new Set();
  for (const rawLine of blockText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || isCalendarOrSnellen(line)) continue;
    const spaced = line.match(SPACED_RUN_LINE_RE) || [];
    for (const run of spaced) {
      if (isCalendarOrSnellen(run) || seenKern.has(run)) continue;
      seenKern.add(run);
      pushItem('POTENTIAL_KERNING', 'medium', 'Spaced-letter kerning artifact detected.', run);
    }
    const faux = line.match(FAUX_BOLD_TOKEN_RE) || [];
    for (const tok of faux) {
      if (seenKern.has(tok)) continue;
      seenKern.add(tok);
      pushItem('POTENTIAL_KERNING', 'medium', 'Repeated faux-bold character run detected.', tok);
    }
  }

  // 7. UNTRANSLATED_PLACEHOLDER
  let pm;
  const seenPh = new Set();
  PLACEHOLDER_TOKEN_RE.lastIndex = 0;
  while ((pm = PLACEHOLDER_TOKEN_RE.exec(plain)) !== null) {
    const tok = pm[0];
    if (seenPh.has(tok)) continue;
    seenPh.add(tok);
    pushItem('UNTRANSLATED_PLACEHOLDER', 'high', 'Placeholder or unresolved template token found in document text.', tok);
  }
  if (!/^en(?:-|$)/i.test(lang)) {
    const leakM = NON_ENGLISH_ENGLISH_LEAK_RE.exec(plain);
    if (leakM) {
      pushItem('UNTRANSLATED_PLACEHOLDER', 'medium', `Non-English document (lang="${lang}") appears to contain untranslated English boilerplate.`, leakM[0]);
    }
    if (ComprehensiveQa && typeof ComprehensiveQa.detectDeclaredLangMismatch === 'function') {
      const baseLang = String(lang || '').trim().toLowerCase().split(/[-_]/)[0];
      const langCheck = ComprehensiveQa.detectDeclaredLangMismatch(plain, baseLang);
      if (langCheck && langCheck.code === 'declared-lang-script-mismatch') {
        pushItem('UNTRANSLATED_PLACEHOLDER', 'high', langCheck.detail, `lang="${lang}"`);
      }
    }
  }

  // 8. UNVERIFIED_EXTERNAL_LINK
  const linkRe = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
  let lm;
  const seenUrls = new Set();
  while ((lm = linkRe.exec(bodyHtml)) !== null) {
    const attrs = parseAttrs(lm[1]);
    const href = String(attrs.href || '').trim();
    if (!/^https?:\/\//i.test(href) || seenUrls.has(href)) continue;
    seenUrls.add(href);
    const isHttp = /^http:\/\//i.test(href);
    pushItem(
      'UNVERIFIED_EXTERNAL_LINK',
      isHttp ? 'medium' : 'low',
      isHttp ? 'Insecure http:// external link — verify HTTPS upgrade and destination.' : 'External https:// link — verify live destination and accessible link text.',
      href
    );
  }

  // 9. BROKEN_MATH (.temml-error, .katex-error, .mjx-merror, <merror>, or ParseError in role="math" spoken labels)
  const errSpanRe = /<(?:merror\b[^>]*>([\s\S]*?)<\/merror>|span\b[^>]*\bclass\s*=\s*(?:"[^"]*\b(?:temml-error|katex-error|mjx-merror)\b[^"]*"|'[^']*\b(?:temml-error|katex-error|mjx-merror)\b[^']*')[^>]*>([\s\S]*?)<\/span>)/gi;
  let emm;
  while ((emm = errSpanRe.exec(bodyHtml)) !== null) {
    const snip = textContent(emm[1] !== undefined ? emm[1] : emm[2]);
    pushItem('BROKEN_MATH', 'high', 'Broken math rendering error (.temml-error / .katex-error / <merror>) detected.', snip || 'math-render-error');
  }
  const roleMathCheckRe = /<[A-Za-z][A-Za-z0-9:-]*\b([^>]*\brole\s*=\s*(?:"math"|'math')[^>]*)>/gi;
  let rmc;
  while ((rmc = roleMathCheckRe.exec(bodyHtml)) !== null) {
    const attrs = parseAttrs(rmc[1]);
    const spoken = String(attrs['aria-label'] || attrs['data-allo-spoken'] || '').trim();
    if (spoken && MATH_ERROR_SPEECH_RE.test(spoken)) {
      pushItem('BROKEN_MATH', 'high', 'Math element spoken label contains ParseError or raw LaTeX failure text.', spoken);
    }
  }

  const totalHotspots = Object.values(counts).reduce((sum, n) => sum + n, 0);
  const { reviewTier, estimatedReviewMinutes } = classifyReviewTier(counts, totalHotspots, lowConfMin);

  return {
    schema: 'alloflow.review_hotspots.v1',
    title,
    lang,
    counts: Object.assign({}, counts),
    totalHotspots,
    items,
    truncatedItems: totalHotspots > items.length,
    lowConfidencePct: lowConfMin,
    reviewTier,
    estimatedReviewMinutes,
    advisoryOnly: true,
    complianceClaim: false,
    summary:
      totalHotspots === 0
        ? 'No automated review hotspots detected. Human spot-check (~2 min) is still required before publication.'
        : `${totalHotspots} hotspot(s) detected across ${HOTSPOT_TYPES.filter((t) => counts[t] > 0).length} category(ies). Suggested review tier: ${reviewTier} (~${estimatedReviewMinutes} min).`,
  };
}

/**
 * Idempotently injects a collapsible, keyboard-accessible, 0-axe-violation reviewer
 * hotspot overlay inside <main> without altering heading hierarchy or printed PDF output.
 */
function injectReviewHotspotOverlay(html, reportInput) {
  let out = stripInjectedOverlay(html);
  const report = reportInput && reportInput.schema === 'alloflow.review_hotspots.v1'
    ? reportInput
    : analyzeReviewHotspots(out);

  const css = [
    `<style ${OVERLAY_STYLE_MARKER}>`,
    '.allo-hotspot-overlay{max-width:960px;margin:0 auto 1rem;padding:0;background:#f8fafc;border:1.5px solid #475569;border-inline-start:5px solid #0b57d0;border-radius:8px;color:#0f172a;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-size:0.9rem;line-height:1.45;}',
    '.allo-hotspot-overlay details{margin:0;padding:0;}',
    '.allo-hotspot-overlay summary{cursor:pointer;padding:0.65rem 0.95rem;font-weight:700;color:#0f172a;min-height:36px;display:flex;align-items:center;gap:0.5rem;}',
    '.allo-hotspot-overlay summary:focus-visible,.allo-hotspot-overlay a:focus-visible{outline:3px solid #0b57d0;outline-offset:2px;}',
    '.allo-hotspot-body{padding:0 0.95rem 0.85rem;border-top:1px solid #cbd5e1;}',
    '.allo-hotspot-body p{margin:0.55rem 0;}',
    '.allo-hotspot-table{width:100%;border-collapse:collapse;margin:0.6rem 0;font-size:0.86rem;}',
    '.allo-hotspot-table th,.allo-hotspot-table td{border:1px solid #94a3b8;padding:0.35rem 0.55rem;text-align:start;color:#0f172a;background:#ffffff;}',
    '.allo-hotspot-table thead th{background:#e2e8f0;font-weight:700;}',
    '.allo-hotspot-list{margin:0.5rem 0 0;padding-inline-start:1.25rem;}',
    '.allo-hotspot-list li{margin:0.25rem 0;}',
    '@media (prefers-reduced-motion:reduce){.allo-hotspot-overlay *{transition:none!important;animation:none!important;}}',
    '@media (forced-colors:active){.allo-hotspot-overlay{border:2px solid CanvasText;}.allo-hotspot-overlay summary:focus-visible{outline:3px solid Highlight;}}',
    '@media print{[data-allo-hotspot-overlay]{display:none!important;}}',
    '</style>',
  ].join('');

  const rows = HOTSPOT_TYPES.map((t) => {
    const c = report.counts[t] || 0;
    return `<tr><th scope="row">${escapeHtml(t)}</th><td>${c}</td></tr>`;
  }).join('');

  const sampleList = (report.items || []).slice(0, 12).map((it) => {
    const snip = it.snippet ? ` — <code>${escapeHtml(it.snippet)}</code>` : '';
    return `<li><strong>${escapeHtml(it.type)}</strong> (${escapeHtml(it.severity)}): ${escapeHtml(it.detail)}${snip}</li>`;
  }).join('');

  const tierLabel = escapeHtml(report.reviewTier || 'quick_pass_2m');
  const mins = Number(report.estimatedReviewMinutes) || 2;
  const sectionHtml = [
    `<section class="allo-hotspot-overlay" ${OVERLAY_SECTION_MARKER} aria-label="Reviewer hotspots and screen-reader order preview">`,
    '  <details>',
    `    <summary>Reviewer Hotspots &amp; Screen-Reader Order Preview — ${report.totalHotspots} hotspot(s) · ${tierLabel} (~${mins} min)</summary>`,
    '    <div class="allo-hotspot-body">',
    `      <p><strong>Advisory only — never certifies conformance:</strong> ${escapeHtml(report.summary || '')}</p>`,
    '      <table class="allo-hotspot-table">',
    '        <caption>Hotspot counts by review category</caption>',
    '        <thead><tr><th scope="col">Category</th><th scope="col">Count</th></tr></thead>',
    `        <tbody>${rows}</tbody>`,
    '      </table>',
    sampleList ? `<p><strong>Sample items to verify first:</strong></p><ul class="allo-hotspot-list">${sampleList}</ul>` : '<p>No sample hotspot items flagged.</p>',
    '    </div>',
    '  </details>',
    '</section>',
  ].join('\n');

  if (/<\/head>/i.test(out)) {
    out = out.replace(/<\/head>/i, () => css + '\n</head>');
  } else {
    out = css + '\n' + out;
  }

  // Place cleanly right inside <main> (preserves landmark & heading hierarchy)
  if (/<main\b[^>]*>/i.test(out)) {
    out = out.replace(/(<main\b[^>]*>)/i, (_m, g1) => g1 + '\n' + sectionHtml);
  } else if (/<body\b[^>]*>/i.test(out)) {
    out = out.replace(/(<body\b[^>]*>)/i, (_m, g1) => g1 + '\n' + sectionHtml);
  } else {
    out = sectionHtml + '\n' + out;
  }
  return out;
}

function wpmDuration(words, wpm) {
  const sec = words > 0 ? Math.max(1, Math.round((words / wpm) * 60)) : 0;
  return { seconds: sec, minutes: +(sec / 60).toFixed(2) };
}

/**
 * Builds a structured, chapter-tagged screen-reader walkthrough with 150 WPM (1x)
 * and 325 WPM (2.2x) listen-time estimates.
 */
function buildSpeechWalkthrough(html, opts = {}) {
  const rawHtml = String(html || '');
  const { title, lang } = getDocumentTitleAndLang(rawHtml);
  const bodyHtml = stripCodeAndHead(rawHtml);
  const hotspots = opts.hotspots || analyzeReviewHotspots(rawHtml);

  // Chapter 1: Landmarks
  const landmarkItems = [];
  const lmRe = /<(header|nav|main|aside|footer|section|article)\b([^>]*)>/gi;
  let lmm;
  while ((lmm = lmRe.exec(bodyHtml)) !== null) {
    const tag = lmm[1].toLowerCase();
    const attrs = parseAttrs(lmm[2]);
    const role = attrs.role || ({
      header: 'banner',
      nav: 'navigation',
      main: 'main',
      aside: 'complementary',
      footer: 'contentinfo',
      section: attrs['aria-label'] || attrs['aria-labelledby'] ? 'region' : '',
      article: 'article',
    }[tag] || '');
    if (!role) continue;
    const label = attrs['aria-label'] || (attrs['aria-labelledby'] ? '#' + attrs['aria-labelledby'] : '');
    landmarkItems.push({
      announcement: label ? `${label}, ${role} landmark` : `${role} landmark`,
      role,
      tag,
      label,
      flag: '',
    });
  }
  // Explicit ARIA landmarks on non-landmark tags
  const expRe = /<(?:div|span|ul|ol|form)\b([^>]*\brole\s*=\s*(?:"(banner|navigation|main|complementary|contentinfo|region|search)"|'(banner|navigation|main|complementary|contentinfo|region|search)')[^>]*)>/gi;
  let em;
  while ((em = expRe.exec(bodyHtml)) !== null) {
    const attrs = parseAttrs(em[1]);
    const role = (em[2] || em[3]).toLowerCase();
    const label = attrs['aria-label'] || (attrs['aria-labelledby'] ? '#' + attrs['aria-labelledby'] : '');
    landmarkItems.push({
      announcement: label ? `${label}, ${role} landmark` : `${role} landmark`,
      role,
      tag: 'explicit-role',
      label,
      flag: role === 'region' && !label ? 'unnamed-region' : '',
    });
  }

  // Chapter 2: Headings
  const headingItems = [];
  const hRe = /<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi;
  let hm;
  let prevLevel = 0;
  while ((hm = hRe.exec(bodyHtml)) !== null) {
    const level = Number(hm[1]);
    const txt = textContent(hm[2]);
    const skipped = prevLevel > 0 && level > prevLevel + 1;
    headingItems.push({
      announcement: `Heading level ${level}, ${txt || '(empty heading)'}`,
      level,
      text: txt,
      flag: !txt ? 'empty-heading' : skipped ? `heading-skip-${prevLevel}-to-${level}` : '',
    });
    prevLevel = level;
  }

  // Chapter 3: Tables
  const tableItems = [];
  const tableRanges = extractBalancedRanges(bodyHtml, 'table');
  for (let i = 0; i < tableRanges.length; i++) {
    const tbl = tableRanges[i].raw;
    const capM = /<caption\b[^>]*>([\s\S]*?)<\/caption>/i.exec(tbl);
    const caption = capM ? textContent(capM[1]) : '';
    const trMatches = tbl.match(/<tr\b[\s\S]*?<\/tr>/gi) || [];
    const headerCells = (tbl.match(/<th\b[^>]*>([\s\S]*?)<\/th>/gi) || []).map((th) => textContent(th));
    const maxCols = trMatches.reduce((mx, row) => {
      let colSum = 0;
      const cellOpenRe = /<(?:th|td)\b([^>]*)>/gi;
      let cm;
      while ((cm = cellOpenRe.exec(row)) !== null) {
        const csM = /\bcolspan\s*=\s*(?:"(\d+)"|'(\d+)'|(\d+))/i.exec(cm[1] || '');
        const cs = csM ? Math.max(1, Math.min(40, Number(csM[1] || csM[2] || csM[3]) || 1)) : 1;
        colSum += cs;
      }
      return Math.max(mx, colSum);
    }, 0);
    const emptyCells = (tbl.match(/<td\b[^>]*>\s*<\/td>/gi) || []).length;
    tableItems.push({
      announcement: `Table ${i + 1}${caption ? ', ' + caption : ''}, ${trMatches.length} rows by ${maxCols} columns${headerCells.length ? ', headers: ' + headerCells.slice(0, 6).join(', ') : ''}`,
      rows: trMatches.length,
      cols: maxCols,
      caption,
      headers: headerCells.slice(0, 12),
      flag: emptyCells > 0 ? 'has-empty-td' : headerCells.length === 0 ? 'missing-th' : '',
    });
  }

  // Chapter 4: Images & Alt Text
  const imageItems = [];
  const imgRe = /<img\b([^>]*)>/gi;
  let im;
  let imgIdx = 0;
  while ((im = imgRe.exec(bodyHtml)) !== null) {
    imgIdx++;
    const attrs = parseAttrs(im[1]);
    const hasAlt = Object.prototype.hasOwnProperty.call(attrs, 'alt');
    const alt = hasAlt ? String(attrs.alt).trim() : '';
    let announcement;
    let flag = '';
    if (!hasAlt) {
      announcement = `Graphic ${imgIdx}, missing alternative text`;
      flag = 'missing-alt';
    } else if (alt === '') {
      announcement = `Graphic ${imgIdx}, decorative (skipped by screen readers)`;
      flag = 'decorative';
    } else if (DRAFT_ALT_RE.test(alt)) {
      announcement = `Graphic ${imgIdx}, ${alt}`;
      flag = 'draft-alt';
    } else {
      announcement = `Graphic ${imgIdx}, ${alt}`;
    }
    imageItems.push({ announcement, alt, hasAlt, flag });
  }

  // Chapter 5: Form Controls
  const controls = parseFormControls(bodyHtml);
  const formItems = controls.map((c) => {
    const req = c.required ? ', required' : '';
    const grp = (c.type === 'radio' || c.type === 'checkbox') && c.groupLabel ? `, in group ${c.groupLabel}` : '';
    const flag = !c.label
      ? 'missing-label'
      : (c.type === 'radio' || c.type === 'checkbox') && !c.grouped
        ? 'ungrouped-choice'
        : '';
    return {
      announcement: `${c.label || 'Unlabeled'}, ${c.type}${req}${grp}`,
      type: c.type,
      label: c.label,
      labelSource: c.labelSource,
      required: c.required,
      grouped: c.grouped,
      flag,
    };
  });

  // Chapter 6: Links
  const linkItems = [];
  const aRe = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
  let am;
  while ((am = aRe.exec(bodyHtml)) !== null) {
    const attrs = parseAttrs(am[1]);
    if (!Object.prototype.hasOwnProperty.call(attrs, 'href')) continue;
    const href = String(attrs.href || '').trim();
    const txt = textContent(am[2]) || attrs['aria-label'] || '';
    const hrefKind = /^#/.test(href)
      ? 'internal'
      : /^mailto:/i.test(href)
        ? 'mailto'
        : /^tel:/i.test(href)
          ? 'tel'
          : /^http:\/\//i.test(href)
            ? 'external-http'
            : /^https:\/\//i.test(href)
              ? 'external-https'
              : 'relative';
    const flag = !txt ? 'empty-link-text' : GENERIC_LINK_TEXT_RE.test(txt) ? 'generic-link-text' : hrefKind === 'external-http' ? 'insecure-http' : '';
    linkItems.push({
      announcement: `Link, ${txt || '(empty link text)'} (${hrefKind})`,
      text: txt,
      href,
      hrefKind,
      flag,
    });
  }

  const mkChapter = (id, label, items) => {
    const chapterText = items.map((it) => it.announcement).join(' ');
    const wc = countWords(chapterText);
    const t150 = wpmDuration(wc, 150);
    const t325 = wpmDuration(wc, 325);
    return {
      id,
      label,
      itemCount: items.length,
      wordCount: wc,
      wpm150Seconds: t150.seconds,
      wpm325Seconds: t325.seconds,
      flaggedCount: items.filter((it) => it.flag && it.flag !== 'decorative').length,
      items,
    };
  };

  // MathML & [role="math"] walkthrough inventory (always returned on wt.mathSummary; opt-in chapter via includeMathChapter: true)
  const mathItems = [];
  const mathErrRe = /<(?:merror\b[^>]*>([\s\S]*?)<\/merror>|span\b[^>]*\bclass\s*=\s*(?:"[^"]*\b(?:temml-error|katex-error|mjx-merror)\b[^"]*"|'[^']*\b(?:temml-error|katex-error|mjx-merror)\b[^']*')[^>]*>([\s\S]*?)<\/span>)/gi;
  let meM;
  while ((meM = mathErrRe.exec(bodyHtml)) !== null) {
    const rawErr = textContent(meM[1] !== undefined ? meM[1] : meM[2]);
    mathItems.push({
      announcement: `Math equation [PARSE ERROR]: ${rawErr || 'render error'}`,
      spoken: rawErr,
      flag: 'math-render-error',
    });
  }
  const mathElRe = /<math\b([^>]*)>([\s\S]*?)<\/math>/gi;
  let mathM;
  let mathIdx = 0;
  while ((mathM = mathElRe.exec(bodyHtml)) !== null) {
    mathIdx++;
    const attrs = parseAttrs(mathM[1]);
    const preceding = bodyHtml.slice(Math.max(0, mathM.index - 400), mathM.index);
    const parentRoleM = /<span\b([^>]*\brole\s*=\s*(?:"math"|'math')[^>]*)>\s*$/i.exec(preceding);
    const parentAttrs = parentRoleM ? parseAttrs(parentRoleM[1]) : Object.create(null);
    const spoken = String(attrs['aria-label'] || attrs.alttext || parentAttrs['aria-label'] || parentAttrs['data-allo-spoken'] || '').trim();
    const flag = !spoken ? 'missing-math-speech' : (MATH_ERROR_SPEECH_RE.test(spoken) ? 'math-parse-error-speech' : '');
    mathItems.push({
      announcement: `Math ${mathIdx}, ${spoken || '(missing spoken label)'}`,
      spoken,
      flag,
    });
  }
  const mathChapter = mkChapter('math', 'Math Equations', mathItems);

  const chapters = [
    mkChapter('landmarks', 'Landmarks', landmarkItems),
    mkChapter('headings', 'Headings', headingItems),
    mkChapter('tables', 'Tables', tableItems),
    mkChapter('images', 'Images & Alt Text', imageItems),
    mkChapter('forms', 'Form Controls', formItems),
    mkChapter('links', 'Links', linkItems),
    ...(opts.includeMathChapter === true ? [mathChapter] : []),
  ];

  const docPlainText = textContent(bodyHtml);
  const docWords = countWords(docPlainText);
  const w150 = wpmDuration(docWords, 150);
  const w325 = wpmDuration(docWords, 325);

  return {
    schema: 'alloflow.speech_walkthrough.v1',
    title,
    lang,
    wordCount: docWords,
    readingTime: {
      wpm150Seconds: w150.seconds,
      wpm150Minutes: w150.minutes,
      wpm325Seconds: w325.seconds,
      wpm325Minutes: w325.minutes,
    },
    chapters,
    mathSummary: mathChapter,
    hotspots,
    advisoryOnly: true,
    complianceClaim: false,
    scope: 'Simulated speech walkthrough generated from static HTML structure — not a substitute for human NVDA, JAWS, or VoiceOver testing.',
  };
}

function fmtTime(seconds) {
  const s = Math.max(0, Math.round(Number(seconds) || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return m > 0 ? `${m}m ${rem}s` : `${rem}s`;
}

/**
 * Renders a lightweight, searchable, clickable-chapter HTML view of a speech walkthrough.
 */
function renderSpeechWalkthroughHtml(walkthrough) {
  const wt = walkthrough && walkthrough.schema === 'alloflow.speech_walkthrough.v1'
    ? walkthrough
    : { title: 'Untitled Document', lang: 'en', wordCount: 0, readingTime: { wpm150Seconds: 0, wpm150Minutes: 0, wpm325Seconds: 0, wpm325Minutes: 0 }, chapters: [], hotspots: null };

  const navLinks = (wt.chapters || []).map((ch) =>
    `<li><a href="#chapter-${escapeHtml(ch.id)}">${escapeHtml(ch.label)} (${ch.itemCount})</a></li>`
  ).join('');

  const chapterSections = (wt.chapters || []).map((ch) => {
    const rows = (ch.items || []).map((it, idx) => {
      const flagBadge = it.flag ? `<span class="badge badge-${it.flag === 'decorative' ? 'info' : 'warn'}">${escapeHtml(it.flag)}</span>` : '<span class="badge badge-ok">ok</span>';
      return `<li class="wt-item" data-search="${escapeHtml((it.announcement + ' ' + (it.flag || '')).toLowerCase())}"><span class="wt-idx">${idx + 1}.</span> ${escapeHtml(it.announcement)} ${flagBadge}</li>`;
    }).join('\n');
    return [
      `<section class="wt-chapter" id="chapter-${escapeHtml(ch.id)}" aria-labelledby="h-${escapeHtml(ch.id)}">`,
      `  <h2 id="h-${escapeHtml(ch.id)}">${escapeHtml(ch.label)} <span class="ch-meta">(${ch.itemCount} items · ${fmtTime(ch.wpm150Seconds)} at 150 WPM · ${ch.flaggedCount} flagged)</span></h2>`,
      rows ? `  <ol class="wt-list">\n${rows}\n  </ol>` : '  <p class="empty-msg">No items in this chapter.</p>',
      '</section>',
    ].join('\n');
  }).join('\n');

  const hs = wt.hotspots;
  const hotspotBlock = hs
    ? `<section class="kpi-row" aria-label="Review hotspot summary">` +
      `<div class="kpi"><p class="kpi-val">${hs.totalHotspots}</p><p class="kpi-lbl">Total Hotspots</p></div>` +
      `<div class="kpi"><p class="kpi-val">${escapeHtml(hs.reviewTier)}</p><p class="kpi-lbl">Suggested Tier (~${hs.estimatedReviewMinutes} min)</p></div>` +
      `<div class="kpi"><p class="kpi-val">${fmtTime(wt.readingTime.wpm150Seconds)}</p><p class="kpi-lbl">Listen Time (150 WPM / 1x)</p></div>` +
      `<div class="kpi"><p class="kpi-val">${fmtTime(wt.readingTime.wpm325Seconds)}</p><p class="kpi-lbl">Listen Time (325 WPM / 2.2x)</p></div>` +
      `</section>`
    : '';

  const safeData = escapeJsonForScript({ title: wt.title, lang: wt.lang, wordCount: wt.wordCount });

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline';">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Speech Walkthrough — ${escapeHtml(wt.title)}</title>
<style>
  :root{--bg:#ffffff;--ink:#0f172a;--muted:#475569;--navy:#0f2942;--border:#cbd5e1;--panel:#f8fafc;--focus:#0b57d0;}
  *{box-sizing:border-box}
  body{margin:0;padding:0;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:var(--bg);color:var(--ink);line-height:1.55;overflow-wrap:anywhere;}
  h1,h2,h3,p,li,code{overflow-wrap:anywhere;}
  .skip-link{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;}
  .skip-link:focus{position:fixed;left:0.75rem;top:0.75rem;width:auto;height:auto;clip-path:none;background:var(--navy);color:#fff;padding:0.55rem 0.9rem;border-radius:6px;z-index:100;font-weight:700;text-decoration:none;outline:3px solid var(--focus);outline-offset:2px;}
  header.wt-head{background:var(--navy);color:#fff;padding:1.25rem 1.5rem;}
  header.wt-head h1{margin:0 0 0.25rem;font-size:1.4rem;}
  header.wt-head p{margin:0;font-size:0.9rem;color:#e2e8f0;}
  .wrap{max-width:960px;margin:0 auto;padding:1.1rem 1.25rem 2.5rem;}
  .notice{background:#fffbeb;border:1px solid #d97706;border-inline-start:4px solid #b45309;border-radius:6px;padding:0.65rem 0.9rem;margin:0 0 1rem;color:#451a03;font-size:0.9rem;}
  .notice p{margin:0;}
  nav.ch-nav ul{list-style:none;padding:0;margin:0 0 1rem;display:flex;flex-wrap:wrap;gap:0.45rem;}
  nav.ch-nav a{display:inline-flex;align-items:center;min-height:36px;padding:0.35rem 0.75rem;border:1px solid var(--border);border-radius:6px;background:var(--panel);color:var(--ink);text-decoration:none;font-weight:600;font-size:0.86rem;}
  a:focus-visible,input:focus-visible,button:focus-visible{outline:3px solid var(--focus);outline-offset:2px;}
  .kpi-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:0.65rem;margin:0 0 1rem;}
  .kpi{background:var(--panel);border:1px solid var(--border);border-radius:8px;padding:0.65rem 0.85rem;}
  .kpi-val{margin:0;font-size:1.15rem;font-weight:800;color:var(--navy);}
  .kpi-lbl{margin:0;font-size:0.8rem;color:var(--muted);}
  .search-bar{display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center;margin:0 0 1rem;}
  .search-bar label{font-weight:700;font-size:0.9rem;}
  .search-bar input{flex:1;min-width:220px;min-height:36px;padding:0.4rem 0.65rem;border:1.5px solid #64748b;border-radius:6px;font-size:0.9rem;}
  .search-bar button{min-height:36px;padding:0.4rem 0.8rem;border:1.5px solid var(--navy);border-radius:6px;background:#fff;color:var(--navy);font-weight:700;cursor:pointer;}
  .wt-chapter{border:1px solid var(--border);border-radius:8px;padding:0.85rem 1rem;margin:0 0 1rem;}
  .wt-chapter h2{margin:0 0 0.5rem;font-size:1.1rem;color:var(--navy);}
  .ch-meta{font-size:0.84rem;font-weight:500;color:var(--muted);}
  .wt-list{margin:0;padding-inline-start:1.25rem;list-style:none;}
  .wt-item{padding:0.35rem 0;border-bottom:1px solid #f1f5f9;font-size:0.9rem;}
  .wt-item[hidden]{display:none;}
  .wt-idx{font-weight:700;color:var(--muted);margin-inline-end:0.35rem;}
  .badge{display:inline-block;padding:0.1rem 0.45rem;border-radius:999px;font-size:0.75rem;font-weight:700;margin-inline-start:0.35rem;}
  .badge-ok{background:#dcfce7;color:#14532d;}
  .badge-warn{background:#fef3c7;color:#78350f;}
  .badge-info{background:#e0f2fe;color:#0c4a6e;}
  .empty-msg{color:var(--muted);font-style:italic;margin:0;}
  footer.wt-foot{border-top:1px solid var(--border);margin-top:1.5rem;padding-top:0.75rem;font-size:0.84rem;color:var(--muted);}
  @media (prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important;}}
  @media (forced-colors:active){.wt-chapter,.kpi,nav.ch-nav a{border:2px solid CanvasText;}a:focus-visible,input:focus-visible,button:focus-visible{outline:3px solid Highlight;}}
  @media print{.search-bar,nav.ch-nav,.skip-nav,.skip-link{display:none!important;}}
</style>
</head>
<body>
<nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main-content">Skip to main content</a></nav>
<header class="wt-head">
  <h1>Screen-Reader Speech Walkthrough</h1>
  <p>${escapeHtml(wt.title)} · lang="${escapeHtml(wt.lang)}" · ${wt.wordCount} document words</p>
</header>
<main id="main-content" class="wrap">
  <div class="notice" role="note"><p><strong>Advisory simulation only:</strong> Simulated speech walkthrough — not a substitute for human NVDA/JAWS/VoiceOver testing. Automated checks never certify WCAG 2.2 AA or PDF/UA conformance.</p></div>
  ${hotspotBlock}
  <nav class="ch-nav" aria-label="Walkthrough chapters"><ul>${navLinks}</ul></nav>
  <div class="search-bar">
    <label for="wt-search">Filter items:</label>
    <input id="wt-search" type="search" placeholder="Search headings, tables, alt text, flags...">
    <button type="button" id="wt-clear">Clear</button>
    <span id="wt-status" role="status" aria-live="polite"></span>
  </div>
  ${chapterSections}
</main>
<footer class="wt-foot wrap"><p>Generated offline by AlloFlow Wave 34 speech walkthrough analyzer.</p></footer>
<script id="wt-meta" type="application/json">${safeData}</script>
<script>(function(){var inp=document.getElementById('wt-search'),btn=document.getElementById('wt-clear'),st=document.getElementById('wt-status'),items=document.querySelectorAll('.wt-item');function apply(){var q=String(inp&&inp.value||'').trim().toLowerCase(),shown=0;for(var i=0;i<items.length;i++){var hay=items[i].getAttribute('data-search')||'';var ok=!q||hay.indexOf(q)!==-1;if(ok){items[i].removeAttribute('hidden');shown++;}else{items[i].setAttribute('hidden','');}}if(st)st.textContent=q?(shown+' of '+items.length+' items match'):(items.length+' total items');}if(inp)inp.addEventListener('input',apply);if(btn)btn.addEventListener('click',function(){if(inp)inp.value='';apply();if(inp)inp.focus();});apply();})();</script>
</body>
</html>
`;
}

module.exports = {
  HOTSPOT_TYPES,
  escapeHtml,
  analyzeReviewHotspots,
  injectReviewHotspotOverlay,
  buildSpeechWalkthrough,
  renderSpeechWalkthroughHtml,
};
