import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(import.meta.dirname, '..');
const readJson = rel => JSON.parse(readFileSync(resolve(root, rel), 'utf8'));
const readRaw = rel => readFileSync(resolve(root, rel), 'utf8');

const uiI18n = readJson('dev-tools/pae-study/ui_i18n.json');
const diagnosticTvm = readJson('dev-tools/pae-study/diagnostic_and_tvm.json');

const waitlistPath = 'dev-tools/pae-study/waitlist_welcome_12lang.json';
const casasPath = 'dev-tools/pae-study/casas_steps_goals_practice.json';
const hisetPath = 'dev-tools/pae-study/hiset_workforce_tools.json';

const waitlistRaw = readRaw(waitlistPath);
const casasRaw = readRaw(casasPath);
const hisetRaw = readRaw(hisetPath);

const waitlist = JSON.parse(waitlistRaw);
const casas = JSON.parse(casasRaw);
const hiset = JSON.parse(hisetRaw);

const EXPECTED_LANGS = ['en', 'fr', 'pt', 'es', 'ar', 'so', 'sw', 'ht', 'vi', 'zh', 'ln', 'rw', 'km', 'rn', 'ps', 'fa'];
const URL_PATTERN = /https?:\/\/|www\./i;
const SENSITIVE_PATTERNS = [/allo-518703/i, /gserviceaccount\.com/i, /BEGIN PRIVATE KEY/i, /C:\\Users\\/i];

describe('PAE v4 Data Banks — Schema, Content Integrity, Safety & Parity', () => {
  it('has zero external URLs and zero sensitive strings across all 3 data banks', () => {
    for (const [label, raw] of [
      ['waitlist_welcome_12lang.json', waitlistRaw],
      ['casas_steps_goals_practice.json', casasRaw],
      ['hiset_workforce_tools.json', hisetRaw],
    ]) {
      expect(URL_PATTERN.test(raw), `${label} must contain 0 external URLs`).toBe(false);
      for (const pat of SENSITIVE_PATTERNS) {
        expect(pat.test(raw), `${label} must not match ${pat}`).toBe(false);
      }
    }
  });

  it('validates waitlist_welcome_12lang.json across all 12 PAE languages including Arabic RTL and {URL} SMS template', () => {
    expect(waitlist.defaultLang).toBe('en');
    expect(waitlist.order).toEqual(EXPECTED_LANGS);
    expect(waitlist.order).toEqual(uiI18n.order);
    expect(Object.keys(waitlist.languages).sort()).toEqual([...EXPECTED_LANGS].sort());
    expect(waitlist.honestTranslationNote.length).toBeGreaterThan(30);
    expect(waitlist.intakeAddress).toContain('14 Locust St');

    expect(waitlist.languages.en.subtitle).toMatch(/optional.*no effect.*waitlist/i);
    expect(waitlist.languages.en.intakeReturnNote).toMatch(/Room 2.*share .*only if you want/i);
    const seenTitles = new Set();
    for (const code of EXPECTED_LANGS) {
      const entry = waitlist.languages[code];
      const uiLang = uiI18n.languages[code];
      expect(entry.code).toBe(code);
      expect(entry.nativeName).toBe(uiLang.nativeName);
      expect(entry.dir).toBe(['ar', 'ps', 'fa'].includes(code) ? 'rtl' : 'ltr');
      expect(entry.dir).toBe(uiLang.dir);

      expect(typeof entry.title).toBe('string');
      expect(entry.title.trim().length).toBeGreaterThan(10);
      expect(seenTitles.has(entry.title)).toBe(false);
      seenTitles.add(entry.title);

      expect(typeof entry.subtitle).toBe('string');
      expect(entry.subtitle.trim().length).toBeGreaterThan(10);

      expect(Array.isArray(entry.steps)).toBe(true);
      expect(entry.steps).toHaveLength(3);
      expect(new Set(entry.steps.map(s => s.trim())).size).toBe(3);
      for (const step of entry.steps) {
        expect(step.trim().length).toBeGreaterThan(15);
      }

      expect(typeof entry.trackerTitle).toBe('string');
      expect(entry.trackerTitle.trim().length).toBeGreaterThan(8);

      expect(Array.isArray(entry.weekLabels)).toBe(true);
      expect(entry.weekLabels).toHaveLength(4);
      expect(new Set(entry.weekLabels.map(w => w.trim())).size).toBe(4);

      expect(typeof entry.intakeReturnNote).toBe('string');
      expect(entry.intakeReturnNote).toContain('14 Locust St');

      expect(typeof entry.smsShareTemplate).toBe('string');
      expect(entry.smsShareTemplate).toContain('{URL}');
      expect(JSON.stringify(entry)).not.toMatch(/\b(?:TVM|WIOA|MaineSTARS|MSG)\b|#playlist=/i);
      expect(entry.smsShareTemplate.trim().length).toBeGreaterThan(30);

      expect(typeof entry.privacyNote).toBe('string');
      expect(entry.privacyNote.trim().length).toBeGreaterThan(10);
    }
  });

  it('validates casas_steps_goals_practice.json (40 items across Form A & B, balanced domains, suggested topics and playlist links)', () => {
    expect(casas.disclaimer).toMatch(/not an official CASAS/i);
    expect(casas.disclaimer).toMatch(/NRS EFL/i);

    const validPlaylistIds = new Set(diagnosticTvm.cohortPlaylists.map(p => p.id));
    expect(casas.eflBands).toHaveLength(6);
    let prevMinPct = -1;
    for (let i = 0; i < casas.eflBands.length; i++) {
      const band = casas.eflBands[i];
      expect(band.efl).toBe(i + 1);
      expect(band.minPct).toBeGreaterThan(prevMinPct);
      prevMinPct = band.minPct;
      expect(band.label.length).toBeGreaterThan(5);
      expect(band).not.toHaveProperty('scaleRangeLabel');
      expect(band.label).not.toMatch(/\b(?:EFL|NRS|CASAS|placement)\b/i);
      expect(validPlaylistIds.has(band.recommendedPlaylistId)).toBe(true);
    }

    const expectedForms = [
      ['formA', 'casas-form-a'],
      ['formB', 'casas-form-b'],
    ];
    const allCasasIds = new Set();
    let totalItems = 0;

    for (const [key, expectedId] of expectedForms) {
      const form = casas.forms[key];
      expect(form.id).toBe(expectedId);
      expect(form.timeLimitMin).toBe(25);
      expect(form.items).toHaveLength(20);

      const domainCounts = {
        steps_reading: 0,
        steps_listening_scenario: 0,
        goals_applied_math: 0,
      };

      for (const item of form.items) {
        totalItems += 1;
        expect(typeof item.id).toBe('string');
        expect(allCasasIds.has(item.id), `Duplicate CASAS id: ${item.id}`).toBe(false);
        allCasasIds.add(item.id);

        expect(Object.prototype.hasOwnProperty.call(domainCounts, item.domain)).toBe(true);
        domainCounts[item.domain] += 1;

        expect(Number.isInteger(item.eflTarget)).toBe(true);
        expect(item.eflTarget).toBeGreaterThanOrEqual(1);
        expect(item.eflTarget).toBeLessThanOrEqual(6);

        expect(typeof item.stimulusTitle).toBe('string');
        expect(item.stimulusTitle.trim().length).toBeGreaterThan(5);
        expect(Array.isArray(item.stimulusLines)).toBe(true);
        expect(item.stimulusLines.length).toBeGreaterThanOrEqual(2);

        if (item.domain === 'steps_listening_scenario') {
          expect(typeof item.audioText).toBe('string');
          expect(item.audioText.trim().length).toBeGreaterThan(40);
        }

        expect(typeof item.prompt).toBe('string');
        expect(item.prompt.trim().length).toBeGreaterThan(10);

        expect(Array.isArray(item.choices)).toBe(true);
        expect(item.choices).toHaveLength(4);
        const normChoices = item.choices.map(c => String(c).trim());
        expect(normChoices.every(c => c.length > 0)).toBe(true);
        expect(new Set(normChoices).size).toBe(4);

        expect(Number.isInteger(item.answerIndex)).toBe(true);
        expect(item.answerIndex).toBeGreaterThanOrEqual(0);
        expect(item.answerIndex).toBeLessThanOrEqual(3);

        expect(typeof item.rationale).toBe('string');
        expect(item.rationale.trim().length).toBeGreaterThan(15);
      }

      expect(domainCounts).toEqual({
        steps_reading: 8,
        steps_listening_scenario: 4,
        goals_applied_math: 8,
      });
    }

    expect(totalItems).toBe(40);
    expect(allCasasIds.size).toBe(40);
  });

  it('validates hiset_workforce_tools.json (5-section HiSET formula sheet + 20 Maine CNA + 20 Maine CDL timed items)', () => {
    expect(hiset.disclaimer).toMatch(/not official/i);

    const expectedSectionTitles = [
      'Geometry & Area/Volume',
      'Pythagorean & Coordinate Plane',
      'Algebra & Linear/Quadratic',
      'Statistics & Probability',
      'Measurement Conversions',
    ];
    expect(hiset.hisetFormulaSheet.sections).toHaveLength(5);
    expect(hiset.hisetFormulaSheet.sections.map(s => s.title)).toEqual(expectedSectionTitles);
    for (const sec of hiset.hisetFormulaSheet.sections) {
      expect(sec.id.length).toBeGreaterThan(3);
      expect(Array.isArray(sec.formulas)).toBe(true);
      expect(sec.formulas.length).toBeGreaterThanOrEqual(5);
      for (const f of sec.formulas) {
        expect(f.name.trim().length).toBeGreaterThan(2);
        expect(f.formula.trim().length).toBeGreaterThan(4);
        expect(f.note.trim().length).toBeGreaterThan(10);
      }
    }

    const exams = [
      ['maineCna', 'cna-timed-exam', /not an official Maine DHHS CNA/i],
      ['maineCdl', 'cdl-timed-exam', /not an official Maine BMV/i],
    ];
    const credIds = new Set();

    for (const [key, expectedId, disclaimerRe] of exams) {
      const exam = hiset.timedCredentialExams[key];
      expect(exam.id).toBe(expectedId);
      expect(exam.timeLimitMin).toBe(20);
      expect(exam.passingPct).toBe(80);
      expect(exam.disclaimer).toMatch(disclaimerRe);
      expect(exam.items).toHaveLength(20);

      for (const item of exam.items) {
        expect(typeof item.id).toBe('string');
        expect(credIds.has(item.id), `Duplicate credential item id: ${item.id}`).toBe(false);
        credIds.add(item.id);

        expect(typeof item.domain).toBe('string');
        expect(item.domain.trim().length).toBeGreaterThan(3);
        expect(typeof item.prompt).toBe('string');
        expect(item.prompt.trim().length).toBeGreaterThan(15);

        expect(Array.isArray(item.choices)).toBe(true);
        expect(item.choices).toHaveLength(4);
        const normChoices = item.choices.map(c => String(c).trim());
        expect(normChoices.every(c => c.length > 0)).toBe(true);
        expect(new Set(normChoices).size).toBe(4);

        expect(Number.isInteger(item.answerIndex)).toBe(true);
        expect(item.answerIndex).toBeGreaterThanOrEqual(0);
        expect(item.answerIndex).toBeLessThanOrEqual(3);

        expect(typeof item.rationale).toBe('string');
        expect(item.rationale.trim().length).toBeGreaterThan(15);
      }
    }

    expect(credIds.size).toBe(40);

    // Ensure zero ID overlap across all 80 items (CASAS + CNA + CDL)
    const combinedIds = new Set([
      ...casas.forms.formA.items.map(i => i.id),
      ...casas.forms.formB.items.map(i => i.id),
      ...hiset.timedCredentialExams.maineCna.items.map(i => i.id),
      ...hiset.timedCredentialExams.maineCdl.items.map(i => i.id),
    ]);
    expect(combinedIds.size).toBe(80);

    // Ensure balanced answerKey distribution across all 4 20-item exams (no option bias)
    for (const items of [
      casas.forms.formA.items,
      casas.forms.formB.items,
      hiset.timedCredentialExams.maineCna.items,
      hiset.timedCredentialExams.maineCdl.items,
    ]) {
      const counts = [0, 0, 0, 0];
      for (const item of items) counts[item.answerIndex] += 1;
      expect(counts.every(n => n >= 3)).toBe(true);
    }

    // Any sample phone number in all 3 banks must be in the fictional 555-01xx range
    for (const raw of [waitlistRaw, casasRaw, hisetRaw]) {
      const phones = raw.match(/\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}/g) || [];
      for (const phone of phones) {
        expect(phone).toMatch(/555-01\d{2}/);
      }
    }
  });
});
