import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { sliceBetween, indexOfOrThrow } from './helpers/anchored_slice.js';

const root = process.cwd();
const FILE = 'stem_lab/stem_tool_typingpractice.js';
const sourcePath = path.join(root, FILE);
const mirrorPath = path.join(root, 'desktop/web-app/public/stem_lab/stem_tool_typingpractice.js');
const source = fs.readFileSync(sourcePath, 'utf8');

function extractFunction(name) {
  const start = indexOfOrThrow(source, 'function ' + name + '(', { file: FILE, label: name });
  const brace = indexOfOrThrow(source, '{', { file: FILE, from: start, label: name + ' {' });
  let depth = 0;
  let quote = null;
  let escaped = false;
  for (let i = brace; i < source.length; i += 1) {
    const char = source[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (char === '{') depth += 1;
    if (char === '}' && --depth === 0) return source.slice(start, i + 1);
  }
  throw new Error('Unterminated function: ' + name);
}

function between(startMarker, endMarker) {
  return sliceBetween(source, startMarker, endMarker, { file: FILE });
}

const classifyInputType = Function(
  extractFunction('typingPracticeNormalizeText') + '\n' +
  extractFunction('typingPracticeGraphemes') + '\nreturn (' + extractFunction('typingPracticeInputKindFromType') + ')'
)();
const inputContext = Function(
  'return (' + extractFunction('typingPracticeInputContext') + ')'
)();

describe('Typing Practice mobile measurement and runtime integrity', () => {
  it('classifies native insertion types without conflating speech, paste, and IME', () => {
    expect(classifyInputType('insertText')).toBe('text-input');
    expect(classifyInputType('insertReplacementText')).toBe('text-input');
    expect(classifyInputType('insertCompositionText')).toBe('ime');
    expect(classifyInputType('insertFromDictation')).toBe('dictation');
    expect(classifyInputType('insertFromSpeech')).toBe('dictation');
    expect(classifyInputType('insertFromPaste')).toBe('paste');
    expect(classifyInputType('insertFromDrop')).toBe('paste');
    expect(classifyInputType('deleteContentBackward')).toBe(null);
    expect(classifyInputType('')).toBe(null);
  });

  it('preserves one grapheme and distinguishes ambiguous batches from explicit input events', () => {
    expect(classifyInputType('insertText', 'e\u0301')).toBe('text-input');
    expect(classifyInputType('insertText', '🧑‍💻')).toBe('text-input');
    expect(classifyInputType('insertReplacementText', 'word')).toBe('batch');
    expect(classifyInputType('insertText', 'two', 'paste')).toBe('paste');
    expect(classifyInputType('insertText', '日本語', 'ime')).toBe('ime');
    expect(classifyInputType('insertFromSpeech', 'ab', 'ime')).toBe('dictation');
    const context = inputContext({ batch: 1 }, { batch: 4 });
    expect(context.measurementComparable).toBe(false);
    expect(context.measurementExclusionReasons).toEqual(['batch']);
    expect(context.inputGraphemeCounts.batch).toBe(4);
    expect(context.measurementNote).not.toMatch(/paste|dictation|speech/i);
  });

  it('keeps event and grapheme counts distinct for a batched dictation event', () => {
    const context = inputContext(
      { keyboard: 2, dictation: 1 },
      { keyboard: 2, dictation: 14 }
    );

    expect(context.inputMethods).toContain('Dictation or speech input');
    expect(context.inputEventCounts).toMatchObject({ keyboard: 2, dictation: 1 });
    expect(context.inputGraphemeCounts).toMatchObject({ keyboard: 2, dictation: 14 });
    expect(context.measurementComparable).toBe(false);
    expect(context.measurementNote).toMatch(/dictation|speech/i);
    expect(context.measurementNote).toMatch(/counts as practice/i);
  });

  it('records multi-character IME composition without treating language input as assistance', () => {
    const context = inputContext({ ime: 1 }, { ime: 6 });

    expect(context.inputMethods).toEqual(['Language input method (IME)']);
    expect(context.primaryInputMethod).toBe('Language input method (IME)');
    expect(context.inputEventCounts.ime).toBe(1);
    expect(context.inputGraphemeCounts.ime).toBe(6);
    expect(context.measurementComparable).toBe(true);
  });

  it('classifies paste independently and preserves its non-comparable practice policy', () => {
    const context = inputContext({ paste: 1 }, { paste: 9 });

    expect(classifyInputType('insertFromPaste')).toBe('paste');
    expect(context.inputMethods).toEqual(['Pasted text']);
    expect(context.inputEventCounts.paste).toBe(1);
    expect(context.inputGraphemeCounts.paste).toBe(9);
    expect(context.measurementComparable).toBe(false);
    expect(context.measurementNote).toMatch(/pasted text/i);
  });

  it('uses the shared classifier and persists applied-grapheme counts in drills and Battle', () => {
    const classifierUses = source.match(/typingPracticeInputKindFromType\(inputType[,)]/g) || [];
    expect(classifierUses.length).toBeGreaterThanOrEqual(4);
    expect(source).toContain("typingPracticeRememberInput(battlePendingInputKindRef, 'paste')");
    expect(source).toContain('typingPracticeInputKindFromType(inputType, value, battlePendingInputKindRef.current)');
    expect(source).toContain('inputMethodGraphemeCountsRef');
    expect(source).toContain('inputGraphemeCounts');
    expect(source).toContain('result.steps.length');
    expect(source).toMatch(/inputGraphemeCounts\s*:\s*Object\.assign\(\{\},\s*inputMethodGraphemeCountsRef\.current/);
    expect(source).toContain('typingPracticeBuildBattleResult(battleSt');
    expect(source).toContain('typingPracticeInputContext(finalState.inputMethods, finalState.inputGraphemes)');
  });

  it('focuses the drill capture synchronously from Resume and does not reopen it after blur', () => {
    const pauseToggle = between('var togglePause = function() {', '// ── Auto-pause on window or page interruption');
    const resumeBranch = sliceBetween(pauseToggle, 'if (paused) {', '} else {', { file: FILE });
    const focusAt = resumeBranch.indexOf('captureRef.current.focus()');
    const unpauseAt = resumeBranch.indexOf('setPaused(false)');

    expect(focusAt).toBeGreaterThanOrEqual(0);
    expect(unpauseAt).toBeGreaterThanOrEqual(0);
    expect(focusAt).toBeLessThan(unpauseAt);
    expect(resumeBranch).not.toContain('setTimeout');

    const capture = between("id: 'tp-typing-capture'", "id: 'tp-capture-help'");
    const blur = sliceBetween(capture, 'onBlur:', 'style:', { file: FILE });
    expect(blur).not.toContain('setTimeout');
    expect(blur).not.toContain('captureRef.current.focus');
  });

  it('offers a coarse-pointer Show keyboard control after intentional dismissal', () => {
    expect(source).toContain("matchMedia('(pointer: coarse)')");
    expect(source).toContain('captureNeedsTap');
    const cta = between("className: 'tp-touch-keyboard-action'", "'Show keyboard'");
    const start = indexOfOrThrow(source, "className: 'tp-touch-keyboard-action'", { file: FILE });
    expect(source.slice(start - 108, start)).toContain("type: 'button'");
    expect(cta).toContain("'aria-controls': 'tp-typing-capture'");
    expect(cta).toContain("field.setAttribute('inputmode', 'text')");
    expect(cta).toContain('field.focus()');
    expect(cta).not.toContain('setTimeout');
  });

  it('scopes visualViewport work to active play and removes every listener and CSS variable', () => {
    const viewportAt = indexOfOrThrow(source, 'window.visualViewport', { file: FILE });
    expect(viewportAt).toBeGreaterThanOrEqual(0);
    const viewportEffect = source.slice(Math.max(0, viewportAt - 900), viewportAt + 2600);

    expect(viewportEffect).toMatch(/state\.view\s*!==\s*'drill'[\s\S]{0,100}state\.view\s*!==\s*'battle'/);
    expect(viewportEffect).toMatch(/style\.setProperty\('--tp-[^']+'/);
    expect(viewportEffect).toMatch(/addEventListener\('resize',\s*([A-Za-z_$][\w$]*)\)/);
    expect(viewportEffect).toMatch(/removeEventListener\('resize',\s*([A-Za-z_$][\w$]*)\)/);
    expect(viewportEffect).toMatch(/addEventListener\('scroll',\s*([A-Za-z_$][\w$]*)\)/);
    expect(viewportEffect).toMatch(/removeEventListener\('scroll',\s*([A-Za-z_$][\w$]*)\)/);
    expect(viewportEffect).toMatch(/style\.removeProperty\('--tp-[^']+'/);
  });

  it('uses dynamic viewport units, safe-area insets, and a coarse-pointer scrolling background', () => {
    expect(source).toContain('100dvh');
    expect(source).toContain('env(safe-area-inset-top)');
    expect(source).toContain('env(safe-area-inset-bottom)');
    expect(source).toContain('@media (pointer: coarse)');
    expect(source).toMatch(/background-attachment:\s*scroll\s*!important/);
  });

  it('starts the live clock only after input and ticks no more than once per second', () => {
    const liveClock = between('// ── Live clock:', '// ── Menu-level keyboard shortcuts');

    expect(liveClock).toMatch(/!startTime|startTime\s*===\s*null/);
    expect(liveClock).toMatch(/setInterval\([\s\S]*?,\s*1000\)/);
    expect(liveClock).not.toMatch(/setInterval\([\s\S]*?,\s*100\)/);
    expect(liveClock).toMatch(/\[state\.view,\s*drillComplete,\s*paused,\s*startTime\]/);
  });

  it('keeps the deployed desktop mirror byte-identical', () => {
    expect(fs.readFileSync(mirrorPath).equals(fs.readFileSync(sourcePath))).toBe(true);
  }, 15_000);
});
