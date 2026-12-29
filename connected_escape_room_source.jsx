import * as engine from './connected_escape_room_engine.js';
import { RoomFlowReview } from './connected_escape_room_flow.jsx';
import { restorePending, matchingReceipt, pendingHostActions, samePendingRequest } from './connected_escape_room_pending.js';
import { PendingActionNotice } from './connected_escape_room_pending.jsx';
import { RoomDebrief } from './connected_escape_room_debrief.jsx';
import { TeacherSupport } from './connected_escape_room_support.jsx';
import { RoomTransfer } from './connected_escape_room_transfer.jsx';
import { InvestigationGuide, DiscoveryUpdate } from './connected_escape_room_navigation.jsx';
import { ROOM_LIBRARY_LIMIT, readLibrary, saveLibraryRoom, selectLibraryRoom, removeLibraryRoom, sameRoom } from './connected_escape_room_library.js';
import { reviewNodes, reviewRoom } from './connected_escape_room_review.js';
import { soloStorageKey, restoreSolo, soloAction } from './connected_escape_room_solo.js';
import { useRoomDialog, rovingButtonsKeyDown } from './connected_escape_room_accessibility.jsx';
import { useRoomWorkspace, TeamActivityBoard, EvidenceContext } from './connected_escape_room_collaboration.jsx';
import { cleanQuote, sanitizeSourceForDisplay, auditRoomQuality, balanceRoomOptionPositions, diagnosticFeedback, solutionSummary, buildRetrievalCheck, auditEscapeReflectionEvidence, buildEscapeDebriefPortfolioHtml } from './connected_escape_room_quality.js';
const React = window.React;
const { useState, useEffect, useRef, useMemo } = React;
const tr = (t, key, fallback, params = {}) => {
  const full = 'connected_escape.' + key, value = typeof t === 'function' ? t(full, params) : '';
  return Object.entries(params).reduce((s, [k, v]) => s.replaceAll('{' + k + '}', String(v)), typeof value === 'string' && value && value !== full ? value : fallback);
};
// AI-off sweep: blocked fns are truthy; ask the host whether AI is usable.
const _aiUsable = (kind, fn) => {
  try {
    if (typeof fn !== 'function' || fn._alloQrBlocked === true) return false;
    if (typeof window !== 'undefined') {
      if (window.__alloOfflineOnly === true || window.__alloStudentAiDisabled === true || window.__alloAiSecretsLocked === true || window._alloQrBlocked === true || window.hideStudentAiFeatures === true) return false;
      const qr = window.__alloQrStudentMode;
      if (qr === true || (qr && typeof qr === 'object' && !(qr.allowAi === true && qr.aiDisabled !== true && qr.aiPolicy === 'student-byok'))) return false;
      const sp = window.StudentPolicy || (window.AlloModules && window.AlloModules.StudentPolicy);
      if (sp && typeof sp === 'object') {
        if (sp.disabled === true || sp.allowAi === false || sp.aiEnabled === false || sp.aiDisabled === true) return false;
        if (typeof sp.isAiDisabled === 'function' && sp.isAiDisabled()) return false;
        if (typeof sp.isAiBlocked === 'function' && sp.isAiBlocked()) return false;
        if (typeof sp.isAiAllowed === 'function' && sp.isAiAllowed(kind || 'text') === false) return false;
      }
      const mp = window.ALLOFLOW_MANAGED_AI_POLICY;
      if (mp != null) {
        if (typeof mp !== 'object' || mp.enabled === false || mp.allowAi === false || mp.aiEnabled === false || mp.disabled === true || mp.aiDisabled === true || mp.locked === true || mp.mode === 'disabled' || mp.mode === 'off' || mp.aiPolicy === 'off' || mp.version !== 1 || !Array.isArray(mp.connections) || mp.connections.length === 0) return false;
        if ((kind || 'text') !== 'text') return false;
      }
      if (typeof window.__alloAiUsable === 'function') return !!window.__alloAiUsable(kind || 'text', fn);
    }
    return true;
  } catch (_) {
    return false;
  }
};
// AI text uses the Assess view's light markdown when it is loaded; plain text otherwise.
const cerMd = () => (window.AlloModules && window.AlloModules.QuizView && window.AlloModules.QuizView.markdown) || { inline: v => v == null ? '' : String(v), block: v => v == null ? '' : String(v), plain: v => v == null ? '' : String(v) };
const connection = (appId, code) => {
  const fb = window.__alloFirebase || {};
  if (!fb.doc || !fb.updateDoc || !(fb.db || window.__alloShared?.db) || !appId || !code) throw Error('The live session connection is unavailable.');
  return { fb, ref: fb.doc(fb.db || window.__alloShared.db, 'artifacts', appId, 'public', 'data', 'sessions', code) };
};
const progressOf = state => state?.teamProgress?.All?.connected?.[state.attemptId] || engine.emptyProgress();
const scopedPatch = (state, patch) => Object.fromEntries(Object.entries(patch).map(([key, value]) => ['escapeRoomState.teamProgress.All.connected.' + state.attemptId + '.' + key, value]));
const runtime = { locks: new Set(), errors: new Map(), listeners: new Set(), emit() { this.listeners.forEach(fn => fn()); } };
function useRuntimeError(scope) {
  const [, update] = useState(0);
  useEffect(() => { const listener = () => update(n => n + 1); runtime.listeners.add(listener); return () => runtime.listeners.delete(listener); }, []);
  return runtime.errors.get(scope) || '';
}
const css = `.cer{--control:#778198;--cb:#f6f7fc;--cp:#fff;--ci:#20243d;--cs:#434c62;--cl:#ccd2e3;--ca:#5036ab;--cf:#eeebfc;--cok:#15803d;--cok-bg:#ecfdf5;--cok-bd:#86efac;--cwarn:#92400e;--cwarn-bg:#fffbeb;--cwarn-bd:#fcd34d;color:var(--ci);background:var(--cb);font:400 1rem/1.55 system-ui,sans-serif;overflow-wrap:anywhere}.dark .cer,.theme-dark .cer,[data-theme="dark"] .cer,[data-reading-theme="dark"] .cer{--control:#8c99b5;--cb:#171b29;--cp:#232a3c;--ci:#f4f5fb;--cs:#c3cbe0;--cl:#4f5b77;--ca:#c6b9ff;--cf:#393250;--cok:#4ade80;--cok-bg:#123224;--cok-bd:#22c55e;--cwarn:#fde68a;--cwarn-bg:#3b2d12;--cwarn-bd:#f59e0b}[data-reading-theme="warm"] .cer{--control:#7d5b34;--cb:#fdf6e3;--cp:#fbf0d9;--ci:#3b2611;--cs:#5c4024;--cl:#b8986b;--ca:#7c2d12;--cf:#f3e3c3;--cok:#14532d;--cok-bg:#e7f0dc;--cok-bd:#5a8a56;--cwarn:#7c2d12;--cwarn-bg:#f8e5bf;--cwarn-bd:#b45309}[data-reading-theme="sepia"] .cer{--control:#755b35;--cb:#f4ecd8;--cp:#ece1c6;--ci:#362514;--cs:#573e25;--cl:#a88f64;--ca:#6c3214;--cf:#e2d3b0;--cok:#14532d;--cok-bg:#dde8cf;--cok-bd:#517d4d;--cwarn:#713f12;--cwarn-bg:#f1dfb7;--cwarn-bd:#a16207}[data-reading-theme="dim"] .cer{--control:#334155;--cb:#adb3bd;--cp:#c2c8cf;--ci:#0f172a;--cs:#1e293b;--cl:#46505d;--ca:#1e3a8a;--cf:#d0d5da;--cok:#0e4e29;--cok-bg:#b7d1c2;--cok-bd:#15803d;--cwarn:#6c2e0e;--cwarn-bg:#d9cba8;--cwarn-bd:#92400e}.theme-contrast .cer,[data-theme="high-contrast"] .cer,[data-reading-theme="highContrast"] .cer{--control:#facc15;--cb:#000;--cp:#000;--ci:#fff;--cs:#fde047;--cl:#facc15;--ca:#ffff00;--cf:#1a1a00;--cok:#ffff00;--cok-bg:#000;--cok-bd:#ffff00;--cwarn:#ffff00;--cwarn-bg:#000;--cwarn-bd:#ffff00}.cer *{box-sizing:border-box}.cer :where(button,a,summary,[role="button"],input,select,textarea,label){touch-action:manipulation}.cer h2{font-size:1.5em;font-weight:750;margin:0 0 8px}.cer h3{font-size:1.1em;font-weight:700;margin:0 0 10px}.cer p{margin:8px 0 14px}.cer button,.cer input,.cer select,.cer textarea{font:inherit}.cer button{min-width:44px;min-height:44px;padding:9px 13px;border:1px solid var(--cl);border-radius:10px;background:var(--cp);color:var(--ci);cursor:pointer;transition:background-color .15s ease,border-color .15s ease}.cer button:hover:enabled,.cer button[aria-pressed=true]{background:var(--cf);border-color:var(--ca)}.cer button[aria-pressed=true]{box-shadow:inset 0 0 0 2px var(--ca)}.cer button:disabled,.cer button[aria-disabled=true]{opacity:.6;cursor:default}.cer :focus-visible{outline:3px solid var(--ca);outline-offset:3px}.cer .cer-primary{background:var(--ca);color:var(--cp);font-weight:650}.dark .cer .cer-primary,.theme-dark .cer .cer-primary,[data-theme="dark"] .cer .cer-primary,[data-reading-theme="dark"] .cer .cer-primary{color:#171b29}[data-reading-theme="warm"] .cer .cer-primary,[data-reading-theme="sepia"] .cer .cer-primary,[data-reading-theme="dim"] .cer .cer-primary{color:#fff}.theme-contrast .cer .cer-primary,[data-theme="high-contrast"] .cer .cer-primary,[data-reading-theme="highContrast"] .cer .cer-primary{color:#000}.cer .cer-primary:hover:enabled{background:var(--ci);color:var(--cp)}html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .cer{background:var(--cb)!important;color:var(--ci)!important}html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .cer .cer-panel,html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .cer .cer-modal,html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .cer .cer-teacher,html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .cer .cer-library,html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .cer .cer-hint-item{background:var(--cp)!important;color:var(--ci)!important;border-color:var(--cl)!important}html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .cer .cer-choice-group,html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .cer .cer-type-tag{background:var(--cb)!important;border-color:var(--cl)!important}html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .cer .cer-status-pill,html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .cer .cer-alert,html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .cer .cer-evidence-context{background:var(--cf)!important;color:var(--ci)!important;border-color:var(--cl)!important}html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .cer .cer-success{background:var(--cok-bg)!important;border-color:var(--cok-bd)!important;color:var(--ci)!important}html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .cer .cer-warn{background:var(--cwarn-bg)!important;border-color:var(--cwarn-bd)!important;color:var(--cwarn)!important}html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .cer small,html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .cer .cer-muted,html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .cer .cer-type-tag{color:var(--cs)!important}html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .cer button:not(.cer-primary){background:var(--cp)!important;color:var(--ci)!important;border-color:var(--cl)!important}html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="highContrast"]) .cer button[aria-pressed="true"]:not(.cer-primary):not(#cer-rt):not(#cer-rt):not(#cer-rt){background:var(--cf)!important;color:var(--ci)!important;border-color:var(--ca)!important;box-shadow:inset 0 0 0 2px var(--ca)!important}html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .cer button.cer-primary{background:var(--ca)!important;border-color:var(--ca)!important}html[data-reading-theme="warm"] .cer button.cer-primary,html[data-reading-theme="sepia"] .cer button.cer-primary,html[data-reading-theme="dim"] .cer button.cer-primary{color:#ffffff!important}html[data-reading-theme="dark"] .cer button.cer-primary{color:#171b29!important}html[data-reading-theme="highContrast"] .cer :is(button.cer-primary,button[aria-pressed="true"]):not(#cer-rt):not(#cer-rt):not(#cer-rt),html[data-reading-theme="highContrast"] .cer button.cer-primary,html[data-reading-theme="highContrast"] .cer button[aria-pressed="true"]:not(.cer-primary),html[data-reading-theme="highContrast"] .cer button[aria-pressed="true"],html[data-reading-theme="highContrast"][class~="theme-contrast"] .cer button.cer-primary,html[data-reading-theme="highContrast"][class~="theme-contrast"] .cer button[aria-pressed="true"]:not(.cer-primary),html[data-reading-theme="highContrast"][class~="theme-contrast"] .cer button[aria-pressed="true"]{background:#ffff00!important;color:#000000!important;border-color:#ffff00!important}html[data-reading-theme="highContrast"] .cer button[aria-pressed="true"] *,html[data-reading-theme="highContrast"][class~="theme-contrast"] .cer button[aria-pressed="true"] *{color:#000000!important;background:transparent!important}html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .cer input,html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .cer select,html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .cer textarea{background:var(--cp)!important;color:var(--ci)!important;border-color:var(--control)!important}.cer input,.cer select,.cer textarea{width:100%;min-width:0;min-height:44px;border:1px solid var(--cl);border-radius:8px;border-color:var(--control);background:var(--cp);color:var(--ci);padding:8px}.cer textarea{min-height:90px}.cer label{display:block;margin:9px 0}.cer small,.cer .cer-muted{color:var(--cs);font-size:.87em}.cer .cer-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.cer .cer-between{justify-content:space-between}.cer .cer-status-pill{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;border:1px solid var(--cl);background:var(--cf);font-size:.85em;font-weight:700}.cer .cer-type-tag{display:inline-block;padding:2px 7px;border-radius:999px;border:1px solid var(--cl);background:var(--cb);color:var(--cs);font-size:.75em;font-weight:700;letter-spacing:.02em;margin-inline-end:6px}.cer .cer-panel{background:var(--cp);border:1px solid var(--cl);padding:18px;border-radius:14px;min-width:0}.cer .cer-layout{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:18px;margin-top:14px}.cer .cer-objects{display:grid;grid-template-columns:repeat(auto-fit,minmax(148px,1fr));gap:10px;margin:10px 0}.cer .cer-objects button{text-align:start;min-height:75px;unicode-bidi:plaintext}.cer .cer-objects button[data-object-status=solved]{border-inline-start:4px solid var(--cok)}.cer .cer-objects button[data-object-status=available]{border-inline-start:4px solid var(--ca)}.cer .cer-objects button[data-object-status=locked]{border-style:dashed;opacity:.85}.cer .cer-objects small{display:block;margin-top:4px}.cer .cer-journal p{border-inline-start:3px solid var(--cl);padding-inline-start:12px;white-space:pre-wrap}.cer .cer-journal h3{margin-top:15px}.cer .cer-controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px}.cer .cer-choice-group{border:1px solid var(--cl);border-radius:10px;padding:10px;background:var(--cb);margin-bottom:10px}.cer .cer-choice-group legend,.cer .cer-choice-label{font-weight:700;margin-bottom:8px;display:block}.cer .cer-choice-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}.cer .cer-choice-card{text-align:start;padding:10px 12px;min-height:48px;display:flex;flex-direction:column;gap:3px;justify-content:center}.cer .cer-choice-card[aria-pressed=true]{background:var(--cf);border-color:var(--ca);box-shadow:inset 0 0 0 2px var(--ca);font-weight:650}.cer .cer-sequence{list-style:none;padding:0}.cer .cer-sequence li{display:flex;align-items:center;gap:7px;margin:7px 0;padding:7px 0;border-bottom:1px solid var(--cl)}.cer .cer-sequence li span{flex:1;min-width:0}.cer .cer-alert{padding:12px;border:1px solid var(--cl);border-radius:10px;background:var(--cf);margin:10px 0}.cer .cer-success{background:var(--cok-bg);border-color:var(--cok-bd);color:var(--ci)}.cer .cer-warn{background:var(--cwarn-bg);border-color:var(--cwarn-bd);color:var(--cwarn)}.cer .cer-error{color:#9e1d36;background:#fff1f3;border-color:#e4a1ad}.dark .cer .cer-error,.theme-dark .cer .cer-error,[data-theme="dark"] .cer .cer-error,[data-reading-theme="dark"] .cer .cer-error{color:#ffdbe1!important;background:#4c2031!important;border-color:#f43f5e!important}[data-reading-theme="warm"] .cer .cer-error,[data-reading-theme="sepia"] .cer .cer-error{color:#881337!important;background:#fde8ec!important;border-color:#be123c!important}[data-reading-theme="dim"] .cer .cer-error{color:#7f1d1d!important;background:#dfc4ca!important;border-color:#991b1b!important}.theme-contrast .cer .cer-error,[data-theme="high-contrast"] .cer .cer-error,[data-reading-theme="highContrast"] .cer .cer-error{color:#fff!important;background:#000!important;border-color:#ffff00!important}.cer details{margin:10px 0;border-top:1px solid var(--cl);padding-top:8px}.cer summary{cursor:pointer;font-weight:650;min-height:44px;padding:8px 0}.cer .cer-progress{height:8px;border-radius:5px;background:var(--cl);overflow:hidden;margin:10px 0}.cer .cer-progress>div{height:100%;background:var(--ca);transition:width .25s ease}.cer-overlay{position:fixed;inset:0;z-index:9999;overflow:auto}.cer-shell{max-width:1150px;margin:0 auto;padding:20px}.cer-modal-backdrop{position:fixed;inset:0;z-index:10000;background:#101528bb;overflow:auto;display:flex;align-items:flex-start;justify-content:center;padding:24px 12px}.cer-modal{width:min(1050px,100%);padding:24px;border-radius:18px;box-shadow:0 15px 60px #0005}.cer-teacher{border:1px solid var(--cl);border-radius:16px;padding:20px}.cer .cer-map{display:block;width:100%;max-width:420px;margin:auto}.cer .cer-map text{font:15px system-ui;fill:var(--ci)}.cer .cer-map line{stroke:var(--control);stroke-width:1}.cer .cer-map circle.cer-map-pos{fill:var(--ca)}.cer .cer-map circle.cer-map-hit{fill:transparent;cursor:pointer}.cer .cer-map circle.cer-map-hit:hover{fill:var(--cf);stroke:var(--ca);stroke-width:2}.cer .cer-map polyline.cer-map-trail{fill:none;stroke:var(--ca);stroke-width:2.5;stroke-dasharray:4 4;opacity:.65}.cer .cer-directions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;max-width:310px;margin:10px auto}.cer .cer-directions button:first-child{grid-column:2}.cer .cer-directions button:nth-child(2){grid-column:1}.cer .cer-evidence-context{background:var(--cf);border:1px solid var(--cl);border-radius:10px;padding:14px;margin:12px 0}.cer .cer-evidence-context h4{margin:0 0 8px;font-size:1em}.cer .cer-evidence-context p{white-space:pre-wrap;margin:4px 0 10px}.cer .cer-evidence-context div:last-child p{margin-bottom:0}.cer .cer-activity-list{list-style:none;padding:0;display:grid;gap:10px}.cer .cer-activity-list li{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.cer .cer-activity-list small{flex-basis:100%}.cer .cer-activity-waiting{color:var(--ca)}.cer .cer-guide-areas{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:16px}.cer .cer-guide-objects{list-style:none;margin:0;padding:0;display:grid;gap:8px}.cer .cer-guide-objects button{width:100%;text-align:start}.cer .cer-guide-objects small{display:block}.cer .cer-reading-nav{margin:10px 0}.cer .cer-debrief{margin:14px 0}.cer .cer-debrief h4{margin:12px 0 6px}.cer .cer-hint-stack{display:grid;gap:8px;margin-top:8px}.cer .cer-hint-item{padding:8px 10px;border-radius:8px;background:var(--cp);border:1px solid var(--cl)}.cer blockquote{margin:12px 0;border-inline-start:3px solid var(--cl);padding-inline-start:12px;white-space:pre-wrap}.cer .cer-library{background:var(--cp);border:1px solid var(--cl);border-radius:12px;padding:12px}.cer .cer-facts{padding-inline-start:20px}.cer .cer-facts li{margin:8px 0}.cer [tabindex],.cer button,.cer summary{scroll-margin:16px}.cer .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}@media(prefers-contrast:more){:root:not([data-reading-theme="warm"]):not([data-reading-theme="sepia"]):not([data-reading-theme="dim"]) .cer{--cs:#1e293b;--cl:#334155;--control:#1e293b}:root.dark .cer,:root.theme-dark .cer,:root[data-theme="dark"] .cer,:root[data-reading-theme="dark"] .cer{--cs:#f8fafc;--cl:#cbd5e1;--control:#e2e8f0}.cer button,.cer input,.cer select,.cer textarea,.cer .cer-panel{border-width:2px}}@media(prefers-reduced-motion:reduce){.cer,.cer *{transition:none!important;animation:none!important;scroll-behavior:auto!important}}@media(forced-colors:active){.cer button,.cer input,.cer select,.cer textarea,.cer-panel{border:1px solid ButtonText}.cer button[aria-pressed=true],.cer .cer-primary{border:2px solid Highlight!important;outline:2px solid Highlight}.cer .cer-objects button[data-object-status=solved]{border-inline-start:4px solid Highlight}.cer :focus-visible{outline:3px solid Highlight!important;outline-offset:2px!important}.cer .cer-progress>div{background:Highlight}.cer .cer-map circle.cer-map-pos{fill:CanvasText}.cer .cer-map line{stroke:CanvasText}.cer .cer-map text{fill:CanvasText}}@media(max-width:760px){.cer .cer-layout{grid-template-columns:1fr}.cer-shell,.cer-modal{padding:14px}.cer .cer-panel{padding:14px}.cer .cer-objects{grid-template-columns:repeat(2,minmax(0,1fr))}.cer .cer-controls{grid-template-columns:1fr}.cer-modal-backdrop{padding:12px 6px}.cer input,.cer select,.cer textarea{font-size:max(1rem,16px)}}@media print{.cer-overlay,.cer-modal-backdrop{display:none!important}}`;
function Styles() { return <style>{css}</style>; }
function roomStatus(t, code, solo = false, diagnostic = '') {
  if (code === 'try-again' && diagnostic) return diagnostic;
  const values = {
    discovered: 'Discovery confirmed. Your team’s journal and inventory are updated.', escaped: 'The exit is open. Your team completed the room.', hint: 'The next hint is now shared with your team.', 'hint-already': 'That hint is already open for your team.', 'try-first': 'Try solving this object at least once before unlocking a hint.', 'hints-teacher-only': 'Your teacher is sharing hints directly for this room.', already: 'A teammate already completed this object. Your progress is shared.',
    'try-again': 'That did not activate the device. Compare its settings with the evidence in your journal and try again.', locked: 'Find the required discoveries first, then try this interaction again.', paused: 'The teacher paused the room. Your draft is kept; submit again after play resumes.', ended: 'This room has ended.', finished: 'Your team has already opened the exit.', invalid: 'This action is no longer available. Reopen the object and try again.'
  };
  const personal = { discovered: 'Discovery collected. Your journal and inventory are updated.', escaped: 'The exit is open. You completed the room.', hint: 'Your next hint is ready.', 'hint-already': 'That hint is already open.', already: 'You already completed this object.', finished: 'You have already opened the exit.' };
  return solo && personal[code] ? tr(t, 'solo_status_' + code, personal[code]) : tr(t, 'status_' + code, values[code] || values.invalid);
}
function statusTone(code) {
  if (['discovered', 'escaped', 'already'].includes(code)) return 'success';
  if (['try-again', 'locked', 'paused', 'try-first', 'hints-teacher-only'].includes(code)) return 'warn';
  return 'info';
}
function nodeTypeLabel(t, type) {
  const map = { inspect: 'Inspect', 'use-tool': 'Use tool', configure: 'Device', sequence: 'Order', route: 'Route', unlock: 'Exit' };
  return tr(t, 'type_' + type, map[type] || type);
}
function RouteMap({ node, position, onChange, disabled, t }) {
  const size = node.grid.size, step = 220 / (size - 1);
  const [trail, setTrail] = useState([position]);
  useEffect(() => {
    setTrail(prev => {
      const last = prev[prev.length - 1];
      if (last && last[0] === position[0] && last[1] === position[1]) return prev;
      return [...prev.slice(-11), position];
    });
  }, [position[0], position[1]]);
  const moveBy = (dx, dy) => {
    if (disabled) return;
    const next = [position[0] + dx, position[1] + dy];
    if (next.every(value => value >= 1 && value <= size)) onChange(next);
  };
  const onDirectionKeyDown = event => {
    if (disabled || event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
    const deltas = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
    const delta = deltas[event.key];
    if (!delta) return;
    event.preventDefault();
    moveBy(delta[0], delta[1]);
  };
  const cxOf = col => 42 + (col - 1) * step;
  const cyOf = row => 258 - (row - 1) * step;
  const trailPoints = trail.map(([c, r]) => `${cxOf(c)},${cyOf(r)}`).join(' ');
  return <>
    <svg className="cer-map" viewBox="0 0 304 316" role="img" aria-label={tr(t, 'position', 'Position: column {x}, row {y}.', { x: position[0], y: position[1] })}>
      <text x="152" y="20" textAnchor="middle">{tr(t, 'north_rows', 'North ↑ · Rows')}</text>
      {Array.from({ length: size }, (_, i) => <g key={i}>
        <line x1={42 + i * step} y1="38" x2={42 + i * step} y2="258"/>
        <line x1="42" y1={38 + i * step} x2="262" y2={38 + i * step}/>
        <text x={42 + i * step} y="280" textAnchor="middle">{i + 1}</text>
        <text x="20" y={264 - i * step} textAnchor="middle">{i + 1}</text>
      </g>)}
      <text x="152" y="304" textAnchor="middle">{tr(t, 'east_columns', 'East → · Columns')}</text>
      {trail.length > 1 && <polyline className="cer-map-trail" points={trailPoints}/>}
      {Array.from({ length: size }, (_, ci) => Array.from({ length: size }, (_, ri) => {
        const col = ci + 1, row = ri + 1;
        return <circle key={`${col}-${row}`} className="cer-map-hit" data-route-cell={`${col},${row}`} cx={cxOf(col)} cy={cyOf(row)} r={Math.min(18, step / 2.2)} onClick={() => { if (!disabled) onChange([col, row]); }}><title>{`Column ${col}, Row ${row}`}</title></circle>;
      }))}
      <circle className="cer-map-pos" cx={cxOf(position[0])} cy={cyOf(position[1])} r="8"/>
    </svg>
    <p role="status" aria-live="polite" aria-atomic="true">{tr(t, 'position', 'Position: column {x}, row {y}.', { x: position[0], y: position[1] })} {tr(t, 'axis_rule', 'East increases columns; north increases rows.')} <span className="cer-muted">{tr(t, 'route_tip', 'Tap any intersection on the grid, use the buttons, or press arrow keys.')}</span></p>
    <div className="cer-directions" role="group" aria-label={tr(t, 'move_controls', 'Direction controls')} onKeyDown={onDirectionKeyDown}>{[['north', 'North', 0, 1], ['west', 'West', -1, 0], ['south', 'South', 0, -1], ['east', 'East', 1, 0]].map(([id, label, dx, dy]) => <button type="button" key={id} data-direction={id} disabled={disabled} aria-disabled={disabled || position[0] + dx < 1 || position[0] + dx > size || position[1] + dy < 1 || position[1] + dy > size} onClick={() => moveBy(dx, dy)}>{tr(t, id, label)}</button>)}</div>
  </>;
}
export function RoomView({ room, progress, onAction, disabled = false, notice = '', noticeTone = 'info', workspaceKey, activityData, pendingAction, solo = false, hintPolicy = 'open', onReflectionDraftChange, onSafetyFlag, t }) {
  const [workspace, setWorkspace, storageStatus] = useRoomWorkspace(room, workspaceKey), detailRef = useRef(null), journalRef = useRef(null), focusSelection = useRef(false), submittedFocus = useRef(null), debriefRef = useRef(null), noticeRef = useRef(null), pendingControlRef = useRef(null);
  const md = cerMd();
  const [movementNotice, setMovementNotice] = useState('');
  const [confirmHint3, setConfirmHint3] = useState(false);
  const [dismissedNotice, setDismissedNotice] = useState('');
  useEffect(() => { setDismissedNotice(''); }, [notice]);
  const { selectedId, drafts } = workspace;
  const areaId = room.nodes.find(n => n.id === selectedId)?.areaId || room.areas[0].id;
  const selectObject = (id, focus = false, scrollMobile = false) => {
    if (!room.nodes.some(n => n.id === id)) return;
    focusSelection.current = focus;
    setConfirmHint3(false);
    if (id !== selectedId && notice) setDismissedNotice(notice);
    setWorkspace(previous => ({ ...previous, selectedId: id }));
    if (scrollMobile && typeof window !== 'undefined' && window.innerWidth <= 760) {
      setTimeout(() => detailRef.current?.scrollIntoView?.({ behavior: (typeof window !== 'undefined' && typeof window.__alloScrollBehavior === 'function') ? window.__alloScrollBehavior() : (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'), block: 'nearest' }), 20);
    }
  };
  useEffect(() => { if (focusSelection.current) { focusSelection.current = false; detailRef.current?.focus(); } }, [workspace.selectedId, workspace]);
  const node = room.nodes.find(n => n.id === selectedId) || room.nodes[0], found = engine.inventory(room, progress);
  const solved = progress.solved?.[node.id] === true, accessible = engine.available(room, progress, node), finished = engine.complete(room, progress), blocked = disabled || solved || !accessible || finished || pendingAction?.request.nodeId === node.id, actionBlocked = blocked || !!pendingAction;
  useEffect(() => {
    const submitted = submittedFocus.current;
    if (solved && submitted?.id === node.id && (document.activeElement === submitted.element || document.activeElement === document.body)) (finished ? debriefRef : detailRef).current?.focus();
    if (solved || submitted?.id !== node.id) submittedFocus.current = null;
  }, [solved, node.id, finished]);
  useEffect(() => {
    if (!pendingAction && pendingControlRef.current) {
      const control = pendingControlRef.current; pendingControlRef.current = null;
      if (!control.isConnected && document.activeElement === document.body && notice) noticeRef.current?.focus();
    }
  }, [pendingAction?.request.requestId, notice]);
  const missing = node.requires.filter(id => !found.some(item => item.id === id)).map(id => md.plain(room.nodes.find(n => n.reward.id === id)?.reward.name || id));
  const draft = drafts[node.id] ?? engine.initialDraft(node), change = value => setWorkspace(previous => ({ ...previous, drafts: { ...previous.drafts, [node.id]: value } }));
  const value = Array.isArray(draft) ? draft.join(',') : String(draft), incomplete = node.type === 'configure' ? draft.some(v => v === '') : node.type === 'use-tool' ? draft === '' : false, hintCount = engine.hintLevel(progress, node.id);
  const nodeAttempts = Number(progress.attempts?.[node.id]) || 0;
  const showHintControl = !['inspect', 'unlock'].includes(node.type);
  const hintsTeacherOnly = !solo && hintPolicy === 'teacher-only';
  const hintsNeedTry = !solo && hintPolicy === 'after-try' && hintCount === 0 && nodeAttempts < 1;
  const visibleNotice = notice && notice !== dismissedNotice ? notice : '';
  const alertClass = noticeTone === 'success' ? 'cer-alert cer-success' : noticeTone === 'warn' ? 'cer-alert cer-warn' : 'cer-alert';
  const progressPct = room.nodes.length ? Math.round((100 * found.length) / room.nodes.length) : 0;
  const activeAreaNodes = room.nodes.filter(n => n.areaId === areaId);
  const activeAreaSolved = activeAreaNodes.filter(n => progress.solved?.[n.id] === true).length;
  const foundTools = found.filter(item => item.kind === 'tool');
  const displayQuote = cleanQuote(node.sourceQuote);
  const requestHint = () => {
    const nextLevel = Math.min(3, hintCount + 1);
    if (nextLevel === 3 && !confirmHint3) { setConfirmHint3(true); return; }
    setConfirmHint3(false);
    onAction(node.id, 'hint', String(nextLevel));
  };
  return <div className="cer-room"><header data-help-key="cer_room_header"><h2>{md.inline(room.title)}</h2><p>{md.inline(room.mission)}</p><div className="cer-row cer-between"><span>{solo ? tr(t, 'solo_room', 'Solo room · Explore at your own pace') : tr(t, 'shared_room', 'One room · Shared discoveries')}</span><span aria-live="polite">{tr(t, 'progress', '{count} of {total} discoveries', { count: found.length, total: room.nodes.length })} ({progressPct}%)</span></div><div className="cer-progress" role="progressbar" aria-label={solo ? tr(t, 'solo_progress', 'Your progress') : tr(t, 'team_progress', 'Team progress')} aria-valuemin={0} aria-valuemax={room.nodes.length} aria-valuenow={found.length} aria-valuetext={tr(t, 'progress', '{count} of {total} discoveries', { count: found.length, total: room.nodes.length }) + ' (' + progressPct + '%)'}><div style={{ width: progressPct + '%' }}/></div></header>
    {storageStatus === 'unavailable' && <p className="cer-alert cer-warn" role="status">{tr(t, 'draft_unavailable', 'Draft recovery is unavailable in this tab. Keep the room open to preserve your unfinished settings.')}</p>}
    {!finished && workspaceKey && storageStatus === 'saved' && Object.keys(drafts).length > 0 && <p className="cer-muted">{tr(t, 'draft_saved', 'Your unfinished settings are saved in this tab.')}</p>}
    <p ref={noticeRef} tabIndex={-1} data-action-feedback className={visibleNotice ? alertClass : 'sr-only'} role="status" aria-live="polite" aria-atomic="true">{visibleNotice}</p>
    <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">{movementNotice}</p>
    <PendingActionNotice room={room} action={pendingAction} onSelect={id => selectObject(id, true)} onControlFocus={element => { pendingControlRef.current = element; }} t={t}/>
    <RoomDebrief room={room} progress={progress} solo={solo} reflectionScope={workspaceKey} onReflectionDraftChange={onReflectionDraftChange} onSafetyFlag={onSafetyFlag} headingRef={debriefRef} onSelect={id => selectObject(id, true)} t={t}/>
    <DiscoveryUpdate room={room} progress={progress} solo={solo} onSelect={id => selectObject(id, true)} t={t}/>
    <nav data-help-key="cer_room_areas_nav" className="cer-row" aria-label={tr(t, 'areas', 'Room areas')}>{room.areas.map(area => { const areaNodes = room.nodes.filter(n => n.areaId === area.id); const areaSolved = areaNodes.filter(n => progress.solved?.[n.id] === true).length; const firstReady = areaNodes.find(n => progress.solved?.[n.id] !== true && engine.available(room, progress, n)); return <button type="button" key={area.id} data-area-id={area.id} data-area-solved={areaSolved} data-area-total={areaNodes.length} title={tr(t, 'area_progress_title', '{done} of {total} complete', { done: areaSolved, total: areaNodes.length })} aria-pressed={areaId === area.id} onClick={() => selectObject(firstReady?.id || areaNodes[0]?.id || selectedId)}>{md.inline(area.name)}</button>; })}</nav>
    <div className="cer-row cer-between"><p className="cer-muted" style={{ margin: '6px 0 4px' }}>{md.inline(room.areas.find(a => a.id === areaId)?.description)}</p><span className="cer-status-pill" data-active-area-progress>{activeAreaSolved === activeAreaNodes.length && activeAreaNodes.length > 0 ? `All ${activeAreaNodes.length} complete in this area` : `${activeAreaSolved}/${activeAreaNodes.length} complete in this area`}</span></div>
    <div data-help-key="cer_room_objects_grid" role="group" className="cer-objects" aria-label={tr(t, 'objects', 'Objects to inspect')}>{activeAreaNodes.map(n => { const isSolved = progress.solved?.[n.id] === true; const isReady = !isSolved && engine.available(room, progress, n); const status = isSolved ? 'solved' : isReady ? 'available' : 'locked'; return <button type="button" key={n.id} data-object={n.id} data-object-status={status} aria-pressed={node.id === n.id} onClick={() => selectObject(n.id, false, true)}>{md.inline(n.name)}<small><span className="cer-type-tag">{nodeTypeLabel(t, n.type)}</span>{isSolved ? tr(t, 'complete', 'Complete') : isReady ? tr(t, 'available', 'Ready to investigate') : tr(t, 'needs_discoveries', 'Needs discoveries')}</small></button>; })}</div>
    <div data-help-key="cer_room_jump_nav" className="cer-row cer-reading-nav">{finished && <button type="button" onClick={() => debriefRef.current?.focus()}>{tr(t, 'jump_debrief', 'Jump to room debrief')}</button>}<button type="button" onClick={() => detailRef.current?.focus()}>{tr(t, 'jump_object', 'Jump to selected object')}</button><button type="button" onClick={() => journalRef.current?.focus()}>{tr(t, 'jump_journal', 'Jump to journal')}</button></div>
    <div className="cer-layout"><section data-help-key="cer_room_object_panel" className="cer-panel" aria-label={md.plain(node.name)}><div className="cer-row cer-between" style={{ alignItems: 'baseline' }}><h3 ref={detailRef} tabIndex={-1}>{md.inline(node.name)}</h3><span className="cer-type-tag" data-active-object-type={node.type}>{nodeTypeLabel(t, node.type)}</span></div><p>{md.inline(node.description)}</p>{!accessible && <div className="cer-alert cer-warn"><p>{tr(t, 'requires', 'Needed: {items}', { items: missing.join(' · ') })}</p><div className="cer-row">{node.requires.filter(id => !found.some(item => item.id === id)).map(id => { const origin = room.nodes.find(n => n.reward.id === id); return <button type="button" key={id} data-find-clue={id} onClick={() => selectObject(origin.id, true)}>{tr(t, 'find_clue', 'Investigate {object}', { object: md.plain(origin.name) })}</button>; })}</div></div>}
      {!solved && <EvidenceContext node={node} found={found} t={t}/>}
      {solved ? <>
        <p className="cer-alert cer-success">{md.inline(node.reward.text)}</p>
        {['configure', 'sequence', 'route'].includes(node.type) && (node.explanation || node.learningObjective) && <div className="cer-evidence-context" data-solved-concept-card>
          <h4>{tr(t, 'why_it_worked', 'Why it worked')}</h4>
          {node.learningObjective && <p><strong>{tr(t, 'learning_connection', 'Learning connection: ')}</strong>{md.inline(node.learningObjective)}</p>}
          {node.explanation && <div>{md.block(node.explanation)}</div>}
          {displayQuote && <blockquote>{md.inline(displayQuote)}</blockquote>}
        </div>}
        {progress.assisted?.[node.id] && <small>{tr(t, 'teacher_assisted', 'Completed with teacher support')}</small>}
      </> : <><p>{md.inline(node.instruction)}</p><fieldset disabled={blocked} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}><legend className="sr-only">{md.inline(node.name)}</legend>
        {node.type === 'configure' && <div data-help-key="cer_room_configure_controls" data-configure-cards>
          {node.controls.map((control, i) => <div key={i} className="cer-choice-group" role="group" aria-label={md.plain(control.label)}>
            <span className="cer-choice-label">{md.inline(control.label)}</span>
            <div className="cer-choice-grid">{control.options.map((option, j) => <button key={j} type="button" className="cer-choice-card" data-control-card={`${i}-${j}`} aria-pressed={draft[i] === String(j)} onClick={() => change(draft.map((v, k) => k === i ? String(j) : v))}>{md.inline(option)}</button>)}</div>
          </div>)}
          <details><summary>{tr(t, 'use_list_controls', 'Use list controls')}</summary><div className="cer-controls">{node.controls.map((control, i) => <label key={i}>{md.inline(control.label)}<select data-control={i} value={draft[i]} onChange={event => change(draft.map((v, j) => j === i ? event.target.value : v))}><option value="">{tr(t, 'choose_setting', 'Choose a setting')}</option>{control.options.map((option, j) => <option key={j} value={j}>{md.plain(option)}</option>)}</select></label>)}</div></details>
        </div>}
        {node.type === 'use-tool' && <div data-help-key="cer_room_tool_controls" data-tool-cards>
          <div className="cer-choice-group" role="group" aria-label={tr(t, 'inventory_tool', 'Tool from your inventory')}>
            <span className="cer-choice-label">{tr(t, 'inventory_tool', 'Tool from your inventory')}</span>
            {foundTools.length === 0 ? <p className="cer-muted">{tr(t, 'empty_inventory', 'No tools collected yet.')}</p> : <div className="cer-choice-grid">{foundTools.map(item => { const toolIndex = String(room.nodes.findIndex(n => n.reward.id === item.id)); return <button key={item.id} type="button" className="cer-choice-card" data-tool-card={toolIndex} aria-pressed={draft === toolIndex} onClick={() => change(toolIndex)}><strong>{md.inline(item.name)}</strong><small>{md.inline(item.text)}</small></button>; })}</div>}
          </div>
          <details><summary>{tr(t, 'use_list_controls', 'Use list controls')}</summary><label>{tr(t, 'inventory_tool', 'Tool from your inventory')}<select data-tool value={draft} onChange={event => change(event.target.value)}><option value="">{tr(t, 'choose_tool', 'Choose a tool')}</option>{foundTools.map(item => <option key={item.id} value={room.nodes.findIndex(n => n.reward.id === item.id)}>{md.plain(item.name)}</option>)}</select></label></details>
        </div>}
        {node.type === 'sequence' && <ol data-help-key="cer_room_sequence_controls" className="cer-sequence">{draft.map((itemIndex, i) => <li key={itemIndex}><span>{i + 1}. {md.inline(node.items[itemIndex])}</span><button type="button" data-move-up={itemIndex} aria-label={tr(t, 'move_up', 'Move {item} earlier', { item: md.plain(node.items[itemIndex]) })} disabled={blocked} aria-disabled={blocked || i === 0} onClick={() => { if (i === 0) return; const next = draft.slice(); [next[i - 1], next[i]] = [next[i], next[i - 1]]; change(next); setMovementNotice(tr(t, 'moved_position', '{item} moved to position {pos} of {total}.', { item: md.plain(node.items[itemIndex]), pos: i, total: next.length })); }}>↑</button><button type="button" data-move-down={itemIndex} aria-label={tr(t, 'move_down', 'Move {item} later', { item: md.plain(node.items[itemIndex]) })} disabled={blocked} aria-disabled={blocked || i === draft.length - 1} onClick={() => { if (i === draft.length - 1) return; const next = draft.slice(); [next[i + 1], next[i]] = [next[i], next[i + 1]]; change(next); setMovementNotice(tr(t, 'moved_position', '{item} moved to position {pos} of {total}.', { item: md.plain(node.items[itemIndex]), pos: i + 2, total: next.length })); }}>↓</button></li>)}</ol>}
        {node.type === 'route' && <RouteMap node={node} position={draft} onChange={change} disabled={blocked} t={t}/>}
        <div className="cer-row"><button type="button" data-help-key="cer_room_submit_action" className="cer-primary" data-submit-object={node.id} disabled={actionBlocked || incomplete} onClick={event => { submittedFocus.current = { id: node.id, element: event.currentTarget }; setConfirmHint3(false); onAction(node.id, 'interact', ['inspect', 'unlock'].includes(node.type) ? '' : value); }}>{node.type === 'inspect' ? tr(t, 'record', 'Collect discovery') : node.type === 'use-tool' ? tr(t, 'use_tool', 'Use selected tool') : node.type === 'route' ? tr(t, 'search_here', 'Search this location') : node.type === 'unlock' ? tr(t, 'open_exit', 'Use discoveries to open the exit') : tr(t, 'activate', 'Activate device')}</button>{showHintControl && !hintsTeacherOnly && <button type="button" data-help-key="cer_room_hints_control" data-hint-object={node.id} disabled={actionBlocked || hintCount >= 3 || hintsNeedTry} title={hintsNeedTry ? tr(t, 'try_before_hint', 'Try solving this object once before unlocking a hint.') : undefined} onClick={requestHint}>{tr(t, 'next_hint', 'Next hint')} ({hintCount}/3)</button>}</div>
        {showHintControl && hintsNeedTry && <p className="cer-muted" data-hint-policy-note>{tr(t, 'try_before_hint', 'Try solving this object once before unlocking a hint.')}</p>}
        {showHintControl && hintsTeacherOnly && <p className="cer-muted" data-hint-policy-note>{tr(t, 'hints_teacher_managed', 'Hints for this live room are shared by your teacher.')}</p>}
        {confirmHint3 && <div className="cer-alert cer-warn" role="group" data-confirm-hint-3 aria-label={tr(t, 'confirm_hint_3_label', 'Confirm final hint')}><p>{tr(t, 'confirm_hint_3', 'Hint 3 gives the full solution. Reveal it anyway?')}</p><div className="cer-row"><button type="button" data-confirm-hint-3-yes onClick={requestHint}>{tr(t, 'reveal_full_solution', 'Show full solution')}</button><button type="button" onClick={() => setConfirmHint3(false)}>{tr(t, 'keep_trying', 'Keep trying')}</button></div></div>}
      </fieldset></>}
      <div className={hintCount > 0 ? 'cer-alert' : undefined} aria-live="polite" aria-atomic="true">{hintCount > 0 && <><h3>{solo ? tr(t, 'solo_hints_heading', 'Hints ({count}/3)', { count: hintCount }) : tr(t, 'shared_hints_heading', 'Shared hints ({count}/3)', { count: hintCount })}</h3><div className="cer-hint-stack">{node.hints.slice(0, hintCount).map((hintText, idx) => <div key={idx} className="cer-hint-item" data-hint-step={idx + 1}><small>{tr(t, 'hint_step_label', 'Hint {level}', { level: idx + 1 })}</small><p style={{ margin: '4px 0 0' }}>{md.inline(hintText)}</p></div>)}</div></>}</div>
    </section><aside data-help-key="cer_room_journal_panel" className="cer-journal" ref={journalRef} tabIndex={-1} aria-label={solo ? tr(t, 'solo_journal_label', 'Your journal and inventory') : tr(t, 'journal', 'Team journal and inventory')}><h3>{solo ? tr(t, 'solo_journal', 'Your journal') : tr(t, 'journal_title', 'Team journal')}</h3>{found.filter(item => item.kind !== 'tool').length === 0 && <p className="cer-muted">{solo ? tr(t, 'solo_no_evidence', 'The evidence you collect will appear here.') : tr(t, 'no_evidence', 'Evidence collected by anyone in your team will appear here.')}</p>}{found.filter(item => item.kind !== 'tool').map(item => <div key={item.id}><strong>{md.inline(item.name)}</strong><p>{md.inline(item.text)}</p></div>)}<h3>{solo ? tr(t, 'solo_inventory', 'Your inventory') : tr(t, 'inventory', 'Shared inventory')}</h3>{foundTools.length === 0 && <p className="cer-muted">{tr(t, 'empty_inventory', 'No tools collected yet.')}</p>}{foundTools.map(item => <details key={item.id}><summary>{md.inline(item.name)}</summary><p>{md.inline(item.text)}</p></details>)}</aside></div>
    <InvestigationGuide room={room} progress={progress} selectedId={node.id} onSelect={id => selectObject(id, true)} t={t}/>
    {activityData && <TeamActivityBoard room={room} progress={progress} {...activityData} onSelect={id => selectObject(id, true)} t={t}/>}
  </div>;
}
export function ConnectedSolo({ room, user, onExit, onSafetyFlag, t }) {
  const storageKey = soloStorageKey(room, user?.uid);
  const [state, setState] = useState(() => { try { const raw = sessionStorage.getItem(storageKey); return restoreSolo(room, raw && raw.length < 120000 ? JSON.parse(raw, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v) : null); } catch (_) { return restoreSolo(room, null); } });
  const [notice, setNotice] = useState(''), [noticeTone, setNoticeTone] = useState('info'), [storageError, setStorageError] = useState(false), [confirm, setConfirm] = useState(false);
  const current = useRef(state), exitRef = useRef(null), restartRef = useRef(null), cancelRef = useRef(null);
  const workspaceKey = storageKey + ':workspace:' + state.attemptId;
  current.current = state;
  useEffect(() => { exitRef.current?.focus(); }, []);
  useEffect(() => { if (confirm) cancelRef.current?.focus(); }, [confirm]);
  useEffect(() => { try { sessionStorage.setItem(storageKey, JSON.stringify(state)); setStorageError(false); } catch (_) { setStorageError(true); } }, [storageKey, state]);
  const action = (nodeId, kind, value) => {
    const result = soloAction(room, current.current, nodeId, kind, value);
    current.current = result.state; setState(result.state);
    const node = room.nodes.find(n => n.id === nodeId);
    const diag = result.code === 'try-again' ? diagnosticFeedback(room, node, value) : '';
    setNoticeTone(statusTone(result.code));
    setNotice(roomStatus(t, result.code, true, diag));
  };
  const restart = () => { try { sessionStorage.removeItem(workspaceKey); } catch (_) {} const next = restoreSolo(room, null); current.current = next; setState(next); setNoticeTone('info'); setNotice(tr(t, 'solo_restarted', 'Your room has restarted. Discoveries and hints are reset.')); setConfirm(false); restartRef.current?.focus(); };
  return <section data-solo-room className="cer cer-shell" aria-label={tr(t, 'solo_player', 'Solo escape room')}>
    <Styles/>
    <div className="cer-row"><button type="button" ref={exitRef} onClick={onExit}>{tr(t, 'back_setup', 'Back to room setup')}</button><button type="button" ref={restartRef} onClick={() => setConfirm(true)}>{tr(t, 'solo_restart', 'Restart solo room')}</button></div>
    <p className="cer-muted">{tr(t, 'solo_saved', 'Play independently with the same clues and puzzles. Progress and unfinished settings resume in this browser tab; no live session is needed.')}</p>
    {storageError && <p role="alert" className="cer-alert">{tr(t, 'solo_storage_error', 'Progress could not be saved in this tab. You can keep playing, but leave this room open to preserve your progress.')}</p>}
    {confirm && <div className="cer-alert" role="group" aria-label={tr(t, 'solo_restart', 'Restart solo room')} onKeyDown={event => { if (event.key === 'Escape' && !(event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey)) { event.preventDefault(); event.stopPropagation(); setConfirm(false); restartRef.current?.focus(); } }}><p>{tr(t, 'solo_restart_confirm', 'Restart your solo attempt? Your discoveries, hints, and unfinished settings will reset.')}</p><div className="cer-row"><button type="button" onClick={restart}>{tr(t, 'solo_restart_yes', 'Reset my progress')}</button><button type="button" ref={cancelRef} onClick={() => { setConfirm(false); restartRef.current?.focus(); }}>{tr(t, 'cancel', 'Cancel')}</button></div></div>}
    <RoomView key={workspaceKey} room={room} progress={state.progress} workspaceKey={workspaceKey} onAction={action} notice={notice} noticeTone={noticeTone} solo onSafetyFlag={onSafetyFlag} t={t}/>
  </section>;
}
// learnerMode: an independent learner builds a room for themself, so it opens in play
// view and keeps the solutions hidden until they choose to see them.
export function ConnectedSetup({ callGemini, inputText, generatedContent, language = 'English', activeSessionCode, appId, sessionData, onClose, onLaunched, user, allowLive = !!activeSessionCode, learnerMode = false, onSafetyFlag, t }) {
  const source = useMemo(() => engine.sourceText(inputText, generatedContent), [inputText, generatedContent]), md = cerMd();
  const [room, setRoom] = useState(null), [stage, setStage] = useState(''), [error, setError] = useState('');
  const [library, setLibrary] = useState({ entries: [] }), [libraryChoice, setLibraryChoice] = useState(null), libraryCancelRef = useRef(null), libraryPickerRef = useRef(null), librarySummaryRef = useRef(null), previousLibraryChoice = useRef(null);
  useEffect(() => { if (libraryChoice) libraryCancelRef.current?.focus(); else if (previousLibraryChoice.current) (libraryPickerRef.current || librarySummaryRef.current)?.focus(); previousLibraryChoice.current = libraryChoice; }, [libraryChoice]);
  const savedEntry = library.entries.find(entry => sameRoom(entry.room, room));
  const libraryError = error => error?.message === 'library-full' ? tr(t, 'library_full', 'This lesson already has eight saved rooms in this language. Open and remove a room you no longer need before saving another. Your current room stays open.') : error?.message === 'library-invalid' ? tr(t, 'library_invalid', 'The saved-room library could not be read. Existing saved data has been kept. You can generate and play a room, but saving is unavailable until the stored library is repaired.') : tr(t, 'save_failed', 'This room could not be saved in this browser. Keep this page open to retain it, and try saving again.');
  const [theme, setTheme] = useState(''), [level, setLevel] = useState(''), [structure, setStructure] = useState('parallel'), [liveHintPolicy, setLiveHintPolicy] = useState('after-try');
  const [previewVersion, setPreviewVersion] = useState(0), [soloOpen, setSoloOpen] = useState(false), [review, setReview] = useState(null), [reviewStep, setReviewStep] = useState(null);
  const firstView = learnerMode ? 'play' : 'review';
  // A learner without usable AI keeps saved and imported rooms; generation and AI review are hidden.
  // A teacher sees them disabled, with the host's AI setup doorway.
  const aiOff = !_aiUsable('text', callGemini), learnerNoAi = learnerMode && aiOff;
  let aiDoor = null;
  try { aiDoor = aiOff && !learnerMode && typeof window.__alloAiSetupDoorway === 'function' ? window.__alloAiSetupDoorway('text', t) : null; } catch (_) {}
  const [view, setView] = useState(firstView), [preview, setPreview] = useState(engine.emptyProgress), [previewNotice, setPreviewNotice] = useState(''), [previewTone, setPreviewTone] = useState('info'), [saved, setSaved] = useState(false);
  // failure keeps the last model answer so one more repair can be asked for; confirmLaunch
  // is the pause before launching a room nobody has tried or checked.
  const [failure, setFailure] = useState(null), [confirmLaunch, setConfirmLaunch] = useState(false), [showSolutions, setShowSolutions] = useState(!learnerMode);
  const requestRef = useRef(0), dialogRef = useRef(null), closeRef = useRef(onClose), scopeRef = useRef('');
  const scope = appId + ':' + activeSessionCode + ':' + language + ':' + source;
  scopeRef.current = scope; closeRef.current = stage === 'launching' ? null : onClose;
  useRoomDialog(dialogRef, closeRef);
  useEffect(() => () => { requestRef.current++; }, []);
  useEffect(() => { if (!soloOpen) dialogRef.current?.querySelector('[data-play-solo]')?.focus(); }, [soloOpen]);
  const cerLibraryStorage = () => {
    try {
      const isSharedStudent = learnerMode || (typeof window !== 'undefined' && (
        window.__alloStudentView === true
        || window.__alloLearnerRoleActive === true
        || Boolean(window.__alloQrStudentMode)
        || window.__alloIndependentMode === true
      ));
      return isSharedStudent ? (typeof sessionStorage !== 'undefined' ? sessionStorage : null) : localStorage;
    } catch (_) { return null; }
  };
  const cerScreenLearnerPrompt = (raw) => {
    let s = String(raw || '');
    try { s = s.normalize('NFKC'); } catch (_) {}
    s = s.replace(/[\u00AD\u034F\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, '').replace(/[\u2018\u2019\u02bc\uFF07]/g, "'").replace(/\s+/g, ' ').trim();
    if (!s) return null;
    try {
      const checker = typeof window !== 'undefined' && ((window.__alloShared && window.__alloShared.SafetyContentChecker) || window.SafetyContentChecker || (window.AlloModules && (window.AlloModules.SafetyChecker || window.AlloModules.SafetyContentChecker)));
      if (checker && typeof checker.check === 'function') {
        const res = checker.check(s);
        if (Array.isArray(res)) {
          const hit = res.find(f => f && (f.severity === 'critical' || f.category === 'self_harm' || f.category === 'abuse_disclosure' || f.category === 'harm_to_others'));
          if (hit) return { category: hit.category || 'self_harm' };
        } else if (res && (res.blocked || res.flagged || res.isCrisis || res.severity === 'critical')) {
          return { category: res.category || 'self_harm' };
        }
      }
    } catch (_) {}
    if (/\b(kill\s+my\s*self|suicid\w*|end\s+my\s+life|want\s+to\s+die|wanna\s+die|better\s+off\s+dead|hurt\s+my\s*self|self[\s-]*harm|cut(?:ting)?\s+my\s*self|overdos\w*\s+on|hang\s+my\s*self)\b/i.test(s)) return { category: 'self_harm' };
    if (/\b((?:my\s+(?:dad|mom|father|mother|stepdad|stepmom|uncle|aunt|brother|sister|parent|coach|teacher|babysitter|neighbor)\s+(?:hits?|beats?|hurts?|abuses?|touches?|molests?)\s+me)|(?:being\s+(?:abused|beaten|molested|hurt)\s+at\s+home)|(?:hits?\s+me\s+(?:at\s+home|every\s+day|all\s+the\s+time))|(?:touched\s+me\s+(?:inappropriately|badly|where))|(?:afraid\s+to\s+go\s+home)|(?:sexually\s+abused?))\b/i.test(s)) return { category: 'abuse_disclosure' };
    if (/\b(shoot\s+up\s+(?:the\s+)?school|bring\s+a\s+gun\s+to\s+school|kill\s+(?:my\s+)?(?:classmates|teacher|everyone|them)|bomb\s+(?:the\s+)?school|hurt\s+(?:my\s+)?(?:classmates|teacher|everyone)|stab\s+(?:someone|my\s+classmate|him|her|them))\b/i.test(s)) return { category: 'harm_to_others' };
    return null;
  };
  useEffect(() => {
    requestRef.current++; setStage(''); setError(''); setFailure(null); setConfirmLaunch(false); setRoom(null); setSoloOpen(false); setReview(null); setReviewStep(null); setSaved(false); setView(firstView); setPreview(engine.emptyProgress()); setPreviewVersion(n => n + 1); setLibrary({ entries: [] }); setLibraryChoice(null);
    try { const next = readLibrary(cerLibraryStorage(), source, language); setLibrary(next); const candidate = next.entries.find(entry => entry.id === next.selectedId); if (candidate) { setRoom(candidate.room); setSaved(true); } } catch (error) { setError(libraryError(error)); }
  }, [scope, language]);
  const generate = async repairFrom => {
    if (stage || libraryChoice || aiOff) return;
    if (learnerMode) {
      const crisisHit = cerScreenLearnerPrompt(theme + ' ' + level);
      if (crisisHit) {
        try { if (typeof onSafetyFlag === 'function') onSafetyFlag({ tool: 'connected_escape_setup', category: crisisHit.category, severity: 'critical', timestamp: Date.now() }); } catch (_) {}
        try { if (typeof window !== 'undefined' && window.SelHub && typeof window.SelHub.showCrisisModal === 'function') window.SelHub.showCrisisModal({ toolName: 'Escape Room', contentSnippet: String(theme + ' ' + level).slice(0, 200) }); } catch (_) {}
        setError(tr(t, 'crisis_support_notice', 'If you or someone you know is in crisis, please talk to a trusted adult, call or text 988 (Suicide & Crisis Lifeline), text HOME to 741741, or call 911 for immediate danger.'));
        return;
      }
    }
    const id = ++requestRef.current, startedScope = scope;
    const resume = repairFrom && typeof repairFrom.response === 'string' ? repairFrom : null;
    setError(''); setFailure(null); setConfirmLaunch(false);
    try {
      const result = await engine.generateRoom(callGemini, source, { language, theme, level, seed: engine.identity('variation'), structure, repairFrom: resume }, next => { if (requestRef.current === id) setStage(next); });
      if (requestRef.current !== id || scopeRef.current !== startedScope) return;
      setRoom(result); setSaved(library.entries.some(entry => sameRoom(entry.room, result))); setReview(null); setPreview(engine.emptyProgress()); setPreviewVersion(n => n + 1); setPreviewNotice(''); setView(firstView);
    } catch (e) {
      if (requestRef.current !== id) return;
      // A room that failed its checks keeps the model's answer, so the teacher can ask for one more repair.
      if (e.candidate) { setError(tr(t, 'room_needs_repair', 'The AI room did not pass the playability checks, even after a repair. Ask for another repair, or generate a new room.')); setFailure({ candidate: e.candidate, detail: e.message }); }
      else setError(e.message);
    }
    finally { if (requestRef.current === id) setStage(''); }
  };
  const save = () => { let valid; try { valid = engine.prepareRoom(room, source); } catch (error) { setError(tr(t, 'review_invalid_edits', 'Check the room text before saving: ') + error.message); return false; } try { setRoom(valid); const next = saveLibraryRoom(cerLibraryStorage(), source, language, valid); setLibrary(next); setSaved(true); setError(''); return true; } catch (error) { setError(libraryError(error)); return false; } };
  const openSaved = id => {
    try {
      const next = readLibrary(cerLibraryStorage(), source, language), entry = next.entries.find(e => e.id === id);
      if (!entry) throw Error('library-missing');
      requestRef.current++; setRoom(entry.room); setLibrary(next); setSaved(true); setReview(null); setFailure(null); setConfirmLaunch(false); setPreview(engine.emptyProgress()); setPreviewNotice(''); setPreviewTone('info'); setPreviewVersion(n => n + 1); setView(firstView); setLibraryChoice(null); setError('');
      try { setLibrary(selectLibraryRoom(cerLibraryStorage(), source, language, id)); } catch (_) { setError(tr(t, 'library_selection_failed', 'The room is open, but your last-opened selection could not be saved.')); }
      libraryPickerRef.current?.focus();
    } catch (error) { setLibraryChoice(null); setError(error?.message === 'library-missing' ? tr(t, 'library_missing', 'This saved room is no longer available. Reopen setup to refresh the library.') : libraryError(error)); }
  };
  const removeSaved = id => {
    try { const next = removeLibraryRoom(cerLibraryStorage(), source, language, id); setLibrary(next); setSaved(next.entries.some(entry => sameRoom(entry.room, room))); setLibraryChoice(null); setError(''); libraryPickerRef.current?.focus(); }
    catch (error) { setLibraryChoice(null); setError(libraryError(error)); }
  };
  const launch = async force => {
    if (stage || !room || !allowLive || !activeSessionCode || sessionData?.escapeRoomState?.isActive) return;
    // A room nobody has tried or checked gets one pause before it reaches the class.
    if (force !== true && !readiness.ready) { setConfirmLaunch(true); return; }
    setConfirmLaunch(false);
    const id = ++requestRef.current, startedScope = scope;
    setStage('launching'); setError('');
    try {
      const specification = engine.prepareRoom(room, source);
      const { fb, ref } = connection(appId, activeSessionCode);
      const current = fb.getDoc ? (await fb.getDoc(ref)).data() : sessionData;
      if (requestRef.current !== id || scopeRef.current !== startedScope) return;
      if (current?.escapeRoomState?.isActive) throw Error(tr(t, 'end_current', 'End the current escape room before launching another.'));
      if (current?.quizState?.isActive) throw Error(tr(t, 'end_quiz', 'End the current live quiz before launching the shared room.'));
      const state = engine.createSession(specification, current?.hostId || sessionData?.hostId || fb.auth?.currentUser?.uid || '', current?.roster || {}, { hintPolicy: liveHintPolicy, publicOnly: true });
      saveTeacherPrivateRoom(state.attemptId, specification);
      try { setLibrary(saveLibraryRoom(cerLibraryStorage(), source, language, specification)); setSaved(true); } catch (_) {}
      if (JSON.stringify({ ...current, escapeRoomState: state }).length + Object.keys(current?.roster || {}).length * 400 > 78000) throw Error(tr(t, 'session_full', 'This live session is too large for another room. Start a fresh live session, then launch your saved room.'));
      await fb.updateDoc(ref, { escapeRoomState: state });
      if (requestRef.current === id && scopeRef.current === startedScope) { onLaunched?.(); onClose?.(); }
    } catch (e) { if (requestRef.current === id) setError(tr(t, 'launch_failed', 'The room could not launch. ') + e.message); }
    finally { if (requestRef.current === id) setStage(''); }
  };
  const edit = (nodeId, field, value) => {
    setSaved(false); setReview(null); setFailure(null); setConfirmLaunch(false); setPreview(engine.emptyProgress()); setPreviewNotice(''); setPreviewTone('info'); setPreviewVersion(n => n + 1);
    setRoom(previous => nodeId === null ? { ...previous, [field]: value } : { ...previous, nodes: previous.nodes.map(node => {
      if (node.id !== nodeId) return node;
      if (field === 'rewardText') return { ...node, reward: { ...node.reward, text: value } };
      if (/^hint[0-2]$/.test(field)) return { ...node, hints: node.hints.map((hint, index) => index === Number(field.slice(-1)) ? value : hint) };
      if (field === 'controls' || field === 'items' || field === 'order' || field === 'grid') return { ...node, [field]: value };
      return { ...node, [field]: value };
    }) });
  };
  const openImported = imported => {
    if (stage || libraryChoice) return false;
    try { const next = engine.prepareRoom(imported, source); requestRef.current++; setRoom(next); setSaved(library.entries.some(entry => sameRoom(entry.room, next))); setReview(null); setFailure(null); setConfirmLaunch(false); setView(firstView); setPreview(engine.emptyProgress()); setPreviewNotice(''); setPreviewTone('info'); setPreviewVersion(n => n + 1); setError(''); return true; }
    catch (error) { setError(tr(t, 'review_invalid_edits', 'Check the room text before saving: ') + error.message); return false; }
  };
  const editReviewedObject = nodeId => {
    setView('review');
    setTimeout(() => { const details = dialogRef.current?.querySelector('[data-edit-object="' + nodeId + '"]'); if (details) { details.open = true; details.querySelector('textarea')?.focus(); } }, 0);
  };
  const checkPlayability = async () => {
    if (stage || !room || aiOff) return;
    const id = ++requestRef.current; setStage('reviewing'); setReview(null); setReviewStep(null); setError('');
    try { const result = await reviewRoom(callGemini, room, { language, shouldContinue: () => requestRef.current === id }, step => { if (requestRef.current === id) setReviewStep(step); }); if (requestRef.current === id) setReview(result); }
    catch (error) { if (requestRef.current === id) setError(error.message); }
    finally { if (requestRef.current === id) { setStage(''); setReviewStep(null); } }
  };
  const startSolo = () => { if (stage) return; try { const valid = engine.prepareRoom(room, source); setRoom(valid); try { const next = saveLibraryRoom(cerLibraryStorage(), source, language, valid); setLibrary(next); setSaved(true); setError(''); } catch (error) { setError(libraryError(error)); } setSoloOpen(true); } catch (error) { setError(error.message); } };
  const previewAction = (nodeId, kind, value) => {
    const request = { attemptId: 'preview', requestId: engine.identity('preview'), nodeId, kind, value };
    const patch = engine.planRequest(room, preview, request, 'teacher', { attemptId: 'preview', active: true, paused: false });
    const code = patch['receipts.' + request.requestId]?.code;
    const node = room.nodes.find(n => n.id === nodeId);
    const diag = code === 'try-again' ? diagnosticFeedback(room, node, value) : '';
    setPreview(engine.mergeProgress(preview, patch));
    setPreviewTone(statusTone(code));
    setPreviewNotice(roomStatus(t, code, learnerMode, diag));
  };
  const qualityAudit = useMemo(() => room ? auditRoomQuality(room) : { issues: [], warnings: [], ok: true }, [room]);
  const roomChars = useMemo(() => { try { return room ? JSON.stringify(room).length : 0; } catch (_) { return 0; } }, [room]);
  const learnerPreviewWorkspaceKey = useMemo(() => room && learnerMode ? soloStorageKey(room, user?.uid) + ':preview' : undefined, [room, learnerMode, user?.uid]);
  // Launch readiness: has anyone played the preview, and did the optional AI check pass?
  // Editing the room clears both, because either could now be out of date.
  const readiness = (() => {
    const tried = room ? room.nodes.filter(n => preview?.solved?.[n.id] === true).length : 0;
    const check = !review ? 'none' : !review.complete ? 'incomplete' : review.checks.every(c => c.status === 'matched') ? 'matched' : 'concerns';
    return { tried, total: room ? room.nodes.length : 0, check, ready: tried > 0 || check === 'matched' };
  })();
  const launchConfirmRef = useRef(null);
  useEffect(() => { if (confirmLaunch) launchConfirmRef.current?.focus(); }, [confirmLaunch]);
  useEffect(() => { if (readiness.ready) setConfirmLaunch(false); }, [readiness.ready]);
  return <div className="cer-modal-backdrop"><Styles/><section className="cer cer-modal" role="dialog" aria-modal="true" tabIndex={-1} aria-label={tr(t, 'setup_title', 'Create an escape room')} ref={dialogRef}>
    <header className="cer-row cer-between"><h2>{tr(t, 'setup_title', 'Create an escape room')}</h2><button type="button" disabled={stage === 'launching'} onClick={onClose}>{tr(t, 'close', 'Close')}</button></header>
    {error && <p className="cer-alert cer-error" role="alert">{error}</p>}
    {failure && <div className="cer-row" data-generation-failure><button type="button" data-repair-again disabled={!!stage || !!libraryChoice || aiOff} title={aiDoor?.title || undefined} onClick={() => generate(failure.candidate)}>{tr(t, 'repair_again', 'Ask the AI to repair it again')}</button><details><summary>{tr(t, 'technical_details', 'Technical details')}</summary><p style={{ whiteSpace: 'pre-wrap' }}>{failure.detail}</p></details></div>}
    {soloOpen && room ? <ConnectedSolo key={soloStorageKey(room, user?.uid)} room={room} user={user} onExit={() => setSoloOpen(false)} onSafetyFlag={onSafetyFlag} t={t}/> : <>
    <p>{tr(t, 'setup_intro', 'AI creates connected clues from your lesson. Review the room, then play solo or launch it collaboratively from a live session.')}</p>
    <p className="cer-muted">{tr(t, 'room_language', 'Room language: {language}', { language })}</p>
    {aiDoor?.disabled && typeof window.AlloAiSetupNotice === 'function' && <div data-cer-ai-setup><window.AlloAiSetupNotice t={t}/></div>}
    {(!learnerMode || showSolutions) && <details><summary>{tr(t, 'source_preview', 'Lesson excerpt used for generation')}</summary><p style={{ whiteSpace: 'pre-wrap', maxHeight: 220, overflowY: 'auto' }} tabIndex={0}>{sanitizeSourceForDisplay(source, learnerMode)}</p></details>}
    <RoomTransfer key={scope} room={room} source={source} language={language} disabled={!!stage || !!libraryChoice} unsaved={!!room && !saved} learnerMode={learnerMode} onOpen={openImported} onReading={reading => setStage(reading ? 'importing' : '')} t={t}/>
    <details className="cer-library" data-room-library>
      <summary ref={librarySummaryRef}>{tr(t, 'saved_rooms', 'Saved rooms for this lesson')} · {library.entries.length}/{ROOM_LIBRARY_LIMIT}</summary>
      <p className="cer-muted">{tr(t, 'library_help', 'Keep up to eight rooms per lesson and language in this browser. Opening a saved room lets you resume its solo progress in this tab or launch it with a class.')}</p>
      {library.entries.length === 0 ? <p>{tr(t, 'library_empty', 'No saved rooms yet. Generate a room, then save it or start playing.')}</p> : <>
        <label>{tr(t, 'choose_saved_room', 'Open a saved room')}<select data-saved-room-picker ref={libraryPickerRef} value={savedEntry?.id || ''} disabled={!!stage || !!libraryChoice} onChange={event => { const id = event.target.value; if (!id) return; if (room && !saved) setLibraryChoice({ kind: 'load', id }); else openSaved(id); }}><option value="">{tr(t, 'current_unsaved_room', 'Choose a saved room')}</option>{library.entries.map((entry, index) => <option key={entry.id} value={entry.id}>{index + 1}. {md.plain(entry.room.title)} · {tr(t, 'room_size', '{count} objects', { count: entry.room.nodes.length })}</option>)}</select></label>
        {savedEntry && <p className="cer-muted" data-saved-room-title>{md.inline(savedEntry.room.title)}</p>}
        {savedEntry && <button type="button" data-remove-saved disabled={!!stage || !!libraryChoice} onClick={() => setLibraryChoice({ kind: 'remove', id: savedEntry.id })}>{tr(t, 'remove_saved', 'Remove this saved room')}</button>}
      </>}
      {libraryChoice && <div className="cer-alert" role="group" aria-label={tr(t, 'saved_room_change', 'Change saved room')} onKeyDown={event => { if (event.key === 'Escape' && !(event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey)) { event.preventDefault(); event.stopPropagation(); setLibraryChoice(null); libraryPickerRef.current?.focus(); } }}><p>{libraryChoice.kind === 'remove' ? tr(t, 'remove_saved_confirm', 'Remove this room from the browser library? The currently open room and solo progress in this tab will stay available.') : tr(t, 'open_saved_confirm', 'Open the saved room and discard unsaved changes to this preview?')}</p><div className="cer-row"><button type="button" onClick={() => libraryChoice.kind === 'remove' ? removeSaved(libraryChoice.id) : openSaved(libraryChoice.id)}>{libraryChoice.kind === 'remove' ? tr(t, 'confirm_remove_saved', 'Remove from library') : tr(t, 'confirm_open_saved', 'Discard changes and open')}</button><button type="button" ref={libraryCancelRef} onClick={() => { setLibraryChoice(null); libraryPickerRef.current?.focus(); }}>{tr(t, 'cancel', 'Cancel')}</button></div></div>}
    </details>
    {!learnerNoAi && <div className="cer-controls"><label>{tr(t, 'theme', 'Setting or theme (optional)')}<input value={theme} maxLength={180} onChange={e => setTheme(e.target.value)} disabled={!!stage || !!libraryChoice}/></label><label>{tr(t, 'learner_level', 'Learner level (optional)')}<input value={level} maxLength={80} onChange={e => setLevel(e.target.value)} disabled={!!stage || !!libraryChoice}/></label><label>{tr(t, 'structure', 'Room structure')}<select value={structure} onChange={e => setStructure(e.target.value)} disabled={!!stage || !!libraryChoice}><option value="parallel">{tr(t, 'parallel', 'Parallel investigations')}</option><option value="discovery">{tr(t, 'discovery', 'Discovery opens two paths')}</option></select><small className="cer-muted">{structure === 'discovery' ? tr(t, 'structure_discovery_help', 'A shared tool discovery unlocks two independent reasoning paths.') : tr(t, 'structure_parallel_help', 'Two independent reasoning branches run side-by-side and reunite at the exit.')}</small></label></div>}
    <div className="cer-row">{!learnerNoAi && <button type="button" className="cer-primary" disabled={!!stage || !!libraryChoice || source.trim().length < 40 || aiOff} title={aiDoor?.title || undefined} onClick={generate}>{room ? tr(t, 'generate_another', 'Generate another room') : tr(t, 'generate', 'Generate escape room')}</button>}<span role="status">{stage === 'generating' ? tr(t, 'generating', 'Creating clues and connected objects…') : stage === 'repairing' ? tr(t, 'repairing', 'Repairing the room’s puzzle connections…') : stage === 'importing' ? tr(t, 'import_reading', 'Reading and checking the room file…') : stage === 'reviewing' ? tr(t, 'review_step', 'Checking {current}/{total}: {name}', reviewStep ? { ...reviewStep, name: md.plain(reviewStep.name) } : { current: 0, total: reviewNodes(room).length, name: '' }) : stage === 'launching' ? tr(t, 'launching', 'Launching the shared room…') : saved ? tr(t, 'saved', 'Room saved in this browser') : ''}</span></div>
    {!learnerNoAi && source.trim().length < 40 && <p className="cer-alert">{tr(t, 'source_needed', 'Add lesson text or generate a quiz before creating an escape room.')}</p>}
    {room && <>
      {(!learnerMode || showSolutions) && <RoomFlowReview room={room} onReview={editReviewedObject} disabled={!!stage || !!libraryChoice} t={t}/>}
      {!learnerMode && (qualityAudit.issues.length > 0 || qualityAudit.warnings.length > 0) && <details className="cer-alert cer-warn" data-room-quality-audit>
        <summary>{tr(t, 'quality_audit_title', 'Quality checks: {count} item(s) to review', { count: qualityAudit.issues.length + qualityAudit.warnings.length })}</summary>
        <ul className="cer-facts">{[...qualityAudit.issues, ...qualityAudit.warnings].map((item, idx) => <li key={idx}>{item.text}</li>)}</ul>
        {qualityAudit.warnings.some(w => w.code === 'positional-bias') && <button type="button" data-rebalance-options disabled={!!stage || !!libraryChoice} onClick={() => { setSaved(false); setReview(null); setRoom(prev => balanceRoomOptionPositions(prev)); }}>{tr(t, 'rebalance_options', 'Rebalance option positions')}</button>}
      </details>}
      {!learnerNoAi && <section className="cer-panel" style={{ marginTop: 18 }} aria-label={tr(t, 'playability', 'AI playability review')} data-playability-review>
        <h3>{tr(t, 'playability', 'AI playability review')}</h3>
        <p>{tr(t, 'review_intro', 'An independent AI pass tries each device using its available clues, without the answer key or hints. This can flag ambiguity; it does not guarantee a good room.')}</p>
        <p className="cer-muted">{tr(t, 'review_calls', 'Uses up to {count} additional requests to your configured AI provider. Review is optional; check the clues yourself before playing or launching.', { count: reviewNodes(room).length })}</p>
        <button type="button" disabled={!!stage || !!libraryChoice || aiOff} title={aiDoor?.title || undefined} onClick={checkPlayability}>{tr(t, 'run_review', 'Check playability with AI')}</button>
        {stage === 'reviewing' && <button type="button" onClick={() => { requestRef.current++; setStage(''); setReviewStep(null); setError(tr(t, 'review_cancelled', 'Review stopped. The current provider request may finish, but no further checks will run.')); }}>{tr(t, 'stop_review', 'Stop review')}</button>}
        <div role="status" aria-live="polite" aria-atomic="true">{review && <p>{!review.complete ? tr(t, 'review_incomplete', 'Review incomplete. Some devices could not be checked. Try again when the AI provider is available.') : review.checks.every(c => c.status === 'matched') ? tr(t, 'review_matched', 'The reviewer independently matched every device solution. Check its reasoning and try the room before launch.') : tr(t, 'review_concerns', 'Some devices need a closer look. Review the findings and clarify their player instructions, or generate another room.')}</p>}</div>
        {review && <ul className="cer-facts">{review.checks.map(check => {
          const targetNode = room.nodes.find(n => n.id === check.nodeId);
          const prereqNodes = (targetNode?.requires || []).map(rid => room.nodes.find(x => x.reward?.id === rid)).filter(Boolean);
          return <li key={check.nodeId}><strong>{md.inline(targetNode?.name)}</strong> · {check.status === 'matched' ? tr(t, 'review_match', 'Solution matched') : check.status === 'unavailable' ? tr(t, 'review_unavailable', 'Not checked') : tr(t, 'review_attention', 'Needs review')}{check.reason && <p>{md.inline(check.reason)}</p>}{check.status === 'needs-review' && !check.matches && <p>{tr(t, 'review_mismatch', 'The reviewer did not reproduce the stored solution from these clues.')}</p>}{check.suggestion && <p>{md.inline(check.suggestion)}</p>}<div className="cer-row"><button type="button" data-edit-reviewed={check.nodeId} disabled={!!stage || !!libraryChoice} onClick={() => editReviewedObject(check.nodeId)}>{tr(t, 'edit_reviewed_clues', 'Edit this object’s clues')}</button>{prereqNodes.map(pre => <button type="button" key={pre.id} disabled={!!stage || !!libraryChoice} onClick={() => editReviewedObject(pre.id)}>{tr(t, 'edit_prereq_clue', 'Edit clue: {name}', { name: md.plain(pre.name) })}</button>)}</div></li>;
        })}</ul>}
      </section>}
      <nav className="cer-row" data-cer-preview-nav="true" onKeyDown={rovingButtonsKeyDown} aria-label={tr(t, 'preview_views', 'Room preview views')} style={{ marginTop: 18 }}><button type="button" aria-pressed={view === 'review'} onClick={() => setView('review')}>{tr(t, 'review', 'Review clues and solutions')}</button><button type="button" aria-pressed={view === 'play'} onClick={() => setView('play')}>{tr(t, 'try_room', 'Try the room')}</button>{view === 'play' && <button type="button" onClick={() => { setPreview(engine.emptyProgress()); setPreviewNotice(''); setPreviewTone('info'); setPreviewVersion(n => n + 1); }}>{tr(t, 'reset_preview', 'Reset preview')}</button>}</nav>
      {view === 'play' ? <RoomView key={previewVersion} room={room} progress={preview} workspaceKey={learnerPreviewWorkspaceKey} solo={learnerMode} onAction={previewAction} onSafetyFlag={onSafetyFlag} disabled={!!stage || !!libraryChoice} notice={previewNotice} noticeTone={previewTone} t={t}/> : <section style={{ marginTop: 16 }} data-room-editor><div className="cer-row cer-between"><h3>{md.inline(room.title)}</h3><span className={roomChars > engine.MAX_ROOM_CHARS ? 'cer-status-pill cer-error' : 'cer-status-pill'} data-room-size-meter>{roomChars.toLocaleString()} / {engine.MAX_ROOM_CHARS.toLocaleString()} chars</span></div><button type="button" data-return-room-flow onClick={() => { const flow = dialogRef.current?.querySelector('[data-room-flow]'); if (flow) { flow.open = true; flow.querySelector('summary')?.focus(); } }}>{tr(t, 'flow_return', 'Back to room connections')}</button>
        <details><summary>{tr(t, 'edit_room_story', 'Edit room title, mission, and debrief')}</summary><label>{tr(t, 'edit_room_title', 'Room title')}<input data-edit-room-title maxLength={120} value={room.title} disabled={!!stage || !!libraryChoice} onChange={event => edit(null, 'title', event.target.value)}/></label><label>{tr(t, 'edit_room_mission', 'Room mission')}<textarea maxLength={1500} value={room.mission} disabled={!!stage || !!libraryChoice} onChange={event => edit(null, 'mission', event.target.value)}/></label><label>{tr(t, 'edit_room_debrief', 'Room debrief text')}<textarea maxLength={1500} value={room.debrief} disabled={!!stage || !!libraryChoice} onChange={event => edit(null, 'debrief', event.target.value)}/></label></details>{learnerMode && <button type="button" data-toggle-solutions aria-pressed={showSolutions} onClick={() => setShowSolutions(value => !value)}>{showSolutions ? tr(t, 'hide_solutions', 'Hide solutions') : tr(t, 'show_solutions', 'Show solutions')}</button>}<p>{md.inline(room.mission)}</p><p className="cer-muted">{tr(t, 'review_guidance', 'Check that the clues are clear and the solutions match your lesson. You can edit the story, object descriptions, evidence, puzzle settings, explanations, and hints. Editing clears the AI review; check playability again after making changes.')}</p>{room.nodes.map(n => <details key={n.id} data-edit-object={n.id}><summary>{md.inline(n.name)} · <span className="cer-type-tag">{nodeTypeLabel(t, n.type)}</span> {n.requires.length ? tr(t, 'requires', 'Needed: {items}', { items: n.requires.map(id => md.plain(room.nodes.find(x => x.reward.id === id)?.reward.name)).join(', ') }) : tr(t, 'starting_object', 'Starting object')}</summary><label>{tr(t, 'player_instruction', 'Player instruction')}<textarea value={n.instruction} maxLength={1000} disabled={!!stage || !!libraryChoice} onChange={e => edit(n.id, 'instruction', e.target.value)}/></label><label>{tr(t, 'edit_object_description', 'What players observe')}<textarea maxLength={1000} value={n.description} disabled={!!stage || !!libraryChoice} onChange={event => edit(n.id, 'description', event.target.value)}/></label><p><strong>{tr(t, 'discovery_label', 'Discovery: ')}</strong>{md.inline(n.reward.name)}</p><label>{tr(t, 'edit_evidence', 'Collected evidence or tool description')}<textarea data-edit-evidence={n.id} maxLength={1200} value={n.reward.text} disabled={!!stage || !!libraryChoice} onChange={event => edit(n.id, 'rewardText', event.target.value)}/></label>
          {showSolutions && n.type === 'configure' && Array.isArray(n.controls) && <details data-edit-mechanics={n.id}><summary>{tr(t, 'edit_controls', 'Edit device settings & answer key')}</summary>{n.controls.map((ctrl, cIdx) => <div key={cIdx} className="cer-choice-group"><label>{tr(t, 'control_label', 'Control {num} label', { num: cIdx + 1 })}<input maxLength={100} value={ctrl.label} disabled={!!stage || !!libraryChoice} onChange={ev => edit(n.id, 'controls', n.controls.map((c, idx) => idx === cIdx ? { ...c, label: ev.target.value } : c))}/></label>{ctrl.options.map((opt, oIdx) => <label key={oIdx}>{tr(t, 'option_label', 'Option {num}', { num: oIdx + 1 })}<input maxLength={150} value={opt} disabled={!!stage || !!libraryChoice} onChange={ev => edit(n.id, 'controls', n.controls.map((c, idx) => idx === cIdx ? { ...c, options: c.options.map((o, oi) => oi === oIdx ? ev.target.value : o) } : c))}/></label>)}<label>{tr(t, 'correct_option', 'Correct setting')}<select value={ctrl.correctIndex} disabled={!!stage || !!libraryChoice} onChange={ev => edit(n.id, 'controls', n.controls.map((c, idx) => idx === cIdx ? { ...c, correctIndex: Number(ev.target.value) } : c))}>{ctrl.options.map((opt, oIdx) => <option key={oIdx} value={oIdx}>{oIdx + 1}. {md.plain(opt)}</option>)}</select></label></div>)}</details>}
          {showSolutions && n.type === 'sequence' && Array.isArray(n.items) && <details data-edit-mechanics={n.id}><summary>{tr(t, 'edit_sequence', 'Edit sequence items & order')}</summary><p className="cer-muted">{solutionSummary(room, n)}</p>{n.items.map((item, sIdx) => <label key={sIdx}>{tr(t, 'item_label', 'Item {num}', { num: sIdx + 1 })}<input maxLength={180} value={item} disabled={!!stage || !!libraryChoice} onChange={ev => edit(n.id, 'items', n.items.map((it, idx) => idx === sIdx ? ev.target.value : it))}/></label>)}</details>}
          {showSolutions && n.type === 'route' && n.grid && <details data-edit-mechanics={n.id}><summary>{tr(t, 'edit_route', 'Edit route grid & destination')}</summary><p className="cer-muted">{solutionSummary(room, n)}</p><div className="cer-controls">{[['originX', 'Origin column'], ['originY', 'Origin row'], ['dx', 'East shift (dx)'], ['dy', 'North shift (dy)']].map(([field, label]) => <label key={field}>{label}<input type="number" value={n.grid[field]} disabled={!!stage || !!libraryChoice} onChange={ev => edit(n.id, 'grid', { ...n.grid, [field]: Number(ev.target.value) })}/></label>)}</div></details>}
          {n.explanation && showSolutions && <><div><strong>{tr(t, 'solution_label', 'Solution: ')}</strong>{md.block(n.explanation)}</div><label>{tr(t, 'edit_explanation', 'Why it worked (explanation)')}<textarea maxLength={1200} value={n.explanation} disabled={!!stage || !!libraryChoice} onChange={ev => edit(n.id, 'explanation', ev.target.value)}/></label>{n.learningObjective != null && <label>{tr(t, 'edit_objective', 'Learning objective')}<input maxLength={300} value={n.learningObjective} disabled={!!stage || !!libraryChoice} onChange={ev => edit(n.id, 'learningObjective', ev.target.value)}/></label>}{n.sourceQuote != null && <blockquote>{md.inline(cleanQuote(n.sourceQuote) || n.sourceQuote)}</blockquote>}</>}
          <details><summary>{tr(t, 'edit_hints', 'Edit the three graduated hints')}</summary>{n.hints.map((hint, index) => <label key={index}>{tr(t, 'edit_hint_number', 'Hint {number}', { number: index + 1 })}<textarea data-edit-hint={n.id + '-' + index} maxLength={450} value={hint} disabled={!!stage || !!libraryChoice} onChange={event => edit(n.id, 'hint' + index, event.target.value)}/></label>)}</details>
        </details>)}</section>}
      {!learnerMode && <section className="cer-panel" style={{ marginTop: 18 }} data-launch-readiness aria-labelledby="cer-readiness-title"><h3 id="cer-readiness-title">{tr(t, 'readiness_title', 'Before students play')}</h3><ul className="cer-facts">
        <li>{readiness.tried ? tr(t, 'readiness_tried', 'Tried in preview: {count} of {total} objects solved.', { count: readiness.tried, total: readiness.total }) : tr(t, 'readiness_not_tried', 'Not tried yet. Choose Try the room to play it as a student would.')}</li>
        <li>{readiness.check === 'matched' ? tr(t, 'readiness_check_matched', 'AI check: every device solution matched.') : readiness.check === 'concerns' ? tr(t, 'readiness_check_concerns', 'AI check: some devices need a closer look.') : readiness.check === 'incomplete' ? tr(t, 'readiness_check_incomplete', 'AI check: incomplete.') : tr(t, 'readiness_check_none', 'AI check: not run (optional).')}</li>
      </ul>{allowLive && activeSessionCode && <label style={{ maxWidth: 360 }}>{tr(t, 'live_hint_policy', 'Live classroom hint policy')}<select data-live-hint-policy value={liveHintPolicy} disabled={!!stage || !!libraryChoice} onChange={e => setLiveHintPolicy(e.target.value)}><option value="after-try">{tr(t, 'hint_policy_after_try', 'Require 1 try before hints (recommended)')}</option><option value="open">{tr(t, 'hint_policy_open', 'Students can unlock hints anytime')}</option><option value="teacher-only">{tr(t, 'hint_policy_teacher_only', 'Teacher shares hints only')}</option></select></label>}</section>}
      {confirmLaunch && <div className="cer-alert" role="group" data-launch-confirm aria-label={tr(t, 'launch_unchecked_title', 'Launch an untried room?')} onKeyDown={event => { if (event.key === 'Escape' && !(event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey)) { event.preventDefault(); event.stopPropagation(); setConfirmLaunch(false); } }}><p>{tr(t, 'launch_unchecked', 'Nobody has tried this room and the AI check has not passed. Students may meet a clue that does not work. Launch anyway?')}</p><div className="cer-row"><button type="button" ref={launchConfirmRef} onClick={() => { setConfirmLaunch(false); setView('play'); }}>{tr(t, 'try_first', 'Try the room first')}</button><button type="button" data-launch-anyway disabled={!!stage} onClick={() => launch(true)}>{tr(t, 'launch_anyway', 'Launch anyway')}</button></div></div>}
      <footer className="cer-row" style={{ marginTop: 20 }}><button type="button" disabled={!!stage || !!libraryChoice} onClick={save}>{tr(t, 'save', 'Save room in this browser')}</button><button type="button" data-play-solo disabled={!!stage || !!libraryChoice} onClick={startSolo}>{tr(t, 'play_solo', 'Play solo')}</button>{allowLive && activeSessionCode && <button type="button" className="cer-primary" data-launch-connected disabled={!!stage || !!libraryChoice || !!sessionData?.escapeRoomState?.isActive || !!sessionData?.quizState?.isActive} onClick={launch}>{tr(t, 'launch', 'Launch for everyone')}</button>}</footer>
      {(sessionData?.escapeRoomState?.isActive || sessionData?.quizState?.isActive) && <p>{tr(t, 'end_activity', 'End the current live activity before launching this room. Your preview is kept.')}</p>}
    </>}
    </>}
  </section></div>;
}
runtime.cooldowns = new Map();
const teacherPrivateRooms = new Map();
function saveTeacherPrivateRoom(attemptId, room) {
  if (!attemptId || !room || room._public) return;
  teacherPrivateRooms.set(attemptId, room);
  try {
    if (typeof sessionStorage !== 'undefined') sessionStorage.setItem('allo-cer-host-room:' + attemptId, JSON.stringify(room));
  } catch (_) {}
}
function loadTeacherPrivateRoom(attemptId) {
  if (!attemptId) return null;
  if (teacherPrivateRooms.has(attemptId)) return teacherPrivateRooms.get(attemptId);
  try {
    if (typeof sessionStorage !== 'undefined') {
      const raw = sessionStorage.getItem('allo-cer-host-room:' + attemptId);
      if (raw) {
        const parsed = JSON.parse(raw, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
        if (parsed && typeof parsed === 'object' && !parsed._public) {
          teacherPrivateRooms.set(attemptId, parsed);
          return parsed;
        }
      }
    }
  } catch (_) {}
  return null;
}
export function ConnectedHost({ sessionData, activeSessionCode, appId }) {
  const state = sessionData?.escapeRoomState, scope = appId + ':' + activeSessionCode + ':' + state?.attemptId;
  const [retry, setRetry] = useState(0), timerRef = useRef(null), mounted = useRef(true);
  const fullRoom = useMemo(() => {
    const priv = loadTeacherPrivateRoom(state?.attemptId);
    if (priv) return priv;
    return (state?.connectedRoom && !state.connectedRoom._public) ? state.connectedRoom : null;
  }, [state?.attemptId, state?.connectedRoom]);
  const roomValid = useMemo(() => Boolean(fullRoom && engine.validateRoom(fullRoom).length === 0), [fullRoom]);
  useEffect(() => { mounted.current = true; const listener = () => setRetry(n => n + 1); runtime.listeners.add(listener); return () => { mounted.current = false; clearTimeout(timerRef.current); runtime.listeners.delete(listener); }; }, []);
  useEffect(() => {
    clearTimeout(timerRef.current);
    if (state?.mode !== 'connected-room' || !state.isActive || !fullRoom || runtime.locks.has(scope) || !roomValid) return;
    const wait = (runtime.cooldowns.get(scope) || 0) - Date.now();
    if (wait > 0) { timerRef.current = setTimeout(() => setRetry(n => n + 1), wait); return; }
    let progress = progressOf(state);
    const pending = pendingHostActions(state, sessionData?.roster, progress);
    const receiptCount = Object.keys(progress.receipts || {}).length;
    const prunable = engine.receiptKeysToPrune(progress, state.teamProgress?.All?.connectedActions, state.attemptId);
    if (!pending.length && !(receiptCount >= 2048 && prunable.length > 0)) return;
    if (receiptCount >= 2048 && prunable.length === 0) { if (!runtime.errors.has(scope)) { runtime.errors.set(scope, 'This room has reached its action limit. Restart it to continue.'); runtime.emit(); } return; }
    let patch = {};
    if (receiptCount < 2048) {
      for (const [uid, request] of pending.slice(0, 20)) {
        const next = engine.planRequest(fullRoom, progress, request, uid, { attemptId: state.attemptId, active: state.isActive, paused: state.isPaused, hintPolicy: state.hintPolicy });
        if (Object.keys(patch).length > 0 && Object.keys(patch).length + Object.keys(next).length > 50) break;
        progress = engine.mergeProgress(progress, next); patch = { ...patch, ...next };
      }
    }
    if (!Object.keys(patch).length && prunable.length === 0) return;
    runtime.locks.add(scope); runtime.emit();
    (async () => {
      try {
        const { fb, ref } = connection(appId, activeSessionCode);
        const update = scopedPatch(state, patch);
        if (state.connectedRoom?._public && Object.keys(patch).some(k => k.startsWith('solved.') || k.startsWith('hints.'))) {
          const nextPublic = engine.publicRoomSpec(fullRoom, progress);
          if (nextPublic) update['escapeRoomState.connectedRoom'] = nextPublic;
        }
        // A student sends a new request only after consuming its prior receipt.
        // Keep every currently queued request, including those from offline peers.
        // Deleting older acknowledgements bounds Mailbox size without replacing
        // shared progress or deleting a teammate's outstanding confirmation.
        const pruneLimit = Math.max(0, 55 - Object.keys(update).length);
        if (typeof fb.deleteField === 'function' && pruneLimit > 0) for (const id of prunable.slice(0, pruneLimit)) {
          update['escapeRoomState.teamProgress.All.connected.' + state.attemptId + '.receipts.' + id] = fb.deleteField();
        }
        if (Object.keys(update).length) {
          await fb.updateDoc(ref, update); runtime.errors.delete(scope); runtime.cooldowns.set(scope, Date.now() + 200);
        }
      }
      catch (_) { runtime.errors.set(scope, 'Student actions are waiting for confirmation. Reconnecting…'); runtime.cooldowns.set(scope, Date.now() + 5000); }
      finally { runtime.locks.delete(scope); runtime.emit(); }
    })();
  }, [scope, state, fullRoom, sessionData?.roster, retry, roomValid]);
  return null;
}
export function ConnectedStudent({ sessionData, user, activeSessionCode, targetAppId, onSafetyFlag, t }) {
  const state = sessionData?.escapeRoomState, room = state?.connectedRoom, progress = progressOf(state);
  const scope = targetAppId + ':' + activeSessionCode + ':' + state?.attemptId + ':' + user?.uid;
  const [pending, setPending] = useState(null), [sending, setSending] = useState(false), [error, setError] = useState(''), [notice, setNotice] = useState(''), [noticeTone, setNoticeTone] = useState('info'), [joining, setJoining] = useState(false), [slow, setSlow] = useState(false), [recovered, setRecovered] = useState(false);
  const [endedReflection, setEndedReflection] = useState(null);
  const scopeRef = useRef(scope), pendingRef = useRef(null), mounted = useRef(true), joinRef = useRef(false), sendRef = useRef(null), overlayRef = useRef(null), wasActiveDebriefRef = useRef(null), reflectionDraftRef = useRef(''), recoveryUrlsRef = useRef([]); scopeRef.current = scope;
  const storageKey = 'allo-connected-pending:' + scope, currentReceipt = matchingReceipt(progress, pending, user?.uid);
  const overlayOpen = Boolean((room && state?.mode === 'connected-room' && state.isActive) || endedReflection);
  const invalid = useMemo(() => !room ? ['missing'] : room._public ? engine.validatePublicRoom(room) : engine.validateRoom(room), [room]);
  const inRoster = Boolean(user?.uid && sessionData?.roster?.[user.uid]);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; recoveryUrlsRef.current.forEach(([url, timer]) => { clearTimeout(timer); try { URL.revokeObjectURL(url); } catch (_) {} }); }; }, []);
  useEffect(() => {
    if (!overlayOpen) return undefined;
    const lockState = typeof window !== 'undefined' ? (window.__alloScrollLockState = window.__alloScrollLockState || { count: 0, overflow: '' }) : null;
    if (lockState && typeof document !== 'undefined' && document.body) {
      if (lockState.count === 0) lockState.overflow = document.body.style.overflow;
      lockState.count += 1;
      document.body.style.overflow = 'hidden';
    }
    const hiddenNodes = [];
    const liveSel = '[aria-live], [role="status"], [role="alert"], [role="log"], [data-toast-region]';
    const overlay = overlayRef.current;
    if (typeof document !== 'undefined' && overlay) {
      const rootEl = document.getElementById('root');
      const siblings = rootEl ? Array.from(rootEl.children) : Array.from(document.body?.children || []);
      siblings.forEach((node) => {
        if (!node || node === overlay || node.contains(overlay)) return;
        if (/^(SCRIPT|STYLE|LINK|TEMPLATE)$/i.test(node.tagName)) return;
        if (node.matches?.(liveSel) || node.querySelector?.(liveSel)) return;
        const hadInert = node.hasAttribute('inert');
        const prevHidden = node.getAttribute('aria-hidden');
        if (!hadInert) node.setAttribute('inert', '');
        try { node.inert = true; } catch (_) {}
        node.setAttribute('aria-hidden', 'true');
        hiddenNodes.push({ node, hadInert, prevHidden });
      });
      if (!overlay.contains(document.activeElement)) overlay.focus?.();
    }
    return () => {
      hiddenNodes.forEach(({ node, hadInert, prevHidden }) => {
        try {
          if (!hadInert) { node.removeAttribute('inert'); node.inert = false; }
          if (prevHidden === null) node.removeAttribute('aria-hidden');
          else node.setAttribute('aria-hidden', prevHidden);
        } catch (_) {}
      });
      if (lockState && typeof document !== 'undefined' && document.body) {
        lockState.count = Math.max(0, lockState.count - 1);
        if (lockState.count === 0) document.body.style.overflow = lockState.overflow;
      }
    };
  }, [overlayOpen]);
  useEffect(() => {
    pendingRef.current = null; sendRef.current = null; joinRef.current = false; setPending(null); setSending(false); setError(''); setNotice(''); setNoticeTone('info'); setSlow(false); setJoining(false); setRecovered(false);
    try {
      const raw = sessionStorage.getItem(storageKey), saved = restorePending(room, state?.attemptId, raw);
      if (saved) { pendingRef.current = saved; setPending(saved); setRecovered(true); }
      else if (raw) { sessionStorage.removeItem(storageKey); setNotice(tr(t, 'stale_pending_cleared', 'An outdated pending action was cleared. Review the object before submitting again.')); }
    } catch (_) {}
  }, [scope]);
  const join = async () => {
    if (!user?.uid || joinRef.current) return;
    const started = scope; joinRef.current = true; setJoining(true); setError('');
    try { const { fb, ref } = connection(targetAppId, activeSessionCode); await fb.updateDoc(ref, { ['escapeRoomState.teams.' + user.uid]: 'All' }); }
    catch (_) { if (mounted.current && scopeRef.current === started) setError(tr(t, 'join_failed', 'Could not join the shared room. Check your connection and try again.')); }
    finally { if (mounted.current && scopeRef.current === started) { joinRef.current = false; setJoining(false); } }
  };
  useEffect(() => { if (state?.isActive && state?.mode === 'connected-room' && state.teams?.[user?.uid] !== 'All') join(); }, [scope, state?.isActive, inRoster]);
  useEffect(() => {
    if (!pending) return;
    if (currentReceipt && currentReceipt.uid === user?.uid) {
      const targetNode = room?.nodes?.find(n => n.id === pending.nodeId);
      const diag = currentReceipt.code === 'try-again' ? diagnosticFeedback(room, targetNode, pending.value) : '';
      setNoticeTone(statusTone(currentReceipt.code));
      setNotice(tr(t, 'object_action_result', '{name}: {message}', { name: cerMd().plain(targetNode?.name || ''), message: roomStatus(t, currentReceipt.code, false, diag) }));
      setError(''); setPending(null); pendingRef.current = null; setSending(false); setSlow(false); setRecovered(false);
      try { sessionStorage.removeItem(storageKey); } catch (_) {}
      return;
    }
    if ((error || recovered) && !sending && progress?.solved?.[pending.nodeId] === true) {
      const targetNode = room?.nodes?.find(n => n.id === pending.nodeId);
      setNoticeTone('success');
      setNotice(tr(t, 'object_action_result', '{name}: {message}', { name: cerMd().plain(targetNode?.name || ''), message: roomStatus(t, 'already') }));
      setError(''); setPending(null); pendingRef.current = null; setSlow(false); setRecovered(false);
      try { sessionStorage.removeItem(storageKey); } catch (_) {}
    }
  }, [pending?.requestId, currentReceipt, progress?.solved?.[pending?.nodeId], error, recovered, sending, scope]);
  useEffect(() => { if (!pending) return; setSlow(false); const timer = setTimeout(() => setSlow(true), 12000); return () => clearTimeout(timer); }, [pending?.requestId]);
  const cancelPending = () => {
    if (sending) return;
    pendingRef.current = null; setPending(null); setError(''); setSlow(false); setRecovered(false);
    setNoticeTone('info');
    setNotice(tr(t, 'pending_cancelled', 'Unsent action cleared. You can review your settings and try again.'));
    try { sessionStorage.removeItem(storageKey); } catch (_) {}
  };
  const transmit = async request => {
    if (!mounted.current || scopeRef.current !== scope || pendingRef.current?.requestId !== request.requestId || sendRef.current?.scope === scope && sendRef.current?.requestId === request.requestId) return;
    const started = scope, transmission = { scope, requestId: request.requestId }; sendRef.current = transmission; setRecovered(false); setSending(true); setError('');
    try { const { fb, ref } = connection(targetAppId, activeSessionCode); await fb.updateDoc(ref, { ['escapeRoomState.teamProgress.All.connectedActions.' + user.uid]: request }); }
    catch (_) { if (mounted.current && scopeRef.current === started && pendingRef.current?.requestId === request.requestId) { setError(tr(t, 'send_failed', 'Your action could not be sent. Your attempt is kept; retry when connected.')); setSlow(true); } }
    finally { if (sendRef.current === transmission) { sendRef.current = null; if (mounted.current && scopeRef.current === started && pendingRef.current?.requestId === request.requestId) setSending(false); } }
  };
  const action = (nodeId, kind, value) => {
    if (Object.keys(progress.receipts || {}).length >= 2048 || pendingRef.current || !state?.isActive || state.isPaused || state.teams?.[user?.uid] !== 'All') return;
    const request = { attemptId: state.attemptId, requestId: engine.identity('action'), nodeId, kind, value };
    pendingRef.current = request; setPending(request); setNotice(''); setNoticeTone('info'); try { sessionStorage.setItem(storageKey, JSON.stringify(request)); } catch (_) {} transmit(request);
  };
  useEffect(() => {
    if (room && state?.mode === 'connected-room' && state?.isActive) {
      setEndedReflection(null);
      if (engine.complete(room, progress)) {
        wasActiveDebriefRef.current = { room, progress, scope };
      } else {
        wasActiveDebriefRef.current = null;
      }
      return;
    }
    if (state?.isActive === false) {
      const prior = wasActiveDebriefRef.current;
      const draftText = String(reflectionDraftRef.current || '').trim();
      if (prior && prior.scope === scope && draftText) {
        setEndedReflection({ room: prior.room, progress: prior.progress, text: draftText });
      }
      wasActiveDebriefRef.current = null;
      try { sessionStorage.removeItem('allo-connected-workspace:' + scope); sessionStorage.removeItem(storageKey); } catch (_) {}
    }
  }, [scope, state?.isActive, state?.mode, room, progress]);
  const downloadEndedReflection = (asHtml) => {
    if (!endedReflection) return;
    try {
      const { room: savedRoom, progress: savedProgress, text: savedText } = endedReflection;
      const content = asHtml
        ? buildEscapeDebriefPortfolioHtml({ room: savedRoom, progress: savedProgress, reflectionText: savedText })
        : (cerMd().plain(savedRoom?.title || 'Escape Room') + '\n\n' + savedText);
      const mime = asHtml ? 'text/html;charset=utf-8' : 'text/plain;charset=utf-8';
      const rawTitle = String(cerMd().plain(savedRoom?.title || '') || '').trim();
      const fnv1a = (v) => { let h = 2166136261 >>> 0; for (let i = 0; i < v.length; i++) { h ^= v.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return ('00000000' + h.toString(16)).slice(-8); };
      let slug = '';
      try { slug = rawTitle.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 36).replace(/-+$/, ''); }
      catch (_) { slug = rawTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 36).replace(/-+$/, ''); }
      if (!slug && rawTitle) slug = 'escape-room-' + fnv1a(rawTitle);
      slug = slug || 'escape-room';
      const blob = new Blob([content], { type: mime }), url = URL.createObjectURL(blob), link = document.createElement('a');
      link.href = url;
      link.download = asHtml ? `escape-debrief-portfolio-${slug}.html` : 'escape-room-reflection.txt';
      document.body.appendChild(link);
      try { link.click(); } finally { link.remove(); const timer = setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} recoveryUrlsRef.current = recoveryUrlsRef.current.filter(([u]) => u !== url); }, 1500); recoveryUrlsRef.current.push([url, timer]); }
    } catch (_) {}
  };
  if ((!room || state?.mode !== 'connected-room' || !state.isActive) && endedReflection) {
    return <EndedReflectionRecoveryDialog endedReflection={endedReflection} onDownload={downloadEndedReflection} onClose={() => setEndedReflection(null)} t={t} />;
  }
  if (!room || state?.mode !== 'connected-room' || !state.isActive) return null;
  if (invalid.length) return <div ref={overlayRef} tabIndex={-1} className="cer cer-overlay"><Styles/><div className="cer-shell"><p role="alert">{tr(t, 'invalid_room', 'This room could not be opened. Ask the teacher to regenerate it.')}</p></div></div>;
  const joined = state.teams?.[user?.uid] === 'All', atLimit = Object.keys(progress.receipts || {}).length >= 2048;
  return <div ref={overlayRef} tabIndex={-1} className="cer cer-overlay" role="region" aria-label={tr(t, 'live_room', 'Collaborative escape room')}><Styles/><div className="cer-shell">
    {atLimit && <p className="cer-alert cer-warn" role="status">{tr(t, 'action_limit', 'This room has reached its action limit. Ask the teacher to restart it. Your team can still review its discoveries.')}</p>}
    {!joined && <p className="cer-alert">{tr(t, 'joining', 'Joining your team…')} <button type="button" disabled={joining} onClick={join}>{tr(t, 'retry_join', 'Retry joining')}</button></p>}
    {state.isPaused && <p className="cer-alert cer-warn" role="status">{tr(t, 'paused', 'Room paused. You can still inspect objects and read the journal. Your draft is kept.')}</p>}
    {error && <p className="cer-alert cer-error" role="alert">{error}</p>}

    <RoomView key={scope} workspaceKey={'allo-connected-workspace:' + scope} activityData={{ actions: state.teamProgress?.All?.connectedActions, attemptId: state.attemptId, uid: user?.uid }} room={room} progress={progress} onAction={action} pendingAction={pending ? { request: pending, sending, slow, error, needsRecovery: recovered && !samePendingRequest(state.teamProgress?.All?.connectedActions?.[user?.uid], pending), retryBlocked: sending || state.isPaused || atLimit, onRetry: () => transmit(pending), onCancel: cancelPending } : null} disabled={!joined || state.isPaused || atLimit} notice={notice} noticeTone={noticeTone} hintPolicy={state.hintPolicy || 'open'} onReflectionDraftChange={val => { reflectionDraftRef.current = val; }} onSafetyFlag={onSafetyFlag} t={t}/>
  </div></div>;
}
function EndedReflectionRecoveryDialog({ endedReflection, onDownload, onClose, t }) {
  const dialogRef = useRef(null), closeRef = useRef(onClose);
  closeRef.current = onClose;
  useRoomDialog(dialogRef, closeRef);
  return <div ref={dialogRef} tabIndex={-1} className="cer cer-overlay" role="dialog" aria-modal="true" aria-label={tr(t, 'reflection_saved_after_end', 'Your saved escape room explanation')} data-cer-ended-reflection-recovery="true"><Styles/><div className="cer-shell"><section className="cer-panel"><h2>{tr(t, 'reflection_saved_after_end', 'Your escape room explanation was preserved')}</h2><p className="cer-muted">{tr(t, 'reflection_saved_after_end_help', 'Your teacher ended the live room, so we saved your written reflection on this device. You can download a copy before returning to the lesson.')}</p><div className="cer-evidence-context" dir="auto" style={{ whiteSpace: 'pre-wrap' }}>{endedReflection.text}</div><div className="cer-row" data-cer-recovery-actions="true" onKeyDown={rovingButtonsKeyDown}><button type="button" className="cer-primary" onClick={() => onDownload(false)}>{tr(t, 'personal_reflection_download', 'Download my explanation')}</button><button type="button" onClick={() => onDownload(true)}>{tr(t, 'personal_reflection_download_portfolio', 'Download debrief portfolio (HTML)')}</button><button type="button" onClick={onClose}>{tr(t, 'close', 'Close')}</button></div></section></div></div>;
}
export function ConnectedTeacher(props) {
  const { sessionData, activeSessionCode, appId, t } = props, md = cerMd();
  const state = sessionData?.escapeRoomState;
  const room = useMemo(() => loadTeacherPrivateRoom(state?.attemptId) || state?.connectedRoom, [state?.attemptId, state?.connectedRoom]);
  const progress = progressOf(state);
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [confirm, setConfirm] = useState(''), [requestedSupport, setRequestedSupport] = useState(null), [elapsedMin, setElapsedMin] = useState(0);
  const busyRef = useRef(false), scopeRef = useRef(''), mountedRef = useRef(true), confirmCancelRef = useRef(null), confirmTriggerRef = useRef(null);
  const invalid = useMemo(() => !room ? ['missing'] : room._public ? engine.validatePublicRoom(room) : engine.validateRoom(room), [room]);
  useEffect(() => { mountedRef.current = true; return () => { mountedRef.current = false; }; }, []);
  useEffect(() => { if (confirm) confirmCancelRef.current?.focus(); else if (confirmTriggerRef.current) { confirmTriggerRef.current.focus(); confirmTriggerRef.current = null; } }, [confirm]);
  useEffect(() => {
    if (!state?.startedAt || !state?.isActive) { setElapsedMin(0); return undefined; }
    const updateElapsed = () => setElapsedMin(Math.max(0, Math.floor((Date.now() - state.startedAt) / 60000)));
    updateElapsed();
    const timer = setInterval(updateElapsed, 30000);
    return () => clearInterval(timer);
  }, [state?.startedAt, state?.isActive]);
  const scope = appId + ':' + activeSessionCode + ':' + state?.attemptId; scopeRef.current = scope;
  const hostError = useRuntimeError(scope);
  useEffect(() => { setError(''); setConfirm(''); setBusy(false); busyRef.current = false; }, [scope]);
  const write = async patch => {
    if (scopeRef.current !== scope || busyRef.current || runtime.locks.has(scope)) return false;
    busyRef.current = true; runtime.locks.add(scope); runtime.emit(); setBusy(true); setError(''); const started = scope;
    try { const { fb, ref } = connection(appId, activeSessionCode); await fb.updateDoc(ref, patch); return true; }
    catch (_) { if (mountedRef.current && scopeRef.current === started) setError(tr(t, 'control_failed', 'The control could not be saved. Please try again.')); return false; }
    finally { runtime.locks.delete(started); runtime.emit(); if (scopeRef.current === started) { busyRef.current = false; if (mountedRef.current) setBusy(false); } }
  };
  if (!room || state?.mode !== 'connected-room' || !state.isActive) return null;
  if (invalid.length) return <div className="cer cer-teacher"><Styles/><p role="alert">{tr(t, 'invalid_room', 'This room could not be opened. Ask the teacher to regenerate it.')}</p><button type="button" disabled={busy} onClick={() => write({ 'escapeRoomState.isActive': false })}>{tr(t, 'end', 'End room')}</button></div>;
  const found = engine.inventory(room, progress);
  const teacherPct = room.nodes.length ? Math.round((100 * found.length) / room.nodes.length) : 0;
  const isComplete = engine.complete(room, progress);
  const teacherState = state.isPaused ? 'paused' : isComplete ? 'complete' : 'live';
  const waiting = pendingHostActions(state, sessionData?.roster, progress).length;
  const changeLifecycle = async action => {
    if (action === 'restart') {
      const next = engine.createSession(room, state.hostId, sessionData.roster, { hintPolicy: state.hintPolicy || 'open', publicOnly: !room._public });
      if (!room._public) saveTeacherPrivateRoom(next.attemptId, room);
      if (await write({ escapeRoomState: next }) && mountedRef.current) setConfirm('');
    }
    if (action === 'end' && await write({ 'escapeRoomState.isActive': false, 'escapeRoomState.isPaused': false }) && mountedRef.current) setConfirm('');
  };
  return <section className="cer cer-teacher" aria-label={tr(t, 'teacher_controls', 'Escape room teacher controls')}><Styles/><ConnectedHost {...props}/>
    <header className="cer-row cer-between"><div><h2>{md.inline(room.title)}</h2><p>{tr(t, 'teacher_intro', 'Everyone investigates the same room. Discoveries and hints are shared.')}</p></div><div className="cer-row"><span className="cer-status-pill" data-elapsed-minutes>{tr(t, 'elapsed_time', 'Elapsed: {min}m', { min: elapsedMin })}</span><strong className="cer-status-pill" data-room-state={teacherState}>{state.isPaused ? tr(t, 'paused_short', 'Paused') : isComplete ? tr(t, 'complete', 'Complete') : tr(t, 'live', 'Live')}</strong></div></header>
    <p role="status">{tr(t, 'teacher_progress', '{count}/{total} discoveries · {waiting} actions awaiting confirmation', { count: found.length, total: room.nodes.length, waiting })} ({teacherPct}%)</p>
    <div className="cer-progress" role="progressbar" aria-label={tr(t, 'team_progress', 'Team progress')} aria-valuemin={0} aria-valuemax={room.nodes.length} aria-valuenow={found.length} aria-valuetext={tr(t, 'team_progress_valuetext', '{count} of {total} discoveries ({pct}%)', { count: found.length, total: room.nodes.length, pct: teacherPct })}><div style={{ width: teacherPct + '%' }}/></div>
    {(error || hostError) && <p role="alert" className="cer-alert cer-error">{error || hostError}</p>}
    <div className="cer-row" data-cer-teacher-actions="true" onKeyDown={rovingButtonsKeyDown}><button type="button" disabled={busy || runtime.locks.has(scope)} onClick={() => write({ 'escapeRoomState.isPaused': !state.isPaused })}>{state.isPaused ? tr(t, 'resume', 'Resume room') : tr(t, 'pause', 'Pause room')}</button><button type="button" disabled={busy} onClick={event => { confirmTriggerRef.current = event.currentTarget; setConfirm('restart'); }}>{tr(t, 'restart', 'Restart this room')}</button><button type="button" disabled={busy} onClick={event => { confirmTriggerRef.current = event.currentTarget; setConfirm('end'); }}>{tr(t, 'end', 'End room')}</button><label style={{ margin: 0, minWidth: 210 }}><span className="sr-only">{tr(t, 'live_hint_policy', 'Live classroom hint policy')}</span><select data-teacher-hint-policy aria-label={tr(t, 'live_hint_policy', 'Live classroom hint policy')} value={state.hintPolicy || 'open'} disabled={busy || runtime.locks.has(scope)} onChange={e => write({ 'escapeRoomState.hintPolicy': e.target.value })}><option value="after-try">{tr(t, 'hint_policy_after_try', 'Hints: After 1 try')}</option><option value="open">{tr(t, 'hint_policy_open', 'Hints: Students anytime')}</option><option value="teacher-only">{tr(t, 'hint_policy_teacher_only', 'Hints: Teacher only')}</option></select></label></div>
    {confirm && <div className="cer-alert" onKeyDown={event => { if (event.key === 'Escape' && !busy && !(event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey)) { event.preventDefault(); event.stopPropagation(); setConfirm(''); } }}><p>{confirm === 'restart' ? tr(t, 'restart_confirm', 'Restart this room for everyone? Shared progress and hints will reset. The generated room stays the same.') : isComplete ? tr(t, 'end_confirm_complete', 'End this room for everyone and return to the lesson? Students still viewing the debrief or writing a reflection will leave this screen.') : tr(t, 'end_confirm', 'End this room for everyone and return to the lesson?')}</p><div className="cer-row"><button type="button" disabled={busy || runtime.locks.has(scope)} onClick={() => changeLifecycle(confirm)}>{confirm === 'restart' ? tr(t, 'confirm_restart', 'Restart for everyone') : tr(t, 'confirm_end', 'End for everyone')}</button><button ref={confirmCancelRef} type="button" disabled={busy} onClick={() => setConfirm('')}>{tr(t, 'cancel', 'Cancel')}</button></div></div>}
    <TeamActivityBoard room={room} progress={progress} actions={state.teamProgress?.All?.connectedActions} attemptId={state.attemptId} roster={sessionData.roster} onSelect={nodeId => setRequestedSupport({ nodeId, seq: Date.now() })} t={t}/>
    <div className="cer-layout"><section><h3>{tr(t, 'team_path', 'Team discovery path')}</h3>{room.areas.map(a => { const areaNodes = room.nodes.filter(n => n.areaId === a.id); const areaSolved = areaNodes.filter(n => progress.solved?.[n.id] === true).length; return <div key={a.id}><h3>{md.inline(a.name)} <small>({areaSolved}/{areaNodes.length})</small></h3><ul className="cer-facts">{areaNodes.map(n => <li key={n.id}><strong>{md.inline(n.name)}</strong> · {progress.solved?.[n.id] ? tr(t, 'complete', 'Complete') : engine.available(room, progress, n) ? tr(t, 'available', 'Ready to investigate') : tr(t, 'needs_discoveries', 'Needs discoveries')} {(Number(progress.attempts?.[n.id]) || 0) > 0 && <small> · {tr(t, 'retries_count', '{count} retries', { count: progress.attempts[n.id] })}</small>}{engine.hintLevel(progress, n.id) > 0 && <small> · {tr(t, 'hint_count', '{count}/3 hints shared', { count: engine.hintLevel(progress, n.id) })}</small>}{progress.assisted?.[n.id] && <small> · {tr(t, 'teacher_assisted', 'Completed with teacher support')}</small>}</li>)}</ul></div>; })}</section>
    <TeacherSupport key={scope} room={room} progress={progress} busy={busy || !!confirm || runtime.locks.has(scope)} onWrite={patch => {
      const update = scopedPatch(state, patch);
      if (state.connectedRoom?._public && !room._public && Object.keys(patch || {}).some(k => k.startsWith('solved.') || k.startsWith('hints.'))) {
        const nextPublic = engine.publicRoomSpec(room, engine.mergeProgress(progress, patch));
        if (nextPublic) update['escapeRoomState.connectedRoom'] = nextPublic;
      }
      return write(update);
    }} requestedNode={requestedSupport} t={t}/></div>
    <details data-cer-teacher-solutions="true" onKeyDown={event => { if (event.key !== 'Escape' || event.defaultPrevented || !event.currentTarget.open || event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return; event.preventDefault(); event.stopPropagation(); event.currentTarget.open = false; event.currentTarget.querySelector(':scope > summary')?.focus({ preventScroll: true }); }}><summary>{tr(t, 'solutions', 'Teacher clues and solutions')}</summary>{room.nodes.map(n => <section key={n.id}><h3>{md.inline(n.name)}</h3><p>{md.inline(n.instruction)}</p><p data-teacher-solution-key={n.id}><strong>{tr(t, 'answer_key_label', 'Answer key: ')}</strong>{md.inline(solutionSummary(room, n))}</p><div>{md.block(n.explanation || n.reward.text)}</div><ol>{n.hints.map((h, i) => <li key={i}>{md.inline(h)}</li>)}</ol></section>)}</details>
    <RoomDebrief room={room} progress={progress} teacher t={t}/>
  </section>;
}
window.AlloModules = window.AlloModules || {};
window.AlloModules.ConnectedEscapeRoomEngine = engine;
window.AlloModules.ConnectedEscapeRoomSetup = ConnectedSetup;
window.AlloModules.ConnectedEscapeRoomSolo = ConnectedSolo;
window.AlloModules.ConnectedEscapeRoomStudent = ConnectedStudent;
window.AlloModules.ConnectedEscapeRoomTeacher = ConnectedTeacher;
window.AlloModules.ConnectedEscapeRoomHost = ConnectedHost;
window.AlloModules.ConnectedEscapeRoomQuality = {
  auditRoomQuality,
  balanceRoomOptionPositions,
  diagnosticFeedback,
  solutionSummary,
  buildRetrievalCheck,
  auditEscapeReflectionEvidence,
  buildEscapeDebriefPortfolioHtml
};
window.AlloModules.ConnectedEscapeRoomModule = true;
