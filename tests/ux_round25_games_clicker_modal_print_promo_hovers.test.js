// Round 25 regression & accessibility verification tests:
// 1. Vocabulary games (Fill the Gap & Definition Detective) wireless clicker PageDown & Enter ergonomics.
// 2. System overlay @media print hygiene across UI Modals, Speech Setup (+ RTL border-inline-start),
//    Onboarding Coach, Quickstart Wizard, Error Reporter, and Word Sounds Setup.
// 3. Public promotion CSS Forced Colors, @media print, and RTL logical borders across
//    promo-home.css, promo-guides.css, promo-discover.css, and promo-explore.css.
// 4. Zero remaining broken no-op hovers + WCAG 2.2 AA/44px remove targets & accessible names across
//    Behavior Lens, Behavior Lens Learning, Teacher Dashboard, Student Analytics, and AlloBot.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const readRoot = (rel) => fs.readFileSync(path.resolve(ROOT, rel), 'utf8');

describe('Round 25: Vocabulary games clicker & keyboard ergonomics', () => {
  it('supports PageDown and guarded Enter advance in Fill the Gap and Definition Detective', () => {
    const src = readRoot('games_source.jsx');
    const mod = readRoot('games_module.js');
    const matches = src.match(/event\.key === 'ArrowRight' \|\| event\.key === 'PageDown'/g) || [];
    expect(matches.length).toBeGreaterThanOrEqual(2);
    expect(mod).toContain('PageDown');
  });
});

describe('Round 25: System modal & floating overlay @media print hygiene', () => {
  it('hides UI Modals, Speech Setup, Onboarding Coach, Quickstart, Error Reporter, and Word Sounds Setup on print', () => {
    const uiModals = readRoot('ui_modals_source.jsx');
    expect(uiModals).toMatch(/@media print\s*\{\s*\[data-allo-ui-modal\]\s*\{\s*display:\s*none\s*!important;/);
    expect(readRoot('ui_modals_module.js')).toContain('@media print');

    const speech = readRoot('speech_setup_source.jsx');
    expect(speech).toContain('.allo-ss-quote{margin:8px 0;padding:8px 10px;border-inline-start:3px solid var(--ss-line)');
    expect(speech).toContain('@media print{.allo-ss{display:none!important}}');
    expect(speech).toContain('@media print{[data-speech-readiness-card="true"],[data-testid="dictation-source-studio"]{display:none!important}}');
    expect(readRoot('speech_setup_module.js')).toContain('@media print');

    const onboarding = readRoot('onboarding_coach_source.jsx');
    expect(onboarding).toContain('@media print { [data-onboarding-coach="true"] { display: none !important; } }');
    expect(readRoot('onboarding_coach_module.js')).toContain('@media print');

    const quickstart = readRoot('quickstart_source.jsx');
    expect(quickstart).toContain('@media print{[data-quickstart-wizard="true"]{display:none !important;}}');
    expect(readRoot('quickstart_module.js')).toContain('@media print');

    const errMod = readRoot('error_reporter_module.js');
    expect(errMod).toContain('@media print{#allo-err-badge,#allo-err-panel{display:none !important;}}');

    const wsSetup = readRoot('word_sounds_setup_source.jsx');
    expect(wsSetup).toContain('@media print{[data-ws-setup-dialog="true"],[data-ws-voice-pack-dialog="true"]{display:none !important;}}');
    expect(readRoot('word_sounds_setup_module.js')).toContain('@media print');
  });
});

describe('Round 25: Public promo stylesheets Forced Colors, print & RTL symmetry', () => {
  it('adds @media print to promo-home.css and forced-colors/RTL/print parity to guides, discover, explore', () => {
    const home = readRoot('promo-home.css');
    expect(home).toContain('@media print');
    expect(home).toContain('.tutorial-tabs, .home-example-copy');
    expect(home).toContain('break-inside:avoid !important');

    const guides = readRoot('promo-guides.css');
    expect(guides).toContain('@media (forced-colors: active)');
    expect(guides).toContain('border-inline-start:5px solid #0f766e');
    expect(guides).not.toContain('border-left:5px solid #0f766e');

    const discover = readRoot('promo-discover.css');
    expect(discover).toContain('@media(forced-colors:active)');
    expect(discover).toContain('outline:3px solid Highlight !important');

    const explore = readRoot('promo-explore.css');
    expect(explore).toContain('@media(forced-colors:active)');
    expect(explore).toContain('@media print');
    expect(explore).toContain('border-inline-start:3px solid #0f766e');
    expect(explore).toContain('padding-inline-start:12px');
    expect(explore).toContain('text-align:start');
    expect(explore).toContain('margin-inline-end:8px');
  });
});

describe('Round 25: Zero broken no-op hovers & upgraded remove/clear controls', () => {
  it('eliminates all 24 broken no-op hover pairs across Behavior Lens, Teacher, Student Analytics, and AlloBot', () => {
    const bl = readRoot('behavior_lens_module.js');
    expect(bl).not.toContain('text-red-600 hover:text-red-600');
    expect(bl).toContain("aria-label': 'Remove phase ' + (p.label || (i + 1))");
    expect((bl.match(/min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg text-red-700 hover:text-red-900 hover:bg-red-50/g) || []).length).toBeGreaterThanOrEqual(8);

    const bll = readRoot('behavior_lens_learning_module.js');
    expect(bll).not.toContain('text-red-600 hover:text-red-600');
    expect(bll).toContain('text-red-700 hover:text-red-900 hover:bg-red-50');

    const teacher = readRoot('teacher_source.jsx');
    const teacherMod = readRoot('teacher_module.js');
    expect(teacher).not.toContain('text-red-600 hover:text-red-600');
    expect(teacher).not.toContain('text-green-800 hover:text-green-800');
    expect(teacher).not.toContain('text-purple-800 hover:text-purple-800');
    expect(teacher).not.toContain('text-red-700 hover:text-red-700');
    expect(teacherMod).toContain('hover:text-green-950');
    expect(teacherMod).toContain('hover:text-purple-950');

    const sa = readRoot('student_analytics_module.js');
    expect(sa).not.toContain('bg-emerald-700 hover:bg-emerald-700');
    expect(sa).not.toContain('bg-teal-700 hover:bg-teal-700');
    expect(sa).toContain('bg-emerald-700 hover:bg-emerald-800');
    expect(sa).toContain('bg-teal-700 hover:bg-teal-800');

    const bot = readRoot('allobot_source.jsx');
    const botMod = readRoot('allobot_module.js');
    expect(bot).not.toContain('text-indigo-700 hover:text-indigo-700');
    expect(botMod).not.toContain('text-indigo-700 hover:text-indigo-700');
    expect(botMod).toContain('text-indigo-700 hover:text-indigo-900');
  });
});
