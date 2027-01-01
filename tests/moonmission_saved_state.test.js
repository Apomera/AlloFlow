// Moon Mission — saved state is user data, and every phase must survive it.
//
// The shared hostile-toolData gate only ever mounts phase 0 for this tool (its view
// keys do not include missionPhase), so crashes in the debrief, the quiz and the
// ascent summary were invisible to it: quizIdx of -1 / 1.5 / [] indexed the bank to
// undefined, a non-array lunarSamples hit .map, and a landingResult or entryOutcome
// without its numbers hit .toFixed. Also pins two regressions from the same review:
// Tourist could not be selected (the type-guard allowed only pilot/commander), and
// picking the FIRST quiz option was read back as "unanswered" (`|| -1` on index 0).
import { describe, it, expect, beforeEach } from 'vitest';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const FILE = 'stem_lab/stem_tool_moonmission.js';
const ID = 'moonMission';

function render(state) {
  loadTool(FILE, ID);
  return renderTool(ID, { moonMission: state || {} });
}

beforeEach(() => resetStemLab());

const HOSTILE = [
  { quizIdx: -1, showQuiz: true },
  { quizIdx: 1.5, showQuiz: true },
  { quizIdx: [], showQuiz: true },
  { quizIdx: true, showQuiz: true },
  { lunarSamples: 'rocks' },
  { lunarSamples: { a: 1 } },
  { lunarSamples: [null, 7, 'x'] },
  { decisionLog: 'chose badly' },
  { missionLog: [null, 5, 'x'] },
  { resolvedEvents: 'x' },
  { earnedBadges: 7 },
  { landingResult: {} },
  { landingResult: { crashed: true, vVel: '9' } },
  { entryOutcome: { outcome: 'nominal' } },
  { entryOutcome: 'skip' },
  { entryOutcome: { modelVersion: 1, completed: true, outcome: 'nominal', angle: -6.5, peakG: 6, peakHeatFlux: Infinity } },
  { entryRun: { version: 1, angle: -6.5, time: Infinity, recovery: 'old', recorded: 'yes' } },
  { entryAttempts: ['bad', null, { outcome: 'skip' }], entryAwardedXP: NaN, entryCompletionAwarded: 'true', entryPlaybackRate: '30' },
  { deltaVHunt: { log: 'x' } },
  { deltaVHunt: 3 },
];

describe('Moon Mission saved state', () => {
  it('renders every phase under every malformed value without throwing', () => {
    const failures = [];
    for (let phase = 0; phase <= 10; phase++) {
      for (const bad of HOSTILE) {
        try {
          const html = render(Object.assign({ missionPhase: phase }, bad));
          if (typeof html !== 'string' || html.length < 200) failures.push(`phase ${phase} ${JSON.stringify(bad)}: empty render`);
        } catch (e) {
          failures.push(`phase ${phase} ${JSON.stringify(bad)}: ${String(e && e.message).slice(0, 120)}`);
        }
      }
    }
    expect(failures).toEqual([]);
  });

  it('a malformed record is dropped, a valid one still shows in the debrief', () => {
    const bad = render({ missionPhase: 10, landingResult: {}, entryOutcome: { outcome: 'nominal' } });
    expect(bad).not.toContain('TOUCHDOWN');
    expect(bad).not.toContain('ENTRY IN THE CORRIDOR');
    const good = render({
      missionPhase: 10,
      landingResult: { crashed: false, score: 88, grade: 'A', vVel: 1.2, hVel: 0.8, fuel: 22 },
      entryOutcome: { outcome: 'nominal', angle: -6.5, peakG: 6.5 },
    });
    expect(good).toContain('TOUCHDOWN');
    expect(good).toContain('ENTRY IN THE CORRIDOR');
  });

  it('Tourist is selectable: the stored choice is the one checked', () => {
    for (const mode of ['tourist', 'pilot', 'commander', 'godmode']) {
      const page = document.createElement('div');
      page.innerHTML = render({ missionPhase: 0, difficulty: mode });
      const radios = Array.from(page.querySelectorAll('input[type="radio"][name="mm-difficulty"]'));
      expect(radios.map(radio => radio.value)).toEqual(['tourist', 'pilot', 'commander']);
      const checked = radios.filter(radio => radio.checked);
      const expected = mode === 'godmode' ? 'pilot' : mode;
      expect(checked, mode + ': one difficulty checked').toHaveLength(1);
      expect(checked[0].value).toBe(expected);
      expect(checked[0].labels[0].textContent.trim().toLowerCase()).toBe(expected);
    }
  });

  it('answering with the FIRST option is recorded, not read as unanswered', () => {
    const page = document.createElement('div');
    page.innerHTML = render({ missionPhase: 2, showQuiz: true, quizIdx: 0, quizAnswered: true, quizSelectedAnswer: 0 });
    const answers = Array.from(page.querySelectorAll('[data-mm-quiz] input[type="radio"]'));
    expect(answers.length).toBeGreaterThanOrEqual(2);
    expect(answers.filter(a => a.checked).map(a => a.value)).toEqual(['0']);
    expect(answers.every(a => a.disabled)).toBe(true);
    expect(page.querySelector('[data-mm-quiz-feedback]').textContent.length).toBeGreaterThan(10);
  });

  it('keeps a pending answer editable and ungraded on reload', () => {
    const page = document.createElement('div');
    page.innerHTML = render({ missionPhase: 3, showQuiz: true, quizIdx: 0, quizSelectedAnswer: 0 });
    expect(page.querySelector('[data-mm-quiz] input:checked').value).toBe('0');
    expect(page.querySelector('[data-mm-quiz-check]').disabled).toBe(false);
    expect(page.querySelector('[data-mm-quiz-feedback]')).toBeNull();
    expect(page.querySelector('[data-mm-quiz-next]')).toBeNull();
  });
});
