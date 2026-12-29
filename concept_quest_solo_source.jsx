/* Solo orchestration keeps game rules, local persistence and AI narration separate. */
function _ensureConceptQuestSoloA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-concept-quest-solo-a11y-css')) return;
  const style = document.createElement('style');
  style.id = 'allo-concept-quest-solo-a11y-css';
  const SCOPES = ['[data-concept-quest-solo="true"]', '[data-concept-quest-solo-gm="true"]', '[data-targeted-practice]'];
  const RT = 'html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body';
  const DARK = ['html.dark body', 'html.theme-dark body', 'html[data-reading-theme="dark"] body', 'html body.dark', 'html body.theme-dark', 'html body[data-reading-theme="dark"]', 'html body .dark', 'html body .theme-dark', 'html body [data-reading-theme="dark"]'];
  const HC = ['html.theme-contrast body', 'html[data-reading-theme="highContrast"] body', 'html body.theme-contrast', 'html body[data-reading-theme="highContrast"]', 'html body .theme-contrast', 'html body [data-reading-theme="highContrast"]'];
  const on = (ps, suf) => ps.map(p => SCOPES.map(sc => `${p} ${sc}${suf}`).join(', ')).join(', ');
  const rtOn = suf => SCOPES.map(sc => `${RT} ${sc}${suf}`).join(', ');
  style.textContent =
    '[data-concept-quest-solo="true"] button,[data-concept-quest-solo="true"] a,[data-concept-quest-solo="true"] summary,[data-concept-quest-solo="true"] [role="button"],[data-concept-quest-solo="true"] input,[data-concept-quest-solo="true"] select,[data-concept-quest-solo="true"] textarea,[data-concept-quest-solo="true"] label,[data-concept-quest-solo-gm="true"] button,[data-concept-quest-solo-gm="true"] summary,[data-concept-quest-solo-gm="true"] input,[data-concept-quest-solo-gm="true"] select,[data-concept-quest-solo-gm="true"] textarea,[data-targeted-practice] button,[data-targeted-practice] input,[data-targeted-practice] select,[data-targeted-practice] textarea{touch-action:manipulation}' +
    '[data-concept-quest-solo="true"] :focus-visible,[data-concept-quest-solo-gm="true"] :focus-visible,[data-targeted-practice] :focus-visible{outline:2px solid #4f46e5 !important;outline-offset:2px !important}' +
    '@media (forced-colors: active){[data-concept-quest-solo="true"] :focus-visible,[data-concept-quest-solo-gm="true"] :focus-visible,[data-targeted-practice] :focus-visible{outline:2px solid Highlight !important;outline-offset:2px !important}[data-concept-quest-solo="true"] [aria-pressed="true"],[data-concept-quest-solo-gm="true"] [aria-pressed="true"]{border-color:Highlight !important}[data-concept-quest-solo="true"] [role="progressbar"]>div{background-color:Highlight !important;forced-color-adjust:none}}' +
    '@media (prefers-reduced-motion: reduce){[data-concept-quest-solo="true"],[data-concept-quest-solo="true"] *,[data-concept-quest-solo-gm="true"],[data-concept-quest-solo-gm="true"] *,[data-targeted-practice],[data-targeted-practice] *{animation-duration:0.001ms !important;animation-iteration-count:1 !important;transition-duration:0.001ms !important;scroll-behavior:auto !important}}' +
    '@media print{[data-concept-quest-solo="true"],[data-concept-quest-solo-gm="true"],[data-targeted-practice],div.fixed:has(>[data-concept-quest-solo="true"]){display:none !important}}' +
    '@media screen{' +
    `${rtOn('')}{background-color:var(--allo-rt-surface,#faf5eb) !important;background-image:none !important;color:var(--allo-rt-fg,#1f2937) !important;border-color:var(--allo-rt-border,#cbd5e1) !important}` +
    `${rtOn(' :where(div,section,article,aside,p,li,details):is([class*="bg-"],[style*="background"]):not([role="progressbar"] *):not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-emerald-6"]):not([class*="bg-emerald-7"]):not([class*="bg-amber-6"]):not([class*="bg-amber-7"]):not([class*="bg-slate-8"]):not([class*="bg-slate-9"])')}{background-color:var(--allo-rt-surface-raised,#fffdf8) !important;background-image:none !important;color:var(--allo-rt-fg,#1f2937) !important;border-color:var(--allo-rt-border,#cbd5e1) !important}` +
    `${rtOn(' :where(h1,h2,h3,h4,p,span,label,li,strong,summary):not(.text-white)')}{color:var(--allo-rt-fg,#1f2937) !important}` +
    `${rtOn(' :where(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),select,textarea,button:not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-emerald-6"]):not([class*="bg-emerald-7"]))')}{background-color:var(--allo-rt-control,var(--allo-rt-surface-raised,#fffdf8)) !important;color:var(--allo-rt-fg,#1f2937) !important;border-color:var(--allo-rt-border,#94a3b8) !important}` +
    `${on(DARK, '')}{background-color:#0f172a !important;background-image:none !important;color:#f1f5f9 !important;border-color:#475569 !important;color-scheme:dark}` +
    `${on(DARK, ' :where(div,section,article,aside,p,li,details):is([class*="bg-"],[style*="background"]):not([role="progressbar"] *):not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-emerald-6"]):not([class*="bg-emerald-7"])')}{background-color:#1e293b !important;background-image:none !important;color:#f1f5f9 !important;border-color:#475569 !important}` +
    `${on(DARK, ' :where(h1,h2,h3,h4,p,span,label,li,strong,summary):not(.text-white)')}{color:#f1f5f9 !important}` +
    `${on(DARK, ' :where(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),select,textarea)')}{background-color:#020617 !important;color:#f8fafc !important;border-color:#64748b !important}` +
    `${on(DARK, ' :where(button:not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-emerald-6"]):not([class*="bg-emerald-7"]))')}{background-color:#1e293b !important;color:#f8fafc !important;border-color:#64748b !important}` +
    `${on(DARK, ' :is(button[class*="bg-indigo-6"],button[class*="bg-indigo-7"])')}{background-color:#4338ca !important;color:#ffffff !important;border-color:#818cf8 !important}` +
    `${on(DARK, ' :is(button[class*="bg-emerald-6"],button[class*="bg-emerald-7"])')}{background-color:#047857 !important;color:#ffffff !important;border-color:#34d399 !important}` +
    `${on(HC, '')}{background-color:#000000 !important;background-image:none !important;color:#ffffff !important;border:2px solid #ffff00 !important;color-scheme:dark}` +
    `${on(HC, ' :where(div,section,article,aside,p,li,details):is([class*="bg-"],[style*="background"]):not([role="progressbar"] *)')}{background-color:#000000 !important;background-image:none !important;color:#ffffff !important;border-color:#ffff00 !important}` +
    `${on(HC, ' :where(h1,h2,h3,h4,p,span,label,li,strong,summary)')}{color:#ffffff !important}` +
    `${on(HC, ' :where(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),select,textarea)')}{background-color:#000000 !important;color:#ffffff !important;border:2px solid #ffff00 !important}` +
    `${on(HC, ' button')}{background-color:#000000 !important;background-image:none !important;color:#ffff00 !important;border:2px solid #ffff00 !important}` +
    `${on(HC, ' button *')}{color:#ffff00 !important}` +
    `${on(HC, ' button[aria-pressed="true"]')}{box-shadow:inset 0 0 0 2px #ffff00 !important}` +
    `${on(HC, ' :focus-visible')}{outline:3px solid #ffff00 !important;outline-offset:2px !important}` +
    '}';
  document.head.appendChild(style);
}
_ensureConceptQuestSoloA11yCss();
function createConceptQuestSoloSession(engine, generatedContent, translate) {
  return window.AlloModules.ConceptQuestSoloEngine.createSession(engine, generatedContent, translate);
}
function ConceptQuestTargetedPractice({quest,value,onChange,t}) {
  React.useEffect(() => { _ensureConceptQuestSoloA11yCss(); }, []);
  // Item text uses the Assess view's light markdown (Concept Quest opens from it); plain text without it.
  const cqMd = window.AlloModules?.QuizView?.markdown || { inline: v => v == null ? '' : String(v), block: v => v == null ? '' : String(v), plain: v => v == null ? '' : String(v) };
  // Explanations can be fact-check text carrying [[KEY:...]] markers; show only the reviewed words.
  const cqExplanation = text => cqMd.block(window.AlloModules?.QuizView?.keyQuality?.factCheckText ? window.AlloModules.QuizView.keyQuality.factCheckText(text) : text);
  const engine=window.AlloModules.ConceptQuestSoloEngine;
  const tr=(key,fallback)=>{const result=t?.('concept_quest.'+key);return typeof result==='string'&&result!=='concept_quest.'+key?result:fallback;};
  const heading=React.useRef(null),resume=React.useRef(null),mountedRef=React.useRef(false),[error,setError]=React.useState('');
  const bank=quest.solo.bank,targets=(value?.targets||[]).map(index=>bank.find(item=>item.sourceIndex===index)).filter(Boolean);
  const position=value?.entries?.length||0,item=targets[position],checked=!!value?.checked,lastItem=checked?targets[position-1]:null,last=lastItem?engine.grade(lastItem,value.entries[position-1]):null;
  const start=()=>{
    const allMissed=engine.coverage(quest).missedItems;
    const prevSet=new Set(value?.targets||[]);
    const remainingMissed=allMissed.filter(entry=>!prevSet.has(entry.sourceIndex));
    const pool=remainingMissed.length?remainingMissed:allMissed;
    const next=pool.slice(0,5).map(entry=>entry.sourceIndex);
    const first=next.length?bank.find(entry=>entry.sourceIndex===next[0]):null;
    if(!next.length||!first){setError(tr('solo_targeted_none','No missed items remain for focused practice.'));return;}
    onChange({targets:next,entries:[],response:engine.initialResponse(first),checked:false});setError('');
  };
  React.useEffect(()=>{
    const isInitial=!mountedRef.current;
    mountedRef.current=true;
    if(!value)return;
    if(isInitial&&value.closed)return;
    (value.closed?resume.current:heading.current)?.focus();
  },[position,checked,!!value,!!value?.closed]);
  const secondaryBtn='min-h-11 rounded-lg border border-slate-400 bg-white px-4 py-2 font-semibold text-slate-900 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1';
  if(!value||value.closed)return <button ref={resume} type="button" data-start-targeted-practice onClick={()=>value?onChange({...value,closed:false}):start()} className="mt-3 min-h-11 rounded-lg bg-cyan-800 px-4 py-2 font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1">{value?tr('solo_targeted_resume','Resume focused practice'):tr('solo_targeted_start','Practice up to five missed ideas')}</button>;
  const practiceGrades=(!checked&&!item)?targets.map((entry,idx)=>engine.grade(entry,value.entries?.[idx]||{})):[];
  const practiceGradedCount=practiceGrades.filter(g=>g.gradable).length;
  const practiceCorrectCount=practiceGrades.filter(g=>g.gradable&&g.correct).length;
  return <section data-targeted-practice className="mt-4 space-y-3 rounded-xl border-2 border-cyan-400 bg-white p-4"><h4 ref={heading} tabIndex={-1} className="font-bold">{tr('solo_targeted_title','Focused practice')}</h4><p className="text-sm">{tr('solo_targeted_help','These checks save with your adventure and stay separate from its original scores, health, and experience.')}</p><p role="status">{position+' / '+targets.length+' '+tr('solo_targeted_checked','practice items checked')}</p>{checked&&lastItem?<div><p role="status" className="font-bold">{last.gradable?(last.correct?tr('solo_targeted_correct','Correct practice response'):tr('solo_targeted_review','Review this idea again')):tr('solo_targeted_self_review','Self-review recorded; no automatic score.')}</p><p className="mt-2 whitespace-pre-wrap">{cqMd.inline(engine.answerGuide(lastItem))}</p>{lastItem.explanation&&<div className="mt-2">{cqExplanation(lastItem.explanation)}</div>}<button type="button" className={'mt-3 ' + secondaryBtn} onClick={()=>onChange({...value,checked:false,response:item?engine.initialResponse(item):{}})}>{tr('solo_targeted_continue','Continue practice')}</button></div>:item?<><ConceptQuestSoloQuestion key={item.id} item={item} response={value.response||{}} onChange={response=>{onChange({...value,response});setError('');}} guideOpen={value.response?.guideRevealed} onGuideOpen={()=>{}} legend={tr('solo_targeted_respond','Review and respond')} t={t}/><button type="button" className="min-h-11 rounded-lg bg-cyan-800 px-4 py-2 font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1" onClick={()=>{const result=engine.grade(item,value.response||{});if(!result.complete){setError(tr('solo_targeted_incomplete','Complete the response and any self-review before checking.'));return;}onChange({...value,entries:[...value.entries,value.response],checked:true});}}>{tr('solo_targeted_check','Check practice response')}</button>{error&&<p role="alert">{error}</p>}</>:<><p>{tr('solo_targeted_complete','Focused practice complete. Explain one connection in your own words, or revisit an idea you still find difficult.')}</p>{practiceGradedCount>0&&<p className="text-sm font-bold text-cyan-950">{practiceCorrectCount+' / '+practiceGradedCount+' '+tr('solo_targeted_score_note','graded practice items answered accurately.')}</p>}<button type="button" className={secondaryBtn} onClick={start}>{tr('solo_targeted_again','Start another focused practice')}</button></>}<div className="pt-1"><button type="button" className={secondaryBtn} onClick={()=>onChange({...value,closed:true})}>{tr('solo_targeted_close','Close practice')}</button></div></section>;
}
function _cqAiUsable(fn) {
  try {
    if (typeof window !== 'undefined' && typeof window.__alloAiUsable === 'function') return !!window.__alloAiUsable('text', fn);
    if (typeof fn !== 'function' || fn._alloQrBlocked) return false;
    if (typeof window !== 'undefined') {
      if (window.__alloStudentAiDisabled === true || window.__alloAiSecretsLocked === true || window._alloQrBlocked === true) return false;
      const qr = window.__alloQrStudentMode;
      if (qr === true || (qr && typeof qr === 'object' && qr.active === true && qr.allowAi === false)) return false;
    }
    return true;
  } catch (_) {
    return false;
  }
}
function ConceptQuestSolo({ generatedContent, inputText = '', callGemini, user, appId, t, onClose, onSafetyFlag }) {
  React.useEffect(() => { _ensureConceptQuestSoloA11yCss(); }, []);
  // Item text uses the Assess view's light markdown (Concept Quest opens from it); plain text without it.
  const cqMd = window.AlloModules?.QuizView?.markdown || { inline: v => v == null ? '' : String(v), block: v => v == null ? '' : String(v), plain: v => v == null ? '' : String(v) };
  // Explanations can be fact-check text carrying [[KEY:...]] markers; show only the reviewed words.
  const cqCleanExplanationText = text => {
    const cleaned = window.AlloModules?.QuizView?.keyQuality?.factCheckText ? window.AlloModules.QuizView.keyQuality.factCheckText(text) : text;
    return typeof cleaned === 'string' ? cleaned.replace(/^\s*\[\[KEY:[A-Z0-9_-]+\]\]\s*/i, '').trim() : '';
  };
  const cqExplanation = text => cqMd.block(cqCleanExplanationText(text));
  const tr = (key, fallback, params = {}) => {
    const fullKey = 'concept_quest.' + key;
    const translated = typeof t === 'function' ? t(fullKey, params) : '';
    const value = typeof translated === 'string' && translated && translated !== fullKey ? translated : fallback;
    return Object.keys(params).reduce((text,name) => text.split('{' + name + '}').join(String(params[name])),value);
  };
  const base = window.AlloModules.ConceptQuestEngine;
  const solo = window.AlloModules.ConceptQuestSoloEngine;
  const saves = window.AlloModules.ConceptQuestSoloStorage;
  const GM = window.AlloModules.ConceptQuestSoloGM;
  const userId = user?.uid || 'device-local';
  const context = { generatedContent, userId, appId: appId || 'alloflow-local' };
  const sourceSignature = React.useMemo(() => {
    try { return JSON.stringify([userId, context.appId, generatedContent]); } catch (_) { return String(userId) + ':' + String(context.appId); }
  }, [userId, context.appId, generatedContent]);
  const [, setAiConfigRevision] = React.useState(0);
  React.useEffect(() => {
    const onAiChange = () => setAiConfigRevision(v => v + 1);
    const events = ['alloflow:ai-config-changed', 'alloflow:student-ai-config-changed', 'alloflow:ai-key-lock-changed'];
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      events.forEach(ev => window.addEventListener(ev, onAiChange));
    }
    return () => {
      if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        events.forEach(ev => window.removeEventListener(ev, onAiChange));
      }
    };
  }, []);
  const items = React.useMemo(() => solo.normalizeItems(generatedContent), [sourceSignature]);
  const canUseAi = _cqAiUsable(callGemini);
  const SetupNotice = typeof window !== 'undefined' ? (window.AlloModules?.AlloAiSetupNotice || window.AlloAiSetupNotice || null) : null;
  const [run, setRun] = React.useState(null);
  const [setupRole, setSetupRole] = React.useState('analyst');
  const [setupAi, setSetupAi] = React.useState(canUseAi);
  const setupAiTouchedRef = React.useRef(false);
  React.useEffect(() => { if (canUseAi && !setupAiTouchedRef.current) setSetupAi(true); }, [canUseAi]);
  const [saved, setSaved] = React.useState({status:'loading'});
  const [saveStatus, setSaveStatus] = React.useState({status:'idle'});
  const [confirmation, setConfirmation] = React.useState('');
  const [error, setError] = React.useState('');
  const [turnFeedback, setTurnFeedback] = React.useState('');
  const soloRootRef = React.useRef(null);
  const headingRef = React.useRef(null);
  const actionLock = React.useRef(false);
  const revision = React.useRef(null);
  const saveBlocked = React.useRef(false);
  const dirtyRef = React.useRef(false);
  const latest = React.useRef(null);
  const latestByScope = React.useRef(new Map());
  const active = run?._scope === sourceSignature ? run : null;
  const quest = active?.quest;
  const currentRoom = quest ? base.getRoom(quest, quest.currentRoomId) : null;
  const item = quest ? solo.currentItem(quest) : null;
  const progress = quest ? solo.coverage(quest) : null;
  const terminal = quest && ['complete','defeat'].includes(quest.phase);
  const debrief = terminal ? solo.createDebrief(quest) : null;
  const buttonClass = 'min-h-11 rounded-xl px-4 py-2 font-bold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed';
  const gameLabel = (entry,field = 'name') => tr(entry[field + 'Key'] || ('role_' + entry.id + '_' + field),entry[field] || '');
  const soloAbilityCopy = (ability) => {
    const raw = gameLabel(ability, 'description');
    return String(raw || '').replace(/\bparty HP\b/gi, 'your health').replace(/\bparty shield\b/gi, 'your shield');
  };
  const getLocalStorage = () => {
    try {
      const isUnauthStudent = !user?.uid && typeof window !== 'undefined' && (window.__alloStudentView === true || window.__alloLearnerRoleActive === true);
      return isUnauthStudent ? window.sessionStorage : window.localStorage;
    } catch (_) { return null; }
  };
  function snapshotOf(value) {
    return {version:1,quest:value.quest,roleId:value.roleId,abilityId:value.abilityId,response:value.response,recapOpen:value.recapOpen,gmState:value.gmState,aiEnabled:value.aiEnabled,practice:value.practice||null};
  }
  function saveRun(value, explicit = false, quiet = false) {
    if (!value || value._scope !== sourceSignature || (saveBlocked.current && !explicit)) return null;
    const result = saves.save(getLocalStorage(),{...context,expectedRevision:revision.current},snapshotOf(value));
    if (result.status === 'saved') {
      revision.current = result.revision; saveBlocked.current = false; dirtyRef.current = false;
      if (!quiet) { setSaved({...result,status:'saved'}); setSaveStatus({status:'saved',savedAt:result.snapshot?.savedAt || Date.now()}); }
    } else {
      if (result.status === 'conflict') saveBlocked.current = true;
      if (!quiet) setSaveStatus(result);
    }
    return result;
  }
  latest.current = {active,saveRun,isDirty:() => dirtyRef.current};
  if (active) latestByScope.current.set(sourceSignature, {active,saveRun,dirty:dirtyRef.current});
  React.useEffect(() => {
    const result = saves.read(getLocalStorage(), context);
    revision.current = result.revision ?? null; saveBlocked.current = false; dirtyRef.current = false;
    setRun(null); setSaved(result); setSaveStatus({status:'idle'}); setError(''); setConfirmation(''); actionLock.current = false;
  },[sourceSignature]);
  React.useEffect(() => {
    if (!active || saveBlocked.current || !dirtyRef.current) return;
    setSaveStatus({status:'saving'});
    const timer = setTimeout(() => saveRun(active),300);
    return () => clearTimeout(timer);
  },[active,sourceSignature]);
  React.useEffect(() => {
    const flush = () => { const value = latest.current; if (value?.active && value.isDirty()) value.saveRun(value.active); };
    const visibility = () => { if (document.visibilityState === 'hidden') flush(); };
    const external = event => {
      if (event.storageArea && event.storageArea !== getLocalStorage()) return;
      let ownKey = null;
      try { ownKey = saves.keyFor(context); } catch (_) { return; }
      if (event.key !== null && event.key !== ownKey) return;
      const result = saves.read(getLocalStorage(),context);
      if (result.revision === revision.current) return;
      if (latest.current?.active) { saveBlocked.current = true; setSaveStatus({status:'conflict'}); }
      else { revision.current = result.revision ?? null; setSaved(result); }
    };
    window.addEventListener('pagehide',flush); window.addEventListener('storage',external); document.addEventListener('visibilitychange',visibility);
    return () => {
      window.removeEventListener('pagehide',flush); window.removeEventListener('storage',external); document.removeEventListener('visibilitychange',visibility);
      // Preserve the last committed response even when the debounce has not
      // fired. A separate scope entry retains the departing learner/resource
      // snapshot after the next render has already hidden that adventure.
      const departing = latestByScope.current.get(sourceSignature);
      if (departing?.active && departing.dirty) departing.saveRun(departing.active, false, true);
      latestByScope.current.delete(sourceSignature);
    };
  },[sourceSignature]);
  React.useEffect(() => { actionLock.current = false; headingRef.current?.focus(); },[quest?.sessionId,quest?.turn,quest?.currentRoomId,active?.recapOpen,confirmation]);
  function restoreSaved() {
    const result = saves.read(getLocalStorage(),context);
    setSaved(result); revision.current = result.revision ?? null;
    if (result.status !== 'saved') { setError(tr('solo_resume_unavailable','This saved adventure is no longer available. You can start a new adventure.')); return; }
    const value = result.snapshot;
    saveBlocked.current = false; dirtyRef.current = false; setConfirmation(''); setError('');
    setRun({...value,_scope:sourceSignature});
    setSaveStatus({status:'saved',savedAt:value.savedAt});
  }
  function start() {
    try {
      const next = createConceptQuestSoloSession(base,generatedContent,tr);
      const roleId = active?.roleId || setupRole;
      const abilityId = base.ROLES.find(role => role.id === roleId)?.abilityId || 'analyze';
      const value = {_scope:sourceSignature,quest:next,roleId,abilityId,response:solo.initialResponse(solo.currentItem(next)),recapOpen:false,gmState:null,aiEnabled:active ? active.aiEnabled : setupAi};
      const latestSaved = saves.read(getLocalStorage(), context);
      revision.current = latestSaved.revision ?? null;
      saveBlocked.current = false;
      dirtyRef.current = false;
      setRun(value); setError(''); setConfirmation(''); actionLock.current = false; saveRun(value, true);
    } catch (failure) { setError(failure.message || tr('launch_failed','Concept Quest could not launch.')); }
  }
  function updateRun(patch) {
    const expectedSession = quest?.sessionId;
    dirtyRef.current = true;
    setRun(previous => previous?._scope === sourceSignature && previous.quest.sessionId === expectedSession ? {...previous,...patch} : previous);
  }
  function applyResult(result, recap = false, preserveResponse = false) {
    if (result.error) { setError(result.error); actionLock.current = false; return; }
    updateRun({quest:result.quest,response:preserveResponse?active.response:solo.initialResponse(solo.currentItem(result.quest)),recapOpen:recap}); setError('');
  }
  function travel(roomId) {
    if (!quest || active.recapOpen || actionLock.current || confirmation) return;
    actionLock.current = true; applyResult(solo.travel(base,quest,roomId));
  }
  function resolveTurn() {
    if (!quest || active.recapOpen || actionLock.current || confirmation) return;
    actionLock.current = true;
    applyResult(solo.resolveTurn(base,quest,{roleId:active.roleId,abilityId:active.abilityId,response:active.response}),true);
  }
  function close() { if(active && dirtyRef.current)saveRun(active); onClose?.(); }
  function deleteSave() {
    const result = saves.clear(getLocalStorage(),{...context,expectedRevision:revision.current});
    if(result.status === 'cleared') { revision.current = null; setSaved({status:'empty',revision:null});setConfirmation(''); }
    else {setSaveStatus(result);if(result.status === 'conflict')saveBlocked.current = true;setError(tr('solo_delete_failed','The save could not be removed. Another tab may have changed it.'));}
  }
  const canResolve = item && solo.grade(item,active?.response || {}).complete;
  const hotkeyRef = React.useRef(null);
  hotkeyRef.current = { active, quest, currentRoom, item, terminal, confirmation, canResolve, resolveTurn, updateRun, travel, base, tr };
  React.useEffect(() => {
    if (!active?.recapOpen || !quest?.lastRound) return;
    const lr = quest.lastRound;
    const verdict = lr.gradable === false
      ? tr('solo_review_recorded', 'Self-review recorded.')
      : lr.correct
        ? tr('solo_correct', 'Correct. Your ability succeeded!')
        : lr.status === 'partially-correct'
          ? tr('solo_partly_correct', 'Partly correct. Review the answer guide before your next turn.')
          : tr('solo_incorrect', 'Review the concept and try another turn.');
    const damageText = tr('solo_damage', 'You dealt {damage} damage and lost {incoming} health.', { damage: lr.damage, incoming: lr.incoming });
    const clearedText = lr.enemyDefeated
      ? (lr.roomKind === 'boss' ? tr('solo_boss_cleared', 'Mastery Gate defeated!') : tr('solo_room_cleared', 'Encounter cleared! Concept sigil earned.'))
      : '';
    setTurnFeedback([verdict, damageText, clearedText].filter(Boolean).join(' '));
  }, [active?.recapOpen, quest?.lastRound, quest?.turn]);
  React.useEffect(() => {
    if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return undefined;
    const isTypingControl = el => {
      if (!el || el.nodeType !== 1) return false;
      const tag = String(el.tagName || '').toUpperCase();
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
      return Boolean(el.isContentEditable || (typeof el.getAttribute === 'function' && el.getAttribute('contenteditable') === 'true'));
    };
    const onKeyDown = event => {
      const st = hotkeyRef.current;
      if (!st || !st.active || !st.quest || st.confirmation || st.terminal) return;
      if (event.defaultPrevented || event.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target && event.target.nodeType === 1 ? event.target : null;
      const activeEl = typeof document !== 'undefined' && document.activeElement && document.activeElement.nodeType === 1 ? document.activeElement : null;
      if (isTypingControl(target) || isTypingControl(activeEl)) return;
      const key = String(event.key || '');
      const lower = key.toLowerCase();
      if ((key === '1' || key === '2' || key === '3' || key === '4') && !st.active.recapOpen && st.quest.phase === 'battle' && st.item && !st.item.selfReviewRequired) {
        const idx = Number(key) - 1;
        const type = st.item.type || 'mcq';
        if (type === 'mcq' && Array.isArray(st.item.options) && idx < st.item.options.length) {
          event.preventDefault();
          st.updateRun({ response: { ...(st.active.response || {}), answerIndex: idx } });
          setTurnFeedback(st.tr('solo_hotkey_choice', 'Selected choice {num}.', { num: idx + 1 }));
          return;
        }
        if (type === 'multi-select' && Array.isArray(st.item.options) && idx < st.item.options.length) {
          event.preventDefault();
          const prevList = Array.isArray(st.active.response?.selectedIndices) ? st.active.response.selectedIndices : [];
          const has = prevList.includes(idx);
          const nextList = has ? prevList.filter(v => v !== idx) : [...prevList, idx];
          st.updateRun({ response: { ...(st.active.response || {}), selectedIndices: nextList } });
          setTurnFeedback(has ? st.tr('solo_hotkey_unselected', 'Unselected choice {num}.', { num: idx + 1 }) : st.tr('solo_hotkey_choice', 'Selected choice {num}.', { num: idx + 1 }));
          return;
        }
        if (type === 'answer-evidence') {
          const ansOpts = st.item.answerOptions || st.item.options || [];
          if (idx < ansOpts.length) {
            event.preventDefault();
            st.updateRun({ response: { ...(st.active.response || {}), answerIndex: idx } });
            setTurnFeedback(st.tr('solo_hotkey_choice', 'Selected choice {num}.', { num: idx + 1 }));
            return;
          }
        }
      }
      if (lower === 'h' && !st.active.recapOpen && st.quest.phase === 'battle') {
        const hintDetails = soloRootRef.current?.querySelector?.('details[data-solo-hint-box]');
        if (hintDetails) {
          event.preventDefault();
          hintDetails.open = !hintDetails.open;
          setTurnFeedback(hintDetails.open ? st.tr('solo_hint_opened', 'Strategy clue opened.') : st.tr('solo_hint_closed', 'Strategy clue closed.'));
        } else {
          setTurnFeedback(st.tr('solo_hint_none', 'No strategy clue is available for this item.'));
        }
        return;
      }
      if (lower === 'n' || key === 'Enter') {
        if (key === 'Enter') {
          const focusTag = String((target || activeEl)?.tagName || '').toUpperCase();
          if (focusTag === 'BUTTON' || focusTag === 'A' || focusTag === 'SUMMARY') return;
        }
        if (st.active.recapOpen && st.quest.lastRound) {
          event.preventDefault();
          st.updateRun({ recapOpen: false });
          setTurnFeedback(st.tr('solo_continuing', 'Continuing adventure.'));
          return;
        }
        if (!st.active.recapOpen && st.quest.phase === 'battle' && st.canResolve) {
          event.preventDefault();
          st.resolveTurn();
          return;
        }
        if (!st.active.recapOpen && st.quest.phase === 'explore' && st.currentRoom) {
          const neighbors = Array.isArray(st.currentRoom.neighbors) ? st.currentRoom.neighbors : [];
          const reqSigils = st.base.requiredSigils(st.quest);
          const sigilsLeft = Math.max(0, reqSigils - st.quest.sigils.length);
          const nextRoomId = neighbors.find(id => {
            const room = st.base.getRoom(st.quest, id);
            return room && !(room.kind === 'boss' && sigilsLeft > 0);
          });
          if (nextRoomId) {
            event.preventDefault();
            const room = st.base.getRoom(st.quest, nextRoomId);
            st.travel(nextRoomId);
            setTurnFeedback(st.tr('solo_hotkey_travel', 'Entered {room}.', { room: room?.name || nextRoomId }));
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
  const [speakingSoloKey, setSpeakingSoloKey] = React.useState('');
  const [mapOpen, setMapOpen] = React.useState(true);
  const speakingSoloRef = React.useRef('');
  const speechTokenRef = React.useRef(0);
  const soloMountedRef = React.useRef(true);
  speakingSoloRef.current = speakingSoloKey;
  React.useEffect(() => {
    if (quest?.phase) setMapOpen(quest.phase === 'explore');
  }, [quest?.phase]);
  const stopSoloSpeech = () => {
    speechTokenRef.current += 1;
    try { if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') window.AlloSpeechPlayer.stop(); } catch (_) {}
    try { if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') window.speechSynthesis.cancel(); } catch (_) {}
    if (soloMountedRef.current) setSpeakingSoloKey('');
  };
  React.useEffect(() => {
    if (speakingSoloRef.current) stopSoloSpeech();
  }, [quest?.sessionId, quest?.turn, quest?.currentRoomId, active?.recapOpen, confirmation]);
  React.useEffect(() => {
    soloMountedRef.current = true;
    if (typeof window === 'undefined') return () => { soloMountedRef.current = false; };
    const onSpeechState = (e) => {
      if (soloMountedRef.current && speakingSoloRef.current && e && e.detail && e.detail.isPlaying === false) setSpeakingSoloKey('');
    };
    window.addEventListener('allo-speech-state', onSpeechState);
    return () => {
      soloMountedRef.current = false;
      speechTokenRef.current += 1;
      window.removeEventListener('allo-speech-state', onSpeechState);
      if (speakingSoloRef.current) {
        try { if (window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') window.AlloSpeechPlayer.stop(); } catch (_) {}
        try { if (window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') window.speechSynthesis.cancel(); } catch (_) {}
      }
    };
  }, []);
  const canSpeakSolo = Boolean(
    typeof window !== 'undefined' && (
      (window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') ||
      (window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function')
    )
  );
  const toggleSpeakSolo = (key, rawText) => {
    const clean = String(rawText || '').replace(/\s+/g, ' ').trim();
    if (!clean) return;
    if (speakingSoloKey === key) { stopSoloSpeech(); return; }
    stopSoloSpeech();
    const token = ++speechTokenRef.current;
    try {
      if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') {
        setSpeakingSoloKey(key);
        Promise.resolve(window.AlloSpeechPlayer.speak(clean)).catch(() => {
          if (soloMountedRef.current && speechTokenRef.current === token) setSpeakingSoloKey('');
        });
        return;
      }
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
        if (typeof window.__alloIsGlobalMuted === 'function' ? window.__alloIsGlobalMuted() : !!(window._alloGlobalMute || window.__alloMuted)) return;
        window.speechSynthesis.cancel();
        const u = new window.SpeechSynthesisUtterance(clean);
        u.onend = () => { if (soloMountedRef.current && speechTokenRef.current === token) setSpeakingSoloKey(''); };
        u.onerror = () => { if (soloMountedRef.current && speechTokenRef.current === token) setSpeakingSoloKey(''); };
        setSpeakingSoloKey(key);
        window.speechSynthesis.speak(u);
      }
    } catch (_) { if (soloMountedRef.current && speechTokenRef.current === token) setSpeakingSoloKey(''); }
  };
  const saveMessage = saveStatus.status === 'saved' ? tr('solo_saved_device','Progress saved on this device.') : saveStatus.status === 'saving' ? tr('solo_saving','Saving progress...') : saveStatus.status === 'conflict' ? tr('solo_save_conflict','Another tab changed this saved adventure. Choose which progress to keep. Your current game is still open.') : ['unavailable','invalid'].includes(saveStatus.status) ? tr('solo_save_failed','Progress could not be saved on this device. Keep this adventure open and try saving again.') : '';
  const activeRole = quest ? (base.ROLES || []).find(r => r.id === active?.roleId) : null;
  const sigilsNeeded = quest ? base.requiredSigils(quest) : 0;
  const roomKindLabel = kind => kind === 'boss' ? tr('solo_kind_boss', 'Final Boss') : kind === 'puzzle' ? tr('solo_kind_puzzle', 'Puzzle (+4 bonus)') : kind === 'treasure' ? tr('solo_kind_treasure', 'Treasure') : kind === 'battle' ? tr('solo_kind_battle', 'Encounter') : tr('solo_kind_start', 'Base');
  const buildEncounterSpeech = () => {
    const parts = [currentRoom?.name || ''];
    if (quest.phase === 'explore') {
      parts.push(tr('solo_path_help','Choose a connected path. Encounters help you explore lesson ideas; treasure rooms hold useful items.'));
    } else {
      if (currentRoom.enemy?.name) parts.push(currentRoom.enemy.name);
      if (quest.activeEvent?.title) parts.push(cqMd.plain(quest.activeEvent.title) + '. ' + cqMd.plain(cqCleanExplanationText(quest.activeEvent.description || '')));
      if (item?.prompt) parts.push(cqMd.plain(item.prompt));
      if (item?.type === 'answer-evidence') {
        const ans = item.answerOptions || item.options || [];
        if (ans.length) parts.push(ans.map((opt, idx) => `${idx + 1}. ${cqMd.plain(opt)}`).join('. '));
        if (item.evidencePrompt) parts.push(cqMd.plain(item.evidencePrompt));
        if (Array.isArray(item.evidenceOptions) && item.evidenceOptions.length) parts.push(item.evidenceOptions.map((opt, idx) => `${idx + 1}. ${cqMd.plain(opt)}`).join('. '));
      } else if (item?.type === 'sequence-sense') {
        const seqItems = Array.isArray(item.items) ? item.items : [];
        const seqOrder = Array.isArray(item.presentedOrder) && item.presentedOrder.length ? item.presentedOrder : seqItems.map((_, idx) => idx);
        const seqText = seqOrder.map((entry, idx) => `${idx + 1}. ${cqMd.plain(typeof entry === 'number' ? seqItems[entry] : entry)}`).join('. ');
        if (seqText) parts.push(seqText);
        if (Array.isArray(item.principleOptions) && item.principleOptions.length) parts.push(item.principleOptions.map((opt, idx) => `${idx + 1}. ${cqMd.plain(opt)}`).join('. '));
      } else if (item?.type === 'relation-mismatch') {
        if (Array.isArray(item.pairs) && item.pairs.length) parts.push(item.pairs.map((p, idx) => `${idx + 1}. ${cqMd.plain(p?.left)} paired with ${cqMd.plain(p?.right)}`).join('. '));
        if (Array.isArray(item.candidatePartners) && item.candidatePartners.length) parts.push(item.candidatePartners.map((opt, idx) => `${idx + 1}. ${cqMd.plain(opt)}`).join('. '));
      } else if (Array.isArray(item?.options) && item.options.length) {
        parts.push(item.options.map((opt, idx) => `${idx + 1}. ${cqMd.plain(opt)}`).join('. '));
      }
    }
    return parts.filter(Boolean).join('. ');
  };
  const renderRecapDiagnostics = lastRound => {
    const d = lastRound?.details;
    if (!d || typeof d !== 'object') return null;
    const chips = [];
    if (lastRound.type === 'multi-select') {
      chips.push({ ok: d.selectedCorrect === d.expectedCount && d.selectedWrong === 0, text: `${d.selectedCorrect}/${d.expectedCount} correct chosen` + (d.selectedWrong ? ` · ${d.selectedWrong} extra` : '') });
    } else if (lastRound.type === 'numeric-response') {
      chips.push({ ok: !!d.valueCorrect, text: (d.valueCorrect ? '✓ ' : '✗ ') + tr('solo_diag_value', 'Value') });
      if (d.hasUnit) chips.push({ ok: !!d.unitCorrect, text: (d.unitCorrect ? '✓ ' : '✗ ') + tr('solo_diag_units', 'Units') });
    } else if (lastRound.type === 'sequence-sense') {
      chips.push({ ok: !!d.step1Correct, text: (d.step1Correct ? '✓ ' : '✗ ') + tr('solo_diag_check', 'Check order') });
      chips.push({ ok: !!d.step2Correct, text: (d.step2Correct ? '✓ ' : '✗ ') + tr('solo_diag_spot', 'Spot mismatch') });
      chips.push({ ok: !!d.arrangeCorrect, text: (d.arrangeCorrect ? '✓ ' : '✗ ') + tr('solo_diag_arrange', 'Arrange steps') });
      chips.push({ ok: !!d.step3Correct, text: (d.step3Correct ? '✓ ' : '✗ ') + tr('solo_diag_principle', 'Ordering rule') });
    } else if (lastRound.type === 'relation-mismatch') {
      chips.push({ ok: !!d.step1Correct, text: (d.step1Correct ? '✓ ' : '✗ ') + tr('solo_diag_pair', 'Mismatched pair') });
      chips.push({ ok: !!d.step2Correct, text: (d.step2Correct ? '✓ ' : '✗ ') + tr('solo_diag_partner', 'Replacement partner') });
    } else if (lastRound.type === 'answer-evidence') {
      chips.push({ ok: !!d.answerCorrect, text: (d.answerCorrect ? '✓ ' : '✗ ') + tr('solo_diag_claim', 'Claim') });
      chips.push({ ok: !!d.evidenceCorrect, text: (d.evidenceCorrect ? '✓ ' : '✗ ') + tr('solo_diag_evidence', 'Supporting evidence') });
    }
    if (!chips.length) return null;
    return <div data-solo-recap-diagnostics className="mt-2 flex flex-wrap gap-1.5 text-xs">{chips.map((c, idx) => <span key={idx} className={'rounded-full px-2.5 py-0.5 font-bold ' + (c.ok ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' : 'bg-amber-100 text-amber-950 border border-amber-400')}>{c.text}</span>)}</div>;
  };
  return <section ref={soloRootRef} data-concept-quest-solo="true" aria-label={tr('solo_title','Concept Quest solo adventure')} className="overflow-hidden rounded-2xl border-2 border-indigo-200 bg-slate-50 text-slate-900">
    <div data-solo-turn-feedback="true" role="status" aria-live="polite" aria-atomic="true" className="sr-only">{turnFeedback}</div>
    <header className="flex flex-wrap items-start justify-between gap-3 bg-indigo-950 p-5 text-white">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-bold text-indigo-200">{tr('solo_badge','Solo adventure. No live session needed.')}</p>
          {activeRole && <span data-solo-active-role className="rounded-full bg-indigo-800 px-2.5 py-0.5 text-xs font-bold text-indigo-100">{activeRole.emoji} {gameLabel(activeRole)}</span>}
        </div>
        <h2 className="mt-1 text-2xl font-black"><span aria-hidden="true">🗺️</span> {tr('title','Concept Quest')}</h2>
        {quest && <p className="mt-1 break-words text-sm text-indigo-100">{cqMd.inline(quest.title)}</p>}
      </div>
      <div className="flex flex-wrap gap-2">{quest && <button type="button" onClick={() => setConfirmation('restart')} className={buttonClass + ' border border-indigo-300 bg-indigo-900 text-white'}>{tr('solo_restart','Restart adventure')}</button>}<button type="button" onClick={close} className={buttonClass + ' bg-white text-indigo-950'}>{tr('solo_close','Back to Assess')}</button></div>
    </header>
    <div className="space-y-5 p-4 md:p-6">
      {error && <p role="alert" className="rounded-xl border border-red-300 bg-red-50 p-3 text-red-900">{error}</p>}
      {active && saveMessage && <section className={'rounded-lg border px-3 py-2 text-sm ' + (['conflict','unavailable','invalid'].includes(saveStatus.status) ? 'border-amber-400 bg-amber-50 text-amber-950' : 'border-slate-300 bg-white text-slate-700')}><p role="status" aria-live="polite" data-solo-save-status>{saveMessage}</p>{['unavailable','invalid'].includes(saveStatus.status) && <button type="button" onClick={() => saveRun(active,true)} className={buttonClass + ' mt-2 border border-slate-400 bg-white text-slate-900'}>{tr('solo_retry_save','Retry saving')}</button>}{saveStatus.status === 'conflict' && <div className="mt-2 flex flex-wrap gap-2"><button type="button" onClick={restoreSaved} className={buttonClass + ' border border-slate-400 bg-white text-slate-900'}>{tr('solo_load_saved_instead','Load saved progress instead')}</button><button type="button" onClick={() => { const result=saves.read(getLocalStorage(),context);revision.current=result.revision??null;saveRun(active,true); }} className={buttonClass + ' border border-amber-500 bg-white text-slate-900'}>{tr('solo_keep_current','Save this adventure instead')}</button></div>}</section>}
      {confirmation && <section role="alertdialog" aria-labelledby="cq-solo-confirm-heading" onKeyDown={event => { if (event.key === 'Escape' && !(event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey)) { event.preventDefault(); setConfirmation(''); } }} className="rounded-xl border-2 border-amber-400 bg-amber-50 p-4"><h3 id="cq-solo-confirm-heading" ref={headingRef} tabIndex={-1} className="font-bold">{confirmation === 'delete' ? tr('solo_delete_prompt','Delete this saved adventure from this device?') : tr('solo_restart_prompt','Start a new adventure? This replaces the saved progress for this resource.')}</h3><div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={() => setConfirmation('')} className={buttonClass + ' border border-slate-400 bg-white text-slate-900'}>{tr('keep_playing','Keep playing')}</button><button type="button" onClick={confirmation === 'delete' ? deleteSave : start} className={buttonClass + ' bg-indigo-700 text-white'}>{confirmation === 'delete' ? tr('solo_delete_save','Delete saved adventure') : tr('solo_restart_confirm','Restart from the beginning')}</button></div></section>}
      {!active ? <div className="space-y-5">
        <h3 ref={confirmation ? null : headingRef} tabIndex={-1} className="text-xl font-black">{tr('solo_setup','Choose your adventurer')}</h3>
        <p className="max-w-3xl text-slate-700">{tr('solo_intro','Explore an adventure built from this assessment. Use abilities to overcome encounters, investigate clues, talk with your guide, and explain your ideas. Every assessment item stays in the learning path.')}</p>
        <p data-solo-source-count className="text-sm text-slate-600">{tr('solo_all_item_count','{count} assessment items are included. Written responses use answer-guide self-review.',{count:items.length})}</p>
        {saved.status === 'saved' && <section className="rounded-xl border-2 border-emerald-400 bg-emerald-50 p-4" data-solo-resume><h4 className="font-bold text-emerald-950">{tr('solo_saved_adventure','Saved adventure')}</h4><p className="mt-1 text-sm text-emerald-950">{tr('solo_saved_progress','{done} of {total} assessment items explored.',{done:solo.coverage(saved.snapshot.quest).attempted,total:solo.coverage(saved.snapshot.quest).total})}</p>{(() => { const savedTs = Number(saved.snapshot?.savedAt); return Number.isFinite(savedTs) && savedTs > 0 ? <p className="mt-1 text-xs text-emerald-900">{tr('solo_last_saved', 'Last saved')}: {new Date(savedTs).toLocaleString()}</p> : null; })()}<div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={restoreSaved} className={buttonClass + ' bg-emerald-700 text-white'}>{tr('solo_resume','Resume adventure')}</button><button type="button" onClick={() => setConfirmation('delete')} className={buttonClass + ' border border-emerald-500 bg-white text-emerald-950'}>{tr('solo_delete_save','Delete saved adventure')}</button></div></section>}
        {items.length > 0 && ['stale','expired','corrupt','unavailable'].includes(saved.status) && <p role="status" className="rounded-lg border border-amber-400 bg-amber-50 p-3 text-sm text-amber-950">{saved.status === 'stale' ? tr('solo_stale_save','The assessment changed, so its old adventure cannot be resumed. Start a new adventure with the current items.') : saved.status === 'expired' ? tr('solo_expired_save','The saved adventure expired. Start a new adventure.') : saved.status === 'corrupt' ? tr('solo_corrupt_save','The saved adventure could not be read. You can start a new one.') : tr('solo_storage_unavailable','Device storage is unavailable. You can play, but progress will only last while this adventure stays open.')}</p>}
        <div role="group" aria-label={tr('solo_role','Adventurer role')} className="grid grid-cols-1 gap-3 sm:grid-cols-2">{base.ROLES.map(role => <button type="button" key={role.id} aria-pressed={setupRole===role.id} onClick={() => setSetupRole(role.id)} className={buttonClass + ' border-2 p-4 text-start ' + (setupRole===role.id?'border-indigo-600 bg-indigo-50':'border-slate-400 bg-white')}><span className="block text-lg"><span aria-hidden="true">{role.emoji}</span> {gameLabel(role)}</span><span className="mt-1 block text-sm font-normal text-slate-700">{gameLabel(role,'description')}</span></button>)}</div>
        <label className="flex min-h-11 items-center gap-3 rounded-xl border border-indigo-300 bg-white p-3 font-bold"><input type="checkbox" checked={setupAi && canUseAi} onChange={event=>{ setupAiTouchedRef.current = true; setSetupAi(event.target.checked); }} disabled={!canUseAi} className="h-4 w-4 accent-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"/>{tr('solo_enable_ai','Use AI as the game master')}</label><p className="text-sm text-slate-600">{canUseAi?tr('solo_ai_setup_help','The AI narrates the adventure and responds to your investigations, conversations, and explanations using lesson context. Game rules and scores stay in the engine.'):tr('solo_scripted_setup_help','A scripted guide is available now. The adventure remains playable without an AI connection.')}</p>{!canUseAi && SetupNotice && !(typeof window !== 'undefined' && window.__alloStudentAiDisabled === true) && <SetupNotice t={t} kind="text" />}
        <p className="text-sm text-slate-700">{tr('solo_rules','Choose an ability and respond to each encounter. Correct answers power your ability. Review written answers against the guide. Explore every assessment item before completing the final boss.')}</p>
        <button type="button" disabled={!items.length||saved.status==='loading'||!!confirmation} onClick={() => saved.status==='saved'?setConfirmation('new'):start()} className={buttonClass+' bg-indigo-700 text-white'}>{saved.status==='saved'?tr('solo_start_new','Start a new adventure'):tr('solo_start','Start solo adventure')}</button>
        {!items.length&&<p className="text-sm text-amber-900">{tr('solo_items_required','Add at least one assessment question to start an adventure.')}</p>}
      </div> : <>
        <div role="group" className="grid grid-cols-2 gap-2 sm:grid-cols-5" aria-label={tr('solo_progress','Adventure progress')}>{[['solo_health','Health',quest.party.hp+'/'+quest.party.maxHp],['solo_shield','Shield',quest.party.shield],['solo_sigils','Sigils',quest.sigils.length+'/'+sigilsNeeded],['solo_items_seen','Items explored',progress.attempted+'/'+progress.total],['solo_xp','Adventure XP',quest.party.xp]].map(([key,label,value])=><div key={key} data-solo-hud={key} className="rounded-xl border border-indigo-200 bg-white p-3"><p className="text-xs font-bold text-slate-600">{tr(key,label)}</p><p className="text-xl font-black text-indigo-950">{value}</p></div>)}</div>
        {!confirmation&&active.recapOpen&&quest.lastRound&&<section className="rounded-xl border-2 border-cyan-400 bg-cyan-50 p-4" aria-label={tr('solo_round_result','Turn result')}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 ref={headingRef} tabIndex={-1} className="text-lg font-black">{quest.lastRound.gradable===false?tr('solo_review_recorded','Self-review recorded'):quest.lastRound.correct?tr('solo_correct','Correct. Your ability succeeded!'):quest.lastRound.status==='partially-correct'?tr('solo_partly_correct','Partly correct. Review the answer guide before your next turn.'):tr('solo_incorrect','Review the concept and try another turn.')}</h3>
              {quest.lastRound.enemyDefeated&&<p data-solo-recap-cleared className="mt-1 inline-block rounded-full bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 text-xs font-bold text-emerald-900">{quest.lastRound.roomKind==='boss'?tr('solo_boss_cleared','Mastery Gate defeated!'):tr('solo_room_cleared','Encounter cleared! Concept sigil earned.')}</p>}
            </div>
            {canSpeakSolo && <button type="button" data-solo-listen-recap aria-pressed={speakingSoloKey === 'recap'} onClick={() => {
              const verdict = quest.lastRound.gradable===false?tr('solo_review_recorded','Self-review recorded'):quest.lastRound.correct?tr('solo_correct','Correct. Your ability succeeded!'):quest.lastRound.status==='partially-correct'?tr('solo_partly_correct','Partly correct. Review the answer guide before your next turn.'):tr('solo_incorrect','Review the concept and try another turn.');
              const cleanExp = cqCleanExplanationText(quest.lastRound.explanation);
              const parts = [verdict, quest.lastRound.encounterRule || '', cqMd.plain(quest.lastRound.prompt), tr('solo_answer_guide','Answer guide') + ': ' + cqMd.plain(quest.lastRound.answerGuide||quest.lastRound.correctAnswer), cleanExp ? cqMd.plain(cleanExp) : ''].filter(Boolean);
              toggleSpeakSolo('recap', parts.join('. '));
            }} className={buttonClass + ' border border-cyan-600 bg-white text-cyan-950 text-xs inline-flex items-center gap-1.5'}><span aria-hidden="true">{speakingSoloKey === 'recap' ? '⏹' : '🔊'}</span><span>{speakingSoloKey === 'recap' ? tr('solo_stop_audio','Stop') : tr('solo_listen','Listen')}</span></button>}
          </div>
          {quest.lastRound.gradable!==false&&<p className="mt-2 text-sm font-bold">{tr('solo_item_score','{score} / {maximum} for this item.',{score:quest.lastRound.score,maximum:quest.lastRound.maxScore})}</p>}
          {renderRecapDiagnostics(quest.lastRound)}
          <p className="mt-2 text-sm">{tr('solo_damage','You dealt {damage} damage and lost {incoming} health.',{damage:quest.lastRound.damage,incoming:quest.lastRound.incoming})}</p>
          {quest.lastRound.encounterRule&&<p data-solo-encounter-rule className="mt-2 rounded-lg border border-indigo-200 bg-white/90 px-3 py-2 text-sm font-semibold text-indigo-950">{quest.lastRound.encounterRule}</p>}
          {quest.lastRound.regrouped&&<p role="status" className="mt-3 rounded-lg bg-amber-100 p-3 text-sm text-amber-950">{tr('solo_regrouped','Your guide helped you regroup and restored your health so you can explore the remaining assessment items. This recovery does not change your answer results.')}</p>}
          <p className="mt-3 font-bold">{cqMd.inline(quest.lastRound.prompt)}</p><p className="mt-2 whitespace-pre-wrap"><strong>{tr('solo_answer_guide','Answer guide')}: </strong>{cqMd.inline(quest.lastRound.answerGuide||quest.lastRound.correctAnswer)}</p>{quest.lastRound.explanation&&<div className="mt-2 text-slate-700">{cqExplanation(quest.lastRound.explanation)}</div>}
          {quest.lastRound.gradable===false&&<p className="mt-3 text-sm text-cyan-950">{quest.lastRound.selfReview==='needs-practice'?tr('solo_flagged_practice','Added to your ideas for more practice.'):tr('solo_self_review_notice','Your own comparison was recorded. This item is excluded from automatic accuracy and correctness XP.')}</p>}
          <button type="button" onClick={()=>updateRun({recapOpen:false})} className={buttonClass+' mt-4 bg-indigo-700 text-white'}>{tr('solo_continue','Continue adventure')}</button>
        </section>}
        {!confirmation&&!active.recapOpen&&terminal&&<section className={'rounded-xl border-2 p-5 '+(quest.phase==='complete'?'border-emerald-400 bg-emerald-50':'border-amber-400 bg-amber-50')}>
          <h3 ref={headingRef} tabIndex={-1} className="text-2xl font-black">{quest.phase==='complete'?tr('gate_cleared','Mastery Gate cleared!'):tr('solo_regroup','Time to regroup')}</h3>
          <p className="mt-2">{tr('solo_coverage_summary','You explored {done} of {total} assessment items.',{done:progress.attempted,total:progress.total})}</p>
          <p className="mt-2 font-bold">{progress.accuracy==null?tr('solo_no_automatic_score','This adventure used self-review checkpoints. No automatic accuracy score was assigned.'):tr('solo_graded_accuracy','{accuracy}% correct on automatically scored responses.',{accuracy:progress.accuracy})}</p>
          {progress.firstAttemptAccuracy!=null&&<p className="mt-1 text-sm">{tr('solo_first_accuracy','{accuracy}% correct on first attempts. The score above uses your most recent attempt for each automatically scored item.',{accuracy:progress.firstAttemptAccuracy})}</p>}
          <p className="mt-1 text-sm">{tr('solo_review_count','{count} items were self-reviewed and excluded from that score.',{count:progress.selfReviewed})}</p>
          {debrief?.conceptBreakdown?.length>0&&<div data-solo-concept-mastery className="mt-4 rounded-xl border border-indigo-200 bg-white p-4"><h4 className="font-bold text-indigo-950">{tr('solo_concept_mastery','Mastery by concept')}</h4><ul className="mt-2 space-y-2 text-sm">{debrief.conceptBreakdown.map(entry=><li key={entry.concept} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2"><span className="font-semibold text-slate-900">{entry.concept}</span><span className="text-xs font-bold text-slate-700">{entry.accuracy!=null?`${entry.accuracy}% (${entry.correct}/${entry.total})`+(entry.firstAttemptAccuracy!=null&&entry.firstAttemptAccuracy!==entry.accuracy?` · 1st try: ${entry.firstAttemptAccuracy}%`:''):`${entry.selfReviewed} self-reviewed`}</span></li>)}</ul></div>}
          {progress.missedItems?.length>0&&<div className="mt-4"><h4 className="font-bold">{tr('solo_next_practice','Ideas for more practice')}</h4><ul className="mt-2 list-inside list-disc space-y-1">{progress.missedItems.filter((entry,idx,all)=>{const label=entry.concept||entry.prompt||entry.question||String(entry.sourceIndex);return all.findIndex(other=>(other.concept||other.prompt||other.question||String(other.sourceIndex))===label)===idx;}).map(entry=><li key={entry.sourceIndex}>{entry.concept||entry.prompt||entry.question||tr('solo_item_number','Question {number}',{number:entry.sourceIndex+1})}</li>)}</ul></div>}
          <details className="mt-4 rounded-xl border border-emerald-300 bg-white p-4" data-solo-debrief-items><summary className="flex min-h-11 cursor-pointer items-center rounded font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">{tr('solo_review_all_items','Review all {count} assessment items',{count:debrief.total})}</summary><ol className="mt-3 space-y-3">{debrief.items.map(entry=><li key={entry.sourceIndex}><details className="rounded-lg border border-slate-300 p-3"><summary className="flex min-h-11 cursor-pointer items-center break-words rounded font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">{entry.sourceIndex+1}. {cqMd.inline(entry.prompt)}</summary><p className="mt-2 text-sm">{!entry.attempted?tr('solo_not_reached','Not reached'):entry.selfReview?entry.selfReview==='needs-practice'?tr('solo_review_needs_practice','Self-reviewed: more practice requested'):tr('solo_review_understood','Self-reviewed: key ideas understood'):entry.lastCorrect?tr('solo_latest_correct','Correct on the most recent attempt'):tr('solo_latest_review','Review this idea again')}</p><p className="mt-2 whitespace-pre-wrap text-sm"><strong>{tr('solo_answer_guide','Answer guide')}: </strong>{cqMd.inline(solo.answerGuide(entry))}</p>{entry.explanation&&<div className="mt-2 text-sm text-slate-700">{cqExplanation(entry.explanation)}</div>}</details></li>)}</ol></details>
          {(progress.missedItems?.length>0||active.practice)&&<ConceptQuestTargetedPractice quest={quest} value={active.practice} onChange={practice=>updateRun({practice})} t={t}/>}
          <button type="button" onClick={()=>setConfirmation('restart')} className={buttonClass+' mt-4 bg-indigo-700 text-white'}>{tr('solo_play_again','Play again')}</button>
        </section>}
        {!confirmation&&!active.recapOpen&&!terminal&&<div className="grid grid-cols-1 gap-5 lg:grid-cols-3"><section className="space-y-4 lg:col-span-2" aria-label={tr('current_encounter_aria','Current encounter')}>
          {!currentRoom ? <div className="rounded-xl border border-amber-400 bg-amber-50 p-4 text-sm text-amber-950"><p className="font-bold">{tr('solo_room_missing','This saved location could not be loaded.')}</p><button type="button" onClick={()=>setConfirmation('restart')} className={buttonClass+' mt-3 bg-indigo-700 text-white'}>{tr('solo_restart','Restart adventure')}</button></div> : <>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div><p className="text-xs font-bold uppercase text-indigo-700">{tr('solo_current_location','Current location')} · {roomKindLabel(currentRoom.kind)}</p><h3 ref={headingRef} tabIndex={-1} className="text-xl font-black"><span aria-hidden="true">{currentRoom.emoji}</span> {currentRoom.name}</h3></div>
            {canSpeakSolo && <button type="button" data-solo-listen-encounter aria-pressed={speakingSoloKey === 'encounter'} onClick={() => toggleSpeakSolo('encounter', buildEncounterSpeech())} className={buttonClass + ' border border-indigo-400 bg-white text-indigo-950 text-xs inline-flex items-center gap-1.5'}><span aria-hidden="true">{speakingSoloKey === 'encounter' ? '⏹' : '🔊'}</span><span>{speakingSoloKey === 'encounter' ? tr('solo_stop_audio','Stop') : tr('solo_listen','Listen')}</span></button>}
          </div>
          {quest.phase==='explore'?<div className="space-y-3"><p>{tr('solo_path_help','Choose a connected path. Encounters help you explore lesson ideas; treasure rooms hold useful items.')}</p><div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{(currentRoom.neighbors||[]).map(id=>{const room=base.getRoom(quest,id);if(!room)return null;const sigilsLeft=Math.max(0,sigilsNeeded-quest.sigils.length);const locked=room.kind==='boss'&&sigilsLeft>0;const cleared=room.enemy?.hp===0;return <button type="button" key={id} data-solo-travel={id} disabled={locked} onClick={()=>travel(id)} className={buttonClass+' border-2 border-indigo-400 bg-white text-start hover:bg-indigo-50'}><span className="flex items-center justify-between gap-2"><span><span aria-hidden="true">{locked?'🔒':room.emoji}</span> {room.name}</span><span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-bold text-indigo-900">{cleared?tr('solo_cleared_badge','✓ Cleared'):roomKindLabel(room.kind)}</span></span><span className="mt-1 block text-xs font-normal text-slate-700">{locked?tr('solo_gate_locked',sigilsLeft===1?'Collect 1 more sigil first.':'Collect {count} more sigils first.',{count:sigilsLeft}):quest.visited.includes(id)?tr('solo_revisit','Revisit location'):tr('solo_explore','Explore this location')}</span></button>;})}</div></div>:(!currentRoom.enemy || !item) ? <div className="rounded-xl border border-amber-400 bg-amber-50 p-4 text-sm text-amber-950"><p className="font-bold">{tr('solo_encounter_missing','This encounter could not be loaded.')}</p><button type="button" onClick={()=>setConfirmation('restart')} className={buttonClass+' mt-3 bg-indigo-700 text-white'}>{tr('solo_restart','Restart adventure')}</button></div> : <>
            {(() => { const enemyMax = Number(currentRoom.enemy.maxHp) || 0; const enemyHp = Math.max(0, Number(currentRoom.enemy.hp) || 0); const enemyPct = enemyMax > 0 ? Math.max(0, Math.min(100, (100 * enemyHp) / enemyMax)) : 0; const ruleCue = currentRoom.kind === 'puzzle' ? tr('solo_puzzle_rule_cue', 'Reasoning lock: correct answers deal +4 bonus damage.') : currentRoom.kind === 'boss' ? tr('solo_boss_rule_cue', 'Mastery Barrier: +2 bonus damage on correct answers; stays open until all {remaining} remaining items are explored.', { remaining: progress.remaining }) : ''; return <div className="rounded-xl border border-fuchsia-300 bg-white p-4"><p className="text-lg font-black"><span aria-hidden="true">{currentRoom.enemy.emoji}</span> {currentRoom.enemy.name}</p><p className="mt-1 text-sm text-slate-700">{tr('solo_enemy_health','Encounter health: {current}/{maximum}',{current:enemyHp,maximum:enemyMax})}</p><div role="progressbar" aria-label={tr('solo_enemy_health_label','Encounter health')} aria-valuemin={0} aria-valuemax={Math.max(1, enemyMax)} aria-valuenow={enemyHp} aria-valuetext={tr('solo_enemy_health','Encounter health: {current}/{maximum}',{current:enemyHp,maximum:enemyMax})} className="mt-2 h-3 overflow-hidden rounded-full bg-slate-200"><div className="h-full bg-fuchsia-600" style={{width:enemyPct+'%'}}/></div>{ruleCue&&<p className="mt-2 text-xs font-semibold text-fuchsia-950">{ruleCue}</p>}</div>; })()}
            {quest.activeEvent&&<div role="status" className="rounded-xl border border-amber-400 bg-amber-50 p-3"><strong>{cqMd.inline(quest.activeEvent.title)}</strong><div className="mt-1 text-sm">{cqExplanation(quest.activeEvent.description)}</div></div>}
            <fieldset className="space-y-3"><legend className="font-bold">{tr('solo_choose_ability','1. Choose an ability')}</legend><div className="grid grid-cols-1 gap-2 sm:grid-cols-2">{quest.abilities.map(ability=>{const isSynergy=activeRole&&activeRole.abilityId===ability.id;return <button type="button" key={ability.id} onClick={()=>updateRun({abilityId:ability.id})} aria-pressed={active.abilityId===ability.id} className={buttonClass+' border-2 p-3 text-start '+(active.abilityId===ability.id?'border-indigo-600 bg-indigo-50':'border-slate-400 bg-white')}><span className="flex flex-wrap items-center justify-between gap-1"><span><span aria-hidden="true">{ability.emoji}</span> {gameLabel(ability)}</span>{isSynergy&&<span data-solo-synergy-badge className="rounded-full bg-amber-100 border border-amber-400 px-2 py-0.5 text-xs font-bold text-amber-950">★ +1 role bonus</span>}</span><span className="mt-1 block text-xs font-normal text-slate-700">{soloAbilityCopy(ability)}</span></button>;})}</div></fieldset>
            <ConceptQuestSoloQuestion key={item.id} item={item} response={active.response} onChange={response=>updateRun({response})} guideOpen={!!active.response?.guideRevealed} onGuideOpen={()=>{}} isReviewRound={!!quest.solo?.attempts?.[item.sourceIndex]} t={t}/>
            <button type="button" disabled={!canResolve} onClick={resolveTurn} className={buttonClass+' w-full bg-indigo-700 text-white'}>{item.selfReviewRequired?tr('solo_finish_review','3. Record self-review and continue'):tr('solo_resolve','3. Resolve this turn')}</button>
            <p data-solo-keyboard-hints="true" className="text-xs text-slate-600">{tr('solo_keyboard_hints','Keyboard shortcuts: 1–4 select choice · H toggle clue · N or Enter resolve / next step')}</p>
          </>}
          </>}
        </section><aside aria-label={tr('solo_map_and_inventory','Adventure map and inventory')} className="space-y-4"><details className="rounded-xl border border-slate-300 bg-white p-4" open={mapOpen} onToggle={event => setMapOpen(event.currentTarget.open)}><summary className="flex min-h-11 cursor-pointer items-center rounded font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">{tr('solo_map','Adventure map')}</summary><ol className="mt-3 space-y-2">{quest.rooms.map((room,index)=>{const isHere=room.id===quest.currentRoomId;const isCleared=room.enemy?.hp===0;const isNeighbor=(currentRoom?.neighbors||[]).includes(room.id);return <li key={room.id} aria-current={isHere?'location':undefined} className={'rounded-lg p-2 text-sm flex items-center justify-between gap-2 '+(isHere?'bg-indigo-100 font-bold text-indigo-950':isNeighbor?'bg-slate-100 text-slate-900':'text-slate-700')}><span>{index+1}. <span aria-hidden="true">{room.emoji}</span> {room.name}</span><span className="text-xs font-semibold shrink-0">{isCleared?<><span aria-hidden="true">✓</span><span className="sr-only"> (cleared)</span></>:isHere?tr('solo_map_here','Here'):isNeighbor?tr('solo_map_next','Next'):''}</span></li>;})}</ol></details>
          <section className="rounded-xl border border-slate-300 bg-white p-4"><h4 className="font-bold">{tr('solo_inventory','Your inventory')}</h4>{quest.inventory.length?<ul className="mt-3 space-y-3">{quest.inventory.map((entry,index)=><li key={entry.id}><p className="font-bold"><span aria-hidden="true">{entry.emoji}</span> {entry.name}</p><p className="mt-1 text-xs text-slate-600">{entry.description}</p><button type="button" disabled={entry.effect?.type==='clue'&&quest.phase!=='battle'} onClick={()=>applyResult(solo.useItem(base,quest,index),false,true)} className={buttonClass+' mt-2 border border-indigo-400 bg-indigo-50 text-indigo-900'}>{tr('solo_use_item','Use item')}</button></li>)}</ul>:<p className="mt-2 text-sm text-slate-600">{tr('solo_inventory_empty','Find items by exploring treasure rooms.')}</p>}</section>
        </aside></div>}
        <GM key={quest.sessionId} quest={quest} generatedContent={generatedContent} inputText={inputText} callGemini={canUseAi ? callGemini : null} t={t} gmState={active.gmState} onChange={gmState=>updateRun({gmState})} enabled={active.aiEnabled && canUseAi} onEnabledChange={aiEnabled=>updateRun({aiEnabled: aiEnabled && canUseAi})} onSafetyFlag={onSafetyFlag} paused={!!active.recapOpen || !!confirmation} hidden={!!confirmation}/>
        <p className="text-xs text-slate-600">{tr('solo_local_notice','Independent practice. Progress and your guide conversation are saved on this device for this account or local profile. This adventure does not submit an assessment score.')}</p>
      </>}
    </div>
  </section>;
}
