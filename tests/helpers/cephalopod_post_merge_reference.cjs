// Exact inverse of the reviewed depth-lighting, photophore, minimap and contrast
// additions between PR #21 and main 1499a80. Only historical hash checks call it;
// simulation, geometry and accessibility tests still load the current source.
// The 2026-10-26 rounds (Hunter Sim visuals, soundscape, camouflage skin, Biology
// diagrams) came after main 1499a80, so their exact inverse is applied first.
// The 2026-10-28 WCAG contrast inks (four text colours) are undone before those.
// The 2026-11-05 aria-pressed rows came before the 11-07..12-08 rounds (hardening,
// translated labels), whose exact inverse to b3cdbac0a1 is undone before the rest.
// The 2026-12-13 round (47369aed58) made seven silent storage/audio catches log a
// warning; it is the newest, so its exact inverse to 395cee1899 is undone first of all.
// The 2026-12-18 Release commit (46de136cda) wrapped two reference cards in <details>
// disclosures; it sits on top of 2026-12-13, so undo it first.
const edits = require('../fixtures/cephalopod-post-merge-visual-fixes.json');
// 2026-12-30: clBenchChart HTML escaping, fallback-safe __alloT wrappers, and ClLabSheetExportBtn.
const hardening1230Round = require('../fixtures/cephalopod-2026-12-30-a11y-i18n-hardening.json');
const HARDENING_1230_MARKER = 'escHtml(words.groups[g])';
// 2026-12-29: staging polish round (hunt-stage marker & companion UI additions).
const staging1229Round = require('../fixtures/cephalopod-2026-12-29-staging-round.json');
const STAGING_1229_MARKER = "'data-cl-hunt-stage': 'true'";
// 2026-12-26: dive sites, body patterns and swimming momentum (requested by the owner).
const diveSitesRound = require('../fixtures/cephalopod-2026-12-26-dive-sites.json');
const DIVE_SITES_MARKER = 'var CephalopodDive = (function () {';
const detailsCardsRound = require('../fixtures/cephalopod-2026-12-18-details-cards.json');
const DETAILS_CARDS_MARKER = 'data-cephalopod-remarkable';
const catchLoggingRound = require('../fixtures/cephalopod-2026-12-13-catch-logging.json');
const CATCH_LOGGING_MARKER = '[CephalopodLab] leaderboard storage write failed:';
const sinceNov07Round = require('../fixtures/cephalopod-2026-11-07-to-12-08-rounds.json');
const SINCE_NOV07_MARKER = 'stem.cephalopodlab.aria_camo_best_invisible';
const laterRounds = require('../fixtures/cephalopod-2026-10-26-rounds.json');
const contrastRound = require('../fixtures/cephalopod-2026-10-28-contrast.json');
const selectedRowsRound = require('../fixtures/cephalopod-2026-11-05-selected-rows.json');
const LATER_ROUNDS_MARKER = 'The squid as the predator below sees it.';
const CONTRAST_ROUND_MARKER = "color: on ? '#f1f5f9' : '#94a3b8',";
const SELECTED_ROWS_MARKER = "'aria-pressed': active,\n                onClick: function() { setCL({ factsCat: c }); }";
function reverseEdits(text, list, name) {
  for (const edit of [...list].reverse()) {
    const at = text.indexOf(edit.new);
    if (at < 0 || text.indexOf(edit.new, at + 1) >= 0) throw Error(name + ' inverse guard: ' + edit.label);
    text = text.slice(0, at) + edit.old + text.slice(at + edit.new.length);
  }
  return text;
}
function restorePostMergeVisualSource(source) {
  const crlf = source.includes('\r\n');
  let restored = source.replace(/\r\n/g, '\n');
  if (restored.includes(HARDENING_1230_MARKER)) restored = reverseEdits(restored, hardening1230Round, 'Hardening-12-30');
  if (restored.includes(DIVE_SITES_MARKER)) restored = reverseEdits(restored, diveSitesRound, 'Dive-sites');
  if (restored.includes(STAGING_1229_MARKER)) restored = reverseEdits(restored, staging1229Round, 'Staging-12-29');
  if (restored.includes(DETAILS_CARDS_MARKER)) restored = reverseEdits(restored, detailsCardsRound, 'Details-cards');
  if (restored.includes(CATCH_LOGGING_MARKER)) restored = reverseEdits(restored, catchLoggingRound, 'Catch-logging');
  if (restored.includes(SINCE_NOV07_MARKER)) restored = reverseEdits(restored, sinceNov07Round, 'Since-11-07');
  if (restored.includes(SELECTED_ROWS_MARKER)) restored = reverseEdits(restored, selectedRowsRound, 'Selected-rows');
  if (restored.includes(CONTRAST_ROUND_MARKER)) restored = reverseEdits(restored, contrastRound, 'Contrast-round');
  if (restored.includes(LATER_ROUNDS_MARKER)) restored = reverseEdits(restored, laterRounds, 'Later-round');
  if (!restored.includes('function sunlightFractionAt(realM)')) return source;
  restored = reverseEdits(restored, edits, 'Post-merge visual');
  return crlf ? restored.replace(/\n/g, '\r\n') : restored;
}
module.exports = { restorePostMergeVisualSource };
