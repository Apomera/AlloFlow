// Direct expert-edit path (2026-06-22, Feature 2). An expert who knows the fix can edit a located block's
// HTML and re-check it WITHOUT the AI (matters under Canvas throttle storms). The risky part is the
// precise single-occurrence splice (_spliceBlock) — replace exactly the located block, touch nothing else,
// refuse when ambiguous/moved. The re-check reuses the SAME mini-audit (_reauditAndScore) the Workbench
// uses, so they can't drift. This extracts the pure _spliceBlock and exercises it, plus anti-drift on the
// shared mini-audit + the Workbench now delegating to it.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const src = readFileSync(resolve(process.cwd(), 'view_pdf_audit_source.jsx'), 'utf8');

// ── Extract the pure _spliceBlock (no closure deps) ──
const _s = src.indexOf('const _spliceBlock = (html, original, draft) => {');
const _e = src.indexOf('\n  };', _s) + 4;
if (_s === -1 || _e === -1) throw new Error('extraction markers for _spliceBlock missing');
const _spliceBlock = new Function(src.slice(_s, _e) + '\nreturn _spliceBlock;')();

describe('_spliceBlock: precise single-occurrence replacement, minimal mutation', () => {
  const doc = '<body><h2>Intro</h2><p data-source-restored="true">* Areas of dysfunction</p><footer>x</footer></body>';
  it('replaces exactly the located block and leaves everything else byte-identical', () => {
    const orig = '<p data-source-restored="true">* Areas of dysfunction</p>';
    const draft = '<ul><li>Areas of dysfunction</li></ul>';
    const r = _spliceBlock(doc, orig, draft);
    expect(r.ok).toBe(true);
    expect(r.html).toBe('<body><h2>Intro</h2><ul><li>Areas of dysfunction</li></ul><footer>x</footer></body>');
    // nothing outside the block changed
    expect(r.html.startsWith('<body><h2>Intro</h2>')).toBe(true);
    expect(r.html.endsWith('<footer>x</footer></body>')).toBe(true);
  });
  it('refuses when the original is not found (it moved/changed)', () => {
    const r = _spliceBlock(doc, '<p>not here</p>', '<p>x</p>');
    expect(r.ok).toBe(false);
    expect(r.reason).toBe('not-found');
  });
  it('refuses when the original markup appears more than once (ambiguous)', () => {
    const dup = '<div><p>same</p><p>same</p></div>';
    const r = _spliceBlock(dup, '<p>same</p>', '<p>edited</p>');
    expect(r.ok).toBe(false);
    expect(r.reason).toBe('ambiguous');
  });
  it('only the FIRST occurrence boundary is used — a unique block in a doc with repeated text still works', () => {
    const d = '<p>Heading text</p><table><caption>Heading text</caption></table>';
    // the <p> is unique as full markup even though the text "Heading text" recurs
    const r = _spliceBlock(d, '<p>Heading text</p>', '<h2>Heading text</h2>');
    expect(r.ok).toBe(true);
    expect(r.html).toBe('<h2>Heading text</h2><table><caption>Heading text</caption></table>');
  });
  it('guards empty inputs', () => {
    expect(_spliceBlock('', 'x', 'y').ok).toBe(false);
    expect(_spliceBlock('<p>x</p>', '', 'y').ok).toBe(false);
  });
});

describe('anti-drift: the mini-audit is shared (no drift between Workbench + direct-edit)', () => {
  it('_reauditAndScore exists and folds in score + issueResolution', () => {
    // Takes an operationTicket now, so a re-audit whose operation was
    // superseded cannot publish its score over the newer one's.
    expect(src).toMatch(/const _reauditAndScore = async \(newHtml, onActivity, operationTicket\) => \{/);
    expect(src).toContain('const _safeAudit = (run) => Promise.resolve().then(run).catch(() => null);');
    expect(src).toContain('_safeAudit(() => auditOutputAccessibility(newHtml, { signal: _reauditSignal, trigger:');
    expect(src).toContain('_safeAudit(() => runAxeAudit(newHtml, { signal: _reauditSignal })),');
    expect(src).toContain("? _safeAudit(() => _docPipeline.runEqualAccessAudit(newHtml, { signal: _reauditSignal })) : Promise.resolve(null),");
    expect(src).toContain('const _wscore = _computeHeadline(_wvOk ? _wv.score : null, _wdet);');
    expect(src).toContain("issueResolution: (_wvOk && typeof recomputeIssueResolution === 'function') ? (recomputeIssueResolution(_curFix.issueResolution, _wv) || _curFix.issueResolution) : _curFix.issueResolution,");
    expect(src).toContain('const _freshBinding = await _viewCreateVerificationHtmlBinding(newHtml, _docPipeline);');
    expect(src).toContain('_applied = _commitAsyncHtmlIfCurrent(_reauditHtmlToken, (prev) => (prev && prev.accessibleHtml === newHtml) ? _bound : prev);');
    expect(src).toContain("pdfUaSelfCheck: _sameBoundHtml ? ((_curFix.verificationCoverage && _curFix.verificationCoverage.pdfUaSelfCheck) || 'not-run') : 'not-run',");
  });
  it('the Expert Workbench now delegates to _reauditAndScore (the old inline copy is gone)', () => {
    expect(src).toMatch(/const _ra = await _reauditAndScore\(result\.html, \(entry\) => setAgentActivityLog/);
    // the previous inline duplicate (two Promise.all re-audits) should no longer exist
    expect((src.match(/Promise\.all\(\[auditOutputAccessibility\([a-z.]+Html?\), runAxeAudit/g) || []).length).toBeLessThanOrEqual(1);
  });
  it('_saveManualEdit splices then re-checks, and snapshots _preCmdHtml for one-click revert', () => {
    expect(src).toMatch(/const _saveManualEdit = async \(issue, key\) => \{/);
    expect(src).toMatch(/const sp = _spliceBlock\(html, original, draft\)/);
    // 2026-12-14: 311a3ff572 moved the direct-edit commits onto the shared operation ticket
    // (newer pins: tests/block_restyle.test.js:259, tests/palette_ui_wiring.test.js:42). The
    // html is written by _commitHtmlPendingVerification, which carries the metadata (the
    // _preCmdHtml snapshot) along with accessibleHtml and drops the now-stale audits.
    expect(src).toMatch(/await _reauditAndScore\(newHtml, null, operationTicket\)/);
    expect(src).toMatch(/_commitHtmlPendingVerification\(operationTicket, newHtml, \{ _preCmdHtml: html, _lastCmdDiff: null \}\)/);
    expect(src).toMatch(/const pending = \{\s*\n\s*\.\.\.prev,\s*\n\s*\.\.\.\(metadata \|\| \{\}\),[\s\S]{0,200}?\n\s*accessibleHtml: nextHtml,/);
  });
  it('the Source panel exposes an Edit & re-check control bound to the located full block', () => {
    expect(src).toMatch(/_src\.fullHtml && _src\.fullHtml\.length <= 8000/);
    expect(src).toMatch(/onClick=\{\(\) => _saveManualEdit\(issue, _srcKey\)\}/);
    expect(src).toMatch(/pdf_audit\.issue\.edit_save/);
  });
});

describe('S1 (2026-06-23): scope → intent → AGENT apply, blast-radius-bounded to the located block', () => {
  const h = src.slice(src.indexOf('const _applyScopedIntent = async'), src.indexOf('// Recovery residual source (Option B'));
  it('runs the agent on the located block FRAGMENT (bounded), not the whole document', () => {
    // `original` is the located block (the region); the agent is given only that, then re-spliced back
    expect(h).toMatch(/const original = String\(\(ed && ed\.original\) \|\| ''\)/);
    // 2026-12-14: 311a3ff572 passes the operation's abort signal as the third argument;
    // the second is still the located block, never the document.
    expect(h).toMatch(/await processExpertCommand\(intent, original, \{ signal: operationTicket\.controller && operationTicket\.controller\.signal \}\)/);
    expect(h).not.toMatch(/processExpertCommand\([^,]*,\s*pdfFixResult\.accessibleHtml/); // NOT the full doc
    expect(h).not.toMatch(/processExpertCommand\([^,]*,\s*_sourceHtml/);
  });
  it('unwraps a <body> the agent might add, then splices the edited region back via _spliceBlock', () => {
    expect(h).toMatch(/<body\[\\s>\]\/i\.test\(edited\)/);
    // 2026-12-14: 311a3ff572 replaced the local html token with a remediation operation
    // ticket bound to the same captured _sourceHtml. A reply that arrives after the document
    // changed is discarded before the splice, and the commit is ticket-guarded.
    expect(h).toMatch(/const operationTicket = _beginRemediationOperation\('scoped-intent-edit', false, \{\s*\n\s*sourceHtml: _sourceHtml,/);
    expect(h).toMatch(/if \(!_remediationOperationSourceIsCurrent\(operationTicket\)\) \{[\s\S]{0,200}?return;\s*\n\s*\}\s*\n\s*let edited = /);
    expect(h).toMatch(/const sp = _spliceBlock\(_sourceHtml, original, edited\)/);
    expect(h).toMatch(/if \(!_commitHtmlPendingVerification\(operationTicket, sp\.html,/);
  });
  it('snapshots _preCmdHtml for one-click revert and re-audits via the shared mini-audit', () => {
    // 2026-12-14: same refactor; newer pin tests/block_restyle.test.js:259-260.
    expect(h).toMatch(/const _before = _sourceHtml;\s*\n\s*if \(!_commitHtmlPendingVerification\(operationTicket, sp\.html, \{ _preCmdHtml: _before \}\)\)/);
    expect(h).toMatch(/await _reauditAndScore\(sp\.html, null, operationTicket\)/);
  });
  it('is graceful: no-change / agent failure / ambiguous splice → toast, no silent corruption', () => {
    expect(h).toMatch(/if \(!edited \|\| edited === original\)/);          // no-change / busy
    expect(h).toMatch(/pdf_audit\.issue\.ai_nochange/);
    expect(h).toMatch(/sp\.reason === 'ambiguous'/);                       // refuses ambiguous splice
  });
  it('the edit panel exposes the scoped-intent input + "Apply with AI" wired to _applyScopedIntent', () => {
    expect(src).toMatch(/typeof processExpertCommand === 'function' &&/);  // only when the agent is available
    expect(src).toMatch(/onClick=\{\(\) => _applyScopedIntent\(issue, _srcKey\)\}/);
    expect(src).toMatch(/pdf_audit\.issue\.ai_scoped_hint/);               // "scoped to this section only" honesty
  });
});
