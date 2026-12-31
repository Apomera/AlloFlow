/* Maine SLD Case Lab: educator practice with fictional records. */
const SLD_STYLE = `
.msld{--ink:#142f3c;--muted:#536773;--paper:#fff;--ground:#f1f5f4;--line:#d7e2e2;--accent:#086b64;--soft:#e7f3ef;--navy:#123c4b;position:fixed;inset:0;z-index:10050;background:rgba(8,24,35,.62);padding:18px;color:var(--ink);font:15px/1.55 system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}
.msld[data-dark=true],.theme-dark .msld,[data-theme="dark"] .msld,.msld[data-reading-theme=dark],html.dark body .msld,html.theme-dark body .msld,html[data-theme="dark"] body .msld,html[data-reading-theme="dark"] body .msld,html body.dark .msld,html body.theme-dark .msld,html body[data-theme="dark"] .msld,html body[data-reading-theme="dark"] .msld{--ink:#e5f1f4;--muted:#b7cbd1;--paper:#182e38;--ground:#10242e;--line:#395460;--accent:#74d5c2;--soft:#173f43;--navy:#0b2530;color-scheme:dark}
.msld[data-dark=true] .msld-step[aria-current=step] span:first-child,.theme-dark .msld .msld-step[aria-current=step] span:first-child,[data-theme="dark"] .msld .msld-step[aria-current=step] span:first-child,.msld[data-reading-theme=dark] .msld-step[aria-current=step] span:first-child,html.dark body .msld .msld-step[aria-current=step] span:first-child,html.theme-dark body .msld .msld-step[aria-current=step] span:first-child,html[data-theme="dark"] body .msld .msld-step[aria-current=step] span:first-child,html[data-reading-theme="dark"] body .msld .msld-step[aria-current=step] span:first-child,html body.dark .msld .msld-step[aria-current=step] span:first-child,html body.theme-dark .msld .msld-step[aria-current=step] span:first-child,html body[data-reading-theme="dark"] .msld .msld-step[aria-current=step] span:first-child{background:#74d5c2!important;color:#0b2530!important;border-color:#74d5c2!important}
html[data-reading-theme="dark"] body .msld .msld-primary{background:#74d5c2!important;color:#0b2530!important;border-color:#74d5c2!important}
.theme-contrast .msld,[data-theme="high-contrast"] .msld,.msld[data-reading-theme=highContrast],html.theme-contrast body .msld,html[data-theme="high-contrast"] body .msld,html[data-reading-theme="highContrast"] body .msld,html[data-reading-theme="highContrast"][class~="theme-contrast"] body .msld,html body.theme-contrast .msld,html body[data-theme="high-contrast"] .msld,html body[data-reading-theme="highContrast"] .msld{--ink:#ffffff;--muted:#ffff00;--paper:#000000;--ground:#000000;--line:#ffff00;--accent:#ffff00;--soft:#000000;--navy:#000000;color-scheme:dark}
.theme-contrast .msld .msld-head,[data-theme="high-contrast"] .msld .msld-head,.msld[data-reading-theme=highContrast] .msld-head,html[data-reading-theme="highContrast"] body .msld .msld-head,html[data-reading-theme="highContrast"][class~="theme-contrast"] body .msld .msld-head{border-bottom:2px solid #ffff00}
.theme-contrast .msld .msld-kicker,.theme-contrast .msld .msld-subtitle,[data-theme="high-contrast"] .msld .msld-kicker,[data-theme="high-contrast"] .msld .msld-subtitle,.msld[data-reading-theme=highContrast] .msld-kicker,.msld[data-reading-theme=highContrast] .msld-subtitle,html[data-reading-theme="highContrast"] body .msld .msld-kicker,html[data-reading-theme="highContrast"] body .msld .msld-subtitle,html[data-reading-theme="highContrast"][class~="theme-contrast"] body .msld .msld-kicker,html[data-reading-theme="highContrast"][class~="theme-contrast"] body .msld .msld-subtitle{color:#ffff00!important}
.theme-contrast .msld button,[data-theme="high-contrast"] .msld button,.msld[data-reading-theme=highContrast] button,html[data-reading-theme="highContrast"] body .msld button,html[data-reading-theme="highContrast"][class~="theme-contrast"] body .msld button{background:#000000!important;color:#ffff00!important;border:2px solid #ffff00!important}
.theme-contrast .msld button *,[data-theme="high-contrast"] .msld button *,.msld[data-reading-theme=highContrast] button *,html[data-reading-theme="highContrast"] body .msld button *,html[data-reading-theme="highContrast"][class~="theme-contrast"] body .msld button *{color:#ffff00!important}
:is(.theme-contrast,[data-theme="high-contrast"],[data-reading-theme="highContrast"]) .msld :is(.msld-primary,.msld-step[aria-current=step],.msld-pin[aria-pressed=true]):not(#msld-hc):not(#msld-hc):not(#msld-hc),.theme-contrast .msld :is(.msld-primary,.msld-step[aria-current=step],.msld-pin[aria-pressed=true]),[data-theme="high-contrast"] .msld :is(.msld-primary,.msld-step[aria-current=step],.msld-pin[aria-pressed=true]),html[data-reading-theme="highContrast"] body .msld :is(.msld-primary,.msld-step[aria-current=step],.msld-pin[aria-pressed=true]),html[data-reading-theme="highContrast"][class~="theme-contrast"] body .msld :is(.msld-primary,.msld-step[aria-current=step],.msld-pin[aria-pressed=true]){background:#ffff00!important;color:#000000!important;border:2px solid #ffff00!important}
.theme-contrast .msld :is(.msld-primary,.msld-step[aria-current=step],.msld-pin[aria-pressed=true]) *,[data-theme="high-contrast"] .msld :is(.msld-primary,.msld-step[aria-current=step],.msld-pin[aria-pressed=true]) *,html[data-reading-theme="highContrast"] body .msld :is(.msld-primary,.msld-step[aria-current=step],.msld-pin[aria-pressed=true]) *,html[data-reading-theme="highContrast"][class~="theme-contrast"] body .msld :is(.msld-primary,.msld-step[aria-current=step],.msld-pin[aria-pressed=true]) *{color:#000000!important;background:transparent!important;border-color:#000000!important}
.theme-contrast .msld button:focus-visible,.theme-contrast .msld input:focus-visible,.theme-contrast .msld select:focus-visible,.theme-contrast .msld textarea:focus-visible,.theme-contrast .msld a:focus-visible,.theme-contrast .msld summary:focus-visible,.theme-contrast .msld [tabindex]:focus-visible,[data-theme="high-contrast"] .msld :focus-visible,html[data-reading-theme="highContrast"] body .msld :focus-visible{outline:3px solid #ffff00!important;outline-offset:3px!important}
.msld[data-reading-theme]:not([data-reading-theme=default]):not([data-reading-theme=dark]):not([data-reading-theme=highContrast]),html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body .msld{--ink:var(--allo-rt-fg,#142f3c);--muted:var(--allo-rt-fg,#334155);--paper:var(--allo-rt-surface,var(--allo-rt-bg,#ffffff));--ground:var(--allo-rt-bg,#f1f5f4);--line:var(--allo-rt-border,#cbd5e1);--soft:var(--allo-rt-surface-raised,var(--allo-rt-surface,#f1f5f4));--accent:#065f59;font-family:var(--allo-font-family,inherit);line-height:var(--allo-line-height,1.55);letter-spacing:var(--allo-letter-spacing,normal)}
html[data-reading-theme="dim"] body .msld,.msld[data-reading-theme="dim"]{--ink:#0f172a;--muted:#1e293b;--paper:#c2c8cf;--ground:#adb3bd;--line:#46505d;--soft:#d0d5da;--accent:#054540}
html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body .msld .msld-head{background:#123c4b!important;color:#ffffff!important}
html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body .msld .msld-head :where(h1,h2,h3,p,span){color:#ffffff!important}
html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body .msld .msld-head button{background:#123c4b!important;background-color:#123c4b!important;color:#ffffff!important;border:1px solid #a4e1d2!important}
html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body .msld .msld-step[aria-current=step] span:first-child{background:#054540!important;color:#ffffff!important;border-color:#054540!important}
html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body .msld .msld-main .msld-kicker{color:var(--allo-rt-fg,#142f3c)!important}
html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body .msld .msld-primary{background:#054540!important;color:#ffffff!important;border-color:#054540!important}
html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body .msld .msld-primary *{color:#ffffff!important}
.msld[data-reading-theme]:not([data-reading-theme=""],[data-reading-theme="default"],[data-reading-theme="dark"],[data-reading-theme="highContrast"]):not(#msld-rt) .msld-head,.msld[data-reading-theme]:not([data-reading-theme=""],[data-reading-theme="default"],[data-reading-theme="dark"],[data-reading-theme="highContrast"]):not(#msld-rt) .msld-head button{background:#123c4b!important;color:#ffffff!important}
.msld[data-reading-theme]:not([data-reading-theme=""],[data-reading-theme="default"],[data-reading-theme="dark"],[data-reading-theme="highContrast"]):not(#msld-rt) .msld-head :is(h1,h2,h3,p,span,div){color:#ffffff!important}
.msld[data-reading-theme]:not([data-reading-theme=""],[data-reading-theme="default"],[data-reading-theme="dark"],[data-reading-theme="highContrast"]):not(#msld-rt) .msld-main .msld-kicker{color:var(--allo-rt-fg,#142f3c)!important}
.msld *{box-sizing:border-box}.msld button,.msld input,.msld textarea,.msld select{font:inherit}.msld button,.msld select,.msld input,.msld textarea{border-radius:8px}.msld button{cursor:pointer;min-height:44px}.msld button,.msld a,.msld summary,.msld input,.msld select,.msld textarea{touch-action:manipulation}.msld button:disabled{opacity:.5;cursor:default}.msld button:focus-visible,.msld input:focus-visible,.msld select:focus-visible,.msld textarea:focus-visible,.msld a:focus-visible,.msld [tabindex]:focus-visible{outline:3px solid #e8a33c;outline-offset:3px}.msld a{color:var(--accent);text-decoration:underline;text-underline-offset:3px}.msld h1,.msld h2,.msld h3,.msld p{margin:0}.msld h1{font-size:clamp(22px,2.5vw,32px);line-height:1.2;letter-spacing:-.6px}.msld h2{font-size:24px;line-height:1.25;letter-spacing:-.4px}.msld h3{font-size:17px;line-height:1.4}.msld-shell{max-width:1480px;height:100%;margin:auto;background:var(--ground);border-radius:18px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 80px #0005}.msld-head{flex-shrink:0;max-height:48%;overflow:auto;background:var(--navy);color:#fff;padding:14px 22px}.msld-head-row{display:flex;justify-content:space-between;align-items:center;gap:18px}.msld-kicker{font-size:12px;font-weight:750;letter-spacing:1.6px;text-transform:uppercase;color:#a4e1d2;margin-bottom:7px}.msld-subtitle{font-size:13px;color:#c9dde3;margin-top:8px;max-width:750px}.msld-head-actions{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;max-width:540px}.msld-head button{border:1px solid #78949e;background:transparent;color:#fff;padding:7px 12px;font-size:13px}.msld-head button:hover{background:#ffffff14}.msld-badge{display:inline-block;padding:3px 9px;border:1px solid var(--line);border-radius:30px;font-size:12px;font-weight:700;background:var(--soft);color:var(--accent)}.msld-tools{flex-shrink:0;background:var(--paper);border-bottom:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 26px}.msld-case-picker{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.msld-case-picker label{font-size:12px;font-weight:700}.msld select,.msld input,.msld textarea{background:var(--paper);border:1px solid var(--line);color:var(--ink);padding:9px 11px}.msld select,.msld input:not([type=checkbox]):not([type=radio]){min-height:44px}.msld textarea{width:100%;resize:vertical;min-height:95px;line-height:1.5}.msld-progress{display:flex;gap:14px;font-size:12px;color:var(--muted);flex-wrap:wrap}.msld-progress strong{color:var(--ink)}.msld-layout{display:grid;grid-template-columns:210px minmax(0,1fr);flex:1;min-height:0}.msld-side{padding:22px 14px;overflow:auto;border-right:1px solid var(--line);display:flex;flex-direction:column;gap:8px}.msld-step-meter{padding:0 12px 6px;display:flex;flex-direction:column;gap:6px}.msld-step-meter-label{font-size:12px;font-weight:700;color:var(--muted);display:flex;justify-content:space-between;gap:8px}.msld-step-track{height:6px;border-radius:999px;background:var(--line);overflow:hidden}.msld-step-fill{height:100%;border-radius:999px;background:var(--accent);transition:width .2s ease}.msld-step{background:transparent;border:0;color:var(--muted);display:flex;gap:10px;align-items:center;text-align:left;padding:10px 12px;font-size:13px}.msld-step span:first-child{width:25px;height:25px;border:1px solid var(--line);border-radius:50%;display:grid;place-items:center;font-size:12px;flex-shrink:0}.msld-step-meta{margin-left:auto;font-size:12px;font-weight:700;padding:1px 7px;border-radius:999px;background:var(--paper);border:1px solid var(--line);color:var(--ink);white-space:nowrap}.msld-step[aria-current=step]{background:var(--soft);color:var(--accent);font-weight:750}.msld-step[aria-current=step] span:first-child{background:var(--accent);color:var(--paper);border-color:var(--accent)}.msld-step[aria-current=step] .msld-step-meta{border-color:var(--accent);color:var(--accent)}.msld-side-note{font-size:12px;color:var(--muted);margin-top:auto;padding:22px 12px 6px}.msld-main{overflow:auto;padding:28px 34px;scroll-behavior:auto;min-width:0}.msld-section-top{display:flex;justify-content:space-between;align-items:flex-start;gap:20px;margin-bottom:22px}.msld-description{color:var(--muted);font-size:14px;margin-top:9px!important;max-width:850px}.msld-grid{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(245px,1fr);gap:20px}.msld-card{background:var(--paper);border:1px solid var(--line);border-radius:13px;padding:22px;min-width:0}.msld-card+.msld-card{margin-top:16px}.msld-grid>.msld-card+.msld-card{margin-top:0}.msld-stack{display:flex;flex-direction:column;gap:14px}.msld-stack>.msld-card+.msld-card{margin-top:0}.msld-prose{display:flex;flex-direction:column;gap:16px;margin-top:16px}.msld-prose p{font-size:14px}.msld-list{margin:12px 0 0;padding-left:22px;font-size:14px}.msld-list li+li{margin-top:9px}.msld-callout{background:var(--soft);border-left:4px solid var(--accent);border-radius:8px;padding:14px 17px;color:var(--ink);font-size:13px}.msld-callout strong{display:block;margin-bottom:4px}.msld-button{padding:9px 15px;border:1px solid var(--line);background:var(--paper);color:var(--ink);font-weight:650;font-size:13px}.msld-button:hover{background:var(--soft)}.msld-filter-active{border-color:var(--accent);background:var(--soft);color:var(--accent)}.msld-primary{background:var(--accent);color:var(--paper);border-color:var(--accent)}.msld-primary:hover{filter:brightness(.94);background:var(--accent)}.msld-button-row{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:18px}.msld-small{font-size:12px;color:var(--muted)}.msld-filter{display:flex;gap:12px;align-items:end;flex-wrap:wrap;padding:16px;background:var(--paper);border:1px solid var(--line);border-radius:12px;margin-bottom:14px}.msld-field{display:flex;flex-direction:column;gap:7px;font-size:13px;font-weight:650}.msld-field .msld-small{font-weight:400}.msld-search{flex:1;min-width:210px}.msld-table-wrap{overflow:auto;max-height:calc(100vh - 405px);min-height:250px;border:1px solid var(--line);border-radius:12px;background:var(--paper)}.msld table{width:100%;border-collapse:collapse;font-size:13px;text-align:left}.msld th{font-size:12px;text-transform:uppercase;letter-spacing:.5px;background:var(--soft);padding:12px 15px;color:var(--muted);position:sticky;top:0;z-index:1}.msld td{padding:11px 15px;border-top:1px solid var(--line);vertical-align:middle}.msld tbody tr:hover{background:var(--ground)}.msld th:first-child,.msld td:first-child{min-width:140px}.msld th:nth-child(2),.msld td:nth-child(2){min-width:180px}.msld-score-value{font-size:21px;font-weight:750;font-variant-numeric:tabular-nums;white-space:nowrap}.msld-pin{padding:5px 10px;border:1px solid var(--line);color:var(--accent);background:var(--paper);white-space:nowrap;font-size:12px}.msld-pin[aria-pressed=true]{background:var(--soft);border-color:var(--accent)}.msld-evidence-label{font-size:15px;font-weight:750;margin-bottom:6px}.msld-evidence-header{display:flex;gap:14px;justify-content:space-between}.msld-evidence-fields{display:grid;grid-template-columns:220px minmax(0,1fr);gap:18px;margin-top:16px}.msld-evidence-fields textarea{min-height:80px}.msld-number{display:inline-flex;width:31px;height:31px;align-items:center;justify-content:center;background:var(--soft);color:var(--accent);border-radius:8px;margin-right:9px;font-size:13px}.msld-reasoning-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(235px,.42fr);gap:20px}.msld-form-card{scroll-margin-top:20px}.msld-form-card h3{display:flex;align-items:center}.msld-form-body{margin-top:13px;font-size:13px;color:var(--muted)}.msld-form-fields{margin-top:17px;display:flex;flex-direction:column;gap:14px}.msld-q-disclosure{font-size:12px;margin-top:10px}.msld-q-disclosure summary{min-height:44px;display:flex;align-items:center;cursor:pointer}.msld-section-divider{margin:22px 0 18px;border:0;border-top:1px solid var(--line)}.msld-jump{display:flex;gap:6px;flex-wrap:wrap;margin-top:14px}.msld-jump a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;font-size:12px;font-weight:700;background:var(--soft);border-radius:8px;padding:6px 10px}.msld-empty{padding:30px;text-align:center;border:1px dashed var(--line);border-radius:12px;background:var(--paper)}.msld-empty p{color:var(--muted);margin-top:8px}.msld-debrief-card{border-top:4px solid var(--accent)}.msld-feedback{margin-top:14px;border-left:3px solid var(--accent);background:var(--soft);padding:12px;font-size:13px}.msld-check-options{display:flex;flex-direction:column;gap:10px;margin-top:12px}.msld-check-options label{display:flex;gap:10px;align-items:center;min-height:44px;font-size:13px;cursor:pointer}.msld-check-options input{margin-top:5px;accent-color:var(--accent)}.msld-status{flex-shrink:0;font-size:12px;padding:7px 26px;border-top:1px solid var(--line);background:var(--paper);color:var(--muted);display:flex;justify-content:space-between;gap:20px}.msld-toast{font-size:13px;min-height:24px;color:var(--accent);font-weight:650;margin-top:10px}.msld-confirm-backdrop{position:absolute;inset:0;background:#092632a8;display:grid;place-items:center;padding:22px;z-index:20}.msld-confirm{max-width:460px;border-radius:14px;background:var(--paper);padding:28px;border:1px solid var(--line);box-shadow:0 20px 80px #0004}.msld-confirm p{margin-top:12px;font-size:14px;color:var(--muted)}.msld-print,.msld-print-root{display:none}.msld-sources{display:flex;flex-direction:column;gap:9px;margin-top:14px;font-size:12px}.msld-sources a{min-height:44px;display:inline-flex;align-items:center}.msld-hidden{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.msld-save-warning{background:var(--soft);color:var(--ink);padding:10px 20px;max-height:32%;overflow:auto;min-height:0;display:block}.msld-save-warning-body{display:flex;align-items:center;flex-wrap:wrap;gap:10px 18px}.msld-save-warning-text{flex:1 1 270px}.msld-save-warning-text strong{display:block;font-size:13px}.msld-save-warning-text p{margin-top:3px;font-size:12px;line-height:1.45}.msld-save-warning-body>.msld-button-row{margin:0;gap:8px}.msld-save-warning .msld-footer-meta{display:none}
@media(max-width:1000px){.msld-layout{grid-template-columns:165px minmax(0,1fr)}.msld-main{padding:22px}.msld-grid{grid-template-columns:1fr}.msld-reasoning-grid{grid-template-columns:minmax(0,1fr)}.msld-head{padding:17px 20px}.msld-evidence-fields{grid-template-columns:1fr}.msld-side{padding:18px 7px}.msld-step{padding:9px;font-size:12px}.msld-table-wrap{max-height:none}.msld-grid>.msld-card+.msld-card{margin-top:0}}
.msld-worksheet-tools{display:flex;flex-wrap:wrap;gap:8px;max-height:min(180px,30vh);overflow:auto;margin-top:12px;padding-top:12px;border-top:1px solid #78949e}.msld-worksheet-tools[hidden]{display:none}.msld-head-actions button[aria-expanded=true]{background:#ffffff1f}.msld-score-guide{background:var(--soft);border:1px solid var(--line);border-radius:9px;padding:10px 14px;margin-bottom:12px;font-size:12px}.msld-score-guide summary{cursor:pointer;font-weight:700;color:var(--accent);min-height:44px;display:list-item;align-content:center}.msld-score-guide p{margin-top:7px}.msld-score-guide .msld-callout{margin-top:12px;font-size:12px}.msld summary:focus-visible{outline:3px solid #e8a33c;outline-offset:3px}.msld-score-selection{display:flex;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:12px;font-size:12px}.msld-score-selection label{display:flex;align-items:center;gap:8px;min-height:44px;cursor:pointer}.msld-score-selection input{accent-color:var(--accent);width:17px;height:17px}.msld-review{margin-bottom:18px}.msld-review-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:16px}.msld-review-item{padding:14px;background:var(--ground);border:1px solid var(--line);border-radius:9px;min-width:0}.msld-review-item p{font-size:13px;white-space:pre-wrap;overflow-wrap:anywhere;margin-top:8px}.msld-review-item .msld-button{margin-top:12px}.msld-review-gap{margin-top:14px}.msld-review-gap p{white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px;margin-top:7px}.msld-review-gap .msld-button{margin-top:10px}.msld-review-earlier{margin-top:18px;padding-top:14px;border-top:1px solid var(--line)}.msld-review-earlier>summary{min-height:44px;align-content:center;cursor:pointer;font-weight:700;color:var(--accent)}.msld-review-earlier h4{margin:0;font-size:15px;line-height:1.4;overflow-wrap:anywhere}
.msld-reference{margin-bottom:18px;padding:15px 18px;background:var(--paper);border:1px solid var(--line);border-radius:12px}.msld-reference>summary,.msld-thinking>summary,.msld-contrast>summary{cursor:pointer;font-weight:700;min-height:44px;align-content:center;color:var(--accent)}.msld-reference-list{display:flex;flex-direction:column;gap:12px;margin-top:14px}.msld-reference-item{padding:13px 15px;border:1px solid var(--line);border-radius:9px;background:var(--ground);min-width:0}.msld-reference-item p{font-size:13px;overflow-wrap:anywhere;white-space:pre-wrap;margin-top:7px}.msld-reference-item h3{overflow-wrap:anywhere;font-size:15px}.msld-reference-item .msld-button{margin-top:10px}.msld-question-map{margin-bottom:18px}.msld-question-map-links{display:flex;flex-wrap:wrap;gap:7px;margin-top:13px}.msld-question-map-links button{text-align:left;display:flex;flex-direction:column;padding:7px 10px;font-size:12px;flex:1 0 116px}.msld-question-map-links button[data-recorded=true]{border-color:var(--accent);background:var(--soft)}.msld-question-map-links span{font-weight:400;font-size:12px;color:var(--muted)}.msld-thinking{margin-bottom:18px}.msld-return{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:18px}.msld-return p{font-size:13px}.msld-contrast{margin-top:20px}.msld-contrast-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:16px}.msld-contrast-case{border:1px solid var(--line);border-radius:10px;padding:16px;background:var(--ground);min-width:0}.msld-contrast-case p{overflow-wrap:anywhere;white-space:pre-wrap;font-size:13px;margin-top:9px}.msld-contrast-entry{margin-top:18px}.msld-contrast-entry h3{font-size:15px}.msld-comparison-picker{margin-top:16px;max-width:650px}.msld-comparison-picker select{width:100%;min-width:0}.msld-contrast-case .msld-button-row{margin-top:12px}
.msld-case-library{margin-top:18px;margin-bottom:16px}.msld-case-library>summary{min-height:44px;cursor:pointer;color:var(--accent);font-weight:700;align-content:center}.msld-case-library-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:12px;margin-top:14px}.msld-case-library-item{background:var(--ground);border:1px solid var(--line);border-radius:10px;padding:16px;min-width:0}.msld-case-library-item h3{font-size:15px}.msld-case-library-item p{font-size:13px;margin-top:8px;overflow-wrap:anywhere}.msld-case-library-item .msld-button{margin-top:12px}.msld-case-work{margin-top:14px;padding:12px;border:1px solid var(--line);border-radius:8px;background:var(--paper)}.msld-case-work h4{font-size:13px;margin:0}.msld-case-work p{font-size:12px;overflow-wrap:anywhere}.msld-case-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.msld-case-actions .msld-button{margin-top:0}.msld-gap-prompts{font-weight:400;font-size:13px}.msld-gap-prompts summary{cursor:pointer;color:var(--accent);font-weight:700;min-height:44px;align-content:center}
@media(max-width:650px){.msld{padding:0}.msld-shell{border-radius:0}.msld-head{padding:12px 15px}.msld-head-row{align-items:flex-start;flex-direction:column;gap:10px}.msld-head>.msld-head-row>div>.msld-kicker{display:none}.msld h1{font-size:23px}.msld-head-actions{width:100%}.msld-head-actions{justify-content:flex-start;max-width:none;gap:5px}.msld-head button{font-size:12px;padding:5px 9px;min-height:44px}.msld-subtitle{font-size:12px}.msld-tools{padding:9px 15px;align-items:flex-start;flex-direction:column;gap:6px}.msld-case-picker{width:100%;display:grid;grid-template-columns:68px minmax(0,1fr);gap:7px}.msld-case-picker select{width:100%;min-width:0}.msld-layout{display:flex;flex-direction:column}.msld-side{border-right:0;border-bottom:1px solid var(--line);padding:8px;flex-direction:row;overflow-x:auto;flex-shrink:0;gap:3px}.msld-step-meter{display:none}.msld-step{flex:0 0 auto;white-space:nowrap;padding:6px 9px;font-size:12px;min-height:44px;gap:6px}.msld-step span:first-child{width:20px;height:20px}.msld-side-note{display:none}.msld-main{padding:19px 15px}.msld-section-top{gap:10px}.msld h2{font-size:22px}.msld-card{padding:17px}.msld-status{padding:7px 16px;font-size:12px}.msld-status>.msld-footer-meta{display:none}.msld-filter{padding:13px}.msld-search{min-width:100%;width:100%}.msld-section-top .msld-badge{display:none}.msld td,.msld th{padding:10px}.msld-evidence-header{gap:8px}.msld-progress{gap:10px}.msld-table-wrap{min-height:200px}.msld-review-grid,.msld-contrast-grid{grid-template-columns:1fr}.msld-score-guide{padding:9px 11px}.msld-score-guide summary{min-height:44px}.msld-section-top{margin-bottom:14px}.msld-filter{gap:8px}.msld-score-selection{gap:8px}}
@media(max-height:500px){.msld-head{max-height:35%;padding:9px 15px}.msld-head>.msld-head-row>div>.msld-kicker,.msld-subtitle{display:none}.msld-head-row{flex-direction:row;align-items:center;gap:10px}.msld h1{font-size:20px}.msld-head-actions{max-width:none;width:auto}.msld-head button{min-height:44px;padding:5px 8px;font-size:12px}.msld-tools{padding:7px 15px}.msld-status{padding:5px 15px}.msld-main{padding:16px 20px}.msld-side{padding-top:10px}.msld-worksheet-tools{max-height:90px;margin-top:8px;padding-top:8px}}
.msld-case-filters{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:12px;align-items:end;margin:16px 0 10px}.msld-case-filters select{width:100%;min-width:0}.msld-case-filters .msld-field{min-width:0}.msld-case-supplement p{overflow-wrap:anywhere}
.msld-record-table{overflow-x:auto;margin-top:14px;max-width:100%}.msld .msld-record-table th,.msld .msld-record-table td{min-width:150px}.msld-record-table th{position:static;text-transform:none;letter-spacing:0;font-size:13px}.msld-record-table td{vertical-align:top;white-space:pre-wrap;overflow-wrap:anywhere}.msld-record-section{padding-top:20px;margin-top:20px;border-top:1px solid var(--line)}.msld-record-section h4{font-size:16px;margin:0}.msld-record-section p{margin-top:12px;white-space:pre-wrap}.msld-record-edition{margin-top:12px!important;font-size:13px;color:var(--muted)}.msld-worked-parts{margin-top:16px}.msld-worked-part{border-top:1px solid var(--line);padding-top:14px;margin-top:14px}.msld-worked-part h4{margin:0;font-size:14px}.msld-worked-part p{margin-top:8px;white-space:pre-wrap;overflow-wrap:anywhere}.msld-prior-work{margin-bottom:18px}.msld-prior-work summary{cursor:pointer;min-height:44px;align-content:center;font-weight:700}.msld-prior-work p{white-space:pre-wrap;overflow-wrap:anywhere}.msld-prior-work h4{margin:16px 0 6px;font-size:14px}
@media(prefers-contrast:more){:root:not([data-reading-theme="warm"]):not([data-reading-theme="sepia"]):not([data-reading-theme="dim"]) .msld{--muted:#0f172a;--line:#334155}:root.dark .msld,:root.theme-dark .msld,:root[data-theme="dark"] .msld,:root[data-reading-theme="dark"] .msld{--muted:#f8fafc;--line:#cbd5e1}.msld button,.msld input,.msld select,.msld textarea,.msld-card{border-width:2px}}
@media(prefers-reduced-motion:reduce){.msld *{scroll-behavior:auto!important;transition:none!important;animation:none!important}}
@media(forced-colors:active){.msld-shell,.msld-confirm{background:Canvas!important;color:CanvasText!important;border:2px solid CanvasText!important}.msld button{background:ButtonFace!important;color:ButtonText!important;border:2px solid ButtonText!important}.msld :focus-visible{outline:3px solid Highlight!important;outline-offset:3px!important}}
@media print{@page{margin:16mm}body>*{display:none!important}body>.msld-print-root{display:block!important;position:static!important;color:#111!important;background:#fff!important;font:11pt/1.5 system-ui,sans-serif}.msld-print-root h1{font-size:22pt}.msld-print-root h2{font-size:15pt;margin-top:22px}.msld-print-root h3{font-size:12pt;margin-top:14px}.msld-print-root h2,.msld-print-root h3{break-after:avoid;page-break-after:avoid}.msld-print-root p{white-space:pre-wrap;overflow-wrap:anywhere}.msld-print-root section{break-inside:avoid}.msld-print-root table{border-collapse:collapse;width:100%;font-size:9pt}.msld-print-root td,.msld-print-root th{border:1px solid #bbb;padding:5px;text-align:left}.msld-print-root a{color:#111}.msld-print-root .print-label{color:#555;font-size:9pt}}
`;

function msldAccessibleText(translate, key, fallback) {
  try {
    const value = typeof translate === 'function' ? translate(key, fallback) : null;
    return typeof value === 'string' && value && value !== key ? value : fallback;
  } catch (_) { return fallback; }
}

function MaineSldRecordTable({ headers, rows, label }) {
  return <div className="msld-record-table" role="region" tabIndex={0} aria-label={label}><table><thead><tr>{headers.map((header, index) => <th scope="col" key={index}>{header}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={index}>{row.map((cell, column) => <td key={column}>{String(cell)}</td>)}</tr>)}</tbody></table></div>;
}

function MaineSldWorkedExample({ section }) {
  return <div data-testid={'worked-example-' + section.id.toLowerCase()}>
    <p style={{ marginTop: 8 }}><strong>Example entry: </strong>{section.entry}</p>
    <p style={{ marginTop: 10 }}><strong>Rationale: </strong>{section.rationale}</p>
    <div className="msld-worked-parts">{(section.parts || []).map(part => <section className="msld-worked-part" key={part.label}><h4>{part.label}</h4>{part.entry && <p>{part.entry}</p>}{part.strengths && <p><strong>Verification of strengths: </strong>{part.strengths}</p>}{part.weaknesses && <p><strong>Verification of weaknesses: </strong>{part.weaknesses}</p>}{part.rationale && <p><strong>Why: </strong>{part.rationale}</p>}</section>)}</div>
    <p style={{ marginTop: 14 }}><strong>Record sources</strong></p><ul className="msld-list">{(section.evidence || []).map(item => <li key={item}>{item}</li>)}</ul>
  </div>;
}

function MaineSldFacilitatorNotes({ workedKey }) {
  return <details className="msld-card msld-thinking" data-testid="complete-key-notes"><summary>Form header, certification and interpretation limits</summary>
    {(workedKey.administrative || []).map(item => <section className="msld-worked-part" key={item.field}><h4>{item.field}</h4><p>{item.entry}</p><p><strong>Why: </strong>{item.rationale}</p></section>)}
    <h3 style={{ marginTop: 20 }}>Follow-through</h3><ul className="msld-list">{workedKey.followUp.map(item => <li key={item}>{item}</li>)}</ul>
    <h3 style={{ marginTop: 20 }}>Quality and interpretation limits</h3><ul className="msld-list">{workedKey.qualityNotes.map(item => <li key={item}>{item}</li>)}</ul>
  </details>;
}

function MaineSldPracticePanel(props) {
  props = props || {};
  const t = (key, fallback) => msldAccessibleText(props.t, key, fallback);
  const Core = window.AlloSldPracticeCore;
  const data = MAINE_SLD_CASE_DATA;
  const pendingStateWorkspaceFocusRef = React.useRef(false);
  const [stateWorkspaceOpen, setStateWorkspaceOpen] = React.useState(false), [stateWorkspaceFocusRequest, setStateWorkspaceFocusRequest] = React.useState(0);
  const dialogRef = React.useRef(null), mainRef = React.useRef(null), headingRef = React.useRef(null), fileRef = React.useRef(null), toolsToggleRef = React.useRef(null), toolsOpenRef = React.useRef(false), pendingQuestionRef = React.useRef(null), pendingFocusRef = React.useRef(null), confirmRef = React.useRef(null), confirmTriggerRef = React.useRef(null), pendingFindingRef = React.useRef(null), referenceSummaryRef = React.useRef(null), comparisonSummaryRef = React.useRef(null), pendingComparisonRef = React.useRef(false), pendingParticipantReviewRef = React.useRef(null), pendingReflectionRef = React.useRef(null), savedAvailabilityRef = React.useRef(null), printCleanupRef = React.useRef(null);
  const [state, setState] = React.useState(() => {
    let start; try { start = Core.loadSession(window.sessionStorage, data); } catch (_) { start = Core.createState(data); }
    try { const wanted = props.initialCaseId || new URLSearchParams(window.location.search).get('case'); if (data.cases.some(c => c.id === wanted)) { start.activeCase = wanted; start.activeStep = 'case'; } } catch (_) {}
    return start;
  });
  const defaultComparison = id => {
    const preferred = { alex: 'alex-general-ed-adequate', 'alex-general-ed-adequate': 'alex', marisol: 'taylor', taylor: 'marisol', jordan: 'alex' }[id];
    return data.cases.some(c => c.id === preferred && c.id !== id) ? preferred : data.cases.find(c => c.id !== id).id;
  };
  const [comparisonCase, setComparisonCase] = React.useState(() => defaultComparison(state.activeCase)), [comparisonOpen, setComparisonOpen] = React.useState(false), [comparisonReturn, setComparisonReturn] = React.useState(null);
  const [earlierReviewOpen, setEarlierReviewOpen] = React.useState(false), [participantReturn, setParticipantReturn] = React.useState(null);
  const [planningReviewOpen, setPlanningReviewOpen] = React.useState(false);
  const [libraryOpen, setLibraryOpen] = React.useState(false);
  const [caseFilters, setCaseFilters] = React.useState({ gradeBand: 'all', academicFocus: 'all', contexts: 'all' });
  const [removedFindings, setRemovedFindings] = React.useState({});
  const [search, setSearch] = React.useState(''), [testFilter, setTestFilter] = React.useState('all'), [selectedOnly, setSelectedOnly] = React.useState(false), [toolsOpen, setToolsOpen] = React.useState(false);
  const [referenceOpen, setReferenceOpen] = React.useState(false), [referenceQuestion, setReferenceQuestion] = React.useState(null), [evidenceReturn, setEvidenceReturn] = React.useState(null);
  const [status, setStatus] = React.useState(''), [storageOkay, setStorageOkay] = React.useState(true), [confirm, setConfirmState] = React.useState(null), [copyFallback, setCopyFallback] = React.useState('');
  const restoreRequest = React.useRef(0);
  const setConfirm = next => {
    // A later confirmation or dismissal supersedes any outstanding file read.
    restoreRequest.current += 1;
    setConfirmState(next);
  };
  const current = data.cases.find(c => c.id === state.activeCase) || data.cases[0];
  const work = state.byCase[current.id], counts = Core.progress(work);
  const comparisonPartner = data.cases.find(c => c.id === comparisonCase && c.id !== current.id) || data.cases.find(c => c.id === defaultComparison(current.id));
  const alexPair = [current.id, comparisonPartner.id].every(id => ['alex', 'alex-general-ed-adequate'].includes(id));
  const rows = Core.caseRows(data, current.id), contexts = Core.contextRows(current), visibleRows = Core.filterScores(rows, { test: testFilter, search }).filter(row => !selectedOnly || !!work.findings[row.id]);
  const allFindings = rows.concat(contexts), step = state.activeStep;
  const dark = ['dark', 'contrast'].includes(String(props.theme || '').toLowerCase());
  const sections = [['case', 'Case record'], ['scores', 'Score record'], ['evidence', 'Evidence board'], ['reasoning', 'Form reasoning'], ['debrief', 'Debrief']];
  const stepIndex = Math.max(0, sections.findIndex(([id]) => id === step));
  const hasScoreFilter = Boolean(search || testFilter !== 'all' || selectedOnly);
  const selectedScoreCount = rows.filter(row => !!work.findings[row.id]).length;
  const planningFields = [
    { key: 'caution', label: 'Interpretation caution', step: 'evidence' },
    { key: 'access', label: 'Access support', step: 'evidence' },
    { key: 'sdi', label: 'Teaching adaptation to investigate', step: 'evidence' },
    { key: 'summary', label: 'Two-sentence Q9 summary', step: 'reasoning' },
    { key: 'family', label: 'Family explanation', step: 'reasoning' },
    { key: 'multilingual', label: 'Multilingual inquiry', step: 'reasoning' }
  ];
  const externalAnnouncement = typeof props.announceToSR === 'function';
  const mountedRef = React.useRef(true);
  React.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      restoreRequest.current += 1;
    };
  }, []);
  const say = message => { if (!mountedRef.current) return; setStatus(message); if (externalAnnouncement) props.announceToSR(message); };
  const saveProgress = requested => {
    let okay = false; try { okay = Core.saveSession(window.sessionStorage, state, data); } catch (_) {}
    const previous = savedAvailabilityRef.current;
    savedAvailabilityRef.current = okay; setStorageOkay(okay);
    if (!okay && previous !== false) say('Tab saving is unavailable. Your current work is still available in this open activity. Download a worksheet before closing or refreshing.');
    else if (okay && previous === false) {
      say('Tab saving is available again. Your current work is saved for this tab.');
      const notice = dialogRef.current && dialogRef.current.querySelector('[data-testid="session-save-warning"]');
      if (notice && notice.contains(document.activeElement) && toolsToggleRef.current) { toolsToggleRef.current.scrollIntoView({ block: 'nearest' }); toolsToggleRef.current.focus({ preventScroll: true }); }
    } else if (requested && !okay) say('Tab saving is still unavailable. Download a worksheet before closing or refreshing.');
    else if (requested) say('Your current work is saved for this tab.');
  };
  const updateWork = change => setState(previous => ({ ...previous, byCase: { ...previous.byCase, [previous.activeCase]: { ...previous.byCase[previous.activeCase], ...change(previous.byCase[previous.activeCase]) } } }));
  const writeResponse = (q, field, value) => updateWork(w => ({ responses: { ...w.responses, [q]: { ...w.responses[q], [field]: value } } }));
  const writeReflection = (key, value) => updateWork(w => ({ reflections: { ...w.reflections, [key]: value } }));
  const changeStep = next => { setEvidenceReturn(null); setParticipantReturn(null); setEarlierReviewOpen(false); setPlanningReviewOpen(false); pendingParticipantReviewRef.current = null; pendingReflectionRef.current = null; setLibraryOpen(false); setComparisonReturn(null); setComparisonOpen(false); setState(s => ({ ...s, activeStep: next })); setToolsOpen(false); setCopyFallback(''); setStatus(''); };
  const openStateWorkspace = () => { pendingStateWorkspaceFocusRef.current = true; if (step !== 'case') changeStep('case'); setStateWorkspaceOpen(true); setStateWorkspaceFocusRequest(value => value + 1); };
  const focusQuestion = id => { const target = id === 'gap' ? (dialogRef.current && dialogRef.current.querySelector('[data-testid="evidence-gap"]')) : document.getElementById('msld-' + id); if (target) { target.scrollIntoView({ block: 'start' }); const field = target.matches('textarea') ? target : target.querySelector('select,textarea'); if (field) { field.scrollIntoView({ block: 'center' }); field.focus({ preventScroll: true }); } } };
  const keepGuideWriterVisible = field => {
    const area = mainRef.current, root = dialogRef.current, origin = participantReturn;
    if (!origin || !origin.guideQuestion || !area || !root || field !== document.activeElement || !area.contains(field) || field.getAttribute('data-testid') !== 'q' + origin.guideQuestion.slice(1) + '-note') return;
    const picker = root.querySelector('#msld-case-select'), action = root.querySelector('[data-testid="guide-return-' + origin.guideQuestion.toLowerCase() + '"]');
    if (!picker || picker.value !== origin.caseId || !action) return;
    const content = area.getBoundingClientRect(), writer = field.getBoundingClientRect(), actionBounds = action.getBoundingClientRect(), margin = 7;
    if (writer.height > area.clientHeight - margin * 2) { field.scrollIntoView({ block: 'nearest', inline: 'nearest' }); return; }
    const togetherBottom = Math.max(writer.bottom, actionBounds.bottom);
    const bottom = togetherBottom - writer.top <= area.clientHeight - margin * 2 ? togetherBottom : writer.bottom;
    if (bottom > content.bottom - margin) area.scrollTop += Math.ceil(bottom - (content.bottom - margin));
    else if (writer.top < content.top + margin) area.scrollTop -= Math.ceil(content.top + margin - writer.top);
  };
  const focusReflection = key => { setReferenceQuestion(null); const field = dialogRef.current && dialogRef.current.querySelector('[data-testid="reflection-' + key + '"]'); if (field) { field.scrollIntoView({ block: 'center' }); field.focus({ preventScroll: true }); } };
  const openReflection = key => { const target = planningFields.find(field => field.key === key); if (!target) return; if (step === target.step) focusReflection(key); else { changeStep(target.step); pendingReflectionRef.current = key; } };
  const editQuestion = id => { if (step === 'reasoning') focusQuestion(id); else { pendingQuestionRef.current = id; changeStep('reasoning'); } };
  const consultEvidence = id => { setReferenceQuestion(id); setReferenceOpen(true); if (referenceSummaryRef.current) { referenceSummaryRef.current.scrollIntoView({ block: 'start' }); referenceSummaryRef.current.focus({ preventScroll: true }); } };
  const editFinding = id => { const origin = participantReturn, compOrigin = comparisonReturn, target = { step, question: step === 'reasoning' && !(origin && origin.reflectionKey) ? referenceQuestion : null, reflectionKey: step === 'reasoning' && origin ? origin.reflectionKey : null }; pendingFindingRef.current = id; changeStep('evidence'); setEvidenceReturn(target); if (origin) setParticipantReturn(origin); if (compOrigin) setComparisonReturn(compOrigin); };
  const returnFromEvidence = () => { const target = evidenceReturn, origin = participantReturn, compOrigin = comparisonReturn; setEvidenceReturn(null); if (target.reflectionKey) openReflection(target.reflectionKey); else if (target.step === 'reasoning' && target.question) editQuestion(target.question); else changeStep(target.step); if (origin && target.step === 'reasoning') setParticipantReturn(origin); if (compOrigin && target.step === 'reasoning') setComparisonReturn(compOrigin); };
  const changeCase = (id, next, question) => { setParticipantReturn(null); setEarlierReviewOpen(false); setPlanningReviewOpen(false); pendingParticipantReviewRef.current = null; pendingReflectionRef.current = null; setLibraryOpen(false); setComparisonReturn(null); setComparisonOpen(false); setComparisonCase(previous => previous === id ? current.id : previous); pendingQuestionRef.current = question || null; setState(s => ({ ...s, activeCase: id, activeStep: next || 'case' })); clearScoreFilters(); setToolsOpen(false); setReferenceOpen(false); setReferenceQuestion(null); setEvidenceReturn(null); setCopyFallback(''); setStatus(''); };
  const openCaseWork = (caseId, destination) => {
    const sameView = caseId === current.id && destination === step;
    changeCase(caseId, destination);
    if (sameView) { if (mainRef.current) mainRef.current.scrollTop = 0; if (headingRef.current) headingRef.current.focus({ preventScroll: true }); }
  };
  const editParticipantReview = question => {
    const origin = { caseId: current.id, question, destination: 'reasoning', earlierOpen: earlierReviewOpen, planningOpen: planningReviewOpen };
    editQuestion(question);
    setParticipantReturn(origin);
  };
  const editReviewedGuide = question => {
    const origin = { caseId: current.id, question, guideQuestion: question, destination: 'reasoning', earlierOpen: earlierReviewOpen, planningOpen: planningReviewOpen };
    editQuestion(question); setParticipantReturn(origin);
  };
  const editPlanningReview = key => {
    const target = planningFields.find(field => field.key === key); if (!target) return;
    const origin = { caseId: current.id, question: 'planning-' + key, reflectionKey: key, destination: target.step, earlierOpen: earlierReviewOpen, planningOpen: planningReviewOpen };
    openReflection(key); setParticipantReturn(origin);
  };
  const returnToParticipantReview = () => {
    if (!participantReturn) return;
    const target = participantReturn;
    changeCase(target.caseId, 'debrief');
    setEarlierReviewOpen(target.earlierOpen); setPlanningReviewOpen(!!target.planningOpen); pendingParticipantReviewRef.current = target.guideQuestion ? 'guide-' + target.guideQuestion : target.question;
  };
  const participantReturnText = () => participantReturn && participantReturn.guideQuestion ? 'Return to ' + participantReturn.guideQuestion + ' guide' : 'Return to your review';
  const participantReturnName = () => (participantReturn && participantReturn.guideQuestion ? 'Return to reviewed ' + participantReturn.guideQuestion + ' guide' : 'Return to your reasoning review') + ' for ' + current.title;
  const participantReturnAction = question => participantReturn && participantReturn.question === question ? <button type="button" className="msld-button" data-testid={(participantReturn.guideQuestion ? 'guide-return-' : 'review-return-') + question.toLowerCase()} aria-label={participantReturnName()} onClick={returnToParticipantReview}>{participantReturnText()}</button> : null;
  const editComparison = (caseId, question) => {
    const origin = { caseId: current.id, partnerId: comparisonPartner.id };
    changeCase(caseId, 'reasoning', question);
    setComparisonReturn(origin);
  };
  const returnToComparison = () => {
    if (!comparisonReturn) return;
    const target = comparisonReturn;
    changeCase(target.caseId, 'debrief');
    setComparisonCase(target.partnerId); setComparisonOpen(true); pendingComparisonRef.current = true;
  };
  const purposeLabel = purpose => ({ supporting: 'Supports the concern', complicating: 'Complicates the interpretation', review: 'Needs context / further review' }[purpose]);
  const noteStatus = value => String(value || '').trim() ? 'Note recorded' : 'Note not yet recorded';
  const clearScoreFilters = () => { setSearch(''); setTestFilter('all'); setSelectedOnly(false); };
  const forgetRemovedFinding = (caseId, id) => setRemovedFindings(previous => {
    if (!previous[caseId] || (id && previous[caseId].id !== id)) return previous;
    const next = { ...previous }; delete next[caseId]; return next;
  });
  const pin = row => {
    const removed = work.findings[row.id];
    if (removed) {
      setRemovedFindings(previous => ({ ...previous, [current.id]: { id: row.id, purpose: removed.purpose, note: removed.note } }));
      if (step === 'scores' && selectedOnly) {
        const index = visibleRows.findIndex(r => r.id === row.id), next = visibleRows[index + 1] || visibleRows[index - 1];
        pendingFocusRef.current = next ? { score: next.id } : { filter: true };
      } else if (step === 'evidence') {
        const ids = Object.keys(work.findings), index = ids.indexOf(row.id), next = ids[index + 1] || ids[index - 1];
        pendingFocusRef.current = next ? { purpose: next, reveal: true } : { heading: true };
      } else if (step === 'case' || step === 'scores') pendingFocusRef.current = { source: row.id, reveal: true };
    } else forgetRemovedFinding(current.id, row.id);
    updateWork(w => { const next = { ...w.findings }; if (next[row.id]) delete next[row.id]; else next[row.id] = { purpose: 'review', note: '' }; return { findings: next }; });
    say(removed ? row.label + ' removed from your evidence board. Undo the most recent removal in this case to recover its role and note.' : 'Finding added to your evidence board. Choose its role and explain why.');
  };
  const undoFindingRemoval = () => {
    const removed = removedFindings[current.id]; if (!removed) return;
    const row = allFindings.find(item => item.id === removed.id);
    if (!row || work.findings[removed.id]) { forgetRemovedFinding(current.id, removed.id); return; }
    pendingFocusRef.current = step === 'evidence' ? { note: removed.id, reveal: true } : { source: removed.id, reveal: true };
    updateWork(w => w.findings[removed.id] ? {} : { findings: { ...w.findings, [removed.id]: { purpose: removed.purpose, note: removed.note } } });
    forgetRemovedFinding(current.id, removed.id);
    say(row.label + ' restored with its original role and note.');
  };
  const writeFinding = (id, key, value) => updateWork(w => ({ findings: { ...w.findings, [id]: { ...w.findings[id], [key]: value } } }));
  const sourceUrl = source => {
    const raw = source && typeof source === 'object' ? String(source.url || source.href || '').trim() : '';
    return /^https?:\/\//i.test(raw) ? raw : '';
  };
  const sourceLabel = source => source.label || source.title || source.id || 'Source';
  const scale = row => { const scales = data.scoreScales || {}; const entry = Array.isArray(scales) ? scales.find(s => s.id === row.scaleId) : scales[row.scaleId]; return typeof entry === 'string' ? entry : entry && (entry.label || entry.description) || row.scaleId; };
  const bodyText = item => typeof item === 'string' ? item : item.body || item.text || item.description || item.prompt || item.instruction || '';
  const titleText = item => typeof item === 'string' ? '' : item.title || item.label || '';
  const debriefParagraphs = c => { const d = c.debrief || {}; return Array.isArray(d) ? d : [d.summary, d.q9Example, d.familyExplanation || d.familyExample, d.caution, ...(d.calibration || []), d.nextEvidence && (c.completeRecord ? 'Follow-through actions: ' : 'Evidence to request: ') + d.nextEvidence.join('; ')].filter(Boolean); };
  const formNavigation = q => (q.routes || []).map(r => r.answer + ' → ' + r.next + '. ' + r.feedback).join(' ');
  const questionTitle = q => { const text = String(q.title || q.label || '').replace(/^Q[1-9]\s*:\s*/i, ''); return text.charAt(0).toUpperCase() + text.slice(1); };
  const choiceLabel = answer => ({ yes: 'YES', no: 'NO', more: 'More evidence needed', sdi: '9a: SDI need supported', 'general-ed': '9b: general education adequate' }[answer] || 'Not yet recorded');
  const responseLabel = (id, entry) => ['Q5', 'Q6'].includes(id) ? entry.note ? 'Narrative recorded' : 'Narrative not yet recorded' : id === 'Q3' && entry.answer === 'yes' ? 'At least one subpart YES' : id === 'Q3' && entry.answer === 'no' ? 'All subparts NO' : choiceLabel(entry.answer);
  const reviewResponseLabel = (id, entry) => responseLabel(id, { ...entry, note: String(entry.note || '').trim() });
  const reviewedLabel = response => response.responseLabel || ({ ALL_NO: 'All subparts NO', ANY_YES: 'At least one subpart YES', MORE_EVIDENCE: 'More evidence needed (practice response)', Q9A: '9a: SDI need supported by the full record', Q9B: '9b: General education adequately meets the need', BYPASSED: 'Bypassed on this form pathway', NOT_APPLICABLE: 'Not applicable on this form pathway' }[response.response] || choiceLabel(String(response.response || '').toLowerCase()));
  React.useEffect(() => { saveProgress(false); }, [state]);
  React.useLayoutEffect(() => {
    if (storageOkay) return;
    const area = mainRef.current, field = document.activeElement;
    if (!area || !field || !area.contains(field) || !field.matches('textarea,input,select')) return;
    const content = area.getBoundingClientRect(), bounds = field.getBoundingClientRect(), margin = 7;
    if (bounds.height > area.clientHeight - margin * 2) { field.scrollIntoView({ block: 'nearest', inline: 'nearest' }); return; }
    if (bounds.bottom > content.bottom - margin) area.scrollTop += bounds.bottom - (content.bottom - margin);
    else if (bounds.top < content.top + margin) area.scrollTop -= content.top + margin - bounds.top;
  }, [storageOkay]);
  React.useEffect(() => { if (mainRef.current) mainRef.current.scrollTop = 0; if (headingRef.current) headingRef.current.focus(); if (pendingQuestionRef.current && step === 'reasoning') { const id = pendingQuestionRef.current; pendingQuestionRef.current = null; focusQuestion(id); } if (pendingReflectionRef.current && ['reasoning', 'evidence'].includes(step)) { const key = pendingReflectionRef.current; pendingReflectionRef.current = null; focusReflection(key); } if (pendingFindingRef.current && step === 'evidence') { const id = pendingFindingRef.current; pendingFindingRef.current = null; const field = dialogRef.current && dialogRef.current.querySelector('[data-testid="score-note-' + id + '"]'); if (field) { field.scrollIntoView({ block: 'center' }); field.focus({ preventScroll: true }); } } if (pendingComparisonRef.current && step === 'debrief' && comparisonSummaryRef.current) { pendingComparisonRef.current = false; comparisonSummaryRef.current.scrollIntoView({ block: 'start' }); comparisonSummaryRef.current.focus({ preventScroll: true }); } if (pendingParticipantReviewRef.current && step === 'debrief') { const question = pendingParticipantReviewRef.current; pendingParticipantReviewRef.current = null; const testId = question.startsWith('guide-') ? 'revise-guide-' + question.slice(6).toLowerCase() : 'edit-' + question.toLowerCase(); const button = dialogRef.current && dialogRef.current.querySelector('[data-testid="' + testId + '"]'); if (button) { button.scrollIntoView({ block: 'center' }); button.focus({ preventScroll: true }); } } }, [step, state.activeCase]);
  React.useEffect(() => { if (!pendingStateWorkspaceFocusRef.current || step !== 'case' || !stateWorkspaceOpen) return; pendingStateWorkspaceFocusRef.current = false; const target = dialogRef.current && dialogRef.current.querySelector('[data-testid="state-requirements-summary"]'); if (target) { target.scrollIntoView({ block: 'start' }); target.focus({ preventScroll: true }); } }, [step, stateWorkspaceOpen, stateWorkspaceFocusRequest]);
  React.useEffect(() => { toolsOpenRef.current = toolsOpen; }, [toolsOpen]);
  React.useEffect(() => {
    const pending = pendingFocusRef.current; if (!pending) return; pendingFocusRef.current = null;
    const root = dialogRef.current;
    if (!root) return;
    const target = pending.note ? root.querySelector('[data-testid="score-note-' + pending.note + '"]') : pending.purpose ? root.querySelector('[data-testid="score-purpose-' + pending.purpose + '"]') : pending.source ? root.querySelector('[data-testid="score-pin-' + pending.source + '"]') || headingRef.current : pending.score ? root.querySelector('[data-testid="score-pin-' + pending.score + '"]') : pending.filter ? root.querySelector('[data-testid="selected-score-filter"]') : headingRef.current;
    if (target) { if (pending.reveal) { target.scrollIntoView({ block: pending.note ? 'center' : 'nearest', inline: 'nearest' }); target.focus({ preventScroll: true }); } else target.focus(); }
  }, [work.findings]);
  const onCloseRef = React.useRef(props.onClose);
  onCloseRef.current = props.onClose;
  const initialOpenerRef = React.useRef(undefined);
  if (initialOpenerRef.current === undefined && typeof document !== 'undefined') {
    initialOpenerRef.current = document.activeElement;
  }
  React.useEffect(() => {
    const root = dialogRef.current;
    if (!root || typeof document === 'undefined') return undefined;
    const previous = (document.activeElement && root.contains(document.activeElement))
      ? initialOpenerRef.current
      : document.activeElement;
    const stack = window.__alloFocusTrapStack || (window.__alloFocusTrapStack = []), trap = { root };
    stack.push(trap);
    const isolated = [];
    const seenSiblings = new Set();
    let cursor = root;
    while (cursor && cursor.parentElement) {
      const parent = cursor.parentElement;
      Array.from(parent.children).forEach(sibling => {
        if (!sibling || sibling === cursor || seenSiblings.has(sibling) || !sibling.tagName || /^(SCRIPT|STYLE|LINK|TEMPLATE)$/i.test(sibling.tagName) || (typeof sibling.matches === 'function' && sibling.matches('[aria-live], [role="status"], [role="alert"], [data-toast-region], [data-allo-reading-settings]'))) return;
        seenSiblings.add(sibling);
        isolated.push({
          sibling,
          hadInert: sibling.hasAttribute('inert'),
          prevInert: sibling.inert,
          ariaHidden: sibling.getAttribute('aria-hidden'),
        });
        try { sibling.inert = true; } catch (_) {}
        try { sibling.setAttribute('inert', ''); } catch (_) {}
        try { sibling.setAttribute('aria-hidden', 'true'); } catch (_) {}
      });
      if (parent === document.body) break;
      cursor = parent;
    }
    const body = document.body;
    const scrollLock = window.__alloScrollLockState || (window.__alloScrollLockState = { count: 0, prev: '' });
    let scrollLocked = false;
    try {
      if (body) {
        scrollLocked = true;
        if (++scrollLock.count === 1) { scrollLock.prev = body.style.overflow; body.style.overflow = 'hidden'; }
      }
    } catch (_) {}
    const keydown = event => {
      if (event.target && typeof event.target.closest === 'function' && event.target.closest('[data-allo-reading-settings]')) return;
      if (event.defaultPrevented || !root.isConnected || stack[stack.length - 1] !== trap) return;
      if ((event.nativeEvent && event.nativeEvent.isComposing) || event.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === 'Escape') {
        try { if (event.target && typeof event.target.matches === 'function' && event.target.matches('select:open')) return; } catch (_) {}
        event.preventDefault(); event.stopPropagation();
        if (confirmRef.current) { setConfirm(null); return; }
        if (root.querySelector('[data-msld-listen="true"][aria-pressed="true"]')) { if (typeof stopMsldSpeechRef.current === 'function') stopMsldSpeechRef.current(); return; }
        const openDetails = event.target && typeof event.target.closest === 'function' ? event.target.closest('details[open]') : null;
        if (openDetails && root.contains(openDetails)) {
          openDetails.open = false;
          const sum = openDetails.querySelector(':scope > summary');
          if (sum && typeof sum.focus === 'function') sum.focus({ preventScroll: true });
          return;
        }
        if (toolsOpenRef.current) { setToolsOpen(false); if (toolsToggleRef.current) toolsToggleRef.current.focus(); }
        else { if (typeof stopMsldSpeechRef.current === 'function') stopMsldSpeechRef.current(); if (onCloseRef.current) onCloseRef.current(); }
        return;
      }
      if (event.key !== 'Tab') return;
      const area = root.querySelector('[data-confirm-dialog]') || root;
      const nodes = Array.from(area.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])')).filter(el => {
        if (el.tabIndex < 0 || el.closest('[hidden],[inert],[aria-hidden="true"]')) return false;
        const closedDetails = el.closest('details:not([open])');
        if (closedDetails && !(el.tagName === 'SUMMARY' && el.parentElement === closedDetails)) return false;
        const st = typeof window !== 'undefined' && typeof window.getComputedStyle === 'function' ? window.getComputedStyle(el) : null;
        return !st || (st.display !== 'none' && st.visibility !== 'hidden');
      });
      if (!nodes.length) { event.preventDefault(); root.focus(); return; }
      const first = nodes[0], last = nodes[nodes.length - 1];
      if (!area.contains(document.activeElement) || document.activeElement === area) { event.preventDefault(); (event.shiftKey ? last : first).focus(); }
      else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', keydown);
    return () => {
      document.removeEventListener('keydown', keydown);
      try {
        if (scrollLocked && body) {
          scrollLock.count = Math.max(0, scrollLock.count - 1);
          if (scrollLock.count === 0) body.style.overflow = scrollLock.prev;
        }
      } catch (_) {}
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
      const wasTop = stack[stack.length - 1] === trap;
      const index = stack.lastIndexOf(trap);
      if (index !== -1) stack.splice(index, 1);
      if (wasTop && previous && previous !== document.body && previous !== document.documentElement && previous.isConnected && typeof previous.focus === 'function') previous.focus();
      if (printCleanupRef.current) printCleanupRef.current();
    };
  }, []);
  React.useEffect(() => { confirmRef.current = confirm; if (confirm) { confirmTriggerRef.current = document.activeElement; const el = dialogRef.current && dialogRef.current.querySelector('[data-confirm-dialog] button'); if (el) el.focus(); } else if (confirmTriggerRef.current && confirmTriggerRef.current.isConnected) { confirmTriggerRef.current.focus(); confirmTriggerRef.current = null; } }, [confirm]);
  const download = () => {
    const blob = new Blob([JSON.stringify(Core.exportWorksheet(state, data), null, 2)], { type: 'application/json;charset=utf-8' });
    const href = URL.createObjectURL(blob);
    try {
      const link = document.createElement('a'); link.href = href; link.download = 'Maine-SLD-Case-Lab-Worksheet.json'; link.click();
    } finally {
      setTimeout(() => { try { URL.revokeObjectURL(href); } catch (_) {} }, 1000);
    }
    say('Worksheet download started. It includes your responses for all ' + data.cases.length + ' practice cases.');
  };
  const restore = async event => {
    const file = event.target.files && event.target.files[0]; event.target.value = ''; if (!file) return;
    const request = ++restoreRequest.current;
    const currentRequest = () => mountedRef.current && restoreRequest.current === request;
    if (file.size > 1000000) { say('Choose a Case Lab worksheet under 1 MB.'); return; }
    try {
      const rawText = await file.text();
      if (!currentRequest()) return;
      const restored = Core.importWorksheet(rawText, data);
      setConfirm({
        kind: 'restore', title: 'Restore this worksheet?',
        body: 'This replaces the responses currently in this tab for all ' + data.cases.length + ' practice cases. Download your current worksheet first if you want to keep it. Older compatible worksheets retain their recorded cases and start the added cases blank.',
        action: () => {
          setParticipantReturn(null); setEarlierReviewOpen(false); setPlanningReviewOpen(false);
          pendingParticipantReviewRef.current = null; pendingReflectionRef.current = null;
          setLibraryOpen(false); setComparisonReturn(null); setComparisonOpen(false);
          setComparisonCase(defaultComparison(restored.activeCase)); setRemovedFindings({});
          pendingFocusRef.current = null; clearScoreFilters(); setEvidenceReturn(null);
          setReferenceOpen(false); setReferenceQuestion(null);
          pendingQuestionRef.current = null; pendingFindingRef.current = null;
          setState(restored); setConfirm(null); say('Worksheet restored.');
        }
      });
    } catch (error) {
      if (currentRequest()) say(error.message);
    }
  };
  const copyLink = async () => {
    let url; try { url = Core.shareUrl(props.deepLinkBase || 'https://alloflow-cdn.pages.dev/app/?tool=maine-sld-practice', current.id, data); } catch (_) { say('The activity link is unavailable.'); return; }
    try {
      let ok = false;
      if (typeof window !== 'undefined' && typeof window.alloCopyText === 'function') ok = !!(await window.alloCopyText(url));
      if (!ok) await navigator.clipboard.writeText(url);
      setCopyFallback(''); say('Activity link copied. The link opens this case and contains no responses.');
    } catch (_) { setCopyFallback(url); say('Select and copy the activity link below.'); }
  };
  const preparePrintSheet = () => {
    if (printCleanupRef.current) printCleanupRef.current();
    const existing = document.getElementById('maine-sld-print-root'); if (existing) existing.remove();
    const sheet = document.createElement('article'); sheet.id = 'maine-sld-print-root'; sheet.className = 'msld-print-root';
    const add = (tag, value, parent) => { const el = document.createElement(tag); el.textContent = value; (parent || sheet).appendChild(el); return el; };
    const addRecordTable = (headers, rows, caption) => {
      const table = add('table', ''); add('caption', caption, table);
      const head = add('tr', '', add('thead', '', table)); headers.forEach(label => { add('th', label, head).scope = 'col'; });
      const body = add('tbody', '', table); rows.forEach(row => { const tr = add('tr', '', body); row.forEach(value => add('td', String(value), tr)); });
      return table;
    };
    add('h1', 'Maine SLD Case Lab — participant worksheet'); add('p', 'Fictional educator practice • Version ' + data.metadata.version + ' • Reviewed ' + data.metadata.reviewDate).className = 'print-label';
    add('p', 'Fictional case records and participant responses. This worksheet contains no facilitator key and makes no actual eligibility determination.');
    data.cases.forEach(c => {
      const w = state.byCase[c.id]; const hasWork = Object.keys(w.findings).length || Object.values(w.responses).some(r => r.answer || r.note) || Object.values(w.reflections).some(Boolean) || w.priorRecordWork;
      if (!hasWork && c.id !== current.id) return;
      add('h2', c.title || c.name || c.id);
      if (c.id === 'alex-general-ed-adequate') { const baseline = data.cases.find(item => item.id === 'alex'); add('h3', 'Shared Alex background'); (baseline.narrative || []).forEach(p => add('p', bodyText(p))); add('h3', 'Changed instruction premise'); }
      (c.narrative || []).forEach(p => add('p', bodyText(p)));
      if (c.assumptions && c.assumptions.length) { add('h3', 'Stipulated for this exercise'); const list = add('ul', ''); c.assumptions.forEach(p => add('li', bodyText(p), list)); }
      if (c.completeRecord) {
        const record = c.completeRecord;
        add('p', 'Complete fictional source record, edition ' + record.version + '. Matches the Samira PDF worksheet.');
        addRecordTable(['Header field', 'Fictional training entry'], record.headerRows, 'Official form header information');
        record.sections.forEach(section => {
          add('h3', section.id + '. ' + section.title); section.paragraphs.forEach(paragraph => add('p', paragraph));
          if (section.table) addRecordTable(section.table.headers, section.table.rows, section.id + ' evidence');
          (section.notes || []).forEach(note => add('p', note));
        });
        add('h3', 'Using the record to complete the form'); add('p', record.completionNote);
        const tasks = add('ul', ''); record.tasks.forEach(item => add('li', item, tasks));
        add('h3', 'Assessment and source references'); record.sources.forEach(source => add('p', source.label + ': ' + source.url));
      } else (c.evidenceSupplement || []).forEach(item => { add('h3', item.title); add('p', item.text); });
      add('h3', 'Full score record');
      add('p', c.id.startsWith('alex') ? 'Simulated WISC-V and WIAT-4 record. Age 9 years, 2 months; Grade 4. WISC-V: September 15, 2026; WIAT-4: September 17, 2026. Scores use age-based comparisons; grade-level achievement requires separate evidence. Standard scores have mean 100 and SD 15; scaled scores have mean 10 and SD 3. Composite/index scores are stipulated, not calculated from the listed subtests; overlapping subtests are not independent evidence. No score is an eligibility cutoff. Percentiles and confidence intervals are not supplied or inferred.' : c.scoreGuidance || 'Interpret the available achievement and processing scores alongside the full classroom and family record. No single score establishes SLD. Percentiles and confidence intervals are not supplied or inferred.');
      const caseScores = Core.caseRows(data, c.id);
      if (caseScores.length) {
        const table = add('table', ''); table.className = 'msld-print-scores'; add('caption', (c.title || c.name) + ' - simulated assessment results', table);
        const head = add('tr', '', add('thead', '', table)); ['Assessment', 'Measure', 'Score', 'Scale / comparison'].forEach(label => { add('th', label, head).scope = 'col'; });
        const body = add('tbody', '', table); caseScores.forEach(row => { const tr = add('tr', '', body); [row.test, row.label, String(row.value), scale(row) + ' / ' + (row.comparison || 'See case record')].forEach(value => add('td', value, tr)); });
      } else add('p', 'No standardized score table is supplied. Identify the assessment information and validity review still needed.');
      add('h3', 'Case discussion'); const tasks = add('ul', ''); (c.tasks || []).forEach(item => add('li', bodyText(item), tasks));
      add('h3', 'Selected findings'); Object.entries(w.findings).forEach(([id, f]) => { const row = Core.caseRows(data, c.id).concat(Core.contextRows(c)).find(r => r.id === id); if (row) { const section = document.createElement('section'); sheet.appendChild(section); add('p', row.label + (row.value !== '' ? ' — ' + row.value + ' (' + scale(row) + ')' : ''), section); add('p', (purposeLabel(f.purpose) || f.purpose) + ': ' + (f.note || '[Reasoning not recorded]'), section); } });
      add('h3', 'Form reasoning'); data.formSteps.forEach(q => { const id = q.id; const section = document.createElement('section'); sheet.appendChild(section); add('h3', id + ' · ' + (questionTitle(q)), section); add('p', responseLabel(id, w.responses[id]), section); add('p', w.responses[id].note || '[Reasoning not recorded]', section); });
      const reflectionLabels = { caution: 'Interpretation caution', access: 'Access support', sdi: 'Teaching adaptation to investigate', summary: 'Q9 summary', gap: 'Evidence still needed', family: 'Family explanation', multilingual: 'Multilingual learner transfer' };
      Object.entries(w.reflections).forEach(([key, value]) => { if (value) { add('h3', Object.prototype.hasOwnProperty.call(reflectionLabels, key) ? reflectionLabels[key] : key); add('p', value); } });
      if (w.priorRecordWork) {
        const prior = w.priorRecordWork;
        add('h3', 'Archived earlier Samira work (' + prior.version + ')'); add('p', 'These participant responses refer to the earlier excerpt, not the current source record.');
        Object.values(prior.findings).forEach(finding => { add('p', finding.label); add('p', (purposeLabel(finding.purpose) || finding.purpose) + ': ' + (finding.note || '[No note recorded]')); });
        Object.entries(prior.responses).forEach(([id, entry]) => { if (entry.answer || entry.note) { add('h3', 'Earlier ' + id); add('p', responseLabel(id, entry)); add('p', entry.note || '[No note recorded]'); } });
        Object.entries(prior.reflections).forEach(([key, value]) => { if (value) { const label = Object.prototype.hasOwnProperty.call(reflectionLabels, key) ? reflectionLabels[key] : key; add('h3', 'Earlier ' + label); add('p', value); } });
      }
    });
    add('h2', 'Source materials'); data.sources.forEach(source => add('p', sourceLabel(source) + ': ' + sourceUrl(source)));
    document.body.appendChild(sheet);
    const cleanup = () => {
      try { sheet.remove(); } catch (_) {}
      window.removeEventListener('afterprint', cleanup);
      if (printCleanupRef.current === cleanup) printCleanupRef.current = null;
    };
    printCleanupRef.current = cleanup;
    window.addEventListener('afterprint', cleanup);
    return cleanup;
  };
  const preparePrintSheetRef = React.useRef(preparePrintSheet);
  preparePrintSheetRef.current = preparePrintSheet;
  React.useEffect(() => {
    const onBeforePrint = () => {
      if (!document.getElementById('maine-sld-print-root') && preparePrintSheetRef.current) preparePrintSheetRef.current();
    };
    window.addEventListener('beforeprint', onBeforePrint);
    return () => window.removeEventListener('beforeprint', onBeforePrint);
  }, []);
  const print = () => {
    const cleanup = preparePrintSheet();
    try { window.print(); } catch (_) { cleanup(); }
    say('Print view prepared with full case records and participant responses only.');
  };
  const writingLimit = (id, value) => { const count = String(value || '').length; return <span id={'msld-writing-limit-' + id} data-testid={'writing-limit-' + id} className="msld-small">{count.toLocaleString('en-US')} / 4,000 characters{count >= 4000 ? ' · Writing limit reached.' : count >= 3600 ? ' · ' + (4000 - count).toLocaleString('en-US') + ' remaining.' : ''}</span>; };
  const reflection = (key, label, hint) => <div className="msld-field"><label className="msld-field">{label}{hint && <span id={'msld-reflection-hint-' + key} className="msld-small">{hint}</span>}<textarea data-testid={key === 'gap' ? 'evidence-gap' : 'reflection-' + key} aria-label={label + ' for ' + current.title} aria-describedby={(hint ? 'msld-reflection-hint-' + key + ' ' : '') + 'msld-writing-limit-reflection-' + key} maxLength={4000} value={work.reflections[key]} onChange={e => writeReflection(key, e.target.value)} />{writingLimit('reflection-' + key, work.reflections[key])}</label>{participantReturn && participantReturn.question === 'planning-' + key && <span className="msld-button-row" style={{ marginTop: 0 }}>{participantReturnAction('planning-' + key)}</span>}</div>;
  const jurisdictionLink = (href, label) => <a href={href} target="_blank" rel="noopener noreferrer">{label}<span className="msld-hidden"> (opens in a new tab)</span></a>;
  const jurisdictionGuide = location => <div style={{ marginTop: 16 }}>
    <p className="msld-small"><strong>Federal foundation · Maine procedure</strong><br/>This lab practices Maine’s SLD procedure under the federal Individuals with Disabilities Education Act (IDEA).</p>
    <details className="msld-gap-prompts" data-testid={'jurisdiction-guide-' + location} data-help-key="maine_sld_jurisdiction_guide">
      <summary>How IDEA and Maine requirements connect</summary>
      <div className="msld-prose" style={{ gap: 12 }}>
        <section><h4 style={{ margin: '0 0 6px', fontSize: 13 }}>Federal IDEA foundation</h4>
          <p className="msld-small">Use multiple assessment tools and sources, including parent information. No single test determines eligibility. Evaluation must be culturally and linguistically appropriate. See {jurisdictionLink('https://sites.ed.gov/idea/regs/b/d/300.304', '34 CFR 300.304')}.</p>
          <p className="msld-small" style={{ marginTop: 10 }}>States must adopt SLD criteria consistent with IDEA, permit a process based on response to scientific, research-based intervention, and must not require a severe IQ–achievement discrepancy. Districts must follow their state’s criteria. See {jurisdictionLink('https://sites.ed.gov/idea/regs/b/d/300.307', '34 CFR 300.307')}.</p>
          <p className="msld-small" style={{ marginTop: 10 }}>Federal SLD criteria address inadequate achievement, insufficient intervention progress or a relevant pattern of strengths and weaknesses, appropriate instruction and exclusionary factors. A disability finding also requires considering whether the child needs special education and related services because of that disability. See {jurisdictionLink('https://sites.ed.gov/idea/regs/b/d/300.309', '34 CFR 300.309')} and {jurisdictionLink('https://sites.ed.gov/idea/regs/b/a/300.8', '34 CFR 300.8(a)')}.</p>
        </section>
        <section><h4 style={{ margin: '0 0 6px', fontSize: 13 }}>Maine implementation</h4>
          <p className="msld-small">MUSER VII.2.L specifies Maine’s SLD procedure, including a relevant pattern of strengths and weaknesses considered with intervention response, classroom performance, achievement and psychological processing. The nine questions and branches practiced here follow the Maine DOE form; they are not a national form.</p>
          <p className="msld-small" style={{ marginTop: 10 }}>MUSER VII.3 excludes SLD from the separate adverse-effect determination procedure. Educational impact and the need for special education still matter. Consult {jurisdictionLink(sourceUrl(data.sources.find(s => s.id === 'muser')), 'current MUSER Chapter 101')} and the {jurisdictionLink(sourceUrl(data.sources.find(s => s.id === 'sld-form')), 'Maine DOE SLD form and checklist')}.</p>
        </section>
        <section><h4 style={{ margin: '0 0 6px', fontSize: 13 }}>Using the practice outside Maine</h4>
          <p className="msld-small">The case discussions can help participants practice weighing evidence, checking assessment validity and explaining instructional need. Before using the process in another state, match its SLD criteria, eligibility language and required documentation to that state’s current rules. Do not carry over Maine’s question numbers, branches or separate adverse-effect procedure automatically.</p>
          <p className="msld-small" style={{ marginTop: 10 }}><strong>Transfer prompt:</strong> Which evidence-weighing skills would you keep, and which state rules or forms would you need to check?</p>
        </section>
        <p className="msld-small">Jurisdiction note checked October 4, 2026. The cases remain fictional practice; actual eligibility decisions require the full evaluation record and the team’s determination.</p>
      </div>
    </details>
    <div className="msld-button-row"><button type="button" className="msld-button" data-testid={'open-state-requirements-' + location} onClick={openStateWorkspace}>Explore your state’s requirements</button></div>
  </div>;
  const sourceList = <div className="msld-sources">{data.sources.map((s, i) => <a key={s.id || i} href={sourceUrl(s)} target="_blank" rel="noopener noreferrer">{sourceLabel(s)} <span className="msld-hidden">(opens in a new tab)</span></a>)}</div>;
  const nextButton = next => <div className="msld-button-row"><button type="button" className="msld-button msld-primary" onClick={() => changeStep(next)}>Continue to {sections.find(s => s[0] === next)[1].toLowerCase()} →</button></div>;
  const findingButton = row => {
    const source = current.completeRecord && current.evidenceSupplement.find(item => 'supplement-' + item.id === row.id);
    return <button type="button" className="msld-pin" data-testid={'score-pin-' + row.id} data-help-key="maine_sld_pin_finding" aria-pressed={!!work.findings[row.id]} aria-label={(work.findings[row.id] ? 'Remove ' : 'Add ') + (source ? source.title : row.label) + ' ' + row.value + (work.findings[row.id] ? ' from' : ' to') + ' evidence board'} onClick={() => pin(row)}>{work.findings[row.id] ? 'Added ✓' : '+ Add finding'}</button>;
  };
  const evidenceReference = () => <details className="msld-reference" data-testid="selected-evidence-reference" open={referenceOpen} onToggle={e => setReferenceOpen(e.currentTarget.open)}><summary ref={referenceSummaryRef}>Your selected evidence · {counts.findings} findings</summary><p className="msld-small">Your selections, roles and notes are shown as recorded. Consider whether findings draw on independent sources or overlapping subtests.</p>{referenceQuestion && step === 'reasoning' && <div className="msld-button-row"><button type="button" className="msld-button" data-testid="return-to-question" onClick={() => editQuestion(referenceQuestion)}>Return to {referenceQuestion}</button></div>}{counts.findings ? <div className="msld-reference-list">{Object.entries(work.findings).map(([id, f]) => { const row = allFindings.find(r => r.id === id); if (!row) return null; return <article className="msld-reference-item" key={id} data-testid={'reference-finding-' + id}><h3>{row.label}</h3><p className="msld-small">{row.test}{row.value !== '' && <> · {row.value} · {scale(row)} · {row.comparison || 'See case record'}</>}</p><p><strong>Your role:</strong> {purposeLabel(f.purpose)}</p><p>{String(f.note).trim() ? f.note : 'Reasoning not yet recorded.'}</p><button type="button" className="msld-button" data-testid={'reference-edit-' + id} onClick={() => editFinding(id)}>Edit this finding</button></article>; })}</div> : <p className="msld-description">No findings selected yet. You can continue reasoning or select findings from the score or case record.</p>}<div className="msld-button-row"><button type="button" className="msld-button" onClick={() => changeStep('evidence')}>Open evidence board</button><button type="button" className="msld-button" onClick={() => changeStep('scores')}>Open full score record</button></div></details>;
  const caseFocus = c => c.practiceFocus || ({ alex: 'Weigh a full score record and identify the instructional evidence still needed.', 'alex-general-ed-adequate': 'Compare the same scores under a changed general education sufficiency premise.', jordan: 'Consider a complete achievement record alongside a processing concern and family input.' }[c.id] || 'Explain the case using multiple sources of evidence.');
  const caseMenuTitle = c => c.selectionLabel || (c.id === 'alex-general-ed-adequate' ? 'Alex B: instruction-need contrast' : c.title || c.name);
  const selectionValues = (c, key) => { const value = (c.selection || {})[key]; return Array.isArray(value) ? value : value ? [value] : []; };
  const caseFilterFields = [['gradeBand', 'Grade band'], ['academicFocus', 'Academic focus'], ['contexts', 'Student context']];
  const filteredCases = data.cases.filter(c => caseFilterFields.every(([key]) => caseFilters[key] === 'all' || selectionValues(c, key).includes(caseFilters[key])));
  const clearCaseFilters = () => setCaseFilters({ gradeBand: 'all', academicFocus: 'all', contexts: 'all' });
  const caseWorkCount = (count, singular, plural = singular + 's') => count + ' ' + (count === 1 ? singular : plural);
  const recordedCaseWork = c => {
    const w = state.byCase[c.id], progress = Core.progress(w);
    const choices = Object.values(w.responses).filter(entry => String(entry.answer || '').trim()).length;
    const reflections = Object.values(w.reflections).filter(value => String(value || '').trim()).length;
    const checks = Object.values(w.checkAnswers).filter(value => Number.isInteger(value)).length;
    return { findings: progress.findings, notes: progress.reasoning, choices, reflections, checks, hasEntries: progress.findings + progress.reasoning + choices + reflections + checks > 0, guideRevealed: w.debriefRevealed };
  };
  const caseLibrary = () => <details className="msld-card msld-case-library" data-testid="case-library" data-help-key="maine_sld_case_library" open={libraryOpen} onToggle={e => setLibraryOpen(e.currentTarget.open)}>
    <summary>Explore all {data.cases.length} practice cases</summary><p className="msld-small" style={{ marginTop: 8 }}>Choose a case or return to its recorded work. Responses stay separate for every case; these counts describe entries you have recorded.</p>
    <div className="msld-case-filters">{caseFilterFields.map(([key, label]) => <label className="msld-field" key={key}>{label}<select data-testid={'case-filter-' + key} value={caseFilters[key]} onChange={e => setCaseFilters(previous => ({ ...previous, [key]: e.target.value }))}><option value="all">{key === 'gradeBand' ? 'All grade bands' : key === 'academicFocus' ? 'All academic areas' : 'All student contexts'}</option>{[...new Set(data.cases.flatMap(c => selectionValues(c, key)))].sort().map(value => <option key={value} value={value}>{value}</option>)}</select></label>)}<button type="button" className="msld-button" data-testid="clear-case-filters" onClick={clearCaseFilters}>Clear filters</button></div>
    <p className="msld-small" role="status" data-testid="case-filter-count">{filteredCases.length} of {data.cases.length} cases</p>
    {!filteredCases.length && <p className="msld-description" data-testid="case-filter-empty">No cases match these details. Change a filter or clear filters to see all cases.</p>}
    <div className="msld-case-library-grid">{filteredCases.map(c => { const recorded = recordedCaseWork(c); return <article className="msld-case-library-item" key={c.id} data-testid={'case-library-card-' + c.id}>
      <span className="msld-badge">{c.practiceLevel === 'extended' ? 'Extended practice' : 'Core practice'}</span><h3 style={{ marginTop: 10 }}>{caseMenuTitle(c)}</h3><p>{caseFocus(c)}</p>
      <p className="msld-small">{caseFilterFields.flatMap(([key]) => selectionValues(c, key)).join(' · ')}</p>
      <div className="msld-case-work" data-testid={'case-work-' + c.id}><h4>Your recorded work</h4>{recorded.hasEntries ? <><p>{caseWorkCount(recorded.findings, 'selected finding')} · {caseWorkCount(recorded.choices, 'practice choice')} · {caseWorkCount(recorded.notes, 'form note')}</p><p>{caseWorkCount(recorded.reflections, 'reflection entry', 'reflection entries')} · {caseWorkCount(recorded.checks, 'process-check answer')}</p></> : <p>No participant entries recorded yet.</p>}<p>{recorded.guideRevealed ? 'Reviewed guide revealed' : 'Reviewed guide hidden'}</p></div>
      <div className="msld-case-actions"><button type="button" className="msld-button" disabled={c.id === current.id} data-testid={'open-case-' + c.id} aria-label={(c.id === current.id ? 'Current case: ' : 'Open case: ') + caseMenuTitle(c)} onClick={() => changeCase(c.id)}>{c.id === current.id ? 'Current case' : 'Open case'}</button><button type="button" className="msld-button" data-testid={'work-reasoning-' + c.id} aria-label={'Open form reasoning for ' + caseMenuTitle(c)} onClick={() => openCaseWork(c.id, 'reasoning')}>Open form reasoning</button><button type="button" className="msld-button" data-testid={'work-review-' + c.id} aria-label={'Review your responses for ' + caseMenuTitle(c)} onClick={() => openCaseWork(c.id, 'debrief')}>Review your responses</button></div>
    </article>; })}</div>
  </details>;
  const findingRecovery = () => {
    const removed = removedFindings[current.id], row = removed && allFindings.find(item => item.id === removed.id);
    if (!row || work.findings[removed.id]) return null;
    return <section className="msld-card" data-testid="finding-removal-recovery" aria-labelledby="msld-removal-title">
      <div className="msld-evidence-header"><div><h3 id="msld-removal-title">Most recent removal</h3><p>{row.label}</p><p className="msld-small">{row.test}{row.value !== '' && <> · {row.value} · {scale(row)}</>}</p></div><button type="button" className="msld-button" style={{ alignSelf: 'flex-start' }} data-testid="undo-finding-removal" aria-label={'Undo removal of ' + row.label + ' · ' + row.test + ' · ' + current.title} onClick={undoFindingRemoval}>Undo removal</button></div>
      <details className="msld-q-disclosure" data-testid="removed-finding-details"><summary>Review the removed role and note</summary><p><strong>Removed role:</strong> {purposeLabel(removed.purpose)}</p><p style={{ marginTop: 8, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }} data-testid="removed-finding-note">{String(removed.note || '').trim() ? removed.note : 'Reasoning not yet recorded.'}</p></details>
      <p className="msld-small">Only the most recent removal in this case can be undone while this activity stays open. Downloaded worksheets contain selected findings only.</p>
    </section>;
  };
  const priorRecordWork = () => {
    const prior = work.priorRecordWork;
    if (!prior) return null;
    return <aside aria-label={t('maine_sld.prior_record_aria', 'Earlier Samira work preserved')} className="msld-callout msld-prior-work" data-testid="prior-record-work"><strong>Earlier Samira work preserved</strong><p>This case now uses the complete source record, edition {current.completeRecord.version}. Your earlier excerpt responses are archived below and included in worksheet downloads. They have not been attached to the revised evidence; the current case starts blank.</p><details><summary>Review earlier responses ({prior.version})</summary>
      <h4>Selected findings from the earlier record</h4>{Object.entries(prior.findings).map(([id, finding]) => <section key={id}><p><strong>{finding.label}</strong></p><p>{purposeLabel(finding.purpose)}: {finding.note || 'No note recorded.'}</p></section>)}
      <h4>Earlier form reasoning</h4>{Object.entries(prior.responses).filter(([, entry]) => entry.answer || entry.note).map(([id, entry]) => <section key={id}><p><strong>{id}: {responseLabel(id, entry)}</strong></p><p>{entry.note || 'No note recorded.'}</p></section>)}
      <h4>Earlier planning notes</h4>{Object.entries(prior.reflections).filter(([, value]) => value).map(([key, value]) => <p key={key}><strong>{planningFields.find(field => field.key === key)?.label || key}: </strong>{value}</p>)}
    </details></aside>;
  };
  const completeSourceRecord = () => {
    const record = current.completeRecord;
    if (!record) return null;
    return <div data-testid="complete-source-record">
      <p className="msld-record-edition">Complete fictional source record | Edition {record.version} | Matches the Samira PDF worksheet and worked key</p>
      <h3 style={{ marginTop: 18 }}>Official form header information</h3><MaineSldRecordTable headers={['Header field', 'Fictional training entry']} rows={record.headerRows} label="Fictional form header information"/>
      <div className="msld-case-supplement" data-testid="case-evidence-supplement">{record.sections.map(section => <section className="msld-record-section" key={section.id} data-testid={'source-record-' + section.id.toLowerCase()}><h4>{section.id}. {section.title}</h4>{section.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}{section.table && <MaineSldRecordTable {...section.table} label={section.id + ' ' + section.title}/>} {(section.notes || []).map((note, index) => <p key={'note-' + index}>{note}</p>)}<div style={{ marginTop: 12 }}>{findingButton(contexts.find(row => row.id === 'supplement-' + section.id))}</div></section>)}</div>
      <section className="msld-record-section"><h4>Using the record to complete the form</h4><p>{record.completionNote}</p><ul className="msld-list">{record.tasks.map(item => <li key={item}>{item}</li>)}</ul></section>
      <section className="msld-record-section"><h4>Assessment and source references</h4><div className="msld-sources">{record.sources.map(source => <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer">{source.label}<span className="msld-hidden"> (opens in a new tab)</span></a>)}</div></section>
    </div>;
  };
  const renderCase = () => <>
    <div className="msld-section-top"><div><div className="msld-kicker" style={{ color: 'var(--accent)' }}>01 / Read the record</div><h2 ref={headingRef} tabIndex={-1}>{current.title || current.name}</h2><p className="msld-description">Begin with the complete case. Test scores are one part of the record.</p></div><span className="msld-badge">Fictional case</span></div>
    {findingRecovery()}
    {caseLibrary()}
    <div className="msld-grid"><div className="msld-card"><h3>Case record</h3><div className="msld-prose">{current.narrative.map((p, i) => <div key={i}><p>{bodyText(p)}</p><div style={{ marginTop: 9 }}>{findingButton(contexts[i])}</div></div>)}</div>{current.assumptions && current.assumptions.length > 0 && <><hr className="msld-section-divider"/><h3>Stipulated for this exercise</h3><ul className="msld-list">{current.assumptions.map((p, i) => <li key={i}>{bodyText(p)}</li>)}</ul></>}{current.completeRecord ? completeSourceRecord() : (current.evidenceSupplement || []).length > 0 && <div className="msld-case-supplement" data-testid="case-evidence-supplement"><hr className="msld-section-divider"/><h3>Additional case evidence</h3><div className="msld-prose">{current.evidenceSupplement.map(item => <section key={item.id}><h4 style={{ margin: '0 0 6px' }}>{item.title}</h4><p>{item.text}</p><div style={{ marginTop: 9 }}>{findingButton(contexts.find(row => row.id === 'supplement-' + item.id))}</div></section>)}</div></div>}</div>
    <div className="msld-stack"><div className="msld-card"><h3>Your task</h3><ul className="msld-list">{(current.tasks || ['Select two findings supporting the reading concern and one complicating finding.', 'Explain your reasoning through the Maine SLD form.', 'Identify evidence still needed before deciding the instruction required.']).map((p, i) => <li key={i}>{bodyText(p)}</li>)}</ul><div className="msld-callout" style={{ marginTop: 18 }}><strong>Keep the challenge intact</strong>All case data stays available. Choose the evidence that matters and explain the weight you give it.</div>{nextButton('scores')}</div><div className="msld-card"><h3>Current source materials</h3><p className="msld-small" style={{ marginTop: 8 }}>Maine • content reviewed {data.metadata.reviewDate}. These prompts summarize the forms; use the official wording for actual decisions.</p>{jurisdictionGuide('case')}{sourceList}</div></div></div>
  </>;
  const renderScores = () => <>
    <div className="msld-section-top"><div><div className="msld-kicker" style={{ color: 'var(--accent)' }}>02 / Examine the data</div><h2 ref={headingRef} tabIndex={-1}>{rows.length ? 'The full score record' : 'Score information to request'}</h2><p className="msld-description">Choose findings to weigh alongside classroom, intervention and family evidence.</p></div><span className="msld-badge">{rows.length} results</span></div>
    {findingRecovery()}
    <div className="msld-score-guide"><p style={{ marginTop: 0 }}>{current.id.startsWith('alex') ? 'Scales differ; Alex’s comparisons are age-based. Scores alone do not determine eligibility.' : 'Review the comparison basis and validity of the available information. Scores alone do not determine eligibility.'}</p><details data-testid="score-guidance"><summary>Review score scales and interpretation limits</summary><div className="msld-callout"><strong>{current.id.startsWith('alex') ? 'Different scales, different meanings' : 'Interpret this case’s available record'}</strong>{current.id.startsWith('alex') ? 'WISC-V index scores and WIAT-4 scores use a standard-score scale (mean 100, SD 15). WISC-V subtests use scaled scores (mean 10, SD 3). Alex’s scores use age-based comparisons; grade-level achievement needs separate evidence. Composite scores may reuse subtests. No score here is an eligibility cutoff. Composite/index scores are stipulated for discussion; they are not calculated from the listed subtests. This is a simulated score record, not a required testing battery.' : current.scoreGuidance || 'Jordan’s generic working-memory standard score must be interpreted alongside the complete achievement, classroom and family record. A processing score alone does not establish SLD. No score here is an eligibility cutoff; percentile ranks and confidence intervals are not supplied or inferred.'}</div>{current.id.startsWith('alex') && <p className="msld-small" style={{ marginBottom: 14 }}>Age 9 years, 2 months · Grade 4 · WISC-V: September 15, 2026 · WIAT-4: September 17, 2026. Percentiles and confidence intervals are not supplied or inferred.</p>}</details></div>
    {rows.length ? <>
    <div className="msld-filter" data-help-key="maine_sld_score_filter"><label className="msld-field msld-search">Search the record<input type="search" value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => { if ((e.nativeEvent && e.nativeEvent.isComposing) || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Escape' && search) { e.preventDefault(); e.stopPropagation(); if (e.nativeEvent && typeof e.nativeEvent.preventDefault === 'function') e.nativeEvent.preventDefault(); setSearch(''); say('Score search cleared.'); } }} placeholder={t("maineSldPractice.a11y_try_decoding_fluency_or_comprehension", "Try decoding, fluency, or comprehension")}/></label><label className="msld-field">Assessment<select value={testFilter} onChange={e => setTestFilter(e.target.value)}><option value="all">All assessments</option>{[...new Set(rows.map(r => r.test))].map(t => <option key={t} value={t}>{t}</option>)}</select></label><button type="button" className={'msld-button' + (hasScoreFilter ? ' msld-filter-active' : '')} onClick={clearScoreFilters}>Show all scores</button><span className="msld-small" role="status">Showing {visibleRows.length} of {rows.length} results{hasScoreFilter ? ' · Filter on' : ''}</span></div>
    <div className="msld-score-selection"><label><input type="checkbox" data-testid="selected-score-filter" checked={selectedOnly} onChange={e => setSelectedOnly(e.target.checked)}/>Selected score findings only</label><span className="msld-badge" data-testid="selected-score-count">{selectedScoreCount} of {rows.length} scores on board</span><button type="button" className="msld-button" data-testid="evidence-board-link" onClick={() => changeStep('evidence')}>View evidence board · {counts.findings}</button></div>
    <div className="msld-table-wrap" tabIndex={0} role="region" aria-label={t("maineSldPractice.a11y_assessment_results_scroll_to_see_every_row", "Assessment results; scroll to see every row")}><table><caption className="msld-hidden">{current.title || current.name} — simulated assessment score record</caption><thead><tr><th scope="col">Assessment</th><th scope="col">Measure</th><th scope="col">Score</th><th scope="col">Score scale</th><th scope="col">Evidence board</th></tr></thead><tbody>{visibleRows.map(row => <tr key={row.id} data-testid={'score-row-' + row.id}><td>{row.test}<div className="msld-small">{row.groupLabel || row.group}</div></td><th scope="row" style={{ position: 'static', background: 'transparent', color: 'var(--ink)', fontSize: 13, textTransform: 'none', letterSpacing: 0 }}>{row.label}</th><td className="msld-score-value">{row.value}</td><td>{scale(row)}<div className="msld-small">{row.comparison || 'See case record'}</div></td><td>{findingButton(row)}</td></tr>)}</tbody></table>{!visibleRows.length && <div className="msld-empty"><h3>{selectedOnly ? 'No selected scores match this filter.' : 'No scores match this filter.'}</h3><p>Use “Show all scores” to restore the complete record, then add a finding to your board.</p><button type="button" className="msld-button" style={{ marginTop: 12 }} onClick={clearScoreFilters}>Return to full record</button></div>}</div>
    </> : <div className="msld-empty" data-testid="no-score-record"><h3>No standardized score table is supplied for this case.</h3><p>Use the available case observations as findings. Identify the assessment information and validity review you would request.</p><div className="msld-button-row" style={{ justifyContent: 'center' }}><button type="button" className="msld-button" onClick={() => changeStep('case')}>Open case observations</button><button type="button" className="msld-button" onClick={() => changeStep('evidence')}>Open evidence board</button></div></div>}
    {nextButton('evidence')}
  </>;
  const renderEvidence = () => <>
    <div className="msld-section-top"><div><div className="msld-kicker" style={{ color: 'var(--accent)' }}>03 / Weigh the evidence</div><h2 ref={headingRef} tabIndex={-1}>Your evidence board</h2><p className="msld-description">{current.evidencePrompt || (current.id === 'alex' ? 'For Alex, choose two supporting findings and one complication. Explain each choice. Different well-supported selections are welcome.' : 'Choose the findings relevant to this case. Explain the weight you give each and what still needs verification. Different well-supported selections are welcome.')}</p></div><span className="msld-badge">{counts.findings} selected</span></div>
    {findingRecovery()}
    <div className="msld-callout" style={{ marginBottom: 18 }}><strong>Reasoning is the work</strong>These roles are your judgments. The activity does not mark a finding right or wrong or calculate eligibility. Consider independent sources and overlapping subtests.</div>
    <details className="msld-card msld-thinking" data-testid="evidence-thinking-prompts"><summary>Thinking prompts for your evidence notes</summary><ul className="msld-list"><li>What does the record directly report?</li><li>What are you inferring from that finding?</li><li>What other source or explanation would you check?</li><li>What information could change your interpretation?</li></ul><p className="msld-small" style={{ marginTop: 12 }}>Use any prompt that helps. Keep your reasoning in the existing finding note; these prompts do not assess its adequacy.</p></details>
    {!counts.findings && <div className="msld-empty"><h3>Start with a finding from the record.</h3><p>Add a score or a case observation, then explain its significance here.</p><div className="msld-button-row" style={{ justifyContent: 'center' }}><button type="button" className="msld-button" onClick={() => changeStep('scores')}>Open score record</button><button type="button" className="msld-button" onClick={() => changeStep('case')}>Open case record</button></div></div>}
    <div className="msld-stack">{Object.entries(work.findings).map(([id, f], i) => { const row = allFindings.find(r => r.id === id); if (!row) return null; return <div className="msld-card" key={id}><div className="msld-evidence-header"><div><div className="msld-evidence-label"><span className="msld-number">{i + 1}</span>{row.label}</div><p className="msld-small">{row.test}{row.value !== '' && <> · {row.value} · {scale(row)}</>}</p></div><button type="button" className="msld-button" data-testid={'remove-finding-' + id} aria-label={'Remove ' + row.label} onClick={() => pin(row)}>Remove</button></div><div className="msld-evidence-fields" data-help-key="maine_sld_evidence_board"><label className="msld-field">Role in your reasoning<select aria-label={'Role in your reasoning for ' + row.label + ' · ' + row.test + ' · ' + current.title} data-testid={'score-purpose-' + id} value={f.purpose} onChange={e => writeFinding(id, 'purpose', e.target.value)}><option value="review">Needs context / further review</option><option value="supporting">Supports the concern</option><option value="complicating">Complicates the interpretation</option></select></label><label className="msld-field">Why does this finding matter?<textarea aria-label={'Why does this finding matter? ' + row.label + ' · ' + row.test + ' · ' + current.title} aria-describedby={'msld-writing-limit-finding-' + id} data-testid={'score-note-' + id} maxLength={4000} value={f.note} onChange={e => writeFinding(id, 'note', e.target.value)} placeholder={t("maineSldPractice.a11y_connect_this_result_to_the_task_other_sources_or_an_interpretation_limit", "Connect this result to the task, other sources, or an interpretation limit.")}/>{writingLimit('finding-' + id, f.note)}</label></div></div>; })}</div>
    <div className="msld-card" style={{ marginTop: 20 }}><h3>Separate access from instruction</h3><p className="msld-description">Name one access support and a teaching adaptation to investigate. Explain the need for each.</p><div className="msld-stack" style={{ marginTop: 16 }}>{reflection('caution', 'One interpretation caution', 'Consider scale, validity, task demands, confidence information, or overlapping subtests.')}{reflection('access', 'Access support', 'How could the learner access content or demonstrate learning?')}{reflection('sdi', 'Teaching adaptation to investigate', 'What change to content, methodology, or delivery might be necessary, and what evidence would support it?')}</div></div>{nextButton('reasoning')}
  </>;
  const renderReasoning = () => <>
    <div className="msld-section-top"><div><div className="msld-kicker" style={{ color: 'var(--accent)' }}>04 / Explain the decision path</div><h2 ref={headingRef} tabIndex={-1}>Map evidence to the form</h2><p className="msld-description">Record a practice response and its basis. For SLD, use the SLD procedure; the separate adverse-effect determination procedure excludes SLD. The full form remains linked; later fields can be marked bypassed when the form directs you to Question 8.</p></div><span className="msld-badge">{counts.reasoning} / 9 notes</span></div>
    <nav className="msld-card msld-question-map" aria-label={t("maineSldPractice.a11y_jump_to_a_form_question", "Jump to a form question")} data-testid="form-question-map" data-help-key="maine_sld_question_map"><h3>Find your place in the form</h3><p className="msld-small" style={{ marginTop: 8 }}>Jump to any question. Recorded notes show where you have written; they do not rate the evidence or tell you which form route applies.</p><div className="msld-question-map-links">{data.formSteps.map(q => <button key={q.id} type="button" className="msld-button" data-testid={'jump-' + q.id.toLowerCase()} data-recorded={String(work.responses[q.id].note || '').trim() ? 'true' : 'false'} aria-label={q.id + ' · ' + questionTitle(q) + ' · ' + noteStatus(work.responses[q.id].note)} onClick={() => editQuestion(q.id)}><strong>{q.id}</strong><span>{noteStatus(work.responses[q.id].note)}</span></button>)}</div></nav>
    {evidenceReference()}
    <div className="msld-reasoning-grid"><div className="msld-stack">{data.formSteps.map(q => { const id = q.id, entry = work.responses[id], number = id.slice(1); const choices = id === 'Q9' ? [['more', 'More evidence needed (practice response)'], ['sdi', '9a: SDI need supported by the full record'], ['general-ed', '9b: General education adequately meets the need']] : id === 'Q3' ? [['yes', 'At least one subpart YES'], ['no', 'All subparts NO'], ['more', 'More evidence needed (practice response)']] : ['Q1', 'Q2', 'Q4', 'Q7', 'Q8'].includes(id) ? [['yes', 'YES'], ['no', 'NO'], ['more', 'More evidence needed (practice response)']] : null; return <section className={'msld-card msld-form-card' + (['Q8', 'Q9'].includes(id) ? ' msld-debrief-card' : '')} key={id} id={'msld-' + id} onFocus={() => setReferenceQuestion(id)}><h3><span className="msld-number">{number}</span>{questionTitle(q)}</h3>{id === 'Q8' && <span className="msld-badge" style={{ marginTop: 10 }}>SLD conclusion</span>}{id === 'Q9' && <span className="msld-badge" style={{ marginTop: 10 }}>Instruction required · separate decision</span>}<p className="msld-form-body">{q.prompt || q.description || ''}</p>{q.subparts && <ul className="msld-list">{q.subparts.map(part => <li key={part.id}><strong>{part.id}:</strong> {part.label}</li>)}</ul>}{q.evidenceCategories && <div className="msld-callout" style={{ marginTop: 14 }}><strong>Bring together four evidence streams</strong>{q.evidenceCategories.join(" · ")}</div>}{id === 'Q1' && <details className="msld-q-disclosure"><summary>Review all eight academic areas</summary><ul className="msld-list">{data.academicAreas.map((area, i) => <li key={i}>{typeof area === 'string' ? area : area.label || area.title || area.name}</li>)}</ul></details>}{(q.navigation || q.route || q.guidance || formNavigation(q)) && <p className="msld-q-disclosure"><strong>Form navigation: </strong>{typeof (q.navigation || q.route || q.guidance || formNavigation(q)) === 'string' ? q.navigation || q.route || q.guidance || formNavigation(q) : JSON.stringify(q.navigation || q.route || q.guidance || formNavigation(q))}</p>}<div className="msld-form-fields" data-help-key="maine_sld_form_response">{choices && <label className="msld-field">Practice response<select aria-label={'Practice response for ' + id + ' · ' + questionTitle(q) + ' · ' + current.title} data-testid={id.toLowerCase() + '-response'} value={entry.answer} onChange={e => writeResponse(id, 'answer', e.target.value)}><option value="">Select a response</option>{choices.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>}<label className="msld-field">Evidence and reasoning<textarea aria-label={'Evidence and reasoning for ' + id + ' · ' + questionTitle(q) + ' · ' + current.title} aria-describedby={'msld-writing-limit-' + id} maxLength={4000} data-testid={id.toLowerCase() + '-note'} onFocus={e => { if (participantReturn && participantReturn.guideQuestion) { const field = e.currentTarget; requestAnimationFrame(() => keepGuideWriterVisible(field)); } }} value={entry.note} onChange={e => writeResponse(id, 'note', e.target.value)} placeholder={['Q5', 'Q6', 'Q7'].includes(id) ? 'Record the narrative, validity review, or verification needed. If bypassed, explain the form route.' : 'Identify the case facts, interpretation limits, and evidence still needed.'}/>{writingLimit(id, entry.note)}</label></div><div className="msld-button-row"><button type="button" className="msld-button" data-testid={'consult-evidence-' + id.toLowerCase()} onClick={() => consultEvidence(id)}>Consult your selected evidence for {id}</button>{participantReturnAction(id)}</div></section>; })}
    <section className="msld-card"><h3>Put Question 9 into words</h3><div className="msld-stack" style={{ marginTop: 16 }}>{reflection('summary', 'Two-sentence Q9 summary', 'Explain the impact, whether general education can adequately meet the need, and any necessary teaching adaptation.')}{reflection('gap', 'What evidence could change or complete your judgment?')}{participantReturn && participantReturn.question === 'gap' && <div className="msld-button-row" style={{ marginTop: 0 }}>{participantReturnAction('gap')}</div>}<details className="msld-gap-prompts" data-testid="evidence-request-prompts"><summary>Plan an actionable evidence request</summary><ul className="msld-list"><li>What information would you request?</li><li>Which person, source or record could provide it?</li><li>Which uncertainty or next decision could it clarify?</li></ul><p className="msld-small" style={{ marginTop: 10 }}>Use these optional prompts in your evidence note above. They do not rate the request or determine readiness.</p></details>{reflection('family', current.id === 'jordan' ? 'Explain the findings to Jordan’s family' : 'Explain the findings or next inquiry to the family', 'Address their concerns, current supports and the further inquiry still warranted. For a multilingual family, plan meaningful communication in the language they use.')}</div></section></div>
    <aside aria-label={t('maine_sld.q8_q9_distinct_aria', 'Keep Questions 8 and 9 distinct')} className="msld-stack"><div className="msld-card"><h3>Keep Questions 8 and 9 distinct</h3><p className="msld-description">A finding of SLD and a finding that special education is required are separate steps. State the evidence for each.</p><div className="msld-jump">{data.formSteps.map(q => <a key={q.id} href={'#msld-' + q.id} onClick={e => { e.preventDefault(); const target = document.getElementById('msld-' + q.id); if (!target) return; target.scrollIntoView({ block: 'start' }); const field = target.querySelector('select,textarea'); if (field) field.focus({ preventScroll: true }); }}>{q.id}</a>)}</div>{jurisdictionGuide('reasoning')}{sourceList}</div><div className="msld-card"><h3>{current.multilingualLearner ? 'Multilingual learner evaluation planning' : 'Multilingual learner transfer'}</h3><p className="msld-small" style={{ marginTop: 8 }}>{current.multilingualLearner ? 'Apply these considerations to this case’s language, schooling and instructional history. Plan the information needed to interpret the concern.' : current.id.startsWith('alex') ? 'Alex’s case stays English-dominant. Use these considerations when transferring the process to another learner.' : 'Consider how language and instructional history could affect evaluation when transferring this process to a multilingual learner.'}</p><ul className="msld-list">{data.multilingualConsiderations.map((p, i) => <li key={i}>{titleText(p) && <strong>{titleText(p)}: </strong>}{bodyText(p)}</li>)}</ul><div style={{ marginTop: 18 }}>{reflection('multilingual', 'Additional evidence you would seek', 'Consider Q2, Q3d, and Q7; this is a planning prompt, not a pass/fail checklist.')}</div></div></aside></div>{nextButton('debrief')}
  </>;
  const renderDebrief = () => <>
    <div className="msld-section-top"><div><div className="msld-kicker" style={{ color: 'var(--accent)' }}>05 / Compare and discuss</div><h2 ref={headingRef} tabIndex={-1}>A reviewed debrief</h2><p className="msld-description">Explain your reasoning before revealing the guide. The guide is a discussion reference for this fictional case.</p></div><span className="msld-badge">No eligibility score</span></div>
    {caseLibrary()}
    <section className="msld-card msld-review" data-testid="participant-review" aria-label={t("maineSldPractice.a11y_your_practice_reasoning", "Your practice reasoning")}><h3>Your reasoning so far</h3><p className="msld-small" style={{ marginTop: 8 }}>{caseWorkCount(counts.findings, 'selected finding')} · {caseWorkCount(counts.reasoning, 'form note')}. This is a record of your responses, not an eligibility score.</p><div className="msld-review-grid">{['Q8', 'Q9'].map(id => <div className="msld-review-item" key={id} data-testid={'review-' + id.toLowerCase()}><h3>{id} · {questionTitle(data.formSteps.find(q => q.id === id))}</h3><p><strong>{responseLabel(id, work.responses[id])}</strong></p><p>{String(work.responses[id].note || '').trim() ? work.responses[id].note : 'Reasoning not yet recorded.'}</p><button type="button" className="msld-button" data-testid={'edit-' + id.toLowerCase()} aria-label={'Edit ' + id + ' reasoning for ' + current.title} onClick={() => editParticipantReview(id)}>Edit {id} reasoning</button></div>)}</div><div className="msld-review-gap" data-testid="review-gap"><h3>Evidence still needed</h3><p>{String(work.reflections.gap || '').trim() ? work.reflections.gap : 'Evidence requests not yet recorded.'}</p><button type="button" className="msld-button" data-testid="edit-gap" aria-label={'Edit evidence requests for ' + current.title} onClick={() => editParticipantReview('gap')}>Edit evidence requests</button></div>
      <details className="msld-review-earlier" data-testid="participant-earlier-review" open={earlierReviewOpen} onToggle={e => setEarlierReviewOpen(e.currentTarget.open)}><summary>Review your earlier form reasoning (Q1–Q7)</summary><p className="msld-small" style={{ marginTop: 8 }}>Review your own recorded responses and notes. Open a question to revise it, then return to this review.</p><div className="msld-review-grid">{data.formSteps.filter(q => !['Q8', 'Q9'].includes(q.id)).map(q => { const entry = work.responses[q.id]; return <div className="msld-review-item" key={q.id} data-testid={'review-' + q.id.toLowerCase()}><h4>{q.id} · {questionTitle(q)}</h4><p><strong>{reviewResponseLabel(q.id, entry)}</strong></p><p>{String(entry.note || '').trim() ? entry.note : 'Reasoning not yet recorded.'}</p><button type="button" className="msld-button" data-testid={'edit-' + q.id.toLowerCase()} aria-label={'Edit ' + q.id + ' reasoning for ' + current.title} onClick={() => editParticipantReview(q.id)}>Edit {q.id} reasoning</button></div>; })}</div></details>
      <details className="msld-review-earlier" data-testid="participant-planning-review" open={planningReviewOpen} onToggle={e => setPlanningReviewOpen(e.currentTarget.open)}><summary>Review your planning notes</summary><p className="msld-small" style={{ marginTop: 8 }}>Review your own recorded planning and communication notes. Open a note to revise it, then return to this review.</p><div className="msld-review-grid">{planningFields.map(field => <div className="msld-review-item" key={field.key} data-testid={'planning-review-' + field.key}><h4>{field.label}</h4><p>{String(work.reflections[field.key] || '').trim() ? work.reflections[field.key] : 'Planning note not yet recorded.'}</p><button type="button" className="msld-button" data-testid={'edit-planning-' + field.key} aria-label={'Edit ' + field.label.toLowerCase() + ' for ' + current.title} onClick={() => editPlanningReview(field.key)}>Edit this note</button></div>)}</div></details>
    </section>
    {evidenceReference()}
    <details className="msld-card msld-thinking" data-testid="case-discussion-focus" key={'discussion-' + current.id}><summary>Discussion focus for this case</summary><p className="msld-small" style={{ marginTop: 8 }}>{current.title}</p><ul className="msld-list">{(current.tasks || []).map((task, index) => <li key={task.id || index}>{bodyText(task)}</li>)}</ul></details>
    {!work.debriefRevealed ? <div className="msld-card msld-debrief-card"><h3>Pause for a team explanation</h3><ul className="msld-list"><li>Which findings carry the most weight, and which complicate the picture?</li><li>Where does the form direct you next?</li><li>What does the record establish about general education sufficiency?</li><li>What additional evidence would you request?</li></ul><div className="msld-button-row"><button type="button" className="msld-button msld-primary" data-testid="reveal-debrief" data-help-key="maine_sld_debrief_reveal" onClick={() => { updateWork(() => ({ debriefRevealed: true })); say('Reviewed case debrief revealed.'); }}>Reveal reviewed case debrief</button></div></div> : <div className="msld-stack"><div className="msld-card msld-debrief-card"><h3 id="msld-reviewed-case-title">Suggested reasoning · {current.title || current.name}</h3><p className="msld-small" data-testid="revision-reflection-prompt" style={{ marginTop: 9 }}>Use the guide to reconsider the evidence you cited. If you revise or retain a conclusion, explain which case evidence changed or reinforced your reasoning and what remains uncertain. You can record that explanation in the relevant existing form note.</p><div className="msld-prose">{debriefParagraphs(current).map((p, i) => <p key={i}>{bodyText(p)}</p>)}</div><div className="msld-button-row"><button type="button" className="msld-button" onClick={() => updateWork(() => ({ debriefRevealed: false }))}>Hide the guide</button></div></div>{current.facilitatorKey && <MaineSldFacilitatorNotes workedKey={current.facilitatorKey}/>} {data.formSteps.map(q => { const response = (current.recommendedResponses || {})[q.id]; if (!response) return null; const entry = work.responses[q.id], note = String(entry.note || ''), worked = current.facilitatorKey?.sections.find(section => section.id === q.id); return <div className="msld-card" key={q.id} data-testid={'reviewed-guide-' + q.id.toLowerCase()}><h3>{q.id} · {questionTitle(q)}</h3><p className="msld-small" style={{ marginTop: 9 }}>Your response: {reviewResponseLabel(q.id, entry)}</p>{note.trim() && <p style={{ marginTop: 9, whiteSpace: 'pre-wrap' }}>{note}</p>}<div className="msld-feedback"><strong>{worked ? worked.selection : reviewedLabel(response)}</strong>{worked ? <MaineSldWorkedExample section={worked}/> : <p style={{ marginTop: 6 }}>{response.feedback || response.reasoning || bodyText(response)}</p>}</div><div className="msld-button-row"><button type="button" className="msld-button" data-testid={'revise-guide-' + q.id.toLowerCase()} aria-describedby="msld-reviewed-case-title" onClick={() => editReviewedGuide(q.id)}>Revise your {q.id} reasoning</button></div></div>; })}</div>}
    <section className="msld-card" style={{ marginTop: 22 }}><h3>Check your understanding of the process</h3><p className="msld-description">These questions have reviewed answers about form directions and distinctions. Your case evidence is not graded.</p>{data.knowledgeCheck.map((q, i) => <div key={q.id} style={{ marginTop: 24 }}><h3 style={{ fontSize: 15 }}>{i + 1}. {q.prompt || q.question}</h3><div className="msld-check-options" role="radiogroup" aria-label={q.prompt || q.question}>{q.options.map((option, index) => <label key={index}><input type="radio" name={'msld-check-' + current.id + '-' + q.id} checked={work.checkAnswers[q.id] === index} onChange={() => updateWork(w => ({ checkAnswers: { ...w.checkAnswers, [q.id]: index }, checkSubmitted: false }))}/><span>{typeof option === 'string' ? option : option.label}</span></label>)}</div>{work.checkSubmitted && <div className="msld-feedback"><strong>{work.checkAnswers[q.id] === q.correctIndex ? 'Your answer matches the reviewed explanation.' : 'Revisit this distinction.'}</strong><p>{q.explanation || q.feedback}</p></div>}</div>)}<div className="msld-button-row"><button type="button" className="msld-button" disabled={!data.knowledgeCheck.every(q => Number.isInteger(work.checkAnswers[q.id]))} onClick={() => { updateWork(() => ({ checkSubmitted: true })); say('Understanding-check explanations are available.'); }}>Show understanding-check explanations</button></div></section>
    <details className="msld-card msld-contrast" data-testid="participant-case-contrast" data-help-key="maine_sld_case_contrast" open={comparisonOpen} onToggle={e => setComparisonOpen(e.currentTarget.open)}>
      <summary ref={comparisonSummaryRef}>{alexPair ? 'Compare your Alex responses across the two premises' : 'Compare your reasoning across two cases'}</summary>
      <p className="msld-description">{alexPair ? 'Both cases use the same simulated scores. The variation changes the stated general education sufficiency premise and stipulates that the full review establishes SLD. Compare what you have recorded; unrecorded responses stay unrecorded.' : 'Use each case’s own record, context and assessment limits to discuss differences in your reasoning and evidence requests. Unrecorded responses stay unrecorded.'}</p>
      <label className="msld-field msld-comparison-picker">Compare this case with<select data-testid="comparison-case-select" value={comparisonPartner.id} onChange={e => { setComparisonCase(e.target.value); say('Comparison now shows your responses for ' + current.title + ' and ' + data.cases.find(c => c.id === e.target.value).title + '.'); }}>{data.cases.filter(c => c.id !== current.id).map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select></label>
      <div className="msld-contrast-grid">{[current, comparisonPartner].map(c => { const w = state.byCase[c.id]; return <article className="msld-contrast-case" data-testid={'contrast-' + c.id} key={c.id}>
        <span className="msld-badge">{c.id === current.id ? 'Current case' : 'Comparison case'}</span><h3 style={{ marginTop: 9 }}>{c.title}</h3>
        <p>{alexPair ? c.id === 'alex' ? c.assumptions[c.assumptions.length - 1] : c.narrative[1] : caseFocus(c)}</p>
        {['Q8', 'Q9'].map(id => <div className="msld-contrast-entry" key={id} data-testid={'contrast-' + c.id + '-' + id.toLowerCase()}><h3>{id} · Your response</h3><p><strong>{responseLabel(id, w.responses[id])}</strong></p><p>{String(w.responses[id].note).trim() ? w.responses[id].note : 'Reasoning not yet recorded.'}</p><div className="msld-button-row"><button type="button" className="msld-button" data-testid={'contrast-edit-' + c.id + '-' + id.toLowerCase()} aria-label={'Edit ' + id + ' reasoning for ' + c.title} onClick={() => editComparison(c.id, id)}>Edit {id} in this case</button></div></div>)}
        <div className="msld-contrast-entry" data-testid={'contrast-' + c.id + '-gap'}><h3>Evidence still needed</h3><p>{String(w.reflections.gap).trim() ? w.reflections.gap : 'Evidence requests not yet recorded.'}</p><div className="msld-button-row"><button type="button" className="msld-button" data-testid={'contrast-edit-' + c.id + '-gap'} aria-label={'Edit evidence requests for ' + c.title} onClick={() => editComparison(c.id, 'gap')}>Edit evidence requests in this case</button></div></div>
      </article>; })}</div>
      <p className="msld-small" style={{ marginTop: 14 }}>This comparison contains only your responses. The reviewed guide remains a separate discussion reference.</p>
    </details>
  </>;
  const bionicOn = (typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function') ? window.__alloUseBionic() : false;
  const bt = str => (bionicOn && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function' && typeof str === 'string') ? window.__alloBionicReact(str) : str;
  const [readingTheme, setReadingTheme] = React.useState(() => {
    try {
      return (typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function')
        ? ((window.__alloReadingSettings.get() || {}).readingTheme || 'default')
        : 'default';
    } catch (_) { return 'default'; }
  });
  const [rsReady, setRsReady] = React.useState(() => {
    try {
      return typeof window !== 'undefined' && (
        (typeof window.__alloOpenReadingSettings === 'function' && !!(window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function')) ||
        !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable())
      );
    } catch (_) { return false; }
  });
  const [isSpeaking, setIsSpeaking] = React.useState(false);
  const speakingRef = React.useRef(null);
  const isMsldGlobalMuted = () => {
    if (typeof window === 'undefined') return false;
    if (typeof window.__alloIsGlobalMuted === 'function') { try { if (window.__alloIsGlobalMuted()) return true; } catch (_) {} }
    return !!(window.__alloMuted || window._alloGlobalMute || window._alloGlobalMuted);
  };
  const finishMsldSpeech = React.useCallback(reading => {
    if (!reading || reading !== speakingRef.current) return;
    speakingRef.current = null;
    if (mountedRef.current) setIsSpeaking(false);
  }, []);
  const stopMsldSpeech = React.useCallback(() => {
    const reading = speakingRef.current;
    if (!reading) return;
    finishMsldSpeech(reading);
    try {
      if (reading.player) {
        if (reading.id == null || reading.player.getCurrentId?.() === reading.id) reading.player.stop?.();
      } else {
        window.speechSynthesis?.cancel();
      }
    } catch (_) {}
  }, [finishMsldSpeech]);
  const stopMsldSpeechRef = React.useRef(stopMsldSpeech);
  stopMsldSpeechRef.current = stopMsldSpeech;
  React.useEffect(() => {
    const syncRs = () => {
      try {
        if (typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function') {
          setReadingTheme((window.__alloReadingSettings.get() || {}).readingTheme || 'default');
        }
        const avail = typeof window !== 'undefined' && (
          (typeof window.__alloOpenReadingSettings === 'function' && !!(window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function')) ||
          !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable())
        );
        setRsReady(avail);
      } catch (_) {}
    };
    const onMute = () => { if (isMsldGlobalMuted()) stopMsldSpeech(); };
    const onSpeechState = ev => {
      const d = ev && ev.detail;
      const reading = speakingRef.current;
      if (!d || !reading) return;
      const st = typeof d.status === 'string' ? d.status.toLowerCase() : (typeof d.state === 'string' ? d.state.toLowerCase() : '');
      const stopped = d.isPlaying === false || d.playing === false || d.speaking === false ||
        st === 'idle' || st === 'stopped' || st === 'ended' || st === 'error';
      if (stopped || (reading.id != null && d.currentId != null && d.currentId !== reading.id)) finishMsldSpeech(reading);
    };
    syncRs();
    if (typeof window !== 'undefined') {
      window.addEventListener('alloflow:reading-settings-changed', syncRs);
      window.addEventListener('alloflow:module-registry-changed', syncRs);
      window.addEventListener('alloflow-mute-changed', onMute);
      window.addEventListener('allo-speech-state', onSpeechState);
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('alloflow:reading-settings-changed', syncRs);
        window.removeEventListener('alloflow:module-registry-changed', syncRs);
        window.removeEventListener('alloflow-mute-changed', onMute);
        window.removeEventListener('allo-speech-state', onSpeechState);
      }
      if (speakingRef.current) stopMsldSpeech();
    };
  }, [stopMsldSpeech, finishMsldSpeech]);
  const openMsldReadingSettings = () => {
    try {
      if (typeof window !== 'undefined' && typeof window.__alloOpenReadingSettings === 'function') {
        window.__alloOpenReadingSettings();
        return;
      }
      if (typeof window !== 'undefined' && window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.openReadingSettings === 'function') {
        window.AlloModules.UIFontLibrary.openReadingSettings();
      }
    } catch (_) {}
  };
  const toggleMsldSpeech = () => {
    if (speakingRef.current) { stopMsldSpeech(); return; }
    if (isMsldGlobalMuted()) return;
    try {
      const cfg = typeof window !== 'undefined' && window.localStorage
        ? JSON.parse(window.localStorage.getItem('alloflow_ai_config') || '{}', (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v))
        : null;
      if (cfg && cfg.ttsProvider === 'off') return;
    } catch (_) {}
    // Strictly static FERPA-safe guidance: never speaks participant notes, reflections, search text, or imported state documents.
    const text = [
      t('maineSldPractice.title', 'Maine SLD Case Lab') + '.',
      t('maineSldPractice.subtitle', 'Examine a fictional record. Weigh the evidence. Explain a defensible decision path.'),
      t('maineSldPractice.listen_guide', 'Work through five untimed steps: Case record, Score record, Evidence board, Form reasoning, and Debrief. All cases are fictional training records, and your notes stay local in this tab without being read aloud.'),
    ].join(' ');
    const reading = {};
    const finish = () => finishMsldSpeech(reading);
    speakingRef.current = reading;
    setIsSpeaking(true);
    try {
      if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') {
        const player = window.AlloSpeechPlayer;
        // speak() can emit the previous reader's idle event before returning a new ID.
        const result = player.speak(text, { onEnd: finish, onError: finish });
        reading.player = player;
        reading.id = player.getCurrentId?.();
        Promise.resolve(result).then(id => { if (id === null || id === false) finish(); }, finish);
        return;
      }
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
        window.speechSynthesis.cancel();
        const u = new window.SpeechSynthesisUtterance(text);
        u.lang = (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || 'en';
        if (typeof window.__alloVoiceVolume === 'number' && isFinite(window.__alloVoiceVolume)) {
          u.volume = Math.max(0, Math.min(1, window.__alloVoiceVolume));
        }
        if (typeof window.__alloPlaybackRate === 'number' && isFinite(window.__alloPlaybackRate) && window.__alloPlaybackRate > 0) {
          u.rate = Math.max(0.5, Math.min(2, window.__alloPlaybackRate));
        }
        u.onend = u.onerror = finish;
        window.speechSynthesis.speak(u);
        return;
      }
    } catch (_) {}
    finish();
  };
  const canOpenMsldReadingSettings = rsReady || (typeof window !== 'undefined' && (typeof window.__alloOpenReadingSettings === 'function' || !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable())));
  const handleMsldClose = () => { stopMsldSpeech(); const fn = props.onClose || props.onBack; if (typeof fn === 'function') fn(); };
  const handleMsldBack = () => { stopMsldSpeech(); const fn = props.onBack || props.onClose; if (typeof fn === 'function') fn(); };

  return <div className="msld" lang="en" data-dark={dark} data-help-key="maine_sld_panel" data-reading-theme={readingTheme && readingTheme !== 'default' ? readingTheme : undefined} data-testid="maine-sld-panel" role="dialog" aria-modal="true" aria-labelledby="msld-title" aria-describedby="msld-intro" ref={dialogRef} tabIndex={-1}><style>{SLD_STYLE}</style>
    <div className="msld-shell" inert={confirm ? '' : undefined} aria-hidden={confirm ? true : undefined}>
      <header className="msld-head" role="presentation"><div className="msld-head-row"><div><div className="msld-kicker">Leadership Hub / Professional learning</div><h1 id="msld-title">Maine SLD Case Lab</h1><p className="msld-subtitle" id="msld-intro">{bt('Examine a fictional record. Weigh the evidence. Explain a defensible decision path.')}</p></div><div className="msld-head-actions" data-msld-header-actions="true" onKeyDown={e => {
        if (e.defaultPrevented || e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
        if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
        const btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])')).filter(el => !el.hidden && el.getAttribute('aria-hidden') !== 'true');
        const cur = btns.indexOf(e.target);
        if (cur < 0 || btns.length < 2) return;
        let rtl = false;
        try { rtl = getComputedStyle(e.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
        let next = cur;
        if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = btns.length - 1;
        else if ((e.key === 'ArrowRight' && !rtl) || (e.key === 'ArrowLeft' && rtl)) next = (cur + 1) % btns.length;
        else next = (cur - 1 + btns.length) % btns.length;
        e.preventDefault();
        btns[next]?.focus();
      }}>{canOpenMsldReadingSettings && <button type="button" data-msld-reading-settings="true" data-help-key="maine_sld_reading_settings" aria-haspopup="dialog" onClick={openMsldReadingSettings} aria-label={t('reading_settings.title', 'Reading settings')} title={t('reading_settings.title', 'Reading settings')}><span aria-hidden="true">Aa</span></button>}<button type="button" data-msld-listen="true" data-help-key="maine_sld_listen" aria-pressed={isSpeaking} onClick={toggleMsldSpeech}>{isSpeaking ? t('common.stop', 'Stop') : t('common.listen', 'Listen')}</button><button type="button" ref={toolsToggleRef} data-testid="worksheet-tools-toggle" data-help-key="maine_sld_tools" aria-expanded={toolsOpen} aria-controls="msld-worksheet-tools" onClick={() => setToolsOpen(open => !open)}>Worksheet tools {toolsOpen ? '−' : '+'}</button><button type="button" onClick={handleMsldBack}>Leadership Hub</button><button type="button" onClick={handleMsldClose} aria-label={t("maineSldPractice.a11y_close_maine_sld_case_lab", "Close Maine SLD Case Lab")}>Close ✕</button></div></div><div className="msld-worksheet-tools" id="msld-worksheet-tools" data-testid="worksheet-tools-menu" role="region" aria-label={t("maineSldPractice.a11y_worksheet_tools", "Worksheet tools")} hidden={!toolsOpen}><button type="button" onClick={copyLink}>Copy activity link</button><button type="button" data-testid="export-reflection" onClick={download}>Download worksheet</button><button type="button" onClick={print}>Print</button><button type="button" onClick={() => { if (fileRef.current) fileRef.current.click(); }}>Restore worksheet</button><button type="button" data-testid="reset-reflection" onClick={() => setConfirm({ kind: 'reset', title: 'Reset this case?', body: 'This clears the selected findings, notes, and debrief state for ' + (current.title || current.name) + '. Your other cases stay intact.' + (work.priorRecordWork ? ' Your archived earlier-record work is also preserved.' : ''), action: () => { setParticipantReturn(null); setEarlierReviewOpen(false); setPlanningReviewOpen(false); pendingParticipantReviewRef.current = null; pendingReflectionRef.current = null; setComparisonReturn(null); setComparisonOpen(false); forgetRemovedFinding(current.id); pendingFocusRef.current = null; updateWork(() => Core.blankCase(current)); setEvidenceReturn(null); setReferenceQuestion(null); setReferenceOpen(false); setConfirm(null); say('This case has been reset.'); } })}>Reset this case</button></div></header>
      <div className="msld-tools"><div className="msld-case-picker"><label htmlFor="msld-case-select">Practice case</label><select id="msld-case-select" data-testid="case-select" data-help-key="maine_sld_case_select" value={current.id} onChange={e => changeCase(e.target.value)}>{data.cases.map(c => <option key={c.id} value={c.id}>{caseMenuTitle(c)}</option>)}</select></div><div className="msld-progress"><span><strong>{counts.supporting}</strong> supporting</span><span><strong>{counts.complicating}</strong> complicating</span><span><strong>{counts.reasoning}/9</strong> form notes</span></div></div>
      <div className="msld-layout"><nav className="msld-side" data-help-key="maine_sld_steps" aria-label={t("maineSldPractice.a11y_case_activity_steps", "Case activity steps")}><div className="msld-step-meter"><div className="msld-step-meter-label"><span>Step {stepIndex + 1} of {sections.length}</span><span>{Math.round(((stepIndex + 1) / sections.length) * 100)}%</span></div><div className="msld-step-track" role="progressbar" aria-label={t("maineSldPractice.a11y_step_progress", "Activity step position")} aria-valuemin={1} aria-valuemax={sections.length} aria-valuenow={stepIndex + 1} aria-valuetext={'Step ' + (stepIndex + 1) + ' of ' + sections.length + ': ' + sections[stepIndex][1]}><div className="msld-step-fill" style={{ width: (((stepIndex + 1) / sections.length) * 100) + '%' }}/></div></div>{sections.map(([id, label], i) => { const stepMeta = id === 'evidence' && counts.findings > 0 ? String(counts.findings) : id === 'reasoning' && counts.reasoning > 0 ? counts.reasoning + '/9' : null; return <button type="button" key={id} className="msld-step" data-testid={'step-' + id} aria-current={step === id ? 'step' : undefined} onClick={() => changeStep(id)}><span aria-hidden="true">{i + 1}</span><span>{label}</span>{stepMeta && <span className="msld-step-meta" aria-hidden="true">{stepMeta}</span>}</button>; })}<div className="msld-side-note"><p>Untimed practice.<br/>Discuss in a team or work independently.</p><div style={{ marginTop: 14 }}><button type="button" className="msld-button" onClick={props.onBack || props.onClose}>← Leadership Hub</button></div></div></nav>
      <section className="msld-main" aria-label={t("maineSldPractice.a11y_activity_content", "Activity content")} ref={mainRef}>{copyFallback && <label className="msld-field" style={{ marginBottom: 18 }}>Activity link<input readOnly value={copyFallback} onFocus={e => e.target.select()}/><span className="msld-small">This link contains the case selection only.</span></label>}{evidenceReturn && step === 'evidence' && <div className="msld-callout msld-return" data-testid="evidence-return"><p>You are reviewing a finding from your {evidenceReturn.step === 'debrief' ? 'debrief' : 'form reasoning'}. Your other notes are retained.</p><button type="button" className="msld-button" data-testid="return-from-evidence" onClick={returnFromEvidence}>Return to {evidenceReturn.question || (evidenceReturn.step === 'debrief' ? 'debrief' : 'form reasoning')}</button></div>}{participantReturn && step === participantReturn.destination && <div className="msld-callout msld-return" data-testid={participantReturn.guideQuestion ? "guide-review-return" : "participant-review-return"}><p>{participantReturn.guideQuestion ? "You are revising your own " + participantReturn.guideQuestion + " reasoning. Return to the same guide question when you are ready." : "You are revising your recorded reasoning. Return to your own review when you are ready."}</p><button type="button" className="msld-button" data-testid={participantReturn.guideQuestion ? "return-to-reviewed-guide" : "return-to-participant-review"} aria-label={participantReturnName()} onClick={returnToParticipantReview}>{participantReturnText()}</button></div>}{comparisonReturn && step === 'reasoning' && <div className="msld-callout msld-return" data-testid="comparison-return"><p>You are editing this case’s own reasoning. Return to the same two-case comparison when you are ready.</p><button type="button" className="msld-button" data-testid="return-to-comparison" onClick={returnToComparison}>Return to case comparison</button></div>}{priorRecordWork()}{step === 'case' ? renderCase() : step === 'scores' ? renderScores() : step === 'evidence' ? renderEvidence() : step === 'reasoning' ? renderReasoning() : renderDebrief()}<MaineSldStateRequirements visible={step === 'case'} open={stateWorkspaceOpen} onOpenChange={setStateWorkspaceOpen} t={props.t}/><div className="msld-toast" data-testid="session-feedback" role={externalAnnouncement ? undefined : 'status'} aria-live={externalAnnouncement ? 'off' : 'polite'} aria-atomic="true">{status}</div></section></div>
      <footer className={'msld-status' + (storageOkay ? '' : ' msld-save-warning')}>
        {storageOkay ? <span>Progress retained in this tab for up to 12 hours. Download to keep a copy.</span> : <div className="msld-save-warning-body" data-testid="session-save-warning" role="group" aria-labelledby="msld-save-warning-title"><div className="msld-save-warning-text"><strong id="msld-save-warning-title">Tab saving is unavailable.</strong><p>Your current work is still available in this open activity. Download a copy before closing or refreshing.</p></div><div className="msld-button-row"><button type="button" className="msld-button msld-primary" data-testid="save-warning-download" onClick={download}>Download worksheet</button><button type="button" className="msld-button" data-testid="retry-session-save" onClick={() => saveProgress(true)}>Try saving again</button></div></div>}
        <span className="msld-footer-meta">Fictional records only · {data.metadata.version}</span>
      </footer>
    </div>
    <input className="msld-hidden" type="file" accept=".json,application/json" ref={fileRef} onChange={restore} tabIndex={-1} aria-label={t("maineSldPractice.a11y_restore_downloaded_case_lab_worksheet", "Restore downloaded Case Lab worksheet")}/>
    {confirm && <div className="msld-confirm-backdrop"><div className="msld-confirm" data-reading-theme={readingTheme && readingTheme !== 'default' ? readingTheme : undefined} role="alertdialog" aria-modal="true" aria-labelledby="msld-confirm-title" aria-describedby="msld-confirm-body" data-confirm-dialog><h2 id="msld-confirm-title">{confirm.title}</h2><p id="msld-confirm-body">{confirm.body}</p><div className="msld-button-row"><button type="button" className="msld-button" onClick={() => setConfirm(null)}>Keep current work</button><button type="button" className="msld-button msld-primary" onClick={confirm.action}>{confirm.kind === 'reset' ? 'Reset this case' : 'Restore worksheet'}</button></div></div></div>}
  </div>;
}
