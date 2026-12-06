import { addBoardStyle } from './lesson_board_style.js';
import { tr } from './lesson_board_strings.js';

const React = window.React;
const lbMd = () => window.AlloModules?.QuizView?.markdown || {
  inline: v => v == null ? '' : String(v),
  block: v => v == null || v === '' ? null : React.createElement('p', null, String(v)),
  plain: v => v == null ? '' : String(v)
};

function FormatReviewStyles() {
  return addBoardStyle(`
    .lb .lb-core-review{margin:10px 0;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--panel)}
    .lb .lb-core-review p{margin:0 0 6px;font-weight:650}
    .lb .lb-core-review ul{margin:6px 0 0;padding-inline-start:20px}
    .lb .lb-core-review li{margin:4px 0;font-size:.92em}
    .lb .lb-core-review [data-part-fit=true]{color:var(--route)}
  `);
}

// Pure diagnostic analysis for `settings` and `order` formats (the two core
// multi-part formats not covered by ChallengeReview or PuzzleReview).
// Never exposes the answer key when hideKey is true.
export function coreFormatFeedback(node, value) {
  if (!node || typeof value !== 'string' || !value) return null;
  if (node.kind === 'settings' && Array.isArray(node.controls) && node.controls.length) {
    if (node.controls.some(control => !control || !Number.isInteger(control.answer))) return null;
    const parts = value.split(',');
    if (parts.length !== node.controls.length) return null;
    const entries = node.controls.map((control, index) => {
      const picked = Number(parts[index]);
      const valid = Number.isInteger(picked) && picked >= 0 && picked < (control.options?.length || 0);
      return {
        label: control.label,
        chosen: valid ? control.options[picked] : '',
        correct: valid && picked === control.answer
      };
    });
    if (entries.some(entry => !entry.chosen)) return null;
    return {
      kind: 'settings',
      correct: entries.filter(entry => entry.correct).length,
      total: entries.length,
      entries
    };
  }
  if (node.kind === 'order' && Array.isArray(node.items) && Array.isArray(node.order) && node.items.length === node.order.length) {
    const actual = value.split(',').map(Number);
    if (actual.length !== node.order.length || actual.some(v => !Number.isInteger(v) || v < 0 || v >= node.items.length)) return null;
    const entries = actual.map((itemIndex, pos) => ({
      position: pos + 1,
      item: node.items[itemIndex],
      correct: node.order[pos] === itemIndex
    }));
    let orderedPairs = 0;
    for (let i = 0; i < actual.length - 1; i++) {
      if (node.order.indexOf(actual[i]) < node.order.indexOf(actual[i + 1])) orderedPairs++;
    }
    return {
      kind: 'order',
      correct: entries.filter(entry => entry.correct).length,
      total: entries.length,
      orderedPairs,
      totalPairs: Math.max(0, actual.length - 1),
      entries
    };
  }
  return null;
}

export function CoreFormatReview({ node, value, hideKey = false, t }) {
  const feedback = coreFormatFeedback(node, value);
  if (!feedback) return null;
  if (feedback.kind === 'settings') {
    return <section className="lb-core-review" data-settings-feedback data-core-key-hidden={hideKey || undefined}>
      <FormatReviewStyles/>
      <p>{tr(t, 'settings_feedback_count', '{correct}/{total} settings fit the lesson.', feedback)}</p>
      <ul>
        {feedback.entries.map((entry, index) => (
          <li key={index} data-part-fit={entry.correct}>
            <strong>{lbMd().inline(entry.label)}</strong>: {lbMd().inline(entry.chosen)} — {entry.correct ? tr(t, 'puzzle_fit', 'Fits') : tr(t, 'puzzle_review', 'Needs another look')}
          </li>
        ))}
      </ul>
    </section>;
  }
  return <section className="lb-core-review" data-order-feedback data-core-key-hidden={hideKey || undefined}>
    <FormatReviewStyles/>
    <p>{tr(t, 'order_feedback_count', '{correct}/{total} steps are in the right position.', feedback)}</p>
    {feedback.totalPairs > 0 && feedback.correct < feedback.total && (
      <small className="lb-muted" data-order-pairs>
        {tr(t, 'order_pairs_note', '{orderedPairs}/{totalPairs} neighboring steps are already in the right relative order.', feedback)}
      </small>
    )}
    <ul>
      {feedback.entries.map((entry, index) => (
        <li key={index} data-part-fit={entry.correct}>
          <strong>{entry.position}. {lbMd().inline(entry.item)}</strong> — {entry.correct ? tr(t, 'order_spot_fit', 'Right spot') : tr(t, 'order_spot_check', 'Check position')}
        </li>
      ))}
    </ul>
  </section>;
}
