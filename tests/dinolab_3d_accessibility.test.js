import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import axe from 'axe-core';
import { setupDinoLab, renderTab, baseData } from './helpers/dino_lab_harness.js';

const require = createRequire(import.meta.url);
const MODULES_DIR = resolve(process.cwd(), 'desktop/web-app/node_modules');
const ReactDOMClient = require(resolve(MODULES_DIR, 'react-dom/client'));

// Full WCAG axe scans over the larger DinoLab panels are CPU-heavy. They pass
// in well under this budget in isolation, but need headroom under full-suite
// parallel load so a slow worker does not turn a clean audit into a timeout.
const AXE_AUDIT_TIMEOUT_MS = 180000;

describe('Dino Lab 3D Field Station accessibility contract', () => {
  it('supports focused keyboard rotation with live status and cleanup', () => {
    const source = readFileSync(resolve(process.cwd(), 'stem_lab/stem_tool_dinolab.js'), 'utf8').replace(/\r\n/g, '\n');
    expect(source).toContain("tabIndex: 0, role: 'application'");
    // Went through the translator on 2026-09-21: a bare literal has no key, so no
    // translator is ever shown it and it ships English in all 63 packs. Assert both
    // halves — the key, and the English a screen reader falls back to. (The DOM
    // queries further down still match on the English, via that fallback.)
    expect(source).toContain("'aria-roledescription': __alloT('stem.dinolab.interactive_3d_dinosaur_reconstruction','Interactive 3D dinosaur reconstruction')");
    expect(source).toContain("'aria-keyshortcuts': 'ArrowLeft ArrowRight ArrowUp ArrowDown PageUp PageDown A D Home 1 2 3 4 5 C F Space M'");
    // Unified Living 3D orbit controls support Arrow keys, A/D, PageUp/PageDown, +/-, Home/0, wheel, and listener cleanup.
    expect(source).toContain("k === 'ArrowLeft' || k === 'a' || k === 'A'");
    expect(source).toContain("k === 'ArrowRight' || k === 'd' || k === 'D'");
    expect(source).toContain("k === 'ArrowUp'");
    expect(source).toContain("k === 'ArrowDown'");
    expect(source).toContain("k === '+' || k === '=' || k === 'PageUp'");
    expect(source).toContain("k === '-' || k === '_' || k === 'PageDown'");
    expect(source).toContain("k === '0' || k === 'Home'");
    expect(source).toContain("canvas.addEventListener(n, f, o); off.push(function () { canvas.removeEventListener(n, f, o); });");
    expect(source).toContain("on('wheel',");
    expect(source).toContain("on('keydown',");
    expect(source).toContain("outline: canvasFocused ? '3px solid #5eead4' : 'none'");
    expect(source).toContain("ref: statusRef, className: 'dinolab-3d-status', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true'");
    expect(source).toContain("'aria-describedby': viewerDescId + ' ' + statusId");
    expect(source).toContain("var viewerSummary = props.species.common + ' 3D model summary.");
    expect(source).toContain("Visible layers: ' + layerSummary");
    expect(source).toContain("Keyboard controls: Left and Right Arrow or A and D rotate; Up and Down Arrow raise or lower the camera; Page Up and Page Down zoom; Home resets the view.");
    expect(source).toContain('function dinoLivingEvidenceRig(THREE, animal, species)');
    expect(source).toContain(`role: 'progressbar', 'aria-label': __alloT('stem.dinolab.a11y_fossil_assembly_progress', 'Fossil assembly progress')`);
    expect(source).toContain(`role: 'progressbar', 'aria-label': __alloT('stem.dinolab.a11y_evidence_route', 'Evidence route')`);
    expect(source).toContain(`role: 'progressbar', 'aria-label': __alloT('stem.dinolab.a11y_reconstruction_challenge_progress', 'Reconstruction challenge progress')`);
    expect(source).toContain("scanStatusText = 'Evidence log '");
    expect(source).toContain("assemblyProgressText = 'Assembly '");
    expect(source).toContain("claimReadinessText = 'Evidence route '");
    expect(source).toContain("'aria-label': target.label + ' scan anchor");
    expect(source).toContain("'aria-label': piece.label + ' fossil");
    expect(source).toContain('var DinoFieldStation3DStable = null;');
    expect(source).toContain('if (!DinoFieldStation3DStable) DinoFieldStation3DStable = DinoFieldStation3D;');
    expect(source).toContain("el(DinoFieldStation3DStable, { species: dn, shapeStudy: shapeStudy,");
    expect(source).toContain("stage: stageMode,");
    expect(source).toContain("labelMode: d.field3dLabelMode || 'key', onLabelModeChange: function (mode) { upd('field3dLabelMode', mode); }, focusMode: focusMode, reconstructionMode: activeHypothesis.id,");
    expect(source).toContain("var focusMode = d.field3dFocusMode === true;");
    expect(source).toContain("else if (focusMode) { e.preventDefault(); toggleFieldFocus(); }");
    expect(source).toContain("'aria-keyshortcuts': focusMode ? 'Escape' : null");
    expect(source).toContain("hidden: !drawerOpen || focusMode");
    expect(source).toContain("props.focusMode ? 'clamp(620px, 76vh, 920px)' : 'clamp(520px, 62vh, 760px)'");
    expect(source).toContain("key.field3dFocusMode = false;");
    expect(source).toContain('function reconstructionHypothesesFor(dn, skeletalProfile, requestedMode)');
    expect(source).toContain("var fieldFocusActive = tab === 'field3d' && d.field3dFocusMode === true;");
    expect(source).toContain('fieldFocusActive ? null : tabNavigation');
    expect(source).toContain("'aria-labelledby': fieldFocusActive ? null : 'dinotab-' + tab");
    expect(source).toContain("role: fieldFocusActive ? 'region' : 'tabpanel'");
    expect(source).toContain('padding: fieldFocusActive ? 10 : 16');
    expect(source).toContain('function openSpeciesFile()');
    expect(source).toContain("field3dDrawerOpen: false, field3dFocusMode: false");
    expect(source).toContain(`className: 'dinolab-field-toolbar-actions', role: 'group', 'aria-label': __alloT('stem.dinolab.a11y_3d_model_view_controls', '3D model view controls')`);
    expect(source).toContain("id: 'dinolab-field-species-file'");
    expect(source).toContain('grid-template-columns:repeat(auto-fit,minmax(108px,1fr))');
    expect(source).toContain('var cameraPresetState = React.useState(null)');
    expect(source).toContain("'aria-label': label + ' camera view'");
    expect(source).toContain("'aria-pressed': active ? 'true' : 'false'");
    expect(source).toContain("className: 'dinolab-3d-controls-disclosure'");
    expect(source).toContain('open: props.focusMode ? true : null');
    expect(source).toContain("id: 'dinolab-3d-canvas-' + props.species.id");
    expect(source).toContain("focusFieldControlSoon(nextFocus ? 'dinolab-3d-canvas-' + dn.id : 'dinolab-field-focus-toggle')");
    expect(source).toContain("id: 'dinolab-field-focus-toggle'");
    expect(source).toContain('View controls & layers');
    expect(source).toContain("className: 'dinolab-camera-state', role: 'status', 'aria-live': 'polite'");
    expect(source).toContain(`className: 'dinolab-3d-evidence-route', role: 'list', 'aria-label': __alloT('stem.dinolab.a11y_evidence_route', 'Evidence route')`);
    expect(source).toContain("onScanTargetChange: setScanTarget");
    expect(source).toContain("scanActive: shapeStudy ? false : workflowStarted");
    expect(source).toContain("onLogScanTarget: logScanTarget");
    expect(source).toContain("'aria-label': 'Log ' + activeRoute.label + ' observation'");
    expect(source).toContain("Start the field scan to log observations.");
    expect(source).toContain("'aria-current': current ? 'step' : null");
    expect(source).toContain("'aria-label': 'Focus ' + step.label + ' evidence anchor'");
    expect(source).toContain("className: 'dinolab-3d-orientation-cue', role: 'note'");
    expect(source).toContain(`'aria-label': __alloT('stem.dinolab.a11y_dismiss_3d_viewer_orientation_tips', 'Dismiss 3D viewer orientation tips')`);
    expect(source).toContain("var orientationCueVisible = !focusMode && !workflowStarted && d.field3dOrientationDismissed !== true;");
    expect(source).toContain('function dismissOrientationCue()');
    expect(source).toContain('function notifyOrientationInteraction()');
    expect(source).toContain("className: 'dinolab-field-drawer-handle'");
    expect(source).toContain('dinolab-field-drawer-handle{display:block!important}');
    expect(source).toContain('function workflowStepAvailable(step)');
    expect(source).toContain('function openWorkflowStep(step)');
    expect(source).toContain("if (step === 'assemble') return scanComplete;");
    expect(source).toContain("if (step === 'claim') return assemblyComplete;");
    expect(source).toContain("disabled: !available, 'aria-current': current ? 'step' : null");
    expect(source).toContain("'aria-label': 'Step ' + (index + 1) + ' ' + cap(step) + ', ' + state");
    expect(source).toContain("id: 'evidence'");
    expect(source).toContain('function fieldDrawerSectionAvailable(section)');
    expect(source).toContain('var drawerSection = fieldDrawerSectionAvailable(requestedDrawerSection)');
    expect(source).toContain("disabled: !available, 'aria-pressed': active ? 'true' : 'false'");
    expect(source).toContain('function focusFieldControlSoon(id)');
    expect(source).toContain('function currentFieldOpenerId()');
    expect(source).toContain("updates.field3dDrawerReturnFocusId = currentFieldOpenerId()");
    expect(source).toContain("focusFieldControlSoon('dinolab-field-drawer-close')");
    expect(source).toContain("var returnFocusId = d.field3dDrawerReturnFocusId || 'dinolab-field-tools-toggle'");
    expect(source).toContain("if (drawerOpen) { e.preventDefault(); closeFieldDrawer(); }");
    expect(source).toContain("'aria-labelledby': 'dinolab-field-drawer-title'");
    expect(source).toContain("'aria-keyshortcuts': 'Escape'");

    const evidenceDrawerStart = source.indexOf("el('div', { hidden: drawerSection !== 'evidence' }");
    const challengeDisclosure = source.indexOf("'Reconstruction challenge'), challengePanel", evidenceDrawerStart);
    const modelDrawerStart = source.indexOf("el('div', { hidden: drawerSection !== 'reconstruct' }");
    const anatomyDisclosure = source.indexOf("'Scientific anatomy profile'), anatomyProfilePanel", modelDrawerStart);
    const visualKeyDisclosure = source.indexOf("'Visual key'), visualKeyPanel", modelDrawerStart);
    expect(evidenceDrawerStart).toBeGreaterThan(-1);
    expect(challengeDisclosure).toBeGreaterThan(evidenceDrawerStart);
    expect(challengeDisclosure).toBeLessThan(modelDrawerStart);
    expect(modelDrawerStart).toBeGreaterThan(-1);
    expect(anatomyDisclosure).toBeGreaterThan(modelDrawerStart);
    expect(visualKeyDisclosure).toBeGreaterThan(modelDrawerStart);
    expect(source).toContain("id: 'conservative'");
    expect(source).toContain("id: 'classic'");
    expect(source).toContain("id: 'avian'");
    expect(source).toContain("label: 'Historical classic'");
    expect(source).toContain("status: directFeatherEvidence ? 'Contradicted historical model' : 'Historical comparison'");
    expect(source).toContain("status: avianEligible ? (regionalMosaic ? 'Speculative regional covering' : (directFeatherEvidence ? 'Evidence-compatible' : 'Phylogenetic hypothesis')) : 'Not supported for this clade'");
    expect(source).toContain("var requestedReconstructionMode = d.field3dReconstructionMode || 'evidence';");
    expect(source).toContain(`role: 'group', 'aria-label': __alloT('stem.dinolab.a11y_reconstruction_hypothesis', 'Reconstruction hypothesis')`);
    expect(source).toContain('Invariant across modes: skeleton, articulation, pose, measurements, evidence anchors, and scientific anatomy profile.');
    expect(source).toContain('var yawRef = React.useRef({ speciesId: props.species.id, value: 0.35, pitch: 0.18, zoom: 1 });');
    expect(source).toContain('var autoRotateRef = React.useRef(props.autoRotate);');
    expect(source).toContain('var readySpeciesRef = React.useRef(null);');
    expect(source).toContain('autoRotateRef.current = props.autoRotate;');
    expect(source).toContain('var cameraReadoutRef = React.useRef(null);');
    expect(source).toContain('var FIELD_PROGRESS_VERSION = 1;');
    expect(source).toContain('function fieldProgressRecordFor(state)');
    expect(source).toContain('function fieldProgressRestorePatch(record)');
    expect(source).toContain('function fieldProgressClearPatch()');
    expect(source).toContain('function decorateFieldProgressPatch(patch)');
    expect(source).toContain(`'aria-label': __alloT('stem.dinolab.a11y_saved_dino_lab_investigation', 'Saved Dino Lab investigation')`);
    expect(source).toContain("'aria-label': 'Resume Dino Lab investigation for ' + savedSpecies.common");
    expect(source).toContain(`'aria-label': __alloT('stem.dinolab.a11y_clear_saved_dino_lab_investigation', 'Clear saved Dino Lab investigation')`);
    expect(source).toContain("'Why this matters'");
    expect(source).toContain("'Why this fossil matters'");
    expect(source).toContain("'Why this inference is cautious'");
    expect(source).toContain('function fieldInvestigationSummaryText()');
    expect(source).toContain('function copyFieldInvestigationSummary()');
    expect(source).toContain('function downloadFieldInvestigationSummary()');
    expect(source).toContain('(window.StemLab && window.StemLab.writeClipboard || function (value) { return navigator.clipboard.writeText(value); })(summary)');
    expect(source).toContain('new Blob([summary]');
    expect(source).toContain(`'aria-label': __alloT('stem.dinolab.a11y_copy_dino_lab_investigation_summary_to_clipboar', 'Copy Dino Lab investigation summary to clipboard')`);
    expect(source).toContain(`'aria-label': __alloT('stem.dinolab.a11y_download_dino_lab_investigation_summary', 'Download Dino Lab investigation summary')`);
    expect(source).toContain('var cameraControlRef = React.useRef(null);');
    expect(source).toContain('var requestedBodyOpacity = Math.max(10, Math.min(100, Number(props.bodyOpacity) || 28));');
    expect(source).toContain('var bodyOpacityRef = React.useRef(requestedBodyOpacity);');
    expect(source).toContain("cameraControlRef.current(view.yaw, view.pitch, view.zoom, view.message, preset === 'reset' ? 'full' : null);");
    expect(source).toContain("{ id: 'life', label: 'Life view', detail: 'Opaque surface'");
    expect(source).toContain(`'aria-label': __alloT('stem.dinolab.a11y_body_inference_opacity', 'Body inference opacity')`);
    expect(source).toContain("className: 'dinolab-3d-view-controls'");
    expect(source).toContain("className: 'dinolab-3d-canvas'");
    expect(source).toContain('function reconstructionProfileFor(dn)');
    expect(source).toContain('function cranialSurfaceProfileFor(dn)');
    expect(source).toContain('function postcranialSurfaceProfileFor(dn)');
    expect(source).toContain('function skeletalAnatomyProfileFor(dn)');
    expect(source).toContain("profile.label = 'Comparative outgroup - not a dinosaur'");
    expect(source).toContain('Comparative outgroup warning: this animal is not a dinosaur.');
    expect(source).toContain('skeletalProfile.caveat');
    expect(source).toContain('renderer.outputEncoding = THREE.sRGBEncoding;');
    expect(source).toContain('renderer.toneMapping = THREE.ACESFilmicToneMapping;');
    expect(source).toContain("touchAction: 'none'");
    expect(source).toContain("document.addEventListener('visibilitychange', vis)");
    expect(source).toContain("canvas.addEventListener('webglcontextlost', lost)");
    expect(source).toContain('new IntersectionObserver');
    expect(source).toContain('new ResizeObserver');
    expect(source).toContain('if (io) io.disconnect()');
    expect(source).toContain('if (ro) ro.disconnect()');
  });

  it('keeps the Dig Site cells and guesses screen-reader reviewable', () => {
    const source = readFileSync(resolve(process.cwd(), 'stem_lab/stem_tool_dinolab.js'), 'utf8');
    expect(source).toContain("digStatusText = 'Site #'");
    expect(source).toContain("digGridDesc = 'Dig grid with '");
    // 6a0c48749: in inspection-only review a dug cell stays operable ("Press to inspect.").
    expect(source.includes("'aria-disabled': !inspectionOnly && isDug ? 'true' : 'false'"), 'dug cells are aria-disabled outside inspection').toBe(true);
    expect(source).toContain("var cellLabel = 'Cell ' + (cellIdx + 1)");
    expect(source).toContain(`'aria-label': __alloT('stem.dinolab.a11y_identify_the_find_choices', 'Identify the find choices')`);
    expect(source).toContain("'aria-pressed': (picked || isAnswer) ? 'true' : 'false'");
    expect(source).not.toContain("disabled: isDug");
  });

  it('exposes visual chart scale semantics outside the 3D lab', () => {
    const source = readFileSync(resolve(process.cwd(), 'stem_lab/stem_tool_dinolab.js'), 'utf8');
    expect(source).toContain("periodSummary = p.name + ' lasted about '");
    expect(source).toContain("'aria-label': p.name + ' duration on the Mesozoic timeline'");
    expect(source).toContain("deepTimeSummary = 'Compressed Earth history timeline");
    expect(source).toContain("role: 'img', 'aria-label': deepTimeSummary");
    expect(source).toContain("'aria-label': label + ' comparison value'");
    expect(source).toContain("'aria-valuetext': valueText");
    expect(source).toContain("if (scale === 'log') ratio = max > 0 ? Math.log10");
    expect(source).toContain('Time ranges overlap around');
    expect(source).toContain("className: 'dinolab-world-map', role: 'group'");
    expect(source).toContain('Counts describe this curated catalog, not global abundance or biodiversity.');
  });
  it('provides roving keyboard tabs, visible focus, and labeled filter groups', () => {
    const source = readFileSync(resolve(process.cwd(), 'stem_lab/stem_tool_dinolab.js'), 'utf8');
    expect(source).toContain("if (!TABS.some(function (tb) { return tb.id === tab; })) tab = 'explore';");
    expect(source).toContain('function handleTabKeyDown(event, index)');
    expect(source).toContain("event.key === 'ArrowRight' || event.key === 'ArrowDown'");
    expect(source).toContain("event.key === 'ArrowLeft' || event.key === 'ArrowUp'");
    expect(source).toContain("else if (event.key === 'Home') nextIndex = 0;");
    expect(source).toContain("else if (event.key === 'End') nextIndex = TABS.length - 1;");
    expect(source).toContain('tabIndex: active ? 0 : -1');
    expect(source).toContain("'aria-orientation': 'horizontal'");
    expect(source).toContain("'aria-keyshortcuts': 'ArrowLeft ArrowRight ArrowUp ArrowDown Home End'");
    expect(source).toContain('.dinolab-root button:focus-visible');
    expect(source).toContain('outline:3px solid #f8fafc!important');
    expect(source).toContain(`'aria-label': __alloT('stem.dinolab.a11y_filter_by_geological_period', 'Filter by geological period')`);
    expect(source).toContain(`'aria-label': __alloT('stem.dinolab.a11y_filter_by_diet', 'Filter by diet')`);
    expect(source).toContain(`'aria-label': __alloT('stem.dinolab.a11y_filter_by_location', 'Filter by location')`);
    expect(source).toContain(`'aria-label': __alloT('stem.dinolab.a11y_sort_dinosaurs', 'Sort dinosaurs')`);
    expect(source).toContain("className: 'dinolab-explore-layout'");
    expect(source).toContain('function tabGroupFor(id)');
    expect(source).toContain("'data-tab-group': tabGroupFor(tb.id)");
    expect(source).toContain(`'aria-label': __alloT('stem.dinolab.a11y_dino_lab_section_navigation', 'Dino Lab section navigation')`);
    expect(source).toContain("className: 'dinolab-section-cue'");
    expect(source).toContain('overflow-x:auto!important');
  });
  it('keeps Quiz and Classify completed choices keyboard-reviewable', () => {
    const source = readFileSync(resolve(process.cwd(), 'stem_lab/stem_tool_dinolab.js'), 'utf8');
    expect(source).toContain('function pickGroup(g) { if (sAnswered) return;');
    expect(source).toContain("var groupState = isCorrect ? 'correct answer'");
    expect(source).toContain("'aria-disabled': sAnswered ? 'true' : 'false'");
    expect(source).toContain("'aria-pressed': sPicked === g.id ? 'true' : 'false'");
    expect(source).toContain("'aria-label': g.label + ', ' + groupState");
    expect(source).toContain('function pick(i) { if (answered) return;');
    expect(source).toContain("var optionState = isCorrect ? 'correct answer'");
    expect(source).toContain("'aria-disabled': answered ? 'true' : 'false'");
    expect(source).toContain("'aria-pressed': picked === i ? 'true' : 'false'");
    expect(source).toContain("'aria-label': opt + ', ' + optionState");
    expect(source).not.toContain('disabled: sAnswered');
    expect(source).not.toContain('disabled: answered');
  });

  it('moves focus and activates sections with tab-list arrow keys', async () => {
    const api = setupDinoLab();
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);
    let data = baseData('explore');
    const render = () => root.render(api.tool.cfg.render({
      React: api.React,
      toolData: { dinoLab: data },
      update: (_toolId, key, value) => {
        data = { ...data, [key]: value };
        render();
      },
      updateMulti: (_toolId, values) => {
        data = { ...data, ...values };
        render();
      },
      announceToSR: () => {},
    }));

    await api.React.act(async () => { render(); });
    const exploreTab = document.getElementById('dinotab-explore');
    expect(exploreTab).not.toBeNull();
    exploreTab.focus();
    await api.React.act(async () => {
      exploreTab.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    });

    expect(data.tab).toBe('timeline');
    expect(document.activeElement?.id).toBe('dinotab-timeline');
    expect(document.getElementById('dinotab-timeline')?.getAttribute('aria-selected')).toBe('true');
    expect(document.getElementById('dinotab-explore')?.getAttribute('tabindex')).toBe('-1');

    await api.React.act(async () => { root.unmount(); });
    host.remove();
  });
  it('lets keyboard users enter and revisit available Field Station workflow steps', async () => {
    const api = setupDinoLab();
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);
    let data = baseData('field3d');
    const render = () => root.render(api.tool.cfg.render({
      React: api.React,
      toolData: { dinoLab: data },
      update: (_toolId, key, value) => {
        data = { ...data, [key]: value };
        render();
      },
      updateMulti: (_toolId, values) => {
        data = { ...data, ...values };
        render();
      },
      announceToSR: () => {},
    }));

    await api.React.act(async () => { render(); });
    const orientationCue = host.querySelector('.dinolab-3d-orientation-cue');
    expect(orientationCue).not.toBeNull();
    await api.React.act(async () => { host.querySelector('button[aria-label="Dismiss 3D viewer orientation tips"]')?.click(); });
    expect(data.field3dOrientationDismissed).toBe(true);
    expect(host.querySelector('.dinolab-3d-orientation-cue')).toBeNull();
    const focusToggle = host.querySelector('#dinolab-field-focus-toggle');
    expect(focusToggle?.textContent).toBe('Focus model');
    await api.React.act(async () => { focusToggle?.click(); await new Promise(resolve => setTimeout(resolve, 8)); });
    expect(data.field3dFocusMode).toBe(true);
    expect(document.activeElement?.id).toBe('dinolab-3d-canvas-tyrannosaurus');
    const exitFocusToggle = host.querySelector('#dinolab-field-focus-toggle');
    expect(exitFocusToggle?.textContent).toBe('Exit focus view');
    await api.React.act(async () => { exitFocusToggle?.click(); await new Promise(resolve => setTimeout(resolve, 8)); });
    expect(data.field3dFocusMode).toBe(false);
    expect(document.activeElement?.id).toBe('dinolab-field-focus-toggle');
    const scanStep = host.querySelector('button[aria-label="Step 2 Scan, Ready"]');
    const lockedAssembly = host.querySelector('button[aria-label="Step 3 Assemble, Locked"]');
    expect(scanStep).not.toBeNull();
    const lockedAssemblyTools = host.querySelector('button[aria-label="Assemble field tools, locked. Finish scan first"]');
    expect(scanStep?.disabled).toBe(false);
    expect(lockedAssembly?.disabled).toBe(true);
    expect(lockedAssemblyTools?.disabled).toBe(true);

    scanStep?.focus();
    await api.React.act(async () => { scanStep?.click(); await new Promise(resolve => setTimeout(resolve, 5)); });
    expect(data.field3dWorkflowStarted).toBe(true);
    expect(data.field3dDrawerOpen).toBe(true);
    expect(data.field3dDrawerSection).toBe('evidence');
    expect(host.querySelector('button[aria-label="Step 2 Scan, Current"]')).not.toBeNull();
    const viewControls = host.querySelector('[role="group"][aria-label="3D model view controls"]');
    expect(viewControls).not.toBeNull();
    expect([...viewControls.querySelectorAll('button')].map(button => button.textContent)).toEqual(['Pause spin', 'Close field tools', 'Focus model']);
    expect(host.querySelector('.dinolab-field-toolbar button#dinolab-field-species-file')).toBeNull();
    expect(host.querySelector('#dinolab-field-drawer #dinolab-field-species-file')?.textContent).toBe('Open full species file');
    expect(document.activeElement?.id).toBe('dinolab-field-drawer-close');

    const closeDrawer = host.querySelector('#dinolab-field-drawer-close');
    await api.React.act(async () => { closeDrawer?.click(); await new Promise(resolve => setTimeout(resolve, 5)); });
    expect(data.field3dDrawerOpen).toBe(false);
    expect(document.activeElement?.id).toBe('dinolab-field-step-scan');


    data = { ...data, field3dScanSpecies: 'tyrannosaurus', field3dScanLogged: { skull: true, shoulder: true, hip: true } };
    await api.React.act(async () => { render(); });
    const assembleStep = host.querySelector('button[aria-label="Step 3 Assemble, Current"]');
    expect(assembleStep?.disabled).toBe(false);
    const availableAssemblyTools = host.querySelector('button[aria-label="Assemble field tools"]');
    expect(availableAssemblyTools?.disabled).toBe(false);
    expect(host.querySelector('button[aria-label="Claim field tools, locked. Finish assembly first"]')?.disabled).toBe(true);
    assembleStep?.focus();
    await api.React.act(async () => { assembleStep?.click(); await new Promise(resolve => setTimeout(resolve, 5)); });
    expect(data.field3dDrawerSection).toBe('assemble');
    expect(document.activeElement?.id).toBe('dinolab-field-drawer-close');
    await api.React.act(async () => {
      document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await new Promise(resolve => setTimeout(resolve, 5));
    });
    expect(data.field3dDrawerOpen).toBe(false);
    expect(document.activeElement?.id).toBe('dinolab-field-step-assemble');

    await api.React.act(async () => { root.unmount(); });
    host.remove();
  });
  it('restores and clears a saved evidence investigation', async () => {
    const api = setupDinoLab();
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);
    const saved = {
      version: 1,
      speciesId: 'tyrannosaurus',
      hasProgress: true,
      workflowStarted: true,
      reconstructionMode: 'evidence',
      showSkeleton: true,
      showBody: true,
      showHuman: true,
      showEvidence: true,
      autoRotate: false,
      scanTargetIdx: 1,
      scanLogged: { skull: true },
      scanSpecies: 'tyrannosaurus',
      assemblyPlaced: { skull: true },
      assemblySpecies: 'tyrannosaurus',
      assemblyFocusIdx: 1,
      claimFocus: 'posture',
      claimBone: 'spine',
      claimBoneSpecies: 'tyrannosaurus',
      challengeIdx: 2,
      challengePicked: null,
      challengeScore: 1,
      challengeDone: 2
    };
    let data = { ...baseData('explore'), field3dProgress: saved };
    let lastPatch = null;
    const render = () => root.render(api.tool.cfg.render({
      React: api.React,
      toolData: { dinoLab: data },
      update: () => {},
      updateMulti: (_scope, patch) => { lastPatch = patch; },
      announceToSR: () => {},
    }));

    await api.React.act(async () => { render(); });
    const resume = host.querySelector('button[aria-label="Resume Dino Lab investigation for T. rex"]');
    expect(resume).not.toBeNull();
    await api.React.act(async () => { resume?.click(); });
    expect(lastPatch?.tab).toBe('field3d');
    expect(lastPatch?.field3dSelected).toBe('tyrannosaurus');
    expect(lastPatch?.field3dScanTargetIdx).toBe(1);
    expect(lastPatch?.field3dScanLogged?.skull).toBe(true);
    expect(lastPatch?.field3dClaimBone).toBe('spine');

    data = { ...baseData('explore'), field3dProgress: saved };
    lastPatch = null;
    await api.React.act(async () => { render(); });
    const clear = host.querySelector('button[aria-label="Clear saved Dino Lab investigation"]');
    expect(clear).not.toBeNull();
    await api.React.act(async () => { clear?.click(); });
    expect(lastPatch?.field3dProgress).toBeNull();
    expect(lastPatch?.field3dSelected).toBeNull();
    expect(lastPatch?.field3dWorkflowStarted).toBe(false);

    await api.React.act(async () => { root.unmount(); });
    host.remove();
  });
  it('copies a readable investigation summary from the share disclosure', async () => {
    const api = setupDinoLab();
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);
    let data = {
      ...baseData('field3d'),
      field3dWorkflowStarted: true,
      field3dScanLogged: { skull: true, shoulder: true },
      field3dScanSpecies: 'tyrannosaurus',
      field3dScanTargetIdx: 1,
      field3dAssemblyPlaced: { skull: true, spine: true },
      field3dAssemblySpecies: 'tyrannosaurus',
      field3dClaimFocus: 'posture',
      field3dClaimBone: 'spine',
      field3dClaimBoneSpecies: 'tyrannosaurus'
    };
    let copiedText = '';
    const originalClipboard = navigator.clipboard;
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: (value) => { copiedText = value; return Promise.resolve(); } }
    });
    const render = () => root.render(api.tool.cfg.render({
      React: api.React,
      toolData: { dinoLab: data },
      update: () => {},
      updateMulti: () => {},
      announceToSR: () => {},
    }));

    await api.React.act(async () => { render(); });
    const share = host.querySelector('details.dinolab-investigation-share');
    expect(share).not.toBeNull();
    const copy = host.querySelector('button[aria-label="Copy Dino Lab investigation summary to clipboard"]');
    expect(copy).not.toBeNull();
    await api.React.act(async () => { copy?.click(); await Promise.resolve(); });
    expect(copiedText).toContain('Dino Lab investigation summary');
    expect(copiedText).toContain('Species: T. rex (Tyrannosaurus rex)');
    expect(copiedText).toContain('Evidence anchors logged: Skull, Shoulder.');
    expect(copiedText).toContain('Evidence route: Skull -> Shoulder -> Hip; 1/2 links logged.');
    expect(copiedText).toContain('Why this inference is cautious:');

    await api.React.act(async () => { root.unmount(); });
    host.remove();
    if (originalClipboard === undefined) delete navigator.clipboard;
    else Object.defineProperty(navigator, 'clipboard', { configurable: true, value: originalClipboard });
  });
  it('moves the active evidence focus from the in-stage route', async () => {
    const api = setupDinoLab();
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);
    let data = baseData('field3d');
    let lastPatch = null;
    const render = () => root.render(api.tool.cfg.render({
      React: api.React,
      toolData: { dinoLab: data },
      update: () => {},
      updateMulti: (_scope, patch) => { lastPatch = patch; },
      announceToSR: () => {},
    }));

    await api.React.act(async () => { render(); });
    const shoulder = host.querySelector('button[aria-label="Focus Shoulder evidence anchor, next focus"]');
    expect(shoulder).not.toBeNull();
    await api.React.act(async () => { shoulder?.click(); });
    expect(lastPatch?.field3dScanTargetIdx).toBe(1);
    expect(lastPatch?.field3dProgress?.version).toBe(1);
    expect(lastPatch?.field3dProgress?.scanTargetIdx).toBe(1);

    data = { ...data, ...lastPatch };
    await api.React.act(async () => { render(); });
    expect(host.querySelector('button[aria-label="Focus Shoulder evidence anchor, current focus"]')).not.toBeNull();
    data = { ...data, field3dWorkflowStarted: true };
    await api.React.act(async () => { render(); });
    const logShoulder = host.querySelector('button[aria-label="Log Shoulder observation"]');
    expect(logShoulder).not.toBeNull();
    await api.React.act(async () => { logShoulder?.click(); });
    expect(lastPatch?.field3dScanLogged?.shoulder).toBe(true);
    expect(lastPatch?.field3dScanTargetIdx).toBe(2);
    expect(host.querySelector('button[aria-label="Focus Skull evidence anchor, current focus"]')).toBeNull();

    await api.React.act(async () => { root.unmount(); });
    host.remove();
  });
  it('switches to an opaque Life view without changing the reconstruction hypothesis', async () => {
    const api = setupDinoLab();
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);
    let data = baseData('field3d');
    let lastPatch = null;
    const render = () => root.render(api.tool.cfg.render({
      React: api.React,
      toolData: { dinoLab: data },
      update: (_toolId, key, value) => { lastPatch = { [key]: value }; },
      updateMulti: (_toolId, patch) => { lastPatch = patch; },
      announceToSR: () => {},
    }));

    await api.React.act(async () => { render(); });
    const lifeView = [...host.querySelectorAll('button')].find(button => button.textContent?.includes('Life view'));
    expect(lifeView).not.toBeNull();
    expect(lifeView?.getAttribute('aria-pressed')).toBe('false');
    await api.React.act(async () => { lifeView?.click(); });
    expect(lastPatch).toMatchObject({
      field3dShowSkeleton: false,
      field3dShowBody: true,
      field3dShowHuman: false,
      field3dShowEvidence: false,
      field3dBodyOpacity: 100,
    });
    expect(lastPatch?.field3dReconstructionMode).toBeUndefined();

    data = { ...data, ...lastPatch };
    await api.React.act(async () => { render(); });
    const activeLifeView = [...host.querySelectorAll('button')].find(button => button.textContent?.includes('Life view'));
    expect(activeLifeView?.getAttribute('aria-pressed')).toBe('true');
    const opacity = host.querySelector('input[aria-label="Body inference opacity"]');
    expect(opacity?.value).toBe('100');
    expect(opacity?.getAttribute('aria-valuetext')).toBe('Opaque life surface');
    expect(host.textContent).toContain('Life surface opaque');
    const readouts = host.querySelector('.dinolab-3d-readouts');
    expect(readouts?.textContent).toContain('Life reconstruction');
    expect(readouts?.textContent).not.toContain('Focus Skull');
    expect(readouts?.textContent).not.toContain('Scan 0/3');

    await api.React.act(async () => { root.unmount(); });
    host.remove();
  });
  it('keeps the same 3D canvas mounted across unrelated Field Station updates', async () => {
    const api = setupDinoLab();
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);
    let data = baseData('field3d');
    const render = () => root.render(api.tool.cfg.render({
      React: api.React,
      toolData: { dinoLab: data },
      update: () => {},
      updateMulti: () => {},
      announceToSR: () => {},
    }));

    await api.React.act(async () => { render(); });
    const firstCanvas = host.querySelector('canvas[aria-roledescription="Interactive 3D dinosaur reconstruction"]');
    expect(firstCanvas).not.toBeNull();

    data = { ...data, field3dChallengeIdx: 1 };
    await api.React.act(async () => { render(); });
    expect(host.querySelector('canvas[aria-roledescription="Interactive 3D dinosaur reconstruction"]')).toBe(firstCanvas);

    const opacity = host.querySelector('input[aria-label="Body inference opacity"]');
    expect(host.querySelector('.dinolab-3d-controls-disclosure')?.open).toBe(false);
    expect(opacity).not.toBeNull();
    const nativeValueSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
    await api.React.act(async () => {
      nativeValueSetter?.call(opacity, '52');
      opacity.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(host.querySelector('input[aria-label="Body inference opacity"]')?.value).toBe('52');
    expect(host.querySelector('canvas[aria-roledescription="Interactive 3D dinosaur reconstruction"]')).toBe(firstCanvas);

    const sideViewButton = [...host.querySelectorAll('.dinolab-3d-view-controls button')].find(button => button.textContent === 'Side');
    expect(sideViewButton).not.toBeNull();
    expect(sideViewButton?.getAttribute('aria-pressed')).toBe('false');
    await api.React.act(async () => { sideViewButton.click(); });
    expect(host.querySelector('canvas[aria-roledescription="Interactive 3D dinosaur reconstruction"]')).toBe(firstCanvas);
    const sideViewButtonAfter = [...host.querySelectorAll('.dinolab-3d-view-controls button')].find(button => button.textContent === 'Side');
    expect(sideViewButtonAfter?.getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('.dinolab-camera-state')?.textContent).toBe('Preset: Side');
    expect(host.querySelector('.dinolab-3d-view-controls button[aria-label="Front camera view"]')?.getAttribute('aria-pressed')).toBe('false');

    data = { ...data, field3dShowBody: false, field3dScanTargetIdx: 2, field3dScanLogged: { skull: true }, field3dAssemblyPlaced: { skull: true } };
    await api.React.act(async () => { render(); });

    data = { ...data, field3dFocusMode: true };
    await api.React.act(async () => { render(); });
    expect(host.querySelector('.dinolab-3d-controls-disclosure')?.open).toBe(true);
    expect(host.querySelector('canvas[aria-roledescription="Interactive 3D dinosaur reconstruction"]')).toBe(firstCanvas);
    expect(host.querySelector('.dinolab-tablist')).toBeNull();
    expect([...host.querySelectorAll('button')].some(button => button.textContent === 'Exit focus view')).toBe(true);

    data = { ...data, field3dFocusMode: false };
    await api.React.act(async () => { render(); });
    expect(host.querySelector('canvas[aria-roledescription="Interactive 3D dinosaur reconstruction"]')).toBe(firstCanvas);
    expect(host.querySelector('.dinolab-3d-controls-disclosure')?.open).toBe(false);
    expect(host.querySelector('.dinolab-tablist')).not.toBeNull();
    expect(host.querySelector('canvas[aria-roledescription="Interactive 3D dinosaur reconstruction"]')).toBe(firstCanvas);
    expect(host.querySelector('input[aria-label="Body inference opacity"]')?.disabled).toBe(true);

    await api.React.act(async () => { root.unmount(); });
    host.remove();
  });

  it('renders the Field Station without automated structural WCAG A/AA axe violations', async () => {
    setupDinoLab();
    document.body.innerHTML = renderTab('field3d');
    const panel = document.getElementById('dinopanel') || document.body;
    const results = await axe.run(panel, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  }, AXE_AUDIT_TIMEOUT_MS);

  it('renders the Dig Site without automated structural WCAG A/AA axe violations', async () => {
    setupDinoLab();
    document.body.innerHTML = renderTab('dig');
    const panel = document.getElementById('dinopanel') || document.body;
    const results = await axe.run(panel, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  }, AXE_AUDIT_TIMEOUT_MS);
  it('renders Quiz, Classify, Map, and Compare without automated structural WCAG A/AA axe violations', async () => {
    setupDinoLab();
    for (const tab of ['quiz', 'classify', 'map', 'compare']) {
      document.body.innerHTML = renderTab(tab);
      const panel = document.getElementById('dinopanel') || document.body;
      const results = await axe.run(panel, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
        rules: { 'color-contrast': { enabled: false } },
      });
      expect(results.violations, tab).toEqual([]);
    }
  }, AXE_AUDIT_TIMEOUT_MS);
});
