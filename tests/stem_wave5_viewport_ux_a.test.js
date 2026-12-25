import fs from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const root = process.cwd();
const readSource = (relPath) => fs.readFileSync(path.join(root, relPath), 'utf8');

beforeEach(() => {
  resetStemLab();
  delete window.__alloBrainAtlasSpatialQuiz;
  delete window.__alloRaptorVisionAcuity;
  delete window.__alloBirdLabHiDpi;
  delete window.__alloFirstResponseTelemetry;
});

describe('Wave 5 Mega-Monolith UX & Telemetry — Brain Atlas', () => {
  const src = readSource('stem_lab/stem_tool_brainatlas.js');

  it('compacts the top hero header and puts secondary intro copy inside a closed-by-default details drawer', () => {
    loadTool('stem_lab/stem_tool_brainatlas.js', 'brainAtlas');
    const html = renderTool('brainAtlas', { brainAtlas: {} });
    const host = document.createElement('div');
    host.innerHTML = html;

    const drawer = host.querySelector('details[data-brainatlas-intro-drawer="true"]');
    expect(drawer, 'expected collapsible intro drawer').toBeTruthy();
    expect(drawer.hasAttribute('open'), 'intro drawer should be closed by default to bring 3D brain above the fold').toBe(false);
    const summary = drawer.querySelector('summary');
    expect(summary).toBeTruthy();
    expect(src).toMatch(/\.ba-topbar-overview-drawer\s*>\s*summary[^}]*min-height:\s*44px/);
    expect(src).toMatch(/\.brainatlas-topbar\s*\{[^}]*padding:\s*10px\s+14px/);
  });

  it('raises active UI/annotation micro-labels to >= 12px and removes 116-char Plain view truncation', () => {
    // No CSS rules below 12px and no JSX fontSize: 9 or 10 or Tailwind micro classes
    expect(src).not.toMatch(/font-size:\s*(?:9|10|10\.5|11)px/);
    expect(src).not.toMatch(/fontSize:\s*(?:9|10)(?:\s*[,}])|fontSize:\s*['"](?:9|10)px['"]/);
    expect(src).not.toMatch(/text-\[(?:9|10|11)px\]|text-\[0\.(?:5625|625|6875)rem\]/);

    // Plain view must render complete sentences without the legacy 116-char cutoff slice
    expect(src).not.toMatch(/brainAtlasShortText\([^)]*,\s*116\s*\)/);
    expect(src).toContain('function brainAtlasCompleteText(');

    loadTool('stem_lab/stem_tool_brainatlas.js', 'brainAtlas');
    const html = renderTool('brainAtlas', {
      brainAtlas: { view: 'lateral', detailMode: 'plain', selectedRegion: 'frontal' },
    });
    const host = document.createElement('div');
    host.innerHTML = html;
    const takeaways = host.querySelector('.brainatlas-detail-takeaways');
    expect(takeaways).toBeTruthy();
    expect(takeaways.textContent).not.toContain('...');
  });

  it('provides an interactive Spatial 3D Retrieval Quiz ("Click the Brain Region") with clinical feedback', () => {
    loadTool('stem_lab/stem_tool_brainatlas.js', 'brainAtlas');
    const sq = window.__alloBrainAtlasSpatialQuiz;
    expect(sq, 'window.__alloBrainAtlasSpatialQuiz should be exported').toBeTruthy();
    expect(sq.PROMPTS.length).toBeGreaterThanOrEqual(8);

    const frontal = sq.getPrompt(0);
    expect(frontal.id).toBe('frontal');
    const hit = sq.evaluatePick(frontal, 'Allen_superior_frontal_gyrus_L');
    expect(hit.correct).toBe(true);
    expect(hit.clinicalCorrelation).toMatch(/Clinical correlation:/i);
    expect(hit.feedbackText).toContain('Correct');

    const miss = sq.evaluatePick(frontal, 'Allen_cerebellar_hemisphere_R');
    expect(miss.correct).toBe(false);
    expect(miss.feedbackText).toContain('Hint:');

    const motor = sq.getPrompt(1);
    expect(sq.evaluatePick(motor, 'Allen_precentral_gyrus_L').correct).toBe(true);
    expect(sq.evaluatePick(motor, 'Allen_postcentral_gyrus_L').correct).toBe(false);

    // Direct 3D GLB mesh pick routing and accessible UI button >= 44px
    expect(src).toContain('handleBrainAtlas3DModelPick');
    expect(src).toContain('data-brainatlas-spatial-quiz-toggle');
    expect(src).toContain('data-brainatlas-spatial-quiz');
    const html3d = renderTool('brainAtlas', {
      brainAtlas: { view: 'lateral', atlasDisplayMode: '3d', brain3DSpatialQuizActive: true },
    });
    expect(html3d).toContain('data-brainatlas-spatial-quiz-toggle="true"');
    expect(html3d).toContain('data-brainatlas-spatial-quiz="true"');
    expect(html3d).toContain('Click the Brain Region');
  });
});

describe('Wave 5 Mega-Monolith UX & Telemetry — Raptor Hunt', () => {
  const src = readSource('stem_lab/stem_tool_raptorhunt.js');

  it('keeps the 3D stoop flight canvas compact and above the fold on mobile (390px) and laptop (1366x768)', () => {
    expect(src).toContain("'data-raptor-flight-active': flightSession ? 'true' : 'false'");
    expect(src).toMatch(/\[data-raptor-flight-stage="true"\][^}]*height:\s*clamp\(320px,\s*56vh,\s*660px\)/);
    expect(src).toMatch(/@media\(max-width:760px\),\(max-height:800px\)[^}]*\[data-raptor-flight-stage="true"\][^}]*height:\s*clamp\(260px,\s*46vh,\s*420px\)/);
    expect(src).toContain('requestAnimationFrame(scrollFlightIntoView)');

    loadTool('stem_lab/stem_tool_raptorhunt.js', 'raptorHunt');
    const html = renderTool('raptorHunt', { raptorHunt: { activeSection: 'hunt' } });
    expect(html).toContain('data-raptor-flight-active=');
    expect(html).toContain('data-raptor-studio-drawer="flight-briefing"');
  });

  it('reconciles visual acuity (~2.5-3x human cycles/deg vs 4-8x headlines and Lind 2013 kestrel UV)', () => {
    loadTool('stem_lab/stem_tool_raptorhunt.js', 'raptorHunt');
    const api = window.__alloRaptorVisionAcuity;
    expect(api, 'window.__alloRaptorVisionAcuity should be exported').toBeTruthy();
    expect(api.HUMAN_BASELINE_CPD).toBeGreaterThanOrEqual(55);
    expect(api.HUMAN_BASELINE_CPD).toBeLessThanOrEqual(62);
    expect(api.RESOLVING_BAND_HUMAN_X).toEqual([2.4, 3.0]);

    const peregrine = api.reconcileSpecies('peregrine');
    expect(peregrine.cyclesPerDeg).toBeGreaterThanOrEqual(130);
    expect(peregrine.resolvingRatioVsHuman).toBeGreaterThanOrEqual(2.2);
    expect(peregrine.resolvingRatioVsHuman).toBeLessThanOrEqual(3.0);
    expect(peregrine.popularMythExplanation).toMatch(/cycles\/deg/i);

    const kestrel = api.reconcileSpecies('kestrel');
    expect(kestrel.foveae).toBe(2);
    expect(kestrel.note).toMatch(/Lind et al\. 2013/i);

    // Contradictory legacy figures must be removed
    expect(src).not.toContain('8 cycles/degree (vs human 1-2)');
    expect(src).not.toContain('1.5 cycles/deg');

    const visionHtml = renderTool('raptorHunt', { raptorHunt: { activeSection: 'vision' } });
    expect(visionHtml).toContain('data-raptor-acuity-reconciliation="true"');
    expect(visionHtml).toContain('Lind et al. (2013)');
    expect(visionHtml).toContain('2.5');
  });

  it('groups sprawling reference sections into collapsible details drawers with >= 44px summary targets', () => {
    expect(src).toMatch(/\.rh-studio-drawer\s*>\s*summary[^}]*min-height:\s*44px/);
    loadTool('stem_lab/stem_tool_raptorhunt.js', 'raptorHunt');

    const recordsHtml = renderTool('raptorHunt', { raptorHunt: { activeSection: 'records' } });
    const tablesHtml = renderTool('raptorHunt', { raptorHunt: { activeSection: 'datatables' } });
    const host = document.createElement('div');
    host.innerHTML = recordsHtml + tablesHtml;
    const drawers = host.querySelectorAll('details.rh-studio-drawer');
    expect(drawers.length).toBeGreaterThanOrEqual(2);
    for (const d of drawers) {
      expect(d.querySelector('summary')).toBeTruthy();
    }
  });
});

describe('Wave 5 Mega-Monolith UX & Telemetry — BirdLab', () => {
  const src = readSource('stem_lab/stem_tool_birdlab.js');

  it('exports clamped HiDPI (<= 2.5) + ResizeObserver Canvas2D hygiene helpers and binds crisp canvases', () => {
    loadTool('stem_lab/stem_tool_birdlab.js', 'birdLab');
    const hidpi = window.__alloBirdLabHiDpi;
    expect(hidpi, 'window.__alloBirdLabHiDpi should be exported').toBeTruthy();
    expect(hidpi.MAX_DPR).toBe(2.5);
    expect(hidpi.clampDpr(1)).toBe(1);
    expect(hidpi.clampDpr(2)).toBe(2);
    expect(hidpi.clampDpr(4)).toBe(2.5);
    expect(hidpi.clampDpr(0)).toBe(1);
    expect(hidpi.clampDpr(Number.NaN)).toBe(1);

    const setTransform = vi.fn();
    const fakeCanvas = {
      width: 0,
      height: 0,
      clientWidth: 400,
      clientHeight: 44,
      setAttribute: vi.fn(),
      getContext: () => ({ setTransform }),
    };
    const metrics = hidpi.syncCanvasHiDpi(fakeCanvas, 400, 44, 3.5);
    expect(metrics.dpr).toBe(2.5);
    expect(metrics.backingWidth).toBe(1000);
    expect(metrics.backingHeight).toBe(110);
    expect(fakeCanvas.width).toBe(1000);
    expect(fakeCanvas.height).toBe(110);
    expect(setTransform).toHaveBeenCalledWith(2.5, 0, 0, 2.5, 0, 0);

    // ResizeObserver wired cleanly into bindCrispCanvas and 3D stage wrapper
    expect(src).toContain('new ResizeObserver(');
    expect(src).toContain('data-birdlab-3d-stage');

    const html = renderTool('birdLab', { birdLab: { view: 'ispy', activeHabitat: 'forest' } });
    const host = document.createElement('div');
    host.innerHTML = html;
    const telemetryCanvas = host.querySelector('canvas[data-birdlab-hidpi-canvas="true"]');
    expect(telemetryCanvas, 'expected HiDPI Canvas2D sighting strip in I-Spy').toBeTruthy();
    expect(Number(telemetryCanvas.getAttribute('data-birdlab-dpr'))).toBeLessThanOrEqual(2.5);
  });

  it('groups sprawling habitat controls & slider banks into collapsible >= 44px inspector drawers', () => {
    expect(src).toMatch(/\.birdlab-inspector-drawer\s*>\s*summary[^}]*min-height:\s*44px/);
    loadTool('stem_lab/stem_tool_birdlab.js', 'birdLab');

    const html = renderTool('birdLab', { birdLab: { view: 'ispy', activeHabitat: 'forest' } });
    const host = document.createElement('div');
    host.innerHTML = html;

    const habitatControls = host.querySelector('details[data-birdlab-inspector-drawer="habitat-controls"]');
    const fieldLog = host.querySelector('details[data-birdlab-inspector-drawer="field-log-progress"]');
    const fieldReport = host.querySelector('details[data-birdlab-inspector-drawer="field-report-progress"]');
    expect(habitatControls).toBeTruthy();
    expect(fieldLog).toBeTruthy();
    expect(fieldReport).toBeTruthy();
    // Closed by default in I-Spy so the habitat viewport stays unobstructed
    expect(habitatControls.hasAttribute('open')).toBe(false);
    expect(fieldLog.hasAttribute('open')).toBe(false);
    expect(fieldReport.hasAttribute('open')).toBe(false);

    for (const drawer of [habitatControls, fieldLog, fieldReport]) {
      const summary = drawer.querySelector('summary');
      expect(summary).toBeTruthy();
      expect(summary.style.minHeight).toBe('44px');
    }

    // Wing Loading sliders grouped in a collapsible inspector drawer too
    const wingHtml = renderTool('birdLab', { birdLab: { view: 'wingHunt' } });
    expect(wingHtml).toContain('data-birdlab-inspector-drawer="wing-sliders"');
  });
});

describe('Wave 5 Mega-Monolith UX & Telemetry — First Response Lab', () => {
  const src = readSource('stem_lab/stem_tool_firstresponse.js');

  it('preserves the sculpted manikin, thoracic cutaway, and compressionLab while wiring ResizeObserver to BODY3D', () => {
    expect(src).toContain('function compressionLabSettings');
    expect(src).toContain('function buildBodyScene');
    expect(src).toContain('sternum');
    expect(src).toContain('function frObserveBodyViewport');
    expect(src).toContain('frBodyResizeObserver = new ResizeObserver(');
    expect(src).toContain('frDisconnectBodyResizeObserver');
    expect(src).toContain('data-fr-body3d-dpr');
  });

  it('models 2-compartment Windkessel CPP build-up over 5-6 pushes and rapid decay on hands-off pause or leaning', () => {
    loadTool('stem_lab/stem_tool_firstresponse.js', 'firstResponse');
    const api = window.__alloFirstResponseTelemetry;
    expect(api, 'window.__alloFirstResponseTelemetry should be exported').toBeTruthy();
    expect(api.DISCLAIMER).toMatch(/Educational simulation only/i);

    const optimal = api.simulateCprHemodynamics({
      rateBpm: 110,
      depthCm: 5.5,
      recoilFraction: 1.0,
      pauseDurationSec: 0,
      durationSec: 16,
    });
    expect(optimal.samples.length).toBeGreaterThan(100);
    expect(optimal.reachesPerfusionThreshold).toBe(true);
    expect(optimal.postCompression5CppMmHg).toBeGreaterThanOrEqual(15);
    expect(optimal.steadyCppMmHg).toBeGreaterThanOrEqual(20);
    // Builds over initial compressions (starts low near rest, climbs cleanly)
    expect(optimal.samples[0].cpp).toBeLessThan(5);
    expect(optimal.postCompression5CppMmHg).toBeGreaterThan(optimal.samples[0].cpp + 12);

    // Hands-off pause (> 5-10s) rapidly decays CPP toward 0 mmHg
    const paused = api.simulateCprHemodynamics({
      rateBpm: 110,
      depthCm: 5.5,
      recoilFraction: 1.0,
      pauseStartSec: 6.5,
      pauseDurationSec: 8,
      durationSec: 18,
    });
    expect(paused.steadyCppMmHg).toBeGreaterThanOrEqual(18);
    expect(paused.pauseMinCppMmHg).not.toBeNull();
    expect(paused.pauseMinCppMmHg).toBeLessThan(5);
    expect(paused.steadyCppMmHg - paused.pauseMinCppMmHg).toBeGreaterThan(15);

    // Incomplete chest recoil / leaning raises RAP and collapses CPP
    const leaning = api.simulateCprHemodynamics({
      rateBpm: 110,
      depthCm: 5.5,
      recoilFraction: 0.35,
      pauseDurationSec: 0,
      durationSec: 16,
    });
    expect(leaning.steadyCppMmHg).toBeLessThan(optimal.steadyCppMmHg - 10);
    expect(leaning.peakCppMmHg).toBeLessThan(15);
  });

  it('generates realistic deterministic AED ECG strips for all 5 rhythms and evaluates shock-to-CPR pause', () => {
    loadTool('stem_lab/stem_tool_firstresponse.js', 'firstResponse');
    const api = window.__alloFirstResponseTelemetry;

    const vf = api.generateEcgWaveform('vf', 6, 120);
    const pvt = api.generateEcgWaveform('pvt', 6, 120);
    const pea = api.generateEcgWaveform('pea', 6, 120);
    const asystole = api.generateEcgWaveform('asystole', 6, 120);
    const nsr = api.generateEcgWaveform('nsr', 6, 120);

    expect(vf.shockable).toBe(true);
    expect(pvt.shockable).toBe(true);
    expect(pea.shockable).toBe(false);
    expect(asystole.shockable).toBe(false);
    expect(nsr.shockable).toBe(false);

    expect(pea.hasMechanicalPulse).toBe(false);
    expect(nsr.hasMechanicalPulse).toBe(true);
    expect(asystole.peakAmplitudeMv).toBeLessThan(0.04);
    expect(vf.rmsAmplitudeMv).toBeGreaterThan(0.15);
    expect(pvt.peakAmplitudeMv).toBeGreaterThan(0.8);
    expect(nsr.peakAmplitudeMv).toBeGreaterThan(0.9);
    expect(vf.disclaimer).toMatch(/Educational simulation only/i);

    // Deterministic output across repeated calls
    expect(api.generateEcgWaveform('vf', 3, 100).samples).toEqual(api.generateEcgWaveform('vf', 3, 100).samples);

    // Shock-to-resume-CPR pause evaluation
    const opt = api.evaluateShockToCprPause(3);
    const acc = api.evaluateShockToCprPause(8);
    const crit = api.evaluateShockToCprPause(12);
    expect(opt.status).toBe('optimal');
    expect(opt.ok).toBe(true);
    expect(acc.status).toBe('acceptable');
    expect(acc.ok).toBe(true);
    expect(crit.status).toBe('critical');
    expect(crit.ok).toBe(false);
    expect(opt.estimatedCppRetentionPct).toBeGreaterThan(acc.estimatedCppRetentionPct);
    expect(acc.estimatedCppRetentionPct).toBeGreaterThan(crit.estimatedCppRetentionPct);
  });

  it('renders the HiDPI Telemetry Monitor with >= 44px rhythm buttons in CPR Practice, AED, and Body3D', () => {
    loadTool('stem_lab/stem_tool_firstresponse.js', 'firstResponse');
    const aedHtml = renderTool('firstResponse', {
      firstResponse: { view: 'cprAed', cprView: 'aed', consentAccepted: true },
    });
    const host = document.createElement('div');
    host.innerHTML = aedHtml;

    const monitor = host.querySelector('[data-fr-telemetry-monitor="true"]');
    expect(monitor).toBeTruthy();
    expect(monitor.querySelector('canvas[data-fr-ecg-canvas="true"]')).toBeTruthy();
    expect(monitor.querySelector('canvas[data-fr-cpp-canvas="true"]')).toBeTruthy();
    expect(monitor.textContent).toMatch(/Educational simulation only/i);

    const rhythmButtons = [...monitor.querySelectorAll('button[data-fr-ecg-rhythm]')];
    expect(rhythmButtons.map((b) => b.getAttribute('data-fr-ecg-rhythm'))).toEqual([
      'vf', 'pvt', 'pea', 'asystole', 'nsr',
    ]);
    for (const btn of rhythmButtons) {
      expect(btn.style.minHeight).toBe('44px');
    }

    const body3dHtml = renderTool('firstResponse', {
      firstResponse: { view: 'body3d', b3dTab: 'depth', consentAccepted: true },
    });
    expect(body3dHtml).toContain('data-fr-body3d-telemetry-drawer="true"');
  });
});
