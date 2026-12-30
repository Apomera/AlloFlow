const { createHash } = require('node:crypto');
const delta = require('./firstresponse_line_ending_delta.json');
const hash = source => createHash('sha256').update(source).digest('hex');
// The thumb join and older pins were hashed from a working tree that held one
// stray CRLF (added with the hand study CSS). Git stores the file with LF
// (eol=lf), so CI reads these committed bytes; restore the hashed byte first.
// Exact inverse of the commits after 91652c2fe5 (hardening, i18n, catalog, Lesson Map),
// the newest layer, undone first so the source reaches this delta's pinned bytes.
const sinceRounds = require('../fixtures/firstresponse-since-91652c2fe5.json');
// 2026-12-14: the 2026-12-13 rounds are newer still (311a3ff572 put label, color and desc on registerTool;
// 47369aed58 made seven silent storage catches log a warning). Their exact inverse to bc583d1bb6, the bytes
// the layer above starts from, is undone first of all.
const dec13Rounds = require('../fixtures/firstresponse-2026-12-13-rounds.json');
const DEC13_MARKER = "console.warn('[FirstResponse] state hydration failed:'";
// 2026-12-21: ce4fc405c3 removed the duplicate color: 'rose' key on registerTool
// and 4ed7744f77 wrapped quick-launch core chips in <details data-firstresponse-quick-launch>.
// Undo both first so dec13Rounds matches exact bytes.
const dec16To19Rounds = require('../fixtures/firstresponse-2026-12-16-to-19-rounds.json');
const DEC19_MARKER = 'data-firstresponse-quick-launch';
const DEC16_DUP_KEY = "registerTool('firstResponse', { color: 'rose',";
function undoRounds(source, edits, name) {
  for (const edit of [...edits].reverse()) {
    const at = source.indexOf(edit.new);
    if (at < 0 || source.indexOf(edit.new, at + 1) >= 0) throw new Error('First Response ' + name + ' inverse guard: ' + edit.label);
    source = source.slice(0, at) + edit.old + source.slice(at + edit.new.length);
  }
  return source;
}
function revertSinceRounds(source) {
  if (source.includes(DEC19_MARKER)) source = undoRounds(source, [dec16To19Rounds[1]], '2026-12-19');
  if (source.includes(DEC13_MARKER) && !source.includes(DEC16_DUP_KEY)) source = undoRounds(source, [dec16To19Rounds[0]], '2026-12-16');
  if (source.includes(DEC13_MARKER)) source = undoRounds(source, dec13Rounds, '2026-12-13');
  return undoRounds(source, sinceRounds, 'since-91652c2fe5');
}
function revertLineEnding(source) {
  if (hash(source) !== delta.beforeSHA256 && hash(source) !== delta.afterSHA256) source = revertSinceRounds(source);
  if (hash(source) === delta.beforeSHA256) return source;
  if (hash(source) !== delta.afterSHA256) throw new Error('First Response source does not match its committed line-ending bytes');
  for (const edit of [...delta.edits].reverse()) {
    if (source.split(edit.new).length !== 2) throw new Error('Line-ending reversal is not unique: ' + (edit.name || 'source edit'));
    source = source.replace(edit.new, () => edit.old);
  }
  if (hash(source) !== delta.beforeSHA256) throw new Error('Line-ending reversal did not recover the hashed baseline');
  return source;
}
module.exports = { revertLineEnding, delta };
