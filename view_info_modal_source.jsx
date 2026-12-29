/**
 * AlloFlow — Info Modal Module
 *
 * Five-tab modal: About, Atlas, Features, Privacy, and Open Source. Includes
 * keyboard-accessible navigation, live catalog data, guided workflows, privacy
 * data paths, and dependency attribution.
 *
 * Extracted from AlloFlowANTI.txt lines 21436-21610 (May 2026) — the largest
 * single block in the modal sweep.
 *
 * Required props:
 *   handleSetInfoModalTabToAbout / Atlas / Features / Privacy / OpenSource — switch tabs
 *   handleSetShowInfoModalToFalse   — close handler
 *   infoModalTab                    — 'about' | 'atlas' | 'features' | 'privacy' | 'opensource'
 *   safeRemoveItem                  — localStorage helper (for wizard reset)
 *   setShowInfoModal                — direct setter (used in wizard-reset flow)
 *   setShowWizard                   — opens the onboarding wizard
 *   t                               — translation function
 *
 * Icons (read from window globals): a long list — see body. All accessed
 * via `window.X` so the module stays decoupled from imports.
 */

// Fills {name} placeholders. Used after t() so a missing key and a found key
// format the same way (the host t() only fills placeholders when given params).
function fmtInfo(template, params) {
  let out = String(template == null ? '' : template);
  if (params) Object.keys(params).forEach((name) => { out = out.split('{' + name + '}').join(String(params[name])); });
  return out;
}
function _ensureInfoModalA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-info-modal-a11y-css')) return;
  const style = document.createElement('style');
  style.id = 'allo-info-modal-a11y-css';
  const RT = '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])';
  const DK = ':is(.theme-dark,html.dark,[data-reading-theme="dark"])';
  const HC = ':is(.theme-contrast,[data-reading-theme="highContrast"])';
  const R = '[data-info-modal="true"]';
  const SOLID_EX = ':not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-indigo-8"]):not([class*="bg-indigo-9"]):not([class*="bg-violet-6"]):not([class*="bg-violet-7"]):not([class*="bg-purple-6"]):not([class*="bg-purple-7"]):not([class*="bg-blue-6"]):not([class*="bg-blue-7"]):not([class*="bg-emerald-6"]):not([class*="bg-emerald-7"]):not([class*="bg-green-6"]):not([class*="bg-green-7"]):not([class*="bg-teal-7"]):not([class*="bg-cyan-7"]):not([class*="bg-red-6"]):not([class*="bg-red-7"]):not([class*="bg-rose-6"]):not([class*="bg-rose-7"]):not([class*="bg-amber-7"]):not([class*="bg-slate-8"]):not([class*="bg-slate-9"]):not([class*="from-indigo-6"]):not([class*="from-indigo-7"]):not([class*="from-violet-6"]):not([class*="from-violet-7"]):not([class*="from-purple-6"]):not([class*="from-purple-7"]):not([class*="from-slate-8"]):not([class*="from-slate-9"])';
  style.textContent = R + ' :where(button,a,summary,[role="tab"],input,select,textarea,label){touch-action:manipulation}'
    + R + ' :where(button,a,summary,[role="tab"],input,select,textarea,[tabindex]):focus-visible{outline:2px solid #4f46e5;outline-offset:2px}'
    + '@media (forced-colors:active){' + R + ' :focus-visible{outline:2px solid Highlight!important;outline-offset:2px!important}' + R + '{border:1px solid CanvasText!important}}'
    + '@media (prefers-reduced-motion:reduce){' + R + ',' + R + ' *{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}'
    + '@media print{' + R + ',div.fixed:has(>' + R + '){display:none!important}}'
    + '@media screen{'
    /* Reading themes (warm, cream, sage, sky, dim) */
    + RT + ' ' + R + '{background-color:var(--allo-rt-surface,#faf3e0)!important;color:var(--allo-rt-fg,#1f2937)!important;border:1px solid var(--allo-rt-border,#d6cbb3)!important}'
    + RT + ' ' + R + ' :where(div,section,aside,header,footer,article,nav,details,summary,ul,ol,li,p,code,kbd,span,table,thead,tbody,tr,th,td,blockquote)[class*="bg-"]' + SOLID_EX + '{background-color:var(--allo-rt-surface-raised,#f4ead1)!important;background-image:none!important;color:var(--allo-rt-fg,#1f2937)!important;border-color:var(--allo-rt-border,#d6cbb3)!important}'
    + RT + ' ' + R + ' :where([class*="text-slate-"],[class*="text-gray-"],[class*="text-zinc-"],[class*="text-indigo-"],[class*="text-violet-"],[class*="text-purple-"],[class*="text-blue-"],[class*="text-emerald-"],[class*="text-green-"],[class*="text-teal-"],[class*="text-cyan-"],[class*="text-amber-"],[class*="text-orange-"],[class*="text-rose-"],[class*="text-red-"]):not(.text-white):not(.text-slate-100):not(.text-slate-200):not(.text-slate-300):not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-violet-6"]):not([class*="bg-violet-7"]):not([class*="bg-slate-8"]):not([class*="bg-slate-9"]){color:var(--allo-rt-fg,#1f2937)!important}'
    + RT + ' ' + R + ' :is([class*="bg-indigo-6"],[class*="bg-indigo-7"],[class*="bg-violet-6"],[class*="bg-violet-7"],[class*="from-indigo-6"],[class*="from-indigo-7"]){background-color:#4338ca!important;color:#ffffff!important}'
    + RT + ' ' + R + ' :is([class*="bg-indigo-6"],[class*="bg-indigo-7"],[class*="bg-violet-6"],[class*="bg-violet-7"],[class*="from-indigo-6"],[class*="from-indigo-7"]) *{color:#ffffff!important}'
    + RT + ' ' + R + ' :is([class*="bg-indigo-6"],[class*="bg-indigo-7"],[class*="bg-violet-6"],[class*="bg-violet-7"],[class*="from-indigo-6"],[class*="from-indigo-7"]) button{background-color:rgba(15,23,42,0.38)!important;color:#ffffff!important;border:1px solid rgba(255,255,255,0.4)!important}'
    + RT + ' ' + R + ' :is([class*="bg-slate-8"],[class*="bg-slate-9"]){background-color:#1e293b!important;color:#f8fafc!important}'
    + RT + ' ' + R + ' :is([class*="bg-slate-8"],[class*="bg-slate-9"]) *{color:#f8fafc!important}'
    + RT + ' ' + R + ' :is([class*="bg-slate-8"],[class*="bg-slate-9"]) button[class*="bg-"]{background-color:#0f172a!important;color:#f8fafc!important;border-color:#64748b!important}'
    + RT + ' ' + R + ' [role="tablist"]{background-color:var(--allo-rt-surface-raised,#f4ead1)!important;border-color:var(--allo-rt-border,#d6cbb3)!important}'
    + RT + ' ' + R + ' [role="tab"]{color:var(--allo-rt-fg,#1f2937)!important;background-color:transparent!important}'
    + RT + ' ' + R + ' [role="tab"][aria-selected="true"]{background-color:var(--allo-rt-surface,#faf3e0)!important;border-bottom-color:var(--allo-rt-accent,#4338ca)!important;color:var(--allo-rt-fg,#1f2937)!important}'
    + RT + ' ' + R + ' :where(button:not([role="tab"]),a):where(' + SOLID_EX + '){color:var(--allo-rt-fg,#1f2937)!important;border-color:var(--allo-rt-border,#d6cbb3)!important}'
    + RT + ' ' + R + ' :where(button:not([role="tab"])[class*="bg-"]' + SOLID_EX + '){background-color:var(--allo-rt-surface-raised,#f4ead1)!important;background-image:none!important}'
    + RT + ' ' + R + ' :where(input,select,textarea){background-color:var(--allo-rt-surface,#faf3e0)!important;color:var(--allo-rt-fg,#1f2937)!important;border-color:var(--allo-rt-border,#94a3b8)!important}'
    + RT + ' ' + R + ' :where(input,textarea)::placeholder{color:var(--allo-rt-muted,#475569)!important;opacity:1!important}'
    + RT + ' ' + R + ' kbd{background-color:var(--allo-rt-surface,#faf3e0)!important;color:var(--allo-rt-fg,#1f2937)!important;border:1px solid var(--allo-rt-border,#94a3b8)!important}'
    + RT + ' ' + R + ' a{color:var(--allo-rt-fg,#1f2937)!important;text-decoration-color:currentColor!important}'
    /* Dark mode */
    + DK + ' ' + R + '{background-color:#0f172a!important;color:#f1f5f9!important;border:1px solid #334155!important}'
    + DK + ' ' + R + ' :where(div,section,aside,header,footer,article,nav,details,summary,ul,ol,li,p,code,kbd,span,table,thead,tbody,tr,th,td,blockquote)[class*="bg-"]' + SOLID_EX + '{background-color:#1e293b!important;background-image:none!important;color:#f1f5f9!important;border-color:#334155!important}'
    + DK + ' ' + R + ' :where([class*="text-slate-"],[class*="text-gray-"],[class*="text-zinc-"],[class*="text-indigo-"],[class*="text-violet-"],[class*="text-purple-"],[class*="text-blue-"],[class*="text-emerald-"],[class*="text-green-"],[class*="text-teal-"],[class*="text-cyan-"],[class*="text-amber-"],[class*="text-orange-"],[class*="text-rose-"],[class*="text-red-"]):not(.text-white){color:#e2e8f0!important}'
    + DK + ' ' + R + ' :where([class*="bg-indigo-6"],[class*="bg-indigo-7"],[class*="bg-violet-6"],[class*="bg-violet-7"],[class*="from-indigo-6"],[class*="from-indigo-7"]){background-color:#3730a3!important;color:#ffffff!important}'
    + DK + ' ' + R + ' :where([class*="bg-indigo-6"],[class*="bg-indigo-7"],[class*="bg-violet-6"],[class*="bg-violet-7"],[class*="from-indigo-6"],[class*="from-indigo-7"]) *{color:#ffffff!important}'
    + DK + ' ' + R + ' [role="tablist"]{background-color:#1e293b!important;border-color:#334155!important}'
    + DK + ' ' + R + ' [role="tab"]{color:#cbd5e1!important;background-color:transparent!important}'
    + DK + ' ' + R + ' [role="tab"][aria-selected="true"]{background-color:#0f172a!important;color:#f8fafc!important;border-bottom-color:#818cf8!important}'
    + DK + ' ' + R + ' button:not([role="tab"]):not(:disabled):not([aria-disabled="true"])' + SOLID_EX + '{background-color:#1e293b!important;background-image:none!important;color:#f1f5f9!important;border-color:#475569!important}'
    + DK + ' ' + R + ' button:is(:disabled,[aria-disabled="true"]){background-color:#0f172a!important;background-image:none!important;color:#94a3b8!important;border:1px dashed #64748b!important;opacity:1!important}'
    + DK + ' ' + R + ' button:is(:disabled,[aria-disabled="true"]) *{color:#94a3b8!important}'
    + DK + ' ' + R + ' :where(input,select,textarea){background-color:#020617!important;color:#f8fafc!important;border-color:#475569!important}'
    + DK + ' ' + R + ' :where(input,textarea)::placeholder{color:#94a3b8!important;opacity:1!important}'
    + DK + ' ' + R + ' kbd{background-color:#0f172a!important;color:#f8fafc!important;border:1px solid #64748b!important}'
    + DK + ' ' + R + ' a{color:#93c5fd!important}'
    + DK + ' ' + R + ' :focus-visible{outline:2px solid #93c5fd!important;outline-offset:2px!important}'
    /* High Contrast */
    + HC + ' ' + R + '{background-color:#000000!important;color:#ffffff!important;border:2px solid #ffff00!important}'
    + HC + ' ' + R + ' :where(div,section,aside,header,footer,article,nav,details,summary,ul,ol,li,p,code,kbd,span,table,thead,tbody,tr,th,td,blockquote)[class*="bg-"]{background-color:#000000!important;background-image:none!important;color:#ffffff!important;border-color:#ffff00!important}'
    + HC + ' ' + R + ' :where(h1,h2,h3,h4,h5,h6,p,li,dt,dd,td,th,label,legend,summary,span,strong,em,small,code,kbd,div){color:#ffffff!important}'
    + HC + ' ' + R + ' a{color:#ffff00!important;text-decoration:underline!important}'
    + HC + ' ' + R + ' [role="tablist"]{background-color:#000000!important;border-bottom:2px solid #ffff00!important}'
    + HC + ' ' + R + ' [role="tab"]{background-color:#000000!important;color:#ffffff!important;border:1px solid #ffff00!important}'
    + HC + ' ' + R + ' [role="tab"][aria-selected="true"]{background-color:#ffff00!important;color:#000000!important;border-color:#ffff00!important}'
    + HC + ' ' + R + ' [role="tab"][aria-selected="true"] *{color:#000000!important}'
    + HC + ' ' + R + ' button:not([role="tab"]):not(:disabled):not([aria-disabled="true"]){background-color:#000000!important;background-image:none!important;color:#ffff00!important;border:2px solid #ffff00!important}'
    + HC + ' ' + R + ' button:not([role="tab"]):not(:disabled):not([aria-disabled="true"]) *{color:#ffff00!important}'
    + HC + ' ' + R + ' button:not([role="tab"]):is([aria-pressed="true"],[class*="bg-indigo-6"],[class*="bg-indigo-7"],[class*="bg-violet-6"],[class*="bg-violet-7"]):not(:disabled):not([aria-disabled="true"]){background-color:#ffff00!important;color:#000000!important;border-color:#ffff00!important}'
    + HC + ' ' + R + ' button:not([role="tab"]):is([aria-pressed="true"],[class*="bg-indigo-6"],[class*="bg-indigo-7"],[class*="bg-violet-6"],[class*="bg-violet-7"]):not(:disabled):not([aria-disabled="true"]) *{color:#000000!important}'
    + HC + ' ' + R + ' button:not([role="tab"]):hover:not(:disabled):not([aria-disabled="true"]),' + HC + ' ' + R + ' [role="tab"]:hover:not(:disabled):not([aria-disabled="true"]){background-color:#ffff00!important;color:#000000!important;border-color:#ffff00!important}'
    + HC + ' ' + R + ' button:not([role="tab"]):hover:not(:disabled):not([aria-disabled="true"]) *,' + HC + ' ' + R + ' [role="tab"]:hover:not(:disabled):not([aria-disabled="true"]) *{color:#000000!important}'
    + HC + ' ' + R + ' button:not([role="tab"]):is([aria-pressed="true"],[class*="bg-indigo-6"],[class*="bg-indigo-7"],[class*="bg-violet-6"],[class*="bg-violet-7"]):hover:not(:disabled):not([aria-disabled="true"]){background-color:#000000!important;color:#ffff00!important;border-color:#ffff00!important;outline:2px solid #ffffff!important;outline-offset:1px!important}'
    + HC + ' ' + R + ' button:not([role="tab"]):is([aria-pressed="true"],[class*="bg-indigo-6"],[class*="bg-indigo-7"],[class*="bg-violet-6"],[class*="bg-violet-7"]):hover:not(:disabled):not([aria-disabled="true"]) *{color:#ffff00!important}'
    + HC + ' ' + R + ' button:is(:disabled,[aria-disabled="true"]){background-color:#000000!important;background-image:none!important;color:#cbd5e1!important;border:2px dashed #94a3b8!important;opacity:1!important}'
    + HC + ' ' + R + ' button:is(:disabled,[aria-disabled="true"]) *{color:#cbd5e1!important}'
    + HC + ' ' + R + ' :where(input,select,textarea){background-color:#000000!important;color:#ffffff!important;border:2px solid #ffff00!important}'
    + HC + ' ' + R + ' :where(input,textarea)::placeholder{color:#e2e8f0!important;opacity:1!important}'
    + HC + ' ' + R + ' :focus-visible{outline:3px solid #ffff00!important;outline-offset:2px!important}'
    + '}';
  document.head.appendChild(style);
}
try { _ensureInfoModalA11yCss(); } catch (_) {}

// ── Open-source credits ──────────────────────────────────────────────────
// AlloFlow itself is AGPL-3.0. It stands on a large body of open-source work;
// several of the licenses below (GPL/LGPL/MPL, and the CC-BY sim/content) also
// REQUIRE that we preserve attribution and point to the source. This list is
// the human-facing half of the attribution surface — its legal twin is
// THIRD_PARTY_LICENSES.md, which carries each library's verbatim copyright
// notice and points at the full texts bundled in licenses/. Keep the two in
// sync when a runtime dependency is added or removed: dev-tools/check_oss_credits.cjs
// fails the build if a credited library is missing its NOTICES row/notice.
// Grouped for readability; rendered collapsed by <OssCredits/> at the foot of
// the About tab.
const OSS_CREDITS = [
  {
    group: 'App framework',
    items: [
      { name: 'React & React DOM', use: 'user-interface framework', license: 'MIT', url: 'https://react.dev' },
      { name: 'Lucide', use: 'icon set', license: 'ISC', url: 'https://lucide.dev' },
      { name: 'Tailwind CSS', use: 'styling', license: 'MIT', url: 'https://tailwindcss.com' },
      { name: 'Blockly', use: 'accessible visual block coding', license: 'Apache-2.0', url: 'https://developers.google.com/blockly' },
      { name: 'Firebase JS SDK', use: 'sign-in & class sync', license: 'Apache-2.0', url: 'https://firebase.google.com' },
    ],
  },
  {
    group: 'Documents, PDF & accessibility',
    items: [
      { name: 'mathml2omml', use: 'math in Word (.docx) export (MathML → OMML), by Fidus Writer', license: 'LGPL-3.0-or-later', url: 'https://github.com/fiduswriter/mathml2omml' },
      { name: 'SheetJS Community Edition', use: 'reading spreadsheets (.xlsx/.xls/.csv) for import', license: 'Apache-2.0', url: 'https://sheetjs.com' },
      { name: 'OpenMoji', use: 'second offline picture set (glossary, Word Sounds, Math Fluency, word practice), by HfG Schwäbisch Gmünd', license: 'CC BY-SA 4.0', url: 'https://openmoji.org' },
      { name: 'pdf.js', use: 'reading & rendering PDFs', license: 'Apache-2.0', url: 'https://mozilla.github.io/pdf.js/' },
      { name: 'pdf-lib', use: 'building accessible PDFs', license: 'MIT', url: 'https://pdf-lib.js.org' },
      { name: 'fontkit', use: 'embedding fonts in PDFs', license: 'MIT', url: 'https://github.com/foliojs/fontkit' },
      { name: 'Tesseract.js', use: 'OCR of scanned handouts', license: 'Apache-2.0', url: 'https://tesseract.projectnaptha.com' },
      { name: 'veraPDF', use: 'PDF/UA-1 conformance checks', license: 'GPLv3+ / MPLv2', url: 'https://verapdf.org',
        featured: 8,
        blurb: 'Can validate PDF output against PDF/UA-1 (ISO 14289-1). AlloFlow reports the available results and withholds a conformance claim when the checks do not support one.',
        site: 'https://verapdf.org', repo: 'https://github.com/veraPDF/veraPDF-library' },
      { name: 'Apache PDFBox', use: 'PDF parsing inside veraPDF', license: 'Apache-2.0', url: 'https://pdfbox.apache.org' },
      { name: 'CheerpJ', use: 'runs the veraPDF engine in the browser; loaded from LeaningTech’s CDN, not shipped. Built with CheerpJ', license: 'Proprietary (LeaningTech), not open source; free tier for non-commercial open-source projects', url: 'https://cheerpj.com' },
      { name: 'axe-core', use: 'accessibility rule checks', license: 'MPL-2.0', url: 'https://github.com/dequelabs/axe-core' },
      { name: 'IBM Equal Access (accessibility-checker-engine)', use: 'second accessibility checker', license: 'Apache-2.0', url: 'https://github.com/IBMa/equal-access' },
      { name: 'DOMPurify', use: 'HTML sanitizing (safety)', license: 'Apache-2.0 / MPL-2.0', url: 'https://github.com/cure53/DOMPurify' },
      { name: 'Harper', use: 'grammar & spelling checks', license: 'Apache-2.0', url: 'https://writewithharper.com' },
      { name: 'Free Dictionary API (dictionaryapi.dev)', use: 'independent dictionary definitions, pronunciation & synonyms shown beside the AI in the Define popup: a non-AI second source, cached so looked-up words keep working offline', license: 'API free / no key; data CC BY-SA (Wiktionary)', url: 'https://dictionaryapi.dev',
        featured: 6, owner: 'meetDeveloper · data from Wiktionary',
        blurb: 'Puts a real dictionary entry (definition, pronunciation, and synonyms drawn from Wiktionary) right next to AlloFlow’s AI explanation, so a grade-leveled definition can be triangulated against an authoritative one. Words a class looks up are cached and keep working offline.',
        site: 'https://dictionaryapi.dev', repo: 'https://github.com/meetDeveloper/freeDictionaryAPI' },
      { name: 'liblouis', use: 'UEB Grade 2 braille (.brf) translation', license: 'LGPL-2.1+ (library & tables) / GPL-3.0 (liblouis-js wrapper)', url: 'https://liblouis.io',
        featured: 9,
        blurb: 'Translates text into contracted UEB Grade-2 braille for .brf export, drawing on its library of 200+ language tables.',
        site: 'https://liblouis.io', repo: 'https://github.com/liblouis/liblouis' },
      { name: 'Open Board Format (OBF/OBZ)', use: 'AAC board interchange with Cboard & other AAC apps (Symbol Studio import/export), by Open AAC / CoughDrop', license: 'open specification', url: 'https://www.openboardformat.org',
        featured: 7, owner: 'Open AAC',
        blurb: 'The open standard that lets Symbol Studio communication boards move in and out of Cboard and other AAC apps, so a board built here is never locked to one device.',
        site: 'https://www.openboardformat.org', repo: 'https://github.com/open-aac/openboardformat' },
      { name: 'Mulberry Symbols', use: 'validated AAC symbol set: Symbol Studio’s "Find validated symbol" (an alternative to AI-generated symbols), by Steve Lee / Open AAC', license: 'CC BY-SA 4.0', url: 'https://mulberrysymbols.org',
        featured: 8, owner: 'Open AAC',
        blurb: 'A hand-designed, validated library of communication symbols, searchable inside Symbol Studio as a trustworthy alternative to AI-generated ones, free to use with credit.',
        site: 'https://mulberrysymbols.org', repo: 'https://github.com/mulberrysymbols/mulberry-symbols' },
      { name: 'Global Symbols', use: 'open symbol-search service that serves Mulberry to Symbol Studio', license: 'platform free; symbols under their own open licenses', url: 'https://globalsymbols.com' },
      { name: 'KaTeX', use: 'math typesetting', license: 'MIT', url: 'https://katex.org' },
      { name: 'Temml', use: 'LaTeX → MathML', license: 'MIT', url: 'https://temml.org' },
      { name: 'Speech Rule Engine', use: 'spoken math (read-aloud, equation alt text, export captions), by Volker Sorge / MathJax', license: 'Apache-2.0', url: 'https://github.com/Speech-Rule-Engine/speech-rule-engine',
        featured: 6, owner: 'Volker Sorge / MathJax',
        blurb: 'Reads mathematics aloud, turning equations into clear spoken English for read-aloud, screen-reader alt text, and export captions, in several languages.',
        site: 'https://speechruleengine.org', repo: 'https://github.com/Speech-Rule-Engine/speech-rule-engine' },
      { name: 'MathLive', use: 'accessible equation editor (author math with a virtual keyboard; exports MathML/LaTeX/spoken), by Arno Gourdol', license: 'MIT', url: 'https://mathlive.io',
        featured: 6, owner: 'Arno Gourdol',
        blurb: 'A WYSIWYG equation editor so teachers and students can type math with an on-screen keyboard, inserted as accessible MathML that the same engines read aloud and turn into braille.',
        site: 'https://mathlive.io', repo: 'https://github.com/arnog/mathlive' },
      { name: 'Prism', use: 'code syntax highlighting', license: 'MIT', url: 'https://prismjs.com' },
      { name: 'mammoth.js', use: 'importing Word documents', license: 'BSD-2-Clause', url: 'https://github.com/mwilliamson/mammoth.js' },
      { name: 'docx', use: 'Word (.docx) export', license: 'MIT', url: 'https://docx.js.org' },
      { name: 'PptxGenJS', use: 'PowerPoint (.pptx) export', license: 'MIT', url: 'https://gitbrent.github.io/PptxGenJS/' },
      { name: 'H5P', use: 'export to the H5P open content format (quizzes, flashcards, glossaries); the destination H5P site provides the official libraries (AlloFlow does not bundle them), by Joubel AS & the H5P community', license: 'open content format (H5P libraries MIT)', url: 'https://h5p.org' },
      { name: 'JSZip', use: 'packaging multi-file exports', license: 'MIT / GPLv3', url: 'https://stuk.github.io/jszip/' },
      { name: 'pako', use: 'zlib compression', license: 'MIT', url: 'https://github.com/nodeca/pako' },
    ],
  },
  {
    group: 'Math, science & simulations',
    items: [
      { name: 'Human Reference Atlas brain', use: 'bundled 3D brain for Brain Atlas, from HRA / NIH 3D (3DPX-020960)', license: 'CC BY 4.0', url: 'https://3d.nih.gov/entries/3DPX-020960' },
      { name: 'HYG Database', use: 'naked-eye star catalog for the 3D Observatory, by David Nash (astronexus)', license: 'CC BY-SA 4.0', url: 'https://codeberg.org/astronexus/hyg' },
      { name: 'NASA Scientific Visualization Studio & Earth Observatory imagery', use: 'Blue/Black Marble, Moon and Jupiter maps in Scale Explorer, Moon Mission & Observatory', license: 'Public domain (NASA media guidelines)', url: 'https://svs.gsfc.nasa.gov' },
      { name: 'math.js', use: 'math engine', license: 'Apache-2.0', url: 'https://mathjs.org' },
      { name: 'jStat', use: 'statistics library', license: 'MIT', url: 'https://github.com/jstat/jstat' },
      { name: 'DuckDB-Wasm', use: 'local analytical SQL over Data Studio tables', license: 'MIT', url: 'https://duckdb.org/docs/stable/clients/wasm/overview' },
      { name: 'Apache Arrow', use: 'columnar data protocol bundled with DuckDB-Wasm', license: 'Apache-2.0', url: 'https://arrow.apache.org' },
      { name: 'Acorn', use: 'JavaScript parser (code sandbox)', license: 'MIT', url: 'https://github.com/acornjs/acorn' },
      { name: 'CircuitJS1', use: 'electronic-circuit simulator (Circuit Shelf), by Paul Falstad & Iain Sharp', license: 'GPLv2', url: 'https://github.com/pfalstad/circuitjs1',
        featured: 4, owner: 'Paul Falstad & Iain Sharp',
        blurb: 'The circuit simulator in the Circuit Shelf, where students build and test working electronic circuits against Predict-Explore-Explain challenges.',
        site: 'https://www.falstad.com/circuit/', repo: 'https://github.com/pfalstad/circuitjs1' },
      { name: 'Mol*', use: '3D molecular-structure viewer (Molecule Shelf), by RCSB PDB & PDBe', license: 'MIT', url: 'https://molstar.org',
        featured: 3, owner: 'RCSB PDB & PDBe',
        blurb: 'Renders the interactive 3-D molecules in the Molecule Shelf, from crambin to hemoglobin, paired with a Notice-and-Wonder coach.',
        site: 'https://molstar.org', repo: 'https://github.com/molstar/molstar' },
      { name: 'CODAP', use: 'data-science workspace (Data Lab), by Concord Consortium', license: 'MIT', url: 'https://codap.concord.org',
        featured: 1, owner: 'Concord Consortium',
        blurb: 'The engine behind the Data Lab. Students explore real datasets by dragging, graphing, and filtering, while a Socratic tutor asks guiding questions instead of handing over the answer.',
        site: 'https://codap.concord.org', repo: 'https://github.com/concord-consortium/codap' },
      { name: 'PhET Interactive Simulations', use: 'science & math sims (Sim Shelf), by Univ. of Colorado Boulder', license: 'GPLv3 (code) / CC-BY (content)', url: 'https://phet.colorado.edu',
        featured: 2, owner: 'University of Colorado Boulder',
        blurb: 'Powers the Sim Shelf. Students lock in a prediction, explore an interactive science or math simulation, then an AI coach debriefs what they actually observed.',
        site: 'https://phet.colorado.edu', repo: 'https://github.com/phetsims' },
      { name: 'Human Reference Atlas kidney v1.3', use: 'bundled female-left 3D reference organ and ontology crosswalk for Anatomy Clinical Atlas - Kristen Browne & Heidi Schlehlein / HuBMAP; derived from the NLM Visible Human Dataset', license: 'CC BY 4.0', url: 'https://cdn.humanatlas.io/digital-objects/ref-organ/kidney-female-left/v1.3/' },
      { name: 'Human Reference Atlas heart v1.3', use: 'bundled female-heart 3D reference organ, ontology crosswalk, and pinned metadata for Anatomy Clinical Atlas - Kristen Browne & Heidi Schlehlein / HuBMAP; derived from the NLM Visible Human Dataset', license: 'CC BY 4.0', url: 'https://lod.humanatlas.io/ref-organ/heart-female/v1.3/' },
      { name: 'Human Reference Atlas renal corpuscle FTU v1.4', use: 'bundled 2D renal-corpuscle illustration and Cell Ontology crosswalk for the Anatomy kidney Scale Bridge - Rachel Bajema / HuBMAP', license: 'CC BY 4.0', url: 'https://lod.humanatlas.io/2d-ftu/kidney-renal-corpuscle/v1.4/' },
      { name: 'iframe-phone', use: 'bridge to the CODAP window, by Concord Consortium', license: 'MIT', url: 'https://github.com/concord-consortium/iframe-phone' },
      { name: 'OpenSeadragon', use: 'deep-zoom image viewer (Zoom Gallery)', license: 'BSD-3-Clause', url: 'https://openseadragon.github.io',
        featured: 5,
        blurb: 'Drives the Zoom Gallery, letting students pan and magnify high-resolution NASA and Smithsonian images, including true deep-zoom on the tiled museum scans.',
        site: 'https://openseadragon.github.io', repo: 'https://github.com/openseadragon/openseadragon' },
      { name: 'Smithsonian Open Access', use: 'CC0 museum images in the Zoom Gallery (deep-zoom IIIF)', license: 'CC0 1.0', url: 'https://www.si.edu/openaccess' },
      { name: 'NASA Image and Video Library', use: 'public-domain space photographs in the Zoom Gallery', license: 'Public domain (NASA media guidelines)', url: 'https://images.nasa.gov' },
    ],
  },
  {
    group: '3D, graphics, maps & media',
    items: [
      { name: 'MapLibre GL JS', use: '3D geographic map (Weather Systems)', license: 'BSD-3-Clause', url: 'https://maplibre.org' },
      { name: 'OpenStreetMap', use: 'building & road data (SkySchool city pack; OpenFreeMap tiles), © OpenStreetMap contributors', license: 'ODbL 1.0', url: 'https://www.openstreetmap.org/copyright' },
      { name: 'three-globe example textures', use: 'Earth, cloud and star images on the Geo tool globe, from NASA-derived Earth imagery', license: 'MIT (repo); NASA imagery public domain', url: 'https://github.com/vasturiano/three-globe' },
      { name: 'meshoptimizer', use: 'decoding the compressed Brain Atlas model, by Arseny Kapoulkine', license: 'MIT', url: 'https://github.com/zeux/meshoptimizer' },
      { name: 'TimelineJS', use: 'Timeline Studio viewer, by Northwestern University Knight Lab', license: 'MPL-2.0', url: 'https://timeline.knightlab.com' },
      { name: 'three.js', use: '3D graphics (Memory Palace, STEM tools)', license: 'MIT', url: 'https://threejs.org' },
      { name: 'moon-rover (REGOLITH — The Silence at Anaxagoras)', use: 'technical inspiration for selected lunar-rover simulation techniques independently adapted for Moon Mission and Solar System Drone Mode', license: 'MIT', url: 'https://github.com/winchxyz/moon-rover' },
      { name: 'Excalidraw', use: 'the Whiteboard: freehand sketch & diagram canvas with graphic-organizer templates', license: 'MIT', url: 'https://excalidraw.com' },
      { name: 'KayKit Dungeon Remastered', use: '3D decoration models (Memory Palace collectibles), by Kay Lousberg', license: 'CC0 (credit appreciated, not required)', url: 'https://kaylousberg.itch.io/kaykit-dungeon-remastered' },
      { name: 'globe.gl', use: 'interactive 3D globe', license: 'MIT', url: 'https://github.com/vasturiano/globe.gl' },
      { name: 'Leaflet', use: 'interactive maps', license: 'BSD-2-Clause', url: 'https://leafletjs.com' },
      { name: 'world-atlas', use: 'country-boundary map data (from Natural Earth, public domain)', license: 'ISC', url: 'https://github.com/topojson/world-atlas' },
      { name: 'Natural Earth populated places', use: '99 selected city coordinates from version 5.1.2 for Moon Mission; light brightness and spread are illustrative, not measured 1969 illumination', license: 'Public domain', url: 'https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-populated-places/' },
      { name: 'A-Frame', use: 'WebXR / virtual reality', license: 'MIT', url: 'https://aframe.io' },
      { name: 'html2canvas', use: 'exporting on-screen charts as images', license: 'MIT', url: 'https://html2canvas.hertzen.com' },
      { name: 'ffmpeg.wasm', use: 'in-browser video/audio export', license: 'MIT wrapper; FFmpeg LGPL-2.1/GPL', url: 'https://ffmpegwasm.netlify.app' },
    ],
  },
  {
    group: 'On-device speech & AI',
    items: [
      { name: 'Kokoro', use: 'neural text-to-speech (primary)', license: 'Apache-2.0', url: 'https://github.com/hexgrad/kokoro',
        featured: 11,
        blurb: 'The primary on-device neural text-to-speech voice: natural narration that runs right in the browser with no cloud round-trip, and the offline fallback in the School Box.',
        repo: 'https://github.com/hexgrad/kokoro' },
      { name: 'mesm-tts', use: '10 fast distilled on-device English ONNX voices (2.3 to 6.5 MB each) and pure-JS PLX2/misaki-lite English G2P', license: 'Apache-2.0', url: 'https://huggingface.co/mesmertech/mesm-tts' },
      { name: 'Paradee-8M', use: 'distilled Kokoro-82M af_heart architecture and training lineage for Heart Fast', license: 'Apache-2.0', url: 'https://github.com/sahilmahendrakar/paradee' },
      { name: 'Gradium Phonon', use: 'phonon-31m-en teacher voices for the 9 fast US/UK on-device English voices', license: 'Apache-2.0', url: 'https://huggingface.co/gradium/phonon-31m-en' },
      { name: 'Kyutai Pocket TTS', use: 'upstream architecture for the Gradium Phonon teacher voices', license: 'Apache-2.0', url: 'https://github.com/kyutai-labs/pocket-tts' },
      { name: 'misaki', use: 'English grapheme-to-phoneme lexicon and rules for fast on-device English voices', license: 'Apache-2.0', url: 'https://github.com/hexgrad/misaki' },
      { name: 'Piper', use: 'neural text-to-speech (40+ languages) via piper-tts-web (Mintplex Labs) and the piper-wasm phonemizer', license: 'MIT (bundled eSpeak NG phonemizer GPL-3.0+; voices per model card)', url: 'https://github.com/rhasspy/piper',
        featured: 12,
        blurb: 'Fast neural text-to-speech across 40+ languages, used for on-device narration in the School Box.',
        repo: 'https://github.com/Mintplex-Labs/piper-tts-web' },
      { name: 'eSpeak NG', use: 'offline grapheme→phoneme (Word Sounds phonics): the sounds a word breaks into, in IPA', license: 'GPLv3', url: 'https://github.com/espeak-ng/espeak-ng',
        featured: 13, owner: 'Reece Dunn & contributors',
        blurb: 'A dictionary-backed engine that breaks a word into its exact sounds (in IPA) for the phonics tools: deterministic and fully offline, in 100+ languages.',
        repo: 'https://github.com/espeak-ng/espeak-ng' },
      { name: 'Transformers.js', use: 'in-browser ML (Whisper transcription, on-device translation, image gen)', license: 'Apache-2.0', url: 'https://github.com/huggingface/transformers.js' },
      { name: 'Helsinki-NLP OPUS-MT', use: 'on-device translation models for Bridge private mode (nothing sent out), by University of Helsinki', license: 'CC BY-4.0', url: 'https://github.com/Helsinki-NLP/OPUS-MT', featured: 14, owner: 'University of Helsinki / OPUS',
        blurb: 'Neural translation models that run fully on the device, so a teacher↔family Bridge conversation can be translated with nothing ever sent to the cloud. Offline-capable in the School Box.',
        repo: 'https://github.com/Helsinki-NLP/OPUS-MT' },
      { name: 'whisper.cpp', use: 'on-device speech-to-text for oral-reading-fluency practice (School Box), by Georgi Gerganov', license: 'MIT', url: 'https://github.com/ggml-org/whisper.cpp',
        featured: 10, owner: 'Georgi Gerganov',
        blurb: 'Runs speech-to-text fully on-device in the School Box desktop app, so oral-reading-fluency practice works offline with no student audio ever leaving the machine.',
        repo: 'https://github.com/ggml-org/whisper.cpp' },
      { name: 'ONNX Runtime Web', use: 'machine-learning inference', license: 'MIT', url: 'https://onnxruntime.ai' },
      { name: 'Pyodide', use: 'Python in the browser', license: 'MPL-2.0', url: 'https://pyodide.org' },
    ],
  },
  {
    group: 'Utilities',
    items: [
      { name: 'jsQR', use: 'reading student QR codes (Packets "Collect by sealed QR")', license: 'Apache-2.0', url: 'https://github.com/cozmo/jsQR' },
      { name: 'CYP-LEX', use: 'children’s-book word frequency for Word Sounds & Packets, by Korochkina, Marelli, Brysbaert & Rastle (2024)', license: 'CC BY 4.0', url: 'https://osf.io/squ49/' },
      { name: 'Open English WordNet', use: 'word senses for the Packets vocabulary bank & offline picture matching (with Princeton WordNet 3.1)', license: 'CC BY 4.0 + WordNet License', url: 'https://en-word.net' },
      { name: 'Wiktionary', use: 'definitions & examples in the Packets vocabulary bank (kaikki.org extracts)', license: 'CC BY-SA 4.0', url: 'https://kaikki.org' },
      { name: 'New Academic Word List (NAWL)', use: 'academic headwords in the Packets vocabulary bank, by Browne, Culligan & Phillips', license: 'CC BY-SA 4.0', url: 'https://www.newgeneralservicelist.com' },
      { name: 'compromise', use: 'sentence splitting in Text Inquiry, by Spencer Kelly', license: 'MIT', url: 'https://github.com/spencermountain/compromise' },
      { name: 'Chart.js', use: 'charts in Student Analytics', license: 'MIT', url: 'https://www.chartjs.org' },
      { name: 'QR Code Generator (Kazuhiko Arase)', use: 'generating class-join & resource-share QR codes', license: 'MIT', url: 'https://github.com/kazuhikoarase/qrcode-generator' },
      { name: 'lz-string', use: 'compressing saved work', license: 'MIT', url: 'https://github.com/pieroxy/lz-string' },
      { name: 'idb-keyval', use: 'offline browser storage', license: 'Apache-2.0', url: 'https://github.com/jakearchibald/idb-keyval' },
      { name: 'jsdiff', use: 'comparing text revisions', license: 'BSD-3-Clause', url: 'https://github.com/kpdecker/jsdiff' },
      { name: 'CMU Pronouncing Dictionary', use: 'syllable counts and stress for Word Sounds and syllable checking', license: 'BSD-2-Clause', url: 'https://github.com/cmusphinx/cmudict' },
      { name: 'Moby Hyphenator (Grady Ward)', use: 'English syllable divisions', license: 'Public domain', url: 'https://www.gutenberg.org/ebooks/3204' },
      { name: 'jsonrepair', use: 'repairing AI-generated JSON', license: 'ISC', url: 'https://github.com/josdejong/jsonrepair' },
      { name: 'lamejs', use: 'MP3 audio encoding', license: 'LGPL-3.0', url: 'https://github.com/zhuker/lamejs' },
      { name: 'DragDropTouch', use: 'touch drag-and-drop on tablets', license: 'MIT', url: 'https://github.com/Bernardo-Castilho/dragdroptouch' },
    ],
  },
  {
    group: 'Music & singing',
    items: [
      { name: 'OpenSheetMusicDisplay', use: 'drawing the sheet music (Singing Lab, Song Library)', license: 'BSD-3-Clause', url: 'https://opensheetmusicdisplay.org' },
      { name: 'VexFlow', use: 'music notation (inside OpenSheetMusicDisplay)', license: 'MIT', url: 'https://www.vexflow.com' },
      { name: 'loglevel', use: 'logging (inside OpenSheetMusicDisplay)', license: 'MIT', url: 'https://github.com/pimterry/loglevel' },
      { name: 'typescript-collections', use: 'data structures (inside OpenSheetMusicDisplay)', license: 'MIT', url: 'https://github.com/basarat/typescript-collections' },
      { name: 'OpenScore Lieder Corpus', use: 'art-song scores in the Song Library', license: 'CC0 1.0', url: 'https://github.com/OpenScore/Lieder' },
      { name: 'PDMX', use: 'folk songs, spirituals and choir pieces in the Song Library, by Long, Novack, Berg-Kirkpatrick & McAuley', license: 'CC BY 4.0', url: 'https://zenodo.org/records/15571083' },
    ],
  },
  {
    group: 'Fonts',
    items: [
      { name: 'Tinos', use: 'Times-compatible font embedded in remediated PDFs', license: 'SIL OFL-1.1', url: 'https://github.com/googlefonts/tinos' },
      { name: 'OpenDyslexic', use: 'dyslexia-friendly reading font', license: 'SIL OFL-1.1', url: 'https://opendyslexic.org' },
      { name: 'Atkinson Hyperlegible', use: 'low-vision font, by Braille Institute', license: 'free (Atkinson Hyperlegible Font License)', url: 'https://brailleinstitute.org/freefont' },
      { name: 'Inter & Lexend', use: 'interface fonts', license: 'SIL OFL-1.1', url: 'https://fonts.google.com' },
      { name: 'Outfit', use: 'display / heading font, by Rodrigo Fuenzalida', license: 'SIL OFL-1.1', url: 'https://fonts.google.com/specimen/Outfit' },
      { name: 'Plus Jakarta Sans', use: 'interface font, by Tokotype', license: 'SIL OFL-1.1', url: 'https://fonts.google.com/specimen/Plus+Jakarta+Sans' },
      { name: 'Noto', use: 'Unicode & CJK text in PDFs, by Google', license: 'SIL OFL-1.1', url: 'https://fonts.google.com/noto' },
      { name: 'DejaVu', use: 'PDF fallback font', license: 'Bitstream Vera / public domain', url: 'https://dejavu-fonts.github.io' },
    ],
  },
  {
    group: 'Desktop app & local tools',
    items: [
      { name: 'Electron', use: 'offline desktop app', license: 'MIT', url: 'https://electronjs.org' },
      { name: 'electron-log & electron-updater', use: 'desktop logging & updates', license: 'MIT', url: 'https://github.com/electron-userland/electron-builder' },
      { name: 'Grist Desktop', use: 'verified local spreadsheet process for AlloSheet (v0.3.13)', license: 'Apache-2.0', url: 'https://github.com/gristlabs/grist-desktop' },
      { name: 'Grist Core', use: 'relational spreadsheet engine included in Grist Desktop and used by optional district/server deployments', license: 'Apache-2.0', url: 'https://github.com/gristlabs/grist-core' },
    ],
  },
];

// Projects a user actually experiences as a distinct tool get a rich card at
// the top of the Open Source tab; ordered by the `featured` number.
const FEATURED_OSS = OSS_CREDITS
  .flatMap((section) => section.items)
  .filter((item) => item.featured)
  .sort((a, b) => a.featured - b.featured);

// Total bundled libraries — used in the "show all" label so it never drifts.
const OSS_TOTAL = OSS_CREDITS.reduce((n, section) => n + section.items.length, 0);

// Reading works and catalog metadata have their own licenses; they are not
// relicensed under AlloFlow's AGPL. Keep one sourceId entry for every provider
// represented by reading_library/index.json or index_cards.json. The accuracy
// test intentionally fails when a new provider ships without recognition here.
const READING_SOURCE_CREDITS = [
  {
    group: 'Readable or mirrored in AlloFlow',
    items: [
      { sourceId: 'storyweaver', name: 'StoryWeaver · Pratham Books', scope: 'multilingual picture books with creator credits retained per edition', license: 'CC BY 4.0', url: 'https://storyweaver.org.in' },
      { sourceId: 'african-storybook', name: 'African Storybook · SAIDE', scope: 'approved multilingual editions with writers, illustrators, translators, and copyright holders retained', license: 'Creative Commons variant per edition; some are noncommercial', url: 'https://www.africanstorybook.org/' },
      { sourceId: 'bloom', name: 'Bloom Library · SIL', scope: 'open picture books mirrored only when adaptation and redistribution are allowed; restricted editions remain link-only', license: 'CC BY / CC BY-SA / CC0 per title; other variants link-only', url: 'https://bloomlibrary.org/' },
      { sourceId: 'book-dash', name: 'Book Dash', scope: 'attributed language-edition discovery records; complete illustrated editions remain at Book Dash', license: 'CC BY 4.0', url: 'https://bookdash.org/books/' },
      { sourceId: 'openstax', name: 'OpenStax', scope: 'selected noncommercial chapter mirrors with required “Access for free at” attribution; generative and extract-to-text handoffs are blocked', license: 'CC BY-NC-SA 4.0 for the audited mirrored titles', url: 'https://openstax.org/' },
      { sourceId: 'open-rn', name: 'Open RN · Chippewa Valley Technical College', scope: 'selected nursing textbook text from NCBI Bookshelf; third-party figures and media are excluded', license: 'CC BY 4.0', url: 'https://www.cvtc.edu/grants/open-rn' },
      { sourceId: 'gutenberg', name: 'Project Gutenberg', scope: 'curated full text and discovery records with the official work and license links retained', license: 'Public domain in the U.S. / Project Gutenberg License', url: 'https://www.gutenberg.org/' },
      { sourceId: 'frontiers', name: 'Frontiers for Young Minds', scope: 'curated youth-facing science articles with author and source attribution', license: 'CC BY 4.0 for the included articles', url: 'https://kids.frontiersin.org/' },
      { sourceId: 'usgs', name: 'U.S. Geological Survey', scope: 'curated government-science excerpts and source cards', license: 'Public domain for included U.S. government text; linked media may vary', url: 'https://www.usgs.gov/' },
      { sourceId: 'wikisource', name: 'Wikisource · Wikimedia community', scope: 'curated primary-source excerpts and link-out records with work-level source notes', license: 'Public domain or free license per work', url: 'https://wikisource.org/' },
    ],
  },
  {
    group: 'Discovery and linked collections',
    items: [
      { sourceId: 'ck12', name: 'CK-12', scope: 'textbook discovery cards only; content stays at CK-12', license: 'CK-12 Curriculum Materials License', url: 'https://www.ck12.org/' },
      { sourceId: 'open-textbook-library', name: 'Open Textbook Library', scope: 'CC0 catalog metadata linking to independently licensed textbooks', license: 'License varies by linked title', url: 'https://open.umn.edu/opentextbooks' },
      { sourceId: 'core-knowledge', name: 'Core Knowledge Foundation', scope: 'collection links pending resource-level asset audits', license: 'Generally CC BY-NC-SA 4.0 curriculum; third-party exceptions', url: 'https://www.coreknowledge.org/' },
      { sourceId: 'wikibooks', name: 'Wikibooks · Wikimedia community', scope: 'revision-pinned discovery cards; no book text or media is copied', license: 'CC BY-SA 4.0 / GFDL; media may vary', url: 'https://www.wikibooks.org/' },
      { sourceId: 'oapen', name: 'OAPEN Library', scope: 'CC0 catalog discovery linking to independently licensed books', license: 'License varies by linked title', url: 'https://library.oapen.org/' },
      { sourceId: 'doab', name: 'Directory of Open Access Books', scope: 'directory discovery only', license: 'License varies by linked title', url: 'https://www.doabooks.org/' },
      { sourceId: 'pressbooks', name: 'Pressbooks Directory', scope: 'directory discovery only', license: 'License varies by linked title', url: 'https://pressbooks.directory/' },
      { sourceId: 'standard-ebooks', name: 'Standard Ebooks', scope: 'library discovery card; editions remain at the source', license: 'Public domain and CC0', url: 'https://standardebooks.org/' },
      { sourceId: 'mit-ocw', name: 'MIT OpenCourseWare', scope: 'collection discovery only', license: 'Mostly CC BY-NC-SA; marked third-party exceptions', url: 'https://ocw.mit.edu/' },
      { sourceId: 'ncbi-bookshelf', name: 'NCBI Bookshelf', scope: 'collection discovery only; title and component rights are checked separately', license: 'Rights vary by title and page', url: 'https://www.ncbi.nlm.nih.gov/books/' },
      { sourceId: 'nasa', name: 'NASA learning resources', scope: 'curated source cards linking to NASA science and education collections', license: 'U.S. government works; item-level media exceptions may apply', url: 'https://www.nasa.gov/learning-resources/' },
      { sourceId: 'noaa', name: 'NOAA education resources', scope: 'curated source cards linking to NOAA and partner collections', license: 'U.S. government works; linked partner rights may vary', url: 'https://www.noaa.gov/education' },
      { sourceId: 'loc', name: 'Library of Congress', scope: 'primary-source discovery cards with item pages retained for rights review', license: 'Item-level rights vary', url: 'https://www.loc.gov/' },
    ],
  },
];

const READING_SOURCE_TOTAL = READING_SOURCE_CREDITS.reduce((n, section) => n + section.items.length, 0);

const MEDIA_SOURCE_GUIDE = [
  {
    name: 'Openverse',
    license: 'Search/index for openly licensed media',
    status: 'Preferred',
    guidance: 'Use for discovery, then store the individual asset title, author, URL, and license in Video Studio. Openverse itself is not the media license.',
    url: 'https://openverse.org',
  },
  {
    name: 'Wikimedia Commons',
    license: 'Public domain / free licenses per item',
    status: 'Preferred',
    guidance: 'Good for AGPL-friendly workflows when the file page shows public domain, CC0, CC BY, or another free license. Attribution may still be required.',
    url: 'https://commons.wikimedia.org',
  },
  {
    name: 'Freesound',
    license: 'CC0 / CC BY / CC BY-NC per sound',
    status: 'Filter carefully',
    guidance: 'Prefer CC0 or CC BY sounds. Noncommercial sounds are kept for review and should not be treated as safe for general redistribution.',
    url: 'https://freesound.org',
  },
  {
    name: 'Pixabay',
    license: 'Pixabay Content License',
    status: 'Free stock, not open source',
    guidance: 'Useful for finished videos, but it is a custom stock license. Do not bundle Pixabay assets as a reusable open stock library in the AGPL source.',
    url: 'https://pixabay.com',
  },
];

// Key fragment for a credit group or media source name ("Documents, PDF & accessibility" -> documents_pdf_accessibility).
function ossSlug(value) {
  return String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
}

// Screen-reader-only "(opens in a new tab)" for outbound credit links.
function NewTabNote({ t }) {
  return <span className="sr-only"> ({t('common.opens_new_tab') || 'opens in a new tab'})</span>;
}

// A featured project: name, owner, license, a plain-language blurb, and
// separate Website / Source links (each rendered only if it exists). The
// license sits on its own line so a long one never squeezes the name.
function FeaturedCard({ item, t }) {
  const noop = () => null;
  const ExternalLink = window.ExternalLink || noop;
  const Code = window.Code || noop;
  const linkBase = 'min-h-11 inline-flex items-center gap-1 text-xs font-bold rounded-lg px-3 py-2 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600';
  return (
    <li data-oss-featured={ossSlug(item.name)} className="min-w-0 bg-white rounded-xl border border-slate-200 p-4 flex flex-col shadow-sm hover:border-indigo-200 transition-colors motion-reduce:transition-none">
      <h6 className="min-w-0 break-words font-bold text-slate-800 text-sm leading-tight">{item.name}</h6>
      {item.owner && <p className="text-xs text-slate-600 font-medium mt-0.5">{item.owner}</p>}
      <p className="mt-2">
        <span className="inline-block max-w-full break-words text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-full px-2 py-0.5">
          <span className="sr-only">{t('about.oss_license_sr') || 'License:'} </span>{item.license}
        </span>
      </p>
      <p className="text-xs text-slate-600 leading-relaxed flex-1 mt-2">{(t && t('about.oss_blurb.' + ossSlug(item.name))) || item.blurb}</p>
      <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-slate-100">
        {item.site && (
          <a href={item.site} target="_blank" rel="noopener noreferrer" className={linkBase + ' text-indigo-700 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100'}>
            <ExternalLink size={12} aria-hidden="true" /> <span className="sr-only">{item.name} </span>{t('about.oss_website') || 'Website'}<NewTabNote t={t} />
          </a>
        )}
        {item.repo && (
          <a href={item.repo} target="_blank" rel="noopener noreferrer" className={linkBase + ' text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200'}>
            <Code size={12} aria-hidden="true" /> <span className="sr-only">{item.name} </span>{t('about.oss_source') || 'Source'}<NewTabNote t={t} />
          </a>
        )}
      </div>
    </li>
  );
}

// Does a credit match the library filter? Name, use, license and group all count.
function ossCreditMatches(item, groupLabel, query) {
  if (!query) return true;
  return [item.name, item.use, item.license, groupLabel].join(' ').toLowerCase().includes(query);
}

// The full Open Source tab. Order follows what a reader comes for: the tools
// they can use, then the complete library list (searchable, also our
// license-attribution surface), then reading-catalog rights, then the media
// rules that matter only to Video Studio creators.
function OpenSourceTab({ t, onReportProblem }) {
  const [libsOpen, setLibsOpen] = React.useState(false);
  const [readingOpen, setReadingOpen] = React.useState(false);
  const [libQuery, setLibQuery] = React.useState('');
  const featuredHeadingRef = React.useRef(null);
  const libsSummaryRef = React.useRef(null);
  const readingSummaryRef = React.useRef(null);

  const jumpTo = (key) => {
    if (key === 'libs') setLibsOpen(true);
    if (key === 'reading') setReadingOpen(true);
    const target = key === 'featured' ? featuredHeadingRef.current : key === 'libs' ? libsSummaryRef.current : readingSummaryRef.current;
    if (target && typeof target.focus === 'function') target.focus();
  };

  const query = libQuery.trim().toLowerCase();
  const libGroups = OSS_CREDITS
    .map((section) => {
      const label = t('about.oss_group.' + ossSlug(section.group)) || section.group;
      return { section, label, items: section.items.filter((item) => ossCreditMatches(item, label, query)) };
    })
    .filter((group) => group.items.length > 0);
  const libShown = libGroups.reduce((n, group) => n + group.items.length, 0);

  const chipClass = 'min-h-11 inline-flex items-center gap-1 rounded-full bg-white border border-indigo-200 px-3 py-1.5 text-xs font-bold text-indigo-900 hover:bg-indigo-100 hover:border-indigo-300 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600';
  const summaryClass = 'min-h-11 cursor-pointer select-none px-4 py-3 font-bold text-sm flex items-center gap-2 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset';

  return (
    <div className="space-y-6 text-slate-700" data-oss-home="true">
      <section className="bg-indigo-50 p-4 sm:p-5 rounded-xl border border-indigo-100" aria-labelledby="oss-intro-heading">
        <h4 id="oss-intro-heading" className="font-bold text-indigo-900 mb-1 flex items-center gap-2">
          <span aria-hidden="true">💛</span>
          {t('about.oss_credits_title') || 'Built on open source'}
        </h4>
        <p className="text-sm leading-relaxed text-slate-700">
          {t('about.oss_credits_intro_v2') || 'AlloFlow is free and open source (AGPL-3.0-or-later), built on the generous work of the projects below. Thank you to their authors and communities. The projects highlighted first power specific AlloFlow features, from the Data Lab to braille export.'}
        </p>
        <ul className="mt-3 flex flex-wrap gap-2 list-none" aria-label={t('about.oss_summary_aria') || 'Open-source attribution summary'}>
          {[
            ['featured', fmtInfo(t('about.oss_count_featured') || '{count} featured projects', { count: FEATURED_OSS.length })],
            ['libs', fmtInfo(t('about.oss_count_libraries') || '{count} credited libraries', { count: OSS_TOTAL })],
            ['reading', fmtInfo(t('about.oss_count_reading') || '{count} reading catalog sources', { count: READING_SOURCE_TOTAL })],
          ].map(([key, label]) => (
            <li key={key}>
              <button type="button" data-oss-jump={key} onClick={() => jumpTo(key)} className={chipClass}>
                {label} <span aria-hidden="true" className="text-indigo-500">↓</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="oss-featured-heading">
        <h5 id="oss-featured-heading" ref={featuredHeadingRef} tabIndex={-1} className="font-bold text-xs uppercase tracking-wider text-slate-600 mb-1 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">
          {t('about.oss_featured_header_v2') || 'Projects behind AlloFlow features'}
        </h5>
        <p className="text-xs text-slate-600 mb-3">{t('about.oss_featured_hint') || 'Each card says which AlloFlow feature the project powers.'}</p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 list-none">
          {FEATURED_OSS.map((item) => (
            <FeaturedCard key={item.name} item={item} t={t} />
          ))}
        </ul>
      </section>

      <details data-oss-section="libraries" className="bg-slate-50 rounded-xl border border-slate-200 group" open={libsOpen} onToggle={(event) => setLibsOpen(event.currentTarget.open)}>
        <summary ref={libsSummaryRef} className={summaryClass + ' text-slate-800 hover:text-indigo-700 focus-visible:ring-indigo-600'}>
          <span aria-hidden="true" className="text-slate-600 group-open:rotate-90 transition-transform motion-reduce:transition-none">▸</span>
          {t('about.oss_full_list_header') || 'Libraries and open resources we integrate'} ({OSS_TOTAL})
        </summary>
        <div className="px-4 pb-4 pt-1 space-y-4">
          <div>
            <label htmlFor="oss-library-filter" className="block text-xs font-bold text-slate-700 mb-1.5">{t('about.oss_filter_label') || 'Filter the libraries'}</label>
            <div className="flex items-center gap-2">
              <input
                id="oss-library-filter"
                type="search"
                data-info-modal-escape-clears="true"
                value={libQuery}
                onChange={(event) => setLibQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape' && libQuery) {
                    if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
                    event.preventDefault();
                    event.stopPropagation();
                    setLibQuery('');
                  }
                }}
                placeholder={t('about.oss_filter_placeholder') || 'Name, use, or license (for example: braille, MIT)'}
                className="w-full min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {libQuery && (
                <button type="button" data-oss-library-clear="true" onClick={() => { setLibQuery(''); try { document.getElementById('oss-library-filter')?.focus(); } catch (_) {} }} className="min-h-11 shrink-0 rounded-lg px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">
                  {t('about.fg_clear') || 'Clear'}
                </button>
              )}
            </div>
            <p role="status" aria-live="polite" className="text-xs text-slate-600 mt-1.5">
              {fmtInfo(t('about.oss_filter_status') || 'Showing {shown} of {total} libraries', { shown: libShown, total: OSS_TOTAL })}
            </p>
          </div>
          {libGroups.map(({ section, label, items }) => (
            <div key={section.group}>
              <h6 className="font-bold text-xs uppercase tracking-wider text-slate-600 mb-1.5">{label}</h6>
              <ul className="space-y-2 list-none">
                {items.map((item) => (
                  <li key={item.name} className="text-xs text-slate-700 leading-snug">
                    <a
                      href={item.site || item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-indigo-700 hover:text-indigo-900 hover:underline rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                    >
                      {item.name}<NewTabNote t={t} />
                    </a>
                    <span className="block text-slate-600">
                      {item.use}<span aria-hidden="true"> · </span><span className="sr-only">. {t('about.oss_license_sr') || 'License:'} </span><span className="font-semibold">{item.license}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {libShown === 0 && (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white p-4 text-center">
              <p className="text-sm font-bold text-slate-700">{fmtInfo(t('about.oss_filter_empty') || 'No libraries match “{query}”.', { query: libQuery.trim() })}</p>
              <button type="button" data-oss-library-empty-clear="true" onClick={() => { setLibQuery(''); try { document.getElementById('oss-library-filter')?.focus(); } catch (_) {} }} className="min-h-11 mt-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2">
                {t('about.clear_search') || 'Clear search'}
              </button>
            </div>
          )}
        </div>
      </details>

      <section className="bg-amber-50 p-4 rounded-xl border border-amber-200" aria-labelledby="oss-reading-heading">
        <h5 id="oss-reading-heading" className="font-bold text-amber-950 text-sm mb-1">
          {t('about.oss_reading_title') || 'Reading catalog acknowledgements'}
        </h5>
        <p className="text-xs text-slate-700 leading-relaxed">
          {t('about.oss_reading_body') || 'Reading works and catalog records are not covered by AlloFlow’s AGPL license. Every readable title keeps its creators, publisher, source link, exact item-level license, and applicable restrictions. Collections with mixed or unclear rights stay link-only until a title-level audit approves more.'}
        </p>
        <details data-oss-section="reading" className="mt-3 rounded-lg border border-amber-200 bg-white group" open={readingOpen} onToggle={(event) => setReadingOpen(event.currentTarget.open)}>
          <summary ref={readingSummaryRef} className="min-h-11 cursor-pointer select-none px-3 py-2.5 font-bold text-amber-900 text-xs flex items-center gap-2 rounded-lg hover:text-amber-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-700">
            <span aria-hidden="true" className="text-amber-700 group-open:rotate-90 transition-transform motion-reduce:transition-none">▸</span>
            {fmtInfo(t('about.oss_reading_toggle') || 'View recognized reading sources ({count})', { count: READING_SOURCE_TOTAL })}
          </summary>
          <div className="px-3 pb-3 pt-1 space-y-4">
            {READING_SOURCE_CREDITS.map((section) => (
              <div key={section.group}>
                <h6 className="font-bold text-xs uppercase tracking-wider text-slate-600 mb-1.5">{t('about.oss_group.' + ossSlug(section.group)) || section.group}</h6>
                <ul className="space-y-2 list-none">
                  {section.items.map((item) => (
                    <li key={item.sourceId} className="text-xs text-slate-700 leading-relaxed">
                      <a href={item.url} target="_blank" rel="noopener noreferrer" className="font-bold text-indigo-700 hover:text-indigo-900 hover:underline rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">
                        {item.name}<NewTabNote t={t} />
                      </a>
                      <span className="block text-slate-600">{item.scope}</span>
                      <span className="block text-slate-600"><span className="font-semibold">{t('about.oss_rights') || 'Rights:'}</span> {item.license}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </details>
      </section>

      <section className="bg-emerald-50 p-4 rounded-xl border border-emerald-100" aria-labelledby="oss-media-heading">
        <h5 id="oss-media-heading" className="font-bold text-emerald-900 text-sm mb-1">
          {t('about.media_guardrails_title') || 'Open/free media guardrails'}
        </h5>
        <p className="text-xs text-slate-700 leading-relaxed mb-3">
          {t('about.media_guardrails_intro') || 'Video Studio can track stock/open media credits in each project. We do not treat every free-stock site as open source: each asset needs its own license, source URL, and attribution record before sharing.'}
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 list-none">
          {MEDIA_SOURCE_GUIDE.map((item) => (
            <li key={item.name} className="rounded-lg border border-emerald-100 bg-white p-3">
              <span className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
                <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-emerald-900 underline decoration-emerald-300 underline-offset-2 hover:decoration-emerald-700 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600">
                  {item.name}<NewTabNote t={t} />
                </a>
                <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-100 rounded-full px-2 py-0.5">{t('about.oss_media.' + ossSlug(item.name) + '.status') || item.status}</span>
              </span>
              <span className="block text-xs font-medium text-slate-600 mt-1">{t('about.oss_media.' + ossSlug(item.name) + '.license') || item.license}</span>
              <span className="block text-xs text-slate-600 leading-relaxed mt-1">{t('about.oss_media.' + ossSlug(item.name) + '.guidance') || item.guidance}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="flex flex-col sm:flex-row sm:items-start gap-2 pt-3 border-t border-slate-200">
        <p className="flex-1 text-xs text-slate-600 leading-relaxed">
          {t('about.oss_footer') || 'Hosted AI features use the provider chosen in AI settings (such as Gemini, OpenAI, Claude, or an OpenAI-compatible endpoint); those services are not bundled software. Each library above is credited with its copyright notice in THIRD_PARTY_LICENSES.md, and the full license texts ship with the source in the licenses/ folder and inside the desktop app. Reading works keep their title-level attribution, source, and rights notices in the catalog and reader. Spot something we should credit or correct? Let us know.'}
        </p>
        {typeof onReportProblem === 'function' && (
          <button
            type="button"
            data-oss-report="true"
            onClick={onReportProblem}
            className="min-h-11 shrink-0 self-start rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
          >
            {t('about.oss_report_button') || 'Report a missing credit'}
          </button>
        )}
      </div>
    </div>
  );
}

// The Atlas data below is GENERATED from the real hub catalogs (STEAM Lab, SEL
// Hub, Research Hub, command palette) by dev-tools/harvest_atlas.cjs — so it
// stays complete and current instead of being hand-typed. To refresh after
// tools change:  node dev-tools/harvest_atlas.cjs && node _build_view_info_modal_module.js
/* ATLAS_DATA_START — generated by dev-tools/harvest_atlas.cjs, do not edit by hand */
const ATLAS_HUBS = [
  {
    "id": "documents",
    "hub": "Documents & Literacy",
    "icon": "📄",
    "total": 33,
    "sourceKind": "curated",
    "sourceLabel": "Curated index of core literacy surfaces and lesson tools",
    "categories": [
      {
        "id": "core-literacy",
        "name": "Core literacy tools",
        "tools": [
          "Text Adaptation",
          "Immersive Reader",
          "Side-by-side Translation",
          "Glossary",
          "Word Sounds",
          "Oral Fluency Check",
          "Reading Library",
          "Accessible PDF export"
        ],
        "toolKeys": [
          "about.atlas_docs.text_adaptation",
          "about.atlas_docs.immersive_reader",
          "about.atlas_docs.side_by_side_translation",
          "about.atlas_docs.glossary",
          "about.atlas_docs.word_sounds",
          "about.atlas_docs.oral_fluency_check",
          "about.atlas_docs.reading_library",
          "about.atlas_docs.accessible_pdf_export"
        ]
      },
      {
        "id": "lesson-building",
        "name": "Plan and build lessons",
        "tools": [
          "Lesson Map",
          "Analyze Source",
          "Lesson Plan",
          "Full Resource Pack",
          "Lesson Images",
          "Anchor Chart",
          "Note-Taking Templates",
          "FAQ Generator",
          "Memory Aid Studio",
          "Applied Challenge Studio",
          "Document-Based Questions",
          "Writing Supports"
        ],
        "toolKeys": [
          "about.fg.lesson_map.title",
          "about.fg.analyze_source.title",
          "about.fg.lesson_plan.title",
          "about.fg.full_resource_pack.title",
          "about.fg.lesson_images.title",
          "about.fg.anchor_chart.title",
          "about.fg.note_taking_templates.title",
          "about.fg.faq_generator.title",
          "about.fg.memory_aid_studio.title",
          "about.fg.applied_challenge_studio.title",
          "about.fg.document_based_questions.title",
          "about.fg.writing_scaffolds.title"
        ]
      },
      {
        "id": "practice-play",
        "name": "Practice and play",
        "tools": [
          "Activities",
          "Quiz Games",
          "Adventure Mode",
          "Concept Sort",
          "Sequence Builder",
          "Socratic Tutor",
          "Annotate"
        ],
        "toolKeys": [
          "about.fg.activities.title",
          "about.fg.quiz_games.title",
          "about.fg.adventure_mode.title",
          "about.fg.concept_sort.title",
          "about.fg.sequence_builder.title",
          "about.fg.socratic_tutor.title",
          "about.fg.annotate.title"
        ]
      },
      {
        "id": "assess-share",
        "name": "Assess, share, and teach live",
        "tools": [
          "Assessment Center",
          "Teacher Grading Dashboard",
          "Lesson Audit",
          "Live Sessions",
          "Homework Links & QR",
          "Packets"
        ],
        "toolKeys": [
          "about.fg.assessment_center.title",
          "about.fg.teacher_grading_dashboard.title",
          "about.fg.curriculum_audit.title",
          "about.fg.live_sessions.title",
          "about.fg.student_links.title",
          "about.fg.packets.title"
        ]
      }
    ]
  },
  {
    "id": "steam",
    "hub": "STEAM Lab",
    "icon": "🔬",
    "sourceKind": "registry",
    "sourceLabel": "Generated from the STEAM Lab registry",
    "total": 147,
    "categories": [
      {
        "id": "_cat_MathFundamentals",
        "name": "Math Fundamentals",
        "nameKey": "stem.tools_menu.math_fundamentals",
        "tools": [
          "Number Line",
          "Area Model",
          "Arithmetic Strategy Studio",
          "Fraction Lab",
          "Math Manipulatives",
          "Multiplication Table",
          "Ratios, Rates & Proportions Lab",
          "Money Math",
          "Unit Converter",
          "Time & Schedule Lab"
        ],
        "toolKeys": [
          "stem.assessment.number_line",
          "stem.assessment.area_model",
          "stem.tools_menu.arithmetic_strategy_studio",
          "stem.assessment.fraction_lab",
          "stem.tools_menu.math_manipulatives",
          "stem.tools_menu.multiplication_table",
          "stem.tools_menu.ratios_rates_proportions_lab",
          "stem.tools_menu.money_math",
          "stem.tools_menu.unit_converter",
          "stem.timeschedule.time_schedule_lab"
        ]
      },
      {
        "id": "_cat_AdvancedMath",
        "name": "Advanced Math",
        "nameKey": "stem.tools_menu.advanced_math",
        "tools": [
          "Function Grapher",
          "Inequality Grapher",
          "Calculus Visualizer",
          "Algebra Solver",
          "Graphing Calculator"
        ],
        "toolKeys": [
          "stem.tools_menu.function_grapher",
          "stem.tools_menu.inequality_grapher",
          "stem.tools_menu.calculus_visualizer",
          "stem.tools_menu.algebra_solver",
          "stem.tools_menu.graphing_calculator"
        ]
      },
      {
        "id": "_cat_GeometryMeasurement",
        "name": "📐 Geometry & Measurement",
        "nameKey": "stem.tools_menu.geometry_measurement",
        "tools": [
          "3D Volume Explorer",
          "Area & Perimeter Lab",
          "Coordinate Grid",
          "Angle Explorer",
          "Geometry Sandbox",
          "Geometry Prover",
          "Geometry World"
        ],
        "toolKeys": [
          "stem.tools_menu.3d_volume_explorer",
          "stem.tools_menu.area_perimeter_lab",
          "stem.tools_menu.coordinate_grid",
          "stem.tools_menu.angle_explorer",
          "stem.tools_menu.geometry_sandbox",
          "stem.tools_menu.geometry_prover",
          "stem.geometryworld.tool_name"
        ]
      },
      {
        "id": "_cat_DataStatsProbability",
        "name": "📊 Data, Statistics & Probability",
        "nameKey": "stem.tools_menu.data_statistics_probability",
        "tools": [
          "Probability",
          "Statistical Tests",
          "Charts & Graphs",
          "CODAP Data Science",
          "Lumen Research Canvas"
        ],
        "toolKeys": [
          "stem.tools_menu.probability",
          "stem.tools_menu.statistical_tests",
          "stem.tools_menu.charts_graphs",
          "stem.tools_menu.codap_data_science",
          "stem.tools_menu.lumen_research_canvas"
        ]
      },
      {
        "id": "_cat_LifeScienceGenetics",
        "name": "🧬 Life Science & Genetics",
        "nameKey": "stem.tools_menu.life_science_genetics",
        "tools": [
          "Cell Simulator",
          "Dissection Lab",
          "Tree Life Lab",
          "Cell Atlas Lab",
          "DNA Lab",
          "Punnett Square",
          "Microbiology Lab",
          "Epidemic Simulator",
          "EvoLab: Evolution",
          "Taxonomy Explorer",
          "Dino Lab",
          "AlphaFold Explorer"
        ],
        "toolKeys": [
          "stem.tools_menu.cell_simulator",
          "stem.tools_menu.dissection_lab",
          "stem.treelab.title",
          "stem.tools_menu.cell_atlas_lab",
          "stem.tools_menu.dna_lab",
          "stem.tools_menu.punnett_square",
          "stem.microbiology.microbiology_lab",
          "stem.tools_menu.epidemic_simulator",
          "stem.tools_menu.evolab_evolution",
          "stem.organismid.title",
          "stem.tools_menu.dino_lab",
          "stem.alphaFold.title"
        ]
      },
      {
        "id": "_cat_HumanBodyHealth",
        "name": "🫀 Human Body, Health & Safety",
        "nameKey": "stem.tools_menu.human_body_health_safety",
        "tools": [
          "Human Anatomy",
          "Brain Atlas",
          "NutritionLab: Nutrition Science",
          "First Response Lab",
          "Kitchen Lab"
        ],
        "toolKeys": [
          "stem.tools_menu.human_anatomy",
          "stem.tools_menu.brain_atlas",
          "stem.tools_menu.nutritionlab_nutrition_science",
          "stem.tools_menu.first_response_lab",
          "stem.kitchenlab.kitchen_lab"
        ]
      },
      {
        "id": "_cat_EcologyEnvironment",
        "name": "🌍 Ecology, Environment & Animals",
        "nameKey": "stem.tools_menu.ecology_environment_animals",
        "tools": [
          "Ecosystem",
          "Companion Planting Lab",
          "Butterfly Habitat Lab",
          "Beehive Colony Simulator",
          "Climate Explorer",
          "Environmental Stewardship Campaigns",
          "Field Journeys (Pilot)",
          "Fire Ecology & Indigenous Stewardship",
          "Renewables Lab",
          "Aquaculture & Ocean Lab",
          "BirdLab: I-Spy Ornithology",
          "Raptor Hunt: Predator Physics + Biology",
          "Animal Migration Lab",
          "Cephalopod Lab",
          "Coral Reef Survey Lab",
          "Science of Pets Lab",
          "Decomposer"
        ],
        "toolKeys": [
          "stem.tools_menu.ecosystem",
          "stem.companionplanting.companion_planting_lab_2",
          null,
          "stem.tools_menu.beehive_colony_simulator",
          "stem.climateExplorer.climate_explorer",
          "stem.tools_menu.environmental_stewardship_campaigns",
          null,
          "stem.fireecology.fire_ecology_indigenous_stewardship",
          "stem.tools_menu.renewables_lab",
          "stem.tools_menu.aquaculture_ocean_lab",
          "stem.tools_menu.birdlab_i_spy_ornithology",
          "stem.raptorhunt.raptor_hunt_predator_physics_biology",
          "stem.tools_menu.animal_migration_lab",
          "stem.cephalopodlab.cephalopod_lab",
          "stem.tools_menu.coral_reef_survey_lab",
          "stem.tools_menu.science_of_pets_lab",
          "stem.tools_menu.decomposer"
        ]
      },
      {
        "id": "_cat_EarthSpaceScience",
        "name": "🌎 Earth & Space Science",
        "nameKey": "stem.tools_menu.earth_space_science",
        "tools": [
          "Rocks & Minerals",
          "Water Cycle",
          "Weather Systems & Forecasting",
          "Plate Tectonics",
          "Geology Explorer",
          "Geography Explorer",
          "GIS Studio",
          "Night Sky & Astronomy",
          "Solar System",
          "Moon Mission",
          "Space Station",
          "Galaxy Explorer",
          "Universe Time-Lapse",
          "Zoom Gallery",
          "Scale Explorer"
        ],
        "toolKeys": [
          "stem.tools_menu.rocks_minerals",
          "stem.tools_menu.water_cycle",
          "stem.tools_menu.weather_systems_forecasting",
          "stem.platetectonics.plate_tectonics",
          "stem.geology.title",
          "stem.geo.geography_explorer",
          "stem.gisstudio.title",
          "stem.astronomy.night_sky_astronomy",
          "stem.tools_menu.solar_system",
          "stem.tools_menu.moon_mission",
          "stem.tools_menu.space_station",
          "stem.tools_menu.galaxy_explorer",
          "stem.tools_menu.universe_timelapse",
          "stem.tools_menu.zoom_gallery",
          null
        ]
      },
      {
        "id": "_cat_Physics&Chemistry",
        "name": "Physics & Chemistry",
        "nameKey": "stem.tools_menu.physics_chemistry",
        "tools": [
          "Wave Simulator",
          "Heat & Thermodynamics Lab",
          "Nuclear & Radiation Lab",
          "Echolocation Lab",
          "Magnetism Lab",
          "Physics Simulator",
          "OpticsLab AP",
          "Particle Lab 3D",
          "Coaster Lab",
          "Molecule Builder",
          "ChemLab: Reactions & Elements",
          "Titration Lab",
          "Baking Lab"
        ],
        "toolKeys": [
          "stem.tools_menu.wave_simulator",
          "stem.tools_menu.heat_thermodynamics_lab",
          "stem.tools_menu.nuclear_radiation_lab",
          "stem.echolocation.echolocation_lab",
          "stem.tools_menu.magnetism_lab",
          "stem.tools_menu.physics_simulator",
          "stem.tools_menu.opticslab_ap",
          "stem.tools_menu.particle_lab_3d",
          "stem.tools_menu.coaster_lab",
          "stem.tools_menu.molecule_builder",
          "stem.tools_menu.equation_balancer",
          "stem.titration.titration_lab",
          "baking.title"
        ]
      },
      {
        "id": "_cat_EngineeringDesign",
        "name": "⚙️ Engineering & Design",
        "nameKey": "stem.tools_menu.engineering_design",
        "tools": [
          "Machine Lab",
          "Circuit Builder",
          "Semiconductor Lab",
          "Bridge Engineering Lab",
          "3D Print Lab",
          "PrintingPress",
          "Architecture Studio",
          "OpenBIM Companion",
          "City Planning Lab"
        ],
        "toolKeys": [
          "stem.machinelab.title",
          "stem.tools_menu.circuit_builder",
          "stem.semiconductor.semiconductor_lab",
          "stem.bridgelab.bridge_engineering_lab",
          "stem.tools_menu.3d_print_lab",
          "stem.tools_menu.printingpress",
          "stem.tools_menu.architecture_studio",
          "stem.tools_menu.openbim_companion",
          "stem.tools_menu.city_planning_lab"
        ]
      },
      {
        "id": "_cat_ComputingAI",
        "name": "💻 Computing, AI & Digital Literacy",
        "nameKey": "stem.tools_menu.computing_ai_digital_literacy",
        "tools": [
          "Coding Playground",
          "Trajectory Computing Lab",
          "Game Studio",
          "AppLab: AI App Generator",
          "Logic Lab",
          "Cellular Automaton Lab",
          "Cyber Defense Lab",
          "Tool Forge",
          "Digital Accessibility Lab",
          "AI Literacy Lab",
          "Access Lens",
          "Typing Practice",
          "Sim Shelf"
        ],
        "toolKeys": [
          "stem.coding.coding_playground",
          "stem.trajectorycomputing.trajectory_computing_lab",
          "stem.tools_menu.game_studio",
          "stem.tools_menu.applab_ai_app_generator",
          "stem.logiclab.logic_lab",
          "stem.tools_menu.cellular_automaton_lab",
          "stem.tools_menu.cyber_defense_lab",
          null,
          "stem.tools_menu.digital_accessibility_lab",
          "stem.llm_literacy.ai_literacy_lab",
          "stem.tools_menu.access_lens",
          "stem.typingpractice.typing_practice_6",
          "stem.tools_menu.sim_shelf"
        ]
      },
      {
        "id": "_cat_ArtsMusic",
        "name": "Arts & Music",
        "nameKey": "stem.tools_menu.arts_music",
        "tools": [
          "Music Synthesizer",
          "Art & Design Studio",
          "Sourcebook",
          "Wheel & Fire: Pottery Lab",
          "Free Forms",
          "Voice & Singing Lab",
          "Oratory & Speech Lab",
          "Echo Navigator",
          "WriteCraft"
        ],
        "toolKeys": [
          "stem.tools_menu.music_synthesizer",
          "stem.tools_menu.art_design_studio",
          "stem.tools_menu.sourcebook",
          "stem.tools_menu.wheel_fire_pottery_lab",
          "stem.freeforms.title",
          "stem.tools_menu.voice_singing_lab",
          "stem.tools_menu.oratory_speech_lab",
          "stem.tools_menu.echo_navigator",
          "stem.tools_menu.writecraft"
        ]
      },
      {
        "id": "_cat_LearningBehavioral",
        "name": "🧠 Learning & Behavioral Science",
        "nameKey": "stem.tools_menu.learning_behavioral_science",
        "tools": [
          "Perception Lab",
          "Behavior Shaping Lab",
          "School Behavior Toolkit",
          "Learning Lab: How Learning Works",
          "Consciousness Theory Lab",
          "Assessment Literacy Lab",
          "Education Law Navigator",
          "Science of Parenting Lab"
        ],
        "toolKeys": [
          "stem.tools_menu.perception_lab",
          "stem.tools_menu.behavior_shaping_lab",
          "stem.schoolbehaviortoolkit.school_behavior_toolkit",
          "stem.tools_menu.learning_lab_how_learning_works",
          "stem.tools_menu.consciousness_theory_lab",
          "stem.tools_menu.assessment_literacy_lab",
          "stem.lawNav.title",
          "stem.parentingLab.title"
        ]
      },
      {
        "id": "_cat_LifeSkillsCareers",
        "name": "💰 Life Skills, Careers & Economics",
        "nameKey": "stem.tools_menu.life_skills_careers_economics",
        "tools": [
          "Economics Lab",
          "PaperTrail: Official Documents",
          "Life Skills Lab",
          "RoadReady: Driver's Ed",
          "Auto Repair Shop",
          "WeldLab: Welding & Metal Joining",
          "BikeLab: Physics & Repair",
          "SkySchool",
          "ATC Tower",
          "FisherLab: Boating & Fishing Sim",
          "AquacultureLab: Mussel Farm Sim"
        ],
        "toolKeys": [
          "stem.tools_menu.economics_lab",
          "stem.paperTrail.title",
          "stem.tools_menu.life_skills_lab",
          null,
          "stem.autorepair.auto_repair_shop",
          "stem.tools_menu.weldlab_welding_metal_joining",
          "stem.tools_menu.bikelab_physics_repair",
          "stem.tools_menu.skyschool",
          "stem.tools_menu.atc_tower",
          "stem.tools_menu.fisherlab_boating_fishing_sim",
          "stem.tools_menu.aquaculturelab_mussel_farm_sim"
        ]
      },
      {
        "id": "_cat_SportsMovement",
        "name": "🏅 Sports & Movement Science",
        "nameKey": "stem.tools_menu.sports_movement_science",
        "tools": [
          "ThrowLab: Sports Physics",
          "SkateLab: Skate + BMX Physics",
          "PlayLab: Strategy on the Field",
          "SwimLab"
        ],
        "toolKeys": [
          "stem.tools_menu.throwlab_sports_physics",
          "stem.tools_menu.skatelab_skate_bmx_physics",
          "stem.tools_menu.playlab_strategy_on_the_field",
          "stem.tools_menu.swimlab"
        ]
      },
      {
        "id": "_cat_Strategy",
        "name": "⚔️ Strategy Games",
        "nameKey": "stem.tools_menu.strategy_games",
        "tools": [
          "Arc City",
          "Kepler Colony",
          "Space Explorer",
          "AlloBot: Starbound Sage"
        ],
        "toolKeys": [
          "arccity.title",
          "stem.tools_menu.kepler_colony",
          "stem.allobotsage.space_explorer",
          "stem.allobotsage.allobot_starbound_sage"
        ]
      }
    ]
  },
  {
    "id": "sel",
    "hub": "SEL Hub",
    "icon": "🧠",
    "sourceKind": "registry",
    "sourceLabel": "Generated from the SEL Hub registry",
    "total": 72,
    "categories": [
      {
        "id": "_cat_SelfAwareness",
        "name": "Self-Awareness",
        "nameKey": "sel.hub.category_info.self-awareness.label",
        "tools": [
          "Emotion Zones",
          "Emotion Explorer",
          "Strengths Finder",
          "VIA Strengths",
          "Wheel of Life",
          "PERMA Wellbeing",
          "Advocacy Practice"
        ],
        "toolKeys": [
          "sel.hub.tool.zones.label",
          "sel.hub.tool.emotions.label",
          "sel.hub.tool.strengths.label",
          "sel.hub.tool.viaStrengths.label",
          "sel.hub.tool.wheelOfLife.label",
          "sel.hub.tool.perma.label",
          "sel.hub.tool.advocacy.label"
        ]
      },
      {
        "id": "_cat_SelfRegulation",
        "name": "Self-Regulation",
        "nameKey": "sel.hub.category_info.self-regulation.label",
        "tools": [
          "Coping Toolkit",
          "Window of Tolerance",
          "Stress Bucket",
          "TIPP",
          "Anxiety Toolkit",
          "Sleep & Rest",
          "Sensory Regulation",
          "Big Feelings (Anger)",
          "Substance Use",
          "Behavioral Activation",
          "Body & Breath Reset",
          "Life Transitions",
          "Digital Wellbeing Studio"
        ],
        "toolKeys": [
          "sel.hub.tool.coping.label",
          "sel.hub.tool.windowOfTolerance.label",
          "sel.hub.tool.stressBucket.label",
          "sel.hub.tool.tipp.label",
          "sel.hub.tool.anxietyToolkit.label",
          "sel.hub.tool.sleep.label",
          "sel.hub.tool.sensoryRegulation.label",
          "sel.hub.tool.bigFeelings.label",
          "sel.hub.tool.substancePsychoed.label",
          "sel.hub.tool.behavioralActivation.label",
          "sel.hub.tool.somaticReset.label",
          "sel.hub.tool.transitions.label",
          "sel.hub.tool.digitalWellbeing.label"
        ]
      },
      {
        "id": "_cat_InnerWork",
        "name": "Inner Work",
        "nameKey": "sel.hub.category_info.inner-work.label",
        "tools": [
          "Mindfulness Corner",
          "Quiet Questions",
          "Orientations",
          "CBT Thought Record",
          "Cost-Benefit Grid",
          "Solution-Focused"
        ],
        "toolKeys": [
          "sel.hub.tool.mindfulness.label",
          "sel.hub.tool.quietQuestions.label",
          "sel.hub.tool.orientations.label",
          "sel.hub.tool.thoughtRecord.label",
          "sel.hub.tool.costBenefit.label",
          "sel.hub.tool.sfbt.label"
        ]
      },
      {
        "id": "_cat_CareOfSelf",
        "name": "Care of Self",
        "nameKey": "sel.hub.category_info.care-of-self.label",
        "tools": [
          "Care Constellations",
          "Ecomap",
          "Circles of Support",
          "Genogram",
          "Grief & Loss",
          "Understanding Trauma",
          "Body Story",
          "Sources of Strength",
          "Crisis Companion",
          "Identity Support",
          "Disability Voices",
          "Compassion & Self-Talk"
        ],
        "toolKeys": [
          "sel.hub.tool.careConstellations.label",
          "sel.hub.tool.ecomap.label",
          "sel.hub.tool.circlesOfSupport.label",
          "sel.hub.tool.genogram.label",
          "sel.hub.tool.griefLoss.label",
          "sel.hub.tool.traumaPsychoed.label",
          "sel.hub.tool.bodyStory.label",
          "sel.hub.tool.sourcesOfStrength.label",
          "sel.hub.tool.crisiscompanion.label",
          "sel.hub.tool.identitySupport.label",
          "sel.hub.tool.disabilityVoices.label",
          "sel.hub.tool.compassion.label"
        ]
      },
      {
        "id": "_cat_SelfDirection",
        "name": "Self-Direction",
        "nameKey": "sel.hub.category_info.self-direction.label",
        "tools": [
          "Goal Setter",
          "HOWL Tracker",
          "One-Page Profile",
          "MAPS",
          "PATH",
          "Values & Action",
          "Career Compass",
          "Self-Advocacy Studio",
          "Growth Mindset",
          "Executive Function"
        ],
        "toolKeys": [
          "sel.hub.tool.goals.label",
          "sel.hub.tool.howlTracker.label",
          "sel.hub.tool.onePageProfile.label",
          "sel.hub.tool.maps.label",
          "sel.hub.tool.path.label",
          "sel.hub.tool.valuesCommittedAction.label",
          "sel.hub.tool.careerCompass.label",
          "sel.hub.tool.selfAdvocacy.label",
          "sel.hub.tool.growthmindset.label",
          "sel.hub.tool.execfunction.label"
        ]
      },
      {
        "id": "_cat_SocialAwareness",
        "name": "Social Awareness",
        "nameKey": "sel.hub.category_info.social-awareness.label",
        "tools": [
          "Perspective Lens",
          "Community & Culture",
          "Upstander Training",
          "Culture Explorer",
          "Voice Detective"
        ],
        "toolKeys": [
          "sel.hub.tool.perspective.label",
          "sel.hub.tool.community.label",
          "sel.hub.tool.upstander.label",
          "sel.hub.tool.cultureExplorer.label",
          "sel.hub.tool.voicedetective.label"
        ]
      },
      {
        "id": "_cat_RelationshipSkills",
        "name": "Relationship Skills",
        "nameKey": "sel.hub.category_info.relationship-skills.label",
        "tools": [
          "Conflict Resolution",
          "Social Skills Lab",
          "Teamwork Builder",
          "DEAR MAN",
          "Motivational Interviewing",
          "Crew Protocols",
          "Healthy Relationships",
          "Restorative Circle",
          "Friendship Builder",
          "Practice Journeys (Pilot)",
          "Social Skills Roleplay",
          "Peer Support Coach",
          "Conflict Theater"
        ],
        "toolKeys": [
          "sel.hub.tool.conflict.label",
          "sel.hub.tool.social.label",
          "sel.hub.tool.teamwork.label",
          "sel.hub.tool.dearMan.label",
          "sel.hub.tool.motivationalInterviewing.label",
          "sel.hub.tool.crewProtocols.label",
          "sel.hub.tool.healthyRelationships.label",
          "sel.hub.tool.restorativeCircle.label",
          "sel.hub.tool.friendship.label",
          "sel.hub.tool.practiceJourneys.label",
          "sel.hub.tool.sociallab.label",
          "sel.hub.tool.peersupport.label",
          "sel.hub.tool.conflicttheater.label"
        ]
      },
      {
        "id": "_cat_DecisionMaking",
        "name": "Responsible Decision-Making",
        "nameKey": "sel.hub.category_info.responsible-decision-making.label",
        "tools": [
          "Decision Lab",
          "Feelings Journal",
          "Safety & Boundaries",
          "Ethical Reasoning Lab"
        ],
        "toolKeys": [
          "sel.hub.tool.decisions.label",
          "sel.hub.tool.journal.label",
          "sel.hub.tool.safety.label",
          "sel.hub.tool.ethicalReasoning.label"
        ]
      },
      {
        "id": "_cat_Stewardship",
        "name": "Stewardship",
        "nameKey": "sel.hub.category_info.stewardship.label",
        "tools": [
          "Land & Place",
          "Civic Action & Hope"
        ],
        "toolKeys": [
          "sel.hub.tool.landPlace.label",
          "sel.hub.tool.civicAction.label"
        ]
      }
    ]
  },
  {
    "id": "research",
    "hub": "Research Hub",
    "icon": "🔎",
    "total": 3,
    "sourceKind": "registry",
    "sourceLabel": "Generated from the inquiry-lane registry",
    "categories": [
      {
        "id": "inquiry-lanes",
        "name": "Inquiry lanes",
        "tools": [
          "Scientific Inquiry: Phenomenon Workbench",
          "Engineering Design: Design Studio",
          "Humanities & Social Research: Inquiry Studio"
        ]
      }
    ]
  },
  {
    "id": "studios",
    "hub": "Studios & Surfaces",
    "icon": "🎬",
    "total": 39,
    "sourceKind": "mixed",
    "sourceLabel": "Command palette plus curated top-level launchers",
    "categories": [
      {
        "id": "studios",
        "name": "Open from anywhere",
        "tools": [
          "Accessibility Lab",
          "AlloHaven",
          "AlloStudio",
          "Behavior Lens",
          "Cinematic Studio",
          "Communications Studio",
          "Community Catalog",
          "Document Builder",
          "Dynamic Assessment",
          "Educator Tools",
          "Family Bridge",
          "Free Forms",
          "Guided Mode",
          "Interview Mode",
          "Leadership Hub",
          "Learning Hub",
          "Learning Web: Explore",
          "Learning Web: Unit Path",
          "Lingua Practice",
          "Lit Lab",
          "Lumen (data canvas)",
          "Memory Palace",
          "My notebook",
          "Open Groove Studio",
          "Page Designer",
          "Poet Tree",
          "Reading Library",
          "Report Writer",
          "Research Suite",
          "Screen Coach",
          "Share & Collect",
          "StoryForge",
          "Symbol Studio",
          "Test Prep Hub",
          "Throughline",
          "Timeline Studio",
          "Video Studio",
          "Visual Organizer",
          "Whiteboard"
        ]
      }
    ]
  }
];
const ATLAS_STEAM_DIRECT_LINKS = {
  "Number Line": "https://alloflow-cdn.pages.dev/numberline",
  "Area Model": "https://alloflow-cdn.pages.dev/areamodel",
  "Arithmetic Strategy Studio": "https://alloflow-cdn.pages.dev/arithmetic-studio",
  "Fraction Lab": "https://alloflow-cdn.pages.dev/fraction-viz",
  "Math Manipulatives": "https://alloflow-cdn.pages.dev/base10",
  "Multiplication Table": "https://alloflow-cdn.pages.dev/multtable",
  "Ratios, Rates & Proportions Lab": "https://alloflow-cdn.pages.dev/ratio-lab",
  "Money Math": "https://alloflow-cdn.pages.dev/money-math",
  "Unit Converter": "https://alloflow-cdn.pages.dev/unit-convert",
  "Time & Schedule Lab": "https://alloflow-cdn.pages.dev/time-schedule",
  "Function Grapher": "https://alloflow-cdn.pages.dev/func-grapher",
  "Inequality Grapher": "https://alloflow-cdn.pages.dev/inequality",
  "Calculus Visualizer": "https://alloflow-cdn.pages.dev/calculus",
  "Algebra Solver": "https://alloflow-cdn.pages.dev/algebra-cas",
  "Graphing Calculator": "https://alloflow-cdn.pages.dev/graph-calc",
  "3D Volume Explorer": "https://alloflow-cdn.pages.dev/volume",
  "Area & Perimeter Lab": "https://alloflow-cdn.pages.dev/area-perimeter",
  "Coordinate Grid": "https://alloflow-cdn.pages.dev/coordinate",
  "Angle Explorer": "https://alloflow-cdn.pages.dev/protractor",
  "Geometry Sandbox": "https://alloflow-cdn.pages.dev/geo-sandbox",
  "Geometry Prover": "https://alloflow-cdn.pages.dev/geometry-prover",
  "Geometry World": "https://alloflow-cdn.pages.dev/geometry-world",
  "Probability": "https://alloflow-cdn.pages.dev/probability",
  "Statistical Tests": "https://alloflow-cdn.pages.dev/stats-lab",
  "Charts & Graphs": "https://alloflow-cdn.pages.dev/data-studio",
  "CODAP Data Science": "https://alloflow-cdn.pages.dev/data-lab",
  "Lumen Research Canvas": "https://alloflow-cdn.pages.dev/lumen",
  "Cell Simulator": "https://alloflow-cdn.pages.dev/cell",
  "Dissection Lab": "https://alloflow-cdn.pages.dev/dissection",
  "Tree Life Lab": "https://alloflow-cdn.pages.dev/tree-lab",
  "Cell Atlas Lab": "https://alloflow-cdn.pages.dev/cell-atlas-lab",
  "DNA Lab": "https://alloflow-cdn.pages.dev/dna-lab",
  "Punnett Square": "https://alloflow-cdn.pages.dev/punnett",
  "Microbiology Lab": "https://alloflow-cdn.pages.dev/microbiology",
  "Epidemic Simulator": "https://alloflow-cdn.pages.dev/epidemic-sim",
  "EvoLab: Evolution": "https://alloflow-cdn.pages.dev/evo-lab",
  "Taxonomy Explorer": "https://alloflow-cdn.pages.dev/organism-id",
  "Dino Lab": "https://alloflow-cdn.pages.dev/dino-lab",
  "AlphaFold Explorer": "https://alloflow-cdn.pages.dev/alpha-fold-explorer",
  "Human Anatomy": "https://alloflow-cdn.pages.dev/anatomy",
  "Brain Atlas": "https://alloflow-cdn.pages.dev/brain-atlas",
  "NutritionLab: Nutrition Science": "https://alloflow-cdn.pages.dev/nutrition-lab",
  "First Response Lab": "https://alloflow-cdn.pages.dev/first-response",
  "Kitchen Lab": "https://alloflow-cdn.pages.dev/kitchen-lab",
  "Ecosystem": "https://alloflow-cdn.pages.dev/ecosystem",
  "Companion Planting Lab": "https://alloflow-cdn.pages.dev/companion-planting",
  "Butterfly Habitat Lab": "https://alloflow-cdn.pages.dev/butterfly",
  "Beehive Colony Simulator": "https://alloflow-cdn.pages.dev/beehive",
  "Climate Explorer": "https://alloflow-cdn.pages.dev/climate-explorer",
  "Environmental Stewardship Campaigns": "https://alloflow-cdn.pages.dev/stewardship-hub",
  "Field Journeys (Pilot)": "https://alloflow-cdn.pages.dev/field-journeys",
  "Fire Ecology & Indigenous Stewardship": "https://alloflow-cdn.pages.dev/fire-ecology",
  "Renewables Lab": "https://alloflow-cdn.pages.dev/renewables-lab",
  "Aquaculture & Ocean Lab": "https://alloflow-cdn.pages.dev/aquarium",
  "BirdLab: I-Spy Ornithology": "https://alloflow-cdn.pages.dev/bird-lab",
  "Raptor Hunt: Predator Physics + Biology": "https://alloflow-cdn.pages.dev/raptor-hunt",
  "Animal Migration Lab": "https://alloflow-cdn.pages.dev/migration",
  "Cephalopod Lab": "https://alloflow-cdn.pages.dev/cephalopod-lab",
  "Coral Reef Survey Lab": "https://alloflow-cdn.pages.dev/coral-reef",
  "Science of Pets Lab": "https://alloflow-cdn.pages.dev/pets-lab",
  "Decomposer": "https://alloflow-cdn.pages.dev/decomposer",
  "Rocks & Minerals": "https://alloflow-cdn.pages.dev/rocks",
  "Water Cycle": "https://alloflow-cdn.pages.dev/water-cycle",
  "Weather Systems & Forecasting": "https://alloflow-cdn.pages.dev/weather-systems",
  "Plate Tectonics": "https://alloflow-cdn.pages.dev/plate-tectonics",
  "Geology Explorer": "https://alloflow-cdn.pages.dev/geology-explorer",
  "Geography Explorer": "https://alloflow-cdn.pages.dev/geo-quiz",
  "GIS Studio": "https://alloflow-cdn.pages.dev/gis-studio",
  "Night Sky & Astronomy": "https://alloflow-cdn.pages.dev/astronomy",
  "Solar System": "https://alloflow-cdn.pages.dev/solar-system",
  "Moon Mission": "https://alloflow-cdn.pages.dev/moon-mission",
  "Space Station": "https://alloflow-cdn.pages.dev/space-station",
  "Galaxy Explorer": "https://alloflow-cdn.pages.dev/galaxy",
  "Universe Time-Lapse": "https://alloflow-cdn.pages.dev/universe",
  "Zoom Gallery": "https://alloflow-cdn.pages.dev/zoom-gallery",
  "Scale Explorer": "https://alloflow-cdn.pages.dev/scale-explorer",
  "Wave Simulator": "https://alloflow-cdn.pages.dev/wave",
  "Heat & Thermodynamics Lab": "https://alloflow-cdn.pages.dev/heat-lab",
  "Nuclear & Radiation Lab": "https://alloflow-cdn.pages.dev/nuclear-lab",
  "Echolocation Lab": "https://alloflow-cdn.pages.dev/echolocation",
  "Magnetism Lab": "https://alloflow-cdn.pages.dev/magnetism",
  "Physics Simulator": "https://alloflow-cdn.pages.dev/physics",
  "OpticsLab AP": "https://alloflow-cdn.pages.dev/optics-lab",
  "Particle Lab 3D": "https://alloflow-cdn.pages.dev/particle-lab3d",
  "Coaster Lab": "https://alloflow-cdn.pages.dev/coaster-lab",
  "Molecule Builder": "https://alloflow-cdn.pages.dev/molecule",
  "ChemLab: Reactions & Elements": "https://alloflow-cdn.pages.dev/chem-balance",
  "Titration Lab": "https://alloflow-cdn.pages.dev/titration-lab",
  "Baking Lab": "https://alloflow-cdn.pages.dev/baking-science",
  "Machine Lab": "https://alloflow-cdn.pages.dev/machine-lab",
  "Circuit Builder": "https://alloflow-cdn.pages.dev/circuit",
  "Semiconductor Lab": "https://alloflow-cdn.pages.dev/semiconductor",
  "Bridge Engineering Lab": "https://alloflow-cdn.pages.dev/bridge-lab",
  "3D Print Lab": "https://alloflow-cdn.pages.dev/print-lab",
  "PrintingPress": "https://alloflow-cdn.pages.dev/printing-press",
  "Architecture Studio": "https://alloflow-cdn.pages.dev/arch-studio",
  "OpenBIM Companion": "https://alloflow-cdn.pages.dev/open-bim",
  "City Planning Lab": "https://alloflow-cdn.pages.dev/city-lab",
  "Coding Playground": "https://alloflow-cdn.pages.dev/coding-playground",
  "Trajectory Computing Lab": "https://alloflow-cdn.pages.dev/trajectory-computing",
  "Game Studio": "https://alloflow-cdn.pages.dev/game-studio",
  "AppLab: AI App Generator": "https://alloflow-cdn.pages.dev/app-lab",
  "Logic Lab": "https://alloflow-cdn.pages.dev/logic-lab",
  "Cellular Automaton Lab": "https://alloflow-cdn.pages.dev/cellular-lab",
  "Cyber Defense Lab": "https://alloflow-cdn.pages.dev/cyber-defense",
  "Tool Forge": "https://alloflow-cdn.pages.dev/forge",
  "Digital Accessibility Lab": "https://alloflow-cdn.pages.dev/a11y-auditor",
  "AI Literacy Lab": "https://alloflow-cdn.pages.dev/llm-literacy",
  "Access Lens": "https://alloflow-cdn.pages.dev/access-lens",
  "Typing Practice": "https://alloflow-cdn.pages.dev/typing-practice",
  "Sim Shelf": "https://alloflow-cdn.pages.dev/sim-shelf",
  "Music Synthesizer": "https://alloflow-cdn.pages.dev/music-synth",
  "Art & Design Studio": "https://alloflow-cdn.pages.dev/art-studio",
  "Sourcebook": "https://alloflow-cdn.pages.dev/sourcebook",
  "Wheel & Fire: Pottery Lab": "https://alloflow-cdn.pages.dev/wheel-and-fire",
  "Free Forms": "https://alloflow-cdn.pages.dev/free-forms",
  "Voice & Singing Lab": "https://alloflow-cdn.pages.dev/singing",
  "Oratory & Speech Lab": "https://alloflow-cdn.pages.dev/oratory",
  "Echo Navigator": "https://alloflow-cdn.pages.dev/echo-trainer",
  "WriteCraft": "https://alloflow-cdn.pages.dev/world-builder",
  "Perception Lab": "https://alloflow-cdn.pages.dev/perception-lab",
  "Behavior Shaping Lab": "https://alloflow-cdn.pages.dev/behavior-lab",
  "School Behavior Toolkit": "https://alloflow-cdn.pages.dev/school-behavior-toolkit",
  "Learning Lab: How Learning Works": "https://alloflow-cdn.pages.dev/learning-lab",
  "Consciousness Theory Lab": "https://alloflow-cdn.pages.dev/consciousness-lab",
  "Assessment Literacy Lab": "https://alloflow-cdn.pages.dev/assessment-literacy",
  "Education Law Navigator": "https://alloflow-cdn.pages.dev/law-navigator",
  "Science of Parenting Lab": "https://alloflow-cdn.pages.dev/parenting-lab",
  "Economics Lab": "https://alloflow-cdn.pages.dev/economics-lab",
  "PaperTrail: Official Documents": "https://alloflow-cdn.pages.dev/paper-trail",
  "Life Skills Lab": "https://alloflow-cdn.pages.dev/life-skills",
  "RoadReady: Driver's Ed": "https://alloflow-cdn.pages.dev/road-ready",
  "Auto Repair Shop": "https://alloflow-cdn.pages.dev/auto-repair",
  "WeldLab: Welding & Metal Joining": "https://alloflow-cdn.pages.dev/weld-lab",
  "BikeLab: Physics & Repair": "https://alloflow-cdn.pages.dev/bike-lab",
  "SkySchool": "https://alloflow-cdn.pages.dev/flight-sim",
  "ATC Tower": "https://alloflow-cdn.pages.dev/atc-tower",
  "FisherLab: Boating & Fishing Sim": "https://alloflow-cdn.pages.dev/fisher-lab",
  "AquacultureLab: Mussel Farm Sim": "https://alloflow-cdn.pages.dev/aquaculture-lab",
  "ThrowLab: Sports Physics": "https://alloflow-cdn.pages.dev/throwlab",
  "SkateLab: Skate + BMX Physics": "https://alloflow-cdn.pages.dev/skatelab",
  "PlayLab: Strategy on the Field": "https://alloflow-cdn.pages.dev/playlab",
  "SwimLab": "https://alloflow-cdn.pages.dev/swim-lab",
  "Arc City": "https://alloflow-cdn.pages.dev/arccity",
  "Kepler Colony": "https://alloflow-cdn.pages.dev/space-colony",
  "Space Explorer": "https://alloflow-cdn.pages.dev/space-explorer",
  "AlloBot: Starbound Sage": "https://alloflow-cdn.pages.dev/allo-bot-sage"
};
/* ATLAS_DATA_END */

// The visual layer stays hand-authored while the directory data above remains
// generated. These short routes describe each hub without pretending every tool
// has a strict prerequisite relationship.
// Hub look-and-feel is keyed by the hub's stable id (set by harvest_atlas.cjs);
// the words come from about.atlas_hub_* keys with these as English fallbacks.
// launchQuery is what the command palette is opened with; teacherOnly hides a
// launch a learner's palette would not offer.
const ATLAS_HUB_VISUALS = {
  documents: { eyebrow: 'Learning-resource flow', description: 'Turn source material into clear, supported, accessible resources.', route: 'Source | Adapt | Support | Share', surface: 'from-indigo-50 to-violet-50', border: 'border-indigo-200', accent: 'bg-indigo-600', text: 'text-indigo-900', launchLabel: 'Find Document Builder', launchQuery: 'document builder', teacherOnly: true },
  steam: { eyebrow: 'Exploration constellation', description: 'Move among math, science, technology, engineering, and arts experiences.', route: 'Math | Science | Technology | Engineering | Arts', surface: 'from-sky-50 to-cyan-50', border: 'border-sky-200', accent: 'bg-sky-700', text: 'text-sky-900', launchLabel: 'Find STEAM Lab', launchQuery: 'stem lab' },
  sel: { eyebrow: 'Growth map', description: 'Connect understanding yourself with caring for others and community.', route: 'Self | Regulate | Relate | Contribute', surface: 'from-rose-50 to-orange-50', border: 'border-rose-200', accent: 'bg-rose-600', text: 'text-rose-900', launchLabel: 'Find SEL Hub', launchQuery: 'sel hub' },
  research: { eyebrow: 'Inquiry cycle', description: 'Follow an idea from a strong question to evidence-based communication.', route: 'Question | Investigate | Make sense | Share', surface: 'from-amber-50 to-yellow-50', border: 'border-amber-200', accent: 'bg-amber-700', text: 'text-amber-900', launchLabel: 'Find Research Hub', launchQuery: 'research hub' },
  studios: { eyebrow: 'Creative toolkit', description: 'Open flexible spaces for making, organizing, presenting, and reflecting.', route: 'Create | Organize | Present | Reflect', surface: 'from-fuchsia-50 to-purple-50', border: 'border-fuchsia-200', accent: 'bg-fuchsia-600', text: 'text-fuchsia-900', launchLabel: 'Find Educator Tools', launchQuery: 'educator hub', teacherOnly: true },
};

const ATLAS_DEFAULT_VISUAL = {
  eyebrow: 'Explore this hub',
  description: 'Browse the connected areas and tools in this part of AlloFlow.',
  route: 'Discover | Explore | Create | Share',
  surface: 'from-slate-50 to-indigo-50',
  border: 'border-slate-200',
  accent: 'bg-slate-600',
  text: 'text-slate-900',
};

// Area words, keyed by the area's stable id (the harvester's category id with
// "_cat_" dropped). A renamed area keeps its text; a new one gets the generic line.
const ATLAS_AREA_TEXT = {
  core_literacy: ['Read, adapt, scaffold, and publish classroom-ready material.', 'Read | Understand | Adapt | Publish'],
  lesson_building: ['Turn one source into a lesson plan, visuals, and supports, starting from the Lesson Map.', 'Source | Plan | Build | Review'],
  practice_play: ['Practice with games, sorting, sequencing, stories, and guided discussion.', 'Recall | Sort | Discuss | Play'],
  assess_share: ['Check understanding, share work with students, and run live or offline sessions.', 'Check | Share | Teach | Review'],
  mathfundamentals: ['Make number sense and foundational math visible.', 'Model | Practice | Explain | Apply'],
  advancedmath: ['Explore patterns, proofs, models, and complex mathematical systems.', 'Explore | Prove | Visualize | Generalize'],
  geometrymeasurement: ['Measure, construct, and reason about shapes, space, and units.', 'Measure | Construct | Compare | Reason'],
  datastatsprobability: ['Collect, graph, and question data, chance, and variation.', 'Collect | Graph | Analyze | Predict'],
  lifesciencegenetics: ['Explore cells, heredity, and how living things work.', 'Observe | Model | Compare | Explain'],
  humanbodyhealth: ['Learn how the body works and how to stay healthy and safe.', 'Structure | Function | Health | Safety'],
  ecologyenvironment: ['Trace organisms through habitats, food webs, and changing environments.', 'Habitat | Interact | Change | Care'],
  earthspacescience: ['Study rocks, water, weather, Earth’s processes, and space.', 'Observe | Model | Scale | Explain'],
  physics_chemistry: ['Experiment with matter, energy, forces, waves, and reactions.', 'Predict | Experiment | Measure | Explain'],
  engineeringdesign: ['Define problems, build prototypes, and test designs.', 'Define | Design | Build | Test'],
  computingai: ['Practice coding, logic, data, and thoughtful use of AI and media.', 'Design | Code | Test | Evaluate'],
  artsmusic: ['Compose, perform, design, and learn through creative expression.', 'Imagine | Compose | Perform | Reflect'],
  learningbehavioral: ['Examine behavior, thinking, learning, and human development.', 'Observe | Interpret | Connect | Apply'],
  lifeskillscareers: ['Build money, career, and everyday life skills.', 'Plan | Budget | Decide | Apply'],
  sportsmovement: ['Explore the science of movement, sport, and play.', 'Move | Measure | Model | Improve'],
  strategy: ['Strengthen planning, reasoning, and adaptive problem solving.', 'Plan | Test | Adapt | Reflect'],
  selfawareness: ['Notice emotions, strengths, identity, and personal needs.', 'Notice | Name | Understand | Advocate'],
  selfregulation: ['Build practical strategies for stress, energy, and big feelings.', 'Notice | Choose | Practice | Recover'],
  innerwork: ['Pause, reflect, and practice flexible patterns of thought.', 'Pause | Reframe | Practice | Reflect'],
  careofself: ['Map support, identity, wellbeing, and lived experience.', 'Listen | Map | Support | Sustain'],
  selfdirection: ['Turn values and strengths into goals and next steps.', 'Values | Goals | Plan | Act'],
  socialawareness: ['Practice perspective-taking, culture, voice, and civic care.', 'Notice | Perspective | Culture | Care'],
  relationshipskills: ['Develop communication, collaboration, repair, and belonging.', 'Listen | Communicate | Repair | Belong'],
  decisionmaking: ['Weigh choices, boundaries, safety, and ethical consequences.', 'Pause | Weigh | Choose | Reflect'],
  stewardship: ['Connect care for place with hopeful community action.', 'Place | Care | Collaborate | Act'],
  inquiry_lanes: ['Choose a research pathway shaped for the question and discipline.', 'Question | Gather | Analyze | Share'],
  studios: ['Launch flexible studios and supports from across the app.', 'Create | Organize | Present | Reflect'],
};

// Fixed English area names for the hand-made areas (registry areas carry a nameKey).
const ATLAS_AREA_NAMES = { core_literacy: 'Core literacy tools', lesson_building: 'Plan and build lessons', practice_play: 'Practice and play', assess_share: 'Assess, share, and teach live', inquiry_lanes: 'Inquiry lanes', studios: 'Open from anywhere' };

function atlasSlug(id) {
  return String(id || '').replace(/^_cat_/, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '').toLowerCase();
}

// "A | B | C" → ['A', 'B', 'C']. Translators keep the bars; a value without
// them still shows as one chip rather than breaking.
function splitAtlasList(value) {
  return String(value || '').split('|').map((part) => part.trim()).filter(Boolean);
}

function atlasHubVisual(hub, t) {
  const base = ATLAS_HUB_VISUALS[hub.id] || ATLAS_DEFAULT_VISUAL;
  const id = hub.id || 'default';
  return {
    ...base,
    name: t('about.atlas_hub_name.' + id) || hub.hub,
    eyebrow: t('about.atlas_hub_eyebrow.' + id) || base.eyebrow,
    description: t('about.atlas_hub_desc.' + id) || base.description,
    route: splitAtlasList(t('about.atlas_hub_route.' + id) || base.route),
    launchLabel: base.launchLabel ? (t('about.atlas_hub_launch.' + id) || base.launchLabel) : '',
  };
}

function atlasAreaText(cat, t) {
  const slug = atlasSlug(cat.id);
  const own = ATLAS_AREA_TEXT[slug];
  const count = cat.originalTotal || (cat.tools || []).length;
  return {
    name: (cat.nameKey && t(cat.nameKey)) || t('about.atlas_area_name.' + slug) || ATLAS_AREA_NAMES[slug] || cat.name,
    description: own
      ? (t('about.atlas_area_desc.' + slug) || own[0])
      : fmtInfo(t('about.atlas_area_desc_generic') || 'Explore {count} catalog entries in this area.', { count }),
    lens: splitAtlasList(own ? (t('about.atlas_area_lens.' + slug) || own[1]) : (t('about.atlas_area_lens_generic') || 'Discover | Explore | Create | Share')),
  };
}

// The name to show for one entry: translated when the catalog has a key for it.
function atlasToolLabel(cat, index, t) {
  const english = cat.tools[index];
  const key = cat.toolKeys && cat.toolKeys[index];
  return (key && t(key)) || english;
}

function atlasHubId(hubName) {
  return 'atlas-hub-' + String(hubName || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function AtlasHubRoute({ visual, t }) {
  return (
    <div className={'rounded-xl border ' + visual.border + ' bg-gradient-to-r ' + visual.surface + ' p-3'}>
      <div className="flex flex-wrap items-baseline justify-between gap-1 mb-2">
        <p className={'text-xs font-black uppercase tracking-widest ' + visual.text}>{visual.eyebrow}</p>
        <p className="text-xs text-slate-600">{t('about.atlas_route_note') || 'A guide, not a required sequence'}</p>
      </div>
      <p className="sr-only">{fmtInfo(t('about.atlas_route_sr') || '{hub} overview: {steps}.', { hub: visual.name, steps: visual.route.join(', ') })}</p>
      <div aria-hidden="true" className="grid grid-cols-1 gap-1.5 sm:flex sm:items-center">
        {visual.route.map((step, index) => (
          <React.Fragment key={step + index}>
            {index > 0 && <span className="hidden sm:block h-px min-w-2 flex-1 bg-slate-300" />}
            <span className="min-w-0 sm:flex-1 whitespace-normal break-words rounded-lg border border-white/90 bg-white/80 px-2 py-1.5 text-center text-xs font-bold text-slate-700 shadow-sm">
              {step}
            </span>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}


// Search is intentionally derived from the generated catalog so new tools become
// discoverable without maintaining a second index. It matches the reader's
// language and the English names, so either spelling finds a tool.
function filterAtlasHubs(query, t) {
  const normalized = String(query || '').trim().toLocaleLowerCase();
  if (!normalized) return ATLAS_HUBS;
  const has = (value) => String(value || '').toLocaleLowerCase().includes(normalized);

  return ATLAS_HUBS.map((hub) => {
    const visual = atlasHubVisual(hub, t);
    const hubMatches = has(hub.hub) || has(visual.name);
    const categories = (hub.categories || []).map((cat, atlasIndex) => {
      const originalTools = cat.tools || [];
      const area = atlasAreaText({ ...cat, originalTotal: originalTools.length }, t);
      const areaMatches = has(cat.name) || has(area.name) || has(area.description);
      const keep = [];
      originalTools.forEach((tool, i) => {
        if (hubMatches || areaMatches || has(tool) || has(atlasToolLabel(cat, i, t))) keep.push(i);
      });
      if (!keep.length) return null;
      return {
        ...cat,
        tools: keep.map((i) => originalTools[i]),
        toolKeys: cat.toolKeys ? keep.map((i) => cat.toolKeys[i]) : undefined,
        atlasIndex,
        originalTotal: originalTools.length,
      };
    }).filter(Boolean);

    if (!categories.length) return null;
    return {
      ...hub,
      categories,
      total: categories.reduce((sum, cat) => sum + cat.tools.length, 0),
      originalTotal: hub.total,
    };
  }).filter(Boolean);
}

function AtlasHighlight({ text, query }) {
  const value = String(text || '');
  const needle = String(query || '').trim().toLocaleLowerCase();
  const matchIndex = needle ? value.toLocaleLowerCase().indexOf(needle) : -1;
  if (matchIndex < 0) return value;
  return (
    <>
      {value.slice(0, matchIndex)}
      <mark className="rounded-sm bg-amber-200 px-0.5 text-inherit">{value.slice(matchIndex, matchIndex + needle.length)}</mark>
      {value.slice(matchIndex + needle.length)}
    </>
  );
}

function copyAtlasLinkText(text) {
  const value = String(text || '');
  if (!value) return Promise.resolve(false);
  if (typeof window !== 'undefined' && typeof window.alloCopyText === 'function') {
    return Promise.resolve(window.alloCopyText(value)).then((ok) => {
      if (ok) return true;
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        return navigator.clipboard.writeText(value).then(() => true).catch(() => copyAtlasLinkFallback(value));
      }
      return copyAtlasLinkFallback(value);
    }).catch(() => copyAtlasLinkFallback(value));
  }
  if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    return navigator.clipboard.writeText(value).then(() => true).catch(() => copyAtlasLinkFallback(value));
  }
  return Promise.resolve(copyAtlasLinkFallback(value));
}

function copyAtlasLinkFallback(value) {
  try {
    if (typeof document === 'undefined' || !document.body) return false;
    const prevActive = document.activeElement;
    const ta = document.createElement('textarea');
    ta.value = value;
    ta.setAttribute('readonly', '');
    ta.setAttribute('aria-label', (typeof window !== 'undefined' && typeof window.__alloT === 'function' && window.__alloT('about.temp_clipboard_aria')) || 'Temporary clipboard text');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    ta.style.pointerEvents = 'none';
    document.body.appendChild(ta);
    ta.select();
    const ok = typeof document.execCommand === 'function' ? document.execCommand('copy') : false;
    document.body.removeChild(ta);
    if (prevActive && prevActive.isConnected !== false && typeof prevActive.focus === 'function') {
      try { prevActive.focus(); } catch (_) {}
    }
    return !!ok;
  } catch (_) {
    return false;
  }
}

function AtlasAreaCard({ cat, index, visual, forceOpen, query, t, hubId, guides }) {
  const [selectedTool, setSelectedTool] = React.useState('');
  const [showAllLinks, setShowAllLinks] = React.useState(false);
  const [copiedTool, setCopiedTool] = React.useState('');
  const [copyStatus, setCopyStatus] = React.useState('');
  const copyTimerRef = React.useRef(null);
  const isMountedRef = React.useRef(true);

  React.useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const area = atlasAreaText(cat, t);
  const labels = cat.tools.map((_, i) => atlasToolLabel(cat, i, t));
  const labelOf = (tool) => {
    const at = cat.tools.indexOf(tool);
    return at >= 0 ? labels[at] : tool;
  };
  const originalTotal = cat.originalTotal || cat.tools.length;
  const countText = originalTotal > cat.tools.length
    ? fmtInfo(t('about.atlas_count_filtered') || '{shown} of {total} entries', { shown: cat.tools.length, total: originalTotal })
    : fmtInfo(t('about.atlas_count_entries') || '{count} entries', { count: cat.tools.length });
  const linkedTools = cat.tools.filter((tool) => Object.prototype.hasOwnProperty.call(ATLAS_STEAM_DIRECT_LINKS, tool));
  const activeUrl = selectedTool && Object.prototype.hasOwnProperty.call(ATLAS_STEAM_DIRECT_LINKS, selectedTool)
    ? ATLAS_STEAM_DIRECT_LINKS[selectedTool]
    : '';
  const allLinksListId = 'atlas-links-' + String(cat.name || 'area').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + index;

  const handleCopyToolLink = (toolName, url) => {
    copyAtlasLinkText(url).then((ok) => {
      if (!isMountedRef.current) return;
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      if (ok) {
        setCopiedTool(toolName);
        setCopyStatus(fmtInfo(t('about.atlas_link_copied') || 'Copied the link for {tool}.', { tool: labelOf(toolName) }));
        copyTimerRef.current = window.setTimeout(() => {
          if (isMountedRef.current) setCopiedTool('');
        }, 2500);
      } else {
        setCopyStatus(fmtInfo(t('about.atlas_link_copy_failed') || 'Select and copy the link for {tool}: {url}', { tool: labelOf(toolName), url }));
      }
    });
  };

  return (
    <details open={forceOpen || undefined} data-help-key="atlas_area_card" className="group/area rounded-xl border border-slate-200 bg-slate-50/70 shadow-sm">
      <summary className="min-h-11 cursor-pointer list-none [&::-webkit-details-marker]:hidden p-3 hover:bg-white/70 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600">
        <span className="flex items-start gap-2.5">
          <span aria-hidden="true" className={'w-7 h-7 shrink-0 rounded-lg ' + visual.accent + ' text-white flex items-center justify-center text-xs font-black shadow-sm'}>
            {index + 1}
          </span>
          <span className="min-w-0 flex-1">
            <span className="font-bold text-xs leading-tight text-slate-800 block"><AtlasHighlight text={area.name} query={query} /></span>
            <span className="text-xs leading-relaxed text-slate-600 block mt-0.5"><AtlasHighlight text={area.description} query={query} /></span>
            <span className="block mt-2">
              <span className="text-xs font-black uppercase tracking-wider text-slate-600 block mb-1">{t('about.atlas_area_focus') || 'Area focus'}</span>
              <span role="list" aria-label={fmtInfo(t('about.atlas_area_focus_aria') || '{area} focus', { area: area.name })} className="flex flex-wrap gap-1">
                {area.lens.map((focus, i) => (
                  <span role="listitem" key={focus + i} className={'inline-flex items-center gap-1 rounded-full border ' + visual.border + ' bg-white px-1.5 py-0.5 text-xs font-bold text-slate-600'}>
                    <span aria-hidden="true" className={'w-1.5 h-1.5 rounded-full ' + visual.accent} />
                    {focus}
                  </span>
                ))}
              </span>
            </span>
            <span className="text-xs leading-relaxed text-slate-600 block mt-1.5">
              <span className="font-black uppercase tracking-wider text-slate-600">{t('about.atlas_examples') || 'Examples:'} </span>
              {labels.slice(0, 3).join(' / ')}
            </span>
          </span>
          <span className="shrink-0 text-xs font-bold text-slate-600 bg-white border border-slate-200 rounded-full px-1.5 py-0.5">
            {countText}
          </span>
          <span aria-hidden="true" className="shrink-0 mt-0.5 text-slate-600 group-open/area:rotate-90 transition-transform motion-reduce:transition-none">▸</span>
        </span>
      </summary>
      <div className="px-3 pb-3 pt-1 border-t border-slate-200/80">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <p className="text-xs font-black uppercase tracking-wider text-slate-600 mb-2">{t('about.atlas_area_entries') || 'Catalog entries in this area'}</p>
          {linkedTools.length > 0 && (
            <button
              type="button"
              onClick={() => setShowAllLinks((open) => !open)}
              aria-expanded={showAllLinks}
              aria-controls={allLinksListId}
              data-atlas-area-links-toggle="true"
              data-help-key="atlas_area_links_toggle"
              className="min-h-11 inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-white px-2.5 py-1.5 text-xs font-bold text-sky-800 hover:bg-sky-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1"
            >
              {showAllLinks
                ? (t('about.atlas_links_hide_all') || 'Hide direct links')
                : fmtInfo(t('about.atlas_links_show_all') || 'Show direct links ({count})', { count: linkedTools.length })}
            </button>
          )}
        </div>
        {guides && (cat.toolKeys || []).some((key) => { const m = /^about.fg.([a-z0-9_]+).title$/.exec(key || ''); return m && guides.has(m[1].replace(/_/g, '-')); }) && (
          <p className="text-xs text-slate-600 mb-2">
            {t('about.atlas_guides_hint') || 'Select a tool to read its guide.'}
          </p>
        )}
        {linkedTools.length > 0 && (
          <p className="text-xs text-slate-600 mb-2">
            {t('about.atlas_links_hint') || 'Select a tool to see or copy its direct link. It opens on its own, with no account.'}
          </p>
        )}
        <div role="list" className="flex flex-wrap gap-1.5" aria-label={fmtInfo(t('about.atlas_area_entries_aria') || '{area} catalog entries', { area: area.name })}>
          {cat.tools.map((tool, i) => {
            const label = labels[i];
            const directUrl = Object.prototype.hasOwnProperty.call(ATLAS_STEAM_DIRECT_LINKS, tool)
              ? ATLAS_STEAM_DIRECT_LINKS[tool]
              : '';
            const guideMatch = /^about.fg.([a-z0-9_]+).title$/.exec((cat.toolKeys && cat.toolKeys[i]) || '');
            const guideId = guideMatch ? guideMatch[1].replace(/_/g, '-') : '';
            if (!directUrl && guideId && guides && guides.has(guideId)) {
              return (
                <span role="listitem" key={tool + i} className="inline-flex">
                  <button
                    type="button"
                    data-atlas-guide={guideId}
                    data-help-key="atlas_tool_guide_btn"
                    onClick={() => guides.open(guideId, hubId)}
                    className="min-h-11 inline-flex items-center gap-1.5 text-xs font-medium rounded-full px-3 py-1.5 border bg-white text-slate-700 border-indigo-200 hover:border-indigo-500 hover:bg-indigo-50 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1"
                  >
                    <AtlasHighlight text={label} query={query} />
                    <span className="sr-only">{t('about.atlas_guide_sr') || '(opens its guide)'}</span>
                  </button>
                </span>
              );
            }
            if (!directUrl) {
              return (
                <span role="listitem" key={tool + i} className="text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-full px-2 py-0.5">
                  <AtlasHighlight text={label} query={query} />
                </span>
              );
            }
            const isSelected = selectedTool === tool;
            return (
              <span role="listitem" key={tool + i} className="inline-flex">
                <button
                  type="button"
                  onClick={() => setSelectedTool((current) => (current === tool ? '' : tool))}
                  aria-pressed={isSelected}
                  aria-label={fmtInfo(t('about.atlas_link_view_aria') || '{tool}: show its direct link', { tool: label })}
                  data-atlas-steam-tool={tool}
                  data-help-key="atlas_steam_tool_link_btn"
                  className={'min-h-11 inline-flex items-center gap-1.5 text-xs font-medium rounded-full px-3 py-1.5 border transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 ' + (isSelected ? 'bg-sky-700 text-white border-sky-700 shadow-sm' : 'bg-white text-slate-700 border-sky-200 hover:border-sky-500 hover:bg-sky-50')}
                >
                  <AtlasHighlight text={label} query={query} />
                  <span aria-hidden="true" className={'text-xs font-bold ' + (isSelected ? 'text-sky-100' : 'text-sky-700')}>&#8599;</span>
                </button>
              </span>
            );
          })}
        </div>

        {activeUrl && (
          <div
            role="region"
            aria-label={fmtInfo(t('about.atlas_link_region_aria') || 'Direct link for {tool}', { tool: labelOf(selectedTool) })}
            data-atlas-selected-link="true"
            className="mt-3 rounded-xl border border-sky-200 bg-white p-3 shadow-sm space-y-2"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-black text-slate-800">{labelOf(selectedTool)}</p>
                <p className="text-xs text-slate-600 mt-0.5">{t('about.atlas_link_note') || 'Direct link: opens this one tool on its own, with no account.'}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTool('')}
                aria-label={fmtInfo(t('about.atlas_link_hide_aria') || 'Hide the link for {tool}', { tool: labelOf(selectedTool) })}
                className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              >
                {t('about.atlas_hide') || 'Hide'}
              </button>
            </div>
            <code className="block w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-mono text-slate-800 break-all select-all">
              {activeUrl}
            </code>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                data-help-key="atlas_copy_direct_link"
                onClick={() => handleCopyToolLink(selectedTool, activeUrl)}
                aria-label={fmtInfo(t('about.atlas_link_copy_aria') || 'Copy the link for {tool}', { tool: labelOf(selectedTool) })}
                className="min-h-11 inline-flex items-center justify-center rounded-lg bg-sky-700 px-3 py-2 text-xs font-bold text-white hover:bg-sky-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
              >
                {copiedTool === selectedTool ? (t('about.atlas_link_copied_short') || 'Copied link') : (t('about.atlas_link_copy') || 'Copy link')}
              </button>
              <a
                href={activeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-11 inline-flex items-center justify-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-bold text-sky-900 hover:bg-sky-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
              >
                {t('about.atlas_link_open') || 'Open on its own'} <span aria-hidden="true">&#8599;</span>
              </a>
            </div>
          </div>
        )}

        {showAllLinks && linkedTools.length > 0 && (
          <div id={allLinksListId} className="mt-3 rounded-xl border border-sky-200 bg-white p-3 space-y-2">
            <p className="text-xs font-black text-slate-800">{fmtInfo(t('about.atlas_links_all_heading') || 'All direct links in {area}', { area: area.name })}</p>
            <ul className="space-y-2 list-none p-0 m-0" aria-label={fmtInfo(t('about.atlas_links_all_aria') || '{area} direct links', { area: area.name })}>
              {linkedTools.map((tool) => {
                const url = ATLAS_STEAM_DIRECT_LINKS[tool];
                const label = labelOf(tool);
                return (
                  <li key={'cf-' + tool} className="rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <span className="block text-xs font-bold text-slate-800">{label}</span>
                      <code className="block text-xs font-mono text-slate-700 break-all select-all mt-0.5">{url}</code>
                    </div>
                    <div className="flex flex-wrap gap-1.5 shrink-0">
                      <button
                        type="button"
                        data-help-key="atlas_copy_direct_link"
                        onClick={() => handleCopyToolLink(tool, url)}
                        aria-label={fmtInfo(t('about.atlas_link_copy_aria') || 'Copy the link for {tool}', { tool: label })}
                        className="min-h-11 inline-flex items-center justify-center rounded-lg border border-sky-300 bg-white px-3 py-1.5 text-xs font-bold text-sky-900 hover:bg-sky-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                      >
                        {copiedTool === tool ? (t('about.atlas_copied') || 'Copied') : (t('about.atlas_copy') || 'Copy')}
                      </button>
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={fmtInfo(t('about.atlas_link_open_aria') || 'Open {tool} on its own', { tool: label })}
                        className="min-h-11 inline-flex items-center justify-center rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-sky-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1"
                      >
                        {t('about.atlas_open') || 'Open'} <span aria-hidden="true" className="ms-1">&#8599;</span>
                      </a>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <p role="status" aria-live="polite" className={copyStatus ? 'mt-2 text-xs font-bold text-emerald-800' : 'sr-only'}>
          {copyStatus}
        </p>
      </div>
    </details>
  );
}

// One hub: its semantic route followed by richer area cards and the generated
// catalog directory. Large hubs remain collapsed until requested.
function AtlasHubCard({ hub, isOpen, onToggle, cardRef, isFiltered, query, onLaunch, canLaunchTeacherTools, t, guides }) {
  const catCount = hub.categories ? hub.categories.length : 0;
  const visual = atlasHubVisual(hub, t);
  const resultLabel = fmtInfo(hub.total === 1 ? (t('about.atlas_match_one') || '{count} matching entry') : (t('about.atlas_match_many') || '{count} matching entries'), { count: hub.total });
  const totalLabel = catCount > 1
    ? fmtInfo(t('about.atlas_hub_count_areas') || '{count} entries / {areas} areas', { count: hub.total, areas: catCount })
    : fmtInfo(t('about.atlas_count_entries') || '{count} entries', { count: hub.total });
  const isSteamHub = hub.id === 'steam';
  const showLaunch = visual.launchQuery && onLaunch && (!visual.teacherOnly || canLaunchTeacherTools);
  return (
    <details
      id={atlasHubId(hub.hub)}
      ref={cardRef}
      open={isOpen}
      data-help-key="atlas_hub_card"
      onToggle={(event) => onToggle(hub.hub, event.currentTarget.open)}
      className={'scroll-mt-4 bg-white rounded-xl border ' + visual.border + ' shadow-sm group'}
    >
      <summary className="min-h-11 cursor-pointer select-none p-4 grid grid-cols-[auto_minmax(0,1fr)_auto] items-start sm:flex sm:items-center gap-2 hover:bg-slate-50 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600">
        <span className={'col-start-1 row-start-1 w-9 h-9 shrink-0 rounded-xl bg-gradient-to-br ' + visual.surface + ' border ' + visual.border + ' flex items-center justify-center text-xl leading-none'} aria-hidden="true">{hub.icon}</span>
        <span className="col-start-2 row-start-1 min-w-0 flex-1">
          <span className="font-bold text-slate-800 text-sm block"><AtlasHighlight text={visual.name} query={query} /></span>
          <span className="text-xs text-slate-600 font-normal leading-snug block mt-0.5"><AtlasHighlight text={visual.description} query={query} /></span>
        </span>
        <span className="col-start-2 col-span-2 row-start-2 mt-2 justify-self-start max-w-full text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-full px-2 py-0.5 whitespace-normal break-words sm:mt-0 sm:shrink-0 sm:whitespace-nowrap">
          {isFiltered ? resultLabel : totalLabel}
        </span>
        <span aria-hidden="true" className="col-start-3 row-start-1 self-center text-slate-600 group-open:rotate-90 transition-transform motion-reduce:transition-none text-xs">&gt;</span>
      </summary>
      <div className="px-4 pb-4 pt-0 space-y-4">
        <AtlasHubRoute visual={visual} t={t} />
        {showLaunch && (
          <div className={'flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border ' + visual.border + ' bg-white p-3 shadow-sm'}>
            <div>
              <p className="text-xs font-black text-slate-800">{t('about.atlas_launch_title') || 'Go there in the app'}</p>
              <p className="text-xs leading-relaxed text-slate-600 mt-0.5">{t('about.atlas_launch_hint') || 'Opens the command palette with this hub ready to choose.'}</p>
            </div>
            <button
              type="button"
              data-help-key="atlas_hub_launch_btn"
              onClick={() => onLaunch(visual.launchQuery)}
              aria-label={fmtInfo(t('about.atlas_launch_aria') || '{label} in the command palette', { label: visual.launchLabel })}
              className={'min-h-11 shrink-0 rounded-lg px-4 py-2 text-xs font-black text-white shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-600 ' + visual.accent}
            >
              {visual.launchLabel} <span aria-hidden="true">&rarr;</span>
            </button>
          </div>
        )}
        {isSteamHub && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50/70 p-3">
            <div>
              <p className="text-xs font-black text-sky-900">{t('about.atlas_steam_links_title') || 'Shareable direct links'}</p>
              <p className="text-xs leading-relaxed text-slate-700 mt-0.5">
                {t('about.atlas_steam_links_body') || 'Each STEAM Lab tool below has a direct link that opens just that tool, with no account. Share it with students or families.'}
              </p>
            </div>
            <a
              href="https://alloflow-cdn.pages.dev/tools.html#directory-heading"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-11 shrink-0 inline-flex items-center justify-center gap-1.5 rounded-lg border border-sky-300 bg-white px-3 py-2 text-xs font-bold text-sky-900 hover:bg-sky-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
            >
              {t('about.atlas_steam_directory') || 'Public tool directory'} <span aria-hidden="true">&#8599;</span>
            </a>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {(hub.categories || []).map((cat, index) => {
            const areaIndex = Number.isInteger(cat.atlasIndex) ? cat.atlasIndex : index;
            return (
              <AtlasAreaCard
                key={hub.hub + '-' + cat.name + '-' + areaIndex}
                cat={cat}
                index={areaIndex}
                visual={visual}
                forceOpen={isFiltered}
                query={query}
                t={t}
                hubId={hub.id}
                guides={guides}
              />
            );
          })}
        </div>
      </div>
    </details>
  );
}

function AtlasLandscape({ hubs, onChooseHub, t }) {
  return (
    <section aria-labelledby="atlas-landscape-title" className="relative overflow-hidden rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-violet-50 p-4">
      <div className="relative z-10 text-center">
        <p className="text-xs font-black uppercase tracking-[0.2em] text-indigo-500">{t('about.atlas_overview_eyebrow') || 'Whole-app overview'}</p>
        <h5 id="atlas-landscape-title" className="text-sm font-black text-slate-900 mt-0.5">{t('about.atlas_overview_title') || 'Choose a region of AlloFlow'}</h5>
        <p className="text-xs text-slate-600 mt-1">{t('about.atlas_overview_hint') || 'Each region opens into areas, then searchable catalog entries.'}</p>
        <div className="inline-flex items-center gap-2 rounded-full bg-slate-900 text-white px-3 py-1.5 mt-3 shadow-sm">
          <span aria-hidden="true">+</span>
          <span className="text-xs font-black tracking-wide">AlloFlow</span>
        </div>
      </div>

      <svg aria-hidden="true" focusable="false" className="hidden sm:block absolute inset-x-4 top-20 w-[calc(100%-2rem)] h-[calc(100%-5.5rem)] text-indigo-200" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="M50 0 L25 30 M50 0 L75 30 M50 0 L25 70 M50 0 L75 70 M50 0 L50 96" fill="none" stroke="currentColor" strokeWidth="0.7" strokeDasharray="2 2" />
      </svg>

      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-4">
        {hubs.map((hub, index) => {
          const visual = atlasHubVisual(hub, t);
          const catCount = (hub.categories || []).length;
          const isLastOdd = index === hubs.length - 1 && hubs.length % 2 === 1;
          return (
            <button
              key={hub.hub}
              type="button"
              aria-label={fmtInfo(catCount === 1
                ? (t('about.atlas_region_aria_one') || '{hub}: {count} catalog entries in 1 area. Open directory.')
                : (t('about.atlas_region_aria_many') || '{hub}: {count} catalog entries across {areas} areas. Open directory.'), { hub: visual.name, count: hub.total, areas: catCount })}
              onClick={() => onChooseHub(hub.hub)}
              className={'min-h-11 text-start rounded-xl border ' + visual.border + ' bg-gradient-to-br ' + visual.surface + ' p-3 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all motion-reduce:transform-none motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ' + (isLastOdd ? 'sm:col-span-2 sm:w-[calc(50%-0.3125rem)] sm:justify-self-center' : '')}
            >
              <span className="flex items-start gap-2.5">
                <span className="text-xl leading-none" aria-hidden="true">{hub.icon}</span>
                <span className="min-w-0 flex-1">
                  <span className={'block text-xs font-black ' + visual.text}>{visual.name}</span>
                  <span className="block text-xs leading-snug text-slate-600 mt-0.5">{visual.eyebrow}</span>
                </span>
                <span className="shrink-0 text-xs font-black text-slate-600 bg-white/80 rounded-full px-1.5 py-0.5 border border-white">{fmtInfo(t('about.atlas_count_entries') || '{count} entries', { count: hub.total })}</span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

// Cross-hub journeys; stops name hub ids.
const ATLAS_JOURNEYS = [
  { id: 'resource', title: 'Build an accessible resource', description: 'Shape the content, then move into a flexible studio to organize and publish it.', stops: ['documents', 'studios'] },
  { id: 'phenomenon', title: 'Investigate a phenomenon', description: 'Frame the inquiry, explore a model or simulation, then communicate what you found.', stops: ['research', 'steam', 'studios'] },
  { id: 'whole_learner', title: 'Support the whole learner', description: 'Connect wellbeing and self-direction with accessible learning materials and creative expression.', stops: ['sel', 'documents', 'studios'] },
];

function AtlasJourneys({ onChooseHub, t }) {
  const hubById = (id) => ATLAS_HUBS.find((hub) => hub.id === id);
  return (
    <section aria-labelledby="atlas-journeys-title" className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-600">{t('about.atlas_journeys_eyebrow') || 'Cross-hub connections'}</p>
          <h5 id="atlas-journeys-title" className="text-sm font-black text-slate-900 mt-0.5">{t('about.atlas_journeys_title') || 'Common routes through AlloFlow'}</h5>
        </div>
        <p className="text-xs text-slate-600">{t('about.atlas_journeys_note') || 'Examples only. Mix and match freely.'}</p>
      </div>
      <div className="grid grid-cols-1 gap-2.5">
        {ATLAS_JOURNEYS.map((journey) => {
          const title = t('about.atlas_journey_title.' + journey.id) || journey.title;
          return (
            <article key={journey.id} className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
              <h6 className="text-xs font-black text-slate-800">{title}</h6>
              <p className="text-xs leading-relaxed text-slate-600 mt-0.5">{t('about.atlas_journey_desc.' + journey.id) || journey.description}</p>
              <div role="group" className="flex flex-col sm:flex-row sm:items-center gap-1.5 mt-2.5" aria-label={fmtInfo(t('about.atlas_journey_aria') || '{title} route', { title })}>
                {journey.stops.map((stopId, index) => {
                  const hub = hubById(stopId);
                  if (!hub) return null;
                  const visual = atlasHubVisual(hub, t);
                  return (
                    <React.Fragment key={stopId}>
                      {index > 0 && (
                        <span aria-hidden="true" className="shrink-0 text-center font-bold text-slate-600">
                          <span className="hidden sm:inline">&rarr;</span>
                          <span className="sm:hidden">&darr;</span>
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => onChooseHub(hub.hub)}
                        className={'min-h-11 flex-1 rounded-lg border ' + visual.border + ' bg-gradient-to-r ' + visual.surface + ' px-3 py-2 text-xs font-black ' + visual.text + ' hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2'}
                      >
                        {visual.name}
                      </button>
                    </React.Fragment>
                  );
                })}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

// The Atlas tab combines a compact visual landscape with the canonical,
// generated directory. The map never becomes the only way to reach content.
// guides: { has(id), open(id, hubId) } for entries that have a Feature Guide page.
function AtlasTab({ t, onRequestClose, canLaunchTeacherTools, initialHubId, initialGuideId, guides }) {
  const firstHub = ATLAS_HUBS[0]?.hub;
  const [openHubs, setOpenHubs] = React.useState(() => new Set(firstHub ? [firstHub] : []));
  const [atlasQuery, setAtlasQuery] = React.useState('');
  const [atlasView, setAtlasView] = React.useState('overview');
  const hubRefs = React.useRef({});
  const normalizedQuery = atlasQuery.trim();
  const isSearching = normalizedQuery.length > 0;
  const visibleHubs = React.useMemo(() => filterAtlasHubs(normalizedQuery, t), [normalizedQuery, t]);
  const totalEntries = React.useMemo(() => ATLAS_HUBS.reduce((sum, hub) => sum + hub.total, 0), []);
  const totalAreas = React.useMemo(() => ATLAS_HUBS.reduce((sum, hub) => sum + (hub.categories || []).length, 0), []);
  const resultStats = React.useMemo(() => ({
    entries: visibleHubs.reduce((sum, hub) => sum + hub.total, 0),
    areas: visibleHubs.reduce((sum, hub) => sum + (hub.categories || []).length, 0),
  }), [visibleHubs]);

  React.useEffect(() => {
    if (!isSearching || !visibleHubs.length) return;
    setOpenHubs((current) => {
      const next = new Set(current);
      let changed = false;
      visibleHubs.forEach((hub) => {
        if (!next.has(hub.hub)) {
          next.add(hub.hub);
          changed = true;
        }
      });
      return changed ? next : current;
    });
  }, [isSearching, visibleHubs]);

  const handleHubToggle = (hubName, isOpen) => {
    setOpenHubs((current) => {
      if (current.has(hubName) === isOpen) return current;
      const next = new Set(current);
      if (isOpen) next.add(hubName);
      else next.delete(hubName);
      return next;
    });
  };

  // focusGuideId: back from a guide, reopen its area and focus that entry.
  const chooseHub = (hubName, focusGuideId) => {
    setAtlasView('directory');
    setAtlasQuery('');
    setOpenHubs((current) => {
      if (current.has(hubName)) return current;
      const next = new Set(current);
      next.add(hubName);
      return next;
    });
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const target = hubRefs.current[hubName];
        if (!target || target.isConnected === false) return;
        const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
        target.scrollIntoView?.({ behavior: motionQuery?.matches ? 'auto' : 'smooth', block: 'start' });
        const entry = focusGuideId && /^[a-z0-9-]+$/.test(focusGuideId) ? target.querySelector('[data-atlas-guide="' + focusGuideId + '"]') : null;
        if (entry) {
          const area = entry.closest('details');
          if (area && !area.open) area.open = true;
          entry.focus();
        } else {
          target.querySelector('summary')?.focus();
        }
      });
    });
  };

  // Opened from an About tile or Back from a guide: go straight to that hub, once.
  React.useEffect(() => {
    const hub = initialHubId && ATLAS_HUBS.find((item) => item.id === initialHubId);
    if (hub) chooseHub(hub.hub, initialGuideId);
  }, []);

  const openDirectory = () => {
    setAtlasView('directory');
    window.requestAnimationFrame(() => {
      const searchEl = document.getElementById('atlas-search-input');
      if (searchEl && searchEl.isConnected !== false) searchEl.focus();
    });
  };

  const launchHub = (query) => {
    const safeQuery = String(query || '').trim().slice(0, 160);
    if (!safeQuery) return;
    if (typeof onRequestClose === 'function') onRequestClose();
    window.requestAnimationFrame(() => {
      try {
        window.dispatchEvent(new window.CustomEvent('alloflow:open-command-palette', {
          detail: { query: safeQuery, source: 'atlas' },
        }));
      } catch (_) {}
    });
  };

  const clearSearch = () => setAtlasQuery('');

  const expandVisibleHubs = () => {
    setOpenHubs((current) => {
      const next = new Set(current);
      visibleHubs.forEach((hub) => next.add(hub.hub));
      return next;
    });
  };

  const collapseVisibleHubs = () => {
    setOpenHubs((current) => {
      const next = new Set(current);
      visibleHubs.forEach((hub) => next.delete(hub.hub));
      return next;
    });
  };

  const searchStatus = isSearching
    ? (resultStats.entries
      ? fmtInfo(resultStats.entries === 1
        ? (resultStats.areas === 1 ? (t('about.atlas_status_one_one') || '1 matching catalog entry in 1 area.') : (t('about.atlas_status_one_many') || '1 matching catalog entry across {areas} areas.'))
        : (resultStats.areas === 1 ? (t('about.atlas_status_many_one') || '{entries} matching catalog entries in 1 area.') : (t('about.atlas_status_many_many') || '{entries} matching catalog entries across {areas} areas.')), { entries: resultStats.entries, areas: resultStats.areas })
      : (t('about.atlas_status_none') || 'No Atlas matches found.'))
    : (t('about.atlas_status_idle') || 'Browse the current directory or search to narrow it.');

  return (
    <div className="space-y-5 text-slate-700">
      <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100">
        <h4 className="font-bold text-indigo-900 mb-1 flex items-center gap-2">
          <span aria-hidden="true">&#x1F5FA;&#xFE0F;</span>
          {t('about.atlas_title') || 'The AlloFlow Atlas'}
        </h4>
        <p className="text-sm leading-relaxed text-slate-700">
          {t('about.atlas_lede') || 'A map of AlloFlow’s hubs and tools. Choose a region to see its areas, or search for a tool by name.'}
        </p>
      </div>

      <div data-info-atlas-view-toggle="true" role="group" aria-label={t('about.atlas_view_aria') || 'Atlas view'} onKeyDown={(event) => {
        if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
        const key = event.key;
        if (key !== 'ArrowRight' && key !== 'ArrowLeft' && key !== 'Home' && key !== 'End') return;
        const btns = Array.from(event.currentTarget.querySelectorAll('button:not([disabled])'));
        const idx = btns.indexOf(document.activeElement);
        if (btns.length < 2 || idx === -1) return;
        const isRtl = (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function' && window.getComputedStyle(event.currentTarget).direction === 'rtl') || (typeof document !== 'undefined' && document.documentElement?.dir === 'rtl');
        const nextIdx = key === 'Home' ? 0 : key === 'End' ? btns.length - 1 : key === 'ArrowRight' ? (isRtl ? (idx - 1 + btns.length) % btns.length : (idx + 1) % btns.length) : (isRtl ? (idx + 1) % btns.length : (idx - 1 + btns.length) % btns.length);
        event.preventDefault();
        event.stopPropagation();
        try { btns[nextIdx].focus(); } catch (_) {}
      }} className="grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-100 p-1">
        <button
          type="button"
          aria-pressed={atlasView === 'overview'}
          onClick={() => setAtlasView('overview')}
          className={'min-h-11 rounded-lg px-3 py-2 text-xs font-black transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ' + (atlasView === 'overview' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900')}
        >
          {t('about.atlas_view_overview') || 'Visual overview'}
        </button>
        <button
          type="button"
          aria-pressed={atlasView === 'directory'}
          onClick={() => setAtlasView('directory')}
          className={'min-h-11 rounded-lg px-3 py-2 text-xs font-black transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ' + (atlasView === 'directory' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900')}
        >
          {t('about.atlas_view_directory') || 'Search directory'}
        </button>
      </div>

      {atlasView === 'overview' ? (
        <>
          <AtlasLandscape hubs={ATLAS_HUBS} onChooseHub={chooseHub} t={t} />
          <AtlasJourneys onChooseHub={chooseHub} t={t} />
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 p-4 text-center">
            <p className="text-xs text-slate-600">{t('about.atlas_ready_prompt') || 'Ready to find a specific area or tool?'}</p>
            <button
              type="button"
              onClick={openDirectory}
              className="min-h-11 mt-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-black text-white hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
            >
              {t('about.atlas_ready_button') || 'Browse and search the directory'}
            </button>
          </div>
        </>
      ) : (
        <>
          <section aria-labelledby="atlas-search-label" className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
            <div className="flex flex-wrap items-end justify-between gap-2 mb-2">
              <div>
                <label id="atlas-search-label" htmlFor="atlas-search-input" className="block text-xs font-black text-slate-800">{t('about.atlas_search_label') || 'Find a tool or area'}</label>
                <p className="text-xs text-slate-600 mt-0.5">{t('about.atlas_search_hint') || 'Search hub names, area purposes, or individual tools.'}</p>
              </div>
              <span className="text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-full px-2 py-0.5">
                {fmtInfo(t('about.atlas_hub_count_areas') || '{count} entries / {areas} areas', { count: totalEntries, areas: totalAreas })}
              </span>
            </div>
            <div className="relative">
              <span aria-hidden="true" className="absolute start-3 top-1/2 -translate-y-1/2 text-slate-600">&#x1F50E;</span>
              <input
                id="atlas-search-input"
                type="search"
                data-info-modal-escape-clears="true"
                value={atlasQuery}
                onChange={(event) => setAtlasQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape' && atlasQuery) {
                    if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
                    event.preventDefault();
                    event.stopPropagation();
                    clearSearch();
                  }
                }}
                aria-describedby="atlas-search-status"
                placeholder={t('about.atlas_search_placeholder') || 'Try “fractions”, “self-regulation”, or “research”…'}
                className="w-full min-h-11 appearance-none rounded-lg border border-slate-300 bg-slate-50 ps-9 pe-12 py-2 text-sm text-slate-800 placeholder:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:border-indigo-600"
              />
              {atlasQuery && (
                <button
                  type="button"
                  onClick={clearSearch}
                  aria-label={t('about.atlas_search_clear_aria') || 'Clear Atlas search'}
                  className="absolute end-0 top-0 min-h-11 min-w-11 flex items-center justify-center rounded-e-lg text-slate-600 hover:text-slate-800 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600"
                >
                  <span aria-hidden="true">&times;</span>
                </button>
              )}
            </div>
            <p id="atlas-search-status" role="status" aria-live="polite" className="text-xs text-slate-600 mt-2">
              {searchStatus}
            </p>
          </section>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
            <h5 id="atlas-directory-title" className="text-xs font-black uppercase tracking-[0.18em] text-slate-600">{t('about.atlas_directory_title') || 'Catalog directory'}</h5>
            <div data-info-atlas-visibility="true" role="group" aria-label={t('about.atlas_visibility_aria') || 'Atlas hub visibility'} onKeyDown={(event) => {
              if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
              const key = event.key;
              if (key !== 'ArrowRight' && key !== 'ArrowLeft' && key !== 'Home' && key !== 'End') return;
              const btns = Array.from(event.currentTarget.querySelectorAll('button:not([disabled])'));
              const idx = btns.indexOf(document.activeElement);
              if (btns.length < 2 || idx === -1) return;
              const isRtl = (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function' && window.getComputedStyle(event.currentTarget).direction === 'rtl') || (typeof document !== 'undefined' && document.documentElement?.dir === 'rtl');
              const nextIdx = key === 'Home' ? 0 : key === 'End' ? btns.length - 1 : key === 'ArrowRight' ? (isRtl ? (idx - 1 + btns.length) % btns.length : (idx + 1) % btns.length) : (isRtl ? (idx + 1) % btns.length : (idx - 1 + btns.length) % btns.length);
              event.preventDefault();
              event.stopPropagation();
              try { btns[nextIdx].focus(); } catch (_) {}
            }} className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={expandVisibleHubs}
                aria-controls="atlas-directory-hubs"
                className="min-h-11 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 hover:border-indigo-300 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              >
                {t('about.atlas_expand') || 'Expand hubs'}
              </button>
              <button
                type="button"
                onClick={collapseVisibleHubs}
                aria-controls="atlas-directory-hubs"
                className="min-h-11 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 hover:border-indigo-300 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              >
                {t('about.atlas_collapse') || 'Collapse hubs'}
              </button>
            </div>
          </div>

          <section id="atlas-directory-hubs" aria-labelledby="atlas-directory-title">
            {visibleHubs.length ? (
              <div className="space-y-2.5">
                {visibleHubs.map((hub) => (
                  <AtlasHubCard
                    key={hub.hub}
                    hub={hub}
                    isOpen={openHubs.has(hub.hub)}
                    onToggle={handleHubToggle}
                    cardRef={(node) => { hubRefs.current[hub.hub] = node; }}
                    isFiltered={isSearching}
                    query={normalizedQuery}
                    onLaunch={launchHub}
                    canLaunchTeacherTools={canLaunchTeacherTools}
                    t={t}
                    guides={guides}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
                <span aria-hidden="true" className="text-2xl">&#x1F9ED;</span>
                <h6 className="font-bold text-sm text-slate-800 mt-2">{t('about.atlas_empty_title') || 'No matching region'}</h6>
                <p className="text-xs text-slate-600 mt-1">{t('about.atlas_empty_hint') || 'Try a broader subject, purpose, or tool name.'}</p>
                <button
                  type="button"
                  onClick={clearSearch}
                  className="min-h-11 mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                >
                  {t('about.clear_search') || 'Clear search'}
                </button>
              </div>
            )}
          </section>
        </>
      )}

      <p className="text-xs text-slate-600 leading-relaxed pt-3 border-t border-slate-200">
        {t('about.atlas_note') || 'Counts are entries in each catalog, and a few tools appear in more than one hub. STEAM Lab, SEL Hub, and Research Hub are read from the app’s own catalogs; the other hubs are hand-picked.'}
      </p>
    </div>
  );
}

// Privacy. Wording is deliberately measured: it describes how AlloFlow is
// designed and where data can go, and does NOT claim certified FERPA
// compliance (that is the district's determination). Review before deploy.
function PrivacyTab({ t, onReportProblem }) {
  const noop = () => null;
  const ShieldCheck = window.ShieldCheck || noop;
  const Wifi = window.Wifi || noop;
  const Cloud = window.Cloud || noop;
  const Database = window.Database || window.HardDrive || noop;
  const Mic = window.Mic || noop;
  const Globe = window.Globe || noop;
  const Bug = window.Bug || window.AlertCircle || noop;

  const TONES = {
    emerald: ['bg-emerald-50/60 border-emerald-100', 'text-emerald-600'],
    blue: ['bg-blue-50/60 border-blue-100', 'text-blue-600'],
    amber: ['bg-amber-50/60 border-amber-100', 'text-amber-600'],
    violet: ['bg-violet-50/60 border-violet-100', 'text-violet-600'],
    cyan: ['bg-cyan-50/60 border-cyan-100', 'text-cyan-700'],
    slate: ['bg-slate-50 border-slate-200', 'text-slate-600'],
  };
  const dataPaths = [
    {
      id: 'saved', icon: Wifi, tone: 'emerald',
      title: t('about.privacy_saved_title') || 'Saved work',
      body: t('about.privacy_saved_body_v2') || 'Lessons, settings, and activities are saved in this browser on this device. Cloud sync is off until you turn it on; then it also saves them to your school’s or district’s own Firebase project, or to the storage Google provides inside Gemini Canvas. In Gemini Canvas or a private window, browser storage may not last, so download a project file to keep a copy.',
    },
    {
      id: 'sessions', icon: Database, tone: 'blue',
      title: t('about.privacy_sessions_title') || 'Class sessions and submissions',
      body: t('about.privacy_sessions_body_v2') || 'Where session data goes depends on the connection you choose. Desktop LAN and local preview keep traffic on this computer or your local network. Live Class Share sends lessons and answers directly between devices over encrypted connections; a relay only helps the devices find each other. Bring-your-own Firebase uses your school’s or district’s own Firebase project. Class Mailbox sends packs and submissions through the teacher’s own Apps Script and keeps submissions in the teacher-owned Google Drive until the teacher deletes them. In Gemini Canvas, sessions use the storage Google provides to Canvas apps. A district server applies only if your district has set one up.',
    },
    {
      id: 'ai', icon: Cloud, tone: 'amber',
      title: t('about.privacy_ai_title') || 'AI',
      body: t('about.privacy_ai_body_v2') || 'Local AI engines run on this device, or on a server you point them to, once their models are downloaded. Hosted providers (Gemini, OpenAI, Claude, or a custom OpenAI-compatible endpoint) receive the prompt plus the text, images, or audio you give that feature, under that provider’s terms, retention, and age rules. Google’s Gemini API terms require users to be 18 or older, so student mode does not use a Gemini key pasted on this device, and students can use their own keys only after a teacher confirms they are adults.',
    },
    {
      id: 'search', icon: Globe, tone: 'cyan',
      title: t('about.privacy_search_title') || 'Web search and outside sources',
      body: t('about.privacy_search_body') || 'Features that search the web send your search words to a search service (a SearXNG server, DuckDuckGo, or Serper). In Gemini Canvas, searches go through AlloFlow’s search proxy, which caches results for repeated lookups. A search that looks like it contains an email address, phone number, or ID number is refused. Names are not detected, so leave them out. Image, symbol, and book lookups ask Wikimedia Commons, Global Symbols, and Project Gutenberg.',
    },
    {
      id: 'speech', icon: Mic, tone: 'violet',
      title: t('about.privacy_speech_title') || 'Speech and voices',
      body: t('about.privacy_speech_body_v2') || 'Speech to text: an on-device model, or the desktop app, keeps your voice on this device. The browser’s speech service may send your voice to the browser maker (in Chrome, Google), and the Gemini engine sends each spoken turn to Gemini; choose the engine in Speech setup. Read-aloud: on-device voices, such as the Kokoro voice pack, stay on this device. Cloud voices send the text being read to the AI provider you set up, and some browser voices are online services.',
    },
    {
      id: 'reports', icon: Bug, tone: 'slate',
      title: t('about.privacy_reports_title') || 'Problem reports',
      body: t('about.privacy_reports_body_v2') || 'A problem report is sent only when you choose to send it. It holds only the choices you pick, the app version, the browser and device type, the page, and error codes; it never sends anything you type. Reports go to AlloFlow’s private report inbox and are deleted after 14 days. Community contributions you choose to submit, such as translation fixes, are kept for up to 30 days for review.',
    },
  ];

  return (
    <div className="space-y-4 text-slate-700">
      <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100">
        <h4 className="font-bold text-indigo-900 mb-1 flex items-center gap-2">
          <ShieldCheck size={18} aria-hidden="true" />
          {t('about.privacy_title') || 'Privacy & student data'}
        </h4>
        <p className="text-sm leading-relaxed text-slate-700">
          {t('about.privacy_intro') || 'AlloFlow is designed for privacy-conscious classroom use. Data location depends on the storage, session transport, and AI provider you choose; this map helps your school review each path.'}
        </p>
      </div>

      <section aria-labelledby="privacy-data-paths-heading">
        <h5 id="privacy-data-paths-heading" className="font-bold text-slate-800 text-sm mb-2">{t('about.privacy_paths_heading') || 'Where information can go'}</h5>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {dataPaths.map(({ id, icon: Icon, tone, title, body }) => (
            <div key={id} data-privacy-path={id} className={'rounded-xl border p-4 ' + TONES[tone][0]}>
              <h6 className="font-bold text-slate-800 text-sm flex items-center gap-2 mb-1.5">
                <Icon size={16} className={TONES[tone][1]} aria-hidden="true" />
                {title}
              </h6>
              <p className="text-xs text-slate-600 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
        <h5 className="font-bold text-slate-800 text-sm mb-2">{t('about.privacy_choose_heading') || 'Choose the data path deliberately'}</h5>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700">
          <div className="rounded-lg bg-white border border-slate-200 p-3">
            <strong className="block text-slate-800 mb-1">{t('about.privacy_local_title') || 'For fully local operation'}</strong>
            {t('about.privacy_local_body') || 'Choose a local AI engine, on-device speech, and a Desktop LAN or local-preview session. Finish model downloads before going offline, and leave web search, cloud sync, hosted media, and cloud AI off.'}
          </div>
          <div className="rounded-lg bg-white border border-slate-200 p-3">
            <strong className="block text-slate-800 mb-1">{t('about.privacy_hosted_title') || 'When using hosted services'}</strong>
            {t('about.privacy_hosted_body') || 'Use an institution-approved account, endpoint, project, and data-processing agreement where required. A paid plan alone does not establish school approval or legal compliance.'}
          </div>
        </div>
      </div>

      <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
        <h5 className="font-bold text-slate-800 text-sm mb-2 flex items-center gap-2">
          <span aria-hidden="true">✓</span> {t('about.privacy_checklist_heading') || 'Before using student information'}
        </h5>
        <ol className="space-y-1.5 text-xs text-slate-700 list-none mb-3">
          {[
            t('about.privacy_check_1') || 'Open AI settings and identify the active provider and endpoint: local or hosted.',
            t('about.privacy_check_2') || 'Open class-session settings and identify the transport, storage location, access controls, and deletion/retention process.',
            t('about.privacy_check_3') || 'Open Speech setup and choose how speech becomes text.',
            t('about.privacy_check_4') || 'Confirm institutional approval, provider age/use restrictions, and applicable agreements with your privacy or IT administrator.',
            t('about.privacy_check_5') || 'Minimize names and other identifying details, then review generated output before sharing it.',
          ].map((step, index) => (
            <li key={index} className="flex items-start gap-2"><span className="text-indigo-500 font-bold shrink-0">{index + 1}.</span><span>{step}</span></li>
          ))}
        </ol>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-medium">
          <a href="https://ai.google.dev/gemini-api/terms" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-800 underline rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">{t('about.privacy_link_gemini_terms') || 'Gemini API terms'} ↗</a>
          <a href="https://edu.google.com/ai/gemini-for-education/" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-800 underline rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">{t('about.privacy_link_gemini_edu') || 'Gemini for Education'} ↗</a>
          <a href="https://platform.openai.com/docs/models/default-usage-policies-by-endpoint" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-800 underline rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">{t('about.privacy_link_openai') || 'OpenAI API data controls'} ↗</a>
          <a href="https://privacy.anthropic.com/en/" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-800 underline rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">{t('about.privacy_link_anthropic') || 'Anthropic privacy center'} ↗</a>
        </div>
      </div>

      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
        <h5 className="font-bold text-slate-800 text-sm mb-1.5">{t('about.privacy_commitments_heading') || 'AlloFlow commitments'}</h5>
        <ul className="space-y-1.5 text-xs text-slate-700 list-none">
          {[
            t('about.privacy_commit_1') || 'AlloFlow does not sell data, show ads, or build advertising profiles, and it does not add advertising-analytics or profiling scripts.',
            t('about.privacy_commit_2') || 'No separate AlloFlow username and password is required for core tools; an optional session transport may create temporary technical credentials.',
            t('about.privacy_commit_3_v2') || 'AlloFlow keeps no class session data on servers of its own. To help devices connect, Live Class Share uses a shared relay run by AlloFlow: it passes only encrypted connection messages, stores nothing, and, like any server, sees device IP addresses. Districts can run their own relay and turn the shared one off.',
            t('about.privacy_commit_4_v2') || 'The app’s files come from AlloFlow’s own sites, with backup copies from GitHub and public code mirrors. Some reading fonts and exports load from Google Fonts, and voice and AI models download from public model hosts such as Hugging Face. As with any website, those servers see your device’s IP address.',
            t('about.privacy_commit_5') || 'Third-party providers may keep operational or abuse-prevention logs under their own policies, so review the current terms for every service you enable.',
          ].map((item, index) => (
            <li key={index} className="flex items-start gap-2"><span aria-hidden="true" className="text-indigo-500 font-bold shrink-0">✓</span><span>{item}</span></li>
          ))}
        </ul>
        {typeof onReportProblem === 'function' && (
          <button
            type="button"
            onClick={onReportProblem}
            className="min-h-11 mt-3 inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
          >
            {t('about.privacy_question_button') || 'Ask a privacy question or report a problem'}
          </button>
        )}
      </div>

      <p className="text-xs text-slate-600 leading-relaxed pt-3 border-t border-slate-200">
        {t('about.privacy_footer') || 'This is a plain-language product summary, not legal advice or a compliance certification. Your institution remains responsible for its FERPA and privacy determinations, provider agreements, configuration, consent, retention, and deletion practices. Provider terms can change; review the linked current policies.'}
      </p>
    </div>
  );
}

// Accessibility statement — rendered inside the About tab (part of the UDL
// mission story). States design intent toward WCAG, not certified conformance.
function AccessibilityNote({ t, onReportProblem }) {
  return (
    <section className="bg-teal-50/60 p-4 rounded-xl border border-teal-100" aria-labelledby="about-a11y-heading">
      <h4 id="about-a11y-heading" className="font-bold text-slate-900 mb-1.5 flex items-center gap-2">
        <span aria-hidden="true">♿</span>
        {t('about.a11y_title') || 'Accessibility'}
      </h4>
      <p className="text-sm text-slate-700 leading-relaxed mb-3">
        {t('about.a11y_intro') || 'Accessibility is not an add-on here; it is the whole point. AlloFlow is designed toward WCAG 2.2 AA (a target, not a certification). Automated axe-core and IBM Equal Access checks are available in relevant interface and document workflows. The PDF pipeline can run veraPDF validation against PDF/UA-1 (ISO 14289-1); AlloFlow withholds a conformance claim unless the available checks support it.'}
      </p>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700 list-none">
        {[
          t('about.a11y_point_fonts') || 'Dyslexia-friendly and low-vision font options (OpenDyslexic, Atkinson Hyperlegible, Lexend)',
          t('about.a11y_point_tts') || 'Text-to-speech and read-aloud across core reading and content views',
          t('about.a11y_point_keyboard') || 'Keyboard navigation and screen-reader labels',
          t('about.a11y_point_braille') || 'Braille (.brf) export in Grade 1, with contracted UEB Grade 2 where available, plus tagged PDF/UA export',
        ].map((point, index) => (
          <li key={index} className="flex items-start gap-1.5 rounded-lg bg-white/70 px-2.5 py-2"><span aria-hidden="true" className="text-teal-700 font-bold shrink-0">✓</span><span>{point}</span></li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
        <p className="text-xs text-slate-600 leading-relaxed">
          {t('about.a11y_footer') || 'Found a barrier? Tell us. Accessibility bugs jump the queue.'}
        </p>
        {typeof onReportProblem === 'function' && (
          <button
            type="button"
            onClick={onReportProblem}
            className="min-h-11 rounded-lg px-3 py-2 text-xs font-bold text-teal-800 hover:bg-teal-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
          >
            {t('about.a11y_report_button') || 'Report a barrier'}
          </button>
        )}
      </div>
    </section>
  );
}

function InfoModal({
  handleSetInfoModalTabToAbout,
  handleSetInfoModalTabToAtlas,
  handleSetInfoModalTabToFeatures,
  handleSetInfoModalTabToPrivacy,
  handleSetInfoModalTabToOpenSource,
  handleSetShowInfoModalToFalse,
  infoModalTab,
  safeRemoveItem,
  setShowInfoModal,
  setShowWizard,
  t,
  isTeacherMode,
}) {
  // Teacher-only content (wizard reset, staff tools) is hidden from learners.
  // Older hosts do not pass isTeacherMode; the role flag the host sets in
  // render is the fallback.
  const isTeacherView = typeof isTeacherMode === 'boolean'
    ? isTeacherMode
    : !(typeof window !== 'undefined' && window.__alloLearnerRoleActive === true);
  // Pull every icon used in the modal from window globals. Each falls back
  // to a no-op renderer so a missing global doesn't blow up the modal.
  const noop = () => null;
  const Layers = window.Layers || noop;
  const X = window.X || noop;
  const BookOpen = window.BookOpen || noop;
  const CheckSquare = window.CheckSquare || noop;
  const Heart = window.Heart || noop;
  const ArrowRight = window.ArrowRight || noop;
  const RefreshCw = window.RefreshCw || noop;
  const Sparkles = window.Sparkles || noop;
  const Users = window.Users || noop;
  const ArrowLeft = window.ArrowLeft || noop;
  // Feature-tab icon map
  const Search = window.Search || noop;
  const Globe = window.Globe || noop;
  const Layout = window.Layout || noop;
  const ImageIcon = window.ImageIcon || noop;
  const Quote = window.Quote || noop;
  const Lightbulb = window.Lightbulb || noop;
  const MapIcon = window.MapIcon || noop;
  const ShieldCheck = window.ShieldCheck || noop;
  const ListOrdered = window.ListOrdered || noop;
  const Filter = window.Filter || noop;
  const Calculator = window.Calculator || noop;
  const ClipboardList = window.ClipboardList || noop;
  const Terminal = window.Terminal || noop;
  // window.History is also the browser's built-in History class until the host
  // assigns the Lucide icon over it; rendering that class would throw.
  const History = (window.History && (typeof window.History === 'object' || !/^class\b|\[native code\]/.test(Function.prototype.toString.call(window.History)))) ? window.History : noop;
  const Wifi = window.Wifi || noop;
  const Cloud = window.Cloud || noop;
  const Mic = window.Mic || noop;
  const Download = window.Download || noop;
  const Clock = window.Clock || noop;
  const Gamepad2 = window.Gamepad2 || noop;
  const Ear = window.Ear || noop;
  const FileQuestion = window.FileQuestion || noop;
  const MessageCircleQuestion = window.MessageCircleQuestion || noop;
  const MonitorPlay = window.MonitorPlay || noop;

  const dialogRef = React.useRef(null);
  const tabListRef = React.useRef(null);
  const panelRef = React.useRef(null);
  const [selectedFeature, setSelectedFeature] = React.useState(null);
  const [featureQuery, setFeatureQuery] = React.useState('');
  const [featureCategory, setFeatureCategory] = React.useState('all');
  const featureBackRef = React.useRef(null);
  const featureReturnFocusRef = React.useRef(null);
  const featureReturnFocusKeyRef = React.useRef('');
  const featureDetailsWereOpenRef = React.useRef(false);
  // A guide opened from the About tab waits here through the tab switch,
  // which would otherwise clear it.
  const pendingFeatureRef = React.useRef(null);
  // Previous/next moves focus to the new guide's title, not back to the top.
  const featureTitleRef = React.useRef(null);
  const featureSteppedRef = React.useRef(false);

  // Hub an About tile asked the Atlas to open; cleared once the Atlas is left.
  const [atlasStartHub, setAtlasStartHub] = React.useState(null);
  const [atlasStartGuide, setAtlasStartGuide] = React.useState(null);

  React.useEffect(() => {
    const pending = pendingFeatureRef.current;
    pendingFeatureRef.current = null;
    setSelectedFeature(pending && infoModalTab === 'features' ? pending : null);
    if (infoModalTab !== 'atlas') { setAtlasStartHub(null); setAtlasStartGuide(null); }
  }, [infoModalTab]);

  const openFeatureDetails = (feature, categoryName, trigger) => {
    featureReturnFocusRef.current = trigger;
    featureReturnFocusKeyRef.current = String(feature?.id || '');
    setSelectedFeature({ ...feature, categoryName });
  };

  // Back from a guide opened on the About tab returns to About.
  const closeFeatureDetails = () => {
    if (selectedFeature?.origin === 'about') handleSetInfoModalTabToAbout();
    else if (selectedFeature?.origin === 'atlas') { setAtlasStartGuide(selectedFeature.id); openAtlasAtHub(selectedFeature.originHub || null); }
    else setSelectedFeature(null);
  };

  const openCommandPaletteFromInfo = (query = '', source = 'about') => {
    const safeQuery = String(query || '').trim().slice(0, 160);
    handleSetShowInfoModalToFalse();
    window.requestAnimationFrame(() => {
      try {
        window.dispatchEvent(new window.CustomEvent('alloflow:open-command-palette', {
          detail: { query: safeQuery, source },
        }));
      } catch (_) {}
    });
  };

  // Same shape as openCommandPaletteFromInfo: close this modal first, then let
  // the host open the overlay on the next frame. The host owns the state and
  // lazy-loads the module, so nothing here is fetched until the card is clicked.
  // The problem-report panel belongs to the error reporter module; when it has
  // not loaded, the buttons that open it are not shown.
  const reporter = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.ErrorReporter;
  const reporterAllowed = !reporter || typeof reporter.canReport !== 'function' || reporter.canReport();
  const openReportFromInfo = reporter && reporterAllowed && typeof reporter.openManualReport === 'function'
    ? () => {
      handleSetShowInfoModalToFalse();
      window.requestAnimationFrame(() => {
        try { window.AlloModules.ErrorReporter.openManualReport(); } catch (_) {}
      });
    }
    : null;

  // Version line: the build stamp the host sets at boot (hash + where it runs).
  const buildStamp = (typeof window !== 'undefined' && window.__alloBuildStamp) || {};
  const buildHash = /^[A-Za-z0-9._-]{4,80}$/.test(String(buildStamp.hash || '')) ? String(buildStamp.hash).slice(0, 10) : '';
  const surfaceLabels = {
    canvas: t('about.surface_canvas') || 'Gemini Canvas',
    desktop: t('about.surface_desktop') || 'Desktop app',
    deployed: t('about.surface_web') || 'Web app',
    development: t('about.surface_dev') || 'Development build',
  };
  // The host's "canvas" also covers Cloud Run, code-server and IDX hosts; only
  // Canvas's own hosts are named Gemini Canvas here.
  const pageHost = typeof window !== 'undefined' && window.location ? String(window.location.hostname || '') : '';
  const pageHref = typeof window !== 'undefined' && window.location ? String(window.location.href || '') : '';
  const surfaceKey = buildStamp.surface !== 'canvas' ? buildStamp.surface
    : (/googleusercontent|scf\.usercontent/.test(pageHost) || pageHref.startsWith('blob:')) ? 'canvas'
      : /code-server|idx\.google/.test(pageHost) ? 'development' : 'deployed';
  const surfaceLabel = Object.prototype.hasOwnProperty.call(surfaceLabels, surfaceKey) ? surfaceLabels[surfaceKey] : '';

  const openVideoLibraryFromInfo = () => {
    handleSetShowInfoModalToFalse();
    window.requestAnimationFrame(() => {
      try {
        window.dispatchEvent(new window.CustomEvent('alloflow:open-video-library', {
          detail: { source: 'about' },
        }));
      } catch (_) {}
    });
  };

  React.useEffect(() => {
    if (selectedFeature) {
      featureDetailsWereOpenRef.current = true;
      const stepped = featureSteppedRef.current;
      featureSteppedRef.current = false;
      const frame = window.requestAnimationFrame(() => (stepped ? featureTitleRef.current : featureBackRef.current)?.focus());
  return () => window.cancelAnimationFrame(frame);
    }
    if (!featureDetailsWereOpenRef.current) return undefined;
    featureDetailsWereOpenRef.current = false;
    const frame = window.requestAnimationFrame(() => {
      const originalTrigger = featureReturnFocusRef.current;
      const trigger = originalTrigger?.isConnected
        ? originalTrigger
        : Array.from(panelRef.current?.querySelectorAll('[data-feature-guide-key]') || [])
          .find((candidate) => candidate.getAttribute('data-feature-guide-key') === featureReturnFocusKeyRef.current)
          || Array.from(panelRef.current?.querySelectorAll('[data-about-guide-link]') || [])
            .find((candidate) => candidate.getAttribute('data-about-guide-link') === featureReturnFocusKeyRef.current);
      if (trigger?.isConnected && typeof trigger.focus === 'function') trigger.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [selectedFeature]);

  const closeHandlerRef = React.useRef(handleSetShowInfoModalToFalse);
  closeHandlerRef.current = handleSetShowInfoModalToFalse;
  const infoDragFromInsideRef = React.useRef(false);

  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    const previousFocus = document.activeElement;
    const trap = { root: dialog };
    const trapStack = typeof window !== 'undefined' ? (window.__alloFocusTrapStack = window.__alloFocusTrapStack || []) : null;
    if (trapStack) trapStack.push(trap);
    const body = document.body;
    const isolated = [];
    const seenSiblings = new Set();
    let cursor = dialog;
    while (cursor && body && cursor.parentElement) {
      const parent = cursor.parentElement;
      Array.from(parent.children).forEach((sibling) => {
        if (!sibling || sibling === cursor || seenSiblings.has(sibling) || !sibling.tagName || /^(SCRIPT|STYLE|LINK|TEMPLATE)$/i.test(sibling.tagName) || (typeof sibling.matches === 'function' && sibling.matches('[aria-live], [role="status"], [role="alert"], [data-toast-region], [data-allo-reading-settings]'))) return;
        seenSiblings.add(sibling);
        const hadInert = sibling.hasAttribute('inert');
        const prevInert = sibling.inert;
        const ariaHidden = sibling.getAttribute('aria-hidden');
        isolated.push({ sibling, hadInert, prevInert, ariaHidden });
        try { sibling.inert = true; } catch (_) {}
        try { sibling.setAttribute('inert', ''); } catch (_) {}
        try { sibling.setAttribute('aria-hidden', 'true'); } catch (_) {}
      });
      if (parent === body) break;
      cursor = parent;
    }
    // Ref-counted shared body scroll lock — see window.__alloScrollLockState.
    const scrollLock = window.__alloScrollLockState || (window.__alloScrollLockState = { count: 0, prev: '' });
    if (body && ++scrollLock.count === 1) { scrollLock.prev = body.style.overflow; body.style.overflow = 'hidden'; }

    const getFocusable = () => Array.from(dialog.querySelectorAll(
      'button:not([disabled]), summary, [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter((element) => {
      if (element.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
      let ancestor = element.parentElement;
      while (ancestor && ancestor !== dialog) {
        if (ancestor.matches?.('details:not([open])')) {
          const directSummary = ancestor.querySelector(':scope > summary');
          if (element !== directSummary) return false;
        }
        if (typeof window.getComputedStyle === 'function') {
          const aStyle = window.getComputedStyle(ancestor);
          if (aStyle && (aStyle.display === 'none' || aStyle.visibility === 'hidden')) return false;
        }
        ancestor = ancestor.parentElement;
      }
      const style = typeof window.getComputedStyle === 'function' ? window.getComputedStyle(element) : null;
      return !style || (style.display !== 'none' && style.visibility !== 'hidden');
    });

    (getFocusable()[0] || dialog).focus();

    const onKeyDown = (event) => {
      if (event.target && typeof event.target.closest === 'function' && event.target.closest('[data-allo-reading-settings]')) return;
      if (!dialog.isConnected || event.defaultPrevented) return;
      const topTrap = trapStack && trapStack[trapStack.length - 1];
      if (topTrap && topTrap !== trap && !(topTrap.root && typeof topTrap.root.contains === 'function' && topTrap.root.contains(dialog))) return;
      if (event.key === 'Escape') {
        if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
        const activeEl = document.activeElement;
        try { if (activeEl && activeEl.tagName === 'SELECT' && typeof activeEl.matches === 'function' && activeEl.matches(':open')) return; } catch (_) {}
        const escapeClearTarget = event.target?.closest?.('[data-info-modal-escape-clears="true"]');
        if (escapeClearTarget?.value) return;
        const openDetails = (activeEl && typeof activeEl.closest === 'function' && activeEl.closest('details[open]'))
          || (event.target && typeof event.target.closest === 'function' && event.target.closest('details[open]'));
        if (openDetails && dialog.contains(openDetails)) {
          event.preventDefault();
          event.stopPropagation();
          if (typeof event.stopImmediatePropagation === 'function') event.stopImmediatePropagation();
          openDetails.open = false;
          try { openDetails.dispatchEvent(new Event('toggle')); } catch (_) {}
          try { openDetails.querySelector(':scope > summary')?.focus(); } catch (_) {}
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        closeHandlerRef.current?.();
        return;
      }
      if (event.key !== 'Tab') return;
      if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      const focusable = getFocusable();
      if (!focusable.length) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!dialog.contains(document.activeElement) || document.activeElement === dialog) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    _ensureInfoModalA11yCss();
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      isolated.forEach(({ sibling, hadInert, prevInert, ariaHidden }) => {
        if (!sibling || !sibling.isConnected) return;
        if (!hadInert) {
          try { sibling.inert = false; } catch (_) {}
          try { sibling.removeAttribute('inert'); } catch (_) {}
        } else {
          /* already inert when this dialog opened: leave it as it is now */
        }
        if (ariaHidden == null) { try { sibling.removeAttribute('aria-hidden'); } catch (_) {} }
        else { try { if (ariaHidden !== 'true') sibling.setAttribute('aria-hidden', ariaHidden); } catch (_) {} }
      });
      // The app shell also wraps this dialog in the host focus trap, and that
      // entry sits above this one on the shared stack. It is this same dialog,
      // not another one, so it must not stop focus going back to the opener.
      let wasTopTrap = true;
      for (let i = trapStack ? trapStack.length - 1 : -1; i >= 0 && trapStack[i] !== trap; i--) {
        const other = trapStack[i] && trapStack[i].root;
        if (!other || !(other === dialog || (typeof other.contains === 'function' && (other.contains(dialog) || dialog.contains(other))))) { wasTopTrap = false; break; }
      }
      if (trapStack) {
        const idx = trapStack.lastIndexOf(trap);
        if (idx >= 0) trapStack.splice(idx, 1);
      }
      if (body) {
        scrollLock.count = Math.max(0, scrollLock.count - 1);
        if (scrollLock.count === 0) body.style.overflow = scrollLock.prev;
      }
      if (wasTopTrap && previousFocus !== body && previousFocus !== document.documentElement && previousFocus?.isConnected) {
        if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus();
      }
    };
  }, []);

  React.useEffect(() => {
    const panel = panelRef.current;
    if (panel) panel.scrollTop = 0;
    const activeTab = tabListRef.current?.querySelector('[role="tab"][aria-selected="true"]');
    activeTab?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }, [infoModalTab, selectedFeature]);

  const handleTabKeyDown = (event) => {
    if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey) return;
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const tablist = event.currentTarget.parentElement;
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    const current = tabs.indexOf(event.currentTarget);
    if (!tabs.length || current < 0) return;
    const isRtl = (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function' && window.getComputedStyle(tablist).direction === 'rtl')
      || (typeof document !== 'undefined' && document.documentElement?.dir === 'rtl');
    const step = event.key === 'ArrowRight' ? (isRtl ? -1 : 1) : (isRtl ? 1 : -1);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (current + step + tabs.length) % tabs.length;
    tabs[next].focus();
    tabs[next].click();
  };

  const colorMap = {
    indigo: 'bg-indigo-50 border-indigo-200 text-indigo-700',
    teal: 'bg-teal-50 border-teal-200 text-teal-700',
    purple: 'bg-purple-50 border-purple-200 text-purple-700',
    orange: 'bg-orange-50 border-orange-200 text-orange-700',
    pink: 'bg-pink-50 border-pink-200 text-pink-700',
    blue: 'bg-blue-50 border-blue-200 text-blue-700',
    green: 'bg-green-50 border-green-200 text-green-900',
    rose: 'bg-rose-50 border-rose-200 text-rose-700',
    cyan: 'bg-cyan-50 border-cyan-200 text-cyan-700',
    emerald: 'bg-emerald-50 border-emerald-200 text-emerald-700',
    fuchsia: 'bg-fuchsia-50 border-fuchsia-200 text-fuchsia-700',
    yellow: 'bg-yellow-50 border-yellow-200 text-yellow-800',
    amber: 'bg-amber-50 border-amber-200 text-amber-900',
    violet: 'bg-violet-50 border-violet-200 text-violet-700',
    slate: 'bg-slate-50 border-slate-200 text-slate-700',
  };

  // One icon map for the grid and the detail header (they used to differ).
  const FEATURE_ICONS = {
    Search, BookOpen, Globe, CheckSquare, Layout, ImageIcon, Quote, Lightbulb, MapIcon, ShieldCheck,
    ListOrdered, Filter, Calculator, ClipboardList, Terminal, History, Wifi, Cloud, Mic, Download, Clock,
    Gamepad2, Ear, FileQuestion, MessageCircleQuestion, Users, Heart, Layers, Sparkles, MonitorPlay,
  };
  const featureIcon = (name) => (Object.prototype.hasOwnProperty.call(FEATURE_ICONS, name) ? FEATURE_ICONS[name] : Sparkles);

  const stemCatalogCount = ATLAS_HUBS.find((hub) => hub.id === 'steam')?.total || 0;
  const selCatalogCount = ATLAS_HUBS.find((hub) => hub.id === 'sel')?.total || 0;
  const featureCategoryNames = FEATURE_GUIDE_CATEGORY_ORDER.reduce((acc, key) => {
    acc[key] = t('about.fg_category.' + key) || FEATURE_GUIDE_CATEGORIES[key];
    return acc;
  }, {});
  // Staff tools are listed only in the teacher view.
  const featureCatalogItems = FEATURE_GUIDE
    .filter((item) => isTeacherView || item.audience !== 'teacher')
    .map((item) => localizeFeatureGuideItem(item, t, { stemCount: stemCatalogCount, selCount: selCatalogCount }));
  const normalizedFeatureQuery = featureQuery.trim().toLocaleLowerCase();
  const featureCategoryCounts = featureCatalogItems.reduce((acc, feature) => {
    const key = feature?.category;
    if (key && key !== '__proto__' && key !== 'constructor' && key !== 'prototype') acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, Object.create(null));
  const availableFeatureCategories = FEATURE_GUIDE_CATEGORY_ORDER
    .filter((key) => (featureCategoryCounts[key] || 0) > 0);
  const activeFeatureCategory = featureCategory !== 'all' && (featureCategoryCounts[featureCategory] || 0) > 0
    ? featureCategory
    : 'all';
  // Search matches the reader's language plus the English title and the
  // feature's old names, so "Exit Ticket" still finds Assess.
  const visibleFeatureItems = featureCatalogItems.filter((feature) => {
    if (activeFeatureCategory !== 'all' && feature.category !== activeFeatureCategory) return false;
    if (!normalizedFeatureQuery) return true;
    const categoryName = featureCategoryNames[feature.category] || feature.category || '';
    return [feature.title, feature.desc, categoryName, feature.englishTitle, ...(feature.aliases || [])]
      .some((value) => String(value || '').toLocaleLowerCase().includes(normalizedFeatureQuery));
  });
  const featureById = (id) => featureCatalogItems.find((item) => item.id === id) || null;
  const openFeatureFromAbout = (id) => {
    const feature = featureById(id);
    if (!feature) return;
    featureReturnFocusRef.current = null;
    featureReturnFocusKeyRef.current = id;
    pendingFeatureRef.current = { ...feature, categoryName: featureCategoryNames[feature.category] || '', origin: 'about' };
    handleSetInfoModalTabToFeatures();
  };
  // Previous/next guide, in the order the grid shows them (current filters
  // included, unless the open guide is filtered out).
  const orderGuides = (items) => FEATURE_GUIDE_CATEGORY_ORDER.flatMap((cat) => items.filter((item) => item.category === cat));
  const featureSequence = selectedFeature
    ? (visibleFeatureItems.some((item) => item.id === selectedFeature.id) ? orderGuides(visibleFeatureItems) : orderGuides(featureCatalogItems))
    : [];
  const featureIndex = selectedFeature ? featureSequence.findIndex((item) => item.id === selectedFeature.id) : -1;
  const prevFeature = featureIndex > 0 ? featureSequence[featureIndex - 1] : null;
  const nextFeature = featureIndex >= 0 && featureIndex < featureSequence.length - 1 ? featureSequence[featureIndex + 1] : null;
  const stepToFeature = (feature) => {
    featureSteppedRef.current = true;
    featureReturnFocusRef.current = null;
    featureReturnFocusKeyRef.current = feature.id;
    setSelectedFeature({ ...feature, categoryName: featureCategoryNames[feature.category] || '' });
  };
  // At-a-glance counts come from the generated Atlas catalog and the guides
  // this role can see, so they cannot drift from what the other tabs show.
  // Each tile opens where those items are listed.
  const openAtlasAtHub = (hubId) => { setAtlasStartHub(hubId); handleSetInfoModalTabToAtlas(); };
  // Atlas entries with a guide open it; Back returns to the Atlas at that hub.
  const atlasGuides = {
    has: (id) => !!featureById(id),
    open: (id, hubId) => {
      const feature = featureById(id);
      if (!feature) return;
      featureReturnFocusRef.current = null;
      featureReturnFocusKeyRef.current = id;
      pendingFeatureRef.current = { ...feature, categoryName: featureCategoryNames[feature.category] || '', origin: 'atlas', originHub: hubId || '' };
      handleSetInfoModalTabToFeatures();
    },
  };
  const glanceAtlasSr = t('about.glance_open_atlas_sr') || 'opens in the Atlas';
  const aboutGlance = [
    { id: 'steam', value: stemCatalogCount, label: t('about.glance_steam') || 'STEAM Lab tools', onOpen: () => openAtlasAtHub('steam'), sr: glanceAtlasSr },
    { id: 'sel', value: selCatalogCount, label: t('about.glance_sel') || 'SEL Hub tools', onOpen: () => openAtlasAtHub('sel'), sr: glanceAtlasSr },
    { id: 'guides', value: featureCatalogItems.length, label: t('about.glance_guides') || 'Feature guides', onOpen: handleSetInfoModalTabToFeatures, sr: t('about.glance_open_guides_sr') || 'opens the Feature Guide' },
  ].filter((item) => item.value > 0);

  return (
    <div role="presentation" className="no-print print:hidden fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[300] flex items-stretch sm:items-center justify-center p-0 sm:p-4 motion-safe:animate-in motion-reduce:animate-none motion-safe:fade-in motion-safe:duration-200"
      onMouseDown={(e) => { if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) { infoDragFromInsideRef.current = true; return; } infoDragFromInsideRef.current = (e.target !== e.currentTarget); }}
      onClick={(e) => { if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) return; const dragged = infoDragFromInsideRef.current; infoDragFromInsideRef.current = false; if (!dragged && e.target === e.currentTarget) handleSetShowInfoModalToFalse(); }}>
      <div ref={dialogRef} data-info-modal="true" tabIndex={-1} className="allo-docsuite bg-white rounded-none sm:rounded-2xl shadow-2xl max-w-4xl w-full h-[100dvh] max-h-[100dvh] sm:h-auto sm:max-h-[90vh] overflow-hidden flex flex-col focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 focus-visible:outline-offset-2" role="dialog" aria-modal="true" aria-labelledby="info-modal-title" aria-describedby="info-modal-description" onClick={e => e.stopPropagation()}>
        <p id="info-modal-description" className="sr-only">{t('about.modal_description') || 'About AlloFlow, a map of its tools, guides to major features, privacy information, and open-source credits.'}</p>
        <div className="bg-indigo-700 px-4 py-3 sm:p-4 text-white flex justify-between items-center gap-3 shrink-0">
          <h3 id="info-modal-title" className="min-w-0 font-bold text-lg leading-tight flex items-center gap-2"><Layers size={20} className="shrink-0" aria-hidden="true"/> {(t('about.title') || 'About AlloFlow')}</h3>
          <button type="button" onClick={handleSetShowInfoModalToFalse} className="min-h-11 min-w-11 shrink-0 inline-flex items-center justify-center rounded-full hover:bg-indigo-600 focus:bg-indigo-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors motion-reduce:transition-none" aria-label={t('common.close') || 'Close'}><X size={20} aria-hidden="true"/></button>
        </div>
        <div ref={tabListRef} className="flex border-b border-slate-200 bg-slate-50 shrink-0 overflow-x-auto overscroll-x-contain scroll-px-2" role="tablist" aria-orientation="horizontal" aria-label={(t('about.title') || 'About AlloFlow')}>
          <button
            type="button"
            id="info-tab-about" role="tab" aria-selected={infoModalTab === 'about'} aria-controls="info-modal-panel" tabIndex={infoModalTab === 'about' ? 0 : -1} onKeyDown={handleTabKeyDown}
            onClick={handleSetInfoModalTabToAbout}
            className={`shrink-0 sm:flex-1 min-w-[7rem] sm:min-w-0 min-h-11 whitespace-nowrap px-3 py-3 text-sm font-bold transition-colors motion-reduce:transition-none border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600 ${infoModalTab === 'about' ? 'border-indigo-600 text-indigo-700 bg-white' : 'border-transparent text-slate-600 hover:text-slate-700'}`}
          >
            {t('about.tab_home') || 'About'}
          </button>
          <button
            type="button"
            id="info-tab-atlas" role="tab" aria-selected={infoModalTab === 'atlas'} aria-controls="info-modal-panel" tabIndex={infoModalTab === 'atlas' ? 0 : -1} onKeyDown={handleTabKeyDown}
            onClick={handleSetInfoModalTabToAtlas}
            className={`shrink-0 sm:flex-1 min-w-[7rem] sm:min-w-0 min-h-11 whitespace-nowrap px-3 py-3 text-sm font-bold transition-colors motion-reduce:transition-none border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600 ${infoModalTab === 'atlas' ? 'border-indigo-600 text-indigo-700 bg-white' : 'border-transparent text-slate-600 hover:text-slate-700'}`}
          >
            {t('about.tab_atlas') || 'Atlas'}
          </button>
          <button
            type="button"
            id="info-tab-features" role="tab" aria-selected={infoModalTab === 'features'} aria-controls="info-modal-panel" tabIndex={infoModalTab === 'features' ? 0 : -1} onKeyDown={handleTabKeyDown}
            onClick={handleSetInfoModalTabToFeatures}
            className={`shrink-0 sm:flex-1 min-w-[7rem] sm:min-w-0 min-h-11 whitespace-nowrap px-3 py-3 text-sm font-bold transition-colors motion-reduce:transition-none border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600 ${infoModalTab === 'features' ? 'border-indigo-600 text-indigo-700 bg-white' : 'border-transparent text-slate-600 hover:text-slate-700'}`}
          >
            {(t('about.tab_features') || 'Feature Guide')}
          </button>
          <button
            type="button"
            id="info-tab-privacy" role="tab" aria-selected={infoModalTab === 'privacy'} aria-controls="info-modal-panel" tabIndex={infoModalTab === 'privacy' ? 0 : -1} onKeyDown={handleTabKeyDown}
            onClick={handleSetInfoModalTabToPrivacy}
            className={`shrink-0 sm:flex-1 min-w-[7rem] sm:min-w-0 min-h-11 whitespace-nowrap px-3 py-3 text-sm font-bold transition-colors motion-reduce:transition-none border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600 ${infoModalTab === 'privacy' ? 'border-indigo-600 text-indigo-700 bg-white' : 'border-transparent text-slate-600 hover:text-slate-700'}`}
          >
            {t('about.tab_privacy') || 'Privacy'}
          </button>
          <button
            type="button"
            id="info-tab-opensource" role="tab" aria-selected={infoModalTab === 'opensource'} aria-controls="info-modal-panel" tabIndex={infoModalTab === 'opensource' ? 0 : -1} onKeyDown={handleTabKeyDown}
            onClick={handleSetInfoModalTabToOpenSource}
            className={`shrink-0 sm:flex-1 min-w-[7rem] sm:min-w-0 min-h-11 whitespace-nowrap px-3 py-3 text-sm font-bold transition-colors motion-reduce:transition-none border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600 ${infoModalTab === 'opensource' ? 'border-indigo-600 text-indigo-700 bg-white' : 'border-transparent text-slate-600 hover:text-slate-700'}`}
          >
            {t('about.tab_opensource') || 'Open Source'}
          </button>
        </div>
        <div ref={panelRef} id="info-modal-panel" role="tabpanel" aria-labelledby={`info-tab-${infoModalTab}`} tabIndex={0} className="flex-1 min-h-0 p-4 sm:p-6 overflow-y-auto overscroll-contain custom-scrollbar focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600">
          {infoModalTab === 'about' ? (
            <div className="space-y-6 text-slate-700" data-about-home="true">
              {/* What AlloFlow is, at a glance, its version and licence, and where to get help. */}
              <section className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-teal-50 p-4 sm:p-5 shadow-sm" aria-labelledby="about-alloflow-heading">
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-700">{t('about.hero_eyebrow') || 'Free, open source, built on Universal Design for Learning'}</p>
                <h4 id="about-alloflow-heading" className="mt-1 text-xl font-extrabold leading-tight text-indigo-950">{t('about.intro_heading') || 'What AlloFlow is'}</h4>
                <p className="mt-2 text-sm leading-relaxed">
                  {t('about.intro_body') || 'AlloFlow is a free, open-source toolkit for differentiated teaching. Teachers turn one source into adapted texts, glossaries, activities, and assessments, and students use the same tools with built-in reading and language supports. Many tools work without AI, and some work offline.'}
                </p>
                <p className="mt-2 text-sm leading-relaxed">{t('about.intro_more') || 'It also includes the Lesson Map for building a lesson step by step, the STEAM Lab, the SEL Hub, a Reading Library of openly licensed books, practice packets that work offline, and live class sessions.'}</p>
                {aboutGlance.length > 0 && (
                  <ul className="mt-4 grid grid-cols-3 gap-2 list-none" aria-label={t('about.glance_label') || 'AlloFlow at a glance'}>
                    {aboutGlance.map(({ id, value, label, onOpen, sr }) => (
                      <li key={id}>
                        <button
                          type="button"
                          data-about-glance={id}
                          onClick={onOpen}
                          className="group w-full h-full min-h-11 rounded-xl border border-indigo-100 bg-white/80 px-2 py-2 text-center hover:border-indigo-300 hover:bg-white transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                        >
                          <span className="block text-xl font-extrabold tabular-nums text-indigo-800">{value}</span>
                          <span className="block text-xs font-semibold leading-tight text-slate-600 group-hover:text-indigo-800">{label}</span>
                          <span className="sr-only"> ({sr})</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                <dl className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {(buildHash || surfaceLabel) && (
                    <div className="rounded-lg bg-white/80 border border-slate-200 px-3 py-2">
                      <dt className="font-bold text-slate-800">{t('about.version_label') || 'Version'}</dt>
                      <dd className="text-slate-600 mt-0.5" data-about-build={buildHash || undefined}>
                        {[buildHash ? fmtInfo(t('about.version_build') || 'Build {build}', { build: buildHash }) : '', surfaceLabel].filter(Boolean).join(' · ')}
                      </dd>
                    </div>
                  )}
                  <div className="rounded-lg bg-white/80 border border-slate-200 px-3 py-2">
                    <dt className="font-bold text-slate-800">{t('about.license_label') || 'License'}</dt>
                    <dd className="text-slate-600 mt-0.5">
                      {t('about.license_value') || 'Free and open source (AGPL-3.0-or-later)'}{' · '}
                      <a href="https://github.com/Apomera/AlloFlow" target="_blank" rel="noopener noreferrer" className="font-bold text-indigo-700 underline hover:text-indigo-900 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">{t('about.source_link') || 'Source code'} <span aria-hidden="true">↗</span><span className="sr-only"> ({t('common.opens_new_tab') || 'opens in a new tab'})</span></a>
                    </dd>
                  </div>
                </dl>
                {openReportFromInfo && (
                  <button
                    type="button"
                    onClick={openReportFromInfo}
                    className="min-h-11 mt-3 inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-white px-3 py-2 text-xs font-bold text-indigo-800 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                  >
                    {t('about.report_problem') || 'Report a problem or suggest a fix'}
                  </button>
                )}
              </section>

              {/* In-app quick start: live navigation. The tour leads; the rest open a tab here or a tool finder. */}
              <section aria-labelledby="about-start-heading">
                <h4 id="about-start-heading" className="text-base font-bold text-slate-900">{t('about.start_heading') || 'Start here'}</h4>
                <p className="mt-0.5 mb-3 text-sm text-slate-600">{t('about.start_hint') || 'Find your way around AlloFlow.'}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    { id: 'video', Icon: MonitorPlay, onClick: openVideoLibraryFromInfo, wide: true, title: t('about.start_video_title') || 'Watch how it works', desc: t('about.start_video_desc') || 'A silent tour of under two minutes, with a transcript. It plays from AlloFlow’s own site, not a video platform.' },
                    { id: 'atlas', Icon: Layers, onClick: handleSetInfoModalTabToAtlas, title: t('about.start_atlas_title') || 'Explore the Atlas', desc: t('about.start_atlas_desc') || 'See every hub and tool, grouped by area.' },
                    { id: 'features', Icon: Sparkles, onClick: handleSetInfoModalTabToFeatures, title: t('about.start_features_title') || 'Open the Feature Guide', desc: t('about.start_features_desc') || 'What each major tool needs, does, and makes.' },
                    { id: 'palette', Icon: Search, onClick: () => openCommandPaletteFromInfo('', 'about'), title: t('about.start_palette_title') || 'Find any tool', desc: t('about.start_palette_desc') || 'Search the whole app with the command palette (Ctrl+K or ⌘K).' },
                    { id: 'privacy', Icon: ShieldCheck, onClick: handleSetInfoModalTabToPrivacy, title: t('about.start_privacy_title') || 'Review privacy', desc: t('about.start_privacy_desc') || 'Where data goes for saved work, class sessions, AI, and speech.' },
                  ].map(({ id, Icon, onClick, wide, title, desc }) => (
                    <button
                      key={id}
                      type="button"
                      data-about-start={id}
                      onClick={onClick}
                      className={(wide ? 'sm:col-span-2 ' : '') + 'group min-h-11 flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 text-start shadow-sm hover:border-indigo-300 hover:bg-indigo-50 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600'}
                    >
                      <span className="shrink-0 rounded-lg bg-indigo-100 p-2 text-indigo-700"><Icon size={18} aria-hidden="true" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-bold text-slate-900">{title}</span>
                        <span className="block text-xs leading-snug text-slate-600 mt-0.5">{desc}</span>
                      </span>
                      <ArrowRight size={16} className="shrink-0 self-center text-slate-500 group-hover:text-indigo-700" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </section>

              {/* UDL: CAST's definition, the goal, then the three principles in CAST's order (why, what, how). */}
              <section aria-labelledby="about-udl-heading" className="space-y-3">
                <h4 id="about-udl-heading" className="text-base font-bold text-slate-900">{t('about.what_is_udl') || 'What is UDL?'}</h4>
                <div className="rounded-e-xl border-s-4 border-indigo-400 bg-indigo-50 px-4 py-3">
                  <blockquote><p className="text-sm leading-relaxed text-slate-800">{t('about.udl_definition') || 'Universal Design for Learning (UDL) is a framework to improve and optimize teaching and learning for all people based on scientific insights into how humans learn.'}</p></blockquote>
                  <p className="mt-1 text-xs font-semibold text-slate-600">{t('about.udl_definition_source') || 'CAST, the nonprofit that publishes the UDL Guidelines'}</p>
                </div>
                <p className="text-sm leading-relaxed">{t('about.udl_goal') || 'In the current UDL Guidelines (version 3.0), CAST describes the goal as learner agency: learners who are purposeful and reflective, resourceful and authentic, and strategic and action-oriented. Learner identity is part of every principle.'}</p>
                <h5 className="pt-1 font-bold text-slate-900">{t('about.how_help_header') || 'How does this tool help?'}</h5>
                <p className="text-sm leading-relaxed">{t('about.udl_how_desc') || 'AlloFlow gives you options under each of the three UDL principles. Some tools draft materials with AI for you to review; many work without AI.'} {t('about.udl_points_hint') || 'Select a tool to read its guide.'}</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {[
                    {
                      id: 'engage', Icon: Heart, tone: ['bg-amber-50/50 border-amber-100', 'bg-amber-100 text-amber-700', 'text-amber-600', 'border-amber-100/50 text-amber-800'],
                      title: t('about.udl_engage_title') || 'Engagement',
                      tagline: t('about.udl_engage_tagline') || 'The why of learning',
                      desc: t('about.udl_engage_desc') || 'Options that welcome interests and identities, sustain effort, and support emotional capacity.',
                      points: [
                        [t('about.udl_engage_p1_label') || 'Adventure Mode:', t('about.udl_engage_p1') || 'Choose-your-path stories and role-play', 'adventure-mode'],
                        [t('about.udl_engage_p2_label') || 'Interview Mode:', t('about.udl_engage_p2') || 'Conversations with historical figures and experts', 'interview-mode'],
                        [t('about.udl_engage_interests_label') || 'Student Interests:', t('about.udl_engage_p3') || 'Connect content to what students care about', ''],
                        [t('about.udl_engage_p4_label') || 'SEL Hub:', t('about.udl_engage_p4') || 'Practice social-emotional skills', 'sel-hub'],
                      ],
                      goal: t('about.udl_engage_goal') || 'Helps learners become purposeful and reflective.',
                    },
                    {
                      id: 'represent', Icon: BookOpen, tone: ['bg-emerald-50/50 border-emerald-100', 'bg-emerald-100 text-emerald-700', 'text-emerald-600', 'border-emerald-100/50 text-emerald-800'],
                      title: t('about.udl_rep_title') || 'Representation',
                      tagline: t('about.udl_rep_tagline') || 'The what of learning',
                      desc: t('about.udl_rep_desc') || 'Options for perceiving information, decoding language and symbols, and building understanding.',
                      points: [
                        [t('about.udl_rep_p1_label') || 'Text Adaptation:', t('about.udl_rep_p1') || 'Adjust complexity from kindergarten to graduate level', 'text-adaptation'],
                        [t('about.udl_rep_p2_label') || 'Translation:', t('about.udl_rep_p2') || 'Side-by-side views in many languages', 'translate'],
                        [t('about.udl_rep_p3_label') || 'Immersive Reader:', t('about.udl_rep_p3') || 'Focus modes and dyslexia-friendly fonts', 'immersive-reader'],
                        [t('about.udl_rep_p4_label') || 'Read-aloud:', t('about.udl_rep_p4') || 'Text-to-speech in supported reading views', 'read-aloud-voices'],
                      ],
                      goal: t('about.udl_rep_goal') || 'Helps learners become resourceful and authentic.',
                    },
                    {
                      id: 'express', Icon: CheckSquare, tone: ['bg-teal-50/50 border-teal-100', 'bg-teal-100 text-teal-700', 'text-teal-600', 'border-teal-100/50 text-teal-800'],
                      title: t('about.udl_action_title') || 'Action & Expression',
                      tagline: t('about.udl_action_tagline') || 'The how of learning',
                      desc: t('about.udl_action_desc') || 'Options for interacting with materials, expressing ideas, and planning and monitoring work.',
                      points: [
                        [t('about.udl_action_p1_label') || 'Interactive activities:', t('about.udl_action_p1') || 'Sorting, sequencing, matching, and puzzles', 'concept-sort'],
                        [t('about.udl_action_p2_label') || 'Writing supports:', t('about.udl_action_p2') || 'Sentence frames and starters', 'writing-scaffolds'],
                        [t('about.udl_action_p3_label') || 'Rubrics:', t('about.udl_action_rubrics') || 'Clear criteria for writing, projects, and other tasks', ''],
                        [t('about.udl_action_p4_label') || 'Oral fluency:', t('about.udl_action_p4') || 'Recorded reading with words-correct-per-minute checks', 'oral-fluency'],
                      ],
                      goal: t('about.udl_action_goal') || 'Helps learners become strategic and action-oriented.',
                    },
                  ].map(({ id, Icon, tone, title, tagline, desc, points, goal }) => (
                    <div key={id} data-udl-principle={id} className={'p-4 rounded-xl border flex flex-col ' + tone[0]}>
                      <div className="flex items-center gap-2 mb-1">
                        <div className={'p-1.5 rounded-lg shrink-0 ' + tone[1]}>
                          <Icon size={18} aria-hidden="true" />
                        </div>
                        <h5 className="font-bold text-slate-800 text-sm">{title}</h5>
                      </div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">{tagline}</p>
                      <p className="text-xs text-slate-600 mb-2 leading-relaxed">{desc}</p>
                      <ul className="space-y-0.5 text-xs text-slate-700 list-none -mx-2">
                        {points.map(([label, text, guide], index) => (
                          <li key={index}>
                            {guide && featureById(guide) ? (
                              <button
                                type="button"
                                data-about-guide-link={guide}
                                onClick={() => openFeatureFromAbout(guide)}
                                className="group w-full min-h-11 flex items-start gap-1.5 rounded-lg px-2 py-1.5 text-start hover:bg-white/80 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                              >
                                <span aria-hidden="true" className={'font-bold shrink-0 ' + tone[2]}>✓</span>
                                <span className="min-w-0 flex-1"><strong className="underline decoration-dotted underline-offset-2 group-hover:decoration-solid">{label}</strong> {text}<span className="sr-only"> ({t('about.udl_point_guide_sr') || 'opens its guide'})</span></span>
                              </button>
                            ) : (
                              <div className="flex items-start gap-1.5 px-2 py-1.5">
                                <span aria-hidden="true" className={'font-bold shrink-0 ' + tone[2]}>✓</span>
                                <span><strong>{label}</strong> {text}</span>
                              </div>
                            )}
                          </li>
                        ))}
                      </ul>
                      <div className={'mt-auto pt-2 border-t text-xs font-medium ' + tone[3]}>
                        {goal}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* The name: two short expansions. */}
              <section aria-labelledby="about-approach-heading">
                <h4 id="about-approach-heading" className="text-base font-bold text-slate-900">{(t('about.approach_header') || 'The AlloFlow Approach')}</h4>
                <dl className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    ['allo', t('about.allo_acronym_label') || 'ALLO:', t('about.allo_acronym_def') || 'Adaptive Levels, Layers, & Outputs'],
                    ['flow', t('about.flow_acronym_label') || 'FLOW:', t('about.flow_acronym_def') || 'Flexible Learning Options for Whole-Student Education'],
                  ].map(([key, label, def]) => (
                    <div key={key} className="rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3">
                      <dt className="text-lg font-black tracking-widest text-indigo-700">{String(label).replace(/\s*[:：]\s*$/, '')}</dt>
                      <dd className="mt-0.5 text-sm text-slate-700">{def}</dd>
                    </div>
                  ))}
                </dl>
              </section>

              {/* Where to learn more; the AlloBot tip and the wizard reset are for teachers. */}
              <section aria-labelledby="about-more-heading" className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <h4 id="about-more-heading" className="font-bold text-slate-900">{t('about.more_heading') || 'Keep learning'}</h4>
                <ul className="mt-2 space-y-2 text-sm list-none">
                  <li>
                    <a href="https://udlguidelines.cast.org/" target="_blank" rel="noopener noreferrer" className="min-h-11 inline-flex items-center gap-1.5 rounded-lg py-2 font-bold text-indigo-700 underline underline-offset-2 hover:text-indigo-900 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">
                      <BookOpen size={16} className="shrink-0" aria-hidden="true" /> {(t('about.cast_link_text') || 'View Full UDL Guidelines (CAST.org)')} <span aria-hidden="true">↗</span><span className="sr-only"> ({t('common.opens_new_tab') || 'opens in a new tab'})</span>
                    </a>
                  </li>
                  {isTeacherView && (
                    <li className="flex items-start gap-2 text-slate-700">
                      <MessageCircleQuestion size={16} className="shrink-0 mt-0.5 text-indigo-700" aria-hidden="true" />
                      <span>{t('about.allobot_tip') || 'For strategy ideas, ask AlloBot. It can suggest UDL approaches, find a tool, or help you build a lesson.'}</span>
                    </li>
                  )}
                  {isTeacherView && (
                    <li>
                      <button
                        type="button"
                        onClick={() => {
                          safeRemoveItem('allo_wizard_completed');
                          setShowWizard(true);
                          setShowInfoModal(false);
                        }}
                        className="min-h-11 inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                      >
                        <RefreshCw size={14} aria-hidden="true" /> {(t('about.reset_wizard') || 'Reset Quick Start Wizard')}
                      </button>
                    </li>
                  )}
                </ul>
              </section>
              <AccessibilityNote t={t} onReportProblem={openReportFromInfo} />
              {/* Dedication: the owner's words. Keep it; cleanup passes must not remove it. */}
              <div data-dedication className="pt-3 border-t border-slate-200 text-center text-xs text-slate-600 italic space-y-1">
                <p>{t('about.maker') || 'Made by Dr. Aaron Pomeranz, a school psychologist in Portland, Maine.'}</p>
                <p>{t('about.dedication') || 'For my father, Dr. Robert Pomeranz: teacher, doctor, and sci-fi nerd. He set out to repair the world, and in his own way, he did.'}</p>
              </div>
            </div>
          ) : infoModalTab === 'atlas' ? (
            <AtlasTab t={t} onRequestClose={handleSetShowInfoModalToFalse} canLaunchTeacherTools={isTeacherView} initialHubId={atlasStartHub} initialGuideId={atlasStartGuide} guides={atlasGuides} />
          ) : infoModalTab === 'privacy' ? (
            <PrivacyTab t={t} onReportProblem={openReportFromInfo} />
          ) : infoModalTab === 'opensource' ? (
            <OpenSourceTab t={t} onReportProblem={openReportFromInfo} />
          ) : selectedFeature ? (
            <div className="space-y-6 motion-safe:animate-in motion-reduce:animate-none motion-safe:fade-in motion-safe:slide-in-from-left motion-safe:duration-200 text-slate-700">
              {/* Back Button */}
              <button
                ref={featureBackRef}
                type="button"
                onClick={closeFeatureDetails}
                className="min-h-11 flex items-center gap-2 text-indigo-600 hover:text-indigo-800 font-bold text-sm transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-600 rounded px-3 py-2 cursor-pointer"
              >
                <ArrowLeft size={16} aria-hidden="true" /> {selectedFeature.origin === 'about' ? (t('about.fg_back_about') || 'Back to About') : selectedFeature.origin === 'atlas' ? (t('about.fg_back_atlas') || 'Back to the Atlas') : (t('about.fg_back') || 'Back to Feature Guide')}
              </button>

              {/* Header Info */}
              <div className={`p-4 rounded-xl border ${(Object.prototype.hasOwnProperty.call(colorMap, selectedFeature.color || 'slate') ? colorMap[selectedFeature.color || 'slate'] : null) || 'bg-slate-50 border-slate-200 text-slate-700'}`}>
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-white/80 rounded-lg shadow-sm text-slate-800 flex items-center justify-center">
                    {React.createElement(featureIcon(selectedFeature.icon), { size: 24, 'aria-hidden': true })}
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider block">
                      {selectedFeature.categoryName}
                    </span>
                    <h4 ref={featureTitleRef} tabIndex={-1} data-feature-guide-title="true" className="font-extrabold text-xl leading-tight mt-1 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">{selectedFeature.title}</h4>
                  </div>
                </div>
                <p className="text-sm leading-relaxed opacity-95 mt-2">{selectedFeature.desc}</p>
              </div>

              {(selectedFeature.find || selectedFeature.id === 'steam-lab') && (
                <div className="flex flex-wrap items-center gap-2">
                  {selectedFeature.find && (
                    <button
                      type="button"
                      onClick={() => openCommandPaletteFromInfo(selectedFeature.find, 'feature-guide')}
                      className="min-h-11 inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                    >
                      <Search size={16} aria-hidden="true" /> {t('about.fg_find') || 'Find this in AlloFlow'}
                    </button>
                  )}
                  {selectedFeature.id === 'steam-lab' && (
                    <>
                      <button
                        type="button"
                        onClick={handleSetInfoModalTabToAtlas}
                        className="min-h-11 inline-flex items-center justify-center gap-2 rounded-lg border border-sky-300 bg-sky-50 px-3.5 py-2 text-sm font-bold text-sky-900 hover:bg-sky-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                      >
                        <Layers size={16} aria-hidden="true" /> {t('about.fg_atlas_links') || 'See direct links in the Atlas'}
                      </button>
                      <a
                        href="https://alloflow-cdn.pages.dev/tools.html#directory-heading"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-11 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-bold text-slate-800 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                      >
                        {t('about.atlas_steam_directory') || 'Public tool directory'} <span aria-hidden="true">&#8599;</span>
                      </a>
                    </>
                  )}
                </div>
              )}

              {/* Visual Flowchart */}
              <div className="space-y-3">
                <h5 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                  <Sparkles size={16} className="text-indigo-500" aria-hidden="true"/> {t('about.fg_how_heading') || 'How it works'}
                </h5>
                <div className="space-y-6">
                  <div className="flex flex-col md:flex-row items-stretch justify-between gap-2 md:gap-4 relative">
                    {[
                      ['inputs', 'bg-sky-50 border-sky-200', 'text-sky-800', 'text-sky-900', '📥', t('about.fg_inputs') || 'What you bring'],
                      ['steps', 'bg-indigo-50 border-indigo-200', 'text-indigo-800', 'text-indigo-900', '⚙️', t('about.fg_steps') || 'What AlloFlow does'],
                      ['outputs', 'bg-emerald-50 border-emerald-200', 'text-emerald-800', 'text-emerald-900', '📤', t('about.fg_outputs') || 'What you get'],
                    ].map(([field, box, heading, body, emoji, label], index) => (
                      <React.Fragment key={field}>
                        {index > 0 && (
                          <div aria-hidden="true" className="flex items-center justify-center text-slate-600 font-extrabold text-xl self-center rotate-90 md:rotate-0 my-1 md:my-0 select-none">
                            ➔
                          </div>
                        )}
                        <div className={'flex-1 border p-4 rounded-xl shadow-sm ' + box}>
                          <h6 className={'font-bold text-xs uppercase tracking-wider mb-2 flex items-center gap-1.5 ' + heading}>
                            <span aria-hidden="true">{emoji}</span> {label}
                          </h6>
                          {React.createElement(field === 'steps' ? 'ol' : 'ul', {
                            className: 'space-y-1.5 text-xs ps-4 ' + (field === 'steps' ? 'list-decimal ' : 'list-disc ') + body,
                          }, (selectedFeature[field] || []).map((item, idx) => (
                            <li key={idx} className="leading-snug">{item}</li>
                          )))}
                        </div>
                      </React.Fragment>
                    ))}
                  </div>

                  {(selectedFeature.options || []).length > 0 && (
                    <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl">
                      <h5 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                        <span aria-hidden="true">🔧</span> {t('about.fg_options') || 'Choices you can make'}
                      </h5>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700 list-none ps-1">
                        {selectedFeature.options.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2 leading-tight">
                            <span aria-hidden="true" className="w-1.5 h-1.5 bg-indigo-500 rounded-full shrink-0 mt-1.5"/>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {selectedFeature.tip && (
                    <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl text-amber-900 flex gap-2.5">
                      <span aria-hidden="true" className="text-xl leading-none select-none">💡</span>
                      <div>
                        <strong className="text-xs uppercase tracking-wider font-extrabold block mb-0.5">{t('about.fg_tip') || 'Tip'}</strong>
                        <p className="text-xs leading-relaxed">{selectedFeature.tip}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {(prevFeature || nextFeature) && (
                <nav aria-label={t('about.fg_more_guides_aria') || 'More guides'} className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-4 border-t border-slate-200">
                  {prevFeature ? (
                    <button
                      type="button"
                      data-feature-step="prev"
                      onClick={() => stepToFeature(prevFeature)}
                      className="min-h-11 flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-start hover:border-indigo-300 hover:bg-indigo-50 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                    >
                      <ArrowLeft size={16} className="shrink-0 text-indigo-600" aria-hidden="true" />
                      <span className="min-w-0">
                        <span className="block text-xs text-slate-600">{t('about.fg_prev') || 'Previous guide'}<span className="sr-only">:</span></span>
                        <span className="block text-sm font-bold text-slate-800 break-words">{prevFeature.title}</span>
                      </span>
                    </button>
                  ) : <span className="hidden sm:block" aria-hidden="true" />}
                  {nextFeature && (
                    <button
                      type="button"
                      data-feature-step="next"
                      onClick={() => stepToFeature(nextFeature)}
                      className="min-h-11 flex items-center justify-end gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-end hover:border-indigo-300 hover:bg-indigo-50 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                    >
                      <span className="min-w-0">
                        <span className="block text-xs text-slate-600">{t('about.fg_next') || 'Next guide'}<span className="sr-only">:</span></span>
                        <span className="block text-sm font-bold text-slate-800 break-words">{nextFeature.title}</span>
                      </span>
                      <ArrowRight size={16} className="shrink-0 text-indigo-600" aria-hidden="true" />
                    </button>
                  )}
                </nav>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <section className="rounded-xl border border-indigo-100 bg-indigo-50 p-4 sm:flex sm:items-center sm:justify-between sm:gap-4" aria-labelledby="feature-guide-heading">
                <div>
                  <h4 id="feature-guide-heading" className="font-bold text-indigo-900">{t('about.tab_features') || 'Feature Guide'}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed mt-1">
                    {fmtInfo(t('about.fg_intro') || 'Guides to {count} major tools: what each one needs, does, and makes. The Atlas lists every tool.', { count: featureCatalogItems.length })}
                  </p>
                </div>
                <button type="button" onClick={handleSetInfoModalTabToAtlas} className="min-h-11 mt-3 sm:mt-0 shrink-0 inline-flex items-center justify-center gap-2 rounded-lg border border-indigo-200 bg-white px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2">
                  <Layers size={15} aria-hidden="true" /> {t('about.fg_open_atlas') || 'Open the Atlas'}
                </button>
              </section>

              <div role="search" aria-label={t('about.fg_search_aria') || 'Search the Feature Guide'} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <label htmlFor="feature-guide-search" className="block text-xs font-bold text-slate-700 mb-1.5">{t('about.fg_search_label') || 'Search the guides'}</label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Search size={15} className="absolute start-3 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none" aria-hidden="true" />
                    <input
                      id="feature-guide-search"
                      type="search"
                      data-info-modal-escape-clears="true"
                      value={featureQuery}
                      onChange={(event) => setFeatureQuery(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
                        if (event.key === 'Escape' && featureQuery) {
                          event.preventDefault();
                          event.stopPropagation();
                          setFeatureQuery('');
                        } else if (event.key === 'ArrowDown') {
                          const firstGuide = panelRef.current?.querySelector('button[data-feature-guide-key]:not([disabled])');
                          if (firstGuide && typeof firstGuide.focus === 'function') {
                            event.preventDefault();
                            event.stopPropagation();
                            try { firstGuide.focus(); } catch (_) {}
                          }
                        }
                      }}
                      placeholder={t('about.fg_search_placeholder') || 'Search by tool, category, or purpose…'}
                      className="w-full min-h-11 rounded-lg border border-slate-300 bg-white ps-9 pe-3 py-2 text-sm text-slate-800 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  {featureQuery && (
                    <button type="button" data-feature-guide-clear="true" onClick={() => { setFeatureQuery(''); try { document.getElementById('feature-guide-search')?.focus(); } catch (_) {} }} className="min-h-11 rounded-lg px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">
                      {t('about.fg_clear') || 'Clear'}
                    </button>
                  )}
                </div>
                {availableFeatureCategories.length >= 2 && (
                  <div data-info-feature-categories="true" role="group" aria-label={t('about.fg_filter_aria') || 'Filter the guides by category'} onKeyDown={(event) => {
                    if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
                    const key = event.key;
                    if (key !== 'ArrowRight' && key !== 'ArrowLeft' && key !== 'Home' && key !== 'End') return;
                    const btns = Array.from(event.currentTarget.querySelectorAll('button:not([disabled])'));
                    const idx = btns.indexOf(document.activeElement);
                    if (btns.length < 2 || idx === -1) return;
                    const isRtl = (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function' && window.getComputedStyle(event.currentTarget).direction === 'rtl') || (typeof document !== 'undefined' && document.documentElement?.dir === 'rtl');
                    const nextIdx = key === 'Home' ? 0 : key === 'End' ? btns.length - 1 : key === 'ArrowRight' ? (isRtl ? (idx - 1 + btns.length) % btns.length : (idx + 1) % btns.length) : (isRtl ? (idx + 1) % btns.length : (idx - 1 + btns.length) % btns.length);
                    event.preventDefault();
                    event.stopPropagation();
                    try { btns[nextIdx].focus(); } catch (_) {}
                  }} className="mt-2.5 flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      data-feature-category="all"
                      aria-pressed={activeFeatureCategory === 'all'}
                      onClick={() => setFeatureCategory('all')}
                      className={`min-h-11 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 ${activeFeatureCategory === 'all' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'}`}
                    >
                      {fmtInfo(t('about.fg_all') || 'All ({count})', { count: featureCatalogItems.length })}
                    </button>
                    {availableFeatureCategories.map((catKey) => {
                      const isActive = activeFeatureCategory === catKey;
                      return (
                        <button
                          key={catKey}
                          type="button"
                          data-feature-category={catKey}
                          aria-pressed={isActive}
                          onClick={() => setFeatureCategory(catKey)}
                          className={`min-h-11 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 ${isActive ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'}`}
                        >
                          {featureCategoryNames[catKey]} ({featureCategoryCounts[catKey]})
                        </button>
                      );
                    })}
                  </div>
                )}
                <p role="status" aria-live="polite" className="text-xs text-slate-600 mt-1.5">
                  {activeFeatureCategory !== 'all'
                    ? fmtInfo(t('about.fg_showing_in') || 'Showing {shown} of {total} guides in {category}', { shown: visibleFeatureItems.length, total: featureCatalogItems.length, category: featureCategoryNames[activeFeatureCategory] })
                    : fmtInfo(t('about.fg_showing') || 'Showing {shown} of {total} guides', { shown: visibleFeatureItems.length, total: featureCatalogItems.length })}
                </p>
              </div>

              {FEATURE_GUIDE_CATEGORY_ORDER.map(catKey => {
                const categoryItems = visibleFeatureItems.filter((item) => item.category === catKey);
                const categoryTitle = featureCategoryNames[catKey] || catKey;
                if (categoryItems.length === 0) return null;
                return (
                  <div key={catKey}>
                    <h5 className="font-black text-slate-600 uppercase tracking-widest text-xs mb-3 border-b border-slate-200 pb-1">
                      {categoryTitle}
                    </h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                      {categoryItems.map((feature) => {
                        const IconComponent = featureIcon(feature.icon);
                        const colorClass = Object.prototype.hasOwnProperty.call(colorMap, feature.color || 'slate') ? colorMap[feature.color || 'slate'] : colorMap.slate;
                        return (
                          <button
                            type="button"
                            key={feature.id}
                            data-feature-guide-key={feature.id}
                            onClick={(event) => openFeatureDetails(feature, categoryTitle, event.currentTarget)}
                            className={`w-full min-h-11 p-3 rounded-lg border hover:shadow-md transition-all motion-reduce:transition-none cursor-pointer text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${colorClass}`}
                          >
                            <span className="font-bold flex items-center gap-2 mb-1 text-sm">
                              <IconComponent size={16} aria-hidden="true"/> {feature.title}
                            </span>
                            <span className="block text-xs leading-snug">{feature.desc}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {visibleFeatureItems.length === 0 && (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
                  <p className="text-sm font-bold text-slate-700">
                    {featureQuery.trim()
                      ? fmtInfo(t('about.fg_empty_query') || 'No guides match “{query}”.', { query: featureQuery.trim() })
                      : (t('about.fg_empty_filter') || 'No guides match the current filter.')}
                  </p>
                  <p className="text-xs text-slate-600 mt-1">{t('about.fg_empty_hint') || 'Clear the search or category filter, or use the Atlas for the complete directory.'}</p>
                  <button type="button" onClick={() => { setFeatureQuery(''); setFeatureCategory('all'); }} className="min-h-11 mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2">
                    {activeFeatureCategory !== 'all' ? (t('about.fg_reset_filters') || 'Reset filters') : (t('about.clear_search') || 'Clear search')}
                  </button>
                </div>
              )}

              <div className="bg-indigo-50 p-3 rounded border border-indigo-100 text-xs text-indigo-800 mt-2">
                <strong>{t('tips.pro_tip_label')}</strong> {fmtInfo(t('about.fg_profiles_tip') || 'Save grade, language, and interest settings for different groups with {profiles}.', { profiles: t('profiles.title') || 'Student Profiles' })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Feature Guide ───────────────────────────────────────────────────────────
// One entry per major tool, keyed by a stable id. Every visible string has a
// translation key, about.fg.<id>.<field> (lists: <field>_1, _2, ...), with the
// English here as the fallback, so a language pack that lacks one string shows
// that string in English instead of replacing the whole list. `aliases` are
// older or alternative names, searched but never shown; `find` is the command
// palette query; audience 'teacher' entries are hidden in student view.
// Numbers in these strings are counted from the code that implements each tool.
const FEATURE_GUIDE_CATEGORY_ORDER = ['creation', 'activities', 'assessment', 'platform'];
/* FEATURE_GUIDE_DATA_START */
const FEATURE_GUIDE_CATEGORIES = {
  "creation": "Plan & Create",
  "activities": "Learn & Play",
  "assessment": "Assess & Support",
  "platform": "Access & Manage"
};
const FEATURE_GUIDE = [
  {
    "id": "lesson-map",
    "category": "creation",
    "icon": "MapIcon",
    "color": "indigo",
    "audience": "all",
    "title": "Lesson Map",
    "desc": "The step-by-step starting point: choose a path, bring your material, pick the resources you want, then share, print or translate them.",
    "find": "Lesson Map",
    "aliases": [
      "Open Lesson Map",
      "Grab and Go",
      "Connected Lesson",
      "Simple Flow"
    ],
    "inputs": [
      "A reading, PDF, web link or topic",
      "For one quick tool, a word list, topic or objective is enough"
    ],
    "steps": [
      "Choose a path: a connected lesson, one quick tool, or take-home packets",
      "Set the grade level and other quick choices",
      "Click the boxes you want, then build them one at a time or as a full pack"
    ],
    "outputs": [
      "Linked resources, such as an adapted reading, vocabulary, a quiz and a lesson plan",
      "Practice packets for home that work offline"
    ],
    "options": [
      "Simple Flow, Family and Self-Study views",
      "AlloBot can suggest a plan for you to review first",
      "Math Fluency and packets work without AI"
    ],
    "tip": "No AI connected yet? Start with Math Fluency or the offline packets."
  },
  {
    "id": "text-adaptation",
    "category": "creation",
    "icon": "BookOpen",
    "color": "indigo",
    "audience": "all",
    "title": "Text Adaptation",
    "desc": "Rewrite a passage for any grade from Kindergarten to Graduate Level, in another language or format, then compare it with the original.",
    "find": "simplify",
    "aliases": [
      "Adapted Text",
      "Leveled Text",
      "Simplify",
      "Check Level",
      "Side-by-side"
    ],
    "inputs": [
      "A source passage or topic",
      "Grade level and language from Universal Settings"
    ],
    "steps": [
      "Rewrites the text at the target level with AI",
      "Shows a measured reading level for the result",
      "Offers Check Level for a fuller review"
    ],
    "outputs": [
      "An adapted passage beside the original",
      "Reading modes such as read along, define and cloze",
      "A way into the Immersive Reader"
    ],
    "options": [
      "Format, such as story, dialogue or news report",
      "Length, from half to double the source",
      "Side-by-side or standard view"
    ],
    "tip": "Run Check Level after adapting. It compares the new text with your target grade, so you can adjust it before students read it."
  },
  {
    "id": "glossary",
    "category": "creation",
    "icon": "Search",
    "color": "pink",
    "audience": "all",
    "title": "Glossary",
    "desc": "Build vocabulary cards with pictures, audio and translations, then practice with games. Works with AI or with a built-in dictionary.",
    "find": "glossary",
    "aliases": [
      "Smart Glossary",
      "Visual Glossary",
      "Vocabulary",
      "Game Arcade",
      "Word games",
      "Definition Detective",
      "Bingo"
    ],
    "inputs": [
      "A passage, topic or word list",
      "How many academic and subject words",
      "Up to four translation languages"
    ],
    "steps": [
      "Picks key words and writes definitions at your level",
      "Adds pictures from AI or built-in symbol sets",
      "Builds flashcards and games from the same words"
    ],
    "outputs": [
      "Picture cards with audio and translations",
      "Games: word search, crossword, matching, memory, bingo and more",
      "Printable sheets and flashcard slides"
    ],
    "options": [
      "Definition level, Kindergarten to College",
      "AI or the built-in English dictionary",
      "Send the words to a Vocabulary Packet"
    ],
    "tip": "No AI? Start from a word list and choose the built-in dictionary. Definitions come from Wiktionary and WordNet, and pictures from Mulberry and OpenMoji symbols, with credits."
  },
  {
    "id": "analyze-source",
    "category": "creation",
    "icon": "Search",
    "color": "blue",
    "audience": "teacher",
    "title": "Analyze Source",
    "desc": "Check a source before you teach: estimated reading level, key concepts, and notes on accuracy and grammar. Other tools build on it.",
    "find": "analyze",
    "aliases": [
      "Source Analysis",
      "Add a source",
      "Source input",
      "Check Accuracy"
    ],
    "inputs": [
      "Pasted text, an upload, a web link or a topic",
      "Optional: Check Accuracy against web sources"
    ],
    "steps": [
      "Estimates reading level, with a readability formula check",
      "Lists the key concepts to teach",
      "Rates accuracy and lists grammar and spelling notes"
    ],
    "outputs": [
      "An analysis report saved with the source",
      "Key concepts that other tools use"
    ],
    "options": [
      "Check Accuracy on or off",
      "Edit the source, then re-analyze"
    ],
    "tip": "Run Analyze Source first. Other resources are made from the saved source, so finish editing the text before you analyze it."
  },
  {
    "id": "lesson-plan",
    "category": "creation",
    "icon": "ClipboardList",
    "color": "violet",
    "audience": "all",
    "title": "Lesson Plan",
    "desc": "Combine your resources into a lesson plan with I Do, We Do, You Do steps. It becomes a study guide for students.",
    "find": "lesson plan",
    "aliases": [
      "Study Guide",
      "Family Guide",
      "I Do We Do You Do"
    ],
    "inputs": [
      "Your source and the resources you made",
      "Optional custom requests"
    ],
    "steps": [
      "Writes objectives and a materials list",
      "Scripts direct instruction, guided and independent practice",
      "Adds a closing check and success criteria"
    ],
    "outputs": [
      "A structured lesson plan",
      "A study guide in Student view",
      "A family guide in Parent view"
    ],
    "options": [
      "Custom additions, such as technology use",
      "Teacher, student or family version by view"
    ],
    "tip": "Make the lesson plan last, so it can include the glossary, organizers and quiz you already made. Check any accommodation against the student's documented plan."
  },
  {
    "id": "full-resource-pack",
    "category": "creation",
    "icon": "Layers",
    "color": "purple",
    "audience": "teacher",
    "title": "Full Resource Pack",
    "desc": "Plan a full set of resources from one source. Review and edit the plan before anything is generated.",
    "find": "",
    "aliases": [
      "Generate Full Resource Pack",
      "Lesson pack",
      "Full pack"
    ],
    "inputs": [
      "One source",
      "Grade, language and standards"
    ],
    "steps": [
      "Proposes resource types and instructions",
      "Shows the expected AI and image use first",
      "Builds the approved resources in order"
    ],
    "outputs": [
      "A coordinated set of lesson resources",
      "Resources ready to review and export"
    ],
    "options": [
      "Add, remove or reorder resources",
      "Change each resource's instructions",
      "Include adapted text as an optional companion"
    ],
    "tip": "Open each proposed row before you generate. Analyze Source works best first, and Lesson Plan works best last."
  },
  {
    "id": "guided-mode",
    "category": "creation",
    "icon": "ListOrdered",
    "color": "teal",
    "audience": "teacher",
    "title": "Guided Mode",
    "desc": "Build a lesson one step at a time. Pick a path, check each resource, write directions, then open it in Document Builder.",
    "find": "",
    "aliases": [
      "Guided workflow",
      "Step-by-step lesson",
      "Start & setup"
    ],
    "inputs": [
      "A passage or topic",
      "A path: adapt a reading, a preset, or plan with AI"
    ],
    "steps": [
      "Shows one step at a time",
      "Runs readiness checks before you teach",
      "Saves your place on this device"
    ],
    "outputs": [
      "A complete lesson, built step by step",
      "Student directions and a learner preview"
    ],
    "options": [
      "Adapt a reading, preset paths or plan with AI",
      "Resume later or restart from step one"
    ],
    "tip": "New to AlloFlow? Open Start & setup and choose Guided Mode. Resume later picks up where you stopped on this device."
  },
  {
    "id": "visual-organizer",
    "category": "creation",
    "icon": "Layout",
    "color": "cyan",
    "audience": "all",
    "title": "Visual Organizer",
    "desc": "Turn text into one of 15 graphic organizers, from Venn diagrams to a walkable 3D Memory Palace. Students can drag items into place.",
    "find": "outline",
    "aliases": [
      "Graphic Organizer",
      "Memory Palace",
      "Concept Map",
      "Venn Diagram",
      "Outline"
    ],
    "inputs": [
      "Your source",
      "An organizer type"
    ],
    "steps": [
      "Finds the structure in the text",
      "Fills the organizer with key ideas",
      "Turns it into a sorting game on request"
    ],
    "outputs": [
      "An interactive organizer",
      "A Memory Palace route for ordered recall",
      "Translated labels when a language is set"
    ],
    "options": [
      "Types such as T-Chart, Fishbone, Frayer Model and KWL",
      "Custom instructions, such as a focus on causes"
    ],
    "tip": "Use Cause and Effect for science experiments and Problem Solution for persuasive writing."
  },
  {
    "id": "activities",
    "category": "creation",
    "icon": "Lightbulb",
    "color": "yellow",
    "audience": "teacher",
    "title": "Activities",
    "desc": "Four activity types from your source: Idea Starters, Discussion Kits, Jigsaw groups, and Simulations you build in Gemini Canvas.",
    "find": "brainstorm",
    "aliases": [
      "Brainstorm",
      "Discussion Kit",
      "Jigsaw",
      "Gemini Bridge",
      "Canvas Simulation",
      "Idea Starters"
    ],
    "inputs": [
      "Your source",
      "Custom instructions"
    ],
    "steps": [
      "Drafts ideas, questions or group materials",
      "Writes step-by-step prompts for Gemini Canvas"
    ],
    "outputs": [
      "Discussion kits with ramped questions and talk stems",
      "Jigsaw expert packets and teach-back cards",
      "Hands-on activity ideas with a teacher guide"
    ],
    "options": [
      "Protocol: Think-Pair-Share, Socratic Seminar, Fishbowl or Gallery Walk",
      "Number of jigsaw expert groups"
    ],
    "tip": "For a jigsaw, set the number of expert groups to match your home-group size."
  },
  {
    "id": "lesson-images",
    "category": "creation",
    "icon": "ImageIcon",
    "color": "purple",
    "audience": "all",
    "title": "Lesson Images",
    "desc": "Make AI images for key ideas: single pictures, before-and-after pairs, step-by-step sequences or labeled diagrams, in many art styles.",
    "find": "",
    "aliases": [
      "Visual Support",
      "AI images",
      "Diagrams",
      "Illustrations"
    ],
    "inputs": [
      "Your source or a concept",
      "Custom instructions"
    ],
    "steps": [
      "Plans a layout for the concept",
      "Generates the image with AI"
    ],
    "outputs": [
      "Images to download for slides or handouts",
      "Fill-in worksheet visuals"
    ],
    "options": [
      "Layout: auto, single, before and after, comparison, sequence or diagram",
      "Art style, such as line art or watercolor",
      "Text-reduced images with no labels"
    ],
    "tip": "Choose the sequence layout with line art to make printable step-by-step guides.",
    "rekeyed": [
      "options_1"
    ]
  },
  {
    "id": "faq-generator",
    "category": "creation",
    "icon": "FileQuestion",
    "color": "teal",
    "audience": "all",
    "title": "FAQ Generator",
    "desc": "Predict the questions students will ask and answer them in plain language, with read-aloud for every question and answer.",
    "find": "faq",
    "aliases": [
      "FAQ",
      "Misconceptions",
      "Questions and answers"
    ],
    "inputs": [
      "Your source",
      "Number of questions: 3, 5, 8 or 10"
    ],
    "steps": [
      "Looks for likely points of confusion",
      "Writes student-friendly answers"
    ],
    "outputs": [
      "A question-and-answer list",
      "Read-aloud for each item",
      "Translations when a language is set"
    ],
    "options": [
      "Question count",
      "A custom focus, such as vocabulary"
    ],
    "tip": "Set up a listening station: students tap a question to hear it, then the answer, and check their own understanding."
  },
  {
    "id": "note-taking-templates",
    "category": "creation",
    "icon": "ClipboardList",
    "color": "orange",
    "audience": "all",
    "title": "Note-Taking Templates",
    "desc": "Give students a structure for notes: Cornell notes, lab reports, double-entry journals, guided notes and more, seeded from your source.",
    "find": "note taking",
    "aliases": [
      "Note Taking Templates",
      "Cornell Notes",
      "Guided Notes",
      "Double-Entry Journal"
    ],
    "inputs": [
      "Your source",
      "A template type"
    ],
    "steps": [
      "Adds cues drawn from your source",
      "Leaves space for the student's own thinking"
    ],
    "outputs": [
      "A printable handout",
      "A version students can type into"
    ],
    "options": [
      "Cornell, Lab Report, Reading Response, Double-Entry, Guided, Q&A",
      "Custom instructions for the thinking task"
    ],
    "tip": "Pair Cornell notes with adapted text. Students take notes at their reading level and use the summary box as a quick check."
  },
  {
    "id": "anchor-chart",
    "category": "creation",
    "icon": "Layout",
    "color": "emerald",
    "audience": "all",
    "title": "Anchor Chart",
    "desc": "Make a classroom poster for a concept, process or strategy, with icons and clear sections students can return to all unit.",
    "find": "anchor chart",
    "aliases": [
      "Anchor Charts",
      "Class poster",
      "Reference chart"
    ],
    "inputs": [
      "Your source or a concept",
      "A chart type, or Auto"
    ],
    "steps": [
      "Organizes headings, bullets and callouts",
      "Adds an icon for each idea"
    ],
    "outputs": [
      "A poster to print or download as an image",
      "An optional student fill-in version"
    ],
    "options": [
      "Types such as Process, Vocabulary, Success Criteria, Misconceptions",
      "Edit, reorder or remove sections"
    ],
    "tip": "Use a Misconceptions chart before a review lesson and a Success Criteria chart before a writing task."
  },
  {
    "id": "memory-aid-studio",
    "category": "creation",
    "icon": "Sparkles",
    "color": "fuchsia",
    "audience": "all",
    "title": "Memory Aid Studio",
    "desc": "Create memory cues for tough words, steps and formulas, such as acronyms, keyword pictures, rhymes and short stories.",
    "find": "memory aid",
    "aliases": [
      "Mnemonics",
      "Memory aids",
      "Study cues"
    ],
    "inputs": [
      "Content students must remember",
      "A format, such as an acronym"
    ],
    "steps": [
      "Drafts a cue that fits the content",
      "Adds a prompt asking why the cue works"
    ],
    "outputs": [
      "Ready-to-use memory cues",
      "A reflection prompt for students"
    ],
    "options": [
      "Model a finished cue",
      "Scaffold a partly built cue",
      "Coach students to write their own"
    ],
    "tip": "Move from modeled cues to student-made cues across a unit. The goal is for students to invent cues on their own."
  },
  {
    "id": "applied-challenge-studio",
    "category": "creation",
    "icon": "MapIcon",
    "color": "green",
    "audience": "all",
    "title": "Applied Challenge Studio",
    "desc": "Turn your lesson into one realistic task where students apply what they learned instead of only recalling facts.",
    "find": "applied challenge",
    "aliases": [
      "Transfer task",
      "Real-world challenge",
      "Application task"
    ],
    "inputs": [
      "Your source",
      "A challenge mode, or Auto Match"
    ],
    "steps": [
      "Frames a realistic scenario",
      "Adds as much structure as you choose"
    ],
    "outputs": [
      "A realistic task for students",
      "Supports that fade: an example, a starter, then coaching"
    ],
    "options": [
      "Investigate, Design, Decide, Propose or Explore",
      "How much structure the task gives"
    ],
    "tip": "Start with more structure, then lower the framing level as students get used to open-ended tasks.",
    "rekeyed": [
      "outputs_2"
    ]
  },
  {
    "id": "document-based-questions",
    "category": "creation",
    "icon": "History",
    "color": "amber",
    "audience": "all",
    "title": "Document-Based Questions",
    "desc": "Build a DBQ packet: short source documents, guiding questions for each one, an essay prompt and a scoring rubric.",
    "find": "",
    "aliases": [
      "DBQ",
      "DBQ Generator",
      "Document Analysis"
    ],
    "inputs": [
      "A topic or your source",
      "Grade level and standards"
    ],
    "steps": [
      "Pulls short excerpts and marks each as quoted, adapted or AI-written",
      "Writes questions from sourcing to corroboration"
    ],
    "outputs": [
      "Source documents with guiding questions",
      "An essay prompt and scoring rubric"
    ],
    "options": [
      "Source mode: your text, web sources, your links or your documents",
      "Competing Perspectives mode for two viewpoints"
    ],
    "tip": "Check every excerpt and its source before you use the packet. Add sentence frames so developing writers can cite evidence with confidence.",
    "rekeyed": [
      "steps_1",
      "options_1",
      "options_2"
    ]
  },
  {
    "id": "page-designer",
    "category": "creation",
    "icon": "Layout",
    "color": "fuchsia",
    "audience": "teacher",
    "title": "Page Designer",
    "desc": "Design flyers, worksheets, posters and slides with accessible exports. Every image needs alt text, and you set the reading order.",
    "find": "page designer",
    "aliases": [
      "AlloStudio",
      "Design studio",
      "Poster editor",
      "Flyer studio",
      "Worksheet editor"
    ],
    "inputs": [
      "A template or a blank page",
      "Optional: a PowerPoint file to import"
    ],
    "steps": [
      "Arranges text, shapes and images",
      "Records which changes you made and which AI made",
      "Checks accessibility before export"
    ],
    "outputs": [
      "Accessible HTML",
      "PowerPoint and image files"
    ],
    "options": [
      "Set the reading order in its own panel",
      "Add alt text or mark an image decorative"
    ],
    "tip": "Arrange the reading order panel to match how the page should be read aloud. Screen readers follow that order."
  },
  {
    "id": "video-studio",
    "category": "creation",
    "icon": "MonitorPlay",
    "color": "rose",
    "audience": "teacher",
    "title": "Video Studio",
    "desc": "Record your screen or webcam, then trim, caption and add narration. Export captions and an accessibility packet with the video.",
    "find": "video studio",
    "aliases": [
      "Screen recorder",
      "Demo recorder",
      "Captions",
      "Cinematic Studio"
    ],
    "inputs": [
      "Your screen, webcam or a video file",
      "A script, if you want narration"
    ],
    "steps": [
      "Records in a separate window",
      "Adds live captions as you speak",
      "Builds narration with a computer voice"
    ],
    "outputs": [
      "A video file to download",
      "Caption files, including translated captions",
      "An accessibility packet"
    ],
    "options": [
      "Burned-in or separate captions",
      "Narration voice, including an on-device voice",
      "Section cards, callouts and background music"
    ],
    "tip": "Write a short script first. Use it for narration and captions, so students who cannot hear the audio still get every step."
  },
  {
    "id": "steam-lab",
    "category": "activities",
    "icon": "Calculator",
    "color": "cyan",
    "audience": "all",
    "title": "STEAM Lab",
    "desc": "More than 100 interactive tools for math, science, engineering, computing and design, plus a generator for math and science problems.",
    "find": "steam lab",
    "aliases": [
      "Math & STEM",
      "STEM Lab",
      "Math Studio",
      "Simulations",
      "Math Fluency",
      "Fluency Maze"
    ],
    "inputs": [
      "A tool chosen from the catalog",
      "For problems: subject, mode and count"
    ],
    "steps": [
      "Opens hands-on labs and simulations",
      "Generates problems with worked solutions",
      "Checks answer calculations and flags items for review"
    ],
    "outputs": [
      "Interactive labs and simulations",
      "Problem sets, word problems and spiral reviews",
      "Timed fluency probes and a fluency maze"
    ],
    "options": [
      "10 subjects, from algebra to economics",
      "Difficulty ladder or mixed spiral review",
      "Problems based on your source"
    ],
    "tip": "Check any problem marked Needs teacher review before students use it. The automatic check could not confirm that answer."
  },
  {
    "id": "word-sounds",
    "category": "activities",
    "icon": "Ear",
    "color": "orange",
    "audience": "all",
    "title": "Word Sounds",
    "desc": "Phonics and phonemic awareness practice with 20 activity types, from finding and blending sounds to reading sentences and stories.",
    "find": "word sounds",
    "aliases": [
      "Word Sounds Studio",
      "Phonics",
      "Phonemic awareness",
      "Decodable words"
    ],
    "inputs": [
      "Glossary words, your own words, or a topic (AI)",
      "Grade level"
    ],
    "steps": [
      "Breaks words into sounds and letters",
      "Adjusts difficulty to the student's accuracy",
      "Tracks sounds a student mixes up"
    ],
    "outputs": [
      "Activities such as blending, rhyming and sound mapping",
      "Phoneme progress reports",
      "An offline Word Sounds Packet"
    ],
    "options": [
      "Phonics (letters and sounds) or Sound Only",
      "Easy, Medium, Hard or Auto difficulty",
      "Which activities to include"
    ],
    "tip": "Before students play, open the review panel and check each word's sounds. Fix or replace any word that looks wrong."
  },
  {
    "id": "quiz-games",
    "category": "activities",
    "icon": "Gamepad2",
    "color": "pink",
    "audience": "all",
    "title": "Quiz Games",
    "desc": "Turn an Assess quiz into a game: a review board, Puzzle Challenge, Escape Room, Lesson Board or a role-playing Concept Quest.",
    "find": "review game",
    "aliases": [
      "Lesson Board",
      "Puzzle Challenge",
      "Escape Room",
      "Concept Quest",
      "Board game",
      "Review game"
    ],
    "inputs": [
      "A quiz made in Assess",
      "A live session, for whole-class play"
    ],
    "steps": [
      "Builds the game from your questions",
      "Lets students play solo, in teams or as a class"
    ],
    "outputs": [
      "A category review board with team points",
      "Puzzles, escape rooms and an exploration board",
      "A role-playing quest with a final boss"
    ],
    "options": [
      "Lesson Board: Relaxed or Strategic challenge level",
      "Solo play or a live class game"
    ],
    "tip": "Use Puzzle Challenge for question practice, and Escape Room when you want students to connect clues from the lesson."
  },
  {
    "id": "reading-library",
    "category": "activities",
    "icon": "BookOpen",
    "color": "blue",
    "audience": "all",
    "title": "Reading Library",
    "desc": "More than 2,900 openly licensed books and readings in 60 languages, from picture books to textbooks and primary sources.",
    "find": "reading library",
    "aliases": [
      "StoryWeaver",
      "Picture books",
      "Find a book",
      "Books"
    ],
    "inputs": [
      "Language, level and topic filters",
      "Or a request: find a book about a topic"
    ],
    "steps": [
      "Opens books with reading supports and a ruler",
      "Reads aloud and turns the pages",
      "Translates a book on request"
    ],
    "outputs": [
      "Stories, science, history sources and textbooks",
      "Reading practice with an AI accuracy estimate",
      "Any page range loaded as source text"
    ],
    "options": [
      "Shelves: Stories, Science, History, Textbooks",
      "Text size, spacing and page color"
    ],
    "tip": "Use the book as source text to load one chapter or a page range, then adapt it or build a glossary from the same book."
  },
  {
    "id": "immersive-reader",
    "category": "activities",
    "icon": "Ear",
    "color": "indigo",
    "audience": "all",
    "title": "Immersive Reader",
    "desc": "Read adapted text your way: Word Pacer (1 to 6 words at your pace), Sentence stepper, Audio Read-Along, Teleprompter, grammar highlights, and synced Reading settings.",
    "find": "",
    "aliases": [
      "Focus Reader",
      "RSVP",
      "Karaoke reading",
      "Reader"
    ],
    "inputs": [
      "An adapted passage",
      "Reader choices: font, speed and voice"
    ],
    "steps": [
      "Highlights each sentence as it is read aloud",
      "Shows words at the pace you choose"
    ],
    "outputs": [
      "Word Pacer from 100 to 900 words per minute",
      "Grammar colors for nouns, verbs and adjectives",
      "Syllable breaks, Wide spacing, and global Reading Ruler"
    ],
    "options": [
      "Fonts such as Lexend and Atkinson Hyperlegible",
      "One to six words at a time",
      "Bold word beginnings, if a reader prefers"
    ],
    "tip": "Let students hear a passage in karaoke mode first, then record their own reading for a fluency check."
  },
  {
    "id": "interview-mode",
    "category": "activities",
    "icon": "History",
    "color": "amber",
    "audience": "all",
    "title": "Interview Mode",
    "desc": "Students interview a character made from your source, such as a historical figure or expert, and uncover hidden facts by asking good questions.",
    "find": "interview",
    "aliases": [
      "Persona Interview",
      "Persona chat",
      "Panel discussion",
      "Historical figure"
    ],
    "inputs": [
      "Your source",
      "Optional instructions for the character"
    ],
    "steps": [
      "Creates characters, a greeting and suggested questions with AI",
      "Hides three objectives for students to uncover",
      "Speaks replies aloud"
    ],
    "outputs": [
      "A one-on-one interview or a two-person panel",
      "A final reflection with feedback"
    ],
    "options": [
      "Free typing or multiple-choice questions",
      "Auto-read and hands-free sending"
    ],
    "tip": "Project the interview and let the class vote on the next question. Students practice asking questions that uncover evidence."
  },
  {
    "id": "adventure-mode",
    "category": "activities",
    "icon": "MapIcon",
    "color": "purple",
    "audience": "all",
    "title": "Adventure Mode",
    "desc": "Students make choices in a story built from your lesson. Try debates, resource simulations or social stories, with class voting in live sessions.",
    "find": "",
    "aliases": [
      "Choose your own adventure",
      "Democracy Mode",
      "System Simulation",
      "Social Story"
    ],
    "inputs": [
      "Your source or topic",
      "Student choices or typed actions"
    ],
    "steps": [
      "Writes each scene and its choices with AI",
      "Tracks resources and energy as students choose",
      "Reads scenes aloud"
    ],
    "outputs": [
      "A branching story with scene art",
      "An illustrated storybook export"
    ],
    "options": [
      "Standard, Debate or Systems (Sim) mode",
      "Energy and rewards: Story, Normal, Hard or Hardcore",
      "Democracy Mode for whole-class voting"
    ],
    "tip": "Use Systems (Sim) mode to teach economics, civics or ecology through resource decisions.",
    "rekeyed": [
      "options_1",
      "options_2",
      "tip"
    ]
  },
  {
    "id": "concept-sort",
    "category": "activities",
    "icon": "Filter",
    "color": "orange",
    "audience": "all",
    "title": "Concept Sort",
    "desc": "Students sort terms into categories by dragging or with the keyboard, then check their answers and fix only the wrong ones.",
    "find": "concept sort",
    "aliases": [
      "Card sort",
      "Sorting activity",
      "Categorize"
    ],
    "inputs": [
      "Your source or your own word list",
      "Categories you choose"
    ],
    "steps": [
      "Writes items for each category",
      "Marks each card right or wrong on check"
    ],
    "outputs": [
      "An interactive sorting board",
      "A printable cut-and-sort worksheet"
    ],
    "options": [
      "How many items to sort",
      "Picture cards for younger readers"
    ],
    "tip": "Use picture cards when you introduce new vocabulary to younger learners or multilingual learners.",
    "rekeyed": [
      "outputs_2"
    ]
  },
  {
    "id": "sequence-builder",
    "category": "activities",
    "icon": "ListOrdered",
    "color": "rose",
    "audience": "all",
    "title": "Sequence Builder",
    "desc": "Students put events or process steps in order by drag and drop or move buttons, then check how many are in place.",
    "find": "",
    "aliases": [
      "Timeline",
      "Sequencing",
      "Process steps"
    ],
    "inputs": [
      "Your source",
      "Optional: 3 to 20 events"
    ],
    "steps": [
      "Finds dates, events or steps in the text",
      "Scrambles them into an ordering game"
    ],
    "outputs": [
      "An interactive ordering activity",
      "Feedback on how many items are in place"
    ],
    "options": [
      "A custom sequence topic",
      "Edit events before sharing"
    ],
    "tip": "Break long lab instructions into steps. Students practice the order of a procedure before they carry it out."
  },
  {
    "id": "socratic-tutor",
    "category": "activities",
    "icon": "MessageCircleQuestion",
    "color": "fuchsia",
    "audience": "all",
    "title": "Socratic Tutor",
    "desc": "A study chat that replies with guiding questions instead of answers, so students work through ideas themselves.",
    "find": "socratic",
    "aliases": [
      "Study chat",
      "Thinking partner",
      "Tutor"
    ],
    "inputs": [
      "A question about the lesson",
      "Typed or spoken by voice"
    ],
    "steps": [
      "Asks guiding questions with AI",
      "Offers a small hint when asked",
      "Reads replies aloud"
    ],
    "outputs": [
      "A guided conversation",
      "Hints that point to the next step"
    ],
    "options": [
      "Starter prompts, such as explain in simpler words",
      "Teachers can allow or hide it"
    ],
    "tip": "Model a good starter, such as asking it to check your understanding, before students use the tutor on their own."
  },
  {
    "id": "storyforge",
    "category": "activities",
    "icon": "Quote",
    "color": "violet",
    "audience": "all",
    "title": "StoryForge",
    "desc": "Students write illustrated stories in six phases: Plan, Draft, Review, Design, Audio and Publish, in 18 languages or another they choose.",
    "find": "storyforge",
    "aliases": [
      "Story Forge",
      "Creative writing",
      "Storybook"
    ],
    "inputs": [
      "A story idea or genre",
      "Grade level and language"
    ],
    "steps": [
      "Guides planning and drafting",
      "Gives writing feedback with AI",
      "Adds illustrations and narration"
    ],
    "outputs": [
      "An illustrated storybook",
      "A narrated audio version",
      "Rubric-based feedback"
    ],
    "options": [
      "One of eight narration voices",
      "Illustration art style",
      "Comic panel mode"
    ],
    "tip": "Use the Review phase for revision, not just checking. Students choose one piece of feedback and change their draft before moving on."
  },
  {
    "id": "sel-hub",
    "category": "activities",
    "icon": "Heart",
    "color": "rose",
    "audience": "all",
    "title": "SEL Hub",
    "desc": "Dozens of social-emotional learning tools, from feelings check-ins and coping skills to friendship, goal setting and restorative circles.",
    "find": "sel hub",
    "aliases": [
      "Social-emotional learning",
      "Calm corner",
      "Check in",
      "Feelings"
    ],
    "inputs": [
      "A skill or situation to work on",
      "The student's own words"
    ],
    "steps": [
      "Guides practice with activities and journals",
      "Offers role-play rehearsal in some tools",
      "Shows crisis resources if a message sounds unsafe"
    ],
    "outputs": [
      "Interactive SEL activities and reflections",
      "Practice conversations with coaching"
    ],
    "options": [
      "Choose a tool by skill area",
      "Some role-play tools let students save a transcript"
    ],
    "tip": "SEL Hub does not send you alerts. If a student shares something worrying, follow your school's safety steps and check in directly.",
    "rekeyed": [
      "options_2"
    ]
  },
  {
    "id": "research-hub",
    "category": "activities",
    "icon": "Search",
    "color": "teal",
    "audience": "all",
    "title": "Research Hub",
    "desc": "Guided inquiry in three lanes, Scientific Inquiry, Engineering Design, and Humanities & Social Research, with one inquiry journal.",
    "find": "research hub",
    "aliases": [
      "Inquiry",
      "Design Studio",
      "Inquiry Studio",
      "Phenomenon Workbench",
      "Source evaluation"
    ],
    "inputs": [
      "A research question or phenomenon",
      "A lane that fits the subject"
    ],
    "steps": [
      "Scaffolds questions, methods and evidence",
      "Teaches lateral reading to check sources",
      "Builds a claim, evidence and reasoning chain"
    ],
    "outputs": [
      "An inquiry journal",
      "A public argument, design or informed action"
    ],
    "options": [
      "Scientific, engineering or humanities lane",
      "Science methods: observation, experiment, modeling or comparison"
    ],
    "tip": "In the humanities lane, spend time on the question first. A question people can reasonably disagree about makes the rest of the inquiry work.",
    "rekeyed": [
      "options_2"
    ]
  },
  {
    "id": "learning-hub",
    "category": "activities",
    "icon": "Layers",
    "color": "indigo",
    "audience": "all",
    "title": "Learning Hub",
    "desc": "One place for student tools, including LitLab for performing stories, PoetTree for poetry, Test Prep Hub and more.",
    "find": "learning hub",
    "aliases": [
      "Learn",
      "Learning Tools",
      "Student hub",
      "LitLab",
      "PoetTree",
      "Test Prep Hub",
      "Open Groove Studio",
      "Text Inquiry Studio",
      "Screen Coach",
      "Timeline Studio"
    ],
    "inputs": [
      "A goal: read, practice, explore or create",
      "The Learn button in the header"
    ],
    "steps": [
      "Groups tools into four sections",
      "Keeps your favorite tools close at hand"
    ],
    "outputs": [
      "LitLab: character voices and literary analysis",
      "PoetTree: form scaffolds, syllables, rhyme and AI feedback",
      "Test Prep Hub: practice for licensure and job exams"
    ],
    "options": [
      "Open Groove Studio for beats and composition",
      "Text Inquiry Studio for word patterns in a text",
      "Timeline Studio for timelines from readings"
    ],
    "tip": "Stuck on another website? Screen Coach gives the next step for using that site, without doing the student's work."
  },
  {
    "id": "lingua-practice",
    "category": "activities",
    "icon": "Mic",
    "color": "teal",
    "audience": "all",
    "title": "Lingua Practice",
    "desc": "A language practice space: build vocabulary, practice speaking and rehearse real conversations.",
    "find": "lingua",
    "aliases": [
      "Language practice",
      "Vocabulary practice",
      "Conversation practice"
    ],
    "inputs": [
      "The language you are learning",
      "A practice set or topic"
    ],
    "steps": [
      "Practices words and phrases",
      "Rehearses everyday conversations"
    ],
    "outputs": [
      "Saved words and practice sets",
      "Progress you can return to"
    ],
    "options": [
      "Choose or build practice sets",
      "Practice plans"
    ],
    "tip": "Build a practice set from this week's lesson, so language practice and content learning use the same words.",
    "rekeyed": [
      "inputs_2",
      "outputs_1",
      "options_1",
      "tip"
    ]
  },
  {
    "id": "allohaven",
    "category": "activities",
    "icon": "Clock",
    "color": "emerald",
    "audience": "all",
    "title": "AlloHaven",
    "desc": "A calm room students build by focusing and reflecting, with a focus timer and journal. No leaderboards and no streak pressure.",
    "find": "allohaven",
    "aliases": [
      "Allo Haven",
      "Calm space",
      "Focus timer",
      "Break space"
    ],
    "inputs": [
      "A focus session",
      "A short reflection"
    ],
    "steps": [
      "Times focused work",
      "Prompts a journal reflection",
      "Adds decorations to the room"
    ],
    "outputs": [
      "A personal room that grows over time",
      "A reflection journal"
    ],
    "options": [
      "Focus session length",
      "AI decorations, when AI is on"
    ],
    "tip": "Use AlloHaven for short focus blocks during independent work. Students see their own progress without comparing themselves to classmates."
  },
  {
    "id": "learning-web",
    "category": "activities",
    "icon": "Globe",
    "color": "blue",
    "audience": "all",
    "title": "Learning Web",
    "desc": "An accessible map of standards, concepts, lessons and evidence. Explore the connections, or arrange lessons into a unit path.",
    "find": "learning web",
    "aliases": [
      "Learning Web: Explore",
      "Learning Web: Unit Path",
      "Throughline",
      "Mind map",
      "Knowledge graph"
    ],
    "inputs": [
      "A topic, standard or lesson",
      "For teachers: lessons to put in order"
    ],
    "steps": [
      "Shows how ideas and standards connect",
      "Lists every link in a readable table"
    ],
    "outputs": [
      "A visual map with a matching outline",
      "A unit path for teachers"
    ],
    "options": [
      "Explore, for everyone",
      "Unit Path, for teachers"
    ],
    "tip": "Use Explore with students before a unit to show how today's idea connects to what they already know."
  },
  {
    "id": "lumen",
    "category": "activities",
    "icon": "Lightbulb",
    "color": "amber",
    "audience": "all",
    "title": "Lumen",
    "desc": "An evidence workspace: ask questions about sources or data, see the exact supporting passages, and save notes with their sources.",
    "find": "lumen",
    "aliases": [
      "Lumen Study",
      "Data canvas",
      "Evidence workspace"
    ],
    "inputs": [
      "Sources or a data set",
      "A question"
    ],
    "steps": [
      "Finds passages that support an answer",
      "Keeps uncertainty and source details visible"
    ],
    "outputs": [
      "Answers linked to exact passages",
      "Saved notes with their sources"
    ],
    "options": [
      "Lumen Study for students",
      "Data exploration for teachers"
    ],
    "tip": "Ask students to open each cited passage and decide for themselves whether it really supports the answer."
  },
  {
    "id": "annotate",
    "category": "activities",
    "icon": "Quote",
    "color": "yellow",
    "audience": "all",
    "title": "Annotate",
    "desc": "Mark up a resource with highlights, sticky notes, stickers, drawings and voice notes, then save your annotations to a file.",
    "find": "",
    "aliases": [
      "Annotation Suite",
      "Highlights",
      "Sticky notes",
      "Voice notes"
    ],
    "inputs": [
      "A resource on screen",
      "A tool: highlight, note, sticker, draw or voice"
    ],
    "steps": [
      "Places marks on the resource",
      "Records voice notes on this device"
    ],
    "outputs": [
      "An annotated resource",
      "An annotations file to save or import"
    ],
    "options": [
      "Undo the last mark",
      "A list of all annotations"
    ],
    "tip": "Agree on one color for evidence and one for questions. Students start to annotate the same way on their own."
  },
  {
    "id": "assess",
    "category": "assessment",
    "icon": "CheckSquare",
    "color": "emerald",
    "audience": "all",
    "title": "Assess",
    "desc": "Make a quiz for a clear purpose: exit ticket, pre-check, formative check, summative quiz, spaced review or student-voice poll. Present it or play it.",
    "find": "make a quiz",
    "aliases": [
      "Exit Ticket",
      "Quiz",
      "Live Quiz",
      "Pre-Check",
      "Spaced Review",
      "Formative Check"
    ],
    "inputs": [
      "Your source",
      "Purpose, time, depth and DOK target"
    ],
    "steps": [
      "Writes questions that match the purpose",
      "Grades written answers against your rubric with AI",
      "Runs live in a class session"
    ],
    "outputs": [
      "A quiz with an answer key",
      "Presentation mode for class discussion",
      "Games built from the same questions"
    ],
    "options": [
      "Pictures in questions, answers, both or none",
      "Time presets, from 2 minutes to extended reasoning",
      "Show or hide answers"
    ],
    "tip": "Use Pre-Check before teaching. Misconceptions appear as concept cards, and you can explain each one to the class in one step.",
    "rekeyed": [
      "desc"
    ]
  },
  {
    "id": "oral-fluency",
    "category": "assessment",
    "icon": "Mic",
    "color": "green",
    "audience": "all",
    "title": "Oral Fluency Check",
    "desc": "Record a student reading a passage aloud to get words correct per minute, accuracy and a color-coded running record.",
    "find": "",
    "aliases": [
      "Oral Reading Fluency",
      "ORF",
      "WCPM",
      "Running record"
    ],
    "inputs": [
      "A passage",
      "A student's recorded reading"
    ],
    "steps": [
      "Matches the reading to the passage word by word",
      "Counts errors, self-corrections and words correct per minute",
      "Compares the score to grade and season benchmarks"
    ],
    "outputs": [
      "A color-coded transcript",
      "A printable running record",
      "A score history you can download"
    ],
    "options": [
      "Grade and season benchmarks, or custom norms",
      "On-device or cloud scoring, where available"
    ],
    "tip": "Listen again to any flagged word. Computer scoring can mishear young or accented readers, so treat a flag as a prompt to check, not a verdict."
  },
  {
    "id": "writing-scaffolds",
    "category": "assessment",
    "icon": "Quote",
    "color": "orange",
    "audience": "all",
    "title": "Writing Supports",
    "desc": "Sentence starters, paragraph frames and discussion prompts, with a rubric and AI feedback that names what works and what to improve.",
    "find": "sentence frames",
    "aliases": [
      "Sentence Frames",
      "Writing Scaffolds",
      "Sentence starters",
      "Rubric",
      "Glow and Grow",
      "Writing Help"
    ],
    "inputs": [
      "Your source or a word list",
      "The writing task"
    ],
    "steps": [
      "Writes frames for the task",
      "Builds a rubric or a self-checklist",
      "Gives glow and grow feedback on drafts"
    ],
    "outputs": [
      "Sentence starters and paragraph frames",
      "A rubric, or a checklist for students",
      "Feedback students can revise from"
    ],
    "options": [
      "Custom functions, such as agreeing and disagreeing",
      "Normal or Fit Table rubric view"
    ],
    "tip": "Paste each revised draft into the grader again, so each round of feedback leads to a better draft.",
    "rekeyed": [
      "steps_2",
      "outputs_2",
      "options_2",
      "tip"
    ]
  },
  {
    "id": "teacher-grading-dashboard",
    "category": "assessment",
    "icon": "ClipboardList",
    "color": "slate",
    "audience": "teacher",
    "title": "Teacher Grading Dashboard",
    "desc": "Import the work files students save to see a class overview, each student's results and safety flags, then export a spreadsheet.",
    "find": "dashboard",
    "aliases": [
      "Teacher Dashboard",
      "Gradebook",
      "Class Insights",
      "Student work"
    ],
    "inputs": [
      "Work files that students saved",
      "Your comments on each student's work"
    ],
    "steps": [
      "Combines the files into one class view",
      "Summarizes progress-monitoring data"
    ],
    "outputs": [
      "Student and class insight tabs",
      "A gradebook spreadsheet (CSV)"
    ],
    "options": [
      "Mark students as graded in bulk",
      "Clear the dashboard when you finish"
    ],
    "tip": "Ask students to save their work file at the end of class, then import all the files at once.",
    "rekeyed": [
      "inputs_2",
      "options_1"
    ]
  },
  {
    "id": "assessment-center",
    "category": "assessment",
    "icon": "Calculator",
    "color": "blue",
    "audience": "teacher",
    "title": "Assessment Center",
    "desc": "Screening batteries, curriculum-based measurement probes, RTI decision aids, intervention logs and progress charts for your students.",
    "find": "assessment center",
    "aliases": [
      "Class Analytics",
      "Student Analytics",
      "RTI",
      "Progress monitoring",
      "CBM"
    ],
    "inputs": [
      "Probe scores and screening results",
      "Intervention notes"
    ],
    "steps": [
      "Graphs progress over time",
      "Suggests RTI decisions for you to review"
    ],
    "outputs": [
      "Progress charts by student",
      "Class screening reports"
    ],
    "options": [
      "One student or the whole class",
      "Probes from Word Sounds and math fluency"
    ],
    "tip": "Treat a suggested tier as a starting point for your team's discussion, and check it against the other data you have."
  },
  {
    "id": "curriculum-audit",
    "category": "assessment",
    "icon": "ShieldCheck",
    "color": "slate",
    "audience": "teacher",
    "title": "Lesson Audit",
    "desc": "Check your lesson resources against your target standards and the UDL Guidelines, with depth-of-knowledge levels, gaps and suggestions.",
    "find": "",
    "aliases": [
      "Standard Audit",
      "Alignment report",
      "Standards check"
    ],
    "inputs": [
      "Your lesson resources",
      "Target standards, if you have them"
    ],
    "steps": [
      "Reviews content focus and cognitive demand",
      "Looks for gaps against the standards"
    ],
    "outputs": [
      "An audit report with the evidence found",
      "Gaps and suggestions to improve alignment"
    ],
    "options": [
      "Common Core, NGSS and state frameworks",
      "Find standards by topic with AI"
    ],
    "tip": "Run the audit after your quiz is ready, so it can check the depth of knowledge of your questions.",
    "rekeyed": [
      "inputs_2"
    ]
  },
  {
    "id": "symbol-studio",
    "category": "assessment",
    "icon": "ImageIcon",
    "color": "cyan",
    "audience": "teacher",
    "title": "Symbol Studio",
    "desc": "Make picture symbols for communication boards, visual schedules and social stories, from Mulberry symbols, photos or AI images.",
    "find": "symbol studio",
    "aliases": [
      "AAC",
      "Communication board",
      "Visual schedule",
      "Social story",
      "Symbol Quest",
      "Word Garden"
    ],
    "inputs": [
      "Words or a vocabulary list",
      "A student's profile"
    ],
    "steps": [
      "Finds or makes a picture for each word",
      "Lays out boards and schedules",
      "Tracks the words a student uses in Word Garden"
    ],
    "outputs": [
      "Communication boards and quick boards",
      "Visual schedules, social stories and books",
      "Symbol Quest games with five modes"
    ],
    "options": [
      "Mulberry symbols, Wikimedia photos or AI images",
      "Import Open Board Format boards with their credits"
    ],
    "tip": "AI-made symbols are not a validated symbol set. Review each one, or use Find validated symbol for hand-designed Mulberry symbols."
  },
  {
    "id": "behaviorlens",
    "category": "assessment",
    "icon": "Search",
    "color": "indigo",
    "audience": "teacher",
    "title": "BehaviorLens",
    "desc": "Collect ABC observations and behavior data for FBA and BIP work, with interval tracking, agreement checks and preference assessments.",
    "find": "behavior lens",
    "aliases": [
      "Behavior Lens",
      "FBA",
      "BIP",
      "ABC data",
      "Behavior data"
    ],
    "inputs": [
      "Typed observations or structured ABC entries",
      "Student and referral context"
    ],
    "steps": [
      "Quick-Fill turns notes into antecedent, behavior, consequence",
      "Charts frequency, intervals and scatterplots",
      "Checks agreement between two observers"
    ],
    "outputs": [
      "ABC logs and behavior charts",
      "Function hypotheses for your review",
      "Intervention plan templates"
    ],
    "options": [
      "Preference assessments, such as MSWO",
      "Send findings to Report Writer"
    ],
    "tip": "Use Quick-Fill to type what you saw in plain words, then check each structured entry before it goes into a plan."
  },
  {
    "id": "report-writer",
    "category": "assessment",
    "icon": "ClipboardList",
    "color": "violet",
    "audience": "teacher",
    "title": "Report Writer",
    "desc": "A 10-step guide for drafting psychoeducational reports from your data, with locked fact chunks and an accuracy dashboard you review.",
    "find": "report writer",
    "aliases": [
      "Psychoeducational report",
      "Evaluation report",
      "Psych report"
    ],
    "inputs": [
      "Background, observations and interviews",
      "Scores from 16 common instruments, or a custom one"
    ],
    "steps": [
      "Locks key facts as fact chunks for your review",
      "Drafts sections from those facts",
      "Checks scores and statements for accuracy"
    ],
    "outputs": [
      "An editable report draft",
      "An accuracy dashboard",
      "Export and save options"
    ],
    "options": [
      "Choose report sections",
      "Add Dynamic Assessment or BehaviorLens findings"
    ],
    "tip": "Review the fact chunks in step 5 carefully. The draft is written from them, so correcting a fact there corrects every section."
  },
  {
    "id": "dynamic-assessment",
    "category": "assessment",
    "icon": "Lightbulb",
    "color": "purple",
    "audience": "teacher",
    "title": "Dynamic Assessment",
    "desc": "Run test-teach-retest probes: a pretest, graduated prompts while teaching, a posttest and an optional transfer probe.",
    "find": "dynamic assessment",
    "aliases": [
      "Test-teach-retest",
      "Mediated assessment",
      "Modifiability"
    ],
    "inputs": [
      "Student nickname and context",
      "Domain and difficulty"
    ],
    "steps": [
      "Gives a pretest",
      "Teaches with graduated prompts",
      "Retests and estimates modifiability"
    ],
    "outputs": [
      "A modifiability score and level",
      "Draft IEP goals, accommodations and a family letter",
      "Findings to send to Report Writer"
    ],
    "options": [
      "Examiner-led or AI-mediated sessions",
      "Output language for each session",
      "A custom probe builder"
    ],
    "tip": "Treat drafted IEP goals and letters as a first draft. Edit them with what you know about the student before sharing."
  },
  {
    "id": "accessibility-lab",
    "category": "assessment",
    "icon": "ShieldCheck",
    "color": "teal",
    "audience": "teacher",
    "title": "Accessibility Lab",
    "desc": "See what students experience: preview as a student, take a keyboard-only tour, run a live accessibility audit and try disability simulations.",
    "find": "accessibility lab",
    "aliases": [
      "A11y Lab",
      "WCAG check",
      "Contrast checker",
      "Disability simulator"
    ],
    "inputs": [
      "Any AlloFlow view or resource",
      "A simulation to try"
    ],
    "steps": [
      "Audits the page against accessibility rules",
      "Explains each problem by its effect on students",
      "Previews screen-reader announcements"
    ],
    "outputs": [
      "An audit report",
      "Simulated color-vision and low-vision views, plus a spacing stress test"
    ],
    "options": [
      "Keyboard-only tour",
      "Choose which simulation to run"
    ],
    "tip": "Run the color-vision and low-vision simulations on a finished handout before you assign it.",
    "rekeyed": [
      "outputs_2"
    ]
  },
  {
    "id": "document-accessibility",
    "category": "assessment",
    "icon": "Download",
    "color": "green",
    "audience": "teacher",
    "title": "Document Accessibility",
    "desc": "Upload a PDF, Word or PowerPoint file to check and repair accessibility, then download a tagged PDF, accessible HTML and other formats.",
    "find": "fix a pdf",
    "aliases": [
      "PDF Accessibility",
      "Document Pipeline",
      "Remediation",
      "Tagged PDF",
      "Make Accessible"
    ],
    "inputs": [
      "A PDF, Word or PowerPoint file",
      "Several files at once, from Educator Tools"
    ],
    "steps": [
      "Checks headings, reading order, tables and alt text",
      "Repairs issues and checks the result again",
      "Adds searchable text to scanned pages"
    ],
    "outputs": [
      "Tagged PDF and accessible HTML",
      "Word, ePub and Braille-ready copies",
      "A score and the remaining issues"
    ],
    "options": [
      "Run Audit first, or Make Accessible",
      "Plain-language or translated copies"
    ],
    "tip": "Review the results summary and the exported file before sharing. Automated checks do not replace a keyboard and screen-reader review.",
    "rekeyed": [
      "inputs_2"
    ]
  },
  {
    "id": "educator-hub",
    "category": "platform",
    "icon": "Layers",
    "color": "slate",
    "audience": "teacher",
    "title": "Educator Tools",
    "desc": "The teacher home for planning, assessment, accessibility and leadership tools, with a search box, favorites and sections for your role.",
    "find": "educator hub",
    "aliases": [
      "Teacher hub",
      "Educator tools",
      "Whiteboard",
      "AlloSheet",
      "Research Suite",
      "Polls & Sign-ups",
      "Educator Hub"
    ],
    "inputs": [
      "Your role, so the right tools show",
      "A search word"
    ],
    "steps": [
      "Groups tools into five sections",
      "Opens each tool in one click"
    ],
    "outputs": [
      "Polls & Sign-ups to share by link or QR code",
      "A Whiteboard for diagrams and sketches",
      "Research Suite for running a named study"
    ],
    "options": [
      "Favorite the tools you use most",
      "AlloSheet pilot for exploring educator data"
    ],
    "tip": "Use the search box to find a tool by name or task, such as rubric or PDF.",
    "rekeyed": [
      "title"
    ]
  },
  {
    "id": "command-palette",
    "category": "platform",
    "icon": "Terminal",
    "color": "slate",
    "audience": "all",
    "title": "Command Palette",
    "desc": "Press Ctrl+K, or Cmd+K on a Mac, and type what you want to do. Many actions can also run by voice.",
    "find": "",
    "aliases": [
      "Ctrl+K",
      "Quick actions",
      "Voice control",
      "Hey Allo",
      "Search actions"
    ],
    "inputs": [
      "A few words, such as make a quiz",
      "Or your voice, with voice control on"
    ],
    "steps": [
      "Matches your words to app actions",
      "Shows the actions for your role",
      "Announces each action as it runs"
    ],
    "outputs": [
      "A tool opened or an action done",
      "Recent and frequent actions to reuse"
    ],
    "options": [
      "Favorite actions",
      "Hey Allo standby listening"
    ],
    "tip": "Students see their own actions first, such as read my directions, check my progress or ask my teacher for help."
  },
  {
    "id": "allobot",
    "category": "platform",
    "icon": "Sparkles",
    "color": "indigo",
    "audience": "all",
    "title": "AlloBot",
    "desc": "An assistant that shares tips as you work. With AI on, it answers questions, opens tools and plans whole lessons you can edit first.",
    "find": "allobot",
    "aliases": [
      "Help me build a lesson",
      "Lesson Blueprint",
      "UDL Guide",
      "Assistant",
      "Blueprint Mode"
    ],
    "inputs": [
      "A question or request, typed or spoken",
      "Your topic, grade and standards"
    ],
    "steps": [
      "Proposes a numbered lesson blueprint",
      "Lets you reorder, swap or remove steps",
      "Builds the resources and reports each one"
    ],
    "outputs": [
      "Answers and shortcuts to tools",
      "A lesson built from your approved plan",
      "Plans saved as templates"
    ],
    "options": [
      "Show or hide AlloBot",
      "Rebuild one step without redoing the pack"
    ],
    "tip": "Add or generate a source before you run a plan. Some steps need source material, or they may not generate.",
    "rekeyed": [
      "tip"
    ]
  },
  {
    "id": "live-sessions",
    "category": "platform",
    "icon": "Wifi",
    "color": "green",
    "audience": "teacher",
    "title": "Live Sessions",
    "desc": "Start a class code so students join from their own devices, then run live quizzes, polls, quick checks and games together.",
    "find": "live session",
    "aliases": [
      "Class session",
      "Live Quiz",
      "Democracy Mode",
      "Live poll",
      "Quick check",
      "Concept Pictionary"
    ],
    "inputs": [
      "A lesson with resources",
      "Student devices and the join code"
    ],
    "steps": [
      "Sends resources to student screens",
      "Collects answers and votes as they happen",
      "Sends different versions to different groups"
    ],
    "outputs": [
      "Live results on your screen",
      "Help signals from students"
    ],
    "options": [
      "Teacher-paced or student-paced",
      "Quick check, live poll or Concept Pictionary",
      "Group versions by language or level"
    ],
    "tip": "Run a quick check in the middle of a lesson. Students tap Confused, Okay or Ready, so you know when to slow down.",
    "rekeyed": [
      "tip"
    ]
  },
  {
    "id": "student-links",
    "category": "platform",
    "icon": "Cloud",
    "color": "blue",
    "audience": "teacher",
    "title": "Homework Links & QR",
    "desc": "Share a lesson as a homework link or QR code that students open on their own device. You choose how long it lasts.",
    "find": "share assignment",
    "aliases": [
      "Homework link",
      "Homework QR",
      "Student QR",
      "Learner link",
      "Assign"
    ],
    "inputs": [
      "Resources from your lesson",
      "Student directions and a due date"
    ],
    "steps": [
      "Packs the resources into a link",
      "Makes a QR code to print or project"
    ],
    "outputs": [
      "A homework link and QR code",
      "A student preview to test the link"
    ],
    "options": [
      "Link length, from 1 day to a school year",
      "Whether students may use their own AI"
    ],
    "tip": "Open the student preview before you share, and read the directions the way a learner would."
  },
  {
    "id": "packets",
    "category": "platform",
    "icon": "Download",
    "color": "amber",
    "audience": "teacher",
    "title": "Packets",
    "desc": "Practice files for Word Sounds, vocabulary, read-along and math that run without AI or accounts. Results can come back by QR code.",
    "find": "",
    "aliases": [
      "Quick Practice & Checks",
      "Read-Along Packet",
      "Vocabulary Packet",
      "Word Sounds Packet",
      "Offline packets"
    ],
    "inputs": [
      "Words from a glossary or Word Sounds",
      "A passage, for read-along"
    ],
    "steps": [
      "Packs the practice into one file",
      "Lets the student save a results file",
      "Adds up results across students"
    ],
    "outputs": [
      "A practice file or math check",
      "Results by file or QR code",
      "Printable word cards"
    ],
    "options": [
      "An optional computer voice, made on this device",
      "A picture for each word"
    ],
    "tip": "Send your glossary words straight to a Vocabulary Packet, then share the file. Each student saves a results file for you to add up."
  },
  {
    "id": "family-bridge",
    "category": "platform",
    "icon": "Users",
    "color": "rose",
    "audience": "teacher",
    "title": "Family Bridge",
    "desc": "Talk with multilingual families and students through face-to-face live translation, or send bilingual explanations to student devices.",
    "find": "",
    "aliases": [
      "Bridge Mode",
      "Live translation",
      "Interpreter",
      "Face-to-face translation"
    ],
    "inputs": [
      "Typed or spoken words",
      "The two languages"
    ],
    "steps": [
      "Translates each turn for both people",
      "Writes a bilingual explanation with a picture",
      "Reads both languages aloud"
    ],
    "outputs": [
      "A live two-language conversation",
      "A bilingual message on student devices",
      "A transcript you can download"
    ],
    "options": [
      "On-device translation for some language pairs",
      "Projection mode for the whole class",
      "Reading level of the message"
    ],
    "tip": "Conversations are not saved. When your language pair supports it, choose on-device translation so the translation stays on this device.",
    "rekeyed": [
      "tip"
    ]
  },
  {
    "id": "translate",
    "category": "platform",
    "icon": "Globe",
    "color": "teal",
    "audience": "all",
    "title": "Translate",
    "desc": "Translate generated materials for families and multilingual learners, and switch the app's own menus to another language.",
    "find": "translate",
    "aliases": [
      "Translation",
      "Interface language",
      "Change language",
      "App language"
    ],
    "inputs": [
      "A resource or a whole document",
      "A target language"
    ],
    "steps": [
      "Translates text into the chosen language",
      "Changes menus when you set the interface language"
    ],
    "outputs": [
      "Translated resources",
      "The app in your language"
    ],
    "options": [
      "Output language for new resources",
      "Interface language for menus"
    ],
    "tip": "Ask a fluent speaker to check translations for meaning and tone before you send them home."
  },
  {
    "id": "read-aloud-voices",
    "category": "platform",
    "icon": "Ear",
    "color": "blue",
    "audience": "all",
    "title": "Read Aloud & Voices",
    "desc": "Read This Page reads the screen aloud item by item, including image descriptions. Choose device voices, cloud voices or a downloadable on-device voice.",
    "find": "read this page",
    "aliases": [
      "Read This Page",
      "Voice settings",
      "Kokoro",
      "Text-to-speech",
      "On-device speech"
    ],
    "inputs": [
      "Any page or resource",
      "Your voice choice"
    ],
    "steps": [
      "Reads each section, with skip and repeat",
      "Describes images when you ask"
    ],
    "outputs": [
      "The page read aloud",
      "Voices that work on this device once downloaded"
    ],
    "options": [
      "Speak faster or slower",
      "Fast On-Device English: 10 compact voices (Heart Fast ~2.3 MB + 9 US/UK voices ~5.3 to 6.5 MB each, instant, saves cloud quota)",
      "Kokoro Full Pack: 27 on-device English voices (~88 MB one-time download)",
      "On-device speech recognition"
    ],
    "tip": "Start with Heart Fast (~2.3 MB) or any of the 9 fast US/UK voices (~5.3 to 6.5 MB each) for instant offline English speech without using cloud quota, or download the full 27-voice Kokoro pack (~88 MB). Downloads are off in Student Mode."
  },
  {
    "id": "display-settings",
    "category": "platform",
    "icon": "Filter",
    "color": "violet",
    "audience": "all",
    "title": "Reading & Display",
    "desc": "Make the screen easier to read with text size, spacing, dyslexia-friendly fonts, themes, color overlays, a reading ruler and reduced motion.",
    "find": "text settings",
    "aliases": [
      "Accessibility settings",
      "Dyslexia font",
      "High contrast",
      "Color overlay",
      "Reading ruler",
      "Focus mode"
    ],
    "inputs": [
      "A reader's preferences",
      "Settings & more, in the header"
    ],
    "steps": [
      "Changes text, spacing and colors right away",
      "Hides the header and sidebar in Full-page reading"
    ],
    "outputs": [
      "Light, dark or high-contrast theme",
      "Larger, more widely spaced text"
    ],
    "options": [
      "Color overlay tints",
      "Reading ruler or Paragraph spotlight",
      "Animations off"
    ],
    "tip": "Show students where these settings are on the first day, so they can adjust the screen themselves."
  },
  {
    "id": "role-views",
    "category": "platform",
    "icon": "Users",
    "color": "emerald",
    "audience": "all",
    "title": "Teacher, Student, Parent Views",
    "desc": "AlloFlow adapts to who is using it: a teacher, student, parent or independent learner. Teachers can preview Student view at any time.",
    "find": "return to start",
    "aliases": [
      "Student View",
      "Parent Mode",
      "Independent learner",
      "Role",
      "Family Dashboard"
    ],
    "inputs": [
      "Your role, chosen at the start",
      "The Student view button"
    ],
    "steps": [
      "Shows the tools that fit each role",
      "Hides teacher settings and grading in Student view"
    ],
    "outputs": [
      "Study guides for students and family guides for parents",
      "A Family Dashboard for parents"
    ],
    "options": [
      "Switch to Student view and back",
      "Return to Start to choose another role"
    ],
    "tip": "Check each lesson in Student view before you share it. It shows what students will see."
  },
  {
    "id": "document-builder-export",
    "category": "platform",
    "icon": "Download",
    "color": "indigo",
    "audience": "teacher",
    "title": "Document Builder & Export",
    "desc": "Combine resources into one document, check accessibility and translations, then print or download HTML, PowerPoint, worksheets, LMS packages or Braille.",
    "find": "export",
    "aliases": [
      "Export Suite",
      "Document Hub",
      "Document Builder",
      "Download As",
      "Canvas QTI",
      "Braille",
      "LMS package"
    ],
    "inputs": [
      "Resources from your lesson",
      "A style or theme"
    ],
    "steps": [
      "Previews each format before download",
      "Turns answer boxes into lines for paper copies"
    ],
    "outputs": [
      "Print or PDF, interactive HTML, worksheets and PowerPoint",
      "Canvas quiz (QTI) and LMS (IMS) packages",
      "Electronic Braille (.brf)"
    ],
    "options": [
      "Choose which resources to include",
      "Student copy, or teacher copy with answer keys"
    ],
    "tip": "Choose HTML for students on devices. Highlighting, notes, drawing and typed answers all work inside the file."
  },
  {
    "id": "universal-settings",
    "category": "platform",
    "icon": "Filter",
    "color": "slate",
    "audience": "teacher",
    "title": "Universal Settings",
    "desc": "Set grade level and language once for every tool, and save a group's settings as a student profile to reuse later.",
    "find": "grade level",
    "aliases": [
      "Student Profiles",
      "Class settings",
      "Grade level",
      "Output language"
    ],
    "inputs": [
      "Grade, from Kindergarten to Graduate Level",
      "Output language and student interests"
    ],
    "steps": [
      "Applies settings to new resources",
      "Saves profiles with grade, language, interests, DOK and standards"
    ],
    "outputs": [
      "Matching settings across your resources",
      "Reusable group profiles"
    ],
    "options": [
      "Import or export profiles as a file",
      "Extra translation languages"
    ],
    "tip": "Set these before you generate. Resources you already made keep the settings they were built with."
  },
  {
    "id": "ai-settings",
    "category": "platform",
    "icon": "Cloud",
    "color": "cyan",
    "audience": "teacher",
    "title": "AI Settings",
    "desc": "Choose how AlloFlow uses AI, or keep it off. Many tools still work without AI, and you decide whether students may use it.",
    "find": "ai settings",
    "aliases": [
      "API key",
      "AI backend",
      "Gemini Canvas",
      "Student AI off",
      "Project settings"
    ],
    "inputs": [
      "Your AI setup, such as Gemini Canvas",
      "Project settings for students"
    ],
    "steps": [
      "Connects the AI service you choose",
      "Turns student AI on or off"
    ],
    "outputs": [
      "AI tools ready to use",
      "A clear status when no AI is connected"
    ],
    "options": [
      "Use AlloFlow inside Gemini Canvas",
      "Add your own AI key",
      "Allow or block AI for students"
    ],
    "tip": "No AI connected? You can still add text, read in the Reading Library, make glossaries with the built-in dictionary, and share Packets."
  },
  {
    "id": "community-catalog",
    "category": "platform",
    "icon": "Users",
    "color": "emerald",
    "audience": "teacher",
    "title": "Community Catalog",
    "desc": "Browse openly licensed lesson packs from other teachers, import one to adapt, or submit your own for community review.",
    "find": "community catalog",
    "aliases": [
      "Shared lessons",
      "Lesson packs",
      "Catalog"
    ],
    "inputs": [
      "A topic to browse",
      "A pack of your own to submit"
    ],
    "steps": [
      "Shows reviewed, openly licensed packs",
      "Imports a pack into your workspace"
    ],
    "outputs": [
      "Lesson packs ready to adapt",
      "A submission sent for review"
    ],
    "options": [
      "Import, then re-level or translate",
      "Submit for review before it is shared"
    ],
    "tip": "Import a pack as a starting point, then re-level and translate it for your class."
  },
  {
    "id": "professional-development",
    "category": "platform",
    "icon": "BookOpen",
    "color": "violet",
    "audience": "teacher",
    "title": "Professional Development",
    "desc": "Ten short, self-paced modules in three learning paths on UDL, evidence-based teaching and responsive communication. Most end with a knowledge check.",
    "find": "",
    "aliases": [
      "PD",
      "Teacher learning",
      "Modules",
      "Learning paths"
    ],
    "inputs": [
      "A module or learning path",
      "Your answers to the knowledge check"
    ],
    "steps": [
      "Teaches one practice per module",
      "Marks the module complete when you pass the check",
      "Includes role-play and scenario practice in some modules"
    ],
    "outputs": [
      "A downloadable completion record",
      "Practice you can repeat"
    ],
    "options": [
      "Evidence-Based Teaching Essentials, UDL Foundations or Responsive Communication",
      "Go at your own pace"
    ],
    "tip": "The completion record is self-paced, not an accredited credential. Check with your district before counting it for hours.",
    "rekeyed": [
      "desc",
      "steps_2",
      "steps_3",
      "options_1"
    ]
  },
  {
    "id": "leadership-hub",
    "category": "platform",
    "icon": "ShieldCheck",
    "color": "slate",
    "audience": "teacher",
    "title": "Leadership Hub",
    "desc": "Tools for principals, coaches and student-services leaders: UDL walkthroughs, MTSS triage, disproportionality patterns, special education timelines and meeting notes.",
    "find": "leadership hub",
    "aliases": [
      "Admin tools",
      "Principal tools",
      "MTSS",
      "Walkthrough",
      "School Rewards & Store",
      "Family Announcements"
    ],
    "inputs": [
      "Aggregate or de-identified school data",
      "Walkthrough observations"
    ],
    "steps": [
      "Saves data in this browser unless you back it up",
      "Organizes walkthroughs, triage and timelines"
    ],
    "outputs": [
      "Walkthrough and triage summaries",
      "Family announcements and meeting documentation"
    ],
    "options": [
      "School Rewards & Store with a school-owned ledger",
      "Back up the hub to a file"
    ],
    "tip": "Use aggregate or de-identified data. The reports describe patterns, so review them with your team before acting.",
    "rekeyed": [
      "steps_1"
    ]
  },
  {
    "id": "communications-studio",
    "category": "platform",
    "icon": "Quote",
    "color": "pink",
    "audience": "teacher",
    "title": "Communications Studio",
    "desc": "Draft family updates, report-card comments, recommendation letters and replies to families from your own notes. It never sends anything.",
    "find": "",
    "aliases": [
      "Family updates",
      "Report card comments",
      "Recommendation letters",
      "Parent letters"
    ],
    "inputs": [
      "Your notes about the student or class",
      "Codenames instead of real names"
    ],
    "steps": [
      "Drafts only from the notes you enter",
      "Flags names that look real",
      "Checks for plain language"
    ],
    "outputs": [
      "Drafts to copy, print or save to your Drive",
      "Comments for a whole class at once"
    ],
    "options": [
      "Optional translation for families",
      "Plain-language check"
    ],
    "tip": "Draft with codenames, then add real names only in the final copy you send yourself."
  }
];
/* FEATURE_GUIDE_DATA_END */

function featureGuideKey(id) {
  return 'about.fg.' + String(id || '').replace(/[^A-Za-z0-9]+/g, '_');
}

// The entry in the reader's language. {stemCount} / {selCount} in a string are
// filled from the live Atlas totals. A field listed in item.rekeyed (e.g. 'desc',
// 'steps_2') was corrected, so it reads <field>_v2 and old translations of the
// wrong text fall back to English instead of showing.
function featureGuideFieldKey(item, field) {
  return Array.isArray(item.rekeyed) && item.rekeyed.includes(field) ? field + '_v2' : field;
}
function localizeFeatureGuideItem(item, t, counts) {
  const base = featureGuideKey(item.id);
  const text = (field, english) => fmtInfo((typeof t === 'function' && t(base + '.' + featureGuideFieldKey(item, field))) || english, counts);
  const list = (field) => (item[field] || []).map((english, i) => text(field + '_' + (i + 1), english));
  return {
    ...item,
    englishTitle: item.title,
    title: text('title', item.title),
    desc: text('desc', item.desc),
    inputs: list('inputs'),
    steps: list('steps'),
    outputs: list('outputs'),
    options: list('options'),
    tip: item.tip ? text('tip', item.tip) : '',
  };
}
