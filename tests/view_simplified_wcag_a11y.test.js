import { describe, expect, it } from 'vitest';
import fs from 'node:fs';

const source = fs.readFileSync('view_simplified_source.jsx', 'utf8');
const moduleSource = fs.readFileSync('view_simplified_module.js', 'utf8');
const publicModule = fs.readFileSync('desktop/web-app/public/view_simplified_module.js', 'utf8');

describe('Simplified View WCAG controls', () => {
  it('gives every interactive word a strong keyboard focus indicator', () => {
    expect(source.match(/focus:bg-yellow-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1/g)).toHaveLength(1); // One shared word component serves every reading layout.
  });

  it('uses explicit non-submit types for every native button', () => {
    const buttonCount = source.match(/<button\b/g).length;
    expect(buttonCount).toBeGreaterThan(0);
    expect(source.match(/\btype="button"/g)).toHaveLength(buttonCount);
  });

  it('keeps cloze completion a non-modal live status', () => {
    expect(source).toContain('data-a11y-overlay="nonmodal-status" role="status" aria-live="polite" aria-atomic="true"');
    expect(source).toContain('fixed inset-0 pointer-events-none');
    expect(source).not.toContain('data-a11y-overlay="nonmodal-status" role="dialog"');
    expect(source).not.toContain('data-a11y-overlay="nonmodal-status" aria-modal');
  });
});

describe('Simplified View read-aloud sentence alignment', () => {
  it('derives one normalized, reference-free body for every sentence consumer', () => {
    expect(source).toContain("if (typeof splitReferencesFromBody === 'function') split = splitReferencesFromBody(fullText) || split;");
    expect(source).toContain("return '## ' + inner.trim();");
    expect(source).toContain('var simplifiedDisplayBody = simplifiedContentParts.body;');
    expect(source.includes('var simplifiedReadAloudText = protectedOriginal ? simplifiedDisplayBody : simplifiedDisplayBody.trim();')).toBe(true);
    expect(source).toContain('var simplifiedReferences = resolveSimplifiedReferences(simplifiedDisplayBody, simplifiedContentParts.references, simplifiedInputReferences, adaptedCitationAudit);');
    expect(source).toContain("if (!auditAllowsFallback || !simplifiedBodyHasCitationMarkers(adaptedBody)) return '';");
    expect(source).toContain("if (ownedReferences) return ownedReferences;");
    expect(source).toContain('<SourceReferencesPanel referencesText={simplifiedReferences} />');
    expect(source).not.toContain('_refsInputCount > _refsContentCount');

    // Sentence enumeration is centralized so display, playback, preparation,
    // and Edit Audio cannot independently drift on bilingual/duplicate text.
    expect(source).toContain('var getReadAloudSentenceEntriesForText = function (rawText, sourceLanguage) {');
    expect(source).toContain('var parts = getSideBySideContent(text);');
    // Narration (Save audio, recovery, readiness, Edit Audio) reads one text: the
    // passage itself, plus a preserved original's word-support lines.
    expect(source.includes("? listenPlanFor(simplifiedReadAloudText, checkedSupports.annotations, leveledTextLanguage || 'English').text : simplifiedReadAloudText;"), 'narration text is the passage plus its support lines').toBe(true);
    const entryConsumers =
      source.match(/getReadAloudSentenceEntriesForText\(narrationText\)/g) || [];
    expect(entryConsumers.length).toBeGreaterThanOrEqual(2);

    // 2026-12-14: 15ca477574 speaks activeReadAloudText: the same body, or its source half while translations are
    // hidden (bug_sweep_wave3 #14 pins the same lines). Every 'simplified-main' call must read from it.
    expect(source).toContain('var parts = getSideBySideContent(simplifiedReadAloudText);');
    expect(source).toContain("var activeReadAloudText = effectiveHideTranslations ? parts.source.join('\\n\\n') : simplifiedReadAloudText;");
    // The picture's sentence button is a third entry point. It is available
    // only in ordinary reading, never when cloze terms should be masked.
    expect(source).toMatch(/const ordinaryText = eligible && [^;]+interactionMode === 'read';/);
    expect(source).toContain('const linked = ordinaryText && Array.isArray(companions?.links)');
    expect(source).toContain("speak={i => { stopHelpAudio(); handleSpeak(activeReadAloudText, 'simplified-main', i, true, activeReadAloudLanguage); }}");
    const mainSpeakTexts = [...source.matchAll(/handleSpeak\(([^;]*?), 'simplified-main',/g)].map((call) => call[1]);
    expect(mainSpeakTexts).toEqual([
      'activeReadAloudText',
      'activeReadAloudText',
      "interactionMode === 'cloze' ? maskClozeTerms(activeReadAloudText) : activeReadAloudText",
    ]);
    expect(source).not.toMatch(/handleSpeak\(generatedContent\?\.data,\s*'simplified-main'/);
    expect(source).not.toContain('getReadAloudSentencesForText(generatedContent && generatedContent.data)');
    expect(source).not.toContain('const paragraphs = generatedContent?.data.split(/\\n{2,}/);');
  });

  // Runtime coverage for source/translation offsets, including tables, lives
  // in adapted_reading_enhancements.test.js. The old duplicated renderer
  // variable-name assertions no longer describe the shared renderer.

});

describe('Simplified View reduced motion and generated copies', () => {
  it('adds an immediate reduced-motion fallback to every active animation token', () => {
    expect(source).not.toMatch(/animate-(?:pulse|spin)(?!\s+motion-reduce:animate-none)/);
    expect(source).not.toMatch(/animate-in(?!\s+motion-reduce:animate-none)/);
  });

  it('keeps the generated root and public modules synchronized', () => {
    expect(moduleSource).toContain('data-a11y-overlay');
    expect(moduleSource).toContain('focus-visible:ring-2');
    expect(publicModule).toBe(moduleSource);
  });

  it('provides non-empty accessible fallbacks for audio/UI controls and themes teacher & bilingual cards', () => {
    expect(source).not.toMatch(/var simplifiedAudio(?:Save|Stop|Play|Pause|Loading|Generate|Regenerate|Remove|Missing|Error|Copied)Label\s*=\s*_simplifiedSafeT\([^,]+,\s*'[^']+',\s*''\)/);
    expect(source).not.toContain("_simplifiedSafeT(t, 'header.reading_theme_aria', '')");
    expect(source).toContain("_simplifiedSafeT(t, 'simplified.target_level_label', 'Target Level')");
    expect(source).toContain("_simplifiedSafeT(t, 'common.keep_original', 'Keep Original (Save New Version)')");
    expect(source).toContain('handleToggleIsTeacherToolbarExpanded?.()');
    for (const selector of [
      '[data-role-card] details',
      '[data-teacher-review-summary]',
      '[data-narration-tools]',
      '[data-adapted-word-help-teacher]',
      '[data-adapted-word-help-student-view]',
      '[data-reading-version-switch]',
      '[data-reading-language]',
      '[data-student-preview]>div',
      '[data-student-preview-close]',
      'label,legend,figcaption',
    ]) {
      expect(source).toContain(selector);
    }
  });
});
