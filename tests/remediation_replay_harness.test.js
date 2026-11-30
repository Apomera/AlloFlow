// dev-tools/remediation_replay.cjs: recording and replaying the pipeline's model requests.
// The connector is replaced by tests/fixtures/remediation_replay/stub_connector.cjs, so no browser runs.
import { afterAll, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const Replay = require('../dev-tools/remediation_replay.cjs');

const STUB = path.resolve('tests/fixtures/remediation_replay/stub_connector.cjs');
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-replay-test-'));
afterAll(() => { fs.rmSync(scratch, { recursive: true, force: true }); });
const b64 = text => Buffer.from(text).toString('base64');
const sha = value => crypto.createHash('sha256').update(value).digest('hex');

// A three-step run: one vision request with two page images and a long prompt, then two text
// requests pending together, then one more.
const baseSteps = () => [
  [{ kind: 'vision', prompt: 'Describe the structure of this page.\n' + 'Line of the page. '.repeat(30), images: [b64('page-1-pixels'), b64('page-2-pixels')] }],
  [{ kind: 'text', prompt: 'Audit this HTML: <h1>Title</h1>' }, { kind: 'text', prompt: 'Fix this fragment: <p>Body</p>' }],
  [{ kind: 'text', prompt: 'Verify the result.' }],
];
let caseNumber = 0;
function setup(steps = baseSteps()) {
  const dir = path.join(scratch, 'case-' + (++caseNumber));
  const corpusDir = path.join(dir, 'corpus'), workDir = path.join(dir, 'work');
  fs.mkdirSync(path.join(dir, 'docs'), { recursive: true });
  fs.mkdirSync(corpusDir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'docs', 'letter.pdf'), '%PDF-1.4 stand-in');
  const doc = { id: 'letter', source: 'docs/letter.pdf', sha256: sha('%PDF-1.4 stand-in'), options: { page_range: '1-2' } };
  fs.writeFileSync(path.join(corpusDir, 'manifest.json'), JSON.stringify({ schema: 1, documents: [doc] }));
  const useSteps = (next) => { fs.writeFileSync(path.join(dir, 'script.json'), JSON.stringify({ steps: next, promptPageChars: 100 })); };
  useSteps(steps);
  const run = (mode, extra = {}) => {
    process.env.STUB_SCRIPT = path.join(dir, 'script.json');
    return Replay.runDocument(Object.assign({ doc, mode, workDir: extra.workDir || workDir, serverPath: STUB, corpusDir, root: dir, pollMs: 20, inboxSettleMs: 0 }, extra));
  };
  // Stands in for the model: answers every published request from its prompt.
  const answerer = (work = workDir, reply = prompt => 'ok ' + sha(prompt).slice(0, 8)) => {
    const seen = new Set();
    const timer = setInterval(() => {
      let names = []; try { names = fs.readdirSync(path.join(work, 'outbox')); } catch (_) {}
      for (const name of names) {
        const promptFile = path.join(work, 'outbox', name, 'prompt.txt'), metaFile = path.join(work, 'outbox', name, 'meta.json');
        if (seen.has(name) || !fs.existsSync(promptFile) || !fs.existsSync(metaFile)) continue;
        seen.add(name);
        fs.writeFileSync(path.join(work, 'inbox', name + '.txt'), reply(fs.readFileSync(promptFile, 'utf8')));
      }
    }, 15);
    return { seen, stop: () => clearInterval(timer) };
  };
  return { dir, corpusDir, workDir, doc, run, answerer, useSteps, cassette: path.join(corpusDir, 'letter', 'answers.jsonl') };
}
async function recorded(steps) {
  const env = setup(steps);
  const model = env.answerer();
  try { env.first = await env.run('record'); } finally { model.stop(); }
  return env;
}

describe('request identity', () => {
  it('changes with the kind, the prompt and any image byte', () => {
    const images = [{ mimeType: 'image/jpeg', data: b64('a') }];
    const key = Replay.requestKey('vision', 'prompt', images);
    expect(key).toMatch(/^[a-f0-9]{64}$/);
    expect(Replay.requestKey('vision', 'prompt', images)).toBe(key);
    expect(Replay.requestKey('text', 'prompt', images)).not.toBe(key);
    expect(Replay.requestKey('vision', 'prompt.', images)).not.toBe(key);
    expect(Replay.requestKey('vision', 'prompt', [{ mimeType: 'image/jpeg', data: b64('b') }])).not.toBe(key);
    expect(Replay.requestKey('vision', 'prompt', [])).not.toBe(key);
  });
  it('has a text-only key that ignores image bytes but not their number', () => {
    expect(Replay.textKey('vision', 'prompt', 2)).toBe(Replay.textKey('vision', 'prompt', 2));
    expect(Replay.textKey('vision', 'prompt', 2)).not.toBe(Replay.textKey('vision', 'prompt', 3));
    expect(Replay.textKey('vision', 'prompt', 2)).not.toBe(Replay.textKey('vision', 'other', 2));
  });
});

describe('recording', () => {
  it('asks the answerer for every request and saves each answer with its key', async () => {
    const env = await recorded();
    expect(env.first).toMatchObject({ status: 'completed', recorded: 4, replayed: 0, answered: 4, miss: null });
    const rows = Replay.loadCassette(env.cassette);
    expect(rows.map(row => row.kind)).toEqual(['vision', 'text', 'text', 'text']);
    expect(rows[0]).toMatchObject({ seq: 1, images: [sha('page-1-pixels'), sha('page-2-pixels')], first: 'Describe the structure of this page.' });
    // The prompt was read across pages and both images fetched, so the key covers all of it.
    expect(rows[0].k).toBe(Replay.requestKey('vision', baseSteps()[0][0].prompt, baseSteps()[0][0].images.map(data => ({ mimeType: 'image/jpeg', data }))));
    expect(rows[0].promptChars).toBe(baseSteps()[0][0].prompt.length);
    expect(fs.readFileSync(path.join(env.workDir, 'outbox', '1', 'prompt.txt'), 'utf8')).toBe(baseSteps()[0][0].prompt);
    expect(fs.readFileSync(path.join(env.workDir, 'outbox', '1', 'image-1.jpg'), 'utf8')).toBe('page-2-pixels');
    expect(JSON.parse(fs.readFileSync(path.join(env.workDir, 'state', 'stub-start.json'), 'utf8'))).toMatchObject({ page_range: '1-2', validate_ua: true });
  });

  it('resumes: answers already recorded are not asked again', async () => {
    const env = await recorded();
    const kept = fs.readFileSync(env.cassette, 'utf8').split('\n').filter(Boolean).slice(0, 2);
    fs.writeFileSync(env.cassette, kept.join('\n') + '\n');
    const work2 = path.join(env.dir, 'work2');
    fs.mkdirSync(path.join(work2, 'inbox'), { recursive: true });
    const model = env.answerer(work2);
    let again;
    try { again = await env.run('record', { workDir: work2 }); } finally { model.stop(); }
    expect(again).toMatchObject({ status: 'completed', replayed: 2, recorded: 2 });
    expect([...model.seen].sort()).toEqual(['3', '4']);
    expect(Replay.loadCassette(env.cassette)).toHaveLength(4);
  });

  it('re-records after a pipeline change: reuses what still matches, asks for the rest, and can drop the stale answers', async () => {
    const env = await recorded();
    const changed = baseSteps(); changed[1][1].prompt = 'Fix this fragment: <p>Body, reworded</p>'; changed[2][0].prompt = 'Verify the new result.';
    env.useSteps(changed);
    const work2 = path.join(env.dir, 'work2');
    fs.mkdirSync(path.join(work2, 'inbox'), { recursive: true });
    const model = env.answerer(work2);
    let again;
    try { again = await env.run('record', { workDir: work2, pruneUnused: true }); } finally { model.stop(); }
    expect(again).toMatchObject({ status: 'completed', replayed: 2, recorded: 2, prunedAnswers: 2, unusedAnswers: 0 });
    const rows = Replay.loadCassette(env.cassette);
    expect(rows.map(row => row.first)).toEqual(['Describe the structure of this page.', 'Audit this HTML: <h1>Title</h1>', 'Fix this fragment: <p>Body, reworded</p>', 'Verify the new result.']);
    const replay = await env.run('replay', { workDir: path.join(env.dir, 'work3') });
    expect(replay).toMatchObject({ status: 'completed', replayed: 4, unusedAnswers: 0, miss: null });
  });

  it('keeps a recording readable after a torn last line', () => {
    const file = path.join(scratch, 'torn.jsonl');
    const row = n => ({ k: sha('k' + n), kt: sha('t' + n), seq: n, kind: 'text', t: 'answer ' + n });
    Replay.appendCassette(file, row(1));
    fs.appendFileSync(file, '{"k":"abc","t":"cut off');
    expect(() => Replay.loadCassette(file)).toThrow(/line 2/);
    fs.writeFileSync(file, JSON.stringify(row(1)));
    Replay.appendCassette(file, row(2));
    expect(Replay.loadCassette(file).map(entry => entry.t)).toEqual(['answer 1', 'answer 2']);
  });
});

describe('replay', () => {
  it('answers every request from the recording and reproduces the outcome', async () => {
    const env = await recorded();
    const work2 = path.join(env.dir, 'work2');
    const again = await env.run('replay', { workDir: work2 });
    expect(again).toMatchObject({ status: 'completed', replayed: 4, recorded: 0, imageDrift: 0, unusedAnswers: 0, miss: null });
    expect(Replay.compareOutcome(env.first.outcome, again.outcome)).toEqual([]);
    expect(again.outcome).toMatchObject({ verdict: 'ready', modelCalls: 4, outputs: ['accessibleHtml'] });
    expect(fs.readdirSync(path.join(work2, 'outbox'))).toEqual([]);
  });

  it('stops at the first request whose prompt changed, and says which', async () => {
    const env = await recorded();
    const changed = baseSteps(); changed[1][1].prompt = 'Fix this fragment: <p>Body, reworded</p>';
    env.useSteps(changed);
    const work2 = path.join(env.dir, 'work2');
    const again = await env.run('replay', { workDir: work2 });
    expect(again.status).toBe('miss');
    expect(again.miss).toMatchObject({ seq: 3, kind: 'text', how: 'prompt-changed', first: 'Fix this fragment: <p>Body, reworded</p>' });
    expect(again.miss.recordedAtSameStep).toMatchObject({ first: 'Fix this fragment: <p>Body</p>' });
    expect(again.replayed).toBe(2);
    expect(fs.readFileSync(path.join(work2, 'miss-prompt.txt'), 'utf8')).toBe(changed[1][1].prompt);
    expect(fs.existsSync(path.join(work2, 'state', 'stub-cancelled.txt'))).toBe(true);
    expect(Replay.loadCassette(env.cassette)).toHaveLength(4);
  });

  it('tells a changed page image from a changed prompt', async () => {
    const env = await recorded();
    const changed = baseSteps(); changed[0][0].images[1] = b64('page-2-rendered-differently');
    env.useSteps(changed);
    const strict = await env.run('replay', { workDir: path.join(env.dir, 'work2') });
    expect(strict).toMatchObject({ status: 'miss', miss: { seq: 1, how: 'images-changed' } });
    const lenient = await env.run('replay', { workDir: path.join(env.dir, 'work3'), allowImageDrift: true });
    expect(lenient).toMatchObject({ status: 'completed', imageDrift: 1, replayed: 3, miss: null });
    expect(Replay.compareOutcome(env.first.outcome, lenient.outcome)).toEqual([]);
  });

  it('counts recorded answers the pipeline no longer asks for', async () => {
    const env = await recorded();
    env.useSteps(baseSteps().slice(0, 2));
    const again = await env.run('replay', { workDir: path.join(env.dir, 'work2') });
    expect(again).toMatchObject({ status: 'completed', replayed: 3, unusedAnswers: 1 });
    expect(Replay.compareOutcome(env.first.outcome, again.outcome).map(difference => difference.path)).toEqual(expect.arrayContaining(['modelCalls', 'htmlSha256']));
  });
});

describe('outcome comparison', () => {
  const result = {
    verdict: { level: 'review' }, verdictReasons: [{ code: 'coverage' }, 'b-reason'], beforeScore: 40, afterScore: 90, deliveryStatus: 'review-required', reviewRequired: true,
    taggedPdfError: 'content_coverage_requires_review', remainingAxeViolations: 0, remainingEqualAccessFailures: 2,
    contentCoverage: { matched: 371, total: 379, recall: 0.9, reviewRequired: true, sourceSha256: 'x', htmlSha256: 'abc', missing: ['a'] },
    files: { accessibleHtml: 'C:/out/a.html', report: 'C:/out/r.json', taggedPdf: null }, pdfUa: { status: 'not-run', detail: {} }, modelCallsAnswered: 21,
  };
  it('keeps the facts a change should move and drops paths and nested detail', () => {
    expect(Replay.outcomeOf(result)).toEqual({
      verdict: 'review', verdictReasons: ['b-reason', 'coverage'], scores: { beforeScore: 40, afterScore: 90 },
      delivery: { deliveryStatus: 'review-required', reviewRequired: true, taggedPdfError: 'content_coverage_requires_review' },
      remaining: { remainingAxeViolations: 0, remainingEqualAccessFailures: 2 },
      coverage: { matched: 371, total: 379, recall: 0.9, reviewRequired: true }, htmlSha256: 'abc',
      outputs: ['accessibleHtml', 'report'], pdfUa: { status: 'not-run' }, modelCalls: 21,
    });
    expect(JSON.stringify(Replay.outcomeOf(result))).not.toContain('C:/out');
  });
  it('lists each field that moved', () => {
    const before = Replay.outcomeOf(result);
    const after = Replay.outcomeOf(Object.assign({}, result, { afterScore: 95, files: Object.assign({}, result.files, { taggedPdf: 'C:/out/t.pdf' }), taggedPdfError: undefined }));
    expect(Replay.compareOutcome(before, after)).toEqual([
      { path: 'delivery.taggedPdfError', expected: 'content_coverage_requires_review', actual: null },
      { path: 'outputs', expected: ['accessibleHtml', 'report'], actual: ['accessibleHtml', 'report', 'taggedPdf'] },
      { path: 'scores.afterScore', expected: 90, actual: 95 },
    ]);
    expect(Replay.compareOutcome(before, before)).toEqual([]);
  });
});

describe('corpus files', () => {
  it('reports a missing or altered source file and a recording without an expected outcome', async () => {
    const env = await recorded();
    expect(Replay.checkCorpus(env.corpusDir, env.dir)).toEqual([expect.objectContaining({ id: 'letter', answers: 4, recorded: false, problems: [expect.stringContaining('no expected.json')] })]);
    fs.writeFileSync(path.join(env.corpusDir, 'letter', 'expected.json'), JSON.stringify(env.first.outcome));
    expect(Replay.checkCorpus(env.corpusDir, env.dir)[0]).toMatchObject({ recorded: true, problems: [] });
    fs.writeFileSync(path.join(env.dir, 'docs', 'letter.pdf'), '%PDF-1.4 edited');
    expect(Replay.checkCorpus(env.corpusDir, env.dir)[0].problems).toEqual(['source file does not match the manifest sha256']);
    fs.rmSync(path.join(env.dir, 'docs', 'letter.pdf'));
    expect(Replay.checkCorpus(env.corpusDir, env.dir)[0].problems[0]).toContain('source file is missing');
  });
  it('refuses a manifest that points outside the repository or repeats an id', () => {
    const dir = path.join(scratch, 'bad-manifest');
    fs.mkdirSync(dir, { recursive: true });
    const write = documents => fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ schema: 1, documents }));
    const ok = { id: 'letter', source: 'docs/a.pdf', sha256: sha('a') };
    write([Object.assign({}, ok, { source: '../outside.pdf' })]);
    expect(() => Replay.loadManifest(dir)).toThrow(/inside the repository/);
    write([ok, ok]);
    expect(() => Replay.loadManifest(dir)).toThrow(/duplicate/);
    write([Object.assign({}, ok, { sha256: 'short' })]);
    expect(() => Replay.loadManifest(dir)).toThrow(/sha256/);
  });
  it('keeps the real manifest well formed, with every recording parseable', () => {
    const manifest = Replay.loadManifest();
    expect(manifest.documents.length).toBeGreaterThanOrEqual(10);
    for (const doc of manifest.documents) {
      const paths = Replay.docPaths(doc);
      expect(() => Replay.loadCassette(paths.cassette)).not.toThrow();
      // Source PDFs are not stored in git, so only check the ones present on this machine.
      if (fs.existsSync(paths.source)) expect(sha(fs.readFileSync(paths.source))).toBe(doc.sha256);
    }
  });
});
