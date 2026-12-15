// Follow-ups from the garden newsletter scan replays (2026-11-09). Each runs the real code, sliced from the source:
//  - a "no caption" AI finding the heading step already settled is not sent to the fixer again;
//  - a scan whose two readings disagreed says so in the report (it was only in the log);
//  - a finding a person reads is cut at a word, not mid-word ("...truncated pa").
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { sliceBetween } from './helpers/anchored_slice.js';

const requireCjs = createRequire(import.meta.url);
const SRC = readFileSync(resolve(process.cwd(), 'doc_pipeline_source.jsx'), 'utf8');
const FILE = { file: 'doc_pipeline_source.jsx' };
const settled = new Function(sliceBetween(SRC, 'function _alloCaptionIssueSettled(issue, html) {', '\n}', FILE) + '\n}\nreturn _alloCaptionIssueSettled;')();
const NOTE_BODY = sliceBetween(SRC, '        const _od = (_ocrDisclosuresOn', "      } catch (_) {}\n      // H4 (2026-07-09)", FILE);
const disagreementNotes = (records, on = true) => {
  const notes = [];
  new Function('window', '_ocrDisclosuresOn', '_structuralFidelityNotes', NOTE_BODY)({ __lastOcrDisagreements: records }, on, notes);
  return notes;
};

describe('a "no caption" finding the HTML has since settled', () => {
  const missing = { ruleId: 'table-caption', claimKind: 'absence', issue: 'The harvest table has no <caption> element.' };
  it('is settled once every table has a caption of its own, as the heading step writes it', () => {
    expect(settled(missing, '<h2>Harvest schedule</h2><table><caption class="sr-only">Harvest schedule</caption><tr><td>x</td></tr></table>')).toBe(true);
  });
  it('is not settled while a table still has none, or its caption is empty', () => {
    expect(settled(missing, '<table><tr><td>x</td></tr></table>')).toBe(false);
    expect(settled(missing, '<table><caption> </caption><tr><td>x</td></tr></table>')).toBe(false);
    expect(settled(missing, '<table><caption>A</caption></table><table><tr><td>x</td></tr></table>')).toBe(false);
  });
  it('never settles a complaint about a caption\'s wording, or another rule', () => {
    expect(settled({ ruleId: 'table-caption', claimKind: 'quality', issue: 'The caption repeats a paragraph.' }, '<table><caption>A</caption></table>')).toBe(false);
    expect(settled({ ruleId: 'image-alt', claimKind: 'absence' }, '<table><caption>A</caption></table>')).toBe(false);
  });
  it('is wired into the fix-pass entries next to the title filter', () => {
    expect(SRC).toContain('.filter((i) => !_alloTitleIssueSettled(i, accessibleHtml) && !_alloCaptionIssueSettled(i, accessibleHtml))');
  });
});

describe('the two readings of a scan disagreed', () => {
  it('a text disagreement is a caution naming the page and the reading used (the garden scan)', () => {
    const [n] = disagreementNotes([{ pageNum: 1, reason: 'text-conflict', selectedSource: 'vision', tesseractChars: 529, visionChars: 690 }]);
    expect(n).toMatchObject({ kind: 'ocrDisagreement', caution: true, pages: [{ page: 1, reason: 'text-conflict', used: 'vision', ocrEngineChars: 529, aiReadingChars: 690 }] });
    expect(n.msg).toBe("The two readings of this scan (the OCR engine and the AI model) did not agree on page 1. The text uses the AI model's reading. Compare that page with the page images.");
  });
  it('a differing number is a review item, numbers first', () => {
    const [n] = disagreementNotes([{ pageNum: 2, reason: 'value-conflict', selectedSource: 'tesseract' }, { pageNum: 5, reason: 'text-conflict', selectedSource: 'vision' }]);
    expect(n.caution).toBe(false);
    expect(n.msg).toMatch(/did not agree on pages 2 and 5, and on 1 of those pages a number differs\. The text uses the more complete reading of each page\. Compare those pages with the page images, numbers first\.$/);
  });
  it('lists at most eight pages and counts the rest; nothing when there is no disagreement or no scan', () => {
    const many = Array.from({ length: 11 }, (_, i) => ({ pageNum: i + 1, reason: 'coverage-conflict', selectedSource: 'vision' }));
    expect(disagreementNotes(many)[0].msg).toMatch(/pages 1, 2, 3, 4, 5, 6, 7 and 8 \(and 3 more\)/);
    expect(disagreementNotes([])).toEqual([]);
    expect(disagreementNotes([{ pageNum: 1, reason: 'text-conflict' }], false)).toEqual([]);
  });
});

describe('a finding a person reads is cut at a word', () => {
  const Verification = requireCjs('../desktop/mcp/remediation_verification.cjs');
  it('ends at a whole word with an ellipsis when longer than 300 characters', () => {
    const long = 'The table caption is a truncated paragraph '.repeat(10);
    const out = Verification.compactVerificationEvidence({ verificationAudit: { issues: [{ issue: long, location: 'table' }] } });
    const issue = out.ai.issues[0].issue;
    expect(issue.length).toBeLessThanOrEqual(300);
    expect(issue.endsWith('…')).toBe(true);
    expect(long.startsWith(issue.slice(0, -1))).toBe(true);
    expect(/\S…$/.test(issue) && long[issue.length - 1] === ' ').toBe(true); // the cut fell at a space
  });
  it('leaves a short finding alone', () => {
    const out = Verification.compactVerificationEvidence({ verificationAudit: { issues: [{ issue: 'Short.', location: 'p' }] } });
    expect(out.ai.issues[0].issue).toBe('Short.');
  });
});

// NCES rerun (2026-11-08): pass 2 fixed a section and scored 50 again, and keep-best shipped pass 1 without that fix.
describe('keep-best: a tie on the AI score with fewer AI findings is the better version', () => {
  // 2026-12-14: 311a3ff572 (2026-12-13) put the deterministic-only rule (_detOnlyImproved, with its own
  // inputs) between the tie rule and _passIsBest, so the tie rule now ends where that rule starts.
  const EXPR = sliceBetween(SRC, '          const _newAiFindings = ', '          const _detOnlyImproved = ', FILE);
  sliceBetween(SRC, '          const _detOnlyImproved = ', '          const _passIsBest = ', FILE);
  const tie = (o) => new Function('_reAiUsable', 'reVerify', 'bestAiFindings', 'bestAiScore', 'newAiScore', 'bestAxeViolations', 'newAxeViolations',
    EXPR + '\nreturn _aiTieFewerFindings;')(o.usable !== false, { issues: Array(o.now).fill({}) }, o.best, o.bestScore ?? 50, o.score ?? 50, o.bestAxe ?? 0, o.axe ?? 0);
  it('promotes the pass with fewer findings at the same score', () => { expect(tie({ now: 1, best: 2 })).toBe(true); });
  it('not with as many findings, a lower score, more axe violations, or no usable audit', () => {
    expect(tie({ now: 2, best: 2 })).toBe(false);
    expect(tie({ now: 1, best: 2, score: 49 })).toBe(false);
    expect(tie({ now: 1, best: 2, axe: 1 })).toBe(false);
    expect(tie({ now: 1, best: 2, usable: false })).toBe(false);
    expect(tie({ now: 1, best: null })).toBe(false);
  });
  it('is part of the promotion rule, still behind "Equal Access not worse"', () => {
    expect(SRC).toContain('|| (_eaNotWorse && (_eaImproved || _aiTieFewerFindings');
    expect(SRC).toContain('            bestAiFindings = _newAiFindings;');
  });
});

// Garden scan (2026-11-08): "AI verification unavailable" was shown when the AI had simply changed nothing to re-check.
describe('the fix-pass toast tells a skipped re-audit from a failed one', () => {
  it('says the AI changed nothing to re-check when the re-audit was skipped', () => {
    const block = sliceBetween(SRC, '            if (_reAxeUsable && newAxeViolations === 0 && addToast) addToast(_reAuditSkipped', "'info');", FILE);
    expect(block).toContain('the AI changed nothing to re-check; axe-core reports no problems, continuing');
    expect(block).toContain('AI verification unavailable');
  });
});

// Library club scan (2026-11-09): folio 2 of a two-page scan "leaked" into AlloFlow's own footer ("(2 pages)") and the
// false finding withheld the tagged PDF.
describe('the stray-page-number check ignores the footer AlloFlow writes itself', () => {
  it('strips the generated footer before looking for a leaked folio, and only that footer', () => {
    expect(SRC).toContain("const _outPlainF = htmlToPlainText(String(_finalForIntegrity || '').replace(/<footer");
    const line = SRC.split('\n').find((l) => l.includes('const _outPlainF = htmlToPlainText(String(_finalForIntegrity'));
    const strip = new Function('htmlToPlainText', '_finalForIntegrity', line + '\nreturn _outPlainF;');
    const plain = (h) => h.replace(/<[^>]+>/g, ' ');
    const own = '<main><p>Members read for twenty minutes.</p></main><footer role="contentinfo" style="x"><p>Prepared with AlloFlow accessibility tools on November 9, 2026.</p><p>Original file: scan.pdf (2 pages)</p></footer>';
    expect(strip(plain, own)).not.toContain('2 pages');
    expect(strip(plain, own)).toContain('twenty minutes');
    const theirs = '<main><p>Text</p></main><footer role="contentinfo"><p>District office, room 2</p></footer>';
    expect(strip(plain, theirs)).toContain('room 2');
  });
});

// Library club scan (2026-11-09): removing "Page 1" and "Page 2" was a REVIEW item and withheld the tagged PDF.
describe('removed page-edge lines that are only page numbers are a caution', () => {
  const line = SRC.split('\n').find((l) => l.includes('const _selOnlyNumbers = _sel.every('));
  const only = (list) => new Function('_sel', line + '\nreturn _selOnlyNumbers;')(list);
  it('page labels and bare numbers: caution', () => {
    expect(only(['Page 1', 'Page 2'])).toBe(true);
    expect(only(['- 3 -', '4', 'iv', 'Page 5 of 9', 'p. 12'])).toBe(true);
  });
  it('a line with real words stays a review item', () => {
    expect(only(['Page 1', 'Chapter 3'])).toBe(false);
    expect(only(['Riverside Library Club'])).toBe(false);
  });
  it('the note carries the flag', () => {
    expect(SRC).toContain("_structuralFidelityNotes.push({ kind: 'pageEdge', ...(_selOnlyNumbers ? { caution: true } : {}), msg:");
  });
});
