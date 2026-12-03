import { addBoardStyle } from './lesson_board_style.js';
import * as engine from './lesson_board_engine.js';
import { selectRetrievalCandidate } from './lesson_board_retrieval.js';
import { ChallengeReview } from './lesson_board_challenges_ui.jsx';
import { PuzzleReview } from './lesson_board_puzzles_ui.jsx';
import { CoreFormatReview } from './lesson_board_format_review.jsx';
import { practiceVisualSupport } from './lesson_board_visual.js';
import { responseText } from './lesson_board_insights.js';
import { tr, cleanQuote } from './lesson_board_strings.js';

const React = window.React;
const lbMd = () => window.AlloModules?.QuizView?.markdown || {
  inline: v => v == null ? '' : String(v),
  block: v => v == null || v === '' ? null : React.createElement('p', null, String(v)),
  plain: v => v == null ? '' : String(v)
};

function RetrievalStyles() {
  return addBoardStyle(`
    .lb .lb-retrieval{margin:14px 0;padding:13px 14px;border:1px solid var(--route);border-inline-start:4px solid var(--route);border-radius:12px;background:var(--route-soft)}
    .lb .lb-retrieval-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 12px;margin-bottom:6px}
    .lb .lb-retrieval-head h4{margin:0;font-size:1em}
    .lb .lb-retrieval-pill{font-size:.78em;font-weight:700;padding:2px 9px;border-radius:999px;border:1px solid var(--route);background:var(--panel);color:var(--route)}
    .lb .lb-retrieval-body{margin-top:10px;padding:12px;border-radius:10px;background:var(--panel);border:1px solid var(--line)}
    .lb .lb-retrieval-body fieldset{padding:10px;margin:10px 0}
    .lb .lb-retrieval-feedback{margin-top:12px;padding:10px 12px;border-radius:10px;background:var(--soft);border:1px solid var(--line)}
    .lb .lb-retrieval-feedback h5{margin:0 0 6px;font-size:1em}
    @media(forced-colors:active){.lb .lb-retrieval,.lb .lb-retrieval-pill,.lb .lb-retrieval-body,.lb .lb-retrieval-feedback{border-color:CanvasText}}
  `);
}

// Optional, zero-penalty spaced retrieval during cleared-space travel turns.
// Never mutates the game run, never blocks advancing, and works offline/locally.
export function RetrievalCheckpoint({ board, run, uid = 'solo', role = 'solo', support, showImages = true, Activity, doneIds = [], onComplete, t }) {
  const [phase, setPhase] = React.useState('ready'); // 'ready' | 'open' | 'checked' | 'skipped'
  const [active, setActive] = React.useState(null);
  const [draft, setDraft] = React.useState('');
  const [checkedValue, setCheckedValue] = React.useState('');
  const feedbackRef = React.useRef(null);

  const nextCandidate = React.useMemo(
    () => selectRetrievalCandidate(board, run, role === 'teacher' ? '' : uid, doneIds),
    [board, run, role, uid, doneIds]
  );

  React.useEffect(() => {
    setPhase('ready');
    setActive(null);
    setDraft('');
    setCheckedValue('');
  }, [run.turn]);

  React.useEffect(() => {
    if (phase === 'checked') feedbackRef.current?.focus();
  }, [phase]);

  const current = (phase === 'open' || phase === 'checked') && active ? active : nextCandidate;
  if (!current || !Activity) return null;

  const { original, node, reason, conceptName } = current;
  const hasAnother = !!nextCandidate && nextCandidate.original.id !== original.id;
  const reasonLabel = reason === 'revisit'
    ? tr(t, 'retrieval_reason_revisit', 'Needs another look')
    : reason === 'strengthen'
      ? tr(t, 'retrieval_reason_strengthen', 'Retried earlier — check if it sticks')
      : tr(t, 'retrieval_reason_spaced', 'Earlier stop · spaced recall');

  const openCheckpoint = () => {
    if (!nextCandidate) return;
    setActive(nextCandidate);
    setDraft(engine.initialDraft(nextCandidate.node));
    setCheckedValue('');
    setPhase('open');
  };

  const checkAnswer = () => {
    if (!engine.validValue(node, draft)) return;
    const correct = draft === engine.solution(node);
    setCheckedValue(draft);
    setPhase('checked');
    onComplete?.(original.id, correct);
  };

  const tryAnother = () => {
    setActive(null);
    setDraft('');
    setCheckedValue('');
    setPhase('ready');
  };

  if (phase === 'skipped') {
    return <div className="lb-retrieval" data-retrieval-checkpoint="skipped"><RetrievalStyles/>
      <div className="lb-row lb-between">
        <small>{tr(t, 'retrieval_skipped', 'Quick memory check skipped for this travel turn.')}</small>
        <button type="button" className="lb-small-choice" data-retrieval-start onClick={openCheckpoint}>{tr(t, 'retrieval_open_anyway', 'Try memory check')}</button>
      </div>
    </div>;
  }

  const isCorrect = phase === 'checked' && checkedValue === engine.solution(node);
  const safeQuote = cleanQuote(node.sourceQuote);
  const showQuote = safeQuote && safeQuote.trim() !== String(node.explanation || '').trim();

  return <section className="lb-retrieval" data-retrieval-checkpoint={phase} aria-label={tr(t, 'retrieval_title', 'Quick memory check')}>
    <RetrievalStyles/>
    <div className="lb-retrieval-head">
      <h4>{tr(t, 'retrieval_title', 'Quick memory check (optional)')}</h4>
      <span className="lb-retrieval-pill">{reasonLabel}</span>
    </div>
    {phase === 'ready' ? <>
      <p style={{ margin: '4px 0 8px' }}>
        {tr(t, 'retrieval_prompt', 'While traveling, test your recall from {name}{concept}. No penalty if skipped or missed.', {
          name: original.name,
          concept: conceptName ? ' (' + conceptName + ')' : ''
        })}
      </p>
      <div className="lb-row">
        <button type="button" data-retrieval-start onClick={openCheckpoint}>{tr(t, 'retrieval_start', 'Try a quick memory check')}</button>
        {doneIds.length > 0 && <small data-retrieval-count>{tr(t, 'retrieval_completed_count', 'Quick memory checks completed: {count}', { count: doneIds.length })}</small>}
      </div>
    </> : <div className="lb-retrieval-body">
      <p style={{ margin: '0 0 6px' }}><strong>{original.name}</strong>{conceptName ? ' · ' + conceptName : ''}</p>
      <p className="lb-instruction">{lbMd().inline(node.instruction)}</p>
      <fieldset disabled={phase === 'checked'}>
        <legend>{tr(t, 'retrieval_response', 'Recall response')}</legend>
        <Activity
          key={original.id + ':' + run.turn + ':' + (active?.key || 0)}
          node={node}
          value={phase === 'checked' ? checkedValue : draft}
          onChange={setDraft}
          disabled={phase === 'checked'}
          support={practiceVisualSupport(support, original, node)}
          showImages={showImages}
          t={t}
        />
      </fieldset>
      {phase === 'open' ? <div className="lb-row">
        <button type="button" className="lb-primary" data-retrieval-check disabled={!engine.validValue(node, draft)} onClick={checkAnswer}>{tr(t, 'retrieval_check', 'Check memory')}</button>
        <button type="button" data-retrieval-skip onClick={() => setPhase('skipped')}>{tr(t, 'retrieval_skip', 'Skip for now')}</button>
      </div> : <div className="lb-retrieval-feedback" data-retrieval-result={isCorrect ? 'correct' : 'review'}>
        <ChallengeReview node={node} value={checkedValue} t={t}/>
        <PuzzleReview node={node} value={checkedValue} t={t}/>
        {!isCorrect && <CoreFormatReview node={node} value={checkedValue} t={t}/>}
        <h5 ref={feedbackRef} tabIndex={-1}>{isCorrect ? tr(t, 'retrieval_correct', 'Locked in! Recalling earlier ideas makes them stick.') : tr(t, 'retrieval_review', 'Good catch to refresh — no penalty! Compare with the lesson below.')}</h5>
        {!isCorrect && <p><strong>{tr(t, 'solution', 'Solution')}: </strong>{lbMd().inline(responseText(node, engine.solution(node)))}</p>}
        <div>{lbMd().block(node.explanation)}</div>
        {showQuote && <blockquote>{lbMd().inline(safeQuote)}</blockquote>}
        <div className="lb-row">
          {hasAnother && <button type="button" data-retrieval-another onClick={tryAnother}>{tr(t, 'retrieval_another', 'Try another earlier stop')}</button>}
          {doneIds.length > 0 && <small data-retrieval-count>{tr(t, 'retrieval_completed_count', 'Quick memory checks completed: {count}', { count: doneIds.length })}</small>}
        </div>
      </div>}
    </div>}
  </section>;
}
