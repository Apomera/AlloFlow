// A PACK MUST NOT CLAIM AUDIO IT NO LONGER HAS, AND "LOADING" MUST END.
//
// Aaron's saved project would not open: the player sat on "Loading your
// words… ⏳". The file itself was fine — five words, phonemes on all of them —
// but the inspector found something worse inside it:
//
//   pack words : bun, done, fun, hon, none
//   _ttsAssets : bus, bug, but, run, bin, dog        (six DISTRACTORS)
//   target words with portable audio: 0 / 5
//   every one of them flagged ttsReady: true
//
// Regenerating a word in the review panel deletes its clip from _ttsAssets so
// the fresh one wins, but ttsReady lives on the word's own entry and was left
// alone. The two drifted apart, the pack advertised audio it did not hold, and
// the readiness panel called it complete.
//
// The second half is why it never recovered. startActivity's "no words yet"
// branch set a message and returned, and the only effect that could start the
// player later is gated on firstWordReady — which is set inside
// preloadInitialBatch, which returns early when wordPool is empty. wordPool is
// built from glossaryTerms alone, so a pack-only project (what a saved Word
// Sounds session IS) could never set it. The message was terminal.

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { indexOfOrThrow, sliceBetween } from './helpers/anchored_slice.js';

const read = (p) => readFileSync(resolve(process.cwd(), p), 'utf8');
const MODULE = read('word_sounds_module.js');

/** The real dropPackedClip, executed rather than pattern-matched. */
function loadDropPackedClip() {
  const start = indexOfOrThrow(MODULE, 'const dropPackedClip = (words, packKey) =>');
  const end = indexOfOrThrow(MODULE, '// A word\'s packed audio is keyed by its TEXT');
  expect(start, 'dropPackedClip not found').toBeGreaterThan(0);
  expect(end).toBeGreaterThan(start);
  // eslint-disable-next-line no-new-func
  return new Function(`${MODULE.slice(start, end)}\nreturn dropPackedClip;`)();
}

const pack = () => ([
  {
    targetWord: 'bun',
    ttsReady: true,
    _ttsAssets: { bun: { mime: 'audio/wav', base64: 'AAAA' }, bus: { mime: 'audio/wav', base64: 'BBBB' } },
  },
  { targetWord: 'done', ttsReady: true },
  { targetWord: 'fun', ttsReady: true },
]);

function loadPackAudioUpdate(words, resolveReplacement) {
  const core = new Function(read('word_sounds_core.js') + '\nreturn createWordSoundsCore();')();
  const start = indexOfOrThrow(MODULE, 'const handlePackAudioUpdate = async (mode, keys) =>');
  const end = indexOfOrThrow(MODULE, 'const handleRegenerateWord = async', { from: start });
  expect(start).toBeGreaterThan(0);
  expect(end).toBeGreaterThan(start);
  const saved = { words, writes: 0 };
  const context = {
    WS_CORE: core, isTeacherMode: true, showReviewPanel: true, runtimeAiAllowed: true,
    callTTS: () => {}, preloadedWords: words, selectedVoice: 'af_heart', wordSoundsLanguage: 'en-US', activitySequence: [],
    packRepairRef: { current: { words, epoch: 0, controller: null } }, isMountedRef: { current: true },
    packRepairWordsEqual: (left, right) => left === right,
    wordSoundsPackInventory: core.packAudioInventory,
    resolveWordSoundsReplacement: resolveReplacement,
    setPackRepairState: () => {},
    setPreloadedWords: updater => { saved.words = updater(saved.words); saved.writes += 1; },
    packAudioInvalidatedRef: { current: new Set() }, audioCache: { current: new Map() },
    audioInstances: { current: new Map() }, ttsInflight: { current: new Map() },
  };
  const update = new Function(...Object.keys(context), `${MODULE.slice(start, end)}\nreturn handlePackAudioUpdate;`)(...Object.values(context));
  return { update, saved };
}

describe('dropping a packed clip drops the claim with it', () => {
  const dropPackedClip = loadDropPackedClip();

  it('removes the clip from whichever word carries the asset map', () => {
    const out = dropPackedClip(pack(), 'bun');
    expect(Object.keys(out[0]._ttsAssets)).toEqual(['bus']);
  });

  it('and marks that word as no longer ready', () => {
    // This is the bug. The clip lives on word[0]'s asset map; ttsReady lives on
    // the word's own entry. Updating one without the other is what produced a
    // pack claiming audio for five words it had none for.
    const out = dropPackedClip(pack(), 'bun');
    expect(out[0].ttsReady).toBe(false);
    expect(out[0]._ttsFailed).toBe(false);
    expect(out[0]._audioRequested).toBe(false);
  });

  it('clears the flag even when the clip lives on a different word', () => {
    // The asset map is carried on word[0] by convention, so regenerating
    // "done" deletes from word[0] while the flag to clear is on word[1].
    const out = dropPackedClip(pack(), 'done');
    expect(out[1].ttsReady).toBe(false);
    expect(out[0].ttsReady, 'word[0] was not regenerated and keeps its claim').toBe(true);
  });

  it('leaves untouched words completely alone', () => {
    const before = pack();
    const out = dropPackedClip(before, 'bun');
    expect(out[2]).toBe(before[2]);
  });

  it('is a no-op for a word that is not in the pack', () => {
    const before = pack();
    const out = dropPackedClip(before, 'zebra');
    expect(out[0]).toBe(before[0]);
    expect(out[1]).toBe(before[1]);
  });

  it('survives holes in the array', () => {
    expect(() => dropPackedClip([null, undefined, { targetWord: 'bun' }], 'bun')).not.toThrow();
  });
});

describe('review regeneration replaces saved audio atomically', () => {
  it('word and option regeneration route through the shared replacement operation', () => {
    const word = sliceBetween(MODULE, 'const handleRegenerateWord = async', 'const phonemeCheckStateRef');
    const option = sliceBetween(MODULE, 'const handleRegenerateOption = async', 'const handleRegenerateAll');
    expect(word).toContain("handlePackAudioUpdate('replace', [WS_CORE.packAudioKey(word.targetWord || word.word || word.term)])");
    expect(option).toContain("handlePackAudioUpdate('replace', [WS_CORE.packAudioKey(currentVal)])");
    expect(word + option).not.toContain('dropPackedClip');
  });

  it('persists successful replacements once and keeps previous clips when generation fails', async () => {
    // The local setter aliases the lifted setter; the replacement must use it
    // once, after synthesis, so the live lesson and saved copy stay together.
    expect(MODULE).toMatch(/const setPreloadedWords =[\s\S]{0,180}setWsPreloadedWords/);
    const bytes = Buffer.alloc(68); bytes.write('RIFF'); bytes.write('WAVE', 8);
    const replacement = { mime: 'audio/wav', base64: bytes.toString('base64') };
    const before = pack();
    before[0]._ttsAssets.done = { mime: 'audio/wav', base64: 'OLD-DONE' };
    const originalDone = before[0]._ttsAssets.done, originalBun = before[0]._ttsAssets.bun;
    const partial = loadPackAudioUpdate(before, async text => {
      expect(partial.saved.writes, 'saved clips remain available during generation').toBe(0);
      if (text === 'done') throw new Error('speech unavailable');
      return replacement;
    });
    expect(await partial.update('replace', ['bun', 'done'])).toBe(false);
    expect(partial.saved.writes).toBe(1);
    expect(partial.saved.words[0]._ttsAssets.bun).toBe(replacement);
    expect(partial.saved.words[0]._ttsAssets.done).toBe(originalDone);
    expect(before[0]._ttsAssets.bun).toBe(originalBun);
    expect(partial.saved.words[0].ttsReady).toBe(true);

    const failed = loadPackAudioUpdate(before, async () => { throw new Error('speech unavailable'); });
    expect(await failed.update('replace', ['bun'])).toBe(false);
    expect(failed.saved.writes).toBe(0);
    expect(failed.saved.words).toBe(before);
    expect(failed.saved.words[0]._ttsAssets.bun).toBe(originalBun);
  });

  it('no site deletes from _ttsAssets by hand any more', () => {
    // Exactly one: the deletion inside the helper itself. Two would mean a
    // call site had drifted back to updating the assets without the flag.
    expect((MODULE.match(/delete nextAssets\[packKey\]/g) || []).length).toBe(1);
  });
});

describe('"Loading your words" is no longer a dead end', () => {
  it('startActivity arms a retry instead of giving up', () => {
    // The banner ASSIGNMENT, not the several comments that quote it.
    const idx = indexOfOrThrow(MODULE, 'message: "Loading your words');
    expect(idx).toBeGreaterThan(0);
    expect(MODULE.slice(idx - 600, idx)).toMatch(/waitingForWordsRef\.current = true;/);
  });

  it('the retry effect clears the flag before retrying, so it cannot spin', () => {
    const idx = indexOfOrThrow(MODULE, 'if (!waitingForWordsRef.current) return;');
    expect(idx).toBeGreaterThan(0);
    const effect = MODULE.slice(idx, idx + 900);
    // Clearing first means a retry that also finds nothing simply re-arms.
    expect(effect.indexOf('waitingForWordsRef.current = false;'))
      .toBeLessThan(effect.indexOf('startActivity('));
    expect(effect).toMatch(/if \(!haveWords\) return;/);
  });

  it('a pack-only project can reach firstWordReady', () => {
    // wordPool is glossary-derived, so a saved Word Sounds session has none and
    // preloadInitialBatch returns early. Returning without setting the flag
    // left the auto-start effect permanently disarmed.
    const idx = indexOfOrThrow(MODULE, 'Word pool empty, skipping preload');
    expect(idx).toBeGreaterThan(0);
    const block = MODULE.slice(idx, idx + 700);
    expect(block).toMatch(/preloadedWords && preloadedWords\.length > 0/);
    expect(block).toMatch(/setFirstWordReady\(true\)/);
  });
});

describe('the mirror carries all of it', () => {
  it('matches the root module', () => {
    expect(read('desktop/web-app/public/word_sounds_module.js')).toBe(MODULE);
  });
});
