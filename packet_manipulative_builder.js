// Interactive Visual Math Manipulative Packets builder, K-8 starter sets, and self-contained student adapters.
// Plain UMD script for browser pages (window.AlloPacketManipulatives) and Node (module.exports).
// Six pure DOM/CSS/SVG manipulatives: Base-Ten Blocks, Fraction Bars, Interactive Number Line, Balance-Scale Equations, Interactive Clock & Elapsed Time, and Area Model & Multiplication Arrays.
// Deterministic local builder: no network calls, no browser storage, no markup strings.
(function (root) {
  'use strict';

  var VERSION = 1;
  var ACTIVITIES = ['manip_base_ten', 'manip_fraction_bars', 'manip_number_line', 'manip_balance_scale', 'manip_clock', 'manip_area_model'];

  var EXTRA_CSS = [
    '.mn-wrap{display:grid;gap:14px}',
    '.mn-wrap>*{min-width:0}',
    '.mn-prompt{margin:0;font-size:1.2rem;font-weight:700;line-height:1.4}',
    '.mn-sub{margin:0;color:var(--muted);font-size:.95rem}',
    '.mn-readout{margin:0;padding:10px 14px;border-radius:12px;border:1px solid var(--line);background:var(--soft);font-weight:700;font-size:1.05rem;font-variant-numeric:tabular-nums}',
    '.mn-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.mn-actions button{min-height:44px}',
    '.mn-hint-box{padding:10px 14px;border-radius:12px;border:1px solid var(--accent);background:var(--soft);font-size:.95rem}',
    '.mn-hint-box[hidden]{display:none}',
    /* Base-Ten Blocks */
    '.b10-mat{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px}',
    '.b10-col{display:flex;flex-direction:column;gap:8px;padding:12px;border:2px solid var(--line);border-radius:14px;background:var(--card)}',
    '.b10-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px}',
    '.b10-title{font-weight:700;font-size:1rem;margin:0}',
    '.b10-count{font-weight:700;color:var(--accent);font-variant-numeric:tabular-nums}',
    '.b10-count[hidden]{display:none}',
    '.b10-delta{margin:0;padding:8px 12px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:.94rem;font-weight:600;font-variant-numeric:tabular-nums}',
    '.b10-tray{min-height:92px;padding:8px;border-radius:10px;border:1px dashed var(--line);background:var(--soft);display:flex;flex-wrap:wrap;align-content:flex-start;gap:6px}',
    '.b10-tray:empty{align-content:center}',
    '.b10-tray:empty::after{content:"Tap + 1 below";color:var(--muted);font-size:.84rem;font-weight:600;margin:auto}',
    '.b10-flat{width:64px;height:64px;border-radius:4px;border:2px solid var(--accent);background:repeating-linear-gradient(0deg,transparent,transparent 5px,var(--accent) 5px,var(--accent) 6px),repeating-linear-gradient(90deg,transparent,transparent 5px,var(--accent) 5px,var(--accent) 6px);background-color:var(--card)}',
    '.b10-rod{width:12px;height:64px;border-radius:3px;border:2px solid var(--accent);background:repeating-linear-gradient(0deg,transparent,transparent 5px,var(--accent) 5px,var(--accent) 6px);background-color:var(--card)}',
    '.b10-cube{width:14px;height:14px;border-radius:3px;border:2px solid var(--accent);background:var(--accent)}',
    '.b10-ctrls{display:flex;gap:8px;margin-top:auto}',
    '.b10-ctrls button{flex:1;min-height:44px;font-weight:700}',
    '.b10-trades{display:flex;flex-wrap:wrap;gap:8px}',
    '.b10-trades button{min-height:44px;font-size:.92rem}',
    '.b10-trade-pulse{border:2.5px solid var(--accent)!important;box-shadow:0 0 0 2px var(--accent)}',
    /* Fraction Bars */
    '[data-manip="fraction_bars"]{gap:10px;grid-template-columns:minmax(0,1fr);overflow-wrap:anywhere}',
    '[data-manip="fraction_bars"] .mn-readout{padding:7px 10px;font-size:.98rem;line-height:1.4}',
    '[data-manip="fraction_bars"] .fb-bar-block{padding:7px 10px;grid-template-columns:minmax(0,1fr)}',
    '[data-manip="fraction_bars"] .fb-denoms{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,5.2rem),1fr));gap:7px}',
    '[data-manip="fraction_bars"] .fb-denoms .fb-bar-label{grid-column:1/-1}',
    '[data-manip="fraction_bars"] .fb-denoms button{padding:5px 4px;font-size:.98rem;white-space:normal;line-height:1.35}',
    '[data-manip="fraction_bars"] .fb-stepper button{flex:1 1 auto}',
    '[data-manip="fraction_bars"] .mn-actions button{padding-inline:.6rem;flex:1 1 auto;white-space:normal}',
    '[data-manip="fraction_bars"] .math-model-table-disclosure{padding:4px 10px;margin:0}',
    '[data-manip="fraction_bars"] .math-model-table-disclosure summary{min-height:44px}',
    '[data-fb-finished] .fb-denoms,[data-fb-finished] .fb-stepper,[data-fb-finished] .mn-actions,[data-fb-finished] .mn-hint-box,[data-fb-finished] .fb-cmp-row{display:none}',
    '[data-fb-finished] .fb-part:disabled{opacity:1;cursor:default}',
    '.fb-ref-list{display:grid;gap:8px}',
    '.fb-bar-block{display:grid;gap:6px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--soft)}',
    '.fb-bar-block[data-fb-bar-side="left"]{border-inline-start:5px solid var(--accent)}',
    '.fb-bar-block[data-fb-bar-side="right"]{border-inline-start:5px dashed var(--ink)}',
    '.fb-bar-label{margin:0;font-size:.92rem;font-weight:700;color:var(--muted)}',
    '.fb-bar-label-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;color:var(--ink)}',
    '.fb-side-pill{display:inline-flex;align-items:center;padding:2px 9px;border-radius:999px;font-size:.8rem;font-weight:700;line-height:1.25}',
    '.fb-side-pill.fb-side-left{background:var(--accent);color:var(--accent-ink);border:2px solid var(--accent)}',
    '.fb-side-pill.fb-side-right{background:var(--card);color:var(--ink);border:2px dashed var(--ink)}',
    '.fb-bar-sub{font-weight:600;font-size:.84rem;color:var(--muted)}',
    '.fb-cmp-stage{display:grid;gap:12px;justify-items:center;padding:12px;border:1.5px solid var(--line);border-radius:14px;background:var(--card)}',
    '.fb-cmp-eq{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px 14px;width:100%}',
    '.fb-eq-chip{display:inline-flex;flex-direction:column;align-items:center;gap:2px;min-width:92px;padding:8px 14px;border-radius:12px;font-variant-numeric:tabular-nums}',
    '.fb-eq-chip.fb-side-left{border:2.5px solid var(--accent);background:var(--soft);color:var(--ink)}',
    '.fb-eq-chip.fb-side-right{border:2.5px dashed var(--ink);background:var(--card);color:var(--ink)}',
    '.fb-eq-side-tag{font-size:.74rem;font-weight:700;color:var(--muted)}',
    '.fb-eq-val{font-size:1.35rem;font-weight:700;line-height:1.15}',
    '.fb-eq-slot{display:inline-flex;align-items:center;justify-content:center;min-width:56px;min-height:56px;padding:4px 10px;border:2.5px dashed var(--line);border-radius:12px;background:var(--soft);color:var(--muted);font-size:1.55rem;font-weight:700;line-height:1}',
    '.fb-eq-slot[data-filled="true"]{border-style:solid;border-color:var(--accent);background:var(--accent);color:var(--accent-ink)}',
    '.fb-strip{position:relative;display:flex;width:100%;min-height:52px;border:2px solid var(--ink);border-radius:10px;overflow:hidden;background:var(--card)}',
    '.fb-align-guide{position:absolute;top:0;bottom:0;width:0;pointer-events:none;z-index:2}',
    '.fb-align-guide::before,.fb-align-guide::after{content:"";position:absolute;left:-2px;height:14%;border-left:4px solid var(--ink);box-shadow:0 0 0 1px var(--card)}',
    '.fb-align-guide::before{top:0}.fb-align-guide::after{bottom:0}',
    '.fb-part{flex:1 1 0;min-width:0;min-height:48px;border:0;border-inline-end:1.5px solid var(--line);border-radius:0;padding:4px 1px;background:var(--card);color:var(--ink);font-size:clamp(.62rem,2vw,.86rem);font-weight:700;display:flex;align-items:center;justify-content:center;cursor:pointer;overflow:hidden;white-space:nowrap}',
    '.fb-strip{direction:ltr}',
    '.fb-part{container:piece / inline-size;padding:8px 0}',
    '.fb-unit{display:inline-grid;line-height:1.08;font-size:.85rem;font-size:min(1rem,70cqi);text-align:center;pointer-events:none}',
    '.fb-unit-line{font-size:0;border-top:1.5px solid currentColor;margin:2px 0}',
    '@container piece (min-width:2.7rem){.fb-unit{display:inline;font-size:.94rem}.fb-unit-line{font-size:inherit;border:0;margin:0}}',
    '.fb-part:last-child{border-inline-end:0}',
    '.fb-part[aria-pressed=true],.fb-part.fb-on{background:var(--accent);color:var(--accent-ink);outline:none}',
    '.fb-part[aria-pressed=true]:not(:last-child),.fb-part.fb-on:not(:last-child){border-inline-end-color:var(--card)}',
    '.fb-part:focus-visible,.fb-part[aria-pressed=true]:focus-visible{outline:3px solid var(--focus);outline-offset:-3px}',
    '.fb-part-static{cursor:default}',
    '.fb-denoms{display:flex;flex-wrap:wrap;gap:6px;align-items:center}',
    '.fb-denoms button{min-height:44px;min-width:44px;padding:6px 12px;font-weight:700}',
    '.fb-denoms button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);outline:none}',
    '.fb-denoms button:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    '.fb-stepper{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.fb-stepper button{min-height:44px;min-width:44px;padding:6px 12px;font-weight:700;font-variant-numeric:tabular-nums}',
    '.fb-cmp-row{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}',
    '.fb-cmp-row button{min-height:52px;min-width:84px;padding:6px 12px;display:inline-flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-weight:700}',
    '.fb-cmp-sym{font-size:1.35rem;line-height:1.05}',
    '.fb-cmp-word{font-size:.72rem;font-weight:600;line-height:1.1}',
    '.fb-cmp-row button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);outline:none}',
    '.fb-cmp-row button:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    /* Interactive Number Line */
    '.nl-stage{padding:14px 12px 12px;border:2px solid var(--line);border-radius:14px;background:var(--card);min-width:0;max-width:100%}',
    '.nl-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch;padding-bottom:4px;max-width:100%}',
    '.nl-scroll{direction:ltr;overscroll-behavior-x:contain;}',
    '.nl-stage{container:numberline / inline-size;}',
    '.nl-window{display:grid;grid-template-columns:44px minmax(0,1fr) 44px;gap:8px;align-items:center;margin-block:6px;}',
    '.nl-window[hidden]{display:none;}',
    '.nl-window button[data-nl-pan]{width:44px;min-width:44px;height:44px;padding:0;font-size:24px;line-height:1;}',
    '.nl-window button[aria-disabled="true"]{opacity:.48;cursor:default;}',
    '.nl-window-ends{display:flex;justify-content:space-between;gap:4px;font-size:.9rem;font-weight:700;line-height:1.4;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;}',
    '.nl-window-map{container-type:inline-size;}',
    '.nl-window-caption{display:none;font-weight:500;}',
    '@container (min-width:10em){.nl-window-caption{display:inline;}}',
    '.nl-window-status{position:absolute;width:1px;height:1px;overflow:hidden;white-space:nowrap;clip-path:inset(50%);}',
    '@container numberline (max-width:15rem){',
    '  .nl-window{grid-template-columns:repeat(2, minmax(0,1fr));}',
    '  .nl-window-map{grid-row:1;grid-column:1 / -1;}',
    '  .nl-window button[data-nl-pan]{width:100%;}',
    '}',
    '.nl-window-scale{position:relative;border-radius:6px;height:10px;margin-top:3px;background:var(--line);}',
    '.nl-window-bar{position:absolute;top:0;height:100%;border-radius:6px;background:var(--accent);border:2px solid var(--accent);box-sizing:border-box;}',
    '.nl-scroll .nl-stop{box-sizing:border-box;min-width:44px;width:max-content;max-width:none;white-space:nowrap;line-height:1.25;font-variant-numeric:tabular-nums;}',
    '.nl-scroll .nl-stop:focus-visible, .nl-window button:focus-visible{outline:3px solid var(--focus, var(--accent));outline-offset:2px;}',
    '.nl-scroll .nl-arcs{min-height:max(42px, 2.8rem);}',
    '.nl-scroll .nl-arc-lbl{transform:translateY(-65%);line-height:1.35;flex:none;}',
    '.nl-scroll .nl-arc:not(:last-child) .nl-arc-lbl{display:none;}',
    '@media (forced-colors:active){.nl-window-scale{outline:1px solid CanvasText;}.nl-window-bar{background:Highlight;border-color:Highlight;forced-color-adjust:none;}}',
    '.nl-hops-trail{display:flex;flex-wrap:wrap;gap:6px;min-height:28px;margin-bottom:8px;align-items:center}',
    '.nl-hop-pill{padding:2px 9px;border-radius:999px;border:1.5px solid var(--accent);background:var(--soft);font-size:.86rem;font-weight:700;font-variant-numeric:tabular-nums}',
    '.nl-track-wrap{position:relative;padding:10px 24px 8px;width:100%;box-sizing:border-box}',
    '.nl-arcs{position:relative;height:38px;width:100%;margin-bottom:4px;pointer-events:none}',
    '.nl-arc{position:absolute;bottom:0;height:24px;border:2.5px solid var(--accent);border-bottom:0;border-radius:999px 999px 0 0;box-sizing:border-box;display:flex;align-items:flex-start;justify-content:center}',
    '.nl-arc-neg{border-style:dashed}',
    '.nl-arc-lbl{transform:translateY(-14px);font-size:.74rem;font-weight:700;padding:0 4px;border-radius:999px;background:var(--card);color:var(--accent);white-space:nowrap;font-variant-numeric:tabular-nums}',
    '.nl-rail{position:relative;height:6px;border-radius:4px;background:var(--ink)}',
    '.nl-marker{position:absolute;top:-11px;width:28px;height:28px;margin-left:-14px;border-radius:999px;border:3px solid var(--card);background:var(--accent);box-shadow:0 0 0 2px var(--accent);transition:left .14s ease}',
    '.nl-start-dot{position:absolute;top:-5px;width:16px;height:16px;margin-left:-8px;border-radius:999px;border:2px solid var(--ink);background:var(--card)}',
    '.nl-stops{position:relative;width:100%;height:56px;margin-top:14px}',
    '.nl-stop{position:absolute;top:0;transform:translateX(-50%);min-width:36px;min-height:48px;padding:6px 3px;border:1.5px solid transparent;border-radius:8px;background:transparent;color:var(--ink);font-size:.82rem;font-weight:700;font-variant-numeric:tabular-nums;display:flex;flex-direction:column;align-items:center;gap:4px}',
    '.nl-stop::before{content:"";display:block;width:2px;height:10px;background:var(--ink)}',
    '.nl-stop-unlabeled{min-width:28px;padding-top:6px}',
    '.nl-stop-unlabeled::before{height:12px;background:var(--muted)}',
    '.nl-stop-unlabeled[aria-pressed=true]::before{width:3px;background:var(--accent)}',
    '.nl-stop[aria-pressed=true]{border-color:var(--accent);background:var(--soft);color:var(--accent);outline:none}',
    '.nl-stop:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    '.nl-hop-btns{display:flex;flex-wrap:wrap;gap:8px}',
    '.nl-hop-btns button{min-height:44px;min-width:58px;font-weight:700;font-variant-numeric:tabular-nums}',
    /* Balance-Scale Equations */
    '.bal-stage{padding:16px 12px 12px;border:2px solid var(--line);border-radius:14px;background:var(--card);display:grid;gap:12px}',
    '.bal-eq{margin:0;text-align:center;font-size:1.55rem;font-weight:700;letter-spacing:.02em;font-variant-numeric:tabular-nums}',
    '.bal-beam-wrap{display:grid;justify-items:center;gap:4px;padding:8px 0}',
    '.bal-beam{width:100%;display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:end;padding-bottom:10px;border-bottom:6px solid var(--ink);transition:transform .16s ease}',
    '.bal-beam[data-tilt="left"]{transform:rotate(-3deg)}',
    '.bal-beam[data-tilt="right"]{transform:rotate(3deg)}',
    '.bal-pan{min-height:92px;padding:10px;border:2px solid var(--line);border-radius:12px;background:var(--soft);display:flex;flex-direction:column;gap:8px}',
    '.bal-pan-label{margin:0;font-size:.85rem;font-weight:700;color:var(--muted);text-align:center}',
    '.bal-items{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center;min-height:48px}',
    '.bal-xbox{min-width:40px;height:40px;padding:0 10px;border-radius:8px;border:2.5px solid var(--accent);background:var(--accent);color:var(--accent-ink);font-weight:700;font-size:1.05rem;display:inline-flex;align-items:center;justify-content:center}',
    '.bal-unit{min-width:26px;height:26px;padding:0 6px;border-radius:6px;border:2px solid var(--ink);background:var(--card);color:var(--ink);font-weight:700;font-size:.82rem;display:inline-flex;align-items:center;justify-content:center}',
    '.bal-unit-neg{border-style:dashed;color:var(--warn)}',
    '.bal-fulcrum{width:0;height:0;border-left:18px solid transparent;border-right:18px solid transparent;border-bottom:24px solid var(--ink)}',
    '.bal-ops{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}',
    '.bal-ops button{min-height:44px;font-weight:700}',
    '.bal-custom-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;padding:8px 10px;border:1px solid var(--line);border-radius:10px;background:var(--soft)}',
    '.bal-custom-row label{margin:0;font-weight:700;font-size:.92rem}',
    '.bal-custom-row select,.bal-custom-row input{min-height:44px;font:inherit;font-size:1rem;font-weight:700;padding:4px 8px;border:2px solid var(--line);border-radius:8px;background:var(--card);color:var(--ink)}',
    '.bal-custom-row input{width:76px;text-align:center;font-variant-numeric:tabular-nums}',
    '.bal-custom-row button{min-height:44px;font-weight:700}',
    '.bal-lock-note{margin:0;text-align:center;color:var(--muted);font-size:.9rem;font-weight:600}',
    '.bal-lock-note[hidden]{display:none}',
    '.bal-log{margin:0;padding:8px 12px;list-style:none;border-radius:10px;background:var(--soft);border:1px solid var(--line);display:flex;flex-wrap:wrap;gap:6px 12px;font-size:.9rem;font-variant-numeric:tabular-nums}',
    '.bal-solve-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center}',
    '.bal-solve-row input{width:96px;min-height:44px;text-align:center;font-size:1.15rem;font-weight:700}',
    /* Interactive Clock & Elapsed Time */
    '.clk-stage{padding:14px 12px;border:2px solid var(--line);border-radius:14px;background:var(--card);display:grid;justify-items:center;gap:12px}',
    '.clk-stage:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    '.clk-svg{width:min(220px,100%);height:auto;display:block}',
    '.clk-dial{fill:var(--card);stroke:var(--ink);stroke-width:4}',
    '.clk-mark-hr{stroke:var(--ink);stroke-width:3;stroke-linecap:round}',
    '.clk-mark-min{stroke:var(--muted);stroke-width:1.4;stroke-linecap:round}',
    '.clk-num{fill:var(--ink);font-size:16px;font-weight:700;font-family:inherit}',
    '.clk-min-ring{fill:var(--muted);font-size:9.5px;font-weight:700;font-family:inherit}',
    '.clk-min-ring[hidden]{display:none}',
    '.clk-hand-hour{stroke:var(--ink);stroke-width:6.5;stroke-linecap:round}',
    '.clk-hand-min{stroke:var(--accent);stroke-width:4;stroke-linecap:round}',
    '.clk-pivot{fill:var(--ink)}',
    '.clk-digital-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:center}',
    '.clk-digital{margin:0;padding:8px 16px;border-radius:10px;border:2px solid var(--ink);background:var(--soft);font-size:1.45rem;font-weight:700;letter-spacing:.04em;font-variant-numeric:tabular-nums}',
    '.clk-digital[hidden]{display:none}',
    '.clk-hops{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}',
    '.clk-hops button{min-width:48px;min-height:44px;padding:6px 11px;font-weight:700;font-variant-numeric:tabular-nums}',
    '.clk-trail{display:flex;flex-wrap:wrap;gap:6px;min-height:26px;align-items:center;justify-content:center}',
    '.clk-pill{padding:2px 9px;border-radius:999px;border:1.5px solid var(--accent);background:var(--soft);font-size:.84rem;font-weight:700;font-variant-numeric:tabular-nums}',
    /* Area Model & Multiplication Arrays */
    '.am-stage{padding:14px 12px;border:2px solid var(--line);border-radius:14px;background:var(--card);display:grid;gap:12px}',
    '.am-eq{margin:0;text-align:center;font-size:1.35rem;font-weight:700;font-variant-numeric:tabular-nums}',
    '.am-ctrls{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;align-items:center}',
    '.am-dim-grp{display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border:1.5px solid var(--line);border-radius:10px;background:var(--soft)}',
    '.am-dim-lbl{font-weight:700;font-size:.94rem;min-width:74px;text-align:center;font-variant-numeric:tabular-nums}',
    '.am-dim-grp button{min-width:44px;min-height:44px;font-weight:700;font-size:1.05rem}',
    '.am-grid-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%;display:flex}',
    '.am-grid{display:grid;gap:3px;padding:6px;border:2px solid var(--ink);border-radius:10px;background:var(--soft);margin-inline:auto}',
    '.am-cell{width:36px;height:36px;min-width:36px;min-height:36px;padding:0;box-sizing:border-box;border:1.5px solid var(--line);border-radius:5px;background:var(--card);color:var(--ink);cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:.72rem;font-weight:700}',
    '.am-cell-b5r{border-bottom:3px solid var(--ink)}',
    '.am-cell-b5c{border-right:3px solid var(--ink)}',
    '.am-cell[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}',
    '.am-cell:focus-visible{outline:3px solid var(--focus);outline-offset:1px}',
    '.am-split-wrap{display:grid;grid-template-columns:auto 1fr;gap:8px;align-items:stretch}',
    '.am-side-dim{display:flex;align-items:center;justify-content:center;padding:0 10px;font-size:1.25rem;font-weight:700;font-variant-numeric:tabular-nums}',
    '.am-split-main{display:grid;gap:6px;min-width:0}',
    '.am-top-dims{display:flex;gap:8px;align-items:center;font-size:1.05rem;font-weight:700;font-variant-numeric:tabular-nums}',
    '.am-top-part{text-align:center;padding:2px 6px;border-bottom:2px solid var(--ink)}',
    '.am-boxes{display:flex;gap:8px;align-items:stretch;flex-wrap:wrap}',
    '.am-box{min-width:130px;padding:12px;border:2px solid var(--ink);border-radius:10px;background:var(--soft);display:grid;gap:8px;justify-items:center}',
    '.am-box[data-state="ok"]{border-color:var(--accent)}',
    '.am-box[data-state="retry"]{border-style:dashed}',
    '.am-box-title{margin:0;font-weight:700;font-size:.96rem;text-align:center;font-variant-numeric:tabular-nums}',
    '.am-box input,.am-sum-row input{width:96px;min-height:44px;text-align:center;font-size:1.15rem;font-weight:700;font-variant-numeric:tabular-nums}',
    '.am-sum-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;font-size:1.08rem;font-weight:700;font-variant-numeric:tabular-nums}',
    '.am-grid-2x2{display:grid;grid-template-columns:auto repeat(2,minmax(120px,1fr));gap:8px;align-items:stretch}',
    '.am-side-part{display:flex;align-items:center;justify-content:center;padding:4px 8px;font-size:1.1rem;font-weight:700;font-variant-numeric:tabular-nums}',
    '.clk-read-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;font-weight:700}',
    '.clk-read-row input,.clk-read-row select{min-height:44px;font-size:1.15rem;font-weight:700;text-align:center;padding:4px 10px}',
    '.clk-read-row input{width:116px}',
    '@media (pointer:coarse){.am-cell{width:44px;height:44px;min-width:44px;min-height:44px}.nl-stop{min-width:44px}}',
    '@media (max-width:480px){.am-grid-2x2{grid-template-columns:auto repeat(2,minmax(0,1fr));gap:6px}.am-box{min-width:0;padding:8px}.am-box input{max-width:100%}.b10-mat{grid-template-columns:minmax(0,1fr)}}',
    '@media (prefers-reduced-motion:reduce){.nl-marker,.bal-beam{transition:none}}',
    '@media (forced-colors:active){.b10-flat,.b10-rod,.b10-cube,.fb-part[aria-pressed=true],.fb-part.fb-on,.fb-denoms button[aria-pressed=true],.fb-cmp-row button[aria-pressed=true],.fb-side-pill.fb-side-left,.fb-eq-slot[data-filled="true"],.nl-stop[aria-pressed=true],.nl-marker,.bal-xbox,.am-cell[aria-pressed=true]{forced-color-adjust:none;background:Highlight;color:HighlightText;border-color:CanvasText}.fb-strip,.fb-cmp-stage,.fb-eq-chip,.fb-eq-slot,.fb-side-pill.fb-side-right,.b10-col,.b10-delta,.nl-stage,.bal-stage,.bal-pan,.bal-custom-row,.bal-custom-row select,.bal-custom-row input,.clk-stage,.clk-digital,.am-stage,.am-grid,.am-box{border:2px solid CanvasText}.fb-side-pill.fb-side-right,.fb-eq-chip.fb-side-right,.fb-bar-block[data-fb-bar-side="right"]{border-style:dashed}.clk-dial{fill:Canvas;stroke:CanvasText}.clk-mark-hr,.clk-mark-min,.clk-hand-hour{stroke:CanvasText}.clk-hand-min{stroke:Highlight}.clk-num,.clk-pivot{fill:CanvasText}.nl-rail,.nl-stop::before{background:CanvasText}.bal-beam{border-bottom-color:CanvasText}.bal-fulcrum{border-bottom-color:CanvasText}[data-read-aloud-btn][aria-pressed=true]{forced-color-adjust:none;background:Highlight;color:HighlightText;border:2px solid Highlight}}',
    '.mn-read-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.math-model-table-disclosure{margin:4px 0 0;border:1.5px solid var(--line);border-radius:12px;padding:8px 12px;background:var(--soft);color:var(--ink);font-size:.92rem}',
    '.math-model-table-disclosure summary{cursor:pointer;font-weight:700;min-height:36px;display:flex;align-items:center;color:var(--ink)}',
    '.math-model-table-disclosure summary:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    '.math-model-text-summary{margin:6px 0;font-weight:600}',
    '.math-model-data-table{width:100%;border-collapse:collapse;margin-top:6px;font-size:.88rem}',
    '.math-model-data-table caption{text-align:left;font-weight:700;margin-bottom:4px}',
    '.math-model-data-table th,.math-model-data-table td{border:1px solid var(--line);padding:5px 8px;text-align:left;vertical-align:top}',
    '@media (forced-colors:active){.math-model-table-disclosure,.math-model-data-table th,.math-model-data-table td{background:Canvas;color:CanvasText;border-color:CanvasText}.math-model-table-disclosure summary:focus-visible{outline:3px solid Highlight;outline-offset:2px}}',
    '[data-read-aloud-btn]{min-height:44px;min-width:44px;padding:6px 12px;font-size:.92rem;border-radius:10px}',
    '[data-read-aloud-btn][aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);font-weight:700;outline:none}',
    '[data-read-aloud-btn]:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    '@media print{.mn-actions button,.mn-read-row,[data-read-aloud-btn],.b10-ctrls,.b10-trades,.fb-denoms,.fb-stepper,.nl-hop-btns,.bal-ops,.bal-custom-row,.clk-hops,.clk-digital-row button,.am-ctrls{display:none!important}}',
  ].join('\n');

  function str(v, max) {
    var s = v == null ? '' : String(v);
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      out += (c < 32 || c === 127) ? ' ' : s.charAt(i);
    }
    return out.replace(/\s+/g, ' ').trim().slice(0, max || 240);
  }

  function clone(v) {
    return JSON.parse(JSON.stringify(v), function (k, val) {
      return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : val;
    });
  }

  function fnv1a(text) {
    var h = 2166136261;
    var s = String(text || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16).padStart(8, '0');
  }

  function slug(text, max) {
    var raw = str(text, 80);
    var s = '';
    try {
      s = raw.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');
    } catch (_) {
      s = raw.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    }
    if (!s && raw) s = 'math-manipulatives-' + fnv1a(raw);
    return (s || 'math-manipulatives').slice(0, max || 44).replace(/-+$/, '') || 'math-manipulatives';
  }

  function codeName(raw) {
    return str(raw, 40);
  }

  function fileName(title, mode, learner) {
    var base = slug(title, 44) + (mode === 'probe' ? '-check' : '');
    var who = learner ? '__' + slug(learner, 24) : '';
    return base + who + '.html';
  }

  function withCodeName(html, learner) {
    if (typeof html !== 'string') return html;
    var clean = codeName(learner);
    var tag = '<script type="application/json" id="packet-manifest">';
    var start = html.indexOf(tag);
    if (start < 0) return html;
    var bodyStart = start + tag.length;
    var end = html.indexOf('</script>', bodyStart);
    if (end < 0) return html;
    try {
      var obj = JSON.parse(html.slice(bodyStart, end), function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
      if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return html;
      if (clean) obj.learner = clean;
      else if (Object.prototype.hasOwnProperty.call(obj, 'learner')) delete obj.learner;
      else return html;
      var json = JSON.stringify(obj)
        .replace(/</g, '\\u003c')
        .replace(/>/g, '\\u003e')
        .replace(/&/g, '\\u0026')
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029');
      return html.slice(0, bodyStart) + json + html.slice(end);
    } catch (_) {
      return html;
    }
  }

  // ---------------------------------------------------------------------------
  // Adapter 1: Base-Ten Blocks (manip_base_ten)
  // ---------------------------------------------------------------------------
  function renderBaseTen(item, ctx) {
    var init = item.start && typeof item.start === 'object' ? item.start : {};
    var maxH = 9;
    var maxT = Math.max(20, Math.floor(Number(init.tens) || 0) + 5);
    var maxO = Math.max(20, Math.floor(Number(init.ones) || 0) + 5);
    var rawLabelMode = ctx && ctx.check
      ? 'never'
      : (item && item.manipLabelMode)
        || (ctx && ctx.manipLabelMode)
        || (ctx && ctx.lesson && ctx.lesson.manipLabelMode)
        || 'after';
    var labelMode = rawLabelMode === 'always' ? 'always' : rawLabelMode === 'never' ? 'never' : 'after';
    var initH = Math.max(0, Math.min(maxH, Math.floor(Number(init.hundreds) || 0)));
    var initT = Math.max(0, Math.min(maxT, Math.floor(Number(init.tens) || 0)));
    var initO = Math.max(0, Math.min(maxO, Math.floor(Number(init.ones) || 0)));
    var hasStartBlocks = initH > 0 || initT > 0 || initO > 0;
    var state = { h: initH, t: initT, o: initO };
    var delta = { h: 0, t: 0, o: 0 };
    var lastAction = '';
    var exact = item.match === 'exact';
    var hideTotal = !!ctx.check || labelMode === 'never' || (item.hideTotal === true ? true : (item.hideTotal === false ? false : (labelMode !== 'always')));
    var totalRevealed = labelMode === 'always' && !hideTotal;
    var targetVal = Math.max(0, Math.floor(Number(item.targetValue != null ? item.targetValue : item.target) || 0));
    var targetH = item.targetBlocks ? Math.floor(Number(item.targetBlocks.hundreds) || 0) : Math.floor(targetVal / 100);
    var targetT = item.targetBlocks ? Math.floor(Number(item.targetBlocks.tens) || 0) : Math.floor((targetVal % 100) / 10);
    var targetO = item.targetBlocks ? Math.floor(Number(item.targetBlocks.ones) || 0) : (targetVal % 10);
    var locked = false;
    var tradeNeed = '';

    var totalOf = function () { return state.h * 100 + state.t * 10 + state.o; };
    var fmtPlaceList = function (hN, tN, oN) {
      var ps = [];
      if (hN > 0) ps.push(hN + (hN === 1 ? ' hundred' : ' hundreds'));
      if (tN > 0) ps.push(tN + (tN === 1 ? ' ten' : ' tens'));
      if (oN > 0) ps.push(oN + (oN === 1 ? ' one' : ' ones'));
      return ps.join(', ');
    };
    var wrap = ctx.el('div', { class: 'mn-wrap', 'data-manip': 'base_ten', 'data-mn-label-mode': labelMode });
    wrap.appendChild(ctx.el('p', { class: 'mn-prompt', 'data-mn-prompt': '', text: item.prompt || ('Build ' + targetVal + ' with base-ten blocks.') }));
    if (exact && !ctx.check) {
      wrap.appendChild(ctx.el('p', { class: 'mn-sub', text: 'Use regrouping so each column has the standard place-value count (fewer than 10 tens and fewer than 10 ones).' }));
    }
    // 2026-11-29: the readout is not a live region. Every change a student makes is sent to ctx.announce with the same
    // sentence, so a live readout made a screen reader say it twice. The same holds for the other five readouts here.
    var readout = ctx.el('p', { class: 'mn-readout', 'data-b10-readout': '' });
    wrap.appendChild(readout);
    var deltaEl = hasStartBlocks ? ctx.el('p', { class: 'b10-delta', 'data-b10-delta': '' }) : null;
    if (deltaEl) wrap.appendChild(deltaEl);

    var mat = ctx.el('div', { class: 'b10-mat' });
    var colRefs = {};
    var cols = [
      { key: 'h', label: 'Hundreds (100)', cls: 'b10-flat', max: maxH, singular: 'hundred', plural: 'hundreds' },
      { key: 't', label: 'Tens (10)', cls: 'b10-rod', max: maxT, singular: 'ten', plural: 'tens' },
      { key: 'o', label: 'Ones (1)', cls: 'b10-cube', max: maxO, singular: 'one', plural: 'ones' },
    ];
    cols.forEach(function (c) {
      var countEl = ctx.el('span', { class: 'b10-count', 'data-b10-count': c.key, text: '0' });
      var tray = ctx.el('div', { class: 'b10-tray', 'data-b10-tray': c.key, 'aria-hidden': 'true' });
      var minusBtn = ctx.el('button', {
        type: 'button',
        'data-b10-dec': c.key,
        'aria-label': 'Remove 1 ' + c.singular,
        on: { click: function () { if (locked || state[c.key] <= 0) return; state[c.key]--; delta[c.key]--; lastAction = 'Removed 1 ' + c.singular + '.'; paint(true); } },
        text: '\u2212 1',
      });
      var plusBtn = ctx.el('button', {
        type: 'button',
        'data-b10-inc': c.key,
        'aria-label': 'Add 1 ' + c.singular,
        on: { click: function () { if (locked || state[c.key] >= c.max) return; state[c.key]++; delta[c.key]++; lastAction = 'Added 1 ' + c.singular + '.'; paint(true); } },
        text: '+ 1',
      });
      var box = ctx.el('div', { class: 'b10-col', 'data-b10-col': c.key }, [
        ctx.el('div', { class: 'b10-head' }, [ctx.el('p', { class: 'b10-title', text: c.label }), countEl]),
        tray,
        ctx.el('div', { class: 'b10-ctrls' }, [minusBtn, plusBtn]),
      ]);
      colRefs[c.key] = { spec: c, countEl: countEl, tray: tray, minusBtn: minusBtn, plusBtn: plusBtn };
      mat.appendChild(box);
    });
    wrap.appendChild(mat);

    var tradeO2T = ctx.el('button', {
      type: 'button',
      'data-b10-trade': 'o2t',
      on: { click: function () {
        if (locked || state.o < 10 || state.t >= maxT) return;
        state.o -= 10; state.t += 1;
        tradeNeed = '';
        lastAction = 'Traded 10 ones for 1 ten.';
        ctx.support('regroup');
        paint(true);
      } },
      text: 'Trade 10 ones \u2192 1 ten',
    });
    var breakT2O = ctx.el('button', {
      type: 'button',
      'data-b10-trade': 't2o',
      on: { click: function () {
        if (locked || state.t < 1 || state.o + 10 > maxO) return;
        state.t -= 1; state.o += 10;
        tradeNeed = '';
        lastAction = 'Broke 1 ten into 10 ones.';
        ctx.support('regroup');
        paint(true);
      } },
      text: 'Break 1 ten \u2192 10 ones',
    });
    var tradeT2H = ctx.el('button', {
      type: 'button',
      'data-b10-trade': 't2h',
      on: { click: function () {
        if (locked || state.t < 10 || state.h >= maxH) return;
        state.t -= 10; state.h += 1;
        tradeNeed = '';
        lastAction = 'Traded 10 tens for 1 hundred.';
        ctx.support('regroup');
        paint(true);
      } },
      text: 'Trade 10 tens \u2192 1 hundred',
    });
    var breakH2T = ctx.el('button', {
      type: 'button',
      'data-b10-trade': 'h2t',
      on: { click: function () {
        if (locked || state.h < 1 || state.t + 10 > maxT) return;
        state.h -= 1; state.t += 10;
        tradeNeed = '';
        lastAction = 'Broke 1 hundred into 10 tens.';
        ctx.support('regroup');
        paint(true);
      } },
      text: 'Break 1 hundred \u2192 10 tens',
    });
    if (item.allowRegroup !== false) {
      wrap.appendChild(ctx.el('div', { class: 'b10-trades', role: 'group', 'aria-label': 'Regrouping trades' }, [tradeO2T, breakT2O, tradeT2H, breakH2T]));
    }

    var hintBox = null, hintBtn = null;
    if (!ctx.check && item.hint) {
      hintBox = ctx.el('p', { class: 'mn-hint-box', 'data-mn-hint': '', hidden: true, text: item.hint });
      hintBtn = ctx.el('button', {
        type: 'button',
        'data-mn-hint-btn': '',
        'aria-expanded': 'false',
        on: { click: function () {
          var show = hintBox.hidden;
          hintBox.hidden = !show;
          hintBtn.setAttribute('aria-expanded', show ? 'true' : 'false');
          if (show && !locked && typeof ctx.support === 'function') ctx.support('hint');
        } },
        text: 'Show hint',
      });
    }

    var exampleBox = null, exampleBtn = null;
    if (!ctx.check && item.workedExample) {
      exampleBox = ctx.el('p', { class: 'mn-hint-box', 'data-b10-example': '', hidden: true, text: 'Worked example: ' + item.workedExample });
      exampleBtn = ctx.el('button', {
        type: 'button',
        'data-b10-example-btn': '',
        'aria-expanded': 'false',
        on: { click: function () {
          var show = exampleBox.hidden;
          exampleBox.hidden = !show;
          exampleBox.setAttribute('role', 'status');
          exampleBtn.setAttribute('aria-expanded', show ? 'true' : 'false');
          exampleBtn.textContent = show ? 'Hide worked example' : 'See worked example';
          if (typeof ctx.announce === 'function') ctx.announce(show ? ('Worked example shown. ' + exampleBox.textContent) : 'Worked example hidden.');
          if (show && !exampleBox._exLogged && !locked) { exampleBox._exLogged = true; if (typeof ctx.support === 'function') ctx.support('workedExample'); }
        } },
        text: 'See worked example',
      });
    }

    var resetBtn = ctx.el('button', {
      type: 'button',
      'data-b10-reset': '',
      on: { click: function () {
        if (locked) return;
        state.h = initH;
        state.t = initT;
        state.o = initO;
        delta.h = 0;
        delta.t = 0;
        delta.o = 0;
        tradeNeed = '';
        lastAction = 'Blocks reset.';
        paint(true);
      } },
      text: 'Reset blocks',
    });

    var submitBtn = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-mn-submit': '',
      on: { click: function () {
        if (locked || ctx.isDone()) return;
        var val = totalOf();
        var summary = val + ' (' + state.h + 'H ' + state.t + 'T ' + state.o + 'O)';
        if (ctx.check) {
          ctx.answer(summary);
          return;
        }
        var ok = exact
          ? (state.h === targetH && state.t === targetT && state.o === targetO)
          : (val === targetVal);
        tradeNeed = '';
        var retryMsg = 'Check your hundreds, tens, and ones columns and try again.';
        if (!ok && exact && val === targetVal) {
          tradeNeed = state.o >= 10 ? 'o2t' : (state.t >= 10 ? 't2h' : '');
          retryMsg = 'Your blocks match the target value, but they are not regrouped yet. Use the highlighted Trade button so each column has fewer than 10 blocks.';
          if (typeof ctx.support === 'function') ctx.support('diag_regroup_trade');
        } else if (!ok && targetVal < 100 && state.h === 0 && targetT !== targetO && state.t === targetO && state.o === targetT) {
          retryMsg = 'You placed ' + state.t + ' tens and ' + state.o + ' ones (' + val + '). Check the tens digit first, then the ones digit.';
          if (typeof ctx.support === 'function') ctx.support('diag_digit_swap');
        } else if (!ok && targetH > 0 && targetT === 0 && state.h === 0 && state.t === targetH && state.o === targetO) {
          retryMsg = 'Notice the 0 in the tens place: use ' + targetH + ' hundreds and 0 tens, not ' + targetH + ' tens.';
          if (typeof ctx.support === 'function') ctx.support('diag_zero_placeholder');
        } else if (!ok && val < targetVal) {
          retryMsg = 'Your mat needs more value. Check your hundreds, tens, and ones columns, add blocks, and try again.';
        } else if (!ok && val > targetVal) {
          var initTotal = (Math.floor(Number(init.hundreds) || 0) * 100) + (Math.floor(Number(init.tens) || 0) * 10) + Math.floor(Number(init.ones) || 0);
          if (initTotal > targetVal && state.o < targetO && state.t >= 1 && state.o + 10 <= maxO) {
            tradeNeed = 't2o';
            retryMsg = 'Need more ones before taking away? Use the highlighted Break 1 ten \u2192 10 ones button, then remove the ones you need.';
            if (typeof ctx.support === 'function') ctx.support('diag_regroup_trade');
          } else if (initTotal > targetVal && state.t < targetT && state.h >= 1 && state.t + 10 <= maxT) {
            tradeNeed = 'h2t';
            retryMsg = 'Need more tens before taking away? Use the highlighted Break 1 hundred \u2192 10 tens button, then subtract.';
            if (typeof ctx.support === 'function') ctx.support('diag_regroup_trade');
          } else {
            retryMsg = 'Your mat has too much value. Check your hundreds, tens, and ones columns, remove blocks, and try again.';
          }
        }
        if (ok && labelMode === 'after') {
          totalRevealed = true;
          paint(false);
        } else if (!ok && tradeNeed) {
          paint(false);
        }
        var expParts = [];
        if (state.h > 0) expParts.push(String(state.h * 100));
        if (state.t > 0) expParts.push(String(state.t * 10));
        if (state.o > 0 || !expParts.length) expParts.push(String(state.o));
        var expandedBridge = expParts.length > 1 ? (' (' + expParts.join(' + ') + ' = ' + val + ')') : '';
        var targetLabel = targetVal + ' (' + targetH + ' hundreds, ' + targetT + ' tens, ' + targetO + ' ones)';
        ctx.answer(summary, ok, {
          correctText: 'Right! Your blocks show ' + val + expandedBridge + '.',
          retryText: retryMsg,
          missedText: 'Target model: ' + targetLabel + '.',
        });
      } },
      text: ctx.check ? 'Submit blocks' : 'Check blocks',
    });

    wrap.appendChild(ctx.el('div', { class: 'mn-actions' }, [submitBtn, resetBtn, hintBtn, exampleBtn]));
    if (hintBox) wrap.appendChild(hintBox);
    if (exampleBox) wrap.appendChild(exampleBox);
    ctx.root.appendChild(wrap);

    var paint = function (say) {
      var hideCounts = !!ctx.check || labelMode === 'never';
      cols.forEach(function (c) {
        var r = colRefs[c.key];
        var n = state[c.key];
        r.countEl.hidden = hideCounts;
        r.countEl.textContent = hideCounts ? '' : String(n);
        r.minusBtn.disabled = locked || n <= 0;
        r.plusBtn.disabled = locked || n >= c.max;
        while (r.tray.firstChild) r.tray.removeChild(r.tray.firstChild);
        for (var i = 0; i < n; i++) r.tray.appendChild(ctx.el('span', { class: c.cls }));
      });
      if (deltaEl) {
        var addedStr = fmtPlaceList(Math.max(0, delta.h), Math.max(0, delta.t), Math.max(0, delta.o));
        var removedStr = fmtPlaceList(Math.max(0, -delta.h), Math.max(0, -delta.t), Math.max(0, -delta.o));
        deltaEl.textContent = (addedStr && removedStr)
          ? ('Added so far: ' + addedStr + ' \u00b7 Removed so far: ' + removedStr)
          : addedStr
            ? ('Added so far: ' + addedStr)
            : removedStr
              ? ('Removed so far: ' + removedStr)
              : 'Changes from start: none yet';
      }
      var hideHundredsTrade = targetVal < 100 && initH === 0 && state.h === 0 && state.t < 10;
      tradeT2H.hidden = hideHundredsTrade;
      breakH2T.hidden = hideHundredsTrade;
      tradeO2T.disabled = locked || state.o < 10 || state.t >= maxT;
      breakT2O.disabled = locked || state.t < 1 || state.o + 10 > maxO;
      tradeT2H.disabled = locked || state.t < 10 || state.h >= maxH;
      breakH2T.disabled = locked || state.h < 1 || state.t + 10 > maxT;
      if (tradeO2T.classList) tradeO2T.classList.toggle('b10-trade-pulse', !ctx.check && !locked && tradeNeed === 'o2t' && !tradeO2T.disabled);
      if (breakT2O.classList) breakT2O.classList.toggle('b10-trade-pulse', !ctx.check && !locked && tradeNeed === 't2o' && !breakT2O.disabled);
      if (tradeT2H.classList) tradeT2H.classList.toggle('b10-trade-pulse', !ctx.check && !locked && tradeNeed === 't2h' && !tradeT2H.disabled);
      if (breakH2T.classList) breakH2T.classList.toggle('b10-trade-pulse', !ctx.check && !locked && tradeNeed === 'h2t' && !breakH2T.disabled);
      resetBtn.disabled = locked;
      submitBtn.disabled = locked;
      var activeEl = ctx.root.ownerDocument && ctx.root.ownerDocument.activeElement;
      if (activeEl && activeEl.disabled && ctx.root.contains(activeEl) && !locked) {
        var nextFocus = activeEl.getAttribute('data-b10-dec') ? colRefs[activeEl.getAttribute('data-b10-dec')].plusBtn
          : activeEl.getAttribute('data-b10-inc') ? colRefs[activeEl.getAttribute('data-b10-inc')].minusBtn
          : submitBtn;
        try { if (nextFocus && !nextFocus.disabled) nextFocus.focus(); else submitBtn.focus(); } catch (_) {}
      }
      var showTotal = !ctx.check && labelMode !== 'never' && (!hideTotal || totalRevealed || locked);
      var line = hideCounts
        ? ('Count the blocks in each column on the mat, then press ' + (ctx.check ? 'Submit blocks' : 'Check blocks') + '.')
        : showTotal
          ? ('Total shown: ' + totalOf() + ' (' + state.h + ' hundreds, ' + state.t + ' tens, ' + state.o + ' ones)')
          : ('Mat: ' + state.h + ' hundreds, ' + state.t + ' tens, ' + state.o + ' ones');
      readout.textContent = line;
      if (say) ctx.announce(hideCounts && lastAction ? (lastAction + ' ' + line) : line);
    };
    paint(false);

    return {
      reveal: function () {
        locked = true;
        if (!ctx.check && labelMode === 'after') totalRevealed = true;
        if (!ctx.check) {
          state.h = targetH;
          state.t = targetT;
          state.o = targetO;
        }
        paint(false);
      },
    };
  }

  // ---------------------------------------------------------------------------
  // Adapter 2: Fraction Bars (manip_fraction_bars)
  // ---------------------------------------------------------------------------
  function renderFractionBars(item, ctx) {
    var mode = item.task === 'compare' ? 'compare' : item.task === 'add' ? 'add' : 'build';
    var rawLabelMode = ctx && ctx.check
      ? 'never'
      : (item && item.fractionLabelMode)
        || (ctx && ctx.fractionLabelMode)
        || (ctx && ctx.lesson && ctx.lesson.fractionLabelMode)
        || 'after';
    var labelMode = rawLabelMode === 'always' ? 'always' : rawLabelMode === 'never' ? 'never' : 'after';
    var labelsRevealed = labelMode === 'always';
    var showUnitLabels = function () { return labelMode === 'always' || (labelMode === 'after' && labelsRevealed); };
    var sizeLabel = function (parts) {
      var pieces = parts + (parts === 1 ? ' part' : ' parts');
      return showUnitLabels() ? pieces + ' · 1/' + parts + ' each' : pieces;
    };

    var denoms = Array.isArray(item.denominators) && item.denominators.length ? item.denominators.slice() : [2, 3, 4, 6, 8, 12];
    var denom = denoms.indexOf(Number(item.startDenom)) >= 0 ? Number(item.startDenom) : denoms[0];
    var shaded = [];
    var chosenCmp = '';
    var locked = false;
    var showAlignGuide = false;

    var targetNum = Math.max(0, Math.floor(Number(item.targetNum) || 0));
    var targetDen = Math.max(1, Math.floor(Number(item.targetDen) || 1));
    var matchMode = item.match === 'exact' ? 'exact' : 'equivalent';

    var refSpecs = Array.isArray(item.referenceBars)
      ? item.referenceBars.filter(function (rb) { return rb && Number(rb.den) > 0; })
      : [];
    var cmpLeftFrac = refSpecs[0] ? (Math.floor(Number(refSpecs[0].num) || 0) + '/' + Math.floor(Number(refSpecs[0].den))) : '';
    var cmpRightFrac = refSpecs[1] ? (Math.floor(Number(refSpecs[1].num) || 0) + '/' + Math.floor(Number(refSpecs[1].den))) : '';
    if (mode === 'compare' && (!cmpLeftFrac || !cmpRightFrac)) {
      var wm = /(\d+\s*\/\s*\d+)\s*(?:[?<=>]|and)\s*(\d+\s*\/\s*\d+)/i.exec(String(item.word || '') + ' ' + String(item.prompt || ''));
      if (wm) {
        if (!cmpLeftFrac) cmpLeftFrac = wm[1].replace(/\s+/g, '');
        if (!cmpRightFrac) cmpRightFrac = wm[2].replace(/\s+/g, '');
      }
    }
    var cmpSideInfo = function (barIdx, rb) {
      if (mode !== 'compare') return null;
      var fracTxt = rb ? (Math.floor(Number(rb.num) || 0) + '/' + Math.floor(Number(rb.den))) : (barIdx === 0 ? cmpLeftFrac : cmpRightFrac);
      var side = barIdx === 0 ? 'left' : 'right';
      return {
        side: side,
        pillText: barIdx === 0 ? 'Bar 1 (left)' : 'Bar 2 (right)',
        fracText: fracTxt || (rb && rb.label) || ('Bar ' + (barIdx + 1)),
      };
    };
    var cmpShaded = refSpecs.map(function () { return []; });
    var hasCompareTestBars = function () {
      return mode === 'compare' && labelMode === 'after' && !labelsRevealed && refSpecs.length > 0;
    };

    var wrap = ctx.el('div', {
      class: 'mn-wrap',
      'data-manip': 'fraction_bars',
      'data-fb-label-mode': labelMode,
      'data-fb-labels': showUnitLabels() ? 'shown' : 'hidden',
    });
    wrap.appendChild(ctx.el('p', { class: 'mn-prompt', 'data-mn-prompt': '', text: item.prompt || ('Shade ' + targetNum + '/' + targetDen + ' on the fraction bar.') }));

    var buildBarHeader = function (labelText, sideInfo, subNote) {
      if (!sideInfo) return ctx.el('p', { class: 'fb-bar-label', text: subNote ? (labelText + ' ' + subNote) : labelText });
      var kids = [
        ctx.el('span', { class: 'fb-side-pill fb-side-' + sideInfo.side, 'data-fb-side': sideInfo.side, text: sideInfo.pillText }),
        ctx.el('span', { text: sideInfo.fracText }),
      ];
      if (subNote) kids.push(ctx.el('span', { class: 'fb-bar-sub', text: subNote }));
      return ctx.el('p', { class: 'fb-bar-label fb-bar-label-row' }, kids);
    };

    // Narrow pieces show a stacked fraction. The text and the button's
    // accessible label stay independent of the amount of space on screen.
    function unitLabel(den) {
      return ctx.el('span', { class: 'fb-unit', 'aria-hidden': 'true' }, [
        ctx.el('span', { text: '1' }),
        ctx.el('span', { class: 'fb-unit-line', text: '/' }),
        ctx.el('span', { text: String(den) }),
      ]);
    }

    var buildStaticBar = function (labelText, num, den, showLabels, sideInfo) {
      var ariaHead = sideInfo ? (sideInfo.pillText + ' ' + sideInfo.fracText) : labelText;
      var strip = ctx.el('div', {
        class: 'fb-strip',
        role: 'img',
        'aria-label': showLabels
          ? (ariaHead + ': ' + num + ' of ' + den + ' parts shaded')
          : (ariaHead + ': ' + den + ' equal parts, ' + num + ' shaded'),
      });
      for (var i = 0; i < den; i++) {
        strip.appendChild(ctx.el('span', {
          class: 'fb-part fb-part-static' + (i < num ? ' fb-on' : ''),
        }, showLabels ? [unitLabel(den)] : []));
      }
      var blockAttrs = { class: 'fb-bar-block', 'data-fb-ref': '' };
      if (sideInfo) blockAttrs['data-fb-bar-side'] = sideInfo.side;
      return ctx.el('div', blockAttrs, [
        buildBarHeader(labelText, sideInfo, ''),
        strip,
      ]);
    };

    var buildInteractiveTestBar = function (barIdx, rb, focusInfo) {
      var den = Math.max(1, Math.floor(Number(rb.den)));
      var barShaded = cmpShaded[barIdx] || [];
      var baseLabel = rb.label || (rb.num + '/' + rb.den);
      var sideInfo = cmpSideInfo(barIdx, rb);
      var ariaHead = sideInfo ? (sideInfo.pillText + ' ' + sideInfo.fracText) : baseLabel;
      var strip = ctx.el('div', {
        class: 'fb-strip',
        role: 'toolbar',
        'aria-label': ariaHead + ', ' + den + ' equal parts, optional test bar. Use the arrows to move and Space to shade.',
        'data-fb-test-strip': String(barIdx),
      });
      var partBtns = [];
      for (var i = 0; i < den; i++) {
        (function (idx) {
          var on = barShaded.indexOf(idx) >= 0;
          var pb = ctx.el('button', {
            type: 'button',
            class: 'fb-part',
            'data-fb-test-part': barIdx + '-' + idx,
            tabindex: idx === 0 ? '0' : '-1',
            'aria-pressed': on ? 'true' : 'false',
            'aria-label': (sideInfo ? sideInfo.pillText : ('Bar ' + (barIdx + 1))) + ', part ' + (idx + 1) + ' of ' + den + (on ? ', shaded' : ', unshaded'),
            on: {
              click: function () {
                if (locked) return;
                var pos = barShaded.indexOf(idx);
                if (pos >= 0) barShaded.splice(pos, 1); else barShaded.push(idx);
                paint(true, { testBar: barIdx, partIdx: idx });
              },
              focus: function () { focusPart(partBtns, partBtns[idx]); },
              keydown: function (e) { movePart(e, partBtns, partBtns[idx]); },
            },
            text: '',
          });
          pb.disabled = locked;
          partBtns.push(pb);
          strip.appendChild(pb);
        })(i);
      }
      var blockAttrs = { class: 'fb-bar-block', 'data-fb-test-bar': String(barIdx) };
      if (sideInfo) blockAttrs['data-fb-bar-side'] = sideInfo.side;
      return ctx.el('div', blockAttrs, [
        buildBarHeader(baseLabel, sideInfo, '(optional: tap parts to model)'),
        strip,
      ]);
    };

    var refList = refSpecs.length ? ctx.el('div', { class: 'fb-ref-list' }) : null;
    if (refList && mode === 'compare') wrap.appendChild(refList);

    var renderRefs = function (focusInfo) {
      if (!refList) return;
      while (refList.firstChild) refList.removeChild(refList.firstChild);
      if (mode === 'compare') {
        if (labelMode === 'never') {
          refList.hidden = true;
          refList.setAttribute('data-fb-compare-bars', 'hidden');
          return;
        }
        refList.hidden = false;
        if (hasCompareTestBars()) {
          refList.setAttribute('data-fb-compare-bars', 'interactive');
          refSpecs.forEach(function (rb, bi) {
            refList.appendChild(buildInteractiveTestBar(bi, rb, focusInfo));
          });
          if (focusInfo && typeof focusInfo === 'object' && typeof focusInfo.testBar === 'number' && !locked) {
            var focusTarget = refList.querySelector('[data-fb-test-part="' + focusInfo.testBar + '-' + focusInfo.partIdx + '"]');
            if (focusTarget && !focusTarget.disabled) {
              try { focusTarget.focus(); } catch (_) {}
            }
          }
        } else {
          refList.setAttribute('data-fb-compare-bars', 'proof');
          refSpecs.forEach(function (rb, bi) {
            refList.appendChild(buildStaticBar(rb.label || (rb.num + '/' + rb.den), Math.floor(Number(rb.num) || 0), Math.floor(Number(rb.den)), showUnitLabels(), cmpSideInfo(bi, rb)));
          });
        }
        return;
      }
      refList.hidden = false;
      var unitVis = showUnitLabels();
      refSpecs.forEach(function (rb) {
        refList.appendChild(buildStaticBar(rb.label || (rb.num + '/' + rb.den), Math.floor(Number(rb.num) || 0), Math.floor(Number(rb.den)), unitVis, null));
      });
    };

    var readout = ctx.el('p', { class: 'mn-readout', 'data-fb-readout': '' });
    wrap.appendChild(readout);

    function focusPart(buttons, active) {
      buttons.forEach(function (b) { b.tabIndex = b === active ? 0 : -1; });
    }
    function movePart(e, buttons, button) {
      if (locked || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      var i = buttons.indexOf(button);
      if (e.key === 'Home') i = 0;
      else if (e.key === 'End') i = buttons.length - 1;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') i--;
      else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') i++;
      else return;
      e.preventDefault();
      e.stopPropagation();
      if (buttons[i]) buttons[i].focus();
    }
    var denomBtns = [];
    var workStrip = ctx.el('div', { class: 'fb-strip', role: 'toolbar', 'aria-label': 'Interactive fraction bar. Use the arrows to move and Space to shade or clear a part.', 'data-fb-strip': '' });
    var stepDecBtn = null;
    var stepIncBtn = null;
    var FB_UNIT_WORDS = {
      2: 'half', 3: 'third', 4: 'fourth', 5: 'fifth', 6: 'sixth',
      7: 'seventh', 8: 'eighth', 9: 'ninth', 10: 'tenth', 11: 'eleventh', 12: 'twelfth',
    };
    var fbUnitWord = function (d) {
      var n = Math.round(Number(d));
      return Object.prototype.hasOwnProperty.call(FB_UNIT_WORDS, n) ? FB_UNIT_WORDS[n] : ('1/' + n + ' part');
    };
    var setContiguousShaded = function (count) {
      var n = Math.max(0, Math.min(denom, Math.floor(Number(count) || 0)));
      shaded = [];
      for (var si = 0; si < n; si++) shaded.push(si);
    };
    var cmpBtns = [];
    var cmpEqEl = null;
    var cmpSlotEl = null;

    if (mode === 'compare') {
      var leftTagTxt = labelMode === 'never' ? 'Left' : 'Bar 1 (left)';
      var rightTagTxt = labelMode === 'never' ? 'Right' : 'Bar 2 (right)';
      cmpSlotEl = ctx.el('span', { class: 'fb-eq-slot', 'data-fb-eq-slot': '', 'data-filled': 'false', text: '?' });
      cmpEqEl = ctx.el('div', { class: 'fb-cmp-eq', 'data-fb-cmp-equation': '' }, [
        ctx.el('span', { class: 'fb-eq-chip fb-side-left', 'data-fb-eq-side': 'left' }, [
          ctx.el('span', { class: 'fb-eq-side-tag', text: leftTagTxt }),
          ctx.el('span', { class: 'fb-eq-val', 'data-fb-eq-left': '', text: cmpLeftFrac || 'Bar 1' }),
        ]),
        cmpSlotEl,
        ctx.el('span', { class: 'fb-eq-chip fb-side-right', 'data-fb-eq-side': 'right' }, [
          ctx.el('span', { class: 'fb-eq-side-tag', text: rightTagTxt }),
          ctx.el('span', { class: 'fb-eq-val', 'data-fb-eq-right': '', text: cmpRightFrac || 'Bar 2' }),
        ]),
      ]);
      var cmpRow = ctx.el('div', { class: 'fb-cmp-row', role: 'group', 'aria-label': 'Choose comparison symbol' });
      [
        { sym: '<', label: 'Less than (<)', word: 'less than' },
        { sym: '=', label: 'Equal to (=)', word: 'equal to' },
        { sym: '>', label: 'Greater than (>)', word: 'greater than' },
      ].forEach(function (opt) {
        var btnAttrs = {
          type: 'button',
          'data-fb-cmp': opt.sym,
          'aria-label': opt.label,
          'aria-pressed': 'false',
          on: { click: function () {
            if (locked) return;
            chosenCmp = opt.sym;
            paint(true);
          } },
        };
        if (!ctx.check) btnAttrs.title = opt.label;
        var btnKids = [ctx.el('span', { class: 'fb-cmp-sym', 'aria-hidden': 'true', text: opt.sym })];
        if (!ctx.check) btnKids.push(ctx.el('span', { class: 'fb-cmp-word', 'aria-hidden': 'true', text: opt.word }));
        var b = ctx.el('button', btnAttrs, btnKids);
        cmpBtns.push(b);
        cmpRow.appendChild(b);
      });
      wrap.appendChild(ctx.el('div', { class: 'fb-cmp-stage' }, [cmpEqEl, cmpRow]));
    } else {
      if (denoms.length > 1) {
        var denomRow = ctx.el('div', { class: 'fb-denoms', role: 'toolbar', 'aria-label': 'Bar size. Use the arrows to move and Space to select.' }, [
          ctx.el('span', { class: 'fb-bar-label', text: 'Bar size:' }),
        ]);
        denoms.forEach(function (d) {
          var db = ctx.el('button', {
            type: 'button',
            'data-fb-denom': String(d),
            tabindex: d === denom ? '0' : '-1',
            'aria-pressed': String(d === denom),
            on: {
              focus: function () { focusPart(denomBtns, db); },
              keydown: function (e) { movePart(e, denomBtns, db); },
              click: function () {
                if (locked || denom === d) return;
                focusPart(denomBtns, db);
                denom = d;
                shaded = [];
                paint(true, { denomChanged: true });
              },
            },
            text: sizeLabel(d),
          });
          denomBtns.push(db);
          denomRow.appendChild(db);
        });
        wrap.appendChild(denomRow);
      }
      // The reference and working bars stay adjacent at every width.
      if (refList) wrap.appendChild(refList);
      stepDecBtn = ctx.el('button', {
        type: 'button',
        'data-fb-step': 'dec',
        'aria-label': 'Remove one ' + fbUnitWord(denom),
        on: { click: function () {
          if (locked || shaded.length <= 0) return;
          setContiguousShaded(shaded.length - 1);
          paint(true, { stepped: true });
        } },
        text: '\u2212 1/' + denom,
      });
      stepIncBtn = ctx.el('button', {
        type: 'button',
        'data-fb-step': 'inc',
        'aria-label': 'Shade one more ' + fbUnitWord(denom),
        on: { click: function () {
          if (locked || shaded.length >= denom) return;
          setContiguousShaded(shaded.length + 1);
          paint(true, { stepped: true });
        } },
        text: '+ 1/' + denom,
      });
      var stepperRow = ctx.el('div', { class: 'fb-stepper', role: 'group', 'aria-label': 'Shade one part at a time' }, [stepDecBtn, stepIncBtn]);
      wrap.appendChild(ctx.el('div', { class: 'fb-bar-block' }, [
        ctx.el('p', { class: 'fb-bar-label', text: 'Your bar' }),
        workStrip,
        stepperRow,
      ]));
    }

    var hintBox = null, hintBtn = null;
    if (!ctx.check && item.hint) {
      hintBox = ctx.el('p', { class: 'mn-hint-box', 'data-mn-hint': '', hidden: true, text: item.hint });
      hintBtn = ctx.el('button', {
        type: 'button',
        'data-mn-hint-btn': '',
        'aria-expanded': 'false',
        on: { click: function () {
          var show = hintBox.hidden;
          hintBox.hidden = !show;
          hintBtn.setAttribute('aria-expanded', show ? 'true' : 'false');
          hintBtn.textContent = show ? 'Hide hint' : 'Show hint';
          if (show && typeof ctx.announce === 'function') ctx.announce(item.hint);
          if (show && !locked && typeof ctx.support === 'function') ctx.support('hint');
        } },
        text: 'Show hint',
      });
    }

    var exampleBox = null, exampleBtn = null;
    if (!ctx.check && item.workedExample) {
      exampleBox = ctx.el('p', { class: 'mn-hint-box', 'data-fb-example': '', hidden: true, text: 'Worked example: ' + item.workedExample });
      exampleBtn = ctx.el('button', {
        type: 'button',
        'data-fb-example-btn': '',
        'aria-expanded': 'false',
        on: { click: function () {
          var show = exampleBox.hidden;
          exampleBox.hidden = !show;
          exampleBox.setAttribute('role', 'status');
          exampleBtn.setAttribute('aria-expanded', show ? 'true' : 'false');
          exampleBtn.textContent = show ? 'Hide worked example' : 'See worked example';
          if (typeof ctx.announce === 'function') ctx.announce(show ? ('Worked example shown. ' + exampleBox.textContent) : 'Worked example hidden.');
          if (show && !exampleBox._exLogged && !locked) { exampleBox._exLogged = true; if (typeof ctx.support === 'function') ctx.support('workedExample'); }
        } },
        text: 'See worked example',
      });
    }

    var clearBtn = (mode !== 'compare' || (labelMode === 'after' && refSpecs.length > 0)) ? ctx.el('button', {
      type: 'button',
      'data-fb-clear': '',
      on: { click: function () {
        if (locked) return;
        if (mode === 'compare') {
          cmpShaded = refSpecs.map(function () { return []; });
          paint(true, { cleared: true });
        } else {
          shaded = [];
          paint(true, { cleared: true });
        }
      } },
      text: mode === 'compare' ? 'Clear test bars' : 'Clear shading',
    }) : null;

    var submitBtn = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-mn-submit': '',
      on: { click: function () {
        if (locked || ctx.isDone()) return;
        if (mode === 'compare') {
          if (!chosenCmp) {
            var cmpMsg = 'Choose <, =, or > first.';
            if (typeof ctx.feedback === 'function') ctx.feedback(cmpMsg);
            else { readout.textContent = cmpMsg; ctx.announce(cmpMsg); }
            return;
          }
          if (ctx.check) { ctx.answer(chosenCmp); return; }
          var wantSym = String(item.targetSymbol || item.target || '=');
          var okCmp = chosenCmp === wantSym;
          var cmpRetry = labelMode === 'never'
            ? 'Compare the size of both fractions and try again.'
            : 'Compare the shaded lengths on both bars and try again.';
          if (!okCmp && refSpecs.length >= 2) {
            var r0 = refSpecs[0], r1 = refSpecs[1];
            var v0 = Number(r0.den) > 0 ? Number(r0.num) / Number(r0.den) : 0;
            var v1 = Number(r1.den) > 0 ? Number(r1.num) / Number(r1.den) : 0;
            if ((chosenCmp === '>' && v0 <= v1 && Number(r0.den) > Number(r1.den)) || (chosenCmp === '<' && v0 >= v1 && Number(r1.den) > Number(r0.den))) {
              cmpRetry = labelMode === 'never'
                ? 'A larger denominator cuts the whole into smaller pieces. Compare the size of both fractions and try again.'
                : 'A larger denominator cuts the whole into smaller pieces. Compare the shaded lengths edge-to-edge and try again.';
              if (typeof ctx.support === 'function') ctx.support('diag_whole_num_bias');
            }
          }
          if (labelMode === 'after' && !labelsRevealed) {
            labelsRevealed = true;
            paint(false);
          }
          ctx.answer(chosenCmp, okCmp, {
            correctText: 'Right! ' + (item.word || 'Comparison') + ' uses ' + wantSym + '.',
            retryText: cmpRetry,
            missedText: 'The matching symbol is ' + wantSym + '.',
          });
          return;
        }
        var num = shaded.length;
        var ansStr = num + '/' + denom;
        if (ctx.check) { ctx.answer(ansStr); return; }
        var ok;
        if (matchMode === 'exact') {
          ok = num === targetNum && denom === targetDen;
        } else {
          ok = num * targetDen === targetNum * denom;
          if (ok && item.forbidDenom && denom === Number(item.forbidDenom)) ok = false;
        }
        var retryText = 'You shaded ' + num + '/' + denom + '. ' + (num * targetDen < targetNum * denom
          ? 'Your bar is shorter. Line up the left edges and look for the gap.'
          : 'Your bar is longer. Line up the left edges and look for the extra length.');
        var example = targetNum + '/' + targetDen;
        if (item.forbidDenom && Number(item.forbidDenom) === targetDen) {
          var alternate = denoms.find(function (d) { return d !== targetDen && (d * targetNum) % targetDen === 0; });
          if (alternate) example = (alternate * targetNum / targetDen) + '/' + alternate;
        }
        var success = 'Right! ' + ansStr + ' matches the target fraction.';
        if (ok && mode === 'build' && denom !== targetDen) {
          success = 'Right! ' + ansStr + ' and ' + targetNum + '/' + targetDen +
            ' cover the same length. The number of equal parts changed.';
        }
        var shouldRepaint = false;
        if (!ok) {
          if (matchMode === 'exact' && num * targetDen === targetNum * denom) {
            retryText = 'Your bar has the right length. This time, use exactly ' + targetDen + ' equal parts.';
          } else if (item.forbidDenom && denom === Number(item.forbidDenom) && num * targetDen === targetNum * denom) {
            retryText = 'You shaded ' + num + '/' + denom + '. Pick a different bar size to build an equivalent fraction.';
          } else if (mode === 'add' && refSpecs.length >= 2 && denom === (Number(refSpecs[0].den) + Number(refSpecs[1].den)) && num === (Number(refSpecs[0].num) + Number(refSpecs[1].num))) {
            retryText = 'Do not add denominators together. Pick a shared bar size and combine the shaded lengths.';
            if (typeof ctx.support === 'function') ctx.support('diag_added_denoms');
          } else if (denom !== targetDen && num > 0 && (num - targetNum) === (denom - targetDen)) {
            retryText = 'Adding the same amount to top and bottom changes the fraction size. Match the shaded length instead.';
            if (typeof ctx.support === 'function') ctx.support('diag_additive_equiv');
          }
          if (mode === 'build' && refSpecs.length === 1 && Number(refSpecs[0].den) > 0) {
            showAlignGuide = true;
            shouldRepaint = true;
          }
        }
        if (labelMode === 'after' && !labelsRevealed) {
          labelsRevealed = true;
          shouldRepaint = true;
        }
        if (shouldRepaint) paint(false);
        ctx.answer(ansStr, ok, {
          correctText: success,
          retryText: retryText,
          missedText: 'One matching fraction is ' + example + '.',
        });
      } },
      text: ctx.check ? 'Submit answer' : 'Check fraction',
    });

    wrap.appendChild(ctx.el('div', { class: 'mn-actions' }, [submitBtn, clearBtn, hintBtn, exampleBtn]));
    if (hintBox) wrap.appendChild(hintBox);
    if (exampleBox) wrap.appendChild(exampleBox);
    ctx.root.appendChild(wrap);

    var paint = function (say, focusInfo) {
      var unitVis = showUnitLabels();
      wrap.setAttribute('data-fb-labels', unitVis ? 'shown' : 'hidden');
      renderRefs(focusInfo);
      if (mode === 'compare') {
        cmpBtns.forEach(function (b) {
          b.setAttribute('aria-pressed', String(b.getAttribute('data-fb-cmp') === chosenCmp));
          b.disabled = locked;
        });
        if (cmpSlotEl) {
          cmpSlotEl.textContent = chosenCmp || '?';
          cmpSlotEl.setAttribute('data-filled', chosenCmp ? 'true' : 'false');
        }
        if (clearBtn) {
          var anyCmpShaded = cmpShaded.some(function (arr) { return arr.length > 0; });
          clearBtn.hidden = !hasCompareTestBars();
          clearBtn.disabled = locked || !anyCmpShaded;
        }
        var cmpLine;
        if (chosenCmp) {
          var symPhrase = chosenCmp === '<' ? 'is less than' : chosenCmp === '>' ? 'is greater than' : 'is equal to';
          if (cmpLeftFrac && cmpRightFrac) {
            cmpLine = ctx.check
              ? (cmpLeftFrac + ' ' + chosenCmp + ' ' + cmpRightFrac)
              : (cmpLeftFrac + ' ' + symPhrase + ' ' + cmpRightFrac + ' (' + cmpLeftFrac + ' ' + chosenCmp + ' ' + cmpRightFrac + ')');
          } else {
            cmpLine = 'Selected comparison: ' + chosenCmp;
          }
        } else {
          var pairStr = (cmpLeftFrac && cmpRightFrac) ? (cmpLeftFrac + ' ? ' + cmpRightFrac) : 'the comparison';
          cmpLine = hasCompareTestBars()
            ? ('Choose <, =, or > to complete ' + pairStr + '. Tap the blank bars above if you want to test visually.')
            : (labelMode === 'never'
              ? ('Choose <, =, or > to complete ' + pairStr + '.')
              : ('Choose <, =, or > to complete ' + pairStr + ' using Bar 1 (left) and Bar 2 (right).'));
        }
        if (cmpEqEl) {
          cmpEqEl.setAttribute('aria-label', cmpLine);
        }
        readout.textContent = cmpLine;
        submitBtn.disabled = locked;
        var activeCmp = ctx.root.ownerDocument && ctx.root.ownerDocument.activeElement;
        if (activeCmp && activeCmp.disabled && ctx.root.contains(activeCmp) && !locked) {
          try { (cmpBtns[0] && !cmpBtns[0].disabled ? cmpBtns[0] : submitBtn).focus(); } catch (_) {}
        }
        if (say) {
          if (focusInfo && typeof focusInfo === 'object' && typeof focusInfo.testBar === 'number') {
            var bDen = Math.max(1, Math.floor(Number(refSpecs[focusInfo.testBar].den)));
            var bOn = cmpShaded[focusInfo.testBar].indexOf(focusInfo.partIdx) >= 0;
            var bSide = focusInfo.testBar === 0 ? 'Bar 1 (left)' : 'Bar 2 (right)';
            ctx.announce(bSide + ', part ' + (focusInfo.partIdx + 1) + ' of ' + bDen + (bOn ? ' shaded.' : ' unshaded.'));
          } else if (focusInfo && focusInfo.cleared) {
            ctx.announce('Test bars cleared.');
          } else {
            ctx.announce(cmpLine);
          }
        }
        return;
      }
      denomBtns.forEach(function (b) {
        var dVal = Number(b.getAttribute('data-fb-denom'));
        b.setAttribute('aria-pressed', String(dVal === denom));
        b.textContent = sizeLabel(dVal);
        b.disabled = locked;
      });
      while (workStrip.firstChild) workStrip.removeChild(workStrip.firstChild);
      var partBtns = [];
      for (var i = 0; i < denom; i++) {
        (function (idx) {
          var on = shaded.indexOf(idx) >= 0;
          var pb = ctx.el('button', {
            type: 'button',
            class: 'fb-part',
            'data-fb-part': String(idx),
            tabindex: idx === (typeof focusInfo === 'number' ? focusInfo : 0) ? '0' : '-1',
            'aria-pressed': on ? 'true' : 'false',
            'aria-label': 'Part ' + (idx + 1) + ' of ' + denom + (on ? ', shaded' : ', unshaded'),
            on: {
              click: function () {
                if (locked) return;
                var pos = shaded.indexOf(idx);
                if (pos >= 0) shaded.splice(pos, 1); else shaded.push(idx);
                paint(true, idx);
              },
              focus: function () { focusPart(partBtns, partBtns[idx]); },
              keydown: function (e) { movePart(e, partBtns, partBtns[idx]); },
            },
          }, unitVis ? [unitLabel(denom)] : []);
          pb.disabled = locked;
          partBtns.push(pb);
          workStrip.appendChild(pb);
        })(i);
      }
      if (showAlignGuide && !ctx.check && labelMode !== 'never' && mode === 'build' && refSpecs.length === 1 && Number(refSpecs[0].den) > 0) {
        var guidePct = Math.max(0, Math.min(100, (Number(refSpecs[0].num) / Number(refSpecs[0].den)) * 100));
        var guideEl = ctx.el('span', { class: 'fb-align-guide', 'data-fb-align-guide': '', 'aria-hidden': 'true' });
        guideEl.style.left = guidePct.toFixed(3) + '%';
        workStrip.appendChild(guideEl);
      }
      if (typeof focusInfo === 'number' && partBtns[focusInfo] && !locked) {
        try { partBtns[focusInfo].focus(); } catch (_) {}
      }
      if (stepDecBtn) {
        stepDecBtn.textContent = '\u2212 1/' + denom;
        stepDecBtn.setAttribute('aria-label', 'Remove one ' + fbUnitWord(denom));
        stepDecBtn.disabled = locked || shaded.length <= 0;
      }
      if (stepIncBtn) {
        stepIncBtn.textContent = '+ 1/' + denom;
        stepIncBtn.setAttribute('aria-label', 'Shade one more ' + fbUnitWord(denom));
        stepIncBtn.disabled = locked || shaded.length >= denom;
      }
      if (clearBtn) clearBtn.disabled = locked || shaded.length === 0;
      submitBtn.disabled = locked;
      var activeFb = ctx.root.ownerDocument && ctx.root.ownerDocument.activeElement;
      if (activeFb && activeFb.disabled && ctx.root.contains(activeFb) && !locked) {
        try { (partBtns[0] && !partBtns[0].disabled ? partBtns[0] : submitBtn).focus(); } catch (_) {}
      }
      var actionName = ctx.check ? 'Submit answer' : 'Check fraction';
      var line = unitVis
        ? ('Shaded: ' + shaded.length + '/' + denom + ' (' + shaded.length + ' of ' + denom + ' equal parts)')
        : (shaded.length === 0 && denoms.length > 1
          ? 'Choose a bar size. Tap parts or use the − and + buttons to shade.'
          : ('Tap parts to shade your bar, then press ' + actionName + '.'));
      readout.textContent = locked && !unitVis ? 'Review the finished bar.' : line;
      if (say) {
        if (unitVis) {
          ctx.announce(line);
        } else if (typeof focusInfo === 'number') {
          var partOn = shaded.indexOf(focusInfo) >= 0;
          ctx.announce('Part ' + (focusInfo + 1) + ' of ' + denom + (partOn ? ' shaded.' : ' unshaded.'));
        } else if (focusInfo && focusInfo.stepped) {
          ctx.announce(shaded.length + ' of ' + denom + ' parts shaded.');
        } else if (focusInfo && focusInfo.denomChanged) {
          ctx.announce('Bar size changed to ' + denom + ' equal parts.');
        } else if (focusInfo && focusInfo.cleared) {
          ctx.announce('Shading cleared.');
        } else {
          ctx.announce(line);
        }
      }
    };
    paint(false);

    return {
      reveal: function (wasCorrect) {
        locked = true;
        if (!ctx.check && labelMode === 'after') {
          labelsRevealed = true;
        }
        if (!ctx.check) wrap.setAttribute('data-fb-finished', 'true');
        var keepStudentWork = wasCorrect === true && (mode === 'compare' ? !!chosenCmp : (shaded.length > 0 || targetNum === 0));
        if (!ctx.check && !keepStudentWork) {
          if (mode === 'compare') {
            chosenCmp = String(item.targetSymbol || item.target || '=');
          } else {
            var revNum = targetNum, revDen = targetDen;
            var forbidD = item.forbidDenom ? Number(item.forbidDenom) : 0;
            if (forbidD && revDen === forbidD) {
              var tm = /^(\d+)\s*\/\s*(\d+)$/.exec(String(item.target || '').trim());
              if (tm && Number(tm[2]) > 0 && Number(tm[2]) !== forbidD && Number(tm[1]) * targetDen === targetNum * Number(tm[2])) {
                revNum = Number(tm[1]);
                revDen = Number(tm[2]);
              }
            }
            if (forbidD && revDen === forbidD) {
              for (var di = 0; di < denoms.length; di++) {
                var candD = Number(denoms[di]);
                if (candD > 0 && candD !== forbidD && (targetNum * candD) % targetDen === 0) {
                  revDen = candD;
                  revNum = (targetNum * candD) / targetDen;
                  break;
                }
              }
            }
            denom = revDen;
            shaded = [];
            for (var i = 0; i < revNum && i < denom; i++) shaded.push(i);
          }
        }
        paint(false);
      },
    };
  }

  // ---------------------------------------------------------------------------
  // Adapter 3: Interactive Number Line (manip_number_line)
  // ---------------------------------------------------------------------------
  function renderNumberLine(item, ctx) {
    var rawLabelMode = ctx && ctx.check
      ? 'never'
      : (item && item.manipLabelMode)
        || (ctx && ctx.manipLabelMode)
        || (ctx && ctx.lesson && ctx.lesson.manipLabelMode)
        || 'after';
    var labelMode = rawLabelMode === 'always' ? 'always' : rawLabelMode === 'never' ? 'never' : 'after';
    var labelsRevealed = labelMode === 'always';
    var showAllStopLabels = function () { return labelMode === 'always' || (labelMode === 'after' && labelsRevealed); };
    var nlHiddenAttr = 'data-nl-ti' + 'ck-hidden';

    var minVal = Number(item.min != null ? item.min : 0);
    var maxVal = Number(item.max != null ? item.max : 20);
    if (!(maxVal > minVal)) { minVal = 0; maxVal = 20; }
    var denom = Math.max(1, Math.floor(Number(item.denom) || 1));
    var step = Number(item.step) > 0 ? Number(item.step) : (1 / denom);
    var startVal = Number(item.start != null ? item.start : minVal);
    startVal = Math.max(minVal, Math.min(maxVal, startVal));
    var targetVal = Number(item.targetValue != null ? item.targetValue : item.target);
    var cur = startVal;
    var hops = [];
    var locked = false;
    var promptAndWord = String(item.word || '') + ' ' + String(item.prompt || '');
    var isExprTask = item.hidePosition === true
      || (item.hidePosition !== false && (
        /[+\u2212]|\s-\s|\b(?:add|subtract|plus|minus|sum|difference|hop\s+[+-]?\d|start at .+ (?:hop|jump|add|subtract|move\s+[+-]?\d))/i.test(promptAndWord)
      ));
    var hideLivePos = !!ctx.check || isExprTask || labelMode === 'never';

    var formatNum = function (v) {
      if (denom > 1) {
        var whole = Math.round(v * denom);
        if (whole === 0) return '0';
        var sign = whole < 0 ? '-' : '';
        var absN = Math.abs(whole);
        var gcd = function (a, b) { while (b) { var t = a % b; a = b; b = t; } return a || 1; };
        var g = gcd(absN, denom);
        var num = absN / g, den = denom / g;
        return den === 1 ? (sign + num) : (sign + num + '/' + den);
      }
      return String(Math.round(v * 1000) / 1000);
    };
    var formatHop = function (delta) {
      return (delta > 0 ? '+' : '') + formatNum(delta);
    };
    var clamp = function (v) {
      var snapped = Math.round((v - minVal) / step) * step + minVal;
      var clamped = Math.max(minVal, Math.min(maxVal, snapped));
      return Math.round(clamped * 100000) / 100000;
    };

    var hopChoices = Array.isArray(item.hops) && item.hops.length
      ? item.hops.map(Number).filter(function (n) { return isFinite(n) && n !== 0; })
      : (denom > 1 ? [-step, step] : (maxVal - minVal >= 15 ? [-5, -1, 1, 5] : [-1, 1]));

    var stopValues = [];
    var rawCount = Math.round((maxVal - minVal) / step);
    var stopStride = rawCount > 100 ? Math.ceil(rawCount / 100) : 1;
    for (var sIdx = 0; sIdx <= rawCount; sIdx += stopStride) {
      if (sIdx > 0 && rawCount - sIdx < stopStride && sIdx < rawCount) break;
      stopValues.push(clamp(minVal + sIdx * step));
    }
    if (Math.abs(stopValues[stopValues.length - 1] - maxVal) > 0.0001) stopValues.push(maxVal);
    var useBenchmarkOnly = stopValues.length >= 6;
    var isBenchmarkStop = function (v) {
      if (Math.abs(v - minVal) < 0.0001 || Math.abs(v - maxVal) < 0.0001 || Math.abs(v - startVal) < 0.0001 || Math.abs(v) < 0.0001) return true;
      var nearestInt = Math.round(v);
      var isWhole = Math.abs(v - nearestInt) < 0.0001;
      if (denom > 1) return isWhole;
      if (denom === 1 && Math.abs(step - 1) < 0.0001) return isWhole && (nearestInt % 5 === 0);
      return false;
    };

    var wrap = ctx.el('div', {
      class: 'mn-wrap',
      'data-manip': 'number_line',
      'data-mn-label-mode': labelMode,
      'data-nl-labels': (showAllStopLabels() || !useBenchmarkOnly) ? 'all' : 'benchmarks',
    });
    wrap.appendChild(ctx.el('p', { class: 'mn-prompt', 'data-mn-prompt': '', text: item.prompt || ('Move the point to ' + formatNum(targetVal) + '.') }));

    var readout = ctx.el('p', { class: 'mn-readout', 'data-nl-readout': '' });
    wrap.appendChild(readout);

    var pctOf = function (v) {
      return Math.max(0, Math.min(100, ((v - minVal) / (maxVal - minVal)) * 100));
    };

    var trail = ctx.el('div', { class: 'nl-hops-trail', 'data-nl-trail': '', 'aria-label': 'Hop history' });
    var arcsLayer = ctx.el('div', { class: 'nl-arcs', 'data-nl-arcs': '', 'aria-hidden': 'true' });
    var startDot = ctx.el('span', { class: 'nl-start-dot', 'aria-hidden': 'true' });
    var marker = ctx.el('span', { class: 'nl-marker', 'data-nl-marker': '', 'aria-hidden': 'true' });
    var rail = ctx.el('div', { class: 'nl-rail' }, [startDot, marker]);
    var stopsWrap = ctx.el('div', { class: 'nl-stops', role: 'group', 'aria-label': 'Number line positions. Use left and right arrows to move. Home and End go to the ends.' });
    var stopBtns = [];
    stopValues.forEach(function (val, idx) {
      var stopPct = pctOf(val);
      var sb = ctx.el('button', {
        type: 'button',
        class: 'nl-stop',
        'data-nl-stop': formatNum(val),
        'data-nl-pct': stopPct.toFixed(2),
        'aria-pressed': 'false',
        'aria-label': 'Place point at ' + formatNum(val),
        on: {
          click: function () {
            if (locked) return;
            var diff = Math.round((val - cur) * 100000) / 100000;
            if (Math.abs(diff) > 0.0001) {
              cur = val;
              hops.push(diff);
              paint(true);
            }
          },
          keydown: function (e) {
            if (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'Home' || e.key === 'End') {
              e.preventDefault();
              var nextIdx = e.key === 'Home' ? 0 : e.key === 'End' ? stopBtns.length - 1
                : e.key === 'ArrowRight' ? Math.min(stopBtns.length - 1, idx + 1) : Math.max(0, idx - 1);
              var targetStop = stopValues[nextIdx];
              if (!locked && Math.abs(targetStop - cur) > 0.0001) {
                hops.push(Math.round((targetStop - cur) * 100000) / 100000);
                cur = targetStop;
                paint(true);
              }
              if (stopBtns[nextIdx] && !stopBtns[nextIdx].disabled) stopBtns[nextIdx].focus();
            }
          },
        },
        text: formatNum(val),
      });
      sb.style.left = stopPct.toFixed(4) + '%';
      stopBtns.push(sb);
      stopsWrap.appendChild(sb);
    });
    var trackWrap = ctx.el('div', { class: 'nl-track-wrap' }, [arcsLayer, rail, stopsWrap]);
    trackWrap.style.minWidth = Math.max(320, stopValues.length * 46) + 'px';
    var trackScroll = ctx.el('div', { class: 'nl-scroll' }, [trackWrap]);
    // The narrow-screen view can move independently of the student's answer.
    // Its range and shaded window show the full span, never the target.
    var windowBar = ctx.el('span', { class: 'nl-window-bar' });
    var windowMap = ctx.el('div', { class: 'nl-window-map', 'aria-hidden': 'true' }, [
      ctx.el('div', { class: 'nl-window-ends' }, [
        ctx.el('span', { text: formatNum(minVal) }),
        ctx.el('span', { class: 'nl-window-caption', text: 'Scroll' }),
        ctx.el('span', { text: formatNum(maxVal) })
      ]),
      ctx.el('div', { class: 'nl-window-scale' }, [windowBar])
    ]);
    var windowStatus = ctx.el('span', { class: 'nl-window-status', role: 'status', 'aria-atomic': 'true' });
    function panButton(left) {
      var direction = left ? 'left' : 'right';
      var label = 'Show more of the line to the ' + direction;
      return ctx.el('button', {
        type: 'button', 'data-nl-pan': direction, 'aria-label': label, title: label,
        text: left ? '←' : '→',
        on: { click: function () {
          var page = trackScroll.clientWidth;
          var edge = Math.max(0, trackScroll.scrollWidth - page);
          var old = trackScroll.scrollLeft;
          var distance = cellWidth * Math.max(1, Math.round(page * 0.72 / cellWidth));
          trackScroll.scrollLeft = Math.max(0, Math.min(edge, old + (left ? -distance : distance)));
          updateWindow();
          if (Math.abs(old - trackScroll.scrollLeft) > 1) {
            var atEnd = left ? trackScroll.scrollLeft <= 1 : trackScroll.scrollLeft >= edge - 1;
            var viewMessage = atEnd ? 'At the ' + direction + ' end.' : 'Scrolled ' + direction + '.';
            windowStatus.textContent = viewMessage + ' Your point stayed in place.';
          }
        } }
      });
    }
    var seeLeft = panButton(true);
    var seeRight = panButton(false);
    var windowTools = ctx.el('div', {
      class: 'nl-window', role: 'group', hidden: true, dir: 'ltr',
      'aria-label': 'View the line from ' + formatNum(minVal) + ' to ' + formatNum(maxVal) + ' without moving the point'
    }, [seeLeft, windowMap, seeRight, windowStatus]);
    var cellWidth = 50;
    function updateWindow() {
      var width = trackScroll.scrollWidth;
      var page = trackScroll.clientWidth;
      var offset = trackScroll.scrollLeft;
      windowTools.hidden = !page || width <= page + 1;
      // The last arc may start off screen. The complete jump remains in the
      // history, so never show half a sign or a fraction at the edge.
      var label = arcsLayer.querySelector('.nl-arc:last-child .nl-arc-lbl');
      if (label && page) {
        var box = label.getBoundingClientRect(), viewport = trackScroll.getBoundingClientRect();
        label.style.visibility = box.left < viewport.left || box.right > viewport.right ? 'hidden' : '';
      }
      if (windowTools.hidden) return;
      windowBar.style.width = (100 * page / width) + '%';
      windowBar.style.left = (100 * offset / width) + '%';
      seeLeft.setAttribute('aria-disabled', offset <= 1 ? 'true' : 'false');
      seeRight.setAttribute('aria-disabled', offset + page >= width - 1 ? 'true' : 'false');
    }
    trackScroll.addEventListener('scroll', updateWindow);
    function fitLine() {
      var page = trackScroll.clientWidth;
      if (!page) return;
      // Measure the actual numerals. A large font or a signed fraction may
      // need more space than the minimum width of a touch target.
      var width = 44, height = 48;
      stopBtns.forEach(function (btn) {
        width = Math.max(width, btn.offsetWidth);
        height = Math.max(height, btn.offsetHeight);
      });
      // Fit a whole number of positions in view. A cropped minus sign or
      // denominator can change the meaning of a fraction.
      var count = Math.max(1, Math.floor(page / (width + 10)));
      var snap = count < stopValues.length && stopStride === 1;
      cellWidth = snap ? Math.max(width + 10, page / count) : width + 10;
      var inset = cellWidth / 2;
      var margins = stopBtns.map(function (b) { return (cellWidth - b.offsetWidth) / 2; });
      trackScroll.style.scrollSnapType = snap ? 'x mandatory' : '';
      stopBtns.forEach(function (b, idx) {
        b.style.scrollSnapAlign = snap ? 'start' : '';
        b.style.scrollMarginLeft = snap ? margins[idx] + 'px' : '';
      });
      trackWrap.style.paddingLeft = inset + 'px';
      trackWrap.style.paddingRight = inset + 'px';
      var intervals = (maxVal - minVal) / (step * stopStride);
      trackWrap.style.minWidth = ((intervals + 1) * cellWidth) + 'px';
      stopsWrap.style.height = (height + 6) + 'px';
      var railWidth = trackWrap.clientWidth - 2 * inset;
      var pointX = railWidth * pctOf(cur) / 100 + inset;
      var left = pointX - page / 2;
      // Ten is a named landmark in this prompt. Show it alongside the
      // current position whenever both fit. Never pan to a hidden answer.
      if (/hop to make 10/i.test(item.prompt) && targetVal === 10) {
        var tenX = railWidth * pctOf(10) / 100 + inset;
        var room = page - inset;
        left = cur < 10 ? Math.min(pointX - inset, Math.max(left, tenX - room))
          : Math.max(pointX - room, Math.min(left, tenX - inset));
      }
      if (snap) left = Math.round(left / cellWidth) * cellWidth;
      trackScroll.scrollLeft = Math.max(0, left);
      updateWindow();
    }
    var stage = ctx.el('div', { class: 'nl-stage' }, [
      trail,
      windowTools,
      trackScroll,
    ]);
    wrap.appendChild(stage);

    // A +5 hop near the endpoint must never silently turn into a +2 hop.
    function fullHop(delta, next) {
      return Math.abs(next - cur) >= 0.0001 && Math.abs(next - cur - delta) < 0.0001;
    }
    var hopBtns = [];
    var hopRow = ctx.el('div', { class: 'nl-hop-btns', role: 'group', 'aria-label': 'Hop controls' });
    hopChoices.forEach(function (delta) {
      var hb = ctx.el('button', {
        type: 'button',
        'data-nl-hop': formatHop(delta),
        'aria-label': 'Hop ' + formatHop(delta),
        on: { click: function () {
          if (locked) return;
          var next = clamp(cur + delta);
          if (!fullHop(delta, next)) return;
          hops.push(Math.round((next - cur) * 100000) / 100000);
          cur = next;
          paint(true);
        } },
        text: 'Hop ' + formatHop(delta),
      });
      hopBtns.push({ btn: hb, delta: delta });
      hopRow.appendChild(hb);
    });
    wrap.appendChild(hopRow);

    var undoBtn = ctx.el('button', {
      type: 'button',
      'data-nl-undo': '',
      on: { click: function () {
        if (locked || !hops.length) return;
        var last = hops.pop();
        cur = clamp(cur - last);
        paint(true);
      } },
      text: 'Undo hop',
    });
    var resetBtn = ctx.el('button', {
      type: 'button',
      'data-nl-reset': '',
      on: { click: function () {
        if (locked) return;
        cur = startVal;
        hops = [];
        paint(true);
      } },
      text: 'Reset to ' + formatNum(startVal),
    });

    var hintBox = null, hintBtn = null;
    if (!ctx.check && item.hint) {
      hintBox = ctx.el('p', { class: 'mn-hint-box', 'data-mn-hint': '', hidden: true, text: item.hint });
      hintBtn = ctx.el('button', {
        type: 'button',
        'data-mn-hint-btn': '',
        'aria-expanded': 'false',
        on: { click: function () {
          var show = hintBox.hidden;
          hintBox.hidden = !show;
          hintBtn.setAttribute('aria-expanded', show ? 'true' : 'false');
          if (show && !locked && typeof ctx.support === 'function') ctx.support('hint');
        } },
        text: 'Show hint',
      });
    }

    var exampleBox = null, exampleBtn = null;
    if (!ctx.check && item.workedExample) {
      exampleBox = ctx.el('p', { class: 'mn-hint-box', 'data-nl-example': '', hidden: true, text: 'Worked example: ' + item.workedExample });
      exampleBtn = ctx.el('button', {
        type: 'button',
        'data-nl-example-btn': '',
        'aria-expanded': 'false',
        on: { click: function () {
          var show = exampleBox.hidden;
          exampleBox.hidden = !show;
          exampleBox.setAttribute('role', 'status');
          exampleBtn.setAttribute('aria-expanded', show ? 'true' : 'false');
          exampleBtn.textContent = show ? 'Hide worked example' : 'See worked example';
          if (typeof ctx.announce === 'function') ctx.announce(show ? ('Worked example shown. ' + exampleBox.textContent) : 'Worked example hidden.');
          if (show && !exampleBox._exLogged && !locked) { exampleBox._exLogged = true; if (typeof ctx.support === 'function') ctx.support('workedExample'); }
        } },
        text: 'See worked example',
      });
    }

    var submitBtn = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-mn-submit': '',
      on: { click: function () {
        if (locked || ctx.isDone()) return;
        var ans = formatNum(cur);
        if (ctx.check) { ctx.answer(ans); return; }
        var ok = Math.abs(cur - targetVal) < 0.01;
        var retryText = hideLivePos
          ? (cur < targetVal
            ? 'Your point landed too low. Hop right (positive) to get closer and try again.'
            : 'Your point landed too high. Hop left (negative) to get closer and try again.')
          : (cur < targetVal
            ? ('Your point is at ' + ans + '. Hop right (positive) to get closer and try again.')
            : ('Your point is at ' + ans + '. Hop left (negative) to get closer and try again.'));
        if (!ok) {
          if (Math.abs(targetVal - startVal) > 0.005 && Math.abs((cur - startVal) + (targetVal - startVal)) < 0.01) {
            retryText = 'You hopped the right distance in the opposite direction. Positive hops move right. Negative hops move left.';
            if (typeof ctx.support === 'function') ctx.support('diag_wrong_direction');
          } else if (Math.abs(Math.abs(cur - targetVal) - step) < 0.005) {
            retryText = 'You are off by 1 jump. Move one space ' + (cur < targetVal ? 'right' : 'left') + ' and check again.';
            if (typeof ctx.support === 'function') ctx.support('diag_tick_count');
          }
        }
        if (labelMode === 'after' && !labelsRevealed) {
          labelsRevealed = true;
          paint(false);
        }
        ctx.answer(ans, ok, {
          correctText: 'Right! Your point landed on ' + ans + '.',
          retryText: retryText,
          missedText: 'The target position is ' + formatNum(targetVal) + '.',
        });
      } },
      text: ctx.check ? 'Submit point' : 'Check point',
    });

    wrap.appendChild(ctx.el('div', { class: 'mn-actions' }, [submitBtn, undoBtn, resetBtn, hintBtn, exampleBtn]));
    if (hintBox) wrap.appendChild(hintBox);
    if (exampleBox) wrap.appendChild(exampleBox);
    ctx.root.appendChild(wrap);

    var paint = function (say) {
      var allLabelsVis = showAllStopLabels() || !useBenchmarkOnly;
      wrap.setAttribute('data-nl-labels', allLabelsVis ? 'all' : 'benchmarks');
      startDot.style.left = pctOf(startVal) + '%';
      marker.style.left = pctOf(cur) + '%';
      while (arcsLayer.firstChild) arcsLayer.removeChild(arcsLayer.firstChild);
      var runPos = startVal;
      hops.forEach(function (h, hi) {
        var nextPos = clamp(runPos + h);
        var p1 = pctOf(runPos), p2 = pctOf(nextPos);
        var leftP = Math.min(p1, p2);
        var widthP = Math.abs(p2 - p1);
        var arcEl = ctx.el('span', {
          class: 'nl-arc ' + (h >= 0 ? 'nl-arc-pos' : 'nl-arc-neg'),
          'data-nl-arc': formatHop(h),
        }, [ctx.el('span', { class: 'nl-arc-lbl', text: formatHop(h) })]);
        arcEl.style.left = leftP.toFixed(3) + '%';
        arcEl.style.width = widthP.toFixed(3) + '%';
        arcEl.style.height = (18 + (hi % 2) * 8) + 'px';
        arcsLayer.appendChild(arcEl);
        runPos = nextPos;
      });
      while (trail.firstChild) trail.removeChild(trail.firstChild);
      if (hops.length) {
        trail.appendChild(ctx.el('span', { class: 'fb-bar-label', text: 'Hops:' }));
        hops.forEach(function (h) { trail.appendChild(ctx.el('span', { class: 'nl-hop-pill', text: formatHop(h) })); });
      } else {
        trail.appendChild(ctx.el('span', { class: 'fb-bar-label', text: 'Hop, tap a position or use the arrow keys.' }));
      }
      // A long line can omit stops between benchmarks. Keep the nearest
      // displayed stop tabbable even when the point is between two stops.
      var nearest = 0;
      stopValues.forEach(function (v, i) {
        if (Math.abs(cur - v) < Math.abs(cur - stopValues[nearest])) nearest = i;
      });
      stopBtns.forEach(function (b, idx) {
        var stopVal = stopValues[idx];
        var isHere = Math.abs(stopVal - cur) < 0.005;
        var hideStopLbl = !allLabelsVis && !isBenchmarkStop(stopVal);
        if (hideStopLbl) {
          b.setAttribute(nlHiddenAttr, 'true');
          b.className = 'nl-stop nl-stop-unlabeled';
          b.textContent = '';
          b.setAttribute('aria-label', hideLivePos
            ? ('Unlabeled number line position ' + (idx + 1) + ' of ' + stopValues.length)
            : ('Place point at ' + formatNum(stopVal)));
        } else {
          b.removeAttribute(nlHiddenAttr);
          b.className = 'nl-stop';
          b.textContent = formatNum(stopVal);
          b.setAttribute('aria-label', 'Place point at ' + formatNum(stopVal));
        }
        b.setAttribute('aria-pressed', isHere ? 'true' : 'false');
        b.tabIndex = idx === nearest && !locked ? 0 : -1;
        b.disabled = locked;
      });
      fitLine();
      hopBtns.forEach(function (entry) {
        var next = clamp(cur + entry.delta);
        entry.btn.disabled = locked || !fullHop(entry.delta, next);
      });
      undoBtn.disabled = locked || !hops.length;
      resetBtn.disabled = locked || (Math.abs(cur - startVal) < 0.0001 && !hops.length);
      submitBtn.disabled = locked;
      var activeNl = ctx.root.ownerDocument && ctx.root.ownerDocument.activeElement;
      if (activeNl && activeNl.disabled && ctx.root.contains(activeNl) && !locked) {
        var altHop = hopBtns.find(function (entry) { return !entry.btn.disabled; });
        try { (altHop ? altHop.btn : submitBtn).focus(); } catch (_) {}
      }
      var showPos = !ctx.check && labelMode !== 'never' && (!hideLivePos || locked || (labelMode === 'after' && labelsRevealed));
      var line = showPos
        ? ('Point at ' + formatNum(cur) + (hops.length ? (' (started at ' + formatNum(startVal) + ', ' + hops.length + (hops.length === 1 ? ' hop)' : ' hops)')) : (' (start: ' + formatNum(startVal) + ')')))
        : ('Started at ' + formatNum(startVal) + (hops.length ? (', ' + hops.length + (hops.length === 1 ? ' hop taken (' : ' hops taken (') + hops.map(formatHop).join(', ') + ')') : ' (0 hops taken)'));
      readout.textContent = line;
      if (say) ctx.announce(line);
    };
    paint(false);
    var view = trackScroll.ownerDocument && trackScroll.ownerDocument.defaultView;
    if (view && typeof view.ResizeObserver === 'function') {
      var lineSizer = new view.ResizeObserver(function () {
        if (trackScroll.isConnected === false) { lineSizer.disconnect(); return; }
        fitLine();
      });
      lineSizer.observe(trackScroll);
      if (stopBtns.length) lineSizer.observe(stopBtns[0]);
    }

    return {
      reveal: function () {
        locked = true;
        if (!ctx.check && labelMode === 'after') labelsRevealed = true;
        if (!ctx.check && isFinite(targetVal)) cur = clamp(targetVal);
        paint(false);
      },
    };
  }

  // ---------------------------------------------------------------------------
  // Adapter 4: Balance-Scale Equations (manip_balance_scale)
  // ---------------------------------------------------------------------------
  function renderBalanceScale(item, ctx) {
    var rawLabelMode = ctx && ctx.check
      ? 'never'
      : (item && item.manipLabelMode)
        || (ctx && ctx.manipLabelMode)
        || (ctx && ctx.lesson && ctx.lesson.manipLabelMode)
        || 'after';
    var labelMode = rawLabelMode === 'always' ? 'always' : rawLabelMode === 'never' ? 'never' : 'after';

    var initA = Math.max(1, Math.min(6, Math.floor(Number(item.a) || 1)));
    var initB = Math.max(-12, Math.min(18, Math.floor(Number(item.b) || 0)));
    var initC = Math.max(-24, Math.min(36, Math.floor(Number(item.c) || 0)));
    var targetX = (initC - initB) / initA;

    var curA = initA, curB = initB, curC = initC;
    var history = [];
    var locked = false;

    var eqText = function (a, b, c) {
      var lhs = (a === 1 ? 'x' : (a + 'x'));
      if (b > 0) lhs += ' + ' + b;
      else if (b < 0) lhs += ' \u2212 ' + Math.abs(b);
      return lhs + ' = ' + c;
    };

    var wrap = ctx.el('div', { class: 'mn-wrap', 'data-manip': 'balance_scale', 'data-mn-label-mode': labelMode });
    wrap.appendChild(ctx.el('p', { class: 'mn-prompt', 'data-mn-prompt': '', text: item.prompt || ('Balance both sides to solve ' + eqText(initA, initB, initC) + '.') }));

    var eqEl = ctx.el('p', { class: 'bal-eq', 'data-bal-eq': '' });
    var leftItems = ctx.el('div', { class: 'bal-items', 'data-bal-left': '' });
    var rightItems = ctx.el('div', { class: 'bal-items', 'data-bal-right': '' });
    var beam = ctx.el('div', { class: 'bal-beam', 'data-tilt': 'level' }, [
      ctx.el('div', { class: 'bal-pan' }, [ctx.el('p', { class: 'bal-pan-label', text: 'Left pan' }), leftItems]),
      ctx.el('div', { class: 'bal-pan' }, [ctx.el('p', { class: 'bal-pan-label', text: 'Right pan' }), rightItems]),
    ]);
    var beamWrap = ctx.el('div', { class: 'bal-beam-wrap' }, [beam, ctx.el('div', { class: 'bal-fulcrum', 'aria-hidden': 'true' })]);
    var logList = ctx.el('ul', { class: 'bal-log', 'data-bal-log': '', 'aria-label': 'Balanced equation steps' });
    var readout = ctx.el('p', { class: 'mn-readout', 'data-bal-readout': '' });

    var stage = ctx.el('div', { class: 'bal-stage' }, [eqEl, beamWrap, logList]);
    wrap.appendChild(stage);
    wrap.appendChild(readout);

    var customNote = ctx.el('p', { class: 'bal-lock-note', 'data-bal-custom-note': '', hidden: true });
    var showCustomMsg = function (msg) {
      customNote.textContent = msg;
      customNote.hidden = false;
      readout.textContent = msg;
      ctx.announce(msg);
    };

    var applyOp = function (label, nextA, nextB, nextC) {
      if (locked) return;
      customNote.hidden = true;
      customNote.textContent = '';
      history.push({ a: curA, b: curB, c: curC, label: label });
      curA = nextA; curB = nextB; curC = nextC;
      ctx.support('balanceStep');
      paint(true);
    };

    var sub5Btn = ctx.el('button', {
      type: 'button',
      'data-bal-op': 'sub5',
      on: { click: function () { applyOp('\u22125 both sides', curA, curB - 5, curC - 5); } },
      text: '\u2212 5 from both sides',
    });
    var sub1Btn = ctx.el('button', {
      type: 'button',
      'data-bal-op': 'sub1',
      on: { click: function () { applyOp('\u22121 both sides', curA, curB - 1, curC - 1); } },
      text: '\u2212 1 from both sides',
    });
    var add1Btn = ctx.el('button', {
      type: 'button',
      'data-bal-op': 'add1',
      on: { click: function () { applyOp('+1 both sides', curA, curB + 1, curC + 1); } },
      text: '+ 1 to both sides',
    });
    var add5Btn = ctx.el('button', {
      type: 'button',
      'data-bal-op': 'add5',
      on: { click: function () { applyOp('+5 both sides', curA, curB + 5, curC + 5); } },
      text: '+ 5 to both sides',
    });
    var divBtn = ctx.el('button', {
      type: 'button',
      'data-bal-op': 'div',
      on: { click: function () {
        if (locked || curA <= 1) return;
        if (curB !== 0 || curC % curA !== 0) {
          if (ctx.check || labelMode === 'never') {
            showCustomMsg('Both pans need to divide evenly into equal groups first.');
          }
          return;
        }
        var d = curA;
        applyOp('\u00f7' + d + ' both sides', 1, 0, curC / d);
      } },
      text: labelMode === 'always' ? ('Split into ' + initA + ' equal groups (\u00f7 ' + initA + ')') : 'Split into equal groups',
    });
    var undoBtn = ctx.el('button', {
      type: 'button',
      'data-bal-undo': '',
      on: { click: function () {
        if (locked || !history.length) return;
        customNote.hidden = true;
        customNote.textContent = '';
        var prev = history.pop();
        curA = prev.a; curB = prev.b; curC = prev.c;
        paint(true);
      } },
      text: 'Undo step',
    });
    var resetBtn = ctx.el('button', {
      type: 'button',
      'data-bal-reset': '',
      on: { click: function () {
        if (locked) return;
        customNote.hidden = true;
        customNote.textContent = '';
        curA = initA; curB = initB; curC = initC;
        history = [];
        xInput.value = '';
        customValIn.value = '';
        paint(true);
      } },
      text: 'Reset scale',
    });
    wrap.appendChild(ctx.el('div', { class: 'bal-ops', role: 'group', 'aria-label': 'Balance operations on both sides' }, [sub5Btn, sub1Btn, add1Btn, add5Btn, divBtn, undoBtn, resetBtn]));

    var customUid = String(item.id || '1').replace(/[^A-Za-z0-9_-]/g, '');
    var customOpOpts = [
      ctx.el('option', { value: 'sub', text: '\u2212' }),
      ctx.el('option', { value: 'add', text: '+' }),
    ];
    if (initA > 1) customOpOpts.push(ctx.el('option', { value: 'div', text: '\u00f7' }));
    var customOpSel = ctx.el('select', {
      id: 'bal-cop-' + customUid,
      'data-bal-custom-op': '',
      'aria-label': 'Custom step operation',
    }, customOpOpts);
    var applyCustomStep = function () {
      if (locked) return;
      var rawN = String(customValIn.value || '').trim();
      var n = /^\d+$/.test(rawN) ? Number(rawN) : NaN;
      if (!isFinite(n) || n < 1 || n > 20) {
        showCustomMsg('Enter a whole number from 1 to 20 for your custom step.');
        customValIn.focus();
        return;
      }
      var op = String(customOpSel.value || 'sub');
      if (op === 'div') {
        if (curA <= 1) {
          showCustomMsg('Only one x remains on the left pan.');
          return;
        }
        if (n === 1) {
          showCustomMsg('Dividing both sides by 1 leaves the scale unchanged. Choose a divisor greater than 1.');
          customValIn.focus();
          return;
        }
        if (curB !== 0) {
          showCustomMsg('Loose unit weights remain on the left pan. Clear the loose unit weights before dividing both sides.');
          return;
        }
        if (curA % n !== 0 || curC % n !== 0) {
          showCustomMsg('Dividing by ' + n + ' does not split both pans into equal whole-number groups. Try another divisor.');
          customValIn.focus();
          return;
        }
        customValIn.value = '';
        applyOp('\u00f7' + n + ' both sides', curA / n, 0, curC / n);
        return;
      }
      var deltaV = op === 'add' ? n : -n;
      var nextB = curB + deltaV;
      var nextC = curC + deltaV;
      if (nextB < -20 || nextB > 24 || nextC < -40 || nextC > 48) {
        showCustomMsg('That step moves a pan outside the scale range. Try a smaller amount.');
        customValIn.focus();
        return;
      }
      customValIn.value = '';
      applyOp((op === 'add' ? '+' : '\u2212') + n + ' both sides', curA, nextB, nextC);
    };
    var customValId = 'bal-cval-' + customUid;
    var customValIn = ctx.el('input', {
      id: customValId,
      type: 'text',
      inputmode: 'numeric',
      autocomplete: 'off',
      'data-bal-custom-val': '',
      placeholder: '1-20',
      'aria-label': 'Custom step amount (1 to 20)',
      on: { keydown: function (e) { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229 && !e.repeat && !customApplyBtn.disabled) { e.preventDefault(); applyCustomStep(); } } },
    });
    var customApplyBtn = ctx.el('button', {
      type: 'button',
      'data-bal-custom-apply': '',
      on: { click: applyCustomStep },
      text: 'Apply to both sides',
    });
    wrap.appendChild(ctx.el('div', {
      class: 'bal-custom-row',
      'data-bal-custom-row': '',
      role: 'group',
      'aria-label': 'Custom step on both sides',
    }, [
      ctx.el('label', { for: customValId, text: 'Custom step:' }),
      customOpSel,
      customValIn,
      customApplyBtn,
    ]));
    wrap.appendChild(customNote);
    var divNote = (!ctx.check && labelMode !== 'never') ? ctx.el('p', { class: 'bal-lock-note', 'data-bal-div-note': '', hidden: true }) : null;
    if (divNote) wrap.appendChild(divNote);

    var xInputId = 'bal-x-' + String(item.id || '1').replace(/[^A-Za-z0-9_-]/g, '');
    var xInput = ctx.el('input', {
      id: xInputId,
      type: 'text',
      inputmode: 'text',
      autocomplete: 'off',
      'data-bal-x': '',
      placeholder: '?',
      on: { keydown: function (e) { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229 && !e.repeat && submitBtn && !submitBtn.disabled) { e.preventDefault(); submitBtn.click(); } } },
    });
    wrap.appendChild(ctx.el('div', { class: 'bal-solve-row' }, [
      ctx.el('label', { for: xInputId, text: 'Value of x =' }),
      xInput,
    ]));

    var hintBox = null, hintBtn = null;
    if (!ctx.check && item.hint) {
      hintBox = ctx.el('p', { class: 'mn-hint-box', 'data-mn-hint': '', hidden: true, text: item.hint });
      hintBtn = ctx.el('button', {
        type: 'button',
        'data-mn-hint-btn': '',
        'aria-expanded': 'false',
        on: { click: function () {
          var show = hintBox.hidden;
          hintBox.hidden = !show;
          hintBtn.setAttribute('aria-expanded', show ? 'true' : 'false');
          if (show && !locked && typeof ctx.support === 'function') ctx.support('hint');
        } },
        text: 'Show hint',
      });
    }

    var exampleBox = null, exampleBtn = null;
    if (!ctx.check && item.workedExample) {
      exampleBox = ctx.el('p', { class: 'mn-hint-box', 'data-bal-example': '', hidden: true, text: 'Worked example: ' + item.workedExample });
      exampleBtn = ctx.el('button', {
        type: 'button',
        'data-bal-example-btn': '',
        'aria-expanded': 'false',
        on: { click: function () {
          var show = exampleBox.hidden;
          exampleBox.hidden = !show;
          exampleBox.setAttribute('role', 'status');
          exampleBtn.setAttribute('aria-expanded', show ? 'true' : 'false');
          exampleBtn.textContent = show ? 'Hide worked example' : 'See worked example';
          if (typeof ctx.announce === 'function') ctx.announce(show ? ('Worked example shown. ' + exampleBox.textContent) : 'Worked example hidden.');
          if (show && !exampleBox._exLogged && !locked) { exampleBox._exLogged = true; if (typeof ctx.support === 'function') ctx.support('workedExample'); }
        } },
        text: 'See worked example',
      });
    }

    var verifyBox = !ctx.check ? ctx.el('p', { class: 'mn-hint-box', 'data-bal-verify': '', role: 'status', hidden: true }) : null;
    var formatVerify = function (xVal) {
      var prod = initA * xVal;
      var lhsExpr = (initA === 1 ? String(xVal) : (initA + '(' + xVal + ')'))
        + (initB > 0 ? (' + ' + initB) : initB < 0 ? (' \u2212 ' + Math.abs(initB)) : '');
      var midExpr = initA > 1 && initB !== 0
        ? (' = ' + prod + (initB > 0 ? (' + ' + initB) : (' \u2212 ' + Math.abs(initB))))
        : '';
      return 'Check by substitution: ' + lhsExpr + midExpr + ' = ' + initC + ' (both pans match).';
    };

    var submitBtn = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-mn-submit': '',
      on: { click: function () {
        if (locked || ctx.isDone()) return;
        var raw = String(xInput.value || '').trim().replace(/[\u2212\u2013\u2014]/g, '-').replace(/^\s*x\s*=\s*/i, '').trim();
        var guessed = NaN;
        var fracM = /^(-?\d+)\s*\/\s*(\d+)$/.exec(raw);
        if (fracM && Number(fracM[2]) !== 0) guessed = Number(fracM[1]) / Number(fracM[2]);
        else if (raw !== '') guessed = Number(raw);
        if (!isFinite(guessed)) {
          var balMsg = 'Isolate x on the balance scale, then type a number for x first.';
          if (typeof ctx.feedback === 'function') ctx.feedback(balMsg);
          else { readout.textContent = balMsg; ctx.announce(balMsg); }
          xInput.focus();
          return;
        }
        customNote.hidden = true;
        customNote.textContent = '';
        var ansStr = 'x=' + guessed;
        if (ctx.check) { ctx.answer(ansStr); return; }
        var ok = Math.abs(guessed - targetX) < 0.001;
        var checkLeft = initA * guessed + initB;
        var retryText = 'If x = ' + guessed + ', the left pan weighs ' + checkLeft + ' while the right pan weighs ' + initC + '. Adjust your steps and try again.';
        if (!ok) {
          var panLine = 'If x = ' + guessed + ', the left pan weighs ' + checkLeft + ' while the right pan weighs ' + initC + '. ';
          if (initA > 1 && Math.abs(guessed - (initC - initB)) < 0.01) {
            retryText = panLine + 'You found ' + initA + 'x = ' + (initC - initB) + '. Now split both pans into ' + initA + ' equal groups to find one x.';
            if (typeof ctx.support === 'function') ctx.support('diag_forgot_divide');
          } else if (initB !== 0 && Math.abs(guessed - ((initC + initB) / initA)) < 0.01) {
            retryText = panLine + 'Check the inverse step: to undo ' + (initB > 0 ? ('+ ' + initB) : ('\u2212 ' + Math.abs(initB))) + ', use the opposite operation on both pans.';
            if (typeof ctx.support === 'function') ctx.support('diag_inverse_sign');
          }
          beam.setAttribute('data-tilt', checkLeft > initC ? 'left' : 'right');
        } else {
          beam.setAttribute('data-tilt', 'level');
          if (verifyBox) {
            verifyBox.textContent = formatVerify(targetX);
            verifyBox.hidden = false;
          }
        }
        ctx.answer(ansStr, ok, {
          correctText: 'Balanced! x = ' + targetX + ' makes ' + eqText(initA, initB, initC) + ' true.',
          retryText: retryText,
          missedText: 'Balanced solution: x = ' + targetX + '.',
        });
      } },
      text: ctx.check ? 'Submit x' : 'Check balance',
    });

    wrap.appendChild(ctx.el('div', { class: 'mn-actions' }, [submitBtn, hintBtn, exampleBtn]));
    if (verifyBox) wrap.appendChild(verifyBox);
    if (hintBox) wrap.appendChild(hintBox);
    if (exampleBox) wrap.appendChild(exampleBox);
    ctx.root.appendChild(wrap);

    var fillUnits = function (container, count) {
      var absN = Math.abs(count);
      var neg = count < 0;
      if (absN <= 12) {
        for (var i = 0; i < absN; i++) {
          container.appendChild(ctx.el('span', { class: neg ? 'bal-unit bal-unit-neg' : 'bal-unit', text: neg ? '\u22121' : '1' }));
        }
      } else {
        var fives = Math.floor(absN / 5), ones = absN % 5;
        for (var j = 0; j < fives; j++) {
          container.appendChild(ctx.el('span', { class: neg ? 'bal-unit bal-unit-neg' : 'bal-unit', text: neg ? '\u22125' : '5' }));
        }
        for (var k = 0; k < ones; k++) {
          container.appendChild(ctx.el('span', { class: neg ? 'bal-unit bal-unit-neg' : 'bal-unit', text: neg ? '\u22121' : '1' }));
        }
      }
    };

    var paint = function (say) {
      eqEl.textContent = eqText(curA, curB, curC);
      beam.setAttribute('data-tilt', 'level');
      while (leftItems.firstChild) leftItems.removeChild(leftItems.firstChild);
      while (rightItems.firstChild) rightItems.removeChild(rightItems.firstChild);
      for (var i = 0; i < curA; i++) leftItems.appendChild(ctx.el('span', { class: 'bal-xbox', text: 'x' }));
      fillUnits(leftItems, curB);
      if (curC === 0) rightItems.appendChild(ctx.el('span', { class: 'bal-unit', text: '0' }));
      else fillUnits(rightItems, curC);

      while (logList.firstChild) logList.removeChild(logList.firstChild);
      logList.appendChild(ctx.el('li', { text: 'Start: ' + eqText(initA, initB, initC) }));
      var runA = initA, runB = initB, runC = initC;
      history.forEach(function (h, idx) {
        var nextState = idx + 1 < history.length ? history[idx + 1] : { a: curA, b: curB, c: curC };
        runA = nextState.a; runB = nextState.b; runC = nextState.c;
        logList.appendChild(ctx.el('li', { text: h.label + ' \u2192 ' + eqText(runA, runB, runC) }));
      });

      sub5Btn.disabled = locked || curB - 5 < -20 || curC - 5 < -40;
      sub1Btn.disabled = locked || curB <= -20 || curC <= -40;
      add1Btn.disabled = locked || curB >= 24 || curC >= 48;
      add5Btn.disabled = locked || curB + 5 > 24 || curC + 5 > 48;
      divBtn.hidden = initA <= 1;
      divBtn.textContent = labelMode === 'always' ? ('Split into ' + curA + ' equal groups (\u00f7 ' + curA + ')') : 'Split into equal groups';
      divBtn.disabled = (ctx.check || labelMode === 'never')
        ? (locked || curA <= 1)
        : (locked || curA <= 1 || curB !== 0 || (curC % curA !== 0));
      if (divNote) {
        var needsClear = !locked && curA > 1 && (curB !== 0 || (curC % curA !== 0));
        divNote.hidden = !needsClear;
        divNote.textContent = needsClear
          ? (labelMode === 'always'
            ? ('Clear the loose unit weights on the left pan first to unlock Split into ' + curA + ' equal groups.')
            : 'Clear the loose unit weights on the left pan first to unlock Split into equal groups.')
          : '';
      }
      customOpSel.disabled = locked;
      customValIn.disabled = locked;
      customApplyBtn.disabled = locked;
      undoBtn.disabled = locked || !history.length;
      resetBtn.disabled = locked || !history.length;
      xInput.disabled = locked;
      submitBtn.disabled = locked;
      var activeBal = ctx.root.ownerDocument && ctx.root.ownerDocument.activeElement;
      if (activeBal && activeBal.disabled && ctx.root.contains(activeBal) && !locked) {
        try { (curA === 1 && curB === 0 ? xInput : (!sub1Btn.disabled ? sub1Btn : submitBtn)).focus(); } catch (_) {}
      }
      var isolated = curA === 1 && curB === 0;
      var showIsoClue = isolated && !ctx.check && labelMode !== 'never';
      var line = 'Scale balanced: ' + eqText(curA, curB, curC) + (showIsoClue ? ' (x is isolated. Type the value of x and press Check balance.)' : '');
      readout.textContent = line;
      if (say) ctx.announce(line);
    };
    paint(false);

    return {
      reveal: function () {
        locked = true;
        customNote.hidden = true;
        customNote.textContent = '';
        if (!ctx.check) {
          curA = 1; curB = 0; curC = targetX;
          xInput.value = String(targetX);
          if (verifyBox) {
            verifyBox.textContent = formatVerify(targetX);
            verifyBox.hidden = false;
          }
        }
        paint(false);
      },
    };
  }

  // ---------------------------------------------------------------------------
  // Adapter 5: Interactive Clock & Elapsed Time (manip_clock)
  // ---------------------------------------------------------------------------
  function renderClock(item, ctx) {
    var normMin = function (m) {
      var n = Math.round(Number(m) || 0);
      return ((n % 1440) + 1440) % 1440;
    };
    var parseTime = function (val, fallback) {
      if (typeof val === 'number' && isFinite(val)) return normMin(val);
      var s = String(val || '').trim();
      if (/^\d+$/.test(s)) return normMin(Number(s));
      var m = /^(\d{1,2})\s*:\s*(\d{2})(?:\s*(AM|PM))?$/i.exec(s);
      if (!m) return normMin(fallback != null ? fallback : 720);
      var h = Math.floor(Number(m[1]));
      var mn = Math.floor(Number(m[2]));
      if (mn < 0 || mn > 59 || h < 0 || h > 23) return normMin(fallback != null ? fallback : 720);
      var ap = m[3] ? m[3].toUpperCase() : '';
      if (ap) {
        if (h < 1 || h > 12) return normMin(fallback != null ? fallback : 720);
        var h24 = (h % 12) + (ap === 'PM' ? 12 : 0);
        return normMin(h24 * 60 + mn);
      }
      if (h === 12) return normMin(12 * 60 + mn);
      return normMin(h * 60 + mn);
    };
    var fmtTime = function (m, showPeriod) {
      var n = normMin(m);
      var h24 = Math.floor(n / 60);
      var h12 = h24 % 12 || 12;
      var mn = n % 60;
      var pad = mn < 10 ? '0' + mn : String(mn);
      return h12 + ':' + pad + (showPeriod ? (' ' + (h24 < 12 ? 'AM' : 'PM')) : '');
    };
    var handDesc = function (m, showPeriod) {
      var n = normMin(m);
      var h24 = Math.floor(n / 60);
      var h12 = h24 % 12 || 12;
      var mn = n % 60;
      var minSlot = mn === 0 ? 12 : (mn % 5 === 0 ? mn / 5 : null);
      var hPart = mn === 0 ? ('pointing to ' + h12) : ('past ' + h12);
      var mPart = minSlot != null ? ('pointing to ' + minSlot) : ('at ' + mn + ' minutes');
      return 'Analog clock face: hour hand ' + hPart + ', minute hand ' + mPart + (showPeriod ? (' (' + (h24 < 12 ? 'AM' : 'PM') + ')') : '');
    };
    var fmtHop = function (delta) {
      return (delta > 0 ? '+' : '\u2212') + Math.abs(delta) + 'm';
    };

    var rawLabelMode = ctx && ctx.check
      ? 'never'
      : (item && item.manipLabelMode)
        || (ctx && ctx.manipLabelMode)
        || (ctx && ctx.lesson && ctx.lesson.manipLabelMode)
        || 'after';
    var labelMode = rawLabelMode === 'always' ? 'always' : rawLabelMode === 'never' ? 'never' : 'after';

    var task = item.task === 'elapsed' ? 'elapsed' : item.task === 'read' ? 'read' : 'set';
    var isRead = task === 'read';
    var useAmPm = item.useAmPm === true || (task === 'elapsed' && item.useAmPm !== false);
    var startMin = parseTime(item.startMin != null ? item.startMin : item.startTime, 720);
    var targetMin = parseTime(item.targetMin != null ? item.targetMin : item.target, startMin);
    var curMin = isRead ? targetMin : startMin;
    var hops = [];
    var locked = false;
    var digitalHidden = (isRead || ctx.check)
      ? true
      : (item.hideDigital === true ? true : (item.hideDigital === false ? false : (labelMode !== 'always')));
    var digitalRevealed = false;
    var minRingShown = labelMode === 'always';

    var doc = ctx.root.ownerDocument;
    var SVG_NS = ['ht', 'tp', ':', '/', '/', 'www.', 'w3.org', '/2000/svg'].join('');
    var svgEl = function (tag, attrs, text) {
      var node = doc.createElementNS(SVG_NS, tag);
      if (attrs) {
        Object.keys(attrs).forEach(function (k) {
          if (attrs[k] != null) node.setAttribute(k, String(attrs[k]));
        });
      }
      if (text != null) node.textContent = String(text);
      return node;
    };

    var wrap = ctx.el('div', { class: 'mn-wrap', 'data-manip': 'clock', 'data-clk-task': task, 'data-mn-label-mode': labelMode });
    wrap.appendChild(ctx.el('p', {
      class: 'mn-prompt',
      'data-mn-prompt': '',
      text: item.prompt || (isRead ? 'Read the analog clock and enter the digital time.' : ('Set the clock to ' + fmtTime(targetMin, useAmPm) + '.')),
    }));

    var svg = svgEl('svg', {
      class: 'clk-svg',
      viewBox: '0 0 220 220',
      role: 'img',
      focusable: 'false',
      'data-clk-svg': '',
      'aria-label': 'Analog clock face',
    });
    svg.appendChild(svgEl('circle', { class: 'clk-dial', cx: 110, cy: 110, r: 96 }));
    for (var ti = 0; ti < 60; ti++) {
      var isHr = ti % 5 === 0;
      var rad = (ti * 6 * Math.PI) / 180;
      var r1 = isHr ? 80 : 86;
      var r2 = 92;
      svg.appendChild(svgEl('line', {
        class: isHr ? 'clk-mark-hr' : 'clk-mark-min',
        'data-clk-mark': String(ti),
        x1: (110 + r1 * Math.sin(rad)).toFixed(2),
        y1: (110 - r1 * Math.cos(rad)).toFixed(2),
        x2: (110 + r2 * Math.sin(rad)).toFixed(2),
        y2: (110 - r2 * Math.cos(rad)).toFixed(2),
      }));
    }
    for (var hn = 1; hn <= 12; hn++) {
      var hRad = (hn * 30 * Math.PI) / 180;
      svg.appendChild(svgEl('text', {
        class: 'clk-num',
        x: (110 + 67 * Math.sin(hRad)).toFixed(2),
        y: (110 - 67 * Math.cos(hRad)).toFixed(2),
        'text-anchor': 'middle',
        'dominant-baseline': 'central',
      }, String(hn)));
    }
    var hourHand = svgEl('line', { class: 'clk-hand-hour', 'data-clk-hand': 'hour', x1: 110, y1: 110, x2: 110, y2: 60 });
    var minHand = svgEl('line', { class: 'clk-hand-min', 'data-clk-hand': 'minute', x1: 110, y1: 110, x2: 110, y2: 38 });
    var minRingGroup = null;
    if (!ctx.check && labelMode !== 'never') {
      minRingGroup = svgEl('g', minRingShown
        ? { class: 'clk-min-ring', 'data-clk-min-ring': '' }
        : { class: 'clk-min-ring', 'data-clk-min-ring': '', hidden: '' });
      for (var mn5 = 1; mn5 <= 12; mn5++) {
        var r5 = (mn5 * 30 * Math.PI) / 180;
        var mVal = (mn5 * 5) % 60;
        var mLbl = ':' + (mVal < 10 ? '0' + mVal : String(mVal));
        minRingGroup.appendChild(svgEl('text', {
          x: (110 + 104 * Math.sin(r5)).toFixed(2),
          y: (110 - 104 * Math.cos(r5)).toFixed(2),
          'text-anchor': 'middle',
          'dominant-baseline': 'central',
        }, mLbl));
      }
      svg.appendChild(minRingGroup);
    }
    svg.appendChild(hourHand);
    svg.appendChild(minHand);
    svg.appendChild(svgEl('circle', { class: 'clk-pivot', cx: 110, cy: 110, r: 5.5 }));

    var digitalEl = ctx.el('p', { class: 'clk-digital', 'data-clk-digital': '' });
    var toggleDigBtn = null;
    if (!ctx.check && !isRead && labelMode !== 'never') {
      toggleDigBtn = ctx.el('button', {
        type: 'button',
        'data-clk-toggle-digital': '',
        'aria-pressed': digitalHidden ? 'false' : 'true',
        on: { click: function () {
          if (locked) return;
          digitalHidden = !digitalHidden;
          if (!digitalHidden && typeof ctx.support === 'function') ctx.support('showDigital');
          paint(true);
        } },
        text: digitalHidden ? 'Show digital' : 'Hide digital',
      });
    }
    var amPmBtn = null;
    if (useAmPm && !isRead) {
      amPmBtn = ctx.el('button', {
        type: 'button',
        'data-clk-ampm': '',
        'aria-label': 'Switch AM and PM',
        on: { click: function () {
          if (locked) return;
          curMin = normMin(curMin + 720);
          hops.push(720);
          paint(true);
        } },
        text: 'Switch AM/PM',
      });
    }
    var digitalRow = ctx.el('div', { class: 'clk-digital-row' }, [digitalEl, toggleDigBtn, amPmBtn]);
    var trail = isRead ? null : ctx.el('div', { class: 'clk-trail', 'data-clk-trail': '', 'aria-label': 'Elapsed time steps' });

    var stepBy = function (delta) {
      if (locked || isRead || !delta) return;
      curMin = normMin(curMin + delta);
      hops.push(delta);
      paint(true);
    };

    var stageAttrs = {
      class: 'clk-stage',
      'data-clk-stage': '',
      role: 'group',
      'aria-label': isRead
        ? 'Analog clock face to read'
        : 'Interactive analog clock. Use Left and Right arrow keys for 1 minute, Up and Down arrows for 5 minutes, PageUp and PageDown for 60 minutes.',
    };
    if (!isRead) {
      stageAttrs.tabindex = '0';
      stageAttrs.on = {
        keydown: function (e) {
          if (locked) return;
          if (e.key === 'ArrowRight') { e.preventDefault(); stepBy(e.shiftKey ? 5 : 1); }
          else if (e.key === 'ArrowLeft') { e.preventDefault(); stepBy(e.shiftKey ? -5 : -1); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); stepBy(e.shiftKey ? 60 : 5); }
          else if (e.key === 'ArrowDown') { e.preventDefault(); stepBy(e.shiftKey ? -60 : -5); }
          else if (e.key === 'PageUp') { e.preventDefault(); stepBy(60); }
          else if (e.key === 'PageDown') { e.preventDefault(); stepBy(-60); }
        },
      };
    }
    var stage = ctx.el('div', stageAttrs, [svg, digitalRow, trail]);
    wrap.appendChild(stage);

    var readInput = null, readPeriodSel = null;
    if (isRead) {
      var readId = 'clk-in-' + String(item.id || '1').replace(/[^A-Za-z0-9_-]/g, '');
      readInput = ctx.el('input', {
        id: readId,
        type: 'text',
        autocomplete: 'off',
        'data-clk-input': '',
        placeholder: 'H:MM',
        'aria-label': 'Enter the digital time shown on the clock, such as 3:15',
        on: { keydown: function (e) { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229 && !e.repeat && submitBtn && !submitBtn.disabled) { e.preventDefault(); submitBtn.click(); } } },
      });
      var rChildren = [ctx.el('label', { for: readId, text: 'Digital time (H:MM):' }), readInput];
      if (useAmPm) {
        readPeriodSel = ctx.el('select', { 'data-clk-period-sel': '', 'aria-label': 'AM or PM' }, [
          ctx.el('option', { value: 'AM', text: 'AM' }),
          ctx.el('option', { value: 'PM', text: 'PM' }),
        ]);
        rChildren.push(readPeriodSel);
      }
      wrap.appendChild(ctx.el('div', { class: 'clk-read-row', 'data-clk-read-row': '' }, rChildren));
    }

    var readout = ctx.el('p', { class: 'mn-readout', 'data-clk-readout': '' });
    wrap.appendChild(readout);

    var hopSpecs = [-60, -15, -5, -1, 1, 5, 15, 60];
    var hopBtns = [];
    var hopsRow = isRead ? null : ctx.el('div', { class: 'clk-hops', role: 'group', 'aria-label': 'Elapsed time hop buttons' });
    if (!isRead) {
      hopSpecs.forEach(function (delta) {
        var lbl = (delta > 0 ? '+' : '\u2212') + Math.abs(delta) + 'm';
        var aria = (delta > 0 ? 'Add ' : 'Subtract ') + Math.abs(delta) + (Math.abs(delta) === 1 ? ' minute' : ' minutes');
        var b = ctx.el('button', {
          type: 'button',
          'data-clk-hop': String(delta),
          'aria-label': aria,
          on: { click: function () { stepBy(delta); } },
          text: lbl,
        });
        hopBtns.push(b);
        hopsRow.appendChild(b);
      });
      wrap.appendChild(hopsRow);
    }

    var undoBtn = isRead ? null : ctx.el('button', {
      type: 'button',
      'data-clk-undo': '',
      on: { click: function () {
        if (locked || !hops.length) return;
        var last = hops.pop();
        curMin = normMin(curMin - last);
        paint(true);
      } },
      text: 'Undo hop',
    });
    var resetBtn = isRead ? null : ctx.el('button', {
      type: 'button',
      'data-clk-reset': '',
      on: { click: function () {
        if (locked) return;
        curMin = startMin;
        hops = [];
        paint(true);
      } },
      text: 'Reset clock',
    });

    var hintBox = null, hintBtn = null;
    if (!ctx.check && item.hint) {
      hintBox = ctx.el('p', { class: 'mn-hint-box', 'data-mn-hint': '', hidden: true, text: item.hint });
      hintBtn = ctx.el('button', {
        type: 'button',
        'data-mn-hint-btn': '',
        'aria-expanded': 'false',
        on: { click: function () {
          var show = hintBox.hidden;
          hintBox.hidden = !show;
          hintBtn.setAttribute('aria-expanded', show ? 'true' : 'false');
          if (show && !locked && typeof ctx.support === 'function') ctx.support('hint');
        } },
        text: 'Show hint',
      });
    }

    var exampleBox = null, exampleBtn = null;
    if (!ctx.check && item.workedExample) {
      exampleBox = ctx.el('p', { class: 'mn-hint-box', 'data-clk-example': '', hidden: true, text: 'Worked example: ' + item.workedExample });
      exampleBtn = ctx.el('button', {
        type: 'button',
        'data-clk-example-btn': '',
        'aria-expanded': 'false',
        on: { click: function () {
          var show = exampleBox.hidden;
          exampleBox.hidden = !show;
          exampleBox.setAttribute('role', 'status');
          exampleBtn.setAttribute('aria-expanded', show ? 'true' : 'false');
          exampleBtn.textContent = show ? 'Hide worked example' : 'See worked example';
          if (typeof ctx.announce === 'function') ctx.announce(show ? ('Worked example shown. ' + exampleBox.textContent) : 'Worked example hidden.');
          if (show && !exampleBox._exLogged && !locked) { exampleBox._exLogged = true; if (typeof ctx.support === 'function') ctx.support('workedExample'); }
        } },
        text: 'See worked example',
      });
    }

    var submitBtn = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-mn-submit': '',
      on: { click: function () {
        if (locked || ctx.isDone()) return;
        var checkMin = curMin;
        var ans = fmtTime(curMin, useAmPm);
        if (isRead) {
          var rawRead = String((readInput && readInput.value) || '').trim();
          var rm = /^(\d{1,2})\s*:\s*(\d{2})(?:\s*(AM|PM))?$/i.exec(rawRead);
          if (!rm) {
            var badMsg = 'Enter the digital time using hours and minutes (for example, 3:15) first.';
            if (typeof ctx.feedback === 'function') ctx.feedback(badMsg);
            else { readout.textContent = badMsg; ctx.announce(badMsg); }
            if (readInput) readInput.focus();
            return;
          }
          var rh = Math.floor(Number(rm[1])), rmn = Math.floor(Number(rm[2]));
          if (rh < 1 || rh > 12 || rmn < 0 || rmn > 59) {
            var rngMsg = 'Use an hour from 1 to 12 and minutes from 00 to 59 (for example, 3:15).';
            if (typeof ctx.feedback === 'function') ctx.feedback(rngMsg);
            else { readout.textContent = rngMsg; ctx.announce(rngMsg); }
            if (readInput) readInput.focus();
            return;
          }
          var rAp = rm[3] ? rm[3].toUpperCase() : (readPeriodSel ? String(readPeriodSel.value || 'AM').toUpperCase() : '');
          var rh24 = useAmPm ? ((rh % 12) + (rAp === 'PM' ? 12 : 0)) : (rh === 12 ? 12 : rh);
          checkMin = normMin(rh24 * 60 + rmn);
          ans = fmtTime(checkMin, useAmPm);
        }
        if (ctx.check) {
          ctx.answer(ans);
          return;
        }
        var ok = useAmPm ? (checkMin === targetMin) : ((checkMin % 720) === (targetMin % 720));
        var wantLabel = fmtTime(targetMin, useAmPm);
        var showRetryTime = isRead || (!digitalHidden && labelMode !== 'never');
        var retryText = (isRead ? ('You entered ' + ans + '. ') : (showRetryTime ? ('Your clock shows ' + ans + '. ') : ''))
          + 'Check both the hour and minute hands' + (useAmPm ? ' (and AM/PM)' : '') + ' and try again.';
        if (!ok) {
          if (labelMode === 'after') {
            minRingShown = true;
            paint(false);
          } else if (minRingGroup) {
            minRingGroup.removeAttribute('hidden');
          }
          var tM = targetMin % 60, cM = checkMin % 60;
          var tH = Math.floor((targetMin % 720) / 60), cH = Math.floor((checkMin % 720) / 60);
          if (useAmPm && (checkMin % 720) === (targetMin % 720)) {
            retryText = 'The hands match, but check AM vs. PM when crossing 12:00.';
            if (typeof ctx.support === 'function') ctx.support('diag_clock_ampm');
          } else if ((tM > 0 && tM <= 12 && cM === (tM * 5) % 60) || (cM > 0 && cM <= 12 && tM === (cM * 5) % 60)) {
            retryText = labelMode === 'never'
              ? 'Each big clock number counts 5 minutes (1 = :05, 2 = :10, 3 = :15). Count by 5s around the dial and try again.'
              : 'Each big clock number counts 5 minutes (1 = :05, 2 = :10, 3 = :15). Check the 5-minute labels around the dial and try again.';
            if (typeof ctx.support === 'function') ctx.support('diag_clock_numeral_min');
          } else if (tM >= 45 && cM === tM && cH === ((tH + 1) % 12)) {
            retryText = 'Near the top of the hour, the hour hand gets close to the next number. Check which hour it just passed and try again.';
            if (typeof ctx.support === 'function') ctx.support('diag_clock_drift');
          } else if (tM % 5 === 0 && cM % 5 === 0 && ((tM / 5) % 12) === cH && tH === ((cM / 5) % 12) && cH !== tH) {
            retryText = 'The short hand shows the hour and the long hand counts minutes by 5s. Check which hand is which and try again.';
            if (typeof ctx.support === 'function') ctx.support('diag_clock_hand_swap');
          }
        } else if (labelMode === 'after' || labelMode === 'always') {
          digitalRevealed = true;
          minRingShown = true;
          paint(false);
        }
        ctx.answer(ans, ok, {
          correctText: 'Right! The clock shows ' + wantLabel + '.',
          retryText: retryText,
          missedText: 'Target time: ' + wantLabel + '.',
        });
      } },
      text: ctx.check ? 'Submit time' : (isRead ? 'Check time' : 'Check clock'),
    });

    wrap.appendChild(ctx.el('div', { class: 'mn-actions' }, [submitBtn, undoBtn, resetBtn, hintBtn, exampleBtn]));
    if (hintBox) wrap.appendChild(hintBox);
    if (exampleBox) wrap.appendChild(exampleBox);
    ctx.root.appendChild(wrap);

    var paint = function (say) {
      var h24 = Math.floor(curMin / 60);
      var mn = curMin % 60;
      var minAngle = mn * 6;
      var hrAngle = ((h24 % 12) + mn / 60) * 30;
      var mRad = (minAngle * Math.PI) / 180;
      var hRad = (hrAngle * Math.PI) / 180;
      hourHand.setAttribute('x2', (110 + 50 * Math.sin(hRad)).toFixed(2));
      hourHand.setAttribute('y2', (110 - 50 * Math.cos(hRad)).toFixed(2));
      hourHand.setAttribute('data-angle', hrAngle.toFixed(1));
      minHand.setAttribute('x2', (110 + 74 * Math.sin(mRad)).toFixed(2));
      minHand.setAttribute('y2', (110 - 74 * Math.cos(mRad)).toFixed(2));
      minHand.setAttribute('data-angle', minAngle.toFixed(1));

      if (minRingGroup) {
        var showRing = labelMode === 'always' || (labelMode === 'after' && minRingShown);
        if (showRing) minRingGroup.removeAttribute('hidden');
        else minRingGroup.setAttribute('hidden', '');
      }
      var showDigital = !ctx.check && (
        labelMode === 'never'
          ? (item.hideDigital === false && !isRead && !digitalHidden)
          : (!digitalHidden || digitalRevealed || locked)
      );
      wrap.setAttribute('data-clk-digital-shown', showDigital ? 'true' : 'false');
      var period = h24 < 12 ? 'AM' : 'PM';
      var timeLabel = fmtTime(curMin, true);
      var shortLabel = fmtTime(curMin, useAmPm);
      digitalEl.hidden = !showDigital;
      digitalEl.textContent = showDigital ? timeLabel : '';
      svg.setAttribute('aria-label', showDigital ? ('Analog clock showing ' + shortLabel) : handDesc(curMin, useAmPm));

      if (toggleDigBtn) {
        toggleDigBtn.setAttribute('aria-pressed', showDigital ? 'true' : 'false');
        toggleDigBtn.textContent = showDigital ? 'Hide digital' : 'Show digital';
        toggleDigBtn.disabled = locked;
      }
      if (amPmBtn) {
        amPmBtn.disabled = locked;
        amPmBtn.setAttribute('data-clk-period', period);
        amPmBtn.textContent = 'Period: ' + period + ' (Switch)';
        amPmBtn.setAttribute('aria-label', 'Currently ' + period + '. Switch AM and PM');
      }

      if (trail) {
        while (trail.firstChild) trail.removeChild(trail.firstChild);
        if (hops.length) {
          trail.appendChild(ctx.el('span', { class: 'fb-bar-label', text: 'Steps:' }));
          hops.slice(-8).forEach(function (d) {
            trail.appendChild(ctx.el('span', { class: 'clk-pill', text: d === 720 ? 'AM/PM' : fmtHop(d) }));
          });
        } else {
          trail.appendChild(ctx.el('span', { class: 'fb-bar-label', text: 'Started at ' + fmtTime(startMin, useAmPm) + '. Use hop buttons or arrow keys.' }));
        }
      }

      hopBtns.forEach(function (b) { b.disabled = locked; });
      if (undoBtn) undoBtn.disabled = locked || !hops.length;
      if (resetBtn) resetBtn.disabled = locked || (curMin === startMin && !hops.length);
      if (readInput) readInput.disabled = locked;
      if (readPeriodSel) readPeriodSel.disabled = locked;
      submitBtn.disabled = locked;
      var activeClk = ctx.root.ownerDocument && ctx.root.ownerDocument.activeElement;
      if (activeClk && activeClk.disabled && ctx.root.contains(activeClk) && !locked) {
        try { (hopBtns[4] && !hopBtns[4].disabled ? hopBtns[4] : submitBtn).focus(); } catch (_) {}
      }

      var line = isRead
        ? (showDigital ? ('Clock shows ' + shortLabel) : (handDesc(curMin, useAmPm) + '. Enter the digital time above.'))
        : showDigital
          ? ('Clock shows ' + shortLabel + (hops.length ? (' (' + hops.length + (hops.length === 1 ? ' step)' : ' steps)')) : ''))
          : ('Started at ' + fmtTime(startMin, useAmPm) + (hops.length ? (', ' + hops.length + (hops.length === 1 ? ' step taken (' : ' steps taken (') + hops.slice(-6).map(function (d) { return d === 720 ? 'AM/PM' : fmtHop(d); }).join(', ') + ')') : ' (0 steps taken)') + '. ' + handDesc(curMin, useAmPm));
      readout.textContent = line;
      if (say) ctx.announce(line);
    };
    paint(false);

    return {
      reveal: function () {
        locked = true;
        if (!ctx.check && labelMode !== 'never') {
          digitalRevealed = true;
          minRingShown = true;
        }
        if (!ctx.check) {
          curMin = targetMin;
          if (readInput) readInput.value = fmtTime(targetMin, false);
          if (readPeriodSel) readPeriodSel.value = Math.floor(targetMin / 60) < 12 ? 'AM' : 'PM';
        }
        paint(false);
      },
    };
  }

  // ---------------------------------------------------------------------------
  // Adapter 6: Area Model / Multiplication Array Builder (manip_area_model)
  // ---------------------------------------------------------------------------
  function renderAreaModel(item, ctx) {
    var rawLabelMode = ctx && ctx.check
      ? 'never'
      : (item && item.manipLabelMode)
        || (ctx && ctx.manipLabelMode)
        || (ctx && ctx.lesson && ctx.lesson.manipLabelMode)
        || 'after';
    var labelMode = rawLabelMode === 'always' ? 'always' : rawLabelMode === 'never' ? 'never' : 'after';
    var labelsRevealed = labelMode === 'always';
    var showScaffolds = function () { return labelMode === 'always' || (labelMode === 'after' && labelsRevealed); };

    var task = item.task === 'partial2x2' ? 'partial2x2' : item.task === 'partial' ? 'partial' : 'array';
    var locked = false;

    var wrap = ctx.el('div', {
      class: 'mn-wrap',
      'data-manip': 'area_model',
      'data-am-task': task,
      'data-mn-label-mode': labelMode,
      'data-am-labels': showScaffolds() ? 'shown' : 'hidden',
    });
    var promptText = item.prompt || (task === 'partial2x2'
      ? ('Use the 4-box area model to solve ' + (item.factorA || 14) + ' \u00d7 ' + (item.factorB || 23) + '.')
      : task === 'partial'
        ? ('Use the Tens and Ones area boxes to solve ' + (item.factorA || 14) + ' \u00d7 ' + (item.factorB || 6) + '.')
        : ('Build a ' + (item.targetRows || 4) + ' \u00d7 ' + (item.targetCols || 6) + ' multiplication array.'));
    wrap.appendChild(ctx.el('p', { class: 'mn-prompt', 'data-mn-prompt': '', text: promptText }));

    var eqEl = ctx.el('p', { class: 'am-eq', 'data-am-eq': '' });
    var readout = ctx.el('p', { class: 'mn-readout', 'data-am-readout': '' });

    var hintBox = null, hintBtn = null;
    if (!ctx.check && item.hint) {
      hintBox = ctx.el('p', { class: 'mn-hint-box', 'data-mn-hint': '', hidden: true, text: item.hint });
      hintBtn = ctx.el('button', {
        type: 'button',
        'data-mn-hint-btn': '',
        'aria-expanded': 'false',
        on: { click: function () {
          var show = hintBox.hidden;
          hintBox.hidden = !show;
          hintBtn.setAttribute('aria-expanded', show ? 'true' : 'false');
          if (show && !locked && typeof ctx.support === 'function') ctx.support('hint');
        } },
        text: 'Show hint',
      });
    }

    var exampleBox = null, exampleBtn = null;
    if (!ctx.check && item.workedExample) {
      exampleBox = ctx.el('p', { class: 'mn-hint-box', 'data-am-example': '', hidden: true, text: 'Worked example: ' + item.workedExample });
      exampleBtn = ctx.el('button', {
        type: 'button',
        'data-am-example-btn': '',
        'aria-expanded': 'false',
        on: { click: function () {
          var show = exampleBox.hidden;
          exampleBox.hidden = !show;
          exampleBox.setAttribute('role', 'status');
          exampleBtn.setAttribute('aria-expanded', show ? 'true' : 'false');
          exampleBtn.textContent = show ? 'Hide worked example' : 'See worked example';
          if (typeof ctx.announce === 'function') ctx.announce(show ? ('Worked example shown. ' + exampleBox.textContent) : 'Worked example hidden.');
          if (show && !exampleBox._exLogged && !locked) { exampleBox._exLogged = true; if (typeof ctx.support === 'function') ctx.support('workedExample'); }
        } },
        text: 'See worked example',
      });
    }

    if (task === 'partial2x2') {
      var fA = Math.max(11, Math.min(99, Math.floor(Number(item.factorA) || 14)));
      var fB = Math.max(11, Math.min(99, Math.floor(Number(item.factorB) || 23)));
      var aT = Math.floor(fA / 10) * 10, aO = fA % 10;
      var bT = Math.floor(fB / 10) * 10, bO = fB % 10;
      var eTT = aT * bT, eTO = aT * bO, eOT = aO * bT, eOO = aO * bO, eTot = fA * fB;
      var uid2 = String(item.id || '2').replace(/[^A-Za-z0-9_-]/g, '');
      var onEnter2 = function (e) { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229 && !e.repeat && submit2Btn && !submit2Btn.disabled) { e.preventDefault(); submit2Btn.click(); } };
      var mkIn = function (key, aria) {
        var inAttrs = {
          id: 'am2-' + key + '-' + uid2,
          type: 'text',
          inputmode: 'numeric',
          autocomplete: 'off',
          'aria-label': aria,
          placeholder: '?',
          on: { keydown: onEnter2, input: function () { paint2x2(false); } },
        };
        inAttrs['data-am-' + key] = '';
        return ctx.el('input', inAttrs);
      };
      var inTT = mkIn('tt', 'Box 1 partial product (row 1, column 1)');
      var inTO = mkIn('to', 'Box 2 partial product (row 1, column 2)');
      var inOT = mkIn('ot', 'Box 3 partial product (row 2, column 1)');
      var inOO = mkIn('oo', 'Box 4 partial product (row 2, column 2)');
      var inTot = mkIn('total', 'Combined total product for ' + fA + ' times ' + fB);
      var lblTT = ctx.el('label', { class: 'am-box-title', for: inTT.id, text: 'Box 1' });
      var lblTO = ctx.el('label', { class: 'am-box-title', for: inTO.id, text: 'Box 2' });
      var lblOT = ctx.el('label', { class: 'am-box-title', for: inOT.id, text: 'Box 3' });
      var lblOO = ctx.el('label', { class: 'am-box-title', for: inOO.id, text: 'Box 4' });
      var boxTT = ctx.el('div', { class: 'am-box', 'data-am-box': 'tt' }, [lblTT, inTT]);
      var boxTO = ctx.el('div', { class: 'am-box', 'data-am-box': 'to' }, [lblTO, inTO]);
      var boxOT = ctx.el('div', { class: 'am-box', 'data-am-box': 'ot' }, [lblOT, inOT]);
      var boxOO = ctx.el('div', { class: 'am-box', 'data-am-box': 'oo' }, [lblOO, inOO]);
      var grid2 = ctx.el('div', { class: 'am-grid-2x2', 'data-am-2x2': '' }, [
        ctx.el('div', { class: 'am-side-part', 'aria-hidden': 'true', text: '\u00d7' }),
        ctx.el('div', { class: 'am-top-part', role: 'note', 'data-am-col-dim': 'tens', 'aria-label': 'Column 1 width ' + bT, text: String(bT) }),
        ctx.el('div', { class: 'am-top-part', role: 'note', 'data-am-col-dim': 'ones', 'aria-label': 'Column 2 width ' + bO, text: String(bO) }),
        ctx.el('div', { class: 'am-side-part', role: 'note', 'data-am-row-dim': 'tens', 'aria-label': 'Row 1 height ' + aT, text: String(aT) }),
        boxTT,
        boxTO,
        ctx.el('div', { class: 'am-side-part', role: 'note', 'data-am-row-dim': 'ones', 'aria-label': 'Row 2 height ' + aO, text: String(aO) }),
        boxOT,
        boxOO,
      ]);
      var sumLbl2 = ctx.el('span', { 'data-am-sum-preview': '', text: '(Box 1) + (Box 2) + (Box 3) + (Box 4) =' });
      var sumRow2 = ctx.el('div', { class: 'am-sum-row', 'data-am-sum-row': '' }, [
        ctx.el('label', { for: inTot.id }, [sumLbl2]),
        inTot,
      ]);
      wrap.appendChild(ctx.el('div', { class: 'am-stage' }, [eqEl, grid2, sumRow2]));
      wrap.appendChild(readout);

      var clear2Btn = ctx.el('button', {
        type: 'button',
        'data-am-reset': '',
        on: { click: function () {
          if (locked) return;
          [inTT, inTO, inOT, inOO, inTot].forEach(function (el) { el.value = ''; });
          [boxTT, boxTO, boxOT, boxOO].forEach(function (el) { el.removeAttribute('data-state'); });
          paint2x2(true);
        } },
        text: 'Clear boxes',
      });
      var submit2Btn = ctx.el('button', {
        type: 'button',
        class: 'primary',
        'data-mn-submit': '',
        on: { click: function () {
          if (locked || ctx.isDone()) return;
          var vals = [inTT, inTO, inOT, inOO, inTot].map(function (el) {
            var s = String(el.value || '').trim();
            return s !== '' ? Number(s) : NaN;
          });
          if (vals.some(function (v) { return !isFinite(v); })) {
            var msg2 = 'Fill in all four area boxes and the combined total first.';
            if (typeof ctx.feedback === 'function') ctx.feedback(msg2);
            else { readout.textContent = msg2; ctx.announce(msg2); }
            var firstBad = [inTT, inTO, inOT, inOO, inTot][vals.findIndex(function (v) { return !isFinite(v); })];
            if (firstBad) firstBad.focus();
            return;
          }
          var ans2 = vals[0] + '+' + vals[1] + '+' + vals[2] + '+' + vals[3] + '=' + vals[4];
          if (ctx.check) { ctx.answer(ans2); return; }
          var okTT = vals[0] === eTT, okTO = vals[1] === eTO, okOT = vals[2] === eOT, okOO = vals[3] === eOO, okS2 = vals[4] === eTot;
          var ok2 = okTT && okTO && okOT && okOO && okS2;
          boxTT.setAttribute('data-state', okTT ? 'ok' : 'retry');
          boxTO.setAttribute('data-state', okTO ? 'ok' : 'retry');
          boxOT.setAttribute('data-state', okOT ? 'ok' : 'retry');
          boxOO.setAttribute('data-state', okOO ? 'ok' : 'retry');
          var retry2 = 'Check your four partial products and combined sum and try again.';
          var droppedZero = (!okTT && (vals[0] === (aT / 10) * (bT / 10) || vals[0] === (aT / 10) * bT || vals[0] === aT * (bT / 10)))
            || (!okTO && vals[1] === (aT / 10) * bO)
            || (!okOT && vals[2] === aO * (bT / 10));
          var addedSides = (!okTT && vals[0] === aT + bT) || (!okTO && vals[1] === aT + bO) || (!okOT && vals[2] === aO + bT) || (!okOO && vals[3] === aO + bO);
          if (droppedZero) {
            retry2 = 'Watch place-value zeros when multiplying tens (for example, ' + aT + ' \u00d7 ' + bT + ' has two tens zeros). Check the dashed box and try again.';
            if (typeof ctx.support === 'function') ctx.support('diag_tens_zero');
          } else if (addedSides) {
            retry2 = 'Multiply the side lengths of each rectangle rather than adding them, then try again.';
            if (typeof ctx.support === 'function') ctx.support('diag_add_not_mul');
          } else if (okTT && okTO && okOT && okOO && !okS2) {
            retry2 = 'All four partial products are right. Add ' + eTT + ' + ' + eTO + ' + ' + eOT + ' + ' + eOO + ' for the total.';
          }
          if (labelMode === 'after' && !labelsRevealed) {
            labelsRevealed = true;
            paint2x2(false);
          }
          ctx.answer(ans2, ok2, {
            correctText: 'Right! ' + fA + ' \u00d7 ' + fB + ' = ' + eTT + ' + ' + eTO + ' + ' + eOT + ' + ' + eOO + ' = ' + eTot + '.',
            retryText: retry2,
            missedText: 'Area model solution: ' + eTT + ' + ' + eTO + ' + ' + eOT + ' + ' + eOO + ' = ' + eTot + '.',
          });
        } },
        text: ctx.check ? 'Submit area model' : 'Check area model',
      });
      wrap.appendChild(ctx.el('div', { class: 'mn-actions' }, [submit2Btn, clear2Btn, hintBtn, exampleBtn]));
      if (hintBox) wrap.appendChild(hintBox);
      if (exampleBox) wrap.appendChild(exampleBox);
      ctx.root.appendChild(wrap);

      var paint2x2 = function (say) {
        var showFormulas = showScaffolds();
        wrap.setAttribute('data-am-labels', showFormulas ? 'shown' : 'hidden');
        var r1 = String(inTT.value || '').trim(), r2 = String(inTO.value || '').trim(), r3 = String(inOT.value || '').trim(), r4 = String(inOO.value || '').trim(), rS = String(inTot.value || '').trim();
        eqEl.textContent = showFormulas
          ? (fA + ' \u00d7 ' + fB + ' = (' + aT + ' + ' + aO + ') \u00d7 (' + bT + ' + ' + bO + ')')
          : (fA + ' \u00d7 ' + fB);
        lblTT.textContent = showFormulas ? (aT + ' \u00d7 ' + bT) : 'Box 1';
        lblTO.textContent = showFormulas ? (aT + ' \u00d7 ' + bO) : 'Box 2';
        lblOT.textContent = showFormulas ? (aO + ' \u00d7 ' + bT) : 'Box 3';
        lblOO.textContent = showFormulas ? (aO + ' \u00d7 ' + bO) : 'Box 4';
        inTT.setAttribute('aria-label', showFormulas ? (aT + ' times ' + bT) : 'Box 1 partial product (row 1, column 1)');
        inTO.setAttribute('aria-label', showFormulas ? (aT + ' times ' + bO) : 'Box 2 partial product (row 1, column 2)');
        inOT.setAttribute('aria-label', showFormulas ? (aO + ' times ' + bT) : 'Box 3 partial product (row 2, column 1)');
        inOO.setAttribute('aria-label', showFormulas ? (aO + ' times ' + bO) : 'Box 4 partial product (row 2, column 2)');
        sumLbl2.textContent = (r1 || 'Box 1') + ' + ' + (r2 || 'Box 2') + ' + ' + (r3 || 'Box 3') + ' + ' + (r4 || 'Box 4') + ' =';
        [inTT, inTO, inOT, inOO, inTot].forEach(function (el) { el.disabled = locked; });
        clear2Btn.disabled = locked || (!r1 && !r2 && !r3 && !r4 && !rS);
        submit2Btn.disabled = locked;
        var line = '4-box area model for ' + fA + ' \u00d7 ' + fB + ': ' + (r1 || '?') + ' + ' + (r2 || '?') + ' + ' + (r3 || '?') + ' + ' + (r4 || '?') + ' = ' + (rS || '?');
        readout.textContent = line;
        if (say) ctx.announce(line);
      };
      paint2x2(false);
      return {
        reveal: function () {
          locked = true;
          if (!ctx.check && labelMode === 'after') labelsRevealed = true;
          if (!ctx.check) {
            inTT.value = String(eTT); inTO.value = String(eTO); inOT.value = String(eOT); inOO.value = String(eOO); inTot.value = String(eTot);
            [boxTT, boxTO, boxOT, boxOO].forEach(function (el) { el.setAttribute('data-state', 'ok'); });
          }
          paint2x2(false);
        },
      };
    }

    if (task === 'partial') {
      var factorA = Math.max(11, Math.min(99, Math.floor(Number(item.factorA) || 14)));
      var factorB = Math.max(2, Math.min(9, Math.floor(Number(item.factorB) || 6)));
      var tensPart = Math.floor(factorA / 10) * 10;
      var onesPart = factorA % 10;
      var expTens = tensPart * factorB;
      var expOnes = onesPart * factorB;
      var expTotal = factorA * factorB;

      var uid = String(item.id || '1').replace(/[^A-Za-z0-9_-]/g, '');
      var tensId = 'am-t-' + uid;
      var onesId = 'am-o-' + uid;
      var sumId = 'am-s-' + uid;

      var onEnter = function (e) { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229 && !e.repeat && submitBtn && !submitBtn.disabled) { e.preventDefault(); submitBtn.click(); } };
      var tensInput = ctx.el('input', {
        id: tensId,
        type: 'text',
        inputmode: 'numeric',
        autocomplete: 'off',
        'data-am-tens': '',
        'aria-label': 'Tens box partial product',
        placeholder: '?',
        on: { keydown: onEnter, input: function () { paintPartial(false); } },
      });
      var onesInput = ctx.el('input', {
        id: onesId,
        type: 'text',
        inputmode: 'numeric',
        autocomplete: 'off',
        'data-am-ones': '',
        'aria-label': 'Ones box partial product',
        placeholder: '?',
        on: { keydown: onEnter, input: function () { paintPartial(false); } },
      });
      var totalInput = ctx.el('input', {
        id: sumId,
        type: 'text',
        inputmode: 'numeric',
        autocomplete: 'off',
        'data-am-total': '',
        'aria-label': 'Combined total product for ' + factorA + ' times ' + factorB,
        placeholder: '?',
        on: { keydown: onEnter, input: function () { paintPartial(false); } },
      });

      var tensBoxLbl = ctx.el('label', { class: 'am-box-title', for: tensId, text: 'Tens box' });
      var onesBoxLbl = ctx.el('label', { class: 'am-box-title', for: onesId, text: 'Ones box' });
      var tensBox = ctx.el('div', { class: 'am-box', 'data-am-box': 'tens' }, [
        tensBoxLbl,
        tensInput,
      ]);
      var onesBox = ctx.el('div', { class: 'am-box', 'data-am-box': 'ones' }, [
        onesBoxLbl,
        onesInput,
      ]);
      tensBox.style.flex = String(Math.max(2, Math.round(tensPart / 10) + 1)) + ' 1 160px';
      onesBox.style.flex = '1 1 130px';

      var topTens = ctx.el('span', { class: 'am-top-part', 'data-am-col-dim': 'tens', text: String(tensPart) });
      var topOnes = ctx.el('span', { class: 'am-top-part', 'data-am-col-dim': 'ones', text: String(onesPart) });
      topTens.style.flex = String(Math.max(2, Math.round(tensPart / 10) + 1)) + ' 1 140px';
      topOnes.style.flex = '1 1 110px';

      var splitMain = ctx.el('div', { class: 'am-split-main' }, [
        ctx.el('div', { class: 'am-top-dims', role: 'group', 'data-am-top-dims': '', 'aria-label': 'Top side split into ' + tensPart + ' plus ' + onesPart }, [topTens, ctx.el('span', { 'aria-hidden': 'true', text: '+' }), topOnes]),
        ctx.el('div', { class: 'am-boxes' }, [tensBox, onesBox]),
      ]);
      var splitWrap = ctx.el('div', { class: 'am-split-wrap' }, [
        ctx.el('div', { class: 'am-side-dim', role: 'note', 'data-am-side-dim': '', 'aria-label': 'Left side ' + factorB, text: String(factorB) }),
        splitMain,
      ]);

      var sumLabel = ctx.el('span', { 'data-am-sum-preview': '', text: '(Tens) + (Ones) =' });
      var sumRow = ctx.el('div', { class: 'am-sum-row', 'data-am-sum-row': '' }, [
        ctx.el('label', { for: sumId }, [sumLabel]),
        totalInput,
      ]);

      var stage = ctx.el('div', { class: 'am-stage' }, [eqEl, splitWrap, sumRow]);
      wrap.appendChild(stage);
      wrap.appendChild(readout);

      var clearBtn = ctx.el('button', {
        type: 'button',
        'data-am-reset': '',
        on: { click: function () {
          if (locked) return;
          tensInput.value = '';
          onesInput.value = '';
          totalInput.value = '';
          tensBox.removeAttribute('data-state');
          onesBox.removeAttribute('data-state');
          paintPartial(true);
        } },
        text: 'Clear boxes',
      });

      var submitBtn = ctx.el('button', {
        type: 'button',
        class: 'primary',
        'data-mn-submit': '',
        on: { click: function () {
          if (locked || ctx.isDone()) return;
          var rT = String(tensInput.value || '').trim();
          var rO = String(onesInput.value || '').trim();
          var rS = String(totalInput.value || '').trim();
          var gT = rT !== '' ? Number(rT) : NaN;
          var gO = rO !== '' ? Number(rO) : NaN;
          var gS = rS !== '' ? Number(rS) : NaN;
          if (!isFinite(gT) || !isFinite(gO) || !isFinite(gS)) {
            var msg = 'Enter the Tens partial product, the Ones partial product, and the combined total first.';
            if (typeof ctx.feedback === 'function') ctx.feedback(msg);
            else { readout.textContent = msg; ctx.announce(msg); }
            if (!isFinite(gT)) tensInput.focus();
            else if (!isFinite(gO)) onesInput.focus();
            else totalInput.focus();
            return;
          }
          var ans = gT + '+' + gO + '=' + gS;
          if (ctx.check) {
            ctx.answer(ans);
            return;
          }
          var okT = gT === expTens;
          var okO = gO === expOnes;
          var okS = gS === expTotal;
          var ok = okT && okO && okS;
          tensBox.setAttribute('data-state', okT ? 'ok' : 'retry');
          onesBox.setAttribute('data-state', okO ? 'ok' : 'retry');
          var retryMsg = 'Check your partial products and combined sum and try again.';
          if (!okT && gT === (tensPart / 10) * factorB) {
            retryMsg = 'The ' + (tensPart / 10) + ' in ' + factorA + ' stands for ' + tensPart + ' (tens), so multiply ' + tensPart + ' \u00d7 ' + factorB + ', not ' + (tensPart / 10) + ' \u00d7 ' + factorB + '.';
            if (typeof ctx.support === 'function') ctx.support('diag_tens_zero');
          } else if ((!okT && gT === tensPart + factorB) || (!okO && gO === onesPart + factorB)) {
            retryMsg = 'Multiply the two sides of each rectangle rather than adding them, then try again.';
            if (typeof ctx.support === 'function') ctx.support('diag_add_not_mul');
          } else if (!okT && !okO) retryMsg = labelMode === 'never'
            ? 'Check both area boxes and try again.'
            : ('Check both area boxes: multiply ' + tensPart + ' \u00d7 ' + factorB + ' and ' + onesPart + ' \u00d7 ' + factorB + '.');
          else if (!okT) retryMsg = labelMode === 'never'
            ? 'Check your Tens box and try again.'
            : ('Check your Tens box (' + tensPart + ' \u00d7 ' + factorB + ') and try again.');
          else if (!okO) retryMsg = labelMode === 'never'
            ? 'Check your Ones box and try again.'
            : ('Check your Ones box (' + onesPart + ' \u00d7 ' + factorB + ') and try again.');
          else if (!okS) retryMsg = 'Both partial products are right. Add ' + expTens + ' + ' + expOnes + ' for the combined total.';
          if (labelMode === 'after' && !labelsRevealed) {
            labelsRevealed = true;
            paintPartial(false);
          }
          ctx.answer(ans, ok, {
            correctText: 'Right! ' + factorA + ' \u00d7 ' + factorB + ' = ' + expTens + ' + ' + expOnes + ' = ' + expTotal + '.',
            retryText: retryMsg,
            missedText: 'Area model solution: (' + tensPart + ' \u00d7 ' + factorB + ' = ' + expTens + ') + (' + onesPart + ' \u00d7 ' + factorB + ' = ' + expOnes + ') = ' + expTotal + '.',
          });
        } },
        text: ctx.check ? 'Submit area model' : 'Check area model',
      });

      wrap.appendChild(ctx.el('div', { class: 'mn-actions' }, [submitBtn, clearBtn, hintBtn, exampleBtn]));
      if (hintBox) wrap.appendChild(hintBox);
      if (exampleBox) wrap.appendChild(exampleBox);
      ctx.root.appendChild(wrap);

      var paintPartial = function (say) {
        var showFormulas = showScaffolds();
        wrap.setAttribute('data-am-labels', showFormulas ? 'shown' : 'hidden');
        var rT = String(tensInput.value || '').trim();
        var rO = String(onesInput.value || '').trim();
        var rS = String(totalInput.value || '').trim();
        eqEl.textContent = showFormulas
          ? (factorA + ' \u00d7 ' + factorB + ' = (' + tensPart + ' \u00d7 ' + factorB + ') + (' + onesPart + ' \u00d7 ' + factorB + ')')
          : (factorA + ' \u00d7 ' + factorB);
        tensBoxLbl.textContent = showFormulas ? ('Tens: ' + tensPart + ' \u00d7 ' + factorB) : 'Tens box';
        onesBoxLbl.textContent = showFormulas ? ('Ones: ' + onesPart + ' \u00d7 ' + factorB) : 'Ones box';
        tensInput.setAttribute('aria-label', showFormulas
          ? ('Tens partial product for ' + tensPart + ' times ' + factorB)
          : 'Tens box partial product');
        onesInput.setAttribute('aria-label', showFormulas
          ? ('Ones partial product for ' + onesPart + ' times ' + factorB)
          : 'Ones box partial product');
        sumLabel.textContent = (rT || 'Tens') + ' + ' + (rO || 'Ones') + ' =';
        tensInput.disabled = locked;
        onesInput.disabled = locked;
        totalInput.disabled = locked;
        clearBtn.disabled = locked || (!rT && !rO && !rS);
        submitBtn.disabled = locked;
        var line = 'Area model for ' + factorA + ' \u00d7 ' + factorB + ': Tens box = ' + (rT || 'blank') + ', Ones box = ' + (rO || 'blank') + ', Total = ' + (rS || 'blank');
        readout.textContent = line;
        if (say) ctx.announce(line);
      };
      paintPartial(false);

      return {
        reveal: function () {
          locked = true;
          if (!ctx.check && labelMode === 'after') labelsRevealed = true;
          if (!ctx.check) {
            tensInput.value = String(expTens);
            onesInput.value = String(expOnes);
            totalInput.value = String(expTotal);
            tensBox.setAttribute('data-state', 'ok');
            onesBox.setAttribute('data-state', 'ok');
          }
          paintPartial(false);
        },
      };
    }

    // Basic Multiplication Array mode
    var rawTargetRows = Math.max(1, Math.min(10, Math.round(Number(item.targetRows || item.factorA) || 4)));
    var rawTargetCols = Math.max(1, Math.min(10, Math.round(Number(item.targetCols || item.factorB) || 6)));
    var maxRows = Math.max(8, Math.min(10, Math.floor(Number(item.maxRows) || Math.max(8, rawTargetRows + 2))));
    var maxCols = Math.max(8, Math.min(10, Math.floor(Number(item.maxCols) || Math.max(8, rawTargetCols + 2))));
    var targetRows = Math.max(1, Math.min(maxRows, rawTargetRows));
    var targetCols = Math.max(1, Math.min(maxCols, rawTargetCols));
    var exactOrder = item.exactOrder === true;
    var curRows = Math.max(0, Math.min(maxRows, Math.floor(Number(item.startRows) || 0)));
    var curCols = Math.max(0, Math.min(maxCols, Math.floor(Number(item.startCols) || 0)));

    var rowLbl = ctx.el('span', { class: 'am-dim-lbl', 'data-am-rows-val': '', text: 'Rows: 0' });
    var colLbl = ctx.el('span', { class: 'am-dim-lbl', 'data-am-cols-val': '', text: 'Cols: 0' });
    var rowDec = ctx.el('button', {
      type: 'button',
      'data-am-row-dec': '',
      'aria-label': 'Remove 1 row',
      on: { click: function () { if (locked || curRows <= 0) return; curRows--; if (curRows === 0) curCols = 0; paintArray(true); } },
      text: '\u2212',
    });
    var rowInc = ctx.el('button', {
      type: 'button',
      'data-am-row-inc': '',
      'aria-label': 'Add 1 row',
      on: { click: function () { if (locked || curRows >= maxRows) return; curRows++; if (curCols === 0) curCols = 1; paintArray(true); } },
      text: '+',
    });
    var colDec = ctx.el('button', {
      type: 'button',
      'data-am-col-dec': '',
      'aria-label': 'Remove 1 column',
      on: { click: function () { if (locked || curCols <= 0) return; curCols--; if (curCols === 0) curRows = 0; paintArray(true); } },
      text: '\u2212',
    });
    var colInc = ctx.el('button', {
      type: 'button',
      'data-am-col-inc': '',
      'aria-label': 'Add 1 column',
      on: { click: function () { if (locked || curCols >= maxCols) return; curCols++; if (curRows === 0) curRows = 1; paintArray(true); } },
      text: '+',
    });

    var ctrls = ctx.el('div', { class: 'am-ctrls', role: 'group', 'aria-label': 'Array rows and columns controls' }, [
      ctx.el('div', { class: 'am-dim-grp' }, [rowDec, rowLbl, rowInc]),
      ctx.el('div', { class: 'am-dim-grp' }, [colDec, colLbl, colInc]),
    ]);

    var gridEl = ctx.el('div', { class: 'am-grid', role: 'group', 'aria-label': 'Interactive multiplication array grid', 'data-am-grid': '' });
    gridEl.style.gridTemplateColumns = 'repeat(' + maxCols + ', max-content)';
    var cellBtns = [];
    var activeCellIdx = 0;
    var syncCellRoving = function (nextIdx) {
      if (!cellBtns.length) return;
      activeCellIdx = Math.max(0, Math.min(cellBtns.length - 1, Number(nextIdx) || 0));
      for (var ci = 0; ci < cellBtns.length; ci++) {
        cellBtns[ci].tabIndex = ci === activeCellIdx ? 0 : -1;
      }
    };
    for (var r = 1; r <= maxRows; r++) {
      for (var c = 1; c <= maxCols; c++) {
        (function (rr, cc) {
          var myIdx = (rr - 1) * maxCols + (cc - 1);
          var cellCls = 'am-cell'
            + (!ctx.check && rr === 5 && maxRows > 5 ? ' am-cell-b5r' : '')
            + (!ctx.check && cc === 5 && maxCols > 5 ? ' am-cell-b5c' : '');
          var cb = ctx.el('button', {
            type: 'button',
            class: cellCls,
            tabindex: myIdx === 0 ? '0' : '-1',
            'data-am-cell': rr + '-' + cc,
            'data-am-bench': (!ctx.check && ((rr === 5 && maxRows > 5) || (cc === 5 && maxCols > 5))) ? '5' : null,
            'aria-pressed': 'false',
            'aria-label': 'Shade ' + rr + ' by ' + cc + ' rectangle',
            on: {
              focus: function () { syncCellRoving(myIdx); },
              click: function () {
                if (locked) return;
                syncCellRoving(myIdx);
                curRows = rr;
                curCols = cc;
                paintArray(true);
              },
              keydown: function (e) {
                var nr = rr, nc = cc;
                if (e.key === 'ArrowRight') nc = Math.min(maxCols, cc + 1);
                else if (e.key === 'ArrowLeft') nc = Math.max(1, cc - 1);
                else if (e.key === 'ArrowDown') nr = Math.min(maxRows, rr + 1);
                else if (e.key === 'ArrowUp') nr = Math.max(1, rr - 1);
                else if (e.key === 'Home') nc = 1;
                else if (e.key === 'End') nc = maxCols;
                else return;
                e.preventDefault();
                var targetIdx = (nr - 1) * maxCols + (nc - 1);
                syncCellRoving(targetIdx);
                var targetBtn = cellBtns[targetIdx];
                if (targetBtn) targetBtn.focus();
              },
            },
          });
          cellBtns.push(cb);
          gridEl.appendChild(cb);
        })(r, c);
      }
    }

    var stage = ctx.el('div', { class: 'am-stage' }, [
      eqEl,
      ctrls,
      ctx.el('div', { class: 'am-grid-scroll' }, [gridEl]),
    ]);
    wrap.appendChild(stage);
    wrap.appendChild(readout);

    var resetBtn = ctx.el('button', {
      type: 'button',
      'data-am-reset': '',
      on: { click: function () {
        if (locked) return;
        curRows = 0; curCols = 0;
        paintArray(true);
      } },
      text: 'Clear array',
    });

    var submitBtn = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-mn-submit': '',
      on: { click: function () {
        if (locked || ctx.isDone()) return;
        if (curRows <= 0 || curCols <= 0) {
          var emptyMsg = 'Shade at least 1 row and 1 column on the array first.';
          if (typeof ctx.feedback === 'function') ctx.feedback(emptyMsg);
          else { readout.textContent = emptyMsg; ctx.announce(emptyMsg); }
          return;
        }
        var prod = curRows * curCols;
        var ans = curRows + 'x' + curCols + '=' + prod;
        if (ctx.check) {
          ctx.answer(ans);
          return;
        }
        var exactOk = curRows === targetRows && curCols === targetCols;
        var commOk = (curRows === targetRows && curCols === targetCols) || (curRows === targetCols && curCols === targetRows);
        var ok = exactOrder ? exactOk : commOk;
        var wantProd = targetRows * targetCols;
        var retryText = labelMode === 'never'
          ? ('Your array is ' + curRows + ' \u00d7 ' + curCols + '. Adjust the rows and columns to match ' + targetRows + ' \u00d7 ' + targetCols + ' and try again.')
          : ('Your array is ' + curRows + ' \u00d7 ' + curCols + ' = ' + prod + '. Adjust the rows and columns to match ' + targetRows + ' \u00d7 ' + targetCols + ' and try again.');
        if (labelMode === 'after' && !labelsRevealed) {
          labelsRevealed = true;
          paintArray(false);
        }
        ctx.answer(ans, ok, {
          correctText: 'Right! ' + curRows + ' \u00d7 ' + curCols + ' = ' + wantProd + '.',
          retryText: retryText,
          missedText: 'Target array: ' + targetRows + ' \u00d7 ' + targetCols + ' = ' + wantProd + '.',
        });
      } },
      text: ctx.check ? 'Submit array' : 'Check array',
    });

    wrap.appendChild(ctx.el('div', { class: 'mn-actions' }, [submitBtn, resetBtn, hintBtn, exampleBtn]));
    if (hintBox) wrap.appendChild(hintBox);
    if (exampleBox) wrap.appendChild(exampleBox);
    ctx.root.appendChild(wrap);

    var paintArray = function (say) {
      var prod = curRows * curCols;
      var showProd = showScaffolds();
      wrap.setAttribute('data-am-labels', showProd ? 'shown' : 'hidden');
      rowLbl.textContent = 'Rows: ' + curRows;
      colLbl.textContent = 'Cols: ' + curCols;
      rowDec.disabled = locked || curRows <= 0;
      rowInc.disabled = locked || curRows >= maxRows;
      colDec.disabled = locked || curCols <= 0;
      colInc.disabled = locked || curCols >= maxCols;
      resetBtn.disabled = locked || (curRows === 0 && curCols === 0);
      submitBtn.disabled = locked;
      var activeAm = ctx.root.ownerDocument && ctx.root.ownerDocument.activeElement;
      if (activeAm && activeAm.disabled && ctx.root.contains(activeAm) && !locked) {
        var amFallback = activeAm === rowDec ? rowInc
          : (activeAm === rowInc ? rowDec
            : (activeAm === colDec ? colInc
              : (activeAm === colInc ? colDec : submitBtn)));
        if (amFallback && !amFallback.disabled && typeof amFallback.focus === 'function') {
          try { amFallback.focus(); } catch (_) {}
        }
      }
      for (var i = 0; i < cellBtns.length; i++) {
        var r = Math.floor(i / maxCols) + 1;
        var c = (i % maxCols) + 1;
        var on = r <= curRows && c <= curCols;
        cellBtns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
        cellBtns[i].disabled = locked;
      }
      eqEl.textContent = (curRows > 0 && curCols > 0)
        ? (showProd ? (curRows + ' \u00d7 ' + curCols + ' = ' + prod) : (curRows + ' \u00d7 ' + curCols))
        : 'Select rows and columns to build the array';
      var line = (curRows > 0 && curCols > 0)
        ? (showProd
          ? ('Array: ' + curRows + ' rows \u00d7 ' + curCols + ' columns = ' + prod + ' square units')
          : ('Array: ' + curRows + ' rows \u00d7 ' + curCols + ' columns'))
        : 'Array empty: 0 rows by 0 columns';
      readout.textContent = line;
      if (say) ctx.announce(line);
    };
    paintArray(false);

    return {
      reveal: function (wasCorrect) {
        locked = true;
        if (!ctx.check && labelMode === 'after') labelsRevealed = true;
        if (!ctx.check && !(wasCorrect === true && curRows > 0 && curCols > 0)) {
          curRows = targetRows;
          curCols = targetCols;
        }
        paintArray(false);
      },
    };
  }

  // ---------------------------------------------------------------------------
  // Shared Read Aloud wrapper (delegates to ctx.readAloud; zero outer closures)
  // ---------------------------------------------------------------------------
  function manipReadAloudWrapper(origRender, activityId) {
    return function (item, ctx) {
      var handle = origRender(item, ctx) || {};
      var root = ctx && ctx.root;
      if (root && typeof ctx.el === 'function') {
        var wrapEl = root.querySelector ? root.querySelector('.mn-wrap') : null;
        var readoutEl = wrapEl && wrapEl.querySelector ? wrapEl.querySelector('.mn-readout') : null;
        if (wrapEl && readoutEl && !wrapEl.querySelector('details.math-model-table-disclosure')) {
          var names = {
            manip_base_ten: 'Base-Ten Blocks model',
            manip_fraction_bars: 'Fraction Bars model',
            manip_number_line: 'Interactive Number Line model',
            manip_balance_scale: 'Balance-Scale Equation model',
            manip_clock: 'Analog Clock model',
            manip_area_model: 'Area Model and Array'
          };
          var modelCaption = names[activityId] || 'Interactive visual math model';
          var det = ctx.el('details', { class: 'math-model-table-disclosure', 'data-model-kind': activityId });
          det.appendChild(ctx.el('summary', { text: 'Show visual model as text and table' }));
          var body = ctx.el('div', { class: 'math-model-table-body' });
          var sumP = ctx.el('p', { class: 'math-model-text-summary' });
          var tbl = ctx.el('table', { class: 'math-model-data-table' });
          tbl.appendChild(ctx.el('caption', { text: modelCaption }));
          tbl.appendChild(ctx.el('thead', {}, [
            ctx.el('tr', {}, [
              ctx.el('th', { scope: 'col', text: 'Feature' }),
              ctx.el('th', { scope: 'col', text: 'Current visual state' })
            ])
          ]));
          var tbody = ctx.el('tbody');
          tbl.appendChild(tbody);
          body.appendChild(sumP);
          body.appendChild(tbl);
          det.appendChild(body);
          var syncManipTable = function () {
            var rows = [];
            var curRead = String(readoutEl.textContent || '').replace(/\s+/g, ' ').trim();
            var promptNode = wrapEl.querySelector('[data-mn-prompt]');
            var promptTxt = promptNode ? String(promptNode.textContent || '').replace(/\s+/g, ' ').trim() : '';
            if (promptTxt) rows.push(['Prompt', promptTxt]);
            if (curRead) rows.push(['Current model', curRead]);
            if (activityId === 'manip_base_ten') {
              var cols = wrapEl.querySelectorAll('.b10-col');
              var colParts = [];
              for (var ci = 0; ci < cols.length; ci++) {
                var ttl = cols[ci].querySelector('.b10-title');
                var cnt = cols[ci].querySelector('.b10-count');
                if (ttl && cnt && !cnt.hidden) colParts.push(String(ttl.textContent || '').trim() + ': ' + String(cnt.textContent || '').trim());
              }
              if (colParts.length) rows.push(['Columns shown', colParts.join(' · ')]);
              var delta = wrapEl.querySelector('[data-b10-delta]');
              if (delta && !delta.hidden && String(delta.textContent || '').trim()) rows.push(['Changes', String(delta.textContent || '').trim()]);
            } else if (activityId === 'manip_fraction_bars') {
              var refs = wrapEl.querySelectorAll('.fb-bar-label');
              var refTxts = [];
              for (var ri = 0; ri < refs.length; ri++) {
                var rt = String(refs[ri].textContent || '').replace(/\s+/g, ' ').trim();
                if (rt) refTxts.push(rt);
              }
              if (refTxts.length) rows.push(['Reference bars', refTxts.join(' · ')]);
              var parts = wrapEl.querySelectorAll('[data-fb-part]');
              if (parts.length) {
                var sh = wrapEl.querySelectorAll('[data-fb-part][aria-pressed="true"]').length;
                rows.push(['Work bar shading', sh + ' of ' + parts.length + ' equal parts shaded']);
              }
            } else if (activityId === 'manip_number_line') {
              var actStop = wrapEl.querySelector('.nl-stop[aria-pressed="true"]');
              if (actStop && actStop.getAttribute('aria-label')) rows.push(['Selected position', actStop.getAttribute('aria-label')]);
            } else if (activityId === 'manip_balance_scale') {
              var pans = wrapEl.querySelectorAll('.bal-pan');
              for (var pi = 0; pi < pans.length; pi++) {
                var pLbl = pans[pi].getAttribute('aria-label') || String(pans[pi].textContent || '').replace(/\s+/g, ' ').trim();
                if (pLbl) rows.push([pi === 0 ? 'Left pan' : 'Right pan', pLbl]);
              }
            } else if (activityId === 'manip_clock') {
              var clkSvg = wrapEl.querySelector('[data-clk-svg]');
              if (clkSvg && clkSvg.getAttribute('aria-label')) rows.push(['Clock face', clkSvg.getAttribute('aria-label')]);
            } else if (activityId === 'manip_area_model') {
              var eqNode = wrapEl.querySelector('.am-eq');
              if (eqNode && String(eqNode.textContent || '').trim()) rows.push(['Model equation', String(eqNode.textContent || '').trim()]);
              var boxTitles = wrapEl.querySelectorAll('.am-box-title');
              if (boxTitles.length) {
                var bt = [];
                for (var bi = 0; bi < boxTitles.length; bi++) {
                  var txt = String(boxTitles[bi].textContent || '').replace(/\s+/g, ' ').trim();
                  if (txt) bt.push(txt);
                }
                if (bt.length) rows.push(['Partial-product boxes', bt.join(' · ')]);
              }
            }
            if (!rows.length) rows.push(['Model', modelCaption]);
            sumP.textContent = curRead || modelCaption;
            while (tbody.firstChild) tbody.removeChild(tbody.firstChild);
            for (var r = 0; r < rows.length; r++) {
              tbody.appendChild(ctx.el('tr', {}, [
                ctx.el('th', { scope: 'row', text: rows[r][0] }),
                ctx.el('td', { text: rows[r][1] })
              ]));
            }
          };
          syncManipTable();
          var actions = activityId === 'manip_fraction_bars' && wrapEl.querySelector('.mn-actions');
        if (actions) wrapEl.insertBefore(det, actions.nextSibling);
        else if (readoutEl.parentNode) readoutEl.parentNode.insertBefore(det, readoutEl.nextSibling);
          else wrapEl.appendChild(det);
          var MutObs = (wrapEl.ownerDocument && wrapEl.ownerDocument.defaultView && wrapEl.ownerDocument.defaultView.MutationObserver)
            || (typeof MutationObserver === 'function' ? MutationObserver : null);
          if (MutObs) {
            try {
              var obs = new MutObs(function () { syncManipTable(); });
              obs.observe(readoutEl, { childList: true, characterData: true, subtree: true });
            } catch (_) {}
          }
          if (typeof handle.reveal === 'function') {
            var origReveal = handle.reveal;
            handle.reveal = function () {
              var rv = origReveal.apply(this, arguments);
              syncManipTable();
              return rv;
            };
          }
        }
      }
      if (!ctx || typeof ctx.readAloud !== 'function') return handle;
      var L = ctx.L || {};
      return ctx.readAloud({
        handle: handle,
        rowClass: 'mn-read-row',
        wrapSelector: '.mn-wrap',
        anchorSelectors: ['.mn-sub', '[data-mn-prompt]'],
        // 2026-11-30: getParts gives the parts getText joins, so Read aloud can play a recording of each part.
        getParts: function () {
          var parts = [];
          var add = function (s) {
            var t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
            if (t && parts.indexOf(t) < 0) parts.push(t);
          };
          var promptEl = root && root.querySelector('[data-mn-prompt]');
          add((promptEl && promptEl.textContent) || (item && item.prompt) || '');
          var subEl = root && root.querySelector('.mn-sub');
          if (subEl && !subEl.hidden) add(subEl.textContent);
          add(L[activityId + '_directions']);
          return parts;
        },
        getText: function () {
          return this.getParts().map(function (p) { return /[.!?]$/.test(p) ? p : p + '.'; }).join(' ');
        },
        // 2026-11-29: these tools are built with blocks, bars, hops and hands, so they have no answer choices to read.
        // The one set is the three compare buttons of the fraction bars (<, =, >), read by their names in practice.
        // In a check they are not named: knowing which symbol is which is part of what the check asks.
        getChoices: function () {
          if (!root || ctx.check) return [];
          var out = [];
          var cmp = root.querySelectorAll('[data-fb-cmp]');
          for (var i = 0; i < cmp.length; i++) {
            if (cmp[i].closest && cmp[i].closest('[hidden]')) continue;
            out.push(String(cmp[i].getAttribute('aria-label') || cmp[i].textContent || '').replace(/\s*\([^)]*\)\s*$/, ''));
          }
          return out;
        },
      });
    };
  }

  function wrapManipRender(origRender, activityId) {
    var wrapped = function (item, ctx) {
      return manipReadAloudWrapper(origRender, activityId)(item, ctx);
    };
    var src = '(' + manipReadAloudWrapper.toString() + ')(' + origRender.toString() + ',' + JSON.stringify(activityId) + ')';
    wrapped.toString = function () { return src; };
    return wrapped;
  }

  // ---------------------------------------------------------------------------
  // Check-mode prepare() and score() hooks for all 4 manipulatives
  // ---------------------------------------------------------------------------
  var ADAPTERS = {
    manip_base_ten: {
      id: 'manip_base_ten',
      title: 'Base-Ten Blocks',
      labels: {
        manip_base_ten_title: 'Base-Ten Blocks',
        manip_base_ten_directions: 'Build each number using hundreds, tens, and ones blocks, then press Submit blocks.',
        manip_base_ten_practice_wrong: 'Target model: {answer}.',
      },
      prepare: function (raw) {
        var rawTv = raw.targetValue != null ? raw.targetValue : raw.target;
        if (rawTv == null || rawTv === '' || !isFinite(Number(rawTv))) return { missing: ['targetValue'] };
        var tv = Math.max(0, Math.floor(Number(rawTv)));
        var h = raw.targetBlocks ? Math.floor(Number(raw.targetBlocks.hundreds) || 0) : Math.floor(tv / 100);
        var t = raw.targetBlocks ? Math.floor(Number(raw.targetBlocks.tens) || 0) : Math.floor((tv % 100) / 10);
        var o = raw.targetBlocks ? Math.floor(Number(raw.targetBlocks.ones) || 0) : (tv % 10);
        var exact = raw.match === 'exact';
        var ans = exact ? (tv + ':' + h + 'H' + t + 'T' + o + 'O') : String(tv);
        var clean = {
          id: str(raw.id, 40) || 'b10-1',
          word: str(raw.word || 'Base-ten problem', 60),
          prompt: str(raw.prompt || ('Build ' + tv + ' with base-ten blocks.'), 220),
          match: exact ? 'exact' : 'value',
          allowRegroup: raw.allowRegroup !== false,
          hideTotal: raw.hideTotal !== false,
          answer: ans,
        };
        if (raw.start && typeof raw.start === 'object') clean.start = { hundreds: Number(raw.start.hundreds) || 0, tens: Number(raw.start.tens) || 0, ones: Number(raw.start.ones) || 0 };
        return { item: clean };
      },
      score: function (item, expected, given) {
        var exp = String(expected || '').trim();
        var got = String(given || '').trim();
        var m = /^(\d+)\s*\((\d+)H\s+(\d+)T\s+(\d+)O\)/.exec(got);
        if (!m) return { correct: got === exp };
        var val = Number(m[1]), h = Number(m[2]), t = Number(m[3]), o = Number(m[4]);
        if (exp.indexOf(':') > 0) {
          return { correct: (val + ':' + h + 'H' + t + 'T' + o + 'O') === exp };
        }
        return { correct: String(val) === exp };
      },
      render: wrapManipRender(renderBaseTen, 'manip_base_ten'),
    },
    manip_fraction_bars: {
      id: 'manip_fraction_bars',
      title: 'Fraction Bars',
      labels: {
        manip_fraction_bars_title: 'Fraction Bars',
        manip_fraction_bars_directions: 'Use the fraction bars to shade or compare each fraction, then submit your answer.',
        manip_fraction_bars_practice_wrong: 'Expected answer: {answer}.',
      },
      prepare: function (raw) {
        var task = raw.task === 'compare' ? 'compare' : raw.task === 'add' ? 'add' : 'build';
        var ans;
        if (task === 'compare') {
          var rawSym = str(raw.targetSymbol != null ? raw.targetSymbol : raw.target, 4);
          if (rawSym !== '<' && rawSym !== '=' && rawSym !== '>') return { missing: ['targetSymbol'] };
          ans = rawSym;
        } else {
          if (raw.targetNum == null || raw.targetNum === '' || !isFinite(Number(raw.targetNum)) || raw.targetDen == null || raw.targetDen === '' || !(Number(raw.targetDen) >= 1)) {
            return { missing: ['targetNum', 'targetDen'] };
          }
          var tn = Math.max(0, Math.floor(Number(raw.targetNum)));
          var td = Math.max(1, Math.floor(Number(raw.targetDen)));
          var modeTag = raw.match === 'exact' ? 'exact' : 'eq';
          var forbid = raw.forbidDenom ? ('!' + Number(raw.forbidDenom)) : '';
          ans = modeTag + ':' + tn + '/' + td + forbid;
        }
        var clean = {
          id: str(raw.id, 40) || 'fb-1',
          word: str(raw.word || 'Fraction bar', 60),
          prompt: str(raw.prompt || 'Build the fraction on the bar.', 220),
          task: task,
          match: raw.match === 'exact' ? 'exact' : 'equivalent',
          denominators: Array.isArray(raw.denominators) && raw.denominators.length ? raw.denominators.slice(0, 10) : [2, 3, 4, 6, 8, 12],
          startDenom: Number(raw.startDenom) || 4,
          answer: ans,
        };
        if (Array.isArray(raw.referenceBars) && raw.referenceBars.length) clean.referenceBars = clone(raw.referenceBars);
        if (raw.forbidDenom) clean.forbidDenom = Number(raw.forbidDenom);
        return { item: clean };
      },
      score: function (item, expected, given) {
        var exp = String(expected || '').trim();
        var got = String(given || '').trim();
        if (exp === '<' || exp === '=' || exp === '>') return { correct: got === exp };
        var em = /^(exact|eq):(\d+)\/(\d+)(?:!(\d+))?$/.exec(exp);
        var gm = /^(\d+)\/(\d+)$/.exec(got);
        if (!em || !gm) return { correct: got === exp };
        var tn = Number(em[2]), td = Number(em[3]), forbid = em[4] ? Number(em[4]) : 0;
        var gn = Number(gm[1]), gd = Number(gm[2]);
        if (!(gd > 0)) return { correct: false };
        if (em[1] === 'exact') return { correct: gn === tn && gd === td };
        if (forbid && gd === forbid) return { correct: false };
        return { correct: gn * td === tn * gd };
      },
      render: wrapManipRender(renderFractionBars, 'manip_fraction_bars'),
    },
    manip_number_line: {
      id: 'manip_number_line',
      title: 'Interactive Number Line',
      labels: {
        manip_number_line_title: 'Interactive Number Line',
        manip_number_line_directions: 'Move the point along the number line using hop buttons or positions, then press Submit point.',
        manip_number_line_practice_wrong: 'Target position: {answer}.',
      },
      prepare: function (raw) {
        var token = raw.targetValue != null ? raw.targetValue : raw.target;
        var tv = Number(token);
        if (token == null || !String(token).trim() || !isFinite(tv)) return { missing: ['targetValue'] };
        var clean = {
          id: str(raw.id, 40) || 'nl-1',
          word: str(raw.word || 'Number line problem', 60),
          prompt: str(raw.prompt || 'Place the point on the number line.', 220),
          min: Number(raw.min != null ? raw.min : 0),
          max: Number(raw.max != null ? raw.max : 20),
          denom: Math.max(1, Math.floor(Number(raw.denom) || 1)),
          step: Number(raw.step) > 0 ? Number(raw.step) : (1 / Math.max(1, Math.floor(Number(raw.denom) || 1))),
          start: Number(raw.start != null ? raw.start : (raw.min != null ? raw.min : 0)),
          hops: Array.isArray(raw.hops) ? raw.hops.slice(0, 8) : undefined,
          answer: String(tv),
        };
        return { item: clean };
      },
      score: function (item, expected, given) {
        var parseVal = function (s) {
          var t = String(s == null ? '' : s).trim();
          if (!t) return NaN;
          var fm = /^(-?\d+)\/(\d+)$/.exec(t);
          if (fm && Number(fm[2]) > 0) return Number(fm[1]) / Number(fm[2]);
          var n = Number(t);
          return isFinite(n) ? n : NaN;
        };
        var ev = parseVal(expected), gv = parseVal(given);
        return { correct: isFinite(ev) && isFinite(gv) && Math.abs(ev - gv) < 0.01 };
      },
      render: wrapManipRender(renderNumberLine, 'manip_number_line'),
    },
    manip_balance_scale: {
      id: 'manip_balance_scale',
      title: 'Balance-Scale Equations',
      labels: {
        manip_balance_scale_title: 'Balance-Scale Equations',
        manip_balance_scale_directions: 'Use matching steps on both pans to isolate x, then submit the value of x.',
        manip_balance_scale_practice_wrong: 'Balanced solution: {answer}.',
      },
      prepare: function (raw) {
        var a = Math.max(1, Math.min(6, Math.floor(Number(raw.a) || 1)));
        var b = Math.max(-12, Math.min(18, Math.floor(Number(raw.b) || 0)));
        var c = Math.max(-24, Math.min(36, Math.floor(Number(raw.c) || 0)));
        var tx = (c - b) / a;
        if (!isFinite(tx)) return { missing: ['targetX'] };
        var eq = (a === 1 ? 'x' : a + 'x') + (b > 0 ? ' + ' + b : b < 0 ? ' - ' + Math.abs(b) : '') + ' = ' + c;
        return {
          item: {
            id: str(raw.id, 40) || 'bal-1',
            word: str(raw.word || eq, 60),
            prompt: str(raw.prompt || ('Solve ' + eq + ' on the balance scale.'), 220),
            a: a,
            b: b,
            c: c,
            answer: 'x=' + tx,
          },
        };
      },
      score: function (item, expected, given) {
        var parseX = function (s) {
          var m = /^(?:x\s*=\s*)?(-?\d+(?:\.\d+)?)$/.exec(String(s || '').trim().toLowerCase());
          return m ? Number(m[1]) : NaN;
        };
        var ev = parseX(expected), gv = parseX(given);
        return { correct: isFinite(ev) && isFinite(gv) && Math.abs(ev - gv) < 0.001 };
      },
      render: wrapManipRender(renderBalanceScale, 'manip_balance_scale'),
    },
    manip_clock: {
      id: 'manip_clock',
      title: 'Interactive Clock & Elapsed Time',
      labels: {
        manip_clock_title: 'Interactive Clock & Elapsed Time',
        manip_clock_directions: 'Move the clock hands using the minute and hour hop buttons or arrow keys, then submit your time.',
        manip_clock_practice_wrong: 'Target time: {answer}.',
      },
      prepare: function (raw) {
        var parseMin = function (val, fallback) {
          if (typeof val === 'number' && isFinite(val)) return ((Math.round(val) % 1440) + 1440) % 1440;
          var s = String(val || '').trim();
          if (/^\d+$/.test(s)) return ((Number(s) % 1440) + 1440) % 1440;
          var m = /^(\d{1,2})\s*:\s*(\d{2})(?:\s*(AM|PM))?$/i.exec(s);
          if (!m) return fallback;
          var h = Math.floor(Number(m[1])), mn = Math.floor(Number(m[2]));
          if (mn < 0 || mn > 59 || h < 0 || h > 23) return fallback;
          var ap = m[3] ? m[3].toUpperCase() : '';
          if (ap) {
            if (h < 1 || h > 12) return fallback;
            return (((h % 12) + (ap === 'PM' ? 12 : 0)) * 60 + mn) % 1440;
          }
          if (h === 12) return (12 * 60 + mn) % 1440;
          return (h * 60 + mn) % 1440;
        };
        var fmtMin = function (m, withPeriod) {
          var n = ((Math.round(m) % 1440) + 1440) % 1440;
          var h24 = Math.floor(n / 60);
          var h12 = h24 % 12 || 12;
          var mn = n % 60;
          return h12 + ':' + (mn < 10 ? '0' + mn : String(mn)) + (withPeriod ? (' ' + (h24 < 12 ? 'AM' : 'PM')) : '');
        };
        var task = raw.task === 'elapsed' ? 'elapsed' : raw.task === 'read' ? 'read' : 'set';
        var useAmPm = raw.useAmPm === true || (task === 'elapsed' && raw.useAmPm !== false);
        var startM = parseMin(raw.startMin != null ? raw.startMin : raw.startTime, 720);
        var targetM = parseMin(raw.targetMin != null ? raw.targetMin : raw.target, NaN);
        if (!isFinite(targetM)) return { missing: ['targetMin'] };
        var ans = fmtMin(targetM, useAmPm);
        return {
          item: {
            id: str(raw.id, 40) || 'clk-1',
            word: str(raw.word || (task === 'elapsed' ? 'Elapsed time' : task === 'read' ? 'Read clock' : 'Set clock'), 60),
            prompt: str(raw.prompt || (task === 'elapsed' ? ('Start at ' + fmtMin(startM, useAmPm) + ' and find the new time.') : task === 'read' ? 'Read the analog clock and enter the digital time.' : ('Set the clock to ' + ans + '.')), 220),
            task: task,
            startMin: task === 'read' ? targetM : startM,
            useAmPm: useAmPm,
            hideDigital: task === 'read' ? true : (raw.hideDigital !== false),
            answer: ans,
          },
        };
      },
      score: function (item, expected, given) {
        var parseTok = function (val) {
          var s = String(val == null ? '' : val).trim();
          if (/^\d+$/.test(s)) return { min: ((Number(s) % 1440) + 1440) % 1440, hasAmPm: false };
          var m = /^(\d{1,2})\s*:\s*(\d{2})(?:\s*(AM|PM))?$/i.exec(s);
          if (!m) return null;
          var h = Math.floor(Number(m[1])), mn = Math.floor(Number(m[2]));
          if (mn < 0 || mn > 59 || h < 0 || h > 23) return null;
          var ap = m[3] ? m[3].toUpperCase() : '';
          if (ap) {
            if (h < 1 || h > 12) return null;
            return { min: (((h % 12) + (ap === 'PM' ? 12 : 0)) * 60 + mn) % 1440, hasAmPm: true };
          }
          return { min: ((h % 12) * 60 + mn) % 720, hasAmPm: false };
        };
        var e = parseTok(expected);
        var g = parseTok(given);
        if (!e || !g) return { correct: String(expected || '').trim() === String(given || '').trim() };
        if (e.hasAmPm) {
          if (!g.hasAmPm) return { correct: false };
          return { correct: e.min === g.min };
        }
        return { correct: (e.min % 720) === (g.min % 720) };
      },
      render: wrapManipRender(renderClock, 'manip_clock'),
    },
    manip_area_model: {
      id: 'manip_area_model',
      title: 'Area Model & Multiplication Arrays',
      labels: {
        manip_area_model_title: 'Area Model & Multiplication Arrays',
        manip_area_model_directions: 'Build each multiplication array or complete the Tens and Ones partial-product boxes, then submit your work.',
        manip_area_model_practice_wrong: 'Target area model: {answer}.',
      },
      prepare: function (raw) {
        var task = raw.task === 'partial2x2' ? 'partial2x2' : raw.task === 'partial' ? 'partial' : 'array';
        if (task === 'partial2x2') {
          var rawFa2 = Math.floor(Number(raw.factorA));
          var rawFb2 = Math.floor(Number(raw.factorB));
          if (!(isFinite(rawFa2) && rawFa2 >= 11 && isFinite(rawFb2) && rawFb2 >= 11)) return { missing: ['factorA', 'factorB'] };
          var fa2 = Math.min(99, rawFa2);
          var fb2 = Math.min(99, rawFb2);
          var aT2 = Math.floor(fa2 / 10) * 10, aO2 = fa2 % 10;
          var bT2 = Math.floor(fb2 / 10) * 10, bO2 = fb2 % 10;
          var ansP2 = 'partial2x2:' + (aT2 * bT2) + '+' + (aT2 * bO2) + '+' + (aO2 * bT2) + '+' + (aO2 * bO2) + '=' + (fa2 * fb2);
          return {
            item: {
              id: str(raw.id, 40) || 'am-1',
              word: str(raw.word || (fa2 + ' x ' + fb2), 60),
              prompt: str(raw.prompt || ('Use the 4-box area model to solve ' + fa2 + ' \u00d7 ' + fb2 + '.'), 220),
              task: 'partial2x2',
              factorA: fa2,
              factorB: fb2,
              answer: ansP2,
            },
          };
        }
        if (task === 'partial') {
          var rawFa = Math.floor(Number(raw.factorA));
          var rawFb = Math.floor(Number(raw.factorB));
          if (!(isFinite(rawFa) && rawFa >= 11 && isFinite(rawFb) && rawFb >= 2)) return { missing: ['factorA', 'factorB'] };
          var fa = Math.min(99, rawFa);
          var fb = Math.min(9, rawFb);
          var tp = Math.floor(fa / 10) * 10;
          var op = fa % 10;
          var ansP = 'partial:' + (tp * fb) + '+' + (op * fb) + '=' + (fa * fb);
          return {
            item: {
              id: str(raw.id, 40) || 'am-1',
              word: str(raw.word || (fa + ' x ' + fb), 60),
              prompt: str(raw.prompt || ('Use the Tens and Ones area boxes to solve ' + fa + ' \u00d7 ' + fb + '.'), 220),
              task: 'partial',
              factorA: fa,
              factorB: fb,
              answer: ansP,
            },
          };
        }
        var rawTr = Math.floor(Number(raw.targetRows));
        var rawTc = Math.floor(Number(raw.targetCols));
        if (!(isFinite(rawTr) && rawTr >= 1 && isFinite(rawTc) && rawTc >= 1)) return { missing: ['targetRows', 'targetCols'] };
        var tr = Math.min(10, rawTr);
        var tc = Math.min(10, rawTc);
        var exact = raw.exactOrder === true;
        var mr = Math.max(8, Math.min(10, Math.floor(Number(raw.maxRows) || Math.max(8, tr + 2))));
        var mc = Math.max(8, Math.min(10, Math.floor(Number(raw.maxCols) || Math.max(8, tc + 2))));
        return {
          item: {
            id: str(raw.id, 40) || 'am-1',
            word: str(raw.word || (tr + ' x ' + tc), 60),
            prompt: str(raw.prompt || ('Build a ' + tr + ' \u00d7 ' + tc + ' multiplication array.'), 220),
            task: 'array',
            maxRows: mr,
            maxCols: mc,
            exactOrder: exact,
            answer: 'array:' + tr + 'x' + tc + (exact ? '!' : ''),
          },
        };
      },
      score: function (item, expected, given) {
        var exp = String(expected || '').trim();
        var got = String(given || '').trim();
        var pm2 = /^partial2x2:(\d+)\+(\d+)\+(\d+)\+(\d+)=(\d+)$/.exec(exp);
        if (pm2) {
          var gm2 = /^(\d+)\s*\+\s*(\d+)\s*\+\s*(\d+)\s*\+\s*(\d+)\s*=\s*(\d+)$/.exec(got);
          if (!gm2) return { correct: false };
          return { correct: Number(gm2[1]) === Number(pm2[1]) && Number(gm2[2]) === Number(pm2[2]) && Number(gm2[3]) === Number(pm2[3]) && Number(gm2[4]) === Number(pm2[4]) && Number(gm2[5]) === Number(pm2[5]) };
        }
        var pm = /^partial:(\d+)\+(\d+)=(\d+)$/.exec(exp);
        if (pm) {
          var gm = /^(\d+)\s*\+\s*(\d+)\s*=\s*(\d+)$/.exec(got);
          if (!gm) return { correct: false };
          return { correct: Number(gm[1]) === Number(pm[1]) && Number(gm[2]) === Number(pm[2]) && Number(gm[3]) === Number(pm[3]) };
        }
        var am = /^array:(\d+)x(\d+)(!?)$/.exec(exp);
        if (am) {
          var ga = /^(\d+)\s*[x\u00d7]\s*(\d+)(?:\s*=\s*(\d+))?$/i.exec(got);
          if (!ga) return { correct: false };
          var er = Number(am[1]), ec = Number(am[2]), strict = am[3] === '!';
          var gr = Number(ga[1]), gc = Number(ga[2]);
          if (ga[3] != null && Number(ga[3]) !== gr * gc) return { correct: false };
          return { correct: strict ? (gr === er && gc === ec) : ((gr === er && gc === ec) || (gr === ec && gc === er)) };
        }
        return { correct: got === exp };
      },
      render: wrapManipRender(renderAreaModel, 'manip_area_model'),
    },
  };

  // ---------------------------------------------------------------------------
  // Curated K-8 Starter Problem Sets (2 per manipulative)
  // ---------------------------------------------------------------------------
  var STARTER_SETS = [
    {
      id: 'b10_place_value_g2',
      activity: 'manip_base_ten',
      gradeBand: 'Grades 1-2',
      name: 'Build Numbers to 250 (Place Value)',
      title: 'Base-Ten Place Value Practice',
      summary: 'Build 2-digit and 3-digit numbers using hundreds flats, tens rods, and ones cubes.',
      suggestedGlossary: {
        Hundred: { es: 'Centena', ar: '\u0645\u0626\u0629' },
        Ten: { es: 'Decena', ar: '\u0639\u0634\u0631\u0629' },
        One: { es: 'Unidad', ar: '\u0648\u0627\u062d\u062f' },
        Digit: { es: 'D\u00edgito', ar: '\u0631\u0642\u0645' },
        Value: { es: 'Valor', ar: '\u0642\u064a\u0645\u0629' },
        Block: { es: 'Bloque', ar: '\u0645\u0643\u0639\u0628' },
      },
      adaptiveHints: {
        place_value: 'Count hundreds first, then tens rods, then ones cubes.',
      },
      adaptiveExamples: {
        place_value: 'Parallel example (build 148): 148 = 1 hundred flat, 4 tens rods, and 8 ones cubes.',
      },
      items: [
        { id: 'b10-1', skill: 'place_value', word: '34', prompt: 'Build 34 with base-ten blocks.', targetValue: 34, target: '34', match: 'value', hint: 'Read the number from left to right. Which digit tells how many tens to build?', workedExample: 'Parallel example (build 42): 42 = 40 + 2 -> place 4 tens rods and 2 ones cubes.' },
        { id: 'b10-2', skill: 'place_value', word: '57', prompt: 'Build 57 with base-ten blocks.', targetValue: 57, target: '57', match: 'value', hint: 'Build the tens first. Count on by ones until your blocks match the number.', workedExample: 'Parallel example (build 63): 63 = 60 + 3 -> place 6 tens rods and 3 ones cubes.' },
        { id: 'b10-3', skill: 'place_value', word: '126', prompt: 'Build 126 with base-ten blocks.', targetValue: 126, target: '126', match: 'value', hint: 'Start with the largest place. Check the hundreds, tens and ones against each digit.', workedExample: 'Parallel example (build 143): 143 = 100 + 40 + 3 -> 1 hundred flat, 4 tens rods, and 3 ones cubes.' },
        { id: 'b10-4', skill: 'place_value', word: '205', prompt: 'Build 205 with base-ten blocks.', targetValue: 205, target: '205', match: 'value', hint: 'Look at the zero. Which column should stay empty?', workedExample: 'Parallel example (build 308): 308 = 300 + 0 + 8 -> 3 hundreds flats, 0 tens rods, and 8 ones cubes.' },
      ],
      stretchItems: [
        { id: 'b10-st1', word: '342', prompt: 'Stretch Challenge: Build 342 with hundreds, tens, and ones.', targetValue: 342, target: '342', match: 'value' },
      ],
    },
    {
      id: 'b10_regroup_add_g3',
      activity: 'manip_base_ten',
      gradeBand: 'Grades 2-3',
      name: 'Addition & Regrouping Trades',
      title: 'Base-Ten Regrouping Practice',
      summary: 'Start with blocks on the mat, add more, and trade 10 ones for 1 ten into standard form.',
      suggestedGlossary: {
        Regroup: { es: 'Reagrupar', ar: '\u0625\u0639\u0627\u062f\u0629 \u0627\u0644\u062a\u062c\u0645\u064a\u0639' },
        Trade: { es: 'Cambiar', ar: '\u062a\u0628\u062f\u064a\u0644' },
        Sum: { es: 'Suma', ar: '\u0645\u062c\u0645\u0648\u0639' },
        Ten: { es: 'Decena', ar: '\u0639\u0634\u0631\u0629' },
        One: { es: 'Unidad', ar: '\u0648\u0627\u062d\u062f' },
        Standard: { es: 'Forma est\u00e1ndar', ar: '\u0627\u0644\u0635\u064a\u063a\u0629 \u0627\u0644\u0642\u064a\u0627\u0633\u064a\u0629' },
      },
      adaptiveHints: {
        regroup: 'Whenever you have 10 or more ones, press Trade 10 ones -> 1 ten.',
      },
      adaptiveExamples: {
        regroup: 'Parallel example (2T 16O): trade 10 ones for 1 ten -> 3 tens + 6 ones = 36.',
      },
      items: [
        { id: 'reg-1', skill: 'regroup', word: 'Regroup 2T 14O', prompt: 'Regroup 2 tens and 14 ones into standard place-value blocks.', start: { hundreds: 0, tens: 2, ones: 14 }, targetValue: 34, target: '34', match: 'exact', hint: 'Find a group of ten ones. What can you trade them for without changing the value?', workedExample: 'Parallel example (2T 16O): 2 tens + 16 ones -> trade 10 ones for 1 ten -> 3 tens + 6 ones = 36.' },
        { id: 'reg-2', skill: 'regroup', word: '18 + 15', prompt: 'Start at 18, add 15 more, and regroup into standard form.', start: { hundreds: 0, tens: 1, ones: 8 }, targetValue: 33, target: '33', match: 'exact', hint: 'Build the number you are adding. Join the ones first and see if you can make a new ten.', workedExample: 'Parallel example (27 + 16): 3 tens + 13 ones -> trade 10 ones for 1 ten -> 4 tens + 3 ones = 43.' },
        { id: 'reg-3', skill: 'regroup', word: '47 + 26', prompt: 'Start at 47, add 26 more, and regroup into standard form.', start: { hundreds: 0, tens: 4, ones: 7 }, targetValue: 73, target: '73', match: 'exact', hint: 'Put the ones together. If you can make a ten, trade it before counting the tens.', workedExample: 'Parallel example (38 + 25): 5 tens + 13 ones -> trade 10 ones for 1 ten -> 6 tens + 3 ones = 63.' },
        { id: 'reg-4', skill: 'regroup', word: 'Regroup 11T 5O', prompt: 'Regroup 11 tens and 5 ones into standard place-value blocks.', start: { hundreds: 0, tens: 11, ones: 5 }, targetValue: 115, target: '115', match: 'exact', hint: 'Count your ten rods. Can you trade a group of them for a flat?', workedExample: 'Parallel example (12T 4O): 12 tens + 4 ones -> trade 10 tens for 1 hundred -> 1 hundred + 2 tens + 4 ones = 124.' },
      ],
      stretchItems: [
        { id: 'reg-st1', word: '68 + 57', prompt: 'Stretch Challenge: Start at 68, add 57, and regroup into standard form.', start: { hundreds: 0, tens: 6, ones: 8 }, targetValue: 125, target: '125', match: 'exact' },
      ],
    },
    {
      id: 'b10_regroup_sub_g3',
      activity: 'manip_base_ten',
      gradeBand: 'Grades 2-3',
      name: 'Subtraction with Regrouping (Break a Ten or Hundred)',
      title: 'Base-Ten Subtraction Regrouping',
      summary: 'Start with blocks on the mat, break 1 ten into 10 ones (or 1 hundred into 10 tens), and subtract cleanly.',
      suggestedGlossary: {
        Subtract: { es: 'Restar', ar: '\u0637\u0631\u062d' },
        Regroup: { es: 'Reagrupar', ar: '\u0625\u0639\u0627\u062f\u0629 \u0627\u0644\u062a\u062c\u0645\u064a\u0639' },
        Difference: { es: 'Diferencia', ar: '\u0641\u0631\u0642' },
        Hundred: { es: 'Centena', ar: '\u0645\u0626\u0629' },
        Ten: { es: 'Decena', ar: '\u0639\u0634\u0631\u0629' },
        One: { es: 'Unidad', ar: '\u0648\u0627\u062d\u062f' },
      },
      adaptiveHints: {
        regroup_sub: 'When you do not have enough ones (or tens) to take away, press Break 1 ten -> 10 ones or Break 1 hundred -> 10 tens first.',
      },
      adaptiveExamples: {
        regroup_sub: 'Parallel example (52 - 18): break 1 ten into 10 ones (4T 12O), subtract 1 ten and 8 ones -> 3T 4O = 34.',
      },
      items: [
        { id: 'rsub-1', skill: 'regroup_sub', word: '42 - 17', prompt: 'Start at 42 and subtract 17. Break 1 ten into 10 ones first so you can take away 7 ones.', start: { hundreds: 0, tens: 4, ones: 2 }, targetValue: 25, target: '25', match: 'exact', hint: 'Are there enough cubes to take away the ones? Trade a rod for cubes if you need to.', workedExample: 'Parallel example (52 - 18): break 1 ten into 10 ones (4T 12O), take away 1 ten and 8 ones -> 3T 4O = 34.' },
        { id: 'rsub-2', skill: 'regroup_sub', word: '63 - 28', prompt: 'Start at 63 and subtract 28. Break 1 ten into 10 ones before subtracting.', start: { hundreds: 0, tens: 6, ones: 3 }, targetValue: 35, target: '35', match: 'exact', hint: 'Make more ones without changing the total. Remember to count how many tens are left.', workedExample: 'Parallel example (74 - 29): break 1 ten into 10 ones (6T 14O), take away 2 tens and 9 ones -> 4T 5O = 45.' },
        { id: 'rsub-3', skill: 'regroup_sub', word: '103 - 28', prompt: 'Start at 103 and subtract 28. Break 1 hundred into 10 tens, then break 1 ten into 10 ones.', start: { hundreds: 1, tens: 0, ones: 3 }, targetValue: 75, target: '75', match: 'exact', hint: 'There are no ten rods yet. Which block can you break to make some?', workedExample: 'Parallel example (102 - 36): break 1 hundred -> 10 tens, then 1 ten -> 10 ones (9T 12O), remove 3T 6O -> 6T 6O = 66.' },
        { id: 'rsub-4', skill: 'regroup_sub', word: '214 - 57', prompt: 'Start at 214 and subtract 57 using regrouping across tens and hundreds.', start: { hundreds: 2, tens: 1, ones: 4 }, targetValue: 157, target: '157', match: 'exact', hint: 'Check the ones first, then the tens. Make a trade each time there are too few blocks.', workedExample: 'Parallel example (212 - 46): break 1 ten -> 10 ones (12 - 6 = 6 ones), break 1 hundred -> 10 tens (10 - 4 = 6 tens) -> 166.' },
      ],
      stretchItems: [
        { id: 'rsub-st1', word: '305 - 68', prompt: 'Stretch Challenge: Start at 305 and subtract 68 with regrouping.', start: { hundreds: 3, tens: 0, ones: 5 }, targetValue: 237, target: '237', match: 'exact' },
      ],
    },
    {
      id: 'frac_equiv_g4',
      activity: 'manip_fraction_bars',
      gradeBand: 'Grades 3-4',
      name: 'Equivalent Fractions (Halves to Twelfths)',
      title: 'Equivalent Fraction Bars',
      summary: 'Match reference bars by choosing a new denominator and shading an equal length.',
      suggestedGlossary: {
        Fraction: { es: 'Fracci\u00f3n', ar: '\u0643\u0633\u0631' },
        Equivalent: { es: 'Equivalente', ar: '\u0645\u062a\u0643\u0627\u0641\u0626' },
        Numerator: { es: 'Numerador', ar: '\u0627\u0644\u0628\u0633\u0637' },
        Denominator: { es: 'Denominador', ar: '\u0627\u0644\u0645\u0642\u0627\u0645' },
        Half: { es: 'Mitad', ar: '\u0646\u0635\u0641' },
        Whole: { es: 'Entero', ar: '\u0643\u0644' },
      },
      adaptiveHints: {
        equiv: 'Line up the right edge of your shaded parts with the reference bar above.',
      },
      adaptiveExamples: {
        equiv: 'Parallel example (1/5): multiply top and bottom by 2 -> 1/5 = 2/10 covers the exact same length.',
      },
      items: [
        { id: 'fe-1', skill: 'equiv', word: 'Equivalent to 1/2', prompt: 'Build a fraction equivalent to 1/2 using a different bar size.', task: 'build', match: 'equivalent', forbidDenom: 2, targetNum: 1, targetDen: 2, target: '2/4', denominators: [2, 3, 4, 6, 8, 12], startDenom: 2, referenceBars: [{ label: 'Reference: 1/2', num: 1, den: 2 }], hint: 'Pick a different bar. Start at the same edge and shade until the ends line up.', workedExample: 'Parallel example (1/5): multiply top and bottom by 2 -> 1/5 = 2/10, so shade 2 parts on the tenths bar.' },
        { id: 'fe-2', skill: 'equiv', word: 'Equivalent to 1/3', prompt: 'Build a fraction equivalent to 1/3 using a different bar size.', task: 'build', match: 'equivalent', forbidDenom: 3, targetNum: 1, targetDen: 3, target: '2/6', denominators: [3, 4, 6, 8, 12], startDenom: 3, referenceBars: [{ label: 'Reference: 1/3', num: 1, den: 3 }], hint: 'Imagine splitting each third into equal smaller pieces. What happens to the number of shaded pieces?', workedExample: 'Parallel example (1/4): multiply top and bottom by 2 -> 1/4 = 2/8, which lines up with the 1/4 bar.' },
        { id: 'fe-3', skill: 'equiv', word: 'Equivalent to 3/4', prompt: 'Build a fraction equivalent to 3/4 using eighths or twelfths.', task: 'build', match: 'equivalent', forbidDenom: 4, targetNum: 3, targetDen: 4, target: '6/8', denominators: [4, 6, 8, 12], startDenom: 4, referenceBars: [{ label: 'Reference: 3/4', num: 3, den: 4 }], hint: 'Choose a bar where each fourth breaks into the same number of smaller parts. Match the shaded length.', workedExample: 'Parallel example (2/5): multiply top and bottom by 2 -> 2/5 = 4/10, lining up the shaded right edges.' },
        { id: 'fe-4', skill: 'equiv', word: 'Equivalent to 2/3', prompt: 'Build a fraction equivalent to 2/3 using a different bar size.', task: 'build', match: 'equivalent', forbidDenom: 3, targetNum: 2, targetDen: 3, target: '4/6', denominators: [3, 4, 6, 9, 12], startDenom: 3, referenceBars: [{ label: 'Reference: 2/3', num: 2, den: 3 }], hint: 'Keep the whole the same length. Split each third equally and count the new shaded pieces.', workedExample: 'Parallel example (3/5): multiply top and bottom by 2 -> 3/5 = 6/10, covering the same length.' },
      ],
      stretchItems: [
        { id: 'fe-st1', word: 'Equivalent to 5/6', prompt: 'Stretch Challenge: Build a fraction equivalent to 5/6 using twelfths.', task: 'build', match: 'exact', targetNum: 10, targetDen: 12, target: '10/12', denominators: [6, 8, 10, 12], startDenom: 6, referenceBars: [{ label: 'Reference: 5/6', num: 5, den: 6 }] },
      ],
    },
    {
      id: 'frac_compare_add_g5',
      activity: 'manip_fraction_bars',
      gradeBand: 'Grades 4-5',
      name: 'Compare & Add Fractions',
      title: 'Fraction Comparison & Addition',
      summary: 'Compare two shaded bars using <, =, > and shade visual fraction sums.',
      suggestedGlossary: {
        Compare: { es: 'Comparar', ar: '\u0645\u0642\u0627\u0631\u0646\u0629' },
        Greater: { es: 'Mayor que', ar: '\u0623\u0643\u0628\u0631 \u0645\u0646' },
        Less: { es: 'Menor que', ar: '\u0623\u0635\u063a\u0631 \u0645\u0646' },
        Equal: { es: 'Igual a', ar: '\u064a\u0633\u0627\u0648\u064a' },
        Denominator: { es: 'Denominador', ar: '\u0627\u0644\u0645\u0642\u0627\u0645' },
        Sum: { es: 'Suma', ar: '\u0645\u062c\u0645\u0648\u0639' },
      },
      adaptiveHints: {
        frac_ops: 'Compare total shaded width, or pick a common denominator bar to combine parts.',
      },
      adaptiveExamples: {
        frac_ops: 'Parallel example (1/5 + 2/5): keep the shared denominator and combine shaded parts -> 3/5.',
      },
      items: [
        { id: 'fc-1', skill: 'frac_ops', word: '2/3 ? 3/6', prompt: 'Compare 2/3 and 3/6. Choose <, =, or >.', task: 'compare', targetSymbol: '>', target: '>', referenceBars: [{ label: 'First bar: 2/3', num: 2, den: 3 }, { label: 'Second bar: 3/6', num: 3, den: 6 }], hint: 'Line up the left edges. Which shaded bar reaches farther, or do they end together?', workedExample: 'Parallel example (compare 1/4 and 3/4): same bar size, so compare shaded lengths edge-to-edge (1 part vs. 3 parts).' },
        { id: 'fc-2', skill: 'frac_ops', word: '2/4 ? 4/8', prompt: 'Compare 2/4 and 4/8. Choose <, =, or >.', task: 'compare', targetSymbol: '=', target: '=', referenceBars: [{ label: 'First bar: 2/4', num: 2, den: 4 }, { label: 'Second bar: 4/8', num: 4, den: 8 }], hint: 'Try splitting each fourth into two equal pieces. Compare the shaded lengths again.', workedExample: 'Parallel example (compare 1/3 and 2/6): convert 1/3 to 2/6 and check whether the shaded lengths line up.' },
        { id: 'fc-3', skill: 'frac_ops', word: '1/2 + 1/4', prompt: 'Shade the sum of 1/2 + 1/4 on your fraction bar.', task: 'add', match: 'equivalent', targetNum: 3, targetDen: 4, target: '3/4', denominators: [2, 4, 6, 8], startDenom: 2, referenceBars: [{ label: 'First addend: 1/2', num: 1, den: 2 }, { label: 'Second addend: 1/4', num: 1, den: 4 }], hint: 'Pick a bar that can show both amounts. Shade the first amount, then keep going for the second.', workedExample: 'Parallel example (1/5 + 3/10): rewrite 1/5 as 2/10, then combine 2/10 + 3/10 = 5/10.' },
        { id: 'fc-4', skill: 'frac_ops', word: '1/3 + 1/6', prompt: 'Shade the sum of 1/3 + 1/6 on your fraction bar.', task: 'add', match: 'equivalent', targetNum: 3, targetDen: 6, target: '3/6', denominators: [2, 3, 6, 12], startDenom: 3, referenceBars: [{ label: 'First addend: 1/3', num: 1, den: 3 }, { label: 'Second addend: 1/6', num: 1, den: 6 }], hint: 'Imagine cutting the thirds into smaller equal parts. Which pieces could you use to count both amounts?', workedExample: 'Parallel example (1/4 + 3/8): rewrite 1/4 as 2/8, then combine 2/8 + 3/8 = 5/8.' },
      ],
      stretchItems: [
        { id: 'fc-st1', word: '1/4 + 3/8', prompt: 'Stretch Challenge: Shade the sum of 1/4 + 3/8 on your bar.', task: 'add', match: 'equivalent', targetNum: 5, targetDen: 8, target: '5/8', denominators: [4, 6, 8, 12], startDenom: 4, referenceBars: [{ label: 'First addend: 1/4', num: 1, den: 4 }, { label: 'Second addend: 3/8', num: 3, den: 8 }] },
      ],
    },
    {
      id: 'nl_add_sub_g2',
      activity: 'manip_number_line',
      gradeBand: 'Grades 1-3',
      name: 'Addition & Subtraction Hops (0 to 20)',
      title: 'Number Line Hops to 20',
      summary: 'Start at the first number and make +1, +5, +10, or -1 hops to model sums and differences.',
      suggestedGlossary: {
        Add: { es: 'Sumar', ar: '\u062c\u0645\u0639' },
        Subtract: { es: 'Restar', ar: '\u0637\u0631\u062d' },
        Hop: { es: 'Salto', ar: '\u0642\u0641\u0632\u0629' },
        Difference: { es: 'Diferencia', ar: '\u0641\u0631\u0642' },
        Start: { es: 'Inicio', ar: '\u0628\u062f\u0627\u064a\u0629' },
        Target: { es: 'Meta', ar: '\u0647\u062f\u0641' },
      },
      adaptiveHints: {
        nl_ops: 'Hop right (+) to add and hop left (-) to subtract. Break bigger jumps into 5s and 1s.',
      },
      adaptiveExamples: {
        nl_ops: 'Parallel example (5 + 6): start at 5, hop +5 to 10, then hop +1 to land on 11.',
      },
      items: [
        { id: 'nl-1', skill: 'nl_ops', word: '6 + 7', prompt: 'Start at 6 and hop +7 to model 6 + 7.', min: 0, max: 20, step: 1, denom: 1, start: 6, targetValue: 13, target: '13', hops: [-5, -1, 1, 5], hint: 'Hop right from your starting point to ten. How many hops are left?', workedExample: 'Parallel example (5 + 6): start at 5, hop +5 to 10, then hop +1 to land on 11.' },
        { id: 'nl-2', skill: 'nl_ops', word: '15 - 6', prompt: 'Start at 15 and hop back 6 to model 15 - 6.', min: 0, max: 20, step: 1, denom: 1, start: 15, targetValue: 9, target: '9', hops: [-5, -1, 1, 5], hint: 'Move left for subtraction. Try a group of five hops, then count how many are left.', workedExample: 'Parallel example (14 - 6): start at 14, hop -5 to 9, then hop -1 to land on 8.' },
        { id: 'nl-3', skill: 'nl_ops', word: '8 + 11', prompt: 'Start at 8 and hop +11 to model 8 + 11.', min: 0, max: 20, step: 1, denom: 1, start: 8, targetValue: 19, target: '19', hops: [-5, -1, 1, 5, 10], hint: 'Take one jump of ten to the right. What part of the move is still missing?', workedExample: 'Parallel example (4 + 12): start at 4, hop +10 to 14, then hop +1 twice to land on 16.' },
        { id: 'nl-4', skill: 'nl_ops', word: '18 - 9', prompt: 'Start at 18 and hop back 9 to model 18 - 9.', min: 0, max: 20, step: 1, denom: 1, start: 18, targetValue: 9, target: '9', hops: [-5, -1, 1, 5], hint: 'Going back nine is close to going back ten. Which way would you adjust after a jump of ten?', workedExample: 'Parallel example (17 - 7): start at 17, hop -5 to 12, then hop -1 twice to land on 10.' },
      ],
      stretchItems: [
        { id: 'nl-st1', word: '7 + 12', prompt: 'Stretch Challenge: Start at 7 and model 7 + 12.', min: 0, max: 20, step: 1, denom: 1, start: 7, targetValue: 19, target: '19', hops: [-5, -1, 1, 5, 10] },
      ],
    },
    {
      id: 'nl_integers_fracs_g6',
      activity: 'manip_number_line',
      gradeBand: 'Grades 5-7',
      name: 'Signed Integers & Fraction Number Lines',
      title: 'Integers & Fractions Number Line',
      summary: 'Plot and hop across negative integers (-6 to 6) and fourths (0 to 2).',
      suggestedGlossary: {
        Integer: { es: 'N\u00famero entero', ar: '\u0639\u062f\u062f \u0635\u062d\u064a\u062d' },
        Positive: { es: 'Positivo', ar: '\u0645\u0648\u062c\u0628' },
        Negative: { es: 'Negativo', ar: '\u0633\u0627\u0644\u0628' },
        Zero: { es: 'Cero', ar: '\u0635\u0641\u0631' },
        Opposite: { es: 'Opuesto', ar: '\u0645\u0639\u0643\u0648\u0633' },
        Interval: { es: 'Intervalo', ar: '\u0641\u062a\u0631\u0629' },
      },
      adaptiveHints: {
        signed_nl: 'Negative hops move left past zero; positive hops move right.',
      },
      adaptiveExamples: {
        signed_nl: 'Parallel example (2 + (-5)): start at 2, hop left 2 to 0, then left 3 more to land on -3.',
      },
      items: [
        { id: 'nli-1', skill: 'signed_nl', word: '3 + (-5)', prompt: 'Start at 3 and hop -5 to model 3 + (-5).', min: -6, max: 6, step: 1, denom: 1, start: 3, targetValue: -2, target: '-2', hops: [-5, -1, 1, 5], hint: 'A negative hop goes left. Count how far it is to zero, then keep going for the remaining distance.', workedExample: 'Parallel example (2 + (-5)): start at 2, hop left 2 to 0, then left 3 more to land on -3.' },
        { id: 'nli-2', skill: 'signed_nl', word: '-4 + 7', prompt: 'Start at -4 and hop +7 to model -4 + 7.', min: -6, max: 6, step: 1, denom: 1, start: -4, targetValue: 3, target: '3', hops: [-5, -1, 1, 5], hint: 'A positive hop goes right. Count the steps to zero as part of the total move.', workedExample: 'Parallel example (-3 + 5): start at -3, hop right 3 to 0, then right 2 more to land on 2.' },
        { id: 'nli-3', skill: 'signed_nl', word: '1/4 + 1/2', prompt: 'Start at 1/4 and hop +1/2 on the fourths number line.', min: 0, max: 2, step: 0.25, denom: 4, start: 0.25, targetValue: 0.75, target: '3/4', hops: [-0.25, 0.25, 0.5], hint: 'The line is divided into fourths. Count how many spaces cover half of a whole.', workedExample: 'Parallel example (2/4 + 1/2): 1/2 is two fourths, so from 2/4 hop +2/4 to land on 4/4 (1).' },
        { id: 'nli-4', skill: 'signed_nl', word: 'Plot 5/4', prompt: 'Start at 0 and place the point at 5/4 (1 and 1/4).', min: 0, max: 2, step: 0.25, denom: 4, start: 0, targetValue: 1.25, target: '5/4', hops: [-0.25, 0.25, 0.5, 1], hint: 'One space is one fourth. Count spaces from zero, including the ones beyond the first whole.', workedExample: 'Parallel example (plot 7/4): 4/4 equals 1 whole, so hop +1 to 4/4 and then three +1/4 hops to 7/4.' },
      ],
      stretchItems: [
        { id: 'nli-st1', word: '-5 + 9', prompt: 'Stretch Challenge: Start at -5 and model -5 + 9.', min: -6, max: 6, step: 1, denom: 1, start: -5, targetValue: 4, target: '4', hops: [-5, -1, 1, 5] },
      ],
    },
    {
      id: 'bal_one_step_g6',
      activity: 'manip_balance_scale',
      gradeBand: 'Grades 5-6',
      name: 'One-Step Balance Equations',
      title: 'One-Step Balance-Scale Equations',
      summary: 'Isolate x using matching -1/+1 or equal-group division steps on both pans.',
      suggestedGlossary: {
        Equation: { es: 'Ecuaci\u00f3n', ar: '\u0645\u0639\u0627\u062f\u0644\u0629' },
        Variable: { es: 'Variable', ar: '\u0645\u062a\u063a\u064a\u0631' },
        Balance: { es: 'Equilibrio', ar: '\u062a\u0648\u0627\u0632\u0646' },
        Equal: { es: 'Igual', ar: '\u0645\u062a\u0633\u0627\u0648\u064d' },
        Solve: { es: 'Resolver', ar: '\u062d\u0644' },
        Divide: { es: 'Dividir', ar: '\u0642\u0633\u0645\u0629' },
      },
      adaptiveHints: {
        one_step: 'Do the exact same step to both pans so the beam stays level until one x is alone.',
      },
      adaptiveExamples: {
        one_step: 'Parallel example (x + 4 = 9): subtract 4 from both pans so x stays balanced -> x = 5.',
      },
      items: [
        { id: 'b1-1', skill: 'one_step', word: 'x + 3 = 7', prompt: 'Balance both pans to solve x + 3 = 7.', a: 1, b: 3, c: 7, targetX: 4, target: 'x=4', hint: 'Which weights could you take off to leave x alone? Make the same change on both pans.', workedExample: 'Parallel example (x + 4 = 9): subtract 4 from both pans -> x + 4 - 4 = 9 - 4, so x = 5.' },
        { id: 'b1-2', skill: 'one_step', word: 'x + 5 = 11', prompt: 'Balance both pans to solve x + 5 = 11.', a: 1, b: 5, c: 11, targetX: 6, target: 'x=6', hint: 'Find the loose unit weights on the pan with x. Undo that addition on both sides.', workedExample: 'Parallel example (x + 2 = 9): subtract 2 from both pans -> x + 2 - 2 = 9 - 2, so x = 7.' },
        { id: 'b1-3', skill: 'one_step', word: '2x = 8', prompt: 'Split both pans into equal groups to solve 2x = 8.', a: 2, b: 0, c: 8, targetX: 4, target: 'x=4', hint: 'Each x has the same value. How many equal groups should you make on both pans?', workedExample: 'Parallel example (2x = 10): split both pans into 2 equal groups -> 2x / 2 = 10 / 2, so x = 5.' },
        { id: 'b1-4', skill: 'one_step', word: '3x = 12', prompt: 'Split both pans into equal groups to solve 3x = 12.', a: 3, b: 0, c: 12, targetX: 4, target: 'x=4', hint: 'Make one group for each x. How many units on the other pan belong in one group?', workedExample: 'Parallel example (3x = 15): split both pans into 3 equal groups -> 3x / 3 = 15 / 3, so x = 5.' },
      ],
      stretchItems: [
        { id: 'b1-st1', word: '4x = 20', prompt: 'Stretch Challenge: Solve 4x = 20 on the balance scale.', a: 4, b: 0, c: 20, targetX: 5, target: 'x=5' },
      ],
    },
    {
      id: 'bal_two_step_g7',
      activity: 'manip_balance_scale',
      gradeBand: 'Grades 6-8',
      name: 'Two-Step Balance Equations',
      title: 'Two-Step Balance-Scale Equations',
      summary: 'Remove constant weights first, then split equal groups to solve ax + b = c.',
      suggestedGlossary: {
        Equation: { es: 'Ecuaci\u00f3n', ar: '\u0645\u0639\u0627\u062f\u0644\u0629' },
        Constant: { es: 'Constante', ar: '\u062b\u0627\u0628\u062a' },
        Coefficient: { es: 'Coeficiente', ar: '\u0645\u0639\u0627\u0645\u0644' },
        Inverse: { es: 'Operaci\u00f3n inversa', ar: '\u0639\u0645\u0644\u064a\u0629 \u0639\u0643\u0633\u064a\u0629' },
        Isolate: { es: 'Despejar', ar: '\u0639\u0632\u0644' },
        Solution: { es: 'Soluci\u00f3n', ar: '\u062d\u0644' },
      },
      adaptiveHints: {
        two_step: 'First clear the extra unit weights (+ or - on both sides), then divide both sides by the number of x boxes.',
      },
      adaptiveExamples: {
        two_step: 'Parallel example (2x + 3 = 15): remove 3 from both pans (2x = 12), then divide by 2 (x = 6).',
      },
      items: [
        { id: 'b2-1', skill: 'two_step', word: '2x + 2 = 10', prompt: 'Solve 2x + 2 = 10 on the balance scale.', a: 2, b: 2, c: 10, targetX: 4, target: 'x=4', hint: 'Look for the extra units beside the x blocks. Remove matching amounts from both sides first.', workedExample: 'Parallel example (2x + 3 = 15): Step 1 subtract 3 from both pans (2x = 12). Step 2 split into 2 groups -> x = 6.' },
        { id: 'b2-2', skill: 'two_step', word: '3x + 1 = 10', prompt: 'Solve 3x + 1 = 10 on the balance scale.', a: 3, b: 1, c: 10, targetX: 3, target: 'x=3', hint: 'Undo the addition before you split the weights. Count how many x blocks remain.', workedExample: 'Parallel example (3x + 2 = 17): Step 1 subtract 2 from both pans (3x = 15). Step 2 split into 3 groups -> x = 5.' },
        { id: 'b2-3', skill: 'two_step', word: '2x + 4 = 14', prompt: 'Solve 2x + 4 = 14 on the balance scale.', a: 2, b: 4, c: 14, targetX: 5, target: 'x=5', hint: 'Which operation clears the loose units? Once only x blocks remain on the left, share equally.', workedExample: 'Parallel example (2x + 3 = 15): Step 1 subtract 3 from both pans (2x = 12). Step 2 split into 2 groups -> x = 6.' },
        { id: 'b2-4', skill: 'two_step', word: '4x + 2 = 14', prompt: 'Solve 4x + 2 = 14 on the balance scale.', a: 4, b: 2, c: 14, targetX: 3, target: 'x=3', hint: 'Keep the pans balanced while you undo the addition. Then find the value of a single x.', workedExample: 'Parallel example (4x + 3 = 23): Step 1 subtract 3 from both pans (4x = 20). Step 2 split into 4 groups -> x = 5.' },
      ],
      stretchItems: [
        { id: 'b2-st1', word: '3x + 4 = 19', prompt: 'Stretch Challenge: Solve 3x + 4 = 19 on the balance scale.', a: 3, b: 4, c: 19, targetX: 5, target: 'x=5' },
      ],
    },
    {
      id: 'bal_neg_const_g7',
      activity: 'manip_balance_scale',
      gradeBand: 'Grades 6-8',
      name: 'Equations with Subtraction (Add to Both Pans)',
      title: 'Balance-Scale Equations with Subtraction',
      summary: 'Undo negative unit weights (-b) by adding equal positive weights to both pans, then split equal groups.',
      suggestedGlossary: {
        Equation: { es: 'Ecuaci\u00f3n', ar: '\u0645\u0639\u0627\u062f\u0644\u0629' },
        Inverse: { es: 'Operaci\u00f3n inversa', ar: '\u0639\u0645\u0644\u064a\u0629 \u0639\u0643\u0633\u064a\u0629' },
        Negative: { es: 'Negativo', ar: '\u0633\u0627\u0644\u0628' },
        ZeroPair: { es: 'Par cero', ar: '\u0632\u0648\u062c \u0635\u0641\u0631\u064a' },
        Isolate: { es: 'Despejar', ar: '\u0639\u0632\u0644' },
        Solution: { es: 'Soluci\u00f3n', ar: '\u062d\u0644' },
      },
      adaptiveHints: {
        neg_const: 'To clear a negative weight (such as -4), add +4 to both pans so the beam stays level, then divide if needed.',
      },
      adaptiveExamples: {
        neg_const: 'Parallel example (2x - 3 = 9): add +3 to both pans (2x = 12), then split into 2 equal groups (x = 6).',
      },
      items: [
        { id: 'bn-1', skill: 'neg_const', word: 'x - 5 = 7', prompt: 'Add matching weights to both pans to solve x - 5 = 7.', a: 1, b: -5, c: 7, targetX: 12, target: 'x=12', hint: 'Find a positive weight that cancels the negative weight. Add it to both sides.', workedExample: 'Parallel example (x - 4 = 9): add +4 to both pans -> x - 4 + 4 = 9 + 4, so x = 13.' },
        { id: 'bn-2', skill: 'neg_const', word: '2x - 4 = 10', prompt: 'Solve 2x - 4 = 10 on the balance scale.', a: 2, b: -4, c: 10, targetX: 7, target: 'x=7', hint: 'First bring the negative units back to zero. How many equal shares will the x blocks need?', workedExample: 'Parallel example (2x - 3 = 9): Step 1 add +3 to both pans (2x = 12). Step 2 split into 2 groups -> x = 6.' },
        { id: 'bn-3', skill: 'neg_const', word: '3x - 2 = 13', prompt: 'Solve 3x - 2 = 13 on the balance scale.', a: 3, b: -2, c: 13, targetX: 5, target: 'x=5', hint: 'Undo the subtraction on both sides. Then separate the remaining units into equal groups.', workedExample: 'Parallel example (3x - 4 = 14): Step 1 add +4 to both pans (3x = 18). Step 2 split into 3 groups -> x = 6.' },
        { id: 'bn-4', skill: 'neg_const', word: '4x - 3 = 17', prompt: 'Solve 4x - 3 = 17 on the balance scale.', a: 4, b: -3, c: 17, targetX: 5, target: 'x=5', hint: 'Find the opposite of the negative constant. Use it on both pans before you divide.', workedExample: 'Parallel example (4x - 2 = 22): Step 1 add +2 to both pans (4x = 24). Step 2 split into 4 groups -> x = 6.' },
      ],
      stretchItems: [
        { id: 'bn-st1', word: '3x - 5 = 16', prompt: 'Stretch Challenge: Solve 3x - 5 = 16 on the balance scale.', a: 3, b: -5, c: 16, targetX: 7, target: 'x=7' },
      ],
    },
    {
      id: 'clk_tell_time_g2',
      activity: 'manip_clock',
      gradeBand: 'Grades 1-3',
      name: 'Set the Analog Clock (Hours & Minutes)',
      title: 'Interactive Clock Practice',
      summary: 'Move the hour and minute hands to show exact times to the 5-minute and 1-minute mark.',
      suggestedGlossary: {
        Clock: { es: 'Reloj', ar: '\u0633\u0627\u0639\u0629' },
        Hour: { es: 'Hora', ar: '\u0633\u0627\u0639\u0629' },
        Minute: { es: 'Minuto', ar: '\u062f\u0642\u064a\u0642\u0629' },
        Quarter: { es: 'Cuarto', ar: '\u0631\u0628\u0639' },
        Half: { es: 'Media', ar: '\u0646\u0635\u0641' },
        Dial: { es: 'Car\u00e1tula', ar: '\u0642\u0631\u0635 \u0627\u0644\u0633\u0627\u0639\u0629' },
      },
      adaptiveHints: {
        set_time: 'Count around the dial by 5s for each number (1 = 5m, 3 = 15m, 6 = 30m, 9 = 45m), then add single minutes.',
      },
      adaptiveExamples: {
        set_time: 'Parallel example (set 2:30): move the hour hand past 2, then count 30 minutes by 5s so the minute hand points to 6.',
      },
      items: [
        { id: 'clk-1', skill: 'set_time', task: 'set', word: 'Show 3:45', prompt: 'Show 3:45 on the analog clock.', startMin: 720, targetMin: 945, useAmPm: false, target: '3:45', hint: 'Set the hour first. For the minutes, count by fives from the top of the clock.', workedExample: 'Parallel example (set 2:30): start at 12:00, add 2 hours to 2:00, then +30 minutes so the minute hand points to 6.' },
        { id: 'clk-2', skill: 'set_time', task: 'set', word: 'Show 7:20', prompt: 'Show 7:20 on the analog clock.', startMin: 720, targetMin: 1160, useAmPm: false, target: '7:20', hint: 'The long hand shows minutes. Each big number you pass adds five minutes.', workedExample: 'Parallel example (set 5:15): move the hour hand past 5, then count by 5s (5, 10, 15) so the minute hand points to 3.' },
        { id: 'clk-3', skill: 'set_time', task: 'set', word: 'Show 10:05', prompt: 'Show 10:05 on the analog clock.', startMin: 720, targetMin: 605, useAmPm: false, target: '10:05', hint: 'Start with the long hand at the top. How far does it move in five minutes?', workedExample: 'Parallel example (set 8:10): move the hour hand to 8, then add +10m so the minute hand points to 2.' },
        { id: 'clk-4', skill: 'set_time', task: 'set', word: 'Show 4:37', prompt: 'Show 4:37 on the analog clock.', startMin: 720, targetMin: 997, useAmPm: false, target: '4:37', hint: 'Move in groups of five minutes until another group would go too far. Finish with single minutes.', workedExample: 'Parallel example (set 6:28): reach 6:25 (minute hand on 5), then add +1m three times to reach 6:28.' },
      ],
      stretchItems: [
        { id: 'clk-st1', task: 'set', word: 'Show 11:52', prompt: 'Stretch Challenge: Show 11:52 on the analog clock.', startMin: 720, targetMin: 712, useAmPm: false, target: '11:52' },
      ],
    },
    {
      id: 'clk_elapsed_time_g3',
      activity: 'manip_clock',
      gradeBand: 'Grades 3-4',
      name: 'Elapsed Time & AM/PM Rollover',
      title: 'Elapsed Time Clock Lab',
      summary: 'Hop forward and backward across hours, quarter-hours, and noon AM/PM transitions.',
      suggestedGlossary: {
        Elapsed: { es: 'Transcurrido', ar: '\u0627\u0644\u0648\u0642\u062a \u0627\u0644\u0645\u0646\u0642\u0636\u064a' },
        Start: { es: 'Inicio', ar: '\u0628\u062f\u0627\u064a\u0629' },
        End: { es: 'Fin', ar: '\u0646\u0647\u0627\u064a\u0629' },
        Noon: { es: 'Mediod\u00eda', ar: '\u0627\u0644\u0638\u0647\u0631' },
        Before: { es: 'Antes', ar: '\u0642\u0628\u0644' },
        After: { es: 'Despu\u00e9s', ar: '\u0628\u0639\u062f' },
      },
      adaptiveHints: {
        elapsed_time: 'Break elapsed time into friendly hops (+60m, +15m, +5m, +1m) and watch AM switch to PM when crossing 12:00.',
      },
      adaptiveExamples: {
        elapsed_time: 'Parallel example (1:20 PM + 40m): +15m is 1:35 PM, +15m is 1:50 PM, +10m is 2:00 PM.',
      },
      items: [
        { id: 'el-1', skill: 'elapsed_time', task: 'elapsed', word: '2:15 PM + 45m', prompt: 'Start at 2:15 PM. Add 45 minutes. What time is it?', startMin: 855, targetMin: 900, useAmPm: true, target: '3:00 PM', hint: 'How many minutes pass between quarter past and the top of the next hour?', workedExample: 'Parallel example (1:20 PM + 40m): +15m is 1:35 PM, +15m is 1:50 PM, +10m is 2:00 PM.' },
        { id: 'el-2', skill: 'elapsed_time', task: 'elapsed', word: '11:30 AM + 45m', prompt: 'Start at 11:30 AM. Add 45 minutes. What time is it?', startMin: 690, targetMin: 735, useAmPm: true, target: '12:15 PM', hint: 'Find how much of the move takes you to noon. Count the leftover minutes and check AM or PM.', workedExample: 'Parallel example (11:40 AM + 30m): +20m reaches 12:00 PM (rolls to PM), then +10m is 12:10 PM.' },
        { id: 'el-3', skill: 'elapsed_time', task: 'elapsed', word: '4:10 PM - 25m', prompt: 'Start at 4:10 PM. Subtract 25 minutes. What time was it?', startMin: 970, targetMin: 945, useAmPm: true, target: '3:45 PM', hint: 'Move backward to the top of the hour first. How many minutes do you still need to take away?', workedExample: 'Parallel example (5:15 PM - 35m): -15m reaches 5:00 PM, then -20m reaches 4:40 PM.' },
        { id: 'el-4', skill: 'elapsed_time', task: 'elapsed', word: '9:40 AM + 1h 35m', prompt: 'Start at 9:40 AM. Add 1 hour and 35 minutes. What time is it?', startMin: 580, targetMin: 675, useAmPm: true, target: '11:15 AM', hint: 'Move the hour first. Split the remaining minutes into a jump to the next hour and a smaller jump.', workedExample: 'Parallel example (8:35 AM + 1h 30m): +60m is 9:35 AM, +25m is 10:00 AM, +5m is 10:05 AM.' },
      ],
      stretchItems: [
        { id: 'el-st1', task: 'elapsed', word: '11:20 PM + 55m', prompt: 'Stretch Challenge: Start at 11:20 PM. Add 55 minutes. What time is it?', startMin: 1400, targetMin: 15, useAmPm: true, target: '12:15 AM' },
      ],
    },
    {
      id: 'clk_read_time_g2',
      activity: 'manip_clock',
      gradeBand: 'Grades 1-3',
      name: 'Read the Analog Clock (Tell Time)',
      title: 'Read the Analog Clock Practice',
      summary: 'Read the short hour hand and long minute hand to write exact digital times (including :55 hour-hand drift).',
      suggestedGlossary: {
        Clock: { es: 'Reloj', ar: '\u0633\u0627\u0639\u0629' },
        Hour: { es: 'Hora', ar: '\u0633\u0627\u0639\u0629' },
        Minute: { es: 'Minuto', ar: '\u062f\u0642\u064a\u0642\u0629' },
        Hand: { es: 'Manecilla', ar: '\u0639\u0642\u0631\u0628 \u0627\u0644\u0633\u0627\u0639\u0629' },
        Digital: { es: 'Digital', ar: '\u0631\u0642\u0645\u064a' },
        Analog: { es: 'Anal\u00f3gico', ar: '\u062a\u0646\u0627\u0638\u0631\u064a' },
      },
      adaptiveHints: {
        read_time: 'Find which hour number the short hand just passed first, then skip-count by 5s from 12 to read the long minute hand.',
      },
      adaptiveExamples: {
        read_time: 'Parallel example (reading 2:35): the short hand is between 2 and 3 (hour is 2); the long hand on 7 counts 7 x 5 = 35 minutes -> 2:35.',
      },
      items: [
        { id: 'rclk-1', skill: 'read_time', task: 'read', word: 'Read 3:15', prompt: 'Read the analog clock and enter the digital time (H:MM).', startMin: 915, targetMin: 915, useAmPm: false, target: '3:15', hint: 'Which number did the short hand just pass? Count by fives from the top to the long hand.', workedExample: 'Parallel example (reading 5:10): short hand just passed 5; long hand on 2 counts 2 x 5 = 10 -> 5:10.' },
        { id: 'rclk-2', skill: 'read_time', task: 'read', word: 'Read 7:40', prompt: 'Read the analog clock and enter the digital time (H:MM).', startMin: 1180, targetMin: 1180, useAmPm: false, target: '7:40', hint: 'Read the hour from the number the short hand passed. The long hand counts five minutes per big mark.', workedExample: 'Parallel example (reading 6:35): short hand is between 6 and 7 (hour is 6); long hand on 7 counts 35 -> 6:35.' },
        { id: 'rclk-3', skill: 'read_time', task: 'read', word: 'Read 10:55', prompt: 'Read the analog clock carefully. Watch the hour hand near the top of the hour.', startMin: 655, targetMin: 655, useAmPm: false, target: '10:55', hint: 'The short hand is nearly at the next hour. Has the long hand finished a full turn yet?', workedExample: 'Parallel example (reading 8:50): minute hand on 10 (:50) has not reached 12 yet, so the hour is still 8 -> 8:50.' },
        { id: 'rclk-4', skill: 'read_time', task: 'read', word: 'Read 4:27', prompt: 'Read the analog clock to the nearest minute and enter the digital time.', startMin: 987, targetMin: 987, useAmPm: false, target: '4:27', hint: 'Count by fives up to the last big mark. Then count each small mark as one minute.', workedExample: 'Parallel example (reading 2:18): count by 5s to 3 (:15), then count 3 single minute marks past 3 -> 2:18.' },
      ],
      stretchItems: [
        { id: 'rclk-st1', task: 'read', word: 'Read 11:48', prompt: 'Stretch Challenge: Read the analog clock to the exact minute.', startMin: 708, targetMin: 708, useAmPm: false, target: '11:48' },
      ],
    },
    {
      id: 'am_arrays_partial_g4',
      activity: 'manip_area_model',
      gradeBand: 'Grades 3-4',
      name: 'Multiplication Arrays & Partial Products',
      title: 'Area Model & Array Practice',
      summary: 'Build basic rectangular arrays (like 4 x 6) and split 2-digit x 1-digit area models (like 14 x 6) into Tens and Ones.',
      suggestedGlossary: {
        Array: { es: 'Matriz', ar: '\u0645\u0635\u0641\u0648\u0641\u0629' },
        Row: { es: 'Fila', ar: '\u0635\u0641' },
        Column: { es: 'Columna', ar: '\u0639\u0645\u0648\u062f' },
        Factor: { es: 'Factor', ar: '\u0639\u0627\u0645\u0644' },
        Product: { es: 'Producto', ar: '\u062d\u0627\u0635\u0644 \u0627\u0644\u0636\u0631\u0628' },
        Area: { es: '\u00c1rea', ar: '\u0627\u0644\u0645\u0633\u0627\u062d\u0629' },
      },
      adaptiveHints: {
        array_model: 'Use the rows and columns controls or tap a grid square to shade a matching rectangle.',
        partial_products: 'Break the 2-digit number into Tens + Ones, multiply each box, then add both partial products.',
      },
      adaptiveExamples: {
        array_model: 'Parallel example (5 x 4): shade 5 rows with 4 squares in each row = 20 squares.',
        partial_products: 'Parallel example (13 x 5): Tens (10 x 5 = 50) + Ones (3 x 5 = 15) = 65.',
      },
      items: [
        { id: 'am-1', skill: 'array_model', task: 'array', word: '4 x 6', prompt: 'Build a 4 \u00d7 6 rectangular array to model 4 \u00d7 6.', targetRows: 4, targetCols: 6, maxRows: 8, maxCols: 8, target: '4x6=24', hint: 'Make one row first. Check its length before you add more rows.', workedExample: 'Parallel example (5 x 4): shade 5 equal rows of 4 squares -> 4 + 4 + 4 + 4 + 4 = 20.' },
        { id: 'am-2', skill: 'array_model', task: 'array', word: '3 x 7', prompt: 'Build a 3 \u00d7 7 rectangular array to model 3 \u00d7 7.', targetRows: 3, targetCols: 7, maxRows: 8, maxCols: 8, target: '3x7=21', hint: 'Count the rows from top to bottom and the columns from left to right. Is each row the same length?', workedExample: 'Parallel example (2 x 8): shade 2 equal rows of 8 squares -> 8 + 8 = 16.' },
        { id: 'am-3', skill: 'partial_products', task: 'partial', word: '14 x 6', prompt: 'Use the Tens and Ones area boxes to solve 14 \u00d7 6.', factorA: 14, factorB: 6, target: '60+24=84', hint: 'Split the larger factor into a ten and some ones. Multiply each part by the other factor.', workedExample: 'Parallel example (13 x 5): Tens (10 x 5 = 50) + Ones (3 x 5 = 15) = 65.' },
        { id: 'am-4', skill: 'partial_products', task: 'partial', word: '23 x 4', prompt: 'Use the Tens and Ones area boxes to solve 23 \u00d7 4.', factorA: 23, factorB: 4, target: '80+12=92', hint: 'Look at the tens digit. What is its value? Multiply that value before working with the ones.', workedExample: 'Parallel example (22 x 3): Tens (20 x 3 = 60) + Ones (2 x 3 = 6) = 66.' },
      ],
      stretchItems: [
        { id: 'am-st1', task: 'partial', word: '36 x 5', prompt: 'Stretch Challenge: Split 36 \u00d7 5 into Tens and Ones partial products.', factorA: 36, factorB: 5, target: '150+30=180' },
      ],
    },
    {
      id: 'am_partial_products_g4',
      activity: 'manip_area_model',
      gradeBand: 'Grades 4-5',
      name: '2-Digit x 1-Digit Partial Products',
      title: 'Partial-Products Area Model',
      summary: 'Multiply 2-digit by 1-digit numbers using Tens + Ones area boxes and combined sums.',
      suggestedGlossary: {
        Decompose: { es: 'Descomponer', ar: '\u062a\u062d\u0644\u064a\u0644' },
        Partial: { es: 'Parcial', ar: '\u062c\u0632\u0626\u064a' },
        Product: { es: 'Producto', ar: '\u062d\u0627\u0635\u0644 \u0627\u0644\u0636\u0631\u0628' },
        Factor: { es: 'Factor', ar: '\u0639\u0627\u0645\u0644' },
        Tens: { es: 'Decenas', ar: '\u0639\u0634\u0631\u0627\u062a' },
        Total: { es: 'Total', ar: '\u0627\u0644\u0645\u062c\u0645\u0648\u0639' },
      },
      adaptiveHints: {
        partial_products: 'Multiply the Tens part first (ends in 0), multiply the Ones part next, then add both products.',
      },
      adaptiveExamples: {
        partial_products: 'Parallel example (15 x 4): Tens (10 x 4 = 40) + Ones (5 x 4 = 20) = 60.',
      },
      items: [
        { id: 'pp-1', skill: 'partial_products', task: 'partial', word: '16 x 5', prompt: 'Use the Tens and Ones area boxes to solve 16 \u00d7 5.', factorA: 16, factorB: 5, target: '50+30=80', hint: 'Picture the long side as a ten and some ones. What stays the same in both rectangles?', workedExample: 'Parallel example (15 x 4): Tens (10 x 4 = 40) + Ones (5 x 4 = 20) = 60.' },
        { id: 'pp-2', skill: 'partial_products', task: 'partial', word: '24 x 3', prompt: 'Use the Tens and Ones area boxes to solve 24 \u00d7 3.', factorA: 24, factorB: 3, target: '60+12=72', hint: 'The tens box needs the full value of the tens digit. What number belongs along that edge?', workedExample: 'Parallel example (25 x 4): Tens (20 x 4 = 80) + Ones (5 x 4 = 20) = 100.' },
        { id: 'pp-3', skill: 'partial_products', task: 'partial', word: '37 x 4', prompt: 'Use the Tens and Ones area boxes to solve 37 \u00d7 4.', factorA: 37, factorB: 4, target: '120+28=148', hint: 'Use the same height for the tens and ones rectangles. Add both areas to get the total.', workedExample: 'Parallel example (32 x 5): Tens (30 x 5 = 150) + Ones (2 x 5 = 10) = 160.' },
        { id: 'pp-4', skill: 'partial_products', task: 'partial', word: '48 x 6', prompt: 'Use the Tens and Ones area boxes to solve 48 \u00d7 6.', factorA: 48, factorB: 6, target: '240+48=288', hint: 'Multiply the whole tens first. Estimate the size of that product before adding the ones area.', workedExample: 'Parallel example (43 x 5): Tens (40 x 5 = 200) + Ones (3 x 5 = 15) = 215.' },
      ],
      stretchItems: [
        { id: 'pp-st1', task: 'partial', word: '54 x 7', prompt: 'Stretch Challenge: Split 54 \u00d7 7 into Tens and Ones partial products.', factorA: 54, factorB: 7, target: '350+28=378' },
      ],
    },
    {
      id: 'am_partial_2x2_g5',
      activity: 'manip_area_model',
      gradeBand: 'Grades 4-5',
      name: '2-Digit x 2-Digit Area Model (4-Box Partial Products)',
      title: '2-Digit by 2-Digit Area Model',
      summary: 'Split both 2-digit factors into Tens + Ones across 4 area boxes, then add all four partial products.',
      suggestedGlossary: {
        Decompose: { es: 'Descomponer', ar: '\u062a\u062d\u0644\u064a\u0644' },
        Partial: { es: 'Parcial', ar: '\u062c\u0632\u0626\u064a' },
        Product: { es: 'Producto', ar: '\u062d\u0627\u0635\u0644 \u0627\u0644\u0636\u0631\u0628' },
        Factor: { es: 'Factor', ar: '\u0639\u0627\u0645\u0644' },
        Hundreds: { es: 'Centenas', ar: '\u0645\u0626\u0627\u062a' },
        Total: { es: 'Total', ar: '\u0627\u0644\u0645\u062c\u0645\u0648\u0639' },
      },
      adaptiveHints: {
        partial_2x2: 'Break each factor into Tens + Ones. Multiply the top and side numbers for all 4 boxes, then add all 4 partial products.',
      },
      adaptiveExamples: {
        partial_2x2: 'Parallel example (13 x 22): (10x20=200) + (10x2=20) + (3x20=60) + (3x2=6) = 286.',
      },
      items: [
        { id: 'pp2-1', skill: 'partial_2x2', task: 'partial2x2', word: '12 x 13', prompt: 'Use the 4-box area model to solve 12 \u00d7 13.', factorA: 12, factorB: 13, target: '100+30+20+6=156', hint: 'Split both factors into tens and ones. Use the top and side labels to fill one box at a time.', workedExample: 'Parallel example (11 x 14): (10x10=100) + (10x4=40) + (1x10=10) + (1x4=4) = 154.' },
        { id: 'pp2-2', skill: 'partial_2x2', task: 'partial2x2', word: '14 x 23', prompt: 'Use the 4-box area model to solve 14 \u00d7 23.', factorA: 14, factorB: 23, target: '200+30+80+12=322', hint: 'Start where the two tens meet. How does multiplying two multiples of ten affect the place value?', workedExample: 'Parallel example (13 x 22): (10x20=200) + (10x2=20) + (3x20=60) + (3x2=6) = 286.' },
        { id: 'pp2-3', skill: 'partial_2x2', task: 'partial2x2', word: '25 x 16', prompt: 'Use the 4-box area model to solve 25 \u00d7 16.', factorA: 25, factorB: 16, target: '200+120+50+30=400', hint: 'Trace each rectangle to its row and column labels. Did you count both of the mixed products?', workedExample: 'Parallel example (24 x 15): (20x10=200) + (20x5=100) + (4x10=40) + (4x5=20) = 360.' },
        { id: 'pp2-4', skill: 'partial_2x2', task: 'partial2x2', word: '32 x 24', prompt: 'Use the 4-box area model to solve 32 \u00d7 24.', factorA: 32, factorB: 24, target: '600+120+40+8=768', hint: 'Check the tens-by-tens rectangle first. Then add each of the four areas exactly once.', workedExample: 'Parallel example (31 x 23): (30x20=600) + (30x3=90) + (1x20=20) + (1x3=3) = 713.' },
      ],
      stretchItems: [
        { id: 'pp2-st1', task: 'partial2x2', word: '43 x 26', prompt: 'Stretch Challenge: Solve 43 \u00d7 26 using the 4-box area model.', factorA: 43, factorB: 26, target: '800+240+60+18=1118' },
      ],
    },
  ];

  // ---------------------------------------------------------------------------
  // Plain-text line parsers/formatters for the Step 2 custom teacher editor
  // ---------------------------------------------------------------------------
  function formatItemsText(activity, items) {
    var list = Array.isArray(items) ? items : [];
    if (activity === 'manip_base_ten') {
      return list.map(function (it) {
        var hasTv = it.targetValue != null || (it.target != null && String(it.target).trim() !== '');
        var tv = hasTv ? (Number(it.targetValue != null ? it.targetValue : it.target) || 0) : null;
        var tvStr = hasTv ? String(tv) : '?';
        var st = it.start && (it.start.hundreds || it.start.tens || it.start.ones)
          ? ('start=' + (it.start.hundreds || 0) + ',' + (it.start.tens || 0) + ',' + (it.start.ones || 0))
          : '';
        var cols = [tvStr, it.prompt || ('Build ' + tvStr + ' with base-ten blocks.')];
        if (it.match === 'exact' || st || it.hint || it.workedExample) cols.push(it.match === 'exact' ? 'exact' : 'value');
        if (st || it.hint) cols.push(st);
        if (it.hint) cols.push(it.hint);
        if (it.workedExample) cols.push('example=' + str(it.workedExample, 220).replace(/\|/g, '/'));
        return cols.join(' | ');
      }).join('\n');
    }
    if (activity === 'manip_fraction_bars') {
      return list.map(function (it) {
        if (it.task === 'compare') {
          var r0 = (it.referenceBars && it.referenceBars[0]) || { num: 1, den: 2 };
          var r1 = (it.referenceBars && it.referenceBars[1]) || { num: 1, den: 4 };
          var sym = it.targetSymbol || it.target || '?';
          var cols = ['compare', r0.num + '/' + r0.den + ' ' + sym + ' ' + r1.num + '/' + r1.den, it.prompt || ''];
          if (it.hint) cols.push(it.hint);
          if (it.workedExample) cols.push('example=' + str(it.workedExample, 220).replace(/\|/g, '/'));
          return cols.join(' | ');
        }
        var hasFrac = it.targetNum != null && it.targetDen != null && Number(it.targetDen) > 0;
        var frac = hasFrac ? (it.targetNum + '/' + it.targetDen) : '?';
        var kind = it.task === 'add' ? 'add' : (it.match === 'exact' ? 'exact' : 'equiv');
        var refs = Array.isArray(it.referenceBars) ? it.referenceBars.map(function (r) { return r.num + '/' + r.den; }).join('+') : '';
        var cols2 = [kind, frac, it.prompt || ('Build ' + frac + ' on the fraction bar.')];
        if (refs || it.hint) cols2.push(refs);
        if (it.hint) cols2.push(it.hint);
        if (it.workedExample) cols2.push('example=' + str(it.workedExample, 220).replace(/\|/g, '/'));
        return cols2.join(' | ');
      }).join('\n');
    }
    if (activity === 'manip_number_line') {
      return list.map(function (it) {
        var range = (it.min != null ? it.min : 0) + '..' + (it.max != null ? it.max : 20);
        var dStr = (Number(it.denom) || 1) > 1 ? ('/' + it.denom) : '';
        // Keep thirds and other fractional marks readable when an editor reopens.
        var label = function (v) {
          var den = Number(it.denom), units = Number(v) * den;
          if (!dStr || !isFinite(units) || Math.abs(Math.round(units) - units) > 0.000001) return String(v);
          var num = Math.round(units);
          var a = Math.abs(num), b = den;
          while (b) { var rem = a % b; a = b; b = rem; }
          return den === a ? String(num / a) : (num / a) + '/' + (den / a);
        };
        var tStr = it.targetValue != null ? label(it.targetValue) : (it.target != null && String(it.target).trim() !== '' ? label(it.target) : '?');
        var cols = [label(it.start != null ? it.start : 0), tStr, range + dStr, it.prompt || ''];
        if (it.hint) cols.push(it.hint);
        if (it.workedExample) cols.push('example=' + str(it.workedExample, 220).replace(/\|/g, '/'));
        return cols.join(' | ');
      }).join('\n');
    }
    if (activity === 'manip_balance_scale') {
      return list.map(function (it) {
        var a = Number(it.a) || 1, b = Number(it.b) || 0, c = Number(it.c) || 0;
        var eq = (a === 1 ? 'x' : a + 'x') + (b > 0 ? ' + ' + b : b < 0 ? ' - ' + Math.abs(b) : '') + ' = ' + c;
        var cols = [eq, it.prompt || ('Solve ' + eq + ' on the balance scale.')];
        if (it.hint) cols.push(it.hint);
        if (it.workedExample) cols.push('example=' + str(it.workedExample, 220).replace(/\|/g, '/'));
        return cols.join(' | ');
      }).join('\n');
    }
    if (activity === 'manip_clock') {
      var fmtClockTok = function (m, withPeriod) {
        var n = ((Math.round(Number(m) || 0) % 1440) + 1440) % 1440;
        var h24 = Math.floor(n / 60);
        var h12 = h24 % 12 || 12;
        var mn = n % 60;
        return h12 + ':' + (mn < 10 ? '0' + mn : String(mn)) + (withPeriod ? (' ' + (h24 < 12 ? 'AM' : 'PM')) : '');
      };
      return list.map(function (it) {
        var isEl = it.task === 'elapsed';
        var isRd = it.task === 'read';
        var ap = it.useAmPm === true || (isEl && it.useAmPm !== false);
        var startStr = fmtClockTok(it.startMin != null ? it.startMin : 720, ap);
        var tgtStr = it.targetMin != null
          ? fmtClockTok(it.targetMin, ap)
          : (it.target != null && String(it.target).trim() !== '' ? String(it.target) : '?');
        var cols = isEl
          ? ['elapsed', startStr, tgtStr, it.prompt || ('Start at ' + startStr + ' and find the new time.')]
          : isRd
            ? ['read', tgtStr, it.prompt || 'Read the analog clock and enter the digital time (H:MM).']
            : ['set', tgtStr, it.prompt || ('Show ' + tgtStr + ' on the analog clock.')];
        if (!isEl && !isRd && it.startMin != null && it.startMin !== 720) cols.push('start=' + startStr);
        if (it.hint) cols.push(it.hint);
        if (it.workedExample) cols.push('example=' + str(it.workedExample, 220).replace(/\|/g, '/'));
        return cols.join(' | ');
      }).join('\n');
    }
    if (activity === 'manip_area_model') {
      return list.map(function (it) {
        var isP2 = it.task === 'partial2x2';
        var isPart = it.task === 'partial';
        var dims = isP2
          ? ((it.factorA || 14) + 'x' + (it.factorB || 23))
          : isPart
            ? ((it.factorA || 14) + 'x' + (it.factorB || 6))
            : ((it.targetRows != null && it.targetCols != null) ? (it.targetRows + 'x' + it.targetCols) : '?');
        var kindTok = isP2 ? 'partial2x2' : isPart ? 'partial' : 'array';
        var cols = [kindTok, dims, it.prompt || (isP2 ? ('Use the 4-box area model to solve ' + dims + '.') : isPart ? ('Use the Tens and Ones area boxes to solve ' + dims + '.') : ('Build a ' + dims + ' multiplication array.'))];
        if (it.hint) cols.push(it.hint);
        if (it.workedExample) cols.push('example=' + str(it.workedExample, 220).replace(/\|/g, '/'));
        return cols.join(' | ');
      }).join('\n');
    }
    return '';
  }

  function parseFracToken(tok) {
    var m = /^(\d+)\s*\/\s*(\d+)$/.exec(String(tok || '').trim());
    if (!m || !(Number(m[2]) > 0)) return null;
    return { num: Math.floor(Number(m[1])), den: Math.floor(Number(m[2])) };
  }

  // The editor and the exported activity must agree on every reachable point.
  function numberLineSpec(parts) {
    var point = function (token) {
      var text = String(token == null ? '' : token).trim().replace(/^\u2212/, '-');
      var fraction = /^([+-]?\d+)\s*\/\s*(\d+)$/.exec(text);
      if (fraction && Number(fraction[2]) > 0) return Number(fraction[1]) / Number(fraction[2]);
      return /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(text) ? Number(text) : NaN;
    };
    var start = point(parts[0]);
    var target = point(parts[1]);
    if (!isFinite(start) || !isFinite(target)) {
      return { error: 'Enter a start and a target, for example 4 and 10. A fraction needs a denominator above zero.' };
    }
    var range = /^(-?\d+)\s*\.\.\s*(-?\d+)(?:\s*\/\s*(\d+))?$/.exec(String(parts[2] || '0..20').replace(/\u2212/g, '-').trim());
    if (!range || Number(range[1]) >= Number(range[2])) {
      return { error: 'Put the smaller end first. Use 0..20 for whole numbers or 0..2/4 for fourths.' };
    }
    var min = Number(range[1]), max = Number(range[2]), denom = Number(range[3] || 1);
    if (denom < 1 || denom > 8) return { error: 'Use 1 to 8 equal parts per unit. For fourths, use a range like 0..2/4.' };
    if (!Number.isSafeInteger(min * denom) || !Number.isSafeInteger(max * denom) || !Number.isSafeInteger((max - min) * denom)) {
      return { error: 'Choose a smaller range so each mark has a distinct value.' };
    }
    var onMark = function (value, divisions) {
      var scaled = value * divisions;
      return Math.abs(scaled - Math.round(scaled)) <= 0.000001;
    };
    var points = [start, target];
    for (var i = 0; i < points.length; i++) {
      var name = i ? 'target' : 'start';
      if (points[i] < min || points[i] > max) {
        return { error: 'The ' + name + ' must be between ' + min + ' and ' + max + '. Change the ' + name + ' or extend the range.' };
      }
      if (!onMark(points[i], denom)) {
        var help = 'Choose points that share a denominator from 2 to 8.';
        for (var partsPerUnit = 2; partsPerUnit <= 8; partsPerUnit++) {
          if (onMark(start, partsPerUnit) && onMark(target, partsPerUnit)) {
            help = 'Use ' + min + '..' + max + '/' + partsPerUnit + ' to show both points.';
            break;
          }
        }
        return { error: 'The ' + name + ' falls between marks. ' + help };
      }
    }
    var step = 1 / denom;
    var hops = denom === 1 ? (max - min >= 15 ? [-5, -1, 1, 5] : [-1, 1]) : [-step, step];
    if (denom > 2 && denom % 2 === 0) hops.push(0.5);
    return { start: start, target: target, min: min, max: max, denom: denom, step: step, hops: hops };
  }

  function parseItemsText(activity, text) {
    var lines = String(text || '').replace(/\r\n?/g, '\n').split('\n').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 20);
    var out = [];
    lines.forEach(function (line, i) {
      var parts = line.split('|').map(function (p) { return p.trim(); });
      if (activity === 'manip_base_ten') {
        var workedEx = '';
        var bParts = [];
        parts.forEach(function (seg) {
          var exM = /^example\s*=\s*(.+)$/i.exec(seg || '');
          if (exM && exM[1].trim()) workedEx = exM[1].trim();
          else bParts.push(seg);
        });
        var tv = Math.floor(Number(bParts[0]));
        if (!isFinite(tv) || tv < 0 || tv > 999) return;
        var prompt = bParts[1] || ('Build ' + tv + ' with base-ten blocks.');
        var match = /^exact$/i.test(bParts[2] || '') ? 'exact' : 'value';
        var item = { id: 'b10-' + (i + 1), skill: match === 'exact' ? 'regroup' : 'place_value', word: String(tv), prompt: prompt, targetValue: tv, target: String(tv), match: match };
        var sm = /^start=(\d+),(\d+),(\d+)$/i.exec(bParts[3] || '');
        if (sm) item.start = { hundreds: Number(sm[1]), tens: Number(sm[2]), ones: Number(sm[3]) };
        if (bParts[4]) item.hint = bParts[4];
        else if (bParts[3] && !sm) item.hint = bParts[3];
        if (workedEx) item.workedExample = workedEx;
        out.push(item);
      } else if (activity === 'manip_fraction_bars') {
        var fbEx = '';
        var fbParts = [];
        parts.forEach(function (seg) {
          var exM = /^example\s*=\s*(.+)$/i.exec(seg || '');
          if (exM && exM[1].trim()) fbEx = exM[1].trim();
          else fbParts.push(seg);
        });
        var kind = String(fbParts[0] || '').toLowerCase();
        if (kind === 'compare') {
          var cm = /^(\d+\s*\/\s*\d+)\s*([<=>])\s*(\d+\s*\/\s*\d+)$/.exec(fbParts[1] || '');
          if (!cm) return;
          var f1 = parseFracToken(cm[1]), f2 = parseFracToken(cm[3]);
          if (!f1 || !f2) return;
          var sym = cm[2];
          var cItem = {
            id: 'fb-' + (i + 1),
            skill: 'frac_ops',
            word: f1.num + '/' + f1.den + ' ? ' + f2.num + '/' + f2.den,
            prompt: fbParts[2] || ('Compare ' + f1.num + '/' + f1.den + ' and ' + f2.num + '/' + f2.den + '. Choose <, =, or >.'),
            task: 'compare',
            targetSymbol: sym,
            target: sym,
            referenceBars: [
              { label: 'First bar: ' + f1.num + '/' + f1.den, num: f1.num, den: f1.den },
              { label: 'Second bar: ' + f2.num + '/' + f2.den, num: f2.num, den: f2.den },
            ],
          };
          if (fbParts[3]) cItem.hint = fbParts[3];
          if (fbEx) cItem.workedExample = fbEx;
          out.push(cItem);
        } else {
          var targetF = parseFracToken(fbParts[1] || fbParts[0]);
          if (!targetF || targetF.den > 12) return;
          var isAdd = kind === 'add';
          var isExact = kind === 'exact';
          var refSpec = fbParts[3] || '';
          var refBars = [];
          if (refSpec) {
            refSpec.split('+').forEach(function (tok, ri) {
              var rf = parseFracToken(tok);
              if (rf && rf.den <= 12) refBars.push({ label: (isAdd ? ('Addend ' + (ri + 1) + ': ') : 'Reference: ') + rf.num + '/' + rf.den, num: rf.num, den: rf.den });
            });
          }
          var denoms = [2, 3, 4, 6, 8, 12];
          if (denoms.indexOf(targetF.den) < 0) denoms.push(targetF.den);
          denoms.sort(function (a, b) { return a - b; });
          var defaultFbPrompt = isAdd
            ? (refBars.length ? ('Combine ' + refBars.map(function (b) { return b.num + '/' + b.den; }).join(' and ') + ' on the fraction bar.') : 'Combine the given fractions on the fraction bar.')
            : ('Shade ' + targetF.num + '/' + targetF.den + ' on the fraction bar.');
          var fItem = {
            id: 'fb-' + (i + 1),
            skill: isAdd ? 'frac_ops' : 'equiv',
            word: targetF.num + '/' + targetF.den,
            prompt: fbParts[2] || defaultFbPrompt,
            task: isAdd ? 'add' : 'build',
            match: isExact ? 'exact' : 'equivalent',
            targetNum: targetF.num,
            targetDen: targetF.den,
            target: targetF.num + '/' + targetF.den,
            denominators: denoms,
            startDenom: isAdd ? (refBars.length ? refBars[0].den : 4) : targetF.den,
          };
          if (refBars.length) {
            fItem.referenceBars = refBars;
            if (!isAdd && !isExact && refBars.length === 1 && refBars[0].num * targetF.den === targetF.num * refBars[0].den) {
              fItem.forbidDenom = refBars[0].den;
              if (!fbParts[2]) fItem.prompt = 'Show the same amount as ' + refBars[0].num + '/' + refBars[0].den + ' with a different number of equal parts.';
              // The standard bar sizes omit tenths. Make sure a problem such
              // as "show 1/5 with other parts" actually offers a valid bar.
              function canMatch(d) {
                return d !== fItem.forbidDenom && (targetF.num * d) % targetF.den === 0;
              }
              if (!denoms.some(canMatch)) {
                for (var more = 2; more <= 12; more++) {
                  if (canMatch(more)) {
                    denoms.push(more);
                    denoms.sort(function (a, b) { return a - b; });
                    break;
                  }
                }
              }
              var altDen = denoms.find(function (d) { return d !== refBars[0].den && d % refBars[0].den !== 0 && refBars[0].den % d !== 0; })
                || denoms.find(function (d) { return d !== refBars[0].den; })
                || denoms[0];
              fItem.startDenom = altDen;
            } else if (isExact && refBars.length === 1 && refBars[0].den !== targetF.den && denoms.indexOf(refBars[0].den) >= 0) {
              fItem.startDenom = refBars[0].den;
            }
          }
          if (fbParts[4]) fItem.hint = fbParts[4];
          if (fbEx) fItem.workedExample = fbEx;
          out.push(fItem);
        }
      } else if (activity === 'manip_number_line') {
        var nlEx = '';
        var nlParts = [];
        parts.forEach(function (seg) {
          var exM = /^example\s*=\s*(.+)$/i.exec(seg || '');
          if (exM && exM[1].trim()) nlEx = exM[1].trim();
          else nlParts.push(seg);
        });
        var spec = numberLineSpec(nlParts);
        if (spec.error) return;
        var nItem = {
          id: 'nl-' + (i + 1),
          skill: spec.min < 0 || spec.denom > 1 ? 'signed_nl' : 'nl_ops',
          word: nlParts[1],
          prompt: nlParts[3] || ('Start at ' + nlParts[0] + ' and move the point to ' + nlParts[1] + '.'),
          min: spec.min,
          max: spec.max,
          denom: spec.denom,
          step: spec.step,
          start: spec.start,
          targetValue: spec.target,
          target: String(nlParts[1]),
          hops: spec.hops,
        };
        if (nlParts[4]) nItem.hint = nlParts[4];
        if (nlEx) nItem.workedExample = nlEx;
        out.push(nItem);
      } else if (activity === 'manip_balance_scale') {
        var balEx = '';
        var balParts = [];
        parts.forEach(function (seg) {
          var exM = /^example\s*=\s*(.+)$/i.exec(seg || '');
          if (exM && exM[1].trim()) balEx = exM[1].trim();
          else balParts.push(seg);
        });
        var em = /^(\d*)\s*x\s*(?:([+\-\u2212])\s*(\d+))?\s*=\s*(-?\d+)$/i.exec(balParts[0] || '');
        if (!em) return;
        var a = em[1] ? Math.floor(Number(em[1])) : 1;
        var b = em[3] ? ((em[2] === '-' || em[2] === '\u2212') ? -Number(em[3]) : Number(em[3])) : 0;
        var c = Number(em[4]);
        if (!isFinite(a) || !isFinite(b) || !isFinite(c) || a < 1 || a > 6 || b < -12 || b > 18 || c < -24 || c > 36) return;
        var tx = (c - b) / a;
        if (!isFinite(tx) || Math.floor(tx) !== tx) return;
        var eq = (a === 1 ? 'x' : a + 'x') + (b > 0 ? ' + ' + b : b < 0 ? ' - ' + Math.abs(b) : '') + ' = ' + c;
        var bItem = {
          id: 'bal-' + (i + 1),
          skill: a > 1 && b !== 0 ? 'two_step' : 'one_step',
          word: eq,
          prompt: balParts[1] || ('Solve ' + eq + ' on the balance scale.'),
          a: a,
          b: b,
          c: c,
          targetX: tx,
          target: 'x=' + tx,
        };
        if (balParts[2]) bItem.hint = balParts[2];
        if (balEx) bItem.workedExample = balEx;
        out.push(bItem);
      } else if (activity === 'manip_clock') {
        var clkEx = '';
        var clkStartOpt = '';
        var cParts = [];
        parts.forEach(function (seg) {
          var exM = /^example\s*=\s*(.+)$/i.exec(seg || '');
          var stM = /^start\s*=\s*(.+)$/i.exec(seg || '');
          if (exM && exM[1].trim()) clkEx = exM[1].trim();
          else if (stM && stM[1].trim()) clkStartOpt = stM[1].trim();
          else cParts.push(seg);
        });
        var parseClkTok = function (tok) {
          var m = /^(\d{1,2})\s*:\s*(\d{2})(?:\s*(AM|PM))?$/i.exec(String(tok || '').trim());
          if (!m) return null;
          var h = Math.floor(Number(m[1])), mn = Math.floor(Number(m[2]));
          if (mn < 0 || mn > 59 || h < 1 || h > 12) return null;
          var ap = m[3] ? m[3].toUpperCase() : '';
          var h24 = ap ? ((h % 12) + (ap === 'PM' ? 12 : 0)) : ((h % 12) + 12);
          return { min: (h24 * 60 + mn) % 1440, hasAmPm: !!ap, label: h + ':' + (mn < 10 ? '0' + mn : String(mn)) + (ap ? (' ' + ap) : '') };
        };
        var kind = String(cParts[0] || '').toLowerCase();
        if (kind === 'elapsed') {
          var stP = parseClkTok(cParts[1]);
          var tgP = parseClkTok(cParts[2]);
          if (!stP || !tgP) return;
          var useAp = stP.hasAmPm || tgP.hasAmPm;
          var elItem = {
            id: 'clk-' + (i + 1),
            skill: 'elapsed_time',
            task: 'elapsed',
            word: stP.label + ' -> ' + tgP.label,
            prompt: cParts[3] || ('Start at ' + stP.label + ' and find the new time.'),
            startMin: stP.min,
            targetMin: tgP.min,
            useAmPm: useAp,
            target: tgP.label,
          };
          if (cParts[4]) elItem.hint = cParts[4];
          if (clkEx) elItem.workedExample = clkEx;
          out.push(elItem);
        } else if (kind === 'read') {
          var rdTok = parseClkTok(cParts[1]);
          if (!rdTok) return;
          var rdItem = {
            id: 'clk-' + (i + 1),
            skill: 'read_time',
            task: 'read',
            word: 'Read ' + rdTok.label,
            prompt: cParts[2] || 'Read the analog clock and enter the digital time (H:MM).',
            startMin: rdTok.min,
            targetMin: rdTok.min,
            useAmPm: rdTok.hasAmPm,
            target: rdTok.label,
          };
          if (cParts[3]) rdItem.hint = cParts[3];
          if (clkEx) rdItem.workedExample = clkEx;
          out.push(rdItem);
        } else {
          var tTok = parseClkTok(kind === 'set' ? cParts[1] : cParts[0]);
          if (!tTok) return;
          var sTok = clkStartOpt ? parseClkTok(clkStartOpt) : null;
          var pIdx = kind === 'set' ? 2 : 1;
          var setItem = {
            id: 'clk-' + (i + 1),
            skill: 'set_time',
            task: 'set',
            word: 'Show ' + tTok.label,
            prompt: cParts[pIdx] || ('Show ' + tTok.label + ' on the analog clock.'),
            startMin: sTok ? sTok.min : 720,
            targetMin: tTok.min,
            useAmPm: tTok.hasAmPm,
            target: tTok.label,
          };
          if (cParts[pIdx + 1]) setItem.hint = cParts[pIdx + 1];
          if (clkEx) setItem.workedExample = clkEx;
          out.push(setItem);
        }
      } else if (activity === 'manip_area_model') {
        var amEx = '';
        var aParts = [];
        parts.forEach(function (seg) {
          var exM = /^example\s*=\s*(.+)$/i.exec(seg || '');
          if (exM && exM[1].trim()) amEx = exM[1].trim();
          else aParts.push(seg);
        });
        var aKind = String(aParts[0] || '').toLowerCase();
        var hasKind = aKind === 'array' || aKind === 'partial' || aKind === 'partial2x2';
        var dimStr = hasKind ? (aParts[1] || '') : (aParts[0] || '');
        var dm = /^(\d+)\s*[x\u00d7*]\s*(\d+)$/i.exec(dimStr);
        if (!dm) return;
        var d1 = Math.floor(Number(dm[1])), d2 = Math.floor(Number(dm[2]));
        var isPart2 = aKind === 'partial2x2' || (aKind === 'partial' && d1 >= 11 && d2 >= 11) || (aKind !== 'array' && d1 >= 11 && d2 >= 11);
        var isPart = !isPart2 && (aKind === 'partial' || (aKind !== 'array' && d1 >= 11 && d2 >= 2 && d2 <= 9));
        var pAt = hasKind ? 2 : 1;
        if (isPart2) {
          if (d1 < 11 || d1 > 99 || d2 < 11 || d2 > 99) return;
          var aT2 = Math.floor(d1 / 10) * 10, aO2 = d1 % 10;
          var bT2 = Math.floor(d2 / 10) * 10, bO2 = d2 % 10;
          var p2Item = {
            id: 'am-' + (i + 1),
            skill: 'partial_2x2',
            task: 'partial2x2',
            word: d1 + ' x ' + d2,
            prompt: aParts[pAt] || ('Use the 4-box area model to solve ' + d1 + ' \u00d7 ' + d2 + '.'),
            factorA: d1,
            factorB: d2,
            target: (aT2 * bT2) + '+' + (aT2 * bO2) + '+' + (aO2 * bT2) + '+' + (aO2 * bO2) + '=' + (d1 * d2),
          };
          if (aParts[pAt + 1]) p2Item.hint = aParts[pAt + 1];
          if (amEx) p2Item.workedExample = amEx;
          out.push(p2Item);
        } else if (isPart) {
          if (d1 < 11 || d1 > 99 || d2 < 2 || d2 > 9) return;
          var tp = Math.floor(d1 / 10) * 10;
          var op = d1 % 10;
          var pItem = {
            id: 'am-' + (i + 1),
            skill: 'partial_products',
            task: 'partial',
            word: d1 + ' x ' + d2,
            prompt: aParts[pAt] || ('Use the Tens and Ones area boxes to solve ' + d1 + ' \u00d7 ' + d2 + '.'),
            factorA: d1,
            factorB: d2,
            target: (tp * d2) + '+' + (op * d2) + '=' + (d1 * d2),
          };
          if (aParts[pAt + 1]) pItem.hint = aParts[pAt + 1];
          if (amEx) pItem.workedExample = amEx;
          out.push(pItem);
        } else {
          if (d1 < 1 || d1 > 10 || d2 < 1 || d2 > 10) return;
          var aItem = {
            id: 'am-' + (i + 1),
            skill: 'array_model',
            task: 'array',
            word: d1 + ' x ' + d2,
            prompt: aParts[pAt] || ('Build a ' + d1 + ' \u00d7 ' + d2 + ' rectangular array to model ' + d1 + ' \u00d7 ' + d2 + '.'),
            targetRows: d1,
            targetCols: d2,
            maxRows: Math.max(8, Math.min(10, d1 + 2)),
            maxCols: Math.max(8, Math.min(10, d2 + 2)),
            target: d1 + 'x' + d2 + '=' + (d1 * d2),
          };
          if (aParts[pAt + 1]) aItem.hint = aParts[pAt + 1];
          if (amEx) aItem.workedExample = amEx;
          out.push(aItem);
        }
      }
    });
    return out;
  }

  function findStarter(id) {
    for (var i = 0; i < STARTER_SETS.length; i++) {
      if (STARTER_SETS[i].id === id) return STARTER_SETS[i];
    }
    return null;
  }

  function defaultStarterFor(activity) {
    for (var i = 0; i < STARTER_SETS.length; i++) {
      if (STARTER_SETS[i].activity === activity) return STARTER_SETS[i];
    }
    return STARTER_SETS[0];
  }

  function normalizeGlossary(raw) {
    var out = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    Object.keys(raw).slice(0, 80).forEach(function (k) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
      var term = str(k, 80);
      var map = raw[k];
      if (!term || term === '__proto__' || term === 'constructor' || term === 'prototype' || !map || typeof map !== 'object' || Array.isArray(map)) return;
      var kept = {};
      Object.keys(map).forEach(function (lang) {
        if (/^(es|pt|fr|ar|vi|zh|so|ht|sw|fa|ln|rw|rn|ps)$/.test(lang) && typeof map[lang] === 'string' && map[lang].trim()) {
          kept[lang] = str(map[lang], 180);
        }
      });
      if (Object.keys(kept).length) out[term] = kept;
    });
    return out;
  }

  function normalizeFractionLabelMode(raw) {
    var s = String(raw == null ? '' : raw).trim().toLowerCase();
    if (s === 'always' || s === 'never' || s === 'after') return s;
    return 'after';
  }

  function normalizeManipLabelMode(raw) {
    var s = String(raw == null ? '' : raw).trim().toLowerCase();
    if (s === 'always' || s === 'never' || s === 'after') return s;
    return 'after';
  }

  function lessonFromManipulatives(options) {
    var cfg = options && typeof options === 'object' ? options : {};
    var starter = cfg.starterId ? findStarter(cfg.starterId) : null;
    var activity = ACTIVITIES.indexOf(cfg.activity) >= 0 ? cfg.activity : (starter ? starter.activity : 'manip_base_ten');
    if (!starter || starter.activity !== activity) starter = defaultStarterFor(activity);

    var mode = (cfg.mode === 'probe' || cfg.mode === 'check') ? 'probe' : 'practice';
    var fracLabelMode = activity === 'manip_fraction_bars'
      ? (mode === 'probe' ? 'never' : normalizeFractionLabelMode(cfg.fractionLabelMode))
      : undefined;
    var manipLabelMode = activity !== 'manip_fraction_bars'
      ? (mode === 'probe' ? 'never' : normalizeManipLabelMode(cfg.manipLabelMode))
      : undefined;
    var items = Array.isArray(cfg.items) && cfg.items.length ? clone(cfg.items) : clone(starter.items);
    if (!items.length) throw new Error('Add at least one manipulative problem.');

    items = items.slice(0, 20).map(function (it, idx) {
      var copy = clone(it);
      copy.id = str(copy.id, 40) || (activity + '-' + (idx + 1));
      if (activity === 'manip_fraction_bars') {
        if (mode === 'probe') copy.fractionLabelMode = 'never';
        else if (!copy.fractionLabelMode) copy.fractionLabelMode = fracLabelMode;
      } else {
        if (mode === 'probe') copy.manipLabelMode = 'never';
        else if (!copy.manipLabelMode) copy.manipLabelMode = manipLabelMode;
      }
      if (mode === 'probe') {
        if (activity === 'manip_base_ten') copy.word = 'Base-ten ' + (idx + 1);
        else if (activity === 'manip_number_line') copy.word = 'Number line ' + (idx + 1);
        else if (activity === 'manip_fraction_bars') copy.word = 'Fraction bar ' + (idx + 1);
        else if (activity === 'manip_clock' && (copy.task === 'elapsed' || copy.task === 'read')) copy.word = (copy.task === 'read' ? 'Read clock ' : 'Elapsed time ') + (idx + 1);
      }
      return copy;
    });

    var title = str(cfg.title || starter.title || ADAPTERS[activity].title, 80);
    var homeLanguages = Array.isArray(cfg.homeLanguages)
      ? cfg.homeLanguages.map(function (c) { return String(c || '').trim().toLowerCase(); }).filter(function (c) { return /^(es|pt|fr|ar|vi|zh|so|ht|sw|fa|ln|rw|rn|ps)$/.test(c); })
      : [];
    var bilingualGlossary = normalizeGlossary(cfg.bilingualGlossary);
    var hasGlossary = Object.keys(bilingualGlossary).length > 0;
    var adaptiveOn = mode !== 'probe' && !!cfg.adaptiveScaffold;
    var stretchItems = adaptiveOn
      ? (Array.isArray(cfg.stretchItems) && cfg.stretchItems.length ? clone(cfg.stretchItems) : clone(starter.stretchItems || []))
      : [];
    if (activity === 'manip_fraction_bars' && stretchItems.length) {
      stretchItems.forEach(function (si) {
        if (si && typeof si === 'object' && !si.fractionLabelMode) si.fractionLabelMode = fracLabelMode;
      });
    } else if (activity !== 'manip_fraction_bars' && stretchItems.length) {
      stretchItems.forEach(function (si) {
        if (si && typeof si === 'object' && !si.manipLabelMode) si.manipLabelMode = manipLabelMode;
      });
    }

    var basisObj = {
      v: VERSION,
      activity: activity,
      mode: mode,
      title: title,
      items: items,
      adaptiveOn: adaptiveOn,
      stretchItems: stretchItems,
      homeLanguages: homeLanguages,
      bilingualGlossary: bilingualGlossary,
      stationMode: !!cfg.stationMode,
      form: mode === 'probe' ? str(cfg.form || 'Form A', 40) : '',
      timeLimitS: mode === 'probe' && Number(cfg.timeLimitS) > 0 ? Math.round(Number(cfg.timeLimitS)) : null,
    };
    if (fracLabelMode) basisObj.fractionLabelMode = fracLabelMode;
    if (manipLabelMode) basisObj.manipLabelMode = manipLabelMode;
    var basis = JSON.stringify(basisObj);
    var rev = 'm' + fnv1a(basis);
    var lessonId = slug(title, 34) + '-' + activity.replace(/^manip_/, '').replace(/_/g, '-') + '-' + rev.slice(0, 5);

    var lesson = {
      schema: 'alloflow-take-home-lesson/v2',
      player: 'alloflow-word-sounds-take-home/2',
      lessonId: lessonId,
      revision: rev,
      title: title,
      language: 'en',
      mode: mode,
      blocks: [{ activity: activity, items: items }],
      activityTitles: {},
      audio: {},
      images: {},
      feedback: { correct: [], retry: null },
    };
    if (fracLabelMode) lesson.fractionLabelMode = fracLabelMode;
    if (manipLabelMode) lesson.manipLabelMode = manipLabelMode;
    lesson.activityTitles[activity] = ADAPTERS[activity].title;
    if (mode === 'probe') {
      lesson.form = str(cfg.form || 'Form A', 40);
      lesson.timeLimitS = Number(cfg.timeLimitS) > 0 ? Math.round(Number(cfg.timeLimitS)) : null;
      lesson.check = {
        measure: activity,
        scoreUnit: 'items_correct',
        allowSkip: true,
        scoringVersion: 1,
        formVersion: 1,
      };
      if (cfg.allowReadAloudInCheck === true) {
        lesson.check.readAloudAccommodation = true;
        lesson.readAloud = true;
      } else if (cfg.allowReadAloudInCheck === false) {
        lesson.readAloud = false;
      }
    } else if (adaptiveOn) {
      lesson.adaptiveScaffold = typeof cfg.adaptiveScaffold === 'object'
        ? clone(cfg.adaptiveScaffold)
        : {
          missThreshold: 2,
          streakThreshold: 4,
          hints: clone(starter.adaptiveHints || {}),
          workedExamples: clone(starter.adaptiveExamples || {}),
        };
      if (stretchItems.length) lesson.stretchItems = stretchItems;
    }
    if (homeLanguages.length) lesson.homeLanguages = homeLanguages;
    if (lesson.mode !== 'probe' && hasGlossary) lesson.bilingualGlossary = bilingualGlossary;
    if (cfg.stationMode === true) lesson.stationMode = true;
    var cfgPwStep = Number(cfg.pathwayStep);
    if (Number.isInteger(cfgPwStep) && cfgPwStep >= 1 && cfgPwStep <= 17) {
      lesson.pathwayStep = cfgPwStep;
      lesson.pathwayDomain = 'math';
    } else if (cfg.pathwayDomain === 'math') {
      lesson.pathwayDomain = 'math';
    }
    return lesson;
  }

  function resolveLoader(given) {
    if (given && typeof given.buildHtml === 'function') return given;
    if (root && root.AlloWordSoundsTakeHome && typeof root.AlloWordSoundsTakeHome.buildHtml === 'function') return root.AlloWordSoundsTakeHome;
    throw new Error('buildManipulativePacket needs AlloWordSoundsTakeHome loader');
  }

  function buildManipulativePacket(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var loader = resolveLoader(opts.loader);
    var lesson = opts.lesson && Array.isArray(opts.lesson.blocks) ? clone(opts.lesson) : lessonFromManipulatives(opts);
    var explicitStep = Number(opts.pathwayStep != null ? opts.pathwayStep : lesson.pathwayStep);
    if (Number.isInteger(explicitStep) && explicitStep >= 1 && explicitStep <= 17) {
      lesson.pathwayStep = explicitStep;
      lesson.pathwayDomain = 'math';
    } else {
      var titleStepM = /^Guided Math Step (\d{1,2})\b/i.exec(String(lesson.title || ''));
      if (titleStepM) {
        var inferredStep = Number(titleStepM[1]);
        if (Number.isInteger(inferredStep) && inferredStep >= 1 && inferredStep <= 17) {
          lesson.pathwayStep = inferredStep;
          lesson.pathwayDomain = 'math';
        }
      }
    }
    var isProbe = lesson.mode === 'probe';
    var hasFractionBars = lesson.blocks.some(function (b) { return b && b.activity === 'manip_fraction_bars'; });
    if (hasFractionBars) {
      var resolvedFbMode = isProbe
        ? 'never'
        : normalizeFractionLabelMode(opts.fractionLabelMode != null ? opts.fractionLabelMode : lesson.fractionLabelMode);
      lesson.fractionLabelMode = resolvedFbMode;
      lesson.blocks.forEach(function (b) {
        if (!b || b.activity !== 'manip_fraction_bars' || !Array.isArray(b.items)) return;
        b.items.forEach(function (it) {
          if (!it || typeof it !== 'object') return;
          if (isProbe) it.fractionLabelMode = 'never';
          else if (!it.fractionLabelMode) it.fractionLabelMode = resolvedFbMode;
        });
      });
      if (Array.isArray(lesson.stretchItems)) {
        lesson.stretchItems.forEach(function (si) {
          if (si && typeof si === 'object' && !si.fractionLabelMode) si.fractionLabelMode = resolvedFbMode;
        });
      }
    }
    var hasOtherManip = lesson.blocks.some(function (b) { return b && b.activity && b.activity !== 'manip_fraction_bars'; });
    if (hasOtherManip) {
      var resolvedMnMode = isProbe
        ? 'never'
        : normalizeManipLabelMode(opts.manipLabelMode != null ? opts.manipLabelMode : lesson.manipLabelMode);
      lesson.manipLabelMode = resolvedMnMode;
      lesson.blocks.forEach(function (b) {
        if (!b || !b.activity || b.activity === 'manip_fraction_bars' || !Array.isArray(b.items)) return;
        b.items.forEach(function (it) {
          if (!it || typeof it !== 'object') return;
          if (isProbe) it.manipLabelMode = 'never';
          else if (!it.manipLabelMode) it.manipLabelMode = resolvedMnMode;
        });
      });
      if (Array.isArray(lesson.stretchItems)) {
        lesson.stretchItems.forEach(function (si) {
          if (si && typeof si === 'object' && !si.manipLabelMode) si.manipLabelMode = resolvedMnMode;
        });
      }
    }
    if (isProbe) {
      if (opts.allowReadAloudInCheck === true) {
        lesson.check = Object.assign({}, lesson.check || {}, { readAloudAccommodation: true });
        lesson.readAloud = true;
      } else if (opts.allowReadAloudInCheck === false) {
        if (lesson.check) delete lesson.check.readAloudAccommodation;
        lesson.readAloud = false;
      }
    }
    var readAloudOn = !isProbe
      ? true
      : (opts.allowReadAloudInCheck === true || (opts.allowReadAloudInCheck !== false && lesson.readAloud !== false));
    if (isProbe && lesson.bilingualGlossary) delete lesson.bilingualGlossary;
    var rawLangs = opts.homeLanguages != null ? opts.homeLanguages : lesson.homeLanguages;
    var hasLangs = Array.isArray(rawLangs) ? rawLangs.length > 0 : !!(typeof rawLangs === 'string' && rawLangs.trim());
    var rawGloss = isProbe ? null : (opts.bilingualGlossary != null ? opts.bilingualGlossary : lesson.bilingualGlossary);
    var hasGloss = !isProbe && !!(rawGloss && typeof rawGloss === 'object' && Object.keys(rawGloss).length > 0);

    var buildOpts = {
      extraAdapters: isProbe ? undefined : ADAPTERS,
      adapters: isProbe ? ADAPTERS : undefined,
      core: isProbe ? { soundAnswerMatches: function () { return false; } } : undefined,
      readAloud: readAloudOn,
      // 2026-11-30: the recordings Read aloud can play (packets_read_aloud_manipulatives.js), unless the caller gives its own or false.
      readAloudClips: opts.readAloudClips !== undefined ? (opts.readAloudClips || null) : ((root && root.AlloPacketReadAloudClips && root.AlloPacketReadAloudClips.manipulatives) || null),
      extraCss: EXTRA_CSS,
      labels: opts.labels,
      teacherCode: opts.teacherCode,
      qrPublicKey: opts.qrPublicKey,
      qrCrypto: opts.qrCrypto,
      stationMode: opts.stationMode === true || lesson.stationMode === true,
      adaptiveScaffold: !isProbe && (opts.adaptiveScaffold || lesson.adaptiveScaffold) ? (opts.adaptiveScaffold || lesson.adaptiveScaffold) : undefined,
      homeLanguages: hasLangs ? rawLangs : undefined,
      bilingualGlossary: hasGloss ? rawGloss : undefined,
      stationBilingual: opts.stationBilingual || root.AlloPacketStationBilingual,
    };

    var baseHtml = loader.buildHtml(lesson, buildOpts);
    var cleanLearner = codeName(opts.learner || '');
    var html = cleanLearner ? withCodeName(baseHtml, cleanLearner) : baseHtml;
    var activity = lesson.blocks[0] ? lesson.blocks[0].activity : 'manip_base_ten';
    var plain = fileName(lesson.title, lesson.mode, '');
    var name = fileName(lesson.title, lesson.mode, cleanLearner);
    var bytes = typeof TextEncoder === 'function' ? new TextEncoder().encode(html).length : html.length;
    var itemCount = lesson.blocks.reduce(function (n, b) { return n + (Array.isArray(b.items) ? b.items.length : 0); }, 0);

    return {
      html: html,
      baseHtml: baseHtml,
      bytes: bytes,
      lesson: lesson,
      name: name,
      plain: plain,
      learner: cleanLearner,
      activity: activity,
      mode: isProbe ? 'probe' : 'practice',
      itemCount: itemCount,
      revision: lesson.revision,
    };
  }

  // Safely inspect an existing manipulative .html packet (reads JSON blocks only, runs nothing).
  function readManipulativePacket(input, verifyCore) {
    var verify = verifyCore || root.AlloPacketVerify;
    var fail = function (kind, why, page) {
      return { ok: false, kind: kind, why: why, page: page || null, notes: [] };
    };
    if (!verify || typeof verify.readParts !== 'function') {
      return fail('other', 'This page could not load the file reader. Load the page again.');
    }
    var parts = verify.readParts(input);
    if (parts.refused === 'too_big') return fail('other', 'This file is larger than 60 MB.');
    if (parts.refused === 'empty') return fail('other', 'This file is empty.');
    if (parts.refused) return fail('other', 'This browser could not read the file.');
    if (parts.kind === 'results') {
      return fail('results', 'This is a results file, not a packet file. Add up results reads it.', { href: 'packets-results.html', name: 'Add up results' });
    }
    if (!parts.ok || !parts.lesson) {
      return fail('other', 'This is not a packet file made with this page. Choose the .html file you saved in step 3.');
    }
    var lesson = parts.lesson;
    var manifest = parts.manifest || {};
    var blocks = Array.isArray(lesson.blocks) ? lesson.blocks.filter(function (b) { return b && typeof b.activity === 'string' && Array.isArray(b.items); }) : [];
    if (!blocks.length || !blocks.every(function (b) { return ACTIVITIES.indexOf(b.activity) >= 0; })) {
      return fail('other', 'This packet uses another activity type. Open it in the maker page that built it.', { href: 'packets.html', name: 'Packets home' });
    }
    var activity = blocks[0].activity;
    var mode = lesson.mode === 'probe' || (manifest.packet && manifest.packet.mode === 'check') ? 'probe' : 'practice';
    var notes = [];
    var teacherCode = !!(lesson.check && lesson.check.lock);
    if (mode === 'probe') {
      notes.push('Check mode scrambles answers inside the file, so review target values in step 2 before saving again.');
    }
    if (teacherCode) {
      notes.push('A teacher code is not kept in plain text inside the file. Enter it again if needed.');
    }
    var homeLanguages = [];
    if (lesson.bilingual && Array.isArray(lesson.bilingual.codes)) {
      homeLanguages = lesson.bilingual.codes.map(function (c) { return String(c || '').toLowerCase(); }).filter(Boolean);
    } else if (Array.isArray(lesson.homeLanguages)) {
      homeLanguages = lesson.homeLanguages.slice();
    }
    var hasRaAcc = !!((lesson.check && lesson.check.readAloudAccommodation === true) || (manifest.check && manifest.check.readAloudAccommodation === true));
    var allowReadAloudInCheck = mode === 'probe' && (hasRaAcc || lesson.readAloud !== false);
    var rawGloss = mode === 'probe' ? null
      : ((lesson.bilingual && lesson.bilingual.glossary && typeof lesson.bilingual.glossary === 'object') ? lesson.bilingual.glossary
        : (lesson.bilingualGlossary && typeof lesson.bilingualGlossary === 'object' ? lesson.bilingualGlossary : null));
    var out = {
      ok: true,
      kind: 'manipulatives',
      title: str(lesson.title || manifest.title, 80),
      activity: activity,
      mode: mode,
      form: str(lesson.form, 40),
      timeLimitS: lesson.timeLimitS || null,
      items: clone(blocks[0].items),
      adaptiveScaffold: !!lesson.adaptiveScaffold,
      stretchItems: Array.isArray(lesson.stretchItems) ? clone(lesson.stretchItems) : [],
      homeLanguages: homeLanguages,
      bilingualGlossary: rawGloss ? normalizeGlossary(rawGloss) : {},
      stationMode: lesson.stationMode === true || manifest.stationMode === true,
      qrPublicKey: (lesson.qr && typeof lesson.qr.k === 'string') ? lesson.qr.k : '',
      learner: codeName(manifest.learner || ''),
      readAloud: mode === 'probe' ? allowReadAloudInCheck : (lesson.readAloud !== false),
      allowReadAloudInCheck: allowReadAloudInCheck,
      teacherCode: teacherCode,
      notes: notes,
    };
    if (activity === 'manip_fraction_bars') {
      var firstItemMode = blocks[0].items[0] && blocks[0].items[0].fractionLabelMode;
      out.fractionLabelMode = mode === 'probe' ? 'never' : normalizeFractionLabelMode(lesson.fractionLabelMode || firstItemMode);
    } else {
      var firstItemMnMode = blocks[0].items[0] && blocks[0].items[0].manipLabelMode;
      out.manipLabelMode = mode === 'probe' ? 'never' : normalizeManipLabelMode(lesson.manipLabelMode || firstItemMnMode);
    }
    return out;
  }

  var api = {
    VERSION: VERSION,
    ACTIVITIES: ACTIVITIES,
    ADAPTERS: ADAPTERS,
    EXTRA_CSS: EXTRA_CSS,
    STARTER_SETS: STARTER_SETS,
    findStarter: findStarter,
    defaultStarterFor: defaultStarterFor,
    numberLineSpec: numberLineSpec,
    parseItemsText: parseItemsText,
    formatItemsText: formatItemsText,
    lessonFromManipulatives: lessonFromManipulatives,
    buildManipulativePacket: buildManipulativePacket,
    readManipulativePacket: readManipulativePacket,
    codeName: codeName,
    withCodeName: withCodeName,
    fileName: fileName,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AlloPacketManipulatives = api;
})(typeof window !== 'undefined' ? window : globalThis);
