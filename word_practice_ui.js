/* Shared classroom presenter and portable HTML player. */
(function (root) {
  'use strict';
  const CSS = `
.awp,.awp *{box-sizing:border-box}.awp{font:1rem/1.5 system-ui,sans-serif;color:#14213d;background:#f5f7fb;overflow-wrap:anywhere;color-scheme:light}.awp-overlay{position:fixed;inset:0;z-index:2147483000;padding:20px;display:flex;align-items:center;justify-content:center;background:#14213dcc}.awp-dialog{width:min(100%,1100px);max-height:calc(100dvh - 40px);overflow:auto;border-radius:20px;background:#f5f7fb;padding:1.5rem;box-shadow:0 16px 80px #0005}.awp h1:not(.allo-anno-scope *),.awp .awp-head h2:not(.allo-anno-scope *),.awp p:not(.allo-anno-scope *){margin:0 0 .75rem}.awp h1{font-size:1.625rem;line-height:1.2}.awp .awp-head h2{font-size:1.625rem;line-height:1.2}.awp button:not(.allo-anno-scope *),.awp input:not(.allo-anno-scope *),.awp textarea:not(.allo-anno-scope *),.awp select:not(.allo-anno-scope *){font:inherit;color:#14213d}.awp button:not(.allo-anno-scope *){min-height:44px;padding:.5625rem .9375rem;border:1px solid #a8b4c7;border-radius:9px;background:white;cursor:pointer;white-space:normal}.awp button:hover:not(:disabled):not(.allo-anno-scope *){background:#e9effa}.awp button:disabled:not(.allo-anno-scope *){color:#596579;background:#e7ebf2;cursor:default}.awp .awp-primary{color:white;background:#294fc3;border-color:#294fc3}.awp .awp-primary:hover:not(:disabled){background:#1e3d99}.awp .awp-aa{min-width:44px;font-weight:700}.awp :focus-visible{outline:3px solid #bc4a00;outline-offset:3px}.awp input:not([type=checkbox]):not([type=radio]):not([type=range]):not(.awp-symbol-search):not(.allo-anno-scope *),.awp textarea:not(.allo-anno-scope *),.awp select:not(.allo-anno-scope *){width:100%;max-width:100%;border:1px solid #8191a9;background:white;border-radius:7px;padding:.5625rem}.awp textarea:not(.allo-anno-scope *){resize:vertical;min-height:10.625rem}.awp label:not(.allo-anno-scope *){display:block;font-weight:600}.awp label>span{display:block;margin-bottom:.3125rem}.awp label:has(input[type=checkbox]):not(.allo-anno-scope *){display:flex;align-items:center;gap:.5625rem;font-weight:400}.awp input[type=checkbox]:not(.allo-anno-scope *){width:1.25rem;height:1.25rem;flex-shrink:0;accent-color:#294fc3}.awp-head,.awp-row{display:flex;align-items:center;gap:.625rem;flex-wrap:wrap}.awp-head{justify-content:space-between;margin-bottom:1.25rem}.awp-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:1.5rem}.awp-fields{display:grid;gap:.8125rem}.awp-note{font-size:.875rem;color:#45536a}.awp-status{min-height:1.5625rem;margin-top:.875rem!important;color:#263e6c}.awp-actions{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:1.125rem}.awp-surface{border:1px solid #bdc8da;border-radius:14px;background:white;padding:1.125rem;min-width:0}.awp-player{width:100%;max-width:1400px;margin:auto;padding:1.25rem}.awp-stage{position:relative;display:flex;align-items:safe center;justify-content:center;min-height:48vh;max-height:60dvh;padding:2.125rem;border:1px solid #bac6d9;border-radius:16px;background:white;margin:1rem 0;overflow:auto;overscroll-behavior:contain;scrollbar-gutter:stable}.awp-card{max-width:100%;width:100%;text-align:center;line-height:var(--allo-reader-line-height,1.5);letter-spacing:var(--allo-reader-letter-spacing,normal)}.awp-word{font-weight:750;font-size:clamp(2.125rem,9vw,7rem);line-height:var(--allo-reader-line-height,1.5);overflow-wrap:anywhere;white-space:normal}.awp-stage[data-position^=top]{align-items:flex-start}.awp-stage[data-position^=bottom]{align-items:safe flex-end}.awp-stage[data-position$=left] .awp-card{text-align:left}.awp-stage[data-position$=right] .awp-card{text-align:right}.awp-detail{font-size:clamp(1.25rem,3vw,2.125rem);line-height:var(--allo-reader-line-height,1.5);white-space:pre-wrap}.awp-phonemes{display:flex;justify-content:center;flex-wrap:wrap;gap:.875rem;font-size:clamp(1.75rem,6vw,4.5rem);font-weight:650}.awp-phoneme{padding:.125rem .75rem;border-bottom:4px solid #294fc3}.awp-choices{display:flex;justify-content:center;flex-wrap:wrap;gap:.625rem;margin-top:1.5rem}.awp-choices button{font-size:clamp(1.25rem,3vw,1.875rem);min-width:5.625rem}.awp-feedback{font-size:1.25rem;min-height:1.875rem;margin-top:.875rem!important}.awp-progress{font-variant-numeric:tabular-nums}.awp-footer{display:flex;justify-content:space-between;gap:.75rem;flex-wrap:wrap}.awp:fullscreen{overflow:auto;background:#f5f7fb}.awp:fullscreen .awp-stage{min-height:68dvh;max-height:78dvh}.awp [hidden]{display:none!important}.awp .awp-gap{margin-top:.875rem}.awp .awp-review[aria-pressed=true]{background:#fdf0cf;border-color:#926300;color:#664500}
.awp-anno-tools{margin-top:.5rem}.awp-anno-tools:empty{display:none}.awp-anno-layer{position:static;width:0;height:0;flex:none}
.awp-sr{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;white-space:nowrap!important;border:0!important}
.awp-card .awp-definition,.awp-card .awp-example,.awp-card .awp-origin{text-align:start}
.awp-card .awp-origin>span[lang],.awp-card-preview .awp-preview-origin>span[lang]{display:block;text-align:start}
.awp-round-actions:not(.awp-surface),.awp-round-actions:not(.awp-surface)>.awp-round-controls{display:contents}
.awp-round-actions.awp-surface{flex-basis:100%}.awp-round-actions h2{margin:0 0 .5rem}
.awp-stage .awp-card>.awp-detail,.awp-card-preview>.awp-preview-detail{max-inline-size:38em;margin-inline:auto}
.awp-stage .awp-card>.awp-detail:has(>.awp-translation),.awp-card-preview>.awp-preview-detail:has(>.awp-preview-translation){border-block-start:1px solid var(--awp-card-border,#bac6d9);padding-block-start:.4em}
.awp-stage .awp-detail:has(>.awp-translation:dir(rtl))>.awp-language-name,.awp-card-preview .awp-preview-detail:has(>.awp-preview-translation:dir(rtl))>.awp-preview-language-name,.awp-stage .awp-detail:has(>.awp-translation:dir(rtl))>.awp-transliteration,.awp-card-preview .awp-preview-detail:has(>.awp-preview-translation:dir(rtl))>.awp-preview-transliteration{text-align:right}
.awp-stage .awp-detail:has(>.awp-translation:dir(ltr))>.awp-language-name,.awp-card-preview .awp-preview-detail:has(>.awp-preview-translation:dir(ltr))>.awp-preview-language-name,.awp-stage .awp-detail:has(>.awp-translation:dir(ltr))>.awp-transliteration,.awp-card-preview .awp-preview-detail:has(>.awp-preview-translation:dir(ltr))>.awp-preview-transliteration{text-align:left}
.awp-size-details{grid-column:1/-1;min-width:0}.awp-size-details>summary{min-height:44px;cursor:pointer;font-weight:600}.awp-size-details[open]>.awp-appearance-controls{margin-block-start:.375rem}
.awp .awp-primary-appearance-controls{grid-template-columns:repeat(auto-fit,minmax(min(100%,11.5rem),1fr))}.awp-appearance-reset{grid-column:1/-1;justify-self:start}.awp .awp-appearance-reset[aria-disabled=true]{color:#64748b;cursor:default}
@media(max-width:900px){.awp .awp-primary-appearance-controls{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:640px){.awp .awp-primary-appearance-controls{grid-template-columns:minmax(0,1fr)}}
.awp-translation-menu{margin-block:.5rem;min-width:0}.awp-translation-menu>summary{min-height:44px;cursor:pointer;font-weight:600}.awp-translation-list{max-block-size:min(20rem,45vh);overflow:auto;overscroll-behavior:contain}.awp-translation-row{display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:.25rem;padding-block:.125rem;border-block-end:1px solid #d5deeb}.awp-translation-row label{min-height:44px;min-width:0}.awp .awp-translation-row button{min-width:44px}.awp-translation-actions{display:flex;flex-wrap:wrap;gap:.375rem;margin-block:.25rem}
.awp .awp-translation-row button{inline-size:44px;padding-inline:0}.awp .awp-translation-row button[aria-disabled=true]{color:#64748b;border-color:#cbd5e1;cursor:default}.awp .awp-translation-actions button[aria-pressed=true]{background:#e8effd;border-color:#294fc3}
.awp-translation-menu{max-inline-size:36rem}
@media(max-width:640px){.awp-translation-row{grid-template-columns:44px 44px minmax(0,1fr)}.awp-translation-row>label{grid-column:1/-1}.awp .awp-translation-actions button{padding-inline:.25rem}}
.awp .awp-choices button[aria-disabled=true]{cursor:default}.awp .awp-choices button[data-awp-tried=true]{opacity:.72;text-decoration:line-through;border-style:dashed}.awp .awp-choices button[aria-disabled=true],.awp .awp-choices button:hover:not(:disabled){background:var(--awp-card-background,#fff);color:var(--awp-card-heading,#14213d)}.awp .awp-choices button:hover:not(:disabled):not([aria-disabled=true]){border-color:var(--awp-card-accent,#294fc3);box-shadow:inset 0 0 0 1px var(--awp-card-accent,#294fc3)}
.awp-preview-word{font-weight:750;line-height:var(--allo-reader-line-height,1.5);overflow-wrap:anywhere;white-space:normal}.awp-preview-detail{line-height:var(--allo-reader-line-height,1.5);white-space:pre-wrap}.awp-preview-definition,.awp-preview-example,.awp-preview-origin{text-align:start}
.awp .awp-sentence-prompt[data-prose=true],.awp .awp-preview-prompt[data-prose=true]{text-align:start}.awp-preview-picker{margin-bottom:.75rem}
.awp-stage .awp-language-name,.awp-card-preview .awp-preview-language-name{display:block;text-align:start;font-weight:650;margin-bottom:.25rem}.awp-stage .awp-translation,.awp-card-preview .awp-preview-translation{display:block;text-align:start}.awp-stage .awp-transliteration,.awp-card-preview .awp-preview-transliteration{display:block;font-size:.82em;font-style:italic;color:var(--awp-card-muted,#45536a);margin-top:.15em;direction:ltr;unicode-bidi:isolate;text-align:start}.awp-stage .awp-word-transliteration,.awp-card-preview .awp-preview-word-transliteration{display:block;font-size:clamp(1rem,2.5vw,1.625rem);font-style:italic;color:var(--awp-card-muted,#45536a);margin-top:.2rem;direction:ltr;unicode-bidi:isolate;text-align:center}.awp-stage .awp-language-name,.awp-card-preview .awp-preview-language-name,.awp-card-preview .awp-note{color:var(--awp-card-muted,#45536a)}
.awp-preview-toolbar{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:.5rem}.awp-preview-toolbar p{margin:0;font-variant-numeric:tabular-nums}.awp-preview-sounds{display:flex;justify-content:center;flex-wrap:wrap;gap:.875rem;font-weight:650}.awp-preview-sound{padding:.125rem .75rem;border-bottom:4px solid var(--awp-card-accent,#294fc3)}.awp-preview-choices{display:flex;justify-content:center;flex-wrap:wrap;gap:.625rem;list-style:none;padding:0;margin:1.5rem 0 0}.awp-preview-choice{max-width:100%;min-width:5.625rem;min-height:44px;padding:.5625rem .9375rem;border:1px solid var(--awp-card-border,#a8b4c7);border-radius:9px;background:white;color:var(--awp-card-heading,#14213d)}.awp-preview-feedback{margin-top:.875rem!important;color:var(--awp-card-accent,#294fc3)}
.awp-appearance{min-width:0;margin:1rem 0 0;padding:1rem;border:1px solid #bdc8da;border-radius:12px;background:white}.awp-appearance legend{font-weight:700;padding:0 .375rem}.awp-appearance-controls{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.75rem}.awp-appearance-controls label{min-width:0}.awp-appearance-panel{margin:.5rem 0}.awp-appearance-panel summary{min-height:44px;cursor:pointer;font-weight:650}.awp-card-preview{margin-top:.75rem;padding:1rem;max-height:18rem;overflow:auto;border:1px solid #bac6d9;border-radius:12px;text-align:center;overscroll-behavior:contain}.awp-preview-heading{font-size:1rem;margin:1rem 0 .375rem}.awp-stage,.awp-card-preview{background:var(--awp-card-background,#fff);border-color:var(--awp-card-border,#bac6d9);color:var(--awp-card-text,#14213d)}.awp-stage .awp-word,.awp-card-preview .awp-preview-word{color:var(--awp-card-heading,#14213d)}.awp-stage .awp-note,.awp-card-preview .awp-preview-language-name{color:var(--awp-card-muted,#45536a)}.awp-stage .awp-phoneme{border-color:var(--awp-card-accent,#294fc3)}.awp-stage .awp-choices button{color:var(--awp-card-heading,#14213d);border-color:var(--awp-card-border,#a8b4c7)}.awp-stage .awp-feedback{color:var(--awp-card-accent,#294fc3)}.awp [data-awp-card-font]:not([data-awp-card-font=default]),.awp [data-awp-card-font]:not([data-awp-card-font=default]) *{font-family:var(--awp-card-font-family)!important}
.awp-meaning-choices{min-width:0;margin:0;padding:.75rem;border:1px solid #bdc8da;border-radius:9px}.awp-meaning-choices label{min-height:44px;padding:.375rem 0;align-items:flex-start!important}.awp-meaning-choices input{margin-top:.25rem}.awp-meaning-choices legend{font-weight:650;padding:0 .25rem}
.awp .awp-meaning-copy{min-width:0;flex:1;margin:0}.awp-meaning-heading{display:flex;align-items:baseline;flex-wrap:wrap;gap:.125em .375em;min-width:0;text-align:start}.awp-meaning-number{font-size:.875em;font-weight:500;color:#45536a}.awp-meaning-term{min-width:0;font-weight:650;unicode-bidi:isolate}.awp .awp-meaning-language{max-width:100%;padding:.0625em .375em;border:1px solid #cbd5e1;border-radius:999px;min-width:0;overflow-wrap:anywhere;font-size:.8125em;line-height:1.4;font-weight:500;unicode-bidi:isolate}.awp-meaning-excerpt{display:block;margin-block-start:.25rem;color:#45536a;text-align:start}
.awp-meaning-details{min-width:0;margin-inline-start:1.8125rem;margin-block-end:.5rem}.awp-meaning-details>summary{min-height:44px;cursor:pointer;font-weight:600}.awp-meaning-definition{max-block-size:min(16rem,45vh);overflow:auto;overscroll-behavior:contain;white-space:pre-wrap;text-align:start}
.awp-fields{align-content:start;min-width:0}.awp-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.8125rem}.awp-options>label:first-child{grid-column:1/-1}.awp-checks{display:grid;gap:.375rem}.awp-checks label{min-height:44px}.awp-checks label>span{margin:0}.awp-audio-setup{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:.75rem;margin-top:1rem;padding:.875rem 1rem;border:1px solid #bdc8da;border-radius:12px;background:#edf2fc}.awp-audio-setup .awp-note{margin:0;flex:1 1 25rem}.awp-format-note{margin-top:1rem!important}.awp-delivery{display:grid;grid-template-columns:auto minmax(0,1fr) minmax(0,1fr)}.awp-print-sheets{margin-top:.875rem;padding:.5rem .875rem;border:1px solid #bdc8da;border-radius:10px;background:white}.awp-print-sheets>summary{min-height:44px;cursor:pointer;font-weight:650;display:flex;align-items:center}.awp-print-sheets-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,14rem),1fr));gap:.5rem;margin-top:.5rem!important}.awp-set-actions{padding-top:.875rem;border-top:1px solid #d5deeb}.awp-set-actions button{background:transparent}.awp-timing-note{grid-column:1/-1;margin:0!important}
.awp-audio-details{flex:1 1 25rem;min-width:0}.awp-audio-setup .awp-audio-mode{margin-top:.375rem;font-weight:600;color:#263e6c}.awp-plan{margin-top:1rem;padding:.875rem 1rem;border:1px solid #bdc8da;border-radius:12px;background:white}.awp-plan p{margin:0}.awp-plan-count{font-weight:650;font-variant-numeric:tabular-nums}.awp-plan .awp-plan-note{margin-top:.375rem;color:#784411}.awp-plan[data-needs-review=true]{border-inline-start:4px solid #a76918}
.awp-operation{display:flex;flex-wrap:wrap;align-items:center;gap:.75rem;margin-top:1rem;padding:.75rem;background:#f5f7fb;border:1px solid #bdc8da;border-radius:10px}.awp-operation[data-active=true]{position:sticky;bottom:0;max-height:min(50dvh,18rem);overflow:auto}.awp-operation:has(.awp-status:empty):has(button[hidden]){display:none}.awp-operation .awp-status{flex:1 1 18rem;margin:0!important;min-height:0}.awp-operation progress{width:100%;height:.625rem;accent-color:#294fc3}.awp-review-details{margin-top:.75rem}.awp-review-details summary{cursor:pointer;min-height:44px;font-weight:650}.awp-review-details ul{max-height:12rem;overflow:auto;margin:.375rem 0;padding-inline-start:1.5rem;scrollbar-gutter:stable;overscroll-behavior:contain}.awp-review-details h2{font-size:.875rem;margin:.75rem 0 .25rem}.awp-review-actions{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:.75rem}
@media(max-width:640px){.awp-overlay{padding:6px}.awp-dialog{padding:.9375rem;max-height:calc(100dvh - 12px);border-radius:12px}.awp-grid{grid-template-columns:minmax(0,1fr);gap:1rem}.awp-player{padding:.5rem}.awp-dialog .awp-player{padding-inline:0}.awp-stage{padding:1.125rem .625rem;min-height:42vh}.awp-head{gap:.5rem}.awp h1{font-size:1.375rem}.awp button{padding:.5625rem .6875rem}.awp-word{font-size:clamp(1.875rem,11vw,4.5rem)}}
@media(max-width:640px){.awp-options{grid-template-columns:minmax(0,1fr)}.awp-delivery{grid-template-columns:repeat(2,minmax(0,1fr))}.awp-delivery .awp-primary{grid-column:1/-1}.awp-set-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.awp-audio-setup{padding:.75rem}.awp-audio-setup button{width:100%}.awp-operation{padding:.5rem}.awp-operation button{width:100%;padding-inline:.375rem}}
@media(max-width:640px){.awp-appearance-controls{grid-template-columns:minmax(0,1fr)}.awp-appearance{padding:.75rem}.awp-card-preview{padding:.75rem}}
.awp-stage{touch-action:pan-y}.awp-picture{margin:1rem auto 0;max-width:min(100%,32rem)}.awp-picture img{display:block;max-width:100%;max-height:34vh;margin:0 auto;object-fit:contain;border-radius:10px}.awp:fullscreen .awp-picture img{max-height:48dvh}.awp-picture figcaption{margin-top:.25rem;font-size:.75rem;color:var(--awp-card-muted,#45536a);text-align:center}.awp-card-preview .awp-picture img{max-height:8rem}
.awp [data-awp-reader-spacing=true],.awp [data-awp-reader-spacing=true] :is(div,p,span,button,b,figcaption):not(.allo-anno-scope *){line-height:var(--allo-reader-line-height,1.5)!important;letter-spacing:var(--allo-reader-letter-spacing,normal)!important}
.awp [data-awp-reader-font=true],.awp [data-awp-reader-font=true] :not(.allo-anno-scope *):not(svg):not(svg *){font-family:var(--awp-card-font-family)!important}
.awp [data-awp-reader-variant=true] :is(.awp-word,.awp-preview-word){--awp-text-weight:750}
.awp [data-awp-reader-variant=true] :is(.awp-phonemes,.awp-preview-sounds,.awp-language-name,.awp-preview-language-name){--awp-text-weight:650}
.awp [data-awp-reader-variant=true] [data-awp-bionic=true]:is(.awp-word,.awp-preview-word):has(b[data-awp-bionic]){--awp-text-weight:400}
.awp [data-awp-reader-variant=true] b[data-awp-bionic]{--awp-reader-weight:800}
.awp [data-awp-reader-variant=true],.awp [data-awp-reader-variant=true] :not(.allo-anno-scope):not(.allo-anno-scope *):not(svg):not(svg *){font-style:var(--awp-card-font-style,normal)!important;font-weight:var(--awp-reader-weight,var(--awp-text-weight,400))!important}
.awp-stage .awp-choices button,.awp-card-preview .awp-preview-choice{background:var(--awp-card-background,#fff);color:var(--awp-card-heading,#14213d)}
.awp [data-awp-reading-theme=dark] :focus-visible,.awp [data-awp-reading-theme=highContrast] :focus-visible{outline-color:var(--awp-card-accent)}
.awp [data-awp-bionic=true]:is(.awp-word,.awp-preview-word):has(b[data-awp-bionic]){font-weight:400}.awp b[data-awp-bionic]{font-weight:800}
.awp-inline{background:transparent}.awp-inline-dialog{width:100%;max-height:none;box-shadow:none;border:1px solid #bdc8da}
.awp-picture-manager{min-width:0;margin:.25rem 0 0;padding:.75rem;border:1px solid #bdc8da;border-radius:9px;background:#fff}
.awp-picture-manager>summary{min-height:44px;cursor:pointer;font-weight:650;display:flex;align-items:center}
.awp-picture-toolbar{display:flex;flex-wrap:wrap;gap:.5rem;margin:.5rem 0}
.awp-picture-list{display:grid;gap:.5rem;max-height:18rem;overflow:auto;overscroll-behavior:contain;margin-top:.5rem}
.awp-picture-row{display:grid;grid-template-columns:56px minmax(0,1fr);gap:.625rem;align-items:start;padding:.5rem;border:1px solid #d5deeb;border-radius:8px;background:#f8fafc}
.awp-text-edit{display:grid;gap:.5rem;margin-top:.5rem;min-width:0}.awp-text-edit label{display:grid;gap:.25rem;font-weight:600}.awp .awp-text-edit textarea{inline-size:100%;min-block-size:3.5rem;font:inherit;padding:.5rem;border:1px solid #64748b;border-radius:8px;background:white;color:#14213d}
.awp-picture-thumb{width:56px;height:56px;object-fit:contain;border:1px solid #cbd5e1;border-radius:6px;background:#fff}
.awp-picture-empty{width:56px;height:56px;display:flex;align-items:center;justify-content:center;border:1px dashed #94a3b8;border-radius:6px;font-size:.75rem;color:#45536a;text-align:center;background:#fff;padding:.125rem}
.awp-picture-meta{min-width:0;display:grid;gap:.375rem}
.awp-picture-word-row{display:flex;flex-wrap:wrap;align-items:center;gap:.375rem;justify-content:space-between}
.awp-picture-word{font-weight:700;overflow-wrap:anywhere}
.awp-picture-actions{display:flex;flex-wrap:wrap;gap:.375rem}
.awp .awp-picture-actions button,.awp .awp-picture-toolbar button{min-height:44px;padding:.3125rem .625rem;font-size:.875rem}
.awp-picture-alt{font-size:.875rem}
.awp-symbol-picker{display:grid;gap:.5rem;margin-top:.5rem;padding:.625rem;border:1px solid #cbd5e1;border-radius:8px;background:#fff}
.awp .awp-symbol-search{flex:1 1 12rem;width:auto;min-width:0;max-width:100%;border:1px solid #8191a9;background:white;border-radius:7px;padding:.5625rem}
.awp-symbol-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(5.5rem,1fr));gap:.375rem;max-height:11rem;overflow:auto}
.awp .awp-symbol-grid button{min-height:48px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.2rem;padding:.35rem;font-size:.75rem}
.awp-symbol-grid img{width:28px;height:28px;object-fit:contain}
/* In-app and standalone presentation. Keep the card itself available to reading themes and annotations. */
.awp-player>.awp-head{margin-bottom:.55rem;gap:.4rem .65rem}
.awp-player>.awp-head .awp-row{gap:.32rem}
.awp-player .awp-head button:not(.awp-zoom-btn):not(.allo-anno-scope *){padding:.38rem .58rem}
.awp-player>.awp-head h1:not(.allo-anno-scope *){margin:0;display:flex;align-items:center;gap:.8rem;min-width:0;font-size:clamp(1.25rem,2.2vw,1.7rem);line-height:1.22;letter-spacing:-.015em}
.awp-player>.awp-head h1::before{content:"";flex:none;width:.95em;height:.72em;border:2px solid currentColor;border-radius:.17em;box-shadow:-.12em .12em 0 -.045em #a5b4fc;transform:rotate(-7deg);margin-inline-start:.14em}
.awp-player .awp-meta{display:flex;flex-wrap:wrap;align-items:center;gap:.55rem 1rem}
.awp-meta .awp-appearance-panel{margin:0;font-size:.92rem}
.awp-meta .awp-appearance-panel>summary{display:inline-flex;align-items:center;gap:.55em;padding:0 .95rem;border:1px solid #cbd5e1;border-radius:999px;background:#fff;box-shadow:0 1px 2px rgb(15 23 42 / 6%);transition:border-color .15s ease,background-color .15s ease,box-shadow .15s ease}
.awp-meta .awp-appearance-panel>summary:hover{border-color:#94a3b8;background:#f8fafc}
.awp-meta .awp-appearance-panel>summary::-webkit-details-marker{display:none}
.awp-meta .awp-appearance-panel>summary::before{content:"";width:.44em;height:.44em;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg) translateY(-.14em);transition:transform .16s ease}
.awp-meta .awp-appearance-panel[open]{flex:1 0 100%;max-width:100%;margin-top:.5rem;padding:.95rem 1.05rem 1.05rem;border:1px solid #cbd5e1;border-radius:1.1rem;background:#fffffffa;box-shadow:0 14px 32px -18px rgb(20 33 61 / 22%)}
.awp-meta .awp-appearance-panel[open]>summary{margin-bottom:.75rem;border-color:#294fc3;background:#eef3ff;color:#1e3a8a}
.awp-meta .awp-appearance-panel[open]>summary::before{transform:rotate(225deg) translateY(-.08em)}
.awp-theme-swatches{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;gap:.45rem;margin-top:.1rem}
.awp .awp-theme-swatches button:not(.allo-anno-scope *){display:inline-flex;align-items:center;gap:.5rem;min-height:44px;padding:.35rem .8rem;border-radius:999px;border:1.5px solid #cbd5e1;background:#fff;color:#1e293b;font-size:.88rem;font-weight:600;box-shadow:0 1px 2px rgb(15 23 42 / 5%);transition:transform .12s ease,border-color .14s ease,box-shadow .14s ease,background-color .14s ease}
.awp .awp-theme-swatches button:hover:not(:disabled):not(.allo-anno-scope *){border-color:#64748b;background:#f8fafc;transform:translateY(-1px)}
.awp .awp-theme-swatches button[aria-pressed=true]:not(.allo-anno-scope *){border-color:#294fc3;background:#eef3ff;color:#172554;box-shadow:0 0 0 2px rgb(41 79 195 / 18%)}
.awp-swatch-dot{width:1.1rem;height:1.1rem;border-radius:50%;flex:none;border:2px solid #94a3b8;box-shadow:inset 0 0 0 2px transparent}
.awp-swatch-dot[data-awp-swatch=paper]{background:#fff;border-color:#1e3a8a}
.awp-swatch-dot[data-awp-swatch=cream]{background:#fff8e8;border-color:#775120}
.awp-swatch-dot[data-awp-swatch=mist]{background:#edf6f6;border-color:#1e5960}
.awp-swatch-dot[data-awp-swatch=sage]{background:#eff7f1;border-color:#166534}
.awp-swatch-dot[data-awp-swatch=midnight]{background:#0f172a;border-color:#60a5fa}
.awp-transition-pills{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;gap:.4rem;margin-top:.1rem}
.awp-transition-pills-label{font-size:.82rem;font-weight:700;color:#475569;margin-inline-end:.2rem}
.awp .awp-transition-pills button:not(.allo-anno-scope *){display:inline-flex;align-items:center;gap:.38rem;min-height:40px;padding:.28rem .74rem;border-radius:999px;border:1.5px solid #cbd5e1;background:#fff;color:#1e293b;font-size:.85rem;font-weight:600;box-shadow:0 1px 2px rgb(15 23 42 / 5%);transition:transform .12s ease,border-color .14s ease,box-shadow .14s ease,background-color .14s ease}
.awp .awp-transition-pills button:hover:not(:disabled):not(.allo-anno-scope *){border-color:#64748b;background:#f8fafc;transform:translateY(-1px)}
.awp .awp-transition-pills button[aria-pressed=true]:not(.allo-anno-scope *),.awp .awp-pace-pills button[aria-pressed=true]:not(.allo-anno-scope *){border-color:#294fc3;background:#eef3ff;color:#172554;box-shadow:0 0 0 2px rgb(41 79 195 / 18%)}
.awp-pace-pills{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;gap:.35rem;margin-top:-.1rem;max-width:100%;min-width:0}
.awp .awp-pace-pills button:not(.allo-anno-scope *){display:inline-flex;align-items:center;min-height:36px;padding:.2rem .68rem;border-radius:999px;border:1.5px solid #cbd5e1;background:#fff;color:#1e293b;font-size:.82rem;font-weight:600;transition:transform .12s ease,border-color .14s ease,background-color .14s ease}
.awp .awp-pace-pills button:hover:not(:disabled):not(.allo-anno-scope *){border-color:#64748b;background:#f8fafc;transform:translateY(-1px)}
.awp-player>.awp-stage,.awp-card-preview{perspective:1100px;--awp-trans-scale:1}
.awp-player>.awp-stage[data-awp-transition-pace=snappy],.awp-card-preview[data-awp-transition-pace=snappy]{--awp-trans-scale:.65}
.awp-player>.awp-stage[data-awp-transition-pace=calm],.awp-card-preview[data-awp-transition-pace=calm]{--awp-trans-scale:1.45}
.awp-player>.awp-stage[data-awp-transition=none] *,.awp-card-preview[data-awp-transition=none] *,.awp-card-preview[data-awp-transition=none]{animation:none!important}
.awp-player>.awp-stage[data-awp-transition=gentle] .awp-card.awp-card-animating,.awp-card-preview[data-awp-transition=gentle].awp-card-animating{animation:awpTransGentle calc(.26s * var(--awp-trans-scale,1)) cubic-bezier(.22,1,.36,1) both}
.awp-player>.awp-stage[data-awp-transition=slide][data-awp-nav-dir=next] .awp-card.awp-card-animating,.awp-card-preview[data-awp-transition=slide][data-awp-nav-dir=next].awp-card-animating{animation:awpTransSlideNext calc(.28s * var(--awp-trans-scale,1)) cubic-bezier(.22,1,.36,1) both}
.awp-player>.awp-stage[data-awp-transition=slide][data-awp-nav-dir=prev] .awp-card.awp-card-animating,.awp-card-preview[data-awp-transition=slide][data-awp-nav-dir=prev].awp-card-animating{animation:awpTransSlidePrev calc(.28s * var(--awp-trans-scale,1)) cubic-bezier(.22,1,.36,1) both}
.awp-player[dir=rtl]>.awp-stage[data-awp-transition=slide][data-awp-nav-dir=next] .awp-card.awp-card-animating{animation:awpTransSlidePrev calc(.28s * var(--awp-trans-scale,1)) cubic-bezier(.22,1,.36,1) both}
.awp-player[dir=rtl]>.awp-stage[data-awp-transition=slide][data-awp-nav-dir=prev] .awp-card.awp-card-animating{animation:awpTransSlideNext calc(.28s * var(--awp-trans-scale,1)) cubic-bezier(.22,1,.36,1) both}
.awp-player>.awp-stage[data-awp-transition=slide][data-awp-nav-dir=reveal] .awp-card.awp-card-animating,.awp-card-preview[data-awp-transition=slide][data-awp-nav-dir=reveal].awp-card-animating{animation:awpTransGentle calc(.22s * var(--awp-trans-scale,1)) cubic-bezier(.22,1,.36,1) both}
.awp-player>.awp-stage[data-awp-transition=zoom] .awp-card.awp-card-animating,.awp-card-preview[data-awp-transition=zoom].awp-card-animating{animation:awpTransZoom calc(.28s * var(--awp-trans-scale,1)) cubic-bezier(.16,1,.3,1) both}
.awp-player>.awp-stage[data-awp-transition=flip][data-awp-nav-dir=prev] .awp-card.awp-card-animating,.awp-card-preview[data-awp-transition=flip][data-awp-nav-dir=prev].awp-card-animating{animation:awpTransFlipPrev calc(.34s * var(--awp-trans-scale,1)) cubic-bezier(.22,1,.36,1) both;transform-style:preserve-3d;backface-visibility:hidden}
.awp-player>.awp-stage[data-awp-transition=flip] .awp-card.awp-card-animating,.awp-card-preview[data-awp-transition=flip].awp-card-animating{animation:awpTransFlipNext calc(.34s * var(--awp-trans-scale,1)) cubic-bezier(.22,1,.36,1) both;transform-style:preserve-3d;backface-visibility:hidden}
.awp-zoom-group{display:inline-flex;align-items:center;border:1px solid #a8b4c7;border-radius:.75rem;overflow:hidden;background:#fff}
.awp .awp-zoom-group button.awp-zoom-btn:not(.allo-anno-scope *){min-height:44px;min-width:44px;padding:.35rem .6rem;border:0;border-radius:0;font-weight:750;font-size:.94rem;box-shadow:none}
.awp .awp-zoom-group button.awp-zoom-btn+.awp-zoom-btn{border-inline-start:1px solid #cbd5e1}
.awp-player .awp-head button.awp-blank-toggle[aria-pressed=true]{background:#0f172a;border-color:#0f172a;color:#f8fafc}
.awp-player :is(.awp-head,.awp-tools-tray) button:is(.awp-overview-toggle,.awp-pointer-toggle,.awp-spotlight-toggle,.awp-guide-toggle,.awp-di-toggle,.awp-think-toggle,.awp-vowel-toggle,.awp-vowel-marks-toggle,.awp-syllable-toggle,.awp-morpheme-toggle,.awp-heart-toggle,.awp-elkonin-toggle,.awp-board-toggle,.awp-aspect-toggle,.awp-shade-toggle,.awp-tools-toggle)[aria-pressed=true]{background:#1e3a8a;border-color:#1e3a8a;color:#fff}
.awp-tools-tray{display:flex;flex-wrap:wrap;align-items:center;gap:.3rem;margin:.2rem 0 .45rem;padding:.38rem .58rem;border:1.5px solid #cbd5e1;border-radius:.95rem;background:#fff;box-shadow:0 6px 18px -14px rgb(15 23 42 / 22%);animation:awpFadeIn .16s ease-out both}
.awp-tools-tray[hidden]{display:none!important}
.awp-tools-tray-label{font-size:.8rem;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:#475569;margin-inline-end:.15rem}
.awp-player .awp-tools-tray button:not(.allo-anno-scope *){padding:.34rem .56rem;font-size:.86rem;font-weight:600}
.awp-tools-toggle[data-awp-tools-active]::after{content:attr(data-awp-tools-active);display:inline-flex;align-items:center;justify-content:center;min-width:1.25rem;height:1.25rem;padding:0 .32rem;border-radius:999px;font-size:.75rem;font-weight:800;background:#1e3a8a;color:#fff;margin-inline-start:.15rem}
.awp-tools-toggle[aria-pressed=true][data-awp-tools-active]::after{background:#fff;color:#1e3a8a}
.awp-board-panel{position:absolute;inset:0;z-index:23;display:flex;flex-direction:column;gap:.38rem;padding:.52rem .72rem;border-radius:inherit;background:var(--awp-card-background,#fff);color:var(--awp-card-text,#14213d);text-align:start;overflow:auto;overscroll-behavior:contain;animation:awpFadeIn .18s ease-out both}
.awp-board-panel[hidden]{display:none!important}
.awp-board-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.24rem .36rem;padding-bottom:.32rem;border-bottom:1px solid var(--awp-card-border,#cbd5e1);flex:none}
.awp-board-group{display:flex;flex-wrap:wrap;align-items:center;gap:.2rem;padding:.16rem;border-radius:.65rem;background:color-mix(in srgb,var(--awp-card-accent,#294fc3) 5%,transparent)}
.awp .awp-board-bar button:not(.allo-anno-scope *){min-height:32px;padding:.14rem .44rem;font-size:.78rem;font-weight:650;border-radius:.55rem;border:1.5px solid var(--awp-card-border,#cbd5e1);background:var(--awp-card-background,#fff);color:var(--awp-card-heading,#14213d)}
.awp .awp-board-bar button[aria-pressed=true]:not(.allo-anno-scope *){background:var(--awp-card-accent,#294fc3);border-color:var(--awp-card-accent,#294fc3);color:#fff}
.awp .awp-board-bar button.awp-board-swatch:not(.allo-anno-scope *){min-width:32px;width:32px;padding:0;border-radius:999px;display:inline-flex;align-items:center;justify-content:center}
.awp .awp-board-bar button.awp-board-swatch[aria-pressed=true]:not(.allo-anno-scope *){box-shadow:0 0 0 2.5px var(--awp-card-accent,#294fc3);background:var(--awp-card-background,#fff)}
.awp-board-swatch-dot{width:1rem;height:1rem;border-radius:50%;display:block;border:1px solid rgb(15 23 42 / 25%)}
.awp-board-canvas-wrap{position:relative;flex:1 1 14rem;min-height:14rem;border:1.5px solid var(--awp-card-border,#cbd5e1);border-radius:.85rem;background:#fff;overflow:hidden;touch-action:none}
.awp-board-canvas-wrap[data-awp-board-bg=dots]{background-color:#fff;background-image:radial-gradient(#cbd5e1 1.4px,transparent 1.4px);background-size:22px 22px}
.awp-board-canvas-wrap[data-awp-board-bg=lines]{background-color:#fff;background-image:repeating-linear-gradient(to bottom,transparent 0 27px,#93c5fd 27px 28.5px,transparent 28.5px 55px,#cbd5e1 55px 56.5px)}
.awp-board-canvas-wrap[data-awp-board-bg=frayer],.awp-board-canvas-wrap[data-awp-board-bg=phonemes],.awp-board-canvas-wrap[data-awp-board-bg=morphemes],.awp-board-canvas-wrap[data-awp-board-bg=tchart],.awp-board-canvas-wrap[data-awp-board-bg=venn],.awp-board-canvas-wrap[data-awp-board-bg=sequence]{background-color:#fff}
.awp-board-svg{display:block;width:100%;height:100%;cursor:crosshair}
.awp-board-svg[data-awp-board-tool=erase]{cursor:pointer}
.awp-board-svg[data-awp-board-tool=text]{cursor:text}
.awp-board-svg[data-awp-board-tool=stamp]{cursor:copy}
.awp .awp-board-text-input:not(.allo-anno-scope *){position:absolute;z-index:5;min-width:7rem;max-width:18rem;width:auto;padding:.25rem .45rem;font-weight:700;font-size:1rem;border:2px solid #294fc3;border-radius:.45rem;background:#fff;color:#0f172a}
.awp-player>.awp-stage[data-awp-card-theme=midnight] .awp-board-canvas-wrap{background-color:#0b1220;border-color:#475569}
.awp-player>.awp-stage[data-awp-card-theme=midnight] .awp-board-canvas-wrap[data-awp-board-bg=dots]{background-image:radial-gradient(#334155 1.4px,transparent 1.4px)}
.awp-player>.awp-stage[data-awp-card-theme=midnight] .awp-board-canvas-wrap[data-awp-board-bg=lines]{background-image:repeating-linear-gradient(to bottom,transparent 0 27px,#3b82f6 27px 28.5px,transparent 28.5px 55px,#475569 55px 56.5px)}
.awp-player>.awp-stage[data-awp-card-theme=midnight] .awp-board-svg :is([data-awp-board-frayer],[data-awp-board-phonemes],[data-awp-board-morphemes],[data-awp-board-tchart],[data-awp-board-venn],[data-awp-board-sequence]) text{fill:#cbd5e1}
.awp-player>.awp-stage[data-awp-card-theme=midnight] .awp-board-svg [data-awp-board-frayer] ellipse{fill:#1e293b;stroke:#60a5fa}
.awp-player>.awp-stage[data-awp-card-theme=midnight] .awp-board-svg :is([data-awp-board-phonemes],[data-awp-board-morphemes],[data-awp-board-sequence]) rect{fill:rgb(96 165 250 / 10%);stroke:#60a5fa}
.awp-player>.awp-stage[data-awp-card-theme=midnight] .awp-board-svg [data-awp-board-venn] circle{fill:rgb(96 165 250 / 12%);stroke:#60a5fa}
.awp-player>.awp-stage[data-awp-card-theme=midnight] .awp-board-svg [data-awp-board-ink] [stroke="#111827"]{stroke:#f8fafc}
.awp-player>.awp-stage[data-awp-card-theme=midnight] .awp-board-svg [data-awp-board-ink] [fill="#111827"]{fill:#f8fafc}
.awp-player>.awp-stage[data-awp-card-theme=midnight] .awp-board-svg [data-awp-board-ink] [stroke="#1e3a8a"]{stroke:#60a5fa}
.awp-player>.awp-stage[data-awp-card-theme=midnight] .awp-board-svg [data-awp-board-ink] [fill="#1e3a8a"]{fill:#60a5fa}
.awp-player>.awp-stage[data-awp-card-theme=midnight] .awp-board-swatch[data-awp-board-color="#111827"] .awp-board-swatch-dot{background:#f8fafc!important;border-color:#94a3b8}
.awp-player>.awp-stage[data-awp-card-theme=midnight] .awp-board-swatch[data-awp-board-color="#1e3a8a"] .awp-board-swatch-dot{background:#60a5fa!important}
.awp-player>.awp-stage[data-awp-card-theme=midnight] .awp-board-bar button[aria-pressed=true]:not(.awp-board-swatch):not(.allo-anno-scope *){color:#0f172a}
.awp-stage-edge-btn{position:absolute;top:50%;transform:translateY(-50%);z-index:17;min-height:48px;min-width:44px;width:44px;height:48px;padding:0!important;border-radius:999px!important;border:1.5px solid color-mix(in srgb,var(--awp-card-border,#cbd5e1) 85%,transparent)!important;background:color-mix(in srgb,var(--awp-card-background,#fff) 88%,transparent)!important;color:var(--awp-card-heading,#1e293b)!important;display:inline-flex;align-items:center;justify-content:center;opacity:.46;box-shadow:0 6px 18px -8px rgb(15 23 42 / 32%);transition:opacity .16s ease,transform .16s ease,border-color .16s ease}
.awp-stage-edge-btn[hidden]{display:none!important}
.awp-stage-edge-btn:hover:not(:disabled),.awp-stage-edge-btn:focus-visible{opacity:1;border-color:var(--awp-card-accent,#294fc3)!important;transform:translateY(-50%) scale(1.06)}
.awp-stage-edge-btn:disabled{opacity:.14;cursor:default;pointer-events:none}
.awp-stage-edge-prev{inset-inline-start:.6rem}
.awp-stage-edge-next{inset-inline-end:.6rem}
.awp-player[dir=rtl] .awp-stage-edge-btn svg{transform:scaleX(-1)}
@media(max-width:640px){.awp-stage-edge-btn{display:none!important}}
.awp-elkonin-boxes{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:.45rem;margin:1.1rem auto 0;max-width:100%}
.awp-elkonin-box{width:clamp(2.1rem,4.5vw,3.3rem);height:clamp(2.4rem,5vw,3.6rem);border:2.5px solid var(--awp-card-accent,#294fc3);border-radius:.55rem;background:color-mix(in srgb,var(--awp-card-accent,#294fc3) 7%,var(--awp-card-background,#fff));box-shadow:0 3px 0 color-mix(in srgb,var(--awp-card-accent,#294fc3) 45%,transparent)}
.awp-elkonin-gap{width:.9rem;height:1px;flex:none}
.awp-elkonin-count{flex:1 0 100%;margin:.2rem 0 0!important;font-size:.86rem;font-weight:700;color:var(--awp-card-muted,#475569)}
.awp-preset-bar{display:flex;flex-wrap:wrap;align-items:center;gap:.4rem;margin:.75rem 0 .2rem;max-width:100%;min-width:0}
.awp-preset-label{font-size:.84rem;font-weight:700;color:#475569;margin-inline-end:.15rem}
.awp .awp-preset-bar button.awp-preset-btn:not(.allo-anno-scope *){min-height:38px;padding:.26rem .74rem;border-radius:999px;border:1.5px solid #cbd5e1;background:#fff;color:#1e293b;font-size:.84rem;font-weight:650;box-shadow:0 1px 2px rgb(15 23 42 / 5%);transition:transform .12s ease,border-color .14s ease,background-color .14s ease}
.awp .awp-preset-bar button.awp-preset-btn:hover:not(:disabled):not(.allo-anno-scope *){border-color:#294fc3;background:#eef3ff;color:#172554;transform:translateY(-1px)}
.awp .awp-preset-bar button.awp-preset-btn[aria-pressed=true]:not(.allo-anno-scope *){border-color:#294fc3;background:#1e3a8a;color:#fff}
.awp-player>.awp-stage[data-awp-aspect="16x9"]{aspect-ratio:16/9;max-width:min(100%,68rem);width:100%;margin-inline:auto;min-height:0}
@media(max-width:640px){.awp-player>.awp-stage[data-awp-aspect="16x9"]{aspect-ratio:auto}}
.awp .awp-overview-head input.awp-overview-search:not(.allo-anno-scope *){flex:1 1 10rem;min-width:0;max-width:16rem;width:auto;min-height:40px;padding:.3rem .65rem;border:1.5px solid var(--awp-card-border,#cbd5e1);border-radius:.7rem;background:var(--awp-card-background,#fff);color:var(--awp-card-heading,#14213d);font-size:.88rem}
.awp-player .awp-controls button:has(.awp-btn-ico){display:inline-flex;align-items:center;justify-content:center;gap:.4em}
.awp-player :is(.awp-head,.awp-tools-tray) button:has(.awp-btn-ico){display:inline-flex;align-items:center;justify-content:center;gap:.38rem}
.awp-btn-ico{display:inline-flex;align-items:center;justify-content:center;flex:none;line-height:0}
.awp-btn-ico svg{display:block}
.awp-stage mark.awp-vowel{background:transparent;color:#b91c1c;text-decoration:underline;text-decoration-color:rgb(220 38 38 / 42%);text-underline-offset:.14em;text-decoration-thickness:.08em;padding:0}
.awp-stage span.awp-syllable{display:inline-block;padding-bottom:.06em;border-bottom:2.5px solid color-mix(in srgb,var(--awp-card-accent,#294fc3) 55%,transparent);border-radius:0 0 .45em .45em;margin-inline:.03em}
.awp-stage span.awp-syllable:not(:last-child)::after{content:"\\00b7";display:inline-block;margin-inline:.12em .06em;color:var(--awp-card-accent,#294fc3);font-weight:800;opacity:.75;user-select:none}
.awp-player>.awp-stage[data-awp-card-theme=midnight] span.awp-syllable,.awp-player>.awp-stage[data-awp-reading-theme=dark] span.awp-syllable{border-bottom-color:#60a5fa}
.awp-player>.awp-stage[data-awp-card-theme=midnight] span.awp-syllable:not(:last-child)::after,.awp-player>.awp-stage[data-awp-reading-theme=dark] span.awp-syllable:not(:last-child)::after{color:#93c5fd}
.awp-player>.awp-stage[data-awp-reading-theme=highContrast] span.awp-syllable{border-bottom-color:#ff0}
.awp-player>.awp-stage[data-awp-reading-theme=highContrast] span.awp-syllable:not(:last-child)::after{color:#ff0;opacity:1}
.awp-syllable-types{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:.32rem;margin:.45rem auto 0;max-width:100%}
.awp-syl-tag{display:inline-flex;align-items:center;gap:.26rem;padding:.14rem .52rem;border-radius:999px;border:1.5px solid #cbd5e1;background:#f8fafc;color:#1e293b;font-size:.78rem;font-weight:750}
.awp-syl-tag b{font-weight:800;font-size:.72rem;letter-spacing:.03em;padding:.05rem .32rem;border-radius:999px;background:#e2e8f0;color:#0f172a}
.awp-syl-tag[data-awp-syl-type="CL"] b{background:#dbeafe;color:#1e3a8a}
.awp-syl-tag[data-awp-syl-type="OP"] b{background:#dcfce7;color:#14532d}
.awp-syl-tag[data-awp-syl-type="V-e"] b{background:#fef3c7;color:#78350f}
.awp-syl-tag[data-awp-syl-type="VR"] b{background:#ffe4e6;color:#881337}
.awp-syl-tag[data-awp-syl-type="VT"] b{background:#ede9fe;color:#4c1d95}
.awp-syl-tag[data-awp-syl-type="C-le"] b{background:#cffafe;color:#164e63}
.awp-player>.awp-stage[data-awp-card-theme=midnight] .awp-syl-tag,.awp-player>.awp-stage[data-awp-reading-theme=dark] .awp-syl-tag{background:#1e293b;border-color:#475569;color:#f1f5f9}
.awp-player>.awp-stage[data-awp-reading-theme=highContrast] .awp-syl-tag,.awp-player>.awp-stage[data-awp-reading-theme=highContrast] .awp-syl-tag b{background:#000;border-color:#ff0;color:#ff0}
.awp-morph-part{border-radius:.2em;padding:0 .04em}
.awp-morph-part[data-awp-morph=prefix]{background:rgb(67 56 202 / 14%);border-bottom:3px solid #4338ca}
.awp-morph-part[data-awp-morph=base]{border-bottom:3px solid #0d9488}
.awp-morph-part[data-awp-morph=suffix]{background:rgb(217 119 6 / 16%);border-bottom:3px solid #d97706}
.awp-morpheme-chips{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:.34rem;margin:.42rem auto 0;max-width:100%}
.awp-morph-chip{display:inline-flex;align-items:center;gap:.26rem;padding:.14rem .54rem;border-radius:999px;border:1.5px solid #cbd5e1;background:#f8fafc;color:#1e293b;font-size:.78rem;font-weight:750}
.awp-morph-chip b{font-weight:800;font-size:.7rem;letter-spacing:.04em;padding:.05rem .3rem;border-radius:999px}
.awp-morph-chip[data-awp-morph=prefix]{border-color:#6366f1}.awp-morph-chip[data-awp-morph=prefix] b{background:#e0e7ff;color:#3730a3}
.awp-morph-chip[data-awp-morph=base]{border-color:#14b8a6}.awp-morph-chip[data-awp-morph=base] b{background:#ccfbf1;color:#0f766e}
.awp-morph-chip[data-awp-morph=suffix]{border-color:#f59e0b}.awp-morph-chip[data-awp-morph=suffix] b{background:#fef3c7;color:#92400e}
.awp-player>.awp-stage[data-awp-card-theme=midnight] .awp-morph-part[data-awp-morph=prefix],.awp-player>.awp-stage[data-awp-reading-theme=dark] .awp-morph-part[data-awp-morph=prefix]{background:rgb(129 140 248 / 22%);border-bottom-color:#818cf8}
.awp-player>.awp-stage[data-awp-card-theme=midnight] .awp-morph-part[data-awp-morph=base],.awp-player>.awp-stage[data-awp-reading-theme=dark] .awp-morph-part[data-awp-morph=base]{border-bottom-color:#2dd4bf}
.awp-player>.awp-stage[data-awp-card-theme=midnight] .awp-morph-part[data-awp-morph=suffix],.awp-player>.awp-stage[data-awp-reading-theme=dark] .awp-morph-part[data-awp-morph=suffix]{background:rgb(251 191 36 / 20%);border-bottom-color:#fbbf24}
.awp-player>.awp-stage[data-awp-card-theme=midnight] .awp-morph-chip,.awp-player>.awp-stage[data-awp-reading-theme=dark] .awp-morph-chip{background:#1e293b;border-color:#475569;color:#f1f5f9}
.awp-player>.awp-stage[data-awp-reading-theme=highContrast] .awp-morph-part{background:transparent;border-bottom-color:#ff0}
.awp-player>.awp-stage[data-awp-reading-theme=highContrast] .awp-morph-chip,.awp-player>.awp-stage[data-awp-reading-theme=highContrast] .awp-morph-chip b{background:#000;border-color:#ff0;color:#ff0}
.awp-stage .awp-heart-ch{position:relative;display:inline-block;cursor:pointer;border-radius:.12em;border-bottom:2px dashed color-mix(in srgb,#dc2626 42%,transparent);transition:background-color .12s ease,border-color .12s ease}
.awp-stage .awp-heart-ch[data-awp-hearted=true]{border-bottom:2px solid #dc2626}
.awp-stage .awp-heart-ch:hover,.awp-stage .awp-heart-ch:focus-visible{background:rgb(220 38 38 / 12%);outline:2px solid #dc2626;outline-offset:1px}
.awp-heart-hint{display:inline-flex;align-items:center;justify-content:center;gap:.35rem;margin:.45rem auto 0;padding:.2rem .72rem;border-radius:999px;border:1.5px solid #fecaca;background:#fef2f2;color:#991b1b;font-size:.8rem;font-weight:700;line-height:1.3}
.awp-player>.awp-stage[data-awp-card-theme=midnight] .awp-heart-hint,.awp-player>.awp-stage[data-awp-reading-theme=dark] .awp-heart-hint{background:#3b1118;border-color:#fb7185;color:#fecdd3}
.awp-player>.awp-stage[data-awp-reading-theme=highContrast] .awp-heart-hint{background:#000;border:2px solid #ff0;color:#ff0}
.awp-syl-count{display:inline-flex;align-items:center;padding:.14rem .52rem;border-radius:999px;border:1px solid #cbd5e1;background:#f1f5f9;color:#475569;font-size:.74rem;font-weight:700}
.awp-player>.awp-stage[data-awp-card-theme=midnight] .awp-syl-count,.awp-player>.awp-stage[data-awp-reading-theme=dark] .awp-syl-count{background:#1e293b;border-color:#475569;color:#cbd5e1}
.awp-player>.awp-stage[data-awp-reading-theme=highContrast] .awp-syl-count{background:#000;border-color:#ff0;color:#ff0}
.awp-stage .awp-heart-ch[data-awp-hearted=true]::before{content:"\\2665";position:absolute;left:50%;top:-.72em;transform:translateX(-50%);font-size:.42em;line-height:1;color:#dc2626;pointer-events:none;user-select:none}
.awp-player>.awp-stage[data-awp-card-theme=midnight] .awp-heart-ch[data-awp-hearted=true]::before,.awp-player>.awp-stage[data-awp-reading-theme=dark] .awp-heart-ch[data-awp-hearted=true]::before{color:#fb7185}
.awp-player>.awp-stage[data-awp-reading-theme=highContrast] .awp-heart-ch[data-awp-hearted=true]::before{color:#ff0}
.awp .awp-meta button.awp-lesson-clock:not(.allo-anno-scope *){min-height:36px;padding:.2rem .65rem;border-radius:999px;border:1.5px solid #cbd5e1;background:#fff;color:#334155;font-size:.84rem;font-weight:700;font-variant-numeric:tabular-nums;flex:none}
.awp .awp-meta button.awp-lesson-clock[aria-pressed=false]:not(.allo-anno-scope *){opacity:.78;border-style:dashed}
.awp-player>.awp-stage[data-awp-card-theme=midnight] mark.awp-vowel,.awp-player>.awp-stage[data-awp-reading-theme=dark] mark.awp-vowel{color:#fda4af;text-decoration-color:#fb7185}
.awp-player>.awp-stage[data-awp-reading-theme=highContrast] mark.awp-vowel{color:#0ff;text-decoration-color:#0ff}
.awp-player .awp-stage[data-awp-vowel-highlight=true] .awp-phoneme[data-awp-vowel-tile=true]:not([data-awp-active=true]):not([data-awp-tapped=true]){background:#fff1f2;border-color:#be123c;border-bottom-color:#be123c;color:#881337;box-shadow:0 4px 0 #be123c,0 8px 16px -10px rgb(190 18 60 / 32%)}
.awp-player .awp-stage[data-awp-vowel-highlight=true][data-awp-card-theme=midnight] .awp-phoneme[data-awp-vowel-tile=true]:not([data-awp-active=true]):not([data-awp-tapped=true]){background:#4c0519;border-color:#fb7185;border-bottom-color:#fb7185;color:#ffe4e6;box-shadow:0 4px 0 #fb7185}
.awp-player .awp-stage[data-awp-vowel-highlight=true][data-awp-reading-theme=highContrast] .awp-phoneme[data-awp-vowel-tile=true]:not([data-awp-active=true]){background:#000;border-color:#0ff;color:#0ff;text-decoration:underline;box-shadow:none}
.awp .awp-pace-pills button.awp-replay-trans:not(.allo-anno-scope *){border-style:dashed;color:#1e3a8a}
.awp-think-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.45rem .8rem;margin:.35rem 0 .15rem;padding:.5rem .85rem;border:1.5px solid #cbd5e1;border-radius:1rem;background:#fff;box-shadow:0 6px 18px -14px rgb(15 23 42 / 24%);animation:awpFadeIn .18s ease-out both}
.awp-think-bar[hidden]{display:none!important}
.awp-think-presets{display:flex;flex-wrap:wrap;align-items:center;gap:.35rem}
.awp-think-label{font-size:.86rem;font-weight:750;color:#334155;margin-inline-end:.2rem}
.awp .awp-think-presets button:not(.allo-anno-scope *){min-height:38px;padding:.24rem .68rem;border-radius:999px;border:1.5px solid #cbd5e1;background:#f8fafc;color:#1e293b;font-size:.85rem;font-weight:700;font-variant-numeric:tabular-nums}
.awp .awp-think-presets button[aria-pressed=true]:not(.allo-anno-scope *){background:#1e3a8a;border-color:#1e3a8a;color:#fff}
.awp-think-badge{position:absolute;top:.85rem;inset-inline-end:1.15rem;z-index:19;display:inline-flex;align-items:center;gap:.45rem;padding:.28rem .78rem;border-radius:999px;border:1.5px solid var(--awp-card-accent,#294fc3);background:color-mix(in srgb,var(--awp-card-background,#fff) 92%,var(--awp-card-accent,#294fc3) 8%);color:var(--awp-card-heading,#0f172a);font-size:.95rem;font-weight:800;font-variant-numeric:tabular-nums;box-shadow:0 6px 18px -8px rgb(15 23 42 / 30%);pointer-events:none;overflow:hidden}
.awp-think-badge[hidden]{display:none!important}
.awp-think-badge::after{content:"";position:absolute;inset:auto 0 0;height:3px;background:var(--awp-card-accent,#294fc3);width:var(--awp-think-pct,100%);transition:width .25s linear}
.awp-think-badge[data-awp-think-done=true]{background:#fef3c7;border-color:#d97706;color:#78350f}
.awp-think-badge[data-awp-think-done=true]::after{background:#d97706;width:100%}
.awp-signal-badge{position:absolute;top:.85rem;left:50%;transform:translateX(-50%);z-index:21;display:inline-flex;align-items:center;justify-content:center;min-width:5.5rem;padding:.35rem 1.25rem;border-radius:999px;border:2px solid #d97706;background:#fef3c7;color:#78350f;font-size:1.35rem;font-weight:800;letter-spacing:.03em;box-shadow:0 10px 26px -10px rgb(15 23 42 / 38%);pointer-events:none}
.awp-signal-badge[data-awp-signal-step=go]{background:#15803d;border-color:#15803d;color:#fff}
.awp-signal-badge[data-awp-signal-step=pick]{background:#3730a3;border-color:#3730a3;color:#fff}
.awp-signal-badge[hidden]{display:none!important}
.awp-player .awp-picture{position:relative}
.awp-player .awp-picture img{cursor:zoom-in}
.awp-player button.awp-pic-zoom:not(.allo-anno-scope *){position:absolute;top:.65rem;inset-inline-end:.65rem;min-height:36px;min-width:36px;padding:.35rem;border-radius:999px;border:1px solid #cbd5e1;background:rgb(255 255 255 / 92%);color:#1e293b;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 4px 12px -4px rgb(15 23 42 / 32%);opacity:.9}
.awp-player button.awp-pic-zoom:hover:not(:disabled):not(.allo-anno-scope *){opacity:1;border-color:#294fc3;color:#1e3a8a;background:#fff}
.awp-lightbox{position:absolute;inset:0;z-index:26;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.75rem;padding:1.25rem;border-radius:inherit;background:rgb(15 23 42 / 94%);color:#f8fafc;text-align:center;animation:awpFadeIn .18s ease-out both}
.awp-lightbox[hidden]{display:none!important}
.awp-lightbox img{max-width:100%;max-height:52dvh;object-fit:contain;border-radius:.85rem;background:#fff;padding:.4rem;box-shadow:0 18px 44px -14px rgb(0 0 0 / 70%)}
.awp-lightbox-cap{margin:0!important;font-size:.92rem;color:#e2e8f0;max-width:38rem}
.awp .awp-lightbox button.awp-lightbox-close:not(.allo-anno-scope *){background:#2563eb;border-color:#60a5fa;color:#fff;font-weight:700;border-radius:.8rem;padding:.45rem 1.1rem}
.awp-di-ribbon{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.55rem .9rem;margin:.45rem 0 .2rem;padding:.55rem .85rem;border:1.5px solid #cbd5e1;border-radius:1rem;background:#fff;box-shadow:0 6px 18px -14px rgb(15 23 42 / 24%);animation:awpFadeIn .18s ease-out both}
.awp-di-ribbon[hidden]{display:none!important}
.awp-di-phases{display:flex;flex-wrap:wrap;align-items:center;gap:.38rem}
.awp .awp-di-phases button.awp-di-phase-btn:not(.allo-anno-scope *){min-height:38px;padding:.24rem .72rem;border-radius:999px;border:1.5px solid #cbd5e1;background:#f8fafc;color:#1e293b;font-size:.86rem;font-weight:700;transition:background-color .14s ease,border-color .14s ease,color .14s ease,transform .12s ease}
.awp .awp-di-phases button.awp-di-phase-btn:hover:not(:disabled):not(.allo-anno-scope *){transform:translateY(-1px);border-color:#64748b}
.awp .awp-di-phases button.awp-di-phase-btn[data-awp-di-phase=ido][aria-pressed=true]:not(.allo-anno-scope *){background:#1e3a8a;border-color:#1e3a8a;color:#fff}
.awp .awp-di-phases button.awp-di-phase-btn[data-awp-di-phase=wedo][aria-pressed=true]:not(.allo-anno-scope *){background:#0f766e;border-color:#0f766e;color:#fff}
.awp .awp-di-phases button.awp-di-phase-btn[data-awp-di-phase=youdo][aria-pressed=true]:not(.allo-anno-scope *){background:#15803d;border-color:#15803d;color:#fff}
.awp-di-cue-text{margin:0!important;font-size:.9rem;font-weight:600;color:#334155;flex:1 1 14rem;min-width:0}
.awp-di-cues{display:flex;flex-wrap:wrap;align-items:center;gap:.3rem}
.awp .awp-di-cues button.awp-di-cue-btn:not(.allo-anno-scope *){min-height:36px;padding:.2rem .62rem;border-radius:999px;border:1.5px solid #cbd5e1;background:#fff;color:#334155;font-size:.82rem;font-weight:700}
.awp .awp-di-cues button.awp-di-cue-btn[aria-pressed=true]:not(.allo-anno-scope *){background:#4338ca;border-color:#4338ca;color:#fff}
.awp-player>.awp-stage[data-awp-di-phase=wedo]{box-shadow:inset 0 6px 0 0 #0d9488,inset 0 1px 0 0 rgb(255 255 255 / 60%),0 2px 0 var(--awp-card-border,#cfd9ea),0 10px 0 -4px var(--awp-card-background,#fff),0 10px 0 -2.5px var(--awp-card-border,#cfd9ea),0 26px 48px -20px rgb(15 23 42 / 26%)}
.awp-player>.awp-stage[data-awp-di-phase=youdo]{box-shadow:inset 0 6px 0 0 #15803d,inset 0 1px 0 0 rgb(255 255 255 / 60%),0 2px 0 var(--awp-card-border,#cfd9ea),0 10px 0 -4px var(--awp-card-background,#fff),0 10px 0 -2.5px var(--awp-card-border,#cfd9ea),0 26px 48px -20px rgb(15 23 42 / 26%)}
.awp-player>.awp-stage[data-awp-card-theme=midnight][data-awp-di-phase=wedo]{box-shadow:inset 0 6px 0 0 #2dd4bf,inset 0 1px 0 0 rgb(255 255 255 / 12%),0 2px 0 #334155,0 10px 0 -4px #162033,0 10px 0 -2.5px #334155,0 26px 52px -18px rgb(2 6 23 / 62%)}
.awp-player>.awp-stage[data-awp-card-theme=midnight][data-awp-di-phase=youdo]{box-shadow:inset 0 6px 0 0 #4ade80,inset 0 1px 0 0 rgb(255 255 255 / 12%),0 2px 0 #334155,0 10px 0 -4px #162033,0 10px 0 -2.5px #334155,0 26px 52px -18px rgb(2 6 23 / 62%)}
.awp-shortcuts-panel{position:absolute;inset:0;z-index:24;display:flex;flex-direction:column;gap:.5rem;padding:.75rem .95rem;border-radius:inherit;background:var(--awp-card-background,#fff);color:var(--awp-card-text,#14213d);overflow:auto;overscroll-behavior:contain;text-align:start;animation:awpFadeIn .18s ease-out both}
.awp-shortcuts-panel[hidden]{display:none!important}
.awp-shortcuts-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,11.2rem),1fr));gap:.5rem;width:100%}
.awp-shortcuts-group{padding:.5rem .65rem;border:1px solid var(--awp-card-border,#cbd5e1);border-radius:.8rem;background:color-mix(in srgb,var(--awp-card-accent,#294fc3) 4%,var(--awp-card-background,#fff))}
.awp-shortcuts-group h3{margin:0 0 .35rem;font-size:.76rem;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:var(--awp-card-muted,#475569)}
.awp-shortcuts-list{list-style:none;margin:0;padding:0;display:grid;gap:.22rem;font-size:.82rem}
.awp-shortcuts-list li{display:flex;align-items:center;justify-content:space-between;gap:.5rem;min-width:0}
.awp-shortcuts-list kbd{display:inline-flex;align-items:center;justify-content:center;min-width:1.65rem;padding:.12rem .42rem;border-radius:.4rem;border:1px solid var(--awp-card-border,#94a3b8);background:var(--awp-card-background,#fff);color:var(--awp-card-heading,#0f172a);font-weight:700;font-size:.78rem;line-height:1.3;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;box-shadow:0 1.5px 0 var(--awp-card-border,#cbd5e1);flex:none}
.awp-round-meter{height:.5rem;width:100%;max-width:24rem;margin:0 0 .7rem;border-radius:999px;background:linear-gradient(90deg,#15803d 0 var(--awp-solid-pct,100%),#f59e0b var(--awp-solid-pct,100%) 100%);box-shadow:inset 0 1px 2px rgb(15 23 42 / 14%)}
.awp-round-meter[hidden]{display:none!important}
.awp-blank-curtain{position:absolute;inset:0;z-index:20;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.85rem;padding:2rem;text-align:center;border-radius:inherit;background:radial-gradient(circle at 50% 35%,#1e293b 0%,#0f172a 100%);color:#f8fafc;animation:awpFadeIn .2s ease-out both}
.awp-shade-panel{position:absolute;inset:auto 0 0;z-index:18;height:50%;border-radius:0 0 1.25rem 1.25rem;background:linear-gradient(180deg,#1e293b 0%,#0f172a 100%);border-top:3px solid #60a5fa;box-shadow:0 -10px 28px -12px rgb(2 6 23 / 55%);display:flex;flex-direction:column;align-items:center;justify-content:flex-start}
.awp-shade-panel[hidden]{display:none!important}
.awp-shade-handle{position:relative;top:-1.15rem;display:inline-flex;align-items:center;gap:.45rem;min-height:36px;padding:.18rem .85rem;border-radius:999px;border:1.5px solid #60a5fa;background:#0f172a;color:#f8fafc;font-size:.82rem;font-weight:750;cursor:ns-resize;touch-action:none;box-shadow:0 6px 16px -6px rgb(2 6 23 / 65%)}
.awp-shade-handle:focus-visible{outline:3px solid #fbbf24;outline-offset:2px}
.awp-blank-curtain[hidden]{display:none!important}
.awp-blank-curtain-badge{display:inline-flex;align-items:center;justify-content:center;width:3.25rem;height:3.25rem;border-radius:50%;background:rgb(96 165 250 / 16%);border:2px solid #60a5fa;color:#93c5fd;font-size:1.35rem;font-weight:800;letter-spacing:.05em}
.awp-blank-curtain-title{margin:0!important;font-size:clamp(1.35rem,3vw,2.1rem);font-weight:750;color:#f8fafc}
.awp-blank-curtain-sub{margin:0!important;font-size:1rem;color:#cbd5e1;max-width:28rem}
.awp .awp-blank-curtain button.awp-blank-resume:not(.allo-anno-scope *){background:#2563eb;border-color:#60a5fa;color:#fff;font-weight:700;padding:.55rem 1.25rem;border-radius:.85rem}
.awp .awp-blank-curtain button.awp-blank-resume:hover:not(:disabled){background:#1d4ed8}
.awp-overview-panel{position:absolute;inset:0;z-index:22;display:flex;flex-direction:column;gap:.8rem;padding:1.1rem 1.25rem;border-radius:inherit;background:var(--awp-card-background,#fff);color:var(--awp-card-text,#14213d);overflow:auto;overscroll-behavior:contain;text-align:start;animation:awpFadeIn .18s ease-out both}
.awp-overview-panel[hidden]{display:none!important}
.awp-overview-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.5rem;padding-bottom:.55rem;border-bottom:1px solid var(--awp-card-border,#cbd5e1)}
.awp-overview-title{margin:0!important;font-size:1.05rem;font-weight:750;color:var(--awp-card-heading,#14213d)}
.awp-overview-actions{display:flex;flex-wrap:wrap;align-items:center;gap:.4rem}
.awp .awp-overview-actions button:not(.allo-anno-scope *){min-height:40px;padding:.3rem .75rem;font-size:.86rem;font-weight:650;border-radius:.7rem;border:1.5px solid var(--awp-card-border,#cbd5e1);background:var(--awp-card-background,#fff);color:var(--awp-card-heading,#14213d)}
.awp .awp-overview-actions button[aria-pressed=true]:not(.allo-anno-scope *){background:var(--awp-card-accent,#294fc3);border-color:var(--awp-card-accent,#294fc3);color:#fff}
.awp-overview-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,9.5rem),1fr));gap:.55rem;width:100%}
.awp .awp-overview-grid button.awp-overview-tile:not(.allo-anno-scope *){display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-start;gap:.25rem;min-height:4.4rem;width:100%;max-width:100%;min-width:0;padding:.58rem .72rem;border:1.5px solid var(--awp-card-border,#bac6d9);border-radius:.85rem;background:color-mix(in srgb,var(--awp-card-accent,#294fc3) 5%,var(--awp-card-background,#fff));color:var(--awp-card-heading,#14213d);text-align:start;box-shadow:0 2px 6px -4px rgb(15 23 42 / 18%);transition:transform .12s ease,border-color .14s ease,box-shadow .14s ease}
.awp .awp-overview-grid button.awp-overview-tile:hover:not(:disabled):not(.allo-anno-scope *){transform:translateY(-1px);border-color:var(--awp-card-accent,#294fc3)}
.awp .awp-overview-grid button.awp-overview-tile[aria-current=step]:not(.allo-anno-scope *){border-color:var(--awp-card-accent,#294fc3);box-shadow:0 0 0 2px var(--awp-card-accent,#294fc3)}
.awp .awp-overview-grid button.awp-overview-tile[data-awp-marked=true]:not(.allo-anno-scope *){border-inline-start:4px solid #d97706}
.awp-overview-tile-top{display:flex;align-items:center;justify-content:space-between;gap:.35rem;width:100%;font-size:.76rem;font-weight:750;color:var(--awp-card-muted,#45536a);font-variant-numeric:tabular-nums}
.awp-overview-tile-mark{color:#b45309;font-weight:800}
.awp-overview-tile-label{font-size:.96rem;font-weight:700;line-height:1.3;overflow-wrap:anywhere;width:100%}
.awp-laser-dot{position:absolute;z-index:18;width:1.35rem;height:1.35rem;margin:-.675rem 0 0 -.675rem;border-radius:50%;background:radial-gradient(circle,#ff3b30 0%,#ef4444 48%,rgb(239 68 68 / 0%) 74%);box-shadow:0 0 0 2px rgb(255 255 255 / 72%),0 0 18px 4px rgb(239 68 68 / 65%);pointer-events:none;will-change:left,top}
.awp-laser-dot[hidden]{display:none!important}
.awp-spotlight-layer{position:absolute;inset:0;z-index:17;pointer-events:none;border-radius:inherit;background:radial-gradient(circle var(--awp-spot-r,140px) at var(--awp-spot-x,50%) var(--awp-spot-y,50%),transparent 0 calc(var(--awp-spot-r,140px) - 2px),rgb(15 23 42 / 78%) calc(var(--awp-spot-r,140px) + 12px))}
.awp-spotlight-layer[hidden]{display:none!important}
.awp-reading-guide{position:absolute;left:0;right:0;z-index:16;height:3.4rem;margin-top:-1.7rem;background:color-mix(in srgb,var(--awp-card-accent,#294fc3) 14%,transparent);border-block:2px solid color-mix(in srgb,var(--awp-card-accent,#294fc3) 65%,transparent);pointer-events:none;will-change:top}
.awp-reading-guide[hidden]{display:none!important}
.awp-player>.awp-stage[data-awp-card-theme=midnight] .awp-reading-guide{background:rgb(96 165 250 / 18%);border-block-color:#60a5fa}
.awp-player>.awp-stage[data-awp-card-theme=midnight] .awp-overview-tile-mark{color:#fbbf24}
.awp-player>.awp-stage[data-awp-card-theme=midnight] .awp-overview-actions button[aria-pressed=true]:not(.allo-anno-scope *){color:#0f172a}
@media(min-width:780px){.awp-player>.awp-stage[data-position=center] .awp-card:has(.awp-picture:not([hidden])):has(.awp-definition:not([hidden]):not(.pe-curtain-masked),.awp-example:not([hidden]):not(.pe-curtain-masked),.awp-translation:not([hidden]):not(.pe-curtain-masked)){display:grid;grid-template-columns:minmax(13rem,.9fr) minmax(17rem,1.35fr);column-gap:clamp(1.25rem,3vw,2.5rem);row-gap:.4rem;align-items:start;text-align:start;max-width:68rem;margin-inline:auto}.awp-player>.awp-stage[data-position=center] .awp-card:has(.awp-picture:not([hidden])):has(.awp-definition:not([hidden]):not(.pe-curtain-masked),.awp-example:not([hidden]):not(.pe-curtain-masked),.awp-translation:not([hidden]):not(.pe-curtain-masked)) :is(.awp-word,.awp-meaning-prompt,.awp-phonemes,.awp-syllable-types,.awp-morpheme-chips,.awp-heart-hint){grid-column:1/-1;text-align:center;justify-self:center}.awp-player>.awp-stage[data-position=center] .awp-card:has(.awp-picture:not([hidden])):has(.awp-definition:not([hidden]):not(.pe-curtain-masked),.awp-example:not([hidden]):not(.pe-curtain-masked),.awp-translation:not([hidden]):not(.pe-curtain-masked)) .awp-picture{grid-column:1;grid-row:2/span 6;align-self:center;justify-self:center;margin:0}.awp-player>.awp-stage[data-position=center] .awp-card:has(.awp-picture:not([hidden])):has(.awp-definition:not([hidden]):not(.pe-curtain-masked),.awp-example:not([hidden]):not(.pe-curtain-masked),.awp-translation:not([hidden]):not(.pe-curtain-masked)) .awp-picture img{max-height:36vh}.awp-player>.awp-stage[data-position=center] .awp-card:has(.awp-picture:not([hidden])):has(.awp-definition:not([hidden]):not(.pe-curtain-masked),.awp-example:not([hidden]):not(.pe-curtain-masked),.awp-translation:not([hidden]):not(.pe-curtain-masked)) :is(.awp-definition,.awp-example,.awp-origin,.awp-detail){grid-column:2;margin-inline:0;max-inline-size:none}.awp-player>.awp-stage[data-position=center] .awp-card:has(.awp-picture:not([hidden])):has(.awp-definition:not([hidden]):not(.pe-curtain-masked),.awp-example:not([hidden]):not(.pe-curtain-masked),.awp-translation:not([hidden]):not(.pe-curtain-masked)) .awp-definition{margin-top:0;padding-top:0;border-top:0}}
@keyframes awpTransGentle{from{opacity:0;transform:translateY(10px) scale(.985)}to{opacity:1;transform:none}}
@keyframes awpTransSlideNext{from{opacity:0;transform:translateX(44px)}to{opacity:1;transform:none}}
@keyframes awpTransSlidePrev{from{opacity:0;transform:translateX(-44px)}to{opacity:1;transform:none}}
@keyframes awpTransZoom{from{opacity:0;transform:scale(.91)}to{opacity:1;transform:none}}
@keyframes awpTransFlipNext{from{opacity:0;transform:rotateY(-16deg) scale(.97)}to{opacity:1;transform:none}}
@keyframes awpTransFlipPrev{from{opacity:0;transform:rotateY(16deg) scale(.97)}to{opacity:1;transform:none}}
.awp-timer-bar{position:absolute;inset:auto 0 0;height:4px;background:linear-gradient(90deg,var(--awp-card-accent,#294fc3) 0%,#0ca678 100%);transform-origin:left center;transform:scaleX(0);opacity:0;pointer-events:none;border-radius:0 0 1.5rem 1.5rem}
.awp-player[dir=rtl] .awp-timer-bar{transform-origin:right center}
.awp-player>.awp-stage[data-awp-timer-active=true] .awp-timer-bar.awp-timer-running{opacity:1;animation:awpTimerSweep var(--awp-timer-ms,3000ms) linear forwards}
@keyframes awpTimerSweep{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.awp-stage-dots{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:.42rem;margin:-.75rem 0 1rem;padding:.2rem .5rem}
.awp-stage-dots[hidden]{display:none!important}
.awp .awp-stage-dots button.awp-slide-dot:not(.allo-anno-scope *){min-height:28px;min-width:28px;padding:0;border:0;border-radius:999px;background:transparent;display:inline-flex;align-items:center;justify-content:center;box-shadow:none;transition:transform .16s ease}
.awp .awp-stage-dots button.awp-slide-dot::before{content:"";width:.56rem;height:.56rem;border-radius:999px;background:#cbd5e1;transition:width .22s cubic-bezier(.22,1,.36,1),background-color .18s ease,box-shadow .18s ease}
.awp .awp-stage-dots button.awp-slide-dot[data-awp-visited=true]::before{background:#93c5fd}
.awp .awp-stage-dots button.awp-slide-dot[data-awp-marked=true]::before{background:#f59e0b;box-shadow:0 0 0 2px rgb(245 158 11 / 24%)}
.awp .awp-stage-dots button.awp-slide-dot[aria-current=step]::before{width:1.8rem;background:var(--awp-card-accent,#294fc3);box-shadow:0 0 0 3px rgb(41 79 195 / 18%)}
.awp .awp-stage-dots button.awp-slide-dot:hover:not(:disabled)::before{transform:scale(1.18);background:#64748b}
.awp .awp-stage-dots button.awp-slide-dot[aria-current=step]:hover::before{background:var(--awp-card-accent,#294fc3)}
.awp-player .awp-head button.awp-focus-toggle[aria-pressed=true]{background:#1e3a8a;border-color:#1e3a8a;color:#fff}
.awp-player[data-awp-focus-stage=true]{max-width:1600px;background:radial-gradient(circle at 50% 0%,#eef3fc 0%,#e2e8f4 100%);border-radius:1.4rem;padding:1rem clamp(1rem,3vw,2.2rem) 1.25rem}
.awp-player[data-awp-focus-stage=true]>.awp-stage{min-height:64dvh;max-height:80dvh;margin:.6rem 0 1.2rem;box-shadow:inset 0 6px 0 0 var(--awp-card-accent,#294fc3),0 30px 64px -22px rgb(15 23 42 / 34%),0 2px 0 var(--awp-card-border,#cfd9ea)}
.awp-player[data-awp-focus-stage=true]>.awp-stage[data-awp-card-theme=midnight]{box-shadow:inset 0 6px 0 0 var(--awp-card-accent,#60a5fa),0 32px 68px -20px rgb(2 6 23 / 74%),0 2px 0 #334155}
.awp-player[data-awp-focus-stage=true] :is(.awp-footer,.awp-status,.awp-appearance-panel,.awp-anno-tools){display:none!important}
.awp-player[data-awp-focus-stage=true] .awp-stage-dots{margin:-.45rem 0 .85rem}
.awp-player[data-awp-focus-stage=true] .awp-picture img{max-height:46dvh}
.awp-player .awp-picture{transition:transform .22s ease,box-shadow .22s ease}
.awp-player .awp-picture:hover{transform:translateY(-2px);box-shadow:0 16px 34px -14px rgb(15 23 42 / 32%)}
.awp .awp-meta p.awp-progress:not(.allo-anno-scope *){display:flex;align-items:center;flex:1 1 12rem;gap:.85rem;margin:0;font-weight:700;font-size:.93rem;color:#334155}
.awp-progress::after{content:"";flex:1;min-width:2.5rem;height:.55rem;border-radius:999px;background:linear-gradient(90deg,#3b5bdb 0%,#0ca678 100%) left center/var(--awp-progress,0%) 100% no-repeat,rgba(148,163,184,.26);box-shadow:inset 0 1px 2px rgb(15 23 42 / 14%);transition:background-size .28s cubic-bezier(.22,1,.36,1)}
.awp-progress:dir(rtl)::after{background-position:right center}
.awp-player>.awp-stage{margin:.55rem 0 1.05rem;max-height:64dvh;padding:clamp(1.75rem,3.4vw,2.6rem) clamp(1.35rem,4.5vw,3rem) clamp(1.45rem,3vw,2.2rem);border:1.5px solid var(--awp-card-border,#c7d2e4);border-radius:1.65rem;background-color:var(--awp-card-background,#fff);background-image:linear-gradient(165deg,color-mix(in srgb,#fff 52%,var(--awp-card-background,#fff)) 0%,var(--awp-card-background,#fff) 58%,color-mix(in srgb,var(--awp-card-accent,#1e3a8a) 5%,var(--awp-card-background,#fff)) 100%);box-shadow:inset 0 6px 0 0 var(--awp-card-accent,#294fc3),inset 0 1px 0 0 rgb(255 255 255 / 60%),0 2px 0 var(--awp-card-border,#cfd9ea),0 10px 0 -4px var(--awp-card-background,#fff),0 10px 0 -2.5px var(--awp-card-border,#cfd9ea),0 19px 0 -8px color-mix(in srgb,var(--awp-card-background,#fff) 92%,var(--awp-card-border,#cfd9ea)),0 19px 0 -6.5px color-mix(in srgb,var(--awp-card-border,#cfd9ea) 75%,transparent),0 26px 48px -20px rgb(15 23 42 / 26%)}
.awp-player>.awp-stage[data-awp-scrollable=true]{scrollbar-gutter:stable both-edges}
.awp-stage-cue-pill{position:absolute;top:.95rem;inset-inline-end:1.25rem;z-index:8;display:inline-flex;align-items:center;gap:.4rem;padding:.24rem .78rem;border-radius:999px;border:1px solid #c7d2fe;background:#eef2ff;color:#312e81;font-size:.78rem;font-weight:750;letter-spacing:.01em;line-height:1.3;pointer-events:none;box-shadow:0 4px 12px -6px rgb(30 41 59 / 24%);animation:awpFadeIn .18s ease-out}
.awp-stage-cue-pill[hidden]{display:none!important}
.awp-stage-cue-pill[data-awp-cue-kind=partner]{background:#f0fdfa;border-color:#99f6e4;color:#115e59}
.awp-stage-cue-pill[data-awp-cue-kind=silent]{background:#fffbeb;border-color:#fde68a;color:#78350f}
.awp-stage-cue-pill[data-awp-cue-kind=coldcall]{background:#f5f3ff;border-color:#ddd6fe;color:#4c1d95}
.awp-player>.awp-stage[data-awp-card-theme=midnight] .awp-stage-cue-pill,.awp-player>.awp-stage[data-awp-reading-theme=dark] .awp-stage-cue-pill{background:#1e293b;border-color:#60a5fa;color:#e0f2fe}
.awp-player>.awp-stage[data-awp-reading-theme=highContrast] .awp-stage-cue-pill{background:#000;border:2px solid #ff0;color:#ff0;box-shadow:none}
.awp-player>.awp-stage[data-awp-card-theme=midnight]{background-color:var(--awp-card-background,#0f172a);background-image:radial-gradient(circle at 50% 0%,#1e293b 0%,#0f172a 72%);box-shadow:inset 0 6px 0 0 var(--awp-card-accent,#60a5fa),inset 0 1px 0 0 rgb(255 255 255 / 12%),0 2px 0 #334155,0 10px 0 -4px #162033,0 10px 0 -2.5px #334155,0 26px 52px -18px rgb(2 6 23 / 62%)}
.awp-player>.awp-stage[data-awp-reading-theme=dark],.awp-player>.awp-stage[data-awp-reading-theme=highContrast]{background-color:var(--awp-card-background,#000);background-image:none}
.awp-player>.awp-stage[data-awp-card-badge]:not([data-position^="top"])::before{content:attr(data-awp-card-badge);position:absolute;top:.95rem;inset-inline-start:1.25rem;padding:.2rem .72rem;border-radius:999px;border:1px solid color-mix(in srgb,var(--awp-card-accent,#294fc3) 22%,var(--awp-card-border,#cbd5e1));background:color-mix(in srgb,var(--awp-card-accent,#294fc3) 8%,var(--awp-card-background,#fff));color:var(--awp-card-muted,#475569);font-size:.76rem;font-weight:700;letter-spacing:.03em;line-height:1.3;pointer-events:none}
.awp-player>.awp-stage[data-awp-scrollable=true]::after{content:"More below ↓";position:absolute;bottom:.8rem;inset-inline-end:1.15rem;padding:.22rem .7rem;border-radius:999px;border:1px solid color-mix(in srgb,var(--awp-card-accent,#294fc3) 30%,var(--awp-card-border,#cbd5e1));background:color-mix(in srgb,var(--awp-card-background,#fff) 92%,var(--awp-card-accent,#294fc3) 8%);color:var(--awp-card-accent,#1e3a8a);font-size:.76rem;font-weight:700;box-shadow:0 4px 12px -4px rgb(15 23 42 / 24%);pointer-events:none}
.awp-card-preview{border-radius:1.1rem;border-width:1.5px;box-shadow:inset 0 4px 0 0 var(--awp-card-accent,#294fc3),0 8px 20px -14px rgb(15 23 42 / 24%)}
.awp-card-preview[data-awp-card-theme=midnight]{background-color:var(--awp-card-background,#0f172a);background-image:radial-gradient(circle at 50% 0%,#1e293b 0%,#0f172a 72%);box-shadow:inset 0 4px 0 0 var(--awp-card-accent,#60a5fa),0 10px 24px -14px rgb(2 6 23 / 58%)}
.awp-card-preview[data-awp-reading-theme=dark],.awp-card-preview[data-awp-reading-theme=highContrast]{background-color:var(--awp-card-background,#000);background-image:none}
.awp-card-preview .awp-preview-sound{min-width:1.65em;padding:.18em .55em;border:2px solid color-mix(in srgb,var(--awp-card-accent,#294fc3) 26%,var(--awp-card-border,#bac6d9));border-bottom:3px solid var(--awp-card-accent,#294fc3);border-radius:.4em;background:color-mix(in srgb,var(--awp-card-accent,#294fc3) 6%,var(--awp-card-background,#fff));box-shadow:0 3px 0 var(--awp-card-accent,#294fc3)}
.awp-card-preview .awp-preview-definition{margin-top:.7rem;padding-top:.6rem;border-top:1.5px solid color-mix(in srgb,var(--awp-card-accent,#294fc3) 20%,var(--awp-card-border,#cbd5e1))}
.awp-card-preview .awp-preview-example{margin-top:.5rem;background:color-mix(in srgb,var(--awp-card-accent,#4164cc) 8%,transparent);border-inline-start:.24em solid var(--awp-card-accent,#4164cc);padding:.45em .78em;border-radius:.22rem .75rem .75rem .22rem}
.awp-card-preview .awp-preview-origin{margin-top:.5rem;padding:.38em .72em;border-radius:.65rem;border:1px dashed color-mix(in srgb,var(--awp-card-border,#cbd5e1) 88%,transparent);background:color-mix(in srgb,var(--awp-card-muted,#64748b) 7%,transparent)}
.awp-card-preview .awp-picture{padding:.35rem;border-radius:.85rem;background:#fff;border:1px solid color-mix(in srgb,var(--awp-card-border,#bac6d9) 75%,transparent);box-shadow:0 8px 20px -12px rgb(15 23 42 / 24%);width:fit-content}
.awp-card-preview .awp-picture img{border-radius:.55rem}
.awp-card-preview .awp-picture figcaption{color:#475569}
.awp-stage .awp-spelling-prompt,.awp-card-preview .awp-spelling-prompt{display:inline-flex;flex-direction:column;align-items:center;gap:.4rem;padding:.95em 1.35em;border:1.5px dashed color-mix(in srgb,var(--awp-card-accent,#294fc3) 48%,var(--awp-card-border,#bac6d9));border-radius:1.1rem;background:color-mix(in srgb,var(--awp-card-accent,#294fc3) 7%,var(--awp-card-background,#fff));color:var(--awp-card-heading,#14213d);font-weight:650;box-shadow:0 10px 24px -18px rgb(15 23 42 / 22%);animation:awpCardEnter .2s cubic-bezier(.22,1,.36,1)}
.awp-stage .awp-meaning-prompt,.awp-card-preview .awp-meaning-prompt{display:inline-block;margin:0 auto .55rem!important;padding:.32em .95em;border-radius:999px;border:1px solid color-mix(in srgb,var(--awp-card-accent,#294fc3) 28%,var(--awp-card-border,#cbd5e1));background:color-mix(in srgb,var(--awp-card-accent,#294fc3) 8%,var(--awp-card-background,#fff));color:var(--awp-card-heading,#14213d);font-weight:650;letter-spacing:.01em}
.awp-stage[data-awp-reading-theme=highContrast] .awp-spelling-prompt,.awp-card-preview[data-awp-reading-theme=highContrast] .awp-spelling-prompt,.awp-stage[data-awp-reading-theme=highContrast] .awp-meaning-prompt,.awp-card-preview[data-awp-reading-theme=highContrast] .awp-meaning-prompt{background:#000;border-color:#ff0;color:#ff0;box-shadow:none}
.awp-player .awp-word{text-wrap:balance;letter-spacing:var(--allo-reader-letter-spacing,-.022em);-webkit-font-smoothing:antialiased;animation:awpCardEnter .2s cubic-bezier(.22,1,.36,1)}
.awp-player .awp-stage .awp-card>.awp-definition{margin-top:.95rem;padding-top:.8rem;border-top:1.5px solid color-mix(in srgb,var(--awp-card-accent,#294fc3) 20%,var(--awp-card-border,#cbd5e1));text-wrap:pretty;animation:awpFadeIn .2s ease-out}
.awp-player .awp-stage .awp-card>.awp-definition+.awp-example,.awp-player .awp-stage .awp-card>.awp-example{margin-top:.65rem;background:color-mix(in srgb,var(--awp-card-accent,#4164cc) 8%,transparent);border-inline-start:.24em solid var(--awp-card-accent,#4164cc);padding:.52em .88em;border-radius:.25rem .85rem .85rem .25rem;animation:awpFadeIn .24s ease-out .045s both}
.awp-player .awp-stage .awp-card>.awp-origin{margin-top:.65rem;padding:.45em .82em;border-radius:.75rem;border:1px dashed color-mix(in srgb,var(--awp-card-border,#cbd5e1) 88%,transparent);background:color-mix(in srgb,var(--awp-card-muted,#64748b) 7%,transparent);animation:awpFadeIn .26s ease-out .085s both}
.awp-player .awp-stage .awp-card>.awp-detail:has(>.awp-translation){margin-top:.7rem;padding:.55em .88em;border:1px solid color-mix(in srgb,var(--awp-card-border,#bac6d9) 82%,transparent);border-radius:.85rem;background:color-mix(in srgb,var(--awp-card-accent,#294fc3) 4%,var(--awp-card-background,#fff));animation:awpFadeIn .26s ease-out .11s both}
.awp-player .awp-stage .awp-language-name{letter-spacing:.035em;text-transform:uppercase;opacity:.92}
.awp-player .awp-picture{margin:.65rem auto 0;padding:.45rem;border-radius:1.05rem;background:#fff;border:1px solid color-mix(in srgb,var(--awp-card-border,#bac6d9) 75%,transparent);box-shadow:0 12px 28px -14px rgb(15 23 42 / 26%);width:fit-content;animation:awpFadeIn .2s ease-out}
.awp-player .awp-picture img{border-radius:.7rem;border:none;box-shadow:none}
.awp-player .awp-picture figcaption{padding:.25rem .35rem .05rem;font-style:italic;color:#475569}
.awp-player .awp-phonemes{gap:clamp(.65rem,1.8vw,1.15rem);margin-top:.75rem;animation:awpCardEnter .2s cubic-bezier(.22,1,.36,1)}
.awp-player .awp-phonemes:first-child{margin-top:0}
.awp-player .awp-phonemes+.awp-note{margin-top:1.5rem!important}
.awp-player .awp-phonemes+.awp-note[data-awp-blend-ready=true]{color:#15803d;font-weight:700}
.awp-player .awp-stage[data-awp-card-theme=midnight] .awp-phonemes+.awp-note[data-awp-blend-ready=true]{color:#4ade80}
.awp-player .awp-phoneme{min-width:1.85em;padding:.22em .62em;border:2px solid color-mix(in srgb,var(--awp-card-accent,#294fc3) 26%,var(--awp-card-border,#bac6d9));border-bottom:3px solid var(--awp-card-accent,#294fc3);border-radius:.42em;background:color-mix(in srgb,var(--awp-card-accent,#294fc3) 6%,var(--awp-card-background,#fff));box-shadow:0 4px 0 var(--awp-card-accent,#294fc3),0 8px 16px -10px rgb(15 23 42 / 26%);transition:transform .15s ease,background-color .15s ease,color .15s ease,box-shadow .15s ease,border-color .15s ease}
.awp-player button.awp-phoneme-btn:not(.allo-anno-scope *){position:relative;font:inherit;color:inherit;min-height:1.65em;display:inline-flex;align-items:center;justify-content:center;cursor:pointer}
.awp-player button.awp-phoneme-btn[data-awp-sound-num]::after{content:attr(data-awp-sound-num);position:absolute;bottom:.14em;inset-inline-end:.28em;font-size:.25em;font-weight:700;line-height:1;opacity:.62;pointer-events:none;font-variant-numeric:tabular-nums}
.awp-player button.awp-phoneme-btn[data-awp-active=true]::after{opacity:.9}
.awp-player button.awp-phoneme-btn:hover:not(:disabled):not(.allo-anno-scope *){border-color:var(--awp-card-accent,#294fc3);background:color-mix(in srgb,var(--awp-card-accent,#294fc3) 14%,var(--awp-card-background,#fff));transform:translateY(-2px);box-shadow:0 6px 0 var(--awp-card-accent,#294fc3),0 12px 20px -10px rgb(15 23 42 / 30%)}
.awp-player button.awp-phoneme-btn:active:not(:disabled):not(.allo-anno-scope *){transform:translateY(2px);box-shadow:0 2px 0 var(--awp-card-accent,#294fc3)}
.awp-player .awp-phoneme[data-awp-tapped=true]:not([data-awp-active=true]){border-color:#15803d;border-bottom-color:#15803d;background:color-mix(in srgb,#15803d 13%,var(--awp-card-background,#fff));box-shadow:0 4px 0 #15803d,0 8px 14px -10px rgb(21 128 61 / 35%)}
.awp-player .awp-phoneme[data-awp-active=true]{background:var(--awp-card-accent,#294fc3);color:#fff;border-color:var(--awp-card-accent,#294fc3);transform:translateY(-5px) scale(1.07);box-shadow:0 8px 0 color-mix(in srgb,var(--awp-card-accent,#294fc3) 72%,#000),0 14px 26px -8px rgb(29 78 216 / 48%)}
.awp-player .awp-stage[data-awp-card-theme=midnight] .awp-phoneme[data-awp-active=true]{color:#0f172a}
.awp-player .awp-choices button{border-radius:.85rem;border-width:1.5px;box-shadow:0 3px 0 color-mix(in srgb,var(--awp-card-border,#bac6d9) 85%,transparent);transition:transform .12s ease,border-color .14s ease,box-shadow .14s ease}
.awp-player .awp-choices button[data-awp-choice-num],.awp-card-preview .awp-preview-choice[data-awp-choice-num]{display:inline-flex;align-items:center;justify-content:center;gap:.48em}
.awp-player .awp-choices button[data-awp-choice-num]::before,.awp-card-preview .awp-preview-choice[data-awp-choice-num]::before{content:attr(data-awp-choice-num);display:inline-flex;align-items:center;justify-content:center;min-width:1.45em;height:1.45em;padding:0 .25em;border-radius:.4em;border:1px solid color-mix(in srgb,var(--awp-card-accent,#294fc3) 28%,var(--awp-card-border,#bac6d9));background:color-mix(in srgb,var(--awp-card-accent,#294fc3) 10%,var(--awp-card-background,#fff));color:var(--awp-card-accent,#1e3a8a);font-size:.66em;font-weight:800;line-height:1;font-variant-numeric:tabular-nums;flex:none}
.awp-player .awp-choices button:hover:not(:disabled):not([aria-disabled=true]){transform:translateY(-1px);box-shadow:0 4px 0 var(--awp-card-accent,#294fc3),inset 0 0 0 1px var(--awp-card-accent,#294fc3)}
.awp-player .awp-choices button[data-awp-correct=true]{border-color:#15803d;background:color-mix(in srgb,#15803d 14%,var(--awp-card-background,#fff));color:#14532d;font-weight:750;box-shadow:0 3px 0 #15803d}
.awp-player .awp-choices button[data-awp-correct=true]::before{background:#15803d;border-color:#15803d;color:#fff}
.awp-player .awp-stage[data-awp-card-theme=midnight] .awp-choices button[data-awp-correct=true]{border-color:#4ade80;background:color-mix(in srgb,#22c55e 22%,#0f172a);color:#dcfce7;box-shadow:0 3px 0 #22c55e}
.awp-player .awp-stage[data-awp-card-theme=midnight] .awp-choices button[data-awp-correct=true]::before{background:#4ade80;border-color:#4ade80;color:#0f172a}
.awp-player .awp-stage[data-awp-reading-theme=dark] .awp-choices button[data-awp-correct=true]{border-color:#4ade80;background:color-mix(in srgb,#22c55e 22%,#0f172a);color:#dcfce7;box-shadow:0 3px 0 #22c55e}
.awp-player .awp-stage[data-awp-reading-theme=dark] .awp-choices button[data-awp-correct=true]::before{background:#4ade80;border-color:#4ade80;color:#0f172a}
.awp-player .awp-stage[data-awp-reading-theme=highContrast] .awp-choices button[data-awp-correct=true]{background:#ff0;color:#000;border:2px solid #ff0;box-shadow:none}
.awp-player .awp-stage[data-awp-reading-theme=highContrast] .awp-choices button[data-awp-correct=true]::before{background:#000;border-color:#000;color:#ff0}
.awp-player .awp-feedback[data-awp-solved=true]{color:#15803d;font-weight:700}
.awp-player .awp-stage[data-awp-card-theme=midnight] .awp-feedback[data-awp-solved=true]{color:#4ade80}
@keyframes awpFadeIn{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}
@keyframes awpCardEnter{from{opacity:0;transform:translateY(6px) scale(.985)}to{opacity:1;transform:none}}
.awp-player .awp-controls{gap:.42rem;align-items:center;padding:.5rem .6rem;border-radius:1.15rem;border:1px solid #d5deeb;background:#fff;box-shadow:0 10px 24px -16px rgb(15 23 42 / 22%)}
.awp-player .awp-controls button{display:inline-flex;align-items:center;justify-content:center;gap:.45em;font-weight:650;font-size:.94rem;min-height:2.85rem;padding:.46rem .76rem;border-radius:.8rem;border-color:#cbd5e1;box-shadow:0 1px 2px rgb(20 33 61 / 6%);transition:transform .12s ease,box-shadow .14s ease,background-color .14s ease,border-color .14s ease}
.awp-player .awp-controls button:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 5px 12px -6px rgb(20 33 61 / 24%)}
.awp-player .awp-controls button:active:not(:disabled){transform:translateY(0)}
.awp-player .awp-controls button.awp-audio:not([data-awp-playing=true]):not([data-awp-blend-ready=true]){background:#f0f5ff;border-color:#bfd0f5;color:#1d3b94}
.awp-player .awp-controls button.awp-audio:hover:not(:disabled):not([data-awp-playing=true]):not([data-awp-blend-ready=true]){background:#e3ecff;border-color:#8faef0}
.awp-player .awp-controls button.awp-audio[data-awp-blend-ready=true]:not([data-awp-playing=true]),.awp-player .awp-controls button.awp-reveal[data-awp-blend-ready=true]:enabled{background:#15803d;background-image:linear-gradient(180deg,#16a34a 0%,#15803d 100%);border-color:#15803d;color:#fff;box-shadow:0 4px 12px -4px rgb(21 128 61 / 45%)}
.awp-player .awp-controls button.awp-audio[data-awp-playing=true]{background:#dbe7ff;border-color:#294fc3;color:#1b3896;box-shadow:0 0 0 3px rgb(41 79 195 / 20%)}
.awp-player .awp-controls button.awp-slow[aria-pressed=true]{background:#1e3a8a;border-color:#1e3a8a;color:#fff}
.awp-player:has([data-pe-read-slow]) button.awp-slow,.awp-controls:has([data-pe-read-slow]) button.awp-slow{display:none}
.awp-player .awp-controls button.awp-timer[data-awp-running=true]{background:#ecfdf5;border-color:#15803d;color:#14532d;box-shadow:0 0 0 2px rgb(21 128 61 / 16%)}
.awp-player .awp-controls button.awp-timer[data-awp-running=true]::before{content:"";width:.55em;height:.55em;border-radius:50%;background:#15803d;flex:none;animation:awpTimerPulse 1.4s ease-in-out infinite}
@keyframes awpTimerPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(.82)}}
.awp-player>.awp-stage[data-awp-timer-active=true]{border-bottom-color:var(--awp-card-accent,#294fc3)}
.awp-player .awp-controls button.awp-audio:disabled,.awp-player .awp-round-controls button:disabled{display:none}
.awp-player .awp-controls .awp-review{margin-inline-start:auto}
.awp-player .awp-controls .awp-review::before{content:"";width:.72em;height:.95em;background:currentColor;clip-path:polygon(0 0,100% 0,100% 100%,50% 76%,0 100%,0 0,14% 14%,14% 76%,50% 60%,86% 76%,86% 14%,14% 14%)}
.awp-player .awp-controls .awp-review[aria-pressed=true]::before{clip-path:polygon(0 0,100% 0,100% 100%,50% 76%,0 100%)}
.awp-player .awp-controls .awp-review[data-awp-marked-count]::after{content:attr(data-awp-marked-count);display:inline-flex;align-items:center;justify-content:center;min-width:1.4em;height:1.4em;padding:0 .32em;border-radius:999px;background:#fef3c7;border:1px solid #d97706;color:#78350f;font-size:.78em;font-weight:800;line-height:1;font-variant-numeric:tabular-nums}
.awp-player .awp-controls .awp-review[aria-pressed=true][data-awp-marked-count]::after{background:#784411;border-color:#784411;color:#fff}
.awp-player .awp-controls .awp-prev::before,.awp-player .awp-controls .awp-next::after{content:"";width:.48em;height:.48em;flex:none;border:solid currentColor;border-width:2px 2px 0 0;transform:rotate(45deg)}
.awp-player .awp-controls .awp-prev::before,.awp-player[dir=rtl] .awp-controls .awp-next::after{transform:rotate(225deg)}
.awp-player[dir=rtl] .awp-controls .awp-prev::before{transform:rotate(45deg)}
.awp-player button.awp-primary:enabled{background:#314fc2;background-image:linear-gradient(180deg,#3d60de 0%,#2442b2 100%);color:#fff;border-color:#2442b2;box-shadow:0 5px 14px -4px rgb(25 54 127 / 44%)}
.awp-player button.awp-primary:enabled:hover{background:#203d9c;background-image:linear-gradient(180deg,#2f51ca 0%,#1b3593 100%)}
.awp-player .awp-footer{align-items:center;border-top:1px solid #cbd5e188;padding-top:.75rem;margin-top:.95rem}
.awp-player .awp-round-actions.awp-surface{border-color:#86efac;border-inline-start:4px solid #15803d;border-radius:1.1rem;background:linear-gradient(135deg,#f0fdf4 0%,#ffffff 72%);box-shadow:0 12px 28px -18px rgb(21 128 61 / 30%);padding:1rem 1.2rem;animation:awpFadeIn .2s ease-out}
.awp-player .awp-round-actions.awp-surface h2{color:#14532d;font-size:1.25rem;display:flex;align-items:center;gap:.45rem}
.awp-player .awp-round-actions.awp-surface h2::before{content:"✓";display:inline-flex;align-items:center;justify-content:center;width:1.45rem;height:1.45rem;border-radius:50%;background:#15803d;color:#fff;font-size:.85rem;font-weight:800;flex:none}
.awp-player .awp-round-stats{margin:0 0 .5rem!important;font-size:.93rem;font-weight:600;color:#166534}
.awp-player .awp-footer button:not(.awp-primary),.awp-player .awp-head button{font-size:.92rem;font-weight:600}
.awp-player .awp-footer button:not(.awp-primary):enabled{background:transparent;border-color:transparent;color:#475569;border-radius:.65rem;padding:.45rem .7rem;text-decoration:none}
.awp-player .awp-footer button:not(.awp-primary):enabled:hover{background:#e9effa;color:#172554}
.awp-player .awp-key-help>summary{cursor:pointer;min-height:44px;line-height:44px;font-weight:600;color:#475569}
.awp-player .awp-key-help[open]{flex:1 0 100%}
.awp-player .awp-footer p.awp-note{margin:0;max-width:100%}
@media(max-width:640px){
.awp-player .awp-head .awp-row,.awp-player .awp-controls{gap:.4rem}
.awp-player .awp-controls{padding:.45rem;border-radius:.95rem}
.awp-player .awp-controls button,.awp-player .awp-head button{flex:auto;font-size:.94rem;padding:.45rem .6rem;gap:.4em}
.awp-player .awp-meta{gap:.35rem .75rem}
.awp .awp-meta p.awp-progress:not(.allo-anno-scope *){flex-basis:8rem;gap:.45rem}
.awp-player>.awp-stage{scrollbar-gutter:auto;border-radius:1.15rem;padding:2.25rem .85rem 1.5rem}
.awp-player .awp-controls .awp-prev::before,.awp-player .awp-controls .awp-next::after{display:none}
}
@media(prefers-reduced-motion:reduce){.awp *{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
:where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) .awp,.awp[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]),.awp[data-awp-shell-theme]:not([data-awp-shell-theme=""]):not([data-awp-shell-theme="default"]):not([data-awp-shell-theme="dark"]):not([data-awp-shell-theme="highContrast"])){color:var(--allo-rt-fg,#432714);background:var(--allo-rt-bg,#fff1e6)}
:where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) .awp,.awp[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]),.awp[data-awp-shell-theme]:not([data-awp-shell-theme=""]):not([data-awp-shell-theme="default"]):not([data-awp-shell-theme="dark"]):not([data-awp-shell-theme="highContrast"])).awp-inline{background:transparent}
:where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) .awp,.awp[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]),.awp[data-awp-shell-theme]:not([data-awp-shell-theme=""]):not([data-awp-shell-theme="default"]):not([data-awp-shell-theme="dark"]):not([data-awp-shell-theme="highContrast"])).awp .awp-dialog,:where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) .awp,.awp[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]),.awp[data-awp-shell-theme]:not([data-awp-shell-theme=""]):not([data-awp-shell-theme="default"]):not([data-awp-shell-theme="dark"]):not([data-awp-shell-theme="highContrast"])).awp:fullscreen{background:var(--allo-rt-bg,#fff1e6);color:var(--allo-rt-fg,#432714);border:1px solid var(--allo-rt-border,#a85b2f)}
:where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) .awp,.awp[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]),.awp[data-awp-shell-theme]:not([data-awp-shell-theme=""]):not([data-awp-shell-theme="default"]):not([data-awp-shell-theme="dark"]):not([data-awp-shell-theme="highContrast"])).awp :is(.awp-surface,.awp-appearance,.awp-appearance-panel[open],.awp-controls,.awp-meta .awp-appearance-panel>summary,.awp-plan,.awp-print-sheets,.awp-picture-manager,.awp-symbol-picker,.awp-meaning-choices){background:var(--allo-rt-surface-raised,#fffaf5);color:var(--allo-rt-fg,#432714);border-color:var(--allo-rt-border,#a85b2f)}
:where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) .awp,.awp[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]),.awp[data-awp-shell-theme]:not([data-awp-shell-theme=""]):not([data-awp-shell-theme="default"]):not([data-awp-shell-theme="dark"]):not([data-awp-shell-theme="highContrast"])).awp :is(.awp-audio-setup,.awp-operation,.awp-picture-row,.awp-picture-empty){background:var(--allo-rt-surface-muted,#f6dcc9);color:var(--allo-rt-fg,#432714);border-color:var(--allo-rt-border,#a85b2f)}
:where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) .awp,.awp[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]),.awp[data-awp-shell-theme]:not([data-awp-shell-theme=""]):not([data-awp-shell-theme="default"]):not([data-awp-shell-theme="dark"]):not([data-awp-shell-theme="highContrast"])).awp :is(.awp-note,.awp-meaning-number,.awp-meaning-excerpt):not(.awp-stage *):not(.awp-card-preview *){color:var(--allo-rt-muted,#6f4d3a)}
:where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) .awp,.awp[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]),.awp[data-awp-shell-theme]:not([data-awp-shell-theme=""]):not([data-awp-shell-theme="default"]):not([data-awp-shell-theme="dark"]):not([data-awp-shell-theme="highContrast"])).awp :is(.awp-status,.awp-audio-mode,.awp-plan-note):not(.awp-stage *):not(.awp-card-preview *){color:var(--allo-rt-fg,#432714)}
:where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) .awp,.awp[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]),.awp[data-awp-shell-theme]:not([data-awp-shell-theme=""]):not([data-awp-shell-theme="default"]):not([data-awp-shell-theme="dark"]):not([data-awp-shell-theme="highContrast"])).awp button:not(.awp-primary):not([aria-pressed=true]):not(:disabled):not([aria-disabled=true]):not(.awp-stage *):not(.awp-card-preview *):not(.allo-anno-scope *){background:var(--allo-rt-control,#fffaf5);color:var(--allo-rt-fg,#432714);border-color:var(--allo-rt-border,#a85b2f)}
:where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) .awp,.awp[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]),.awp[data-awp-shell-theme]:not([data-awp-shell-theme=""]):not([data-awp-shell-theme="default"]):not([data-awp-shell-theme="dark"]):not([data-awp-shell-theme="highContrast"])).awp button:hover:not(.awp-primary):not([aria-pressed=true]):not(:disabled):not([aria-disabled=true]):not(.awp-stage *):not(.awp-card-preview *):not(.allo-anno-scope *){background:var(--allo-rt-surface-hover,#f2cfb4)}
:where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) .awp,.awp[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]),.awp[data-awp-shell-theme]:not([data-awp-shell-theme=""]):not([data-awp-shell-theme="default"]):not([data-awp-shell-theme="dark"]):not([data-awp-shell-theme="highContrast"])).awp :is(button:disabled,button[aria-disabled=true]):not(.awp-stage *):not(.awp-card-preview *):not(.allo-anno-scope *){background:var(--allo-rt-surface-muted,#f6dcc9);color:var(--allo-rt-muted,#6f4d3a);border-color:var(--allo-rt-border,#a85b2f)}
:where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) .awp,.awp[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]),.awp[data-awp-shell-theme]:not([data-awp-shell-theme=""]):not([data-awp-shell-theme="default"]):not([data-awp-shell-theme="dark"]):not([data-awp-shell-theme="highContrast"])).awp button.awp-primary:not(.awp-stage *):not(.awp-card-preview *){background:var(--allo-rt-link,#1e4ed2);border-color:var(--allo-rt-link,#1e4ed2);color:#fff}
:where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) .awp,.awp[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]),.awp[data-awp-shell-theme]:not([data-awp-shell-theme=""]):not([data-awp-shell-theme="default"]):not([data-awp-shell-theme="dark"]):not([data-awp-shell-theme="highContrast"])).awp :is(input:not([type=checkbox]):not([type=radio]):not([type=range]):not(.awp-stage *):not(.awp-card-preview *):not(.allo-anno-scope *),textarea:not(.awp-stage *):not(.awp-card-preview *):not(.allo-anno-scope *),select:not(.awp-stage *):not(.awp-card-preview *):not(.allo-anno-scope *)){background:var(--allo-rt-control,#fffaf5);color:var(--allo-rt-fg,#432714);border-color:var(--allo-rt-border,#a85b2f)}
:where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) .awp,.awp[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]),.awp[data-awp-shell-theme]:not([data-awp-shell-theme=""]):not([data-awp-shell-theme="default"]):not([data-awp-shell-theme="dark"]):not([data-awp-shell-theme="highContrast"])).awp :is(input,textarea)::placeholder{color:var(--allo-rt-muted,#6f4d3a);opacity:1}
:where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) .awp,.awp[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]),.awp[data-awp-shell-theme]:not([data-awp-shell-theme=""]):not([data-awp-shell-theme="default"]):not([data-awp-shell-theme="dark"]):not([data-awp-shell-theme="highContrast"])).awp :is(.awp-translation-row,.awp-set-actions,.awp-meaning-language,.awp-picture-thumb){border-color:var(--allo-rt-border,#a85b2f)}
:where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) .awp,.awp[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]),.awp[data-awp-shell-theme]:not([data-awp-shell-theme=""]):not([data-awp-shell-theme="default"]):not([data-awp-shell-theme="dark"]):not([data-awp-shell-theme="highContrast"])).awp :focus-visible{outline-color:var(--allo-rt-focus,#1d4ed8)}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]){color-scheme:dark;color:#f1f5f9;background:#0f172a}
:is(.theme-dark .awp.awp-inline,html.dark .awp.awp-inline,[data-reading-theme="dark"] .awp.awp-inline,.awp.awp-inline[data-reading-theme="dark"],.awp.awp-inline[data-awp-app-theme="dark"],.awp.awp-inline[data-awp-shell-theme="dark"]){background:transparent}
:is(.theme-dark .awp-overlay,html.dark .awp-overlay,[data-reading-theme="dark"] .awp-overlay,.awp-overlay[data-reading-theme="dark"],.awp-overlay[data-awp-app-theme="dark"],.awp-overlay[data-awp-shell-theme="dark"]){background:rgba(2,6,23,.82)}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-dialog,:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]):fullscreen{background:#0f172a;color:#f1f5f9;border:1px solid #334155}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) :is(.awp-surface,.awp-appearance,.awp-appearance-panel[open],.awp-controls,.awp-meta .awp-appearance-panel>summary,.awp-plan,.awp-print-sheets,.awp-picture-manager,.awp-symbol-picker,.awp-meaning-choices){background:#1e293b;color:#f1f5f9;border-color:#475569}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) :is(.awp-meta p.awp-progress,.awp-footer button:not(.awp-primary),.awp-key-help>summary){color:#cbd5e1}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-theme-swatches button[aria-pressed=true]:not(.allo-anno-scope *),:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-transition-pills button[aria-pressed=true]:not(.allo-anno-scope *),:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-pace-pills button[aria-pressed=true]:not(.allo-anno-scope *){background:#1e3a8a;border-color:#93c5fd;color:#eff6ff}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-zoom-group{background:#1e293b;border-color:#64748b}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-zoom-group button.awp-zoom-btn+.awp-zoom-btn{border-inline-start-color:#475569}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-player :is(.awp-head,.awp-tools-tray) button:is(.awp-overview-toggle,.awp-pointer-toggle,.awp-guide-toggle,.awp-di-toggle,.awp-think-toggle,.awp-vowel-toggle,.awp-vowel-marks-toggle,.awp-syllable-toggle,.awp-heart-toggle,.awp-elkonin-toggle,.awp-board-toggle,.awp-aspect-toggle,.awp-shade-toggle,.awp-tools-toggle)[aria-pressed=true]{background:#1e3a8a;border-color:#93c5fd;color:#eff6ff}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-meta button.awp-lesson-clock:not(.allo-anno-scope *){background:#1e293b;border-color:#475569;color:#e2e8f0}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-tools-tray{background:#1e293b;border-color:#475569;color:#f1f5f9}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-tools-tray-label{color:#cbd5e1}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-tools-toggle[data-awp-tools-active]::after{background:#3b82f6;color:#fff}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-tools-toggle[aria-pressed=true][data-awp-tools-active]::after{background:#eff6ff;color:#1e3a8a}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-di-cues button.awp-di-cue-btn[aria-pressed=true]:not(.allo-anno-scope *){background:#4f46e5;border-color:#a5b4fc;color:#fff}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-preset-label{color:#cbd5e1}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-preset-bar button.awp-preset-btn[aria-pressed=true]:not(.allo-anno-scope *){background:#1d4ed8;border-color:#93c5fd;color:#fff}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-pace-pills button.awp-replay-trans:not(.allo-anno-scope *){color:#93c5fd;border-color:#60a5fa}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-think-bar{background:#1e293b;border-color:#475569;color:#f1f5f9}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-think-label{color:#e2e8f0}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-think-presets button[aria-pressed=true]:not(.allo-anno-scope *){background:#1d4ed8;border-color:#93c5fd;color:#fff}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-di-ribbon{background:#1e293b;border-color:#475569;color:#f1f5f9}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-di-cue-text{color:#e2e8f0}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-di-phases button.awp-di-phase-btn[data-awp-di-phase=ido][aria-pressed=true]:not(.allo-anno-scope *){background:#1d4ed8;border-color:#93c5fd;color:#fff}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-di-phases button.awp-di-phase-btn[data-awp-di-phase=wedo][aria-pressed=true]:not(.allo-anno-scope *){background:#0f766e;border-color:#5eead4;color:#fff}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-di-phases button.awp-di-phase-btn[data-awp-di-phase=youdo][aria-pressed=true]:not(.allo-anno-scope *){background:#15803d;border-color:#86efac;color:#fff}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-transition-pills-label{color:#cbd5e1}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-player[data-awp-focus-stage=true]{background:radial-gradient(circle at 50% 0%,#141f35 0%,#070d19 100%)}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-stage-dots button.awp-slide-dot::before{background:#475569}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-stage-dots button.awp-slide-dot[aria-current=step]::before{background:#60a5fa;box-shadow:0 0 0 3px rgb(96 165 250 / 24%)}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-controls button.awp-audio:not([data-awp-playing=true]):not([data-awp-blend-ready=true]){background:#162544;border-color:#4769a8;color:#dbeafe}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-player .awp-round-actions.awp-surface{background:linear-gradient(135deg,#0f2419 0%,#1e293b 72%);border-color:#22c55e;border-inline-start-color:#4ade80}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-player .awp-round-actions.awp-surface h2{color:#86efac}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-player .awp-round-stats{color:#bbf7d0}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) :is(.awp-audio-setup,.awp-operation,.awp-picture-row,.awp-picture-empty){background:#162033;color:#f1f5f9;border-color:#475569}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) :is(.awp-note,.awp-meaning-number,.awp-meaning-excerpt):not(.awp-stage *):not(.awp-card-preview *){color:#cbd5e1}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) :is(.awp-status,.awp-audio-mode):not(.awp-stage *):not(.awp-card-preview *){color:#93c5fd}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-plan .awp-plan-note{color:#fcd34d}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-plan[data-needs-review=true]{border-inline-start-color:#f59e0b}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) button:not(.awp-primary):not([aria-pressed=true]):not(:disabled):not([aria-disabled=true]):not(.awp-stage *):not(.awp-card-preview *):not(.allo-anno-scope *){background:#1e293b;color:#f8fafc;border-color:#64748b}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) button:hover:not(.awp-primary):not([aria-pressed=true]):not(:disabled):not([aria-disabled=true]):not(.awp-stage *):not(.awp-card-preview *):not(.allo-anno-scope *){background:#334155}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) :is(button:disabled,button[aria-disabled=true]):not(.awp-stage *):not(.awp-card-preview *):not(.allo-anno-scope *){background:#0f172a;color:#94a3b8;border-color:#334155}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) button.awp-primary:not(.awp-stage *):not(.awp-card-preview *){background:#1d4ed8;border-color:#93c5fd;color:#fff}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) button.awp-primary:hover:not(:disabled):not(.awp-stage *):not(.awp-card-preview *){background:#1e40af}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-review[aria-pressed=true]{background:#451a03;border-color:#f59e0b;color:#fde68a}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-review[data-awp-marked-count]::after{background:#78350f;border-color:#f59e0b;color:#fef3c7}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) :is(.awp-translation-actions button[aria-pressed=true],button.awp-audio[data-awp-playing=true],button.awp-slow[aria-pressed=true]){background:#1e3a8a;border-color:#93c5fd;color:#eff6ff}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-controls button.awp-timer[data-awp-running=true]{background:#052e16;border-color:#4ade80;color:#dcfce7}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-controls button.awp-timer[data-awp-running=true]::before{background:#4ade80}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) :is(input:not([type=checkbox]):not([type=radio]):not([type=range]):not(.awp-stage *):not(.awp-card-preview *):not(.allo-anno-scope *),textarea:not(.awp-stage *):not(.awp-card-preview *):not(.allo-anno-scope *),select:not(.awp-stage *):not(.awp-card-preview *):not(.allo-anno-scope *)){background:#0b1220;color:#f8fafc;border-color:#64748b}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) :is(input,textarea)::placeholder{color:#94a3b8;opacity:1}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) :is(.awp-translation-row,.awp-set-actions,.awp-meaning-language){border-color:#475569}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) .awp-picture-thumb{background:#0f172a;border-color:#475569}
:is(.theme-dark .awp,html.dark .awp,[data-reading-theme="dark"] .awp,.awp[data-reading-theme="dark"],.awp[data-awp-app-theme="dark"],.awp[data-awp-shell-theme="dark"]) :focus-visible{outline-color:#fbbf24}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]){color-scheme:dark;color:#ff0;background:#000}
:is(.theme-contrast .awp.awp-inline,[data-reading-theme="highContrast"] .awp.awp-inline,.awp.awp-inline[data-reading-theme="highContrast"],.awp.awp-inline[data-awp-app-theme="contrast"],.awp.awp-inline[data-awp-shell-theme="highContrast"]){background:transparent}
:is(.theme-contrast .awp-overlay,[data-reading-theme="highContrast"] .awp-overlay,.awp-overlay[data-reading-theme="highContrast"],.awp-overlay[data-awp-app-theme="contrast"],.awp-overlay[data-awp-shell-theme="highContrast"]){background:rgba(0,0,0,.92)}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-dialog,:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]):fullscreen{background:#000;color:#ff0;border:2px solid #ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) :is(.awp-surface,.awp-appearance,.awp-appearance-panel[open],.awp-controls,.awp-meta .awp-appearance-panel>summary,.awp-plan,.awp-print-sheets,.awp-picture-manager,.awp-symbol-picker,.awp-meaning-choices,.awp-audio-setup,.awp-operation,.awp-picture-row,.awp-picture-empty){background:#000;color:#ff0;border:2px solid #ff0;box-shadow:none}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-player>.awp-stage{background:var(--awp-card-background,#000);box-shadow:none;border:2px solid #ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-theme-swatches button[aria-pressed=true]:not(.allo-anno-scope *){background:#ff0;color:#000;border:2px solid #ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-player .awp-round-actions.awp-surface{background:#000;border:2px solid #ff0;box-shadow:none}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-player .awp-round-actions.awp-surface h2{color:#ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-player .awp-round-stats{color:#ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-player .awp-choices button[data-awp-correct=true]{background:#ff0;color:#000;border:2px solid #ff0;box-shadow:none}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-player .awp-choices button[data-awp-choice-num]::before,:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-card-preview .awp-preview-choice[data-awp-choice-num]::before{background:#000;border-color:#ff0;color:#ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-player .awp-choices button[data-awp-correct=true]::before{background:#000;border-color:#000;color:#ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) :is(.awp-note,.awp-meaning-number,.awp-meaning-excerpt,.awp-status,.awp-audio-mode,.awp-plan .awp-plan-note):not(.awp-stage *):not(.awp-card-preview *){color:#ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) button:not(.awp-primary):not([aria-pressed=true]):not(:disabled):not([aria-disabled=true]):not(.awp-stage *):not(.awp-card-preview *):not(.allo-anno-scope *){background:#000;color:#ff0;border:2px solid #ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) button:hover:not(.awp-primary):not([aria-pressed=true]):not(:disabled):not([aria-disabled=true]):not(.awp-stage *):not(.awp-card-preview *):not(.allo-anno-scope *){background:#ff0;color:#000}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) :is(button:disabled,button[aria-disabled=true]):not(.awp-stage *):not(.awp-card-preview *):not(.allo-anno-scope *){background:#000;color:#cbd5e1;border:1px dashed #94a3b8}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) :is(button.awp-primary,button.awp-review[aria-pressed=true],button.awp-audio[data-awp-playing=true],button.awp-slow[aria-pressed=true],.awp-translation-actions button[aria-pressed=true]):not(.awp-stage *):not(.awp-card-preview *){background:#ff0;color:#000;border:2px solid #ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-controls button.awp-timer[data-awp-running=true]{background:#ff0;border:2px solid #ff0;color:#000}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-controls button.awp-timer[data-awp-running=true]::before{background:#000}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-review[data-awp-marked-count]::after{background:#000;border-color:#ff0;color:#ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-stage .awp-phoneme[data-awp-active=true]{background:#ff0;color:#000;border-color:#ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) button.awp-primary:hover:not(:disabled):not(.awp-stage *):not(.awp-card-preview *){background:#fff;color:#000}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) :is(input:not([type=checkbox]):not([type=radio]):not([type=range]):not(.awp-stage *):not(.awp-card-preview *):not(.allo-anno-scope *),textarea:not(.awp-stage *):not(.awp-card-preview *):not(.allo-anno-scope *),select:not(.awp-stage *):not(.awp-card-preview *):not(.allo-anno-scope *)){background:#000;color:#ff0;border:2px solid #ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) :is(input,textarea)::placeholder{color:#cbd5e1;opacity:1}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) :is(.awp-translation-row,.awp-set-actions,.awp-meaning-language,.awp-picture-thumb){border-color:#ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) :focus-visible{outline:3px solid #0ff;outline-offset:3px}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-transition-pills button[aria-pressed=true]:not(.allo-anno-scope *),:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-pace-pills button[aria-pressed=true]:not(.allo-anno-scope *){background:#ff0;color:#000;border:2px solid #ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-zoom-group{background:#000;border:2px solid #ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-blank-curtain{background:#000;color:#ff0;border:2px solid #ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-blank-curtain :is(.awp-blank-curtain-title,.awp-blank-curtain-sub,.awp-blank-curtain-badge){color:#ff0;border-color:#ff0;background:#000}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-blank-curtain button.awp-blank-resume{background:#ff0;color:#000;border-color:#ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-player :is(.awp-head,.awp-tools-tray) button:is(.awp-overview-toggle,.awp-pointer-toggle,.awp-spotlight-toggle,.awp-guide-toggle,.awp-di-toggle,.awp-think-toggle,.awp-vowel-toggle,.awp-vowel-marks-toggle,.awp-syllable-toggle,.awp-morpheme-toggle,.awp-heart-toggle,.awp-elkonin-toggle,.awp-board-toggle,.awp-aspect-toggle,.awp-shade-toggle,.awp-tools-toggle,.awp-blank-toggle,.awp-focus-toggle)[aria-pressed=true]{background:#ff0;color:#000;border:2px solid #ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-meta button.awp-lesson-clock:not(.allo-anno-scope *){background:#000;color:#ff0;border:2px solid #ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-shade-panel{background:#000;border-top:3px solid #ff0;box-shadow:none}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-shade-handle{background:#000;color:#ff0;border:2px solid #ff0;box-shadow:none}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-tools-tray{background:#000;color:#ff0;border:2px solid #ff0;box-shadow:none}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-tools-tray-label{color:#ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-tools-toggle[data-awp-tools-active]::after{background:#ff0;color:#000}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-tools-toggle[aria-pressed=true][data-awp-tools-active]::after{background:#000;color:#ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-di-cues button.awp-di-cue-btn:not(.allo-anno-scope *){background:#000;color:#ff0;border:2px solid #ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-di-cues button.awp-di-cue-btn[aria-pressed=true]:not(.allo-anno-scope *){background:#ff0;color:#000;border:2px solid #ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) :is(.awp-board-panel,.awp-board-canvas-wrap){background:#000!important;color:#ff0;border:2px solid #ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-board-bar button:not(.awp-board-swatch):not(.allo-anno-scope *){background:#000;color:#ff0;border:2px solid #ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-board-bar button[aria-pressed=true]:not(.awp-board-swatch):not(.allo-anno-scope *){background:#ff0;color:#000;border:2px solid #ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-board-svg :is([data-awp-board-frayer],[data-awp-board-phonemes],[data-awp-board-morphemes],[data-awp-board-tchart],[data-awp-board-venn],[data-awp-board-sequence]) text{fill:#ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-board-svg :is([data-awp-board-frayer],[data-awp-board-phonemes],[data-awp-board-morphemes],[data-awp-board-tchart],[data-awp-board-venn],[data-awp-board-sequence]) :is(line,rect,ellipse,circle){stroke:#ff0;fill:#000}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-signal-badge{background:#000;border-color:#ff0;color:#ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-signal-badge[data-awp-signal-step=go],:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-signal-badge[data-awp-signal-step=pick]{background:#ff0;border-color:#ff0;color:#000}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-preset-label{color:#ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-preset-bar button.awp-preset-btn[aria-pressed=true]:not(.allo-anno-scope *){background:#ff0;color:#000;border:2px solid #ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-elkonin-box{background:#000;border-color:#ff0;box-shadow:none}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-stage-edge-btn{background:#000!important;color:#ff0!important;border:2px solid #ff0!important;opacity:1}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-overview-head input.awp-overview-search:not(.allo-anno-scope *){background:#000;color:#ff0;border:2px solid #ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) :is(.awp-think-bar,.awp-think-badge,.awp-lightbox){background:#000;color:#ff0;border:2px solid #ff0;box-shadow:none}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) :is(.awp-think-label,.awp-lightbox-cap){color:#ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) :is(.awp-think-presets button[aria-pressed=true],.awp-lightbox button.awp-lightbox-close):not(.allo-anno-scope *){background:#ff0;color:#000;border:2px solid #ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-di-ribbon,:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-shortcuts-panel,:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-shortcuts-group{background:#000;color:#ff0;border:2px solid #ff0;box-shadow:none}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) :is(.awp-di-cue-text,.awp-shortcuts-group h3){color:#ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-di-phases button.awp-di-phase-btn[aria-pressed=true]:not(.allo-anno-scope *){background:#ff0;color:#000;border:2px solid #ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-shortcuts-list kbd{background:#000;color:#ff0;border:1.5px solid #ff0;box-shadow:none}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-round-meter{background:#ff0;border:1px solid #ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-overview-panel{background:#000;color:#ff0;border:2px solid #ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-overview-panel :is(.awp-overview-title,.awp-overview-tile-top,.awp-overview-tile-mark){color:#ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-overview-grid button.awp-overview-tile:not(.allo-anno-scope *){background:#000;color:#ff0;border:2px solid #ff0;box-shadow:none}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-overview-grid button.awp-overview-tile[aria-current=step]:not(.allo-anno-scope *){background:#ff0;color:#000;border:2px solid #ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-overview-grid button.awp-overview-tile[aria-current=step] :is(.awp-overview-tile-top,.awp-overview-tile-mark){color:#000}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-overview-actions button:not(.allo-anno-scope *){background:#000;color:#ff0;border:2px solid #ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-overview-actions button[aria-pressed=true]:not(.allo-anno-scope *){background:#ff0;color:#000;border:2px solid #ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-laser-dot{background:#0ff;border:2px solid #000;box-shadow:0 0 0 3px #ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-spotlight-layer{background:radial-gradient(circle var(--awp-spot-r,140px) at var(--awp-spot-x,50%) var(--awp-spot-y,50%),transparent 0 calc(var(--awp-spot-r,140px) - 3px),#ff0 calc(var(--awp-spot-r,140px) - 2px) var(--awp-spot-r,140px),rgb(0 0 0 / 88%) calc(var(--awp-spot-r,140px) + 4px))}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-reading-guide{background:rgb(255 255 0 / 16%);border-block:3px solid #ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-transition-pills-label{color:#ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-player[data-awp-focus-stage=true]{background:#000}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-stage-dots button.awp-slide-dot::before{background:#94a3b8;border:1px solid #ff0}
:is(.theme-contrast .awp,[data-reading-theme="highContrast"] .awp,.awp[data-reading-theme="highContrast"],.awp[data-awp-app-theme="contrast"],.awp[data-awp-shell-theme="highContrast"]) .awp-stage-dots button.awp-slide-dot[aria-current=step]::before{background:#ff0;box-shadow:none}
@media print{.awp-overlay{position:static;background:#fff;padding:0}.awp-dialog{max-height:none;overflow:visible;border:0;box-shadow:none;padding:0}.awp-player .awp-meta,.awp-player .awp-tools-tray,.awp-player .awp-di-ribbon,.awp-player .awp-think-bar,.awp-player .awp-think-badge,.awp-player .awp-signal-badge,.awp-player .awp-lightbox,.awp-player .awp-board-panel,.awp-player .awp-shade-panel,.awp-player .awp-pic-zoom,.awp-player .awp-stage-edge-btn,.awp-player .awp-controls,.awp-player .awp-stage-dots,.awp-player .awp-timer-bar,.awp-player .awp-blank-curtain,.awp-player .awp-overview-panel,.awp-player .awp-shortcuts-panel,.awp-player .awp-laser-dot,.awp-player .awp-spotlight-layer,.awp-player .awp-reading-guide,.awp-player .awp-footer,.awp-player .awp-status,.awp-player .awp-appearance-panel,.awp-player .awp-key-help,.awp-player .awp-anno-tools{display:none!important}.awp-player>.awp-stage{min-height:0;max-height:none;overflow:visible;border:2px solid #000;box-shadow:none;background:#fff!important;color:#000!important}.awp-player>.awp-stage :is(.awp-word,.awp-detail,.awp-phoneme,.awp-note,.awp-feedback,.awp-answer){color:#000!important;border-color:#000!important;background:#fff!important}}`;

  // This factory is embedded verbatim in the offline file; keep it dependency-free.
  function styleCardSurface(surface, options, core) {
    const doc = surface.ownerDocument, win = doc.defaultView;
    let reader = win.__alloWordPracticeReader || {}, liveReader = false;
    try { if (win.__alloReadingSettings && typeof win.__alloReadingSettings.get === 'function') { reader = win.__alloReadingSettings.get() || reader; liveReader = true; } } catch (_) { /* use the portable snapshot */ }
    // The reader's base size (html font-size) scales the viewport part too; rem already follows it.
    const appearance = core.cardAppearance(options, reader), base = (() => { if (liveReader && Number(reader.baseFontSize) > 0) return Math.max(10, Math.min(48, Number(reader.baseFontSize))) / 16; try { return (parseFloat(win.getComputedStyle(doc.documentElement).fontSize) || 16) / 16; } catch (_) { return 1; } })(), scale = appearance.textScale;
    surface.dataset.awpCardFont = options.cardFont;
    surface.dataset.awpReaderFont = String(!!reader.fontFamily);
    // The host and portable reader CSS apply Andika variants to descendants.
    // Restore card weights when an explicit card font overrides that variant.
    surface.dataset.awpTextStyle = options.cardTextStyle || 'default';
    surface.dataset.awpReaderVariant = String(surface.dataset.awpTextStyle !== 'default' || ['font-andika-italic', 'font-andika-bold-italic'].includes(reader.fontClass));
    surface.style.setProperty('--awp-card-font-style', appearance.fontStyle || 'normal');
    if (appearance.fontWeight) surface.style.setProperty('--awp-reader-weight', appearance.fontWeight);
    else surface.style.removeProperty('--awp-reader-weight');
    surface.dataset.awpReaderSpacing = String(Number.isFinite(Number(reader.lineHeight)) || Number.isFinite(Number(reader.letterSpacing)));
    surface.dataset.awpCardTheme = options.cardTheme || 'paper';
    surface.dataset.awpTransition = options.cardTransition || 'gentle';
    surface.dataset.awpTransitionPace = options.cardTransitionPace || 'normal';
    surface.dataset.awpReadingTheme = options.cardTheme === 'paper' ? reader.readingTheme || 'default' : 'default';
    surface.style.colorScheme = (options.cardTheme === 'midnight' || (options.cardTheme === 'paper' && ['dark', 'highContrast'].includes(reader.readingTheme))) ? 'dark' : 'light';
    if (Number.isFinite(Number(reader.lineHeight))) surface.style.setProperty('--allo-reader-line-height', Math.max(1, Math.min(4, Number(reader.lineHeight))));
    if (Number.isFinite(Number(reader.letterSpacing))) surface.style.setProperty('--allo-reader-letter-spacing', Math.max(-0.05, Math.min(0.5, Number(reader.letterSpacing))) + 'em');
    surface.style.setProperty('--awp-card-font-family', appearance.fontFamily);
    ['background', 'heading', 'text', 'accent', 'muted', 'border'].forEach(name => surface.style.setProperty('--awp-card-' + name, '#' + appearance[name]));
    const clamp = (minimum, viewport, maximum, factor = scale) => 'clamp(' + minimum * factor + 'rem,' + viewport * factor * base + 'vw,' + maximum * factor + 'rem)';
    surface.querySelectorAll('.awp-word,.awp-preview-word').forEach(word => { const variation = Number(word.dataset.awpWordScale) || 1; word.style.fontSize = clamp(1.875, 9 * variation, 7 * variation, appearance.wordScale); });
    surface.querySelectorAll('.awp-detail,.awp-preview-detail').forEach(node => {
      let factor = scale;
      if (node.querySelector('.awp-translation,.awp-preview-translation')) factor = appearance.translationScale;
      else if (node.matches('.awp-definition,.awp-example,.awp-origin,.awp-preview-definition,.awp-preview-example,.awp-preview-origin')) factor = appearance.meaningScale;
      node.style.fontSize = clamp(1.25, 3, 2.125, factor);
    });
    surface.querySelectorAll('.awp-phonemes,.awp-preview-sounds').forEach(node => { node.style.fontSize = clamp(1.75, 6, 4.5); });
    surface.querySelectorAll('.awp-choices button,.awp-preview-choice').forEach(node => { node.style.fontSize = clamp(1.25, 3, 1.875); });
    surface.querySelectorAll('.awp-feedback,.awp-preview-feedback').forEach(node => { node.style.fontSize = 1.25 * scale + 'rem'; });
    surface.querySelectorAll('.awp-note').forEach(node => { node.style.fontSize = .875 * scale + 'rem'; });
    surface.querySelectorAll('.awp-language-name,.awp-preview-language-name').forEach(node => { node.style.fontSize = clamp(.875, 2.1, 1.4875, appearance.translationScale); });
    surface.querySelectorAll('.awp-sentence-prompt,.awp-preview-prompt').forEach(node => {
      // CJK characters occupy roughly twice the width of a Latin letter. Keep
      // short prompts centered, but give longer prose a steady reading edge.
      const value = node.textContent, wide = /[\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\uff01-\uff60]/u;
      const width = Array.from(value).reduce((sum, char) => sum + (wide.test(char) ? 2 : 1), 0);
      node.dataset.prose = String(/[\r\n]/.test(value) || width > 120);
    });
    // Bionic formatting touches only instructional text, leaving annotation
    // controls, language spans, event handlers and the original text intact.
    const continuousScript = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u;
    const segmenters = new Map();
    function segments(value, locale, granularity) {
      const key = granularity + ':' + locale;
      try {
        if (!segmenters.has(key)) segmenters.set(key, win.Intl?.Segmenter ? new win.Intl.Segmenter(locale || undefined, { granularity }) : null);
        const segmenter = segmenters.get(key);
        return segmenter ? Array.from(segmenter.segment(value)) : null;
      } catch (_) {
        segmenters.set(key, null);
        return null;
      }
    }
    const passages = surface.querySelectorAll('.awp-word,.awp-preview-word,.awp-detail,.awp-preview-detail,.awp-choices button,.awp-preview-choice');
    passages.forEach(passage => {
      if (passage.dataset.awpBionic === String(!!reader.bionic)) return;
      passage.querySelectorAll('b[data-awp-bionic]').forEach(bold => { const parent = bold.parentNode; bold.replaceWith(doc.createTextNode(bold.textContent)); parent.normalize(); });
      passage.dataset.awpBionic = String(!!reader.bionic);
      if (!reader.bionic) return;
      const walker = doc.createTreeWalker(passage, 4), nodes = [];
      while (walker.nextNode()) if (!walker.currentNode.parentElement.closest('.allo-anno-scope,b,script,style')) nodes.push(walker.currentNode);
      nodes.forEach(node => {
        const value = node.nodeValue, fragment = doc.createDocumentFragment(); let end = 0;
        const locale = node.parentElement.closest('[lang]')?.lang || undefined;
        for (const match of value.matchAll(/\p{L}[\p{L}\p{M}\u200c\u200d]*/gu)) {
          // Keep writing without spaces intact when its word boundaries are unknown.
          const words = continuousScript.test(match[0])
            ? (segments(match[0], locale, 'word') || []).filter(part => part.isWordLike)
            : [{ segment: match[0], index: 0 }];
          for (const part of words) {
            const word = part.segment, start = match.index + part.index;
            let letters = segments(word, locale, 'grapheme')?.map(unit => unit.segment);
            // A basic alphabetic word can still be emphasized offline without
            // Intl. Leave complex scripts alone rather than split a grapheme.
            if (!letters && /^[\p{Script=Latin}\p{Script=Greek}\p{Script=Cyrillic}\p{Script=Hebrew}\p{Script=Arabic}\p{M}]+$/u.test(word)) letters = word.match(/\p{L}\p{M}*/gu);
            if (!letters?.length) continue;
            fragment.appendChild(doc.createTextNode(value.slice(end, start)));
            const split = Math.ceil(letters.length / 2), bold = doc.createElement('b');
            bold.dataset.awpBionic = 'true'; bold.textContent = letters.slice(0, split).join('');
            fragment.append(bold, doc.createTextNode(letters.slice(split).join(''))); end = start + word.length;
          }
        }
        if (!end) return;
        fragment.appendChild(doc.createTextNode(value.slice(end))); node.replaceWith(fragment);
      });
    });
  }
  function watchCardReading(surface, getOptions, core, onRefresh) {
    const win = surface.ownerDocument.defaultView, api = win.__alloReadingSettings;
    const refresh = () => { styleCardSurface(surface, getOptions(), core); if (typeof onRefresh === 'function') onRefresh(); };
    refresh();
    const unsubscribe = api && typeof api.subscribe === 'function' ? api.subscribe(refresh) : null;
    return typeof unsubscribe === 'function' ? unsubscribe : () => {};
  }
  function appearanceControls(parent, options, label, onChange, prefix, uiLanguage, core) {
    const doc = parent.ownerDocument, controls = {};
    parent.classList.add('awp-primary-appearance-controls');
    const defaults = core.normalizeOptions({}), reset = doc.createElement('button');
    let percent;
    try { percent = new doc.defaultView.Intl.NumberFormat(uiLanguage.tag || 'en', { style: 'percent' }); } catch (_) { /* use plain percentages */ }
    const sizeLabel = scale => percent ? percent.format(scale) : Math.round(scale * 100) + '%';
    const sizeFields = ['cardTextScale', 'wordTextScale', 'meaningTextScale', 'translationTextScale'];
    controls.read = () => ({
      cardFont: controls.cardFont.value, cardTextStyle: controls.cardTextStyle.value, cardTheme: controls.cardTheme.value, cardTransition: controls.cardTransition.value, cardTransitionPace: controls.cardTransitionPace.value,
      ...Object.fromEntries(sizeFields.map(name => [name, Number(controls[name].value)])),
    });
    const updateReset = () => reset.setAttribute('aria-disabled', String(Object.entries(controls.read()).every(([key, value]) => value === defaults[key])));
    const add = (name, key, fallback, choices, container = parent) => {
      const wrapper = doc.createElement('label'), caption = doc.createElement('span'), select = doc.createElement('select');
      label(caption, key, fallback); select.id = prefix + name; wrapper.htmlFor = select.id; caption.id = select.id + '-label'; select.setAttribute('aria-labelledby', caption.id);
      if (container !== parent) {
        const unit = doc.createElement('span'); label(unit, 'settings.text.size', 'Size');
        caption.append(' · ', unit);
      }
      wrapper.append(caption, select); container.appendChild(wrapper);
      choices.forEach(([value, text, translationKey]) => { const option = doc.createElement('option'); option.value = value; if (translationKey) label(option, translationKey, text); else option.textContent = text; select.appendChild(option); });
      select.addEventListener('change', () => { updateReset(); onChange(controls.read()); });
      controls[name] = select;
    };
    add('cardFont', 'card_font', 'Card font', [['default', 'Default font', 'font_default'], ['arial', 'Arial'], ['verdana', 'Verdana'], ['georgia', 'Georgia']]);
    add('cardTextStyle', 'card_text_style', 'Card text style', [
      ['default', 'Default', 'options.default'], ['regular', 'Regular', 'text_style_regular'], ['bold', 'Bold', 'text_style_bold'],
      ['italic', 'Italic', 'text_style_italic'], ['bold-italic', 'Bold Italic', 'text_style_bold_italic'],
    ]);
    const percentages = [0.85, 1, 1.2, 1.4].map(scale => [String(scale), sizeLabel(scale)]);
    add('cardTextScale', 'card_text_size', 'Card text size', percentages);
    const themeChoices = [
      ['paper', 'Plain', 'style_paper'],
      ['cream', 'Warm', 'style_cream'],
      ['mist', 'Blue tint', 'style_mist'],
      ['sage', 'Calm sage', 'style_sage'],
      ['midnight', 'Projector dark', 'style_midnight'],
    ];
    add('cardTheme', 'card_style', 'Card style', themeChoices);
    const swatchBar = doc.createElement('div');
    swatchBar.className = 'awp-theme-swatches';
    swatchBar.setAttribute('role', 'group');
    swatchBar.setAttribute('aria-label', 'Quick card style swatches');
    const swatchButtons = themeChoices.map(([value, fallback, translationKey]) => {
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.dataset.awpThemeSwatch = value;
      btn.setAttribute('aria-pressed', 'false');
      const dot = doc.createElement('span');
      dot.className = 'awp-swatch-dot';
      dot.dataset.awpSwatch = value;
      dot.setAttribute('aria-hidden', 'true');
      const text = doc.createElement('span');
      label(text, translationKey, fallback);
      btn.append(dot, text);
      btn.addEventListener('click', () => {
        if (controls.cardTheme.value === value) return;
        controls.cardTheme.value = value;
        syncSwatches();
        controls.cardTheme.dispatchEvent(new doc.defaultView.Event('change', { bubbles: true }));
      });
      swatchBar.appendChild(btn);
      return btn;
    });
    parent.appendChild(swatchBar);
    const syncSwatches = () => {
      const currentTheme = controls.cardTheme.value || 'paper';
      swatchButtons.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.awpThemeSwatch === currentTheme)));
    };
    controls.cardTheme.addEventListener('change', syncSwatches);
    const transitionChoices = [
      ['gentle', 'Gentle fade', 'transition_gentle'],
      ['slide', 'Slide', 'transition_slide'],
      ['zoom', 'Zoom', 'transition_zoom'],
      ['flip', 'Card flip', 'transition_flip'],
      ['none', 'Off', 'transition_none'],
    ];
    add('cardTransition', 'card_transition', 'Transition animation', transitionChoices);
    const transBar = doc.createElement('div');
    transBar.className = 'awp-transition-pills';
    transBar.setAttribute('role', 'group');
    transBar.setAttribute('aria-label', 'Slide transition animation');
    const transLbl = doc.createElement('span');
    transLbl.className = 'awp-transition-pills-label';
    label(transLbl, 'card_transition', 'Transition animation');
    transBar.appendChild(transLbl);
    const transButtons = transitionChoices.map(([value, fallback, translationKey]) => {
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.dataset.awpTransitionPill = value;
      btn.setAttribute('aria-pressed', 'false');
      const text = doc.createElement('span');
      label(text, translationKey, fallback);
      btn.append(text);
      btn.addEventListener('click', () => {
        if (controls.cardTransition.value === value) { onChange(controls.read()); return; }
        controls.cardTransition.value = value;
        syncTransitionPills();
        controls.cardTransition.dispatchEvent(new doc.defaultView.Event('change', { bubbles: true }));
      });
      transBar.appendChild(btn);
      return btn;
    });
    parent.appendChild(transBar);
    const paceChoices = [
      ['snappy', 'Snappy', 'pace_snappy'],
      ['normal', 'Normal', 'pace_normal'],
      ['calm', 'Calm', 'pace_calm'],
    ];
    add('cardTransitionPace', 'card_transition_pace', 'Animation pace', paceChoices);
    const paceBar = doc.createElement('div');
    paceBar.className = 'awp-pace-pills';
    paceBar.setAttribute('role', 'group');
    paceBar.setAttribute('aria-label', 'Transition animation pace');
    const paceLbl = doc.createElement('span');
    paceLbl.className = 'awp-transition-pills-label';
    label(paceLbl, 'card_transition_pace', 'Animation pace');
    paceBar.appendChild(paceLbl);
    const paceButtons = paceChoices.map(([value, fallback, translationKey]) => {
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.dataset.awpPacePill = value;
      btn.setAttribute('aria-pressed', 'false');
      const text = doc.createElement('span');
      label(text, translationKey, fallback);
      btn.append(text);
      btn.addEventListener('click', () => {
        if (controls.cardTransitionPace.value === value) { onChange(controls.read()); return; }
        controls.cardTransitionPace.value = value;
        syncPacePills();
        controls.cardTransitionPace.dispatchEvent(new doc.defaultView.Event('change', { bubbles: true }));
      });
      paceBar.appendChild(btn);
      return btn;
    });
    const replayTransBtn = doc.createElement('button');
    replayTransBtn.type = 'button';
    replayTransBtn.className = 'awp-replay-trans';
    replayTransBtn.dataset.awpReplayTrans = '1';
    label(replayTransBtn, 'replay_transition', 'Replay');
    replayTransBtn.addEventListener('click', () => {
      if (replayTransBtn.disabled) return;
      onChange(controls.read());
    });
    paceBar.appendChild(replayTransBtn);
    parent.appendChild(paceBar);
    const syncPacePills = () => {
      const curPace = controls.cardTransitionPace.value || 'normal';
      const noMotion = (controls.cardTransition.value || 'gentle') === 'none';
      controls.cardTransitionPace.disabled = noMotion;
      replayTransBtn.disabled = noMotion;
      paceButtons.forEach(btn => {
        btn.disabled = noMotion;
        btn.setAttribute('aria-pressed', String(btn.dataset.awpPacePill === curPace));
      });
    };
    const syncTransitionPills = () => {
      const curTrans = controls.cardTransition.value || 'gentle';
      transButtons.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.awpTransitionPill === curTrans)));
      syncPacePills();
    };
    controls.cardTransition.addEventListener('change', syncTransitionPills);
    controls.cardTransitionPace.addEventListener('change', syncPacePills);
    const details = doc.createElement('details'), summary = doc.createElement('summary'), grid = doc.createElement('div');
    const summaryCaption = doc.createElement('bdi'); summary.appendChild(summaryCaption);
    details.className = 'awp-size-details'; grid.className = 'awp-appearance-controls'; details.append(summary, grid); parent.appendChild(details);
    const roles = [['wordTextScale', 'glossary.table_term', 'Term'], ['meaningTextScale', 'export.def_col', 'Definition'], ['translationTextScale', 'universal.translations', 'Translations']];
    roles.forEach(([name, key, fallback], index) => {
      const part = doc.createElement('span'); label(part, key, fallback);
      if (!index) { summaryCaption.lang = part.lang || 'und'; summaryCaption.dir = part.dir || 'auto'; }
      if (index) summaryCaption.append(' · '); summaryCaption.appendChild(part);
      add(name, key, fallback, percentages, grid);
    });
    reset.type = 'button'; reset.className = 'awp-appearance-reset';
    const action = doc.createElement('span'), scope = doc.createElement('span');
    label(action, 'common.reset', 'Reset'); label(scope, 'appearance', 'Card appearance');
    const resetCaption = doc.createElement('bdi'); resetCaption.lang = action.lang || 'und'; resetCaption.dir = action.dir || 'auto';
    resetCaption.append(action, ' · ', scope); reset.appendChild(resetCaption); parent.appendChild(reset);
    reset.onclick = () => {
      if (reset.getAttribute('aria-disabled') === 'true') return;
      controls.setOptions(defaults);
      // Use the same setup persistence / live styling path as a select change.
      controls.cardTextStyle.dispatchEvent(new doc.defaultView.Event('change', { bubbles: true }));
    };
    controls.setOptions = value => {
      controls.cardFont.value = value.cardFont; controls.cardTextStyle.value = value.cardTextStyle || 'default'; controls.cardTheme.value = value.cardTheme; controls.cardTransition.value = value.cardTransition || 'gentle'; controls.cardTransitionPace.value = value.cardTransitionPace || 'normal';
      for (const name of sizeFields) {
        const select = controls[name], size = value[name] ?? 1, scale = String(size);
        const previous = select.querySelector('[data-custom-size]');
        if (previous && previous.value !== scale) previous.remove();
        const sizes = [...select.options];
        if (!sizes.some(option => option.value === scale)) {
          const custom = doc.createElement('option'); custom.dataset.customSize = ''; custom.value = scale; custom.textContent = sizeLabel(size);
          select.insertBefore(custom, sizes.find(option => Number(option.value) > size) || null);
        }
        select.value = scale;
      }
      updateReset();
      syncSwatches();
      syncTransitionPills();
      syncPacePills();
    };
    controls.setOptions(options); return controls;
  }
  // The selection is specific to this teaching set. Null preserves each entry's
  // authored order, including languages added later. [] deliberately hides all.
  function translationControls(parent, core, locale, label, onChange) {
    const doc = parent.ownerDocument;
    const make = (tag, owner, cls) => { const node = doc.createElement(tag); if (cls) node.className = cls; owner.appendChild(node); return node; };
    const menu = make('details', parent, 'awp-translation-menu'), summary = make('summary', menu);
    label(make('span', summary), 'universal.translations', 'Translations');
    let formatNumber = value => String(value), countLanguage = 'en';
    for (const language of [core.languageInfo(locale).tag || 'en', 'en']) {
      try {
        const number = new doc.defaultView.Intl.NumberFormat(language); number.format(0);
        countLanguage = core.languageInfo(number.resolvedOptions().locale).tag || 'en';
        formatNumber = value => number.format(value); break;
      } catch (_) { /* keep deterministic English counts without Intl support */ }
    }
    const ratio = (position, total) => formatNumber(position) + '/' + formatNumber(total);
    const count = make('bdi', summary), actions = make('div', menu, 'awp-translation-actions');
    count.lang = countLanguage; count.dir = 'ltr';
    const all = make('button', actions), none = make('button', actions);
    all.type = none.type = 'button'; label(all, 'readinglib_all_languages', 'All languages'); label(none, 'word_sounds.deselect_all', 'Deselect All');
    const list = make('div', menu, 'awp-translation-list'), status = make('span', menu, 'awp-sr'); status.setAttribute('role', 'status');
    let selection = null, lastItems = [], lastOptions = {}, signature = '';
    const change = next => {
      const normalized = core.normalizeOptions({ translationLanguages: next }).translationLanguages;
      // A legacy pack can have more languages than a portable explicit list.
      // Keep All intact until the teacher chooses a representable subset.
      if (next && normalized.length !== next.length) { signature = ''; update(lastItems, lastOptions); return; }
      update(lastItems, { ...lastOptions, translationLanguages: normalized }); onChange(selection);
    };
    all.onclick = () => change(null); none.onclick = () => change([]);
    function update(items, options) {
      lastItems = items; lastOptions = options; selection = options.translationLanguages ?? null;
      if (options.mode !== 'vocabulary') { menu.hidden = true; signature = ''; return; }
      const names = new Map();
      for (const item of items) for (const entry of item.translations) {
        const key = core.translationLanguageKey(entry.language);
        if (!names.has(key)) names.set(key, entry.language);
      }
      menu.hidden = !names.size;
      if (menu.hidden) { signature = ''; return; }
      const fingerprint = JSON.stringify([Array.from(names), selection]);
      if (fingerprint === signature) return;
      signature = fingerprint;
      const included = selection === null ? [...names.keys()] : selection.filter(key => names.has(key));
      const chosen = new Set(included), order = [...included, ...[...names.keys()].filter(key => !chosen.has(key))];
      const active = doc.activeElement, focused = list.contains(active) ? [active.closest('.awp-translation-row')?.dataset.key, active.dataset.action] : null;
      const scroll = list.scrollTop; list.replaceChildren(); count.textContent = ' · ' + ratio(included.length, names.size);
      all.setAttribute('aria-pressed', String(selection === null)); none.setAttribute('aria-pressed', String(selection !== null && !selection.length));
      let restore = null;
      for (const key of order) {
        const row = make('div', list, 'awp-translation-row'); row.dataset.key = key;
        const caption = make('label', row), checkbox = make('input', caption); checkbox.type = 'checkbox';
        checkbox.checked = chosen.has(key); checkbox.dataset.action = 'check';
        const name = make('span', caption);
        if (key) {
          const display = core.languageLabel(names.get(key), locale);
          name.textContent = display.text; name.lang = display.language.tag || 'und'; name.dir = display.language.dir || 'auto';
        } else label(name, 'word_sounds.pack_maint_language_unspecified', 'Unspecified');
        const selectedKeys = selection === null ? included : selection;
        checkbox.disabled = selection === null ? included.length - 1 > core.LIMITS.translationLanguages : !chosen.has(key) && selectedKeys.length >= core.LIMITS.translationLanguages;
        checkbox.onchange = () => change(checkbox.checked ? [...selectedKeys, key] : selectedKeys.filter(value => value !== key));
        if (focused?.[0] === key) restore = checkbox;
        if (!chosen.has(key) || included.length < 2) continue;
        const position = included.indexOf(key);
        for (const delta of [-1, 1]) {
          const move = make('button', row), action = delta < 0 ? 'up' : 'down';
          move.type = 'button'; move.dataset.action = action;
          const arrow = make('span', move); arrow.textContent = delta < 0 ? '↑' : '↓'; arrow.setAttribute('aria-hidden', 'true');
          const cue = make('span', move, 'awp-sr'); label(cue, 'common.move_' + action, delta < 0 ? 'Move up' : 'Move down');
          cue.append(' · ', name.cloneNode(true)); move.title = cue.textContent;
          const neighbour = included[position + delta], blocked = neighbour === undefined || selectedKeys.length > core.LIMITS.translationLanguages;
          move.setAttribute('aria-disabled', String(blocked));
          move.onclick = () => {
            if (blocked) return;
            const next = selectedKeys.slice(), a = next.indexOf(key), b = next.indexOf(neighbour);
            [next[a], next[b]] = [next[b], next[a]]; change(next);
            status.replaceChildren(name.cloneNode(true), doc.createTextNode(' · '));
            const positionLabel = make('bdi', status); positionLabel.lang = countLanguage; positionLabel.dir = 'ltr';
            positionLabel.textContent = ratio(position + delta + 1, included.length);
          };
          if (focused?.[0] === key && focused[1] === action) restore = move;
        }
      }
      list.scrollTop = scroll;
      if (restore) { restore.focus({ preventScroll: true }); restore.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }); }
    }
    return { update, read: () => selection };
  }
  // Shared by the app and the self-contained player. Finish validation before
  // touching the current round, including its unsaved card annotations.
  async function readWordSetFile(file, core, label) {
    if (file.size > core.LIMITS.setFileBytes) throw new Error(label('set_too_large', 'This word set is too large. Use a file smaller than 32 MB.'));
    let raw;
    try { raw = JSON.parse(await file.text(), (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v); }
    catch (_) { throw new Error(label('set_invalid_file', 'Choose a valid word set JSON file.')); }
    const imported = core.normalizeInput(raw);
    if (!imported.items.length) throw new Error(label('set_no_words', 'This file does not contain a word list.'));
    if (Array.isArray(raw?.items) && imported.items.length !== raw.items.length) throw new Error(label('set_invalid_file', 'Choose a valid word set JSON file.'));
    return imported;
  }
  function trackWordSetEdits(review, cardNotes, core) {
    let savedMarks, savedNotes, readContent, savedContent;
    const edited = new Set();
    const signature = list => JSON.stringify(core.normalizeAnnotations(list).map(note => {
      if (note.kind !== 'highlight' || !note.anchor) return note;
      const { x, y, w, h, rects, ...anchored } = note;
      return anchored;
    }));
    function saved() {
      savedMarks = new Set(review);
      savedNotes = new Map([...cardNotes].filter(([, list]) => list?.length).map(([id, list]) => [id, signature(list)]));
      edited.clear();
      if (readContent) savedContent = readContent();
    }
    saved();
    return {
      saved,
      snapshot() { return JSON.stringify({ marks: [...review].sort(), notes: [...cardNotes].filter(([, list]) => list?.length).map(([id, list]) => [id, signature(list), list.some(note => note.pending)]).sort((a, b) => String(a[0]).localeCompare(String(b[0]))), content: readContent ? readContent() : null }); },
      watchContent(read) { readContent = read; savedContent = read(); },
      noteSaved(id, list) { if (!list.some(note => note.pending)) { savedNotes.set(id, signature(list)); edited.delete(id); } },
      noteChanged(id, list) {
        try {
          if (list.some(note => note.pending) || signature(list) !== (savedNotes.get(id) || '[]')) edited.add(id);
          else edited.delete(id);
        } catch (_) {
          // An unexportable edit still needs a choice before replacing the set.
          edited.add(id);
        }
      },
      dirty() { return (readContent && readContent() !== savedContent) || edited.size > 0 || savedMarks.size !== review.size || [...review].some(id => !savedMarks.has(id)); }
    };
  }

  function confirmWordSetDownload(doc, label, guard, snapshot, signal) {
    if (signal?.aborted) return Promise.resolve(false);
    return new Promise((resolve, reject) => {
      const dialog = doc.createElement('dialog'), heading = doc.createElement('h2'), help = doc.createElement('p');
      heading.textContent = label('download_started', 'Download started');
      help.textContent = label('confirm_download_help', 'Check that the word set file is in your downloads before confirming. If the download was cancelled or blocked, keep editing and try again.');
      dialog.setAttribute('aria-label', heading.textContent); dialog.dir = 'auto'; dialog.append(heading, help);
      let settled = false;
      const finish = (saved, error) => {
        if (settled) return; settled = true; signal?.removeEventListener('abort', cancel);
        if (dialog.open && typeof dialog.close === 'function') dialog.close(); dialog.remove();
        if (error) reject(error); else resolve(saved);
      };
      const cancel = () => finish(false);
      const add = (key, fallback, action) => { const button = doc.createElement('button'); button.type = 'button'; button.textContent = label(key, fallback); button.style.margin = '4px'; button.style.minHeight = '44px'; button.onclick = action; dialog.appendChild(button); return button; };
      add('confirm_download_saved', 'I saved the file', () => {
        if (guard.snapshot() !== snapshot) { finish(false, new Error(label('download_newer_changes', 'More changes were made after this download. Download the updated word set before confirming it is saved.'))); return; }
        guard.saved(); finish(true);
      });
      const back = add('keep_editing', 'Keep editing', cancel);
      dialog.addEventListener('cancel', event => { event.preventDefault(); cancel(); });
      dialog.addEventListener('keydown', event => { event.stopPropagation(); if (event.key === 'Escape' && !(event.isComposing || event.keyCode === 229)) { event.preventDefault(); cancel(); } });
      signal?.addEventListener('abort', cancel, { once: true }); doc.body.appendChild(dialog);
      if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', ''); back.focus();
    });
  }

  function allowWordSetOpen(doc, label, guard, save, signal, intent = 'open') {
    if (signal.aborted) return Promise.resolve(false);
    if (!guard.dirty()) return Promise.resolve(true);
    return new Promise((resolve, reject) => {
      const dialog = doc.createElement('dialog');
      const heading = doc.createElement('h2');
      const saveController = new doc.defaultView.AbortController(); let settled = false, saving = false;
      heading.textContent = intent === 'close' ? label('unsaved_close', 'Save changes to this word set before closing?') : label('unsaved_set', 'Save changes to this word set before opening another?');
      dialog.setAttribute('aria-label', heading.textContent);
      dialog.appendChild(heading);
      const finish = (allow, error) => {
        if (settled) return; settled = true; saveController.abort();
        signal.removeEventListener('abort', cancel);
        if (dialog.open && typeof dialog.close === 'function') dialog.close();
        dialog.remove();
        if (error) reject(error); else resolve(allow);
      };
      const cancel = () => finish(false);
      const add = (key, fallback, action) => {
        const button = doc.createElement('button');
        button.type = 'button'; button.textContent = label(key, fallback);
        button.style.margin = '4px'; button.style.minHeight = '44px';
        button.onclick = action; dialog.appendChild(button); return button;
      };
      add(intent === 'close' ? 'save_and_close' : 'save_and_open', intent === 'close' ? 'Save and close' : 'Save and open', async () => { if (saving) return; saving = true; try { const saved = await save(saveController.signal); if (!settled) finish(saved === true); } catch (error) { finish(false, error); } });
      add(intent === 'close' ? 'close_without_saving' : 'open_without_saving', intent === 'close' ? 'Close without saving' : 'Open without saving', () => finish(true));
      const back = add('cancel', 'Cancel', cancel);
      dialog.addEventListener('cancel', event => { event.preventDefault(); cancel(); });
      dialog.addEventListener('keydown', event => {
        event.stopPropagation();
        if (event.key === 'Escape' && !(event.isComposing || event.keyCode === 229)) { event.preventDefault(); cancel(); }
      });
      signal.addEventListener('abort', cancel, { once: true });
      doc.body.appendChild(dialog);
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
      back.focus();
    });
  }

  function mountPlayer(host, pack, options, initialSequence, core, hooks = {}) {
    const doc = host.ownerDocument, win = doc.defaultView;
    const labels = (hooks && hooks.labels) || {};
    const uiLanguage = core.languageInfo(hooks.uiLanguage || labels.__uiLanguage || (Object.keys(labels).length ? '' : 'English'));
    const labelLanguages = labels.__languages || {}, resolvedLabels = new Map();
    const language = (node, value) => { const info = typeof value === 'object' ? value : core.languageInfo(value); node.lang = info.tag || 'und'; node.dir = info.dir || 'auto'; return node; };
    const L = (key, fallback, params) => { const supplied = typeof labels[key] === 'string' && labels[key]; let text = supplied || fallback; Object.keys(params || {}).forEach(p => { text = text.split('{' + p + '}').join(String(params[p])); }); resolvedLabels.set(text, labelLanguages[key] || (supplied && supplied !== fallback ? uiLanguage : core.languageInfo('English'))); return text; };
    const setLabel = (node, key, fallback, params) => {
      const text = L(key, fallback, params);
      const target = node && node.querySelector ? node.querySelector('.awp-btn-text') : null;
      if (target) { target.textContent = text; language(target, resolvedLabels.get(text)); }
      else node.textContent = text;
      return language(node, resolvedLabels.get(text));
    };
    const fieldLanguage = (item, field) => core.fieldLanguage(item, field, pack.language);
    let sequence = initialSequence.slice(), index = 0, revealed = false, running = false, timer = null, dead = false, finished = false, navDirection = 'next', focusStageOn = false, blankScreenOn = false, overviewOpen = false, overviewMarkedOnly = false, overviewQuery = '', pointerOn = false, spotOn = false, spotRadiusIdx = 1, guideOn = false, shadeOn = false, shadeTopPct = 50, diRibbonOn = false, diPhase = 'ido', responseCue = 'choral', toolsTrayOpen = false, shortcutsOpen = false, lightboxOpen = false, boardOpen = false, thinkBarOn = false, thinkChimeOn = true, thinkTotalSec = 0, thinkRemSec = 0, thinkRunning = false, thinkHandle = null, vowelHighlightOn = false, vowelMarksOn = true, syllableOn = false, morphemeOn = false, heartModeOn = false, elkoninOn = false, widescreenOn = false, lessonElapsedSec = 0, lessonClockRunning = true, lessonClockHandle = null, roundStartedAt = Date.now(), roundElapsedSec = 0;
    // Defined inside mountPlayer so standalone offline HTML exports (which serialize mountPlayer.toString()) stay self-contained.
    const awpVowelMarksRe = /[\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g;
    const awpHasVowelMarks = value => { if (typeof value !== 'string' || !value) return false; awpVowelMarksRe.lastIndex = 0; return awpVowelMarksRe.test(value); };
    const awpStripVowelMarks = value => (typeof value !== 'string' || !value) ? (value == null ? '' : String(value)) : value.replace(awpVowelMarksRe, '');
    const awpItemHasVowelMarks = item => !!(item && (
      awpHasVowelMarks(item.word) || awpHasVowelMarks(item.definition) || awpHasVowelMarks(item.example) || awpHasVowelMarks(item.origin)
      || (Array.isArray(item.translations) && item.translations.some(t => t && awpHasVowelMarks(t.text)))
      || (item.sentenceActivity && (awpHasVowelMarks(item.sentenceActivity.prompt) || awpHasVowelMarks(item.sentenceActivity.answer) || (Array.isArray(item.sentenceActivity.choices) && item.sentenceActivity.choices.some(awpHasVowelMarks))))
    ));
    const packHasVowelMarks = pack.items.some(awpItemHasVowelMarks);
    const vm = value => vowelMarksOn ? value : awpStripVowelMarks(value);
    const heartedCharsByItem = new Map();
    const usedScaffolds = new Set();
    let audio = null, audioRun = 0, finishAudio = null, audioTimer = null;
    const tappedPhonemes = new Set();
    const visitedSlides = new Set([0]);
    const review = hooks.review || new Set(pack.reviewItemIds);
    const items = new Map(pack.items.map(item => [item.id, item]));
    const playable = core.playableItems(pack, options);
    const markedCards = () => playable.filter(item => review.has(item.id));
    host.classList.add('awp', 'awp-player');
    language(host, uiLanguage);
    const make = (tag, text, cls, parent) => { const node = doc.createElement(tag); if (text != null) { node.textContent = text; if (resolvedLabels.has(text)) language(node, resolvedLabels.get(text)); } if (cls) node.className = cls; (parent || host).appendChild(node); return node; };
    const passage = (parent, text, value, cls, tag = 'span') => language(make(tag, text, cls || '', parent), value);
    function labeledPassage(node, key, fallback, name, text, value) {
      const marker = '\ufff0', template = L(key, fallback, { [name]: marker });
      const parts = template.split(marker);
      node.replaceChildren(); language(node, resolvedLabels.get(template));
      if (parts.length === 2) { node.appendChild(doc.createTextNode(parts[0])); passage(node, text, value); node.appendChild(doc.createTextNode(parts[1])); }
      else { node.appendChild(doc.createTextNode(template + ' ')); passage(node, text, value); }
    }
    const button = (text, callback, parent, cls) => { const node = make('button', text, cls, parent); node.type = 'button'; node.addEventListener('click', callback); return node; };
    const ICON_SVG_NS = 'http://www.w3.org/2000/svg';
    const buildSvgIcon = (size, strokeWidth, shapes) => {
      const svg = doc.createElementNS(ICON_SVG_NS, 'svg');
      svg.setAttribute('width', String(size));
      svg.setAttribute('height', String(size));
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('fill', 'none');
      svg.setAttribute('stroke', 'currentColor');
      svg.setAttribute('stroke-width', String(strokeWidth));
      svg.setAttribute('stroke-linecap', 'round');
      svg.setAttribute('stroke-linejoin', 'round');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('focusable', 'false');
      (shapes || []).forEach(spec => {
        const shape = doc.createElementNS(ICON_SVG_NS, spec[0]);
        const attrs = spec[1] || {};
        Object.keys(attrs).forEach(k => shape.setAttribute(k, String(attrs[k])));
        svg.appendChild(shape);
      });
      return svg;
    };
    const decorateBtn = (btn, svgShapes, hint) => {
      if (hint) btn.title = hint;
      const text = btn.textContent;
      btn.textContent = '';
      const icon = doc.createElement('span');
      icon.className = 'awp-btn-ico';
      icon.setAttribute('aria-hidden', 'true');
      icon.appendChild(buildSvgIcon(15, 2.1, svgShapes));
      const lbl = doc.createElement('span');
      lbl.className = 'awp-btn-text';
      lbl.textContent = text;
      btn.append(icon, lbl);
      return btn;
    };
    const header = make('div', null, 'awp-head');
    if (pack.title === 'Word Fluency Pop-Up') make('h1', L('mode_popup', 'Word Fluency Pop-Up'), '', header);
    else passage(header, pack.title, pack.language, '', 'h1');
    const headerActions = make('div', null, 'awp-row', header);
    if (hooks.onBack) button(L('back_to_setup', 'Back to setup'), () => { destroy(); hooks.onBack(); }, headerActions);
    const zoomGroup = make('div', null, 'awp-zoom-group', headerActions);
    zoomGroup.setAttribute('role', 'group');
    zoomGroup.setAttribute('aria-label', L('card_text_size', 'Card text size'));
    const zoomDownBtn = button('A\u2212', () => stepTextScale(-1), zoomGroup, 'awp-zoom-btn');
    zoomDownBtn.setAttribute('data-awp-zoom', 'down');
    zoomDownBtn.setAttribute('aria-label', L('zoom_smaller', 'Smaller card text'));
    zoomDownBtn.title = L('zoom_smaller', 'Smaller card text') + ' (\u2212)';
    const zoomUpBtn = button('A+', () => stepTextScale(1), zoomGroup, 'awp-zoom-btn');
    zoomUpBtn.setAttribute('data-awp-zoom', 'up');
    zoomUpBtn.setAttribute('aria-label', L('zoom_larger', 'Larger card text'));
    zoomUpBtn.title = L('zoom_larger', 'Larger card text') + ' (+)';
    const overviewBtn = decorateBtn(button(L('all_slides', 'Slides'), () => toggleOverview(), headerActions, 'awp-overview-toggle'), [['rect', { x: 3, y: 3, width: 7, height: 7, rx: 1.5 }], ['rect', { x: 14, y: 3, width: 7, height: 7, rx: 1.5 }], ['rect', { x: 3, y: 14, width: 7, height: 7, rx: 1.5 }], ['rect', { x: 14, y: 14, width: 7, height: 7, rx: 1.5 }]], L('all_slides', 'Slides') + ' (G)');
    overviewBtn.setAttribute('aria-pressed', 'false');
    overviewBtn.setAttribute('data-awp-overview-toggle', '1');
    overviewBtn.hidden = sequence.length < 2;
    const boardBtn = decorateBtn(button(L('whiteboard_btn', 'Whiteboard'), () => toggleWhiteboard(), headerActions, 'awp-board-toggle'), [['rect', { x: 3, y: 4, width: 18, height: 13, rx: 2 }], ['path', { d: 'M8 21h8M12 17v4' }], ['path', { d: 'M8 11l3-3 3 3 3-3' }]], L('whiteboard_hint', 'Whiteboard scratchpad') + ' (K)');
    boardBtn.setAttribute('aria-pressed', 'false');
    boardBtn.setAttribute('data-awp-board-toggle', '1');
    const diQuickBtn = decorateBtn(button(L('di_quick_btn', 'DI'), () => toggleDiRibbon(), headerActions, 'awp-di-toggle'), [['circle', { cx: 6, cy: 12, r: 2.2 }], ['circle', { cx: 12, cy: 12, r: 2.2 }], ['circle', { cx: 18, cy: 12, r: 2.2 }]], L('di_phase_label', 'Direct Instruction phase') + ' — I Do / We Do / You Do, 3-2-1 Signal & Pick # (I)');
    diQuickBtn.setAttribute('aria-pressed', 'false');
    diQuickBtn.setAttribute('data-awp-di-quick', '1');
    const toolsToggleBtn = decorateBtn(button(L('classroom_tools_btn', 'Tools'), () => toggleToolsTray(), headerActions, 'awp-tools-toggle'), [['line', { x1: 4, y1: 6, x2: 20, y2: 6 }], ['circle', { cx: 9, cy: 6, r: 2 }], ['line', { x1: 4, y1: 12, x2: 20, y2: 12 }], ['circle', { cx: 15, cy: 12, r: 2 }], ['line', { x1: 4, y1: 18, x2: 20, y2: 18 }], ['circle', { cx: 10, cy: 18, r: 2 }]], L('classroom_tools_hint', 'Classroom tools (Pointer, Guide, Vowels, Boxes, DI phase, Think timer, 16:9, Random)'));
    toolsToggleBtn.setAttribute('aria-pressed', 'false');
    toolsToggleBtn.setAttribute('aria-expanded', 'false');
    toolsToggleBtn.setAttribute('data-awp-tools-toggle', '1');
    const blankScreenBtn = decorateBtn(button(L('pause_screen', 'Pause screen'), () => toggleBlankScreen(), headerActions, 'awp-blank-toggle'), [['rect', { x: 6, y: 4, width: 4, height: 16, rx: 1 }], ['rect', { x: 14, y: 4, width: 4, height: 16, rx: 1 }]], L('pause_screen', 'Pause screen') + ' (.)');
    blankScreenBtn.setAttribute('aria-pressed', 'false');
    blankScreenBtn.setAttribute('data-awp-blank-toggle', '1');
    const focusStageBtn = decorateBtn(button(L('focus_stage', 'Focus stage'), () => toggleFocusStage(), headerActions, 'awp-focus-toggle'), [['path', { d: 'M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3' }]], L('focus_stage', 'Focus stage') + ' (Z)');
    focusStageBtn.setAttribute('aria-pressed', 'false');
    focusStageBtn.setAttribute('data-awp-focus-toggle', '1');
    const fullscreen = decorateBtn(button(L('full_screen', 'Full screen'), async () => { try { if (doc.fullscreenElement) await doc.exitFullscreen(); else if (host.requestFullscreen) await host.requestFullscreen(); else setLabel(status, 'full_screen_unavailable', 'Full screen is unavailable in this browser.'); } catch (_) { setLabel(status, 'full_screen_unavailable', 'Full screen is unavailable in this browser.'); } }, headerActions), [['polyline', { points: '15 3 21 3 21 9' }], ['polyline', { points: '9 21 3 21 3 15' }], ['line', { x1: 21, y1: 3, x2: 14, y2: 10 }], ['line', { x1: 3, y1: 21, x2: 10, y2: 14 }]], L('full_screen', 'Full screen') + ' (F)');
    if (typeof hooks.openReadingSettings === 'function') { const reading = button('Aa', event => hooks.openReadingSettings(event.currentTarget), headerActions, 'awp-aa'); reading.setAttribute('aria-label', L('reading_settings', 'Reading settings')); reading.setAttribute('aria-haspopup', 'dialog'); }
    const toolsTray = make('div', null, 'awp-tools-tray');
    toolsTray.setAttribute('data-awp-tools-tray', '1');
    toolsTray.setAttribute('role', 'region');
    toolsTray.setAttribute('aria-label', L('classroom_tools_label', 'Classroom tools'));
    toolsTray.hidden = true;
    make('span', L('classroom_tools_btn', 'Tools'), 'awp-tools-tray-label', toolsTray);
    const pointerBtn = decorateBtn(button(L('pointer_tool', 'Pointer'), () => togglePointer(), toolsTray, 'awp-pointer-toggle'), [['circle', { cx: 12, cy: 12, r: 3 }], ['path', { d: 'M12 2v4M12 18v4M2 12h4M18 12h4' }]], L('pointer_tool', 'Pointer') + ' (P)');
    pointerBtn.setAttribute('aria-pressed', 'false');
    pointerBtn.setAttribute('data-awp-pointer-toggle', '1');
    const spotBtn = decorateBtn(button(L('spotlight_tool', 'Spotlight'), () => toggleSpotlight(), toolsTray, 'awp-spotlight-toggle'), [['circle', { cx: 12, cy: 12, r: 5 }], ['path', { d: 'M12 2v3M12 19v3M2 12h3M19 12h3' }]], L('spotlight_tool_hint', 'Spotlight focus circle') + ' (Shift+P; [ / ] resize)');
    spotBtn.setAttribute('aria-pressed', 'false');
    spotBtn.setAttribute('data-awp-spotlight-toggle', '1');
    const guideBtn = decorateBtn(button(L('reading_guide', 'Reading guide'), () => toggleReadingGuide(), toolsTray, 'awp-guide-toggle'), [['line', { x1: 3, y1: 7, x2: 21, y2: 7 }], ['rect', { x: 3, y: 10, width: 18, height: 4, rx: 1.5 }], ['line', { x1: 3, y1: 17, x2: 21, y2: 17 }]], L('reading_guide', 'Reading guide') + ' (U)');
    guideBtn.setAttribute('aria-pressed', 'false');
    guideBtn.setAttribute('data-awp-guide-toggle', '1');
    const vowelBtn = decorateBtn(button(L('vowel_spotlight', 'Vowels'), () => toggleVowelHighlight(), toolsTray, 'awp-vowel-toggle'), [['path', { d: 'M6 19 12 5l6 14' }], ['line', { x1: 8.5, y1: 14, x2: 15.5, y2: 14 }]], L('vowel_spotlight_hint', 'Highlight vowels') + ' (Y)');
    vowelBtn.setAttribute('aria-pressed', 'false');
    vowelBtn.setAttribute('data-awp-vowel-toggle', '1');
    const vowelMarksBtn = button(L('vowel_marks_on', 'Vowel marks: On'), () => toggleVowelMarks(), toolsTray, 'awp-vowel-marks-toggle');
    vowelMarksBtn.setAttribute('aria-pressed', 'true');
    vowelMarksBtn.setAttribute('data-awp-vowel-marks-toggle', '1');
    vowelMarksBtn.hidden = !packHasVowelMarks;
    const syllableBtn = decorateBtn(button(L('syllable_split_btn', 'Syllables'), () => toggleSyllables(), toolsTray, 'awp-syllable-toggle'), [['path', { d: 'M3 16c2.5 3 5.5 3 8 0' }], ['path', { d: 'M13 16c2.5 3 5.5 3 8 0' }], ['circle', { cx: 12, cy: 11, r: 1.4 }]], L('syllable_split_hint', 'Show syllable scoops & dots') + ' (Q)');
    syllableBtn.setAttribute('aria-pressed', 'false');
    syllableBtn.setAttribute('data-awp-syllable-toggle', '1');
    const morphemeBtn = decorateBtn(button(L('morpheme_parts_btn', 'Parts'), () => toggleMorphemes(), toolsTray, 'awp-morpheme-toggle'), [['rect', { x: 3, y: 7, width: 4.5, height: 10, rx: 1 }], ['rect', { x: 9.25, y: 5, width: 5.5, height: 14, rx: 1 }], ['rect', { x: 16.5, y: 7, width: 4.5, height: 10, rx: 1 }]], L('morpheme_parts_hint', 'Highlight prefix, base, and suffix parts') + ' (Shift+Q)');
    morphemeBtn.setAttribute('aria-pressed', 'false');
    morphemeBtn.setAttribute('data-awp-morpheme-toggle', '1');
    const heartBtn = decorateBtn(button(L('heart_words_btn', 'Hearts'), () => toggleHeartMode(), toolsTray, 'awp-heart-toggle'), [['path', { d: 'M12 20s-7-4.4-9-8.6C1.5 8.1 3.7 5 6.8 5c1.9 0 3.4 1.1 5.2 3 1.8-1.9 3.3-3 5.2-3 3.1 0 5.3 3.1 3.8 6.4C19 15.6 12 20 12 20z' }]], L('heart_words_hint', 'Mark tricky Heart Word letters by clicking them') + ' (Shift+H)');
    heartBtn.setAttribute('aria-pressed', 'false');
    heartBtn.setAttribute('data-awp-heart-toggle', '1');
    const elkoninBtn = decorateBtn(button(L('sound_boxes_btn', 'Boxes'), () => toggleElkoninBoxes(), toolsTray, 'awp-elkonin-toggle'), [['rect', { x: 3, y: 6, width: 5, height: 12, rx: 1 }], ['rect', { x: 9.5, y: 6, width: 5, height: 12, rx: 1 }], ['rect', { x: 16, y: 6, width: 5, height: 12, rx: 1 }]], L('sound_boxes_hint', 'Blank sound / letter boxes') + ' (E)');
    elkoninBtn.setAttribute('aria-pressed', 'false');
    elkoninBtn.setAttribute('data-awp-elkonin-toggle', '1');
    const diToggleBtn = decorateBtn(button(L('di_phase_btn', 'DI phase'), () => toggleDiRibbon(), toolsTray, 'awp-di-toggle'), [['circle', { cx: 6, cy: 12, r: 2.2 }], ['circle', { cx: 12, cy: 12, r: 2.2 }], ['circle', { cx: 18, cy: 12, r: 2.2 }]], L('di_phase_label', 'Direct Instruction phase') + ' (I / Shift+I)');
    diToggleBtn.setAttribute('aria-pressed', 'false');
    diToggleBtn.setAttribute('data-awp-di-toggle', '1');
    const thinkToggleBtn = decorateBtn(button(L('think_timer_btn', 'Think timer'), () => toggleThinkBar(), toolsTray, 'awp-think-toggle'), [['circle', { cx: 12, cy: 13, r: 8 }], ['path', { d: 'M12 9v4l2.5 2' }], ['path', { d: 'M9 2h6' }]], L('think_timer_btn', 'Think timer') + ' (W)');
    thinkToggleBtn.setAttribute('aria-pressed', 'false');
    thinkToggleBtn.setAttribute('data-awp-think-toggle', '1');
    const aspectBtn = decorateBtn(button('16:9', () => toggleWidescreen(), toolsTray, 'awp-aspect-toggle'), [['rect', { x: 2, y: 5, width: 20, height: 14, rx: 2 }]], L('widescreen_stage', 'Widescreen 16:9 stage') + ' (X)');
    aspectBtn.setAttribute('aria-pressed', 'false');
    aspectBtn.setAttribute('data-awp-aspect-toggle', '1');
    aspectBtn.setAttribute('aria-label', L('widescreen_stage', 'Widescreen 16:9 stage'));
    const shadeBtn = decorateBtn(button(L('reveal_shade_btn', 'Shade'), () => toggleShade(), toolsTray, 'awp-shade-toggle'), [['rect', { x: 3, y: 4, width: 18, height: 16, rx: 2 }], ['line', { x1: 3, y1: 12, x2: 21, y2: 12 }], ['path', { d: 'M12 15v3' }]], L('reveal_shade_hint', 'Draggable reveal shade curtain') + ' (O)');
    shadeBtn.setAttribute('aria-pressed', 'false');
    shadeBtn.setAttribute('data-awp-shade-toggle', '1');
    const randomCardBtn = decorateBtn(button(L('random_card_btn', 'Random'), () => jumpRandomCard(), toolsTray, 'awp-random-btn'), [['polyline', { points: '16 3 21 3 21 8' }], ['line', { x1: 4, y1: 20, x2: 21, y2: 3 }], ['polyline', { points: '21 16 21 21 16 21' }], ['line', { x1: 15, y1: 15, x2: 21, y2: 21 }]], L('random_card_hint', 'Jump to a random card') + ' (J)');
    randomCardBtn.setAttribute('data-awp-random-card', '1');
    randomCardBtn.hidden = sequence.length < 2;
    const clearToolsBtn = button(L('clear_tools_btn', 'Clear tools'), () => resetClassroomTools(), toolsTray, 'awp-tools-reset');
    clearToolsBtn.setAttribute('data-awp-tools-reset', '1');
    clearToolsBtn.title = L('clear_tools_hint', 'Turn off all active classroom overlays');
    clearToolsBtn.hidden = true;
    const meta = make('div', null, 'awp-meta');
    const progress = make('p', '', 'awp-progress', meta);
    const lessonClockBtn = button('0:00', ev => {
      if (ev && ev.shiftKey) { lessonElapsedSec = 0; lessonClockRunning = true; }
      else lessonClockRunning = !lessonClockRunning;
      syncLessonClock();
    }, meta, 'awp-lesson-clock');
    lessonClockBtn.setAttribute('data-awp-lesson-clock', '1');
    lessonClockBtn.setAttribute('aria-pressed', 'true');
    lessonClockBtn.setAttribute('aria-label', L('lesson_clock_label', 'Elapsed lesson clock'));
    lessonClockBtn.title = L('lesson_clock_hint', 'Elapsed lesson clock — click to pause/resume, Shift+click to reset');
    const appearancePanel = make('details', null, 'awp-appearance-panel', meta);
    make('summary', L('appearance', 'Card appearance'), '', appearancePanel);
    const appearanceFields = make('div', null, 'awp-appearance-controls', appearancePanel);
    let appearancePrefix = 'awp-player-appearance-'; while (doc.getElementById(appearancePrefix + 'cardFont')) appearancePrefix += 'x';
    const playerAppearance = appearanceControls(appearanceFields, options, setLabel, patch => {
      const prevTrans = options.cardTransition;
      const prevPace = options.cardTransitionPace;
      options = core.normalizeOptions({ ...options, ...patch }); styleCardSurface(stage, options, core);
      syncZoomButtons();
      if (patch && (Object.prototype.hasOwnProperty.call(patch, 'cardTransition') || Object.prototype.hasOwnProperty.call(patch, 'cardTransitionPace'))
        && options.cardTransition !== 'none'
        && (options.cardTransition !== prevTrans || options.cardTransitionPace !== prevPace || Object.prototype.hasOwnProperty.call(patch, 'cardTransition') || Object.prototype.hasOwnProperty.call(patch, 'cardTransitionPace'))) {
        playCardTransition('next');
      }
      if (typeof hooks.onAppearanceChange === 'function') hooks.onAppearanceChange(patch);
    }, appearancePrefix, uiLanguage, core);
    const translationSettings = translationControls(appearancePanel, core, hooks.uiLanguage || labels.__uiLanguage || 'English', setLabel, translationLanguages => {
      options = core.normalizeOptions({ ...options, translationLanguages });
      if (current() && !finished) renderCard();
      if (typeof hooks.onAppearanceChange === 'function') hooks.onAppearanceChange({ translationLanguages });
    });
    translationSettings.update(pack.items, options);
    const omitted = options.includeAudio ? (hooks.audioIssues || core.audioIssueCounts(pack)).staleLanguage : 0;
    if (omitted) { const warning = make('p', L(omitted === 1 ? 'audio_language_omitted_one' : 'audio_language_omitted', omitted === 1 ? '{count} saved recording uses a different language and is not played. Prepare replacement audio in Present & Export.' : '{count} saved recordings use a different language and are not played. Prepare replacement audio in Present & Export.', { count: omitted }), 'awp-note awp-audio-warning'); warning.setAttribute('role', 'status'); }
    if (hooks.allowWebPictures === false && options.includePictures && pack.items.some(item => /^https:/i.test(item.picture?.src || ''))) {
      make('p', L('set_linked_pictures', 'This offline file shows descriptions and credits instead of linked pictures.'), 'awp-note');
    }
    const diRibbon = make('div', null, 'awp-di-ribbon');
    diRibbon.setAttribute('data-awp-di-ribbon', '1');
    diRibbon.setAttribute('role', 'region');
    diRibbon.setAttribute('aria-label', L('di_phase_label', 'Direct Instruction phase'));
    diRibbon.hidden = true;
    const diPhaseGroup = make('div', null, 'awp-di-phases', diRibbon);
    diPhaseGroup.setAttribute('role', 'group');
    diPhaseGroup.setAttribute('aria-label', L('di_phase_label', 'Direct Instruction phase'));
    const DI_PHASES = [
      ['ido', 'di_phase_ido', '1. I Do', 'di_cue_ido', 'Model the word or sounds clearly while students watch & listen.'],
      ['wedo', 'di_phase_wedo', '2. We Do', 'di_cue_wedo', 'Read, blend, or discuss together in unison.'],
      ['youdo', 'di_phase_youdo', '3. You Do', 'di_cue_youdo', 'Students respond independently — pause & confirm.'],
    ];
    const diPhaseButtons = DI_PHASES.map(([id, key, fallback]) => {
      const btn = button(L(key, fallback), () => setDiPhase(id), diPhaseGroup, 'awp-di-phase-btn');
      btn.setAttribute('data-awp-di-phase', id);
      btn.setAttribute('aria-pressed', String(id === diPhase));
      return btn;
    });
    const diCueText = make('p', L('di_cue_ido', 'Model the word or sounds clearly while students watch & listen.'), 'awp-di-cue-text', diRibbon);
    const diCueGroup = make('div', null, 'awp-di-cues', diRibbon);
    diCueGroup.setAttribute('data-awp-cue-group', '1');
    diCueGroup.setAttribute('role', 'group');
    diCueGroup.setAttribute('aria-label', L('response_routine_label', 'Response routine'));
    const RESPONSE_CUES = [
      ['choral', 'Choral', 'Everyone responds together on signal.'],
      ['partner', 'Partner', 'Turn and share with your partner.'],
      ['silent', 'Silent', 'Show a silent signal (thumbs or fingers).'],
      ['coldcall', 'Cold Call', 'Think first — be ready to share if called.'],
    ];
    const diCueButtons = RESPONSE_CUES.map(([id, lbl, hint]) => {
      const btn = button(lbl, () => setResponseCue(id), diCueGroup, 'awp-di-cue-btn');
      btn.setAttribute('data-awp-cue', id);
      btn.setAttribute('aria-pressed', String(id === responseCue));
      btn.title = hint;
      return btn;
    });
    const choralSignalBtn = button(L('choral_signal_btn', '3-2-1 Signal'), () => startChoralSignal(), diCueGroup, 'awp-di-cue-btn');
    choralSignalBtn.setAttribute('data-awp-signal-btn', '1');
    choralSignalBtn.title = L('choral_signal_hint', 'Run a 3-2-1 visual choral response countdown on stage') + ' (Shift+S)';
    const COLD_CALL_SIZES = [12, 18, 24, 30];
    let coldCallSizeIdx = 2;
    let coldCallBag = [];
    const coldCallPickBtn = button(L('cold_call_pick_btn', 'Pick #'), ev => {
      if (ev && ev.shiftKey) cycleColdCallSize();
      else pickColdCallSeat();
    }, diCueGroup, 'awp-di-cue-btn');
    coldCallPickBtn.setAttribute('data-awp-coldcall-btn', '1');
    coldCallPickBtn.setAttribute('data-awp-coldcall-size', String(COLD_CALL_SIZES[coldCallSizeIdx]));
    coldCallPickBtn.title = L('cold_call_pick_hint', 'Fair no-repeat seat number picker (Shift+N; Shift+click to change class size 12/18/24/30)');
    const thinkBar = make('div', null, 'awp-think-bar');
    thinkBar.setAttribute('data-awp-think-bar', '1');
    thinkBar.setAttribute('role', 'region');
    thinkBar.setAttribute('aria-label', L('think_timer_label', 'Think and talk timer'));
    thinkBar.hidden = true;
    const thinkPresetsGroup = make('div', null, 'awp-think-presets', thinkBar);
    make('span', L('think_timer_label', 'Think / Talk timer'), 'awp-think-label', thinkPresetsGroup);
    const thinkPresetButtons = [[5, '5s Think'], [15, '15s Pair'], [30, '30s Talk'], [60, '1m Read']].map(([secs, lbl]) => {
      const b = button(lbl, () => startThinkTimer(secs), thinkPresetsGroup, 'awp-think-preset');
      b.setAttribute('data-awp-think-preset', String(secs));
      b.setAttribute('aria-pressed', 'false');
      return b;
    });
    const thinkActionsGroup = make('div', null, 'awp-think-presets', thinkBar);
    const thinkAddBtn = button('+10s', () => extendThinkTimer(10), thinkActionsGroup, 'awp-think-add');
    thinkAddBtn.setAttribute('data-awp-think-add', '10');
    thinkAddBtn.title = L('think_add_10s_hint', 'Add 10 seconds to the Think timer');
    const thinkPauseBtn = button(L('pause_timer', 'Pause timer'), () => toggleThinkPause(), thinkActionsGroup, 'awp-think-pause');
    thinkPauseBtn.setAttribute('data-awp-think-pause', '1');
    thinkPauseBtn.disabled = true;
    const thinkResetBtn = button(L('common.reset', 'Reset'), () => clearThinkTimer(), thinkActionsGroup, 'awp-think-reset');
    thinkResetBtn.setAttribute('data-awp-think-reset', '1');
    thinkResetBtn.disabled = true;
    const thinkChimeBtn = button(L('think_chime_on', 'Chime: On'), () => {
      thinkChimeOn = !thinkChimeOn;
      thinkChimeBtn.setAttribute('aria-pressed', String(thinkChimeOn));
      thinkChimeBtn.textContent = thinkChimeOn ? L('think_chime_on', 'Chime: On') : L('think_chime_off', 'Chime: Off');
    }, thinkActionsGroup, 'awp-think-chime');
    thinkChimeBtn.setAttribute('data-awp-think-chime', '1');
    thinkChimeBtn.setAttribute('aria-pressed', 'true');
    thinkChimeBtn.title = 'Play soft chime when timer finishes';
    const stage = make('div', null, 'awp-stage');
    stage.tabIndex = 0; stage.setAttribute('role', 'region');
    stage.setAttribute('aria-label', L('practice_card', 'Practice card'));
    const stageCuePill = make('div', '', 'awp-stage-cue-pill', stage);
    stageCuePill.setAttribute('data-awp-cue-pill', '1');
    stageCuePill.setAttribute('aria-hidden', 'true');
    stageCuePill.hidden = true;
    const card = make('div', null, 'awp-card', stage);
    const stageEdgePrev = doc.createElement('button');
    stageEdgePrev.type = 'button';
    stageEdgePrev.tabIndex = -1;
    stageEdgePrev.className = 'awp-stage-edge-btn awp-stage-edge-prev';
    stageEdgePrev.setAttribute('data-awp-edge-nav', 'prev');
    stageEdgePrev.setAttribute('aria-label', L('prev_slide_edge', 'Previous slide'));
    stageEdgePrev.appendChild(buildSvgIcon(20, 2.4, [['polyline', { points: '15 18 9 12 15 6' }]]));
    stageEdgePrev.addEventListener('click', event => { event.stopPropagation(); move(-1); });
    const stageEdgeNext = doc.createElement('button');
    stageEdgeNext.type = 'button';
    stageEdgeNext.tabIndex = -1;
    stageEdgeNext.className = 'awp-stage-edge-btn awp-stage-edge-next';
    stageEdgeNext.setAttribute('data-awp-edge-nav', 'next');
    stageEdgeNext.setAttribute('aria-label', L('next_slide_edge', 'Next slide'));
    stageEdgeNext.appendChild(buildSvgIcon(20, 2.4, [['polyline', { points: '9 18 15 12 9 6' }]]));
    stageEdgeNext.addEventListener('click', event => { event.stopPropagation(); move(1); });
    stage.append(stageEdgePrev, stageEdgeNext);
    const blankCurtain = make('div', null, 'awp-blank-curtain', stage);
    blankCurtain.setAttribute('data-awp-blank-curtain', '1');
    blankCurtain.setAttribute('role', 'status');
    blankCurtain.hidden = true;
    const blankBadge = make('span', '\u23f8', 'awp-blank-curtain-badge', blankCurtain);
    blankBadge.setAttribute('aria-hidden', 'true');
    make('p', L('screen_paused_title', 'Screen paused'), 'awp-blank-curtain-title', blankCurtain);
    make('p', L('screen_paused_sub', 'Eyes up \u2014 listen to your teacher. Press . or Esc to resume.'), 'awp-blank-curtain-sub', blankCurtain);
    const blankResumeBtn = button(L('resume_screen', 'Resume screen'), () => toggleBlankScreen(false), blankCurtain, 'awp-blank-resume');
    blankResumeBtn.setAttribute('data-awp-blank-resume', '1');
    const overviewPanel = make('div', null, 'awp-overview-panel', stage);
    overviewPanel.setAttribute('data-awp-overview', '1');
    overviewPanel.setAttribute('role', 'region');
    overviewPanel.setAttribute('aria-label', L('all_slides', 'Slides'));
    overviewPanel.hidden = true;
    const shortcutsPanel = make('div', null, 'awp-shortcuts-panel', stage);
    shortcutsPanel.setAttribute('data-awp-shortcuts-panel', '1');
    shortcutsPanel.setAttribute('role', 'region');
    shortcutsPanel.setAttribute('aria-label', L('keyboard_shortcuts', 'Keyboard shortcuts'));
    shortcutsPanel.hidden = true;
    const lightboxPanel = make('div', null, 'awp-lightbox', stage);
    lightboxPanel.setAttribute('data-awp-lightbox', '1');
    lightboxPanel.setAttribute('role', 'region');
    lightboxPanel.setAttribute('aria-label', L('picture_zoom_label', 'Enlarged picture'));
    lightboxPanel.hidden = true;
    lightboxPanel.addEventListener('click', event => { if (event.target === lightboxPanel) closeLightbox(); });
    const boardPanel = make('div', null, 'awp-board-panel', stage);
    boardPanel.setAttribute('data-awp-board', '1');
    boardPanel.setAttribute('role', 'region');
    boardPanel.setAttribute('aria-label', L('whiteboard_hint', 'Whiteboard scratchpad'));
    boardPanel.hidden = true;
    const SVG_NS = 'http://www.w3.org/2000/svg';
    const BOARD_WIDTHS = [[2.5, 'S', 'Thin'], [4, 'M', 'Medium'], [7, 'L', 'Bold']];
    const BOARD_STAMPS = [['\u2665', '#dc2626', 'Heart'], ['\u2713', '#15803d', 'Check'], ['\u2605', '#d97706', 'Star']];
    let boardTool = 'pen', boardColor = '#1e3a8a', boardWidthIdx = 1, boardWidth = BOARD_WIDTHS[1][0], boardStampIdx = 0, boardBg = 'dots', boardDrawing = null, boardPerSlide = false, activeBoardSlotKey = '__shared__';
    const boardStrokes = [], boardRedoStack = [], boardSlideStates = new Map();
    const boardBar = make('div', null, 'awp-board-bar', boardPanel);
    const boardToolsGroup = make('div', null, 'awp-board-group', boardBar);
    const BOARD_TOOLS = [['pen', 'Pen'], ['highlighter', 'Highlight'], ['line', 'Line'], ['arrow', 'Arrow'], ['rect', 'Box'], ['ellipse', 'Circle'], ['text', 'Text'], ['erase', 'Erase'], ['stamp', 'Stamp \u2665']];
    const boardToolBtns = BOARD_TOOLS.map(([id, lbl], idx) => {
      const b = button(lbl, () => {
        if (id === 'stamp' && boardTool === 'stamp') boardStampIdx = (boardStampIdx + 1) % BOARD_STAMPS.length;
        setBoardTool(id);
      }, boardToolsGroup);
      b.setAttribute('data-awp-board-tool', id);
      b.setAttribute('aria-pressed', String(id === boardTool));
      if (id === 'stamp') b.setAttribute('data-awp-board-stamp-kind', BOARD_STAMPS[0][2]);
      b.title = lbl + ' (' + (idx + 1) + ')';
      return b;
    });
    const boardColorsGroup = make('div', null, 'awp-board-group', boardBar);
    const BOARD_COLORS = [['#1e3a8a', 'Blue'], ['#dc2626', 'Red'], ['#15803d', 'Green'], ['#d97706', 'Amber'], ['#111827', 'Black']];
    const boardColorBtns = BOARD_COLORS.map(([hex, name]) => {
      const b = button('', () => setBoardColor(hex), boardColorsGroup, 'awp-board-swatch');
      b.setAttribute('data-awp-board-color', hex);
      b.setAttribute('aria-label', name);
      b.setAttribute('aria-pressed', String(hex === boardColor));
      const dot = doc.createElement('span');
      dot.className = 'awp-board-swatch-dot';
      dot.style.background = hex;
      b.appendChild(dot);
      return b;
    });
    const boardSizeBtn = button(BOARD_WIDTHS[boardWidthIdx][1], () => cycleBoardWidth(), boardColorsGroup);
    boardSizeBtn.setAttribute('data-awp-board-size', '1');
    boardSizeBtn.setAttribute('data-awp-board-width', String(boardWidth));
    boardSizeBtn.setAttribute('aria-label', 'Pen size: ' + BOARD_WIDTHS[boardWidthIdx][2]);
    boardSizeBtn.title = 'Cycle stroke size (S)';
    const boardBgGroup = make('div', null, 'awp-board-group', boardBar);
    const BOARD_BGS = [['blank', 'Blank'], ['dots', 'Dots'], ['lines', 'Lines'], ['frayer', 'Frayer 4'], ['phonemes', 'Sound Boxes'], ['morphemes', 'Word Parts'], ['tchart', 'T-Chart'], ['venn', 'Venn 2'], ['sequence', 'Sequence 4']];
    const boardBgBtns = BOARD_BGS.map(([id, lbl]) => {
      const b = button(lbl, () => setBoardBg(id), boardBgGroup);
      b.setAttribute('data-awp-board-bg-btn', id);
      b.setAttribute('aria-pressed', String(id === boardBg));
      return b;
    });
    const boardActsGroup = make('div', null, 'awp-board-group', boardBar);
    const boardScopeBtn = button(L('board_scope_shared', 'Shared'), () => toggleBoardScope(), boardActsGroup);
    boardScopeBtn.setAttribute('data-awp-board-scope', '1');
    boardScopeBtn.setAttribute('aria-pressed', 'false');
    boardScopeBtn.title = 'Switch between one shared whiteboard and an independent whiteboard per slide';
    const boardStampBtn = button(L('board_stamp_word', 'Stamp word'), () => stampWordOnBoard(), boardActsGroup);
    boardStampBtn.setAttribute('data-awp-board-stamp', '1');
    boardStampBtn.title = 'Place current slide word onto the active template (spoiler-safe)';
    const boardUndoBtn = button(L('board_undo', 'Undo'), () => undoBoard(), boardActsGroup);
    boardUndoBtn.setAttribute('data-awp-board-undo', '1');
    boardUndoBtn.title = 'Undo (Ctrl+Z)';
    boardUndoBtn.disabled = true;
    const boardRedoBtn = button(L('board_redo', 'Redo'), () => redoBoard(), boardActsGroup);
    boardRedoBtn.setAttribute('data-awp-board-redo', '1');
    boardRedoBtn.title = 'Redo (Ctrl+Y)';
    boardRedoBtn.disabled = true;
    const boardClearBtn = button(L('board_clear', 'Clear'), () => clearBoard(), boardActsGroup);
    boardClearBtn.setAttribute('data-awp-board-clear', '1');
    boardClearBtn.title = 'Clear strokes (press Ctrl+Y or Redo to restore)';
    boardClearBtn.disabled = true;
    const boardSaveBtn = button(L('board_save_svg', 'Save SVG'), () => saveBoardSvg(), boardActsGroup);
    boardSaveBtn.setAttribute('data-awp-board-save', '1');
    boardSaveBtn.title = 'Download whiteboard snapshot as SVG';
    const boardSavePngBtn = button(L('board_save_png', 'Save PNG'), () => saveBoardPng(), boardActsGroup);
    boardSavePngBtn.setAttribute('data-awp-board-save-png', '1');
    boardSavePngBtn.title = 'Download whiteboard snapshot as PNG image';
    const boardCloseBtn = button(L('close_slides', 'Close'), () => { toggleWhiteboard(false); if (boardBtn && boardBtn.focus) boardBtn.focus(); }, boardActsGroup);
    boardCloseBtn.setAttribute('data-awp-board-close', '1');
    const boardWrap = make('div', null, 'awp-board-canvas-wrap', boardPanel);
    boardWrap.setAttribute('data-awp-board-bg', boardBg);
    const boardSvg = doc.createElementNS(SVG_NS, 'svg');
    boardSvg.setAttribute('class', 'awp-board-svg');
    boardSvg.setAttribute('viewBox', '0 0 1000 560');
    boardSvg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    boardSvg.setAttribute('data-awp-board-tool', boardTool);
    boardSvg.setAttribute('aria-label', L('whiteboard_hint', 'Whiteboard scratchpad'));
    const svgLayerEl = (layer, tag, attrs, txt) => {
      const el = doc.createElementNS(SVG_NS, tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
      if (txt) el.textContent = txt;
      layer.appendChild(el);
    };
    const boardFrayerLayer = doc.createElementNS(SVG_NS, 'g');
    boardFrayerLayer.setAttribute('data-awp-board-frayer', '1');
    boardFrayerLayer.style.display = 'none';
    svgLayerEl(boardFrayerLayer, 'line', { x1: 500, y1: 0, x2: 500, y2: 560, stroke: '#94a3b8', 'stroke-width': 2.5, 'stroke-dasharray': '8 6' });
    svgLayerEl(boardFrayerLayer, 'line', { x1: 0, y1: 280, x2: 1000, y2: 280, stroke: '#94a3b8', 'stroke-width': 2.5, 'stroke-dasharray': '8 6' });
    svgLayerEl(boardFrayerLayer, 'ellipse', { cx: 500, cy: 280, rx: 115, ry: 46, fill: '#f8fafc', stroke: '#294fc3', 'stroke-width': 3 });
    svgLayerEl(boardFrayerLayer, 'text', { x: 24, y: 34, fill: '#64748b', 'font-size': 20, 'font-weight': 700 }, 'Definition');
    svgLayerEl(boardFrayerLayer, 'text', { x: 524, y: 34, fill: '#64748b', 'font-size': 20, 'font-weight': 700 }, 'Example');
    svgLayerEl(boardFrayerLayer, 'text', { x: 24, y: 314, fill: '#64748b', 'font-size': 20, 'font-weight': 700 }, 'Non-Example');
    svgLayerEl(boardFrayerLayer, 'text', { x: 636, y: 314, fill: '#64748b', 'font-size': 20, 'font-weight': 700 }, 'Sketch / Clue');
    const boardPhonemesLayer = doc.createElementNS(SVG_NS, 'g');
    boardPhonemesLayer.setAttribute('data-awp-board-phonemes', '1');
    boardPhonemesLayer.style.display = 'none';
    svgLayerEl(boardPhonemesLayer, 'text', { x: 40, y: 38, fill: '#64748b', 'font-size': 20, 'font-weight': 700 }, 'Sound Boxes (Elkonin)');
    for (let bi = 0; bi < 6; bi++) {
      const bx = 40 + bi * 156;
      svgLayerEl(boardPhonemesLayer, 'rect', { x: bx, y: 58, width: 140, height: 156, rx: 12, fill: 'rgba(41, 79, 195, 0.04)', stroke: '#294fc3', 'stroke-width': 3 });
      svgLayerEl(boardPhonemesLayer, 'circle', { cx: bx + 70, cy: 242, r: 9, fill: 'none', stroke: '#94a3b8', 'stroke-width': 2.5 });
    }
    svgLayerEl(boardPhonemesLayer, 'line', { x1: 30, y1: 286, x2: 970, y2: 286, stroke: '#94a3b8', 'stroke-width': 2, 'stroke-dasharray': '8 6' });
    svgLayerEl(boardPhonemesLayer, 'text', { x: 40, y: 324, fill: '#64748b', 'font-size': 20, 'font-weight': 700 }, 'Syllables / Word');
    svgLayerEl(boardPhonemesLayer, 'line', { x1: 40, y1: 376, x2: 960, y2: 376, stroke: '#93c5fd', 'stroke-width': 2, 'stroke-dasharray': '8 6' });
    svgLayerEl(boardPhonemesLayer, 'line', { x1: 40, y1: 422, x2: 960, y2: 422, stroke: '#64748b', 'stroke-width': 2.5 });
    svgLayerEl(boardPhonemesLayer, 'line', { x1: 40, y1: 476, x2: 960, y2: 476, stroke: '#93c5fd', 'stroke-width': 2, 'stroke-dasharray': '8 6' });
    svgLayerEl(boardPhonemesLayer, 'line', { x1: 40, y1: 522, x2: 960, y2: 522, stroke: '#64748b', 'stroke-width': 2.5 });
    const boardMorphemesLayer = doc.createElementNS(SVG_NS, 'g');
    boardMorphemesLayer.setAttribute('data-awp-board-morphemes', '1');
    boardMorphemesLayer.style.display = 'none';
    svgLayerEl(boardMorphemesLayer, 'text', { x: 40, y: 38, fill: '#64748b', 'font-size': 20, 'font-weight': 700 }, 'Word Parts (Morphology)');
    svgLayerEl(boardMorphemesLayer, 'rect', { x: 36, y: 58, width: 268, height: 214, rx: 12, fill: 'rgba(41, 79, 195, 0.04)', stroke: '#94a3b8', 'stroke-width': 2.5 });
    svgLayerEl(boardMorphemesLayer, 'rect', { x: 326, y: 58, width: 348, height: 214, rx: 12, fill: 'rgba(41, 79, 195, 0.07)', stroke: '#294fc3', 'stroke-width': 3 });
    svgLayerEl(boardMorphemesLayer, 'rect', { x: 696, y: 58, width: 268, height: 214, rx: 12, fill: 'rgba(41, 79, 195, 0.04)', stroke: '#94a3b8', 'stroke-width': 2.5 });
    svgLayerEl(boardMorphemesLayer, 'text', { x: 170, y: 92, 'text-anchor': 'middle', fill: '#64748b', 'font-size': 20, 'font-weight': 700 }, 'Prefix');
    svgLayerEl(boardMorphemesLayer, 'text', { x: 500, y: 92, 'text-anchor': 'middle', fill: '#294fc3', 'font-size': 20, 'font-weight': 800 }, 'Root / Base');
    svgLayerEl(boardMorphemesLayer, 'text', { x: 830, y: 92, 'text-anchor': 'middle', fill: '#64748b', 'font-size': 20, 'font-weight': 700 }, 'Suffix');
    svgLayerEl(boardMorphemesLayer, 'text', { x: 315, y: 186, 'text-anchor': 'middle', fill: '#94a3b8', 'font-size': 26, 'font-weight': 800 }, '+');
    svgLayerEl(boardMorphemesLayer, 'text', { x: 685, y: 186, 'text-anchor': 'middle', fill: '#94a3b8', 'font-size': 26, 'font-weight': 800 }, '+');
    svgLayerEl(boardMorphemesLayer, 'line', { x1: 30, y1: 298, x2: 970, y2: 298, stroke: '#94a3b8', 'stroke-width': 2, 'stroke-dasharray': '8 6' });
    svgLayerEl(boardMorphemesLayer, 'text', { x: 40, y: 334, fill: '#64748b', 'font-size': 20, 'font-weight': 700 }, 'Meaning / New Word');
    svgLayerEl(boardMorphemesLayer, 'line', { x1: 40, y1: 382, x2: 960, y2: 382, stroke: '#93c5fd', 'stroke-width': 2, 'stroke-dasharray': '8 6' });
    svgLayerEl(boardMorphemesLayer, 'line', { x1: 40, y1: 426, x2: 960, y2: 426, stroke: '#64748b', 'stroke-width': 2.5 });
    svgLayerEl(boardMorphemesLayer, 'line', { x1: 40, y1: 478, x2: 960, y2: 478, stroke: '#93c5fd', 'stroke-width': 2, 'stroke-dasharray': '8 6' });
    svgLayerEl(boardMorphemesLayer, 'line', { x1: 40, y1: 522, x2: 960, y2: 522, stroke: '#64748b', 'stroke-width': 2.5 });
    const boardTchartLayer = doc.createElementNS(SVG_NS, 'g');
    boardTchartLayer.setAttribute('data-awp-board-tchart', '1');
    boardTchartLayer.style.display = 'none';
    svgLayerEl(boardTchartLayer, 'line', { x1: 30, y1: 96, x2: 970, y2: 96, stroke: '#294fc3', 'stroke-width': 3.5 });
    svgLayerEl(boardTchartLayer, 'line', { x1: 500, y1: 96, x2: 500, y2: 540, stroke: '#294fc3', 'stroke-width': 3.5 });
    svgLayerEl(boardTchartLayer, 'text', { x: 250, y: 78, 'text-anchor': 'middle', fill: '#64748b', 'font-size': 22, 'font-weight': 800 }, 'Column A');
    svgLayerEl(boardTchartLayer, 'text', { x: 750, y: 78, 'text-anchor': 'middle', fill: '#64748b', 'font-size': 22, 'font-weight': 800 }, 'Column B');
    [182, 268, 354, 440, 526].forEach(ry => {
      svgLayerEl(boardTchartLayer, 'line', { x1: 40, y1: ry, x2: 480, y2: ry, stroke: '#cbd5e1', 'stroke-width': 1.5, 'stroke-dasharray': '6 6' });
      svgLayerEl(boardTchartLayer, 'line', { x1: 520, y1: ry, x2: 960, y2: ry, stroke: '#cbd5e1', 'stroke-width': 1.5, 'stroke-dasharray': '6 6' });
    });
    const boardVennLayer = doc.createElementNS(SVG_NS, 'g');
    boardVennLayer.setAttribute('data-awp-board-venn', '1');
    boardVennLayer.style.display = 'none';
    svgLayerEl(boardVennLayer, 'circle', { cx: 365, cy: 302, r: 212, fill: 'rgba(41, 79, 195, 0.06)', stroke: '#294fc3', 'stroke-width': 3 });
    svgLayerEl(boardVennLayer, 'circle', { cx: 635, cy: 302, r: 212, fill: 'rgba(13, 148, 136, 0.06)', stroke: '#0d9488', 'stroke-width': 3 });
    svgLayerEl(boardVennLayer, 'text', { x: 270, y: 68, 'text-anchor': 'middle', fill: '#294fc3', 'font-size': 22, 'font-weight': 800 }, 'Topic A');
    svgLayerEl(boardVennLayer, 'text', { x: 500, y: 128, 'text-anchor': 'middle', fill: '#64748b', 'font-size': 20, 'font-weight': 800 }, 'Both');
    svgLayerEl(boardVennLayer, 'text', { x: 730, y: 68, 'text-anchor': 'middle', fill: '#0d9488', 'font-size': 22, 'font-weight': 800 }, 'Topic B');
    const boardSequenceLayer = doc.createElementNS(SVG_NS, 'g');
    boardSequenceLayer.setAttribute('data-awp-board-sequence', '1');
    boardSequenceLayer.style.display = 'none';
    ['1. First', '2. Next', '3. Then', '4. Last'].forEach((lbl, idx) => {
      const bx = 24 + idx * 244;
      svgLayerEl(boardSequenceLayer, 'rect', { x: bx, y: 66, width: 220, height: 282, rx: 12, fill: 'rgba(41, 79, 195, 0.04)', stroke: '#294fc3', 'stroke-width': 2.5 });
      svgLayerEl(boardSequenceLayer, 'text', { x: bx + 110, y: 98, 'text-anchor': 'middle', fill: '#294fc3', 'font-size': 20, 'font-weight': 800 }, lbl);
      svgLayerEl(boardSequenceLayer, 'line', { x1: bx + 14, y1: 112, x2: bx + 206, y2: 112, stroke: '#cbd5e1', 'stroke-width': 1.5 });
      if (idx < 3) svgLayerEl(boardSequenceLayer, 'text', { x: bx + 232, y: 214, 'text-anchor': 'middle', fill: '#64748b', 'font-size': 26, 'font-weight': 800 }, '\u2192');
    });
    svgLayerEl(boardSequenceLayer, 'line', { x1: 24, y1: 376, x2: 976, y2: 376, stroke: '#94a3b8', 'stroke-width': 2, 'stroke-dasharray': '8 6' });
    svgLayerEl(boardSequenceLayer, 'text', { x: 32, y: 410, fill: '#64748b', 'font-size': 20, 'font-weight': 700 }, 'Main Idea / Summary');
    svgLayerEl(boardSequenceLayer, 'line', { x1: 32, y1: 458, x2: 968, y2: 458, stroke: '#93c5fd', 'stroke-width': 2, 'stroke-dasharray': '8 6' });
    svgLayerEl(boardSequenceLayer, 'line', { x1: 32, y1: 488, x2: 968, y2: 488, stroke: '#64748b', 'stroke-width': 2.5 });
    svgLayerEl(boardSequenceLayer, 'line', { x1: 32, y1: 518, x2: 968, y2: 518, stroke: '#93c5fd', 'stroke-width': 2, 'stroke-dasharray': '8 6' });
    svgLayerEl(boardSequenceLayer, 'line', { x1: 32, y1: 544, x2: 968, y2: 544, stroke: '#64748b', 'stroke-width': 2.5 });
    const boardInkLayer = doc.createElementNS(SVG_NS, 'g');
    boardInkLayer.setAttribute('data-awp-board-ink', '1');
    boardSvg.append(boardFrayerLayer, boardPhonemesLayer, boardMorphemesLayer, boardTchartLayer, boardVennLayer, boardSequenceLayer, boardInkLayer);
    boardWrap.appendChild(boardSvg);
    function serializeSvgChildren(node) {
      if (!node) return '';
      if (typeof win.XMLSerializer === 'function') {
        const ser = new win.XMLSerializer();
        return Array.from(node.children || []).map(ch => ser.serializeToString(ch)).join('');
      }
      return node.innerHTML || '';
    }
    function canStampCurrentWord() {
      const item = current();
      if (!item || !item.word || finished) return false;
      if (options.mode === 'spelling' && !revealed) return false;
      if (options.mode === 'sentence' && !revealed) return false;
      if (meaningFirst() && !revealed) return false;
      return true;
    }
    function syncBoardActions() {
      const hasInk = boardStrokes.length > 0;
      boardUndoBtn.disabled = !hasInk;
      boardRedoBtn.disabled = boardRedoStack.length === 0;
      boardClearBtn.disabled = !hasInk;
      const canSave = hasInk || boardBg !== 'blank';
      boardSaveBtn.disabled = !canSave;
      boardSavePngBtn.disabled = !canSave;
      boardStampBtn.disabled = !canStampCurrentWord();
      boardSvg.dataset.awpStrokeCount = String(boardStrokes.length);
    }
    function currentBoardSlotKey() {
      if (!boardPerSlide) return '__shared__';
      const item = current();
      return 'slide:' + (item && item.id != null ? item.id : index);
    }
    function syncBoardScopeLabel() {
      boardScopeBtn.setAttribute('aria-pressed', String(boardPerSlide));
      boardScopeBtn.textContent = boardPerSlide
        ? (L('board_scope_slide', 'Slide') + ' ' + (index + 1) + '/' + Math.max(1, sequence.length))
        : L('board_scope_shared', 'Shared');
      boardPanel.dataset.awpBoardScope = boardPerSlide ? 'slide' : 'shared';
    }
    function switchBoardSlot(nextKey) {
      if (nextKey === activeBoardSlotKey) { syncBoardScopeLabel(); return; }
      boardSlideStates.set(activeBoardSlotKey, {
        strokes: boardStrokes.slice(),
        redo: boardRedoStack.slice(),
        bg: boardBg,
      });
      while (boardStrokes.length) {
        const el = boardStrokes.pop();
        if (el && el.parentNode) el.parentNode.removeChild(el);
      }
      boardRedoStack.length = 0;
      activeBoardSlotKey = nextKey;
      const saved = boardSlideStates.get(nextKey);
      if (saved) {
        saved.strokes.forEach(el => { boardInkLayer.appendChild(el); boardStrokes.push(el); });
        saved.redo.forEach(el => boardRedoStack.push(el));
        setBoardBg(saved.bg || 'dots');
      } else {
        syncBoardActions();
      }
      syncBoardScopeLabel();
    }
    function toggleBoardScope(force) {
      boardPerSlide = typeof force === 'boolean' ? force : !boardPerSlide;
      switchBoardSlot(currentBoardSlotKey());
      status.textContent = boardPerSlide
        ? L('board_scope_slide_on', 'Per-slide whiteboard on — each card keeps its own sketch.')
        : L('board_scope_shared_on', 'Shared whiteboard on.');
    }
    function splitMorphemes(word) {
      const clean = String(word || '').trim();
      const lower = clean.toLowerCase();
      if (!/^[a-z]{4,}$/.test(lower)) return { prefix: '', base: clean, suffix: '' };
      const prefixes = ['under', 'inter', 'trans', 'super', 'over', 'anti', 'auto', 'fore', 'pre', 'dis', 'mis', 'non', 'sub', 'out', 'tri', 'un', 're', 'de', 'bi', 'im', 'in'];
      const suffixes = ['tion', 'sion', 'ment', 'ness', 'less', 'able', 'ible', 'ful', 'ing', 'est', 'ous', 'ive', 'ish', 'ize', 'ity', 'ist', 'ed', 'er', 'ly', 'al'];
      let prefix = '', suffix = '', start = 0, end = clean.length;
      for (const p of prefixes) {
        if (lower.startsWith(p) && (end - p.length) >= 3) { prefix = clean.slice(0, p.length); start = p.length; break; }
      }
      const remLower = lower.slice(start);
      for (const s of suffixes) {
        if (remLower.endsWith(s) && (remLower.length - s.length) >= 3) { suffix = clean.slice(end - s.length, end); end -= s.length; break; }
      }
      return { prefix, base: clean.slice(start, end), suffix };
    }
    function stampWordOnBoard() {
      if (!canStampCurrentWord()) return;
      const item = current();
      const wordText = String(item.word || '').trim();
      if (!wordText) return;
      for (let si = boardStrokes.length - 1; si >= 0; si--) {
        const old = boardStrokes[si];
        if (old && old.getAttribute && old.getAttribute('data-awp-board-stamp-el') === '1') {
          boardStrokes.splice(si, 1);
          if (old.parentNode) old.parentNode.removeChild(old);
        }
      }
      const g = doc.createElementNS(SVG_NS, 'g');
      g.setAttribute('data-awp-board-stroke', '1');
      g.setAttribute('data-awp-board-stamp-el', '1');
      if (boardBg === 'frayer') {
        const t = doc.createElementNS(SVG_NS, 'text');
        t.setAttribute('x', '500');
        t.setAttribute('y', '291');
        t.setAttribute('text-anchor', 'middle');
        t.setAttribute('fill', boardColor);
        t.setAttribute('font-size', wordText.length > 10 ? '26' : '34');
        t.setAttribute('font-weight', '800');
        t.textContent = wordText;
        g.appendChild(t);
      } else if (boardBg === 'phonemes') {
        const parts = (item.phonemes && item.phonemes.length)
          ? item.phonemes.slice(0, 6).map(p => String(p.label || '').trim()).filter(Boolean)
          : Array.from(wordText.replace(/\s+/g, '')).slice(0, 6);
        parts.forEach((part, idx) => {
          const t = doc.createElementNS(SVG_NS, 'text');
          t.setAttribute('x', String(40 + idx * 156 + 70));
          t.setAttribute('y', '150');
          t.setAttribute('text-anchor', 'middle');
          t.setAttribute('fill', boardColor);
          t.setAttribute('font-size', part.length > 3 ? '30' : '40');
          t.setAttribute('font-weight', '800');
          t.textContent = part;
          g.appendChild(t);
        });
        const full = doc.createElementNS(SVG_NS, 'text');
        full.setAttribute('x', '60');
        full.setAttribute('y', '412');
        full.setAttribute('fill', boardColor);
        full.setAttribute('font-size', '34');
        full.setAttribute('font-weight', '800');
        full.textContent = wordText;
        g.appendChild(full);
      } else if (boardBg === 'morphemes') {
        const parts = splitMorphemes(wordText);
        if (parts.prefix) {
          const pEl = doc.createElementNS(SVG_NS, 'text');
          pEl.setAttribute('x', '170'); pEl.setAttribute('y', '192'); pEl.setAttribute('text-anchor', 'middle');
          pEl.setAttribute('fill', boardColor); pEl.setAttribute('font-size', '34'); pEl.setAttribute('font-weight', '800');
          pEl.textContent = parts.prefix + '-';
          g.appendChild(pEl);
        }
        const bEl = doc.createElementNS(SVG_NS, 'text');
        bEl.setAttribute('x', '500'); bEl.setAttribute('y', '192'); bEl.setAttribute('text-anchor', 'middle');
        bEl.setAttribute('fill', boardColor); bEl.setAttribute('font-size', parts.base.length > 10 ? '28' : '38'); bEl.setAttribute('font-weight', '800');
        bEl.textContent = parts.base;
        g.appendChild(bEl);
        if (parts.suffix) {
          const sEl = doc.createElementNS(SVG_NS, 'text');
          sEl.setAttribute('x', '830'); sEl.setAttribute('y', '192'); sEl.setAttribute('text-anchor', 'middle');
          sEl.setAttribute('fill', boardColor); sEl.setAttribute('font-size', '34'); sEl.setAttribute('font-weight', '800');
          sEl.textContent = '-' + parts.suffix;
          g.appendChild(sEl);
        }
        const mFull = doc.createElementNS(SVG_NS, 'text');
        mFull.setAttribute('x', '56'); mFull.setAttribute('y', '414');
        mFull.setAttribute('fill', boardColor); mFull.setAttribute('font-size', '34'); mFull.setAttribute('font-weight', '800');
        mFull.textContent = wordText;
        g.appendChild(mFull);
      } else if (boardBg === 'tchart' || boardBg === 'sequence') {
        const t = doc.createElementNS(SVG_NS, 'text');
        t.setAttribute('x', '500'); t.setAttribute('y', '42'); t.setAttribute('text-anchor', 'middle');
        t.setAttribute('fill', boardColor); t.setAttribute('font-size', '34'); t.setAttribute('font-weight', '800');
        t.textContent = wordText;
        g.appendChild(t);
      } else if (boardBg === 'venn') {
        const t = doc.createElementNS(SVG_NS, 'text');
        t.setAttribute('x', '285'); t.setAttribute('y', '152'); t.setAttribute('text-anchor', 'middle');
        t.setAttribute('fill', boardColor); t.setAttribute('font-size', '32'); t.setAttribute('font-weight', '800');
        t.textContent = wordText;
        g.appendChild(t);
      } else {
        const t = doc.createElementNS(SVG_NS, 'text');
        t.setAttribute('x', '48');
        t.setAttribute('y', '64');
        t.setAttribute('fill', boardColor);
        t.setAttribute('font-size', '40');
        t.setAttribute('font-weight', '800');
        t.textContent = wordText;
        const ul = doc.createElementNS(SVG_NS, 'line');
        ul.setAttribute('x1', '48'); ul.setAttribute('y1', '76');
        ul.setAttribute('x2', String(Math.min(920, 48 + Math.max(120, wordText.length * 26)))); ul.setAttribute('y2', '76');
        ul.setAttribute('stroke', boardColor);
        ul.setAttribute('stroke-width', '3');
        ul.setAttribute('stroke-linecap', 'round');
        g.append(t, ul);
      }
      boardInkLayer.appendChild(g);
      boardStrokes.push(g);
      boardRedoStack.length = 0;
      syncBoardActions();
      status.textContent = L('board_word_stamped', 'Word stamped on whiteboard.');
    }
    function undoBoard() {
      const last = boardStrokes.pop();
      if (!last) return;
      if (last.parentNode) last.parentNode.removeChild(last);
      boardRedoStack.push(last);
      syncBoardActions();
    }
    function redoBoard() {
      const item = boardRedoStack.pop();
      if (!item) return;
      if (Array.isArray(item)) {
        item.forEach(el => { if (el) { boardInkLayer.appendChild(el); boardStrokes.push(el); } });
      } else {
        boardInkLayer.appendChild(item);
        boardStrokes.push(item);
      }
      syncBoardActions();
    }
    function clearBoard() {
      if (!boardStrokes.length) return;
      const cleared = boardStrokes.splice(0, boardStrokes.length);
      cleared.forEach(el => { if (el && el.parentNode) el.parentNode.removeChild(el); });
      boardRedoStack.push(cleared);
      syncBoardActions();
      status.textContent = L('board_cleared_undo', 'Whiteboard cleared. Press Ctrl+Y or Redo to restore.');
    }
    function buildBoardSvgMarkup() {
      const darkSurface = stage.dataset.awpCardTheme === 'midnight';
      const bgFill = darkSurface ? '#0b1220' : '#ffffff';
      let bgMarkup = '<rect width="1000" height="560" fill="' + bgFill + '"/>';
      if (boardBg === 'dots') {
        const dotColor = darkSurface ? '#334155' : '#cbd5e1';
        bgMarkup += '<defs><pattern id="awpDots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="1.4" fill="' + dotColor + '"/></pattern></defs><rect width="1000" height="560" fill="url(#awpDots)"/>';
      } else if (boardBg === 'lines') {
        const midColor = darkSurface ? '#3b82f6' : '#93c5fd';
        const baseColor = darkSurface ? '#475569' : '#cbd5e1';
        bgMarkup += '<defs><pattern id="awpLines" width="1000" height="56" patternUnits="userSpaceOnUse"><line x1="0" y1="28" x2="1000" y2="28" stroke="' + midColor + '" stroke-width="1.5" stroke-dasharray="6 4"/><line x1="0" y1="56" x2="1000" y2="56" stroke="' + baseColor + '" stroke-width="1.5"/></pattern></defs><rect width="1000" height="560" fill="url(#awpLines)"/>';
      } else if (boardBg === 'frayer') {
        bgMarkup += '<g>' + serializeSvgChildren(boardFrayerLayer) + '</g>';
      } else if (boardBg === 'phonemes') {
        bgMarkup += '<g>' + serializeSvgChildren(boardPhonemesLayer) + '</g>';
      } else if (boardBg === 'morphemes') {
        bgMarkup += '<g>' + serializeSvgChildren(boardMorphemesLayer) + '</g>';
      } else if (boardBg === 'tchart') {
        bgMarkup += '<g>' + serializeSvgChildren(boardTchartLayer) + '</g>';
      } else if (boardBg === 'venn') {
        bgMarkup += '<g>' + serializeSvgChildren(boardVennLayer) + '</g>';
      } else if (boardBg === 'sequence') {
        bgMarkup += '<g>' + serializeSvgChildren(boardSequenceLayer) + '</g>';
      }
      let inkMarkup = '<g>' + serializeSvgChildren(boardInkLayer) + '</g>';
      if (darkSurface) {
        inkMarkup = inkMarkup.replace(/#111827/gi, '#f8fafc').replace(/#1e3a8a/gi, '#60a5fa');
      }
      return '<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 560" width="1000" height="560">' + bgMarkup + inkMarkup + '</svg>';
    }
    function saveBoardSvg() {
      const svgText = buildBoardSvgMarkup();
      boardSvg.dataset.awpLastExportBytes = String(svgText.length);
      if (win.URL && typeof win.URL.createObjectURL === 'function') {
        const blob = new win.Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
        const url = win.URL.createObjectURL(blob);
        const link = doc.createElement('a');
        link.href = url;
        link.download = 'whiteboard-sketch.svg';
        try { doc.body.appendChild(link); link.click(); } finally { link.remove(); win.setTimeout(() => { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 10000); }
      }
      status.textContent = L('board_saved', 'Whiteboard saved as SVG.');
    }
    function saveBoardPng() {
      const svgText = buildBoardSvgMarkup();
      const dataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgText);
      boardSvg.dataset.awpLastPngAttempt = String(svgText.length);
      const canvas = doc.createElement('canvas');
      canvas.width = 1000;
      canvas.height = 560;
      const ctx = typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null;
      if (!ctx || typeof win.Image !== 'function') {
        saveBoardSvg();
        return;
      }
      const img = new win.Image();
      img.onload = () => {
        try {
          ctx.drawImage(img, 0, 0, 1000, 560);
          const pngUrl = canvas.toDataURL('image/png');
          const link = doc.createElement('a');
          link.href = pngUrl;
          link.download = 'whiteboard-sketch.png';
          try { doc.body.appendChild(link); link.click(); } finally { link.remove(); }
          boardSvg.dataset.awpLastPngExport = '1';
          status.textContent = L('board_saved_png', 'Whiteboard saved as PNG.');
        } catch (_) { saveBoardSvg(); }
      };
      img.onerror = () => { saveBoardSvg(); };
      img.src = dataUrl;
    }
    function setBoardTool(tool) {
      boardTool = tool;
      boardSvg.setAttribute('data-awp-board-tool', boardTool);
      boardToolBtns.forEach(b => {
        const tid = b.getAttribute('data-awp-board-tool');
        b.setAttribute('aria-pressed', String(tid === boardTool));
        if (tid === 'stamp') {
          const st = BOARD_STAMPS[boardStampIdx] || BOARD_STAMPS[0];
          b.textContent = 'Stamp ' + st[0];
          b.setAttribute('data-awp-board-stamp-kind', st[2]);
          b.title = 'Stamp ' + st[2] + ' (9 — click or press 9 again to cycle \u2665 / \u2713 / \u2605)';
        }
      });
    }
    function setBoardColor(hex) {
      boardColor = hex;
      boardColorBtns.forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute('data-awp-board-color') === boardColor)));
    }
    function cycleBoardColor(dir) {
      const step = dir === -1 ? -1 : 1;
      const idx = BOARD_COLORS.findIndex(([hex]) => hex === boardColor);
      const next = BOARD_COLORS[(idx + step + BOARD_COLORS.length) % BOARD_COLORS.length];
      if (next) setBoardColor(next[0]);
    }
    function cycleBoardBg(dir) {
      const step = dir === -1 ? -1 : 1;
      const idx = BOARD_BGS.findIndex(([id]) => id === boardBg);
      const next = BOARD_BGS[(idx + step + BOARD_BGS.length) % BOARD_BGS.length];
      if (next) setBoardBg(next[0]);
    }
    function cycleBoardWidth() {
      boardWidthIdx = (boardWidthIdx + 1) % BOARD_WIDTHS.length;
      const [w, shortLbl, fullLbl] = BOARD_WIDTHS[boardWidthIdx];
      boardWidth = w;
      boardSizeBtn.textContent = shortLbl;
      boardSizeBtn.setAttribute('data-awp-board-width', String(w));
      boardSizeBtn.setAttribute('aria-label', 'Pen size: ' + fullLbl);
    }
    function setBoardBg(bg) {
      boardBg = bg;
      boardWrap.setAttribute('data-awp-board-bg', boardBg);
      boardFrayerLayer.style.display = boardBg === 'frayer' ? '' : 'none';
      boardPhonemesLayer.style.display = boardBg === 'phonemes' ? '' : 'none';
      boardMorphemesLayer.style.display = boardBg === 'morphemes' ? '' : 'none';
      boardTchartLayer.style.display = boardBg === 'tchart' ? '' : 'none';
      boardVennLayer.style.display = boardBg === 'venn' ? '' : 'none';
      boardSequenceLayer.style.display = boardBg === 'sequence' ? '' : 'none';
      boardBgBtns.forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute('data-awp-board-bg-btn') === boardBg)));
      syncBoardActions();
    }
    function boardPoint(ev) {
      const rect = typeof boardSvg.getBoundingClientRect === 'function' ? boardSvg.getBoundingClientRect() : { left: 0, top: 0, width: 1000, height: 560 };
      const rw = Math.max(1, rect.width || 1000), rh = Math.max(1, rect.height || 560);
      const scale = Math.min(rw / 1000, rh / 560);
      const ox = (rect.left || 0) + (rw - 1000 * scale) / 2;
      const oy = (rect.top || 0) + (rh - 560 * scale) / 2;
      return {
        x: Math.max(0, Math.min(1000, Math.round(((Number(ev.clientX) || 0) - ox) / scale))),
        y: Math.max(0, Math.min(560, Math.round(((Number(ev.clientY) || 0) - oy) / scale))),
      };
    }
    function removeBoardHit(target) {
      const stroke = target && target.closest ? target.closest('[data-awp-board-stroke="1"]') : null;
      if (!stroke) return;
      const idx = boardStrokes.indexOf(stroke);
      if (idx >= 0) boardStrokes.splice(idx, 1);
      if (stroke.parentNode) stroke.parentNode.removeChild(stroke);
      boardRedoStack.push(stroke);
      syncBoardActions();
    }
    boardSvg.addEventListener('pointerdown', ev => {
      ev.stopPropagation();
      const pt = boardPoint(ev);
      if (boardTool === 'erase') { removeBoardHit(ev.target); boardDrawing = { kind: 'erase' }; return; }
      if (boardTool === 'stamp') {
        const st = BOARD_STAMPS[boardStampIdx] || BOARD_STAMPS[0];
        const sEl = doc.createElementNS(SVG_NS, 'text');
        sEl.setAttribute('data-awp-board-stroke', '1');
        sEl.setAttribute('data-awp-board-mark-stamp', st[2]);
        sEl.setAttribute('x', String(pt.x));
        sEl.setAttribute('y', String(pt.y));
        sEl.setAttribute('text-anchor', 'middle');
        sEl.setAttribute('dominant-baseline', 'central');
        sEl.setAttribute('fill', st[1]);
        sEl.setAttribute('font-size', '38');
        sEl.setAttribute('font-weight', '800');
        sEl.textContent = st[0];
        boardInkLayer.appendChild(sEl);
        boardStrokes.push(sEl);
        boardRedoStack.length = 0;
        syncBoardActions();
        return;
      }
      if (boardTool === 'text') {
        const prevInp = boardWrap.querySelector('.awp-board-text-input');
        if (prevInp) prevInp.remove();
        const inp = doc.createElement('input');
        inp.type = 'text';
        inp.className = 'awp-board-text-input';
        inp.placeholder = 'Type label…';
        inp.style.left = Math.min(72, Math.max(2, (pt.x / 1000) * 100)) + '%';
        inp.style.top = Math.min(82, Math.max(4, (pt.y / 560) * 100)) + '%';
        const commit = () => {
          const val = String(inp.value || '').trim();
          inp.remove();
          if (!val) return;
          const tEl = doc.createElementNS(SVG_NS, 'text');
          tEl.setAttribute('data-awp-board-stroke', '1');
          tEl.setAttribute('x', String(pt.x));
          tEl.setAttribute('y', String(Math.max(28, pt.y)));
          tEl.setAttribute('fill', boardColor);
          tEl.setAttribute('font-size', '28');
          tEl.setAttribute('font-weight', '700');
          tEl.textContent = val;
          boardInkLayer.appendChild(tEl);
          boardStrokes.push(tEl);
          boardRedoStack.length = 0;
          syncBoardActions();
        };
        inp.addEventListener('keydown', ke => {
          ke.stopPropagation();
          if (ke.key === 'Enter') { ke.preventDefault(); commit(); }
          else if (ke.key === 'Escape') { ke.preventDefault(); inp.remove(); }
        });
        inp.addEventListener('blur', commit);
        boardWrap.appendChild(inp);
        inp.focus();
        return;
      }
      boardRedoStack.length = 0;
      if (boardTool === 'pen' || boardTool === 'highlighter') {
        const pl = doc.createElementNS(SVG_NS, 'polyline');
        pl.setAttribute('data-awp-board-stroke', '1');
        pl.setAttribute('fill', 'none');
        pl.setAttribute('stroke', boardTool === 'highlighter' ? '#facc15' : boardColor);
        pl.setAttribute('stroke-width', boardTool === 'highlighter' ? String(Math.round(boardWidth * 4.5)) : String(boardWidth));
        pl.setAttribute('stroke-linecap', 'round');
        pl.setAttribute('stroke-linejoin', 'round');
        if (boardTool === 'highlighter') pl.setAttribute('stroke-opacity', '0.42');
        const pts = pt.x + ',' + pt.y;
        pl.setAttribute('points', pts);
        boardInkLayer.appendChild(pl);
        boardStrokes.push(pl);
        boardDrawing = { kind: 'poly', el: pl, pts };
      } else if (boardTool === 'line') {
        const ln = doc.createElementNS(SVG_NS, 'line');
        ln.setAttribute('data-awp-board-stroke', '1');
        ln.setAttribute('stroke', boardColor);
        ln.setAttribute('stroke-width', String(boardWidth));
        ln.setAttribute('stroke-linecap', 'round');
        ln.setAttribute('x1', String(pt.x)); ln.setAttribute('y1', String(pt.y));
        ln.setAttribute('x2', String(pt.x)); ln.setAttribute('y2', String(pt.y));
        boardInkLayer.appendChild(ln);
        boardStrokes.push(ln);
        boardDrawing = { kind: 'line', el: ln, start: pt };
      } else if (boardTool === 'rect') {
        const rc = doc.createElementNS(SVG_NS, 'rect');
        rc.setAttribute('data-awp-board-stroke', '1');
        rc.setAttribute('fill', 'none');
        rc.setAttribute('stroke', boardColor);
        rc.setAttribute('stroke-width', String(boardWidth));
        rc.setAttribute('rx', '6');
        rc.setAttribute('x', String(pt.x)); rc.setAttribute('y', String(pt.y));
        rc.setAttribute('width', '1'); rc.setAttribute('height', '1');
        boardInkLayer.appendChild(rc);
        boardStrokes.push(rc);
        boardDrawing = { kind: 'rect', el: rc, start: pt };
      } else if (boardTool === 'ellipse') {
        const elp = doc.createElementNS(SVG_NS, 'ellipse');
        elp.setAttribute('data-awp-board-stroke', '1');
        elp.setAttribute('fill', 'none');
        elp.setAttribute('stroke', boardColor);
        elp.setAttribute('stroke-width', String(boardWidth));
        elp.setAttribute('cx', String(pt.x)); elp.setAttribute('cy', String(pt.y));
        elp.setAttribute('rx', '1'); elp.setAttribute('ry', '1');
        boardInkLayer.appendChild(elp);
        boardStrokes.push(elp);
        boardDrawing = { kind: 'ellipse', el: elp, start: pt };
      } else if (boardTool === 'arrow') {
        const g = doc.createElementNS(SVG_NS, 'g');
        g.setAttribute('data-awp-board-stroke', '1');
        const ln = doc.createElementNS(SVG_NS, 'line');
        ln.setAttribute('stroke', boardColor);
        ln.setAttribute('stroke-width', String(boardWidth));
        ln.setAttribute('stroke-linecap', 'round');
        ln.setAttribute('x1', String(pt.x)); ln.setAttribute('y1', String(pt.y));
        ln.setAttribute('x2', String(pt.x)); ln.setAttribute('y2', String(pt.y));
        const head = doc.createElementNS(SVG_NS, 'polygon');
        head.setAttribute('fill', boardColor);
        head.setAttribute('points', pt.x + ',' + pt.y);
        g.append(ln, head);
        boardInkLayer.appendChild(g);
        boardStrokes.push(g);
        boardDrawing = { kind: 'arrow', el: g, ln, head, start: pt };
      }
      syncBoardActions();
    });
    boardSvg.addEventListener('pointermove', ev => {
      if (!boardDrawing) return;
      ev.stopPropagation();
      if (boardDrawing.kind === 'erase') { removeBoardHit(ev.target); return; }
      const pt = boardPoint(ev);
      if (boardDrawing.kind === 'poly') {
        boardDrawing.pts += ' ' + pt.x + ',' + pt.y;
        boardDrawing.el.setAttribute('points', boardDrawing.pts);
      } else if (boardDrawing.kind === 'line') {
        boardDrawing.el.setAttribute('x2', String(pt.x));
        boardDrawing.el.setAttribute('y2', String(pt.y));
      } else if (boardDrawing.kind === 'rect') {
        const x = Math.min(boardDrawing.start.x, pt.x), y = Math.min(boardDrawing.start.y, pt.y);
        boardDrawing.el.setAttribute('x', String(x));
        boardDrawing.el.setAttribute('y', String(y));
        boardDrawing.el.setAttribute('width', String(Math.max(2, Math.abs(pt.x - boardDrawing.start.x))));
        boardDrawing.el.setAttribute('height', String(Math.max(2, Math.abs(pt.y - boardDrawing.start.y))));
      } else if (boardDrawing.kind === 'ellipse') {
        const cx = Math.round((boardDrawing.start.x + pt.x) / 2);
        const cy = Math.round((boardDrawing.start.y + pt.y) / 2);
        const rx = Math.max(2, Math.round(Math.abs(pt.x - boardDrawing.start.x) / 2));
        const ry = Math.max(2, Math.round(Math.abs(pt.y - boardDrawing.start.y) / 2));
        boardDrawing.el.setAttribute('cx', String(cx));
        boardDrawing.el.setAttribute('cy', String(cy));
        boardDrawing.el.setAttribute('rx', String(rx));
        boardDrawing.el.setAttribute('ry', String(ry));
      } else if (boardDrawing.kind === 'arrow') {
        boardDrawing.ln.setAttribute('x2', String(pt.x));
        boardDrawing.ln.setAttribute('y2', String(pt.y));
        const ang = Math.atan2(pt.y - boardDrawing.start.y, pt.x - boardDrawing.start.x);
        const sz = 16;
        const p1x = Math.round(pt.x - sz * Math.cos(ang - 0.45)), p1y = Math.round(pt.y - sz * Math.sin(ang - 0.45));
        const p2x = Math.round(pt.x - sz * Math.cos(ang + 0.45)), p2y = Math.round(pt.y - sz * Math.sin(ang + 0.45));
        boardDrawing.head.setAttribute('points', pt.x + ',' + pt.y + ' ' + p1x + ',' + p1y + ' ' + p2x + ',' + p2y);
      }
    });
    const finishBoardDraw = () => { boardDrawing = null; };
    boardSvg.addEventListener('pointerup', finishBoardDraw);
    boardSvg.addEventListener('pointercancel', finishBoardDraw);
    boardSvg.addEventListener('pointerleave', finishBoardDraw);
    const thinkBadge = make('div', '', 'awp-think-badge', stage);
    thinkBadge.setAttribute('data-awp-think-badge', '1');
    thinkBadge.setAttribute('role', 'status');
    thinkBadge.hidden = true;
    const signalBadge = make('div', '', 'awp-signal-badge', stage);
    signalBadge.setAttribute('data-awp-signal-badge', '1');
    signalBadge.setAttribute('role', 'status');
    signalBadge.hidden = true;
    let signalTimers = [];
    function stopChoralSignal() {
      while (signalTimers.length) { try { win.clearTimeout(signalTimers.pop()); } catch (_) {} }
      signalBadge.hidden = true;
      signalBadge.removeAttribute('data-awp-signal-step');
      signalBadge.removeAttribute('data-awp-pick-seat');
      signalBadge.removeAttribute('data-awp-pick-remaining');
    }
    function refillColdCallBag() {
      const sz = COLD_CALL_SIZES[coldCallSizeIdx] || 24;
      coldCallBag = [];
      for (let i = 1; i <= sz; i++) coldCallBag.push(i);
      for (let i = coldCallBag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = coldCallBag[i]; coldCallBag[i] = coldCallBag[j]; coldCallBag[j] = tmp;
      }
    }
    function cycleColdCallSize() {
      coldCallSizeIdx = (coldCallSizeIdx + 1) % COLD_CALL_SIZES.length;
      const sz = COLD_CALL_SIZES[coldCallSizeIdx];
      coldCallBag = [];
      coldCallPickBtn.setAttribute('data-awp-coldcall-size', String(sz));
      stopChoralSignal();
      if (!blankScreenOn) {
        signalBadge.hidden = false;
        signalBadge.dataset.awpSignalStep = 'pick';
        signalBadge.textContent = L('cold_call_seats_range', 'Seats: 1\u2013{n}', { n: sz });
        signalTimers.push(win.setTimeout(() => { if (!dead) stopChoralSignal(); }, 2200));
      }
      status.textContent = L('cold_call_size_set', 'Cold Call seat picker set to 1\u2013{n}.', { n: sz });
    }
    function pickColdCallSeat() {
      if (blankScreenOn) return;
      if (!coldCallBag.length) refillColdCallBag();
      const seat = coldCallBag.pop();
      const rem = coldCallBag.length;
      stopChoralSignal();
      signalBadge.hidden = false;
      signalBadge.dataset.awpSignalStep = 'pick';
      signalBadge.dataset.awpPickSeat = String(seat);
      signalBadge.dataset.awpPickRemaining = String(rem);
      signalBadge.textContent = L('cold_call_seat_badge', 'Seat #{n}', { n: seat });
      playThinkChime();
      status.textContent = L('cold_call_picked_status', 'Picked Seat #{n} ({rem} left in round).', { n: seat, rem });
      signalTimers.push(win.setTimeout(() => { if (!dead) stopChoralSignal(); }, 3800));
    }
    function startChoralSignal() {
      stopChoralSignal();
      if (blankScreenOn) return;
      const steps = [['3', '3', 0], ['2', '2', 650], ['1', '1', 1300], ['go', L('choral_signal_go', 'Together!'), 1950]];
      steps.forEach(([stepId, text, delay]) => {
        const tid = win.setTimeout(() => {
          if (dead || blankScreenOn) return;
          signalBadge.hidden = false;
          signalBadge.dataset.awpSignalStep = stepId;
          signalBadge.textContent = text;
          if (stepId === 'go') playThinkChime();
        }, delay);
        signalTimers.push(tid);
      });
      signalTimers.push(win.setTimeout(() => { if (!dead) stopChoralSignal(); }, 3400));
    }
    const laserDot = make('div', null, 'awp-laser-dot', stage);
    laserDot.setAttribute('aria-hidden', 'true');
    laserDot.setAttribute('data-awp-laser-dot', '1');
    laserDot.hidden = true;
    const SPOT_RADII = [90, 140, 200];
    const spotLayer = make('div', null, 'awp-spotlight-layer', stage);
    spotLayer.setAttribute('aria-hidden', 'true');
    spotLayer.setAttribute('data-awp-spotlight', '1');
    spotLayer.dataset.awpSpotRadius = String(SPOT_RADII[spotRadiusIdx]);
    spotLayer.hidden = true;
    const readingGuide = make('div', null, 'awp-reading-guide', stage);
    readingGuide.setAttribute('aria-hidden', 'true');
    readingGuide.setAttribute('data-awp-reading-guide', '1');
    readingGuide.hidden = true;
    const shadePanel = make('div', null, 'awp-shade-panel', stage);
    shadePanel.setAttribute('data-awp-shade', '1');
    shadePanel.hidden = true;
    shadePanel.addEventListener('pointerdown', ev => ev.stopPropagation());
    shadePanel.addEventListener('click', ev => ev.stopPropagation());
    const shadeHandle = make('div', L('shade_handle_label', 'Shade \u2195'), 'awp-shade-handle', shadePanel);
    shadeHandle.setAttribute('data-awp-shade-handle', '1');
    shadeHandle.setAttribute('role', 'slider');
    shadeHandle.setAttribute('tabindex', '0');
    shadeHandle.setAttribute('aria-label', L('shade_slider_label', 'Reveal shade position'));
    shadeHandle.setAttribute('aria-valuemin', '10');
    shadeHandle.setAttribute('aria-valuemax', '95');
    shadeHandle.setAttribute('aria-valuenow', String(shadeTopPct));
    let shadeDragging = false;
    shadeHandle.addEventListener('pointerdown', ev => {
      ev.preventDefault();
      ev.stopPropagation();
      shadeDragging = true;
      if (shadeHandle.setPointerCapture && ev.pointerId != null) { try { shadeHandle.setPointerCapture(ev.pointerId); } catch (_) {} }
    });
    shadeHandle.addEventListener('pointermove', ev => {
      if (!shadeDragging) return;
      ev.stopPropagation();
      const rect = typeof stage.getBoundingClientRect === 'function' ? stage.getBoundingClientRect() : { top: 0, height: 400 };
      const h = Math.max(1, rect.height || 400);
      setShadeTopPct(Math.round((((Number(ev.clientY) || 0) - (rect.top || 0)) / h) * 100));
    });
    const endShadeDrag = () => { shadeDragging = false; };
    shadeHandle.addEventListener('pointerup', endShadeDrag);
    shadeHandle.addEventListener('pointercancel', endShadeDrag);
    shadeHandle.addEventListener('keydown', ev => {
      if (ev.key === 'ArrowUp') { ev.preventDefault(); ev.stopPropagation(); setShadeTopPct(shadeTopPct - 5); }
      else if (ev.key === 'ArrowDown') { ev.preventDefault(); ev.stopPropagation(); setShadeTopPct(shadeTopPct + 5); }
      else if (ev.key === 'Home') { ev.preventDefault(); ev.stopPropagation(); setShadeTopPct(10); }
      else if (ev.key === 'End') { ev.preventDefault(); ev.stopPropagation(); setShadeTopPct(95); }
    });
    const timerBar = make('div', null, 'awp-timer-bar', stage);
    timerBar.setAttribute('aria-hidden', 'true');
    timerBar.setAttribute('data-awp-timer-bar', '1');
    const slideDots = make('nav', null, 'awp-stage-dots');
    slideDots.setAttribute('aria-label', L('slide_progress_dots', 'Slide navigation'));
    slideDots.setAttribute('data-awp-slide-dots', '1');
    slideDots.hidden = true;
    const announcement = make('p', '', 'awp-sr'); announcement.setAttribute('role', 'status'); announcement.setAttribute('aria-live', 'polite'); announcement.setAttribute('aria-atomic', 'true');
    const toolbar = make('div', null, 'awp-row awp-controls');
    const previous = button(L('previous', 'Previous'), () => move(-1), toolbar, 'awp-prev');
    previous.title = L('previous', 'Previous') + ' (\u2190)';
    const reveal = decorateBtn(button(L('reveal_answer', 'Reveal answer'), () => { revealed = true; navDirection = 'reveal'; renderCard(); playCardTransition('reveal'); schedule(); }, toolbar, 'awp-reveal'), [['path', { d: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z' }], ['circle', { cx: 12, cy: 12, r: 3 }]], L('reveal_answer', 'Reveal answer') + ' (R)');
    const next = button(L('next', 'Next'), () => move(1), toolbar, 'awp-next');
    next.title = L('next', 'Next') + ' (\u2192)';
    const wordButton = decorateBtn(button(L('hear_word', 'Hear word'), () => playClips([current().wordAudio]), toolbar, 'awp-audio'), [['polygon', { points: '11 5 6 9 2 9 2 15 6 15 11 19 11 5' }], ['path', { d: 'M15.5 8.5a5 5 0 0 1 0 7' }], ['path', { d: 'M18.8 5.2a9.5 9.5 0 0 1 0 13.6' }]], L('hear_word', 'Hear word') + ' (H)');
    const soundsButton = decorateBtn(button(L('hear_sounds', 'Hear sounds'), () => {
      const it = current();
      if (!it) return;
      it.phonemes.forEach((_, i) => tappedPhonemes.add(i));
      syncPhonemeTapState(it);
      playClips(it.phonemes.map(sound => sound.audio), { sequence: true });
    }, toolbar, 'awp-audio'), [['line', { x1: 4, y1: 15, x2: 4, y2: 9 }], ['line', { x1: 9, y1: 19, x2: 9, y2: 5 }], ['line', { x1: 14, y1: 16, x2: 14, y2: 8 }], ['line', { x1: 19, y1: 14, x2: 19, y2: 10 }]], L('hear_sounds', 'Hear sounds') + ' (S)');
    const blendButton = decorateBtn(button(L('blend_to_word', 'Blend → word'), () => {
      const it = current();
      if (!it) return;
      it.phonemes.forEach((_, i) => tappedPhonemes.add(i));
      syncPhonemeTapState(it);
      playClips(it.phonemes.map(sound => sound.audio).concat([it.wordAudio]), { sequence: true, blendEnd: true, trigger: blendButton });
    }, toolbar, 'awp-audio'), [['path', { d: 'M3 12h15' }], ['polyline', { points: '14 7 19 12 14 17' }]], L('blend_to_word', 'Blend \u2192 word') + ' (B)');
    const slowButton = decorateBtn(button(L('slow_audio', '0.75× slow'), () => {
      const nextSlow = host.getAttribute('data-awp-slow') !== 'true';
      host.setAttribute('data-awp-slow', nextSlow ? 'true' : 'false');
      slowButton.setAttribute('aria-pressed', nextSlow ? 'true' : 'false');
      status.textContent = nextSlow ? L('slow_audio_on', 'Slow playback (0.75×) on.') : L('slow_audio_off', 'Standard playback (1.0×).');
    }, toolbar, 'awp-slow'), [['circle', { cx: 12, cy: 12, r: 9 }], ['path', { d: 'M12 7v5l3 2' }]], L('slow_audio', '0.75\u00d7 slow') + ' (L)');
    slowButton.setAttribute('aria-pressed', host.getAttribute('data-awp-slow') === 'true' ? 'true' : 'false');
    const timerButton = decorateBtn(button(L('start_timer', 'Start timer'), () => { running = !running; updateTimer(); schedule(); }, toolbar), [['polygon', { points: '6 4 20 12 6 20 6 4' }]], L('start_timer', 'Start timer') + ' (Space)');
    timerButton.className = 'awp-timer';
    timerButton.hidden = !options.autoAdvance;
    const reviewButton = button(L('add_to_review', 'Add to review'), () => { const id = current().id; if (review.has(id)) review.delete(id); else review.add(id); updateReview(); }, toolbar, 'awp-review');
    reviewButton.title = L('add_to_review', 'Add to review') + ' (M)';
    // Share the same suite in the app and in the bundled offline player.
    const suite = win.AlloModules && win.AlloModules.AnnotationSuite;
    const cardNotes = hooks.annotationStore || new Map(pack.items.map(item => [item.id, item.annotations || []]));
    const editGuard = hooks.editGuard || trackWordSetEdits(review, cardNotes, core);
    if (!hooks.editGuard) editGuard.watchContent(() => JSON.stringify(options));
    let openingSet, savingSet;
    let annotate = null, annotateOpen = false, visibleDocument = null, annotationFaceHelp = null;
    const documents = new Map();
    function annotationDocument(itemId, clue) {
      const key = JSON.stringify([itemId, clue]);
      if (!documents.has(key)) documents.set(key, { key, itemId, clue });
      return documents.get(key);
    }
    function faceNotes(scope) {
      return (cardNotes.get(scope.itemId) || []).filter(note => (note.recallClue === true) === scope.clue);
    }
    function mergeFace(scope, notes) {
      const others = (cardNotes.get(scope.itemId) || []).filter(note => (note.recallClue === true) !== scope.clue);
      const edited = notes.map(note => {
        if (scope.clue) return note.recallClue === true ? note : { ...note, recallClue: true };
        if (!note.recallClue) return note;
        const { recallClue, ...answerNote } = note; return answerNote;
      });
      return [...others, ...edited];
    }
    function captureCardGeometry() {
      if (!visibleDocument) return;
      const previous = faceNotes(visibleDocument);
      if (!previous.some(note => note.kind === 'highlight') || !annotate?.snapshotAnnotations) return;
      const visible = annotate.snapshotAnnotations();
      if (!Array.isArray(visible)) return;
      const list = mergeFace(visibleDocument, visible);
      const item = items.get(visibleDocument.itemId);
      if (!item) return;
      item.annotations = list;
      item.annotationViewport = { width: stage.clientWidth || 1000, height: stage.scrollHeight || 600 };
      cardNotes.set(visibleDocument.itemId, list);
      // Save a recovered text anchor once on card navigation. Changes to
      // rectangle geometry alone are only needed in the export snapshot.
      const oldHighlightIds = new Set(previous.filter(note => note.kind === 'highlight' && !note.anchor).map(note => note.id));
      const recoveredAnchor = visible.some(note => note.anchor && oldHighlightIds.has(note.id));
      hooks.onAnnotationsChange?.(visibleDocument.itemId, list, item.annotationViewport, recoveredAnchor);
    }
    if (suite && typeof suite.mountWorkspace === 'function') {
      const annotateButton = button(L('annotate', 'Annotate'), () => {
        annotateOpen = !annotateOpen; annotateButton.setAttribute('aria-expanded', String(annotateOpen));
        if (annotateOpen) { running = false; updateTimer(); schedule(); }
        if (annotationFaceHelp) annotationFaceHelp.hidden = !annotateOpen || !meaningFirst();
        if (annotate) annotate.update({ showTools: annotateOpen });
      }, toolbar);
      annotateButton.setAttribute('aria-expanded', 'false');
      annotationFaceHelp = make('p', L('recall_annotations_help', 'Annotations stay on this side of the card.'), 'awp-note');
      annotationFaceHelp.hidden = true;
      const tools = make('div', null, 'allo-anno-scope awp-anno-tools');
      const layer = make('div', null, 'allo-anno-scope awp-anno-layer', stage);
      const listLayer = make('div', null, 'allo-anno-scope', host);
      stage.setAttribute('data-allo-anno-host', 'true');
      annotate = suite.mountWorkspace(tools, {
        hostEl: stage, contentEl: card, layerEl: layer, sidebarEl: listLayer, showTools: false, annotations: [], documentKey: '',
        isTeacher: hooks.isTeacher !== false, t: hooks.t || ((key) => (hooks.annotationLabels || {})[key] || key), onToast: hooks.onToast,
        onChange: (edited, documentKey) => {
          const scope = documentKey ? documents.get(documentKey) : visibleDocument;
          if (!scope) return;
          const key = scope.itemId, list = mergeFace(scope, edited);
          cardNotes.set(key, list);
          const item = items.get(key);
          if (item) {
            item.annotations = list;
            if (scope === visibleDocument) item.annotationViewport = { width: stage.clientWidth || 1000, height: stage.scrollHeight || 600 };
          }
          editGuard.noteChanged(key, list);
          const saved = hooks.onAnnotationsChange?.(key, list, item && item.annotationViewport, true);
          if (saved === true) editGuard.noteSaved(key, list);
          if (typeof saved === 'boolean') {
            const message = saved ? L('annotations_saved', 'Saved to glossary') : L('annotations_not_saved', 'This card could not be saved to the glossary. Save the word set to keep your annotations.');
            if (status.textContent !== message) { status.textContent = message; language(status, resolvedLabels.get(message)); }
          }
          if (annotate && scope === visibleDocument) annotate.update({ annotations: faceNotes(scope) });
        },
        onModeChange: mode => { stage.dataset.awpAnnotating = mode ? 'true' : 'false'; },
      });
    }
    const footer = make('div', null, 'awp-footer awp-gap');
    const roundButtons = make('div', null, 'awp-row', footer);
    if (!hooks.onBack) {
      async function saveCurrentSet(signal) {
        if (savingSet || signal?.aborted) return false;
        const controller = new win.AbortController(); savingSet = controller;
        const cancel = () => controller.abort(); signal?.addEventListener('abort', cancel, { once: true });
        try {
        captureCardGeometry();
        if ([...cardNotes.values()].some(list => list.some(note => note.pending))) throw new Error(L('finish_recording_to_save', 'Finish the recording before saving this set.'));
        const saved = { ...pack, options, reviewItemIds: [...review], items: pack.items.map(item => ({ ...item, annotations: cardNotes.get(item.id) || item.annotations || [] })) };
        const blob = new win.Blob([core.serializePack(saved)], { type: 'application/json' });
        if (blob.size > core.LIMITS.setFileBytes) throw new Error(L('set_save_too_large', 'This set exceeds 32 MB. Use Save annotations on individual cards to keep your notes.'));
        const snapshot = editGuard.snapshot();
        const url = win.URL.createObjectURL(blob), link = doc.createElement('a');
        link.href = url; link.download = 'word-practice.json';
        try { doc.body.appendChild(link); link.click(); } finally { link.remove(); win.setTimeout(() => win.URL.revokeObjectURL(url), 30000); }
        setLabel(status, 'download_started', 'Download started');
        const confirmed = await confirmWordSetDownload(doc, L, editGuard, snapshot, controller.signal);
        if (!dead) setLabel(status, confirmed ? 'download_confirmed' : 'download_unconfirmed', confirmed ? 'Download confirmed. Your current word set changes are marked as saved.' : 'Download not confirmed. Your unsaved changes are still protected.');
        return confirmed;
        } finally { signal?.removeEventListener('abort', cancel); if (savingSet === controller) savingSet = null; }
      }
      button(L('save_set', 'Save word set'), async () => {
        try { await saveCurrentSet(); } catch (error) { status.textContent = error.message || L('set_invalid_file', 'Choose a valid word set JSON file.'); }
      }, roundButtons);
      const fileInput = make('input', null, '', roundButtons);
      fileInput.type = 'file'; fileInput.accept = '.json,application/json'; fileInput.hidden = true;
      fileInput.setAttribute('aria-label', L('open_set', 'Open word set'));
      let attempt = 0;
      const openSet = button(L('open_set', 'Open word set'), () => {
        attempt++; openingSet?.abort(); openSet.removeAttribute('aria-busy');
        running = false; updateTimer(); schedule(); stopAudio();
        fileInput.value = ''; fileInput.click();
      }, roundButtons);
      fileInput.addEventListener('cancel', () => { if (!dead) openSet.focus(); });
      fileInput.addEventListener('change', async () => {
        openingSet?.abort();
        openingSet = new win.AbortController();
        const signal = openingSet.signal;
        const token = ++attempt, file = fileInput.files?.[0];
        if (!file) { openSet.focus(); return; }
        openSet.setAttribute('aria-busy', 'true');
        try {
          const imported = await readWordSetFile(file, core, L);
          if (dead || token !== attempt) return;
          const nextSequence = core.createSequence(imported, imported.options);
          if (!nextSequence.length) throw new Error(L('empty', 'No words match this activity.'));
          if (!await allowWordSetOpen(doc, L, editGuard, saveCurrentSet, signal) || dead || token !== attempt) { if (!dead && token === attempt) openSet.focus(); return; }
          // Build the next player offscreen first so a failed import never
          // clears the visible deck or discards edits on its current card.
          const next = host.cloneNode(false);
          mountPlayer(next, imported, imported.options, nextSequence, core, { ...hooks, audioIssues: core.audioIssueCounts(imported) });
          destroy(); host.replaceWith(next); doc.title = imported.title;
          setLabel(next.querySelector('.awp-status'), 'set_opened', 'Word set opened.');
          const heading = next.querySelector('h1'); heading.tabIndex = -1; heading.focus();
        } catch (error) {
          if (!dead && token === attempt) { status.textContent = error.message || L('set_invalid_file', 'Choose a valid word set JSON file.'); openSet.focus(); }
        } finally {
          if (!dead && token === attempt) openSet.removeAttribute('aria-busy');
        }
      });
    }
    const roundPanel = make('div', null, 'awp-round-actions', roundButtons);
    const roundHeading = make('h2', L('round_finished', 'Round complete'), '', roundPanel);
    roundHeading.tabIndex = -1; roundHeading.hidden = true;
    const roundStats = make('p', '', 'awp-round-stats', roundPanel);
    roundStats.hidden = true;
    const roundMeter = make('div', null, 'awp-round-meter', roundPanel);
    roundMeter.setAttribute('data-awp-round-meter', '1');
    roundMeter.setAttribute('aria-hidden', 'true');
    roundMeter.hidden = true;
    const noMarks = make('p', L('no_marked_words', 'No words marked for review.'), 'awp-note', roundPanel);
    noMarks.hidden = true;
    const roundActions = make('div', null, 'awp-row awp-round-controls', roundPanel);
    const newRound = button(L('new_round', 'New round'), () => startRound(pack, options), roundActions);
    const reviewRound = button(L('start_review', 'Start review ({count})', { count: 0 }), () => startRound({ items: markedCards() }, { ...options, repetitions: 1 }), roundActions);
    const copyMarked = button(L('copy_marked', 'Copy marked words'), () => {
      const words = markedCards().map(item => item.word).filter(Boolean);
      if (!words.length) return;
      const text = words.join(', ');
      if (win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
        win.navigator.clipboard.writeText(text).then(
          () => { status.textContent = L('copied_marked', 'Copied marked words: {words}', { words: text }); },
          () => { status.textContent = L('marked_words_list', 'Marked words: {words}', { words: text }); }
        );
      } else {
        status.textContent = L('marked_words_list', 'Marked words: {words}', { words: text });
      }
    }, roundActions, 'awp-copy-marked');
    copyMarked.setAttribute('data-awp-copy-marked', '1');
    copyMarked.hidden = true;
    function buildLessonSummaryText() {
      const practicedCount = sequence.length;
      const markedWords = markedCards().map(item => item.word).filter(Boolean);
      const solidCount = Math.max(0, practicedCount - markedWords.length);
      const solidPct = Math.round((solidCount / Math.max(1, practicedCount)) * 100);
      const mins = Math.floor(roundElapsedSec / 60), secs = roundElapsedSec % 60;
      const elapsedStr = mins + ':' + (secs < 10 ? '0' : '') + secs;
      const lines = [
        (pack.title || 'Word Practice') + ' — Lesson Summary',
        'Cards practiced: ' + practicedCount + (roundElapsedSec >= 3 ? (' in ' + elapsedStr + ' (' + Math.max(1, Math.round((practicedCount * 60) / roundElapsedSec)) + ' cards/min)') : ''),
        'Solid: ' + solidCount + '/' + practicedCount + ' (' + solidPct + '%)',
        markedWords.length ? ('Marked for review (' + markedWords.length + '): ' + markedWords.join(', ')) : 'Marked for review: None (all clear)',
      ];
      const heartEntries = [];
      heartedCharsByItem.forEach((charSet, itemId) => {
        if (!charSet || !charSet.size) return;
        const it = items.get(itemId);
        if (!it || !it.word) return;
        const letters = [...charSet].sort((a, b) => a - b).map(i => it.word[i]).filter(Boolean);
        if (letters.length) heartEntries.push(it.word + ' (' + letters.join(', ') + ')');
      });
      if (heartEntries.length) lines.push('Heart letters marked: ' + heartEntries.join('; '));
      if (usedScaffolds.has('Morphemes') && markedWords.length) {
        const morphNotes = markedWords.map(w => {
          const mp = splitMorphemes(w);
          if (!mp.prefix && !mp.suffix) return '';
          const parts = [mp.prefix ? mp.prefix + '-' : '', mp.base, mp.suffix ? '-' + mp.suffix : ''].filter(Boolean);
          return w + ' (' + parts.join(' + ') + ')';
        }).filter(Boolean);
        if (morphNotes.length) lines.push('Morpheme breakdown (review): ' + morphNotes.join('; '));
      }
      if (usedScaffolds.size) lines.push('Scaffolds used: ' + [...usedScaffolds].join(', '));
      return lines.join('\n');
    }
    const copySummary = button(L('copy_summary', 'Copy lesson summary'), () => {
      const summaryText = buildLessonSummaryText();
      copySummary.dataset.awpLastSummary = summaryText;
      const summaryLines = summaryText.split('\n');
      if (win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
        win.navigator.clipboard.writeText(summaryText).then(
          () => { status.textContent = L('copied_summary', 'Copied lesson summary to clipboard.'); },
          () => { status.textContent = L('summary_ready', 'Lesson summary ready: ') + summaryLines[1] + ' · ' + summaryLines[2]; }
        );
      } else {
        status.textContent = L('summary_ready', 'Lesson summary ready: ') + summaryLines[1] + ' · ' + summaryLines[2];
      }
    }, roundActions, 'awp-copy-summary');
    copySummary.setAttribute('data-awp-copy-summary', '1');
    copySummary.hidden = true;
    const downloadSummary = button(L('download_summary', 'Download summary'), () => {
      const summaryText = buildLessonSummaryText();
      downloadSummary.dataset.awpLastDownloadBytes = String(summaryText.length);
      if (win.URL && typeof win.URL.createObjectURL === 'function') {
        const blob = new win.Blob([summaryText], { type: 'text/plain;charset=utf-8' });
        const url = win.URL.createObjectURL(blob);
        const link = doc.createElement('a');
        link.href = url;
        link.download = 'word-practice-summary.txt';
        try { doc.body.appendChild(link); link.click(); } finally { link.remove(); win.setTimeout(() => { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 10000); }
      }
      status.textContent = L('downloaded_summary', 'Lesson summary downloaded.');
    }, roundActions, 'awp-download-summary');
    downloadSummary.setAttribute('data-awp-download-summary', '1');
    downloadSummary.hidden = true;
    const keyHelp = make('details', null, 'awp-key-help awp-note', footer);
    make('summary', L('keyboard_shortcuts', 'Keyboard shortcuts'), '', keyHelp);
    make('p', options.autoAdvance ? L('keys_help_timed', 'Arrow keys or Page Up/Down: move · Space: start or pause timer · R: reveal · H/S/B: word/sounds/blend · L: slow · T/1–9: tap sound · C: card style · V: transition · G: all slides · Y: vowels · E: boxes · K: whiteboard · I: DI phase · W: think timer · P: pointer · U: reading guide · X: 16:9 frame · Z: focus stage · .: pause screen · −/+: text size · M: review · F: full screen · ?: shortcuts') : L('keys_help_manual', 'Arrow keys or Page Up/Down: move · Space: next card · R: reveal · H/S/B: word/sounds/blend · L: slow · T/1–9: tap sound · C: card style · V: transition · G: all slides · Y: vowels · E: boxes · K: whiteboard · I: DI phase · W: think timer · P: pointer · U: reading guide · X: 16:9 frame · Z: focus stage · .: pause screen · −/+: text size · M: review · F: full screen · ?: shortcuts'), 'awp-note', keyHelp);
    const coarse = (() => { try { return !!(win.matchMedia && win.matchMedia('(any-pointer: coarse)').matches); } catch (_) { return false; } })();
    if (coarse) make('p', L('touch_help', 'Touch screens: tap the card to reveal, tap again for the next card, or swipe to move.'), 'awp-note awp-touch-help', footer);
    const status = make('p', '', 'awp-status'); status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
    function current() { return items.get(sequence[index] && sequence[index].itemId); }
    // "Start with the meaning": the clue first, the word on reveal.
    function meaningFirst() { return options.mode === 'vocabulary' && options.vocabularyFirst === 'meaning' && core.hasMeaning(current(), options); }
    function blendPrompt() { return options.mode === 'blend' && !revealed && !!current()?.phonemes.length; }
    function updatePrimaryAction() {
      const canReveal = !reveal.hidden && !reveal.disabled;
      reveal.classList.toggle('awp-primary', canReveal);
      next.classList.toggle('awp-primary', !canReveal);
    }
    function syncPhonemeTapState(item) {
      const tiles = card.querySelectorAll('.awp-phoneme-btn');
      tiles.forEach((tile, i) => {
        const idxAttr = Number(tile.dataset.awpPhonemeIndex);
        const pos = Number.isFinite(idxAttr) ? idxAttr : i;
        tile.dataset.awpTapped = tappedPhonemes.has(pos) ? 'true' : 'false';
      });
      const allPhonemesTapped = !!(item && item.phonemes.length && item.phonemes.every((_, i) => tappedPhonemes.has(i)));
      const allTapped = allPhonemesTapped && !blendButton.hidden && !blendButton.disabled;
      if (allTapped) blendButton.dataset.awpBlendReady = 'true';
      else blendButton.removeAttribute('data-awp-blend-ready');
      if (blendPrompt() && allPhonemesTapped && !reveal.hidden && !reveal.disabled) reveal.dataset.awpBlendReady = 'true';
      else reveal.removeAttribute('data-awp-blend-ready');
      const blendNote = blendPrompt() ? card.querySelector('.awp-note') : null;
      if (blendNote && item && item.phonemes.length) {
        const tappedCnt = item.phonemes.reduce((sum, _, i) => sum + (tappedPhonemes.has(i) ? 1 : 0), 0);
        if (allPhonemesTapped) {
          blendNote.textContent = L('blend_ready', 'All {total} sounds tapped — press Show word or T to blend!', { total: item.phonemes.length });
          blendNote.dataset.awpBlendReady = 'true';
        } else if (tappedCnt > 0) {
          blendNote.textContent = L('blend_tap_progress', '{done} of {total} sounds tapped', { done: tappedCnt, total: item.phonemes.length });
          blendNote.removeAttribute('data-awp-blend-ready');
        } else {
          blendNote.textContent = L('blend_help', 'Say the sounds, then blend the word.');
          blendNote.removeAttribute('data-awp-blend-ready');
        }
      }
    }
    function updateAudioControls() {
      const item = current(), hideAnswer = (options.mode === 'sentence' || meaningFirst()) && !revealed;
      wordButton.hidden = !options.includeAudio || hideAnswer || blendPrompt(); soundsButton.hidden = !options.includeAudio || hideAnswer;
      wordButton.disabled = !item || !core.safeAudio(item.wordAudio);
      soundsButton.disabled = !item || !item.phonemes.length || item.phonemes.some(sound => !core.safeAudio(sound.audio));
      blendButton.hidden = !options.includeAudio || hideAnswer || blendPrompt();
      blendButton.disabled = wordButton.disabled || soundsButton.disabled;
      const hasExtSlow = !!host.querySelector('[data-pe-read-slow]');
      const hasAnyCardAudio = (!wordButton.hidden && !wordButton.disabled) || (!soundsButton.hidden && !soundsButton.disabled);
      slowButton.hidden = hasExtSlow || !hasAnyCardAudio;
      slowButton.disabled = slowButton.hidden;
      slowButton.setAttribute('aria-pressed', host.getAttribute('data-awp-slow') === 'true' ? 'true' : 'false');
      syncPhonemeTapState(item);
    }
    function restoreToolbarFocus(focused) {
      if (focused && toolbar.contains(focused) && (focused.disabled || focused.hidden)) {
        stage.focus({ preventScroll: true }); stage.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
      }
    }
    function isGlobalMuted() {
      try {
        if (typeof win.__alloIsGlobalMuted === 'function' && win.__alloIsGlobalMuted()) return true;
        if (typeof win.isAlloMuted === 'function' && win.isAlloMuted()) return true;
        if (win._alloGlobalMute === true) return true;
        if (win.localStorage && (win.localStorage.getItem('alloflow-global-muted') === '1' || win.localStorage.getItem('alloflow_muted') === '1' || win.localStorage.getItem('alloflow_muted') === 'true')) return true;
      } catch (_) {}
      return false;
    }
    function setActivePhoneme(activeIndex) {
      const nodes = card.querySelectorAll('.awp-phoneme');
      for (let i = 0; i < nodes.length; i++) {
        if (activeIndex === 'all' || i === activeIndex) nodes[i].setAttribute('data-awp-active', 'true');
        else nodes[i].removeAttribute('data-awp-active');
      }
    }
    function clearPlayingButtons() {
      wordButton.removeAttribute('data-awp-playing');
      soundsButton.removeAttribute('data-awp-playing');
      blendButton.removeAttribute('data-awp-playing');
    }
    function stopAudio() {
      audioRun++;
      if (audioTimer) { win.clearTimeout(audioTimer); audioTimer = null; }
      if (audio) { audio.pause(); audio.removeAttribute('src'); audio.load(); audio = null; }
      if (finishAudio) { finishAudio(); finishAudio = null; }
      setActivePhoneme(-1);
      clearPlayingButtons();
    }
    async function playClips(clips, playOptions = {}) {
      stopAudio();
      if (isGlobalMuted()) return;
      if (!clips.length || clips.some(clip => !core.safeAudio(clip))) { setLabel(status, 'recording_unavailable', 'The complete recording is not available for this word.'); return; }
      const run = audioRun;
      const isSequence = playOptions.sequence === true || clips.length > 1;
      const slow = host.getAttribute('data-awp-slow') === 'true';
      // Even-beat phoneme cadence: short stop consonants (/b/, /d/, /t/, /k/) pad up to a steady beat
      // slot while longer continuants (/s/, /m/, /sh/) still keep a clean breathing gap before the next sound.
      const minSlotMs = slow ? 960 : 720;
      const minGapMs = slow ? 420 : 300;
      const triggerButton = playOptions.trigger || (isSequence ? soundsButton : wordButton);
      if (triggerButton) triggerButton.setAttribute('data-awp-playing', 'true');
      const elements = isSequence ? clips.map(clip => {
        const el = new win.Audio(clip);
        try { el.preload = 'auto'; if (typeof el.load === 'function') el.load(); } catch (_) {}
        return el;
      }) : null;
      for (let i = 0; i < clips.length; i++) {
        if (dead || run !== audioRun) return;
        const sound = elements ? elements[i] : new win.Audio(clips[i]);
        audio = sound;
        try { sound.preservesPitch = true; sound.playbackRate = slow ? 0.75 : 1; } catch (_) {}
        if (isSequence) setActivePhoneme(playOptions.blendEnd && i === clips.length - 1 ? 'all' : i);
        else if (typeof playOptions.activeIndex === 'number' && playOptions.activeIndex >= 0) setActivePhoneme(playOptions.activeIndex);
        const startedAt = Date.now();
        const ok = await new Promise(resolve => {
          let settled = false;
          let wd = null;
          const clearWd = () => { if (wd !== null) { try { win.clearTimeout(wd); } catch (_) {} wd = null; } };
          const done = value => { if (settled) return; settled = true; clearWd(); sound.onended = null; sound.onerror = null; sound.onloadedmetadata = null; resolve(value); };
          const armWd = () => {
            clearWd();
            const rate = slow ? 0.75 : 1;
            const dur = Number.isFinite(sound.duration) && sound.duration > 0 ? sound.duration : 4;
            const ms = Math.max(4500, Math.min(20000, Math.ceil((dur / rate) * 1000) + 1800));
            wd = win.setTimeout(() => { if (!settled) { try { sound.pause(); } catch (_) {} done(run === audioRun); } }, ms);
          };
          finishAudio = () => done(false);
          sound.onended = () => done(true);
          sound.onerror = () => done(false);
          sound.onloadedmetadata = () => { if (!settled) armWd(); };
          try {
            const promise = sound.play();
            if (promise && promise.catch) promise.catch(() => done(false));
            if (!settled) armWd();
          } catch (_) { done(false); }
        });
        if (!ok) {
          if (!dead && run === audioRun) { setActivePhoneme(-1); clearPlayingButtons(); setLabel(status, 'recording_failed', 'This browser could not play the recording.'); }
          return;
        }
        if (isSequence && i < clips.length - 1) {
          const wallMs = Math.max(0, Date.now() - startedAt);
          const mediaMs = Number.isFinite(sound.duration) && sound.duration > 0 && sound.duration < 30
            ? sound.duration * 1000
            : (Number.isFinite(sound.currentTime) && sound.currentTime > 0 && sound.currentTime < 30 ? sound.currentTime * 1000 : 0);
          const elapsedMs = Math.max(wallMs, mediaMs);
          const isPreBlendGap = playOptions.blendEnd && i === clips.length - 2;
          const waitMs = isPreBlendGap
            ? Math.max(slow ? 620 : 460, Math.round(minSlotMs - elapsedMs))
            : Math.max(minGapMs, Math.round(minSlotMs - elapsedMs));
          const kept = await new Promise(resolve => {
            let settled = false;
            const doneWait = value => { if (settled) return; settled = true; if (audioTimer) { win.clearTimeout(audioTimer); audioTimer = null; } resolve(value); };
            finishAudio = () => doneWait(false);
            audioTimer = win.setTimeout(() => doneWait(true), waitMs);
          });
          if (!kept || dead || run !== audioRun) return;
        }
      }
      if (run === audioRun) { audio = null; finishAudio = null; setActivePhoneme(-1); clearPlayingButtons(); }
    }
    const ZOOM_STEPS = [0.85, 1, 1.2, 1.4];
    function syncZoomButtons() {
      const cur = Number(options.cardTextScale) || 1;
      zoomDownBtn.disabled = cur <= ZOOM_STEPS[0] + 0.001;
      zoomUpBtn.disabled = cur >= ZOOM_STEPS[ZOOM_STEPS.length - 1] - 0.001;
    }
    function stepTextScale(delta) {
      const cur = Number(options.cardTextScale) || 1;
      let nextScale = cur;
      if (delta > 0) {
        nextScale = ZOOM_STEPS.find(s => s > cur + 0.001) ?? ZOOM_STEPS[ZOOM_STEPS.length - 1];
      } else {
        const below = ZOOM_STEPS.filter(s => s < cur - 0.001);
        nextScale = below.length ? below[below.length - 1] : ZOOM_STEPS[0];
      }
      if (Math.abs(nextScale - cur) < 0.001) return;
      options = core.normalizeOptions({ ...options, cardTextScale: nextScale });
      playerAppearance.setOptions(options);
      styleCardSurface(stage, options, core);
      syncZoomButtons();
      syncStageScrollCue();
      if (typeof hooks.onAppearanceChange === 'function') hooks.onAppearanceChange({ cardTextScale: nextScale });
      status.textContent = L('card_text_size', 'Card text size') + ': ' + Math.round(nextScale * 100) + '%';
    }
    function hidePointerVisuals() {
      laserDot.hidden = true;
      spotLayer.hidden = true;
      readingGuide.hidden = true;
      shadePanel.hidden = true;
    }
    function syncGuideVisibility() {
      if (guideOn && !blankScreenOn && !overviewOpen && !shortcutsOpen && !lightboxOpen && !boardOpen) {
        if (!readingGuide.style.top) readingGuide.style.top = '45%';
        readingGuide.hidden = false;
      } else {
        readingGuide.hidden = true;
      }
      if (spotOn && !blankScreenOn && !overviewOpen && !shortcutsOpen && !lightboxOpen && !boardOpen) {
        spotLayer.style.setProperty('--awp-spot-r', SPOT_RADII[spotRadiusIdx] + 'px');
        spotLayer.dataset.awpSpotRadius = String(SPOT_RADII[spotRadiusIdx]);
        spotLayer.hidden = false;
      } else {
        spotLayer.hidden = true;
      }
      if (shadeOn && !blankScreenOn && !overviewOpen && !shortcutsOpen && !lightboxOpen && !boardOpen) {
        shadePanel.hidden = false;
        shadePanel.style.height = (100 - shadeTopPct) + '%';
        shadeHandle.setAttribute('aria-valuenow', String(shadeTopPct));
      } else {
        shadePanel.hidden = true;
      }
    }
    function stepSpotRadius(delta) {
      spotRadiusIdx = Math.max(0, Math.min(SPOT_RADII.length - 1, spotRadiusIdx + (delta >= 0 ? 1 : -1)));
      syncGuideVisibility();
      status.textContent = L('spotlight_size', 'Spotlight size') + ': ' + SPOT_RADII[spotRadiusIdx] + 'px';
    }
    function toggleSpotlight(force) {
      spotOn = typeof force === 'boolean' ? force : !spotOn;
      if (spotOn) usedScaffolds.add('Spotlight');
      stage.dataset.awpSpotOn = spotOn ? 'true' : 'false';
      spotBtn.setAttribute('aria-pressed', String(spotOn));
      syncToolsBadge();
      syncGuideVisibility();
      status.textContent = spotOn
        ? L('spotlight_on', 'Spotlight on. Move pointer to focus, press [ or ] to resize.')
        : L('spotlight_off', 'Spotlight off.');
    }
    function setShadeTopPct(pct) {
      shadeTopPct = Math.max(10, Math.min(95, Math.round(Number(pct) || 50)));
      syncGuideVisibility();
    }
    function toggleShade(force) {
      shadeOn = typeof force === 'boolean' ? force : !shadeOn;
      if (shadeOn) usedScaffolds.add('Reveal Shade');
      stage.dataset.awpShadeOn = shadeOn ? 'true' : 'false';
      shadeBtn.setAttribute('aria-pressed', String(shadeOn));
      syncToolsBadge();
      syncGuideVisibility();
      status.textContent = shadeOn
        ? L('reveal_shade_on', 'Reveal shade on — drag the handle or press Up/Down arrows.')
        : L('reveal_shade_off', 'Reveal shade off.');
    }
    function playThinkChime() {
      if (!thinkChimeOn || isGlobalMuted()) return;
      thinkBadge.dataset.awpChimePlayed = '1';
      const AC = win.AudioContext || win.webkitAudioContext;
      if (typeof AC !== 'function') return;
      try {
        const ctx = new AC();
        const now = ctx.currentTime;
        [[523.25, 0], [659.25, 0.14]].forEach(([freq, delay]) => {
          const osc = ctx.createOscillator(), gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + delay);
          gain.gain.setValueAtTime(0.0001, now + delay);
          gain.gain.exponentialRampToValueAtTime(0.09, now + delay + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.36);
          osc.connect(gain); gain.connect(ctx.destination);
          osc.start(now + delay); osc.stop(now + delay + 0.38);
        });
        win.setTimeout(() => { try { ctx.close(); } catch (_) {} }, 900);
      } catch (_) {}
    }
    function formatThinkClock(sec) {
      const s = Math.max(0, Math.floor(Number(sec) || 0));
      const m = Math.floor(s / 60);
      const rem = s % 60;
      return m + ':' + (rem < 10 ? '0' : '') + rem;
    }
    function stopThinkInterval() {
      if (thinkHandle !== null) { try { win.clearInterval(thinkHandle); } catch (_) {} thinkHandle = null; }
      thinkRunning = false;
    }
    function syncThinkUi() {
      thinkPresetButtons.forEach(b => b.setAttribute('aria-pressed', String(thinkTotalSec > 0 && Number(b.getAttribute('data-awp-think-preset')) === thinkTotalSec)));
      const hasActive = thinkTotalSec > 0;
      thinkPauseBtn.disabled = !hasActive || thinkRemSec === 0;
      thinkPauseBtn.textContent = thinkRunning ? L('pause_timer', 'Pause timer') : L('resume_timer', 'Resume timer');
      thinkResetBtn.disabled = !hasActive;
      const showBadge = hasActive && !blankScreenOn && !overviewOpen && !shortcutsOpen && !lightboxOpen && !boardOpen;
      thinkBadge.hidden = !showBadge;
      if (hasActive) {
        const done = thinkRemSec === 0;
        thinkBadge.dataset.awpThinkDone = done ? 'true' : 'false';
        thinkBadge.textContent = done ? L('think_time_up', '0:00 · Time\u2019s up!') : ('\u23f1 ' + formatThinkClock(thinkRemSec));
        const pct = thinkTotalSec > 0 ? Math.round((thinkRemSec / thinkTotalSec) * 100) : 0;
        thinkBadge.style.setProperty('--awp-think-pct', pct + '%');
      } else {
        thinkBadge.removeAttribute('data-awp-think-done');
      }
    }
    function clearThinkTimer() {
      stopThinkInterval();
      thinkTotalSec = 0;
      thinkRemSec = 0;
      syncThinkUi();
    }
    function startThinkTimer(secs) {
      stopThinkInterval();
      thinkTotalSec = Math.max(1, Math.round(Number(secs) || 5));
      thinkRemSec = thinkTotalSec;
      thinkRunning = true;
      syncThinkUi();
      thinkHandle = win.setInterval(() => {
        if (dead || !thinkRunning) return;
        if (thinkRemSec > 0) {
          thinkRemSec -= 1;
          syncThinkUi();
          if (thinkRemSec === 0) {
            stopThinkInterval();
            syncThinkUi();
            playThinkChime();
            status.textContent = L('think_time_up_status', 'Think timer complete.');
          }
        } else {
          stopThinkInterval();
          syncThinkUi();
        }
      }, 1000);
    }
    function extendThinkTimer(extraSecs) {
      const add = Math.max(1, Math.round(Number(extraSecs) || 10));
      if (thinkTotalSec <= 0) { startThinkTimer(add); return; }
      const wasDone = thinkRemSec === 0;
      thinkTotalSec += add;
      thinkRemSec += add;
      if (wasDone) {
        thinkRunning = true;
        thinkHandle = win.setInterval(() => {
          if (dead || !thinkRunning) return;
          if (thinkRemSec > 0) {
            thinkRemSec -= 1;
            syncThinkUi();
            if (thinkRemSec === 0) {
              stopThinkInterval();
              syncThinkUi();
              playThinkChime();
              status.textContent = L('think_time_up_status', 'Think timer complete.');
            }
          } else {
            stopThinkInterval();
            syncThinkUi();
          }
        }, 1000);
      }
      syncThinkUi();
      status.textContent = L('think_extended_status', 'Added +{s}s to Think timer.', { s: add });
    }
    function toggleThinkPause() {
      if (!thinkTotalSec || thinkRemSec === 0) return;
      if (thinkRunning) {
        stopThinkInterval();
        syncThinkUi();
      } else {
        thinkRunning = true;
        syncThinkUi();
        thinkHandle = win.setInterval(() => {
          if (dead || !thinkRunning) return;
          if (thinkRemSec > 0) {
            thinkRemSec -= 1;
            syncThinkUi();
            if (thinkRemSec === 0) {
              stopThinkInterval();
              syncThinkUi();
              playThinkChime();
              status.textContent = L('think_time_up_status', 'Think timer complete.');
            }
          } else {
            stopThinkInterval();
            syncThinkUi();
          }
        }, 1000);
      }
    }
    function isVowelPhonemeLabel(raw) {
      const clean = String(raw || '').replace(/[^a-z\u00c0-\u024f]/gi, '').toLowerCase();
      if (!clean) return false;
      return /^(?:[aeiou\u00e0-\u00e6\u00e8-\u00ef\u00f2-\u00f6\u00f8-\u00fc]+|ai|ay|au|aw|ea|ee|ei|eu|ew|ey|ie|igh|eigh|oa|oe|oi|oo|ou|ow|oy|ue|ui|ar|er|ir|or|ur|ear|eer|air|ore|our|y)$/.test(clean);
    }
    function syncLessonClock() {
      lessonClockBtn.setAttribute('aria-pressed', String(lessonClockRunning));
      lessonClockBtn.textContent = (lessonClockRunning ? '\u23f1 ' : '\u23f8 ') + formatThinkClock(lessonElapsedSec);
    }
    syncLessonClock();
    lessonClockHandle = win.setInterval(() => {
      if (dead || !lessonClockRunning || blankScreenOn || doc.hidden) return;
      lessonElapsedSec += 1;
      syncLessonClock();
    }, 1000);
    function syllabifyWord(raw) {
      const clean = String(raw || '').trim();
      if (!/^[A-Za-z]{4,}$/.test(clean)) return [clean];
      const lower = clean.toLowerCase();
      const hasVowel = s => /[aeiouy]/i.test(s);
      const prefixes = ['under', 'inter', 'trans', 'super', 'over', 'anti', 'auto', 'fore', 'pre', 'dis', 'mis', 'non', 'sub', 'un', 're'];
      const suffixes = ['tion', 'sion', 'ment', 'ness', 'less', 'able', 'ible', 'ful', 'ing', 'est', 'ous', 'ive', 'ly'];
      let pre = '', suf = '', coreStart = 0, coreEnd = clean.length;
      for (const p of prefixes) {
        if (lower.startsWith(p) && (coreEnd - p.length) >= 3 && hasVowel(lower.slice(p.length))) {
          pre = clean.slice(0, p.length); coreStart = p.length; break;
        }
      }
      const afterPre = lower.slice(coreStart);
      for (const s of suffixes) {
        if (afterPre.endsWith(s) && (afterPre.length - s.length) >= 3 && hasVowel(afterPre.slice(0, afterPre.length - s.length))) {
          suf = clean.slice(coreEnd - s.length, coreEnd); coreEnd -= s.length; break;
        }
      }
      const coreStr = clean.slice(coreStart, coreEnd);
      const coreLow = coreStr.toLowerCase();
      const nuclei = [];
      const re = /[aeiouy]+/g;
      let m;
      while ((m = re.exec(coreLow)) !== null) nuclei.push([m.index, m.index + m[0].length]);
      if (nuclei.length > 1) {
        const last = nuclei[nuclei.length - 1];
        const isTrailingE = last[1] === coreLow.length && coreLow.slice(last[0], last[1]) === 'e';
        const isCle = isTrailingE && last[0] >= 2 && coreLow[last[0] - 1] === 'l' && !/[aeiouy]/.test(coreLow[last[0] - 2]);
        if (isTrailingE && !isCle) nuclei.pop();
      }
      const coreParts = [];
      if (nuclei.length <= 1) {
        if (coreStr) coreParts.push(coreStr);
      } else {
        const onsetBlends = new Set(['ch', 'sh', 'th', 'wh', 'ph', 'qu', 'bl', 'br', 'cl', 'cr', 'dr', 'fl', 'fr', 'gl', 'gr', 'pl', 'pr', 'sc', 'sk', 'sl', 'sm', 'sn', 'sp', 'st', 'sw', 'tr', 'tw']);
        const codaDigraphs = new Set(['ck', 'ng']);
        let pos = 0;
        for (let i = 0; i < nuclei.length - 1; i++) {
          const v1End = nuclei[i][1], v2Start = nuclei[i + 1][0];
          const cons = coreLow.slice(v1End, v2Start);
          let splitAt = v1End;
          if (cons.length === 0) splitAt = v1End;
          else if (cons.length === 1) splitAt = v1End;
          else if (cons.length === 2) {
            if (codaDigraphs.has(cons)) splitAt = v2Start;
            else if (onsetBlends.has(cons)) splitAt = v1End;
            else splitAt = v1End + 1;
          } else {
            const tail2 = cons.slice(-2);
            splitAt = onsetBlends.has(tail2) ? (v2Start - 2) : (v1End + 1);
          }
          if (splitAt > pos) { coreParts.push(coreStr.slice(pos, splitAt)); pos = splitAt; }
        }
        if (pos < coreStr.length) coreParts.push(coreStr.slice(pos));
      }
      const out = [];
      if (pre) out.push(pre);
      coreParts.forEach(p => { if (p) out.push(p); });
      if (suf) out.push(suf);
      return out.length ? out : [clean];
    }
    function classifySyllableType(syl) {
      const s = String(syl || '').toLowerCase().replace(/[^a-z]/g, '');
      if (!s) return null;
      if (/[^aeiouy]le$/.test(s) && s.length >= 3) return ['C-le', 'Consonant+le'];
      if (/(?:ai|ay|au|aw|ea|ee|ei|eu|ew|ey|ie|igh|oa|oe|oi|oo|ou|ow|oy|ue|ui)/.test(s)) return ['VT', 'Vowel team'];
      if (/[aeiou][^aeiouy]e$/.test(s) && s.length >= 3) return ['V-e', 'Silent-e'];
      if (/[aeiou]r(?:[^aeiou]|$)/.test(s)) return ['VR', 'R-controlled'];
      if (/[aeiouy]$/.test(s)) return ['OP', 'Open'];
      if (/[aeiouy]/.test(s)) return ['CL', 'Closed'];
      return null;
    }
    function applyVowelHighlight() {
      card.querySelectorAll('.awp-syllable-types,.awp-morpheme-chips,.awp-heart-hint').forEach(el => el.remove());
      card.querySelectorAll('span.awp-heart-ch').forEach(hc => {
        const parent = hc.parentNode;
        if (!parent) return;
        hc.replaceWith(doc.createTextNode(hc.textContent));
        parent.normalize();
      });
      card.querySelectorAll('mark.awp-vowel').forEach(mk => {
        const parent = mk.parentNode;
        if (!parent) return;
        mk.replaceWith(doc.createTextNode(mk.textContent));
        parent.normalize();
      });
      card.querySelectorAll('span.awp-syllable').forEach(sp => {
        const parent = sp.parentNode;
        if (!parent) return;
        sp.replaceWith(doc.createTextNode(sp.textContent));
        parent.normalize();
      });
      card.querySelectorAll('span.awp-morph-part').forEach(mp => {
        const parent = mp.parentNode;
        if (!parent) return;
        mp.replaceWith(doc.createTextNode(mp.textContent));
        parent.normalize();
      });
      card.querySelectorAll('.awp-phoneme[data-awp-vowel-tile]').forEach(el => el.removeAttribute('data-awp-vowel-tile'));
      if (morphemeOn) stage.dataset.awpMorphemes = 'true';
      else stage.removeAttribute('data-awp-morphemes');
      if (syllableOn) stage.dataset.awpSyllables = 'true';
      else stage.removeAttribute('data-awp-syllables');
      const wordEl = card.querySelector('.awp-word');
      if (morphemeOn && wordEl) {
        const rawMorphWord = String(wordEl.textContent || '').trim();
        const mWalker = doc.createTreeWalker(wordEl, 4), mNodes = [];
        while (mWalker.nextNode()) {
          const p = mWalker.currentNode.parentElement;
          if (p && !p.closest('.allo-anno-scope,span.awp-morph-part,script,style')) mNodes.push(mWalker.currentNode);
        }
        mNodes.forEach(node => {
          const val = node.nodeValue || '';
          if (!val) return;
          const tokens = val.split(/([A-Za-z]+)/);
          let changed = false;
          const frag = doc.createDocumentFragment();
          tokens.forEach(tok => {
            if (!tok) return;
            if (/^[A-Za-z]{4,}$/.test(tok)) {
              const mp = splitMorphemes(tok);
              if (mp.prefix || mp.suffix) {
                changed = true;
                [['prefix', mp.prefix], ['base', mp.base], ['suffix', mp.suffix]].forEach(([kind, txt]) => {
                  if (!txt) return;
                  const sp = doc.createElement('span');
                  sp.className = 'awp-morph-part';
                  sp.setAttribute('data-awp-morph', kind);
                  sp.textContent = txt;
                  frag.appendChild(sp);
                });
                return;
              }
            }
            frag.appendChild(doc.createTextNode(tok));
          });
          if (changed) node.replaceWith(frag);
        });
        if (/^[A-Za-z]{2,28}$/.test(rawMorphWord)) {
          const mp = rawMorphWord.length >= 4 ? splitMorphemes(rawMorphWord) : { prefix: '', base: rawMorphWord, suffix: '' };
          const chipRow = doc.createElement('div');
          chipRow.className = 'awp-morpheme-chips';
          chipRow.setAttribute('data-awp-morpheme-chips', '1');
          chipRow.setAttribute('aria-hidden', 'true');
          if (mp.prefix || mp.suffix) {
            [['prefix', 'PRE', mp.prefix ? mp.prefix + '-' : ''], ['base', 'BASE', mp.base], ['suffix', 'SUF', mp.suffix ? '-' + mp.suffix : '']].forEach(([kind, code, text]) => {
              if (!text) return;
              const chip = doc.createElement('span');
              chip.className = 'awp-morph-chip';
              chip.setAttribute('data-awp-morph', kind);
              const b = doc.createElement('b');
              b.textContent = code;
              chip.append(b, doc.createTextNode(' ' + text));
              chipRow.appendChild(chip);
            });
          } else {
            const chip = doc.createElement('span');
            chip.className = 'awp-morph-chip';
            chip.setAttribute('data-awp-morph', 'base');
            const b = doc.createElement('b');
            b.textContent = 'BASE';
            chip.append(b, doc.createTextNode(' ' + rawMorphWord + ' (single base word — no prefix or suffix)'));
            chipRow.appendChild(chip);
          }
          wordEl.insertAdjacentElement('afterend', chipRow);
        }
      }
      if (syllableOn && wordEl) {
        const rawSingleWord = String(wordEl.textContent || '').trim();
        const sWalker = doc.createTreeWalker(wordEl, 4), sNodes = [];
        while (sWalker.nextNode()) {
          const p = sWalker.currentNode.parentElement;
          if (p && !p.closest('.allo-anno-scope,span.awp-syllable,script,style')) sNodes.push(sWalker.currentNode);
        }
        sNodes.forEach(node => {
          const val = node.nodeValue || '';
          if (!val) return;
          const tokens = val.split(/([A-Za-z]+)/);
          let changed = false;
          const frag = doc.createDocumentFragment();
          tokens.forEach(tok => {
            if (!tok) return;
            if (/^[A-Za-z]{4,}$/.test(tok)) {
              const parts = syllabifyWord(tok);
              if (parts.length > 1) {
                changed = true;
                parts.forEach(part => {
                  const sp = doc.createElement('span');
                  sp.className = 'awp-syllable';
                  sp.textContent = part;
                  frag.appendChild(sp);
                });
                return;
              }
            }
            frag.appendChild(doc.createTextNode(tok));
          });
          if (changed) node.replaceWith(frag);
        });
        if (/^[A-Za-z]{2,28}$/.test(rawSingleWord)) {
          const tagParts = syllabifyWord(rawSingleWord);
          const tags = tagParts.map(p => [p, classifySyllableType(p)]).filter(([, t]) => !!t);
          if (tags.length) {
            const SYL_EXPLAIN = {
              CL: 'Closed — vowel closed in by a consonant (short vowel)',
              OP: 'Open — ends in a vowel (long vowel)',
              'V-e': 'Silent-e — final e makes the vowel long',
              VR: 'R-controlled — vowel sound shaped by r',
              VT: 'Vowel team — two vowels work together',
              'C-le': 'Consonant+le — final stable syllable'
            };
            const tagRow = doc.createElement('div');
            tagRow.className = 'awp-syllable-types';
            tagRow.setAttribute('data-awp-syllable-types', '1');
            tagRow.setAttribute('aria-hidden', 'true');
            const countChip = doc.createElement('span');
            countChip.className = 'awp-syl-count';
            countChip.textContent = tags.length === 1 ? '1 syllable' : tags.length + ' syllables';
            tagRow.appendChild(countChip);
            tags.forEach(([part, [code, fullLabel]]) => {
              const chip = doc.createElement('span');
              chip.className = 'awp-syl-tag';
              chip.setAttribute('data-awp-syl-type', code);
              chip.title = part + ': ' + (SYL_EXPLAIN[code] || fullLabel);
              chip.appendChild(doc.createTextNode(part + ' '));
              const b = doc.createElement('b');
              b.textContent = fullLabel;
              chip.appendChild(b);
              tagRow.appendChild(chip);
            });
            wordEl.insertAdjacentElement('afterend', tagRow);
          }
        }
      }
      if (vowelHighlightOn) {
        stage.dataset.awpVowelHighlight = 'true';
        card.querySelectorAll('.awp-phoneme').forEach(el => {
          if (isVowelPhonemeLabel(el.textContent)) el.dataset.awpVowelTile = 'true';
        });
        if (wordEl) {
          const walker = doc.createTreeWalker(wordEl, 4), textNodes = [];
          while (walker.nextNode()) {
            const p = walker.currentNode.parentElement;
            if (p && !p.closest('.allo-anno-scope,mark.awp-vowel,script,style')) textNodes.push(walker.currentNode);
          }
          const vowelRe = /[aeiou\u00e0-\u00e6\u00e8-\u00ef\u00f2-\u00f6\u00f8-\u00fc]/i;
          const letterRe = /[a-z\u00c0-\u024f]/i;
          textNodes.forEach(node => {
            const val = node.nodeValue || '';
            if (!val) return;
            const frag = doc.createDocumentFragment();
            let buf = '', changed = false;
            const flush = () => { if (buf) { frag.appendChild(doc.createTextNode(buf)); buf = ''; } };
            for (let i = 0; i < val.length; i++) {
              const ch = val[i];
              const prev = i > 0 ? val[i - 1] : '';
              const isY = (ch === 'y' || ch === 'Y') && letterRe.test(prev);
              if (vowelRe.test(ch) || isY) {
                flush();
                const mk = doc.createElement('mark');
                mk.className = 'awp-vowel';
                mk.textContent = ch;
                frag.appendChild(mk);
                changed = true;
              } else {
                buf += ch;
              }
            }
            if (!changed) return;
            flush();
            node.replaceWith(frag);
          });
        }
      } else {
        stage.removeAttribute('data-awp-vowel-highlight');
      }
      if (heartModeOn) stage.dataset.awpHeartMode = 'true';
      else stage.removeAttribute('data-awp-heart-mode');
      if (heartModeOn && wordEl && current()) {
        const item = current();
        const hWalker = doc.createTreeWalker(wordEl, 4), hNodes = [];
        while (hWalker.nextNode()) {
          const p = hWalker.currentNode.parentElement;
          if (p && !p.closest('.allo-anno-scope,span.awp-heart-ch,script,style')) hNodes.push(hWalker.currentNode);
        }
        let chIdx = 0;
        const hSet = heartedCharsByItem.get(item.id) || new Set();
        const heartHint = doc.createElement('div');
        heartHint.className = 'awp-heart-hint';
        heartHint.setAttribute('data-awp-heart-hint', '1');
        heartHint.setAttribute('aria-hidden', 'true');
        const updateHeartHint = () => {
          const n = (heartedCharsByItem.get(item.id) || hSet).size;
          heartHint.textContent = n
            ? '\u2665 ' + n + (n === 1 ? ' tricky letter marked — click a letter to toggle' : ' tricky letters marked — click a letter to toggle')
            : '\u2665 Heart Words — click any tricky letter above to mark it';
        };
        hNodes.forEach(node => {
          const val = node.nodeValue || '';
          if (!val) return;
          const frag = doc.createDocumentFragment();
          for (let i = 0; i < val.length; i++) {
            const ch = val[i];
            const idxHere = chIdx++;
            if (/\s/.test(ch)) { frag.appendChild(doc.createTextNode(ch)); continue; }
            const sp = doc.createElement('span');
            sp.className = 'awp-heart-ch';
            sp.setAttribute('role', 'button');
            sp.setAttribute('tabindex', '0');
            sp.setAttribute('data-awp-ch-idx', String(idxHere));
            sp.setAttribute('aria-label', L('heart_letter_label', 'Mark heart above letter {ch}', { ch }));
            const isHearted = hSet.has(idxHere);
            sp.setAttribute('aria-pressed', String(isHearted));
            if (isHearted) sp.dataset.awpHearted = 'true';
            sp.textContent = ch;
            const flipHeart = ev => {
              ev.preventDefault();
              ev.stopPropagation();
              let set = heartedCharsByItem.get(item.id);
              if (!set) { set = new Set(); heartedCharsByItem.set(item.id, set); }
              const nextOn = !set.has(idxHere);
              if (nextOn) set.add(idxHere); else set.delete(idxHere);
              sp.setAttribute('aria-pressed', String(nextOn));
              if (nextOn) sp.dataset.awpHearted = 'true'; else sp.removeAttribute('data-awp-hearted');
              updateHeartHint();
              status.textContent = nextOn
                ? L('heart_letter_on', 'Heart added above letter {ch}.', { ch })
                : L('heart_letter_off', 'Heart removed from letter {ch}.', { ch });
            };
            sp.addEventListener('click', flipHeart);
            sp.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') flipHeart(ev); });
            frag.appendChild(sp);
          }
          node.replaceWith(frag);
        });
        updateHeartHint();
        wordEl.insertAdjacentElement('afterend', heartHint);
      }
    }
    function toggleHeartMode(force) {
      heartModeOn = typeof force === 'boolean' ? force : !heartModeOn;
      if (heartModeOn) usedScaffolds.add('Heart Words');
      heartBtn.setAttribute('aria-pressed', String(heartModeOn));
      applyVowelHighlight();
      syncToolsBadge();
      status.textContent = heartModeOn
        ? L('heart_words_on', 'Heart Word mode on — click tricky letters to place a heart above them.')
        : L('heart_words_off', 'Heart Word mode off.');
    }
    function toggleSyllables(force) {
      syllableOn = typeof force === 'boolean' ? force : !syllableOn;
      if (syllableOn) usedScaffolds.add('Syllables');
      syllableBtn.setAttribute('aria-pressed', String(syllableOn));
      applyVowelHighlight();
      syncToolsBadge();
      status.textContent = syllableOn
        ? L('syllable_split_on', 'Syllable scoops on.')
        : L('syllable_split_off', 'Syllable scoops off.');
    }
    function toggleMorphemes(force) {
      morphemeOn = typeof force === 'boolean' ? force : !morphemeOn;
      if (morphemeOn) usedScaffolds.add('Morphemes');
      morphemeBtn.setAttribute('aria-pressed', String(morphemeOn));
      applyVowelHighlight();
      syncToolsBadge();
      status.textContent = morphemeOn
        ? L('morpheme_parts_on', 'Word parts highlight on (prefix / base / suffix).')
        : L('morpheme_parts_off', 'Word parts highlight off.');
    }
    function syncToolsBadge() {
      const count = [pointerOn, spotOn, guideOn, shadeOn, vowelHighlightOn, packHasVowelMarks && !vowelMarksOn, syllableOn, morphemeOn, heartModeOn, elkoninOn, diRibbonOn, thinkBarOn, widescreenOn].filter(Boolean).length;
      if (count > 0) toolsToggleBtn.dataset.awpToolsActive = String(count);
      else toolsToggleBtn.removeAttribute('data-awp-tools-active');
      clearToolsBtn.hidden = count === 0;
    }
    function resetClassroomTools() {
      if (pointerOn) togglePointer(false);
      if (spotOn) toggleSpotlight(false);
      if (guideOn) toggleReadingGuide(false);
      if (shadeOn) toggleShade(false);
      if (vowelHighlightOn) toggleVowelHighlight(false);
      if (packHasVowelMarks && !vowelMarksOn) toggleVowelMarks(true);
      if (syllableOn) toggleSyllables(false);
      if (morphemeOn) toggleMorphemes(false);
      if (heartModeOn) toggleHeartMode(false);
      if (elkoninOn) toggleElkoninBoxes(false);
      if (diRibbonOn) toggleDiRibbon(false);
      if (thinkBarOn) { clearThinkTimer(); toggleThinkBar(false); }
      if (widescreenOn) toggleWidescreen(false);
      stopChoralSignal();
      syncToolsBadge();
      status.textContent = L('clear_tools_done', 'All classroom tools turned off.');
    }
    function toggleToolsTray(force) {
      toolsTrayOpen = typeof force === 'boolean' ? force : !toolsTrayOpen;
      toolsTray.hidden = !toolsTrayOpen;
      toolsToggleBtn.setAttribute('aria-pressed', String(toolsTrayOpen));
      toolsToggleBtn.setAttribute('aria-expanded', String(toolsTrayOpen));
    }
    function jumpRandomCard() {
      if (sequence.length < 2 || blankScreenOn) return;
      const unvisited = [];
      for (let i = 0; i < sequence.length; i++) {
        if (i !== index && !visitedSlides.has(i)) unvisited.push(i);
      }
      const pool = unvisited.length ? unvisited : sequence.map((_, i) => i).filter(i => i !== index);
      if (!pool.length) return;
      const nextIdx = pool[Math.floor(Math.random() * pool.length)];
      if (lightboxOpen) closeLightbox();
      if (boardOpen) toggleWhiteboard(false);
      if (shortcutsOpen) toggleShortcuts(false);
      if (overviewOpen) toggleOverview(false);
      navDirection = nextIdx < index ? 'prev' : 'next';
      index = nextIdx;
      render();
      status.textContent = L('random_card_jumped', 'Jumped to card {n} of {total}.', { n: index + 1, total: sequence.length });
    }
    function syncDiCueDisplay() {
      const phaseEntry = DI_PHASES.find(([id]) => id === diPhase) || DI_PHASES[0];
      const cueEntry = RESPONSE_CUES.find(([cid]) => cid === responseCue) || RESPONSE_CUES[0];
      const phaseCopy = L(phaseEntry[3], phaseEntry[4]);
      diCueText.textContent = phaseCopy + ' · ' + cueEntry[1] + ': ' + cueEntry[2];
      if (diRibbonOn) {
        stageCuePill.hidden = false;
        stageCuePill.setAttribute('data-awp-cue-kind', cueEntry[0]);
        stageCuePill.textContent = cueEntry[1] + ' · ' + cueEntry[2];
      } else {
        stageCuePill.hidden = true;
      }
    }
    function setResponseCue(id) {
      const entry = RESPONSE_CUES.find(([cid]) => cid === id) || RESPONSE_CUES[0];
      responseCue = entry[0];
      diCueButtons.forEach(btn => btn.setAttribute('aria-pressed', String(btn.getAttribute('data-awp-cue') === responseCue)));
      if (diRibbonOn) {
        stage.dataset.awpResponseCue = responseCue;
        status.textContent = L('response_routine_label', 'Response routine') + ': ' + entry[1] + ' — ' + entry[2];
      }
      syncDiCueDisplay();
    }
    function toggleVowelHighlight(force) {
      vowelHighlightOn = typeof force === 'boolean' ? force : !vowelHighlightOn;
      if (vowelHighlightOn) usedScaffolds.add('Vowels');
      vowelBtn.setAttribute('aria-pressed', String(vowelHighlightOn));
      applyVowelHighlight();
      syncToolsBadge();
      status.textContent = vowelHighlightOn
        ? L('vowel_spotlight_on', 'Vowel highlight on.')
        : L('vowel_spotlight_off', 'Vowel highlight off.');
    }
    function toggleVowelMarks(force) {
      vowelMarksOn = typeof force === 'boolean' ? force : !vowelMarksOn;
      if (!vowelMarksOn) usedScaffolds.add('Vowel marks hidden');
      vowelMarksBtn.setAttribute('aria-pressed', String(vowelMarksOn));
      setLabel(vowelMarksBtn, vowelMarksOn ? 'vowel_marks_on' : 'vowel_marks_off', vowelMarksOn ? 'Vowel marks: On' : 'Vowel marks: Off');
      renderCard();
      syncToolsBadge();
      status.textContent = vowelMarksOn
        ? L('vowel_marks_on', 'Vowel marks: On')
        : L('vowel_marks_off', 'Vowel marks: Off');
    }
    function syncEdgeNav() {
      const blocked = blankScreenOn || overviewOpen || shortcutsOpen || lightboxOpen || boardOpen || sequence.length < 2;
      stageEdgePrev.hidden = blocked;
      stageEdgeNext.hidden = blocked;
      stageEdgePrev.disabled = index === 0;
      stageEdgeNext.disabled = (index === sequence.length - 1 && options.autoAdvance) || finished;
    }
    function toggleWhiteboard(force) {
      const want = typeof force === 'boolean' ? force : !boardOpen;
      boardOpen = want;
      if (boardOpen) usedScaffolds.add('Whiteboard');
      stage.dataset.awpBoardOpen = boardOpen ? 'true' : 'false';
      boardPanel.hidden = !boardOpen;
      boardBtn.setAttribute('aria-pressed', String(boardOpen));
      if (boardOpen) {
        if (lightboxOpen) closeLightbox();
        if (shortcutsOpen) toggleShortcuts(false);
        if (overviewOpen) toggleOverview(false);
        if (blankScreenOn) toggleBlankScreen(false);
        if (running) { running = false; updateTimer(); schedule(); }
        stopAudio();
        card.setAttribute('aria-hidden', 'true');
        hidePointerVisuals();
        syncThinkUi();
        syncEdgeNav();
        syncBoardActions();
        status.textContent = L('whiteboard_on', 'Whiteboard scratchpad open.');
        if (boardCloseBtn && boardCloseBtn.focus) boardCloseBtn.focus();
      } else {
        if (!blankScreenOn && !overviewOpen && !shortcutsOpen && !lightboxOpen) card.removeAttribute('aria-hidden');
        syncGuideVisibility();
        syncThinkUi();
        syncEdgeNav();
        status.textContent = '';
      }
    }
    function applyElkoninBoxes() {
      card.querySelectorAll('.awp-elkonin-boxes').forEach(el => el.remove());
      if (!elkoninOn) { stage.removeAttribute('data-awp-elkonin'); return; }
      stage.dataset.awpElkonin = 'true';
      const item = current();
      if (!item) return;
      // Spoiler-safe: blank boxes only (zero letters!), never shown on sentence boards or unrevealed meaning-first cards.
      if (options.mode === 'sentence' || (meaningFirst() && !revealed)) return;
      const boxRow = doc.createElement('div');
      boxRow.className = 'awp-elkonin-boxes';
      boxRow.setAttribute('data-awp-elkonin-boxes', '1');
      boxRow.setAttribute('aria-hidden', 'true');
      let count = 0;
      let kindLabel = '';
      if (options.mode === 'spelling' && !revealed) {
        const chars = Array.from(String(item.word || '').trim());
        chars.forEach(ch => {
          if (/\s/.test(ch)) {
            const gap = doc.createElement('span');
            gap.className = 'awp-elkonin-gap';
            boxRow.appendChild(gap);
          } else if (/[A-Za-z0-9\u00c0-\u024f]/.test(ch)) {
            const box = doc.createElement('span');
            box.className = 'awp-elkonin-box';
            boxRow.appendChild(box);
            count += 1;
          }
        });
        kindLabel = count === 1 ? '1 letter' : (count + ' letters');
      } else if (item.phonemes && item.phonemes.length && options.mode !== 'blend') {
        item.phonemes.forEach(() => {
          const box = doc.createElement('span');
          box.className = 'awp-elkonin-box';
          boxRow.appendChild(box);
          count += 1;
        });
        kindLabel = count === 1 ? '1 sound' : (count + ' sounds');
      }
      if (!count) return;
      const cap = doc.createElement('p');
      cap.className = 'awp-elkonin-count';
      cap.textContent = kindLabel;
      boxRow.appendChild(cap);
      card.appendChild(boxRow);
    }
    function toggleElkoninBoxes(force) {
      elkoninOn = typeof force === 'boolean' ? force : !elkoninOn;
      if (elkoninOn) usedScaffolds.add('Sound Boxes');
      elkoninBtn.setAttribute('aria-pressed', String(elkoninOn));
      applyElkoninBoxes();
      syncToolsBadge();
      status.textContent = elkoninOn
        ? L('sound_boxes_on', 'Blank sound / letter boxes on.')
        : L('sound_boxes_off', 'Blank sound / letter boxes off.');
    }
    function toggleWidescreen(force) {
      widescreenOn = typeof force === 'boolean' ? force : !widescreenOn;
      if (widescreenOn) stage.dataset.awpAspect = '16x9';
      else stage.removeAttribute('data-awp-aspect');
      aspectBtn.setAttribute('aria-pressed', String(widescreenOn));
      syncToolsBadge();
      syncStageScrollCue();
      status.textContent = widescreenOn
        ? L('widescreen_on', 'Widescreen 16:9 stage on.')
        : L('widescreen_off', 'Standard stage proportions.');
    }
    function toggleThinkBar(force) {
      thinkBarOn = typeof force === 'boolean' ? force : !thinkBarOn;
      thinkBar.hidden = !thinkBarOn;
      thinkToggleBtn.setAttribute('aria-pressed', String(thinkBarOn));
      syncToolsBadge();
      syncThinkUi();
    }
    function closeLightbox() {
      if (!lightboxOpen) return;
      lightboxOpen = false;
      stage.dataset.awpLightboxOpen = 'false';
      lightboxPanel.hidden = true;
      lightboxPanel.replaceChildren();
      if (!blankScreenOn && !overviewOpen && !shortcutsOpen) card.removeAttribute('aria-hidden');
      syncGuideVisibility();
      syncThinkUi();
      syncEdgeNav();
    }
    function openLightbox(picture) {
      if (!picture || !picture.src || blankScreenOn || overviewOpen || shortcutsOpen || boardOpen || stage.dataset.awpAnnotating === 'true') return;
      lightboxOpen = true;
      stage.dataset.awpLightboxOpen = 'true';
      lightboxPanel.replaceChildren();
      const img = make('img', null, '', lightboxPanel);
      img.src = picture.src;
      img.alt = picture.alt || '';
      if (picture.credit) make('p', picture.credit, 'awp-lightbox-cap', lightboxPanel);
      const closeBtn = button(L('close_slides', 'Close'), () => { closeLightbox(); stage.focus(); }, lightboxPanel, 'awp-lightbox-close');
      closeBtn.setAttribute('data-awp-lightbox-close', '1');
      card.setAttribute('aria-hidden', 'true');
      hidePointerVisuals();
      lightboxPanel.hidden = false;
      syncThinkUi();
      syncEdgeNav();
      closeBtn.focus();
    }
    function shuffleSequenceInPlace() {
      if (sequence.length < 2) return;
      const before = sequence.map(f => f.itemId).join('|');
      for (let i = sequence.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = sequence[i]; sequence[i] = sequence[j]; sequence[j] = tmp;
      }
      if (sequence.map(f => f.itemId).join('|') === before) {
        const first = sequence.shift();
        sequence.push(first);
      }
      index = 0;
      visitedSlides.clear();
      visitedSlides.add(0);
      navDirection = 'next';
      toggleOverview(false);
      render();
      status.textContent = L('slides_shuffled', 'Slide order shuffled.');
    }
    function setDiPhase(phase) {
      const entry = DI_PHASES.find(([id]) => id === phase) || DI_PHASES[0];
      diPhase = entry[0];
      diPhaseButtons.forEach(btn => btn.setAttribute('aria-pressed', String(btn.getAttribute('data-awp-di-phase') === diPhase)));
      syncDiCueDisplay();
      if (diRibbonOn) stage.dataset.awpDiPhase = diPhase;
      else stage.removeAttribute('data-awp-di-phase');
    }
    function toggleDiRibbon(force) {
      diRibbonOn = typeof force === 'boolean' ? force : !diRibbonOn;
      diRibbon.hidden = !diRibbonOn;
      diToggleBtn.setAttribute('aria-pressed', String(diRibbonOn));
      diQuickBtn.setAttribute('aria-pressed', String(diRibbonOn));
      syncToolsBadge();
      if (diRibbonOn) {
        stage.dataset.awpDiPhase = diPhase;
        stage.dataset.awpResponseCue = responseCue;
        const entry = DI_PHASES.find(([id]) => id === diPhase) || DI_PHASES[0];
        status.textContent = L('di_phase_label', 'Direct Instruction phase') + ': ' + L(entry[1], entry[2]);
      } else {
        stage.removeAttribute('data-awp-di-phase');
        stage.removeAttribute('data-awp-response-cue');
        status.textContent = '';
      }
      syncDiCueDisplay();
    }
    function stepDiPhase() {
      if (!diRibbonOn) { setDiPhase('ido'); toggleDiRibbon(true); return; }
      const idx = DI_PHASES.findIndex(([id]) => id === diPhase);
      const nextEntry = DI_PHASES[(idx + 1) % DI_PHASES.length];
      setDiPhase(nextEntry[0]);
      status.textContent = L('di_phase_label', 'Direct Instruction phase') + ': ' + L(nextEntry[1], nextEntry[2]);
    }
    function renderShortcutsPanel() {
      shortcutsPanel.replaceChildren();
      const head = make('div', null, 'awp-overview-head', shortcutsPanel);
      make('p', L('keyboard_shortcuts', 'Keyboard shortcuts'), 'awp-overview-title', head);
      const actions = make('div', null, 'awp-overview-actions', head);
      const closeBtn = button(L('close_slides', 'Close'), () => {
        toggleShortcuts(false);
        stage.focus();
      }, actions, 'awp-shortcuts-close');
      closeBtn.setAttribute('data-awp-shortcuts-close', '1');
      const gridEl = make('div', null, 'awp-shortcuts-grid', shortcutsPanel);
      const groups = [
        [L('shortcuts_nav', 'Navigation'), [
          ['\u2190 / \u2192', L('shortcut_move', 'Previous / Next card')],
          ['Space', options.autoAdvance ? L('shortcut_timer', 'Start / pause timer') : L('next', 'Next')],
          ['G', L('all_slides', 'Slides')],
          ['J', L('random_card_hint', 'Jump to a random card')],
          ['Esc', L('shortcut_esc', 'Close overlay / exit focus')],
        ]],
        [L('shortcuts_audio', 'Audio & Reveal'), [
          ['R', L('reveal_answer', 'Reveal answer')],
          ['H / S / B', L('shortcut_audio_keys', 'Word / Sounds / Blend')],
          ['T / 1\u20139', L('shortcut_tap', 'Tap sound or choice')],
          ['L', L('slow_audio', '0.75\u00d7 slow')],
          ['M', L('add_to_review', 'Add to review')],
        ]],
        [L('shortcuts_projector', 'Projector & Visuals'), [
          ['C / V', L('shortcut_style_trans', 'Card style / Transition')],
          ['\u2212 / +', L('card_text_size', 'Card text size')],
          ['I / Shift+I', L('di_phase_btn', 'DI phase')],
          ['Shift+S / Shift+N', L('shortcut_signal_pick', '3-2-1 Signal / Cold Call seat #')],
          ['Y / Q / Shift+Q / Shift+H', L('shortcut_vowels_syl_morph_hearts', 'Vowels / Syllables / Parts / Hearts')],
          ['E', L('sound_boxes_hint', 'Blank sound / letter boxes')],
          ['K', L('whiteboard_hint', 'Whiteboard scratchpad')],
          ['W', L('think_timer_btn', 'Think timer')],
          ['P / Shift+P / U / O', L('shortcut_pointer_spot_guide_shade', 'Pointer / Spotlight ([ ]) / Guide / Shade')],
          ['.', L('pause_screen', 'Pause screen')],
          ['X', L('widescreen_stage', 'Widescreen 16:9 stage')],
          ['Z / F', L('shortcut_focus_full', 'Focus stage / Full screen')],
        ]],
        [L('shortcuts_whiteboard', 'Whiteboard (when open)'), [
          ['1\u20139', L('shortcut_wb_tools', 'Pen / Highlight / Shapes / Text / Erase / Stamps')],
          ['S / C / B', L('shortcut_wb_size_color_bg', 'Cycle size / ink color / template')],
          ['Ctrl+Z / Ctrl+Y', L('shortcut_wb_undo', 'Undo / Redo stroke')],
          ['Esc / K', L('shortcut_wb_close', 'Close whiteboard')],
        ]],
      ];
      groups.forEach(([title, rows]) => {
        const box = make('section', null, 'awp-shortcuts-group', gridEl);
        make('h3', title, '', box);
        const ul = make('ul', null, 'awp-shortcuts-list', box);
        rows.forEach(([keys, desc]) => {
          const li = make('li', null, '', ul);
          make('span', desc, '', li);
          make('kbd', keys, '', li);
        });
      });
    }
    function toggleShortcuts(force) {
      const want = typeof force === 'boolean' ? force : !shortcutsOpen;
      shortcutsOpen = want;
      stage.dataset.awpShortcutsOpen = shortcutsOpen ? 'true' : 'false';
      shortcutsPanel.hidden = !shortcutsOpen;
      if (shortcutsOpen) {
        if (lightboxOpen) closeLightbox();
        if (boardOpen) toggleWhiteboard(false);
        if (overviewOpen) toggleOverview(false);
        if (blankScreenOn) toggleBlankScreen(false);
        if (running) { running = false; updateTimer(); schedule(); }
        stopAudio();
        card.setAttribute('aria-hidden', 'true');
        hidePointerVisuals();
        renderShortcutsPanel();
        syncThinkUi();
        syncEdgeNav();
        const closeBtn = shortcutsPanel.querySelector('[data-awp-shortcuts-close="1"]');
        if (closeBtn && closeBtn.focus) closeBtn.focus();
      } else {
        if (!blankScreenOn && !overviewOpen && !lightboxOpen && !boardOpen) card.removeAttribute('aria-hidden');
        syncGuideVisibility();
        syncThinkUi();
        syncEdgeNav();
      }
    }
    function togglePointer(force) {
      pointerOn = typeof force === 'boolean' ? force : !pointerOn;
      stage.dataset.awpPointerOn = pointerOn ? 'true' : 'false';
      pointerBtn.setAttribute('aria-pressed', String(pointerOn));
      syncToolsBadge();
      if (!pointerOn) {
        laserDot.hidden = true;
        status.textContent = L('pointer_off', 'Laser pointer off.');
      } else {
        status.textContent = L('pointer_on', 'Laser pointer on — move pointer over the card.');
      }
    }
    function toggleReadingGuide(force) {
      guideOn = typeof force === 'boolean' ? force : !guideOn;
      if (guideOn) usedScaffolds.add('Reading Guide');
      stage.dataset.awpGuideOn = guideOn ? 'true' : 'false';
      guideBtn.setAttribute('aria-pressed', String(guideOn));
      syncToolsBadge();
      syncGuideVisibility();
      status.textContent = guideOn
        ? L('reading_guide_on', 'Reading guide on — move pointer vertically to track lines.')
        : L('reading_guide_off', 'Reading guide off.');
    }
    function safeOverviewPreview(frame) {
      const item = items.get(frame.itemId);
      if (!item) return '';
      if (options.mode === 'spelling') return L('overview_spelling_clue', 'Listen & spell');
      if (options.mode === 'sentence') {
        const prompt = item.sentenceActivity && item.sentenceActivity.prompt ? String(item.sentenceActivity.prompt).replace(/\s+/g, ' ').trim() : '';
        return prompt ? (prompt.length > 44 ? prompt.slice(0, 43) + '\u2026' : prompt) : L('overview_sentence_clue', 'Sentence prompt');
      }
      const isItemMeaningFirst = options.mode === 'vocabulary' && options.vocabularyFirst === 'meaning' && core.hasMeaning(item, options);
      if (isItemMeaningFirst) {
        const translations = core.visibleTranslations(item, options);
        const clue = core.recallClue({ ...item, translations }, L('picture_clue', 'Picture clue'));
        const clueText = clue && clue.definition ? String(clue.definition).replace(/\s+/g, ' ').trim() : '';
        return clueText ? (clueText.length > 44 ? clueText.slice(0, 43) + '\u2026' : clueText) : L('overview_meaning_clue', 'Meaning clue');
      }
      if (options.mode === 'blend' && item.phonemes && item.phonemes.length) {
        return item.phonemes.map(sound => sound.label).join(' \u00b7 ');
      }
      return item.word || '';
    }
    function renderOverview() {
      overviewBtn.hidden = sequence.length < 2;
      if (!overviewOpen) return;
      overviewPanel.replaceChildren();
      const head = make('div', null, 'awp-overview-head', overviewPanel);
      make('p', L('overview_heading', 'All slides ({count})', { count: sequence.length }), 'awp-overview-title', head);
      const searchInput = doc.createElement('input');
      searchInput.type = 'search';
      searchInput.className = 'awp-overview-search';
      searchInput.setAttribute('data-awp-overview-search', '1');
      searchInput.setAttribute('aria-label', L('filter_slides', 'Filter slides'));
      searchInput.placeholder = L('filter_slides_placeholder', 'Filter slides\u2026');
      searchInput.value = overviewQuery;
      head.appendChild(searchInput);
      const actions = make('div', null, 'awp-overview-actions', head);
      const markedFrameCount = sequence.filter(frame => review.has(frame.itemId)).length;
      if (markedFrameCount === 0) overviewMarkedOnly = false;
      if (markedFrameCount > 0) {
        const filterBtn = button(L('marked_only', 'Marked only ({count})', { count: markedFrameCount }), () => {
          overviewMarkedOnly = !overviewMarkedOnly;
          renderOverview();
        }, actions, 'awp-overview-filter');
        filterBtn.setAttribute('data-awp-overview-filter', '1');
        filterBtn.setAttribute('aria-pressed', String(overviewMarkedOnly));
      }
      const shuffleBtn = button(L('shuffle_order', 'Shuffle order'), () => shuffleSequenceInPlace(), actions, 'awp-overview-shuffle');
      shuffleBtn.setAttribute('data-awp-overview-shuffle', '1');
      const randOvBtn = button(L('random_card_btn', 'Random'), () => jumpRandomCard(), actions, 'awp-overview-random');
      randOvBtn.setAttribute('data-awp-overview-random', '1');
      const shortcutsBtn = button(L('shortcuts_btn', 'Shortcuts (?)'), () => toggleShortcuts(true), actions, 'awp-overview-shortcuts');
      shortcutsBtn.setAttribute('data-awp-shortcuts-open', '1');
      const closeBtn = button(L('close_slides', 'Close'), () => {
        toggleOverview(false);
        if (overviewBtn && overviewBtn.focus) overviewBtn.focus();
      }, actions, 'awp-overview-close');
      closeBtn.setAttribute('data-awp-overview-close', '1');
      const gridEl = make('div', null, 'awp-overview-grid', overviewPanel);
      const emptyNote = make('p', '', 'awp-note', overviewPanel);
      emptyNote.hidden = true;
      function fillOverviewGrid() {
        gridEl.replaceChildren();
        const q = String(overviewQuery || '').trim().toLowerCase();
        let renderedCount = 0;
        sequence.forEach((frame, i) => {
          const isMarked = review.has(frame.itemId);
          if (overviewMarkedOnly && !isMarked) return;
          const previewText = safeOverviewPreview(frame);
          if (q) {
            const numTag = '#' + (i + 1) + ' ' + (i + 1);
            if (!previewText.toLowerCase().includes(q) && !numTag.includes(q)) return;
          }
          renderedCount += 1;
          const tile = doc.createElement('button');
          tile.type = 'button';
          tile.className = 'awp-overview-tile';
          tile.dataset.awpOverviewIdx = String(i);
          if (i === index) tile.setAttribute('aria-current', 'step');
          if (visitedSlides.has(i)) tile.dataset.awpVisited = 'true';
          if (isMarked) tile.dataset.awpMarked = 'true';
          const top = make('span', null, 'awp-overview-tile-top', tile);
          make('span', '#' + (i + 1), '', top);
          if (isMarked) make('span', '\u2605 ' + L('review_short', 'Review'), 'awp-overview-tile-mark', top);
          const item = items.get(frame.itemId);
          const labelSpan = make('span', previewText, 'awp-overview-tile-label', tile);
          if (item && options.mode !== 'spelling') {
            const langField = options.mode === 'sentence' ? 'sentence' : (options.mode === 'vocabulary' && options.vocabularyFirst === 'meaning' ? 'definition' : 'term');
            language(labelSpan, fieldLanguage(item, langField));
          }
          tile.addEventListener('click', () => {
            const changed = i !== index || finished;
            navDirection = i < index ? 'prev' : 'next';
            index = i;
            toggleOverview(false);
            if (changed) render();
            stage.focus();
          });
          gridEl.appendChild(tile);
        });
        if (!renderedCount) {
          emptyNote.textContent = q ? L('no_matching_slides', 'No slides match that filter.') : L('no_marked_words', 'No words marked for review.');
          emptyNote.hidden = false;
        } else {
          emptyNote.hidden = true;
        }
      }
      searchInput.addEventListener('input', () => {
        overviewQuery = searchInput.value;
        fillOverviewGrid();
      });
      fillOverviewGrid();
    }
    function toggleOverview(force) {
      const want = typeof force === 'boolean' ? force : !overviewOpen;
      if (want && sequence.length < 2) return;
      overviewOpen = want;
      stage.dataset.awpOverviewOpen = overviewOpen ? 'true' : 'false';
      overviewPanel.hidden = !overviewOpen;
      overviewBtn.setAttribute('aria-pressed', String(overviewOpen));
      if (overviewOpen) {
        if (lightboxOpen) closeLightbox();
        if (boardOpen) toggleWhiteboard(false);
        if (shortcutsOpen) toggleShortcuts(false);
        if (blankScreenOn) toggleBlankScreen(false);
        if (running) { running = false; updateTimer(); schedule(); }
        stopAudio();
        card.setAttribute('aria-hidden', 'true');
        hidePointerVisuals();
        renderOverview();
        syncThinkUi();
        syncEdgeNav();
        const activeTile = overviewPanel.querySelector('[aria-current="step"]') || overviewPanel.querySelector('[data-awp-overview-idx]');
        if (activeTile && activeTile.focus) activeTile.focus();
      } else {
        overviewQuery = '';
        if (!blankScreenOn && !shortcutsOpen && !lightboxOpen && !boardOpen) card.removeAttribute('aria-hidden');
        syncGuideVisibility();
        syncThinkUi();
        syncEdgeNav();
      }
    }
    function toggleBlankScreen(force) {
      blankScreenOn = typeof force === 'boolean' ? force : !blankScreenOn;
      if (blankScreenOn && lightboxOpen) closeLightbox();
      if (blankScreenOn && boardOpen) toggleWhiteboard(false);
      if (blankScreenOn && shortcutsOpen) toggleShortcuts(false);
      if (blankScreenOn && overviewOpen) toggleOverview(false);
      stage.dataset.awpBlankScreen = blankScreenOn ? 'true' : 'false';
      blankCurtain.hidden = !blankScreenOn;
      blankScreenBtn.setAttribute('aria-pressed', String(blankScreenOn));
      setLabel(blankScreenBtn, blankScreenOn ? 'resume_screen' : 'pause_screen', blankScreenOn ? 'Resume screen' : 'Pause screen');
      if (blankScreenOn) {
        if (running) { running = false; updateTimer(); schedule(); }
        stopAudio();
        stopChoralSignal();
        hidePointerVisuals();
        card.setAttribute('aria-hidden', 'true');
        syncThinkUi();
        syncEdgeNav();
        status.textContent = L('screen_paused_title', 'Screen paused');
      } else {
        if (!overviewOpen && !shortcutsOpen && !lightboxOpen && !boardOpen) card.removeAttribute('aria-hidden');
        syncGuideVisibility();
        syncThinkUi();
        syncEdgeNav();
        status.textContent = '';
      }
    }
    function toggleFocusStage(force) {
      focusStageOn = typeof force === 'boolean' ? force : !focusStageOn;
      host.dataset.awpFocusStage = focusStageOn ? 'true' : 'false';
      focusStageBtn.setAttribute('aria-pressed', String(focusStageOn));
      setLabel(focusStageBtn, focusStageOn ? 'exit_focus_stage' : 'focus_stage', focusStageOn ? 'Exit focus' : 'Focus stage');
      if (focusStageOn && appearancePanel.open) appearancePanel.open = false;
      if (focusStageOn && toolsTrayOpen) toggleToolsTray(false);
      syncStageScrollCue();
    }
    function playCardTransition(dir) {
      const mode = options.cardTransition || 'gentle';
      stage.dataset.awpTransition = mode;
      stage.dataset.awpTransitionPace = options.cardTransitionPace || 'normal';
      stage.dataset.awpNavDir = dir || navDirection || 'next';
      card.classList.remove('awp-card-animating');
      if (mode === 'none') return;
      try { void card.offsetWidth; } catch (_) {}
      card.classList.add('awp-card-animating');
    }
    function renderSlideDots() {
      if (!sequence.length || sequence.length < 2 || sequence.length > 24) {
        slideDots.hidden = true;
        slideDots.replaceChildren();
        return;
      }
      slideDots.hidden = false;
      slideDots.replaceChildren();
      sequence.forEach((frame, i) => {
        const dot = doc.createElement('button');
        dot.type = 'button';
        dot.className = 'awp-slide-dot';
        dot.dataset.awpSlideIndex = String(i);
        if (i === index) dot.setAttribute('aria-current', 'step');
        if (visitedSlides.has(i)) dot.dataset.awpVisited = 'true';
        if (review.has(frame.itemId)) dot.dataset.awpMarked = 'true';
        dot.setAttribute('aria-label', L('card_progress', 'Card {n} of {total}', { n: i + 1, total: sequence.length }));
        dot.addEventListener('click', () => {
          if (blankScreenOn) return;
          if (lightboxOpen) closeLightbox();
          if (boardOpen) toggleWhiteboard(false);
          if (shortcutsOpen) toggleShortcuts(false);
          if (overviewOpen) toggleOverview(false);
          if (i === index) return;
          navDirection = i < index ? 'prev' : 'next';
          index = i;
          render();
        });
        slideDots.appendChild(dot);
      });
    }
    function updateTimer() {
      setLabel(timerButton, running ? 'pause_timer' : 'start_timer', running ? 'Pause timer' : 'Start timer');
      timerButton.setAttribute('aria-pressed', String(running));
      timerButton.dataset.awpRunning = String(running);
      if (!running) {
        stage.removeAttribute('data-awp-timer-active');
        timerBar.classList.remove('awp-timer-running');
      }
    }
    function schedule() {
      if (timer) win.clearTimeout(timer); timer = null;
      stage.removeAttribute('data-awp-timer-active');
      timerBar.classList.remove('awp-timer-running');
      if (!running || dead) return;
      if ((options.mode === 'sentence' || options.mode === 'spelling') && !revealed) return;
      stage.style.setProperty('--awp-timer-ms', (options.intervalSeconds * 1000) + 'ms');
      stage.dataset.awpTimerActive = 'true';
      try { void timerBar.offsetWidth; } catch (_) {}
      timerBar.classList.add('awp-timer-running');
      // Timed meaning-first cards show the word before moving on.
      timer = win.setTimeout(() => { if ((meaningFirst() && !revealed) || blendPrompt()) { revealed = true; navDirection = 'reveal'; renderCard(); playCardTransition('reveal'); schedule(); } else move(1); }, options.intervalSeconds * 1000);
    }
    function updateReview() {
      const marked = current() && review.has(current().id);
      setLabel(reviewButton, marked ? 'remove_from_review' : 'add_to_review', marked ? 'Remove from review' : 'Add to review');
      reviewButton.setAttribute('aria-pressed', String(!!marked));
      const count = markedCards().length;
      if (count > 0) reviewButton.dataset.awpMarkedCount = String(count);
      else reviewButton.removeAttribute('data-awp-marked-count');
      if (finished && count) setLabel(reviewRound, count === 1 ? 'review_marked_one' : 'review_marked_many', count === 1 ? 'Review {count} marked word' : 'Review {count} marked words', { count });
      else setLabel(reviewRound, 'start_review', 'Start review ({count})', { count });
      reviewRound.disabled = !count; reviewRound.hidden = finished && !count;
      roundPanel.classList.toggle('awp-surface', finished); roundHeading.hidden = !finished;
      roundStats.hidden = !finished;
      roundMeter.hidden = !finished || sequence.length < 1;
      copyMarked.hidden = !(finished && count > 0);
      copyMarked.disabled = !count;
      copySummary.hidden = !finished;
      downloadSummary.hidden = !finished;
      if (finished) {
        const practicedCount = sequence.length;
        const cardNoun = practicedCount === 1 ? 'card' : 'cards';
        let paceSuffix = '';
        if (roundElapsedSec >= 3) {
          const mins = Math.floor(roundElapsedSec / 60);
          const secs = roundElapsedSec % 60;
          const timeStr = mins + ':' + (secs < 10 ? '0' : '') + secs;
          const cpm = Math.max(1, Math.round((practicedCount * 60) / roundElapsedSec));
          paceSuffix = ' in ' + timeStr + ' (' + cpm + ' cards/min)';
        }
        roundStats.textContent = count > 0
          ? ('Practiced ' + practicedCount + ' ' + cardNoun + paceSuffix + ' · ' + count + ' marked for review')
          : ('Practiced ' + practicedCount + ' ' + cardNoun + paceSuffix + ' — all clear.');
        const solidPct = Math.round((Math.max(0, practicedCount - count) / Math.max(1, practicedCount)) * 100);
        roundMeter.style.setProperty('--awp-solid-pct', solidPct + '%');
      }
      noMarks.hidden = !finished || count > 0;
      newRound.classList.toggle('awp-primary', finished && !count);
      reviewRound.classList.toggle('awp-primary', finished && count > 0);
      renderSlideDots();
      renderOverview();
    }
    function appendTranslation(parent, translation, clueWord, opts) {
      if (translation.language) { const label = core.languageLabel(translation.language, hooks.uiLanguage || labels.__uiLanguage || 'English'); passage(parent, (clueWord ? core.maskWord(label.text, clueWord) : label.text) + ': ', label.language, 'awp-language-name'); }
      const shownText = (opts && opts.announce) ? translation.text : vm(translation.text);
      passage(parent, shownText, translation.language, 'awp-translation');
      if (!(opts && opts.announce) && translation.transliteration) {
        const translit = make('span', translation.transliteration, 'awp-transliteration', parent);
        translit.dir = 'ltr';
        translit.lang = 'en';
      }
    }
    // The glossary picture with its credit. A decorative picture is hidden from screen readers.
    function appendPicture(parent, picture) {
      const figure = make('figure', null, 'awp-picture', parent);
      const makeAltFallback = targetParent => {
        if (!picture.alt) return null;
        const description = make('span', picture.alt, 'awp-picture-fallback', targetParent);
        if (picture.usesClueLabel) language(description, labelLanguages.picture_clue || core.languageInfo('English'));
        return description;
      };
      if (hooks.allowWebPictures === false && /^https:/i.test(picture.src)) {
        makeAltFallback(figure);
      } else {
        const image = make('img', null, '', figure);
        image.src = picture.src; image.alt = picture.alt || ''; image.decoding = 'async';
        if (picture.usesClueLabel) language(image, labelLanguages.picture_clue || core.languageInfo('English'));
        if (!picture.alt) image.setAttribute('role', 'presentation');
        image.addEventListener('click', event => { event.stopPropagation(); openLightbox(picture); });
        const zoomBtn = doc.createElement('button');
        zoomBtn.type = 'button';
        zoomBtn.className = 'awp-pic-zoom';
        zoomBtn.setAttribute('data-awp-pic-zoom', '1');
        zoomBtn.setAttribute('aria-label', L('enlarge_picture', 'Enlarge picture'));
        zoomBtn.appendChild(buildSvgIcon(16, 2.2, [['circle', { cx: 11, cy: 11, r: 7 }], ['line', { x1: 21, y1: 21, x2: 16.65, y2: 16.65 }], ['line', { x1: 11, y1: 8, x2: 11, y2: 14 }], ['line', { x1: 8, y1: 11, x2: 14, y2: 11 }]]));
        zoomBtn.addEventListener('click', event => { event.stopPropagation(); openLightbox(picture); });
        figure.appendChild(zoomBtn);
        image.onerror = () => {
          image.onerror = null;
          if (!image.isConnected) return;
          if (zoomBtn.isConnected) zoomBtn.remove();
          if (picture.alt) {
            const description = doc.createElement('span');
            description.className = 'awp-picture-fallback';
            description.textContent = picture.alt;
            if (picture.usesClueLabel) language(description, labelLanguages.picture_clue || core.languageInfo('English'));
            image.replaceWith(description);
          } else {
            image.remove();
          }
        };
      }
      if (picture.credit) make('figcaption', picture.credit, '', figure);
    }
    function markHighlightFields(translations) {
      // Fields identify the selected occurrence even when the card's word,
      // translations or pictures appear/disappear on reveal. Masked clues are
      // different text from their unmasked answers.
      const authored = current().translations;
      card.dataset.alloHighlightComplete = String(options.mode === 'vocabulary' && revealed && translations.length === authored.length);
      const clue = meaningFirst() && !revealed ? 'clue-' : '';
      const fields = [
        ['.awp-word', 'word'], ['.awp-definition', clue + 'definition'], ['.awp-example', clue + 'example'],
        ['.awp-origin', 'origin'], ['.awp-sentence-prompt', 'sentence-prompt'], ['.awp-feedback', 'sentence-feedback'],
        ['.awp-meaning-prompt', 'meaning-prompt'], ['figcaption', clue + 'picture-credit']
      ];
      for (const [selector, name] of fields) {
        const field = card.querySelector(selector);
        if (field) field.dataset.alloHighlightField = name;
      }
      const sourceIndices = new Map(authored.map((entry, index) => [entry, index]));
      card.querySelectorAll('.awp-translation').forEach((text, i) => { text.parentElement.dataset.alloHighlightField = clue + 'translation:' + sourceIndices.get(translations[i]); });
      card.querySelectorAll('.awp-phoneme').forEach((text, i) => { text.dataset.alloHighlightField = 'phoneme:' + i; });
      card.querySelectorAll('.awp-choices button').forEach((button, i) => { button.dataset.alloHighlightField = 'choice:' + i; });
    }
    function renderCard() {
      // Choices are replaced on every card/reveal. Keep keyboard focus inside
      // the player when its focused choice is removed by that replacement.
      const focused = doc.activeElement, hadCardFocus = card.contains(focused);
      const choiceIndex = Array.from(card.querySelectorAll('.awp-choices button')).indexOf(doc.activeElement);
      captureCardGeometry();
      const item = current(), frame = sequence[index];
      const translations = core.visibleTranslations(item, options);
      const clue = meaningFirst() && !revealed ? core.recallClue({ ...item, translations }, L('picture_clue', 'Picture clue')) : null;
      visibleDocument = annotationDocument(item.id, !!clue);
      card.replaceChildren();
      stage.dataset.position = frame.position;
      const modeBadges = { vocabulary: 'Vocabulary', blend: 'Blend sounds', spelling: 'Spelling', sentence: 'Sentence', popup: 'Word pop-up' };
      const badgeMode = modeBadges[options.mode] || 'Practice';
      stage.dataset.awpCardBadge = badgeMode + ' · ' + (index + 1) + ' / ' + sequence.length;
      const showWord = () => {
        const word = passage(card, vm(item.word), fieldLanguage(item, 'term'), 'awp-word', 'div');
        word.dataset.awpWordScale = String(frame.scale);
        if (item.transliteration) {
          const wt = make('div', item.transliteration, 'awp-word-transliteration', card);
          wt.dir = 'ltr';
          wt.lang = 'en';
        }
      };
      const appendPhonemeStrip = () => {
        if (!item.phonemes.length) return;
        const sounds = language(make('div', null, 'awp-phonemes', card), fieldLanguage(item, 'term'));
        item.phonemes.forEach((sound, soundIndex) => {
          if (options.includeAudio && core.safeAudio(sound.audio)) {
            const tile = language(make('button', null, 'awp-phoneme awp-phoneme-btn', sounds), fieldLanguage(item, 'term'));
            tile.type = 'button';
            tile.textContent = vm(sound.label);
            tile.dataset.awpPhonemeIndex = String(soundIndex);
            if (soundIndex < 9) tile.dataset.awpSoundNum = String(soundIndex + 1);
            tile.dataset.awpTapped = tappedPhonemes.has(soundIndex) ? 'true' : 'false';
            tile.setAttribute('aria-label', L('hear_sound_tile', 'Hear sound {sound}').replace('{sound}', sound.label));
            tile.addEventListener('click', event => {
              event.stopPropagation();
              tappedPhonemes.add(soundIndex);
              syncPhonemeTapState(item);
              playClips([sound.audio], { activeIndex: soundIndex, trigger: soundsButton });
            });
          } else {
            passage(sounds, vm(sound.label), fieldLanguage(item, 'term'), 'awp-phoneme');
          }
        });
      };
      if (options.mode === 'sentence') {
        const activity = item.sentenceActivity;
        let wrongTries = 0;
        passage(card, vm(activity.prompt), fieldLanguage(item, 'sentence'), 'awp-detail awp-sentence-prompt', 'p');
        const choices = make('div', null, 'awp-choices', card);
        const feedback = make('p', '', 'awp-feedback', card); feedback.setAttribute('role', 'status');
        if (revealed) {
          labeledPassage(feedback, 'answer', 'Answer: {answer}', 'answer', vm(activity.answer), fieldLanguage(item, 'term'));
          feedback.dataset.awpSolved = 'true';
        }
        activity.choices.forEach((choice, choiceIndex) => {
          const isAnswer = core.key(choice) === core.key(activity.answer);
          const choiceButton = language(button(vm(choice), () => {
            if (revealed) return;
            if (isAnswer) {
              labeledPassage(feedback, 'sentence_correct', 'Yes. {answer} completes the sentence.', 'answer', vm(activity.answer), fieldLanguage(item, 'term'));
              feedback.dataset.awpSolved = 'true';
              choiceButton.dataset.awpCorrect = 'true';
              revealed = true; reveal.disabled = true; updatePrimaryAction();
              choices.querySelectorAll('button').forEach(node => node.setAttribute('aria-disabled', 'true'));
              updateAudioControls(); schedule();
            }
            else {
              wrongTries += 1;
              choiceButton.setAttribute('aria-disabled', 'true');
              choiceButton.dataset.awpTried = 'true';
              const base = L('sentence_try_again', 'Try another word. Read the whole sentence again.');
              feedback.replaceChildren();
              language(feedback, resolvedLabels.get(base));
              passage(feedback, vm(choice), fieldLanguage(item, 'term'));
              feedback.appendChild(doc.createTextNode(' — ' + base + (wrongTries > 1 ? ' (' + wrongTries + ')' : '')));
            }
          }, choices), fieldLanguage(item, 'term'));
          if (choiceIndex < 9) choiceButton.dataset.awpChoiceNum = String(choiceIndex + 1);
          // Keep a solved choice focusable for arrow-key navigation, while
          // exposing that further guesses no longer change this card.
          if (revealed) {
            choiceButton.setAttribute('aria-disabled', 'true');
            if (isAnswer) choiceButton.dataset.awpCorrect = 'true';
          }
        });
      } else if (options.mode === 'spelling' && !revealed) {
        make('p', item.wordAudio && options.includeAudio ? L('spell_listen', 'Listen, then spell the word.') : L('spell_teacher', 'Ask your teacher to say the word, then spell it.'), 'awp-detail awp-spelling-prompt', card);
      } else if (blendPrompt()) {
        appendPhonemeStrip();
        make('p', L('blend_help', 'Say the sounds, then blend the word.'), 'awp-note awp-gap', card);
      } else if (clue) {
        make('p', L('meaning_first_prompt', 'Which word matches this meaning?'), 'awp-note awp-meaning-prompt', card);
        if (options.includePictures && clue.picture) appendPicture(card, clue.picture);
        if (clue.definition) passage(card, vm(clue.definition), fieldLanguage(item, 'definition'), 'awp-detail awp-gap awp-definition', 'p');
        if (clue.example) passage(card, vm(clue.example), fieldLanguage(item, 'example'), 'awp-detail awp-example', 'p');
        clue.translations.forEach(translation => appendTranslation(make('p', null, 'awp-detail', card), translation, item.word));
      } else {
        showWord();
        if (options.mode === 'blend' && revealed) appendPhonemeStrip();
        if (options.mode === 'vocabulary' && revealed) {
          if (options.includePictures && item.picture) appendPicture(card, item.picture);
          if (item.definition) passage(card, vm(item.definition), fieldLanguage(item, 'definition'), 'awp-detail awp-gap awp-definition', 'p');
          if (item.example) passage(card, vm(item.example), fieldLanguage(item, 'example'), 'awp-detail awp-example', 'p');
          if (item.origin) labeledPassage(make('p', null, 'awp-detail awp-origin', card), 'word_origin', 'Word origin: {origin}', 'origin', vm(item.origin), fieldLanguage(item, 'origin'));
          translations.forEach(translation => appendTranslation(make('p', null, 'awp-detail', card), translation));
          if (!(options.includePictures && item.picture) && !item.definition && !item.example && !item.origin && !translations.length) make('p', L('no_meaning', 'No meaning or example has been prepared for this word.'), 'awp-note awp-gap', card);
        }
      }
      reveal.hidden = options.mode === 'popup' || (options.mode === 'blend' && !item.phonemes.length);
      const showsWord = options.mode === 'blend' || meaningFirst();
      setLabel(reveal, showsWord ? 'show_word' : options.mode === 'vocabulary' ? 'show_meaning' : 'reveal_answer', showsWord ? 'Show word' : options.mode === 'vocabulary' ? 'Show meaning' : 'Reveal answer'); reveal.disabled = revealed;
      updatePrimaryAction();
      // Keep every visible passage in its own language in the live announcement.
      // Hidden spelling/sentence answers are never added before reveal.
      markHighlightFields(translations);
      const marker = '\ufff0', template = L('card_announce', 'Card {n} of {total}. {visible}', { n: index + 1, total: sequence.length, visible: marker });
      const parts = template.split(marker); announcement.replaceChildren(); language(announcement, resolvedLabels.get(template));
      announcement.appendChild(doc.createTextNode(parts.length === 2 ? parts[0] : ''));
      const separator = () => announcement.appendChild(doc.createTextNode('. '));
      if (options.mode === 'spelling' && !revealed) {
        const recorded = item.wordAudio && options.includeAudio;
        make('span', recorded ? L('spell_listen', 'Listen, then spell the word.') : L('spell_teacher', 'Ask your teacher to say the word, then spell it.'), '', announcement);
      } else if (options.mode === 'sentence') {
        passage(announcement, item.sentenceActivity.prompt, fieldLanguage(item, 'sentence'));
        if (revealed) { separator(); labeledPassage(make('span', '', '', announcement), 'answer', 'Answer: {answer}', 'answer', item.sentenceActivity.answer, fieldLanguage(item, 'term')); }
      } else if (blendPrompt()) {
        passage(announcement, item.phonemes.map(sound => sound.label).join(', '), fieldLanguage(item, 'term')); separator();
        make('span', L('blend_help', 'Say the sounds, then blend the word.'), '', announcement);
      } else if (clue) {
        make('span', L('meaning_first_prompt', 'Which word matches this meaning?'), '', announcement);
        if (options.includePictures && clue.picture?.alt) {
          separator();
          const description = make('span', clue.picture.alt, '', announcement);
          if (clue.picture.usesClueLabel) language(description, labelLanguages.picture_clue || core.languageInfo('English'));
        }
        if (clue.definition) { separator(); passage(announcement, clue.definition, fieldLanguage(item, 'definition'), 'awp-definition'); }
        if (clue.example) { separator(); passage(announcement, clue.example, fieldLanguage(item, 'example'), 'awp-example'); }
        clue.translations.forEach(translation => { separator(); appendTranslation(announcement, translation, item.word, { announce: true }); });
      } else {
        passage(announcement, item.word, fieldLanguage(item, 'term'), 'awp-announced-word');
        if (options.mode === 'vocabulary' && revealed) {
          if (options.includePictures && item.picture?.alt) { separator(); make('span', item.picture.alt, '', announcement); }
          if (item.definition) { separator(); passage(announcement, item.definition, fieldLanguage(item, 'definition'), 'awp-definition'); }
          if (item.example) { separator(); passage(announcement, item.example, fieldLanguage(item, 'example'), 'awp-example'); }
          if (item.origin) { separator(); labeledPassage(make('span', '', '', announcement), 'word_origin', 'Word origin: {origin}', 'origin', item.origin, fieldLanguage(item, 'origin')); }
          translations.forEach(translation => { separator(); appendTranslation(announcement, translation, null, { announce: true }); });
        }
      }
      if (parts.length === 2) announcement.appendChild(doc.createTextNode(parts[1]));
      updateAudioControls();
      styleCardSurface(stage, options, core);
      applyVowelHighlight();
      applyElkoninBoxes();
      syncEdgeNav();
      syncBoardActions();
      syncStageScrollCue();
      if (annotationFaceHelp) annotationFaceHelp.hidden = !annotateOpen || !meaningFirst();
      if (annotate) annotate.update({ annotations: faceNotes(visibleDocument), documentKey: visibleDocument.key });
      if (hadCardFocus) {
        const choices = card.querySelectorAll('.awp-choices button');
        const target = choiceIndex >= 0 && choices.length ? choices[Math.min(choiceIndex, choices.length - 1)] : host;
        target.focus({ preventScroll: true });
        if (target !== host) target.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
      } else restoreToolbarFocus(focused);
    }
    function render() {
      const focused = doc.activeElement;
      stopAudio(); stopChoralSignal(); revealed = false; finished = false; tappedPhonemes.clear(); status.textContent = '';
      stage.scrollTop = 0; stage.scrollLeft = 0;
      const item = current();
      if (!item) { stage.textContent = L('add_words', 'Add words to begin practice.'); [previous, next, reveal, wordButton, soundsButton, blendButton, timerButton, reviewButton, newRound, reviewRound].forEach(button => button.disabled = true); return; }
      setLabel(progress, 'card_progress', 'Card {n} of {total}', { n: index + 1, total: sequence.length });
      progress.style.setProperty('--awp-progress', (index + 1) * 100 / sequence.length + '%');
      const last = index === sequence.length - 1;
      visitedSlides.add(index);
      previous.disabled = index === 0; next.disabled = last && options.autoAdvance;
      if (last && !options.autoAdvance) setLabel(next, 'finish_round', 'Finish round');
      else setLabel(next, 'next', 'Next');
      renderCard(); if (boardPerSlide) switchBoardSlot(currentBoardSlotKey()); else syncBoardScopeLabel(); playCardTransition(navDirection); syncZoomButtons(); updateReview(); updateTimer(); schedule(); restoreToolbarFocus(focused);
    }
    function startRound(roundPack, roundOptions) {
      const fromEnd = finished;
      if (lightboxOpen) closeLightbox();
      if (boardOpen) toggleWhiteboard(false);
      if (shortcutsOpen) toggleShortcuts(false);
      if (overviewOpen) toggleOverview(false);
      roundStartedAt = Date.now(); roundElapsedSec = 0;
      sequence = core.createSequence(roundPack, roundOptions); index = 0; visitedSlides.clear(); visitedSlides.add(0); navDirection = 'next'; running = false; overviewBtn.hidden = sequence.length < 2; randomCardBtn.hidden = sequence.length < 2; render();
      if (fromEnd) stage.focus();
    }
    function finishRound() {
      if (finished) { running = false; updateTimer(); schedule(); return; }
      running = false; updateTimer(); schedule(); stopAudio();
      roundElapsedSec = Math.max(0, Math.round((Date.now() - roundStartedAt) / 1000));
      if (options.autoAdvance && hooks.onBack) { setLabel(status, 'round_complete', 'Round complete. Start a new round or review the words you marked.'); return; }
      finished = true; next.disabled = true;
      if (options.autoAdvance) setLabel(status, 'round_complete', 'Round complete. Start a new round or review the words you marked.');
      else status.textContent = '';
      updateReview(); syncEdgeNav(); roundHeading.focus();
    }
    function move(direction) {
      if (index + direction >= sequence.length) { finishRound(); return; }
      if (index + direction < 0) return;
      navDirection = direction < 0 ? 'prev' : 'next';
      index += direction; render();
    }
    function cycleCardTransition(dir) {
      const step = dir === -1 ? -1 : 1;
      const order = ['gentle', 'slide', 'zoom', 'flip', 'none'];
      const names = {
        gentle: L('transition_gentle', 'Gentle fade'),
        slide: L('transition_slide', 'Slide'),
        zoom: L('transition_zoom', 'Zoom'),
        flip: L('transition_flip', 'Card flip'),
        none: L('transition_none', 'Off'),
      };
      const curIdx = Math.max(0, order.indexOf(options.cardTransition || 'gentle'));
      const nextTrans = order[(curIdx + step + order.length) % order.length];
      options = core.normalizeOptions({ ...options, cardTransition: nextTrans });
      playerAppearance.setOptions(options);
      styleCardSurface(stage, options, core);
      playCardTransition('next');
      if (typeof hooks.onAppearanceChange === 'function') hooks.onAppearanceChange({ cardTransition: nextTrans });
      status.textContent = L('card_transition', 'Transition animation') + ': ' + (names[nextTrans] || nextTrans);
    }
    function cycleCardTheme(dir) {
      const step = dir === -1 ? -1 : 1;
      const themeOrder = ['paper', 'cream', 'mist', 'sage', 'midnight'];
      const themeNames = { paper: L('style_paper', 'Plain'), cream: L('style_cream', 'Warm'), mist: L('style_mist', 'Blue tint'), sage: L('style_sage', 'Calm sage'), midnight: L('style_midnight', 'Projector dark') };
      const curIdx = Math.max(0, themeOrder.indexOf(options.cardTheme));
      const nextTheme = themeOrder[(curIdx + step + themeOrder.length) % themeOrder.length];
      options = core.normalizeOptions({ ...options, cardTheme: nextTheme });
      playerAppearance.setOptions(options);
      styleCardSurface(stage, options, core);
      if (typeof hooks.onAppearanceChange === 'function') hooks.onAppearanceChange({ cardTheme: nextTheme });
      status.textContent = L('card_style', 'Card style') + ': ' + (themeNames[nextTheme] || nextTheme);
    }
    function keydown(event) {
      if (boardOpen && !dead && !event.isComposing && event.keyCode !== 229 && (event.ctrlKey || event.metaKey) && !event.altKey) {
        const inField = /INPUT|TEXTAREA|SELECT/.test(event.target && event.target.tagName || '') || (event.target && event.target.isContentEditable);
        if (!inField) {
          const k = typeof event.key === 'string' ? event.key.toLowerCase() : '';
          if (k === 'z' && !event.shiftKey) { event.preventDefault(); undoBoard(); return; }
          if ((k === 'z' && event.shiftKey) || k === 'y') { event.preventDefault(); redoBoard(); return; }
        }
      }
      if (dead || event.repeat || event.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      // A panel opened inside the full-screen player keeps its own keys.
      const panel = event.target.closest && event.target.closest('[role="dialog"]'); if (panel && host.contains(panel)) return;
      if (event.key === 'Escape') {
        const openDisclosure = (appearancePanel.open && (appearancePanel.contains(event.target) || !keyHelp.open))
          ? appearancePanel
          : (keyHelp.open ? keyHelp : null);
        if (openDisclosure) {
          event.preventDefault();
          event.stopPropagation();
          openDisclosure.open = false;
          const sum = openDisclosure.querySelector('summary');
          if (sum && sum.focus) sum.focus();
          return;
        }
        if (lightboxOpen) {
          event.preventDefault();
          event.stopPropagation();
          closeLightbox();
          stage.focus();
          return;
        }
        if (shortcutsOpen) {
          event.preventDefault();
          event.stopPropagation();
          toggleShortcuts(false);
          stage.focus();
          return;
        }
        if (overviewOpen) {
          event.preventDefault();
          event.stopPropagation();
          toggleOverview(false);
          if (overviewBtn && overviewBtn.focus) overviewBtn.focus();
          return;
        }
        if (boardOpen) {
          event.preventDefault();
          event.stopPropagation();
          toggleWhiteboard(false);
          if (boardBtn && boardBtn.focus) boardBtn.focus();
          return;
        }
        if (blankScreenOn) {
          event.preventDefault();
          event.stopPropagation();
          toggleBlankScreen(false);
          if (blankScreenBtn && blankScreenBtn.focus) blankScreenBtn.focus();
          return;
        }
        if (spotOn) {
          event.preventDefault();
          event.stopPropagation();
          toggleSpotlight(false);
          return;
        }
        if (focusStageOn) {
          event.preventDefault();
          event.stopPropagation();
          toggleFocusStage(false);
          if (focusStageBtn && focusStageBtn.focus) focusStageBtn.focus();
          return;
        }
      }
      if (/INPUT|TEXTAREA|SELECT/.test(event.target.tagName) || (event.target && event.target.isContentEditable)) return;
      if (event.target.closest && event.target.closest('.awp-appearance-panel, .awp-key-help')) return;
      if (event.target.closest && event.target.closest('.allo-anno-scope')) return;
      if (!current()) return;
      const lower = typeof event.key === 'string' ? event.key.toLowerCase() : '';
      if (event.key === '.') { event.preventDefault(); toggleBlankScreen(); return; }
      if (blankScreenOn) return;
      if (lightboxOpen) return;
      if (event.key === '?') { event.preventDefault(); toggleShortcuts(); return; }
      if (shortcutsOpen) return;
      if (lower === 'g' && !overviewBtn.hidden) { event.preventDefault(); toggleOverview(); return; }
      if (overviewOpen) return;
      if (lower === 'k') { event.preventDefault(); toggleWhiteboard(); return; }
      if (boardOpen) {
        if (/^[1-9]$/.test(event.key)) {
          const toolEntry = BOARD_TOOLS[Number(event.key) - 1];
          if (toolEntry) {
            event.preventDefault();
            if (toolEntry[0] === 'stamp' && boardTool === 'stamp') boardStampIdx = (boardStampIdx + 1) % BOARD_STAMPS.length;
            setBoardTool(toolEntry[0]);
          }
        } else if (lower === 's') {
          event.preventDefault();
          cycleBoardWidth();
        } else if (lower === 'c') {
          event.preventDefault();
          cycleBoardColor(event.shiftKey ? -1 : 1);
        } else if (lower === 'b') {
          event.preventDefault();
          cycleBoardBg(event.shiftKey ? -1 : 1);
        }
        return;
      }
      if (lower === 'i') { event.preventDefault(); if (event.shiftKey) stepDiPhase(); else toggleDiRibbon(); return; }
      if (lower === 's' && event.shiftKey) { event.preventDefault(); startChoralSignal(); return; }
      if (lower === 'n' && event.shiftKey) { event.preventDefault(); pickColdCallSeat(); return; }
      if (lower === 'j' && sequence.length >= 2) { event.preventDefault(); jumpRandomCard(); return; }
      if (lower === 'y') { event.preventDefault(); toggleVowelHighlight(); return; }
      if (lower === 'q') { event.preventDefault(); if (event.shiftKey) toggleMorphemes(); else toggleSyllables(); return; }
      if (lower === 'h' && event.shiftKey) { event.preventDefault(); toggleHeartMode(); return; }
      if (lower === 'e') { event.preventDefault(); toggleElkoninBoxes(); return; }
      if (lower === 'w') { event.preventDefault(); toggleThinkBar(); return; }
      if (lower === 'p') { event.preventDefault(); if (event.shiftKey) toggleSpotlight(); else togglePointer(); return; }
      if (spotOn && (event.key === '[' || event.key === ']')) { event.preventDefault(); stepSpotRadius(event.key === ']' ? 1 : -1); return; }
      if (lower === 'u') { event.preventDefault(); toggleReadingGuide(); return; }
      if (lower === 'o') { event.preventDefault(); toggleShade(); return; }
      if (lower === 'x') { event.preventDefault(); toggleWidescreen(); return; }
      if (event.key === '-' || event.key === '_') { event.preventDefault(); stepTextScale(-1); return; }
      if (event.key === '=' || event.key === '+') { event.preventDefault(); stepTextScale(1); return; }
      if (finished) {
        if (lower === 'f' && !fullscreen.hidden && !fullscreen.disabled) { event.preventDefault(); fullscreen.click(); }
        else if ((event.key === 'ArrowLeft' && host.dir !== 'rtl') || (event.key === 'ArrowRight' && host.dir === 'rtl')) { event.preventDefault(); render(); stage.focus(); }
        else if (lower === 'n' && !newRound.hidden && !newRound.disabled) { event.preventDefault(); newRound.click(); }
        else if (lower === 'r' && !reviewRound.hidden && !reviewRound.disabled) { event.preventDefault(); reviewRound.click(); }
        else if (lower === 'c') { event.preventDefault(); cycleCardTheme(event.shiftKey ? -1 : 1); }
        else if (lower === 'v') { event.preventDefault(); cycleCardTransition(event.shiftKey ? -1 : 1); }
        else if (lower === 'z') { event.preventDefault(); toggleFocusStage(); }
        return;
      }
      if (event.key === 'ArrowRight') { event.preventDefault(); move(host.dir === 'rtl' ? -1 : 1); }
      else if (event.key === 'ArrowLeft') { event.preventDefault(); move(host.dir === 'rtl' ? 1 : -1); }
      else if (event.key === ' ' && event.target.tagName !== 'BUTTON') { event.preventDefault(); if (options.autoAdvance) { running = !running; updateTimer(); schedule(); } else move(1); }
      else if (lower === 'r' && !reveal.hidden && !reveal.disabled) { event.preventDefault(); revealed = true; navDirection = 'reveal'; renderCard(); playCardTransition('reveal'); schedule(); }
      else if (lower === 'h' && !wordButton.hidden && !wordButton.disabled) { event.preventDefault(); wordButton.click(); }
      else if (lower === 's' && !soundsButton.hidden && !soundsButton.disabled) { event.preventDefault(); soundsButton.click(); }
      else if (lower === 'b' && !blendButton.hidden && !blendButton.disabled) { event.preventDefault(); blendButton.click(); }
      else if (lower === 'l') {
        const extSlow = host.querySelector('[data-pe-read-slow]');
        if (extSlow && !extSlow.hidden && !extSlow.disabled) { event.preventDefault(); extSlow.click(); }
        else if (!slowButton.hidden && !slowButton.disabled) { event.preventDefault(); slowButton.click(); }
      }
      else if (lower === 't') {
        const phonemeBtns = Array.from(card.querySelectorAll('.awp-phonemes button.awp-phoneme-btn'));
        if (phonemeBtns.length) {
          event.preventDefault();
          const nextTile = phonemeBtns.find(b => b.dataset.awpTapped !== 'true' && !b.disabled);
          if (nextTile) { nextTile.click(); }
          else {
            if (!revealed && !reveal.hidden && !reveal.disabled) { revealed = true; renderCard(); schedule(); }
            if (!blendButton.hidden && !blendButton.disabled) blendButton.click();
          }
        }
      }
      else if (lower === 'c') {
        event.preventDefault();
        cycleCardTheme(event.shiftKey ? -1 : 1);
      }
      else if (lower === 'v') {
        event.preventDefault();
        cycleCardTransition(event.shiftKey ? -1 : 1);
      }
      else if (lower === 'z') {
        event.preventDefault();
        toggleFocusStage();
      }
      else if (lower === 'f' && !fullscreen.hidden && !fullscreen.disabled) { event.preventDefault(); fullscreen.click(); }
      else if (lower === 'm' && !reviewButton.hidden && !reviewButton.disabled) { event.preventDefault(); reviewButton.click(); }
      else if ((event.key === 'PageDown' || event.key === 'PageUp') && stage.scrollHeight <= stage.clientHeight + 2) { event.preventDefault(); move(event.key === 'PageDown' ? 1 : -1); }
      else if (options.mode === 'sentence' && !revealed && /^[1-9]$/.test(event.key)) {
        const choices = card.querySelectorAll('.awp-choices button');
        const target = choices[Number(event.key) - 1];
        if (target && !target.disabled && target.getAttribute('aria-disabled') !== 'true') { event.preventDefault(); target.click(); }
      }
      else if (/^[1-9]$/.test(event.key)) {
        const phonemeBtns = card.querySelectorAll('.awp-phonemes button.awp-phoneme-btn');
        const pTarget = phonemeBtns[Number(event.key) - 1];
        if (pTarget && !pTarget.disabled) { event.preventDefault(); pTarget.click(); }
      }
    }
    // Touch and pen only (a mouse keeps its buttons and keys): a tap on the card reveals,
    // then moves on; a sideways swipe moves, mirrored for right-to-left interfaces.
    let touchStart = null;
    // A second finger (a pinch) cancels the gesture.
    // While an annotation tool is on, a tap places it and a stroke draws: no reveal or swipe.
    function pointerDown(event) { touchStart = event.isPrimary === false || blankScreenOn || overviewOpen || shortcutsOpen || lightboxOpen || boardOpen || annotateOpen || stage.dataset.awpAnnotating === 'true' || event.target.closest?.('.allo-anno-scope,.awp-heart-ch') ? null : { x: event.clientX, y: event.clientY, at: Date.now() }; }
    function pointerUp(event) {
      const start = touchStart; touchStart = null;
      if (!start || dead || !current() || event.pointerType === 'mouse') return;
      if (event.target && event.target.closest && event.target.closest('button,a,input,select,textarea,[role="button"]')) return;
      const dx = event.clientX - start.x, dy = event.clientY - start.y;
      const isSwipe = Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.5 && Date.now() - start.at < 1000;
      if (finished) {
        if (isSwipe && ((dx < 0) === (host.dir === 'rtl'))) { render(); stage.focus(); }
        return;
      }
      if (isSwipe) { move((dx < 0) !== (host.dir === 'rtl') ? 1 : -1); return; }
      if (Math.abs(dx) > 10 || Math.abs(dy) > 10) return;
      if (!reveal.hidden && !reveal.disabled) { revealed = true; renderCard(); schedule(); }
      else move(1);
    }
    function pointerCancel() { touchStart = null; }
    function stagePointerMove(event) {
      if (dead || blankScreenOn || overviewOpen || shortcutsOpen || lightboxOpen || boardOpen || stage.dataset.awpAnnotating === 'true') { hidePointerVisuals(); return; }
      if (!pointerOn && !guideOn && !spotOn) return;
      const rect = typeof stage.getBoundingClientRect === 'function' ? stage.getBoundingClientRect() : { left: 0, top: 0 };
      const relX = Math.max(0, (Number(event.clientX) || 0) - (rect.left || 0) + (stage.scrollLeft || 0));
      const relY = Math.max(0, (Number(event.clientY) || 0) - (rect.top || 0) + (stage.scrollTop || 0));
      if (pointerOn) {
        laserDot.hidden = false;
        laserDot.style.left = Math.round(relX) + 'px';
        laserDot.style.top = Math.round(relY) + 'px';
      }
      if (spotOn) {
        const sw = Math.max(1, rect.width || 1000), sh = Math.max(1, rect.height || 600);
        const spx = Math.max(0, Math.min(100, Math.round((((Number(event.clientX) || 0) - (rect.left || 0)) / sw) * 100)));
        const spy = Math.max(0, Math.min(100, Math.round((((Number(event.clientY) || 0) - (rect.top || 0)) / sh) * 100)));
        spotLayer.style.setProperty('--awp-spot-x', spx + '%');
        spotLayer.style.setProperty('--awp-spot-y', spy + '%');
        spotLayer.hidden = false;
      }
      if (guideOn) {
        readingGuide.hidden = false;
        readingGuide.style.top = Math.round(relY) + 'px';
      }
    }
    function stagePointerLeave() {
      laserDot.hidden = true;
    }
    function syncStageScrollCue() {
      const moreBelow = stage.scrollHeight > stage.clientHeight + 10 && (stage.scrollTop + stage.clientHeight) < (stage.scrollHeight - 10);
      if (moreBelow) stage.dataset.awpScrollable = 'true';
      else stage.removeAttribute('data-awp-scrollable');
    }
    stage.addEventListener('scroll', syncStageScrollCue, { passive: true });
    stage.addEventListener('pointerdown', pointerDown); stage.addEventListener('pointerup', pointerUp); stage.addEventListener('pointercancel', pointerCancel);
    stage.addEventListener('pointermove', stagePointerMove); stage.addEventListener('pointerleave', stagePointerLeave);
    function visibility() { if (doc.hidden) { running = false; stopAudio(); updateTimer(); schedule(); } }
    function fullscreenChange() { setLabel(fullscreen, doc.fullscreenElement ? 'exit_full_screen' : 'full_screen', doc.fullscreenElement ? 'Exit full screen' : 'Full screen'); syncStageScrollCue(); }
    const unwatchReading = watchCardReading(stage, () => options, core, () => { if (vowelHighlightOn || syllableOn || heartModeOn || morphemeOn) applyVowelHighlight(); });
    function warnUnsavedExit(event) { if (editGuard.dirty()) { event.preventDefault(); event.returnValue = ''; } }
    function onMuteChanged() { if (isGlobalMuted()) stopAudio(); }
    win.addEventListener('beforeunload', warnUnsavedExit);
    win.addEventListener('alloflow-mute-changed', onMuteChanged);
    function destroy() { if (dead) return; savingSet?.abort(); stopThinkInterval(); stopChoralSignal(); if (lessonClockHandle !== null) { try { win.clearInterval(lessonClockHandle); } catch (_) {} lessonClockHandle = null; } win.removeEventListener('beforeunload', warnUnsavedExit); win.removeEventListener('alloflow-mute-changed', onMuteChanged); stage.removeEventListener('scroll', syncStageScrollCue); stage.removeEventListener('pointermove', stagePointerMove); stage.removeEventListener('pointerleave', stagePointerLeave); openingSet?.abort(); captureCardGeometry(); dead = true; unwatchReading(); if (timer) win.clearTimeout(timer); stopAudio(); if (annotate) { annotate.destroy(); annotate = null; } host.removeEventListener('keydown', keydown); doc.removeEventListener('visibilitychange', visibility); doc.removeEventListener('fullscreenchange', fullscreenChange); win.removeEventListener('pagehide', destroy); if (doc.fullscreenElement === host && doc.exitFullscreen) doc.exitFullscreen().catch(() => {}); }
    host.tabIndex = -1; host.addEventListener('keydown', keydown); doc.addEventListener('visibilitychange', visibility); doc.addEventListener('fullscreenchange', fullscreenChange); win.addEventListener('pagehide', destroy);
    try { render(); try { host.focus({ preventScroll: true }); } catch (_) { host.focus(); } } catch (error) { destroy(); throw error; }
    return { destroy, captureCardGeometry };
  }

  function withoutAudio(pack, includeAudio) {
    if (includeAudio) return pack;
    return { ...pack, items: pack.items.map(item => {
      const clean = { ...item, wordAudio: '', wordAudioStatus: 'missing', phonemes: item.phonemes.map(sound => { const clean = { ...sound, audio: '', audioStatus: 'missing' }; delete clean.audioOriginal; delete clean.provenance; return clean; }) };
      delete clean.wordAudioOriginal; delete clean.wordAudioProvenance; return clean;
    }) };
  }
  function withoutOriginalAudio(pack) {
    return { ...pack, items: pack.items.map(item => {
      const clean = { ...item, phonemes: item.phonemes.map(sound => { const clean = { ...sound }; delete clean.audioOriginal; return clean; }) };
      delete clean.wordAudioOriginal; return clean;
    }) };
  }
  // reader: optional { css, fontCss } from the host's reading settings; an embedded font needs font-src data:.
  function buildHtml(input, value, suppliedSequence, labels, reader, uiLanguageName) {
    const core = root.AlloWordPracticeCore;
    const normalized = core.normalizeInput(input), options = core.normalizeOptions({ ...normalized.options, ...value });
    const withAudioChoice = withoutOriginalAudio(withoutAudio({ ...normalized, options }, options.includeAudio));
    const pack = options.includePictures ? withAudioChoice : { ...withAudioChoice, items: withAudioChoice.items.map(item => ({ ...item, picture: null })) };
    // The file stays network-free unless it shows a web-link picture.
    const webPictures = pack.items.some(item => item.picture && /^https:/i.test(item.picture.src));
    const sequence = suppliedSequence || core.createSequence(pack, options);
    const playerLabels = labels && typeof labels === 'object' ? labels : {};
    const uiName = uiLanguageName || playerLabels.__uiLanguage || (Object.keys(playerLabels).length ? '' : 'English');
    const uiLanguage = core.languageInfo(uiName), language = uiLanguage.tag || 'und';
    const audioIssues = options.includeAudio ? core.audioIssueCounts(normalized) : {};
    const cssText = part => typeof part === 'string' ? part.replace(/</g, '\\3c ') : '';
    const fontCss = reader ? cssText(reader.fontCss) : '', readerCss = reader ? cssText(reader.css) : '';
    const assets = root.AlloWordPracticeAnnotationAssets || {};
    const annotationRuntime = (assets.runtime || '').replace(/<\/script/gi, '<\\/script');
    const annotationLabels = { ...(assets.labels || {}), ...(playerLabels.__annotations || {}) };
    const annotationCss = cssText(assets.css);
    return '<!doctype html><html lang="' + core.escapeHtml(language) + '" dir="' + uiLanguage.dir + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; media-src data: blob:; img-src data:' + (webPictures ? ' https:' : '') + (fontCss ? '; font-src data:' : '') + '; base-uri \'none\'; form-action \'none\'; object-src \'none\'"><meta name="referrer" content="no-referrer"><title>' + core.escapeHtml(pack.title) + '</title><style>body{margin:0;background:#f5f7fb}' + CSS + annotationCss + (fontCss || readerCss ? '\n' + fontCss + '\n' + readerCss : '') + '</style></head><body><main id="practice" aria-label="' + core.escapeHtml(playerLabels.practice_label || 'Word practice') + '"></main><script>\n' + annotationRuntime + '\n(function(){"use strict";window.__alloWordPracticeReader=' + core.safeJson(reader && reader.settings || null) + ';const trackWordSetEdits=' + trackWordSetEdits.toString() + ';const confirmWordSetDownload=' + confirmWordSetDownload.toString() + ';const allowWordSetOpen=' + allowWordSetOpen.toString() + ';const readWordSetFile=' + readWordSetFile.toString() + ';const styleCardSurface=' + styleCardSurface.toString() + ';const watchCardReading=' + watchCardReading.toString() + ';const appearanceControls=' + appearanceControls.toString() + ';const translationControls=' + translationControls.toString() + ';const core=(' + core.createCore.toString() + ')();const pack=core.normalizeInput(' + core.safeJson(pack) + ');const options=core.normalizeOptions(' + core.safeJson(options) + ');(' + mountPlayer.toString() + ')(document.getElementById("practice"),pack,options,' + core.safeJson(sequence) + ',core,{labels:' + core.safeJson(playerLabels) + ',uiLanguage:' + core.safeJson(uiName) + ',audioIssues:' + core.safeJson(audioIssues) + ',allowWebPictures:' + core.safeJson(webPictures) + ',annotationLabels:' + core.safeJson(annotationLabels) + '});})();\n</script></body></html>';
  }

  // The player's strings, translated once per dialog and handed to the player (and
  // to the offline file). English stays inline in the player as the fallback.
  const PLAYER_STRINGS = [["word_practice.back_to_setup","Back to setup"],["word_practice.annotate","Annotate"],["word_practice.word_origin","Word origin: {origin}"],["word_practice.full_screen","Full screen"],["word_practice.exit_full_screen","Exit full screen"],["word_practice.full_screen_unavailable","Full screen is unavailable in this browser."],["word_practice.practice_card","Practice card"],["word_practice.previous","Previous"],["word_practice.next","Next"],["word_practice.reveal_answer","Reveal answer"],["word_practice.hear_word","Hear word"],["word_practice.hear_sounds","Hear sounds"],["word_practice.start_timer","Start timer"],["word_practice.pause_timer","Pause timer"],["word_practice.add_to_review","Add to review"],["word_practice.remove_from_review","Remove from review"],["word_practice.new_round","New round"],["word_practice.start_review","Start review ({count})"],["word_practice.keys_help_timed","Arrow keys or Page Up/Down: move · Space: start or pause timer · R: reveal · H/S/B: word/sounds/blend · L: slow · T/1–9: tap sound · C: card style · V: transition · G: all slides · Y: vowels · E: boxes · K: whiteboard · I: DI phase · W: think timer · P: pointer · U: reading guide · X: 16:9 frame · Z: focus stage · .: pause screen · −/+: text size · M: review · F: full screen · ?: shortcuts"],["word_practice.keys_help_manual","Arrow keys or Page Up/Down: move · Space: next card · R: reveal · H/S/B: word/sounds/blend · L: slow · T/1–9: tap sound · C: card style · V: transition · G: all slides · Y: vowels · E: boxes · K: whiteboard · I: DI phase · W: think timer · P: pointer · U: reading guide · X: 16:9 frame · Z: focus stage · .: pause screen · −/+: text size · M: review · F: full screen · ?: shortcuts"],["word_practice.recording_unavailable","The complete recording is not available for this word."],["word_practice.recording_failed","This browser could not play the recording."],["word_practice.answer","Answer: {answer}"],["word_practice.sentence_correct","Yes. {answer} completes the sentence."],["word_practice.sentence_try_again","Try another word. Read the whole sentence again."],["word_practice.spell_listen","Listen, then spell the word."],["word_practice.spell_teacher","Ask your teacher to say the word, then spell it."],["word_practice.blend_help","Say the sounds, then blend the word."],["word_practice.style_paper","Plain"],["word_practice.style_cream","Warm"],["word_practice.style_mist","Blue tint"],["word_practice.style_sage","Calm sage"],["word_practice.style_midnight","Projector dark"],["word_practice.no_meaning","No meaning or example has been prepared for this word."],["word_practice.show_meaning","Show meaning"],["word_practice.show_word","Show word"],["word_practice.card_announce","Card {n} of {total}. {visible}"],["word_practice.card_progress","Card {n} of {total}"],["word_practice.add_words","Add words to begin practice."],["word_practice.round_complete","Round complete. Start a new round or review the words you marked."],["word_practice.practice_label","Word practice"]];
  PLAYER_STRINGS.push(['word_practice.keyboard_shortcuts', 'Keyboard shortcuts']);
  PLAYER_STRINGS.push(['word_practice.download_started', 'Download started'], ['word_practice.confirm_download_help', 'Check that the word set file is in your downloads before confirming. If the download was cancelled or blocked, keep editing and try again.'], ['word_practice.confirm_download_saved', 'I saved the file'], ['word_practice.keep_editing', 'Keep editing'], ['word_practice.download_newer_changes', 'More changes were made after this download. Download the updated word set before confirming it is saved.'], ['word_practice.download_confirmed', 'Download confirmed. Your current word set changes are marked as saved.'], ['word_practice.download_unconfirmed', 'Download not confirmed. Your unsaved changes are still protected.']);
  PLAYER_STRINGS.push(['word_practice.audio_language_omitted', '{count} saved recordings use a different language and are not played. Prepare replacement audio in Present & Export.']);
  PLAYER_STRINGS.push(['word_practice.audio_language_omitted_one', '{count} saved recording uses a different language and is not played. Prepare replacement audio in Present & Export.']);
  PLAYER_STRINGS.push(['word_practice.mode_popup', 'Word Fluency Pop-Up'], ['word_practice.picture_clue', 'Picture clue'], ['word_practice.recall_annotations_help', 'Annotations stay on this side of the card.']);
  PLAYER_STRINGS.push(['glossary.table_term', 'Term'], ['export.def_col', 'Definition'], ['universal.translations', 'Translations'], ['settings.text.size', 'Size']);
  PLAYER_STRINGS.push(['options.default', 'Default'], ['common.reset', 'Reset'], ['word_practice.card_text_style', 'Card text style'],
    ['word_practice.text_style_regular', 'Regular'], ['word_practice.text_style_bold', 'Bold'], ['word_practice.text_style_italic', 'Italic'], ['word_practice.text_style_bold_italic', 'Bold Italic']);
  PLAYER_STRINGS.push(['readinglib_all_languages', 'All languages'], ['word_sounds.deselect_all', 'Deselect All'], ['word_sounds.pack_maint_language_unspecified', 'Unspecified'], ['common.move_up', 'Move up'], ['common.move_down', 'Move down']);
  PLAYER_STRINGS.push(['word_practice.save_set', 'Save word set'], ['word_practice.open_set', 'Open word set'],
    ['word_practice.finish_round', 'Finish round'], ['word_practice.round_finished', 'Round complete'],
    ['word_practice.review_marked_one', 'Review {count} marked word'], ['word_practice.review_marked_many', 'Review {count} marked words'],
    ['word_practice.no_marked_words', 'No words marked for review.'],
    ['word_practice.unsaved_set', 'Save changes to this word set before opening another?'], ['word_practice.save_and_open', 'Save and open'],
    ['word_practice.open_without_saving', 'Open without saving'], ['word_practice.cancel', 'Cancel'], ['word_practice.finish_recording_to_save', 'Finish the recording before saving this set.'],
    ['word_practice.set_opened', 'Word set opened.'], ['word_practice.set_saved', 'Word set saved with its practice settings.'],
    ['word_practice.set_no_words', 'This file does not contain a word list.'], ['word_practice.set_too_large', 'This word set is too large. Use a file smaller than 32 MB.'],
    ['word_practice.set_invalid_file', 'Choose a valid word set JSON file.'], ['word_practice.set_save_too_large', 'This set exceeds 32 MB. Use Save annotations on individual cards to keep your notes.'],
    ['word_practice.set_linked_pictures', 'This offline file shows descriptions and credits instead of linked pictures.']);
PLAYER_STRINGS.push(['word_practice.annotations_saved', 'Saved to glossary']);
PLAYER_STRINGS.push(['word_practice.annotations_not_saved', 'This card could not be saved to the glossary. Save the word set to keep your annotations.']);
PLAYER_STRINGS.push(['word_practice.meaning_first_prompt', 'Which word matches this meaning?']);
PLAYER_STRINGS.push(['word_practice.touch_help', 'Touch screens: tap the card to reveal, tap again for the next card, or swipe to move.']);
  [['appearance', 'Card appearance'], ['card_font', 'Card font'], ['font_default', 'Default font'], ['card_text_size', 'Card text size'], ['card_style', 'Card style'], ['style_paper', 'Plain'], ['style_cream', 'Warm'], ['style_mist', 'Blue tint'], ['card_transition', 'Transition animation'], ['transition_gentle', 'Gentle fade'], ['transition_slide', 'Slide'], ['transition_zoom', 'Zoom'], ['transition_flip', 'Card flip'], ['transition_none', 'Off'], ['replay_transition', 'Replay'], ['card_transition_pace', 'Animation pace'], ['pace_snappy', 'Snappy'], ['pace_normal', 'Normal'], ['pace_calm', 'Calm'], ['pause_screen', 'Pause screen'], ['resume_screen', 'Resume screen'], ['screen_paused_title', 'Screen paused'], ['screen_paused_sub', 'Eyes up \u2014 listen to your teacher. Press . or Esc to resume.'], ['all_slides', 'Slides'], ['overview_heading', 'All slides ({count})'], ['filter_slides', 'Filter slides'], ['filter_slides_placeholder', 'Filter slides\u2026'], ['no_matching_slides', 'No slides match that filter.'], ['close_slides', 'Close'], ['marked_only', 'Marked only ({count})'], ['review_short', 'Review'], ['overview_spelling_clue', 'Listen & spell'], ['overview_sentence_clue', 'Sentence prompt'], ['overview_meaning_clue', 'Meaning clue'], ['pointer_tool', 'Pointer'], ['pointer_on', 'Laser pointer on \u2014 move pointer over the card.'], ['pointer_off', 'Laser pointer off.'], ['reading_guide', 'Reading guide'], ['reading_guide_on', 'Reading guide on \u2014 move pointer vertically to track lines.'], ['reading_guide_off', 'Reading guide off.'], ['vowel_spotlight', 'Vowels'], ['vowel_spotlight_hint', 'Highlight vowels'], ['vowel_spotlight_on', 'Vowel highlight on.'], ['vowel_spotlight_off', 'Vowel highlight off.'], ['sound_boxes_btn', 'Boxes'], ['sound_boxes_hint', 'Blank sound / letter boxes'], ['sound_boxes_on', 'Blank sound / letter boxes on.'], ['sound_boxes_off', 'Blank sound / letter boxes off.'], ['whiteboard_btn', 'Whiteboard'], ['whiteboard_hint', 'Whiteboard scratchpad'], ['whiteboard_on', 'Whiteboard scratchpad open.'], ['board_undo', 'Undo'], ['board_clear', 'Clear'], ['prev_slide_edge', 'Previous slide'], ['next_slide_edge', 'Next slide'], ['widescreen_stage', 'Widescreen 16:9 stage'], ['widescreen_on', 'Widescreen 16:9 stage on.'], ['widescreen_off', 'Standard stage proportions.'], ['di_phase_btn', 'DI phase'], ['di_phase_label', 'Direct Instruction phase'], ['di_phase_ido', '1. I Do'], ['di_phase_wedo', '2. We Do'], ['di_phase_youdo', '3. You Do'], ['di_cue_ido', 'Model the word or sounds clearly while students watch & listen.'], ['di_cue_wedo', 'Read, blend, or discuss together in unison.'], ['di_cue_youdo', 'Students respond independently \u2014 pause & confirm.'], ['think_timer_btn', 'Think timer'], ['think_timer_label', 'Think / Talk timer'], ['resume_timer', 'Resume timer'], ['think_time_up', '0:00 \u00b7 Time\u2019s up!'], ['think_time_up_status', 'Think timer complete.'], ['enlarge_picture', 'Enlarge picture'], ['picture_zoom_label', 'Enlarged picture'], ['shuffle_order', 'Shuffle order'], ['slides_shuffled', 'Slide order shuffled.'], ['shortcuts_btn', 'Shortcuts (?)'], ['shortcuts_nav', 'Navigation'], ['shortcuts_audio', 'Audio & Reveal'], ['shortcuts_projector', 'Projector & Visuals'], ['shortcut_move', 'Previous / Next card'], ['shortcut_timer', 'Start / pause timer'], ['shortcut_esc', 'Close overlay / exit focus'], ['shortcut_audio_keys', 'Word / Sounds / Blend'], ['shortcut_tap', 'Tap sound or choice'], ['shortcut_style_trans', 'Card style / Transition'], ['shortcut_pointer_guide', 'Pointer / Reading guide'], ['shortcut_focus_full', 'Focus stage / Full screen'], ['copy_marked', 'Copy marked words'], ['copied_marked', 'Copied marked words: {words}'], ['marked_words_list', 'Marked words: {words}'], ['zoom_smaller', 'Smaller card text'], ['zoom_larger', 'Larger card text'], ['focus_stage', 'Focus stage'], ['exit_focus_stage', 'Exit focus'], ['slide_progress_dots', 'Slide navigation'], ['card_preview', 'Card preview'], ['slow_audio', '0.75\u00d7 slow'], ['slow_on', 'Slow playback (0.75\u00d7) on.'], ['slow_off', 'Standard playback (1.0\u00d7).'], ['blend_word', 'Blend word'], ['blend_ready', 'All {total} sounds tapped \u2014 press Show word or T to blend!'], ['blend_tap_progress', '{done} of {total} sounds tapped']].forEach(([key, fallback]) => PLAYER_STRINGS.push(['word_practice.' + key, fallback]));
  function sanitizeSvgMarkup(raw) {
    const text = String(raw || '').replace(/^\uFEFF/, '').trim();
    if (!text || text.length > 600000) return '';
    const strippedLead = text.replace(/^\s*<\?xml\s[^>]*\?>/i, '').replace(/^(?:\s*<!--[\s\S]*?-->)+/, '').trim();
    if (!/^\s*<(?:[a-z0-9_-]+:)?svg[\s>]/i.test(strippedLead) || !/<\/(?:[a-z0-9_-]+:)?svg>\s*$/i.test(strippedLead)) return '';
    if (/<!(?:doctype|entity)\b/i.test(text) || /<\?(?!xml\s)/i.test(text)) return '';
    const decoded = text
      .replace(/&#x([0-9a-f]+);?/gi, (_, h) => { const cp = parseInt(h, 16); return Number.isFinite(cp) && cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : ''; })
      .replace(/&#([0-9]+);?/g, (_, d) => { const cp = parseInt(d, 10); return Number.isFinite(cp) && cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : ''; })
      .replace(/&(?:colon|tab|newline);/gi, m => (m.toLowerCase() === '&colon;' ? ':' : ' '));
    const cssUnescaped = decoded
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\\([0-9a-f]{1,6})[ \t\r\n\f]?|\\([^\r\n\f0-9a-f])/gi, (_, hex, ch) => {
        if (hex) { const cp = parseInt(hex, 16); return Number.isFinite(cp) && cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : ''; }
        return ch || '';
      });
    const noCtrl = cssUnescaped.replace(/[\x00-\x1f\x7f]+/g, '');
    const packed = noCtrl.replace(/\s+/g, '');
    const check = text + '\n' + decoded + '\n' + cssUnescaped + '\n' + noCtrl;
    if (/<\s*(?:[^\s<>"'=/:]+:)?(?:script|foreignobject|iframe|object|embed|animate[a-z]*|set|handler|listener|audio|video)\b|<!(?:doctype|entity)\b|<\?xml-stylesheet\b|[\s"'\/]on[a-z]+\s*=|[\s"'\/]src(?:doc)?\s*=|\bxml:base\s*=|@import\b|@font-face\b|(?:-(?:webkit|moz)-)?image-set\s*\(|expression\s*\(/i.test(check)) return '';
    if (/(?:java|vb|live)script:/i.test(packed)) return '';
    const bare = value => String(value || '').replace(/[\x00-\x20\x7f]+/g, '');
    let m;
    const hrefRe = /(?:[\s"'\/])(?:[^\s<>"'=/:]+:)?href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]*))/gi;
    while ((m = hrefRe.exec(noCtrl))) {
      const target = bare(m[1] != null ? m[1] : m[2] != null ? m[2] : m[3]);
      if (target.charAt(0) !== '#') return '';
    }
    const urlRe = /url\s*\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))/gi;
    while ((m = urlRe.exec(noCtrl))) {
      const target = bare(m[1] != null ? m[1] : m[2] != null ? m[2] : m[3]);
      if (target.charAt(0) !== '#') return '';
    }
    return text.replace(/<svg(?=[\s>])(?![^>]*\bxmlns\s*=)/i, '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  function parseSvgDimensions(svgText) {
    const open = (svgText.match(/<svg\b[^>]*>/i) || [''])[0];
    const vb = /\bviewBox\s*=\s*["']\s*[-0-9.]+\s+[-0-9.]+\s+([0-9.]+)\s+([0-9.]+)/i.exec(open);
    const wMatch = /\bwidth\s*=\s*["']\s*([0-9.]+)/i.exec(open);
    const hMatch = /\bheight\s*=\s*["']\s*([0-9.]+)/i.exec(open);
    const w = Number(wMatch ? wMatch[1] : vb ? vb[1] : 256) || 256;
    const h = Number(hMatch ? hMatch[1] : vb ? vb[2] : 256) || 256;
    return { w: Math.max(1, Math.min(2048, w)), h: Math.max(1, Math.min(2048, h)) };
  }
  function minimalPngDataUrl(width, height) {
    const w = Math.max(1, Math.min(256, Math.round(width || 64))), h = Math.max(1, Math.min(256, Math.round(height || 64)));
    const rowLen = 1 + w * 4, raw = new Uint8Array(rowLen * h);
    for (let y = 0; y < h; y++) {
      const off = y * rowLen;
      raw[off] = 0;
      for (let x = 0; x < w; x++) { raw[off + 1 + x * 4] = 248; raw[off + 2 + x * 4] = 250; raw[off + 3 + x * 4] = 252; raw[off + 4 + x * 4] = 255; }
    }
    let a = 1, b = 0;
    for (let i = 0; i < raw.length; i++) { a = (a + raw[i]) % 65521; b = (b + a) % 65521; }
    const adler = ((b << 16) | a) >>> 0;
    const zblocks = [];
    for (let offset = 0; offset < raw.length; offset += 65535) {
      const len = Math.min(65535, raw.length - offset), last = offset + len >= raw.length ? 1 : 0;
      const head = new Uint8Array(5); head[0] = last; head[1] = len & 255; head[2] = (len >>> 8) & 255;
      const nlen = (~len) & 65535; head[3] = nlen & 255; head[4] = (nlen >>> 8) & 255;
      zblocks.push(head, raw.subarray(offset, offset + len));
    }
    const zLen = 2 + zblocks.reduce((s, p) => s + p.length, 0) + 4, z = new Uint8Array(zLen);
    z[0] = 0x78; z[1] = 0x01; let p = 2;
    zblocks.forEach(part => { z.set(part, p); p += part.length; });
    z[p] = (adler >>> 24) & 255; z[p + 1] = (adler >>> 16) & 255; z[p + 2] = (adler >>> 8) & 255; z[p + 3] = adler & 255;
    const crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1); crcTable[n] = c >>> 0; }
    const chunk = (tag, data) => {
      const out = new Uint8Array(12 + data.length), view = new DataView(out.buffer);
      view.setUint32(0, data.length); for (let i = 0; i < 4; i++) out[4 + i] = tag.charCodeAt(i);
      out.set(data, 8); let crc = 0xffffffff;
      for (let i = 4; i < 8 + data.length; i++) crc = crcTable[(crc ^ out[i]) & 255] ^ (crc >>> 8);
      view.setUint32(8 + data.length, (crc ^ 0xffffffff) >>> 0);
      return out;
    };
    const ihdr = new Uint8Array(13), iv = new DataView(ihdr.buffer);
    iv.setUint32(0, w); iv.setUint32(4, h); ihdr[8] = 8; ihdr[9] = 6;
    const sig = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10]);
    const c1 = chunk('IHDR', ihdr), c2 = chunk('IDAT', z), c3 = chunk('IEND', new Uint8Array(0));
    const png = new Uint8Array(sig.length + c1.length + c2.length + c3.length);
    png.set(sig, 0); png.set(c1, sig.length); png.set(c2, sig.length + c1.length); png.set(c3, sig.length + c1.length + c2.length);
    let bin = ''; for (let i = 0; i < png.length; i += 8192) bin += String.fromCharCode.apply(null, png.subarray(i, i + 8192));
    return 'data:image/png;base64,' + root.btoa(bin);
  }
  async function rasterizeImageToPng(source, doc = root.document, opts = {}) {
    const core = root.AlloWordPracticeCore, maxDim = Number(opts.maxDim) || 512;
    let raw = '';
    if (typeof source === 'string') raw = source.trim();
    else if (source && typeof source === 'object') {
      if (Number(source.size) > 10 * 1024 * 1024) throw new Error('Choose an image smaller than 10 MB.');
      const isSvg = /svg/i.test(String(source.type || '')) || /\.svg$/i.test(String(source.name || ''));
      if (isSvg) {
        if (typeof source.text === 'function') raw = await source.text();
        else raw = await new Promise((resolve, reject) => { const r = new root.FileReader(); r.onload = () => resolve(String(r.result || '')); r.onerror = () => reject(new Error('Unable to read image.')); r.readAsText(source); });
      } else {
        if (typeof source.arrayBuffer === 'function') {
          const bytes = new Uint8Array(await source.arrayBuffer()), mime = String(source.type || 'image/png').toLowerCase().replace(/^image\/jpg$/, 'image/jpeg');
          let bin = ''; for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
          raw = 'data:' + mime + ';base64,' + root.btoa(bin);
        } else {
          raw = await new Promise((resolve, reject) => { const r = new root.FileReader(); r.onload = () => resolve(String(r.result || '')); r.onerror = () => reject(new Error('Unable to read image.')); r.readAsDataURL(source); });
        }
      }
    }
    let svgText = '';
    const rawLead = raw.replace(/^\uFEFF/, '').replace(/^(?:\s*(?:<!--[\s\S]*?-->|<!DOCTYPE[^>]*>))+/i, '').trim();
    if (/^<(?:[a-z0-9_-]+:)?svg[\s>]/i.test(rawLead) || /^<\?xml/i.test(rawLead)) {
      svgText = sanitizeSvgMarkup(raw);
      if (!svgText) throw new Error('That SVG file contains unsupported markup.');
      raw = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgText);
    } else if (/^data:image\/svg\+xml/i.test(raw)) {
      const comma = raw.indexOf(',');
      const payload = comma >= 0 ? raw.slice(comma + 1) : '';
      let decoded = '';
      try {
        if (/;base64/i.test(raw.slice(0, comma))) {
          const bin = root.atob(payload);
          if (typeof root.TextDecoder === 'function') {
            const bytes = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
            decoded = new root.TextDecoder('utf-8').decode(bytes);
          } else {
            decoded = decodeURIComponent(escape(bin));
          }
        } else {
          decoded = decodeURIComponent(payload);
        }
      }
      catch (_) { throw new Error('That SVG image could not be decoded.'); }
      svgText = sanitizeSvgMarkup(decoded);
      if (!svgText) throw new Error('That SVG image contains unsupported markup.');
      raw = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgText);
    }
    const alreadySafe = core && core.safePicture ? core.safePicture(raw) : '';
    const isRaster = /^data:image\/(png|jpeg|gif);base64,/i.test(alreadySafe);
    if (isRaster && alreadySafe.length <= 350000) return alreadySafe;
    const win = doc && doc.defaultView ? doc.defaultView : root;
    const canvas = doc && typeof doc.createElement === 'function' ? doc.createElement('canvas') : null;
    const ctx = canvas && typeof canvas.getContext === 'function' ? (() => { try { return canvas.getContext('2d'); } catch (_) { return null; } })() : null;
    if (ctx && typeof win.Image === 'function') {
      try {
        const rendered = await new Promise((resolve, reject) => {
          const img = new win.Image();
          const timer = win.setTimeout(() => reject(new Error('timeout')), 1500);
          img.onload = () => {
            win.clearTimeout(timer);
            const natW = img.naturalWidth || img.width || (svgText ? parseSvgDimensions(svgText).w : 256);
            const natH = img.naturalHeight || img.height || (svgText ? parseSvgDimensions(svgText).h : 256);
            const scale = Math.min(1, maxDim / Math.max(natW, natH));
            canvas.width = Math.max(1, Math.round(natW * scale)); canvas.height = Math.max(1, Math.round(natH * scale));
            ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            const out = canvas.toDataURL('image/png');
            resolve(core && core.safePicture ? core.safePicture(out) : out);
          };
          img.onerror = () => { win.clearTimeout(timer); reject(new Error('decode')); };
          if (/^https:/i.test(raw)) img.crossOrigin = 'anonymous';
          img.src = raw;
        });
        if (rendered) return rendered;
      } catch (_) {}
    }
    if (alreadySafe) return alreadySafe;
    if (svgText) throw new Error('That SVG image could not be converted to a picture. Try a PNG or JPEG image.');
    throw new Error('Choose a valid PNG, JPEG, GIF, WebP, or SVG image.');
  }
  let active = null, nextDialogId = 0;
  function open(context = {}) {
    if (context.signal && context.signal.aborted) return { close() {} };
    const inlineHost = context.container && context.container.nodeType === 1 ? context.container : null;
    if (!inlineHost && active) active.close();
    const core = root.AlloWordPracticeCore, doc = root.document, previousFocus = inlineHost ? null : doc.activeElement;
    const fieldPrefix = 'awp-' + (++nextDialogId) + '-'; let nextFieldId = 0;
    let pack = core.normalizeInput(context), player = null, closed = false, busy = false, operation = null;
    // A fresh launch starts from the teacher's last setup on this device. A launch that
    // brings its own options (a saved set, Word Sounds) keeps them.
    const SETUP_KEY = 'alloflow_word_practice_setup';
    const SETUP_FIELDS = ['mode', 'repetitions', 'autoAdvance', 'intervalSeconds', 'shuffle', 'varyPosition', 'varySize', 'includeAudio', 'includePictures', 'pictureSlides', 'vocabularyFirst', 'cardFont', 'cardTextStyle', 'cardTextScale', 'wordTextScale', 'meaningTextScale', 'translationTextScale', 'cardTheme', 'cardTransition', 'cardTransitionPace'];
    if (!context.options) {
      try {
        const saved = JSON.parse(root.localStorage.getItem(SETUP_KEY) || 'null', (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v), chosen = {};
        if (saved && typeof saved === 'object' && !Array.isArray(saved)) SETUP_FIELDS.forEach(name => { if (Object.prototype.hasOwnProperty.call(saved, name)) chosen[name] = saved[name]; });
        // Finish the Sentence needs prepared boards; never reopen a list onto an empty activity.
        if (chosen.mode === 'sentence' && !pack.items.some(item => item.sentenceActivity)) delete chosen.mode;
        if (Object.keys(chosen).length) pack = { ...pack, options: core.normalizeOptions({ ...pack.options, ...chosen }) };
      } catch (_) {}
    }
    function rememberSetup(value) {
      try { const chosen = {}; SETUP_FIELDS.forEach(name => { chosen[name] = value[name]; }); root.localStorage.setItem(SETUP_KEY, JSON.stringify(chosen)); } catch (_) {}
    }
    // The visible list is a selection, not the metadata store. A word removed
    // during editing can be restored without discarding its prepared content.
    const catalogue = new Map();
    const review = new Set(pack.reviewItemIds);
    const annotationStore = new Map(pack.items.map(item => [item.id, item.annotations || []]));
    const editGuard = trackWordSetEdits(review, annotationStore, core);
    let preparedAudioRevision = 0, preparedAudioPending = false, cardContentRevision = 0;
    const audioSnapshot = value => JSON.stringify(value.items.map(item => [item.id, item.wordAudio, item.wordAudioProvenance, item.wordAudioOriginal, item.phonemes.map(sound => [sound.label, sound.audio, sound.provenance, sound.audioOriginal])]));
    const glossaryEntryIds = new Set(typeof context.onSaveCardAnnotations === 'function' ? pack.items.map(item => item.id) : []);
    function remember(current) { current.items.forEach(item => catalogue.set(item.id, item)); }
    let nextEditedId = 0;
    const newEntryId = () => { let id; do { id = 'edit:' + (++nextEditedId); } while (catalogue.has(id)); return id; };
    remember(pack);
    // Names and equivalent tags identify the same bank, while a saved script,
    // dialect or region remains part of that identity.
    const languageKey = value => core.languageInfo(value).tag.toLowerCase() || core.key(value).replace(/_/g, '-');
    const sourceLanguage = languageKey(pack.language);
    // A saved set can replace the teaching language. Inherited recordings then
    // belong to the launcher, while the imported set's embedded clips stay valid.
    const inheritedBanks = () => languageKey(pack.language) === sourceLanguage
      ? { phonemeBank: context.phonemeBank, wordBank: context.wordBank }
      : { phonemeBank: {}, wordBank: {} };
    // Host t() echoes a missing key; the English beside each key is the fallback.
    const uiLanguageName = context.currentUiLanguage || context.uiLanguage || (typeof context.t === 'function' ? '' : 'English');
    const uiLanguage = core.languageInfo(uiLanguageName), dialogTextLanguages = new Map();
    const setLanguage = (node, value) => { const info = typeof value === 'object' ? value : core.languageInfo(value); node.lang = info.tag || 'und'; node.dir = info.dir; return node; };
    const tx = (key, fallback, params) => {
      let value = '';
      try { value = typeof context.t === 'function' ? context.t(key) : ''; } catch (_) { value = ''; }
      let text = typeof value === 'string' && value && value !== key ? value : fallback;
      Object.keys(params || {}).forEach(p => { text = text.split('{' + p + '}').join(String(params[p])); });
      dialogTextLanguages.set(text, value && value !== key && value !== fallback ? uiLanguage : core.languageInfo('English'));
      return text;
    };
    const playerLabels = () => {
      const labels = {}, languages = {};
      PLAYER_STRINGS.forEach(([key, english]) => { const name = key.replace('word_practice.', ''), text = tx(key, english); labels[name] = text; languages[name] = dialogTextLanguages.get(text); });
      const annotations = {}; Object.entries((root.AlloWordPracticeAnnotationAssets || {}).labels || {}).forEach(([key, fallback]) => { annotations[key] = tx(key, fallback); });
      return { ...labels, __uiLanguage: uiLanguageName, __languages: languages, __annotations: annotations };
    };
    const overlay = doc.createElement('div'); overlay.className = inlineHost ? 'awp awp-inline' : 'awp awp-overlay';
    const syncShellTheme = () => {
      const hostNode = inlineHost || previousFocus || null;
      const rootEl = doc.documentElement, bodyEl = doc.body;
      const hasContrast = Boolean(
        rootEl?.classList?.contains('theme-contrast') ||
        bodyEl?.classList?.contains('theme-contrast') ||
        hostNode?.closest?.('.theme-contrast') ||
        doc.querySelector?.('.theme-contrast')
      );
      const hasDark = !hasContrast && Boolean(
        rootEl?.classList?.contains('theme-dark') ||
        rootEl?.classList?.contains('dark') ||
        bodyEl?.classList?.contains('theme-dark') ||
        hostNode?.closest?.('.theme-dark, .dark') ||
        doc.querySelector?.('.theme-dark')
      );
      if (hasContrast) overlay.dataset.awpAppTheme = 'contrast';
      else if (hasDark) overlay.dataset.awpAppTheme = 'dark';
      else delete overlay.dataset.awpAppTheme;
      let readerTheme = '';
      try {
        const live = root.__alloReadingSettings && typeof root.__alloReadingSettings.get === 'function' ? root.__alloReadingSettings.get() : null;
        if (live && typeof live.readingTheme === 'string' && live.readingTheme && live.readingTheme !== 'default') readerTheme = live.readingTheme;
      } catch (_) { /* ignore reader bridge errors */ }
      const rootThemeAttr = rootEl && typeof rootEl.getAttribute === 'function' ? rootEl.getAttribute('data-reading-theme') : '';
      const descendantThemeAttr = (!rootThemeAttr || rootThemeAttr === 'default')
        ? (hostNode?.closest?.('[data-reading-theme]')?.getAttribute?.('data-reading-theme') || doc.querySelector?.('[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"])')?.getAttribute?.('data-reading-theme') || '')
        : '';
      const activeReadingTheme = readerTheme || (rootThemeAttr && rootThemeAttr !== 'default' ? rootThemeAttr : '') || (descendantThemeAttr && descendantThemeAttr !== 'default' ? descendantThemeAttr : '');
      if (activeReadingTheme) overlay.dataset.awpShellTheme = activeReadingTheme;
      else delete overlay.dataset.awpShellTheme;
      if (!inlineHost && (!rootThemeAttr || rootThemeAttr === 'default')) {
        if (activeReadingTheme) overlay.setAttribute('data-reading-theme', activeReadingTheme);
        else overlay.removeAttribute('data-reading-theme');
      }
    };
    syncShellTheme();
    if (!(doc.querySelector && doc.querySelector('link[data-awp-external-css="1"]'))) {
      const style = doc.createElement('style'); style.textContent = CSS + ((root.AlloWordPracticeAnnotationAssets || {}).css || ''); overlay.appendChild(style);
    }
    const dialog = doc.createElement('section'); dialog.className = inlineHost ? 'awp-dialog awp-inline-dialog' : 'awp-dialog';
    if (!inlineHost) { dialog.setAttribute('role', 'dialog'); dialog.setAttribute('aria-modal', 'true'); }
    dialog.setAttribute('aria-label', tx('word_practice.title', 'Present & Export')); overlay.appendChild(dialog);
    setLanguage(dialog, uiLanguage);
    const hiddenSiblings = inlineHost ? [] : Array.from(doc.body.children).filter(node => node !== overlay && !['SCRIPT', 'STYLE'].includes(node.tagName) && !(node.matches && node.matches('[aria-live], [role="status"], [role="alert"], [data-toast-region]')) && !(node.querySelector && node.querySelector('[aria-live], [role="status"], [role="alert"], [data-toast-region]'))).map(node => ({ node, inert: node.inert }));
    hiddenSiblings.forEach(({ node }) => { node.inert = true; });
    const scrollLockState = !inlineHost ? (root.__alloScrollLockState = root.__alloScrollLockState || { count: 0, previousOverflow: '' }) : null;
    const focusTrapStack = !inlineHost ? (root.__alloFocusTrapStack = root.__alloFocusTrapStack || []) : null;
    const focusTrapEntry = !inlineHost ? { root: dialog } : null;
    if (inlineHost) inlineHost.replaceChildren(overlay);
    else {
      if (scrollLockState.count === 0) scrollLockState.previousOverflow = doc.body.style.overflow;
      scrollLockState.count += 1;
      doc.body.style.overflow = 'hidden';
      focusTrapStack.push(focusTrapEntry);
      doc.body.appendChild(overlay);
    }
    const make = (tag, text, parent, cls) => { const node = doc.createElement(tag); if (text != null) { node.textContent = text; if (dialogTextLanguages.has(text)) setLanguage(node, dialogTextLanguages.get(text)); } if (cls) node.className = cls; (parent || dialog).appendChild(node); return node; };
    const header = make('div', null, dialog, 'awp-head'); make(inlineHost ? 'h2' : 'h1', tx('word_practice.title', 'Present & Export'), header);
    const headerActions = make('div', null, header, 'awp-row');
    // The host's reading settings, checked now: a host without the bridge gets no button.
    const readingLibrary = () => { try { const lib = root.AlloModules && root.AlloModules.UIFontLibrary; return lib && typeof lib.openReadingSettings === 'function' && lib.readingSettingsAvailable() ? lib : null; } catch (_) { return null; } };
    const openReading = opener => { const lib = readingLibrary(); if (lib) lib.openReadingSettings({ opener, t: context.t }); };
    const closeReading = () => { const lib = root.AlloModules && root.AlloModules.UIFontLibrary; if (lib && typeof lib.closeReadingSettings === 'function' && overlay.querySelector('[data-allo-reading-settings]')) lib.closeReadingSettings(); };
    const readingButton = readingLibrary() ? make('button', 'Aa', headerActions, 'awp-aa') : null;
    if (readingButton) { readingButton.type = 'button'; readingButton.setAttribute('aria-label', tx('reading_settings.title', 'Reading settings')); readingButton.setAttribute('aria-haspopup', 'dialog'); readingButton.onclick = event => openReading(event.currentTarget); }
    const closeButton = make('button', tx('word_practice.close', 'Close'), headerActions); closeButton.type = 'button'; closeButton.onclick = requestClose; closeButton.hidden = !!inlineHost;
    const setup = make('div', null, dialog), playerHost = make('div', null, dialog); playerHost.hidden = true;
    make('p', tx('word_practice.intro', 'Turn a word list into a short class practice routine. Use prepared audio and activities when they are available.'), setup, 'awp-note');
    const grid = make('div', null, setup, 'awp-grid');
    const left = make('div', null, grid, 'awp-fields');
    function field(parent, labelText, tag, type) {
      const label = make('label', null, parent), name = make('span', labelText, label);
      const control = make(tag || 'input', null, label), id = fieldPrefix + (++nextFieldId);
      control.id = id; label.htmlFor = id; name.id = id + '-label'; control.setAttribute('aria-labelledby', name.id);
      if (type) control.type = type; return control;
    }
    const titleInput = field(left, tx('word_practice.practice_title', 'Practice title')); titleInput.maxLength = 160;
    const wordsInput = field(left, tx('word_practice.words_label', 'Words (one per line)'), 'textarea'); wordsInput.maxLength = 100000;
    setLanguage(wordsInput, '');
    make('p', tx('word_practice.words_note', 'Up to 200 words or short phrases. Existing meanings, activities and recordings stay with words you keep.'), left, 'awp-note');
    const meaningChoices = make('fieldset', null, left, 'awp-meaning-choices'); meaningChoices.hidden = true;
    const pictureDetails = make('details', null, left, 'awp-picture-manager');
    make('summary', tx('word_practice.cards_manage', 'Card pictures and meanings (edit)'), pictureDetails);
    const pictureToolbar = make('div', null, pictureDetails, 'awp-picture-toolbar');
    const autoFillPicturesBtn = make('button', tx('word_practice.auto_fill_pictures', 'Auto-fill missing pictures'), pictureToolbar); autoFillPicturesBtn.type = 'button'; autoFillPicturesBtn.dataset.awpAutoFillPictures = 'true';
    const batchImportBtn = make('button', tx('word_practice.import_matching_images', 'Import images…'), pictureToolbar); batchImportBtn.type = 'button';
    const exportPictureSlidesBtn = make('button', tx('word_practice.download_picture_slides', 'Export individual picture slides (.pptx)'), pictureToolbar); exportPictureSlidesBtn.type = 'button'; exportPictureSlidesBtn.dataset.awpPicturePptx = 'true';
    const pictureList = make('div', null, pictureDetails, 'awp-picture-list');
    const right = make('div', null, grid, 'awp-fields');
    const activityOptions = make('div', null, right, 'awp-options');
    const mode = field(activityOptions, tx('word_practice.activity', 'Practice activity'), 'select');
    [['popup', tx('word_practice.mode_popup', 'Word Fluency Pop-Up')], ['blend', tx('word_practice.mode_blend', 'Sound & Blend')], ['vocabulary', tx('word_practice.mode_vocabulary', 'Word Meaning')], ['spelling', tx('word_practice.mode_spelling', 'Listen & Spell')], ['sentence', tx('word_practice.mode_sentence', 'Finish the Sentence')]].forEach(([value, label]) => { const option = make('option', label, mode); option.value = value; });
    const vocabularyFirst = field(activityOptions, tx('word_practice.vocabulary_first', 'Show first'), 'select');
    [['word', tx('word_practice.vocabulary_first_word', 'The word, then its meaning')], ['meaning', tx('word_practice.vocabulary_first_meaning', 'The meaning, then recall the word')]].forEach(([value, label]) => { const option = make('option', label, vocabularyFirst); option.value = value; });
    const repetitions = field(activityOptions, tx('word_practice.repetitions', 'Repetitions per word'), 'input', 'number'); repetitions.min = '1'; repetitions.max = '10';
    const pacing = field(activityOptions, tx('word_practice.pacing', 'Pacing'), 'select'); [['manual', tx('word_practice.pacing_manual', 'Teacher advances')], ['timed', tx('word_practice.pacing_timed', 'Timed cards')]].forEach(([value, label]) => { const option = make('option', label, pacing); option.value = value; });
    const interval = field(activityOptions, tx('word_practice.seconds_per_card', 'Seconds per card'), 'input', 'number'); interval.min = '1'; interval.max = '30'; interval.step = '0.5';
    const timingNote = make('p', tx('word_practice.timing_formats', 'Timed cards work in the presenter and HTML. Advance PowerPoint slides manually.'), activityOptions, 'awp-note awp-timing-note');
    timingNote.id = pacing.id + '-help'; pacing.setAttribute('aria-describedby', timingNote.id);
    const checkboxes = make('div', null, right, 'awp-checks');
    function checkbox(text) {
      const label = make('label', null, checkboxes), input = make('input', null, label), name = make('span', text, label), id = fieldPrefix + (++nextFieldId);
      input.type = 'checkbox'; input.id = id; label.htmlFor = id; name.id = id + '-label'; input.setAttribute('aria-labelledby', name.id); return input;
    }
    const shuffle = checkbox(tx('word_practice.shuffle', 'Shuffle each repetition'));
    const position = checkbox(tx('word_practice.vary_position', 'Vary word position'));
    const size = checkbox(tx('word_practice.vary_size', 'Vary word size'));
    const includeAudio = checkbox(tx('word_practice.include_audio', 'Include prepared audio'));
    const includePictures = checkbox(tx('word_practice.include_pictures', 'Show pictures on Word Meaning cards'));
    const pictureSlides = checkbox(tx('word_practice.picture_slides', 'Include individual picture slides in PowerPoint'));
    const useReading = readingButton ? checkbox(tx('reading_settings.use_mine', 'Use my reading settings')) : null;
    if (useReading) {
      const help = make('p', tx('word_practice.use_mine_help', 'The HTML file uses your font, text size and spacing.'), right, 'awp-note');
      make('br', null, help);
      make('span', 'PowerPoint · ' + tx('settings.text.font_family', 'Font Family') + ' · ' + tx('settings.text.size', 'Size'), help);
      help.id = useReading.id + '-help'; useReading.setAttribute('aria-describedby', help.id);
    }
    const pictureNote = make('p', '', right, 'awp-note awp-picture-note'); pictureNote.hidden = true;
    pictureNote.id = includePictures.id + '-help'; includePictures.setAttribute('aria-describedby', pictureNote.id);
    const appearanceSection = make('fieldset', null, setup, 'awp-appearance');
    make('legend', tx('word_practice.appearance', 'Card appearance'), appearanceSection);
    const appearanceFields = make('div', null, appearanceSection, 'awp-appearance-controls');
    let replayPreviewTransition = () => {};
    const appearance = appearanceControls(appearanceFields, pack.options, (node, key, fallback) => updateLabel(node, tx(key.includes('.') ? key : 'word_practice.' + key, fallback)), patch => {
      syncLookPresets();
      if (patch && (Object.prototype.hasOwnProperty.call(patch, 'cardTransition') || Object.prototype.hasOwnProperty.call(patch, 'cardTransitionPace'))) {
        replayPreviewTransition('next', patch.cardTransition, patch.cardTransitionPace);
      }
    }, fieldPrefix + 'appearance-', uiLanguage, core);
    const LOOK_PRESETS = [
      { id: 'crisp', label: tx('word_practice.preset_crisp', 'Classroom Crisp'), opts: { cardTheme: 'paper', cardFont: 'verdana', cardTransition: 'gentle', cardTransitionPace: 'normal' } },
      { id: 'projector', label: tx('word_practice.preset_projector', 'Projector Dark'), opts: { cardTheme: 'midnight', cardFont: 'arial', cardTransition: 'slide', cardTransitionPace: 'normal' } },
      { id: 'calm', label: tx('word_practice.preset_calm', 'Calm Dyslexia-Friendly'), opts: { cardTheme: 'cream', cardFont: 'verdana', cardTransition: 'gentle', cardTransitionPace: 'calm' } },
      { id: 'drill', label: tx('word_practice.preset_drill', 'Dynamic Drill'), opts: { cardTheme: 'sage', cardFont: 'arial', cardTransition: 'zoom', cardTransitionPace: 'snappy' } },
    ];
    const presetBar = make('div', null, appearanceSection, 'awp-preset-bar');
    presetBar.setAttribute('data-awp-preset-bar', '1');
    presetBar.setAttribute('role', 'group');
    presetBar.setAttribute('aria-label', tx('word_practice.look_presets', 'Quick look presets'));
    make('span', tx('word_practice.look_presets', 'Quick look presets'), presetBar, 'awp-preset-label');
    const presetButtons = LOOK_PRESETS.map(p => {
      const btn = make('button', p.label, presetBar, 'awp-preset-btn');
      btn.type = 'button';
      btn.setAttribute('data-awp-look-preset', p.id);
      btn.setAttribute('aria-pressed', 'false');
      btn.onclick = () => {
        appearance.setOptions({ ...appearance.read(), ...p.opts });
        syncLookPresets();
        rememberSetup(options());
        updateCoverage();
        replayPreviewTransition('next', p.opts.cardTransition, p.opts.cardTransitionPace);
      };
      return btn;
    });
    function syncLookPresets() {
      const cur = appearance.read();
      presetButtons.forEach((btn, i) => {
        const o = LOOK_PRESETS[i].opts;
        const match = cur.cardTheme === o.cardTheme && cur.cardFont === o.cardFont && cur.cardTransition === o.cardTransition && cur.cardTransitionPace === o.cardTransitionPace;
        btn.setAttribute('aria-pressed', String(match));
      });
    }
    syncLookPresets();
    const translationSettings = translationControls(appearanceSection, core, uiLanguageName, (node, key, fallback) => updateLabel(node, tx(key, fallback)), () => updateCoverage());
    const previewHeading = make('h2', tx('word_practice.card_preview', 'Card preview'), appearanceSection, 'awp-preview-heading'); previewHeading.id = fieldPrefix + 'preview';
    const previewReadingNote = useReading ? make('p', '', appearanceSection, 'awp-note awp-preview-reading-note') : null;
    const previewPicker = make('select', null, appearanceSection, 'awp-preview-picker'); previewPicker.setAttribute('aria-labelledby', previewHeading.id);
    const previewToolbar = make('div', null, appearanceSection, 'awp-preview-toolbar');
    const previewProgress = make('p', '', previewToolbar, 'awp-preview-progress'); previewProgress.setAttribute('role', 'status'); previewProgress.setAttribute('aria-live', 'polite'); previewProgress.setAttribute('aria-atomic', 'true');
    const previewActions = make('div', null, previewToolbar, 'awp-row');
    const previewPrevious = make('button', tx('word_practice.previous', 'Previous'), previewActions); previewPrevious.type = 'button';
    const previewNext = make('button', tx('word_practice.next', 'Next'), previewActions); previewNext.type = 'button';
    const previewReveal = make('button', '', previewActions); previewReveal.type = 'button';
    const preview = make('div', null, appearanceSection, 'awp-card-preview'); preview.id = fieldPrefix + 'preview-card'; preview.tabIndex = 0; preview.setAttribute('role', 'region'); preview.setAttribute('aria-labelledby', previewHeading.id);
    [previewPrevious, previewNext, previewReveal, previewPicker].forEach(control => control.setAttribute('aria-controls', preview.id));
    let previewItems = [], previewId = '', previewIndex = 0, previewMode = '', previewRevealed = false, previewContentKey = '', previewPickerKey = '';
    const focusPreview = () => { preview.focus({ preventScroll: true }); preview.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }); };
    replayPreviewTransition = (dir, explicitMode, explicitPace) => {
      const modeVal = explicitMode || (appearance && appearance.cardTransition ? appearance.cardTransition.value : 'gentle');
      const paceVal = explicitPace || (appearance && appearance.cardTransitionPace ? appearance.cardTransitionPace.value : 'normal');
      preview.dataset.awpTransition = modeVal;
      preview.dataset.awpTransitionPace = paceVal;
      preview.dataset.awpNavDir = dir || 'next';
      preview.classList.remove('awp-card-animating');
      if (modeVal === 'none') return;
      try { void preview.offsetWidth; } catch (_) {}
      preview.classList.add('awp-card-animating');
    };
    const movePreview = direction => {
      if (busy) return;
      const next = previewIndex + direction; if (next < 0 || next >= previewItems.length) return;
      const focused = doc.activeElement;
      previewId = previewItems[next].id; previewRevealed = false; updateAppearancePreview(pack);
      replayPreviewTransition(direction < 0 ? 'prev' : 'next');
      if ((focused === previewPrevious || focused === previewNext) && focused.disabled) focusPreview();
    };
    previewPrevious.onclick = () => movePreview(-1); previewNext.onclick = () => movePreview(1);
    previewReveal.onclick = () => { if (!busy && !previewReveal.disabled && !previewReveal.hidden) { const focused = doc.activeElement === previewReveal; previewRevealed = true; updateAppearancePreview(pack); if (focused) focusPreview(); } };
    previewPicker.onchange = event => { event.stopPropagation(); if (!busy && previewItems.some(item => item.id === previewPicker.value)) { previewId = previewPicker.value; previewRevealed = false; updateAppearancePreview(pack); } };
    const audioSetup = make('div', null, setup, 'awp-audio-setup');
    const audioDetails = make('div', null, audioSetup, 'awp-audio-details');
    const coverage = make('p', '', audioDetails, 'awp-note awp-gap');
    const audioModeNote = make('p', '', audioDetails, 'awp-note awp-audio-mode'); audioModeNote.hidden = true;
    const audioWarning = make('p', '', setup, 'awp-note awp-audio-warning'); audioWarning.hidden = true; audioWarning.setAttribute('role', 'status'); audioWarning.setAttribute('aria-live', 'polite');
    const plan = make('div', null, setup, 'awp-plan'); plan.setAttribute('role', 'status'); plan.setAttribute('aria-live', 'polite'); plan.setAttribute('aria-atomic', 'true');
    const planCount = make('p', '', plan, 'awp-plan-count');
    const planNote = make('p', '', plan, 'awp-note awp-plan-note'); planNote.hidden = true;
    const reviewDetails = make('details', null, setup, 'awp-review-details'); reviewDetails.hidden = true;
    const reviewSummary = make('summary', tx('word_practice.review_words', 'Words to review'), reviewDetails);
    const reviewGroups = make('div', null, reviewDetails);
    const reviewActions = make('div', null, reviewDetails, 'awp-review-actions');
    const reviewListButton = make('button', tx('word_practice.review_list', 'Review word list'), reviewActions); reviewListButton.type = 'button';
    reviewListButton.onclick = () => { wordsInput.focus(); wordsInput.scrollIntoView?.({ block: 'nearest' }); };
    const chooseActivityButton = make('button', tx('word_practice.choose_activity', 'Choose another activity'), reviewActions); chooseActivityButton.type = 'button';
    chooseActivityButton.onclick = () => { mode.focus(); mode.scrollIntoView?.({ block: 'nearest' }); };
    make('p', tx('word_practice.formats_note', 'HTML keeps interactive practice and works offline. PowerPoint uses fixed slides and embeds available recordings. Sentence activities use only prepared boards; PowerPoint includes prompt and answer slides.'), setup, 'awp-note awp-format-note');
    const actions = make('div', null, setup, 'awp-actions awp-delivery');
    let sheetButtonsHost = null;
    if (!context.hideInlineSheetButtons) {
      const sheetDetails = make('details', null, setup, 'awp-print-sheets');
      make('summary', tx('word_practice.printable_sheets', 'Printable classroom sheets (7)'), sheetDetails);
      sheetButtonsHost = make('div', null, sheetDetails, 'awp-actions awp-print-sheets-list');
    }
    const setActions = make('div', null, setup, 'awp-actions awp-set-actions');
    // Progress must stay outside the form's aria-busy subtree so updates can be announced during work.
    const operationPanel = make('div', null, dialog, 'awp-operation');
    const status = make('p', '', operationPanel, 'awp-status'); status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite'); status.setAttribute('aria-atomic', 'true');
    const cancelButton = make('button', tx('word_practice.cancel_preparation', 'Cancel preparation'), operationPanel); cancelButton.type = 'button'; cancelButton.hidden = true; cancelButton.onclick = cancelOperation;
    const operationProgress = make('progress', null, operationPanel); operationProgress.hidden = true; operationProgress.setAttribute('aria-label', tx('word_practice.preparation_progress', 'Preparation progress'));
    const fileInput = make('input', null, setup); fileInput.type = 'file'; fileInput.accept = '.json,application/json'; fileInput.hidden = true;
    const batchImageInput = make('input', null, setup); batchImageInput.type = 'file'; batchImageInput.accept = 'image/png,image/jpeg,image/gif,image/webp,image/svg+xml'; batchImageInput.multiple = true; batchImageInput.hidden = true; batchImageInput.setAttribute('aria-label', tx('word_practice.import_matching_images', 'Import images…'));
    const rowImageInput = make('input', null, setup); rowImageInput.type = 'file'; rowImageInput.accept = 'image/png,image/jpeg,image/gif,image/webp,image/svg+xml'; rowImageInput.hidden = true; rowImageInput.setAttribute('aria-label', tx('word_practice.import_word_image', 'Import image for word'));
    function options() { return core.normalizeOptions({ mode: mode.value, repetitions: repetitions.value, autoAdvance: pacing.value === 'timed', intervalSeconds: interval.value, shuffle: shuffle.checked, varyPosition: position.checked, varySize: size.checked, includeAudio: includeAudio.checked, includePictures: includePictures.checked, pictureSlides: pictureSlides.checked, vocabularyFirst: vocabularyFirst.value, ...appearance.read(), translationLanguages: translationSettings.read() }); }
    function updateAppearancePreview(current) {
      if (previewReadingNote) {
        if (useReading.checked) updateLabel(previewReadingNote, tx('word_practice.preview_reading_export_on', 'Reading settings are enabled for downloads.'));
        else {
          const marker = '\ufff0', template = tx('word_practice.preview_reading_export_off', 'Preview and live practice use your reading settings. Select {setting} to include them in downloads.', { setting: marker }), parts = template.split(marker);
          updateLabel(previewReadingNote, parts.length === 2 ? parts[0] : template + ' ');
          setLanguage(previewReadingNote, dialogTextLanguages.get(template) || 'English');
          make('span', tx('reading_settings.use_mine', 'Use my reading settings'), previewReadingNote);
          if (parts.length === 2) previewReadingNote.appendChild(doc.createTextNode(parts[1]));
        }
      }
      translationSettings.update(current.items, options());
      const opts = options();
      previewItems = opts.mode === 'sentence' ? current.items.filter(item => item.sentenceActivity) : current.items;
      const retained = previewItems.findIndex(item => item.id === previewId);
      const index = retained >= 0 ? retained : Math.min(previewIndex, Math.max(0, previewItems.length - 1));
      const item = previewItems[index];
      const modeKey = opts.mode === 'vocabulary' ? opts.mode + ':' + opts.vocabularyFirst : opts.mode;
      if (!item || item.id !== previewId || modeKey !== previewMode) previewRevealed = false;
      previewId = item ? item.id : ''; previewIndex = index; previewMode = modeKey;
      preview.hidden = false; previewToolbar.hidden = !item;
      const pickerFocused = doc.activeElement === previewPicker;
      previewPicker.hidden = previewItems.length < 2; previewPicker.disabled = busy || previewItems.length < 2;
      const hidePickerWord = row => opts.mode === 'vocabulary' && opts.vocabularyFirst === 'meaning' && core.hasMeaning(row, opts) && !(row.id === previewId && previewRevealed);
      const pickerKey = JSON.stringify([modeKey, previewItems.map(row => [row.id, row.word, hidePickerWord(row), core.fieldLanguage(row, 'term', current.language)])]);
      if (pickerKey !== previewPickerKey) {
        previewPickerKey = pickerKey; previewPicker.replaceChildren();
        const meanings = new Map(); catalogue.forEach(item => { const key = core.key(item.word); if (!meanings.has(key)) meanings.set(key, []); meanings.get(key).push(item.id); });
        previewItems.forEach((item, index) => {
          const label = core.languageLabel(core.fieldLanguage(item, 'term', current.language), uiLanguageName), duplicates = meanings.get(core.key(item.word)) || [];
          const parts = [String(index + 1)];
          const concealed = hidePickerWord(item);
          if (!concealed && (opts.mode === 'popup' || opts.mode === 'vocabulary')) parts.push('\u2068' + item.word + '\u2069');
          if (label.text) parts.push('\u2068' + (concealed ? core.maskWord(label.text, item.word) : label.text) + '\u2069');
          if (duplicates.length > 1) parts.push(tx('word_practice.meaning_number', 'Meaning {n}: ', { n: duplicates.indexOf(item.id) + 1 }).replace(/[:：]\s*$/, '').trim());
          // Native option labels cannot tag individual language parts. Keep
          // their mixed text neutral, with each authored word isolated above.
          const option = setLanguage(make('option', parts.join(' · '), previewPicker), ''); option.value = item.id;
        });
      }
      previewPicker.value = previewId;
      if (pickerFocused && previewPicker.hidden) focusPreview();
      previewPrevious.disabled = busy || index === 0; previewNext.disabled = busy || index >= previewItems.length - 1;
      updateLabel(previewProgress, item ? tx('word_practice.card_progress', 'Card {n} of {total}', { n: index + 1, total: previewItems.length }) : '');
      const previewMeaningFirst = opts.mode === 'vocabulary' && opts.vocabularyFirst === 'meaning' && core.hasMeaning(item, opts);
      const revealKey = previewMeaningFirst || opts.mode === 'blend' ? 'show_word' : opts.mode === 'vocabulary' ? 'show_meaning' : 'reveal_answer';
      updateLabel(previewReveal, tx('word_practice.' + revealKey, revealKey === 'show_word' ? 'Show word' : revealKey === 'show_meaning' ? 'Show meaning' : 'Reveal answer'));
      previewReveal.hidden = !item || opts.mode === 'popup' || (opts.mode === 'blend' && !item.phonemes.length);
      previewReveal.disabled = busy || !item || previewRevealed; previewReveal.setAttribute('aria-expanded', String(previewRevealed));
      const fieldLanguage = field => core.fieldLanguage(item, field, current.language);
      // Appearance-only changes keep the existing passages, focus and reading position.
      // Exclude audio data from this key: only its availability changes a spelling prompt.
      const contentKey = JSON.stringify([opts.mode, opts.vocabularyFirst, opts.translationLanguages, previewRevealed, item ? [item.id, item.word, item.definition, item.example, item.origin, item.translations, item.phonemes.map(sound => sound.label), item.sentenceActivity, ['term', 'definition', 'example', 'sentence', 'origin'].map(fieldLanguage), opts.mode === 'spelling' && opts.includeAudio && !!item.wordAudio, opts.includePictures && item.picture ? [item.picture.src.length, item.picture.alt, item.picture.credit] : null] : current.items.length]);
      const scrollTop = preview.scrollTop, scrollLeft = preview.scrollLeft;
      const sameContent = contentKey === previewContentKey;
      if (!sameContent) {
        previewContentKey = contentKey; preview.replaceChildren();
        const passage = (text, field, cls, parent = preview, tag = 'p') => setLanguage(make(tag, text, parent, cls), fieldLanguage(field));
        const label = (key, fallback, cls = 'awp-preview-detail') => updateLabel(make('p', '', preview, cls), tx('word_practice.' + key, fallback));
        if (!item) {
          label(opts.mode === 'sentence' && current.items.length ? 'plan_sentence_empty' : 'need_words', opts.mode === 'sentence' && current.items.length ? 'No prepared sentence activities are available. Choose another activity, or prepare sentences in Word Sounds.' : 'Add at least one word to begin.', 'awp-note');
        } else if (opts.mode === 'sentence') {
          passage(item.sentenceActivity.prompt, 'sentence', 'awp-preview-detail awp-preview-prompt');
          const choices = make('ul', null, preview, 'awp-preview-choices');
          item.sentenceActivity.choices.forEach((choice, choiceIndex) => {
            const node = passage(choice, 'term', 'awp-preview-choice', choices, 'li');
            if (choiceIndex < 9) node.dataset.awpChoiceNum = String(choiceIndex + 1);
          });
          if (previewRevealed) {
            const marker = '\ufff0', template = tx('word_practice.answer', 'Answer: {answer}', { answer: marker }), parts = template.split(marker);
            const answer = make('p', '', preview, 'awp-preview-feedback'); setLanguage(answer, dialogTextLanguages.get(template) || 'English');
            answer.appendChild(doc.createTextNode(parts.length === 2 ? parts[0] : template + ' '));
            passage(item.sentenceActivity.answer, 'term', '', answer, 'span');
            if (parts.length === 2) answer.appendChild(doc.createTextNode(parts[1]));
          }
        } else if (opts.mode === 'spelling' && !previewRevealed) {
          if (opts.includeAudio && item.wordAudio) label('spell_listen', 'Listen, then spell the word.', 'awp-preview-detail awp-spelling-prompt');
          else label('spell_teacher', 'Ask your teacher to say the word, then spell it.', 'awp-preview-detail awp-spelling-prompt');
        } else if (opts.mode === 'blend' && !previewRevealed && item.phonemes.length) {
          const sounds = setLanguage(make('div', null, preview, 'awp-preview-sounds'), fieldLanguage('term'));
          item.phonemes.forEach(sound => passage(sound.label, 'term', 'awp-preview-sound', sounds, 'span'));
          label('blend_help', 'Say the sounds, then blend the word.', 'awp-note awp-gap');
        } else if (previewMeaningFirst && !previewRevealed) {
          const clue = core.recallClue({ ...item, translations: core.visibleTranslations(item, opts) }, tx('word_practice.picture_clue', 'Picture clue'));
          label('meaning_first_prompt', 'Which word matches this meaning?', 'awp-note awp-meaning-prompt');
          if (opts.includePictures && clue.picture) {
            const figure = make('figure', null, preview, 'awp-picture'), image = make('img', null, figure);
            image.src = clue.picture.src; image.alt = clue.picture.alt || '';
            if (clue.picture.usesClueLabel) setLanguage(image, dialogTextLanguages.get(tx('word_practice.picture_clue', 'Picture clue')));
            if (!clue.picture.alt) image.setAttribute('role', 'presentation');
            if (clue.picture.credit) make('figcaption', clue.picture.credit, figure);
          }
          if (clue.definition) passage(clue.definition, 'definition', 'awp-preview-detail awp-gap awp-preview-definition');
          if (clue.example) passage(clue.example, 'example', 'awp-preview-detail awp-preview-example');
          clue.translations.forEach(translation => {
            const row = make('p', '', preview, 'awp-preview-detail');
            if (translation.language) { const name = core.languageLabel(translation.language, uiLanguageName); setLanguage(make('span', core.maskWord(name.text, item.word) + ': ', row, 'awp-preview-language-name'), name.language); }
            setLanguage(make('span', translation.text, row, 'awp-preview-translation'), translation.language);
            if (translation.transliteration) { const tr = make('span', translation.transliteration, row, 'awp-preview-transliteration'); tr.dir = 'ltr'; tr.lang = 'en'; }
          });
        } else {
          passage(item.word, 'term', 'awp-preview-word', preview, 'div');
          if (item.transliteration) { const wt = make('div', item.transliteration, preview, 'awp-preview-word-transliteration'); wt.dir = 'ltr'; wt.lang = 'en'; }
          if (opts.mode === 'vocabulary' && previewRevealed) {
            if (opts.includePictures && item.picture) {
              const figure = make('figure', null, preview, 'awp-picture'), image = make('img', null, figure);
              image.src = item.picture.src; image.alt = item.picture.alt || '';
              if (!item.picture.alt) image.setAttribute('role', 'presentation');
              if (item.picture.credit) make('figcaption', item.picture.credit, figure);
            }
            if (item.definition) passage(item.definition, 'definition', 'awp-preview-detail awp-gap awp-preview-definition');
            if (item.example) passage(item.example, 'example', 'awp-preview-detail awp-preview-example');
            if (item.origin) {
              const marker = '\ufff0', template = tx('word_practice.word_origin', 'Word origin: {origin}', { origin: marker }), parts = template.split(marker);
              const origin = make('p', '', preview, 'awp-preview-detail awp-preview-origin'); setLanguage(origin, dialogTextLanguages.get(template) || 'English');
              origin.appendChild(doc.createTextNode(parts.length === 2 ? parts[0] : template + ' '));
              passage(item.origin, 'origin', '', origin, 'span');
              if (parts.length === 2) origin.appendChild(doc.createTextNode(parts[1]));
            }
            const previewTranslations = core.visibleTranslations(item, opts);
            previewTranslations.forEach(translation => {
              const row = make('p', '', preview, 'awp-preview-detail');
              if (translation.language) { const label = core.languageLabel(translation.language, uiLanguageName); setLanguage(make('span', label.text + ': ', row, 'awp-preview-language-name'), label.language); }
              setLanguage(make('span', translation.text, row, 'awp-preview-translation'), translation.language);
              if (translation.transliteration) { const tr = make('span', translation.transliteration, row, 'awp-preview-transliteration'); tr.dir = 'ltr'; tr.lang = 'en'; }
            });
            if (!(opts.includePictures && item.picture) && !item.definition && !item.example && !item.origin && !previewTranslations.length) label('no_meaning', 'No meaning or example has been prepared for this word.', 'awp-note awp-gap');
          }
        }
        preview.scrollTop = 0; preview.scrollLeft = 0;
      }
      styleCardSurface(preview, opts, core);
      if (sameContent) { preview.scrollTop = scrollTop; preview.scrollLeft = scrollLeft; }
    }
    function readPack() {
      // Match each written occurrence to a distinct authored entry. Current
      // selection order wins; removed entries remain available for restoration.
      const candidates = new Map(), seen = new Set();
      [...pack.items, ...catalogue.values()].forEach(item => { if (seen.has(item.id)) return; seen.add(item.id); const key = core.key(item.word); if (!candidates.has(key)) candidates.set(key, []); candidates.get(key).push(item); });
      const used = new Map(), newWords = new Map();
      const words = core.parseWords(wordsInput.value, { lineSeparated: true }).map(word => {
        const key = core.key(word), choices = candidates.get(key) || [], index = used.get(key) || 0; used.set(key, index + 1);
        if (choices.length) return index < choices.length ? { ...choices[index], word, ...(annotationStore.has(choices[index].id) ? { annotations: annotationStore.get(choices[index].id) } : {}) } : null;
        if (!newWords.has(key)) {
          let extra = null;
          if (typeof context.resolveEntry === 'function') {
            try { extra = context.resolveEntry(word); } catch (_) { extra = null; }
          }
          newWords.set(key, { ...(extra && typeof extra === 'object' ? extra : {}), id: newEntryId(), word });
        }
        return { ...newWords.get(key), word };
      }).filter(Boolean);
      pack = core.normalizeInput({ title: titleInput.value, language: pack.language, words, reviewItemIds: [...review], options: options(), phonemeBank: inheritedBanks().phonemeBank });
      remember(pack);
      return pack;
    }
    function meaningExcerpt(value, language) {
      if (value.length <= 160) return value;
      let end = 0;
      try {
        const segmenter = new root.Intl.Segmenter(core.languageInfo(language).tag || undefined, { granularity: 'grapheme' });
        for (const part of segmenter.segment(value)) {
          const next = part.index + part.segment.length;
          if (next > 157) break;
          end = next;
        }
      } catch (_) {
        // Without grapheme segmentation, keep marks and joined emoji together.
        // Conservatively retain the rest of a marked word as one cluster too.
        let offset = 0, previous = '', marked = false, regionalCount = 0;
        const hangul = /[\u1100-\u11ff\ua960-\ua97c\uac00-\ud7a3\ud7b0-\ud7fb]/u;
        for (const char of value) {
          const mark = /\p{M}/u.test(char), regional = /\p{Regional_Indicator}/u.test(char);
          const joined = offset && ((previous === '\r' && char === '\n') || (!/\s/u.test(char) && (mark || /[\u200c\u200d\u{1f3fb}-\u{1f3ff}\u{e0020}-\u{e007f}]/u.test(char) || previous === '\u200d' || (marked && /\p{L}/u.test(char)) || (hangul.test(previous) && hangul.test(char)) || (regional && regionalCount % 2))));
          if (!joined) { if (offset > 157) break; end = offset; marked = false; }
          marked = marked || mark; offset += char.length; previous = char; regionalCount = regional ? regionalCount + 1 : 0;
        }
        if (offset <= 157) end = offset;
      }
      return value.slice(0, end) + '…';
    }
    function renderMeaningChoices() {
      const active = doc.activeElement;
      const focused = meaningChoices.contains(active) ? { id: active.dataset.entryId, tag: active.tagName } : null;
      const expanded = new Set([...meaningChoices.querySelectorAll('details[open]')].map(node => node.dataset.entryId));
      const scrollPositions = new Map([...meaningChoices.querySelectorAll('.awp-meaning-definition')].map(node => [node.dataset.entryId, node.scrollTop]));
      const groups = new Map(); catalogue.forEach(item => { const key = core.key(item.word); if (!groups.has(key)) groups.set(key, []); groups.get(key).push(item); });
      const duplicates = [...groups.values()].filter(items => items.length > 1);
      meaningChoices.replaceChildren(); meaningChoices.hidden = !duplicates.length;
      if (!duplicates.length) return;
      make('legend', tx('word_practice.meaning_choices', 'Choose meanings'), meaningChoices);
      make('p', tx('word_practice.meaning_choices_help', 'Entries with the same spelling stay separate. Select the meanings to include.'), meaningChoices, 'awp-note');
      const selected = new Set(pack.items.map(item => item.id));
      let detailNumber = 0;
      duplicates.forEach(items => {
        const languageKeys = new Set(items.map(item => { const value = core.fieldLanguage(item, 'term', pack.language); return core.languageInfo(value).tag || core.key(value); }));
        items.forEach((item, index) => {
        const label = make('label', null, meaningChoices), input = make('input', null, label); input.type = 'checkbox'; input.checked = selected.has(item.id); input.disabled = busy; input.dataset.entryId = item.id;
        const labelText = make('span', null, label, 'awp-meaning-copy');
        const marker = tx('word_practice.meaning_number', 'Meaning {n}: ', { n: index + 1 });
        const heading = setLanguage(make('span', null, labelText, 'awp-meaning-heading'), dialogTextLanguages.get(marker) || 'English');
        make('span', marker, heading, 'awp-meaning-number');
        if (!/\s$/u.test(marker)) heading.append(doc.createTextNode(' '));
        setLanguage(make('bdi', item.word, heading, 'awp-meaning-term'), core.fieldLanguage(item, 'term', pack.language));
        if (languageKeys.size > 1 || (!item.definition && item.termLanguage)) {
          const languageLabel = core.languageLabel(core.fieldLanguage(item, 'term', pack.language), uiLanguageName);
          heading.append(doc.createTextNode(' · '));
          setLanguage(make('span', languageLabel.text, heading, 'awp-note awp-meaning-language'), languageLabel.language);
        }
        if (item.definition) {
          const language = core.fieldLanguage(item, 'definition', pack.language), excerpt = meaningExcerpt(item.definition, language);
          labelText.append(doc.createTextNode('\n'));
          setLanguage(make('span', excerpt, labelText, 'awp-meaning-excerpt'), language);
          if (excerpt !== item.definition) {
            const details = make('details', null, meaningChoices, 'awp-meaning-details'); details.dataset.entryId = item.id; details.open = expanded.has(item.id);
            const summary = make('summary', tx('word_practice.show_meaning', 'Show meaning'), details); summary.dataset.entryId = item.id;
            summary.id = fieldPrefix + 'meaning-detail-' + (++detailNumber); labelText.id = summary.id + '-label'; summary.setAttribute('aria-describedby', labelText.id);
            const body = setLanguage(make('p', item.definition, details, 'awp-meaning-definition'), language);
            body.dataset.entryId = item.id; body.tabIndex = 0; body.setAttribute('role', 'region'); body.setAttribute('aria-labelledby', summary.id + ' ' + labelText.id); body.scrollTop = scrollPositions.get(item.id) || 0;
          }
        }
        input.addEventListener('change', event => {
          event.stopPropagation();
          try {
            const current = readPack();
            const words = input.checked ? [...current.items.filter(value => value.id !== item.id), catalogue.get(item.id)] : current.items.filter(value => value.id !== item.id);
            pack = core.normalizeInput({ ...current, words, options: options() }); remember(pack); wordsInput.value = pack.items.map(value => value.word).join('\n'); updateCoverage();
          } catch (error) { updateCoverage(); status.textContent = error.message || tx('word_practice.action_failed', 'Unable to finish this action.'); setLanguage(status, 'English'); }
        });
        });
      });
      if (focused?.id) [...meaningChoices.querySelectorAll('[data-entry-id]')].find(node => node.dataset.entryId === focused.id && node.tagName === focused.tag)?.focus({ preventScroll: true });
    }
    function updateLabel(node, value) { if (node.textContent !== value) node.textContent = value; setLanguage(node, dialogTextLanguages.get(value) || 'English'); }
    function updatePlan(current) {
      const opts = options(), total = current.items.length;
      const selected = opts.mode === 'sentence' ? current.items.filter(item => item.sentenceActivity) : current.items;
      updateLabel(planCount, tx('word_practice.plan_count', 'Practice cards: {cards} · Words included: {words} · Repetitions: {repetitions}', { cards: selected.length * opts.repetitions, words: selected.length, repetitions: opts.repetitions }));
      let notice = '';
      if (!total) notice = tx('word_practice.need_words', 'Add at least one word to begin.');
      else if (opts.mode === 'sentence' && !selected.length) notice = tx('word_practice.plan_sentence_empty', 'No prepared sentence activities are available. Choose another activity, or prepare sentences in Word Sounds.');
      else if (opts.mode === 'sentence' && selected.length < total) notice = tx('word_practice.plan_sentence_subset', 'Words with prepared sentence activities: {included} of {total}. The other words will be left out of this activity.', { included: selected.length, total });
      else if (opts.mode === 'blend') {
        const missing = selected.filter(item => !item.phonemes.length).length;
        if (missing) notice = tx('word_practice.plan_sounds_missing', 'Words without a prepared sound sequence: {count}. They will appear as whole words.', { count: missing });
      } else if (opts.mode === 'vocabulary') {
        const missing = selected.filter(item => !(opts.includePictures && item.picture) && !item.definition && !item.example && !item.origin && !core.visibleTranslations(item, opts).length).length;
        if (missing) notice = tx('word_practice.plan_meanings_missing', 'Words without a meaning, example or translation: {count}. Add that content in the source glossary or choose another activity.', { count: missing });
      } else if (opts.mode === 'spelling') {
        const missing = selected.filter(item => !opts.includeAudio || !item.wordAudio).length;
        if (missing) notice = tx('word_practice.plan_teacher_voice', 'Words needing a teacher to say them aloud: {count} of {total}. Prepare and include audio for independent spelling practice.', { count: missing, total });
      }
      planNote.hidden = !notice; updateLabel(planNote, notice); plan.dataset.needsReview = String(!!notice);
      audioModeNote.hidden = opts.includeAudio;
      updateLabel(audioModeNote, opts.includeAudio ? '' : tx('word_practice.audio_excluded', 'Prepared audio will be left out of the presentation, downloads and saved word set.'));
      const groups = [];
      const addGroup = (key, fallback, items) => { if (items.length) groups.push({ key, title: tx(key, fallback), items }); };
      if (opts.mode === 'sentence') addGroup('word_practice.review_missing_sentences', 'No prepared sentence activity', current.items.filter(item => !item.sentenceActivity));
      if (opts.mode === 'vocabulary') addGroup('word_practice.review_missing_meanings', 'No meaning, example or translation', selected.filter(item => !(opts.includePictures && item.picture) && !item.definition && !item.example && !item.origin && !core.visibleTranslations(item, opts).length));
      if (opts.mode === 'blend') addGroup('word_practice.review_missing_sounds', 'No prepared sound sequence', selected.filter(item => !item.phonemes.length));
      if (opts.includeAudio) {
        addGroup('word_practice.review_missing_audio', 'No word recording', selected.filter(item => !item.wordAudio));
        if (opts.mode === 'blend') addGroup('word_practice.review_incomplete_audio', 'Incomplete sound recordings', selected.filter(item => item.phonemes.length && item.phonemes.some(sound => !sound.audio)));
      }
      const focusedGroup = reviewGroups.contains(doc.activeElement) ? doc.activeElement.dataset.reviewGroup : '';
      const scrollPositions = new Map([...reviewGroups.querySelectorAll('ul')].map(list => [list.dataset.reviewGroup, list.scrollTop]));
      reviewDetails.hidden = !groups.length; reviewGroups.replaceChildren();
      groups.forEach((group, index) => {
        const heading = make('h2', group.title, reviewGroups); heading.id = fieldPrefix + 'review-' + index;
        const list = make('ul', null, reviewGroups); list.tabIndex = 0; list.dataset.reviewGroup = group.key; list.setAttribute('aria-labelledby', heading.id);
        group.items.forEach(item => setLanguage(make('li', item.word, list), core.fieldLanguage(item, 'term', current.language)));
        list.scrollTop = scrollPositions.get(group.key) || 0;
      });
      if (focusedGroup) {
        const nextFocus = [...reviewGroups.querySelectorAll('ul')].find(list => list.dataset.reviewGroup === focusedGroup);
        (nextFocus || (groups.length ? reviewSummary : wordsInput)).focus({ preventScroll: true });
      }
    }
    // The picture choice appears only when a word has a picture. The note says what is
    // left out: pictures over the size budget, and links or WebP that slides cannot embed.
    function updatePictureNote(current) {
      const withPictures = current.items.filter(item => item.picture), omitted = current.picturesOmitted || 0;
      const hasPictures = !!(withPictures.length || omitted);
      includePictures.closest('label').hidden = !hasPictures;
      pictureSlides.closest('label').hidden = !hasPictures;
      const notes = [];
      if (includePictures.checked && omitted) notes.push(tx('word_practice.pictures_left_out', 'Pictures left out to keep this set a manageable size: {count}.', { count: omitted }));
      const notInSlides = withPictures.filter(item => !/^data:image\/(png|jpeg|gif);/i.test(item.picture.src)).length;
      if (includePictures.checked && notInSlides) notes.push(tx('word_practice.pictures_not_in_pptx', 'Pictures that are web links or WebP images, which PowerPoint cannot include: {count}. They still show when presenting and in the HTML file.', { count: notInSlides }));
      pictureNote.hidden = !notes.length; updateLabel(pictureNote, notes.join(' '));
    }
    let activeSymbolRowId = '', symbolSearchQuery = '', symbolTargetId = '', lastPictureKey = '';
    const getPictureMatcher = () => root.AlloWordPictureMatcher || (root.AlloModules && root.AlloModules.WordPictureMatcher) || null;
    const hasSymbolSource = () => typeof context.searchSymbols === 'function' || !!(root.AlloModules && root.AlloModules.WordSoundsSymbols) || !!getPictureMatcher();
    async function findSymbols(query) {
      if (typeof context.searchSymbols === 'function') return (await context.searchSymbols(query)) || [];
      const matcher = getPictureMatcher();
      const bank = root.AlloModules && root.AlloModules.WordSoundsSymbols;
      if (matcher && typeof matcher.searchSymbols === 'function') {
        return await matcher.searchSymbols(query, { symbols: bank, allowOnlineGlobalSymbols: !!context.allowOnlineSymbols });
      }
      if (!bank || typeof bank.words !== 'function') return [];
      if (typeof bank.ready === 'function') { try { await bank.ready(); } catch (_) {} }
      const q = String(query || '').trim().toLowerCase(), hits = [];
      for (const word of bank.words()) {
        if (q && !word.toLowerCase().includes(q)) continue;
        const entry = bank.get(word);
        if (entry && entry.svg) hits.push({ word, label: entry.label || word, svg: entry.svg, set: entry.set, credit: bank.credits && bank.credits[entry.set] });
        if (hits.length >= 24) break;
      }
      return hits;
    }
    // The teacher's own meaning and example sentence for one word (2026-11-16). The catalogue is updated too, so the
    // edit stays when the word list is read again; resolveEntry (a prepared word bank) only fills words it has not seen.
    let activeTextRowId = '';
    function applyWordText(entryId, definition, example) {
      const updateItem = entry => entry ? { ...entry, definition: core.text(definition, 1000), example: core.text(example, 1000), textEdited: true } : entry;
      if (catalogue.has(entryId)) catalogue.set(entryId, updateItem(catalogue.get(entryId)));
      pack = core.normalizeInput({ ...pack, words: pack.items.map(item => item.id === entryId ? updateItem(item) : item), options: options() });
      cardContentRevision += 1;
      remember(pack); lastPictureKey = ''; previewContentKey = ''; updateCoverage();
    }
    function applyWordPicture(entryId, src, alt, attribution) {
      const safe = core.safePicture(src);
      if (!safe) throw new Error(tx('word_practice.picture_invalid', 'That image could not be added. Choose a PNG, JPEG, GIF, WebP, or SVG image.'));
      const updateItem = entry => {
        if (!entry) return entry;
        const cleanAlt = core.text(alt || entry.word, 1000);
        const credit = typeof attribution === 'string' ? core.text(attribution, 400) : attribution && typeof attribution === 'object' ? ['set', 'author', 'license'].map(k => core.text(attribution[k], 160)).filter(Boolean).join(' · ') : '';
        return { ...entry, image: safe, imageAlt: cleanAlt, imageDecorative: false, imageAltHash: '', imageAttribution: attribution || { set: credit || 'Custom image' }, picture: { src: safe, alt: cleanAlt, decorative: false, credit } };
      };
      if (catalogue.has(entryId)) catalogue.set(entryId, updateItem(catalogue.get(entryId)));
      pack = core.normalizeInput({ ...pack, words: pack.items.map(item => item.id === entryId ? updateItem(item) : item), options: options() });
      cardContentRevision += 1;
      remember(pack); includePictures.checked = true; lastPictureKey = ''; previewContentKey = ''; updateCoverage();
    }
    function clearWordPicture(entryId) {
      const stripItem = entry => entry ? { ...entry, image: '', imageAlt: '', imageDecorative: false, imageAltHash: '', imageAttribution: null, picture: null } : entry;
      if (catalogue.has(entryId)) catalogue.set(entryId, stripItem(catalogue.get(entryId)));
      pack = core.normalizeInput({ ...pack, words: pack.items.map(item => item.id === entryId ? stripItem(item) : item), options: options() });
      cardContentRevision += 1;
      remember(pack); lastPictureKey = ''; previewContentKey = ''; updateCoverage();
    }
    async function populateSymbolGrid(gridNode, row, query) {
      const reqId = (Number(gridNode._awpSymReq) || 0) + 1;
      gridNode._awpSymReq = reqId;
      gridNode.replaceChildren();
      const empty = make('p', tx('word_practice.searching_symbols', 'Loading symbols…'), gridNode, 'awp-note');
      try {
        const list = await findSymbols(query);
        if (closed || !gridNode.isConnected || gridNode._awpSymReq !== reqId) return;
        gridNode.replaceChildren();
        if (!list.length) { make('p', tx('word_practice.no_symbols_found', 'No built-in symbols matched that search. Try Import image… to use your own picture.'), gridNode, 'awp-note'); return; }
        list.slice(0, 24).forEach(sym => {
          const btn = make('button', null, gridNode); btn.type = 'button';
          const safeSrc = sym.src ? (core && core.safePicture ? core.safePicture(sym.src) : '') : '';
          const safeSvg = !safeSrc && sym.svg ? sanitizeSvgMarkup(sym.svg) : '';
          if (safeSrc || safeSvg) {
            const img = make('img', null, btn);
            img.src = safeSrc || ('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(safeSvg));
            img.alt = '';
          }
          make('span', sym.label || sym.word || '', btn);
          btn.onclick = async () => {
            await action(async () => {
              const rasterizer = (root.AlloModules && root.AlloModules.WordPractice && typeof root.AlloModules.WordPractice.rasterizeImage === 'function')
                ? root.AlloModules.WordPractice.rasterizeImage : rasterizeImageToPng;
              const png = await rasterizer(sym.svg || sym.src, doc);
              const fallbackCredit = sym.set === 'openmoji' ? { set: 'OpenMoji', license: 'CC BY-SA 4.0' } : { set: 'Mulberry Symbols', author: 'Steve Lee', license: 'CC BY-SA 4.0' };
              activeSymbolRowId = '';
              applyWordPicture(row.id, png, sym.label || row.word, sym.credit || fallbackCredit);
              status.textContent = tx('word_practice.picture_updated', 'Picture updated for {word}.', { word: row.word });
            }, btn);
            if (!closed && (!doc.activeElement || doc.activeElement === doc.body || !pictureList.contains(doc.activeElement))) {
              (findRowBtn(row.id, 'symbol') || findRowBtn(row.id, 'import') || pictureDetails.querySelector('summary'))?.focus();
            }
          };
        });
      } catch (err) {
        if (closed || !gridNode.isConnected || gridNode._awpSymReq !== reqId) return;
        gridNode.replaceChildren(); empty.textContent = (err && err.message) || 'Could not load symbols.'; gridNode.appendChild(empty);
      }
    }
    const findRow = targetId => Array.from(pictureList.querySelectorAll('.awp-picture-row')).find(node => node.dataset.wordId === targetId) || null;
    const findRowBtn = (targetId, actionName) => findRow(targetId)?.querySelector('[data-pic-action="' + actionName + '"]') || null;
    function renderPictureManager(current) {
      pictureDetails.hidden = !current.items.length;
      const key = JSON.stringify([activeSymbolRowId, activeTextRowId, current.items.map(item => [item.id, item.word, item.definition, item.example, item.picture ? [item.picture.src.length, item.picture.alt, item.picture.credit] : null])]);
      if (key === lastPictureKey) return;
      const activeEl = doc.activeElement;
      const prevRow = activeEl && pictureList.contains(activeEl) ? activeEl.closest('.awp-picture-row') : null;
      const prevFocus = prevRow ? {
        wordId: prevRow.dataset.wordId,
        action: activeEl.dataset?.picAction || '',
        isAlt: !!(activeEl.classList && activeEl.classList.contains('awp-picture-alt')),
      } : null;
      lastPictureKey = key;
      pictureList.replaceChildren();
      const symbolsAvailable = hasSymbolSource();
      autoFillPicturesBtn.hidden = !symbolsAvailable;
      current.items.forEach(item => {
        const row = make('div', null, pictureList, 'awp-picture-row'); row.dataset.wordId = item.id;
        if (item.picture) {
          const thumb = make('img', null, row, 'awp-picture-thumb');
          thumb.src = item.picture.src; thumb.alt = item.picture.alt || item.word;
        } else {
          make('div', tx('word_practice.no_picture', 'None'), row, 'awp-picture-empty');
        }
        const meta = make('div', null, row, 'awp-picture-meta');
        const top = make('div', null, meta, 'awp-picture-word-row');
        setLanguage(make('span', item.word, top, 'awp-picture-word'), core.fieldLanguage(item, 'term', current.language));
        if (item.picture && item.picture.credit) make('span', item.picture.credit, top, 'awp-note');
        const rowBtns = make('div', null, meta, 'awp-picture-actions');
        const importBtn = make('button', item.picture ? tx('word_practice.replace_image', 'Switch image…') : tx('word_practice.import_image', 'Import image…'), rowBtns); importBtn.type = 'button'; importBtn.dataset.picAction = 'import';
        importBtn.setAttribute('aria-label', item.picture
          ? tx('word_practice.replace_image_for', 'Switch image for {word}', { word: item.word })
          : tx('word_practice.import_image_for', 'Import image for {word}', { word: item.word }));
        importBtn.onclick = () => { if (!busy) { symbolTargetId = item.id; rowImageInput.value = ''; rowImageInput.click(); } };
        if (symbolsAvailable) {
          const symBtn = make('button', tx('word_practice.switch_symbol', 'Choose symbol…'), rowBtns); symBtn.type = 'button'; symBtn.dataset.picAction = 'symbol';
          symBtn.setAttribute('aria-expanded', String(activeSymbolRowId === item.id));
          symBtn.setAttribute('aria-label', tx('word_practice.switch_symbol_for', 'Choose symbol for {word}', { word: item.word }));
          symBtn.onclick = () => {
            const opening = activeSymbolRowId !== item.id;
            activeSymbolRowId = opening ? item.id : '';
            symbolSearchQuery = item.word; lastPictureKey = ''; renderPictureManager(pack);
            if (opening) findRow(item.id)?.querySelector('.awp-symbol-search')?.focus();
            else findRowBtn(item.id, 'symbol')?.focus();
          };
        }
        if (item.picture) {
          const clearBtn = make('button', tx('word_practice.remove_image', 'Remove'), rowBtns); clearBtn.type = 'button'; clearBtn.dataset.picAction = 'remove';
          clearBtn.setAttribute('aria-label', tx('word_practice.remove_image_for', 'Remove image for {word}', { word: item.word }));
          clearBtn.onclick = () => {
            clearWordPicture(item.id);
            status.textContent = tx('word_practice.picture_removed', 'Picture removed from {word}.', { word: item.word });
            (findRowBtn(item.id, 'edit') || findRowBtn(item.id, 'symbol') || findRowBtn(item.id, 'import') || pictureDetails.querySelector('summary'))?.focus();
          };
          const altInput = make('input', null, meta, 'awp-picture-alt'); altInput.type = 'text'; altInput.value = item.picture.alt || '';
          altInput.placeholder = tx('word_practice.alt_placeholder', 'Describe this picture');
          altInput.setAttribute('aria-label', tx('word_practice.alt_label', 'Image description for {word}', { word: item.word }));
          altInput.addEventListener('change', event => {
            event.stopPropagation();
            const nextAlt = core.text(altInput.value, 1000) || item.word;
            applyWordPicture(item.id, item.picture.src, nextAlt, item.imageAttribution || item.picture.credit);
          });
        }
        const textBtn = make('button', tx('word_practice.edit_meaning', 'Edit meaning…'), rowBtns); textBtn.type = 'button';
        textBtn.dataset.editText = item.id; textBtn.dataset.picAction = 'edit';
        textBtn.setAttribute('aria-expanded', String(activeTextRowId === item.id));
        textBtn.setAttribute('aria-label', tx('word_practice.edit_meaning_for', 'Edit the meaning and sentence for {word}', { word: item.word }));
        const findEditBtn = targetId => Array.from(pictureList.querySelectorAll('[data-edit-text]')).find(el => el.dataset.editText === targetId);
        textBtn.onclick = () => { activeTextRowId = activeTextRowId === item.id ? '' : item.id; lastPictureKey = ''; renderPictureManager(pack); const again = findEditBtn(item.id); if (activeTextRowId) pictureList.querySelector('.awp-text-edit textarea')?.focus(); else again?.focus(); };
        if (activeTextRowId === item.id) {
          const editor = make('div', null, meta, 'awp-text-edit');
          const fieldFor = (labelText, value, name) => {
            const label = make('label', null, editor);
            make('span', labelText, label);
            const area = make('textarea', null, label); area.rows = 2; area.maxLength = 1000; area.value = value || ''; area.dataset.editField = name;
            setLanguage(area, core.fieldLanguage(item, name === 'definition' ? 'definition' : 'example', current.language));
            return area;
          };
          const meaningArea = fieldFor(tx('word_practice.meaning_label', 'Meaning'), item.definition, 'definition');
          const sentenceArea = fieldFor(tx('word_practice.sentence_label', 'Example sentence'), item.example, 'example');
          const editRow = make('div', null, editor, 'awp-row');
          const saveText = make('button', tx('word_practice.save_meaning', 'Save'), editRow, 'awp-primary'); saveText.type = 'button'; saveText.dataset.editSave = item.id;
          saveText.onclick = () => {
            applyWordText(item.id, meaningArea.value, sentenceArea.value);
            activeTextRowId = ''; lastPictureKey = ''; renderPictureManager(pack);
            status.textContent = tx('word_practice.meaning_updated', 'Meaning updated for {word}. It is used on the cards, the offline file and the printed sheets.', { word: item.word });
            findEditBtn(item.id)?.focus();
          };
          const closeText = make('button', tx('word_practice.close', 'Close'), editRow); closeText.type = 'button';
          closeText.onclick = () => { activeTextRowId = ''; lastPictureKey = ''; renderPictureManager(pack); findEditBtn(item.id)?.focus(); };
          [meaningArea, sentenceArea].forEach(area => area.addEventListener('change', event => event.stopPropagation()));
        }
        if (symbolsAvailable && activeSymbolRowId === item.id) {
          const picker = make('div', null, meta, 'awp-symbol-picker');
          const searchRow = make('div', null, picker, 'awp-row');
          const searchInput = make('input', null, searchRow, 'awp-symbol-search'); searchInput.type = 'search';
          searchInput.value = symbolSearchQuery || item.word;
          searchInput.setAttribute('aria-label', tx('word_practice.search_symbols', 'Search built-in symbols'));
          searchInput.placeholder = tx('word_practice.search_symbols_hint', 'Search symbols (e.g. cat, apple, sun)');
          const symGrid = make('div', null, picker, 'awp-symbol-grid');
          searchInput.addEventListener('input', () => { symbolSearchQuery = searchInput.value; populateSymbolGrid(symGrid, item, symbolSearchQuery); });
          const closeSym = make('button', tx('word_practice.close', 'Close'), searchRow); closeSym.type = 'button';
          closeSym.onclick = () => {
            activeSymbolRowId = ''; lastPictureKey = ''; renderPictureManager(pack);
            (findRowBtn(item.id, 'symbol') || findRowBtn(item.id, 'import') || pictureDetails.querySelector('summary'))?.focus();
          };
          populateSymbolGrid(symGrid, item, symbolSearchQuery || item.word);
        }
      });
      if (prevFocus && (!doc.activeElement || doc.activeElement === doc.body)) {
        const target = prevFocus.isAlt
          ? (findRow(prevFocus.wordId)?.querySelector('.awp-picture-alt') || findRowBtn(prevFocus.wordId, 'import'))
          : prevFocus.action
            ? (findRowBtn(prevFocus.wordId, prevFocus.action) || findRowBtn(prevFocus.wordId, 'edit') || findRowBtn(prevFocus.wordId, 'symbol') || findRowBtn(prevFocus.wordId, 'import'))
            : null;
        target?.focus?.({ preventScroll: true });
      }
    }
    batchImportBtn.onclick = () => { if (!busy) { batchImageInput.value = ''; batchImageInput.click(); } };
    autoFillPicturesBtn.onclick = () => action(async run => {
      const current = readPack();
      const missing = current.items.filter(it => !it.picture && !it.image);
      if (!missing.length) {
        status.textContent = tx('word_practice.pictures_already_complete', 'Every word in this set already has a picture.');
        return;
      }
      const matcher = getPictureMatcher();
      const rawBank = root.AlloModules && root.AlloModules.WordSoundsSymbols;
      const bank = matcher && typeof matcher.ensureSymbols === 'function'
        ? await matcher.ensureSymbols({ symbols: rawBank })
        : rawBank;
      if (!isCurrentOperation(run)) return;
      if (bank && !matcher && typeof bank.ready === 'function') { try { await bank.ready(); } catch (_) {} }
      if (!isCurrentOperation(run)) return;
      let matched = 0, failed = 0;
      for (const item of missing) {
        if (!isCurrentOperation(run)) return;
        let hit = null;
        if (matcher && typeof matcher.matchWord === 'function') {
          hit = matcher.matchWord({ word: item.word, lemma: item.lemma, definition: item.definition }, { symbols: bank, preferDiagrams: true });
        }
        if (!hit && bank && typeof bank.get === 'function') {
          const exact = bank.get(String(item.word || '').toLowerCase());
          if (exact && exact.svg) hit = { word: item.word, svg: exact.svg, label: exact.label || item.word, set: exact.set, alt: exact.label || item.word, credit: bank.credits && bank.credits[exact.set] };
        }
        if (!hit && typeof context.searchSymbols === 'function') {
          const list = await context.searchSymbols(item.word) || [];
          if (!isCurrentOperation(run)) return;
          const cleanWord = String(item.word || '').trim().toLowerCase();
          hit = list.find(s => s && (s.svg || s.src) && String(s.word || '').trim().toLowerCase() === cleanWord) || list[0] || null;
        }
        if (!hit || (!hit.svg && !hit.src)) continue;
        let png = '';
        try {
          const rasterizer = (root.AlloModules && root.AlloModules.WordPractice && typeof root.AlloModules.WordPractice.rasterizeImage === 'function')
            ? root.AlloModules.WordPractice.rasterizeImage : rasterizeImageToPng;
          png = await rasterizer(hit.svg || hit.src, doc);
        } catch (_) {
          if (!isCurrentOperation(run)) return;
          failed++;
          continue;
        }
        if (!isCurrentOperation(run)) return;
        const fallbackCredit = hit.set === 'openmoji' ? { set: 'OpenMoji', license: 'CC BY-SA 4.0' } : { set: 'Mulberry Symbols', author: 'Steve Lee', license: 'CC BY-SA 4.0' };
        applyWordPicture(item.id, png, hit.alt || hit.label || item.word, hit.credit || fallbackCredit);
        matched++;
      }
      if (!isCurrentOperation(run)) return;
      if (matched) {
        status.textContent = tx('word_practice.pictures_auto_filled', 'Added pictures to {count} word(s).', { count: matched }) + (failed ? ' (' + failed + ' could not be converted.)' : '');
      } else if (failed) {
        status.textContent = tx('word_practice.pictures_convert_failed', 'Matched pictures could not be converted in this browser. Try Import image… with PNG or JPEG files.');
      } else {
        status.textContent = tx('word_practice.no_symbols_found', 'No built-in symbols matched that search. Try Import image… to use your own picture.');
      }
    }, autoFillPicturesBtn);
    rowImageInput.addEventListener('change', event => {
      event.stopPropagation();
      const file = rowImageInput.files && rowImageInput.files[0], targetId = symbolTargetId;
      if (!file || !targetId) return;
      action(async run => {
        const currentItem = pack.items.find(it => it.id === targetId) || catalogue.get(targetId);
        const rasterizer = (root.AlloModules && root.AlloModules.WordPractice && typeof root.AlloModules.WordPractice.rasterizeImage === 'function')
          ? root.AlloModules.WordPractice.rasterizeImage : rasterizeImageToPng;
        const png = await rasterizer(file, doc);
        if (!isCurrentOperation(run)) return;
        applyWordPicture(targetId, png, (currentItem && currentItem.word) || file.name.replace(/\.[^.]+$/, ''), { set: 'Custom imported image' });
        status.textContent = tx('word_practice.picture_updated', 'Picture updated for {word}.', { word: currentItem ? currentItem.word : 'word' });
      }, rowImageInput);
    });
    batchImageInput.addEventListener('change', event => {
      event.stopPropagation();
      const files = Array.from(batchImageInput.files || []);
      if (!files.length) return;
      action(async run => {
        const current = readPack(); let matched = 0, failed = 0;
        const rasterizer = (root.AlloModules && root.AlloModules.WordPractice && typeof root.AlloModules.WordPractice.rasterizeImage === 'function')
          ? root.AlloModules.WordPractice.rasterizeImage : rasterizeImageToPng;
        for (const file of files) {
          if (!isCurrentOperation(run)) return;
          const stem = file.name.replace(/\.[^.]+$/, '').replace(/^[0-9]+[-_\s]+/, '').trim().toLowerCase();
          const target = current.items.find(it => core.key(it.word) === core.key(stem)) || (current.items.length === 1 && files.length === 1 ? current.items[0] : null);
          if (!target) continue;
          let png = '';
          try { png = await rasterizer(file, doc); } catch (_) { if (!isCurrentOperation(run)) return; failed++; continue; }
          if (!isCurrentOperation(run)) return;
          applyWordPicture(target.id, png, target.word, { set: 'Custom imported image' });
          matched++;
        }
        if (!isCurrentOperation(run)) return;
        status.textContent = matched
          ? tx('word_practice.batch_pictures_imported', 'Added custom pictures to {count} word(s).', { count: matched }) + (failed ? ' (' + failed + ' could not be converted.)' : '')
          : failed
            ? tx('word_practice.pictures_convert_failed', 'Matched pictures could not be converted in this browser. Try Import image… with PNG or JPEG files.')
            : tx('word_practice.batch_pictures_none', 'No filenames matched the words in your list. Name image files after words (for example, cat.png) or use Import image on a word row.');
      }, batchImportBtn);
    });
    function updateCoverage() {
      try { const current = readPack(), counts = core.audioCoverage(current), sentences = current.items.filter(item => item.sentenceActivity).length; coverage.textContent = tx('word_practice.coverage', '{count} words · Word audio: {audio}/{total} · Complete sound sequences: {complete}/{total} · Sentence activities: {sentences}', { count: current.items.length, audio: counts.words, total: counts.totalWords, complete: counts.completePhonemeWords, sentences: sentences }); setLanguage(coverage, dialogTextLanguages.get(coverage.textContent));
        const stale = includeAudio.checked ? core.audioIssueCounts(current).staleLanguage : 0; audioWarning.hidden = !stale;
        if (stale) { audioWarning.textContent = tx(stale === 1 ? 'word_practice.audio_language_omitted_one' : 'word_practice.audio_language_omitted', stale === 1 ? '{count} saved recording uses a different language and is not played. Prepare replacement audio in Present & Export.' : '{count} saved recordings use a different language and are not played. Prepare replacement audio in Present & Export.', { count: stale }); setLanguage(audioWarning, dialogTextLanguages.get(audioWarning.textContent)); }
        updatePictureNote(current); renderPictureManager(current); updatePlan(current); renderMeaningChoices(); updateAppearancePreview(current); }
      catch (error) { coverage.textContent = error.message; setLanguage(coverage, 'English'); planCount.textContent = ''; planNote.hidden = false; updateLabel(planNote, error.message); plan.dataset.needsReview = 'true'; reviewDetails.hidden = true; preview.hidden = true; previewToolbar.hidden = true; previewPicker.hidden = true; }
      interval.disabled = pacing.value !== 'timed';
      interval.parentElement.hidden = pacing.value !== 'timed';
      vocabularyFirst.parentElement.hidden = mode.value !== 'vocabulary';
      timingNote.hidden = pacing.value !== 'timed';
    }
    function fill() {
      titleInput.value = pack.title; wordsInput.value = pack.items.map(item => item.word).join('\n');
      const opts = pack.options; mode.value = opts.mode; repetitions.value = opts.repetitions; pacing.value = opts.autoAdvance ? 'timed' : 'manual'; interval.value = opts.intervalSeconds;
      shuffle.checked = opts.shuffle; position.checked = opts.varyPosition; size.checked = opts.varySize; includeAudio.checked = opts.includeAudio; includePictures.checked = opts.includePictures; pictureSlides.checked = opts.pictureSlides === true; vocabularyFirst.value = opts.vocabularyFirst;
      appearance.setOptions(opts);
      syncLookPresets();
      translationSettings.update(pack.items, opts);
      updateCoverage();
    }
    function setBusy(value) { busy = value; operationPanel.dataset.active = String(value); setup.setAttribute('aria-busy', String(value)); setup.querySelectorAll('button,input,textarea,select').forEach(control => { control.disabled = value; }); if (!value) interval.disabled = pacing.value !== 'timed'; }
    const isCurrentOperation = run => !closed && operation === run && !run.controller.signal.aborted;
    function reportProgress(run, value, progress) {
      if (!isCurrentOperation(run)) return;
      updateLabel(status, value);
      if (progress && Number.isFinite(progress.completed) && Number.isFinite(progress.total) && progress.total > 0) {
        operationProgress.max = progress.total; operationProgress.value = Math.max(0, Math.min(progress.completed, progress.total));
      } else operationProgress.removeAttribute('value');
    }
    function finishOperation(run) {
      if (operation !== run || closed) return;
      const restoreFocus = doc.activeElement === cancelButton;
      operation = null; setBusy(false); cancelButton.hidden = true; operationProgress.hidden = true; updateCoverage();
      if (restoreFocus && run.opener && run.opener.isConnected && !run.opener.disabled) run.opener.focus();
    }
    function cancelOperation() {
      const run = operation; if (!run || run.stopping) return;
      if (run.keepAudioOnStop) { run.stopping = true; run.controller.abort(); cancelButton.setAttribute('aria-disabled', 'true'); updateLabel(status, tx('word_practice.audio_stopping', 'Stopping preparation and keeping completed recordings…')); return; }
      run.controller.abort();
      updateLabel(status, tx('word_practice.preparation_cancelled', 'Preparation cancelled. Your words and settings are unchanged.'));
      finishOperation(run);
    }
    async function action(callback, opener) {
      if (busy || closed) return;
      const run = { controller: new root.AbortController(), opener: opener || doc.activeElement };
      operation = run; status.textContent = ''; setBusy(true); cancelButton.disabled = false; cancelButton.removeAttribute('aria-disabled'); updateLabel(cancelButton, tx('word_practice.cancel_preparation', 'Cancel preparation')); cancelButton.hidden = false; operationProgress.hidden = false; operationProgress.removeAttribute('value');
      root.setTimeout(() => { if (isCurrentOperation(run) && (doc.activeElement === doc.body || doc.activeElement === run.opener)) cancelButton.focus(); }, 0);
      try { await callback(run); } catch (error) { if (isCurrentOperation(run) && error.name !== 'AbortError') updateLabel(status, error.message || tx('word_practice.action_failed', 'Unable to finish this action.')); }
      finally { finishOperation(run); }
    }
    function actionButton(label, callback, primary, parent) { const button = make('button', label, parent || actions, primary ? 'awp-primary' : ''); button.type = 'button'; button.onclick = () => action(callback, button); return button; }
    function ready() { const current = readPack(); if (!current.items.length) throw new Error(tx('word_practice.need_words', 'Add at least one word to begin.')); return current; }
    function filename(extension) { return (pack.title.replace(/[<>:"/\\|?*\x00-\x1f]/g, '').slice(0, 80).trim() || 'word-practice') + extension; }
    function download(contents, mime, extension) {
      if (closed) return;
      const url = root.URL.createObjectURL(new root.Blob([contents], { type: mime }));
      const link = doc.createElement('a'); link.href = url; link.download = filename(extension); doc.body.appendChild(link); link.click(); link.remove();
      // Not revoked on close: closing right after a click used to cancel the download.
      root.setTimeout(() => { root.URL.revokeObjectURL(url); }, 30000);
    }
    actionButton(tx('word_practice.present', 'Present'), () => {
      const current = ready(), opts = options(), sequence = core.createSequence(current, opts);
      setup.hidden = true; if (inlineHost) header.hidden = true; playerHost.hidden = false;
      const hooks = { onBack() { closeReading(); player = null; playerHost.replaceChildren(); playerHost.hidden = true; setup.hidden = false; header.hidden = false; if (readingButton) readingButton.hidden = false; present.focus(); }, onAppearanceChange(patch) { const next = core.normalizeOptions({ ...options(), ...patch }); appearance.setOptions(next); translationSettings.update(pack.items, next); updateCoverage(); }, labels: playerLabels(), uiLanguage: uiLanguageName,
        t: key => { const value = typeof context.t === 'function' && context.t(key); return value && value !== key ? value : ((root.AlloWordPracticeAnnotationAssets || {}).labels || {})[key] || key; }, isTeacher: context.isTeacher !== false, annotationStore, review, editGuard,
        onAnnotationsChange(key, list, viewport, edited) {
          const entry = catalogue.get(key);
          if (entry) { entry.annotations = list; if (viewport) entry.annotationViewport = viewport; }
          if (!edited || !entry || !glossaryEntryIds.has(key)) return;
          try {
            const accepted = context.onSaveCardAnnotations(key, core.normalizeAnnotations(list), viewport);
            // A voice recording is saved when the capture completes.
            return accepted && list.some(note => note.pending) ? undefined : accepted;
          } catch (_) { return false; }
        },
        onToast: (message, kind) => { status.textContent = message; if (typeof context.addToast === 'function') context.addToast(message, kind); } };
      // One "Aa" while presenting: the player's, which also works in full screen.
      if (readingButton) { closeReading(); readingButton.hidden = true; hooks.labels.reading_settings = tx('reading_settings.title', 'Reading settings'); hooks.openReadingSettings = openReading; }
      player = mountPlayer(playerHost, current, opts, sequence, core, hooks);
    }, true);
    const present = actions.lastChild;
    // The reader's CSS plus the font embedded as data; a font that cannot be embedded leaves the system font.
    async function readerStyles() {
      let css = '', fontCss = '', fontMissing = false, readerSettings = null;
      try {
        const lib = readingLibrary(), settings = lib && root.__alloReadingSettings.get();
        if (!settings) return { reader: null, fontMissing: true };
        readerSettings = { fontFamily: settings.fontFamily, fontClass: ['font-andika-italic', 'font-andika-bold-italic'].includes(settings.fontClass) ? settings.fontClass : '', baseFontSize: settings.baseFontSize, lineHeight: settings.lineHeight, letterSpacing: settings.letterSpacing, readingTheme: settings.readingTheme, bionic: settings.bionic };
        css = lib.readerExportCss(settings) || '';
        const linked = await lib.exportFontFaceCss(settings.fontId);
        if (linked && (linked.head || linked.css)) { const embedded = await lib.exportFontFaceCss(settings.fontId, { embed: true }); fontCss = (embedded && embedded.css) || ''; fontMissing = !fontCss; }
      } catch (_) { fontMissing = true; }
      return { reader: { css, fontCss, settings: readerSettings }, fontMissing };
    }
    actionButton(tx('word_practice.download_html', 'Download HTML'), async run => {
      const current = ready(), opts = options(), labels = playerLabels();
      let reader = null, fontMissing = false;
      if (useReading && useReading.checked) {
        status.textContent = tx('word_practice.preparing_reading', 'Adding your reading settings…');
        ({ reader, fontMissing } = await readerStyles());
        if (!isCurrentOperation(run)) return;
      }
      // Sounds go in as WAV so they also play on iPads and older Safari.
      let fileInput = current, audioNote = '';
      const media = root.AlloWordPracticeMedia;
      if (opts.includeAudio !== false && media && typeof media.everyDeviceAudio === 'function' && typeof media.needsEveryDeviceAudio === 'function' && media.needsEveryDeviceAudio(current)) {
        status.textContent = tx('word_practice.preparing_audio_every_device', 'Getting the sounds ready to play on every device…');
        const audio = await media.everyDeviceAudio(current, { signal: run.controller.signal });
        if (!isCurrentOperation(run)) return;
        fileInput = audio.pack;
        const left = audio.failed + audio.kept;
        if (left) audioNote = ' ' + tx('word_practice.audio_not_converted', '{count} sound(s) could not be converted and may not play on iPads.', { count: left });
      }
      download(buildHtml(fileInput, opts, undefined, labels, reader, uiLanguageName), 'text/html;charset=utf-8', '.html');
      status.textContent = tx('word_practice.html_downloaded', 'HTML downloaded. Open the file in a browser to practice offline.') + (fontMissing ? ' ' + tx('word_practice.font_not_embedded', 'Your font could not be added to the file, so it uses the system font.') : '') + audioNote;
    });
    async function exportPptxDeck(run, pictureSlidesOnly = false) {
      const current = ready(), opts = options();
      const media = root.AlloWordPracticeMedia;
      if (!media || !media.buildPptx) throw new Error(tx('word_practice.pptx_unavailable', 'The PowerPoint exporter is unavailable. Try reopening Present & Export.'));
      if (typeof context.ensurePptx === 'function') await context.ensurePptx();
      if (!isCurrentOperation(run)) return;
      status.textContent = tx('word_practice.building_pptx', 'Building PowerPoint…');
      const pptxCtx = { ...context, readerSettings: useReading && useReading.checked && root.__alloReadingSettings ? root.__alloReadingSettings.get() : null, labels: playerLabels(), signal: run.controller.signal, onProgress: progress => reportProgress(run, tx('word_practice.building_pptx_progress', 'Building PowerPoint. Cards: {completed} of {total}.', progress), progress) };
      const pptx = pictureSlidesOnly && typeof media.buildPictureSlidesPptx === 'function'
        ? await media.buildPictureSlidesPptx(current, opts, pptxCtx)
        : await media.buildPptx(current, opts, core.createSequence(current, opts), pptxCtx);
      if (!isCurrentOperation(run)) return;
      reportProgress(run, tx('word_practice.finishing_pptx', 'Finishing PowerPoint file…'));
      // Serialize without downloading: late compression results from a cancelled run are discarded.
      const blob = await pptx.write({ outputType: 'blob' });
      if (!isCurrentOperation(run)) return;
      download(blob, 'application/vnd.openxmlformats-officedocument.presentationml.presentation', pictureSlidesOnly ? '-picture-slides.pptx' : '.pptx');
      status.textContent = tx('word_practice.pptx_downloaded', 'PowerPoint downloaded.') + (pptx.wordPracticeWarnings && pptx.wordPracticeWarnings.length ? ' ' + pptx.wordPracticeWarnings.join(' ') : '');
    }
    actionButton(tx('word_practice.download_pptx', 'Download PowerPoint'), run => exportPptxDeck(run, false));
    exportPictureSlidesBtn.onclick = () => action(run => exportPptxDeck(run, true), exportPictureSlidesBtn);
    if (sheetButtonsHost) {
      const sheetExportOpts = () => {
        const base = options();
        const rs = useReading && useReading.checked && root.__alloReadingSettings && typeof root.__alloReadingSettings.get === 'function'
          ? root.__alloReadingSettings.get()
          : null;
        return rs ? { ...base, readerSettings: rs } : base;
      };
      actionButton(tx('word_practice.download_flashcards', 'Download 2-sided flashcards'), () => {
        const current = ready(), opts = sheetExportOpts(), media = root.AlloWordPracticeMedia;
        if (!media || typeof media.buildFlashcardsHtml !== 'function') throw new Error(tx('word_practice.flashcards_unavailable', 'Flashcards export is unavailable. Try reopening Present & Export.'));
        download(media.buildFlashcardsHtml(current, opts), 'text/html;charset=utf-8', '-flashcards.html');
        status.textContent = tx('word_practice.flashcards_downloaded', '2-sided flashcards downloaded.');
      }, false, sheetButtonsHost);
      actionButton(tx('word_practice.download_frayer', 'Download Frayer study sheets'), () => {
        const current = ready(), opts = sheetExportOpts(), media = root.AlloWordPracticeMedia;
        if (!media || typeof media.buildFrayerHtml !== 'function') throw new Error(tx('word_practice.frayer_unavailable', 'Frayer study sheets export is unavailable. Try reopening Present & Export.'));
        download(media.buildFrayerHtml(current, opts), 'text/html;charset=utf-8', '-frayer.html');
        status.textContent = tx('word_practice.frayer_downloaded', 'Frayer study sheets downloaded.');
      }, false, sheetButtonsHost);
      actionButton(tx('word_practice.download_sorting_cards', 'Download cut-out sorting cards'), () => {
        const current = ready(), opts = sheetExportOpts(), media = root.AlloWordPracticeMedia;
        if (!media || typeof media.buildSortingCardsHtml !== 'function') throw new Error(tx('word_practice.sorting_cards_unavailable', 'Sorting cards export is unavailable. Try reopening Present & Export.'));
        download(media.buildSortingCardsHtml(current, opts), 'text/html;charset=utf-8', '-sorting-cards.html');
        status.textContent = tx('word_practice.sorting_cards_downloaded', 'Cut-out sorting cards downloaded.');
      }, false, sheetButtonsHost);
      actionButton(tx('word_practice.download_worksheet', 'Download cloze and matching worksheet'), () => {
        const current = ready(), opts = sheetExportOpts(), media = root.AlloWordPracticeMedia;
        if (!media || typeof media.buildWorksheetHtml !== 'function') throw new Error(tx('word_practice.worksheet_unavailable', 'Worksheet export is unavailable. Try reopening Present & Export.'));
        download(media.buildWorksheetHtml(current, opts), 'text/html;charset=utf-8', '-worksheet.html');
        status.textContent = tx('word_practice.worksheet_downloaded', 'Cloze and matching worksheet downloaded.');
      }, false, sheetButtonsHost);
      actionButton(tx('word_practice.download_bingo', 'Download classroom Bingo boards'), () => {
        const current = ready(), opts = sheetExportOpts(), media = root.AlloWordPracticeMedia;
        if (!media || typeof media.buildBingoHtml !== 'function') throw new Error(tx('word_practice.bingo_unavailable', 'Bingo boards export is unavailable. Try reopening Present & Export.'));
        download(media.buildBingoHtml(current, opts), 'text/html;charset=utf-8', '-bingo.html');
        status.textContent = tx('word_practice.bingo_downloaded', 'Classroom Bingo boards downloaded.');
      }, false, sheetButtonsHost);
      actionButton(tx('word_practice.download_loop_cards', 'Download I Have, Who Has cards'), () => {
        const current = ready(), opts = sheetExportOpts(), media = root.AlloWordPracticeMedia;
        if (!media || typeof media.buildLoopGameHtml !== 'function') throw new Error(tx('word_practice.loop_cards_unavailable', 'Loop cards export is unavailable. Try reopening Present & Export.'));
        download(media.buildLoopGameHtml(current, opts), 'text/html;charset=utf-8', '-loop-cards.html');
        status.textContent = tx('word_practice.loop_cards_downloaded', 'I Have, Who Has loop cards downloaded.');
      }, false, sheetButtonsHost);
      actionButton(tx('word_practice.download_word_wall', 'Download classroom Word Wall cards'), () => {
        const current = ready(), opts = sheetExportOpts(), media = root.AlloWordPracticeMedia;
        if (!media || typeof media.buildWordWallHtml !== 'function') throw new Error(tx('word_practice.word_wall_unavailable', 'Word Wall export is unavailable. Try reopening Present & Export.'));
        download(media.buildWordWallHtml(current, opts), 'text/html;charset=utf-8', '-word-wall.html');
        status.textContent = tx('word_practice.word_wall_downloaded', 'Classroom Word Wall cards downloaded.');
      }, false, sheetButtonsHost);
    }
    const prepareAudioButton = actionButton(tx('word_practice.prepare_audio', 'Prepare audio'), async run => {
      run.keepAudioOnStop = true; updateLabel(cancelButton, tx('word_practice.stop_keep_audio', 'Stop and keep completed audio')); 
      const current = ready(), media = root.AlloWordPracticeMedia;
      if (!media || !media.prepareAudio) throw new Error(tx('word_practice.audio_unavailable', 'Audio preparation is unavailable. Try reopening Present & Export.'));
      status.textContent = tx('word_practice.preparing_missing', 'Preparing missing recordings…');
      const prepared = await media.prepareAudio(current, { ...context, ...inheritedBanks(), signal: run.controller.signal, keepCompletedOnStop: true }, progress => {
        if (!isCurrentOperation(run)) return;
        const value = typeof progress === 'string' ? core.text(progress, 240) : progress && Number.isFinite(progress.completed) && Number.isFinite(progress.total) ? progress.word ? tx('word_practice.preparing_progress_word', 'Preparing recordings: {completed} of {total} — {word}.', { completed: progress.completed, total: progress.total, word: core.text(progress.word, 120) }) : tx('word_practice.preparing_progress', 'Preparing recordings: {completed} of {total}.', { completed: progress.completed, total: progress.total }) : tx('word_practice.preparing', 'Preparing recordings…');
        reportProgress(run, value, progress);
      });
      if (!isCurrentOperation(run) && !(run.stopping && !closed && operation === run)) return;
      const audioStatus = prepared.audioStatus || {}, errors = Array.isArray(audioStatus.errors) ? [...new Set(audioStatus.errors.map(value => core.text(value, 180)).filter(Boolean))] : [];
      const nextPack = core.normalizeInput(prepared);
      if (audioSnapshot(current) !== audioSnapshot(nextPack)) { preparedAudioRevision++; preparedAudioPending = true; }
      pack = nextPack; remember(pack); fill();
      // The lesson that opened Word Practice keeps the word clips made here, so they are not made again.
      if (typeof context.onSaveAudio === 'function') {
        const clips = Object.create(null);
        pack.items.forEach(item => { if (item && item.word && core.safeAudio(item.wordAudio)) clips[item.word] = item.wordAudio; });
        if (Object.keys(clips).length) { try { context.onSaveAudio(clips); } catch (_) { /* the lesson keeps working without them */ } }
      }
      updateLabel(prepareAudioButton, audioStatus.cancelled ? tx('word_practice.continue_audio', 'Continue preparation') : tx('word_practice.prepare_audio', 'Prepare audio'));
      if (audioStatus.cancelled) { updateLabel(status, tx('word_practice.audio_stopped_kept', 'Preparation stopped. Completed recordings are kept. Continue preparation to fill the remaining gaps.')); return; }
      const counts = core.audioCoverage(pack);
      status.textContent = tx('word_practice.audio_ready', 'Audio ready for {words} of {total} words. Complete sound sequences: {complete}.', { words: counts.words, total: counts.totalWords, complete: counts.completePhonemeWords }) + ' '
        + (core.text(audioStatus.message, 240) || (counts.words < counts.totalWords || counts.phonemes < counts.totalPhonemes ? tx('word_practice.missing_silent', 'Missing recordings remain silent.') : tx('word_practice.all_ready', 'All prepared recordings are ready.')))
        + (errors.length ? ' ' + errors.slice(0, 2).join(' ') + (errors.length > 2 ? ' ' + tx('word_practice.more_issues', '{count} more recording issues.', { count: errors.length - 2 }) : '') : '');
    }, false, audioSetup);
    async function saveCurrentSet(signal) {
      if (signal?.aborted) return false;
      player?.captureCardGeometry();
      if ([...annotationStore.values()].some(list => list.some(note => note.pending))) throw new Error(tx('word_practice.finish_recording_to_save', 'Finish the recording before saving this set.'));
      const current = ready();
      if (preparedAudioPending && !includeAudio.checked) throw new Error(tx('word_practice.save_prepared_audio', 'Turn on Include prepared audio to save your new recordings. They are still here.'));
      const serialized = core.serializePack(withoutAudio({ ...current, options: options() }, includeAudio.checked));
      if (new root.Blob([serialized]).size > core.LIMITS.setFileBytes) throw new Error(tx('word_practice.set_save_too_large', 'This set exceeds 32 MB. Use Save annotations on individual cards to keep your notes.'));
      const snapshot = editGuard.snapshot();
      download(serialized, 'application/json', '.json');
      status.textContent = tx('word_practice.download_started', 'Download started');
      const confirmed = await confirmWordSetDownload(doc, (key, fallback) => tx('word_practice.' + key, fallback), editGuard, snapshot, signal);
      if (confirmed) preparedAudioPending = false;
      status.textContent = confirmed ? tx('word_practice.download_confirmed', 'Download confirmed. Your current word set changes are marked as saved.') : tx('word_practice.download_unconfirmed', 'Download not confirmed. Your unsaved changes are still protected.');
      return confirmed;
    }
    actionButton(tx('word_practice.save_set', 'Save word set'), run => saveCurrentSet(run.controller.signal), false, setActions);
    const openSet = actionButton(tx('word_practice.open_set', 'Open word set'), () => {}, false, setActions);
    openSet.onclick = () => { if (!busy) { fileInput.value = ''; fileInput.click(); } };
    fileInput.addEventListener('change', () => action(async run => {
      const file = fileInput.files && fileInput.files[0]; if (!file) return;
      const imported = await readWordSetFile(file, core, (key, fallback) => tx('word_practice.' + key, fallback));
      if (!isCurrentOperation(run)) return;
      if (!await allowWordSetOpen(doc, (key, fallback) => tx('word_practice.' + key, fallback), editGuard, saveCurrentSet, run.controller.signal) || !isCurrentOperation(run)) return;
      // A file starts a new set, even when its language/word spelling matches.
      // Neither removed words nor their recordings belong to the imported set.
      review.clear(); imported.reviewItemIds?.forEach(id => review.add(id));
      preparedAudioRevision = 0; preparedAudioPending = false; cardContentRevision = 0;
      pack = imported; catalogue.clear(); annotationStore.clear(); glossaryEntryIds.clear(); pack.items.forEach(item => annotationStore.set(item.id, item.annotations || [])); remember(pack); previewId = ''; previewIndex = 0; previewMode = ''; previewRevealed = false; previewPickerKey = ''; fill(); editGuard.saved(); status.textContent = tx('word_practice.set_opened', 'Word set opened.');
    }));
    setup.addEventListener('change', event => { if (event.target === batchImageInput || event.target === rowImageInput || (event.target && event.target.classList && (event.target.classList.contains('awp-picture-alt') || event.target.classList.contains('awp-symbol-search')))) return; updateCoverage(); });
    // Only a teacher's own change is remembered, not the settings a saved set arrives with.
    setup.addEventListener('change', event => { if (event.target !== fileInput && event.target !== batchImageInput && event.target !== rowImageInput) rememberSetup(options()); });
    let coverageTimer = null;
    const scheduleCoverage = () => { root.clearTimeout(coverageTimer); coverageTimer = root.setTimeout(() => { coverageTimer = null; if (!closed && !busy) updateCoverage(); }, 180); };
    wordsInput.addEventListener('input', scheduleCoverage); repetitions.addEventListener('input', scheduleCoverage);
    function trap(event) {
      if (inlineHost) return;
      if (focusTrapStack && focusTrapStack.length && focusTrapStack[focusTrapStack.length - 1] !== focusTrapEntry) return;
      if (event.key === 'Escape' && !doc.fullscreenElement && !(event.isComposing || event.keyCode === 229)) {
        const openDetails = event.target && typeof event.target.closest === 'function' ? event.target.closest('details[open]') : null;
        if (openDetails && dialog.contains(openDetails)) {
          event.preventDefault();
          event.stopPropagation();
          openDetails.open = false;
          const sum = openDetails.querySelector(':scope > summary') || openDetails.querySelector('summary');
          if (sum && sum.focus) sum.focus();
          return;
        }
        event.preventDefault(); event.stopPropagation(); requestClose(); return;
      }
      if (event.key !== 'Tab' || event.ctrlKey || event.metaKey || event.altKey) return;
      event.stopPropagation();
      const scope = doc.fullscreenElement && doc.fullscreenElement.contains(playerHost) ? doc.fullscreenElement : dialog;
      const candidates = Array.from(scope.querySelectorAll('button,input,textarea,select,summary,a[href],[tabindex="0"]')).filter(node => !node.disabled && !node.closest('[hidden],[inert],[aria-hidden="true"]') && (!node.closest('details:not([open])') || node.tagName === 'SUMMARY') && node.getClientRects().length && (typeof root.getComputedStyle !== 'function' || root.getComputedStyle(node).visibility !== 'hidden'));
      if (!candidates.length) { event.preventDefault(); return; }
      const first = candidates[0], last = candidates[candidates.length - 1];
      if (event.shiftKey && (doc.activeElement === first || !candidates.includes(doc.activeElement))) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && (doc.activeElement === last || !candidates.includes(doc.activeElement))) { event.preventDefault(); first.focus(); }
    }
    const unwatchPreviewReading = watchCardReading(preview, options, core, syncShellTheme);
    let closingRequest = null, closeError = null;
    async function requestClose() {
      if (closed || closingRequest || inlineHost) return;
      if (operation?.keepAudioOnStop) { cancelOperation(); return; }
      const request = new root.AbortController(); closingRequest = request;
      try {
        if (await allowWordSetOpen(doc, (key, fallback) => tx('word_practice.' + key, fallback), editGuard, saveCurrentSet, request.signal, 'close') && !closed) close();
      } catch (error) {
        if (!closed) { closeError = closeError || make('p', '', dialog, 'awp-note'); closeError.setAttribute('role', 'alert'); closeError.textContent = error.message || tx('word_practice.save_failed', 'The word set could not be saved. Your changes are still open.'); }
      } finally { if (closingRequest === request) closingRequest = null; }
    }
    const warnUnsaved = event => { if (operation?.keepAudioOnStop || (!inlineHost && editGuard.dirty())) { event.preventDefault(); event.returnValue = ''; } };
    root.addEventListener('beforeunload', warnUnsaved);
    function close() {
      if (closed) return; closed = true; closingRequest?.abort(); root.removeEventListener('beforeunload', warnUnsaved); unwatchPreviewReading(); root.clearTimeout(coverageTimer); if (operation) { operation.controller.abort(); operation = null; } if (player) player.destroy(); overlay.removeEventListener('keydown', trap);
      if (context.signal) context.signal.removeEventListener('abort', close);
      closeReading(); overlay.remove();
      hiddenSiblings.forEach(({ node, inert }) => { if (node.isConnected) node.inert = inert; });
      if (focusTrapStack && focusTrapEntry) {
        const idx = focusTrapStack.lastIndexOf(focusTrapEntry);
        if (idx >= 0) focusTrapStack.splice(idx, 1);
      }
      if (scrollLockState) {
        scrollLockState.count = Math.max(0, scrollLockState.count - 1);
        if (scrollLockState.count === 0) doc.body.style.overflow = scrollLockState.previousOverflow;
      }
      if (previousFocus && previousFocus.isConnected && previousFocus.focus) previousFocus.focus(); if (!inlineHost && active === controller) active = null;
    }
    overlay.addEventListener('keydown', trap); fill();
    editGuard.watchContent(() => JSON.stringify([titleInput.value.trim(), core.parseWords(wordsInput.value, { lineSeparated: true }), preparedAudioRevision, cardContentRevision]));
    if (!inlineHost) titleInput.focus();
    const controller = {
      close,
      getPack() { try { return readPack(); } catch (_) { return pack; } },
      setPack(next = {}) {
        pack = core.normalizeInput(next);
        review.clear();
        pack.reviewItemIds?.forEach(id => review.add(id));
        preparedAudioRevision = 0;
        preparedAudioPending = false;
        cardContentRevision = 0;
        catalogue.clear();
        annotationStore.clear();
        glossaryEntryIds.clear();
        pack.items.forEach(item => {
          annotationStore.set(item.id, item.annotations || []);
          if (typeof context.onSaveCardAnnotations === 'function') glossaryEntryIds.add(item.id);
        });
        previewId = '';
        previewIndex = 0;
        previewMode = '';
        previewRevealed = false;
        previewPickerKey = '';
        previewContentKey = '';
        lastPictureKey = '';
        remember(pack);
        fill();
        editGuard.saved();
      },
    };
    if (!inlineHost) active = controller;
    if (context.signal) context.signal.addEventListener('abort', close, { once: true });
    return controller;
  }
  function mount(container, context = {}) { return open({ ...context, container }); }
  const buildFlashcardsHtml = (...args) => root.AlloWordPracticeMedia && typeof root.AlloWordPracticeMedia.buildFlashcardsHtml === 'function'
    ? root.AlloWordPracticeMedia.buildFlashcardsHtml(...args) : '';
  const buildFrayerHtml = (...args) => root.AlloWordPracticeMedia && typeof root.AlloWordPracticeMedia.buildFrayerHtml === 'function'
    ? root.AlloWordPracticeMedia.buildFrayerHtml(...args) : '';
  const buildSortingCardsHtml = (...args) => root.AlloWordPracticeMedia && typeof root.AlloWordPracticeMedia.buildSortingCardsHtml === 'function'
    ? root.AlloWordPracticeMedia.buildSortingCardsHtml(...args) : '';
  const buildWorksheetHtml = (...args) => root.AlloWordPracticeMedia && typeof root.AlloWordPracticeMedia.buildWorksheetHtml === 'function'
    ? root.AlloWordPracticeMedia.buildWorksheetHtml(...args) : '';
  const buildWordSoundsWorksheetHtml = (...args) => root.AlloWordPracticeMedia && typeof root.AlloWordPracticeMedia.buildWordSoundsWorksheetHtml === 'function'
    ? root.AlloWordPracticeMedia.buildWordSoundsWorksheetHtml(...args) : '';
  const buildBingoHtml = (...args) => root.AlloWordPracticeMedia && typeof root.AlloWordPracticeMedia.buildBingoHtml === 'function'
    ? root.AlloWordPracticeMedia.buildBingoHtml(...args) : '';
  const buildLoopGameHtml = (...args) => root.AlloWordPracticeMedia && typeof root.AlloWordPracticeMedia.buildLoopGameHtml === 'function'
    ? root.AlloWordPracticeMedia.buildLoopGameHtml(...args) : '';
  const buildWordWallHtml = (...args) => root.AlloWordPracticeMedia && typeof root.AlloWordPracticeMedia.buildWordWallHtml === 'function'
    ? root.AlloWordPracticeMedia.buildWordWallHtml(...args) : '';
  root.AlloModules = root.AlloModules || {};
  root.AlloModules.WordPractice = { open, mount, buildHtml, buildFlashcardsHtml, buildFrayerHtml, buildSortingCardsHtml, buildWorksheetHtml, buildWordSoundsWorksheetHtml, buildBingoHtml, buildLoopGameHtml, buildWordWallHtml, rasterizeImage: rasterizeImageToPng };
})(typeof window !== 'undefined' ? window : globalThis);
