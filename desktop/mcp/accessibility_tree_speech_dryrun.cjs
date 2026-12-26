'use strict';

/**
 * Automated Accessibility-Tree & Math/Form Speech Dry Run (Deterministic, Zero AI).
 *
 * Inspects the REAL accessibility surface that assistive technologies (NVDA, JAWS,
 * VoiceOver) actually receive, complementing HTML linters (axe-core, IBM Equal Access)
 * and PDF structural validation (veraPDF):
 *
 *   1. Live Chromium CDP Accessibility Tree (`Accessibility.getFullAXTree`) on the
 *      remediated HTML: checks computed accessible names for form controls, radio/checkbox
 *      groupings, table header/caption ergonomics, landmarks, heading hierarchy, link
 *      clarity, and alt-text quality (placeholder/filename/excessive verbosity).
 *   2. MathML & Spoken-Math Speech Dry Run: audits every `<math>` element's `aria-label`
 *      and `alttext` (plus optional `sre_loader.js` evaluation) for missing labels, leaked
 *      raw LaTeX commands, unit/Greek phrasing artifacts ("normal V", "triangle", "Lamda"),
 *      and particle-charge superscript artifacts ("raised to the plus power", "the plus power of pi").
 *   3. PDF Tag Tree & Interactive Form Speech Dry Run (when PDF bytes/path are provided):
 *      uses offline `pdf.js` to inspect `/StructTreeRoot` role coverage and verify AcroForm
 *      widget annotations carry non-empty accessible tooltips (`/TU` / `alternativeText`).
 *
 * Note: An automated accessibility-tree and speech dry run catches structural and phrasing
 * regressions deterministically; it does not replace real screen-reader testing by people
 * with disabilities and does not certify legal WCAG or PDF/UA conformance.
 */

const fs = require('fs');
const path = require('path');
const { isDraftDescription } = require('./remediation_image_review.cjs');

/**
 * Pure audit of a single spoken math label (`aria-label` or `alttext`).
 * Returns an array of defect codes + human-readable detail strings.
 */
function auditSpokenMathLabel(spoken, rawLatex = '') {
  const issues = [];
  const s = String(spoken || '').trim();
  if (!s) {
    issues.push({ code: 'math-missing-speech', severity: 'fail', detail: 'Math element has no spoken aria-label or alttext.' });
    return issues;
  }
  if (/\\(?:frac|sqrt|sum|int|mathrm|mathbf|Delta|Lambda|hbar|pi|gamma|mu|sigma|alpha|beta)\b|[_^]\{/.test(s)) {
    issues.push({ code: 'math-raw-latex-leak', severity: 'fail', detail: 'Spoken math label still contains raw LaTeX syntax: "' + s.slice(0, 90) + '".' });
  }
  if (/\bnormal\s+(?:[A-Za-z]|volts?|seconds?|meters?|watts?|hertz|joules?|kelvin|newtons?)\b/.test(s)) {
    issues.push({ code: 'math-sre-normal-unit', severity: 'warn', detail: 'Speech Rule Engine "normal <unit>" artifact detected: "' + s.slice(0, 90) + '".' });
  }
  if (/\bLamda\b/.test(s)) {
    issues.push({ code: 'math-sre-lamda-typo', severity: 'warn', detail: 'Misspelled "Lamda" (should be "Lambda") in spoken math: "' + s.slice(0, 90) + '".' });
  }
  if (/\bitalic\s+h\s+over\s+two\s+pi\b/i.test(s)) {
    issues.push({ code: 'math-sre-hbar-verbose', severity: 'warn', detail: 'Verbose "italic h over two pi" phrasing for h-bar: "' + s.slice(0, 90) + '".' });
  }
  if (/\btriangle\b/i.test(s) && /\\Delta|Δ/.test(String(rawLatex || ''))) {
    issues.push({ code: 'math-sre-delta-triangle', severity: 'warn', detail: 'Delta spoken as "triangle" instead of "Delta": "' + s.slice(0, 90) + '".' });
  }
  if (/\b(?:raised to the (?:plus|minus) power|the (?:plus|minus) power of\s+(?:e|pi|mu|k|tau|w|z)|to the (?:plus|minus) power)\b/i.test(s)) {
    issues.push({
      code: 'math-sre-charge-superscript',
      severity: 'warn',
      detail: 'Particle charge superscript spoken as an exponent ("plus/minus power"): "' + s.slice(0, 100) + '".',
    });
  }
  return issues;
}

const RTL_LANG_BASE_SET = new Set(['ar', 'fa', 'he', 'iw', 'ps', 'prs', 'sd', 'ug', 'ur', 'yi', 'ckb', 'dv', 'ks', 'ku']);

/**
 * Pure audit of live Chromium DOM/layout/contrast/reflow/target-size/anchor telemetry.
 * Works identically on real Playwright page evaluations and synthetic unit tests.
 */
function analyzeDomLayoutAudit(domAudit) {
  const audit = domAudit && typeof domAudit === 'object' ? domAudit : null;
  if (!audit) return { findings: [], layoutSummary: null };
  const findings = [];
  const addFinding = (severity, category, code, detail, sample) => {
    findings.push({ severity, category, code, detail, ...(sample && sample.length ? { sample } : {}) });
  };

  // 1. Live computed CSS color contrast (WCAG 1.4.3 / 1.4.6)
  const contrastItems = Array.isArray(audit.contrastViolations) ? audit.contrastViolations : [];
  const contrastFails = contrastItems.filter((c) => c && (c.severity === 'fail' || Number(c.ratio) < 3.0));
  const contrastWarns = contrastItems.filter((c) => c && c.severity !== 'fail' && Number(c.ratio) >= 3.0);
  if (contrastFails.length) {
    addFinding(
      'fail',
      'contrast',
      'computed-color-contrast',
      contrastFails.length + ' visible text element(s) fail severe computed CSS contrast (< 3.0:1, or large-text < 3.0:1).',
      contrastFails.slice(0, 5).map((c) => `${c.selector || 'text'} (${Number(c.ratio).toFixed(2)}:1, ${c.fg} on ${c.bg}) "${String(c.sample || '').slice(0, 40)}"`),
    );
  }
  if (contrastWarns.length) {
    addFinding(
      'warn',
      'contrast',
      'computed-color-contrast-aa',
      contrastWarns.length + ' normal-text element(s) fall below WCAG 2.2 AA computed contrast (3.0–4.49:1).',
      contrastWarns.slice(0, 5).map((c) => `${c.selector || 'text'} (${Number(c.ratio).toFixed(2)}:1, ${c.fg} on ${c.bg}) "${String(c.sample || '').slice(0, 40)}"`),
    );
  }

  // 2. WCAG 1.4.10 Reflow at 320px CSS viewport width
  const reflow = audit.reflow320 && typeof audit.reflow320 === 'object' ? audit.reflow320 : null;
  const overflowPx = reflow ? Math.max(0, Math.round(Number(reflow.scrollWidth || 0) - Number(reflow.viewportWidth || 320))) : 0;
  const overflowOffenders = reflow && Array.isArray(reflow.offenders) ? reflow.offenders : [];
  if (overflowPx > 24) {
    addFinding(
      'fail',
      'reflow',
      'reflow-horizontal-overflow-320px',
      `Document overflows a 320px CSS viewport by ${overflowPx}px (WCAG 1.4.10 Reflow failure: horizontal scrolling required).`,
      overflowOffenders.slice(0, 5).map((o) => `${o.selector || 'el'} (${Math.round(Number(o.right || 0))}px > ${Math.round(Number(reflow.viewportWidth || 320))}px)`),
    );
  } else if (overflowPx > 4) {
    addFinding(
      'warn',
      'reflow',
      'reflow-horizontal-overflow-320px',
      `Document slightly overflows a 320px CSS viewport by ${overflowPx}px (verify WCAG 1.4.10 Reflow).`,
      overflowOffenders.slice(0, 5).map((o) => `${o.selector || 'el'} (${Math.round(Number(o.right || 0))}px > ${Math.round(Number(reflow.viewportWidth || 320))}px)`),
    );
  }

  // 3. WCAG 2.5.8 Target Size (Minimum 24x24 CSS px, excluding inline text links)
  const smallTargets = Array.isArray(audit.smallTargets) ? audit.smallTargets : [];
  if (smallTargets.length) {
    addFinding(
      'warn',
      'targets',
      'small-interactive-target-24px',
      smallTargets.length + ' non-inline interactive control(s) measure smaller than 24×24 CSS px (WCAG 2.5.8 Target Size Minimum).',
      smallTargets.slice(0, 5).map((t) => `${t.selector || t.tag || 'control'} (${Math.round(Number(t.width || 0))}×${Math.round(Number(t.height || 0))}px)`),
    );
  }

  // 4. Broken internal #fragment links (including skip links)
  const brokenAnchors = Array.isArray(audit.brokenAnchors) ? audit.brokenAnchors : [];
  if (brokenAnchors.length) {
    addFinding(
      'fail',
      'links',
      'broken-internal-anchor',
      brokenAnchors.length + ' internal #anchor link(s) reference an element id that does not exist in the document.',
      brokenAnchors.slice(0, 5).map((a) => `${a.href || '#'} ("${String(a.text || '').slice(0, 50)}")`),
    );
  }

  // 5. Duplicate DOM IDs (breaks label[for], aria-labelledby, and skip links)
  const duplicateIds = Array.isArray(audit.duplicateIds) ? audit.duplicateIds : [];
  if (duplicateIds.length) {
    addFinding(
      'fail',
      'structure',
      'duplicate-dom-id',
      duplicateIds.length + ' duplicate id attribute(s) detected in DOM (corrupts ARIA and <label for> references).',
      duplicateIds.slice(0, 5).map((d) => `#${d.id} (×${d.count})`),
    );
  }

  // 6. RTL language / dir consistency
  const docLang = String(audit.docLang || '').trim().toLowerCase();
  const docDir = String(audit.docDir || '').trim().toLowerCase();
  const langBase = docLang.split(/[-_]/)[0] || '';
  const rtlDirMismatch = Boolean(langBase && RTL_LANG_BASE_SET.has(langBase) && docDir !== 'rtl');
  if (rtlDirMismatch) {
    addFinding(
      'fail',
      'language',
      'rtl-lang-missing-dir',
      `Document declares RTL language lang="${audit.docLang}" without dir="rtl" on <html> or <body>.`,
      [`lang="${audit.docLang}" dir="${audit.docDir || '(unset)'}"`],
    );
  }

  return {
    findings,
    layoutSummary: {
      computedContrastFailures: contrastFails.length,
      computedContrastWarnings: contrastWarns.length,
      reflow320pxOverflowPx: overflowPx,
      smallTargets24px: smallTargets.length,
      brokenAnchors: brokenAnchors.length,
      duplicateIds: duplicateIds.length,
      rtlDirMismatch,
    },
  };
}

/**
 * Pure audit of an array of CDP `Accessibility.getFullAXTree` nodes.
 * Works identically on real Chromium CDP output and synthetic unit-test trees.
 */
function analyzeAccessibilityTree(axNodes, domHints = {}) {
  const nodes = Array.isArray(axNodes) ? axNodes : [];
  const byId = new Map();
  for (const n of nodes) {
    if (n && n.nodeId !== undefined) byId.set(n.nodeId, n);
  }
  const roleOf = (n) => String((n && n.role && n.role.value) || '').trim();
  const nameOf = (n) => String((n && n.name && n.name.value) || '').replace(/\s+/g, ' ').trim();
  const propOf = (n, propName) => {
    const props = (n && Array.isArray(n.properties)) ? n.properties : [];
    const hit = props.find((p) => p && p.name === propName);
    return hit && hit.value ? hit.value.value : undefined;
  };

  // Build parent map so we can inspect enclosing fieldset/group/radiogroup names
  const parentOf = new Map();
  for (const n of nodes) {
    const kids = (n && Array.isArray(n.childIds)) ? n.childIds : [];
    for (const cid of kids) parentOf.set(cid, n.nodeId);
  }
  const nearestGroupName = (nodeId) => {
    let cur = parentOf.get(nodeId);
    let hops = 0;
    while (cur !== undefined && hops < 12) {
      const p = byId.get(cur);
      if (!p) break;
      const r = roleOf(p);
      if (r === 'group' || r === 'radiogroup' || r === 'region' || r === 'fieldset') {
        const nm = nameOf(p);
        if (nm) return nm;
      }
      cur = parentOf.get(cur);
      hops++;
    }
    return '';
  };

  const findings = [];
  const transcript = [];
  const addFinding = (severity, category, code, detail, sample) => {
    findings.push({ severity, category, code, detail, ...(sample ? { sample } : {}) });
  };

  // 1. Headings
  const headings = [];
  const FORM_ROLES = new Set(['textbox', 'checkbox', 'radio', 'combobox', 'listbox', 'spinbutton', 'searchbox', 'slider', 'switch']);
  const formControls = [];
  const unlabeledControls = [];
  const verboseControls = [];
  const dupControlMap = new Map();
  const ungroupedRadios = [];

  const tables = [];
  const tablesMissingHeaders = [];
  const tablesMissingCaption = [];

  const links = [];
  const emptyLinks = [];
  const rawUrlLinks = [];
  const genericLinks = [];

  const buttons = [];
  const unlabeledButtons = [];

  const images = [];
  const badAltImages = [];
  let draftAltCount = 0;
  const verboseAltImages = [];

  const landmarks = { main: 0, banner: 0, navigation: [], region: [] };

  for (const n of nodes) {
    if (!n || n.ignored) continue;
    const role = roleOf(n);
    const name = nameOf(n);

    if (role === 'main') landmarks.main++;
    else if (role === 'banner') landmarks.banner++;
    else if (role === 'navigation') landmarks.navigation.push(name);
    else if (role === 'region') landmarks.region.push(name);

    if (role === 'heading') {
      const level = Number(propOf(n, 'level')) || 0;
      headings.push({ level, name });
      if (transcript.length < 40 && name) transcript.push('Heading level ' + level + ': ' + name);
    } else if (FORM_ROLES.has(role)) {
      const grp = nearestGroupName(n.nodeId);
      const checked = propOf(n, 'checked');
      formControls.push({ role, name, group: grp, checked });
      if (!name) {
        unlabeledControls.push(role);
      } else {
        if (name.length > 180) verboseControls.push(name.slice(0, 80));
        const key = role + '|' + grp.toLowerCase() + '|' + name.toLowerCase();
        dupControlMap.set(key, (dupControlMap.get(key) || 0) + 1);
      }
      if (role === 'radio' && !grp) {
        ungroupedRadios.push(name || '(unnamed radio)');
      }
      if (transcript.length < 40) {
        const spokenRole = role === 'textbox' ? 'edit text' : role;
        const grpPrefix = grp ? grp + ', ' : '';
        transcript.push(grpPrefix + (name || '[UNLABELED]') + ', ' + spokenRole + (checked ? ', ' + checked : ''));
      }
    } else if (role === 'table') {
      // Count descendant columnheader / rowheader nodes
      let colHeaders = 0;
      let rowHeaders = 0;
      let rowCount = 0;
      const stack = Array.isArray(n.childIds) ? n.childIds.slice() : [];
      const seen = new Set();
      while (stack.length) {
        const cid = stack.pop();
        if (seen.has(cid)) continue;
        seen.add(cid);
        const cn = byId.get(cid);
        if (!cn) continue;
        const cr = roleOf(cn);
        if (cr === 'columnheader') colHeaders++;
        else if (cr === 'rowheader') rowHeaders++;
        else if (cr === 'row') rowCount++;
        if (Array.isArray(cn.childIds) && cr !== 'table') {
          for (const k of cn.childIds) stack.push(k);
        }
      }
      tables.push({ name, colHeaders, rowHeaders, rowCount });
      if (rowCount >= 2 && colHeaders === 0 && rowHeaders === 0) tablesMissingHeaders.push(name || '(untitled table)');
      if (rowCount >= 2 && !name) tablesMissingCaption.push('table (' + rowCount + ' rows)');
      if (transcript.length < 40) {
        transcript.push('Table' + (name ? ' "' + name + '"' : ' (untitled)') + ', ' + rowCount + ' rows, ' + colHeaders + ' column headers');
      }
    } else if (role === 'link') {
      links.push(name);
      if (!name) emptyLinks.push('(empty link)');
      else if (/^https?:\/\//i.test(name)) rawUrlLinks.push(name.slice(0, 70));
      else if (/^(?:click here|here|read more|more|link|download)$/i.test(name)) genericLinks.push(name);
    } else if (role === 'button') {
      buttons.push(name);
      if (!name) unlabeledButtons.push('(unnamed button)');
    } else if (role === 'image' || role === 'img') {
      images.push(name);
      if (name) {
        if (isDraftDescription(name)) {
          draftAltCount++;
        } else if (/^(?:image|photo|picture|graphic|logo|icon|img|screenshot|untitled|figure)(?:\s*\d+)?(?:\.[a-z]{3,4})?$/i.test(name) || /\.(?:png|jpe?g|gif|webp|svg|bmp)$/i.test(name)) {
          badAltImages.push(name.slice(0, 70));
        } else if (/^(?:image of|picture of|photo of|graphic of)\s+/i.test(name)) {
          badAltImages.push('redundant prefix: ' + name.slice(0, 70));
        }
        if (name.length > 260) verboseAltImages.push(name.slice(0, 80) + ' (' + name.length + ' chars)');
      }
    }
  }

  // Heading hierarchy checks
  let headingSkips = 0;
  let dupConsecHeadings = 0;
  const h1Count = headings.filter((h) => h.level === 1).length;
  for (let i = 1; i < headings.length; i++) {
    if (headings[i].level > headings[i - 1].level + 1) headingSkips++;
    if (headings[i].name && headings[i].name.toLowerCase() === headings[i - 1].name.toLowerCase()) dupConsecHeadings++;
  }
  if (h1Count === 0) addFinding('fail', 'headings', 'missing-h1', 'No level-1 heading found in the accessibility tree.');
  else if (h1Count > 1) addFinding('warn', 'headings', 'multiple-h1', 'Found ' + h1Count + ' level-1 headings; prefer a single primary document title <h1>.');
  if (headingSkips > 0) addFinding('warn', 'headings', 'heading-level-skip', 'Detected ' + headingSkips + ' skipped heading level jump(s) in screen-reader outline.');
  if (dupConsecHeadings > 0) addFinding('warn', 'headings', 'duplicate-consecutive-heading', 'Detected ' + dupConsecHeadings + ' consecutive duplicate heading(s).');

  // Form control checks
  if (unlabeledControls.length) {
    addFinding('fail', 'forms', 'unlabeled-form-control', unlabeledControls.length + ' form control(s) have no computed accessible name for screen readers.', unlabeledControls.slice(0, 5));
  }
  if (ungroupedRadios.length) {
    addFinding('warn', 'forms', 'ungrouped-radio-buttons', ungroupedRadios.length + ' radio button(s) lack an enclosing named fieldset/radiogroup legend.', ungroupedRadios.slice(0, 5));
  }
  const dupControls = Array.from(dupControlMap.entries()).filter(([, c]) => c > 1).map(([k, c]) => k + ' (x' + c + ')');
  if (dupControls.length) {
    addFinding('warn', 'forms', 'duplicate-control-names', dupControls.length + ' form control name(s) repeat inside the same group (confusing in NVDA/JAWS form-field lists).', dupControls.slice(0, 5));
  }
  if (verboseControls.length) {
    addFinding('warn', 'forms', 'verbose-control-label', verboseControls.length + ' form control label(s) exceed 180 characters (causes speech fatigue).', verboseControls.slice(0, 3));
  }

  // Table checks
  if (tablesMissingHeaders.length) {
    addFinding('fail', 'tables', 'table-missing-headers', tablesMissingHeaders.length + ' data table(s) have zero column/row headers in the accessibility tree.', tablesMissingHeaders.slice(0, 5));
  }
  if (tablesMissingCaption.length) {
    addFinding('warn', 'tables', 'table-missing-caption', tablesMissingCaption.length + ' data table(s) have no accessible caption or aria-label.', tablesMissingCaption.slice(0, 5));
  }

  // Link, button, landmark & image checks
  if (emptyLinks.length) {
    addFinding('fail', 'links', 'empty-link-name', emptyLinks.length + ' link(s) have no computed accessible name for screen readers.', emptyLinks.slice(0, 5));
  }
  if (unlabeledButtons.length) {
    addFinding('fail', 'forms', 'unlabeled-button', unlabeledButtons.length + ' button(s) have no computed accessible name for screen readers.', unlabeledButtons.slice(0, 5));
  }
  if (landmarks.main === 0 && nodes.length >= 10 && headings.length >= 1) {
    addFinding('warn', 'landmarks', 'missing-main-landmark', 'No <main> landmark found in the accessibility tree (screen-reader users cannot jump directly to primary content).');
  }
  if (landmarks.navigation.length >= 2) {
    const navSeen = new Set();
    let unnamedNavs = 0;
    let dupNavs = 0;
    for (const navName of landmarks.navigation) {
      const normNav = navName.toLowerCase();
      if (!normNav) unnamedNavs++;
      else if (navSeen.has(normNav)) dupNavs++;
      else navSeen.add(normNav);
    }
    if (unnamedNavs > 0 || dupNavs > 0) {
      addFinding(
        'warn',
        'landmarks',
        'unlabeled-multiple-nav-landmarks',
        'Multiple navigation landmarks (' + landmarks.navigation.length + ') lack unique accessible names (add distinct aria-label attributes).',
        landmarks.navigation.map((nm) => nm || '(unnamed nav)').slice(0, 5)
      );
    }
  }
  if (rawUrlLinks.length) {
    addFinding('warn', 'links', 'raw-url-link-name', rawUrlLinks.length + ' link(s) announce raw http(s):// URLs to screen readers.', rawUrlLinks.slice(0, 5));
  }
  if (genericLinks.length) {
    addFinding('warn', 'links', 'generic-link-name', genericLinks.length + ' link(s) use non-descriptive text ("click here", "read more").', genericLinks.slice(0, 5));
  }
  if (draftAltCount) addFinding('fail', 'images', 'draft-alt-placeholder', draftAltCount + ' image name(s) contain draft instructions in the accessibility tree.');
  if (badAltImages.length) {
    addFinding('warn', 'images', 'suspicious-alt-text', badAltImages.length + ' image(s) have placeholder, filename, or redundant-prefix alt text.', badAltImages.slice(0, 5));
  }
  if (verboseAltImages.length) {
    addFinding('info', 'images', 'long-alt-text', verboseAltImages.length + ' image(s) have alt text longer than 260 characters (consider moving detail into figcaption or adjacent summary).', verboseAltImages.slice(0, 3));
  }

  // Math audit (passed in from DOM inspection)
  const mathItems = Array.isArray(domHints.mathItems) ? domHints.mathItems : [];
  let mathFailed = 0;
  let mathWarned = 0;
  const mathSamples = [];
  for (const mi of mathItems) {
    const label = mi.ariaLabel || mi.alttext || '';
    const probs = auditSpokenMathLabel(label, mi.latex || '');
    for (const pr of probs) {
      if (pr.severity === 'fail') mathFailed++;
      else mathWarned++;
      if (mathSamples.length < 8) mathSamples.push(pr.code + ': ' + pr.detail);
    }
    if (transcript.length < 40 && label) {
      transcript.push('Math: ' + label.slice(0, 100));
    }
  }
  if (mathFailed > 0) {
    addFinding('fail', 'math', 'math-speech-failures', mathFailed + ' MathML equation(s) have missing spoken labels or leaked LaTeX commands.', mathSamples.slice(0, 5));
  }
  if (mathWarned > 0) {
    addFinding('warn', 'math', 'math-speech-artifacts', mathWarned + ' MathML equation(s) have Speech Rule Engine phrasing artifacts (units, Greek, or charge superscripts).', mathSamples.slice(0, 5));
  }

  // Live DOM/layout/contrast/reflow/target-size/anchor audit (optional, passed from Chromium or tests)
  const domLayout = analyzeDomLayoutAudit(domHints && domHints.domAudit);
  for (const lf of domLayout.findings) findings.push(lf);

  const failCount = findings.filter((f) => f.severity === 'fail').length;
  const warnCount = findings.filter((f) => f.severity === 'warn').length;
  return {
    status: failCount > 0 ? 'failed' : (warnCount > 0 ? 'warn' : 'passed'),
    failCount,
    warnCount,
    findings,
    axSummary: {
      totalNodes: nodes.length,
      h1Count,
      headingCount: headings.length,
      headingSkips,
      dupConsecHeadings,
      mainLandmarks: landmarks.main,
      navLandmarkCount: landmarks.navigation.length,
      linkCount: links.length,
      emptyLinkCount: emptyLinks.length,
      rawUrlLinkCount: rawUrlLinks.length,
      buttonCount: buttons.length,
      unlabeledButtonCount: unlabeledButtons.length,
      imageCount: images.length,
      tableCount: tables.length,
      tablesMissingHeaders: tablesMissingHeaders.length,
    },
    formSummary: {
      controlCount: formControls.length,
      unlabeledCount: unlabeledControls.length,
      ungroupedRadioCount: ungroupedRadios.length,
      duplicateNameGroups: dupControls.length,
      verboseLabelCount: verboseControls.length,
    },
    mathSummary: {
      equationCount: mathItems.length,
      failedLabels: mathFailed,
      speechArtifacts: mathWarned,
    },
    ...(domLayout.layoutSummary ? { layoutSummary: domLayout.layoutSummary } : {}),
    sampleTranscript: transcript.slice(0, 25),
    scope: 'Automated Chromium Accessibility Tree (CDP), computed CSS contrast, 320px Reflow, 24px Target Size, MathML speech, and PDF structure/form dry run; does not replace testing with people using NVDA, JAWS, or VoiceOver and does not certify legal WCAG or PDF/UA conformance.',
  };
}

/**
 * Runs the live headless Chromium CDP Accessibility Tree + MathML Speech + optional PDF
 * `/StructTreeRoot` & AcroForm `/TU` dry run on real HTML (and optional PDF bytes/path).
 */
async function _launchChromiumWithFallback(chromium) {
  let privacyArgs = [];
  try {
    const core = require('./remediation_pdf_core.cjs');
    if (core && Array.isArray(core.CHROMIUM_PRIVACY_ARGS)) privacyArgs = core.CHROMIUM_PRIVACY_ARGS.slice();
  } catch (_) {}
  const attempts = [
    { headless: true, args: privacyArgs },
    { headless: true, channel: 'chrome', args: privacyArgs },
    { headless: true, channel: 'msedge', args: privacyArgs },
  ];
  let lastErr = null;
  for (const opts of attempts) {
    try {
      return await chromium.launch(opts);
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('No Chromium/Chrome/Edge browser available');
}

function _loadPlaywrightChromium() {
  try {
    const m = require('playwright-core');
    if (m && m.chromium) return m.chromium;
  } catch (_) {}
  try {
    const m = require('playwright');
    if (m && m.chromium) return m.chromium;
  } catch (_) {}
  try {
    const chromium = require('@playwright/test').chromium;
    if (chromium) return chromium;
  } catch (_) {}
  throw new Error('Playwright (playwright-core, playwright, or @playwright/test) is unavailable for AXTree dry-run.');
}

function readPdfBoundedNoFollow(filePath, maxBytes = 128 * 1024 * 1024) {
  const ls = fs.lstatSync(filePath);
  if (ls.isSymbolicLink() || !ls.isFile() || ls.size > maxBytes) {
    throw new Error('PDF file rejected for Stage 2 dry-run (symlink, non-file, or exceeds size limit).');
  }
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile() || st.size > maxBytes) {
      throw new Error('PDF file rejected for Stage 2 dry-run (non-file or exceeds size limit).');
    }
    return fs.readFileSync(fd);
  } finally {
    fs.closeSync(fd);
  }
}

async function runAccessibilityTreeSpeechDryRun({ html, pdfPath, pdfBase64, assetsRoot, maxPdfPages = 30, timeoutMs = 60000, signal = null, browser: existingBrowser = null } = {}) {
  const stepTimeout = Math.max(5000, Math.min(180000, Number(timeoutMs) || 60000));
  if (signal && signal.aborted) throw signal.reason || new Error('Stage 2 AXTree dry-run cancelled.');
  const assetRoots = Array.from(new Set([
    assetsRoot ? path.resolve(assetsRoot) : null,
    process.env.ALLOFLOW_MCP_ASSETS_DIR ? path.resolve(process.env.ALLOFLOW_MCP_ASSETS_DIR) : null,
    path.resolve(__dirname, '..', 'assets'),
    path.resolve(__dirname, '..', '..'),
    __dirname,
  ].filter(Boolean)));
  const ownsBrowser = !existingBrowser;
  const browser = existingBrowser || await _launchChromiumWithFallback(_loadPlaywrightChromium());
  let context = null;
  let pdfContext = null;
  let onAbort = null;
  const abortPromise = signal
    ? new Promise((_res, rej) => {
      onAbort = () => {
        if (pdfContext) try { pdfContext.close().catch(() => {}); } catch (_) {}
        if (context) try { context.close().catch(() => {}); } catch (_) {}
        rej(signal.reason || new Error('Stage 2 AXTree dry-run cancelled.'));
      };
      signal.addEventListener('abort', onAbort, { once: true });
    })
    : null;
  if (abortPromise) abortPromise.catch(() => {});
  const withStepTimeout = (promise, label) => {
    Promise.resolve(promise).catch(() => {});
    let timer = null;
    const tmo = new Promise((_res, rej) => {
      timer = setTimeout(() => rej(new Error(`Stage 2 AXTree dry-run ${label} timed out after ${stepTimeout}ms`)), stepTimeout);
      if (timer && typeof timer.unref === 'function') timer.unref();
    });
    const racers = abortPromise ? [promise, tmo, abortPromise] : [promise, tmo];
    return Promise.race(racers).finally(() => { if (timer) clearTimeout(timer); });
  };
  try {
    // Isolate untrusted HTML with JS disabled, service workers blocked, and zero network egress.
    context = await withStepTimeout(
      browser.newContext({ viewport: { width: 1280, height: 900 }, javaScriptEnabled: false, offline: true, serviceWorkers: 'block' }),
      'context creation',
    );
    await context.route('**/*', (route) => {
      const u = route.request().url();
      if (u === 'about:blank' || /^data:(?:image\/(?:png|jpeg|jpg|gif|webp|avif)|font\/)/i.test(u)) {
        return route.continue();
      }
      return route.abort('blockedbyclient');
    });
    const page = await withStepTimeout(context.newPage(), 'page creation');
    await withStepTimeout(
      page.setContent(String(html || '<!DOCTYPE html><html lang="en"><head><title>Empty</title></head><body></body></html>'), {
        waitUntil: 'load',
        timeout: stepTimeout,
      }),
      'setContent',
    );

    // 1. Live CDP Accessibility Tree
    const cdp = await withStepTimeout(context.newCDPSession(page), 'cdp session');
    const axResp = await withStepTimeout(cdp.send('Accessibility.getFullAXTree'), 'getFullAXTree');
    const axNodes = (axResp && Array.isArray(axResp.nodes)) ? axResp.nodes : [];

    // 2. DOM MathML + live computed CSS contrast, target size (24px), broken #anchors, duplicate IDs, RTL dir
    const domHints = await withStepTimeout(page.evaluate(() => {
      const mathEls = Array.from(document.querySelectorAll('math'));
      const mathItems = mathEls.map((m) => ({
        ariaLabel: m.getAttribute('aria-label') || '',
        alttext: m.getAttribute('alttext') || '',
        latex: m.getAttribute('data-allo-latex') || (m.querySelector('annotation[encoding="application/x-tex"]') && m.querySelector('annotation[encoding="application/x-tex"]').textContent) || '',
      }));

      const parseRgba = (raw) => {
        const m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)$/i.exec(String(raw || '').trim());
        if (!m) return null;
        return [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])];
      };
      const composite = (fg, bg) => {
        const a = Math.max(0, Math.min(1, fg[3]));
        return [
          fg[0] * a + bg[0] * (1 - a),
          fg[1] * a + bg[1] * (1 - a),
          fg[2] * a + bg[2] * (1 - a),
          1,
        ];
      };
      const relLum = (rgb) => {
        const c = rgb.slice(0, 3).map((v) => {
          const s = v / 255;
          return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
      };
      const contrastRatio = (c1, c2) => {
        const l1 = relLum(c1);
        const l2 = relLum(c2);
        return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      };
      const toHex = (c) => '#' + c.slice(0, 3).map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
      const shortSel = (el) => {
        if (!el || !el.tagName) return 'el';
        const tag = el.tagName.toLowerCase();
        if (el.id) return tag + '#' + el.id.slice(0, 32);
        const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/).filter(Boolean)[0] : '';
        return cls ? tag + '.' + cls.slice(0, 32) : tag;
      };
      const isHiddenOrSrOnly = (el, cs) => {
        if (!cs) return true;
        if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return true;
        if (el.closest('[hidden], [aria-hidden="true"]')) return true;
        let p = el.parentElement;
        let hops = 0;
        while (p && p.nodeType === 1 && hops < 25) {
          const pcs = window.getComputedStyle(p);
          if (pcs && (pcs.display === 'none' || pcs.visibility === 'hidden' || Number(pcs.opacity) === 0)) return true;
          p = p.parentElement;
          hops++;
        }
        const rect = el.getBoundingClientRect();
        if (rect.width <= 1 && rect.height <= 1) return true;
        if (rect.right < -200 || rect.bottom < -200) return true;
        return false;
      };
      const effectiveBg = (el) => {
        const layers = [];
        let cur = el;
        let hops = 0;
        while (cur && cur.nodeType === 1 && hops < 30) {
          const cs = window.getComputedStyle(cur);
          if (cs && cs.backgroundImage && cs.backgroundImage !== 'none' && /gradient|url\(/i.test(cs.backgroundImage)) {
            return null; // Cannot compute exact luminance over gradient/image without pixel sampling
          }
          const rgba = parseRgba(cs && cs.backgroundColor);
          if (rgba && rgba[3] > 0) {
            layers.push(rgba);
            if (rgba[3] >= 0.999) break;
          }
          cur = cur.parentElement;
          hops++;
        }
        let acc = [255, 255, 255, 1];
        for (let i = layers.length - 1; i >= 0; i--) acc = composite(layers[i], acc);
        return acc;
      };

      // Computed CSS contrast scan (bounded to 1,200 elements)
      const contrastViolations = [];
      const allEls = Array.from(document.querySelectorAll('body *')).slice(0, 1200);
      for (const el of allEls) {
        if (contrastViolations.length >= 25) break;
        const tag = el.tagName ? el.tagName.toLowerCase() : '';
        if (tag === 'script' || tag === 'style' || tag === 'svg' || tag === 'math' || tag === 'noscript' || tag === 'template') continue;
        if (el.closest('svg, math, template, noscript')) continue;
        let directText = '';
        for (const ch of el.childNodes) {
          if (ch.nodeType === 3 && ch.nodeValue && ch.nodeValue.trim()) {
            directText += ' ' + ch.nodeValue.trim();
          }
        }
        directText = directText.trim();
        if (!directText) continue;
        const cs = window.getComputedStyle(el);
        if (isHiddenOrSrOnly(el, cs)) continue;
        const fgRaw = parseRgba(cs.color);
        if (!fgRaw || fgRaw[3] === 0) continue;
        const bg = effectiveBg(el);
        if (!bg) continue;
        const fg = fgRaw[3] < 0.999 ? composite(fgRaw, bg) : fgRaw;
        const ratio = contrastRatio(fg, bg);
        const fontPx = parseFloat(cs.fontSize) || 16;
        const weight = cs.fontWeight === 'bold' || cs.fontWeight === 'bolder' ? 700 : (parseInt(cs.fontWeight, 10) || 400);
        const isLarge = fontPx >= 24 || (fontPx >= 18.67 && weight >= 700);
        const required = isLarge ? 3.0 : 4.5;
        if (ratio < required - 0.05) {
          contrastViolations.push({
            selector: shortSel(el),
            ratio: Number(ratio.toFixed(2)),
            fg: toHex(fg),
            bg: toHex(bg),
            isLarge,
            severity: ratio < 3.0 ? 'fail' : 'warn',
            sample: directText.slice(0, 50),
          });
        }
      }

      // WCAG 2.5.8 Target Size Minimum (24x24 CSS px) for non-inline interactive controls
      const smallTargets = [];
      const interactiveEls = Array.from(document.querySelectorAll('button, input:not([type="hidden"]), select, summary, a[href], [role="button"]')).slice(0, 500);
      for (const el of interactiveEls) {
        if (smallTargets.length >= 20) break;
        const cs = window.getComputedStyle(el);
        if (isHiddenOrSrOnly(el, cs)) continue;
        const tag = el.tagName.toLowerCase();
        // WCAG 2.5.8 Inline exception: links constrained inside running sentences/lists/cells
        if (tag === 'a' && cs.display === 'inline' && el.closest('p, li, td, th, dd, dt, blockquote, figcaption')) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0 && (rect.width < 23.5 || rect.height < 23.5)) {
          smallTargets.push({
            selector: shortSel(el),
            tag,
            width: Number(rect.width.toFixed(1)),
            height: Number(rect.height.toFixed(1)),
          });
        }
      }

      // Duplicate DOM IDs & broken internal #fragment links
      const idCounts = new Map();
      for (const el of document.querySelectorAll('[id]')) {
        const id = el.getAttribute('id');
        if (!id) continue;
        idCounts.set(id, (idCounts.get(id) || 0) + 1);
      }
      const duplicateIds = [];
      for (const [id, count] of idCounts.entries()) {
        if (count > 1 && duplicateIds.length < 20) duplicateIds.push({ id, count });
      }
      const brokenAnchors = [];
      for (const a of document.querySelectorAll('a[href^="#"]')) {
        if (brokenAnchors.length >= 20) break;
        const href = String(a.getAttribute('href') || '').trim();
        if (href === '#' || href.toLowerCase() === '#top') continue;
        const rawTarget = href.slice(1);
        let decodedTarget = rawTarget;
        try { decodedTarget = decodeURIComponent(rawTarget); } catch (_) {}
        if (!idCounts.has(decodedTarget) && !idCounts.has(rawTarget) && !document.getElementsByName(decodedTarget).length) {
          brokenAnchors.push({ href, text: String(a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60) });
        }
      }

      const docLang = (document.documentElement && document.documentElement.getAttribute('lang')) || '';
      const docDir = (document.documentElement && document.documentElement.getAttribute('dir'))
        || (document.body && document.body.getAttribute('dir'))
        || '';

      return {
        mathItems,
        domAudit: {
          contrastViolations,
          smallTargets,
          duplicateIds,
          brokenAnchors,
          docLang,
          docDir,
        },
      };
    }), 'domHints');

    // 2b. WCAG 1.4.10 Reflow check at 320px CSS viewport width (reuses the already-open Chromium page)
    try {
      await withStepTimeout(page.setViewportSize({ width: 320, height: 640 }), 'reflow 320px resize');
      const reflow320 = await withStepTimeout(page.evaluate(() => {
        const vw = window.innerWidth || 320;
        const sw = Math.max(
          document.documentElement ? document.documentElement.scrollWidth : 0,
          document.body ? document.body.scrollWidth : 0,
        );
        const offenders = [];
        if (sw > vw + 4) {
          const all = Array.from(document.querySelectorAll('body *')).slice(0, 800);
          for (const el of all) {
            if (offenders.length >= 8) break;
            const cs = window.getComputedStyle(el);
            if (!cs || cs.display === 'none' || cs.visibility === 'hidden') continue;
            // Skip children inside an intentionally scrollable horizontal container (e.g. .table-wrap)
            let p = el.parentElement;
            let inScroller = false;
            while (p && p !== document.body && p !== document.documentElement) {
              const pcs = window.getComputedStyle(p);
              if (pcs && (pcs.overflowX === 'auto' || pcs.overflowX === 'scroll' || pcs.overflowX === 'hidden')) {
                inScroller = true;
                break;
              }
              p = p.parentElement;
            }
            if (inScroller) continue;
            const rect = el.getBoundingClientRect();
            if (rect.right > vw + 4 && rect.width > vw * 0.5) {
              const tag = el.tagName.toLowerCase();
              const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/).filter(Boolean)[0] : '';
              offenders.push({
                selector: el.id ? `${tag}#${el.id.slice(0, 32)}` : (cls ? `${tag}.${cls.slice(0, 32)}` : tag),
                right: Number(rect.right.toFixed(1)),
                width: Number(rect.width.toFixed(1)),
              });
            }
          }
        }
        return { viewportWidth: vw, scrollWidth: sw, offenders };
      }), 'reflow 320px evaluation');
      if (domHints && domHints.domAudit) domHints.domAudit.reflow320 = reflow320;
    } catch (_) {
      // Non-fatal if viewport resize is unsupported in a custom mock browser
    }

    const report = analyzeAccessibilityTree(axNodes, domHints);

    // 3. Optional PDF /StructTreeRoot & AcroForm /TU dry run via offline pdf.js
    let b64 = pdfBase64 || '';
    if (!b64 && pdfPath && fs.existsSync(pdfPath)) {
      b64 = readPdfBoundedNoFollow(pdfPath).toString('base64');
    }
    if (b64) {
      const findAsset = (cands) => {
        for (const base of assetRoots) {
          for (const c of cands) {
            const p = path.join(base, c);
            if (fs.existsSync(p)) return p;
          }
        }
        return null;
      };
      const pdfjsPath = findAsset(['runtime_assets/document/pdfjs-3.11.174/pdf.min.js', 'vendor/pdfjs.min.js', 'vendor/pdf.min.js']);
      const workerPath = findAsset(['runtime_assets/document/pdfjs-3.11.174/pdf.worker.min.js', 'vendor/pdf.worker.min.js']);
      if (pdfjsPath) {
        pdfContext = await withStepTimeout(
          browser.newContext({ serviceWorkers: 'block', javaScriptEnabled: true, offline: true }),
          'pdf context creation',
        );
        await pdfContext.route('**/*', (route) => {
          const u = route.request().url();
          if (u === 'about:blank' || /^data:application\/javascript;base64,/i.test(u)) {
            return route.continue();
          }
          return route.abort('blockedbyclient');
        });
        const pdfPage = await withStepTimeout(pdfContext.newPage(), 'pdf page creation');
        await withStepTimeout(pdfPage.setContent('<!DOCTYPE html><html><head><meta charset="utf-8"></head><body></body></html>', { timeout: stepTimeout }), 'pdf setContent');
        await withStepTimeout(pdfPage.addScriptTag({ path: pdfjsPath }), 'pdf addScriptTag');
        const workerUrl = workerPath ? 'data:application/javascript;base64,' + readPdfBoundedNoFollow(workerPath, 32 * 1024 * 1024).toString('base64') : '';
        const pdfStruct = await withStepTimeout(pdfPage.evaluate(async ({ b64, workerUrl, maxPdfPages }) => {
          if (workerUrl) window.pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;
          const bin = atob(b64);
          const u8 = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
          const pdf = await window.pdfjsLib.getDocument({ data: u8 }).promise;
          const roles = {};
          let pagesWithStruct = 0;
          let widgetCount = 0;
          let unlabeledWidgets = 0;
          const unlabeledSamples = [];
          const cap = Math.min(pdf.numPages, maxPdfPages);
          const walk = (node) => {
            if (!node || typeof node !== 'object') return;
            if (node.role) roles[node.role] = (roles[node.role] || 0) + 1;
            if (Array.isArray(node.children)) for (const c of node.children) walk(c);
          };
          try {
            for (let pn = 1; pn <= cap; pn++) {
              const pg = await pdf.getPage(pn);
              try {
                const st = await pg.getStructTree();
                if (st) {
                  pagesWithStruct++;
                  walk(st);
                }
                const annots = await pg.getAnnotations();
                for (const a of annots || []) {
                  if (a && a.subtype === 'Widget') {
                    widgetCount++;
                    const tip = String(a.alternativeText || a.fieldName || '').trim();
                    if (!a.alternativeText || !String(a.alternativeText).trim()) {
                      unlabeledWidgets++;
                      if (unlabeledSamples.length < 5) unlabeledSamples.push('p' + pn + ': ' + (tip || '(unnamed widget)'));
                    }
                  }
                }
              } finally {
                if (pg && typeof pg.cleanup === 'function') pg.cleanup();
              }
            }
          } finally {
            await pdf.destroy();
          }
          return {
            pageCount: pdf.numPages,
            pagesChecked: cap,
            pagesWithStruct,
            roles,
            widgetCount,
            unlabeledWidgets,
            unlabeledSamples,
          };
        }, { b64, workerUrl, maxPdfPages }), 'pdf struct evaluation');

        report.pdfStructSummary = pdfStruct;
        if (pdfStruct.pagesWithStruct === 0) {
          report.findings.push({
            severity: 'fail',
            category: 'pdf-struct',
            code: 'pdf-no-struct-tree',
            detail: 'PDF has no /StructTreeRoot tags on checked pages; screen readers cannot navigate headings or tables.',
          });
          report.failCount++;
          report.status = 'failed';
        }
        if (pdfStruct.pageCount > pdfStruct.pagesChecked) {
          report.findings.push({
            severity: 'warn',
            category: 'pdf-struct',
            code: 'pdf-pages-truncated',
            detail: 'Checked ' + pdfStruct.pagesChecked + ' of ' + pdfStruct.pageCount + ' PDF page(s) (maxPdfPages=' + maxPdfPages + '); remaining pages were not inspected in Stage 2 dry-run.',
          });
          report.warnCount++;
          if (report.status === 'passed') report.status = 'warn';
        }
        if (pdfStruct.unlabeledWidgets > 0) {
          report.findings.push({
            severity: 'warn',
            category: 'pdf-forms',
            code: 'pdf-widget-missing-tooltip',
            detail: pdfStruct.unlabeledWidgets + ' of ' + pdfStruct.widgetCount + ' PDF AcroForm widget(s) lack a /TU accessible tooltip.',
            sample: pdfStruct.unlabeledSamples,
          });
          report.warnCount++;
          if (report.status === 'passed') report.status = 'warn';
        }
      }
    }

    return report;
  } finally {
    if (signal && onAbort) {
      try { signal.removeEventListener('abort', onAbort); } catch (_) {}
    }
    if (pdfContext) await pdfContext.close().catch(() => {});
    if (context) await context.close().catch(() => {});
    if (ownsBrowser) await browser.close().catch(() => {});
  }
}

module.exports = {
  auditSpokenMathLabel,
  analyzeDomLayoutAudit,
  analyzeAccessibilityTree,
  runAccessibilityTreeSpeechDryRun,
};
