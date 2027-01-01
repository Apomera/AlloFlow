function ensureSentenceFramesPolishCss() {
  if (typeof document === 'undefined' || !document.head) return;
  var cssText = [
    `
    [data-scaffolds-learner] { container: writing / inline-size; min-inline-size:0; }
    [data-scaffolds-draft-toggle], [data-scaffolds-stop], [data-scaffolds-step] { display:none; }
    [data-scaffolds-learner] [data-scaffolds-draft-actions] { min-width:0; margin-inline: auto 0; }
    [data-scaffolds-learner] [data-scaffolds-progress] { min-width:0; overflow-wrap:anywhere; }
    [data-scaffolds-review] { min-width:0; overflow-wrap:anywhere; scroll-margin-block:1rem; }
    [data-scaffolds-review] button, [data-scaffolds-review-link] { min-height:44px; max-width:100%; white-space:normal; overflow-wrap:anywhere; }
    [data-scaffolds-review] :focus-visible, [data-scaffolds-review-link]:focus-visible { outline:3px solid var(--allo-rt-focus,#4338ca); outline-offset:2px; }
    [data-scaffolds-tools] { max-inline-size:100%; flex-wrap:wrap; }
    [data-scaffolds-question] > div:first-child { flex:1 1 min(100%, 15rem); }
    [data-scaffolds-tools] :is(button, [data-scaffolds-dictate-wrap]) { max-inline-size:100%; min-inline-size:0; white-space:normal; overflow-wrap:anywhere; }
    [data-scaffolds-tools] [data-allo-dictation-btn] { min-height:44px; white-space:normal; }
    [data-scaffolds-learner] [data-help-key="scaffolds_item"]:focus-within {
      border-color:var(--allo-rt-link,#4338ca);
    }
    [data-scaffolds-learner] [data-scaffolds-tools]:not(:empty) {
      display:flex; align-items:stretch; gap:.375rem; padding:.25rem;
      border-radius:.875rem; background:var(--allo-rt-surface-muted,#f1f5f9);
    }
    [data-scaffolds-learner] [data-scaffolds-tools] :is([data-scaffolds-picture],[data-scaffolds-listen-frame],[data-allo-dictation-btn]) {
      min-height:44px; justify-content:center; text-align:center; line-height:1.35;
      border-radius:.625rem; font-size:.875rem; font-weight:600;
    }
    [data-scaffolds-learner] [data-scaffolds-tools] :focus-visible {
      outline:3px solid var(--allo-rt-focus,#4338ca); outline-offset:1px;
    }
    [data-scaffolds-learner] [data-scaffolds-tools] svg { flex:none; }
    [data-scaffolds-learner] [data-scaffolds-tools] [data-scaffolds-dictate-wrap] { opacity:1; }
    [data-scaffolds-learner] [data-writing-key] { scroll-margin-block:1rem; line-height:1.55; }
    /* A permission notice is a second line, not a competing column. */
    [data-scaffolds-learner] [data-scaffolds-dictate-wrap] > span {
      display:flex; flex-wrap:wrap; max-width:100%; gap:.375rem;
    }
    [data-scaffolds-learner] [data-scaffolds-dictate-wrap] [role="status"] {
      flex-basis:100%; overflow-wrap:anywhere; font-size:.875rem;
    }
    [data-scaffolds-learner] :is([data-scaffolds-listen-translation],[data-scaffolds-listen-frame]) { min-width:44px; min-height:44px; }
    @container writing (max-width:52rem) {
      [data-scaffolds-learner] [data-help-key="scaffolds_goal_panel"] { gap:.5rem; padding:.5rem .6rem; margin-block-end:.75rem; }
      [data-scaffolds-learner][data-sentence-frames-view] [data-help-key="scaffolds_goal_panel"] + * { margin-top:.75rem; }
      [data-scaffolds-learner] [data-scaffolds-draft-toggle],
      [data-scaffolds-learner] [data-scaffolds-stop] { display:inline-flex; min-height:44px; align-items:center; justify-content:center; gap:.65rem; }
      [data-scaffolds-learner] [data-scaffolds-draft-toggle]::after { content:""; width:.45rem; height:.45rem; border:solid currentColor; border-width:0 2px 2px 0; transform:rotate(45deg); margin-top:-.24rem; flex:none; }
      [data-scaffolds-learner] [data-scaffolds-draft-toggle][aria-expanded="true"]::after { transform:rotate(225deg); margin-top:.2rem; }
      [data-scaffolds-learner] [data-scaffolds-draft-actions] { flex:1 1 100%; gap:.5rem; margin:0; }
      [data-scaffolds-learner] [data-scaffolds-draft-actions="closed"]:not(:focus-within) { display:none; }
      [data-scaffolds-learner] :is(button, [data-scaffolds-progress] > span) { max-width:100%; white-space:normal; overflow-wrap:anywhere; }
      [data-scaffolds-learner] [data-help-key="scaffolds_item"] { padding:.8rem .85rem; border-block-start:3px solid var(--allo-rt-link,#5347d1); box-shadow:none; }
      [data-scaffolds-learner] [data-scaffolds-row] { display:block; }
      [data-scaffolds-learner] [data-scaffolds-number] { display:none; }
      [data-scaffolds-learner] [data-scaffolds-step] { display:block; margin-bottom:.25rem; }
      [data-scaffolds-learner] [data-scaffolds-question] { flex-direction:column; gap:.65rem; }
      [data-scaffolds-learner] [data-scaffolds-question] > div:first-child { flex:auto; width:100%; }
      [data-scaffolds-learner] [data-scaffolds-question] p[id] { font-family:inherit; font-size:1.125rem; font-weight:600; line-height:1.5; padding-inline:.15rem; overflow-wrap:anywhere; }
      [data-scaffolds-learner] [data-scaffolds-tools] { width:100%; }
      [data-scaffolds-learner] [data-scaffolds-tools]:empty { display:none; }
      [data-scaffolds-learner] [data-scaffolds-tools] > * { flex:1 1 auto; justify-content:center; font-size:.875rem; opacity:1; }
      [data-scaffolds-learner] [data-allo-dictation-btn] { width:100%; justify-content:center; padding-inline:.35rem; border:1px solid var(--allo-rt-border,#dbe1ec); border-radius:.5rem; }
      [data-scaffolds-learner] [data-scaffolds-tools] > :only-child { flex-grow:0; }
      [data-scaffolds-learner] [data-help-key="scaffolds_student_input"] { font-size:max(16px, 1rem); line-height:1.5; margin-block-start:.5rem; scroll-margin-block:12px; }
    }
    @container writing (max-width:19rem) {
      [data-scaffolds-learner] [data-help-key="scaffolds_item"] { padding:.6rem; }
      [data-scaffolds-learner] [data-help-key="scaffolds_goal_panel"] { padding:.35rem; }
    }
    @media (forced-colors:active) {
      [data-scaffolds-learner] [data-help-key="scaffolds_item"] { border-color:CanvasText; }
    }
    `,
    '[data-sentence-frames-view="true"] button,[data-sentence-frames-view="true"] input,[data-sentence-frames-view="true"] select,[data-sentence-frames-view="true"] textarea{touch-action:manipulation;box-sizing:border-box}',
    '[data-sentence-frames-view="true"] button:focus-visible,[data-sentence-frames-view="true"] input:focus-visible,[data-sentence-frames-view="true"] select:focus-visible,[data-sentence-frames-view="true"] textarea:focus-visible,[data-sentence-frames-view="true"] [role="region"]:focus-visible{outline:3px solid #be123c;outline-offset:2px}',
    ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) :focus-visible{outline:3px solid #fbbf24!important;outline-offset:2px}',
    ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) :focus-visible{outline:3px solid #ffff00!important;outline-offset:2px}',
    '@media (forced-colors:active){[data-sentence-frames-view="true"] :focus-visible{outline:3px solid Highlight!important;outline-offset:2px}[data-sentence-frames-view="true"] button,[data-sentence-frames-view="true"] input,[data-sentence-frames-view="true"] select,[data-sentence-frames-view="true"] textarea{border:1px solid ButtonText}}',
    '@media (prefers-reduced-motion:reduce){[data-sentence-frames-view="true"] *,[data-sentence-frames-view="true"] *::before,[data-sentence-frames-view="true"] *::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important}}',
    /* Wave 24A: Screen-only Reading Theme, Dark, and High Contrast parity for Sentence Frames */
    '@media screen {',
    '  /* Tinted & Dim Reading Themes */',
    '  :where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-sentence-frames-view="true"][data-sentence-frames-view="true"] { color: var(--allo-rt-fg, #432714) !important; }',
    '  :where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:is([role="status"]) { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-sentence-frames-view="true"][data-sentence-frames-view="true"] :where([data-help-key="scaffolds_goal_panel"], [data-scaffolds-evidence-chip], [data-scaffold-word-bank], [data-help-key="scaffolds_item"], [data-help-key="scaffolds_paragraph_frame"], [data-scaffolds-rubric-box], [data-scaffolds-grader], [data-scaffolds-grader-card], [data-scaffolds-glow], [data-scaffolds-grow], [data-scaffolds-verbatim-warning]) { background-image: none !important; background-color: var(--allo-rt-surface-raised, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-sentence-frames-view="true"][data-sentence-frames-view="true"] :where(h1, h2, h3, h4, p, span, div, li, strong, th, td, .rubric-container) { color: var(--allo-rt-fg, #432714) !important; }',
    '  :where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-sentence-frames-view="true"][data-sentence-frames-view="true"] :where(.text-slate-600) { color: var(--allo-rt-muted, #6f4d3a) !important; }',
    '  :where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-sentence-frames-view="true"][data-sentence-frames-view="true"] :where([data-scaffolds-progress] > span, [data-scaffolds-evidence-chip] .rounded-full, [data-scaffold-word-bank-count], [data-scaffold-word-bank] li > span, [data-scaffold-tier]:not([data-scaffold-tier="filter"]), [data-help-key="scaffolds_item"] .bg-rose-100, [data-scaffolds-grader-card] .bg-indigo-100) { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; border: 1px solid var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-sentence-frames-view="true"][data-sentence-frames-view="true"] :where(textarea, select, input:not([type=checkbox]):not([type=radio]):not([type=range])) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-sentence-frames-view="true"][data-sentence-frames-view="true"] [data-scaffolds-para-blank="true"] { background-color: var(--allo-rt-control, #fffaf5) !important; border: 0 !important; border-bottom: 2px solid var(--allo-rt-link, #1e4ed2) !important; color: var(--allo-rt-link, #1e4ed2) !important; }',
    '  :where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-sentence-frames-view="true"][data-sentence-frames-view="true"] button { background-image: none !important; background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-sentence-frames-view="true"][data-sentence-frames-view="true"] [data-scaffolds-dictate-wrap="true"] button { background-color: var(--allo-rt-control, #fffaf5) !important; border: 1px solid var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-sentence-frames-view="true"][data-sentence-frames-view="true"] button[data-word-bank-used="true"], :where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-sentence-frames-view="true"][data-sentence-frames-view="true"] :where([data-scaffolds-glow], [data-scaffolds-progress] .bg-emerald-50, [data-scaffolds-evidence-chip] .bg-emerald-100) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-ok, #126836) !important; color: var(--allo-rt-ok, #126836) !important; }',
    '  :where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-sentence-frames-view="true"][data-sentence-frames-view="true"] :where([data-scaffolds-crisis-notice], [data-scaffolds-grow]) { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; border-color: var(--allo-rt-err, #b21f24) !important; color: var(--allo-rt-err, #b21f24) !important; }',
    '  :where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-sentence-frames-view="true"][data-sentence-frames-view="true"] :where([data-scaffolds-glow] strong, [data-scaffolds-glow] p) { color: var(--allo-rt-ok, #126836) !important; }',
    '  :where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-sentence-frames-view="true"][data-sentence-frames-view="true"] :where([data-scaffolds-grow] strong, [data-scaffolds-grow] p) { color: var(--allo-rt-err, #b21f24) !important; }',
    '  :where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-sentence-frames-view="true"][data-sentence-frames-view="true"][data-sentence-frames-view="true"] button:is([data-help-key="scaffolds_grading"], [data-help-key="scaffolds_edit_toggle"][aria-pressed="true"], [data-tier-filter][aria-pressed="true"], [data-scaffolds-listen-draft][aria-pressed="true"], .bg-indigo-600):not(:disabled) { background-color: var(--allo-rt-link, #1e4ed2) !important; border-color: var(--allo-rt-link, #1e4ed2) !important; color: #ffffff !important; }',
    '  :where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-sentence-frames-view="true"][data-sentence-frames-view="true"][data-sentence-frames-view="true"] button[data-scaffolds-grade-another="true"] { background-color: transparent !important; border: 0 !important; color: var(--allo-rt-link, #1e4ed2) !important; }',
    '  :where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-sentence-frames-view="true"][data-sentence-frames-view="true"][data-sentence-frames-view="true"] button[data-scaffolds-retry-btn="true"] { background-color: transparent !important; border-color: var(--allo-rt-link, #1e4ed2) !important; color: var(--allo-rt-link, #1e4ed2) !important; }',
    '  :where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-sentence-frames-view="true"][data-sentence-frames-view="true"] button:disabled { border-style: dashed !important; opacity: 0.72 !important; }',
    '  /* Dark Mode & Dark Reading Theme */',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) { color-scheme: dark; color: #f8fafc !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)):is([role="status"]) { background-color: #1e293b !important; border-color: #475569 !important; color: #f8fafc !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) :where([data-help-key="scaffolds_goal_panel"], [data-scaffolds-evidence-chip], [data-scaffold-word-bank], [data-help-key="scaffolds_item"], [data-help-key="scaffolds_paragraph_frame"], [data-scaffolds-rubric-box], [data-scaffolds-grader], [data-scaffolds-grader-card]) { background-image: none !important; background-color: #1e293b !important; border-color: #475569 !important; color: #f8fafc !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) :where(h1, h2, h3, h4, p, div, li, strong, th, td, .rubric-container) { color: #f1f5f9 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) :where(.text-slate-600, .text-slate-700) { color: #cbd5e1 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) :where(.text-rose-800, .text-rose-900, .text-rose-700) { color: #fecdd3 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) :where(.text-amber-800, .text-amber-900) { color: #fde68a !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) :where(.text-indigo-800, .text-indigo-900, .text-indigo-700) { color: #c7d2fe !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) :where(.text-green-700, .text-green-800, .text-emerald-700, .text-emerald-800, .text-emerald-900) { color: #86efac !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) :where(.text-red-700) { color: #fecaca !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) :where([data-scaffolds-progress] > span, [data-scaffold-word-bank-count], [data-scaffold-word-bank] li > span, [data-help-key="scaffolds_item"] .bg-rose-100, [data-scaffolds-grader-card] .bg-indigo-100) { background-color: #0f172a !important; border: 1px solid #64748b !important; color: #f8fafc !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) [data-scaffold-tier="emerging"] { background-color: #0c4a6e !important; border-color: #38bdf8 !important; color: #e0f2fe !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) [data-scaffold-tier="expanding"] { background-color: #3b0764 !important; border-color: #c084fc !important; color: #f3e8ff !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) [data-scaffold-tier="bridging"] { background-color: #064e3b !important; border-color: #34d399 !important; color: #d1fae5 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) :where([data-scaffolds-progress] .bg-emerald-50, [data-scaffolds-evidence-chip] .bg-emerald-100, [data-scaffold-word-bank-count].bg-emerald-100, [data-scaffolds-glow]) { background-color: #064e3b !important; border-color: #34d399 !important; color: #d1fae5 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) :where([data-scaffolds-glow] strong, [data-scaffolds-glow] p) { color: #d1fae5 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) [data-scaffolds-grow] { background-color: #431407 !important; border-color: #fb923c !important; color: #ffedd5 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) :where([data-scaffolds-grow] strong, [data-scaffolds-grow] p) { color: #ffedd5 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) [data-scaffolds-crisis-notice] { background-color: #4c0519 !important; border-color: #fb7185 !important; color: #ffe4e6 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) [data-scaffolds-verbatim-warning] { background-color: #451a03 !important; border-color: #f59e0b !important; color: #fef3c7 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) :where(textarea, select, input:not([type=checkbox]):not([type=radio]):not([type=range])) { background-color: #0b1220 !important; border-color: #64748b !important; color: #f8fafc !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) :where(textarea, input)::placeholder { color: #94a3b8 !important; opacity: 1 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) [data-scaffolds-para-blank="true"] { background-color: #1e1b4b !important; border: 0 !important; border-bottom: 2px solid #a5b4fc !important; color: #e0e7ff !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) [data-scaffolds-para-blank="true"]::placeholder { color: #c7d2fe !important; opacity: 1 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) button { background-color: #0f172a !important; border: 1px solid #64748b !important; color: #f8fafc !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) [data-scaffolds-dictate-wrap="true"] button { background-color: #0f172a !important; border: 1px solid #64748b !important; color: #f8fafc !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) button[data-word-bank-used="true"] { background-color: #064e3b !important; border-color: #34d399 !important; color: #d1fae5 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) button[data-word-bank-used="true"] span { color: #86efac !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) button:is([data-help-key="scaffolds_grading"], [data-help-key="scaffolds_edit_toggle"][aria-pressed="true"], [data-tier-filter][aria-pressed="true"], .bg-indigo-600):not(:disabled) { background-color: #4338ca !important; border-color: #a5b4fc !important; color: #ffffff !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) button[data-scaffolds-listen-draft][aria-pressed="true"] { background-color: #881337 !important; border-color: #fda4af !important; color: #ffe4e6 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) button[data-scaffolds-grade-another="true"] { background-color: transparent !important; border: 0 !important; color: #c7d2fe !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) button[data-scaffolds-retry-btn="true"] { background-color: transparent !important; border-color: #a5b4fc !important; color: #c7d2fe !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) button:disabled { background-color: #0f172a !important; border: 1px dashed #475569 !important; color: #94a3b8 !important; opacity: 1 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) button:disabled :where(span, div, svg) { color: #94a3b8 !important; stroke: #94a3b8 !important; }',
    '  /* High Contrast Mode & High Contrast Reading Theme */',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) { color-scheme: dark; color: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)):is([role="status"]) { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) :where([data-help-key="scaffolds_goal_panel"], [data-scaffolds-evidence-chip], [data-scaffold-word-bank], [data-help-key="scaffolds_item"], [data-help-key="scaffolds_paragraph_frame"], [data-scaffolds-rubric-box], [data-scaffolds-grader], [data-scaffolds-grader-card], [data-scaffolds-glow], [data-scaffolds-grow], [data-scaffolds-crisis-notice], [data-scaffolds-verbatim-warning]) { background-image: none !important; background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) :where(h1, h2, h3, h4, p, span, div, li, strong, th, td, .rubric-container) { color: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) :is(h1, h2, h3, h4) svg { color: #ffff00 !important; stroke: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) :where([data-scaffolds-progress] > span, [data-scaffolds-evidence-chip] .rounded-full, [data-scaffold-word-bank-count], [data-scaffold-word-bank] li > span, [data-scaffold-tier]:not([data-scaffold-tier="filter"]), [data-help-key="scaffolds_item"] .bg-rose-100, [data-scaffolds-grader-card] .bg-indigo-100) { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) :where(textarea, select, input:not([type=checkbox]):not([type=radio]):not([type=range])) { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) :where(textarea, input)::placeholder { color: #cbd5e1 !important; opacity: 1 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) [data-scaffolds-para-blank="true"] { background-color: #000000 !important; border: 0 !important; border-bottom: 3px solid #00ffff !important; color: #00ffff !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) button:not(:disabled) { background-image: none !important; background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) button:not(:disabled) :where(span, div, svg) { color: #ffff00 !important; stroke: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) [data-scaffolds-dictate-wrap="true"] button { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) button[data-word-bank-used="true"]:not(:disabled), :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) :where([data-scaffolds-glow], [data-scaffolds-progress] .bg-emerald-50, [data-scaffolds-evidence-chip] .bg-emerald-100) { background-color: #000000 !important; border: 2px solid #00ff00 !important; color: #00ff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) :where(button[data-word-bank-used="true"] span, [data-scaffolds-glow] strong, [data-scaffolds-glow] p, [data-scaffolds-glow] svg) { color: #00ff00 !important; stroke: #00ff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) :where([data-scaffolds-crisis-notice], [data-scaffolds-grow]) { background-color: #000000 !important; border: 2px solid #ff8080 !important; color: #ff8080 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) :where([data-scaffolds-grow] strong, [data-scaffolds-grow] p, [data-scaffolds-grow] svg) { color: #ff8080 !important; stroke: #ff8080 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) button:is([data-help-key="scaffolds_grading"], [data-help-key="scaffolds_edit_toggle"][aria-pressed="true"], [data-tier-filter][aria-pressed="true"], [data-scaffolds-listen-draft][aria-pressed="true"], .bg-indigo-600):not(:disabled) { background-color: #ffff00 !important; border: 2px solid #ffff00 !important; color: #000000 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) button:is([data-help-key="scaffolds_grading"], [data-help-key="scaffolds_edit_toggle"][aria-pressed="true"], [data-tier-filter][aria-pressed="true"], [data-scaffolds-listen-draft][aria-pressed="true"], .bg-indigo-600):not(:disabled) :where(span, div, strong, svg) { color: #000000 !important; stroke: #000000 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) button[data-scaffolds-grade-another="true"] { background-color: transparent !important; border: 0 !important; color: #00ffff !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) button[data-scaffolds-retry-btn="true"] { background-color: transparent !important; border: 2px solid #00ffff !important; color: #00ffff !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) button:disabled { background-color: #000000 !important; border: 2px dashed #94a3b8 !important; color: #cbd5e1 !important; opacity: 1 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-sentence-frames-view="true"][data-sentence-frames-view="true"][data-sentence-frames-view="true"]:not(:where(.allo-rt-light *)) button:disabled :is(span, div, svg) { color: #cbd5e1 !important; stroke: #cbd5e1 !important; }',
    '}'
  ].join('\n');
  var existing = document.getElementById('allo-sentence-frames-a11y-css');
  if (existing) {
    if (existing.textContent !== cssText) existing.textContent = cssText;
    return;
  }
  var st = document.createElement('style');
  st.id = 'allo-sentence-frames-a11y-css';
  st.textContent = cssText;
  document.head.appendChild(st);
}
ensureSentenceFramesPolishCss();

// Preserve split-index keys used by existing student projects and voice inputs.
// Numeric citations ([1], [2, 3]) and Markdown links ([text](url)) are not blanks.
const SCAFFOLD_BLANK_PATTERN = /(\[(?!\s*\d+(?:\s*[,;-]\s*\d+)*\s*\])[^\]\n]*\](?!\())/;
function scaffoldParagraphParts(text) {
  return String(text || '').split(SCAFFOLD_BLANK_PATTERN).map((part, index) => ({
    text: part, responseKey: index % 2 === 1 ? 'paragraph-' + index : null
  }));
}
function serializeScaffoldParagraph(text, responses, missing = '_____') {
  return scaffoldParagraphParts(text).map(part => part.responseKey
    ? (String((responses || {})[part.responseKey] || '').trim() || missing) : part.text).join('');
}
const _SCAFFOLD_NON_EFFORT_RE = /^(?:idk|i\s+don'?t\s+know|dunno|none|nothing|n\/?a|no\s+idea|not\s+sure|skip|pass|blank|whatever|stuff|things|yes|no|ok|okay|nope|nah|test(?:ing)?|blah+|(?:asdf)+|(?:qwerty)+|(?:zxcv)+|[?.!\s_-]+)+$/i;
const _SCAFFOLD_FILLER_TOKENS = new Set(['idk', 'dunno', 'none', 'nothing', 'na', 'yes', 'no', 'ok', 'okay', 'nope', 'nah', 'skip', 'pass', 'blank', 'whatever', 'stuff', 'things', 'blah', 'test', 'testing', 'asdf', 'qwerty', 'zxcv', 'the', 'a', 'an', 'is', 'it', 'to', 'of', 'and', 'or', 'in', 'on', 'for', 'so', 'that', 'this', 'because', 'since', 'therefore']);

function _scaffoldTokenize(str) {
  const raw = String(str == null ? '' : str).trim();
  if (!raw) return [];
  try {
    if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
      const seg = new Intl.Segmenter(undefined, { granularity: 'word' });
      const out = [];
      for (const part of seg.segment(raw)) {
        if (part && part.isWordLike) {
          const tok = String(part.segment || '').toLowerCase().replace(/^['’]+|['’]+$/g, '');
          if (tok) out.push(tok);
        }
      }
      if (out.length) return out;
    }
  } catch (_) {}
  try {
    return raw.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s'’]/gu, ' ').split(/\s+/).filter(Boolean);
  } catch (_) {
    return raw.toLowerCase().replace(/[^a-z0-9\u00C0-\u024F\s]/g, ' ').split(/\s+/).filter(Boolean);
  }
}

function _scaffoldIsNonEffort(rawText) {
  const s = String(rawText == null ? '' : rawText).trim();
  if (!s) return true;
  if (/^\d+(?:[.,:/-]\d+)*%?$/.test(s)) return false;
  if (/(.)\1{5,}/.test(s)) return true;
  if (_SCAFFOLD_NON_EFFORT_RE.test(s)) return true;
  if (/[^\u0000-\u024F\s\d.,!?;:'"()-]/.test(s)) {
    return _scaffoldTokenize(s).length === 0;
  }
  const words = _scaffoldTokenize(s);
  if (!words.length) return true;
  if (words.length <= 2 && words.every(w => w.length >= 6 && !/[aeiouy0-9\u00C0-\u024F]/.test(w))) return true;
  return false;
}

function _scaffoldDetectVerbatimCopy(studentText, sourceText) {
  const rawResp = String(studentText || '').trim();
  const rawSrc = String(sourceText || '').trim();
  if (!rawResp || !rawSrc) return { verbatimCopyWarning: false, overlapRatio: 0, maxConsecutive: 0 };
  const unquoted = rawResp
    .replace(/"[^"]{4,}"/g, ' ')
    .replace(/\u201C[^\u201D]{4,}\u201D/g, ' ')
    .trim();
  const tok = (t) => _scaffoldTokenize(t);
  const sWords = tok(unquoted);
  const srcWords = tok(rawSrc);
  if (sWords.length < 12 || srcWords.length < 12) return { verbatimCopyWarning: false, overlapRatio: 0, maxConsecutive: 0 };
  const SHINGLE = 5;
  const srcSet = Object.create(null);
  for (let i = 0; i <= srcWords.length - SHINGLE; i++) srcSet[srcWords.slice(i, i + SHINGLE).join(' ')] = true;
  const total = Math.max(1, sWords.length - SHINGLE + 1);
  let matched = 0;
  let curRun = 0;
  let maxRun = 0;
  for (let j = 0; j <= sWords.length - SHINGLE; j++) {
    if (srcSet[sWords.slice(j, j + SHINGLE).join(' ')]) {
      matched++;
      curRun++;
      if (curRun > maxRun) maxRun = curRun;
    } else {
      curRun = 0;
    }
  }
  const overlapRatio = matched / total;
  const maxConsecutive = maxRun > 0 ? (maxRun + SHINGLE - 1) : 0;
  return {
    verbatimCopyWarning: overlapRatio >= 0.65 || maxConsecutive >= 14,
    overlapRatio: Number(overlapRatio.toFixed(3)),
    maxConsecutive
  };
}

function isScaffoldParagraphComplete(text, responses) {
  const blanks = scaffoldParagraphParts(text).filter(part => part.responseKey);
  return blanks.length > 0 && blanks.every(part => {
    const val = String((responses || {})[part.responseKey] || '').trim();
    return Boolean(val) && !_scaffoldIsNonEffort(val);
  });
}

function scaffoldEscapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function scaffoldAuditDraft(data, responses, sourceText = '') {
  const safeData = data && typeof data === 'object' ? data : {};
  const resp = responses && typeof responses === 'object' ? responses : {};
  const evidenceRe = /\b(because|for example|for instance|such as|according to|the text|the passage|shows that|evidence|therefore|since|proves|demonstrates|connects? to|in conclusion)\b|["\u201c][^"\u201d]{8,200}["\u201d]|\[?(?:\u00b6|para(?:graph)?\.?\s*)\d+\]?/i;
  let totalCount = 0;
  let answeredCount = 0;
  let nonEffortCount = 0;
  let assembled = '';
  const entries = [];
  if (safeData.mode === 'paragraph' && typeof safeData.text === 'string') {
    const parts = scaffoldParagraphParts(safeData.text);
    const blanks = parts.filter(p => p.responseKey);
    totalCount = blanks.length;
    blanks.forEach((b, i) => {
      const val = String(resp[b.responseKey] || '').trim();
      const isNonEffort = Boolean(val) && _scaffoldIsNonEffort(val);
      if (val) {
        if (isNonEffort) nonEffortCount += 1;
        else answeredCount += 1;
      }
      entries.push({ prompt: `Blank ${i + 1} (${b.text.replace(/[\[\]]/g, '').trim() || 'fill-in'})`, response: val, isNonEffort });
    });
    assembled = serializeScaffoldParagraph(safeData.text, resp, '_____').trim();
  } else {
    const items = Array.isArray(safeData.items) ? safeData.items : [];
    items.forEach((item, idx) => {
      if (!item || typeof item.text !== 'string' || !item.text.trim()) return;
      if (item.isSelected === false || item.selected === false) return;
      totalCount += 1;
      const ans = String(resp[idx] || '').trim();
      const isNonEffort = Boolean(ans) && _scaffoldIsNonEffort(ans);
      if (ans) {
        if (isNonEffort) nonEffortCount += 1;
        else answeredCount += 1;
      }
      entries.push({ prompt: item.text.trim(), response: ans, tier: item.tier || '', isNonEffort });
    });
    assembled = entries
      .filter(e => e.response && !e.isNonEffort)
      .map(e => (e.prompt.includes('___') ? e.prompt.replace(/_{2,}/, () => e.response) : `${e.prompt} ${e.response}`))
      .join('\n\n');
  }
  const studentOnlyText = entries.filter(e => e.response && !e.isNonEffort).map(e => e.response).join(' ');
  const wordTokens = studentOnlyText ? _scaffoldTokenize(studentOnlyText) : [];
  const wordCount = wordTokens.length;
  const wordBank = (Array.isArray(safeData.wordBank) ? safeData.wordBank : []).filter(w => typeof w === 'string' && w.trim()).map(w => w.trim());
  const normStudentOnly = studentOnlyText.toLowerCase();
  const usedWordBank = wordBank.filter(w => {
    const needle = w.toLowerCase();
    if (!normStudentOnly || !needle) return false;
    if (/^[a-z0-9\s'-]+$/i.test(needle)) {
      const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      try { return new RegExp('(?:^|[^\\p{L}\\p{M}\\p{N}])' + escaped + '(?:$|[^\\p{L}\\p{M}\\p{N}])', 'iu').test(normStudentOnly); } catch (_) {
        return new RegExp('(?:^|[^a-z0-9])' + escaped + '(?:$|[^a-z0-9])', 'i').test(normStudentOnly);
      }
    }
    return normStudentOnly.indexOf(needle) !== -1;
  });
  const copyCheck = _scaffoldDetectVerbatimCopy(studentOnlyText, sourceText);
  const meaningfulTokens = new Set(
    wordTokens.filter(w => {
      const nonLatin = /[^\u0000-\u024F]/.test(w);
      return w.length >= (nonLatin ? 1 : 3) && !_SCAFFOLD_FILLER_TOKENS.has(w);
    })
  );
  const hasNonLatin = /[^\u0000-\u024F\s\d.,!?;:'"()-]/.test(studentOnlyText);
  const hasReasoningOrEvidence = Boolean(
    studentOnlyText
    && !copyCheck.verbatimCopyWarning
    && evidenceRe.test(studentOnlyText)
    && (hasNonLatin || (wordCount >= 6 && meaningfulTokens.size >= 3))
  );
  const capsApplied = [];
  if (nonEffortCount > 0) capsApplied.push('non_effort_cap');
  if (copyCheck.verbatimCopyWarning) capsApplied.push('verbatim_source_copy_cap');
  const masteryDraft = (resp.__masteryDraft && typeof resp.__masteryDraft === 'object') ? resp.__masteryDraft : null;
  return {
    totalCount,
    answeredCount,
    nonEffortCount,
    completionPct: totalCount > 0 ? Math.round((answeredCount / totalCount) * 100) : 0,
    wordCount,
    usedWordBank,
    usedWordBankCount: usedWordBank.length,
    totalWordBankCount: wordBank.length,
    hasReasoningOrEvidence,
    verbatimCopyWarning: copyCheck.verbatimCopyWarning,
    capsApplied,
    masteryDraft,
    assembled,
    entries
  };
}

function _scaffoldExportPalette(themeKey) {
  const palettes = {
    'default': {
      scheme: 'light', bg: '#ffffff', text: '#0f172a', h1: '#4c0519', h2: '#881337', h2Bar: '#e11d48',
      muted: '#475569', accent: '#be123c', border: '#cbd5e1', rowBorder: '#e2e8f0',
      cardBg: '#ffffff', overrideBg: '#ecfdf5', overrideBorder: '#059669',
      draftBg: '#f8fafc', draftBorder: '#e11d48',
      chipBg: '#ecfdf5', chipBorder: '#6ee7b7', chipText: '#065f46',
      promptText: '#334155', respBg: '#f8fafc'
    },
    warm: {
      scheme: 'light', bg: '#fdf6e7', text: '#241b12', h1: '#7f1d1d', h2: '#881337', h2Bar: '#be123c',
      muted: '#4b3b2c', accent: '#be123c', border: '#d4c3a3', rowBorder: '#d4c3a3',
      cardBg: '#fffaf0', overrideBg: '#eef6ee', overrideBorder: '#15803d',
      draftBg: '#f5ead6', draftBorder: '#be123c',
      chipBg: '#e2f4e7', chipBorder: '#86c89a', chipText: '#14532d',
      promptText: '#3d2e1e', respBg: '#f5ead6'
    },
    sepia: {
      scheme: 'light', bg: '#f5ecd9', text: '#2a2016', h1: '#7f1d1d', h2: '#881337', h2Bar: '#be123c',
      muted: '#4a3a28', accent: '#be123c', border: '#cab798', rowBorder: '#cab798',
      cardBg: '#faf3e3', overrideBg: '#e8f2e6', overrideBorder: '#166534',
      draftBg: '#ede0c7', draftBorder: '#be123c',
      chipBg: '#dfefe0', chipBorder: '#7ab88a', chipText: '#14532d',
      promptText: '#3d2f20', respBg: '#ede0c7'
    },
    blue: {
      scheme: 'light', bg: '#ebf4ff', text: '#0c1c30', h1: '#1e3a8a', h2: '#1e3a8a', h2Bar: '#1d4ed8',
      muted: '#334e6e', accent: '#1d4ed8', border: '#b3cdec', rowBorder: '#b3cdec',
      cardBg: '#f5f9ff', overrideBg: '#e4f7ef', overrideBorder: '#047857',
      draftBg: '#e1eefa', draftBorder: '#1d4ed8',
      chipBg: '#d8f3e5', chipBorder: '#74c69d', chipText: '#14532d',
      promptText: '#1e3a5f', respBg: '#e1eefa'
    },
    green: {
      scheme: 'light', bg: '#ebf6ee', text: '#0f2618', h1: '#14532d', h2: '#14532d', h2Bar: '#15803d',
      muted: '#31523d', accent: '#15803d', border: '#b2d4bc', rowBorder: '#b2d4bc',
      cardBg: '#f4fbf6', overrideBg: '#def3e5', overrideBorder: '#15803d',
      draftBg: '#e1f1e6', draftBorder: '#15803d',
      chipBg: '#d4f0dc', chipBorder: '#6ebe88', chipText: '#14532d',
      promptText: '#1c3d29', respBg: '#e1f1e6'
    },
    rose: {
      scheme: 'light', bg: '#fdf1f3', text: '#2b121a', h1: '#881337', h2: '#881337', h2Bar: '#be123c',
      muted: '#5e3040', accent: '#be123c', border: '#e5bcc6', rowBorder: '#e5bcc6',
      cardBg: '#fff7f8', overrideBg: '#e8f5ee', overrideBorder: '#15803d',
      draftBg: '#f7e5ea', draftBorder: '#be123c',
      chipBg: '#def3e6', chipBorder: '#7ac294', chipText: '#14532d',
      promptText: '#4c1125', respBg: '#f7e5ea'
    },
    dyslexia: {
      scheme: 'light', bg: '#faf6dc', text: '#1c1b12', h1: '#7f1d1d', h2: '#881337', h2Bar: '#be123c',
      muted: '#454229', accent: '#be123c', border: '#d2ca98', rowBorder: '#d2ca98',
      cardBg: '#fdfbe9', overrideBg: '#e7f4e8', overrideBorder: '#15803d',
      draftBg: '#f2ecc8', draftBorder: '#be123c',
      chipBg: '#dff2e1', chipBorder: '#78bf86', chipText: '#14532d',
      promptText: '#33301c', respBg: '#f2ecc8'
    },
    dim: {
      scheme: 'light', bg: '#cfd5dc', text: '#111827', h1: '#4c0519', h2: '#6b0f2a', h2Bar: '#9f1239',
      muted: '#26303d', accent: '#9f1239', border: '#8c96a4', rowBorder: '#8c96a4',
      cardBg: '#dce1e7', overrideBg: '#cde6d8', overrideBorder: '#14532d',
      draftBg: '#e4e8ed', draftBorder: '#9f1239',
      chipBg: '#cae6d5', chipBorder: '#5ca377', chipText: '#0f3d21',
      promptText: '#1f2937', respBg: '#e4e8ed'
    },
    dark: {
      scheme: 'dark', bg: '#0f172a', text: '#f1f5f9', h1: '#fecdd3', h2: '#fda4af', h2Bar: '#fb7185',
      muted: '#cbd5e1', accent: '#fb7185', border: '#334155', rowBorder: '#334155',
      cardBg: '#1e293b', overrideBg: '#064e3b', overrideBorder: '#34d399',
      draftBg: '#0f172a', draftBorder: '#fb7185',
      chipBg: '#064e3b', chipBorder: '#34d399', chipText: '#a7f3d0',
      promptText: '#e2e8f0', respBg: '#0f172a'
    },
    highContrast: {
      scheme: 'dark', bg: '#000000', text: '#ffffff', h1: '#ffff00', h2: '#ffff00', h2Bar: '#ffff00',
      muted: '#ffffff', accent: '#ffff00', border: '#ffffff', rowBorder: '#ffffff',
      cardBg: '#000000', overrideBg: '#000000', overrideBorder: '#ffff00',
      draftBg: '#000000', draftBorder: '#ffff00',
      chipBg: '#000000', chipBorder: '#00ff88', chipText: '#00ff88',
      promptText: '#ffffff', respBg: '#000000'
    }
  };
  const key = typeof themeKey === 'string' && Object.prototype.hasOwnProperty.call(palettes, themeKey) ? themeKey : 'default';
  return palettes[key];
}

function scaffoldBuildPortfolioHtml(opts) {
  const cfg = opts && typeof opts === 'object' ? opts : {};
  const audit = cfg.audit && typeof cfg.audit === 'object' ? cfg.audit : scaffoldAuditDraft(cfg.data, cfg.responses);
  const title = String(cfg.title || 'Writing Supports Portfolio');
  const studentName = String(cfg.studentName || '').trim();
  const teacherOverride = cfg.teacherOverride && typeof cfg.teacherOverride === 'object' ? cfg.teacherOverride : null;
  const gradingSession = cfg.gradingSession && typeof cfg.gradingSession === 'object' ? cfg.gradingSession : null;
  const p = _scaffoldExportPalette(cfg.readingTheme);
  const esc = scaffoldEscapeHtml;
  let exportedDate = '';
  try { exportedDate = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }); } catch (_) { exportedDate = ''; }

  const overrideGrade = [teacherOverride?.score, teacherOverride?.grade].find(value =>
    Number.isFinite(value) || (typeof value === 'string' && value.trim()));
  const overrideHtml = overrideGrade != null || teacherOverride?.note
    ? `<section class="card override-card"><h2>Teacher Grade Override</h2><p><strong>Final Grade:</strong> ${esc(overrideGrade ?? 'Reviewed')}${teacherOverride.note ? ' &mdash; ' + esc(teacherOverride.note) : ''}</p></section>`
    : '';
  const hasResponse = audit.answeredCount > 0 || audit.nonEffortCount > 0;
  const noResponse = esc(cfg.noResponseLabel || 'No response in this file');
  const wbHtml = hasResponse && audit.totalWordBankCount > 0
    ? `<p class="wb"><strong>Word Bank Used (${audit.usedWordBankCount}/${audit.totalWordBankCount}):</strong> ${audit.usedWordBank.length ? audit.usedWordBank.map(w => `<span class="chip">${esc(w)}</span>`).join(' ') : 'None yet'}</p>`
    : '';
  const itemsHtml = audit.entries.map((e, i) => `<div class="row"><div class="p"><strong>${i + 1}.</strong> ${esc(e.prompt)}</div><div class="r">${e.response ? esc(e.response) : '<em>(Not answered yet)</em>'}</div></div>`).join('');
  const draftScoreVal = gradingSession && gradingSession.feedback && typeof gradingSession.feedback.rawScore === 'number'
    ? gradingSession.feedback.rawScore
    : (gradingSession && typeof gradingSession.finalScore === 'number' ? gradingSession.finalScore : null);
  const draftCriteriaMet = Boolean(gradingSession && (
    gradingSession.status === 'supported_criteria_met'
    || gradingSession.status === 'mastery'
    || (gradingSession.feedback && gradingSession.feedback.meetsSupportedCriteria === true)
  ));
  const masteryHtml = hasResponse && gradingSession && gradingSession.feedback && typeof gradingSession.feedback === 'object'
    ? `<section class="card"><h2>Supported-Draft Coaching Summary</h2><p><strong>Progress:</strong> ${draftCriteriaMet ? 'Meets supported-draft criteria' : 'Revision in progress'} <span style="font-size:11px;color:${p.muted}">(completed with writing supports; independent mastery is assessed separately)</span></p>${typeof draftScoreVal === 'number' ? `<p><strong>Draft Score:</strong> ${esc(draftScoreVal)}/100</p>` : ''}${gradingSession.feedback.feedback?.strength ? `<p><strong>Strength:</strong> ${esc(gradingSession.feedback.feedback.strength)}</p>` : ''}${gradingSession.feedback.feedback?.improvement ? `<p><strong>Next Step:</strong> ${esc(gradingSession.feedback.feedback.improvement)}</p>` : ''}</section>`
    : '';

  const _sfRawLang = String(cfg.lang || cfg.language || (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || 'en').trim();
  const _sfLangMap = { english: 'en', spanish: 'es', french: 'fr', german: 'de', italian: 'it', portuguese: 'pt', arabic: 'ar', hebrew: 'he', persian: 'fa', farsi: 'fa', urdu: 'ur', pashto: 'ps', chinese: 'zh', 'chinese (simplified)': 'zh-Hans', 'chinese (traditional)': 'zh-Hant', vietnamese: 'vi', korean: 'ko', japanese: 'ja', russian: 'ru', ukrainian: 'uk', somali: 'so', 'haitian creole': 'ht', swahili: 'sw', tagalog: 'tl', hindi: 'hi' };
  const _sfLang = _sfLangMap[_sfRawLang.toLowerCase()] || (/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_sfRawLang) ? _sfRawLang : 'en');
  const _sfDir = (typeof document !== 'undefined' && document.documentElement && document.documentElement.dir === 'rtl') || /^(?:ar|he|iw|fa|ur|ps|sd|yi|ckb|dv)(?:$|[-_])/i.test(_sfLang) ? 'rtl' : 'ltr';
  return `<!DOCTYPE html><html lang="${esc(_sfLang)}" dir="${_sfDir}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; object-src 'none';"><meta name="referrer" content="no-referrer"><title>Writing Portfolio: ${esc(title)}</title><style>:root{color-scheme:${p.scheme};-webkit-print-color-adjust:exact;print-color-adjust:exact}@page{margin:14mm}body{font-family:system-ui,-apple-system,sans-serif;max-width:820px;margin:0 auto;padding:24px;color:${p.text};line-height:1.6;background:${p.bg}}header{border-bottom:3px solid ${p.accent};padding-bottom:12px;margin-bottom:18px}h1{font-size:21px;margin:0 0 6px;color:${p.h1}}h2{font-size:15px;margin:0 0 10px;color:${p.h2};border-inline-start:4px solid ${p.h2Bar};padding-inline-start:8px}.meta{display:flex;flex-wrap:wrap;gap:10px;font-size:12px;color:${p.muted}}.card{background:${p.cardBg};border:1px solid ${p.border};border-radius:10px;padding:14px 16px;margin-bottom:16px;page-break-inside:avoid}.override-card{background:${p.overrideBg};border:2px solid ${p.overrideBorder}}.draft{white-space:pre-wrap;font-family:Georgia,serif;font-size:14px;line-height:1.75;background:${p.draftBg};border-inline-start:3px solid ${p.draftBorder};padding:12px;border-radius:6px;color:${p.text}}.wb{font-size:12px;margin:10px 0 0}.chip{display:inline-block;background:${p.chipBg};border:1px solid ${p.chipBorder};color:${p.chipText};font-weight:700;padding:1px 8px;border-radius:999px;margin:2px}.row{border-top:1px solid ${p.rowBorder};padding-top:10px;margin-top:10px}.row:first-child{border-top:none;padding-top:0;margin-top:0}.p{font-size:13px;color:${p.promptText};margin-bottom:4px}.r{white-space:pre-wrap;font-size:13px;background:${p.respBg};padding:8px 10px;border-radius:6px;color:${p.text}}footer{margin-top:18px;padding-top:8px;border-top:1px solid ${p.rowBorder};font-size:11px;color:${p.muted};text-align:center}@media print{:root{color-scheme:light}body{padding:0.4in;font-size:11px;background:#ffffff!important;color:#0f172a!important}header{border-bottom-color:#be123c!important}h1{color:#4c0519!important}h2{color:#881337!important;border-inline-start-color:#e11d48!important}.meta,footer{color:#475569!important}.card{background:#ffffff!important;border-color:#cbd5e1!important;color:#0f172a!important}.override-card{background:#ecfdf5!important;border-color:#059669!important}.draft{background:#f8fafc!important;border-inline-start-color:#e11d48!important;color:#0f172a!important}.chip{background:#ecfdf5!important;border-color:#6ee7b7!important;color:#065f46!important}.p{color:#334155!important}.r{background:#f8fafc!important;color:#0f172a!important}}</style></head><body><header><h1>&#9997;&#65039; ${esc(title)}</h1><div class="meta">${studentName ? `<span><strong>Student:</strong> ${esc(studentName)}</span>` : ''}<span><strong>Exported:</strong> ${esc(exportedDate)}</span>${hasResponse ? `<span><strong>Completed:</strong> ${audit.answeredCount}/${audit.totalCount} (${audit.completionPct}%)</span><span><strong>Student Words:</strong> ${audit.wordCount}</span><span>${audit.hasReasoningOrEvidence ? '&#10003; Includes Evidence / Reasoning' : 'Tip: Add reasoning or text evidence'}</span>` : `<span>${noResponse}</span>`}<span><strong>UDL Policy:</strong> 0% spelling/mechanics penalty</span></div></header><main>${overrideHtml}<section class="card"><h2>Assembled Student Draft</h2><div class="draft">${hasResponse ? (audit.assembled ? esc(audit.assembled) : '(No responses written yet.)') : noResponse}</div>${wbHtml}</section>${masteryHtml}<section class="card"><h2>Prompt-by-Prompt Responses</h2>${itemsHtml || '<p>No prompts available.</p>'}</section></main><footer>Generated by AlloFlow Writing Supports &bull; Offline-safe CSP Export &bull; ${esc(exportedDate)}</footer></body></html>`;
}

function _scaffoldTranslationTarget(artifact) {
  const api = typeof window !== 'undefined' ? window.AlloModules?.TextPipelineHelpers : null;
  if (typeof api?.getArtifactTranslationTarget === 'function') return api.getArtifactTranslationTarget(artifact);
  return [artifact?.config?.translationPolicy?.target, artifact?.translationPolicy?.target, artifact?.translationTarget, artifact?.config?.translationTarget, artifact?.config?.attachedTranslationTarget].find(value => typeof value === 'string' && value.trim()) || 'English';
}
function _scaffoldTranslationAttributes(artifact) {
  const api = typeof window !== 'undefined' ? window.AlloModules?.TextPipelineHelpers : null;
  if (typeof api?.getArtifactTranslationTextAttributes === 'function') return api.getArtifactTranslationTextAttributes(artifact);
  const target = _scaffoldTranslationTarget(artifact);
  const helpers = typeof window !== 'undefined' ? window.AlloModules?.ModuleScopeExtras : null;
  const lang = helpers?.getSpeechLangCode?.(target) || (typeof window !== 'undefined' ? window.AlloFlowLang?.bcp47Full?.(target) : null) || (/^[a-z]{2,3}(?:-[a-z0-9]+)*$/i.test(target) ? target : target === 'English' ? 'en' : 'und');
  return { lang, dir: helpers?.getContentDirection?.(target) || 'auto', style: { textAlign: 'start' } };
}
function _scaffoldHasTranslations(data) {
  if (!data || typeof data !== 'object') return false;
  if (typeof data.text_en === 'string' && data.text_en.trim()) return true;
  return Array.isArray(data.items) && data.items.some(item => item && typeof item.text_en === 'string' && item.text_en.trim());
}

// Evidence opens beside the actual response. Never replace a selection or
// infer a target from an input that a tier change has removed.
function WritingEvidence({ evidence, label, targetKey, targetName, value, change, active, draft, announce }) {
  const [open, setOpen] = React.useState(false);
  const [undo, setUndo] = React.useState(null);
  const [problem, setProblem] = React.useState(false);
  const trigger = React.useRef(null);
  const id = React.useId();
  const currentUndo = undo && undo.key === targetKey && undo.after === value;
  React.useEffect(() => {
    if (undo && !currentUndo) setUndo(null);
  }, [undo, currentUndo]);
  const Shelf = evidence.Shelf;
  if (!Shelf || (!evidence.cards.length && !currentUndo)) return null;
  const field = () => {
    const root = trigger.current?.closest('[data-scaffolds-learner]');
    if (!root) return null;
    if (draft) return root.querySelector('[data-help-key="mastery_draft_input"]');
    return Array.from(root.querySelectorAll('[data-writing-key]')).find(el => el.dataset.writingKey === String(targetKey));
  };
  const write = (el, text, caret) => {
    if (!el || el.readOnly || el.disabled || el.value !== value || (el.maxLength >= 0 && text.length > el.maxLength)) {
      setProblem(true);
      return false;
    }
    change(text);
    setOpen(false);
    setProblem(false);
    // Focus in the initiating gesture, then set the caret after React's update.
    el.focus();
    window.requestAnimationFrame(() => {
      if (!el.isConnected || document.activeElement !== el || el.value !== text) return;
      el.setSelectionRange(caret, caret);
      if (typeof el.scrollIntoView === 'function') el.scrollIntoView({ block:'nearest', inline:'nearest' });
    });
    return true;
  };
  function insert(card) {
    const el = field();
    const end = el && (draft || active.current?.el === el) && Number.isInteger(el.selectionEnd) ? el.selectionEnd : value.length;
    const before = value.slice(0, end), after = value.slice(end);
    const text = card.kind === 'simplified' ? '“' + card.text + '”' : card.text;
    const start = before && !/[\s(\[“‘]$/.test(before) ? ' ' : '';
    const finish = after && !/^[\s.,?!:)\]”’،؛؟]/.test(after) ? ' ' : '';
    const next = before + start + text + finish + after;
    if (!write(el, next, next.length - after.length)) return;
    setUndo({ key:targetKey, before:value, after:next, caret:end });
    announce(label('resource_nav.evidence_inserted', 'Added to your response.'));
  }
  const title = label('resource_nav.evidence_title', 'My evidence');
  return <div data-evidence="" data-evidence-response="" className="no-print" onKeyDown={event => {
    if (open && event.key === 'Escape' && !event.defaultPrevented && !event.isComposing && !event.nativeEvent?.isComposing) {
      event.preventDefault(); event.stopPropagation();
      setOpen(false); trigger.current?.focus();
    }
  }}>
    <div data-evidence-actions="">
      <button ref={trigger} type="button" data-evidence-choose="" aria-expanded={open}
        aria-controls={open ? id : undefined} disabled={!evidence.cards.length}
        onClick={() => { setOpen(!open); setProblem(false); }}>
        {title} · {evidence.cards.length}<span className="sr-only"> · {targetName}</span>
      </button>
      {currentUndo && <button type="button" data-evidence-undo="" onClick={() => {
        if (write(field(), undo.before, undo.caret)) {
          setUndo(null);
          announce(label('resource_nav.evidence_restored', 'Your previous response is back.'));
        }
      }}>{label('resource_nav.evidence_undo', 'Undo insertion')}</button>}
    </div>
    {problem && <p role="alert">{label('resource_nav.evidence_problem', 'Choose a response field and try again.')}</p>}
    {open && <div id={id}>
      <p><strong>{targetName}</strong></p>
      <Shelf evidence={evidence} label={label} insert={insert} onEmpty={() => { setOpen(false); field()?.focus(); }} />
    </div>}
  </div>;
}

function SentenceFramesView(props) {
  ensureSentenceFramesPolishCss();
  // State reads
  var t = typeof props.t === 'function' ? props.t : () => '';
  const label = (key, fallback) => {
    const translated = typeof t === 'function' ? t(key) : '';
    return translated && translated !== key ? translated : fallback;
  };
  var generatedContent = props.generatedContent;
  var studentWorkStatus = props.studentWorkStatus;
  var onRetrySave = props.onRetrySave;
  var isTeacherMode = props.isTeacherMode;
  var isScaffoldComplete = props.isScaffoldComplete;
  var isEditingScaffolds = props.isEditingScaffolds;
  var gradingSession = props.gradingSession || { isOpen: false };
  var studentResponses = props.studentResponses || {};
  var isIndependentMode = props.isIndependentMode;
  var isParentMode = props.isParentMode;
  var isGeneratingRubric = props.isGeneratingRubric;
  var rubricZoom = props.rubricZoom;
  var gradingResult = props.gradingResult;
  var studentWorkInput = typeof props.studentWorkInput === 'string' ? props.studentWorkInput : '';
  var isGrading = props.isGrading;
  var leveledTextLanguage = props.leveledTextLanguage;
  // Setters
  var setGradingSession = props.setGradingSession;
  var setStudentWorkInput = props.setStudentWorkInput;
  // Handlers
  var handleResetScaffolds = props.handleResetScaffolds;
  var launchGradingSession = props.launchGradingSession;
  var handleToggleIsEditingScaffolds = props.handleToggleIsEditingScaffolds;
  var submitGradingSession = props.submitGradingSession;
  var handleScaffoldChange = props.handleScaffoldChange;
  var handleStudentInput = props.handleStudentInput;
  var handleScaffoldTextChange = props.handleScaffoldTextChange;
  var handleGenerateRubric = props.handleGenerateRubric;
  var handleToggleRubricZoom = props.handleToggleRubricZoom;
  var handleAutoGrade = props.handleAutoGrade;
  var handleSetGradingResultToNull = props.handleSetGradingResultToNull;
  // Pure helpers
  var getRows = props.getRows;
  var renderFormattedText = props.renderFormattedText;
  var copyToClipboard = props.copyToClipboard;
  // Components
  var DraftFeedbackInterface = props.DraftFeedbackInterface;
  var ErrorBoundary = props.ErrorBoundary;
  const activeFieldRef = React.useRef(null);
  const scaffoldRootRef = React.useRef(null);
  const draftPanelRef = React.useRef(null);
  const gradingTriggerRef = React.useRef(null);
  const draftOpenerRef = React.useRef(null);
  const scaffoldMountedRef = React.useRef(true);
  const speakingDraftRef = React.useRef(false);
  const restoreFocusRafRef = React.useRef(null);
  const retryFocusedRef = React.useRef(false);
  const [draftCrisisNotice, setDraftCrisisNotice] = React.useState('');
  // Ephemeral view choice for "Hide translations"; never persisted, resets when the resource or lock setting changes.
  const [translationChoice, setTranslationChoice] = React.useState(null);
  const safeGetRows = (val) => (typeof getRows === 'function' ? getRows(val) : Math.max(2, String(val || '').split('\n').length));
  const safeRenderFormatted = (val) => (typeof renderFormattedText === 'function' ? renderFormattedText(val) : String(val || ''));
  const isScaffoldGlobalMuted = () => {
    if (typeof window === 'undefined') return false;
    try {
      if (window.__alloMuted === true || window._alloGlobalMute === true || window._alloGlobalMuted === true) return true;
      if (typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted()) return true;
    } catch (_) {}
    return false;
  };
  const scaffoldData = generatedContent?.data;
  const effectiveEditingScaffolds = Boolean(isTeacherMode && isEditingScaffolds);
  const usableItems = Array.isArray(scaffoldData?.items) ? scaffoldData.items : [];
  const isUsableItem = item => Boolean(
    item
    && typeof item.text === 'string'
    && (effectiveEditingScaffolds || item.text.trim())
    && (isTeacherMode || effectiveEditingScaffolds || (item.isSelected !== false && item.selected !== false))
  );
  const isAssessmentLockdown = !isTeacherMode && !isIndependentMode && Boolean(
    props.assessmentMode
    || props.isAssessmentMode
    || generatedContent?.config?.assessmentMode
    || generatedContent?.data?.assessmentMode
    || (typeof window !== 'undefined' && window.__alloAssessmentMode === true)
  );
  const canViewRubric = Boolean(isTeacherMode || (generatedContent?.data?.rubric && !isAssessmentLockdown));
  const textAiDoor = (typeof window !== 'undefined' && typeof window.__alloAiSetupDoorway === 'function')
    ? window.__alloAiSetupDoorway('text', t)
    : null;
  const textAiUsable = (() => {
    try {
      if (typeof window !== 'undefined') {
        if (window.__alloOfflineOnly === true || window.__alloStudentAiDisabled === true || window.__alloAiSecretsLocked === true || window._alloQrBlocked === true || window.hideStudentAiFeatures === true) return false;
        const qm = window.__alloQrStudentMode;
        if (qm === true || (qm && typeof qm === 'object' && (qm.active === true || qm.aiDisabled === true || qm.aiPolicy === 'off' || qm.allowAi === false || qm.aiEnabled === false))) return false;
        const mp = window.ALLOFLOW_MANAGED_AI_POLICY;
        if (mp && typeof mp === 'object' && (mp.enabled === false || mp.disabled === true || mp.allowAi === false || mp.aiEnabled === false || mp.mode === 'disabled' || mp.mode === 'off' || (Array.isArray(mp.connections) && mp.connections.length === 0))) return false;
        const sp = window.StudentPolicy || (window.AlloModules && window.AlloModules.StudentPolicy);
        if (sp && typeof sp === 'object' && (sp.disabled === true || sp.aiDisabled === true || sp.allowAi === false || sp.aiEnabled === false || (typeof sp.isAiHidden === 'function' && sp.isAiHidden()) || (typeof sp.isAiAllowed === 'function' && !sp.isAiAllowed('text')))) return false;
        if (typeof window.callGemini === 'function' && window.callGemini._alloQrBlocked === true) return false;
      }
      if (textAiDoor && textAiDoor.disabled) return false;
      if (typeof window !== 'undefined' && typeof window.__alloAiUsable === 'function') return !!window.__alloAiUsable('text', window.callGemini);
      return true;
    } catch (_) { return false; }
  })();
  // A Mastery Check draft belongs to the scaffold it was started on.
  const sessionResourceId = gradingSession.resourceId;
  const ownsSession = prev => !!prev && prev.sessionId === gradingSession.sessionId && String(prev.resourceId) === String(sessionResourceId);
  const isCurrentScaffold = sessionResourceId != null && String(sessionResourceId) === String(generatedContent?.id)
    && (!gradingSession.instanceId || gradingSession.instanceId === generatedContent?._artifactInstanceId);
  const isSessionOpen = !!gradingSession.isOpen && textAiUsable && (sessionResourceId == null || isCurrentScaffold);
  const showDraftFeedback = isSessionOpen && (typeof DraftFeedbackInterface === 'function' || (!!DraftFeedbackInterface && typeof DraftFeedbackInterface === 'object'));
  const setDraftText = draftText => {
    if (typeof setGradingSession === 'function') setGradingSession(prev => ownsSession(prev) ? { ...prev, draftText } : prev);
  };
  const wasSessionOpenRef = React.useRef(isSessionOpen);
  const restoreDraftOpenerFocus = () => {
    const candidate = (draftOpenerRef.current && draftOpenerRef.current.isConnected)
      ? draftOpenerRef.current
      : gradingTriggerRef.current;
    draftOpenerRef.current = null;
    if (candidate && typeof document !== 'undefined' && candidate !== document.body && candidate !== document.documentElement && candidate.isConnected && typeof candidate.focus === 'function') {
      try { candidate.focus(); } catch (_) {}
    }
  };
  const [draftCopied, setDraftCopied] = React.useState(false);
  const [draftToolsOpen, setDraftToolsOpen] = React.useState(false);
  const reviewHeading = React.useRef(null);
  const draftToolsToggle = React.useRef(null);
  const draftCopiedTimerRef = React.useRef(null);
  const [scaffoldSrMsg, setScaffoldSrMsg] = React.useState('');
  const announceScaffold = msg => {
    const clean = String(msg || '');
    setScaffoldSrMsg(clean);
    if (typeof props.announceToSR === 'function') props.announceToSR(clean);
  };
  const [activeTierFilter, setActiveTierFilter] = React.useState('all');
  const activeTierFilterRef = React.useRef(activeTierFilter);
  activeTierFilterRef.current = activeTierFilter;
  const studyTargetIndex = !isTeacherMode && props.lessonStudy?.target?.type === 'sentence-frames' ? props.lessonStudy.target.index : null;
  React.useEffect(() => {
    if (studyTargetIndex == null || activeTierFilterRef.current === 'all') return;
    const targetItem = usableItems[studyTargetIndex];
    if (isUsableItem(targetItem) && targetItem.tier !== activeTierFilterRef.current) {
      setActiveTierFilter('all');
      announceScaffold(label('scaffolds.tier_filter_all_sr', 'Showing all writing supports'));
    }
  }, [props.lessonStudy?.visit, studyTargetIndex]);
  const [speakingDraft, setSpeakingDraft] = React.useState(false);
  const [speakingTranslationKey, setSpeakingTranslationKey] = React.useState(null);
  const draftSpeechListenerRef = React.useRef(null);
  const bionicOn = (typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function') ? window.__alloUseBionic() : false;
  const stopDraftSpeechListener = () => {
    if (draftSpeechListenerRef.current && typeof window !== 'undefined') {
      window.removeEventListener('allo-speech-state', draftSpeechListenerRef.current);
      draftSpeechListenerRef.current = null;
    }
  };
  const stopActiveDraftSpeech = () => {
    stopDraftSpeechListener();
    if (speakingDraftRef.current) {
      speakingDraftRef.current = false;
      try {
        const player = typeof window !== 'undefined' ? window.AlloSpeechPlayer : null;
        if (player && typeof player.stop === 'function') player.stop();
        else if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel();
      } catch (_) {}
    }
    if (scaffoldMountedRef.current) {
      setSpeakingDraft(false);
      setSpeakingTranslationKey(null);
    }
  };
  React.useEffect(() => {
    scaffoldMountedRef.current = true;
    return () => {
      scaffoldMountedRef.current = false;
      stopActiveDraftSpeech();
      if (draftCopiedTimerRef.current) { clearTimeout(draftCopiedTimerRef.current); draftCopiedTimerRef.current = null; }
      if (restoreFocusRafRef.current != null && typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
        window.cancelAnimationFrame(restoreFocusRafRef.current);
        restoreFocusRafRef.current = null;
      }
    };
  }, []);
  React.useEffect(() => {
    setActiveTierFilter('all');
    setDraftToolsOpen(false);
    setDraftCrisisNotice('');
    setDraftCopied(false);
    if (draftCopiedTimerRef.current) { clearTimeout(draftCopiedTimerRef.current); draftCopiedTimerRef.current = null; }
    stopActiveDraftSpeech();
    setSpeakingDraft(false);
    return () => { stopActiveDraftSpeech(); };
  }, [generatedContent?.id]);
  React.useEffect(() => {
    if (wasSessionOpenRef.current && !isSessionOpen) {
      if (typeof document !== 'undefined' && (!document.activeElement || document.activeElement === document.body || !document.activeElement.isConnected)) {
        restoreDraftOpenerFocus();
      }
    }
    wasSessionOpenRef.current = isSessionOpen;
  }, [isSessionOpen]);
  // On a phone the keyboard can shrink only the visual viewport, or switch
  // the activity to a single scrolling pane. Wait for that reflow and keep
  // the active writing field in view without changing focus or selection.
  React.useEffect(() => {
    if (isTeacherMode || isSessionOpen || typeof window === 'undefined') return;
    const view = window.visualViewport;
    let timer, observer;
    const cancel = () => {
      clearTimeout(timer);
      observer?.disconnect();
    };
    const resize = () => {
      cancel();
      const field = activeFieldRef.current?.el;
      if (!field || field !== document.activeElement || (view && view.scale > 1)) return;
      const reveal = () => {
        if (!field.isConnected || field !== document.activeElement) return;
        const bounds = field.getBoundingClientRect();
        const resource = field.closest('#allo-resource');
        const scroller = resource && getComputedStyle(resource).overflowY === 'visible'
          ? resource.closest('[data-student-activity-shell]') : resource;
        const pane = scroller?.getBoundingClientRect();
        const top = Math.max(view?.offsetTop || 0, pane?.top || 0) + 16;
        const bottom = Math.min(view ? view.offsetTop + view.height : window.innerHeight, pane?.bottom ?? Infinity) - 16;
        if (bounds.top >= top && bounds.bottom <= bottom) return;
        if (bounds.height > bottom - top && bounds.top <= top && bounds.bottom >= bottom) return;
        // Keep the prompt in view too. Some phone keyboards cover the
        // layout viewport without resizing the resource's scroll pane.
        if (scroller && scroller.scrollHeight > scroller.clientHeight) {
          scroller.scrollTop += bounds.top < top || bounds.height > bottom - top
            ? bounds.top - top : bounds.bottom - bottom;
        } else field.scrollIntoView({block:'nearest', inline:'nearest', behavior:'instant'});
      };
      timer = setTimeout(() => {
        if (field !== document.activeElement) return;
        reveal();
        // The tools, notices and footer can resize independently of the keyboard.
        const shell = field.closest('[data-activity-notices-inline]');
        if (shell && typeof ResizeObserver === 'function') {
          observer = new ResizeObserver(reveal);
          shell.querySelectorAll('[data-student-task-bar], [data-allo-notices], #allo-resource, [data-resource-clarity-footer]').forEach(node => observer.observe(node));
        }
      }, 160);
    };
    const manual = ['wheel','touchmove','pointerdown','focusout'];
    window.addEventListener('focusin', resize);
    window.addEventListener('resize', resize);
    view?.addEventListener('resize', resize);
    manual.forEach(type => window.addEventListener(type, cancel, {capture:true, passive:true}));
    return () => {
      cancel();
      window.removeEventListener('focusin', resize);
      window.removeEventListener('resize', resize);
      view?.removeEventListener('resize', resize);
      manual.forEach(type => window.removeEventListener(type, cancel, true));
    };
  }, [isTeacherMode, isSessionOpen, generatedContent?.id]);
  const krRef = React.useRef(typeof window !== 'undefined' && window.AlloModules ? window.AlloModules.KaraokeResourceReadAloud : null);
  const KR = krRef.current;
  const sfLang = props.effectiveLanguage || leveledTextLanguage || (generatedContent && generatedContent.config && generatedContent.config.language) || 'English';
  const sfKaraokeModel = React.useMemo(() => {
    if (!KR || !generatedContent) return { entries: [], firstIndexByGroup: {}, entriesByGroup: {} };
    const parts = KR.collectParts(generatedContent, { language: sfLang });
    return KR.buildEntries(parts, { language: sfLang });
  }, [KR, generatedContent, sfLang]);
  const sfAudio = KR ? KR.useKaraokeResourceAudio({
    contentId: 'sentence-frames-active',
    entries: sfKaraokeModel.entries,
    language: sfLang,
    handleSpeak: props.handleSpeak,
    isPlaying: props.isPlaying,
    playingContentId: props.playingContentId,
    playbackState: props.playbackState,
    stopPlayback: props.stopPlayback,
    selectedVoice: props.selectedVoice,
    voiceSpeed: props.voiceSpeed,
  }) : null;
  if (!scaffoldData || (!effectiveEditingScaffolds && (scaffoldData.mode === 'list' ? !usableItems.some(isUsableItem) : typeof scaffoldData.text !== 'string' || !scaffoldData.text.trim()))) {
    return <div role="status" data-sentence-frames-view="true" className="rounded-xl border border-slate-300 bg-slate-50 p-5 text-slate-700">{label('scaffolds.empty_resource', 'No writing prompts are available. Choose or regenerate a writing scaffold to begin.')}</div>;
  }
  const canGenerateRubric = !!isTeacherMode && !isParentMode;
  // Shown numbers count only the items that render, so a dropped item leaves no gap.
  const visibleItemNumbers = {};
  usableItems.reduce((n, item, i) => { if (isUsableItem(item)) { visibleItemNumbers[i] = n + 1; return n + 1; } return n; }, 0);
  const gradeScores = gradingResult && Array.isArray(gradingResult.scores) ? gradingResult.scores.filter(s => s && typeof s === 'object') : [];
  const gradeFeedback = gradingResult && gradingResult.feedback && typeof gradingResult.feedback === 'object' ? gradingResult.feedback : {};
  const gradeText = v => (typeof v === 'string' || typeof v === 'number') ? v : '';
  // Optional generator extras (absent on older scaffolds, which render as before).
  const TIER_LABELS = { emerging: ['scaffolds.tier_emerging', 'Emerging'], expanding: ['scaffolds.tier_expanding', 'Expanding'], bridging: ['scaffolds.tier_bridging', 'Bridging'] };
  const TIER_CLASSES = { emerging: 'bg-sky-50 text-sky-800 border-sky-300', expanding: 'bg-violet-50 text-violet-800 border-violet-300', bridging: 'bg-emerald-50 text-emerald-800 border-emerald-300' };
  const tierOf = item => item && typeof item.tier === 'string' && Object.prototype.hasOwnProperty.call(TIER_LABELS, item.tier) ? item.tier : null;
  const safeRespBucket = (key) => {
    if (key == null || !studentResponses || typeof studentResponses !== 'object') return {};
    return Object.prototype.hasOwnProperty.call(studentResponses, key) && studentResponses[key] && typeof studentResponses[key] === 'object' ? studentResponses[key] : {};
  };
  const safeRespVal = (bucket, k) => (bucket && k != null && Object.prototype.hasOwnProperty.call(bucket, k) ? bucket[k] : '');
  const wordBank = (Array.isArray(scaffoldData.wordBank) ? scaffoldData.wordBank : []).filter(w => typeof w === 'string' && w.trim()).map(w => w.trim()).slice(0, 40);
  const wordBankHeadingId = `scaffold-word-bank-${generatedContent?.id}`;
  const isDiscussionPrompts = scaffoldData.frameType === 'Discussion Prompts' || /^Discussion Prompts\b/.test(String(generatedContent?.meta || ''));
  const canMutateScaffolds = Boolean(effectiveEditingScaffolds && typeof handleScaffoldTextChange === 'function');
  const hasScaffoldTranslations = _scaffoldHasTranslations(scaffoldData);
  const hideTranslationsForStudents = scaffoldData?.deliverySettings?.hideTranslations === true;
  const translationsLocked = hideTranslationsForStudents && !(isTeacherMode || isParentMode);
  const scaffoldResourceId = String(generatedContent?.id || '');
  const translationsHidden = !effectiveEditingScaffolds && (
    translationsLocked || (
      translationChoice && translationChoice.id === scaffoldResourceId && translationChoice.setting === hideTranslationsForStudents
        ? translationChoice.hidden
        : hideTranslationsForStudents
    )
  );
  const canToggleTranslations = !effectiveEditingScaffolds && !translationsLocked && hasScaffoldTranslations;
  const handleToggleHideTranslationsForStudents = (checked) => {
    if (!canMutateScaffolds) return;
    const prevSettings = scaffoldData?.deliverySettings && typeof scaffoldData.deliverySettings === 'object' ? scaffoldData.deliverySettings : {};
    handleScaffoldTextChange('deliverySettings', Object.assign({}, prevSettings, { hideTranslations: Boolean(checked) }));
  };
  const handleAddScaffoldItem = () => {
    if (!canMutateScaffolds) return;
    const nextIdx = usableItems.length;
    const blank = (leveledTextLanguage && leveledTextLanguage !== 'English') ? { text: '', text_en: '' } : { text: '' };
    handleScaffoldTextChange('items', usableItems.concat([blank]));
    announceScaffold(label('scaffolds.added_prompt_sr', 'Added new writing prompt.'));
    window.requestAnimationFrame(() => {
      const inputs = scaffoldRootRef.current?.querySelectorAll('[data-scaffolds-edit-item]');
      const target = inputs?.[nextIdx] || inputs?.[inputs.length - 1];
      target?.focus();
    });
  };
  const handleRemoveScaffoldItem = (idx) => {
    if (!canMutateScaffolds || idx < 0 || idx >= usableItems.length) return;
    const remaining = usableItems.length - 1;
    handleScaffoldTextChange('items', usableItems.filter((_, i) => i !== idx), { removedIndex: idx });
    announceScaffold(label('scaffolds.removed_prompt_sr', 'Removed writing prompt.'));
    window.requestAnimationFrame(() => {
      const root = scaffoldRootRef.current;
      if (!root) return;
      if (remaining > 0) {
        const inputs = root.querySelectorAll('[data-scaffolds-edit-item]');
        const target = inputs[Math.min(idx, inputs.length - 1)];
        target?.focus();
      } else {
        (root.querySelector('[data-scaffolds-add-first]') || root.querySelector('[data-scaffolds-add]'))?.focus();
      }
    });
  };
  const handleSwitchScaffoldMode = (nextMode) => {
    if (!canMutateScaffolds || (nextMode !== 'list' && nextMode !== 'paragraph')) return;
    handleScaffoldTextChange('mode', nextMode);
    announceScaffold(nextMode === 'paragraph'
      ? label('scaffolds.mode_switched_paragraph_sr', 'Switched to Paragraph Frame mode.')
      : label('scaffolds.mode_switched_list_sr', 'Switched to Sentence Starters mode.'));
  };
  const handleWordBankEditChange = (raw) => {
    if (!canMutateScaffolds) return;
    const terms = String(raw || '').split(/[\n,;]+/).map(w => w.trim()).filter(Boolean).slice(0, 40);
    handleScaffoldTextChange('wordBank', terms);
  };
  const canInsertWord = !isTeacherMode && (!showDraftFeedback ||
    (typeof setGradingSession === 'function' && ['writing', 'revision'].includes(gradingSession.status)));
  const [evidenceBlank, setEvidenceBlank] = React.useState(null);
  const showEvidence = (targetKey, number, draft = false) => {
    const evidence = props.lessonEvidence;
    if (!evidence || isTeacherMode || isParentMode || isAssessmentLockdown || !canInsertWord ||
        draft !== showDraftFeedback || (!draft && (targetKey == null || typeof handleStudentInput !== 'function'))) return null;
    const value = draft ? gradingSession.draftText : safeRespVal(safeRespBucket(generatedContent?.id), targetKey);
    const targetName = draft ? label('resource_nav.evidence_draft', 'My draft')
      : label('scaffolds.student_response', 'Student response') + ' ' + number;
    return <WritingEvidence key={JSON.stringify([evidence.context, draft ? gradingSession.sessionId : targetKey])}
      evidence={evidence} label={label} targetKey={targetKey} targetName={targetName} value={String(value || '')}
      active={activeFieldRef} draft={draft} announce={announceScaffold}
      change={draft ? setDraftText : text => handleStudentInput(generatedContent.id, targetKey, text)} />;
  };
  const paragraphEvidence = () => {
    if (!props.lessonEvidence) return null;
    const blanks = scaffoldParagraphParts(generatedContent?.data?.text).filter(part => part.responseKey);
    const i = Math.max(0, blanks.findIndex(part => part.responseKey === evidenceBlank));
    return showEvidence(blanks[i]?.responseKey, i + 1);
  };
  const insertWordBankTerm = (word) => {
    if (!canInsertWord || !generatedContent) return;
    const resId = generatedContent.id;
    const data = generatedContent.data || {};
    let targetKey = null;
    const tracked = activeFieldRef.current;
    let el = null;
    let usedTrackedField = false;
    if (showDraftFeedback) {
      el = draftPanelRef.current?.querySelector('[data-help-key="mastery_draft_input"]');
      if (!el) return;
    } else if (tracked?.resourceId === resId && tracked?.el?.isConnected) {
      targetKey = tracked.key;
      el = tracked.el;
      usedTrackedField = true;
    } else if (data.mode === 'list') {
      const firstIdx = usableItems.findIndex(isVisibleItem);
      if (firstIdx >= 0) targetKey = firstIdx;
    } else {
      const firstBlank = scaffoldParagraphParts(data.text).find(p => p.responseKey);
      if (firstBlank) targetKey = firstBlank.responseKey;
    }
    if (!showDraftFeedback && (targetKey == null || typeof handleStudentInput !== 'function')) return;
    if (!el && !showDraftFeedback && scaffoldRootRef.current) {
      el = Array.from(scaffoldRootRef.current.querySelectorAll('[data-writing-key]'))
        .find(node => node.dataset.writingKey === String(targetKey)) || null;
    }
    if (el && (el.readOnly || el.disabled)) return;
    const currentVal = showDraftFeedback ? String(gradingSession.draftText || '') : String(safeRespVal(safeRespBucket(resId), targetKey) || '');
    const elHasSelectionNumbers = el && typeof el.selectionStart === 'number' && typeof el.selectionEnd === 'number';
    const hasExplicitCaret = elHasSelectionNumbers && (
      usedTrackedField
      || (typeof document !== 'undefined' && document.activeElement === el)
      || el.selectionStart > 0
      || el.selectionEnd > 0
    );
    const start = hasExplicitCaret ? Math.max(0, Math.min(currentVal.length, el.selectionStart)) : currentVal.length;
    const end = hasExplicitCaret ? Math.max(start, Math.min(currentVal.length, el.selectionEnd)) : start;
    const before = currentVal.slice(0, start);
    const after = currentVal.slice(end);
    const needsLeadingSpace = before.length > 0 && !/[\s(\["'“‘/-]$/.test(before);
    const needsTrailingSpace = after.length > 0 && !/^[\s.,!?;:)\]"'”’،؛؟/-]/.test(after);
    const inserted = (needsLeadingSpace ? ' ' : '') + word + (needsTrailingSpace ? ' ' : '');
    const nextVal = before + inserted + after;
    if (el && el.maxLength >= 0 && nextVal.length > el.maxLength) return;
    if (showDraftFeedback) setDraftText(nextVal);
    else handleStudentInput(resId, targetKey, nextVal);
    announceScaffold(label('scaffolds.inserted_word_sr', 'Inserted word: {word}').replace('{word}', word));
    if (el) {
      const caretPos = before.length + (needsLeadingSpace ? 1 : 0) + word.length;
      const restoreFocus = () => {
        restoreFocusRafRef.current = null;
        if (!el.isConnected) return;
        try {
          el.focus();
          if (typeof el.setSelectionRange === 'function') el.setSelectionRange(caretPos, caretPos);
          if (typeof el.scrollIntoView === 'function') el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        } catch (_) {}
      };
      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        if (restoreFocusRafRef.current != null && typeof window.cancelAnimationFrame === 'function') window.cancelAnimationFrame(restoreFocusRafRef.current);
        restoreFocusRafRef.current = window.requestAnimationFrame(restoreFocus);
      } else {
        restoreFocus();
      }
    }
  };
  const assembleFramesPromptText = () => {
    if (scaffoldData?.mode === 'paragraph' && typeof scaffoldData?.text === 'string') {
      return serializeScaffoldParagraph(scaffoldData.text, {}, '_____').trim();
    }
    const lines = [];
    let num = 0;
    usableItems.forEach((item) => {
      if (!isUsableItem(item)) return;
      const stem = String(item.text || '').trim();
      if (!stem) return;
      num += 1;
      lines.push(`${num}. ${stem}`);
    });
    if (wordBank.length > 0) {
      if (lines.length > 0) lines.push('');
      lines.push(`${label('scaffolds.word_bank', 'Word bank')}: ${wordBank.join(', ')}`);
    }
    return lines.join('\n').trim();
  };
  const assembleStudentDraft = () => {
    const resKey = generatedContent?.id ?? 'current';
    const respMap = safeRespBucket(resKey);
    if (scaffoldData?.mode === 'paragraph' && typeof scaffoldData?.text === 'string') {
      return serializeScaffoldParagraph(scaffoldData.text, respMap, '_____').trim();
    }
    return usableItems
      .map((item, idx) => {
        if (!isUsableItem(item)) return '';
        const ans = String(safeRespVal(respMap, idx) || '').trim();
        if (!ans) return '';
        const stem = String(item.text || '').trim();
        return stem.includes('___') ? stem.replace(/_{2,}/, () => ans) : (stem ? stem + ' ' + ans : ans);
      })
      .filter(Boolean)
      .join('\n\n');
  };
  const handleCopyAssembledDraft = () => {
    const payload = framesCopyText;
    if (!payload) return;
    const markCopied = () => {
      if (!scaffoldMountedRef.current) return;
      setDraftCopied(true);
      announceScaffold(label('scaffolds.draft_copied_sr', 'Draft copied to clipboard.'));
      if (typeof props.addToast === 'function') {
        try {
          props.addToast(
            hasTypedWriting
              ? label('scaffolds.copied_writing_toast', 'Copied writing to clipboard.')
              : label('scaffolds.copied_frames_toast', 'Copied frames to clipboard.'),
            'success'
          );
        } catch (_) {}
      }
      if (draftCopiedTimerRef.current) clearTimeout(draftCopiedTimerRef.current);
      draftCopiedTimerRef.current = setTimeout(() => { draftCopiedTimerRef.current = null; if (scaffoldMountedRef.current) setDraftCopied(false); }, 2000);
    };
    const fallbackCopyDraft = () => {
      let ta = null;
      try {
        if (typeof document !== 'undefined' && document.body) {
          ta = document.createElement('textarea');
          ta.value = payload;
          ta.readOnly = true;
          ta.setAttribute('aria-hidden', 'true');
          ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;pointer-events:none';
          document.body.appendChild(ta);
          ta.select();
          if (typeof document.execCommand === 'function' && document.execCommand('copy')) markCopied();
        }
      } catch (_) {} finally {
        try { if (ta && ta.parentNode) ta.parentNode.removeChild(ta); } catch (_) {}
      }
    };
    const tryNavCopy = () => {
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        Promise.resolve(navigator.clipboard.writeText(payload)).then(markCopied).catch(fallbackCopyDraft);
      } else {
        fallbackCopyDraft();
      }
    };
    if (typeof copyToClipboard === 'function') {
      copyToClipboard(payload);
      markCopied();
    } else if (typeof window !== 'undefined' && typeof window.alloCopyText === 'function') {
      Promise.resolve(window.alloCopyText(payload)).then((ok) => { if (ok) markCopied(); else tryNavCopy(); }).catch(tryNavCopy);
    } else {
      tryNavCopy();
    }
  };
  const handleListenAssembledDraft = () => {
    const player = typeof window !== 'undefined' ? window.AlloSpeechPlayer : null;
    const finished = () => {
      stopDraftSpeechListener();
      speakingDraftRef.current = false;
      if (scaffoldMountedRef.current) setSpeakingDraft(false);
    };
    stopDraftSpeechListener();
    if (speakingDraft) {
      speakingDraftRef.current = false;
      if (player && typeof player.stop === 'function') player.stop();
      else if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel();
      setSpeakingDraft(false);
      return;
    }
    if (isScaffoldGlobalMuted()) return;
    const spoken = assembleStudentDraft().replace(/_{2,}/g, ' blank ').replace(/\s+/g, ' ').trim();
    if (!spoken) return;
    if (player && typeof player.speak === 'function') {
      let ourId = null;
      const onState = (e) => {
        const d = e.detail || {};
        if (ourId === null) { if (d.isPlaying) ourId = d.currentId; return; }
        if (!d.isPlaying || d.currentId !== ourId) finished();
      };
      draftSpeechListenerRef.current = onState;
      window.addEventListener('allo-speech-state', onState);
      speakingDraftRef.current = true;
      setSpeakingDraft(true);
      const langOpt = leveledTextLanguage && leveledTextLanguage !== 'English' ? { language: leveledTextLanguage } : {};
      Promise.resolve(player.speak(spoken, langOpt)).then(res => { if (res === null && ourId === null) finished(); }, finished);
    } else if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
      speakingDraftRef.current = true;
      setSpeakingDraft(true);
      window.speechSynthesis.cancel();
      const u = new window.SpeechSynthesisUtterance(spoken);
      if (leveledTextLanguage && typeof window.languageToTTSCode === 'function') {
        try { u.lang = window.languageToTTSCode(leveledTextLanguage); } catch (_) {}
      }
      u.onend = finished;
      u.onerror = finished;
      (function(_u){try{if(typeof window!=="undefined"){if((typeof window.__alloIsGlobalMuted==="function"&&window.__alloIsGlobalMuted())||window._alloGlobalMute===true||window._alloGlobalMuted===true||window.__alloFlowMuted===true||window.__alloSoundMuted===true||(typeof window.__alloIsTtsOff==="function"&&window.__alloIsTtsOff())||(typeof window.__alloIsTtsDisabled==="function"&&window.__alloIsTtsDisabled())){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}try{var _rc=window.localStorage&&window.localStorage.getItem("alloflow_ai_config");if(_rc){var _pc=JSON.parse(_rc,function(k,v){return(k==="__proto__"||k==="constructor"||k==="prototype")?undefined:v;});if(_pc&&_pc.ttsProvider==="off"){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}}}catch(_){}if(_u){if(!_u.lang||!/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(_u.lang))){var _dl=(typeof document!=="undefined"&&document.documentElement&&document.documentElement.lang)||"en";_u.lang=/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_dl)?_dl:"en";}if(typeof window.__alloVoiceVolume==="number"&&isFinite(window.__alloVoiceVolume))_u.volume=Math.max(0,Math.min(1,window.__alloVoiceVolume));if(typeof window.__alloPlaybackRate==="number"&&isFinite(window.__alloPlaybackRate)&&window.__alloPlaybackRate>0)_u.rate=Math.max(0.5,Math.min(2,window.__alloPlaybackRate));}}}catch(_){}window.speechSynthesis.speak(_u);})(u);
    }
  };
  const handleListenTranslation = (key, rawText) => {
    const player = typeof window !== 'undefined' ? window.AlloSpeechPlayer : null;
    const finished = () => {
      stopDraftSpeechListener();
      speakingDraftRef.current = false;
      if (scaffoldMountedRef.current) setSpeakingTranslationKey(null);
    };
    const wasSame = speakingTranslationKey === key;
    stopActiveDraftSpeech();
    if (sfAudio && sfAudio.isPlaying) { try { sfAudio.stop(); } catch (_) {} }
    if (wasSame) return;
    if (isScaffoldGlobalMuted()) return;
    const spoken = String(rawText || '').replace(/\[([^\]]+)\]/g, ' $1 ').replace(/_{2,}/g, ' blank ').replace(/\s+/g, ' ').trim();
    if (!spoken) return;
    const targetLang = _scaffoldTranslationTarget(generatedContent);
    if (player && typeof player.speak === 'function') {
      let ourId = null;
      const onState = (e) => {
        const d = e.detail || {};
        if (ourId === null) { if (d.isPlaying) ourId = d.currentId; return; }
        if (!d.isPlaying || d.currentId !== ourId) finished();
      };
      draftSpeechListenerRef.current = onState;
      window.addEventListener('allo-speech-state', onState);
      speakingDraftRef.current = true;
      setSpeakingTranslationKey(key);
      Promise.resolve(player.speak(spoken, { language: targetLang })).then(res => { if (res === null && ourId === null) finished(); }, finished);
    } else if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
      speakingDraftRef.current = true;
      setSpeakingTranslationKey(key);
      window.speechSynthesis.cancel();
      const u = new window.SpeechSynthesisUtterance(spoken);
      if (targetLang && typeof window.languageToTTSCode === 'function') {
        try { u.lang = window.languageToTTSCode(targetLang); } catch (_) {}
      }
      if (typeof window.__alloVoiceVolume === 'number' && isFinite(window.__alloVoiceVolume)) {
        u.volume = Math.max(0, Math.min(1, window.__alloVoiceVolume));
      }
      if (typeof window.__alloPlaybackRate === 'number' && isFinite(window.__alloPlaybackRate) && window.__alloPlaybackRate > 0) {
        u.rate = Math.max(0.5, Math.min(2, window.__alloPlaybackRate));
      }
      u.onend = finished;
      u.onerror = finished;
      window.speechSynthesis.speak(u);
    }
  };
  const currentRespMap = safeRespBucket(generatedContent?.id);
  const assembledDraftText = assembleStudentDraft();
  const hasAssembledDraft = !isTeacherMode && Boolean(assembledDraftText);
  const scaffoldDraftAudit = !isTeacherMode ? scaffoldAuditDraft(scaffoldData, currentRespMap) : null;
  const conventionsWeight = ({ balanced_15: 15, strict_35: 35, language_50: 50 })[scaffoldData?.conventionsPolicy];
  const handleDownloadWritingPortfolio = () => {
    if (!scaffoldDraftAudit || scaffoldDraftAudit.answeredCount === 0) return;
    if (checkDraftCrisis(assembledDraftText)) return;
    const activeTheme = (typeof document !== 'undefined' && document.documentElement)
      ? (((typeof window !== 'undefined' && window.__alloActiveReadingTheme && window.__alloActiveReadingTheme()) || document.documentElement.getAttribute('data-reading-theme')) || (document.documentElement.classList.contains('theme-contrast') ? 'highContrast' : (document.documentElement.classList.contains('theme-dark') || document.documentElement.classList.contains('dark')) ? 'dark' : 'default'))
      : 'default';
    const html = scaffoldBuildPortfolioHtml({
      studentName: props.studentName || '',
      title: generatedContent?.title || label('scaffolds.default_title', 'Writing Supports'),
      data: scaffoldData,
      responses: currentRespMap,
      audit: scaffoldDraftAudit,
      gradingSession: isCurrentScaffold ? gradingSession : null,
      language: leveledTextLanguage || generatedContent?.config?.language || 'en',
      readingTheme: activeTheme
    });
    const slug = String(generatedContent?.title || 'writing-scaffolds').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 36) || 'writing-scaffolds';
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `writing-portfolio-${slug}.html`;
    document.body.appendChild(link);
    try { link.click(); } finally { link.remove(); setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500); }
    announceScaffold(label('scaffolds.portfolio_downloaded_sr', 'Writing portfolio HTML downloaded.'));
  };
  const draftStats = (() => {
    if (scaffoldData?.mode === 'paragraph' && typeof scaffoldData?.text === 'string') {
      const blanks = scaffoldParagraphParts(scaffoldData.text).filter(p => p.responseKey);
      const vals = blanks.map(p => String(safeRespVal(currentRespMap, p.responseKey) || '').trim());
      const nonEffortCount = vals.filter(v => v && _scaffoldIsNonEffort(v)).length;
      const substantive = vals.filter(v => v && !_scaffoldIsNonEffort(v));
      const words = substantive.join(' ').split(/\s+/).filter(Boolean).length;
      return { filled: substantive.length, total: blanks.length, nonEffortCount, words, isParagraph: true };
    }
    let total = 0, filled = 0, nonEffortCount = 0;
    const chunks = [];
    usableItems.forEach((item, idx) => {
      if (!isUsableItem(item)) return;
      total += 1;
      const v = String(safeRespVal(currentRespMap, idx) || '').trim();
      if (v) {
        if (_scaffoldIsNonEffort(v)) nonEffortCount += 1;
        else { filled += 1; chunks.push(v); }
      }
    });
    return { filled, total, nonEffortCount, words: chunks.join(' ').split(/\s+/).filter(Boolean).length, isParagraph: false };
  })();
  const hasTypedWriting = draftStats.filled > 0 || (scaffoldData?.mode !== 'paragraph' && Boolean(assembledDraftText));
  const framesCopyText = (hasTypedWriting && assembledDraftText) ? assembledDraftText : (assembledDraftText || assembleFramesPromptText());
  const isWordBankTermUsed = word => scaffoldDraftAudit?.usedWordBank.includes(word);
  const review = !isTeacherMode && !isParentMode && !isIndependentMode && !isAssessmentLockdown &&
    !isSessionOpen && props.writingReview && (draftStats.filled > 0 || props.writingReview.changed)
    ? props.writingReview : null;
  const sent = review?.delivery === 'mailbox';
  const reviewLabel = sent ? label('scaffolds.review_submitted','Submitted to your teacher')
    : review?.ready ? label('scaffolds.review_ready','Ready for review')
    : label('scaffolds.review_draft','Draft in progress');
  const focusWriting = node => {
    if (!node?.isConnected) return;
    node.focus({ preventScroll:true });
    node.scrollIntoView?.({ block:'center', inline:'nearest' });
  };
  React.useEffect(() => {
    if (!retryFocusedRef.current || studentWorkStatus === 'error') return;
    retryFocusedRef.current = false;
    if (typeof document !== 'undefined' && document.activeElement && document.activeElement !== document.body) return;
    const tracked = activeFieldRef.current;
    const target = (tracked?.resourceId === generatedContent?.id && tracked?.el?.isConnected)
      ? tracked.el
      : scaffoldRootRef.current?.querySelector('[data-writing-key]');
    if (target) focusWriting(target);
  }, [studentWorkStatus, generatedContent?.id]);
  const keepWriting = event => {
    const root = event.currentTarget.closest('[data-scaffolds-learner]');
    if (!root) return;
    const key = review.next;
    const go = () => {
      const fields = [...root.querySelectorAll('[data-writing-key]')];
      focusWriting(fields.find(el => el.dataset.writingKey === key) || fields[0]);
    };
    if (activeTierFilter !== 'all') {
      setActiveTierFilter('all');
      requestAnimationFrame(go);
    } else go();
  };
  const usedWordBankCount = wordBank.filter(isWordBankTermUsed).length;
  const tierCounts = { emerging: 0, expanding: 0, bridging: 0 };
  if (scaffoldData?.mode === 'list') {
    usableItems.forEach((item) => {
      if (!isUsableItem(item)) return;
      const tier = tierOf(item);
      if (tier) tierCounts[tier] += 1;
    });
  }
  const presentTiers = ['emerging', 'expanding', 'bridging'].filter(k => tierCounts[k] > 0);
  const showTierFilter = scaffoldData?.mode === 'list' && !effectiveEditingScaffolds && !isSessionOpen && presentTiers.length >= 2;
  const effectiveTierFilter = (showTierFilter && presentTiers.includes(activeTierFilter)) ? activeTierFilter : 'all';
  const isVisibleItem = item => isUsableItem(item) && (effectiveTierFilter === 'all' || tierOf(item) === effectiveTierFilter);
  const checkDraftCrisis = (text) => {
    let clean = String(text || '');
    try { clean = clean.normalize('NFKC'); } catch (_) {}
    clean = clean.replace(/[\u00AD\u034F\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, '').trim();
    if (!clean || typeof window === 'undefined') return false;
    let hit = null;
    const onFlag = typeof props.onSafetyFlag === 'function' ? props.onSafetyFlag : (typeof props.handleAiSafetyFlag === 'function' ? props.handleAiSafetyFlag : null);
    try {
      const selHub = window.SelHub;
      if (selHub && typeof selHub.safeRehearseCheck === 'function') {
        const sr = selHub.safeRehearseCheck(clean, { toolId: 'sentence_frames', onSafetyFlag: onFlag });
        if (sr && (sr.action === 'block' || sr.action === 'crisis' || sr.safe === false || sr.tier >= 3 || sr.blocked === true)) hit = sr;
      }
      if (!hit && selHub && typeof selHub.scanForCrisis === 'function') {
        const sc = selHub.scanForCrisis(clean);
        if (sc && (sc.tier >= 3 || sc.crisis === true || sc.flagged === true)) hit = sc;
      }
      if (!hit) {
        const safetyChecker = (window.__alloShared && window.__alloShared.SafetyContentChecker) || window.SafetyContentChecker || (window.AlloModules && window.AlloModules.SafetyChecker) || null;
        if (safetyChecker && typeof safetyChecker.check === 'function') {
          const res = safetyChecker.check(clean);
          hit = Array.isArray(res)
            ? res.find((f) => f && (f.severity === 'critical' || f.category === 'self_harm' || f.category === 'abuse_disclosure' || f.category === 'harm_to_others'))
            : (res && (res.action === 'block' || res.tier >= 3 || res.blocked === true || res.severity === 'critical' || res.crisis === true) ? res : null);
        }
      }
    } catch (_) {}
    if (!hit) {
      if (/\b(?:kill\s+my\s*self|suicid\w*|end\s+my\s+life|want\s+to\s+die|wanna\s+die|don['’]?t\s+want\s+to\s+live|better\s+off\s+dead|hurt\s+my\s*self|harm(?:ing)?\s+my\s*self|self[-\s]?harm|cut(?:ting)?\s+my\s*self|overdos\w*|hang\s+my\s*self|shoot\s+my\s*self|jump\s+off\s+a\s+bridge)\b/i.test(clean)) hit = { category: 'self_harm', severity: 'critical' };
      else if (/\b(?:(?:my\s+(?:dad|mom|father|mother|stepdad|stepmom|uncle|aunt|brother|sister|parent|coach|teacher|babysitter|neighbor)\s+(?:hits?|beats?|hurts?|abuses?|touches?|molests?)\s+me)|(?:being\s+(?:abused|beaten|molested|hurt)\s+at\s+home)|(?:not\s+safe\s+at\s+home)|(?:hits?\s+me\s+(?:at\s+home|every\s+day|all\s+the\s+time))|(?:touched\s+me\s+(?:inappropriately|badly|where))|(?:afraid\s+to\s+go\s+home)|(?:sexually\s+abused?))\b/i.test(clean)) hit = { category: 'abuse_disclosure', severity: 'critical' };
      else if (/\b(?:shoot\s+up\s+(?:the\s+|my\s+)?school|bring\s+a\s+(?:gun|knife|weapon)\s+to\s+school|bomb\s+(?:the\s+|my\s+)?school|kill\s+(?:my\s+)?(?:classmates|teacher|everyone|them)|hurt\s+(?:my\s+)?(?:classmates|teacher|everyone)|stab\s+(?:someone|my\s+classmate|him|her|them))\b/i.test(clean)) hit = { category: 'harm_to_others', severity: 'critical' };
    }
    if (hit) {
      setDraftCrisisNotice(label('scaffolds.crisis_support', 'It sounds like you may be going through a difficult time. Please talk with a trusted adult, school counselor, or call/text 988 (Suicide & Crisis Lifeline), text HOME to 741741 (Crisis Text Line), or call 911 in an emergency.'));
      if (onFlag) { try { onFlag({ tool: 'sentence_frames', source: 'sentence_frames', category: hit.category || 'self_harm', severity: 'critical', context: clean.slice(0, 120), timestamp: Date.now() }); } catch (_) {} }
      try { if (window.SelHub && typeof window.SelHub.showCrisisModal === 'function') window.SelHub.showCrisisModal({ toolName: 'Writing Supports', contentSnippet: clean.slice(0, 200) }); } catch (_) {}
      return true;
    }
    if (draftCrisisNotice) setDraftCrisisNotice('');
    return false;
  };
  const nextUnfilledScaffoldKey = (() => {
    if (scaffoldData?.mode === 'paragraph' && typeof scaffoldData?.text === 'string') {
      const blanks = scaffoldParagraphParts(scaffoldData.text).filter(p => p.responseKey);
      const next = blanks.find(b => {
        const v = String(safeRespVal(currentRespMap, b.responseKey) || '').trim();
        return !v || _scaffoldIsNonEffort(v);
      });
      return next ? String(next.responseKey) : null;
    }
    for (let idx = 0; idx < usableItems.length; idx += 1) {
      if (!isVisibleItem(usableItems[idx])) continue;
      const v = String(safeRespVal(currentRespMap, idx) || '').trim();
      if (!v || _scaffoldIsNonEffort(v)) return String(idx);
    }
    return null;
  })();
  const jumpToNextScaffoldBlank = () => {
    if (nextUnfilledScaffoldKey == null || typeof document === 'undefined') return;
    const sel = `[data-scaffold-response-key="${String(nextUnfilledScaffoldKey).replace(/"/g, '')}"]`;
    const target = document.querySelector(sel);
    if (!target) return;
    const reduce = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (typeof target.scrollIntoView === 'function') target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    if (typeof target.focus === 'function') {
      try { target.focus({ preventScroll: true }); } catch (_) { target.focus(); }
    }
  };
  const bt = s => (bionicOn && typeof s === 'string' && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function') ? window.__alloBionicReact(s) : s;
  return (
                  <div ref={scaffoldRootRef} className="space-y-6" data-sentence-frames-view="true" data-scaffolds-learner={!isTeacherMode || undefined}>
                      {scaffoldSrMsg ? <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">{scaffoldSrMsg}</div> : null}
                      <div className={`no-print print:hidden p-4 rounded-lg border mb-6 flex flex-wrap justify-between items-center gap-4 ${isTeacherMode ? 'bg-rose-50 border-rose-100' : 'bg-slate-50 border-slate-200'}`} data-help-key="scaffolds_goal_panel">
                        {isTeacherMode && <p className="text-sm text-rose-800 flex-grow"><strong>{label('about.udl_action_title', 'Action & Expression')}</strong> {label('about.udl_action_desc', 'Options for interacting with materials, expressing ideas, and planning and monitoring work.')}</p>}
                        {!effectiveEditingScaffolds && !isSessionOpen && draftStats.total > 0 && (
                            <div data-scaffolds-progress data-frames-progress="true" role="status" aria-live="polite" aria-atomic="true" className="no-print print:hidden flex flex-wrap items-center gap-2">
                                <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${draftStats.filled === draftStats.total ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-white text-indigo-900 border-indigo-200'}`}>
                                    <bdi dir="auto">{(draftStats.filled === draftStats.total
                                      ? '✓ ' + label(draftStats.isParagraph ? 'scaffolds.all_blanks_filled' : 'scaffolds.all_prompts_started', draftStats.isParagraph ? 'All {total} blanks filled' : 'All {total} prompts started')
                                      : label(draftStats.isParagraph ? 'scaffolds.blanks_progress' : 'scaffolds.prompts_progress', draftStats.isParagraph ? '{filled} / {total} blanks filled' : '{filled} / {total} prompts started')).replace('{filled}', String(draftStats.filled)).replace('{total}', String(draftStats.total))}</bdi>
                                </span>
                                {review && (sent || review.ready) && (
                                    <span data-writing-status={sent ? 'submitted' : 'ready'} className="text-xs font-bold text-indigo-900">{reviewLabel}</span>
                                )}
                                {nextUnfilledScaffoldKey != null && (
                                    <button
                                        type="button"
                                        data-scaffold-next-blank="true"
                                        onClick={jumpToNextScaffoldBlank}
                                        className="no-print print:hidden min-h-11 inline-flex items-center gap-1 rounded-full border border-rose-300 bg-white px-3 py-1 text-xs font-bold text-rose-900 hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 transition-colors motion-reduce:transition-none"
                                    >
                                        {draftStats.isParagraph ? label('scaffolds.next_blank', 'Next blank') : label('scaffolds.next_prompt', 'Next prompt')} →
                                    </button>
                                )}
                            </div>
                        )}
                        {!isTeacherMode && <>
                            {!draftToolsOpen && (speakingDraft || sfAudio?.isPlaying) && (
                                <button type="button" data-scaffolds-stop className="rounded-lg border px-3 text-sm font-semibold"
                                  onClick={() => { if (speakingDraft) handleListenAssembledDraft(); if (sfAudio?.isPlaying) sfAudio.stop(); draftToolsToggle.current?.focus(); }}>
                                    {label('common.stop', 'Stop')}
                                </button>
                            )}
                            <button type="button" ref={draftToolsToggle} data-scaffolds-draft-toggle aria-expanded={draftToolsOpen} aria-controls={'draft-tools-' + scaffoldResourceId}
                              className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-900 hover:bg-indigo-100"
                              onClick={() => setDraftToolsOpen(open => !open)}>
                                {label('scaffolds.my_draft', 'My draft')}
                            </button>
                        </>}
                        {studentWorkStatus === 'error' && (
                            <div role="status" aria-live="polite" aria-atomic="true" className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-red-700">
                                <span>{label('scaffolds.save_failed', 'Your answers could not be saved on this device.')}</span>
                                {typeof onRetrySave === 'function' && <button type="button" data-scaffolds-retry-btn="true" onClick={() => { retryFocusedRef.current = true; onRetrySave(); }} className="min-h-11 rounded border border-red-300 px-2 py-1 underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600">{label('common.retry', 'Try again')}</button>}
                            </div>
                        )}
                        <div className="flex flex-wrap items-center gap-3 ms-auto"
                          data-scaffolds-draft-actions={isTeacherMode ? undefined : draftToolsOpen ? 'open' : 'closed'}
                          id={isTeacherMode ? undefined : 'draft-tools-' + scaffoldResourceId}
                          onKeyDown={event => {
                              if (event.key !== 'Escape' || event.defaultPrevented || event.nativeEvent?.isComposing || !draftToolsOpen || !draftToolsToggle.current?.getClientRects().length) return;
                              event.preventDefault();
                              event.stopPropagation();
                              draftToolsToggle.current.focus();
                              setDraftToolsOpen(false);
                          }}>
                            {!isTeacherMode && !isSessionOpen && draftStats.words > 0 && (
                                <span data-writing-words="" className="text-xs font-semibold text-rose-800">{draftStats.words} {draftStats.words === 1 ? label('common.word', 'word') : label('common.words', 'words')}</span>
                            )}
                            {KR && sfAudio && sfAudio.totalCount > 0 && (
                                <KR.KaraokeAudioControls audio={sfAudio} isTeacherMode={!!isTeacherMode} t={t} />
                            )}
                            {isTeacherMode && !effectiveEditingScaffolds && hideTranslationsForStudents && (
                                <span data-scaffolds-translations-locked="true" className="inline-flex items-center gap-1 rounded-full border border-violet-300 bg-violet-50 px-2.5 py-1 text-xs font-bold text-violet-900">
                                    {label('quiz.ui.translations_hidden_from_students', 'Translations hidden from students')}
                                </span>
                            )}
                            {canToggleTranslations && (
                                <button
                                    type="button"
                                    data-scaffolds-translation-toggle={translationsHidden ? 'hidden' : 'shown'}
                                    onClick={() => setTranslationChoice({ id: scaffoldResourceId, setting: hideTranslationsForStudents, hidden: !translationsHidden })}
                                    className="no-print min-h-11 flex items-center gap-1.5 rounded-full border border-indigo-300 bg-white px-3 py-1.5 text-xs font-bold text-indigo-800 hover:bg-indigo-50 transition-colors motion-reduce:transition-none shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                >
                                    <Languages size={14} aria-hidden="true" />
                                    {translationsHidden ? label('quiz.show_translations', 'Show translations') : label('quiz.hide_translations', 'Hide translations')}
                                </button>
                            )}
                            {['saving', 'saved'].includes(studentWorkStatus) && (
                                <div role="status" aria-live="polite" aria-atomic="true" className={`flex flex-wrap items-center gap-1.5 text-xs font-bold ${studentWorkStatus === 'saving' ? 'text-rose-700' : 'text-green-700'}`}>
                                    {studentWorkStatus === 'saving' ? <><RefreshCw size={12} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> {t('status.saving')}</>
                                      : <><CheckCircle2 size={12} aria-hidden="true" /> {t('status.saved')}</>}
                                </div>
                            )}
                            {!isTeacherMode && (
                                <>
                                <button
                                    type="button"
                                    onClick={handleResetScaffolds}
                                    data-help-key="scaffolds_reset"
                                    className="min-h-11 flex items-center gap-1 text-xs font-bold text-rose-700 hover:text-rose-800 bg-white border border-rose-300 hover:bg-rose-50 px-3 py-1.5 rounded-full transition-colors motion-reduce:transition-none shadow-sm focus-visible:outline-2 focus-visible:outline-rose-600 focus-visible:outline-offset-2 focus-visible:ring-2 focus-visible:ring-rose-600"
                                    title={t('scaffolds.clear_all')}
                                    aria-label={`${t('common.reset') || 'Reset'} — ${t('scaffolds.clear_all') || 'Clear all answers'}`}
                                >
                                    <RefreshCw size={12} aria-hidden="true" /> {t('common.reset') || 'Reset'}
                                </button>
                                <button
                                    type="button"
                                    data-scaffolds-listen-draft
                                    disabled={!hasAssembledDraft && !speakingDraft}
                                    aria-pressed={speakingDraft}
                                    onClick={handleListenAssembledDraft}
                                    className={`min-h-11 flex items-center gap-1 text-xs font-bold border px-3 py-1.5 rounded-full transition-colors motion-reduce:transition-none shadow-sm disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 focus-visible:ring-offset-2 ${speakingDraft ? 'bg-rose-100 text-rose-900 border-rose-400 hover:bg-rose-200' : 'bg-white text-indigo-800 border-indigo-300 hover:bg-indigo-50'}`}
                                    title={speakingDraft ? label('common.stop', 'Stop reading') : label('scaffolds.listen_draft_aria', 'Listen to my draft')}
                                    aria-label={speakingDraft ? label('a11y.stop_reading', 'Stop reading') : label('scaffolds.listen_draft_aria', 'Listen to my draft')}
                                >
                                    <span aria-hidden="true">{speakingDraft ? '⏹️' : '🔊'}</span>
                                    {speakingDraft ? label('common.stop', 'Stop') : label('scaffolds.listen_draft', 'Listen to draft')}
                                </button>
                                <button
                                    type="button"
                                    data-scaffolds-copy-draft
                                    disabled={!hasAssembledDraft}
                                    onClick={handleCopyAssembledDraft}
                                    className="min-h-11 flex items-center gap-1 text-xs font-bold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed px-3 py-1.5 rounded-full transition-colors motion-reduce:transition-none shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 focus-visible:ring-offset-2"
                                    title={label('scaffolds.copy_draft', 'Copy my draft')}
                                    aria-label={label('scaffolds.copy_draft', 'Copy my draft')}
                                >
                                    {draftCopied ? <CheckCircle2 size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
                                    {draftCopied ? label('common.copied', 'Copied!') : label('scaffolds.copy_draft', 'Copy my draft')}
                                </button>
                                <button
                                    type="button"
                                    data-scaffolds-download-portfolio
                                    disabled={!scaffoldDraftAudit || scaffoldDraftAudit.answeredCount === 0}
                                    onClick={handleDownloadWritingPortfolio}
                                    className="min-h-11 flex items-center gap-1 text-xs font-bold text-indigo-800 bg-white border border-indigo-300 hover:bg-indigo-50 disabled:opacity-50 disabled:cursor-not-allowed px-3 py-1.5 rounded-full transition-colors motion-reduce:transition-none shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 focus-visible:ring-offset-2"
                                    title={label('scaffolds.download_portfolio_title', 'Download an offline-safe HTML writing portfolio')}
                                    aria-label={label('scaffolds.download_portfolio_aria', 'Download writing portfolio HTML')}
                                >
                                    📄 {label('scaffolds.download_portfolio', 'Download Portfolio')}
                                </button>
                                {review && <button type="button" data-scaffolds-review-link=""
                                    className="rounded-full border border-indigo-300 bg-white px-3 py-1.5 text-xs font-bold text-indigo-900"
                                    onClick={() => focusWriting(reviewHeading.current)}>
                                    {label('scaffolds.review_check','Review my draft')}
                                </button>}
                                {textAiUsable && (
                                <button
                                    ref={gradingTriggerRef}
                                    type="button"
                                    onClick={() => {
                                        if (typeof document !== 'undefined' && document.activeElement && document.activeElement !== document.body && document.activeElement !== document.documentElement) {
                                            draftOpenerRef.current = document.activeElement;
                                        } else {
                                            draftOpenerRef.current = gradingTriggerRef.current;
                                        }
                                        if (typeof launchGradingSession === 'function') launchGradingSession();
                                    }}
                                    data-help-key="scaffolds_grading"
                                    className={`min-h-11 flex items-center gap-1 text-xs font-bold text-white bg-rose-700 hover:bg-rose-800 px-3 py-1.5 rounded-full transition-all motion-reduce:transition-none shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 focus-visible:ring-offset-2 ${isScaffoldComplete ? 'animate-pulse motion-reduce:animate-none ring-4 ring-rose-300 shadow-lg scale-105' : ''}`}
                                    title={label('scaffolds.feedback_purpose', 'Get AI feedback on your draft. This does not submit your work to your teacher.')}
                                    aria-label={label('scaffolds.get_draft_feedback', 'Get feedback on my draft')}
                                >
                                    <Sparkles size={12} aria-hidden="true" className="text-amber-200" /> {label('scaffolds.get_draft_feedback', 'Get feedback on my draft')}
                                </button>
                                )}
                                </>
                            )}
                            {!effectiveEditingScaffolds && Boolean(framesCopyText) && (
                                <button
                                    type="button"
                                    data-scaffolds-copy-draft
                                    data-frames-copy="true"
                                    onClick={handleCopyAssembledDraft}
                                    className="min-h-11 flex items-center gap-1 text-xs font-bold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 px-3 py-1.5 rounded-full transition-colors motion-reduce:transition-none shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 focus-visible:ring-offset-2"
                                    title={hasTypedWriting ? label('scaffolds.copy_draft_title', 'Copy your completed writing draft') : label('scaffolds.copy_frames_title', 'Copy writing frames as plain text')}
                                    aria-label={hasTypedWriting ? label('scaffolds.copy_draft_aria', 'Copy my completed writing') : label('scaffolds.copy_frames_aria', 'Copy writing frames')}
                                >
                                    {draftCopied ? <span aria-hidden="true">✓</span> : <Copy size={12} aria-hidden="true" />}{' '}
                                    {draftCopied ? label('common.copied_short', 'Copied') : (hasTypedWriting ? label('scaffolds.copy_writing', 'Copy writing') : label('scaffolds.copy_frames', 'Copy frames'))}
                                </button>
                            )}
                            {isTeacherMode && (
                            <>
                            {!effectiveEditingScaffolds && (
                              <button
                                type="button"
                                data-sentence-frames-open-offline="true"
                                onClick={() => {
                                  const clean = (s) => String(s == null ? '' : s).replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
                                  const topic = clean(generatedContent?.title || generatedContent?.config?.topic || scaffoldData?.frameType || 'Tiered Writing').slice(0, 80);
                                  let frames = [];
                                  if (scaffoldData?.mode === 'paragraph' && typeof scaffoldData?.text === 'string') {
                                    frames = scaffoldData.text.split(/(?<=[.!?])\s+|\n+/).map(clean).filter(Boolean).slice(0, 8);
                                  } else if (Array.isArray(usableItems)) {
                                    frames = usableItems.filter(isUsableItem).map((it) => {
                                      if (typeof it === 'string') return clean(it);
                                      return clean(it && (it.frame || it.text || it.starter || it.prompt || ''));
                                    }).filter(Boolean).slice(0, 8);
                                  }
                                  if (!frames.length) return;
                                  const prompt = clean(scaffoldData?.prompt || scaffoldData?.instructions || ('Write your response about ' + topic + ' using the sentence frames.')).slice(0, 200);
                                  const starters = frames.slice(0, 4).map((f) => f.split('___')[0].trim()).filter(Boolean);
                                  const base = (typeof window !== 'undefined' && /^(?:localhost|127\.0\.0\.1)$/i.test(window.location?.hostname || ''))
                                    ? './packets-choice.html'
                                    : 'https://alloflow-cdn.pages.dev/packets-choice.html';
                                  let url = base + '#activity=tiered_writing&topic=' + encodeURIComponent(topic)
                                    + '&prompt=' + encodeURIComponent(prompt)
                                    + '&frames=' + encodeURIComponent(frames.join('\n').slice(0, 1800))
                                    + '&from=alloflow';
                                  if (starters.length) url += '&starters=' + encodeURIComponent(starters.join('\n').slice(0, 800));
                                  if (Array.isArray(wordBank) && wordBank.length) url += '&bank=' + encodeURIComponent(wordBank.slice(0, 20).join(', '));
                                  if (typeof window !== 'undefined' && typeof window.open === 'function') window.open(url, '_blank', 'noopener,noreferrer');
                                }}
                                title={label('scaffolds.open_offline_writing_title', 'Open in AlloFlow Packets to build a zero-AI offline student Tiered Writing (.html) file')}
                                className="no-print min-h-11 flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-white border border-emerald-300 hover:bg-emerald-50 px-3 py-1.5 rounded-full transition-colors motion-reduce:transition-none shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                              >
                                <span>Offline Writing Packet</span><span aria-hidden="true">→</span>
                              </button>
                            )}
                            {canMutateScaffolds && (
                              <div
                                data-scaffolds-mode-toggle
                                role="group"
                                aria-label={label('scaffolds.mode_toggle_aria', 'Scaffold format')}
                                className="inline-flex rounded-full border border-rose-200 bg-white p-0.5"
                                onKeyDown={(e) => {
                                  if (e.defaultPrevented || e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
                                  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') return;
                                  const btns = Array.from(e.currentTarget.querySelectorAll('button[data-scaffolds-mode]:not([disabled])'));
                                  const idx = btns.indexOf(e.target);
                                  if (idx === -1 || btns.length < 2) return;
                                  let rtl = false;
                                  try { rtl = getComputedStyle(e.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
                                  const next = e.key === 'Home' ? 0 : e.key === 'End' ? btns.length - 1
                                    : (idx + (e.key === 'ArrowRight' ? 1 : -1) * (rtl ? -1 : 1) + btns.length) % btns.length;
                                  e.preventDefault();
                                  btns[next]?.focus();
                                }}
                              >
                                <button
                                  type="button"
                                  data-scaffolds-mode="list"
                                  aria-pressed={scaffoldData?.mode !== 'paragraph'}
                                  onClick={() => handleSwitchScaffoldMode('list')}
                                  className={`min-h-11 rounded-full px-3 py-1 text-xs font-bold transition-colors ${scaffoldData?.mode !== 'paragraph' ? 'bg-rose-700 text-white' : 'text-rose-800 hover:bg-rose-50'}`}
                                >
                                  {label('scaffolds.mode_list', 'Starters / Prompts')}
                                </button>
                                <button
                                  type="button"
                                  data-scaffolds-mode="paragraph"
                                  aria-pressed={scaffoldData?.mode === 'paragraph'}
                                  onClick={() => handleSwitchScaffoldMode('paragraph')}
                                  className={`min-h-11 rounded-full px-3 py-1 text-xs font-bold transition-colors ${scaffoldData?.mode === 'paragraph' ? 'bg-rose-700 text-white' : 'text-rose-800 hover:bg-rose-50'}`}
                                >
                                  {label('scaffolds.mode_paragraph', 'Paragraph Frame')}
                                </button>
                              </div>
                            )}
                            {canMutateScaffolds && scaffoldData?.mode === 'list' && (
                              <button
                                type="button"
                                data-scaffolds-add
                                onClick={handleAddScaffoldItem}
                                className="min-h-11 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-white text-rose-800 border border-rose-300 hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 transition-colors motion-reduce:transition-none shadow-sm"
                              >
                                <span aria-hidden="true">+</span> {label('scaffolds.add_prompt', 'Add prompt')}
                              </button>
                            )}
                            <button
                                type="button"
                                onClick={handleToggleIsEditingScaffolds}
                                aria-pressed={isEditingScaffolds}
                                data-help-key="scaffolds_edit_toggle"
                                className={`min-h-11 flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all motion-reduce:transition-none shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 ${isEditingScaffolds ? 'bg-rose-700 text-white hover:bg-rose-800' : 'bg-white text-rose-700 border border-rose-300 hover:bg-rose-50'}`}
                            >
                                {isEditingScaffolds ? <CheckCircle2 size={14} aria-hidden="true" /> : <Pencil size={14} aria-hidden="true" />}
                                {isEditingScaffolds ? (t('common.done_editing') || 'Done Editing') : (t('scaffolds.edit') || 'Edit Scaffolds')}
                            </button>
                            </>
                            )}
                            {!isTeacherMode && textAiUsable && <p data-scaffold-feedback-purpose className="text-sm text-slate-700">{label('scaffolds.feedback_purpose','Get AI feedback on your draft. This does not submit your work to your teacher.')}</p>}
                            {!isTeacherMode && scaffoldDraftAudit && scaffoldDraftAudit.answeredCount > 0 && (
                                <div data-scaffolds-evidence-chip className="flex flex-wrap items-center gap-2 rounded-lg border border-rose-200 bg-rose-50/70 px-3 py-2 text-xs text-rose-950">
                                    {scaffoldDraftAudit.hasReasoningOrEvidence && <span className="font-bold">{label('scaffolds.reasoning_detected', 'Check that your evidence supports your idea.')}</span>}
                                    <span className="text-slate-600">{Number.isFinite(conventionsWeight)
                                      ? label('scaffolds.conventions_weight', 'Writing conventions count for {percent}% of the rubric.').replace('{percent}', String(conventionsWeight))
                                      : label('scaffolds.udl_conventions_note', 'Focus on explaining your ideas. Spelling is for practice.')}</span>
                                </div>
                            )}
                        </div>
                    </div>
                    {isTeacherMode && !effectiveEditingScaffolds && !isSessionOpen && props.adjustmentPanel}
                    {draftCrisisNotice && (
                        <div role="alert" data-scaffolds-crisis-notice className="rounded-xl border-2 border-rose-500 bg-rose-50 p-3 text-sm font-semibold text-rose-900">
                            {draftCrisisNotice}
                        </div>
                    )}
                    {isTeacherMode && !textAiUsable && typeof window !== 'undefined' && window.AlloAiSetupNotice && (
                        <window.AlloAiSetupNotice kind="text" t={t} />
                    )}
                    {canMutateScaffolds && (hasScaffoldTranslations || hideTranslationsForStudents) && (
                        <div data-scaffolds-delivery-settings className="bg-violet-50 border border-violet-200 rounded-xl p-3 space-y-1">
                            <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                                <input
                                    type="checkbox"
                                    data-scaffolds-hide-translations-toggle
                                    aria-describedby="scaffolds-hide-translations-help"
                                    checked={hideTranslationsForStudents}
                                    onChange={(e) => handleToggleHideTranslationsForStudents(e.target.checked)}
                                />
                                {label('quiz.ui.hide_translations_from_students', 'Hide translations from students')}
                            </label>
                            <p id="scaffolds-hide-translations-help" className="text-xs text-slate-700">
                                {label('scaffolds.hide_translations_from_students_help', 'Students cannot turn translations on, including in student copies you print or download. Leave this off if a student relies on translations. If you have already shared this resource, share it again.')}
                            </p>
                        </div>
                    )}
                    {canMutateScaffolds && (
                        <div data-scaffolds-edit-wordbank-wrap className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 space-y-1.5">
                            <label htmlFor={`scaffold-wb-edit-${generatedContent?.id}`} className="block text-xs font-bold text-amber-950 uppercase tracking-wider">
                                {label('scaffolds.edit_word_bank_label', 'Word bank (optional — comma-separated terms)')}
                            </label>
                            <input
                                id={`scaffold-wb-edit-${generatedContent?.id}`}
                                data-scaffolds-edit-wordbank
                                type="text"
                                defaultValue={wordBank.join(', ')}
                                key={`wb-${generatedContent?.id}-${wordBank.length === 0 ? 'empty' : 'filled'}`}
                                onBlur={(e) => handleWordBankEditChange(e.target.value)}
                                onKeyDown={(e) => { if (e.key === 'Enter' && !e.isComposing && !e.nativeEvent?.isComposing) { e.preventDefault(); handleWordBankEditChange(e.currentTarget.value); } }}
                                placeholder={label('scaffolds.edit_word_bank_placeholder', 'e.g., claim, evidence, reasoning, however, because')}
                                className="w-full min-h-11 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-sm text-slate-800 focus:border-rose-600 focus:ring-2 focus:ring-rose-200"
                            />
                        </div>
                    )}
                    {wordBank.length > 0 && (
                        <section data-scaffold-word-bank data-karaoke-active={sfAudio && sfAudio.isPlaying && sfAudio.activeGroupKey === 'wordbank' ? 'true' : undefined} aria-labelledby={wordBankHeadingId} className={`rounded-xl p-4 border transition-colors motion-reduce:transition-none ${sfAudio && sfAudio.isPlaying && sfAudio.activeGroupKey === 'wordbank' ? 'bg-amber-100/80 border-amber-500 ring-2 ring-amber-400' : 'bg-amber-50 border-amber-200'}`}>
                            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                                <div className="flex items-center gap-2">
                                    <h4 id={wordBankHeadingId} className="text-xs font-bold text-amber-900 uppercase tracking-wider">{label('scaffolds.word_bank', 'Word bank')}</h4>
                                    {!isTeacherMode && !showDraftFeedback && (
                                        <span data-scaffold-word-bank-count className={`text-xs font-bold px-2 py-0.5 rounded-full border ${usedWordBankCount === wordBank.length ? 'bg-emerald-100 text-emerald-900 border-emerald-300' : 'bg-white text-amber-900 border-amber-300'}`}>
                                            {label('scaffolds.word_bank_used_count', '{used}/{total} used').replace('{used}', String(usedWordBankCount)).replace('{total}', String(wordBank.length))}
                                        </span>
                                    )}
                                </div>
                                {canInsertWord && (
                                    <span className="text-xs font-medium text-amber-800">{label('scaffolds.word_bank_hint', 'Click a word to insert it into your active response box')}</span>
                                )}
                            </div>
                            <ul
                                className="flex flex-wrap gap-2"
                                onKeyDown={(e) => {
                                    if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
                                    if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
                                    const btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])'));
                                    const cur = btns.indexOf(e.target);
                                    if (cur < 0 || btns.length < 2) return;
                                    let rtl = false;
                                    try { rtl = getComputedStyle(e.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
                                    let nextIdx = cur;
                                    if (e.key === 'Home') nextIdx = 0;
                                    else if (e.key === 'End') nextIdx = btns.length - 1;
                                    else if (e.key === 'ArrowDown') nextIdx = (cur + 1) % btns.length;
                                    else if (e.key === 'ArrowUp') nextIdx = (cur - 1 + btns.length) % btns.length;
                                    else nextIdx = (cur + (e.key === 'ArrowRight' ? 1 : -1) * (rtl ? -1 : 1) + btns.length) % btns.length;
                                    e.preventDefault();
                                    btns[nextIdx]?.focus();
                                }}
                            >
                                {wordBank.map((word, i) => {
                                    const used = !showDraftFeedback && isWordBankTermUsed(word);
                                    return (
                                    <li key={i}>
                                        {canInsertWord ? (
                                            <button
                                                type="button"
                                                dir="auto"
                                                data-word-bank-used={used ? 'true' : 'false'}
                                                onMouseDown={(e) => e.preventDefault()}
                                                onClick={() => insertWordBankTerm(word)}
                                                aria-label={`${label('scaffolds.insert_word', 'Insert word')}: ${word}${used ? ' (' + label('scaffolds.word_used', 'used') + ')' : ''}`}
                                                className={`min-h-11 px-3 py-1.5 rounded-full border text-sm font-semibold active:scale-95 transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 cursor-pointer ${used ? 'bg-emerald-50 border-emerald-400 text-emerald-900 hover:bg-emerald-100' : 'bg-white border-amber-300 text-amber-950 hover:bg-amber-100 hover:border-amber-500'}`}
                                            >{used && <span aria-hidden="true" className="me-1 text-emerald-700">✓</span>}{bt(word)}</button>
                                        ) : (
                                            <span dir="auto" className="inline-block px-3 py-1 rounded-full bg-white border border-amber-300 text-sm font-semibold text-amber-950">{bt(word)}</span>
                                        )}
                                    </li>
                                    );
                                })}
                            </ul>
                        </section>
                    )}
                    {showTierFilter && (
                        <div data-scaffolds-tier-filter data-scaffold-tier="filter" role="group" aria-label={label('scaffolds.filter_by_tier', 'Filter writing supports by level')} className="flex flex-wrap items-center gap-2"
                            onKeyDown={(e) => {
                                if (e.isComposing || e.nativeEvent?.isComposing) return;
                                const btns = [...e.currentTarget.querySelectorAll('[data-tier-filter]')];
                                const idx = btns.indexOf(e.target);
                                if (idx < 0 || btns.length < 2) return;
                                const rtl = typeof getComputedStyle === 'function' && getComputedStyle(e.currentTarget).direction === 'rtl';
                                const nextKey = rtl ? 'ArrowLeft' : 'ArrowRight';
                                const prevKey = rtl ? 'ArrowRight' : 'ArrowLeft';
                                let nextIdx = -1;
                                if (e.key === nextKey || e.key === 'ArrowDown') nextIdx = (idx + 1) % btns.length;
                                else if (e.key === prevKey || e.key === 'ArrowUp') nextIdx = (idx - 1 + btns.length) % btns.length;
                                else if (e.key === 'Home') nextIdx = 0;
                                else if (e.key === 'End') nextIdx = btns.length - 1;
                                if (nextIdx < 0) return;
                                e.preventDefault();
                                btns[nextIdx]?.focus();
                            }}>
                            <span className="text-xs font-bold text-slate-600">{label('scaffolds.tier_filter_label', 'Level:')}</span>
                            <button
                                type="button"
                                data-tier-filter="all"
                                aria-pressed={effectiveTierFilter === 'all'}
                                onClick={() => { setActiveTierFilter('all'); announceScaffold(label('scaffolds.tier_filter_all_sr', 'Showing all writing supports')); }}
                                className={`min-h-11 px-3 py-1 rounded-full text-xs font-bold border transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 ${effectiveTierFilter === 'all' ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}`}
                            >{label('common.all', 'All')} ({draftStats.total})</button>
                            {presentTiers.map((tierKey) => (
                                <button
                                    key={tierKey}
                                    type="button"
                                    data-tier-filter={tierKey}
                                    aria-pressed={effectiveTierFilter === tierKey}
                                    onClick={() => { setActiveTierFilter(tierKey); announceScaffold(label('scaffolds.tier_filter_one_sr', 'Showing {tier} writing supports').replace('{tier}', label(TIER_LABELS[tierKey][0], TIER_LABELS[tierKey][1]))); }}
                                    className={`min-h-11 px-3 py-1 rounded-full text-xs font-bold border transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 ${effectiveTierFilter === tierKey ? 'bg-rose-700 text-white border-rose-700' : TIER_CLASSES[tierKey] + ' hover:opacity-90'}`}
                                >{label(TIER_LABELS[tierKey][0], TIER_LABELS[tierKey][1])} ({tierCounts[tierKey]})</button>
                            ))}
                            {effectiveTierFilter !== 'all' && (
                                <span data-scaffolds-tier-active="true" className="text-xs font-medium text-slate-600">
                                    {label('scaffolds.tier_filter_active_hint', 'Showing {tier} level only — choose All to see every frame.').replace('{tier}', label(TIER_LABELS[effectiveTierFilter][0], TIER_LABELS[effectiveTierFilter][1]))}
                                </span>
                            )}
                        </div>
                    )}
                    {showDraftFeedback ? (() => {
                        const effectiveDraftStatus = gradingSession.status === 'supported_criteria_met' ? 'mastery' : gradingSession.status;
                        const effectiveDraftScore = (gradingSession.feedback && typeof gradingSession.feedback.rawScore === 'number' && Number.isFinite(gradingSession.feedback.rawScore))
                            ? gradingSession.feedback.rawScore
                            : (typeof gradingSession.finalScore === 'number' && Number.isFinite(gradingSession.finalScore) ? gradingSession.finalScore : null);
                        const unmetCriteria = Array.isArray(gradingSession.feedback?.criteriaCheck?.unmetCriteria) ? gradingSession.feedback.criteriaCheck.unmetCriteria : [];
                        const feedbackNode = (
                        <div ref={draftPanelRef} data-scaffolds-draft-feedback-wrap="true" className="space-y-3">
                        <div data-scaffolds-supported-draft-note="true" role="note" className="rounded-lg border border-indigo-200 bg-indigo-50/80 px-3 py-2 text-xs text-indigo-950">
                            <strong>{label('scaffolds.supported_draft_label', 'Supported-draft progress:')}</strong>{' '}
                            {label('scaffolds.supported_draft_disclaimer', 'Feedback reflects your draft written with frames and starters. Meeting draft criteria shows strong supported progress and does not by itself establish independent mastery.')}
                        </div>
                        {unmetCriteria.length > 0 && (
                            <div data-scaffolds-unmet-criteria="true" role="status" className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-950">
                                {label('scaffolds.unmet_criteria_note', 'Criteria still below target (70%+ each needed to meet supported-draft criteria):')} {unmetCriteria.join(', ')}
                            </div>
                        )}
                        {showEvidence(null, '', true)}
                        <DraftFeedbackInterface
                            status={effectiveDraftStatus}
                            draftText={gradingSession.draftText}
                            setDraftText={setDraftText}
                            previousDraft={gradingSession.previousDraft}
                            gradingDetails={gradingSession.feedback}
                            draftCount={gradingSession.draftCount}
                            finalScore={effectiveDraftScore}
                            xpEarned={gradingSession.xpAwarded}
                            onSubmit={(...args) => {
                                if (checkDraftCrisis(gradingSession.draftText || assembleStudentDraft())) return;
                                if (typeof submitGradingSession === 'function') submitGradingSession(...args);
                            }}
                            onCancel={() => {
                                if (typeof setGradingSession === 'function') setGradingSession(prev => ownsSession(prev) ? { ...prev, isOpen: false } : prev);
                                restoreDraftOpenerFocus();
                            }}
                        />
                        </div>
                        );
                        return typeof ErrorBoundary === 'function'
                            ? <ErrorBoundary fallbackMessage={label('scaffolds.draft_feedback_error', 'Draft feedback encountered an error. Please try again.')}>{feedbackNode}</ErrorBoundary>
                            : feedbackNode;
                    })()
                    : generatedContent?.data?.mode === 'list' ? (
                        <div className="grid grid-cols-1 gap-4">
                             {effectiveEditingScaffolds && usableItems.filter(isUsableItem).length === 0 && (
                                 <div role="status" data-scaffolds-empty-edit className="rounded-xl border border-dashed border-rose-300 bg-rose-50/50 p-6 text-center space-y-3">
                                     <p className="text-sm font-semibold text-slate-800">{label('scaffolds.empty_edit_title', 'No writing prompts yet.')}</p>
                                     <p className="text-xs text-slate-600">{label('scaffolds.empty_edit_hint', 'Add sentence starters or discussion prompts by hand — or switch to Paragraph Frame above.')}</p>
                                     {canMutateScaffolds && (
                                         <button
                                             type="button"
                                             data-scaffolds-add-first
                                             onClick={handleAddScaffoldItem}
                                             className="min-h-11 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-rose-700 text-white hover:bg-rose-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 shadow-sm"
                                         >
                                             <span aria-hidden="true">+</span> {label('scaffolds.add_first_prompt', 'Add your first prompt')}
                                         </button>
                                     )}
                                 </div>
                             )}
                             {usableItems.map((item, idx) => {
                                 if (!isVisibleItem(item)) return null;
                            const studyLink = !isTeacherMode && !isParentMode && props.lessonStudy?.forItem(idx);
                                 const frameGroupKey = 'frame:' + idx;
                                 const isFrameActive = Boolean(sfAudio && sfAudio.isPlaying && sfAudio.activeGroupKey === frameGroupKey);
                                 const frameStartIdx = sfKaraokeModel.firstIndexByGroup[frameGroupKey];
                                 return (
                                 <div key={idx} data-karaoke-active={isFrameActive ? 'true' : undefined} className={`p-4 rounded-xl border shadow-sm transition-colors motion-reduce:transition-none ${isFrameActive ? 'bg-amber-50/50 border-amber-400 ring-2 ring-amber-400' : 'bg-white border-slate-400 hover:border-indigo-200'}`} data-help-key="scaffolds_item">
                                     <div data-scaffolds-row className="flex items-start gap-3">
                                         <div data-scaffolds-number className="bg-rose-100 text-rose-800 font-bold px-2 py-1 rounded text-xs shrink-0 mt-1">{visibleItemNumbers[idx]}</div>
                                         {!isTeacherMode && <div data-scaffolds-step id={`scaffold-step-${generatedContent.id}-${idx}`} className="text-sm font-bold text-indigo-800">
                                             <bdi dir="auto">{label('scaffolds.prompt_position', 'Prompt {number} of {total}').replace('{number}', String(visibleItemNumbers[idx])).replace('{total}', String(draftStats.total))}</bdi>
                                         </div>}
                                         <div className="w-full min-w-0">
                                            {tierOf(item) && <span data-scaffold-tier={tierOf(item)} className={`inline-block mb-1 px-2 py-0.5 rounded-full border text-xs font-bold uppercase tracking-wider ${TIER_CLASSES[tierOf(item)]}`}>{label(TIER_LABELS[tierOf(item)][0], TIER_LABELS[tierOf(item)][1])}</span>}
                                            {effectiveEditingScaffolds ? (
                                                <>
                                                    <div className="flex items-start gap-2">
                                                        <textarea
                                                            data-scaffolds-edit-item={idx}
                                                            aria-label={t('scaffolds.edit_item') || `Edit scaffold item ${idx + 1}`}
                                                            value={item.text}
                                                            placeholder={label('scaffolds.edit_item_placeholder', 'Write a sentence starter or prompt (e.g., One reason is ___ because ___)...')}
                                                            onChange={(e) => { if (typeof handleScaffoldChange === 'function') handleScaffoldChange(idx, 'text', e.target.value); }}
                                                            className="w-full text-lg font-medium text-slate-800 bg-transparent border border-slate-200 hover:border-slate-300 focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-600 rounded px-2 py-1 focus-visible:outline-2 focus-visible:outline-indigo-600 focus-visible:outline-offset-1 resize-none transition-all motion-reduce:transition-none font-serif"
                                                            rows={safeGetRows(item.text)}
                                                        />
                                                        {canMutateScaffolds && (
                                                            <button
                                                                type="button"
                                                                data-scaffolds-remove={idx}
                                                                onClick={() => handleRemoveScaffoldItem(idx)}
                                                                aria-label={`${label('scaffolds.remove_prompt', 'Remove prompt')} ${visibleItemNumbers[idx]}`}
                                                                title={label('scaffolds.remove_prompt', 'Remove prompt')}
                                                                className="min-w-11 min-h-11 shrink-0 inline-flex items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 text-xs font-bold"
                                                            >
                                                                <span aria-hidden="true">✕</span>
                                                            </button>
                                                        )}
                                                    </div>
                                                    {(item.text_en !== undefined || Boolean(leveledTextLanguage && leveledTextLanguage !== 'English')) && (
                                                        <textarea
                                                            {..._scaffoldTranslationAttributes(generatedContent)}
                                                            aria-label={t('scaffolds.edit_item_translation') || `Edit scaffold item ${idx + 1} translation`}
                                                            value={item.text_en || ''}
                                                            onChange={(e) => { if (typeof handleScaffoldChange === 'function') handleScaffoldChange(idx, 'text_en', e.target.value, true); }}
                                                            className="w-full text-sm text-slate-600 italic bg-transparent border border-transparent hover:border-slate-300 focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-600 rounded px-2 py-1 focus-visible:outline-2 focus-visible:outline-indigo-600 focus-visible:outline-offset-1 resize-none transition-all motion-reduce:transition-none"
                                                            rows={safeGetRows(item.text_en || '')}
                                                            placeholder={t('common.placeholder_translation')}
                                                        />
                                                    )}
                                                </>
                                            ) : (
                                                <>
                                                    <div data-scaffolds-question className="flex flex-wrap items-start justify-between gap-2 mb-1">
                                                        <div className="min-w-0 flex-1">
                                                            <p data-study-prompt={isTeacherMode ? undefined : idx} id={`scaffold-prompt-${generatedContent.id}-${idx}`} lang={leveledTextLanguage && leveledTextLanguage !== 'English' && typeof window !== 'undefined' && typeof window.languageToTTSCode === 'function' ? window.languageToTTSCode(leveledTextLanguage) : undefined} dir="auto" className="text-lg break-words font-medium text-slate-800 font-serif px-2 py-1">{bt(item.text)}</p>
                                                            {!translationsHidden && item.text_en && (
                                                                <div className="flex items-start gap-1.5 px-2">
                                                                    <p {..._scaffoldTranslationAttributes(generatedContent)} className="text-sm text-slate-600 italic flex-1 min-w-0">{bt(item.text_en)}</p>
                                                                    <button
                                                                        type="button"
                                                                        data-scaffolds-listen-translation={idx}
                                                                        data-help-key="scaffolds_listen_translation"
                                                                        aria-pressed={speakingTranslationKey === ('item:' + idx)}
                                                                        onClick={() => handleListenTranslation('item:' + idx, item.text_en)}
                                                                        aria-label={(speakingTranslationKey === ('item:' + idx) ? label('common.stop', 'Stop') : label('common.listen', 'Listen')) + ' ' + _scaffoldTranslationTarget(generatedContent) + ' ' + visibleItemNumbers[idx]}
                                                                        title={speakingTranslationKey === ('item:' + idx) ? label('common.stop', 'Stop') : (label('common.listen', 'Listen') + ' (' + _scaffoldTranslationTarget(generatedContent) + ')')}
                                                                        className={`no-print min-w-11 min-h-11 shrink-0 inline-flex items-center justify-center rounded-md border px-2 text-xs font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${speakingTranslationKey === ('item:' + idx) ? 'border-rose-300 bg-rose-100 text-rose-900 hover:bg-rose-200' : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700'}`}
                                                                    ><span aria-hidden="true">{speakingTranslationKey === ('item:' + idx) ? '⏹' : '🔊'}</span></button>
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div data-scaffolds-tools className="shrink-0 flex items-center gap-1.5"
                                                            role={isTeacherMode ? undefined : 'group'} aria-labelledby={isTeacherMode ? undefined : `scaffold-step-${generatedContent.id}-${idx}`}>
                                                            {studyLink && (
                                                                <button type="button" data-scaffolds-picture={idx}
                                                                    aria-label={label('scaffolds.view_diagram', 'See diagram') + (studyLink.label ? ': ' + studyLink.label : '')}
                                                                    title={studyLink.label || undefined}
                                                                    onClick={() => props.lessonStudy.travel(studyLink, studyLink.image)}
                                                                    className="no-print min-h-11 inline-flex items-center rounded-md border border-indigo-300 bg-indigo-50 px-2.5 py-1 text-sm font-semibold text-indigo-900 hover:bg-indigo-100">
                                                                    <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" style={{marginInlineEnd:5}}>
                                                                        <rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.5"/><path d="m4 18 5-4 3 2 4-5 5 6"/>
                                                                    </svg>
                                                                    {label('scaffolds.view_diagram', 'See diagram')}
                                                                </button>
                                                            )}
                                                            {sfAudio && frameStartIdx !== undefined && (
                                                                <button
                                                                    type="button"
                                                                    data-scaffolds-listen-frame={idx}
                                                                    data-help-key="scaffolds_listen_frame"
                                                                    aria-pressed={isFrameActive}
                                                                    onClick={() => isFrameActive ? sfAudio.stop() : sfAudio.playFrom(frameStartIdx)}
                                                                    aria-label={(isFrameActive ? label('common.stop', 'Stop') : label('common.listen', 'Listen')) + ' ' + visibleItemNumbers[idx]}
                                                                    title={isFrameActive ? label('common.stop', 'Stop') : label('a11y.read_aloud', 'Listen')}
                                                                    className={`no-print min-h-11 inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${isFrameActive ? 'border-rose-300 bg-rose-100 text-rose-900 hover:bg-rose-200' : 'border-slate-200 bg-slate-50 text-indigo-700 hover:bg-indigo-50'}`}
                                                                ><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                    {isFrameActive ? <rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/> : <path d="M11 4 6 9H3v6h3l5 5zM15 9a5 5 0 0 1 0 6m3-9a9 9 0 0 1 0 12"/>}
                                                                </svg><span>{isFrameActive ? label('common.stop', 'Stop') : label('common.listen', 'Listen')}</span></button>
                                                            )}
                                                            {typeof window !== 'undefined' && typeof window.AlloDictationButton === 'function' && (
                                                                <div data-scaffolds-dictate-wrap="true" className="shrink-0 opacity-85 hover:opacity-100 focus-within:opacity-100 transition-opacity motion-reduce:transition-none">
                                                                    {React.createElement(window.AlloDictationButton, {
                                                                        t,
                                                                        language: leveledTextLanguage,
                                                                        label: label('scaffolds.dictate_response', 'Dictate response'),
                                                                        className: '!border-slate-200 !bg-slate-50/70 hover:!bg-indigo-50 !text-slate-600 hover:!text-indigo-700 !shadow-none',
                                                                        onTranscript: (spoken) => {
                                                                            const clean = String(spoken || '').trim();
                                                                            if (!clean) return;
                                                                            const prev = String(studentResponses[generatedContent.id]?.[idx] || '');
                                                                            const tracked = activeFieldRef.current;
                                                                            const el = (tracked?.resourceId === generatedContent.id && tracked?.key === idx && tracked?.el?.isConnected)
                                                                              ? tracked.el
                                                                              : (scaffoldRootRef.current ? Array.from(scaffoldRootRef.current.querySelectorAll('[data-writing-key]')).find(node => node.dataset.writingKey === String(idx)) : null);
                                                                            const atCaret = el && tracked?.el === el && Number.isInteger(el.selectionEnd);
                                                                            const pos = atCaret ? Math.max(0, Math.min(prev.length, el.selectionEnd)) : prev.length;
                                                                            const before = prev.slice(0, pos);
                                                                            const after = prev.slice(pos);
                                                                            const lead = before && !/[\s(\[“‘]$/.test(before) ? ' ' : '';
                                                                            const trail = after && !/^[\s.,?!:)\]”’،؛؟]/.test(after) ? ' ' : '';
                                                                            const nextVal = before + lead + clean + trail + after;
                                                                            if (el && el.maxLength >= 0 && nextVal.length > el.maxLength) return;
                                                                            handleStudentInput(generatedContent.id, idx, nextVal);
                                                                            if (el && el.isConnected) {
                                                                              const caretPos = before.length + lead.length + clean.length;
                                                                              const restore = () => {
                                                                                restoreFocusRafRef.current = null;
                                                                                if (!el.isConnected) return;
                                                                                try {
                                                                                  el.focus();
                                                                                  if (typeof el.setSelectionRange === 'function') el.setSelectionRange(caretPos, caretPos);
                                                                                  if (typeof el.scrollIntoView === 'function') el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
                                                                                } catch (_) {}
                                                                              };
                                                                              if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
                                                                                if (restoreFocusRafRef.current != null && typeof window.cancelAnimationFrame === 'function') window.cancelAnimationFrame(restoreFocusRafRef.current);
                                                                                restoreFocusRafRef.current = window.requestAnimationFrame(restore);
                                                                              } else {
                                                                                restore();
                                                                              }
                                                                            }
                                                                        },
                                                                    })}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <textarea
                                                        data-scaffold-response-key={String(idx)}
                                                        aria-label={`${label('scaffolds.student_response', 'Student response')} ${visibleItemNumbers[idx]}`}
                                                        aria-describedby={`scaffold-prompt-${generatedContent.id}-${idx}`}
                                                        dir="auto"
                                                        value={studentResponses[generatedContent.id]?.[idx] || ''}
                                                        onFocus={(e) => { activeFieldRef.current = { resourceId: generatedContent.id, key: idx, el: e.currentTarget }; }}
                                                        onChange={(e) => handleStudentInput(generatedContent.id, idx, e.target.value)}
                                                        data-help-key="scaffolds_student_input"
                                                        data-writing-key={idx}
                                                        className="w-full mt-1.5 p-3 border border-slate-400 rounded-lg text-sm focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 focus-visible:outline-2 focus-visible:outline-indigo-600 focus-visible:outline-offset-2 resize-y bg-slate-50 focus:bg-white transition-colors motion-reduce:transition-none font-sans"
                                                        rows={3}
                                                        placeholder={isDiscussionPrompts ? label('scaffolds.discussion_placeholder', 'Write your response to the question...') : t('scaffolds.sentence_placeholder')}
                                                    />
                                                    {showEvidence(idx, visibleItemNumbers[idx])}
                                                </>
                                            )}
                                            <div className="mt-3 border-b border-slate-100 border-dashed w-full"></div>
                                         </div>
                                     </div>
                                 </div>
                                 );
                             })}
                        </div>
                    ) : (
                        <div data-karaoke-active={sfAudio && sfAudio.isPlaying && sfAudio.activeGroupKey === 'paragraph' ? 'true' : undefined} className={`p-4 sm:p-8 rounded-xl border shadow-sm transition-colors motion-reduce:transition-none ${sfAudio && sfAudio.isPlaying && sfAudio.activeGroupKey === 'paragraph' ? 'bg-amber-50/50 border-amber-400 ring-2 ring-amber-400' : 'bg-white border-slate-400'}`} data-help-key="scaffolds_paragraph_frame">
                            <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-4">{t('scaffolds.paragraph_frame') || 'Paragraph Frame'}</h4>
                            {effectiveEditingScaffolds ? (
                                <textarea
                                    aria-label={t('scaffolds.edit_paragraph_frame') || 'Edit paragraph frame text'}
                                    value={generatedContent?.data?.text ?? ''}
                                    placeholder={label('scaffolds.edit_paragraph_placeholder', 'Write a paragraph frame using [brackets] for fill-in blanks (e.g., First, [main idea] because [evidence].)...')}
                                    onChange={(e) => { if (typeof handleScaffoldTextChange === 'function') handleScaffoldTextChange('text', e.target.value); }}
                                    className="w-full text-lg leading-loose text-slate-800 font-serif bg-transparent border border-slate-200 hover:border-slate-300 focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-600 rounded px-2 py-1 focus-visible:outline-2 focus-visible:outline-indigo-600 focus-visible:outline-offset-1 resize-none transition-all motion-reduce:transition-none"
                                    rows={Math.max(4, safeGetRows(generatedContent?.data?.text))}
                                />
                            ) : (
                                <div lang={leveledTextLanguage && leveledTextLanguage !== 'English' && typeof window !== 'undefined' && typeof window.languageToTTSCode === 'function' ? window.languageToTTSCode(leveledTextLanguage) : undefined} className="text-lg leading-loose text-slate-800 font-serif px-2 py-1">
                                    {scaffoldParagraphParts(generatedContent?.data?.text).map(({ text: part, responseKey }, i) => (
                                        responseKey ?
                                        <input aria-label={`${label('common.enter_student_responses', 'Student response')} ${(i + 1) / 2}: ${part.replace(/[\[\]]/g, '')}`}
                                            key={i}
                                            data-scaffolds-para-blank="true"
                                            data-scaffold-response-key={String(responseKey)}
                                            data-writing-key={responseKey}
                                            type="text"
                                            value={safeRespVal(safeRespBucket(generatedContent?.id), responseKey) || ''}
                                            onFocus={(e) => { activeFieldRef.current = { resourceId: generatedContent?.id, key: responseKey, el: e.currentTarget }; if (props.lessonEvidence) setEvidenceBlank(responseKey); }}
                                            onKeyDown={(e) => {
                                                if (e.key !== 'Enter' || e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return;
                                                const blanks = scaffoldRootRef.current ? Array.from(scaffoldRootRef.current.querySelectorAll('[data-scaffolds-para-blank="true"]:not([disabled])')) : [];
                                                const curIdx = blanks.indexOf(e.currentTarget);
                                                if (curIdx >= 0 && curIdx < blanks.length - 1) {
                                                    e.preventDefault();
                                                    blanks[curIdx + 1]?.focus();
                                                }
                                            }}
                                            onChange={(e) => { if (typeof handleStudentInput === 'function') handleStudentInput(generatedContent?.id, responseKey, e.target.value); }}
                                            dir="auto" className="placeholder:text-current placeholder:opacity-100 placeholder:font-normal inline-block w-44 max-w-full min-h-11 border-b-2 border-slate-500 mx-1 text-center text-indigo-700 font-bold focus:border-indigo-600 focus-visible:outline-2 focus-visible:outline-indigo-600 focus-visible:outline-offset-2 focus-visible:ring-2 focus-visible:ring-indigo-600 bg-transparent min-w-[100px] px-1 focus:bg-indigo-50 rounded transition-colors motion-reduce:transition-none"
                                            placeholder={part.replace(/[\[\]]/g, '')}
                                        /> :
                                        <span key={i}>{bt(part)}</span>
                                    ))}
                                </div>
                            )}
                                {!effectiveEditingScaffolds && (
                                    <div className="mt-3 flex flex-wrap items-center gap-2">
                                        {paragraphEvidence()}
                                        {!isTeacherMode && typeof handleStudentInput === 'function' && typeof window !== 'undefined' && typeof window.AlloDictationButton === 'function' && scaffoldParagraphParts(generatedContent?.data?.text).some(p => p.responseKey) && (
                                            <div data-scaffolds-para-dictate-wrap="true" className="no-print shrink-0">
                                                {React.createElement(window.AlloDictationButton, {
                                                    t,
                                                    language: leveledTextLanguage,
                                                    label: label('scaffolds.dictate_response', 'Dictate response'),
                                                    className: '!border-slate-200 !bg-slate-50/70 hover:!bg-indigo-50 !text-slate-600 hover:!text-indigo-700 !shadow-none',
                                                    onTranscript: (spoken) => {
                                                        const clean = String(spoken || '').trim();
                                                        if (!clean) return;
                                                        const resId = generatedContent?.id;
                                                        const blanks = scaffoldParagraphParts(generatedContent?.data?.text).filter(p => p.responseKey);
                                                        if (!blanks.length) return;
                                                        const bucket = safeRespBucket(resId);
                                                        const tracked = activeFieldRef.current;
                                                        let targetKey = (tracked?.resourceId === resId && tracked?.el?.isConnected && blanks.some(b => String(b.responseKey) === String(tracked.key)))
                                                            ? tracked.key
                                                            : (blanks.find(b => !String(safeRespVal(bucket, b.responseKey) || '').trim()) || blanks[0]).responseKey;
                                                        const el = (tracked?.resourceId === resId && String(tracked?.key) === String(targetKey) && tracked?.el?.isConnected)
                                                            ? tracked.el
                                                            : (scaffoldRootRef.current ? Array.from(scaffoldRootRef.current.querySelectorAll('[data-writing-key]')).find(node => node.dataset.writingKey === String(targetKey)) : null);
                                                        if (el && (el.readOnly || el.disabled)) return;
                                                        const prev = String(safeRespVal(bucket, targetKey) || '');
                                                        const atCaret = el && tracked?.el === el && Number.isInteger(el.selectionEnd);
                                                        const pos = atCaret ? Math.max(0, Math.min(prev.length, el.selectionEnd)) : prev.length;
                                                        const before = prev.slice(0, pos);
                                                        const after = prev.slice(pos);
                                                        const lead = before && !/[\s(\[“‘]$/.test(before) ? ' ' : '';
                                                        const trail = after && !/^[\s.,?!:)\]”’،؛؟]/.test(after) ? ' ' : '';
                                                        const nextVal = before + lead + clean + trail + after;
                                                        if (el && el.maxLength >= 0 && nextVal.length > el.maxLength) return;
                                                        handleStudentInput(resId, targetKey, nextVal);
                                                        if (props.lessonEvidence) setEvidenceBlank(targetKey);
                                                        if (el && el.isConnected) {
                                                            const caretPos = before.length + lead.length + clean.length;
                                                            const restore = () => {
                                                                restoreFocusRafRef.current = null;
                                                                if (!el.isConnected) return;
                                                                try {
                                                                    el.focus();
                                                                    if (typeof el.setSelectionRange === 'function') el.setSelectionRange(caretPos, caretPos);
                                                                    if (typeof el.scrollIntoView === 'function') el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
                                                                } catch (_) {}
                                                            };
                                                            if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
                                                                if (restoreFocusRafRef.current != null && typeof window.cancelAnimationFrame === 'function') window.cancelAnimationFrame(restoreFocusRafRef.current);
                                                                restoreFocusRafRef.current = window.requestAnimationFrame(restore);
                                                            } else {
                                                                restore();
                                                            }
                                                        }
                                                    },
                                                })}
                                            </div>
                                        )}
                                    </div>
                                )}
                            {((effectiveEditingScaffolds && (Boolean(leveledTextLanguage && leveledTextLanguage !== 'English') || generatedContent?.data?.text_en !== undefined)) || (!translationsHidden && generatedContent?.data?.text_en)) && (
                                <div className="mt-8 pt-6 border-t border-slate-100">
                                    <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">{/^english$/i.test(_scaffoldTranslationTarget(generatedContent)) ? t('common.english_translation') : label('translate.companion_label', 'Companion translation') + ' (' + _scaffoldTranslationTarget(generatedContent) + ')'}</h4>
                                    {effectiveEditingScaffolds ? (
                                        <textarea
                                            {..._scaffoldTranslationAttributes(generatedContent)}
                                            aria-label={t('scaffolds.edit_paragraph_translation') || 'Edit paragraph frame translation'}
                                            value={generatedContent?.data?.text_en || ''}
                                            onChange={(e) => { if (typeof handleScaffoldTextChange === 'function') handleScaffoldTextChange('text_en', e.target.value); }}
                                            className="w-full text-slate-600 italic leading-relaxed bg-transparent border border-transparent hover:border-slate-300 focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-600 rounded px-2 py-1 focus-visible:outline-2 focus-visible:outline-indigo-600 focus-visible:outline-offset-2 resize-none transition-all motion-reduce:transition-none"
                                            rows={safeGetRows(generatedContent?.data?.text_en || '')}
                                            placeholder={t('common.placeholder_translation')}
                                        />
                                    ) : (
                                        !translationsHidden && generatedContent?.data?.text_en && (
                                            <div className="flex items-start justify-between gap-2">
                                                <p {..._scaffoldTranslationAttributes(generatedContent)} className="text-slate-600 italic leading-relaxed px-2 py-1 flex-1 min-w-0">{bt(generatedContent?.data?.text_en)}</p>
                                                <button
                                                    type="button"
                                                    data-scaffolds-listen-translation="paragraph"
                                                    data-help-key="scaffolds_listen_translation"
                                                    aria-pressed={speakingTranslationKey === 'paragraph'}
                                                    onClick={() => handleListenTranslation('paragraph', generatedContent?.data?.text_en)}
                                                    aria-label={(speakingTranslationKey === 'paragraph' ? label('common.stop', 'Stop') : label('common.listen', 'Listen')) + ' ' + _scaffoldTranslationTarget(generatedContent)}
                                                    title={speakingTranslationKey === 'paragraph' ? label('common.stop', 'Stop') : (label('common.listen', 'Listen') + ' (' + _scaffoldTranslationTarget(generatedContent) + ')')}
                                                    className={`no-print min-w-11 min-h-11 shrink-0 inline-flex items-center justify-center rounded-md border px-2 text-xs font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${speakingTranslationKey === 'paragraph' ? 'border-rose-300 bg-rose-100 text-rose-900 hover:bg-rose-200' : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700'}`}
                                                ><span aria-hidden="true">{speakingTranslationKey === 'paragraph' ? '⏹' : '🔊'}</span></button>
                                            </div>
                                        )
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                    {review && (
                        <section data-scaffolds-review={sent ? 'submitted' : review.ready ? 'ready' : 'started'}
                            aria-labelledby={'review-' + scaffoldResourceId} className="no-print rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-sm text-indigo-950">
                            <h3 id={'review-' + scaffoldResourceId} ref={reviewHeading} tabIndex={-1} className="font-bold text-base">
                                {reviewLabel}
                            </h3>
                            <p className="my-2" role="status">
                                {sent ? label('scaffolds.review_receipt','This version reached your teacher’s mailbox. You can keep writing.')
                                : review.delivery ? label('scaffolds.review_file','Your file is ready. Send it to your teacher to turn in this version.')
                                : review.changed ? label('scaffolds.review_changed','You changed this draft. Share your work again when you want your teacher to see these changes.')
                                : review.ready ? label('scaffolds.review_not_sent','You marked this draft for feedback. Check what you’ll share before sending it.')
                                : label('scaffolds.review_hint','Check your ideas. You can ask for feedback on an unfinished draft. Marking it ready does not send it.')}
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {!sent && draftStats.filled > 0 && <button type="button" data-writing-ready=""
                                    className="rounded-lg border border-indigo-800 bg-indigo-700 px-3 py-2 font-bold text-white"
                                    aria-disabled={!review.version}
                                    onClick={() => {
                                        if (review.version) review.toggle();
                                        else announceScaffold(label('scaffolds.review_wait','Review is unavailable right now. You can keep writing.'));
                                    }}>
                                    {review.ready ? label('scaffolds.review_undo','Return to draft') : label('scaffolds.review_mark','Mark ready for review')}
                                </button>}
                                {review.ready && typeof review.openSubmission === 'function' &&
                                  <button type="button" data-writing-share="" aria-haspopup="dialog"
                                    className="rounded-lg border border-indigo-400 bg-white px-3 py-2 font-semibold text-indigo-900"
                                    onClick={review.openSubmission}>
                                    {label('scaffolds.review_options','Submission options')}
                                  </button>}
                                <button type="button" data-writing-next="" className="rounded-lg border border-indigo-400 bg-white px-3 py-2 font-semibold text-indigo-900"
                                    onClick={keepWriting}>
                                    {review.next === null ? label('scaffolds.review_first','Read from the beginning') : label('scaffolds.review_next','Go to next blank')}
                                </button>
                            </div>
                            {!sent && draftStats.filled > 0 && !review.version &&
                              <p className="mt-2 text-xs">{label('scaffolds.review_wait','Review is unavailable right now. You can keep writing.')}</p>}
                        </section>
                    )}
                    {canViewRubric && (
                    <div className="mt-1 pt-4 border-t border-rose-100 animate-in motion-reduce:animate-none fade-in slide-in-from-bottom-4">
                        <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
                                <h4 className="font-bold text-rose-900 flex items-center gap-2">
                                <ClipboardList size={18} aria-hidden="true" className="text-rose-600"/> {isIndependentMode ? label('scaffolds.self_checklist', 'Self-Checklist') : label('scaffolds.rubric', 'Grading Rubric')}
                                </h4>
                                <div className="flex flex-wrap items-center gap-2">
                                    {canGenerateRubric && (
                                        <button
                                        type="button"
                                        onClick={handleGenerateRubric}
                                        disabled={isGeneratingRubric || !textAiUsable}
                                        title={!textAiUsable ? ((textAiDoor && textAiDoor.title) || label('sidebar.needs_ai_setup', 'Needs AI setup')) : undefined}
                                        aria-busy={!!isGeneratingRubric}
                                        className="min-h-11 text-xs bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-700 px-3 py-1.5 rounded-full font-bold transition-colors motion-reduce:transition-none flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                                        >
                                        {isGeneratingRubric ? <RefreshCw size={12} aria-hidden="true" className="animate-spin motion-reduce:animate-none"/> : <Sparkles size={12} aria-hidden="true"/>}
                                        {generatedContent?.data?.rubric
                                            ? (isIndependentMode ? label('scaffolds.regenerate_self_checklist', 'Regenerate Self-Checklist') : label('scaffolds.regenerate_rubric', 'Regenerate Rubric'))
                                            : (isIndependentMode ? label('scaffolds.generate_self_checklist', 'Generate Self-Checklist') : label('scaffolds.generate_rubric', 'Generate Rubric'))}
                                        </button>
                                    )}
                                    {generatedContent?.data?.rubric && (
                                        <>
                                            <button
                                                type="button"
                                                onClick={handleToggleRubricZoom}
                                                aria-pressed={!!rubricZoom}
                                                className={`min-h-11 text-xs flex items-center gap-1 px-3 py-1.5 rounded transition-colors motion-reduce:transition-none border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${rubricZoom ? 'bg-rose-100 text-rose-800 border-rose-300' : 'bg-white text-slate-700 hover:text-indigo-700 border-slate-400'}`}
                                                title={t('scaffolds.rubric_toggle_tooltip') || 'Toggle compact view'}
                                            >
                                                {rubricZoom ? <Maximize size={12} aria-hidden="true"/> : <Minimize size={12} aria-hidden="true"/>}
                                                {rubricZoom ? (t('scaffolds.rubric_normal') || 'Normal size') : (t('scaffolds.rubric_fit') || 'Fit to screen')}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => { if (typeof copyToClipboard === 'function') { copyToClipboard(generatedContent?.data?.rubric); announceScaffold(label('scaffolds.rubric_copied_sr', 'Rubric copied to clipboard.')); } }}
                                                className="min-h-11 text-xs flex items-center gap-1 bg-white text-slate-700 hover:text-indigo-700 border border-slate-400 hover:border-indigo-400 px-3 py-1.5 rounded transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                                title={t('scaffolds.rubric_copy_tooltip') || 'Copy text'}
                                            >
                                                <Copy size={12} aria-hidden="true"/> {t('scaffolds.rubric_copy') || 'Copy'}
                                            </button>
                                        </>
                                    )}
                                </div>
                        </div>
                        {isTeacherMode && !isParentMode && typeof handleScaffoldTextChange === 'function' && (
                            <div className="mb-3 rounded-lg border border-rose-200 bg-rose-50/70 p-3 flex flex-wrap items-center justify-between gap-2">
                                <label htmlFor={`scaffolds-conventions-${generatedContent?.id || 'active'}`} className="text-xs font-bold text-slate-800">
                                    {label('scaffolds.conventions_weight_label', 'Writing conventions weight (teacher setting):')}
                                </label>
                                <select
                                    id={`scaffolds-conventions-${generatedContent?.id || 'active'}`}
                                    data-scaffolds-conventions-select="true"
                                    value={['coaching_0', 'balanced_15', 'strict_35', 'language_50'].includes(generatedContent?.data?.conventionsPolicy) ? generatedContent.data.conventionsPolicy : 'coaching_0'}
                                    onChange={(e) => { const nextVal = e.target.value; handleScaffoldTextChange('conventionsPolicy', nextVal); }}
                                    className="min-h-11 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                >
                                    <option value="coaching_0">{label('scaffolds.conventions_0', 'Coaching only (0% — UDL default)')}</option>
                                    <option value="balanced_15">{label('scaffolds.conventions_15', 'Balanced conventions (15%)')}</option>
                                    <option value="strict_35">{label('scaffolds.conventions_35', 'Strict grammar & mechanics (35%)')}</option>
                                    <option value="language_50">{label('scaffolds.conventions_50', 'Language & grammar focus (50%)')}</option>
                                </select>
                            </div>
                        )}
                        {(generatedContent?.data?.rubric || effectiveEditingScaffolds) && (
                            <div data-scaffolds-rubric-box="true" className={`bg-white p-4 rounded-xl border border-slate-400 relative shadow-sm transition-all motion-reduce:transition-none ${rubricZoom ? 'text-xs' : ''}`}>
                                <style>{`
                                    .rubric-container { max-width: none !important; width: 100% !important; }
                                    .rubric-container > div { max-width: none !important; width: 100% !important; }
                                    .rubric-container table { width: 100% !important; max-width: none !important; table-layout: auto; }
                                    .rubric-container table th, .rubric-container table td { padding: ${rubricZoom ? '4px !important' : '0.625rem 0.75rem !important'}; line-height: ${rubricZoom ? '1.2 !important' : '1.45'}; vertical-align: top; }
                                    ${rubricZoom ? `
                                    .rubric-container h1, .rubric-container h2, .rubric-container h3 { font-size: 1em !important; margin: 0.5em 0 !important; }
                                    .rubric-container p { margin-bottom: 0.5em !important; }
                                    ` : ''}
                                `}</style>
                                {effectiveEditingScaffolds ? (
                                    <textarea
                                        data-scaffolds-rubric-editor="true"
                                        aria-label={t('scaffolds.edit_rubric') || 'Edit rubric'}
                                        value={generatedContent?.data?.rubric ?? ''}
                                        onChange={(e) => { if (typeof handleScaffoldTextChange === 'function') handleScaffoldTextChange('rubric', e.target.value); }}
                                        className="w-full text-sm bg-transparent border border-slate-400 hover:border-indigo-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600 focus:bg-slate-50 rounded p-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 resize-y font-medium text-slate-700 transition-all motion-reduce:transition-none font-mono"
                                        rows={Math.max(4, safeGetRows(generatedContent?.data?.rubric))}
                                        placeholder={label('scaffolds.rubric_placeholder', 'Write your own rubric criteria here (no AI required)...')}
                                    />
                                ) : (
                                    <div tabIndex={0} role="region" aria-label={t('scaffolds.rubric') || 'Rubric'} style={{ maxWidth: 'none', width: '100%' }} className="rubric-container w-full prose prose-sm max-w-none text-slate-700 leading-relaxed overflow-x-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
                                        {safeRenderFormatted(generatedContent?.data?.rubric)}
                                    </div>
                                )}
                            </div>
                        )}
                        {isTeacherMode && generatedContent?.data?.rubric && (
                            <div data-scaffolds-grader="true" className="mt-6 bg-indigo-50 border border-indigo-200 rounded-xl p-4 shadow-sm">
                                <h4 className="font-bold text-indigo-900 mb-1 flex items-center gap-2">
                                    <CheckCircle2 size={18} aria-hidden="true" className="text-indigo-600"/> {t('scaffolds.auto_grader') || 'AI Rubric Check'}
                                </h4>
                                <p id="scaffolds-rubric-check-note" data-scaffolds-rubric-note="true" className="text-sm text-slate-700 mb-3">{label('scaffolds.rubric_check_note', 'A quick first look at how this writing compares with the rubric. The AI can be wrong, so read the work yourself before you decide on a grade.')}</p>
                                {!gradingResult ? (
                                    <div className="space-y-3">
                                        <textarea
                                            aria-label={t('dashboard.grading.student_work_input') || 'Paste student work for grading'}
                                            value={studentWorkInput}
                                            onChange={(e) => setStudentWorkInput(e.target.value)}
                                            className="w-full p-3 text-sm border border-indigo-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 resize-y h-32 bg-white"
                                            placeholder={t('dashboard.grading.work_placeholder')}
                                        />
                                        <button
                                            type="button"
                                            onClick={handleAutoGrade}
                                            disabled={!studentWorkInput.trim() || isGrading || !textAiUsable}
                                            title={!textAiUsable ? ((textAiDoor && textAiDoor.title) || label('sidebar.needs_ai_setup', 'Needs AI setup')) : undefined}
                                            aria-busy={!!isGrading}
                                            aria-describedby="scaffolds-rubric-check-note"
                                            className="min-h-11 w-full bg-indigo-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors motion-reduce:transition-none disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                                        >
                                            {isGrading ? <RefreshCw size={16} aria-hidden="true" className="animate-spin motion-reduce:animate-none"/> : <Sparkles size={16} aria-hidden="true" className="text-amber-200 fill-current"/>}
                                            {isGrading ? (t('dashboard.grading.grade_work_loading') || 'Checking...') : (t('dashboard.grading.grade_work_btn') || 'Check Against Rubric')}
                                        </button>
                                    </div>
                                ) : (
                                    <div role="status" aria-live="polite" className="animate-in motion-reduce:animate-none fade-in slide-in-from-bottom-2">
                                        <div data-scaffolds-grader-card="true" className="bg-white rounded-lg border border-indigo-200 p-4 mb-4">
                                            <div className="flex justify-between items-center mb-4 border-b border-indigo-100 pb-2">
                                                <span className="font-bold text-indigo-900 text-lg">{t('dashboard.grading.total_score')}</span>
                                                <span className="bg-indigo-100 text-indigo-800 font-black px-3 py-1 rounded-full">{gradeText(gradingResult.totalScore)}</span>
                                            </div>
                                            <div className="space-y-3 mb-4">
                                                {gradeScores.map((s, i) => (
                                                    <div key={i} className="text-sm">
                                                        <div className="flex justify-between font-bold text-slate-700">
                                                            <span>{gradeText(s.criteria)}</span>
                                                            <span>{gradeText(s.score)}</span>
                                                        </div>
                                                        <p className="text-slate-600 text-xs italic">{bt(gradeText(s.comment))}</p>
                                                    </div>
                                                ))}
                                            </div>
                                            <div className="grid grid-cols-1 gap-3 text-sm">
                                                <div data-scaffolds-glow="true" className="bg-green-50 p-3 rounded border border-green-200">
                                                    <strong className="text-green-800 mb-1 flex items-center gap-1"><Sparkles size={12} aria-hidden="true"/> {t('dashboard.grading.glow_label')}</strong>
                                                    <p className="text-green-800">{bt(gradeText(gradeFeedback.glow))}</p>
                                                </div>
                                                <div data-scaffolds-grow="true" className="bg-orange-50 p-3 rounded border border-orange-200">
                                                    <strong className="text-orange-800 mb-1 flex items-center gap-1"><ArrowUpRight size={12} aria-hidden="true"/> {t('dashboard.grading.grow_label')}</strong>
                                                    <p className="text-orange-800">{bt(gradeText(gradeFeedback.grow))}</p>
                                                </div>
                                                {gradingResult?.verbatimCopyWarning && (
                                                    <div data-scaffolds-verbatim-warning="true" className="bg-amber-50 p-3 rounded border border-amber-300 text-xs font-semibold text-amber-950">
                                                        {label('scaffolds.verbatim_copy_notice', 'Originality check: A large share of this draft matches the lesson passage without quotation marks. Encourage short quoted citations paired with own-words explanation.')}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            data-scaffolds-grade-another="true"
                                            onClick={handleSetGradingResultToNull}
                                            className="min-h-11 text-xs font-semibold text-indigo-700 hover:text-indigo-900 underline w-full text-center rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                        >
                                            {t('dashboard.grading.grade_another') || 'Check Another Response'}
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                    )}
                  </div>
  );
}

SentenceFramesView.paragraphParts = scaffoldParagraphParts;
SentenceFramesView.serializeParagraph = serializeScaffoldParagraph;
SentenceFramesView.isParagraphComplete = isScaffoldParagraphComplete;
SentenceFramesView.helpers = {
  scaffoldParagraphParts,
  serializeScaffoldParagraph,
  isScaffoldParagraphComplete,
  isNonEffort: _scaffoldIsNonEffort,
  detectVerbatimCopy: _scaffoldDetectVerbatimCopy,
  scaffoldAuditDraft,
  scaffoldBuildPortfolioHtml
};
