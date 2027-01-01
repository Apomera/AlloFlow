import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const source = fs.readFileSync(path.join(root, 'stem_lab/stem_tool_typingpractice.js'), 'utf8');
const mirror = fs.readFileSync(path.join(root, 'desktop/web-app/public/stem_lab/stem_tool_typingpractice.js'), 'utf8');
const host = fs.readFileSync(path.join(root, 'desktop/web-app/public/stem_lab_module.js'), 'utf8');

describe('Typing Practice locale speech and profile controls', () => {
  it('forwards the active passage language for both preview and word-by-word speech', () => {
    expect(source).toContain('ctx.callTTS(targetStr, null, 1.0, { force: true, language: activeTargetLanguage, preferLocalNeural: true, allowLocalNeuralLoad: true })');
    expect(source).toContain('ctx.callTTS(result.lastCompletedWord, null, 1.0, { force: false, word: true, language: activeTargetLanguage, preferLocalNeural: true })');
    expect(source).toContain('activeTargetLanguage, typed');
    // The hub forwards a copy of opts minus `force` (language kept): round 23.
    expect(host).toContain('return callTTS(text, voice, speed, ttsOpts).then(function(url)');
  });

  it('keeps the keyboard layout setting available without the visual keyboard', () => {
    expect(source).not.toContain("(acc.largeKeys || acc.showKeyboard) ? h('div', { style: { padding: '12px 0'");
    expect(source).toContain('tp-keyboard-layout-description');
    expect(source.indexOf("id: 'tp-keyboard-layout-label'")).toBeGreaterThan(source.indexOf("function renderSettingsGroup("));
  });

  it('keeps profile buttons operable and exposes their selected state', () => {
    expect(source).toContain("id: 'tp-keyboard-layout-label'");
    expect(source).toContain("'aria-labelledby': 'tp-keyboard-layout-label'");
    expect(source).toContain("'aria-pressed': active ? 'true' : 'false'");
    expect(source).toContain("upd('keyboardLayout', opt.id)");
    const start = source.indexOf('renderOnScreenKeyboard(nextKeyMeta, palette, state.accommodations.focusKeyboard, state.keyboardLayout, null, {');
    expect(start).toBeGreaterThan(-1);
    const keyboard = source.slice(start, start + 900);
    expect(keyboard).toContain('hand: drill.oneHanded || null');
    expect(keyboard).toContain('fade: fade');
    expect(keyboard).toContain('showHandGuide: state.accommodations.showHandGuide !== false');
    expect(source).toContain('renderErrorHeatmap(agg, maxErr, palette, state.keyboardLayout)');
  });

  it('round-trips the selected keyboard layout in portable profiles', () => {
    expect(source).toContain('}, typingPracticeProfileSettings(state))');
    expect(source).toContain('var updates = typingPracticeProfileSettings(parsed)');
    expect(source).toContain('updates.keyboardLayout = checked(source.keyboardLayout, Object.keys(KEYBOARD_LAYOUTS))');
    expect(source).toContain("throw new Error('Unsupported profile choice.')");
    expect(source).toContain("if (profileId !== restoreRequestRef.current) return;");
    expect(source).not.toContain('updates.studentName = parsed.studentName');
  });

  it('guards full-backup restore against unknown keyboard layouts', () => {
    expect(source).toContain("parsed.state.keyboardLayout !== undefined");
    expect(source).toContain("Backup uses an unknown keyboard layout.");
    expect(source).toContain("var restorePreview =");
    expect(source).toContain(".replace('{layout}', layoutLabel)");
  });

  it('gives battle pressure gauges an explicit spoken value', () => {
    expect(source).toContain("'aria-valuetext': __alloT('stem.typingpractice.a11y_rows_in_stack_vt', '{count} of {limit} rows in stack').replace('{count}', s.length).replace('{limit}', BATTLE_STACK_LIMIT)");
  });

  it('announces countdown and pause status changes to assistive technology', () => {
    expect(source).toContain("'aria-live': 'polite',\n              'aria-atomic': 'true',\n              style: {");
    expect(source).toContain("id: 'tp-drill-paused-status',\n                role: 'note',\n                'aria-live': 'polite',\n                'aria-atomic': 'true'");
  });

  it('keeps the authoritative source and desktop mirror byte-aligned', () => {
    expect(mirror).toBe(source);
  });
});
