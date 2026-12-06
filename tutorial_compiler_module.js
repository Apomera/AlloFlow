(function () {
'use strict';
if (typeof window === 'undefined' || !window) return;
if (window.AlloModules && window.AlloModules.TutorialCompilerModule) { console.log('[CDN] TutorialCompilerModule already loaded, skipping'); return; }

// ============================================================================
// tutorial_compiler_module.js — SCAFFOLD (2026-07-06, handoff task #7)
// ----------------------------------------------------------------------------
// Turns AlloFlow's machine-readable Guided Mode tours into narrated tutorial
// VIDEOS, automatically, per release, in every shipped language.
//
// WHY THIS CAN EXIST CHEAPLY (the whole idea): the app already carries the
// four pieces a tutorial-video system normally has to build from scratch —
//   1. SCRIPT   → GUIDED_STEPS (human-authored { label, action, success } per
//                 step) + GUIDED_TOUR_MAP (step id → DOM anchor). This is a
//                 complete, ordered, narratable walkthrough of every complex
//                 flow, already localized through the t() layer.
//   2. STAGE    → the real app, driven deterministically through the tour
//                 (the tour engine already spotlights each anchor in order).
//   3. VOICE    → Kokoro TTS (window._kokoroTTS / callTTS) narrates locally at
//                 zero marginal cost, in 50+ languages.
//   4. CAMERA   → Video Studio's getDisplayMedia/MediaRecorder capture, and
//                 the NotebookLM→Remotion editor for compositing.
//
// Because the script is DATA, every release can regenerate every video with no
// stale tutorials, ever — and localized tutorials are nearly free.
//
// WHAT IS REAL IN THIS FILE: buildTutorialManifest + its pure helpers. They
// convert the tour data into a clean, testable tutorial script today. Feed
// them GUIDED_STEPS and GUIDED_TOUR_MAP (both live in AlloFlowANTI.txt).
//
// WHAT IS ADAPTER-DRIVEN: compileTutorial's capture→drive→narrate→composite
// pipeline. The execution order, cleanup, actual beat timing, and failure
// propagation are live here; production still needs adapters for one real
// Guided Mode flow. Build ONE feature end-to-end first (suggest 'simplified'
// — Text Adaptation, the flagship flow).
//
// TO ACTIVATE: (a) add loadModule('TutorialCompilerModule', '<cdn>/tutorial_
// compiler_module.js?v=<hash>') to the ANTI boot list; (b) enroll a build pair
// if you convert to a _source.jsx; (c) flesh out the three pipeline stages.
// ============================================================================

  var hasOwn = Object.prototype.hasOwnProperty;
  var MAX_STEPS = 200;
  var MAX_BEATS_PER_STEP = 50;

  function stripCtl(s) {
    return String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
  }
  function safeCopy(src, extra) {
    var out = {};
    if (src && typeof src === 'object') {
      Object.keys(src).forEach(function (k) {
        if (k !== '__proto__' && k !== 'constructor' && k !== 'prototype') out[k] = src[k];
      });
    }
    if (extra && typeof extra === 'object') {
      Object.keys(extra).forEach(function (k) {
        if (k !== '__proto__' && k !== 'constructor' && k !== 'prototype') out[k] = extra[k];
      });
    }
    return out;
  }

  // ── Narration: the words spoken over each step ────────────────────────────
  // A tour step becomes two narration beats — the ACTION (what to do) and the
  // SUCCESS (what just happened). tFn (the app's t()) localizes; the raw
  // English strings are the fallback so this works before i18n is wired.
  function narrationForStep(step, tFn) {
    if (!step || typeof step !== 'object') return [];
    var stepId = stripCtl(step.id || '').trim().slice(0, 120);
    var tr = function (key, fallback) {
      try {
        if (typeof tFn === 'function') {
          var v = tFn(key);
          if (typeof v === 'string' && v && v !== key) return stripCtl(v).slice(0, 2000);
        }
      } catch (_) {}
      return stripCtl(fallback || '').slice(0, 2000);
    };
    var beats = [];
    var labelFallback = typeof step.label === 'string' && step.label ? step.label : stepId;
    var actionFallback = typeof step.action === 'string' ? step.action : '';
    var successFallback = typeof step.success === 'string' ? step.success : '';
    var label = tr('guided.' + stepId + '.label', labelFallback);
    var action = tr('guided.' + stepId + '.action', actionFallback);
    var success = tr('guided.' + stepId + '.success', successFallback);
    if (action) beats.push({ kind: 'action', text: (label ? label + '. ' : '') + action });
    if (success) beats.push({ kind: 'success', text: success });
    return beats;
  }

  // ── Duration estimate: how long the narration takes to speak ──────────────
  // ~165 wpm is a comfortable instructional pace; drives the video timeline so
  // the spotlight dwells on each anchor exactly as long as its narration.
  function estimateNarrationSeconds(text, wpm) {
    var words = stripCtl(text || '').slice(0, 20000).trim().split(/\s+/).filter(Boolean).length;
    var rate = (typeof wpm === 'number' && Number.isFinite(wpm) && wpm > 0) ? Math.max(40, Math.min(600, wpm)) : 165;
    // Floor of 1.5s so a two-word beat still reads on screen.
    return Math.max(1.5, (words / rate) * 60);
  }

  // ── Manifest: the full tutorial script for one flow (or all) ──────────────
  // guidedSteps: the GUIDED_STEPS array. tourMap: GUIDED_TOUR_MAP (id→anchor).
  // opts.only: restrict to a subset of step ids (e.g. one feature's tutorial).
  // Returns { generatedFrom, totalSeconds, steps:[{ id, anchorId, label,
  //   beats:[{kind,text,seconds}], seconds }] } — ready to drive capture.
  function buildTutorialManifest(guidedSteps, tourMap, tFn, opts) {
    opts = (opts && typeof opts === 'object') ? opts : {};
    var only = Array.isArray(opts.only) ? opts.only : null;
    var wpm = opts.wpm;
    var mapObj = (tourMap && typeof tourMap === 'object') ? tourMap : null;
    var steps = (Array.isArray(guidedSteps) ? guidedSteps : [])
      .filter(function (s) { return s && typeof s.id === 'string' && stripCtl(s.id).trim().length > 0 && (!only || only.indexOf(s.id) >= 0); })
      .slice(0, MAX_STEPS)
      .map(function (s) {
        var beats = narrationForStep(s, tFn).map(function (b) {
          return { kind: b.kind, text: b.text, seconds: estimateNarrationSeconds(b.text, wpm) };
        });
        var seconds = beats.reduce(function (sum, b) { return sum + b.seconds; }, 0);
        var anchor = (mapObj && hasOwn.call(mapObj, s.id) && typeof mapObj[s.id] === 'string') ? stripCtl(mapObj[s.id]).slice(0, 160) : null;
        var localizedLabel = (typeof tFn === 'function' && s.labelKey) ? tFn(s.labelKey) : '';
        if (localizedLabel === s.labelKey) localizedLabel = '';
        var rawLabel = localizedLabel || (typeof s.label === 'string' && s.label ? s.label : s.id);
        return {
          id: stripCtl(s.id).trim().slice(0, 120),
          anchorId: anchor,
          label: stripCtl(rawLabel).slice(0, 240),
          beats: beats,
          seconds: seconds
        };
      })
      .filter(function (s) { return s.beats.length > 0; });
    var manifestLang = (typeof opts.language === 'string' && opts.language.trim())
      ? stripCtl(opts.language).trim().slice(0, 24)
      : ((typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || 'en');
    return {
      generatedFrom: 'GUIDED_STEPS',
      version: 1,
      language: manifestLang,
      stepCount: steps.length,
      totalSeconds: steps.reduce(function (sum, s) { return sum + s.seconds; }, 0),
      steps: steps
    };
  }

  function _formatVttTs(sec) {
    var s = Math.max(0, Number(sec) || 0);
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    var secs = Math.floor(s % 60);
    var ms = Math.round((s - Math.floor(s)) * 1000);
    if (ms === 1000) { ms = 0; secs += 1; if (secs === 60) { secs = 0; m += 1; if (m === 60) { m = 0; h += 1; } } }
    var pad = function (n, w) { var r = String(n); while (r.length < w) r = '0' + r; return r; };
    return pad(h, 2) + ':' + pad(m, 2) + ':' + pad(secs, 2) + '.' + pad(ms, 3);
  }

  function compileTutorialVtt(manifest) {
    var out = ['WEBVTT', ''];
    if (!manifest || typeof manifest !== 'object') return out.join('\n');
    var entries = [];
    if (Array.isArray(manifest.timeline) && manifest.timeline.length) {
      manifest.timeline.forEach(function (ev) {
        if (!ev || typeof ev !== 'object') return;
        entries.push({ start: Number(ev.startSec), end: Number(ev.endSec), text: ev.text });
      });
    } else if (Array.isArray(manifest.steps)) {
      var cursor = 0;
      manifest.steps.forEach(function (step) {
        (Array.isArray(step && step.beats) ? step.beats : []).forEach(function (beat) {
          var dur = Math.max(0.5, Number(beat && beat.seconds) || 1.5);
          entries.push({ start: cursor, end: cursor + dur, text: beat && beat.text });
          cursor += dur;
        });
      });
    }
    var n = 0;
    entries.forEach(function (e) {
      var rawText = stripCtl(e.text == null ? '' : e.text).replace(/[\r\n]+/g, ' ').replace(/-->/g, '->').trim();
      var text = rawText.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      if (!text || !Number.isFinite(e.start) || !Number.isFinite(e.end)) return;
      var start = Math.max(0, e.start);
      var end = e.end <= start ? start + 0.5 : e.end;
      n += 1;
      out.push(String(n));
      out.push(_formatVttTs(start) + ' --> ' + _formatVttTs(end));
      out.push(text);
      out.push('');
    });
    return out.join('\n');
  }

  // ── Pipeline adapter — capture → narrate/drive → composite ───────────────
  // Deterministic tour execution beats AI improv here: accuracy over fluency
  // when teaching software. Use Gemini/Codex only to DRAFT/polish the narration
  // strings offline, never to drive the UI live.
  async function compileTutorial(manifest, deps) {
    deps = (deps && typeof deps === 'object') ? deps : {};
    var log = function (m) { try { (deps.log || console.log)('[TutorialCompiler] ' + m); } catch (_) {} };
    if (!manifest || typeof manifest !== 'object' || !Array.isArray(manifest.steps) || !manifest.steps.length) {
      throw new Error('compileTutorial: empty manifest — build one with buildTutorialManifest first.');
    }
    var boundedSteps = manifest.steps.slice(0, MAX_STEPS);

    log('would compile ' + boundedSteps.length + ' step(s), ~' + Math.round(Number(manifest.totalSeconds) || 0) + 's total');
    if (typeof deps.startCapture !== 'function' || typeof deps.speak !== 'function' || typeof deps.performStep !== 'function') {
      return { ok: false, reason: 'adapters-missing', note: 'Wire deps.startCapture()/deps.speak()/deps.performStep(); add deps.composite() for a finished tutorial.' };
    }
    var session = await deps.startCapture();
    if (!session || typeof session.stop !== 'function') {
      throw new Error('compileTutorial: startCapture() must return a session with stop().');
    }
    var nowSeconds = typeof deps.now === 'function'
      ? deps.now
      : function () { return (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now()) / 1000; };
    var readNow = function (fallback) {
      try {
        var v = Number(nowSeconds());
        return Number.isFinite(v) ? v : fallback;
      } catch (_) {
        return fallback;
      }
    };
    var startedAt = readNow(0);
    var timeline = [];
    var pipelineError = null;
    var videoBlob = null;
    try {
      for (var i = 0; i < boundedSteps.length; i++) {
        var step = boundedSteps[i];
        if (!step || typeof step !== 'object') continue;
        if (typeof deps.spotlight === 'function') await deps.spotlight(step.anchorId, step.id);
        var beats = Array.isArray(step.beats) ? step.beats.slice(0, MAX_BEATS_PER_STEP) : [];
        var performed = false;
        for (var j = 0; j < beats.length; j++) {
          var beat = beats[j];
          if (!beat || typeof beat !== 'object') continue;
          // Action narration comes first; then the deterministic tour adapter
          // performs the real UI step before the success narration is spoken.
          if (!performed && beat.kind === 'success') {
            await deps.performStep(step, i);
            performed = true;
            if (timeline.length && timeline[timeline.length - 1].stepId === step.id) {
              timeline[timeline.length - 1].endSec = Math.max(timeline[timeline.length - 1].endSec, readNow(startedAt) - startedAt);
            }
          }
          var beatStart = Math.max(0, readNow(startedAt) - startedAt);
          var beatText = typeof beat.text === 'string' ? beat.text : stripCtl(beat.text == null ? '' : beat.text).slice(0, 2000);
          await deps.speak(beatText, { step: step, stepIndex: i, beat: beat, beatIndex: j });
          var beatEnd = Math.max(beatStart, readNow(startedAt) - startedAt);
          timeline.push({ stepId: step.id, kind: beat.kind, text: beatText, startSec: beatStart, endSec: beatEnd });
        }
        if (!performed) {
          await deps.performStep(step, i);
          if (timeline.length && timeline[timeline.length - 1].stepId === step.id) {
            timeline[timeline.length - 1].endSec = Math.max(timeline[timeline.length - 1].endSec, readNow(startedAt) - startedAt);
          }
        }
      }
    } catch (e) {
      pipelineError = e instanceof Error ? e : new Error(String(e || 'Tutorial compilation failed.'));
    }
    // Capture duration ends before stop()/mux finalization; encoder shutdown can
    // take seconds and must not inflate caption or tutorial timeline duration.
    var actualSeconds = Math.max(0, readNow(startedAt) - startedAt);
    try {
      videoBlob = await session.stop();
    } catch (stopError) {
      if (!pipelineError) pipelineError = stopError instanceof Error ? stopError : new Error(String(stopError || 'Capture stop failed.'));
      else pipelineError.stopError = String((stopError && stopError.message) || stopError || 'Capture stop failed.');
    }
    if (pipelineError) throw pipelineError;
    var compiledManifest = safeCopy(manifest, { actualSeconds: actualSeconds, timeline: timeline });
    var vtt = compileTutorialVtt(compiledManifest);
    if (typeof deps.composite === 'function') return await deps.composite(videoBlob, compiledManifest, { vtt: vtt });
    return { ok: true, videoBlob: videoBlob, manifest: compiledManifest, timeline: timeline, vtt: vtt };
  }

  window.AlloModules = window.AlloModules || {};
  window.AlloModules.TutorialCompiler = Object.freeze({
    narrationForStep: narrationForStep,
    estimateNarrationSeconds: estimateNarrationSeconds,
    buildTutorialManifest: buildTutorialManifest,
    compileTutorialVtt: compileTutorialVtt,
    compileTutorial: compileTutorial
  });
  window.AlloModules.TutorialCompilerModule = true;
  console.log('[TutorialCompiler] adapter-driven compiler registered (production Guided Mode adapters still required)');
})();
