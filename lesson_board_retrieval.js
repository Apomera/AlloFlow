import * as engine from './lesson_board_engine.js';
import { learningSummary } from './lesson_board_insights.js';
import { practiceVariant, canMixPractice } from './lesson_board_learning.js';

// Chooses one previously explored stop for an optional, zero-penalty spaced
// retrieval check during a tabletop travel turn. Prioritizes stops that needed
// review or improved on retry, then the oldest visited stop (longest spacing).
export function selectRetrievalCandidate(board, run, uid = 'solo', doneIds = [], pinnedId = '') {
  if (!board || board.playStyle !== 'tabletop' || !run) return null;
  const progress = engine.derive(board, run);
  const step = engine.stepOf(run);
  if (progress.complete || step.phase !== 'review' || !step.result?.success) return null;
  const before = engine.derive(board, { ...run, turn: run.turn - 1 });
  if (!before.visited.includes(step.targetId)) return null;

  const visitedNodes = board.locations.filter(node => progress.visited.includes(node.id));
  if (!visitedNodes.length) return null;

  const otherVisited = visitedNodes.filter(node => node.id !== step.targetId);
  const basePool = otherVisited.length ? otherVisited : visitedNodes;
  const done = new Set(Array.isArray(doneIds) ? doneIds : []);

  // Track the most recent exploration turn for each location so oldest stops surface first.
  const lastExploredTurn = {};
  for (const [key, item] of Object.entries(run.steps || {})) {
    const turn = Number(key.slice(1));
    if (!Number.isInteger(turn) || !item?.result || !item.targetId) continue;
    if (engine.isTravelStep(board, run, turn)) continue;
    if (lastExploredTurn[item.targetId] === undefined || turn > lastExploredTurn[item.targetId]) {
      lastExploredTurn[item.targetId] = turn;
    }
  }

  const learner = uid
    ? learningSummary(board, run, { [uid]: {} }).learners[0]
    : null;
  const byId = Object.fromEntries((learner?.locations || []).map(item => [item.id, item]));

  const reasonFor = id => {
    const record = byId[id];
    if (record?.answered && !record.lastCorrect) return 'revisit';
    if (record?.improved) return 'strengthen';
    return 'spaced';
  };
  const priority = reason => (reason === 'revisit' ? 0 : reason === 'strengthen' ? 1 : 2);

  let original = pinnedId ? visitedNodes.find(node => node.id === pinnedId) : null;
  if (!original) {
    const fresh = basePool.filter(node => !done.has(node.id));
    const pool = fresh.length ? fresh : basePool;
    original = pool
      .slice()
      .sort((a, b) => {
        const pa = priority(reasonFor(a.id));
        const pb = priority(reasonFor(b.id));
        if (pa !== pb) return pa - pb;
        const ta = lastExploredTurn[a.id] ?? -1;
        const tb = lastExploredTurn[b.id] ?? -1;
        if (ta !== tb) return ta - tb;
        return board.locations.indexOf(a) - board.locations.indexOf(b);
      })[0];
  }
  if (!original) return null;

  const round = run.turn + 1 + done.size;
  const node = canMixPractice(original) ? practiceVariant(original, round) : original;
  const reason = reasonFor(original.id);
  const conceptName = board.concepts.find(concept => concept.id === original.conceptId)?.name || '';
  const remainingCount = basePool.filter(item => item.id !== original.id && !done.has(item.id)).length;
  return { original, node, reason, conceptName, remainingCount };
}
