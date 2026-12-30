import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

describe('2026-12-24 UX & resilience enhancements', () => {
  it('keeps 3-host parity and SRI-verified dual-home Heart Fast TTS script fallback', () => {
    const hostA = read('AlloFlowANTI.txt');
    const hostB = read('desktop/web-app/src/AlloFlowANTI.txt');
    const hostC = read('desktop/web-app/src/App.jsx');
    expect(hostB).toBe(hostA);
    expect(hostC).toBe(hostA);
    expect(hostA).toContain('apomera.github.io/AlloFlow/kokoro_fast_tts_loader.js');
    expect(hostA).toContain("assets['kokoro_fast_tts_loader.js']");
    expect(hostA).toContain('handleSetIsZenModeToTrue={handleSetIsZenModeToTrue}');
    expect(hostA).toContain('data-zen-exit-btn="true"');
  });

  it('keeps content_engine_source pair parity and supports cited-draft auto-expansion + 4 refine chips', () => {
    const ceRoot = read('content_engine_source.jsx');
    const ceDesktop = read('desktop/web-app/src/content_engine_source.jsx');
    expect(ceDesktop).toBe(ceRoot);
    expect(ceRoot).toContain('## Deeper Examples & Context');
    expect(ceRoot).toContain('allGroundingChunks.length');

    const sidebar = read('view_sidebar_panels_source.jsx');
    expect(sidebar).toContain('data-source-length-adjust');
    expect(sidebar).toContain('Simpler reading level');
    expect(sidebar).toContain('Add examples');
    expect(sidebar).toContain('Add headings & bullets');
    expect(sidebar).toContain('Add discussion questions');
  });

  it('exposes 1-click Focus mode in Header (compact + expanded) with Shift+F shortcut', () => {
    const hdr = read('view_header_source.jsx');
    const matches = hdr.match(/data-header-focus-mode-btn="true"/g) || [];
    expect(matches.length).toBeGreaterThanOrEqual(2);
    expect(hdr).toContain('aria-keyshortcuts="Shift+F"');
  });

  it('adds student Quiz keyboard shortcuts, progress bar, and flagged jump control', () => {
    const quiz = read('view_quiz_source.jsx');
    expect(quiz).toContain('onStudentQuizKeyDown');
    expect(quiz).toContain('data-assessment-progress-bar');
    expect(quiz).toContain('data-assessment-flagged-jump');
    expect(quiz).toContain('data-assessment-kbd-hint');
    expect(quiz).toContain('data-quiz-active-question');
  });

  it('adds Science-of-Reading Sound It Out decoding scaffold in Glossary and Simplified Reader', () => {
    const glossary = read('view_glossary_source.jsx');
    expect(glossary).toContain('function glossaryFallbackDecodeParts');
    expect(glossary).toContain('data-glossary-sound-out={entryKey}');
    expect(glossary).toContain('data-glossary-sound-out-strip={entryKey}');
    expect(glossary).toContain('data-glossary-sound-out-blend={entryKey}');

    const simplified = read('view_simplified_source.jsx');
    expect(simplified).toContain('resolveSoundOutChunks');
    expect(simplified).toContain('playSoundOutSequence');
    expect(simplified).toContain('data-simplified-sound-out="phonics"');
    expect(simplified).toContain('data-phonics-syllable-btn={i}');
    expect(simplified).toContain("renderSoundOutStrip('definition'");
  });
});
