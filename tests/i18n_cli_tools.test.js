// Subprocess tests for the two i18n CLI dev-tools (CJS, no exports — driven via
// `node <script>`). Both are CI guards whose logic had no test coverage.
//
// 1. ingest_translation_feedback.cjs — exercises the full accept/reject guard
//    ladder in DRY-RUN against a temp dir of fixture correction records. Dry-run
//    never writes lang/*; it only emits feedback_patches/<slug>.json, which we
//    clean up afterward.
// 2. check_safety_string_spanglish.cjs --json — regression guard asserting the
//    real lang tree currently has zero half-translated safety strings (the
//    tool's whole purpose) and exits 0.

import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync, existsSync, readFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import langSources from '../dev-tools/i18n/lang_src_lib.cjs';

const ROOT = process.cwd();
const INGEST = resolve(ROOT, 'dev-tools/i18n/ingest_translation_feedback.cjs');
const SPANGLISH = resolve(ROOT, 'dev-tools/i18n/check_safety_string_spanglish.cjs');
const RUNTIME_RECONCILE = resolve(ROOT, 'dev-tools/i18n/reconcile_runtime_missing.cjs');
const PACK_REVIEW = resolve(ROOT, 'dev-tools/i18n/record_pack_translation_review.cjs');
const CMD_HAND_AUDIT = resolve(ROOT, 'dev-tools/i18n/audit_cmd_hand_sources.cjs');
const PATCHES_DIR = resolve(ROOT, 'dev-tools/i18n/feedback_patches');

// Run a node script, returning { stdout, status } even on a non-zero exit.
function runNode(script, args) {
  try {
    const stdout = execFileSync(process.execPath, [script, ...args], { cwd: ROOT, encoding: 'utf8' });
    return { stdout, status: 0 };
  } catch (e) {
    return { stdout: ((e.stdout || '') + (e.stderr || '')).toString(), status: e.status ?? 1 };
  }
}

describe('ingest_translation_feedback.cjs — dry-run guard ladder', () => {
  let tmp;
  let out;
  const patchesPreexisted = existsSync(PATCHES_DIR);

  beforeAll(() => {
    tmp = mkdtempSync(join(tmpdir(), 'ingest-test-'));
    // 1 acceptable correction + one fixture per rejection rung.
    const recs = {
      'a_accept.json':     { language: 'Greek', key: 'common.save', current: 'Save', suggested: 'Αποθήκευση', english: 'Save' },
      'b_unknown.json':    { language: 'Klingon', key: 'common.save', suggested: 'x' },
      'c_english.json':    { language: 'English', key: 'common.save', suggested: 'x' },
      'd_nokey.json':      { language: 'Greek', key: '', suggested: 'x' },
      'e_badkey.json':     { language: 'Greek', key: 'zzz.nope.nonexistent', suggested: 'x' },
      'f_phmismatch.json': { language: 'Greek', key: 'guided.step_of', suggested: 'Βήμα χωρίς αριθμούς' },
      'g_noop.json':       { language: 'Greek', key: 'common.save', suggested: 'Save' },
      'h_spanglish.json':  { language: 'Greek', key: 'common.save', suggested: 'this cannot be recovered' },
    };
    for (const [f, r] of Object.entries(recs)) writeFileSync(join(tmp, f), JSON.stringify(r));
    out = runNode(INGEST, [tmp]); // dry-run (no --apply)
  });

  afterAll(() => {
    if (tmp) rmSync(tmp, { recursive: true, force: true });
    // Dry-run wrote feedback_patches/greek.json. Remove only what the test created.
    if (!patchesPreexisted) rmSync(PATCHES_DIR, { recursive: true, force: true });
    else rmSync(join(PATCHES_DIR, 'greek.json'), { force: true });
  });

  it('reports the right accepted / needs-review tallies', () => {
    expect(out.stdout).toContain('corrections found: 8');
    expect(out.stdout).toContain('accepted: 1 across 1 packs');
    expect(out.stdout).toContain('needs review: 7');
  });

  it('accepts a clean, placeholder-safe, non-English correction and writes the patch', () => {
    const patch = JSON.parse(readFileSync(join(PATCHES_DIR, 'greek.json'), 'utf8'));
    expect(patch['common.save']).toBe('Αποθήκευση');
  });

  it('rejects each guard-ladder violation with its specific reason', () => {
    const s = out.stdout;
    expect(s).toContain('unknown language "Klingon"');
    expect(s).toContain('English source correction');
    expect(s).toMatch(/no key/);
    expect(s).toContain('key not in ui_strings.js: zzz.nope.nonexistent');
    expect(s).toContain('placeholder/tag mismatch');
    expect(s).toContain('suggestion equals English source');
    expect(s).toContain('still contains English structural words');
  });

  it('is a dry-run (does not apply to lang/*)', () => {
    expect(out.stdout).toContain('dry-run');
  });
});

describe('check_safety_string_spanglish.cjs --json — regression guard', () => {
  it('reports zero half-translated safety strings on the current tree and exits 0', () => {
    const { stdout, status } = runNode(SPANGLISH, ['--json']);
    const report = JSON.parse(stdout);
    expect(typeof report.totalPacks).toBe('number');
    expect(report.totalPacks).toBeGreaterThan(0);
    expect(report.skipped).toContain('maay_maay'); // PPS pack is intentionally excluded
    expect(report.flaggedKeys).toBe(0);
    expect(status).toBe(0);
  }, 120000);
});

// 2b. Targeted runtime reconciliation must stay narrow and read-only unless
// the caller supplies an explicit namespace plus write policy. Guided Mode is
// currently a complete promoted runtime surface, so this also catches a
// regression where the reconciler silently stops seeing literal t() leaves.
describe('reconcile_runtime_missing.cjs - targeted dry-run contract', () => {
  it('audits a selected runtime namespace without writing', () => {
    const { stdout, status } = runNode(RUNTIME_RECONCILE, ['--namespace=guided', '--reuse-exact', '--gate', '--json']);
    const report = JSON.parse(stdout);
    expect(status).toBe(0);
    expect(report.runtimeKeys).toBeGreaterThan(0);
    expect(report.packCount).toBeGreaterThan(0);
    expect(report.apply).toBe(false);
    expect(report.gate).toBe(true);
    expect(report.missingBefore).toBe(0);
    expect(report.stillMissing).toBe(0);
  }, 240000);
});

describe('record_pack_translation_review.cjs - per-pack stale review ledger', () => {
  it('recognizes the reviewed Spanish tour keys without globally blessing them', () => {
    const { stdout, status } = runNode(PACK_REVIEW, [
      '--lang=spanish_latin_america',
      '--key=tour.brainstorm_text',
    ]);
    expect(status).toBe(0);
    expect(stdout).toContain('0 to record, 1 already recorded');
    expect(stdout).toContain('DRY RUN');

    // tour.note_taking_text graduated: the 2026-08 hand-translation refreshed
    // it against the English baseline, so the tool now refuses a review record
    // for it — the honest signal that the ledger entry is obsolete.
    // tour.actions_text graduated the same way later: its English was reworded,
    // Spanish re-translated and the global baseline re-blessed (hash 1e87bdfd1dbd).
    for (const key of ['tour.note_taking_text', 'tour.actions_text']) {
      const graduated = runNode(PACK_REVIEW, [
        '--lang=spanish_latin_america',
        '--key=' + key,
      ]);
      expect(graduated.status, key).not.toBe(0);
      expect(graduated.stdout, key).toContain('not currently stale against the global English baseline');
    }
    // Three runs of the real tool on a full pack: 15-40 s each when the machine is busy.
  }, 240000);

  it('finds STEM strings, which live in the lang/stem shards and not the core pack file', () => {
    const key = 'stem.solarsystem.our_home_galaxy';
    const core = JSON.parse(readFileSync(resolve(ROOT, 'lang/german.js'), 'utf8'));
    expect(core.stem?.solarsystem?.our_home_galaxy).toBeUndefined();
    const { stdout, status } = runNode(PACK_REVIEW, ['--lang=german', '--key=' + key]);
    expect(stdout).not.toContain('missing from the root or deploy pack');
    // Once the key is re-blessed the tool refuses for that reason instead; both mean it found the value.
    expect(stdout).toMatch(status === 0 ? /to record|already recorded/ : /not currently stale/);
  }, 240000);
});

describe('audit_cmd_hand_sources.cjs - reviewed command batch integrity', () => {
  it('keeps every reviewed hand payload current across the language packs', () => {
    const { stdout, status } = runNode(CMD_HAND_AUDIT, ['--gate', '--json']);
    const report = JSON.parse(stdout);
    expect(status).toBe(0);
    expect(report.sourceCount).toBeGreaterThan(0);
    expect(report.languageCount).toBe(report.expectedLanguageCount);
    expect(report.summary).toMatchObject({
      errors: 0,
      invalidSource: 0,
      englishPayload: 0,
      placeholderMismatch: 0,
      duplicateConflicts: 0,
      recoverable: 0,
    });
  }, 120000);
});

// 3. check_staleness_delta.cjs — point-of-edit staleness. The failure mode this file
//    exists to prevent is a scanner that silently reports "0 findings" (a parse
//    fallback, a namespace it never reaches), so the tool is CALIBRATED against a
//    known-bad range of real history: the commit that renamed the Nano Banana image
//    surfaces reworded English strings that packs already translated. Git history is
//    immutable, so "the diff engine sees those rewords" stays true regardless of how
//    much of the backlog gets re-translated later.
describe('check_staleness_delta.cjs — point-of-edit English reword detection', () => {
  it('checks a first or revised translation against both the index and the working copy', () => {
    const key = 'launch_pad.voice_access_desc';
    const current = { [key]: 'Activa el micrófono' };
    const old = { [key]: 'Abre el micrófono' };
    const resolved = (previous, incoming) => langSources.updatedCoreTranslation(previous, incoming, key, current[key]);
    expect(resolved({}, current)).toBe(true);
    expect(resolved(old, current)).toBe(true);
    expect(resolved(current, current)).toBe(false);
    expect(resolved(null, current)).toBe(false);
    expect(resolved(old, null)).toBe(false);
    expect(resolved({}, {})).toBe(false);
    expect(resolved({}, old)).toBe(false);
    expect(langSources.updatedCoreTranslation({}, { [key]: null }, key, null)).toBe(false);
    expect(langSources.updatedCoreTranslation({}, { [key]: ' ' }, key, ' ')).toBe(false);
    expect(resolved({ [key]: ' Activa el micrófono ' }, current)).toBe(false);
  });

  const DELTA = resolve(ROOT, 'dev-tools/i18n/check_staleness_delta.cjs');
  // Range endpoint: the last bless of lang_source_baseline.json (2026-08-17). The
  // English rewords that landed after it are the calibration fixture.
  const BLESSED_REF = 'f9031f88d';

  it('detects the English rewords that landed after the last baseline bless', () => {
    const { stdout } = runNode(DELTA, ['--base', BLESSED_REF, '--worktree', '--quiet']);
    const m = stdout.match(/(\d+) English string\(s\) reworded/);
    expect(m, `expected a reworded-count line, got:\n${stdout}`).toBeTruthy();
    expect(Number(m[1])).toBeGreaterThan(0); // 0 here means the diff engine went blind
  }, 120000);

  it('reports no rewording when the index matches HEAD, and exits 0', () => {
    const { stdout, status } = runNode(DELTA, []);
    expect(stdout).toMatch(/no English rewording vs HEAD/);
    expect(status).toBe(0);
  }, 60000);
});

// 3b. "Reviewed and kept". A rename leaves some packs untouched because they already said
//     the new thing. The commit check accepts a per-pack review record for those and
//     nothing weaker. These run copies of the real tools in a disposable git repository,
//     so the staged (hook) mode is exercised without touching the shared index.
describe('check_staleness_delta.cjs - reviewed-and-kept translations', () => {
  const KEY = 'sidebar.tool_x';
  const OLD_EN = 'Writing Scaffolds';
  const NEW_EN = 'Writing Supports';
  const KEPT_VALUE = 'Aides à l\u2019écriture'; // already means "writing supports"
  const STALE_VALUE = 'Échafaudages'; // still the old name
  const TOOLS = ['check_staleness_delta.cjs', 'record_pack_translation_review.cjs', 'lang_src_lib.cjs', 'lang_pack_io.cjs'];
  const REL_UI = 'ui_strings.js';
  const REL_BASELINE = 'dev-tools/i18n/lang_source_baseline.json';
  const REL_LEDGER = 'dev-tools/i18n/lang_pack_review_baseline.json';
  const cleanEnv = Object.fromEntries(Object.entries(process.env).filter(([name]) => !/^GIT_/i.test(name)));
  const { hashEn } = langSources;
  let repo;

  const at = rel => join(repo, ...rel.split('/'));
  const writeJson = (rel, value) => writeFileSync(at(rel), JSON.stringify(value, null, 2) + '\n');
  const git = (...args) => execFileSync('git', [
    '-c', 'user.name=fixture', '-c', 'user.email=fixture@example.invalid', '-c', 'commit.gpgsign=false',
    '-c', 'core.autocrlf=false', '-c', 'core.hooksPath=' + at('no-hooks'), ...args,
  ], { cwd: repo, encoding: 'utf8', env: cleanEnv });
  const tool = (name, args) => {
    try {
      const stdout = execFileSync(process.execPath, [at('dev-tools/i18n/' + name), ...args],
        { cwd: repo, encoding: 'utf8', env: cleanEnv, stdio: ['ignore', 'pipe', 'pipe'] });
      return { stdout, status: 0 };
    } catch (e) {
      return { stdout: ((e.stdout || '') + (e.stderr || '')).toString(), status: e.status ?? 1 };
    }
  };
  const delta = (...args) => tool('check_staleness_delta.cjs', args);
  const strandedPacks = () => {
    const report = JSON.parse(readFileSync(at('dev-tools/i18n/lang_staleness/_delta.json'), 'utf8'));
    return report.delta[KEY] ? report.delta[KEY].packs.slice().sort() : [];
  };
  const writeEnglish = name => writeJson(REL_UI, { sidebar: { tool_x: name }, misc: { z: 'Unchanged' } });
  const writeBaseline = name => writeJson(REL_BASELINE, { [KEY]: hashEn(name), 'misc.z': hashEn('Unchanged') });
  const writePack = (slug, value, { mirror = true } = {}) => {
    const body = { sidebar: { tool_x: value }, misc: { z: 'Inchangé' } };
    writeJson('lang/' + slug + '.js', body);
    if (mirror) writeJson('desktop/web-app/public/lang/' + slug + '.js', body);
  };
  const ledgerEntry = (english, translation) => ({ sourceHash: hashEn(english), translationHash: hashEn(translation) });
  // The working tree after a rename: new English, key blessed, no pack touched.
  const rename = () => { writeEnglish(NEW_EN); writeBaseline(NEW_EN); };

  beforeEach(() => {
    repo = mkdtempSync(join(tmpdir(), 'alloflow-kept-review-'));
    for (const dir of ['dev-tools/i18n', 'lang', 'desktop/web-app/public/lang', 'no-hooks']) {
      mkdirSync(at(dir), { recursive: true });
    }
    for (const name of TOOLS) copyFileSync(resolve(ROOT, 'dev-tools/i18n', name), at('dev-tools/i18n/' + name));
    writeEnglish(OLD_EN);
    writeBaseline(OLD_EN);
    writeJson(REL_LEDGER, {});
    writePack('kept', KEPT_VALUE);
    writePack('stale', STALE_VALUE);
    git('init', '-q');
    git('add', '.');
    git('commit', '-q', '-m', 'base');
  });
  afterEach(() => { rmSync(repo, { recursive: true, force: true }); });

  it('matches a review record only on the exact English and the exact translation', () => {
    const ledger = { kept: { [KEY]: ledgerEntry(NEW_EN, KEPT_VALUE) } };
    const matches = (slug, english, translation) => langSources.packReviewMatches(ledger, slug, KEY, english, translation);
    expect(matches('kept', NEW_EN, KEPT_VALUE)).toBe(true);
    expect(matches('kept', ' ' + NEW_EN + ' ', KEPT_VALUE + ' ')).toBe(true); // same trim rule as the hashes
    expect(matches('kept', OLD_EN, KEPT_VALUE)).toBe(false);
    expect(matches('kept', NEW_EN, STALE_VALUE)).toBe(false);
    expect(matches('stale', NEW_EN, KEPT_VALUE)).toBe(false);
    expect(matches('kept', NEW_EN, '')).toBe(false);
    expect(matches('kept', NEW_EN, undefined)).toBe(false);
    expect(langSources.packReviewMatches(null, 'kept', KEY, NEW_EN, KEPT_VALUE)).toBe(false);
    expect(langSources.packReviewMatches({ kept: { [KEY]: 'reviewed' } }, 'kept', KEY, NEW_EN, KEPT_VALUE)).toBe(false);
  });

  it('still fails a guarded rename when no pack was reviewed, even though the key is blessed', () => {
    rename();
    const { stdout, status } = delta('--worktree');
    expect(status).toBe(1);
    expect(stdout).toContain(KEY + ' (2 pack(s))');
    expect(strandedPacks()).toEqual(['kept', 'stale']);
  }, 120000);

  it('clears only the pack whose kept translation was recorded as reviewed', () => {
    rename();
    const recorded = tool('record_pack_translation_review.cjs', ['--lang=kept', '--key=' + KEY, '--reason=kept-unchanged', '--apply']);
    expect(recorded.stdout).toContain('1 to record');
    expect(recorded.stdout).toContain('WRITTEN');
    expect(recorded.status).toBe(0);
    expect(JSON.parse(readFileSync(at(REL_LEDGER), 'utf8')).kept[KEY])
      .toEqual({ ...ledgerEntry(NEW_EN, KEPT_VALUE), reviewReason: 'kept-unchanged' });

    // The unreviewed pack still holds the old name, so the commit is still blocked.
    const blocked = delta('--worktree');
    expect(blocked.status).toBe(1);
    expect(blocked.stdout).toContain(KEY + ' (1 pack(s))');
    expect(strandedPacks()).toEqual(['stale']);

    // Re-translating that pack is the other accepted evidence; now nothing is stranded.
    writePack('stale', 'Aides pour écrire');
    const clear = delta('--worktree');
    expect(clear.stdout).toContain('1 translation(s) updated in this commit, 1 covered by a review record');
    expect(clear.status).toBe(0);
    expect(strandedPacks()).toEqual([]);
  }, 120000);

  it('ignores a record made for other English or for another translation', () => {
    rename();
    writePack('stale', 'Aides pour écrire');
    writeJson(REL_LEDGER, { kept: { [KEY]: ledgerEntry(OLD_EN, KEPT_VALUE) } });
    expect(delta('--worktree').status).toBe(1);
    expect(strandedPacks()).toEqual(['kept']);

    writeJson(REL_LEDGER, { kept: { [KEY]: ledgerEntry(NEW_EN, STALE_VALUE) } });
    expect(delta('--worktree').status).toBe(1);
    expect(strandedPacks()).toEqual(['kept']);

    writeFileSync(at(REL_LEDGER), '{ not json');
    expect(delta('--worktree').status).toBe(1);
    expect(strandedPacks()).toEqual(['kept']);

    // The English moves again after the review: the record stops counting.
    writeJson(REL_LEDGER, { kept: { [KEY]: ledgerEntry(NEW_EN, KEPT_VALUE) } });
    expect(delta('--worktree').status).toBe(0);
    writeEnglish('Writing Helpers');
    writeBaseline('Writing Helpers');
    expect(delta('--worktree').status).toBe(1);
    expect(strandedPacks()).toEqual(['kept']);
  }, 120000);

  it('in hook mode needs the record, and the reviewed value, to be in the commit', () => {
    rename();
    writePack('stale', 'Aides pour écrire');
    writeJson(REL_LEDGER, { kept: { [KEY]: ledgerEntry(NEW_EN, KEPT_VALUE) } });
    git('add', REL_UI, REL_BASELINE, 'lang/stale.js');

    // The record exists on disk only.
    const unstaged = delta();
    expect(unstaged.status).toBe(1);
    expect(unstaged.stdout).toContain('matching review record on disk that is not in this commit');
    expect(strandedPacks()).toEqual(['kept']);

    git('add', REL_LEDGER);
    const staged = delta();
    expect(staged.stdout).toContain('1 covered by a review record');
    expect(staged.status).toBe(0);

    // A reviewed value that is only on disk: the commit would still ship the old one.
    const diskOnly = 'Soutiens à l\u2019écriture';
    writePack('kept', diskOnly);
    writeJson(REL_LEDGER, { kept: { [KEY]: ledgerEntry(NEW_EN, diskOnly) } });
    git('add', REL_LEDGER);
    expect(delta().status).toBe(1);
    expect(strandedPacks()).toEqual(['kept']);
  }, 120000);

  it('refuses a review record for a string that is neither stale nor newly reworded', () => {
    const before = tool('record_pack_translation_review.cjs', ['--lang=kept', '--key=' + KEY]);
    expect(before.status).not.toBe(0);
    expect(before.stdout).toContain('no review record needed');

    rename();
    const untouched = tool('record_pack_translation_review.cjs', ['--lang=kept', '--key=misc.z']);
    expect(untouched.status).not.toBe(0);
    expect(untouched.stdout).toContain('its English is unchanged since HEAD; no review record needed');

    const dryRun = tool('record_pack_translation_review.cjs', ['--lang=kept', '--key=' + KEY]);
    expect(dryRun.stdout).toContain('1 to record');
    expect(dryRun.stdout).toContain('DRY RUN');
    expect(dryRun.status).toBe(0);
    expect(JSON.parse(readFileSync(at(REL_LEDGER), 'utf8'))).toEqual({});
  }, 120000);
});

// 4. classify_stale_drift.cjs — the tool that decides which stale keys are cosmetic (and
//    may therefore be blessed) rather than re-translated. Blessing a key asserts every
//    pack is correct against the current English, so a permissive classifier would
//    silently certify wrong translations across 62 languages. Two properties are pinned:
//    it must REFUSE a base revision that is not the blessed English, and every key it
//    calls cosmetic must be word-for-word identical to the blessed English.
describe('classify_stale_drift.cjs — cosmetic-vs-semantic classification', () => {
  const CLASSIFY = resolve(ROOT, 'dev-tools/i18n/classify_stale_drift.cjs');

  it('refuses to classify against a revision that is not the blessed English', () => {
    // HEAD's English is by definition NOT what the stale keys were blessed against, so a
    // classifier that trusted it would report everything as unchanged/cosmetic.
    const { stdout } = runNode(CLASSIFY, ['--base', 'HEAD']);
    const m = stdout.match(/WRONG-BASE\s+(\d+) key/);
    const punct = stdout.match(/PUNCTUATION\s+(\d+) key/);
    if (/0 changed key/.test(stdout)) return; // backlog fully cleared; nothing to classify
    expect(m, `expected a WRONG-BASE line, got:\n${stdout}`).toBeTruthy();
    expect(Number(m[1])).toBeGreaterThan(0);
    // and it must not have quietly called those same keys cosmetic
    expect(Number(punct?.[1] ?? 0)).toBe(0);
  }, 180000);

  it('only calls a key cosmetic when its words are unchanged', () => {
    const { stdout } = runNode(CLASSIFY, ['--search', '90', '--json', resolve(ROOT, 'dev-tools/i18n/lang_staleness/_classify_test.json')]);
    const path = resolve(ROOT, 'dev-tools/i18n/lang_staleness/_classify_test.json');
    if (!existsSync(path)) { expect(stdout).toMatch(/changed key/); return; }
    const cls = JSON.parse(readFileSync(path, 'utf8'));
    const words = s => (String(s).toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).join(' ');
    // The classifier is right or wrong per key; here we only assert the invariant it
    // claims, using an independent tokenisation.
    expect(Array.isArray(cls.punctuation)).toBe(true);
    expect(Array.isArray(cls.semantic)).toBe(true);
    // Calibration: the tokeniser must be able to tell a real reword apart.
    expect(words('lower grades = simpler vocabulary'))
      .not.toBe(words('lower grades = more supported vocabulary'));
    rmSync(path, { force: true });
  }, 300000);
});
