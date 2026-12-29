import {ExpeditionKitPicker} from './lesson_board_tactics_ui.jsx';
import * as engine from './lesson_board_engine.js';
import {makeWaterworksBoard,WATERWORKS_SOURCE} from './lesson_board_demo.js';
import {makeWaterworksExpedition} from './lesson_board_expeditions.js';
import {WaterworksExpeditionPicker} from './lesson_board_expeditions_ui.jsx';
import { prepareSupport, hasSupport, readSupport, saveSupport, liveSupport } from './lesson_board_support.js';
import { BoardSupportSetup } from './lesson_board_support_ui.jsx';
import {useBoardScenery,useSceneryPreference,BoardSceneryPreference,BoardSceneryStatus} from './lesson_board_scenery_generation.jsx';
import { writeBoardDocument, receivedBoardResponses, boardRequests } from './lesson_board_live.js';
import { privateTransport, answerPath, answersCollectionPath, hostPath, splitAnswers, withPrivateAnswers, withOwnAnswer, isPermissionError, clearPrivateAnswers } from './lesson_board_private.js';
import { waitForBoardDelivery, useBoardOnline } from './lesson_board_delivery.js';
import { BoardSessionGuide, BoardTeacherConnection } from './lesson_board_session_guide.jsx';
import { assessmentCoverage, coverageSnapshot } from './lesson_board_coverage.js';
import { rolesConfig } from './lesson_board_roles.js';
import { CoveragePanel, ReportLibrary } from './lesson_board_followthrough.jsx';
import { readLibrary, saveBoard, removeBoard, replaceSavedBoard, restoreSolo, soloStorageKey, soloStatus, readSolo, saveSolo, soloWorkspace } from './lesson_board_storage.js';
import { useBoardEscape } from './lesson_board_accessibility.js';
import { BoardTransfer, BoardDownload } from './lesson_board_library.jsx';
import { BoardAuthoring } from './lesson_board_authoring.jsx';
import { BoardSetupGuide, BoardMissionPicker, BoardTravelPicker, BoardBlueprint } from './lesson_board_setup.jsx';
import { BoardView, Activity, Styles, tr } from './lesson_board_ui.jsx';
import { errorText } from './lesson_board_errors.js';
import { BoardTeacherPreview } from './lesson_board_preview.jsx';
import { BoardRefine, BoardVersions, GenerationReport, DraftRecovery } from './lesson_board_refine.jsx';
import { boardChanges, balanceAnswerPositions } from './lesson_board_quality.js';
import { learningReport, saveReport } from './lesson_board_results.js';
import { recordResponses, recordReveal, readResponses } from './lesson_board_responses.js';
const _lbIsSharedStudentDevice = () => {
  try {
    if (typeof window === 'undefined') return false;
    const qm = window.__alloQrStudentMode;
    const qrActive = qm === true || (qm && typeof qm === 'object' && qm.active === true);
    return window.__alloStudentView === true || window.__alloLearnerRoleActive === true || qrActive || window.__alloIndependentMode === true;
  } catch (_) { return false; }
};
const deviceStorage = () => {
  try {
    if (typeof window === 'undefined') return null;
    if (_lbIsSharedStudentDevice()) return window.sessionStorage || null;
    return window.localStorage || null;
  } catch (_) { return null; }
};
import { useRoomDialog, rovingButtonsKeyDown } from './connected_escape_room_accessibility.jsx';
const React = window.React;
const { useState, useEffect, useRef } = React;
const runtime = { checks: new Map(), locks: new Set(), listeners: new Set(), errors: new Map(), emit() { this.listeners.forEach(fn => fn()); } };
// Teacher-side keyed board cache: live sessions publish an answer-stripped board on the shared
// document so learners never receive unrevealed keys; the host grades against this authoritative
// teacher-local copy (also persisted privately to boardHost/{attemptId} when Firestore rules allow).
const _lbHostBoardCache = (typeof window !== 'undefined' ? (window.__alloLessonBoardHostCache = window.__alloLessonBoardHostCache || Object.create(null)) : Object.create(null));
const _lbHostCacheKey = (appId, code, attemptId) => 'allo-lb-host-board:' + [appId || '', code || '', attemptId || ''].join(':');
const _saveTeacherBoard = (appId, code, attemptId, fullBoard) => {
  if (!attemptId || !fullBoard || fullBoard.answersStripped) return;
  const k = _lbHostCacheKey(appId, code, attemptId);
  try { _lbHostBoardCache[k] = fullBoard; } catch (_) {}
  try { if (typeof sessionStorage !== 'undefined') sessionStorage.setItem(k, JSON.stringify(fullBoard)); } catch (_) {}
};
const _loadTeacherBoard = (appId, code, attemptId) => {
  if (!attemptId) return null;
  const k = _lbHostCacheKey(appId, code, attemptId);
  const mem = Object.prototype.hasOwnProperty.call(_lbHostBoardCache, k) ? _lbHostBoardCache[k] : null;
  if (mem && !mem.answersStripped && !engine.validateBoard(mem).length) return mem;
  try {
    const raw = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(k) : null;
    if (raw && raw.length < 40000) {
      const parsed = JSON.parse(raw, (key, value) => (key === '__proto__' || key === 'constructor' || key === 'prototype') ? undefined : value);
      if (parsed && !parsed.answersStripped && !engine.validateBoard(parsed).length) {
        _lbHostBoardCache[k] = parsed;
        return parsed;
      }
    }
  } catch (_) {}
  return null;
};
const _clearTeacherBoard = (appId, code, attemptId) => {
  if (!attemptId) return;
  const k = _lbHostCacheKey(appId, code, attemptId);
  try { delete _lbHostBoardCache[k]; } catch (_) {}
  try { if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem(k); } catch (_) {}
};
const _resolveTeacherBoard = (appId, code, state, hostDoc) => {
  if (!state?.board) return null;
  if (!state.board.answersStripped) return state.board;
  const cached = _loadTeacherBoard(appId, code, state.attemptId);
  if (cached) return cached;
  if (hostDoc?.board && !hostDoc.board.answersStripped && !engine.validateBoard(hostDoc.board).length) {
    _saveTeacherBoard(appId, code, state.attemptId, hostDoc.board);
    return hostDoc.board;
  }
  return state.board;
};
const connection = (appId, code) => { const fb = window.__alloFirebase || {}, db = fb.db || window.__alloShared?.db; if (!db || !fb.doc || !fb.updateDoc || !appId || !code) throw Error('The live session connection is unavailable.'); return { fb, ref: fb.doc(db, 'artifacts', appId, 'public', 'data', 'sessions', code) }; };
const scopeOf = (appId, code, state) => [appId, code, state?.attemptId].join(':');
const runPatch = (state, patch) => Object.fromEntries(Object.entries(patch).map(([path, value]) => ['escapeRoomState.teamProgress.All.boardRuns.' + state.attemptId + '.' + path, value]));
const applyDocument = (data, patch) => engine.merge(data, patch);
const LIVE_LIMIT = 76000;
const checkSize = data => { if (JSON.stringify(data).length > LIVE_LIMIT) throw Error('This session is near its storage limit. End the board (the class results are saved on this device first) and start a fresh session before continuing.'); };
// Room a full class game needs after launch, measured on simulated games: action slots, compact
// records and the open move's responses grow by about 700 characters per learner, plus 2,500.
const liveReserve = learners => 2500 + 700 * learners;
function useRuntime(scope) { const [, tick] = useState(0); useEffect(() => { const fn = () => tick(n => n + 1); runtime.listeners.add(fn); fn(); return () => runtime.listeners.delete(fn); }, []); return { busy: runtime.locks.has(scope), error: runtime.errors.get(scope) || '', check: runtime.checks.get(scope) || 0 }; }
function Confirmation({ title, message, confirm, onConfirm, onCancel, busy, t }) {
  const cancel = useRef(null), trigger = useRef(document.activeElement), group = useRef(null);
  useBoardEscape(group, () => { if (!busy) onCancel(); });
  useEffect(() => { cancel.current?.focus(); return () => { if (trigger.current?.isConnected) trigger.current.focus(); }; }, []);
  return <div ref={group} className="lb-notice" role="group" aria-label={title}><h3>{title}</h3><p>{message}</p><div className="lb-row"><button type="button" disabled={busy} onClick={onConfirm}>{confirm}</button><button type="button" ref={cancel} disabled={busy} onClick={onCancel}>{tr(t, 'cancel', 'Cancel')}</button></div></div>;
}
export function LessonBoardSolo({ board, user, appId, onBack, preview = false, source, language, coverage, support:providedSupport, t }) {
  const uid = user?.uid || 'local', storageKey = preview ? '' : soloStorageKey(board, appId, uid), scope = (preview ? 'preview:' : '') + soloStorageKey(board, appId, uid), scopeRef = useRef(scope);
  scopeRef.current = scope;
  const boardSupport = React.useMemo(() => { try { return providedSupport !== undefined ? prepareSupport(providedSupport,board) : readSupport(deviceStorage(),board,appId,uid).support; } catch (_) { return null; } },[board,providedSupport,appId,uid]);
  const readCurrent = () => { let legacy; try { legacy = sessionStorage; } catch (_) {} try { return readSolo(deviceStorage(), board, appId, uid, legacy); } catch (_) { return { status: 'unavailable', revision: undefined }; } };
  const initialState = () => {
    const saved = preview ? { status: 'memory', revision: null } : readCurrent(), run = saved.run || engine.emptyRun();
    return { ...saved, reportAttemptId: saved.reportAttemptId || engine.identity('learning'), scope, run, workspace: saved.workspace || soloWorkspace(board, run), issue: '', dirty: false };
  };
  const [state, setState] = useState(initialState), current = useRef(state), [error, setError] = useState(''), [confirm, setConfirm] = useState(null), [reset, setReset] = useState(0);
  if (state.scope === scope) current.current = state;
  const install = next => { current.current = next; setState(next); };
  useEffect(() => { if (current.current.scope !== scope) { install(initialState()); setError(''); setConfirm(null); setReset(n => n + 1); } }, [scope]);
  const persist = (next, options = {}) => {
    if (scopeRef.current !== scope || current.current.scope !== scope) return false;
    if (preview || current.current.status === 'memory') { install({ ...next, status: 'memory', dirty: false, issue: '' }); return true; }
    let saved;
    try { saved = saveSolo(deviceStorage(), board, appId, uid, { run: next.run, workspace: next.workspace, reportAttemptId: next.reportAttemptId, expectedRevision: options.revision !== undefined ? options.revision : current.current.revision }); }
    catch (_) { saved = { status: 'unavailable' }; }
    // Keep the same run object when only the workspace changed, so memoized board views do not replay history on every click.
    if (saved.status === 'saved') { const prior = current.current.run, run = prior && JSON.stringify(prior) === JSON.stringify(saved.run) ? prior : saved.run; install({ ...next, ...saved, run, scope, dirty: false, issue: '' }); return true; }
    const kept = options.keepOnFailure ? current.current : next;
    install({ ...kept, status: saved.status === 'conflict' ? 'conflict' : 'unavailable', dirty: true, issue: options.keepOnFailure ? tr(t, 'solo_restart_unsaved', 'The restart could not be saved. Your current progress has been kept.') : saved.status === 'invalid' ? tr(t, 'solo_invalid_save', 'This progress could not be saved. Your current game is still open.') : '' });
    return false;
  };
  useEffect(() => { if (state.scope === scope && state.status === 'legacy') persist(current.current); }, [scope, state.status]);
  useEffect(() => {
    if (!storageKey) return;
    const changed = event => {
      if ((event.key !== storageKey && event.key !== null) || current.current.scope !== scope || current.current.status === 'memory') return;
      if (event.key === null || event.newValue !== current.current.revision) { install({ ...current.current, status: 'conflict', issue: '' }); setConfirm(null); }
    };
    window.addEventListener('storage', changed);
    return () => window.removeEventListener('storage', changed);
  }, [scope]);
  const action = fn => {
    if (confirm || ['corrupt', 'conflict'].includes(current.current.status)) return;
    try { setError(''); const run = fn(current.current.run), workspace = soloWorkspace(board, run, current.current.workspace); persist({ ...current.current, run, workspace }); }
    catch (failure) { setError(errorText(t, failure)); }
  };
  const answer = value => action(run => {
    const requestId = engine.requestId ? engine.requestId(run, 'answer') : engine.identity('answer');
    const req = { attemptId: 'solo', turn: run.turn, requestId, kind: 'answer', targetId: engine.stepOf(run).targetId, value };
    const answered = engine.merge(run, engine.processAction(board, run, req, 'solo', { attemptId: 'solo', active: true }));
    const resolved = engine.merge(answered, engine.resolve(board, answered, { solo: {} }, { dice: engine.rollDice(2) }));
    if (!preview) recordResponses(deviceStorage(), { appId, owner: uid, attemptId: current.current.reportAttemptId }, req.targetId, { solo: value });
    return resolved;
  });
  const resumeSaved = () => {
    const saved = readCurrent();
    if (['saved', 'legacy'].includes(saved.status)) { install({ ...saved, reportAttemptId: saved.reportAttemptId || current.current.reportAttemptId || engine.identity('learning'), scope, issue: '', dirty: false }); setError(''); setReset(n => n + 1); }
    else if (saved.status === 'empty') { setConfirm({ kind: 'restart', revision: null }); }
    else install({ ...current.current, ...saved, issue: '', dirty: true });
  };
  const offerReplacement = () => {
    const saved = readCurrent();
    if (saved.status === 'unavailable') { install({ ...current.current, issue: tr(t, 'solo_check_failed', 'Saved progress could not be checked. Retry when browser storage is available.') }); return; }
    setConfirm({ kind: 'replace', revision: saved.revision });
  };
  const confirmAction = () => {
    const next = confirm.kind === 'restart' ? { ...current.current, reportAttemptId: engine.identity('learning'), run: engine.emptyRun(), workspace: soloWorkspace(board, engine.emptyRun()) } : current.current;
    const success = persist(next, { revision: confirm.revision, keepOnFailure: true });
    if (success) { setReset(n => n + 1); setError(''); }
    setConfirm(null);
  };
  if (state.scope !== scope) return <p role="status">{tr(t, 'opening_solo', 'Opening solo board…')}</p>;
  const blocked = ['corrupt', 'conflict'].includes(state.status), unsaved = ['unavailable', 'memory'].includes(state.status);
  const saveStatus = <span data-solo-save-status>{preview ? tr(t, 'preview_label', 'Practice preview') : state.status === 'saved' ? tr(t, 'solo_device_saved', 'Solo · saved on this device') : state.status === 'empty' ? tr(t, 'solo_device_ready', 'Solo · progress will save on this device as you play') : state.status === 'legacy' ? tr(t, 'solo_migrating', 'Moving this tab’s progress to this device…') : tr(t, 'solo_not_saved', 'Solo · current progress is not saved')}</span>;
  const soloControls = <div className="lb-row" data-lb-solo-controls="true" onKeyDown={rovingButtonsKeyDown}><button type="button" onClick={onBack}>{tr(t, 'back_setup', 'Back to board setup')}</button><button type="button" onClick={() => setConfirm({ kind: 'restart', revision: state.revision })}>{preview ? tr(t, 'reset_preview', 'Reset preview') : tr(t, 'restart_solo', 'Restart solo board')}</button>{board.playStyle !== 'tabletop' && saveStatus}{source && <BoardDownload support={boardSupport} board={board} source={source} language={language} t={t}/>}</div>;
  return <>
    {board.playStyle === 'tabletop' ? <details className="lb-game-menu" data-tabletop-game-menu><summary>{tr(t,'tabletop_game_menu','Game menu')}{saveStatus}</summary>{soloControls}</details> : soloControls}
    {error && <p className="lb-notice" role="alert">{error}</p>}
    {!preview && (blocked || unsaved || state.issue) && <div className="lb-notice" data-solo-save-recovery>
      <div role={blocked ? 'alert' : 'status'}>
        <p>{state.status === 'conflict' ? tr(t, 'solo_save_conflict', 'Another tab changed this saved game. Choose which progress to use before continuing.') : state.status === 'corrupt' ? tr(t, 'solo_corrupt_save', 'Your saved solo game could not be restored. The saved data has been kept.') : state.status === 'memory' ? tr(t, 'solo_memory_mode', 'Playing without saving. Keep this page open; closing it will lose this game’s progress.') : tr(t, 'solo_device_unavailable', 'Progress could not be saved on this device. Keep this page open and retry saving.')}</p>
        {state.issue && <p>{state.issue}</p>}
      </div>
      <div className="lb-row">
        {state.status === 'conflict' && <><button type="button" disabled={!!confirm} onClick={resumeSaved}>{tr(t, 'solo_load_saved', 'Resume saved progress')}</button><button type="button" disabled={!!confirm} onClick={offerReplacement}>{tr(t, 'solo_replace_saved', 'Keep this game and replace save')}</button></>}
        {state.status === 'corrupt' && <button type="button" disabled={!!confirm} onClick={() => setConfirm({ kind: 'restart', revision: state.revision })}>{tr(t, 'new_local', 'Start a new local game')}</button>}
        {state.status === 'unavailable' && <button type="button" disabled={!!confirm} onClick={() => persist(current.current)}>{tr(t, 'solo_retry_save', 'Retry saving progress')}</button>}
        {state.status !== 'memory' && <button type="button" disabled={!!confirm} onClick={() => { install({ ...current.current, status: 'memory', dirty: false, issue: '' }); setError(''); }}>{tr(t, 'solo_without_save', 'Play without saving')}</button>}
      </div>
    </div>}
    {confirm && <Confirmation t={t} title={confirm.kind === 'replace' ? tr(t, 'solo_replace_title', 'Replace the saved progress?') : tr(t, 'restart_title', 'Restart this board?')} message={confirm.kind === 'replace' ? tr(t, 'solo_replace_notice', 'Save this open game over the other saved progress on this device? Other tabs will need to resume this version.') : tr(t, 'restart_solo_notice', 'This resets your local progress and unfinished settings. The board stays available.')} confirm={confirm.kind === 'replace' ? tr(t, 'solo_replace_confirm', 'Replace saved progress') : tr(t, 'reset_progress', 'Reset my progress')} onCancel={() => setConfirm(null)} onConfirm={confirmAction}/>}
    <BoardView support={boardSupport} key={scope + ':' + reset} board={board} run={state.run} busy={blocked || !!confirm} roster={{ solo: { name: user?.displayName || tr(t,'you','You') } }} reportContext={{ appId, owner: uid, preview, mode: 'solo', attemptId: state.reportAttemptId, coverage }} onReveal={id => { if (!preview) recordReveal(deviceStorage(), { appId, owner: uid, attemptId: state.reportAttemptId }, id, 'solo'); }} workspaceSnapshot={state.workspace} onWorkspaceChange={workspace => { if (scopeRef.current === scope && !confirm && !['corrupt', 'conflict'].includes(current.current.status)) persist({ ...current.current, workspace }); }} onMove={(id,funding,route) => action(run => engine.merge(run, engine.begin(board, run, id,funding,route)))} onAnswer={answer} onRetry={() => action(run => engine.merge(run, engine.retry(board, run)))} onFieldChoice={choice => action(run => engine.merge(run, engine.chooseFieldOpportunity(board,run,choice)))} onAdvance={() => action(run => engine.merge(run, engine.advance(board, run)))} t={t}/>
  </>;
}

const _lbAiUsable = (kind, fn) => {
  try {
    if (typeof fn !== 'function' || fn._alloQrBlocked === true) return false;
    if (typeof window !== 'undefined') {
      if (window.__alloOfflineOnly === true || window.__alloStudentAiDisabled === true || window.__alloAiSecretsLocked === true || window._alloQrBlocked === true || window.hideStudentAiFeatures === true) return false;
      const qm = window.__alloQrStudentMode;
      if (qm === true || (qm && typeof qm === 'object' && (qm.active === true || qm.aiDisabled === true || qm.aiPolicy === 'off' || qm.allowAi === false || qm.aiEnabled === false))) return false;
      const mp = window.ALLOFLOW_MANAGED_AI_POLICY;
      if (mp && typeof mp === 'object' && (mp.enabled === false || mp.disabled === true || mp.allowAi === false || mp.aiEnabled === false || mp.mode === 'disabled' || mp.mode === 'off' || (Array.isArray(mp.connections) && mp.connections.length === 0))) return false;
      const sp = window.StudentPolicy || (window.AlloModules && window.AlloModules.StudentPolicy);
      if (sp && typeof sp === 'object' && (sp.disabled === true || sp.aiDisabled === true || sp.allowAi === false || sp.aiEnabled === false || (typeof sp.isAiHidden === 'function' && sp.isAiHidden()) || (typeof sp.isAiAllowed === 'function' && !sp.isAiAllowed(kind || 'text')))) return false;
      if (typeof window.__alloAiUsable === 'function') return !!window.__alloAiUsable(kind || 'text', fn);
    }
    return true;
  } catch (_) { return false; }
};

export function LessonBoardSetup({ inputText, generatedContent, language: requestedLanguage = 'English', callGemini, callImagen, history = [], user, appId, activeSessionCode, sessionData, allowLive = true, onClose, onLaunched, t }) {
  // Learner AI off (null or blocked fn): hide Generate/Refine; the ready-made sample still works.
  const textAi = _lbAiUsable('text', callGemini);
  // Scenery art: the host decides image AI (blocked fns are truthy; local text backends have no images).
  const sceneryImagen = _lbAiUsable('images', callImagen) ? callImagen : null;
  const [useClassRoles, setUseClassRoles] = useState(false);
  const [playStyle,setPlayStyle] = useState('tabletop');
  const [importContext, setImportContext] = useState(null), nativeSource = engine.sourceText(inputText, generatedContent), nativeScope = requestedLanguage + ':' + nativeSource, nativeScopeRef = useRef(nativeScope);
  const source = importContext?.source ?? nativeSource, language = importContext?.language ?? requestedLanguage, scope = JSON.stringify([language,source,appId || '',user?.uid || '',activeSessionCode || '']), dialog = useRef(null), closeRef = useRef(onClose), scopeRef = useRef(scope), request = useRef(0), generationBusy = useRef(null), mounted = useRef(true);
  scopeRef.current = scope; useRoomDialog(dialog, closeRef);
  useEffect(() => { if (nativeScopeRef.current !== nativeScope) { nativeScopeRef.current = nativeScope; setImportContext(null); } }, [nativeScope]);
  const [board, setBoard] = useState(null), [library, setLibrary] = useState([]), [stage, setStage] = useState(''), [error, setError] = useState(''), [notice, setNotice] = useState(''), [theme, setTheme] = useState(''), [level, setLevel] = useState(''), [goal, setGoal] = useState('core'), [playing, setPlaying] = useState(''), [choice, setChoice] = useState(null);
  const [repairInfo, setRepairInfo] = useState(null), [versions, setVersions] = useState([]), [report, setReport] = useState(null), [failure, setFailure] = useState(null), [chancePref, setChancePref] = useState(true), manual = useRef(false);
  const [supportState,setSupportState] = useState(null),[supportBusy,setSupportBusy] = useState(false),[vocabularyState,setVocabulary] = useState(null), vocabulary=vocabularyState?.scope===scope?vocabularyState.terms:[], supportScope=scope+':'+JSON.stringify(board), support=supportState?.scope===supportScope?supportState.value:null;
  const pendingNoticeRef = useRef('');
  const receiveSupport=(value,revision,targetBoard)=>{const targetScope=targetBoard?scope+':'+JSON.stringify(targetBoard):supportScope;setSupportState(previous=>({scope:targetScope,value,revision:revision!==undefined?revision:previous?.scope===targetScope?previous.revision:undefined}));};
  const sceneryPreference=useSceneryPreference(appId,user?.uid||'local');
  const scenery=useBoardScenery({board,scope,supportState,supportBusy,playing,library,appId,uid:user?.uid||'local',callImagen:sceneryImagen,onSupport:receiveSupport});
  const closeDialog = () => { scenery.cancel(true); request.current++; clearTimeout(generationBusy.current?.timer); generationBusy.current = null; onClose?.(); };
  closeRef.current = closeDialog;
  const keepSupport=valid=>{if(!support)return; if(!hasSupport(support)&&supportState?.revision===null)return;const saved=saveSupport(deviceStorage(),valid,appId,user?.uid||'local',support,supportState?.revision);receiveSupport(saved.support,saved.revision,valid);};
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; request.current++; clearTimeout(generationBusy.current?.timer); generationBusy.current = null; }; }, []);
  useEffect(() => { clearTimeout(generationBusy.current?.timer); generationBusy.current = null; request.current++; setStage(''); setError(''); const nextNotice = pendingNoticeRef.current; pendingNoticeRef.current = ''; setNotice(nextNotice); setBoard(null); setLibrary([]); setPlaying(''); setChoice(null); setVersions([]); setReport(null); setFailure(null); manual.current = false; try { const saved = readLibrary(localStorage, source, language); setLibrary(saved); setBoard(importContext?.board || saved[0] || null); } catch (error) { if (importContext?.board) setBoard(importContext.board); reportError(error); } }, [scope]);
  const reportError = error => { setError(error.message==='board-support-live-size'?tr(t,'support_live_size','This board has too much visual or vocabulary support for a shared session. Use shorter descriptions or fewer cues and terms before launching. Your board and pictures are kept.'):errorText(t, error)); if (error.code === 'board-library-full') setTimeout(() => { const saved = dialog.current?.querySelector('[data-board-library]'); if (saved) { saved.open = true; saved.querySelector('[data-replace-saved]')?.focus(); } }, 0); };
  const cancelGeneration = () => { request.current++; clearTimeout(generationBusy.current?.timer); generationBusy.current = null; setStage(''); setNotice(tr(t,'generation_cancelled','Generation cancelled. Your current board is still available.')); };
  const editBoard = next => { if(support){let revision;try{revision=readSupport(localStorage,next,appId,user?.uid||'local').revision;}catch(error){reportError(error);}setSupportState({scope:scope+':'+JSON.stringify(next),value:prepareSupport(support,next),revision});}setBoard(next); };
  const chooseGoal = next => { try { if(board)editBoard(engine.prepareBoard({...board,goal:next},source)); setGoal(next);setError('');setNotice(''); } catch(error){reportError(error);} };
  // Earlier boards are kept (with their pictures) so every AI change can be undone.
  const remember = label => { if (!board || !label) return; setVersions(list => [{ id: engine.identity('version'), board, support, label: String(label).slice(0, 90) }, ...list].slice(0, 8)); };
  const showBoard = entry => { if (entry.support) { let revision; try { revision = readSupport(localStorage, entry.board, appId, user?.uid || 'local').revision; } catch (error) { reportError(error); } setSupportState({ scope: scope + ':' + JSON.stringify(entry.board), value: prepareSupport(entry.support, entry.board), revision }); } setBoard(entry.board); };
  const commitBoard = (next, label, fresh = false) => { remember(label); manual.current = false; setError(''); if (fresh) setBoard(next); else editBoard(next); };
  const undo = () => { const [last, ...rest] = versions; if (!last) return; setVersions(rest); manual.current = false; setReport(null); setError(''); showBoard(last); setNotice(tr(t, 'undone', 'Restored the board from before: {label}', { label: last.label })); };
  const restoreVersion = index => { const chosen = versions[index]; if (!chosen) return; setVersions(list => [{ id: engine.identity('version'), board, support, label: tr(t, 'version_restore', 'Before restoring an earlier version') }, ...list.filter((_, i) => i !== index)].slice(0, 8)); manual.current = false; setReport(null); showBoard(chosen); };
  // Shared by generation and refinement: one request at a time, a 90-second
  // limit per AI call, and results ignored once the lesson or session changes.
  const runAI = async (kind, work) => {
    if (stage || choice || supportBusy || generationBusy.current?.scope === scope) return false;
    scenery.cancel(true);
    const id = ++request.current, started = scope, ticket = {id,scope,timer:null};generationBusy.current=ticket;setError('');setNotice('');setFailure(null);
    const current = () => mounted.current && request.current===id && scopeRef.current===started;
    try {
      const provider = async (...args) => { if(!current())throw Error('Generation cancelled.');if(!textAi)throw Error(tr(t,'provider_needed','Connect an AI provider to create a new board. You can still open saved boards or board files.'));let timer;try{const response=await Promise.race([callGemini(...args),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error(tr(t,'generation_timeout','The board took too long to generate. Your current board is kept. Try again when the AI connection is ready.'))),90000);ticket.timer=timer;})]);if(!current())throw Error('Generation cancelled.');return response;}finally{clearTimeout(timer);if(ticket.timer===timer)ticket.timer=null;} };
      // Results are applied in the same tick as the stage reset, so panels that wait
      // for an idle setup (like glossary attachment) see one settled render.
      const apply = await work(provider, value => { if (current()) setStage(value); }, info => { if (current()) setRepairInfo(info); });
      if (!current() || typeof apply !== 'function') return false;
      apply(); return true;
    } catch(error){if(current()){if(error.draft)setFailure({kind,draft:error.draft,errors:error.errors||[]});reportError(error);}return false;} finally {if(generationBusy.current?.id===id)generationBusy.current=null;if(current()){request.current++;setStage('');setRepairInfo(null);}}
  };
  const generate = () => runAI('generate', async (provider, onStage, onProgress) => {
    const result = await engine.createBoard(provider, source, { language, theme, level, vocabulary, playStyle: board ? (board.playStyle || 'exploration') : playStyle, goal: board ? (board.goal || 'core') : goal, expeditionKit: board?.expeditionKit, travelLimit: board?.travelLimit, seed: engine.identity('variation'), chance: chancePref, onProgress }, onStage);
    // Models favour one answer slot; a new board starts with its keys spread.
    result.board = engine.prepareBoard(balanceAnswerPositions(result.board), source);
    return () => { commitBoard(result.board, tr(t, 'version_previous', 'The previous board'), true); if(sceneryPreference.value.enabled&&result.board.playStyle==='tabletop')scenery.queue(result.board,sceneryPreference.value.style); setReport({ kind: 'generate', fixes: result.fixes, attempts: result.attempts, removed: result.removed }); };
  });
  const refineWholeBoard = (instruction, label, base = board, fresh = false) => runAI(fresh ? 'generate' : 'refine', async (provider, onStage, onProgress) => {
    const result = await engine.refineBoard(provider, base, source, instruction, { language, onProgress }, onStage);
    return () => { commitBoard(result.board, tr(t, 'version_refine', 'Before: {request}', { request: label }), fresh); setReport({ kind: 'refine', fixes: result.fixes, attempts: result.attempts, removed: result.removed, changes: boardChanges(base, result.board) }); };
  });
  const refineStop = (id, instruction, label) => runAI('stop', async (provider, onStage) => {
    const before = board.locations.find(node => node.id === id)?.name || '', result = await engine.refineLocation(provider, board, source, id, instruction, { language }, onStage);
    return () => { commitBoard(result.board, tr(t, 'version_stop', 'Before revising {name}: {request}', { name: before, request: label })); setReport(result.fixes.length ? { kind: 'refine', fixes: result.fixes, attempts: result.attempts } : null);
    setNotice(tr(t, 'stop_refined', '{name} was revised. Review it in the teacher preview. Undo restores the previous version.', { name: result.board.locations.find(node => node.id === id)?.name || before })); };
  });
  const openDraft = () => { if (!failure) return; commitBoard(failure.draft, tr(t, 'version_draft', 'Before opening the AI draft'), failure.kind === 'generate'); setFailure(null); setNotice(tr(t, 'draft_opened', 'The AI draft is open. Fix the listed problems in the editor before saving or playing.')); editStop(''); };
  const fixDraft = () => { if (!failure) return; const draft = failure; refineWholeBoard('Fix every validation problem listed here and keep everything else the same: ' + draft.errors.join(' | '), tr(t, 'draft_ai_label', 'Fixing the AI draft'), draft.draft, draft.kind === 'generate'); };
  const setChance = on => { setChancePref(on); if (!board) return; const { chance, ...rest } = board; commitBoard(on ? { ...rest, chance: true } : rest, tr(t, 'version_chance', 'Before changing fortune dice')); };
  const choosePlayStyle = value => { try { if(board){const {playStyle:prior,contracts,expeditionKit,travelLimit,...rest}=board;commitBoard(engine.prepareBoard(value==='tabletop'?{...rest,playStyle:'tabletop',...(contracts?.length?{contracts}:{}),...(expeditionKit?{expeditionKit}:{}),...(travelLimit?{travelLimit}:{})}:rest,source),tr(t,'tabletop_before_rules','Before changing playing style'));}setPlayStyle(value);setError('');}catch(error){reportError(error);} };
  const chooseExpeditionKit = value => { if(!board)return;try{const {expeditionKit,...rest}=board;commitBoard(engine.prepareBoard({...rest,...(value?{expeditionKit:value}:{})},source),tr(t,'kit_before_change','Before changing expedition kit'));setNotice(tr(t,'kit_change_saved','This kit applies to the new expedition. Progress with your previous kit stays saved.'));}catch(error){reportError(error);} };
  const chooseChallenge = value => { if(!board)return;try{commitBoard(engine.prepareBoard(engine.withChallenge(board,value),source),tr(t,'challenge_before_change','Before changing challenge level'));setNotice(tr(t,'challenge_change_saved','Challenge level updated for this adventure. Your previous progress stays saved.'));}catch(error){reportError(error);} };
  const chooseTravelLimit = value => { if(!board)return;try{const {travelLimit,...rest}=board;commitBoard(engine.prepareBoard({...rest,...(value?{travelLimit:value}:{})},source),tr(t,'travel_before_change','Before changing travel rules'));setNotice(tr(t,'travel_change_saved','Travel rules updated for this adventure. Your previous progress stays saved.'));}catch(error){reportError(error);} };
  const dealExpedition = options => { try { const next=makeWaterworksExpedition(options);if(board?.expeditionKit)next.expeditionKit=board.expeditionKit;if(board?.goal)next.goal=board.goal;if(board?.travelLimit)next.travelLimit=board.travelLimit;if(!board?.chance)delete next.chance;commitBoard(engine.prepareBoard(board?.challenge==='strategic'?engine.withChallenge(next,'strategic'):next,source),tr(t,'deal_before_change','Before dealing another expedition'),true);setReport(null);setNotice(tr(t,'deal_ready','New expedition dealt. Review its routes and challenges, then play. Your previous adventure stays saved.'));}catch(error){reportError(error);} };
  // Opens the hand editor (at one stop) after the board it shows has rendered.
  const [editTarget, setEditTarget] = useState(null), editStop = id => setEditTarget(id || '');
  const [customizeOpen, setCustomizeOpen] = useState(() => !board);
  useEffect(() => { setCustomizeOpen(!board); }, [Boolean(board)]);
  useEffect(() => { if (editTarget === null) return; const editor = dialog.current?.querySelector('[data-board-editor]'), item = editTarget ? Array.from(editor?.querySelectorAll('[data-edit-location]') || []).find(el => el.getAttribute('data-edit-location') === editTarget) || null : null, target = item || editor; setEditTarget(null); if (!editor) return; editor.open = true; if (item) item.open = true; target.scrollIntoView?.({ block: 'start' }); (item?.querySelector('textarea') || editor.querySelector('summary'))?.focus(); }, [editTarget]);
  const stageLabel = stage === 'generating' ? tr(t, 'generating', 'Creating the board and lesson activities…') : stage === 'repairing' ? repairInfo?.unreadable ? tr(t, 'repairing_unreadable', 'The AI reply could not be read. Asking again (try {attempt} of {attempts})…', repairInfo) : repairInfo?.problems ? tr(t, 'repairing_detail', 'Fixing what the AI left unfinished. Problems left: {problems}. Try {attempt} of {attempts}…', repairInfo) : tr(t, 'repairing', 'Repairing paths, activities, or resource balance…') : stage === 'refining' ? tr(t, 'refining', 'Revising the board with your request…') : stage === 'launching' ? tr(t, 'launching', 'Launching the shared board…') : '';
  const keepInLibrary = valid => { try { setLibrary(saveBoard(localStorage,source,language,valid)); } catch(_){setNotice(tr(t,'play_without_library','This board could not be added to the saved library. You can keep playing. Download a board file to keep a reusable copy.'));return false;}try{keepSupport(valid);return true;}catch(_){setNotice(tr(t,'play_without_support_save','The board was saved, but its vocabulary and artwork could not be saved. You can keep playing with them now. Download a board file to keep a copy.'));return false;} };
  const save = () => { try { const valid = engine.prepareBoard(board, source); if (JSON.stringify(valid) !== JSON.stringify(board)) editBoard(valid); const next = saveBoard(localStorage, source, language, valid); setLibrary(next); keepSupport(valid); setNotice(tr(t, 'saved', 'Board saved in this browser.')); setError(''); } catch (error) { reportError(error); } };
  const play = type => { try { const valid = engine.prepareBoard(board, source); if (JSON.stringify(valid) !== JSON.stringify(board)) editBoard(valid); setNotice(''); if (type === 'solo') keepInLibrary(valid); setError(''); setPlaying(type); } catch (error) { reportError(error); } };
  useEffect(() => {
    if (!playing || board?.playStyle !== 'tabletop') return;
    const title = dialog.current?.querySelector('[data-board-play] h2');
    title?.focus({preventScroll:true});
    if (dialog.current?.parentElement) dialog.current.parentElement.scrollTop = 0;
  }, [playing]);
  const launch = async () => {
    if (stage || choice || supportBusy) return; scenery.cancel(true);setStage('launching'); setError(''); const id = ++request.current, started = scope;
    try { const mailboxVersion = window.__alloLessonBoardMailboxVersion?.(); if (mailboxVersion !== null && mailboxVersion !== undefined && mailboxVersion < 22) throw Error('Update your Class Mailbox script to version 22 or later in Live Sessions setup before launching a board.'); const valid = engine.prepareBoard(board, source), { fb, ref } = connection(appId, activeSessionCode), media=hasSupport(support)?await liveSupport(support,valid):null; let launchedAttemptId = ''; await writeBoardDocument(fb, ref, latest => {
      if (!mounted.current || request.current !== id || scopeRef.current !== started) return;
      if (!latest) throw Error('The live session is no longer available.'); if (latest.escapeRoomState?.isActive || latest.quizState?.isActive) throw Error('End the current live activity before launching this board.');
      const next = engine.createSession(valid, user?.uid, latest.roster || {}, { stripAnswers: true }); launchedAttemptId = next.attemptId; _saveTeacherBoard(appId, activeSessionCode, next.attemptId, valid); next.boardRoles = rolesConfig(useClassRoles, latest.roster || {}); if(media)next.boardSupport=media.support; const linked = coverageSnapshot(coverage); if (linked) next.assessmentCoverage = linked; checkSize({ ...latest, escapeRoomState: next }); const learners = Object.keys(latest.roster || {}).length, short = JSON.stringify({ ...latest, escapeRoomState: next }).length + liveReserve(learners) - LIVE_LIMIT; if (short > 0) throw Error(tr(t, 'live_room_short', 'This board and its picture or vocabulary support leave too little room in the live session for a full game with {count} learners (about {chars} characters short). Turn off picture or vocabulary support, or use a board with fewer stops, then launch again.', { count: learners, chars: short })); return { escapeRoomState: next }; }); if (launchedAttemptId && privateTransport(ref) && typeof fb.setDoc === 'function') { try { await fb.setDoc(fb.doc(fb.db || window.__alloShared?.db, ...hostPath(appId, activeSessionCode, launchedAttemptId)), { attemptId: launchedAttemptId, ready: true, board: valid }, { merge: true }); } catch (_) {} } if (mounted.current && request.current === id && scopeRef.current === started) { keepInLibrary(valid); onLaunched?.(); onClose?.(); }
    } catch (error) { if (mounted.current && request.current === id) reportError(error); } finally { if (mounted.current && request.current === id) setStage(''); }
  };
  const coverage = React.useMemo(() => importContext ? null : assessmentCoverage(board,generatedContent), [board,generatedContent,importContext]);
  const resume = (() => { try { let legacy;try{legacy=sessionStorage;}catch(_){}return soloStatus(deviceStorage(), board, appId, user?.uid || 'local',legacy); } catch (_) { return { status: 'unavailable' }; } })();
  const openFile = pack => { scenery.cancel(true);request.current++; setStage(''); const fileNotice = tr(t, 'file_opened', 'Board opened for review. It has not been saved or launched.'); pendingNoticeRef.current = fileNotice; setImportContext(pack); setSupportState(null);setBoard(pack.board); setPlaying(''); setChoice(null); setError(''); setNotice(fileNotice); setTimeout(() => dialog.current?.querySelector('[data-board-play-solo]')?.focus(), 0); };
  return <div className="lb-backdrop"><section className="lb lb-dialog" data-theme={board?.theme} data-play-style={playing?board?.playStyle:undefined} ref={dialog} role="dialog" aria-modal="true" aria-label={tr(t, 'title', 'Lesson board game')} tabIndex={-1}><Styles/><div className="lb-row lb-between"><h2>{tr(t, 'title', 'Lesson board game')}</h2><button type="button" onClick={closeDialog}>{tr(t, 'close', 'Close')}</button></div><BoardSceneryStatus status={scenery.status} onCancel={scenery.cancel} t={t}/>{playing&&notice&&<p className="lb-notice" role="status">{notice}</p>}{playing && board ? <LessonBoardSolo key={JSON.stringify([appId,user?.uid||'local',board])} board={board} support={support} user={user} appId={appId} preview={playing === 'preview'} coverage={coverageSnapshot(coverage)} source={source} language={language} t={t} onBack={() => { setPlaying(''); setTimeout(() => dialog.current?.querySelector('[data-board-play-solo]')?.focus(), 0); }}/> : <>
    {!board&&<section className="lb-panel" data-board-sample-intro><h3>{tr(t,'tabletop_sample_title','Start with a ready-made expedition')}</h3><p>{tr(t,'tabletop_sample_help','Explore Waterworks with a party pawn, buildable routes, sorting, connections and placement challenges. No AI connection is needed.')}</p><button type="button" data-board-sample disabled={!!stage||!!choice||supportBusy} onClick={()=>openFile({board:makeWaterworksBoard(),source:WATERWORKS_SOURCE,language:'English',sample:true})}>{tr(t,'tabletop_sample_open','Open Waterworks expedition')}</button></section>}
    {importContext && <div className="lb-notice lb-row lb-between"><span role="status">{tr(t, 'imported_context', 'Using the lesson and language included in the imported board. Your main lesson is unchanged.')}</span> <button type="button" disabled={!!stage || !!choice || supportBusy} onClick={() => setChoice({ kind: 'main' })}>{tr(t, 'return_main_lesson', 'Return to main lesson')}</button></div>}<BoardSetupGuide t={t}/><p>{tr(t, 'language', 'Board language: {language}', { language })}</p><details><summary>{tr(t, 'source', 'Lesson source')}</summary><blockquote>{source || tr(t, 'need_source', 'Add lesson text or generate a quiz first.')}</blockquote></details>
    {error && <p className="lb-notice" role="alert">{error}</p>}<DraftRecovery failure={failure} disabled={!!stage || !!choice || supportBusy} onOpen={openDraft} onAskAI={textAi ? fixDraft : null} onDismiss={() => setFailure(null)} t={t}/><p role="status">{stageLabel || notice}</p>
    {board && <section className="lb-panel lb-blueprint" style={{ marginTop: 18 }}><BoardBlueprint board={board} t={t}/><CoveragePanel coverage={coverage} t={t}/>{allowLive && activeSessionCode && <label className="lb-row"><input type="checkbox" style={{width:'auto'}} data-setup-board-roles checked={useClassRoles} onChange={event=>setUseClassRoles(event.target.checked)} disabled={!!stage}/>{tr(t,'roles_toggle','Use rotating classroom roles')}</label>}<label className="lb-row"><input type="checkbox" style={{width:'auto'}} data-board-chance checked={board.chance === true} disabled={!!stage || !!choice || supportBusy} onChange={event => setChance(event.target.checked)}/>{tr(t, 'chance_encounters_toggle', 'Fortune dice, discovery cards, and expedition encounters')}</label><p className="lb-muted">{tr(t, 'chance_destination_help', 'Correct answers earn a d20 roll for bonus tokens or discoveries. Tabletop encounters after 2, 5, and 8 new spaces offer supplies, investigation preparation, a construction crew, or a rewarded destination lead. Dice only add resources. Supply and rendezvous encounters also offer an optional 1-for-2 exchange; trading spends supplies only when you confirm.')}</p><div className="lb-row lb-setup-actions" data-lb-setup-actions="true" onKeyDown={rovingButtonsKeyDown}><button type="button" disabled={!!stage || !!choice || supportBusy} onClick={() => play('preview')}>{tr(t, 'try_board', 'Try the board')}</button><button type="button" data-board-play-solo disabled={!!stage || !!choice || supportBusy} onClick={() => play('solo')}>{resume?.status === 'resume' ? tr(t, 'resume_solo', 'Resume solo board') : resume?.status === 'complete' ? tr(t, 'review_solo', 'Review completed solo board') : tr(t, 'play_solo', 'Play solo')}</button><button type="button" disabled={!!stage || !!choice || supportBusy} onClick={save}>{tr(t, 'save_board', 'Save board')}</button>{allowLive && activeSessionCode && <button type="button" className="lb-primary" data-launch-board disabled={!!stage || !!choice || supportBusy || sessionData?.escapeRoomState?.isActive || sessionData?.quizState?.isActive} onClick={launch}>{tr(t, 'launch', 'Launch for everyone')}</button>}</div>{resume && <p data-solo-resume>{resume.status === 'unavailable' ? tr(t, 'solo_resume_unavailable', 'A solo save could not be checked. Open solo play to review recovery options.') : tr(t, 'solo_resume_details', 'Saved on this device: move {turn} · Concepts explored: {concepts} · Projects built: {projects}.', resume)}</p>}<p className="lb-muted">{tr(t, 'review_guidance', 'Check the activities, solutions and constructions before play. Connection and balance checks do not establish factual accuracy.')}</p>{allowLive && activeSessionCode && <p className="lb-muted">{tr(t, 'host_required', 'Keep the teacher session open and connected during live play. The teacher chooses moves and resolves activities after learners respond.')}</p>}</section>}
    {board?.playStyle==='tabletop'&&source===WATERWORKS_SOURCE&&board.locations.some(node=>node.id==='camp')&&board.locations.some(node=>node.id==='lookout')&&<WaterworksExpeditionPicker board={board} onDeal={dealExpedition} disabled={!!stage||!!choice||supportBusy} t={t}/>}
    <BoardSupportSetup artStyle={sceneryPreference.value.style} onArtStyle={style=>sceneryPreference.update({style})} onSceneryRequest={()=>scenery.cancel(true)} Activity={Activity} board={board} source={source} language={language} history={importContext?[]:history} generatedContent={importContext?null:generatedContent} callImagen={sceneryImagen} appId={appId} uid={user?.uid||'local'} scope={scope} support={support} loaded={supportState?.scope===supportScope} initialSupport={importContext?.board===board?importContext.support:null} onChange={receiveSupport} onVocabulary={terms=>setVocabulary({scope,terms})} onBusy={setSupportBusy} disabled={!!stage||!!choice} t={t}/><details className="lb-setup-customize" data-board-customize open={customizeOpen} onToggle={event => setCustomizeOpen(event.currentTarget.open)}><summary>{tr(t,'setup_customize','Customize mission, style, and expedition rules')}</summary><BoardMissionPicker board={board} source={source} value={board?(board.goal||'core'):goal} onChange={chooseGoal} disabled={!!stage||!!choice||supportBusy} t={t}/><label>{tr(t,'tabletop_play_style','Playing style')}<select data-board-play-style value={board?(board.playStyle||'exploration'):playStyle} disabled={!!stage||!!choice||supportBusy} onChange={event=>choosePlayStyle(event.target.value)}><option value="tabletop">{tr(t,'tabletop_style_option','Tabletop expedition — move, explore, build, return')}</option><option value="exploration">{tr(t,'tabletop_legacy_option','Open exploration — choose any open activity')}</option></select></label><p className="lb-muted">{tr(t,'tabletop_style_help','Tabletop expeditions have a party position and construction sites. Changing rules creates a separate solo game; progress on your original board stays saved.')}</p>{board&&<><label>{tr(t,'challenge_label','Challenge level')}<select data-board-challenge-level value={engine.challengeOf(board)} disabled={!!stage||!!choice||supportBusy} onChange={event=>chooseChallenge(event.target.value)}><option value="relaxed">{tr(t,'challenge_relaxed','Relaxed — plenty of supplies to build')}</option><option value="strategic">{tr(t,'challenge_strategic','Strategic — projects cost more, so plan your route')}</option></select></label><p className="lb-muted">{tr(t,'challenge_help','Strategic raises project costs, so building takes more exploring and payment choices matter. Changing it creates a separate solo game; progress on your original board stays saved.')}</p></>}{board?.playStyle==='tabletop'&&<BoardTravelPicker board={board} onChange={chooseTravelLimit} disabled={!!stage||!!choice||supportBusy} t={t}/>}{board?.playStyle==='tabletop'&&<ExpeditionKitPicker board={board} currentValue={board.expeditionKit||''} onChange={chooseExpeditionKit} disabled={!!stage||!!choice||supportBusy} t={t}/>}<details><summary>{tr(t,'generation_preferences','Setting and learner preferences')}</summary><div className="lb-form"><label>{tr(t, 'theme', 'Setting preference (optional)')}<input value={theme} maxLength={150} disabled={!!stage || !!choice || supportBusy} onChange={e => setTheme(e.target.value)}/></label><label>{tr(t, 'level', 'Learner level (optional)')}<input value={level} maxLength={80} disabled={!!stage || !!choice || supportBusy} onChange={e => setLevel(e.target.value)}/></label></div></details>{!board && <label className="lb-row"><input type="checkbox" style={{width:'auto'}} data-generate-chance checked={chancePref} disabled={!!stage || !!choice || supportBusy} onChange={event => setChancePref(event.target.checked)}/>{tr(t, 'chance_encounters_toggle', 'Fortune dice, discovery cards, and expedition encounters')}</label>}{(board?board.playStyle==='tabletop':playStyle==='tabletop')&&<BoardSceneryPreference value={sceneryPreference.value} onChange={patch=>{sceneryPreference.update(patch);if(patch.enabled===false)scenery.cancel();}} disabled={!!stage||!!choice||supportBusy} available={!!sceneryImagen} t={t}/>}</details><div className="lb-row lb-generate-row">{textAi && <button type="button" className="lb-primary" data-generate-board disabled={!!stage || !!choice || supportBusy || source.length < 40} onClick={generate}>{board ? tr(t, 'generate_another', 'Generate another board') : tr(t, 'generate', 'Generate lesson board')}</button>}{['generating','repairing'].includes(stage)&&<button type="button" onClick={cancelGeneration}>{tr(t,'cancel_generation','Cancel generation')}</button>}</div>
    {library.length > 0 && <details data-board-library><summary>{tr(t, 'saved_boards', 'Saved boards for this lesson')} ({library.length}/4)</summary>{library.map((saved, index) => <div className="lb-row" key={index}><span>{saved.title}</span><button type="button" disabled={!!stage || !!choice || supportBusy} onClick={() => setChoice({ kind: 'open', index, board: saved })}>{tr(t, 'open_saved', 'Open saved board')}</button><button type="button" disabled={!!stage || !!choice || supportBusy} onClick={() => setChoice({ kind: 'remove', index, board: saved })}>{tr(t, 'remove_saved', 'Remove saved board')}</button>{board && JSON.stringify(board) !== JSON.stringify(saved) && <button type="button" disabled={!!stage || !!choice || supportBusy} data-replace-saved={index} onClick={() => setChoice({ kind: 'replace', index, board: saved })}>{tr(t, 'replace_saved', 'Replace this saved copy')}</button>}</div>)}</details>}
    {choice && <Confirmation t={t} title={choice.kind === 'main' ? tr(t, 'return_main_lesson', 'Return to main lesson') : choice.kind === 'replace' ? tr(t, 'replace_saved', 'Replace this saved copy') : choice.kind === 'open' ? tr(t, 'open_saved', 'Open saved board') : tr(t, 'remove_saved', 'Remove saved board')} message={choice.kind === 'main' ? tr(t, 'return_main_notice', 'Return to the main lesson and its saved boards? This replaces the imported preview and its unsaved edits.') : choice.kind === 'replace' ? tr(t, 'replace_saved_notice', 'Replace the saved board {old} with the current board {next}? Download a backup first if you want to keep both versions.', { old: choice.board?.title, next: board?.title }) : choice.kind === 'open' ? tr(t, 'replace_notice', 'Replace the current preview and any unsaved edits with {name}?', { name: choice.board?.title }) : tr(t, 'remove_notice', 'Remove {name} from this browser library? The current preview stays available.', { name: choice.board?.title })} confirm={choice.kind === 'main' ? tr(t, 'return_main_confirm', 'Use main lesson') : choice.kind === 'replace' ? tr(t, 'replace_copy', 'Replace saved copy') : choice.kind === 'open' ? tr(t, 'replace_preview', 'Replace preview') : tr(t, 'remove_saved', 'Remove saved board')} onCancel={() => setChoice(null)} onConfirm={() => { try { if (choice.kind === 'main') { const saved = readLibrary(localStorage, nativeSource, requestedLanguage); setImportContext(null); setLibrary(saved); setBoard(saved[0] || null); } else if (choice.kind === 'open') {setSupportState(null);setBoard(choice.board);} else if (choice.kind === 'replace') {setLibrary(replaceSavedBoard(localStorage, source, language, choice.board, board));keepSupport(board);} else setLibrary(removeBoard(localStorage, source, language, choice.index, choice.board)); setChoice(null); setError(''); } catch (error) { reportError(error); setChoice(null); try { setLibrary(readLibrary(localStorage, source, language)); } catch (_) {} } }}/>}
    <ReportLibrary key={JSON.stringify([appId,user?.uid])} appId={appId} owner={user?.uid || 'local'} t={t}/><BoardTransfer support={support} board={board} source={source} language={language} disabled={!!stage || !!choice || supportBusy} onImport={openFile} t={t}/>
    {board && <>
      <BoardVersions versions={versions} onUndo={undo} onRestore={restoreVersion} disabled={!!stage || !!choice || supportBusy} t={t}/><GenerationReport report={report} t={t}/>
      <BoardTeacherPreview startOpen={!importContext?.sample} board={board} source={source} support={support} supportReady={!!support && supportState?.scope === supportScope} language={language} disabled={!!stage || !!choice || supportBusy} stageText={stageLabel} onChange={(next, label) => commitBoard(next, label)} onRefineStop={textAi ? refineStop : null} onRefineBoard={textAi ? ((instruction, label) => refineWholeBoard(instruction, label)) : null} onSupport={value => receiveSupport(value)} onEditStop={editStop} t={t}/>
      {textAi && <BoardRefine disabled={!!stage || !!choice || supportBusy} onRefine={(instruction, label) => refineWholeBoard(instruction, label)} t={t}/>}
      <BoardAuthoring board={board} source={source} disabled={!!stage || !!choice || supportBusy} t={t} onChange={next => { setNotice(''); setError(''); if (!manual.current) { remember(tr(t, 'version_manual', 'Before your hand edits')); manual.current = true; } editBoard(next); }}/>
    </>}
  </>}</section></div>;
}
// Teacher-side private data on native Firestore: learners' private answer documents and the
// teacher-only document of accepted values. Both stay empty when the rules do not allow them.
function usePrivateBoard(appId, code, state, enabled) {
  const [data, setData] = useState({ actions: {}, host: null });
  useEffect(() => {
    setData({ actions: {}, host: null });
    if (!enabled || !state?.attemptId) return undefined;
    let fb, ref; try { ({ fb, ref } = connection(appId, code)); } catch (_) { return undefined; }
    if (!privateTransport(ref) || typeof fb.onSnapshot !== 'function' || typeof fb.collection !== 'function') return undefined;
    const db = fb.db || window.__alloShared?.db, stops = [];
    try { stops.push(fb.onSnapshot(fb.collection(db, ...answersCollectionPath(appId, code)), snapshot => { const actions = Object.create(null); snapshot.forEach(item => { if (item.id && item.id !== '__proto__' && item.id !== 'constructor' && item.id !== 'prototype') actions[item.id] = item.data(); }); setData(prev => ({ ...prev, actions })); }, () => {})); } catch (_) {}
    try { stops.push(fb.onSnapshot(fb.doc(db, ...hostPath(appId, code, state.attemptId)), snapshot => setData(prev => ({ ...prev, host: snapshot.data() || null })), () => {})); } catch (_) {}
    return () => stops.forEach(stop => { try { stop(); } catch (_) {} });
  }, [appId, code, state?.attemptId, enabled]);
  return data;
}
export function LessonBoardHost({ sessionData, activeSessionCode, appId }) {
  const state = sessionData?.escapeRoomState, scope = scopeOf(appId, activeSessionCode, state), [retry, setRetry] = useState(0), current = useRef({ state, sessionData, scope }); current.current = { state, sessionData, scope };
  const { check } = useRuntime(scope), privateOn = state?.privateAnswers === true, privateBoard = usePrivateBoard(appId, activeSessionCode, state, privateOn), privateActions = useRef({}), probed = useRef('');
  privateActions.current = privateBoard.actions;
  // Turn on private answers once the rules allow the teacher-only document and the private answers list.
  useEffect(() => {
    if (state?.mode !== 'lesson-board' || !state.isActive || state.privateAnswers === true || probed.current === scope) return;
    let fb, ref; try { ({ fb, ref } = connection(appId, activeSessionCode)); } catch (_) { return; }
    if (!privateTransport(ref) || typeof fb.setDoc !== 'function' || typeof fb.getDocs !== 'function' || typeof fb.collection !== 'function') return;
    probed.current = scope; const db = fb.db || window.__alloShared?.db, attemptId = state.attemptId;
    (async () => {
      try {
        const cachedFull = _loadTeacherBoard(appId, activeSessionCode, attemptId);
        await fb.setDoc(fb.doc(db, ...hostPath(appId, activeSessionCode, attemptId)), { attemptId, ready: true, ...(cachedFull ? { board: cachedFull } : {}) }, { merge: true });
        await fb.getDocs(fb.collection(db, ...answersCollectionPath(appId, activeSessionCode)));
        await writeBoardDocument(fb, ref, latest => { const fresh = latest?.escapeRoomState; return fresh?.mode === 'lesson-board' && fresh.isActive && fresh.attemptId === attemptId && fresh.privateAnswers !== true ? { 'escapeRoomState.privateAnswers': true } : null; });
      } catch (_) { /* Rules without the private paths: learners keep using the shared slot. */ }
    })();
  }, [scope, state?.isActive, state?.privateAnswers]);
  useEffect(() => {
    const authBoard = _resolveTeacherBoard(appId, activeSessionCode, state, privateBoard.host);
    if (state?.mode !== 'lesson-board' || !state.isActive || state.isPaused || runtime.locks.has(scope) || engine.validateBoard(authBoard).length) return;
    // accepted: answers whose values are already in the teacher-only document (private answers only).
    const collect = (latest, accepted, enforceAccepted = false) => {
      if (current.current.scope !== scope) return null;
      const fresh = latest?.escapeRoomState;
      if (fresh?.mode !== 'lesson-board' || !fresh.isActive || fresh.isPaused || fresh.attemptId !== state.attemptId) return null;
      const gradingBoard = _resolveTeacherBoard(appId, activeSessionCode, fresh, privateBoard.host);
      if (engine.validateBoard(gradingBoard).length) return null;
      const run = engine.runOf(fresh), keep = fresh.privateAnswers === true;
      const requests = boardRequests(fresh, latest.roster || {}, privateActions.current).filter(([uid, action]) => !keep || !enforceAccepted || action.kind !== 'answer' || (accepted instanceof Set && accepted.has(uid + ':' + action.requestId))).slice(0, 16);
      if (!requests.length) return null;
      let next = run, patch = {}; const answered = new Set();
      for (const [uid, action] of requests) { const planned = engine.processAction(gradingBoard, next, action, uid, { attemptId: fresh.attemptId, active: fresh.isActive, paused: fresh.isPaused }); next = engine.merge(next, planned); Object.assign(patch, planned); if (Object.keys(planned).some(path => /\.answers\./.test(path))) answered.add(uid + ':' + action.requestId); }
      if (!Object.keys(patch).length) return null;
      const split = keep ? splitAnswers(patch) : { shared: patch, values: {} }, update = runPatch(fresh, split.shared); checkSize(applyDocument(latest, update));
      return { update, values: split.values, answered };
    };
    const plan = (latest, accepted) => collect(latest, accepted, true)?.update || null;
    let first; try { first = collect(sessionData, null); if (!first) return; } catch (error) { runtime.errors.set(scope,error.message); runtime.emit(); return; }
    runtime.locks.add(scope); runtime.emit();
    (async () => {
      try {
        const { fb, ref } = connection(appId, activeSessionCode);
        let accepted = null;
        // Store accepted values first; receipts for answers whose values are not stored wait for the next pass.
        if (state.privateAnswers === true && privateTransport(ref)) {
          if (Object.keys(first.values).length) await fb.setDoc(fb.doc(fb.db || window.__alloShared?.db, ...hostPath(appId, activeSessionCode, state.attemptId)), { answers: first.values }, { merge: true });
          accepted = first.answered;
        }
        if (ref.__alloMbRef || !ref.__alloLanRef && typeof fb.runTransaction === 'function') await writeBoardDocument(fb, ref, latest => plan(latest, accepted));
        else { const update = plan(current.current.sessionData, accepted); if (update) await fb.updateDoc(ref, update); }
        runtime.errors.delete(scope);
      } catch (error) { runtime.errors.set(scope, error.message || 'Actions are waiting for confirmation.'); }
      finally { runtime.locks.delete(scope); runtime.emit(); }
    })();
  }, [state, sessionData?.roster, retry, check, scope, privateBoard.actions]);
  useEffect(() => { const timer = setInterval(() => setRetry(n => n + 1), 5000); return () => clearInterval(timer); }, [scope]);
  return null;
}
export function LessonBoardStudent({ sessionData, user, targetAppId, activeSessionCode, t }) {
  // With private answers on, a learner's receipt carries no value; their own document shows what they sent.
  const [ownAnswer, setOwnAnswer] = useState(null), privateOn = sessionData?.escapeRoomState?.privateAnswers === true;
  useEffect(() => { setOwnAnswer(null); if (!privateOn || !user?.uid) return undefined; let fb, ref; try { ({ fb, ref } = connection(targetAppId, activeSessionCode)); } catch (_) { return undefined; } if (!privateTransport(ref) || typeof fb.onSnapshot !== 'function') return undefined; try { return fb.onSnapshot(fb.doc(fb.db || window.__alloShared?.db, ...answerPath(targetAppId, activeSessionCode, user.uid)), snapshot => setOwnAnswer(snapshot.data() || null), () => {}); } catch (_) { return undefined; } }, [targetAppId, activeSessionCode, privateOn, user?.uid]);
  const state = sessionData?.escapeRoomState, run = engine.runOf(state), scope = scopeOf(targetAppId, activeSessionCode, state) + ':' + user?.uid, storageKey = 'allo-board-pending:' + scope;
  const online = useBoardOnline(), [delivery, setDelivery] = useState('ready'), pendingRetry = useRef(null), studentRoot = useRef(null);
  const [pending, setPending] = useState(null), pendingRef = useRef(null), sendRef = useRef(null), scopeRef = useRef(scope), mounted = useRef(true), [sending, setSending] = useState(false), [slow, setSlow] = useState(false), [error, setError] = useState(''), [notice, setNotice] = useState(''), [joining, setJoining] = useState(false), joinRef = useRef(null), [pendingSaved, setPendingSaved] = useState(true); scopeRef.current = scope;
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const overlayVisible = state?.mode === 'lesson-board' && !!state.isActive;
  useEffect(() => {
    if (!overlayVisible || typeof window === 'undefined' || !document.body) return undefined;
    const scrollLock = (window.__alloScrollLockState = window.__alloScrollLockState || { count: 0, prev: '' });
    if (scrollLock.count === 0) {
      scrollLock.prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    scrollLock.count += 1;
    return () => {
      scrollLock.count = Math.max(0, scrollLock.count - 1);
      if (scrollLock.count === 0 && document.body) document.body.style.overflow = scrollLock.prev;
    };
  }, [overlayVisible]);
  useEffect(() => { pendingRef.current = null; sendRef.current = null; if (joinRef.current?.scope !== scope) joinRef.current = null; setJoining(!!joinRef.current); setPendingSaved(true); setPending(null); setSending(false); setDelivery('ready'); setError(''); setNotice(''); try { const raw = sessionStorage.getItem(storageKey); if (raw && raw.length < 1000) { const action = JSON.parse(raw, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); if (engine.validAction(action, state.attemptId, run.turn, engine.stepOf(run).retryRound || 0)) { pendingRef.current = action; setPending(action); setDelivery('restored'); } else sessionStorage.removeItem(storageKey); } } catch (_) {} }, [scope]);
  const safeUid = typeof user?.uid === 'string' && /^[A-Za-z0-9_-]{1,128}$/.test(user.uid) && !['__proto__', 'constructor', 'prototype'].includes(user.uid) ? user.uid : '';
  const join = async (force = false) => { if (!safeUid || !force && window.navigator.onLine === false || joinRef.current?.scope === scope) return; const started = scope, ticket = { scope }; joinRef.current = ticket; setJoining(true); setError(''); try { const { fb, ref } = connection(targetAppId, activeSessionCode); await waitForBoardDelivery(fb.updateDoc(ref, { ['escapeRoomState.teams.' + safeUid]: 'All' })); } catch (_) { if (mounted.current && scopeRef.current === started && joinRef.current === ticket) setError(tr(t, 'join_failed', 'Could not join the board. Retry when connected.')); } finally { if (joinRef.current === ticket) { joinRef.current = null; if (mounted.current && scopeRef.current === started) setJoining(false); } } };
  useEffect(() => { if (safeUid && state?.mode === 'lesson-board' && state.isActive && state.teams?.[safeUid] !== 'All') join(); }, [scope, state?.isActive, online]);
  useEffect(() => { if (safeUid && state?.teams?.[safeUid] === 'All') { joinRef.current = null; setJoining(false); setError(''); } }, [scope, safeUid && state?.teams?.[safeUid]]);
  const clearPending = message => { pendingRef.current = null; sendRef.current = null; setPending(null); setSending(false); setDelivery('ready'); setNotice(message); setError(''); try { sessionStorage.removeItem(storageKey); } catch (_) {} };
  const receipt = safeUid ? engine.stepOf(run).seen?.[safeUid] : undefined;
  useEffect(() => { if (!pending) return; if (receipt?.requestId === pending.requestId) clearPending(receipt.code === 'vote-recorded' ? tr(t, 'proposal_recorded', 'Your proposal is confirmed.') : ['answer-recorded', 'already-answered'].includes(receipt.code) ? tr(t, 'answer_recorded', 'Your response is confirmed. Wait for the shared review.') : tr(t, 'window_closed', 'This action window has closed. Review the current move.')); else if (!engine.validAction(pending,state.attemptId,run.turn,engine.stepOf(run).retryRound||0) || pending.turn !== run.turn || (pending.kind === 'vote' ? engine.stepOf(run).phase !== 'choose' : engine.stepOf(run).phase !== 'answer' || pending.targetId !== engine.stepOf(run).targetId)) clearPending(tr(t, 'moved_on', 'The board opened a new response window. Review the current move before responding again.')); }, [pending, receipt, run.turn, engine.stepOf(run).phase, engine.stepOf(run).targetId, engine.stepOf(run).retryRound]);
  const boardComplete = !!(state?.mode === 'lesson-board' && state.isActive && state.board && !engine.validatePublicBoard(state.board).length && engine.derive(state.board, run).complete);
  useEffect(() => { if (boardComplete) setNotice(''); }, [boardComplete]);
  useEffect(() => { setSlow(false); if (!pending) return; const timer = setTimeout(() => setSlow(true), 10000); return () => clearTimeout(timer); }, [pending?.requestId]);
  const transmit = async (action, force = false) => {
    const step = engine.stepOf(run);
    if (!safeUid || sendRef.current || pendingRef.current?.requestId !== action.requestId || !force && window.navigator.onLine === false || state.isPaused || !state.isActive || state.teams?.[safeUid] !== 'All' || !engine.validAction(action, state.attemptId, run.turn, step.retryRound || 0) || (action.kind === 'vote' ? step.phase !== 'choose' : step.phase !== 'answer' || action.targetId !== step.targetId)) return;
    const started = scope, ticket = {}; sendRef.current = ticket; setSending(true); setError('');
    try {
      const { fb, ref } = connection(targetAppId, activeSessionCode);
      const shared = () => fb.updateDoc(ref, { ['escapeRoomState.teamProgress.All.boardActions.' + safeUid]: action });
      if (action.kind === 'answer' && state.privateAnswers === true && privateTransport(ref) && typeof fb.setDoc === 'function') await waitForBoardDelivery(fb.setDoc(fb.doc(fb.db || window.__alloShared?.db, ...answerPath(targetAppId, activeSessionCode, safeUid)), action).catch(error => { if (isPermissionError(error)) return shared(); throw error; }));
      else await waitForBoardDelivery(shared());
      if (mounted.current && scopeRef.current === started && pendingRef.current?.requestId === action.requestId && sendRef.current === ticket) setDelivery('sent');
    } catch (failure) {
      if (mounted.current && scopeRef.current === started && pendingRef.current?.requestId === action.requestId && sendRef.current === ticket) {
        setDelivery(failure?.code === 'board-delivery-timeout' ? 'timeout' : 'failed');
        if (failure?.code !== 'board-delivery-timeout') setError(tr(t, 'send_failed', 'Delivery could not be confirmed. Your response is kept; retry when connected.'));
      }
    } finally { if (sendRef.current === ticket) { sendRef.current = null; if (mounted.current && scopeRef.current === started) setSending(false); } }
  };
  const action = (kind, targetId, value = '') => { if (!user?.uid || pendingRef.current || state.isPaused || !state.isActive || state.teams?.[user?.uid] !== 'All') return; const next = { attemptId: state.attemptId, turn: run.turn, requestId: engine.requestId(run,'move'), kind, targetId, value }; pendingRef.current = next; setPending(next); setDelivery('ready'); setNotice(''); try { sessionStorage.setItem(storageKey, JSON.stringify(next)); setPendingSaved(true); } catch (_) { setPendingSaved(false); } transmit(next); };
  if (state?.mode !== 'lesson-board' || !state.isActive) return null;
  if (!user?.uid) return <div className="lb lb-overlay"><Styles/><p role="status">{tr(t, 'waiting_identity', 'Waiting for your live session connection…')}</p></div>;
  if (engine.validatePublicBoard(state.board).length) return <div className="lb lb-overlay"><Styles/><p role="alert">{tr(t, 'invalid', 'This board could not be opened. Ask the teacher to regenerate it.')}</p></div>;
  return <div ref={studentRoot} className="lb lb-overlay" data-theme={state.board.theme} role="region" aria-label={tr(t, 'live_board', 'Cooperative lesson board')}><Styles/><div className="lb-shell"><BoardSessionGuide key={'guide:' + scope} state={state} roster={sessionData.roster} uid={user.uid} scope={scope} online={online} pending={pending} delivery={delivery} sending={sending} joining={joining} t={t} onContinue={() => { const target = studentRoot.current?.querySelector('.lb-current > h3'); target?.focus(); target?.scrollIntoView?.({block:'center'}); }}/>{state.teams?.[user?.uid] !== 'All' && <button type="button" disabled={joining} onClick={() => join(true)}>{tr(t, 'join_board', 'Join shared board')}</button>}{error && <p className="lb-notice" role="alert">{error}</p>}{pending && <div className="lb-notice" data-board-pending><div role="status"><p data-board-delivery={delivery}>{sending ? tr(t, 'sending', 'Sending your action…') : !online && delivery !== 'sent' && delivery !== 'timeout' ? tr(t, 'pending_offline', 'Your action is kept on this page. Retry when your session connection is available.') : delivery === 'timeout' ? tr(t, 'delivery_timeout', 'Delivery has not been confirmed. You can retry the same action; it will only count once.') : delivery === 'restored' ? tr(t, 'delivery_restored', 'An unconfirmed action was restored. Retry to check delivery, or wait for the teacher’s confirmation.') : delivery === 'sent' ? tr(t, 'delivery_sent', 'Action sent. Waiting for teacher confirmation. Keep this page open.') : tr(t, 'delivery_kept', 'Your action is kept on this page. Retry when connected.')}</p>{online && slow && delivery === 'sent' && <p>{tr(t, 'teacher_confirmation_help', 'Still waiting? Ask the teacher to keep the shared board open and connected.')}</p>}{!pendingSaved && <p>{tr(t, 'pending_not_saved', 'Browser storage is unavailable. Keep this page open until confirmation; a reload may lose this pending action.')}</p>}{state.isPaused && <p>{tr(t, 'delivery_paused', 'The teacher paused this board. Your action is kept; retry after the board resumes.')}</p>}</div><button type="button" ref={pendingRetry} data-board-retry-delivery aria-disabled={sending || state.isPaused || state.teams?.[user?.uid] !== 'All'} onClick={() => { if (!sending) transmit(pending, true); }}>{tr(t, 'retry_action', 'Retry this action')}</button></div>}<BoardView support={state.boardSupport} key={scope} board={state.board} run={privateOn ? withOwnAnswer(run, user.uid, ownAnswer) : run} role="student" uid={user.uid} roster={sessionData.roster} pending={pending} onReviewPending={() => { pendingRetry.current?.focus(); pendingRetry.current?.scrollIntoView?.({ block: 'center' }); }} paused={state.isPaused} busy={state.teams?.[user?.uid] !== 'All'} classRoles={state.boardRoles} notice={notice} workspaceKey={'allo-board-draft:' + scope} t={t} onMove={id => action('vote', id)} onAnswer={value => action('answer', engine.stepOf(run).targetId, value)}/></div></div>;
}
export function LessonBoardTeacher({ sessionData, appId, activeSessionCode, user, t }) {
  const privateBoard = usePrivateBoard(appId, activeSessionCode, sessionData?.escapeRoomState, sessionData?.escapeRoomState?.privateAnswers === true);
  const state = sessionData?.escapeRoomState, authBoard = _resolveTeacherBoard(appId, activeSessionCode, state, privateBoard.host), scope = scopeOf(appId, activeSessionCode, state), run = engine.runOf(state), { busy, error: hostError } = useRuntime(scope), [error, setError] = useState(''), [confirm, setConfirm] = useState(''), current = useRef({ state, run, sessionData, scope }), mounted = useRef(true); current.current = { state, run, sessionData, scope };
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useEffect(() => { setError(''); setConfirm(''); }, [scope]);
  // End and restart replace the shared results, so keep this attempt's class report on this device first.
  const unsavedAllowed = useRef('');
  const keepResults = kind => {
    const owner = user?.uid || window.__alloFirebase?.auth?.currentUser?.uid || state.hostId, context = { appId, owner, mode: 'teacher', attemptId: state.attemptId, sessionCode: activeSessionCode, coverage: state.assessmentCoverage }, report = learningReport(authBoard || state.board, run, sessionData.roster || {}, { ...context, responses: readResponses(deviceStorage(), context) });
    if (!report.learners.some(item => item.answered)) return true;
    try { saveReport(deviceStorage(), appId, owner, report); return true; }
    catch (failure) { const key = state.attemptId + ':' + kind; if (unsavedAllowed.current === key) return true; unsavedAllowed.current = key; setError(tr(t, 'report_autosave_failed', 'The class results could not be saved on this device: {reason} Download them from "Save or export learning results", or confirm again to continue without saving.', { reason: errorText(t, failure) })); return false; }
  };
  const commit = async kind => {
    if ((kind === 'end' || kind === 'restart') && !keepResults(kind)) { setConfirm(''); return; }
    if (runtime.locks.has(scope)) return; runtime.locks.add(scope); runtime.emit(); setError('');
    // Rolled once per command so a retried transaction cannot reroll.
    const dice = engine.rollDice(2);
    let resolving = null;
    let restartedAttempt = null;
    // Private answers: grade with the values in the teacher-only document, read fresh for this command.
    let hostValues = privateBoard.host; if ((kind === 'resolve' || state?.board?.answersStripped) && state.privateAnswers === true) { try { const { fb } = connection(appId, activeSessionCode); hostValues = (await fb.getDoc(fb.doc(fb.db || window.__alloShared?.db, ...hostPath(appId, activeSessionCode, state.attemptId)))).data() || privateBoard.host; } catch (_) {} }
    try { const { fb, ref } = connection(appId, activeSessionCode); await writeBoardDocument(fb,ref,latest => { const fresh = latest?.escapeRoomState;
      if(!mounted.current || current.current.scope!==scope)return;
      if (!fresh || fresh.mode !== 'lesson-board' || fresh.attemptId !== state.attemptId || !fresh.isActive) throw Error('This board has changed. Review the current session.');
      const gradingBoard = _resolveTeacherBoard(appId, activeSessionCode, fresh, hostValues);
      const freshRun = fresh.privateAnswers === true ? withPrivateAnswers(engine.runOf(fresh), hostValues) : engine.runOf(fresh); if (freshRun.turn !== run.turn || engine.stepOf(freshRun).phase !== engine.stepOf(run).phase || engine.stepOf(freshRun).targetId !== engine.stepOf(run).targetId || (engine.stepOf(freshRun).retryRound||0)!==(engine.stepOf(run).retryRound||0)) throw Error('The teacher already advanced this move.');
      let patch;
      if (kind === 'roles') patch = { 'escapeRoomState.boardRoles': rolesConfig(!state.boardRoles?.enabled, latest.roster || {}) };
      else if (kind === 'pause') patch = { 'escapeRoomState.isPaused': !state.isPaused };
      // Ending keeps only a small marker: the class results were saved first, and a Mailbox session needs the room for later activities.
      else if (kind === 'end') patch = { escapeRoomState: { mode: 'lesson-board', isActive: false, isPaused: false, isGameOver: true, attemptId: fresh.attemptId, hostId: fresh.hostId } };
      else if (kind === 'restart') {
        if (engine.validateBoard(gradingBoard).length) throw Error('Return to the device that launched this board before restarting it.');
        const nextSession = engine.createSession(gradingBoard, fresh.hostId, latest.roster, { stripAnswers: !!fresh.board?.answersStripped });
        restartedAttempt = { attemptId: nextSession.attemptId, board: gradingBoard };
        patch = { escapeRoomState: { ...nextSession, boardRoles: rolesConfig(fresh.boardRoles?.enabled,latest.roster), ...(fresh.assessmentCoverage ? {assessmentCoverage:fresh.assessmentCoverage} : {}), ...(fresh.boardSupport ? {boardSupport:fresh.boardSupport} : {}) } };
      }
      else {
        if (fresh.isPaused) throw Error('Resume the board before choosing a move.');
        if (kind === 'resolve' && engine.validateBoard(gradingBoard).length) throw Error('The answer key for this live board is stored on the device that launched it. Return to that device or restart the board.');
        if (kind === 'resolve' && receivedBoardResponses(fresh, latest.roster, privateBoard.actions).length) throw Error(tr(t, 'received_before_resolve', 'New responses have arrived. Confirm received responses before resolving this activity.'));
        if (kind === 'resolve' && fresh.privateAnswers === true && Object.values(engine.stepOf(freshRun).answers || {}).some(answer => answer?.received && typeof answer.value !== 'string')) throw Error(tr(t, 'private_answers_loading', 'Some responses are still loading. Wait a moment, then resolve again.'));
        if (kind === 'resolve') resolving = { targetId: engine.stepOf(freshRun).targetId, answers: Object.fromEntries(Object.entries(engine.stepOf(freshRun).answers || {}).filter(([uid]) => Object.prototype.hasOwnProperty.call(latest.roster || {}, uid)).map(([uid, answer]) => [uid, answer?.value])) };
        const changes = kind === 'resolve' ? engine.resolve(gradingBoard, freshRun, latest.roster, { dice }) : kind === 'retry' ? engine.retry(gradingBoard,freshRun) : kind === 'next' ? engine.compactAdvance(gradingBoard, freshRun) : kind.fieldChoice ? engine.chooseFieldOpportunity(gradingBoard,freshRun,kind.fieldChoice) : engine.begin(gradingBoard, freshRun, kind.move,kind.funding,kind.route);
        patch = runPatch(fresh, changes);
        if (kind === 'resolve' && fresh.board?.answersStripped && !gradingBoard?.answersStripped) {
          const resolvedRun = engine.merge(freshRun, changes);
          const nextProgress = engine.derive(gradingBoard, resolvedRun);
          const stepResult = changes['steps.t' + freshRun.turn + '.result'];
          const toReveal = (nextProgress.complete || engine.turnLimit(gradingBoard, resolvedRun).reached)
            ? 'all'
            : (stepResult?.success ? [engine.stepOf(freshRun).targetId] : []);
          if (toReveal === 'all' || toReveal.length > 0) {
            patch['escapeRoomState.board'] = engine.revealBoardLocations(fresh.board, gradingBoard, toReveal);
          }
        }
        if (kind === 'next' && fresh.boardRoles?.enabled) patch['escapeRoomState.boardRoles'] = rolesConfig(true,latest.roster || {});
      }
      checkSize(applyDocument(latest, patch)); return patch; });
      if (resolving) recordResponses(deviceStorage(), { appId, owner: user?.uid || window.__alloFirebase?.auth?.currentUser?.uid || state.hostId, attemptId: state.attemptId }, resolving.targetId, resolving.answers);
      if (restartedAttempt) {
        _saveTeacherBoard(appId, activeSessionCode, restartedAttempt.attemptId, restartedAttempt.board);
        if (privateTransport(ref) && typeof fb.setDoc === 'function') {
          try { await fb.setDoc(fb.doc(fb.db || window.__alloShared?.db, ...hostPath(appId, activeSessionCode, restartedAttempt.attemptId)), { attemptId: restartedAttempt.attemptId, ready: true, board: restartedAttempt.board }, { merge: true }); } catch (_) {}
        }
      }
      if (kind === 'end' || kind === 'restart') _clearTeacherBoard(appId, activeSessionCode, state.attemptId);
      if ((kind === 'end' || kind === 'restart') && state.privateAnswers === true && privateTransport(ref)) clearPrivateAnswers(fb, appId, activeSessionCode, state.attemptId);
      if (mounted.current && current.current.scope===scope && current.current.state?.attemptId === state.attemptId) setConfirm('');
    } catch (error) { if (mounted.current && current.current.scope===scope && current.current.state?.attemptId === state.attemptId) setError(errorText(t, error)); } finally { runtime.locks.delete(scope); runtime.emit(); }
  };
  if (state?.mode !== 'lesson-board' || !state.isActive) return null;
  if (engine.validatePublicBoard(state.board).length) return <p role="alert">{tr(t, 'invalid', 'This board could not be opened. Ask the teacher to regenerate it.')}</p>;
  return <section className="lb lb-panel" data-theme={state.board.theme} aria-label={tr(t, 'teacher_controls', 'Lesson board teacher controls')}><Styles/><BoardTeacherConnection key={'connection:' + scope} busy={busy} t={t}/><LessonBoardHost sessionData={sessionData} appId={appId} activeSessionCode={activeSessionCode}/><div className="lb-row"><button type="button" disabled={busy || !!confirm} onClick={() => commit('pause')}>{state.isPaused ? tr(t, 'resume', 'Resume board') : tr(t, 'pause', 'Pause board')}</button><button type="button" disabled={busy || !!confirm} onClick={() => setConfirm('restart')}>{tr(t, 'restart', 'Restart shared board')}</button><button type="button" disabled={busy || !!confirm} onClick={() => setConfirm('end')}>{tr(t, 'end', 'End board')}</button></div><p className="lb-muted">{tr(t, 'host_required', 'Keep the teacher session open and connected during live play. The teacher chooses moves and resolves activities after learners respond.')}</p>{(error || hostError) && <p role="alert" className="lb-notice">{error || errorText(t, hostError)}</p>}{confirm && <Confirmation busy={busy} t={t} title={confirm === 'restart' ? tr(t, 'restart_title', 'Restart this board?') : tr(t, 'end_title', 'End the shared board?')} message={confirm === 'restart' ? tr(t, 'restart_live_notice_saves', 'Everyone starts again with no explored locations, constructed projects, or responses. The class results so far are saved on this device first. The generated board stays the same.') : tr(t, 'end_notice_saves', 'This closes the board for everyone. The class results are saved on this device first.')} confirm={confirm === 'restart' ? tr(t, 'restart_everyone', 'Restart for everyone') : tr(t, 'end_everyone', 'End for everyone')} onCancel={() => setConfirm('')} onConfirm={() => commit(confirm)}/>}<BoardView support={state.boardSupport} key={scope} board={authBoard || state.board} run={state.privateAnswers === true ? withPrivateAnswers(run, privateBoard.host) : run} role="teacher" roster={sessionData.roster || {}} workspaceKey={'allo-board-teacher-workspace:' + scope + ':' + (user?.uid || window.__alloFirebase?.auth?.currentUser?.uid || state.hostId || '')} pendingResponses={receivedBoardResponses(state, sessionData.roster, privateBoard.actions)} onCheckResponses={() => { runtime.checks.set(scope, (runtime.checks.get(scope) || 0) + 1); runtime.emit(); }} classRoles={state.boardRoles} onToggleRoles={()=>commit('roles')} reportContext={{appId, owner:user?.uid || window.__alloFirebase?.auth?.currentUser?.uid || state.hostId, mode:'teacher', attemptId:state.attemptId, sessionCode:activeSessionCode, coverage:state.assessmentCoverage}} onReveal={id => recordReveal(deviceStorage(), { appId, owner: user?.uid || window.__alloFirebase?.auth?.currentUser?.uid || state.hostId, attemptId: state.attemptId }, id, '*')} busy={busy || !!confirm} paused={state.isPaused} onMove={(id,funding,route) => commit({ move: id, funding, route })} onResolve={() => commit('resolve')} onRetry={()=>commit('retry')} onFieldChoice={fieldChoice=>commit({fieldChoice})} onAdvance={() => commit('next')} t={t}/></section>;
}
window.AlloModules = window.AlloModules || {};
window.AlloModules.LessonBoardModule = true;
window.AlloModules.LessonBoardEngine = engine;
window.AlloModules.LessonBoardSetup = LessonBoardSetup;
window.AlloModules.LessonBoardSolo = LessonBoardSolo;
window.AlloModules.LessonBoardHost = LessonBoardHost;
window.AlloModules.LessonBoardStudent = LessonBoardStudent;
window.AlloModules.LessonBoardTeacher = LessonBoardTeacher;
