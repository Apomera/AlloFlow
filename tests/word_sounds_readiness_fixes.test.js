// THE READINESS LIST CAN NOW FIX WHAT IT REPORTS.
//
// Every line on the review panel's "Student-device readiness" list had a fixer
// sitting a few hundred lines away in the host, and the list called none of
// them: it was six lines of text. Each line that has a fixer is now a button
// scoped to the affected words.
//
// Two things this pins beyond the wiring:
//   - The focused phoneme checker was UNREACHABLE from the live panel. The
//     host has always passed onCheckPhonemes (Gemini + eSpeak + dictionary in
//     parallel, with agreement metadata), but this panel never destructured
//     it, so the button whose tooltip says "Re-check phonemes" ran a full word
//     regeneration instead. The panel with the working Check button is the
//     dead setup-module copy.
//   - Outcome is reported only for a fix the teacher pressed, and it reports
//     failures too. Nothing is announced for repairs the generation pipeline
//     made before the teacher arrived.

import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { transformSync } from '@babel/core';
import { sliceBetween } from './helpers/anchored_slice.js';

const read = (p) => readFileSync(resolve(process.cwd(), p), 'utf8');
const SOURCE = read('misc_components_source.jsx');

// Renders the real panel from its canonical JSX inside a host that owns the
// word list, so a fixer can update state the way the Word Sounds host does.
const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const act = React.act || require(resolve('desktop/web-app/node_modules/react-dom/test-utils')).act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let Panel, root, container, host;

beforeAll(() => {
  const source = transformSync(SOURCE, { plugins: ['@babel/plugin-transform-react-jsx'], configFile: false, babelrc: false }).code;
  Panel = new Function('React', `
    const Ban = () => null, CheckCircle2 = Ban, ChevronDown = Ban, ChevronLeft = Ban,
      ImageIcon = Ban, Play = Ban, RefreshCw = Ban, Send = Ban, Sparkles = Ban, Volume2 = Ban;
    ${source}
    return WordSoundsReviewPanel;
  `)(React);
});

afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  container?.remove();
  vi.useRealTimers();
});

async function mountPanel(words, makeProps) {
  vi.useFakeTimers();
  host = {};
  function Host() {
    const [items, setItems] = React.useState(words);
    host.words = items; host.replace = setItems;
    return React.createElement(Panel, { t: () => '', onClose: () => {}, onStartActivity: () => {}, preloadedWords: items, ...makeProps() });
  }
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => root.render(React.createElement(Host)));
}

async function runGap(key) {
  await act(async () => container.querySelector(`[data-review-gap="${key}"] button`).click());
  for (let step = 0; step < 12; step++) await act(async () => vi.advanceTimersByTimeAsync(1));
}

const setWord = (index, patch) => host.replace((prev) => prev.map((w, i) => (i === index ? { ...w, ...patch } : w)));

describe('the live panel reaches the real phoneme checker', () => {
  it('destructures onCheckPhonemes', () => {
    expect(SOURCE, 'the host passes it; the panel has to accept it')
      .toMatch(/^\s{4}onCheckPhonemes,$/m);
  });

  it('the Check button prefers the checker over a full regeneration', () => {
    // cf1747d6d6 split the handler (AI-availability note first); it still prefers the checker.
    expect(SOURCE).toContain('const checkFn = onCheckPhonemes || onRegenerateWord;');
    expect(SOURCE).toContain('checkFn && checkFn(idx);');
  });

  it('the host really does pass it, so the wiring is not aimed at nothing', () => {
    expect(read('word_sounds_module.js')).toMatch(/onCheckPhonemes: handleCheckPhonemes/);
  });

  it('the panel being edited is the one that ships', () => {
    // The setup module carries an older copy and explicitly refuses to
    // register it. Editing that one would build clean and ship nothing.
    expect(SOURCE).toMatch(/window\.AlloModules\.WordSoundsReviewPanel = WordSoundsReviewPanel/);
    expect(read('word_sounds_setup_module.js'))
      .toMatch(/WordSoundsReviewPanel is registered by misc_components_module\.js/);
  });
});

describe('each gap that has a fixer gets a scoped button', () => {
  it('fixes run over affected words in the selected activities only', () => {
    expect(SOURCE).toMatch(/const addGap = \(gap\) => \{/);
    expect(SOURCE).toContain('if (gap.activities && !reviewsActivity(...gap.activities)) return;');
    expect(SOURCE).toMatch(/gaps\.push\(\{ \.\.\.gap, indices, text: gap\.text\(indices\.length\) \}\)/);
  });

  it('routes repairable gaps to their actual fixer and leaves runtime rhyme boards informational', () => {
    expect(SOURCE).toMatch(/batch: onRetryFailedTTS/);
    expect(SOURCE).toMatch(/each: onCheckPhonemes/);
    expect(SOURCE).toMatch(/each: onRegenerateManipulationTask/);
    // Regenerate word now refreshes audio; it cannot fill a missing rhyme.
    // The player builds the rhyme board, so this note offers no false repair.
    const rhyme = sliceBetween(SOURCE, "key: 'rhyme'", "key: 'task'", { label: 'rhyme gap' });
    expect(rhyme).toContain("activities: ['rhyming']");
    expect(rhyme).toMatch(/each: null/);
    expect(rhyme).not.toMatch(/label:|each: onRegenerateWord/);
  });

  it('routes missing Read & Match pictures to the image fixer, one missing choice at a time', async () => {
    // The gap is about the decoding board's CHOICES, so the fixer asks for
    // each missing choice picture. Regenerating the row's own picture (the
    // old call) could never close it. Full repair behaviour is pinned in
    // word_sounds_review_image_repair.test.js.
    // Like the host, a saved fix marks the word edited since preparation.
    const onGenerateImage = vi.fn(async (index, choice) => {
      setWord(index, { _packEdited: true, _decodingAssets: { ...host.words[index]._decodingAssets, [choice]: 'data:image/png;base64,' + choice } });
      return true;
    });
    await mountPanel(
      [{ id: 'cat', word: 'cat', ttsReady: true, image: 'data:image/png;base64,cat', activityItems: { decoding: { choices: ['cat', 'dog'] } } }],
      () => ({ activitySequence: ['decoding'], onGenerateImage }),
    );
    await runGap('images');
    expect(onGenerateImage.mock.calls).toEqual([[0, 'dog', { purpose: 'decoding-choice' }]]);
    expect(container.querySelector('[data-review-gap="images"]')).toBeNull();
    expect(container.textContent).toContain('1 fixed');
  });

  it('offers no button where no fixer exists', () => {
    // Re-packing an edited word is not built. A button that quietly did
    // something else would be worse than none.
    const edited = sliceBetween(SOURCE, "key: 'edited'", "key: 'phonemes'", { label: 'edited gap' });
    expect(edited).toMatch(/each: null/);
    expect(edited).not.toMatch(/label:/);
  });

  it('marks the fixes that need a connection', () => {
    expect(SOURCE).toMatch(/needsNetwork: true/);
  });

  it('runs sequentially, because the host tracks one regeneratingIndex', () => {
    // Parallel would scramble the busy indicator and burst the rate limit
    // this panel already sees 401s from.
    expect(SOURCE).toMatch(/for \(const idx of gap\.indices\)/);
    expect(SOURCE).not.toMatch(/Promise\.all\(gap\.indices/);
  });

  it('disables every fix button while one is running', () => {
    expect(SOURCE).toMatch(/const busy = fixingGap !== null;/);
    // cf1747d6d6 also disables a fix when AI is blocked; busy still disables every fix button.
    expect(SOURCE).toContain('disabled={busy || !runnableFixable.length}');
    expect(SOURCE).toContain('disabled={busy || _gapAiBlocked(g)}');
  });

  it('does not set state after the panel closes mid-fix', () => {
    // A batch of 20 regenerations outlives an impatient teacher.
    expect(SOURCE).toMatch(/if \(unmountedRef\.current\) break;/);
    expect(SOURCE).toMatch(/if \(unmountedRef\.current\) return;/);
    expect(SOURCE).toMatch(/if \(!unmountedRef\.current\) \{/);
  });

  it('serialises on a ref, not on state', () => {
    // A state value read inside an async loop is the value from the render
    // that created the closure, so it cannot serialise anything. This is what
    // stops a second click, or a combined run, overlapping the first.
    expect(SOURCE).toMatch(/const gapBusyRef = React\.useRef\(false\)/);
    expect(SOURCE).toMatch(/if \(!list\.length \|\| gapBusyRef\.current\) return;/);
  });
});

describe('outcome is reported for pressed fixes, and includes failures', () => {
  it('reports what happened, in a live region', () => {
    expect(SOURCE).toMatch(/role="status" aria-live="polite"[\s\S]{0,80}gapFixResult/);
  });

  it('a word that did not change is reported as unchanged', () => {
    expect(SOURCE).toMatch(/if \(unchanged\) parts\.push\(reviewText\('review_fix_unchanged'/);
    expect(SOURCE).toMatch(/Try again, or edit those words by hand/);
  });

  it('one word failing does not abandon the rest of the batch', () => {
    // A thrown error is caught and falls through to the same verification
    // step, so the loop continues and the word is simply counted unchanged.
    const runner = sliceBetween(SOURCE, 'const runOneGapFix', 'const describeGapFix', { label: 'gap fix runner' });
    expect(runner).toMatch(/catch \(e\) \{/);
    expect(runner).not.toMatch(/catch \(e\) \{[\s\S]{0,60}(return|throw)/);
  });

  it('a combined run reports one tally, not the last gap only', () => {
    // runOneGapFix returns its counts instead of writing the outcome line, so
    // running several gaps back to back cannot overwrite its own result at
    // every step.
    expect(SOURCE).toMatch(/return \{ fixed, unchanged, requested, stalled \};/);
    expect(SOURCE).toMatch(/total\.fixed \+= tally\.fixed;/);
    expect(SOURCE).toMatch(/total\.unchanged \+= tally\.unchanged;/);
  });

  it('the built module and its mirror carry the change', () => {
    expect(read('misc_components_module.js'), 'run: node _build_misc_components_module.js')
      .toMatch(/runGapFixes/);
    expect(read('desktop/web-app/public/misc_components_module.js')).toMatch(/runGapFixes/);
  });
});

describe('the outcome survives the gap it closed', () => {
  it('still reports, in the live region, a fix that closed the last open gap', async () => {
    // Without an "edited" line left behind, closing the only gap used to
    // unmount the whole box, result line and live region included.
    const onCheckPhonemes = vi.fn(async (index) => setWord(index, { phonemes: ['sh', 'i', 'p'], _fallbackUsed: false }));
    await mountPanel([{ id: 'ship', word: 'ship', ttsReady: true, phonemes: ['s', 'h', 'i', 'p'], _fallbackUsed: true }],
      () => ({ activitySequence: ['blending'], onCheckPhonemes }));
    const region = () => container.querySelector('[role="status"][aria-live="polite"]');
    await runGap('phonemes');
    expect(container.querySelector('[data-review-gap="phonemes"]')).toBeNull();
    expect(region()?.textContent).toBe('1 fixed.');
  });
});

describe('a fix is verified, not assumed', () => {
  it('re-tests the gap predicate after each word', () => {
    // Every host fixer catches its own errors, toasts, and resolves normally,
    // so "the call returned" says nothing about whether anything changed. The
    // predicate that defined the gap is the only honest signal.
    expect(SOURCE).toMatch(/if \(after && !gap\.test\(after\)\) \{/);
    expect(SOURCE).toMatch(/fixed \+= 1;/);
    expect(SOURCE).toMatch(/unchanged \+= 1;/);
  });

  it('reads the word back through a ref, not the closed-over prop', async () => {
    // The loop's `preloadedWords` is the array from the render that created
    // the closure, so it can never show the result of the fix.
    expect(SOURCE).toMatch(/const latestWordsRef = React\.useRef\(preloadedWords\)/);
    expect(SOURCE).toMatch(/latestWordsRef\.current = preloadedWords;/);
    // Rendered: one checker really fixes its word, the other changes nothing.
    // Only a runner that sees the post-fix words can tell the two apart.
    const onCheckPhonemes = vi.fn(async (index) => {
      if (host.words[index].word === 'ship') setWord(index, { phonemes: ['sh', 'i', 'p'], _fallbackUsed: false, _packEdited: true });
    });
    await mountPanel([
      { id: 'ship', word: 'ship', ttsReady: true, phonemes: ['s', 'h', 'i', 'p'], _fallbackUsed: true },
      { id: 'chat', word: 'chat', ttsReady: true, phonemes: ['c', 'h', 'a', 't'], _fallbackUsed: true },
    ], () => ({ activitySequence: ['blending'], onCheckPhonemes }));
    await runGap('phonemes');
    expect(onCheckPhonemes.mock.calls.map(([index]) => index)).toEqual([0, 1]);
    expect(container.textContent).toContain('1 fixed, 1 unchanged.');
    expect(container.querySelector('[data-review-gap="phonemes"]').textContent).toContain('(1)');
  });

  it('indices and predicate come from the same source', () => {
    expect(SOURCE).toMatch(/\.map\(\(w, i\) => \(gap\.test\(w\) \? i : -1\)\)/);
  });

  it('audio is reported as requested, because the clips arrive later', () => {
    expect(SOURCE).toMatch(/requested = gap\.indices\.length;/);
    expect(SOURCE).toMatch(/review_fix_requested/);
  });
});

describe('the scarce resource is the rate limit, not money', () => {
  it('there is no confirmation step', () => {
    // Calls are environment-provided in Canvas and Kokoro TTS is a free
    // on-device voice, so there is no bill to warn about — and a dialog
    // cannot prevent a rate-limit cooldown anyway.
    expect(SOURCE).not.toMatch(/pendingGapFix/);
    expect(SOURCE).not.toMatch(/spendsAi/);
    expect(SOURCE).not.toMatch(/fix_images_cost/);
  });

  it('gives up after a run of unchanged words rather than hammering', () => {
    expect(SOURCE).toMatch(/const GAP_FIX_GIVE_UP_AFTER = 3;/);
    expect(SOURCE).toMatch(/if \(inARow >= GAP_FIX_GIVE_UP_AFTER\) \{ stalled = true; break; \}/);
  });

  it('one stalled gap stops the whole combined run', () => {
    expect(SOURCE).toMatch(/if \(tally\.stalled\) \{ total\.stalled = true; break; \}/);
  });

  it('reports the observed unchanged streak without inventing a failure cause', () => {
    expect(SOURCE).toMatch(/Stopped early after several words stayed unchanged/);
    expect(SOURCE).toMatch(/Try again later, or edit those words by hand/);
  });

  it('the marker means "needs a connection", not "costs money"', () => {
    expect(SOURCE).toMatch(/fix_needs_connection/);
    // 3886848bbf hid the cloud glyph from screen readers.
    expect(SOURCE).toContain('{g.needsNetwork ? <span aria-hidden="true">☁️ </span> : null}');
  });

  it('a Kokoro setup marks the audio fix as local', () => {
    // Kokoro is on-device, free and rate-limit-free, so retrying audio there
    // touches no network at all.
    expect(SOURCE).toMatch(/const ttsIsLocal = typeof window !== 'undefined' && !!\(window\._kokoroTTS && window\._kokoroTTS\.ready\)/);
    expect(SOURCE).toMatch(/needsNetwork: !ttsIsLocal/);
  });

  it('Fix all appears only when there is more than one thing to fix', () => {
    expect(SOURCE).toMatch(/fixable\.length > 1 && \(/);
    expect(SOURCE).toMatch(/const fixableWords = new Set\(fixable\.flatMap\(\(g\) => g\.indices\)\)\.size;/);
  });
});

describe('an edited word does not keep the old word\'s audio', () => {
  const MODULE = read('word_sounds_module.js');

  it('renaming a word reopens its audio request', () => {
    // Packed audio is keyed by TEXT. Rename "cat" to "cot" and the pack holds
    // a clip for "cat", nothing for "cot", and ttsReady stays true — so the
    // readiness panel called it ready and a student device with AI off played
    // silence.
    expect(MODULE).toMatch(/const _ttsTextChanged = \(before, after\) =>/);
    expect(MODULE).toMatch(/ttsReady: false,\s*\n\s*_ttsFailed: false,\s*\n\s*_audioRequested: false,/);
  });

  it('both write paths get it, not just the persisted one', () => {
    // handleUpdatePreloadedWord has a setWsPreloadedWords branch and a local
    // fallback; an edit through either one can rename a word.
    expect((MODULE.match(/_ttsTextChanged\(prevArray\[index\], newData\)/g) || []).length).toBe(2);
  });

  it('the retry button targets the same set the gap line reports', () => {
    // The old filter missed words whose ttsReady was undefined rather than
    // false, and re-requested words that already had a packed clip, so
    // clicking Retry could not clear the line that offered it.
    expect(MODULE).toMatch(/if \(portableTtsLibrary\[packKey\(w\.targetWord \|\| w\.word \|\| w\.term\)\]\) return false;/);
    expect(MODULE).toMatch(/return !w\.ttsReady \|\| w\._ttsFailed;/);
  });

  it('the mirror matches', () => {
    expect(read('desktop/web-app/public/word_sounds_module.js')).toMatch(/const _ttsTextChanged/);
  });
});
