// 2026-11-10: a student picks a codename once, is not asked for a "name" again
// at submit, and gets a receipt that stays on screen. Also: the privacy line in
// the header speaks to students in their own words, and join errors drop the
// backend names.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { presentCopies } from './helpers/build_mirrors.js';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const ROOT = resolve(__dirname, '..');
const read = (p) => readFileSync(resolve(ROOT, p), 'utf8');
const MIRRORS = presentCopies(['', 'desktop/web-app/public/', 'desktop/app-build/', 'desktop/web-app/build/']);

describe('submit dialog', () => {
  const src = read('student_interaction_source.jsx');
  const start = indexOfOrThrow(src, 'const StudentSubmitModal = React.memo(');
  const modal = src.slice(start, indexOfOrThrow(src, 'const DraftFeedbackInterface', { from: start }));

  it('sends as the codename already chosen and only shows the pickers on request', () => {
    expect(modal).toContain('const hasKnownName = !!(knownName.adj && knownName.animal);');
    expect(modal).toContain('const pickingName = !hasKnownName || changingName;');
    expect(modal).toContain('{pickingName && (');
    expect(modal).toContain('data-submit-change-codename=""');
    expect(modal).toContain("say('modals.submit_sending_as', 'Sending as')");
  });

  it('no longer asks for a "Student Name" in English', () => {
    expect(modal).not.toContain("{t('modals.student_name_label')}</label>");
    expect(modal).toContain("oldNameLabel !== 'Student Name / Nickname' ? oldNameLabel : 'Pick a codename'");
  });

  it('keeps a receipt open instead of closing on success', () => {
    expect(modal).not.toContain('if (succeeded) onClose();');
    expect(modal).toMatch(/if\s*\(succeeded(?:\s*&&\s*mountedRef\.current)?\)\s*\{?\s*setReceipt\(\{\s*delivery:/);
    expect(modal).toContain('data-submit-receipt={receipt.delivery}');
    expect(modal).toContain('data-submit-receipt-done=""');
  });

  it('says plainly when the teacher does not have the work yet', () => {
    expect(modal).toContain("'Sent to your teacher'");
    expect(modal).toContain("'Not sent yet'");
    expect(modal).toContain('Your teacher does not have it yet');
  });

  it('cannot submit a second time from the receipt, by click or by voice', () => {
    expect(modal).toMatch(/if\s*\(!selectedAdj \|\| !selectedAnimal \|\| (?:submitInFlightRef\.current \|\| )?submitting \|\| receipt\) return false;/);
    expect(modal).toContain('canSubmit: !!(selectedAdj && selectedAnimal && !submitting && !receipt),');
  });

  it('clears the receipt each time the dialog opens, on isOpen alone', () => {
    expect(modal).toMatch(/useEffect\(\(\) => \{\s*if \(isOpen\) \{\s*setChangingName\(false\);\s*setReceipt\(null\);(?:\s*setSubmitError\(''\);)?\s*\}\s*\},\s*\[isOpen\]\);/);
  });
});

describe('codename dialog', () => {
  const src = read('ui_modals_source.jsx');
  it('describes what is on screen and starts with a plain verb', () => {
    expect(src).toContain("'Choose two words to make your codename.'");
    expect(src).toContain("entryFresh('entry.start_plain', 'entry.start', 'Start New Adventure', 'Start')");
    expect(src).toContain("'Your codename'");
  });
  // 2026-11-29: ui_strings held the OLD KEY NAMES as the values of the two new keys, so
  // every student saw "modals.student_entry_sub" and a button labelled "entry.start".
  const body = src.slice(indexOfOrThrow(src, 'const entryFresh = ('), indexOfOrThrow(src, 'if (!isOpen) return null;', { from: indexOfOrThrow(src, 'const entryFresh = (') }));
  const makeFresh = (table) => new Function('t', body + '\nreturn entryFresh;')((k) => (k in table ? table[k] : undefined));
  const ARGS = ['entry.start_plain', 'entry.start', 'Start New Adventure', 'Start'];
  it('English shows the new wording', () => {
    expect(makeFresh({ 'entry.start_plain': 'Start', 'entry.start': 'Start New Adventure' })(...ARGS)).toBe('Start');
    expect(makeFresh({})(...ARGS)).toBe('Start');
  });
  it('a pack without the new key keeps its translation of the old wording', () => {
    // t() falls back to the English ui_strings value when the pack lacks the key.
    expect(makeFresh({ 'entry.start_plain': 'Start', 'entry.start': 'Comenzar Aventura Nueva' })(...ARGS)).toBe('Comenzar Aventura Nueva');
  });
  it('a pack that translated the new key shows that', () => {
    expect(makeFresh({ 'entry.start_plain': 'Empezar', 'entry.start': 'Comenzar Aventura Nueva' })(...ARGS)).toBe('Empezar');
  });
  it('never shows a key name', () => {
    expect(makeFresh({ 'entry.start_plain': 'entry.start', 'entry.start': 'Start New Adventure' })(...ARGS)).toBe('Start');
    expect(makeFresh({ 'entry.start_plain': 'entry.start', 'entry.start': 'Bilow Halgan Cusub' })(...ARGS)).toBe('Bilow Halgan Cusub');
  });
  it('registers real English for both new keys, the same in the file the app boots from', () => {
    for (const f of ['ui_strings.js', 'ui_strings_core.js']) {
      const strings = JSON.parse(read(f));
      expect(strings.modals.student_entry_pick, f).toBe('Choose two words to make your codename.');
      expect(strings.entry.start_plain, f).toBe('Start');
    }
  }, 60000);
  it('no ui_strings value is the name of another key', () => {
    const strings = JSON.parse(read('ui_strings.js'));
    const at = (p) => p.split('.').reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), strings);
    const bad = [];
    const walk = (o, prefix) => {
      for (const [k, v] of Object.entries(o)) {
        const full = prefix ? prefix + '.' + k : k;
        if (v && typeof v === 'object') walk(v, full);
        else if (typeof v === 'string' && /^[a-z_0-9]+(\.[a-z_0-9]+)+$/.test(v) && at(v) !== undefined) bad.push(full + ' = ' + v);
      }
    };
    walk(strings, '');
    expect(bad).toEqual([]);
  }, 60000);
  it('no language pack holds a key name for either key', () => {
    const { readdirSync } = require('node:fs');
    const bad = [];
    for (const f of readdirSync(resolve(ROOT, 'lang')).filter((n) => n.endsWith('.js'))) {
      const text = read('lang/' + f);
      if (/"student_entry_pick":\s*"modals\.|"start_plain":\s*"entry\./.test(text)) bad.push(f);
    }
    expect(bad).toEqual([]);
  }, 120000);
});

describe('header', () => {
  const src = read('view_header_source.jsx');
  it('gives students their own privacy reminder and keeps the teacher one', () => {
    expect(src).toContain("Don't type your real name or other personal information.");
    expect(src).toContain("(!isTeacherMode && !isParentMode && !isIndependentMode)");
    expect(src).toContain("t('header.pii_warning_plain')");
  });
  it('shows the codename beside the session button on wider screens', () => {
    expect(src).toContain('data-live-status-codename=""');
  });
});

describe('join errors a student can act on', () => {
  for (const f of ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx']) {
    it(f + ' has no backend names in the student join messages', () => {
      const src = read(f);
      expect(src).not.toContain('The class Firebase project refused this student device');
      expect(src).not.toContain('Anonymous student sign-in is turned off on the class Firebase project');
      expect(src).toContain('Tell your teacher: the class setup is blocking student devices.');
      expect(src).toContain('Tell your teacher: student sign-in is turned off in the class setup.');
    }, 60000);
  }
});

describe('built modules', () => {
  for (const [name, needle] of [
    ['student_interaction_module.js', 'data-submit-receipt-done'],
    ['ui_modals_module.js', 'Choose two words to make your codename.'],
    ['view_header_module.js', 'data-live-status-codename'],
  ]) {
    it(name + ' carries the change in all four copies', () => {
      const first = read(name);
      expect(first).toContain(needle);
      for (const dir of MIRRORS) expect(read(dir + name) === first, dir + name).toBe(true);
    }, 60000);
  }
});
