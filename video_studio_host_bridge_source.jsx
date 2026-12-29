// Auto-extracted cold-path view source. Edit this file, then rebuild its CDN module.

// Extracted from AlloFlowANTI.txt (video-studio-host-bridge).
const _safeVideoHostedUrl = (raw) => {
  if (typeof raw !== 'string') return '';
  const cleaned = raw.replace(/[\x00-\x1f\x7f]/g, '').trim();
  if (!cleaned || cleaned.length > 2048) return '';
  try {
    const u = new URL(cleaned);
    const host = String(u.hostname || '').toLowerCase();
    const isLocalHttp = u.protocol === 'http:' && (host === 'localhost' || host === '127.0.0.1' || host === '[::1]');
    if ((u.protocol === 'https:' || isLocalHttp) && !u.username && !u.password) return u.href;
  } catch (_) {}
  return '';
};
const _videoStudioReducedMotion = () => (
  typeof window !== 'undefined'
  && typeof window.matchMedia === 'function'
  && window.matchMedia('(prefers-reduced-motion: reduce)').matches
);
const _ensureVideoStudioHostBridgeA11yCss = () => {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-video-studio-host-bridge-a11y-css')) return;
  try {
    const st = document.createElement('style');
    st.id = 'allo-video-studio-host-bridge-a11y-css';
    st.textContent =
      '[data-video-studio-host-bridge="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 3px solid #2563eb !important; outline-offset: 2px !important; }\n' +
      '@media (prefers-reduced-motion: reduce) { [data-video-studio-host-bridge="true"], [data-video-studio-host-bridge="true"] *, [data-video-studio-spotlight="true"] { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }\n' +
      '@media (forced-colors: active) { [data-video-studio-host-bridge="true"] { background: Canvas !important; color: CanvasText !important; border-color: CanvasText !important; } [data-video-studio-host-bridge="true"] :where(button, input, select, textarea) { background: ButtonFace !important; color: ButtonText !important; border: 2px solid ButtonText !important; } [data-video-studio-host-bridge="true"] :focus-visible, [data-video-studio-spotlight="true"] { outline: 3px solid Highlight !important; outline-offset: 2px !important; border-color: Highlight !important; } }';
    document.head.appendChild(st);
  } catch (_) {}
};
const _announceVideoStudioHostStatus = (message) => {
  const text = typeof message === 'string' ? message.trim() : '';
  if (!text) return;
  try {
    if (typeof document !== 'undefined' && document.body) {
      let region = document.getElementById('allo-video-studio-host-status');
      if (!region) {
        region = document.createElement('div');
        region.id = 'allo-video-studio-host-status';
        region.setAttribute('role', 'status');
        region.setAttribute('aria-live', 'polite');
        region.setAttribute('aria-atomic', 'true');
        region.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0';
        document.body.appendChild(region);
      }
      region.textContent = '';
      region.textContent = text;
    }
    if (typeof window !== 'undefined' && typeof window.announceToSR === 'function') window.announceToSR(text);
  } catch (_) {}
};
_ensureVideoStudioHostBridgeA11yCss();
const _videoStudioAiTextUsable = (callGemini) => {
  if (typeof window !== 'undefined') {
    const _qrMode = window.__alloQrStudentMode;
    const _qrBlocked = _qrMode === true || (_qrMode && typeof _qrMode === 'object' && (_qrMode.active === true || _qrMode.aiEnabled === false || _qrMode.allowAi === false || _qrMode.aiDisabled === true || _qrMode.aiPolicy === 'off'));
    if (
      window.__alloStudentAiDisabled === true ||
      window.__alloAiSecretsLocked === true ||
      _qrBlocked ||
      window._alloQrBlocked === true ||
      window.__alloOfflineOnly === true ||
      window.hideStudentAiFeatures === true ||
      (window.ALLOFLOW_MANAGED_AI_POLICY != null && (
        window.ALLOFLOW_MANAGED_AI_POLICY.enabled === false ||
        window.ALLOFLOW_MANAGED_AI_POLICY.version !== 1 ||
        !Array.isArray(window.ALLOFLOW_MANAGED_AI_POLICY.connections) ||
        window.ALLOFLOW_MANAGED_AI_POLICY.connections.length === 0
      ))
    ) return false;
    try {
      const sp = window.AlloModules && window.AlloModules.StudentPolicy;
      if (sp && typeof sp.isAiHidden === 'function' && sp.isAiHidden()) return false;
    } catch (_) { return false; }
  }
  if (callGemini && callGemini._alloQrBlocked === true) return false;
  if (typeof window !== 'undefined' && typeof window.__alloAiUsable === 'function') {
    try { return Boolean(window.__alloAiUsable('text', callGemini)); } catch (_) { return false; }
  }
  return Boolean(callGemini);
};
const _safePlainCopy = (obj) => {
  const out = {};
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return out;
  Object.keys(obj).forEach((k) => {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
    out[k] = obj[k];
  });
  return out;
};
const _safeVideoThumbDataUrl = (val) => {
  const s = typeof val === 'string' ? val.trim() : '';
  if (!s || s.length > 512 * 1024) return '';
  return /^data:image\/(?:png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=\s]+$/i.test(s) ? s : '';
};

function VideoStudioHostBridgeView(props) {
  const { CDNModuleGate, GUIDED_STEPS, GUIDED_TOUR_MAP, _alloCmdCtx, _alloCmdCtxRef, _officialTutorialSnapshotRef, _planRunRef, activeView, addToast, callGemini, expandedTools, generatedContent, gradeLevel, guidedModeConfigReady, history, inputText, isVideoStudioOpen, setActiveSidebarTab, setActiveView, setExpandedTools, setGeneratedContent, setGradeLevel, setHistory, setInputText, setIsVideoStudioOpen, setShowCinematicStudio, setSourceTopic, sourceTopic, t } = props;
  const [, setAiConfigTick] = React.useState(0);
  React.useEffect(() => {
    _ensureVideoStudioHostBridgeA11yCss();
    if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return undefined;
    const bump = () => setAiConfigTick((n) => (n + 1) % 1000000);
    const evs = ['alloflow:ai-config-changed', 'alloflow:student-ai-config-changed', 'alloflow:ai-key-lock-changed', 'storage'];
    evs.forEach((ev) => window.addEventListener(ev, bump));
    return () => evs.forEach((ev) => window.removeEventListener(ev, bump));
  }, []);
  const aiTextUsable = _videoStudioAiTextUsable(callGemini);
  return (
<CDNModuleGate moduleKey="VideoStudio" isOpen={isVideoStudioOpen} onClose={() => setIsVideoStudioOpen(false)} icon="🎥" displayName="Video Studio" t={t}>
            {(VideoStudio) => React.createElement(VideoStudio, {
                onClose: () => setIsVideoStudioOpen(false),
                addToast,
                t,
                callGemini: aiTextUsable ? callGemini : null,
                getCoachAiInfo: () => {
                    const profile = ((_alloCmdCtxRef && _alloCmdCtxRef.current) || (typeof _alloCmdCtx === 'function' ? _alloCmdCtx() : null))?.aiProviderProfile || {};
                    const info = {};
                    // Only these configuration labels cross the popup bridge.
                    ['backend', 'provider', 'model', 'visionModel', 'fallbackModel'].forEach(key => {
                        if (typeof profile[key] === 'string') info[key] = profile[key].replace(/[\x00-\x1f\x7f]/g, '').slice(0, 120);
                    });
                    return info;
                },
                history: history,
                sourceTopic: sourceTopic,
                onSendTranscriptToFlow: (resource) => {
                    const transcript = String(resource?.text || resource?.content || resource?.data?.transcript || '').trim();
                    if (!transcript) throw new Error('Transcript is empty.');
                    const titleBase = String(resource?.data?.title || resource?.title || 'Video transcript').replace(/\s+transcript$/i, '').trim().slice(0, 120) || 'Video transcript';
                    const captionCount = Array.isArray(resource?.data?.cues) ? resource.data.cues.length : 0;
                    const newId = Date.now().toString() + Math.random().toString(36).slice(2, 11);
                    const item = {
                        id: newId,
                        type: 'video-transcript',
                        title: `${titleBase} transcript`,
                        text: transcript,
                        content: transcript,
                        data: {
                            ..._safePlainCopy(resource?.data),
                            title: titleBase,
                            transcript
                        },
                        meta: captionCount ? `${captionCount} caption line${captionCount === 1 ? '' : 's'} from Video Studio` : 'Video Studio transcript',
                        timestamp: new Date(),
                        config: {},
                        source: 'video_studio'
                    };
                    setHistory(prev => [...(Array.isArray(prev) ? prev : []), item]);
                    setInputText(transcript);
                    setSourceTopic(titleBase);
                    setGeneratedContent(item);
                    setActiveSidebarTab('create');
                    setExpandedTools(prev => {
                        const list = Array.isArray(prev) ? prev : [];
                        return list.includes('source-input') ? list : ['source-input', ...list];
                    });
                    setActiveView('input');
                    const transcriptMsg = 'Transcript sent to Source. Use the existing quiz and support tools from there.';
                    addToast(transcriptMsg, 'success');
                    if (typeof _announceVideoStudioHostStatus === 'function') _announceVideoStudioHostStatus(transcriptMsg);
                    return { id: newId };
                },
                onSendVideoRefToFlow: (ref) => {
                    // Save the pack-safe video reference (metadata + thumbnail +
                    // optional hosted link — never bytes) as a 'video-ref' card.
                    if (!ref || ref.type !== 'videoRef') throw new Error('Not a video reference.');
                    const refTitle = String(ref.title || 'Teacher video').slice(0, 120);
                    const safeHostedUrl = _safeVideoHostedUrl(ref.hostedUrl);
                    const _rawDur = Math.max(0, Math.round(Number(ref.durationSec) || 0));
                    const safeDur = Number.isFinite(_rawDur) ? _rawDur : 0;
                    const newRefId = Date.now().toString() + Math.random().toString(36).slice(2, 11);
                    const safeRefData = _safePlainCopy(ref);
                    if ('thumbnailDataUrl' in safeRefData) safeRefData.thumbnailDataUrl = _safeVideoThumbDataUrl(safeRefData.thumbnailDataUrl);
                    const refItem = {
                        id: newRefId,
                        type: 'video-ref',
                        title: refTitle,
                        text: `${refTitle} — video (${Math.floor(safeDur / 60)}:${String(safeDur % 60).padStart(2, '0')})${safeHostedUrl ? ` — ${safeHostedUrl}` : ''}`,
                        content: '',
                        data: { ...safeRefData, hostedUrl: safeHostedUrl },
                        meta: safeHostedUrl ? 'Video Studio card · hosted link attached' : 'Video Studio card · re-attach the downloaded file to play',
                        timestamp: new Date(),
                        config: {},
                        source: 'video_studio'
                    };
                    setHistory(prev => [...(Array.isArray(prev) ? prev : []), refItem]);
                    if (typeof _announceVideoStudioHostStatus === 'function') _announceVideoStudioHostStatus('Video reference added: ' + refTitle);
                    return { id: newRefId };
                },
                onGetOfficialTutorial: async (tutorialId) => {
                    if (tutorialId !== 'text-adaptation') throw new Error('Unknown official tutorial.');
                    try { if (window.__alloLazyVideoStudio) window.__alloLazyVideoStudio(); } catch (_) {}
                    let TC = window.AlloModules && window.AlloModules.TutorialCompiler;
                    for (let waited = 0; !TC && waited < 8000; waited += 100) {
                        await new Promise(resolve => setTimeout(resolve, 100));
                        TC = window.AlloModules && window.AlloModules.TutorialCompiler;
                    }
                    if (!TC || typeof TC.buildTutorialManifest !== 'function') throw new Error('The tutorial compiler is still loading - wait a moment and try again.');
                    if (!guidedModeConfigReady) throw new Error('Guided Mode setup is still loading - retry the failed module and try again.');
                    const manifest = TC.buildTutorialManifest(GUIDED_STEPS, GUIDED_TOUR_MAP, t, { only: ['source-input', 'simplified'], wpm: 150 });
                    return { generatedFrom: manifest.generatedFrom, steps: manifest.steps };
                },
                onRunOfficialTutorial: async (tutorialId, steps, hooks) => {
                    if (tutorialId !== 'text-adaptation') throw new Error('Unknown official tutorial.');
                    if (_planRunRef.current && _planRunRef.current.running) throw new Error('AlloBot is already running a plan - stop it first.');
                    const list = (Array.isArray(steps) ? steps : []).filter(step => step && (step.id === 'source-input' || step.id === 'simplified')).slice(0, 2);
                    if (list.length !== 2) throw new Error('The Text Adaptation tutorial manifest is incomplete.');
                    const stopWanted = () => !!(_planRunRef.current?.stop || (hooks && hooks.shouldStop && hooks.shouldStop()));
                    _officialTutorialSnapshotRef.current = _officialTutorialSnapshotRef.current || {
                        inputText, generatedContent, activeView, gradeLevel, expandedTools: Array.isArray(expandedTools) ? expandedTools.slice() : []
                    };
                    _planRunRef.current = { running: true, stop: false };
                    const fixtureSource = 'Plants use sunlight, water, and carbon dioxide to make sugar through photosynthesis. Chlorophyll captures light energy in the leaves. The plant stores some sugar and releases oxygen into the air.';
                    const fixtureAdapted = '## Photosynthesis\n\nPlants make their own food. Leaves capture energy from sunlight. Roots bring in water, and leaves take in carbon dioxide from the air. The plant uses these materials to make sugar for energy. Oxygen is released back into the air.';
                    const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
                    const spotlight = async anchorId => {
                        if (typeof document === 'undefined' || !document.body) return;
                        let el = null;
                        for (let attempt = 0; !el && attempt < 20 && !stopWanted(); attempt++) { el = document.getElementById(anchorId); if (!el) await wait(100); }
                        if (!el) throw new Error('Tutorial target is not visible: ' + anchorId);
                        const reducedMotion = _videoStudioReducedMotion();
                        try { el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' }); } catch (_) {}
                        const priorOutline = el.style.outline;
                        const priorOffset = el.style.outlineOffset;
                        let cursorMarker = null;
                        let spotlightRafId = null;
                        try {
                            el.style.outline = '4px solid #f59e0b';
                            el.style.outlineOffset = '5px';
                            if (!hooks || hooks.cursorEmphasis !== false) {
                                const rect = el.getBoundingClientRect();
                                const rawLeft = Math.max(4, Math.min((window.innerWidth || 800) - 38, rect.left + rect.width / 2 - 17));
                                const rawTop = Math.max(4, Math.min((window.innerHeight || 600) - 38, rect.top + rect.height / 2 - 17));
                                const safeLeft = Number.isFinite(rawLeft) ? rawLeft : 4;
                                const safeTop = Number.isFinite(rawTop) ? rawTop : 4;
                                cursorMarker = document.createElement('div');
                                cursorMarker.setAttribute('aria-hidden', 'true');
                                cursorMarker.setAttribute('data-video-studio-spotlight', 'true');
                                cursorMarker.style.cssText = 'position:fixed;z-index:2147483000;pointer-events:none;width:34px;height:34px;border:4px solid #f59e0b;border-radius:999px;left:' + safeLeft + 'px;top:' + safeTop + 'px;box-shadow:0 0 0 8px rgba(245,158,11,.24),0 4px 16px rgba(15,23,42,.35);background:rgba(255,255,255,.2)' + (reducedMotion ? '' : ';transition:transform .25s ease,opacity .25s ease');
                                document.body.appendChild(cursorMarker);
                                if (!reducedMotion && typeof requestAnimationFrame === 'function') {
                                    spotlightRafId = requestAnimationFrame(() => { if (cursorMarker && cursorMarker.isConnected) cursorMarker.style.transform = 'scale(.72)'; });
                                }
                            }
                            await wait(650);
                        } finally {
                            if (spotlightRafId != null && typeof cancelAnimationFrame === 'function') { try { cancelAnimationFrame(spotlightRafId); } catch (_) {} }
                            if (cursorMarker) { try { cursorMarker.remove(); } catch (_) {} }
                            el.style.outline = priorOutline;
                            el.style.outlineOffset = priorOffset;
                        }
                    };
                    try {
                        for (let waited = 0; document.visibilityState !== 'visible' && waited < 15000 && !stopWanted(); waited += 250) await wait(250);
                        if (document.visibilityState !== 'visible') return { ok: false, completed: 0, reason: 'The AlloFlow tab never became visible.' };
                        let completed = 0;
                        for (let i = 0; i < list.length; i++) {
                            if (stopWanted()) return { ok: false, stopped: true, completed, reason: 'Stopped by the teacher.' };
                            const step = list[i];
                            const actionBeat = (step.beats || []).find(beat => beat.kind === 'action');
                            const successBeat = (step.beats || []).find(beat => beat.kind === 'success');
                            if (hooks && hooks.onStep) hooks.onStep(i, 'start', step.label, (actionBeat && actionBeat.text) || step.label);
                            if (step.id === 'source-input') {
                                setActiveView('input');
                                setExpandedTools(prev => {
                                    const cur = Array.isArray(prev) ? prev : [];
                                    return cur.includes('source-input') ? cur : ['source-input', ...cur];
                                });
                                setInputText(fixtureSource);
                            } else {
                                setGradeLevel('5th Grade');
                                setExpandedTools(prev => {
                                    const cur = Array.isArray(prev) ? prev : [];
                                    return cur.includes('simplified') ? cur : [...cur, 'simplified'];
                                });
                                setGeneratedContent({ id: 'official-text-adaptation-fixture', type: 'simplified', title: 'Photosynthesis - Grade 5 adaptation', data: fixtureAdapted, timestamp: new Date(), config: { gradeLevel: '5th Grade' }, source: 'official-tutorial' });
                                setActiveView('simplified');
                            }
                            await wait(900);
                            await spotlight(step.anchorId);
                            await wait(900);
                            const resultHoldMs = Math.round(Math.max(0.5, Math.min(8, Number(step.pauseAfter) || 2.2)) * 1000);
                            for (let held = 0; held < resultHoldMs && !stopWanted(); held += 100) await wait(Math.min(100, resultHoldMs - held));
                            if (hooks && hooks.onStep) hooks.onStep(i, 'done', step.label, (successBeat && successBeat.text) || (step.label + ' ready.'));
                            completed++;
                            if (stopWanted()) return { ok: false, stopped: true, completed, reason: 'Stopped by the teacher.' };
                        }
                        const tutDoneMsg = 'Official Text Adaptation tutorial finished. Video Studio is wrapping up the recording.';
                        addToast(tutDoneMsg, 'success');
                        if (typeof _announceVideoStudioHostStatus === 'function') _announceVideoStudioHostStatus(tutDoneMsg);
                        return { ok: true, completed };
                    } finally {
                        _planRunRef.current = { running: false, stop: false };
                    }
                },
                onCleanupOfficialTutorial: () => {
                    const snapshot = _officialTutorialSnapshotRef.current;
                    if (!snapshot) return false;
                    _officialTutorialSnapshotRef.current = null;
                    setInputText(snapshot.inputText);
                    setGeneratedContent(snapshot.generatedContent);
                    setActiveView(snapshot.activeView);
                    setGradeLevel(snapshot.gradeLevel);
                    setExpandedTools(snapshot.expandedTools);
                    if (typeof _announceVideoStudioHostStatus === 'function') _announceVideoStudioHostStatus('Workspace restored after official tutorial.');
                    return true;
                },                onPlanDemo: async (goal, options = {}) => {
                    // Demo Autopilot planning: reuses AlloBot's planUtterance over
                    // the live command registry (goal TEXT only goes to Gemini).
                    const AC = window.AlloModules && window.AlloModules.AlloCommands;
                    if (!AC || typeof AC.planUtterance !== 'function' || typeof AC.buildAlloCommands !== 'function' || typeof AC.validatePlan !== 'function') {
                        // AlloCommands loads eagerly at app boot — if it's absent the
                        // script is still arriving (or the CDN failed), so waiting is
                        // the honest remedy.
                        throw new Error('The command planner is still loading — wait a moment and try again.');
                    }
                    const cleanGoal = String(goal || '').slice(0, 300);
                    let steps = [];
                    if (!_videoStudioAiTextUsable(callGemini)) {
                        if (typeof AC.routeUtterance === 'function') {
                            try {
                                const m = await AC.routeUtterance(_alloCmdCtx(), cleanGoal, { allowAi: false, preview: true, signal: options.signal || null });
                                if (m && m.commandId) {
                                    const candidate = [{ commandId: m.commandId, params: m.params || {}, why: '' }];
                                    const report = AC.validatePlan(_alloCmdCtx(), candidate, { demoSafeOnly: true });
                                    if (report && report.ok) steps = candidate;
                                }
                            } catch (error) { if (error && error.name === 'AbortError') throw error; }
                        }
                        if (!steps || !steps.length) {
                            throw new Error('AI demo planning needs an AI connection — connect an AI provider in Settings or use an official tutorial.');
                        }
                    } else {
                        steps = await AC.planUtterance(_alloCmdCtx(), cleanGoal, { demoSafeOnly: true, comprehensiveDemo: true, maxSteps: 16, signal: options.signal || null });
                        if ((!steps || !steps.length) && typeof AC.routeUtterance === 'function') {
                            // Single-action demos are legitimate ("show how to open the
                            // reading library") but planUtterance requires 2+ steps — an
                            // AlloBot rule we shouldn't loosen globally. Fall back to the
                            // single-command router and wrap its match as a 1-step plan.
                            try {
                                const m = await AC.routeUtterance(_alloCmdCtx(), cleanGoal, { allowAi: true, preview: true, signal: options.signal || null });
                                if (m && m.commandId) {
                                    const candidate = [{ commandId: m.commandId, params: m.params || {}, why: '' }];
                                    const report = AC.validatePlan(_alloCmdCtx(), candidate, { demoSafeOnly: true });
                                    if (report && report.ok) steps = candidate;
                                }
                            } catch (error) { if (error && error.name === 'AbortError') throw error; }
                        }
                    }
                    if (!steps || !steps.length) return { steps: [] };
                    const cmds = AC.buildAlloCommands(_alloCmdCtxRef.current || _alloCmdCtx(), { includeGated: true });
                    return { steps: steps.map(s => {
                        const c = cmds.find(x => x.id === s.commandId);
                        return { commandId: s.commandId, params: s.params || {}, paramNames: typeof AC.getCommandContract === 'function' ? AC.getCommandContract(c || s.commandId).params : [], why: s.why || '', label: (c && c.label) || s.commandId };
                    }) };
                },
                onValidateDemoPlan: async (steps) => {
                    const AC = window.AlloModules && window.AlloModules.AlloCommands;
                    if (!AC || typeof AC.validatePlan !== 'function') throw new Error('The command readiness checker has not loaded.');
                    return AC.validatePlan(_alloCmdCtxRef.current || _alloCmdCtx(), steps, { demoSafeOnly: true });
                },
                onRunDemoPlan: async (steps, hooks, options) => {
                    // Demo Autopilot execution: one guarded runPlan call PER STEP so
                    // the demo breathes between steps (runPlan rechecks when-guards
                    // and never auto-runs destructive commands). Shares AlloBot's
                    // single-flight guard so a bot plan and a demo can't interleave.
                    const AC = window.AlloModules && window.AlloModules.AlloCommands;
                    const MAX_DEMO_STEPS = 16;
                    const rehearsal = !!(options && options.rehearsal);
                    if (!AC || typeof AC.runPlan !== 'function' || typeof AC.validatePlan !== 'function') throw new Error('The command runner has not loaded.');
                    const readiness = AC.validatePlan(_alloCmdCtxRef.current || _alloCmdCtx(), steps, { demoSafeOnly: true });
                    if (!readiness || !readiness.ok) {
                        const blocked = readiness && readiness.items && readiness.items.find(item => item.status === 'block');
                        return { ok: false, completed: 0, reason: (blocked && ((blocked.label || blocked.commandId) + ': ' + blocked.detail)) || 'This demo plan is not ready to run.' };
                    }
                    if (_planRunRef.current && _planRunRef.current.running) throw new Error('AlloBot is already running a plan — stop it first.');
                    _planRunRef.current = { running: true, stop: false };
                    const stopWanted = () => (!!_planRunRef.current?.stop || !!(hooks && hooks.shouldStop && hooks.shouldStop()));
                    const cursorMarkers = new Set();
                    const cursorRafIds = new Set();
                    const cursorTimers = new Set();
                    const emphasizeCursorTarget = (cmd, label) => {
                        if (!options || options.cursorEmphasis === false) return;
                        if (typeof document === 'undefined' || !document.body) return;
                        const needle = String(label || (cmd && cmd.label) || '').trim().toLowerCase();
                        let target = null;
                        const directId = cmd && (cmd.anchorId || cmd.targetId);
                        if (directId) target = document.getElementById(String(directId));
                        if (!target && needle) {
                            const nodes = Array.from(document.querySelectorAll('button,[role="button"],a,input,textarea,select,[data-tutorial-anchor]')).slice(0, 300);
                            target = nodes.find(node => {
                                const r = node.getBoundingClientRect();
                                if (!r.width || !r.height || r.bottom < 0 || r.right < 0 || r.top > window.innerHeight || r.left > window.innerWidth) return false;
                                const text = String(node.getAttribute('aria-label') || node.textContent || node.value || '').trim().toLowerCase();
                                return text && (text === needle || text.includes(needle) || needle.includes(text));
                            }) || null;
                        }
                        if (!target && document.activeElement && document.activeElement !== document.body) target = document.activeElement;
                        const rect = target && target.getBoundingClientRect ? target.getBoundingClientRect() : { left: (window.innerWidth || 800) / 2 - 1, top: (window.innerHeight || 600) / 2 - 1, width: 2, height: 2 };
                        const reducedMotion = _videoStudioReducedMotion();
                        const rawLeft = Math.max(4, Math.min((window.innerWidth || 800) - 36, rect.left + rect.width / 2 - 16));
                        const rawTop = Math.max(4, Math.min((window.innerHeight || 600) - 36, rect.top + rect.height / 2 - 16));
                        const safeLeft = Number.isFinite(rawLeft) ? rawLeft : 4;
                        const safeTop = Number.isFinite(rawTop) ? rawTop : 4;
                        const marker = document.createElement('div');
                        marker.setAttribute('aria-hidden', 'true');
                        marker.setAttribute('data-video-studio-spotlight', 'true');
                        marker.style.cssText = 'position:fixed;z-index:2147483000;pointer-events:none;width:32px;height:32px;border:4px solid #f59e0b;border-radius:999px;left:' + safeLeft + 'px;top:' + safeTop + 'px;box-shadow:0 0 0 8px rgba(245,158,11,.24),0 4px 16px rgba(15,23,42,.35);background:rgba(255,255,255,.18)' + (reducedMotion ? '' : ';transform:scale(1.2);transition:transform .3s ease,opacity .3s ease');
                        document.body.appendChild(marker);
                        cursorMarkers.add(marker);
                        if (!reducedMotion && typeof requestAnimationFrame === 'function') {
                            const rafId = requestAnimationFrame(() => {
                                cursorRafIds.delete(rafId);
                                if (marker.isConnected) marker.style.transform = 'scale(.7)';
                            });
                            cursorRafIds.add(rafId);
                        }
                        const t1 = setTimeout(() => {
                            cursorTimers.delete(t1);
                            if (!reducedMotion && marker.isConnected) marker.style.opacity = '0';
                            const t2 = setTimeout(() => {
                                cursorTimers.delete(t2);
                                cursorMarkers.delete(marker);
                                try { marker.remove(); } catch (_) {}
                            }, reducedMotion ? 0 : 320);
                            cursorTimers.add(t2);
                        }, 700);
                        cursorTimers.add(t1);
                    };
                    try {
                        if (rehearsal) {
                            const previewList = (Array.isArray(steps) ? steps : []).slice(0, MAX_DEMO_STEPS);
                            let previewCompleted = 0;
                            for (let i = 0; i < previewList.length; i++) {
                                if (stopWanted()) return { ok: false, stopped: true, completed: previewCompleted, reason: 'Rehearsal stopped by the teacher.' };
                                const readyItem = (Array.isArray(readiness.items) && readiness.items[i]) || {};
                                const previewLabel = readyItem.label || (previewList[i] && previewList[i].commandId) || ('Step ' + (i + 1));
                                try { if (hooks && hooks.onStep) hooks.onStep(i, 'start', previewLabel, 'Checking: ' + previewLabel + '.'); } catch (_) {}
                                await new Promise(resolve => setTimeout(resolve, 220));
                                if (stopWanted()) return { ok: false, stopped: true, completed: previewCompleted, reason: 'Rehearsal stopped by the teacher.' };
                                try { if (hooks && hooks.onStep) hooks.onStep(i, 'done', previewLabel, readyItem.detail || 'Command and prerequisites are ready.'); } catch (_) {}
                                previewCompleted++;
                                await new Promise(resolve => setTimeout(resolve, 500));
                            }
                            return { ok: true, completed: previewCompleted, rehearsal: true };
                        }
                        // The teacher just picked the tab in the share dialog — wait
                        // until this tab is actually visible before driving it.
                        for (let waited = 0; document.visibilityState !== 'visible' && waited < 15000 && !stopWanted(); waited += 250) {
                            await new Promise(r => setTimeout(r, 250));
                        }
                        if (stopWanted()) return { ok: false, stopped: true, completed: 0, reason: 'Stopped before the demo began.' };
                        if (document.visibilityState !== 'visible') {
                            return { ok: false, completed: 0, reason: 'The AlloFlow tab never became visible, so no automatic actions were run.' };
                        }
                        const demoStartMsg = '🎬 Demo Autopilot is driving AlloFlow — Video Studio is recording.';
                        addToast(demoStartMsg, 'info');
                        if (typeof _announceVideoStudioHostStatus === 'function') _announceVideoStudioHostStatus('Demo Autopilot started.');
                        const list = (Array.isArray(steps) ? steps : []).slice(0, MAX_DEMO_STEPS);
                        let completed = 0;
                        // Post-run objective audit reads these flags: only primitives,
                        // capped, from the LIVE ctx (the ref tracks renders). Booleans
                        // like contentLoaded are exactly the evidence "did the goal
                        // land" needs, and nothing student-authored fits in 60 chars
                        // of whitelisted primitive — long strings are dropped.
                        const ALLOWED_AUDIT_STRING_KEYS = new Set([
                            'activeView', 'activeSidebarTab', 'commandAudience', 'voiceSessionStatus',
                            'readingTheme', 'gradeLevel', 'leveledTextLanguage', 'saveType',
                            'activeResourceType', 'generatedType', 'mode', 'language'
                        ]);
                        const SENSITIVE_AUDIT_KEY_RE = /(?:sessionCode|token|secret|key|url|topic|inputText|nickname|student|email|phone|password)/i;
                        const stateSummaryForAudit = () => {
                            try {
                                const liveCtx = _alloCmdCtxRef.current || _alloCmdCtx();
                                if (!liveCtx || typeof liveCtx !== 'object') return null;
                                const summary = {};
                                let kept = 0;
                                for (const key of Object.keys(liveCtx)) {
                                    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
                                    if (SENSITIVE_AUDIT_KEY_RE.test(key)) continue;
                                    const value = liveCtx[key];
                                    if (typeof value === 'boolean' || (typeof value === 'number' && Number.isFinite(value)) || (typeof value === 'string' && ALLOWED_AUDIT_STRING_KEYS.has(key) && value.length <= 60)) {
                                        summary[key] = value;
                                        if (++kept >= 60) break;
                                    }
                                }
                                return summary;
                            } catch (_) { return null; }
                        };
                        for (let i = 0; i < list.length; i++) {
                            if (stopWanted()) return { ok: false, stopped: true, completed, reason: 'Stopped by the teacher.' };
                            let completionEvent = null;
                            // Read the ctx through the REF, like the voice loop does.
                            // _alloCmdCtx is a plain render-body closure over state
                            // (generatedContent, inputText, hasSourceOrAnalysis...), and
                            // this async loop holds the closure from the render that was
                            // current when Record was pressed. Every step after the first
                            // therefore saw pre-demo app state, so a plan whose later step
                            // is unlocked by an earlier one ("make a glossary, then open
                            // flashcards") passed preflight and then failed mid-recording:
                            // runPlan rebuilds the menu from ctx and drops commands whose
                            // when-guard still reads false. The palette re-invokes
                            // _alloCmdCtx() every render and that assigns _alloCmdCtxRef,
                            // so the ref tracks live state.
                            const r = await AC.runPlan(() => (_alloCmdCtxRef.current || _alloCmdCtx()), [list[i]], {
                                shouldStop: stopWanted,
                                // Recording runs can afford patience: the default 3-minute
                                // completion ceiling killed demos whose generation step was
                                // slow-but-honest (image gen, throttle retries). The popup's
                                // bridge waits 30 minutes and its continuation flow handles
                                // genuine timeouts, so give steps 5 minutes here.
                                timeoutMs: 300000,
                                signal: options && options.signal,
                                onStep: (j, phase, cmd, narr) => {
                                    const label = (cmd && cmd.label) || list[i].commandId;
                                    if (phase === 'done') completionEvent = { label, narration: narr || '' };
                                    else {
                                        emphasizeCursorTarget(cmd, label);
                                        try { if (hooks && hooks.onStep) hooks.onStep(i, phase, label, narr || ''); } catch (_) {}
                                    }
                                }
                            });
                            if (!r || !r.ok) {
                                const failReason = (r && r.reason) || ('Step ' + (i + 1) + ' did not finish.');
                                const stoppedByTeacher = !!(r && r.stopped);
                                // Steering juncture: a failed step no longer hard-ends the
                                // run. The popup pauses the recording (so the pause never
                                // reaches the video) and asks the teacher retry / skip /
                                // stop. Bounded: silence for 4 minutes, a stop request, or
                                // a rejected hook all collapse to the old stop behavior.
                                if (!stoppedByTeacher && hooks && typeof hooks.onDecision === 'function') {
                                    const choice = await new Promise(resolve => {
                                        let done = false;
                                        let guard = null;
                                        const finish = v => { if (!done) { done = true; clearInterval(guard); resolve(v === 'retry' || v === 'skip' ? v : 'stop'); } };
                                        const startedWaiting = Date.now();
                                        guard = setInterval(() => { if (stopWanted() || Date.now() - startedWaiting > 240000) finish('stop'); }, 250);
                                        Promise.resolve().then(() => hooks.onDecision({ index: i, label: list[i].commandId, reason: failReason, timedOut: !!(r && r.timedOut) })).then(finish, () => finish('stop'));
                                    });
                                    if (choice === 'retry') { i--; continue; }
                                    if (choice === 'skip') continue;
                                    return { ok: false, completed, stopped: true, timedOut: !!(r && r.timedOut), reason: failReason, stateSummary: stateSummaryForAudit() };
                                }
                                return { ok: false, completed, stopped: stoppedByTeacher, timedOut: !!(r && r.timedOut), reason: failReason, stateSummary: stateSummaryForAudit() };
                            }
                            const resultHoldMs = Math.round(Math.max(0.5, Math.min(8, Number(list[i].pauseAfter) || 2.2)) * 1000);
                            for (let held = 0; held < resultHoldMs && !stopWanted(); held += 100) await new Promise(resolve => setTimeout(resolve, Math.min(100, resultHoldMs - held)));
                            const done = completionEvent || { label: list[i].commandId, narration: 'Step complete.' };
                            try { if (hooks && hooks.onStep) hooks.onStep(i, 'done', done.label, done.narration); } catch (_) {}
                            completed++;
                            if (stopWanted()) return { ok: false, stopped: true, completed, reason: 'Stopped by the teacher.' };
                        }
                        const demoDoneMsg = '🎉 Demo finished — Video Studio is wrapping up the recording.';
                        addToast(demoDoneMsg, 'success');
                        if (typeof _announceVideoStudioHostStatus === 'function') _announceVideoStudioHostStatus('Demo finished. Video Studio is wrapping up the recording.');
                        return { ok: true, completed, stateSummary: stateSummaryForAudit() };
                    } finally {
                        cursorRafIds.forEach(id => { try { if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(id); } catch (_) {} });
                        cursorRafIds.clear();
                        cursorTimers.forEach(id => { try { clearTimeout(id); } catch (_) {} });
                        cursorTimers.clear();
                        cursorMarkers.forEach(marker => { try { marker.remove(); } catch (_) {} });
                        cursorMarkers.clear();
                        _planRunRef.current = { running: false, stop: false };
                    }
                },
                onOpenCinematicStudio: () => { setIsVideoStudioOpen(false); setShowCinematicStudio(true); }
            })}
        </CDNModuleGate>
  );
}
