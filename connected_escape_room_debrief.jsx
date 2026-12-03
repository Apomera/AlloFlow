import { roomDebrief } from './connected_escape_room_learning.js';
import { readReflection, saveReflection, reflectionKey } from './connected_escape_room_reflection.js';
import { cleanQuote, buildRetrievalCheck, auditEscapeReflectionEvidence, buildEscapeDebriefPortfolioHtml } from './connected_escape_room_quality.js';
const React = window.React;
const tr = (t, key, fallback, params = {}) => {
  const full = 'connected_escape.' + key, value = typeof t === 'function' ? t(full, params) : '';
  return Object.entries(params).reduce((s, [k, v]) => s.replaceAll('{' + k + '}', String(v)), typeof value === 'string' && value && value !== full ? value : fallback);
};
// AI text uses the Assess view's light markdown when it is loaded; plain text otherwise.
const cerMd = () => (window.AlloModules && window.AlloModules.QuizView && window.AlloModules.QuizView.markdown) || { inline: v => v == null ? '' : String(v), block: v => v == null ? '' : String(v), plain: v => v == null ? '' : String(v) };
function QuickRetrievalCheck({ room, t }) {
  const items = React.useMemo(() => buildRetrievalCheck(room), [room]), md = cerMd();
  const [answers, setAnswers] = React.useState({});
  if (!items.length) return null;
  return <section className="cer-evidence-context" data-debrief-retrieval aria-label={tr(t, 'retrieval_check', 'Quick concept check')}>
    <h4>{tr(t, 'retrieval_check', 'Quick concept check')}</h4>
    <p className="cer-muted">{tr(t, 'retrieval_check_help', 'Check your memory of the key concepts from memory (unscored).')}</p>
    {items.map((item, qIdx) => {
      const picked = answers[item.id];
      const answered = picked !== undefined;
      const right = answered && picked === item.correctIndex;
      return <div key={item.id} style={{ marginTop: qIdx ? 12 : 0 }}>
        <p><strong>{md.inline(item.prompt)}</strong></p>
        <div className="cer-row" role="group" aria-label={md.plain(item.prompt)}>
          {item.options.map((opt, idx) => <button type="button" key={idx} data-retrieval-option={`${item.id}-${idx}`} aria-pressed={picked === idx} onClick={() => setAnswers(prev => ({ ...prev, [item.id]: idx }))}>{md.inline(opt)}</button>)}
        </div>
        {answered && <p role="status" className={right ? 'cer-alert cer-success' : 'cer-alert cer-warn'}>{right ? tr(t, 'retrieval_correct', 'Spot on!') : tr(t, 'retrieval_retry', 'Close — compare with the explanation below:')} {item.explanation ? md.inline(item.explanation) : ''}</p>}
      </div>;
    })}
  </section>;
}
function PersonalReflection({room,progress,scope,t}) {
  const urlsRef = React.useRef([]);
  React.useEffect(() => () => { urlsRef.current.forEach(([url, timer]) => { clearTimeout(timer); URL.revokeObjectURL(url); }); }, []);
  const storage = () => {
    try {
      const isUnauthStudent = typeof window !== 'undefined' && (window.__alloStudentView === true || window.__alloLearnerRoleActive === true) && (!scope || scope === 'local' || /:local(?::|$)/.test(String(scope)));
      return isUnauthStudent ? window.sessionStorage : window.localStorage;
    } catch (_) { return null; }
  };
  const storageKey=reflectionKey(room,scope);
  const [entry] = React.useState(() => readReflection(storage(),room,scope));
  const [text,setText] = React.useState(entry.text);
  const [status,setStatus] = React.useState(entry.status);
  React.useEffect(() => { const next=readReflection(storage(),room,scope);setText(next.text);setStatus(next.status); },[storageKey]);
  const evidenceAudit = React.useMemo(() => auditEscapeReflectionEvidence(text, room), [text, room]);
  const download = () => {
    const blob=new Blob([cerMd().plain(room.title)+'\n\n'+text],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),link=document.createElement('a');
    link.href=url;link.download='escape-room-reflection.txt';document.body.appendChild(link);
    try { link.click(); } finally { link.remove(); const timer=setTimeout(()=>URL.revokeObjectURL(url),60000); urlsRef.current.push([url,timer]); }
  };
  const downloadHtmlPortfolio = () => {
    const html = buildEscapeDebriefPortfolioHtml({ room, progress, reflectionText: text, evidenceAudit });
    const slug = String(cerMd().plain(room.title) || 'escape-room').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 36) || 'escape-room';
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `escape-debrief-portfolio-${slug}.html`;
    document.body.appendChild(link);
    try { link.click(); } finally { link.remove(); const timer = setTimeout(() => URL.revokeObjectURL(url), 60000); urlsRef.current.push([url, timer]); }
  };
  return <section data-room-personal-reflection><h4>{tr(t,'personal_reflection_title','Your explanation')}</h4><p>{tr(t,'personal_reflection_help','Explain how two discoveries connect, then apply the idea to a new example. This response is unscored. Save it on this device or download it to share with your teacher.')}</p><label>{tr(t,'personal_reflection_label','My evidence, connection, and new example')}<textarea maxLength={4000} value={text} onChange={event=>{setText(event.target.value);setStatus('unsaved');}}/></label>{text.trim().length > 0 && <div className="cer-row" data-cer-reflection-evidence style={{ marginTop: 8, marginBottom: 8, flexWrap: 'wrap', gap: 6 }}><span className="cer-status-pill">{evidenceAudit.meetsTwoDiscoveryGoal ? `✓ ${tr(t, 'reflection_evidence_met', 'Referenced {n}/{total} discoveries', { n: evidenceAudit.matchedDiscoveries.length, total: evidenceAudit.totalDiscoveries })}` : tr(t, 'reflection_evidence_tip', 'Tip: Name {target}+ discoveries from your trail ({n} matched)', { target: evidenceAudit.targetCount, n: evidenceAudit.matchedDiscoveries.length })}</span><span className="cer-status-pill">{evidenceAudit.hasTransferOrReasoning ? `✓ ${tr(t, 'reflection_transfer_met', 'Includes reasoning / example')}` : tr(t, 'reflection_transfer_tip', 'Tip: Add a connection or real-world example')}</span><small className="cer-muted">{tr(t, 'reflection_udl_note', 'UDL: ideas & evidence only (0% spelling penalty)')}</small></div>}<div className="cer-row"><button type="button" disabled={!scope} onClick={()=>setStatus(saveReflection(storage(),room,scope,text)?'saved':'unavailable')}>{tr(t,'personal_reflection_save','Save on this device')}</button><button type="button" disabled={!text.trim()} onClick={download}>{tr(t,'personal_reflection_download','Download my explanation')}</button><button type="button" data-cer-download-portfolio-html onClick={downloadHtmlPortfolio}>{tr(t,'personal_reflection_download_portfolio','Download debrief portfolio (HTML)')}</button></div><p role="status" className="cer-muted">{status==='saved'?tr(t,'personal_reflection_saved','Saved on this device. This has not been sent to your teacher.'):status==='unavailable'?tr(t,'personal_reflection_unavailable','Device storage is unavailable. Your text remains here; download a copy before leaving.'):status==='preview'?tr(t,'personal_reflection_preview','Preview responses are not saved.'):status==='unsaved'?tr(t,'personal_reflection_unsaved','Changes not yet saved.'):''}</p></section>;
}
export function RoomDebrief({ room, progress, solo = false, teacher = false, onSelect, headingRef, reflectionScope, t }) {
  const recap = roomDebrief(room, progress), md = cerMd();
  if (!recap) return null;
  const reasoningObjects = recap.objects.filter(obj => ['configure', 'sequence', 'route'].includes(obj.type));
  return <section className="cer-panel cer-debrief" data-room-debrief aria-label={tr(t, 'debrief', 'Room debrief')}>
    <h3 ref={headingRef} tabIndex={-1}>{tr(t, 'exit_open', 'The exit is open!')}</h3>
    <p>{md.inline(room.debrief)}</p>
    <p>{solo ? tr(t, 'solo_recap', 'You connected {count} discoveries to open the exit.', { count: recap.discoveries }) : tr(t, 'shared_recap', 'Your team connected {count} discoveries to open the exit.', { count: recap.discoveries })}</p>
    <p className="cer-muted">{solo ? tr(t, 'solo_support_recap', 'Hints revealed: {hints}', { hints: recap.hints }) : tr(t, 'support_recap', 'Hints revealed: {hints} · Objects completed with teacher support: {supported}', { hints: recap.hints, supported: recap.supported })}</p>
    {reasoningObjects.length > 0 && <div className="cer-evidence-context" data-debrief-key-concepts>
      <h4>{tr(t, 'key_concepts_unlocked', 'Key concepts unlocked')}</h4>
      {reasoningObjects.map(obj => <div key={obj.id} style={{ marginBottom: 10 }}>
        <p><strong>{md.inline(obj.name)}</strong>{obj.objective ? <> — {md.inline(obj.objective)}</> : null}{(obj.hints > 0 || obj.attempts > 0) && <small className="cer-muted"> · {[obj.attempts > 0 ? tr(t, 'retries_count', '{count} retries', { count: obj.attempts }) : '', obj.hints > 0 ? tr(t, 'hints_count_short', '{count}/3 hints', { count: obj.hints }) : ''].filter(Boolean).join(' · ')}</small>}</p>
        {obj.explanation && <p>{md.inline(obj.explanation)}</p>}
      </div>)}
    </div>}
    {!teacher && <QuickRetrievalCheck room={room} t={t}/>}
    <details data-debrief-trail><summary>{tr(t, 'review_discovery_trail', 'Review how the discoveries fit together')}</summary>
      <p className="cer-muted">{tr(t, 'debrief_trail_help', 'Open an object to connect the evidence you found with its discovery and reasoning.')}</p>
      {recap.objects.map(object => {
        const displayQuote = cleanQuote(object.sourceQuote);
        return <details key={object.id} data-debrief-object={object.id}><summary>{md.inline(object.name)}{(object.hints > 0 || object.attempts > 0) && <small className="cer-muted"> ({[object.attempts > 0 ? `${object.attempts} retry` : '', object.hints > 0 ? `${object.hints} hint` : ''].filter(Boolean).join(', ')})</small>}</summary>
          {object.objective && <p><strong>{tr(t, 'learning_connection', 'Learning connection: ')}</strong>{md.inline(object.objective)}</p>}
          {object.evidence.length > 0 && <div className="cer-evidence-context"><h4>{tr(t, 'evidence_used', 'Evidence that connected this object')}</h4>{object.evidence.map(item => <div key={item.id}><strong>{md.inline(item.name)}</strong><p>{md.inline(item.text)}</p></div>)}</div>}
          {object.explanation && <><h4>{tr(t, 'why_it_worked', 'Why it worked')}</h4><div>{md.block(object.explanation)}</div></>}
          {displayQuote && <><h4>{tr(t, 'lesson_connection', 'From the lesson')}</h4><blockquote>{md.inline(displayQuote)}</blockquote></>}
          <p><strong>{md.inline(object.discovery.name)}</strong></p><p>{md.inline(object.discovery.text)}</p>
          {object.supported && <p className="cer-muted">{tr(t, 'teacher_assisted', 'Completed with teacher support')}</p>}
          {onSelect && <button type="button" data-revisit-object={object.id} onClick={() => onSelect(object.id)}>{tr(t, 'revisit_object', 'Revisit {name}', { name: md.plain(object.name) })}</button>}
        </details>;
      })}
    </details>
    <details data-debrief-discussion><summary>{teacher ? tr(t, 'discuss_learning', 'Discuss the learning together') : solo ? tr(t, 'reflect_learning', 'Reflect on what you discovered') : tr(t, 'team_reflect_learning', 'Reflect with your team')}</summary>
      <ul className="cer-facts"><li>{tr(t, 'reflection_clue', 'Which clue helped you most? Explain how it changed your thinking.')}</li><li>{tr(t, 'reflection_connections', 'Choose two discoveries from different parts of the room. How did they work together to open the exit?')}</li><li>{tr(t, 'reflection_transfer', 'Where else could you use an idea from this lesson? Give an example.')}</li></ul>
      <p className="cer-muted">{tr(t, 'reflection_help', 'Use the discovery review as evidence. You can discuss these prompts or reflect quietly at your own pace.')}</p>
    </details>
    {!teacher && <PersonalReflection key={reflectionScope || 'preview'} room={room} progress={progress} scope={reflectionScope} t={t}/>}
  </section>;
}
