import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

const source = readFileSync('view_glossary_source.jsx', 'utf8');

describe('Glossary flashcard definition read-aloud controls', () => {
  it('preserves paragraph semantics and uses nested native speech buttons', () => {
    expect(source.match(/<p[^>]*><button type="button"/g)?.length).toBeGreaterThanOrEqual(5);
    expect(source).not.toContain('tabIndex={0} role="button"');
    expect(source.match(/<\/button><\/p>/g)?.length).toBeGreaterThanOrEqual(5);
  });

  it('relies on native keyboard activation instead of duplicate key handlers', () => {
    expect(source.match(/handleGlossarySpeak\(generatedContent\?\.data\[flashcardIndex\], 'definition',[^\n]+ 'fc-front-def'/g)).toHaveLength(1);
    expect(source.match(/handleGlossarySpeak\(generatedContent\?\.data\[flashcardIndex\], 'definition',[^\n]+ 'fc-back-def'/g)).toHaveLength(1);
    // 21b28ef641 / 1f75aef80a: the speak calls pass the card's language directly (spokenDef is the cleaned definition).
    expect(source.split('handleUncachedGlossarySpeak(spokenDef, `fc-back-def-${standardDeckLang}`, standardDeckLang);').length - 1).toBe(1);
    expect(source.match(/handleUncachedGlossarySpeak\(currentFlashcardOrigin\.text, 'fc-back-etym', currentFlashcardOrigin\.language\);/g)).toHaveLength(1);
    expect(source.split("handleUncachedGlossarySpeak(transDef, 'fc-back-def', flashcardLang);").length - 1).toBe(1);
  });

  it('provides contextual names, large targets, and high-contrast focus', () => {
    // 0a7ad5f051: the definition button name is localized through glossaryText.
    expect(source.split("aria-label={glossaryText('glossary.read_definition_aria', '{action}: {term} definition', { action: t('common.click_read_aloud') || 'Click to read aloud', term: generatedContent?.data[flashcardIndex].term || '' })}").length - 1).toBe(2);
    // The language is shown by its display name (glossaryLanguageLabel) since 2026-10-29.
    expect(source).toContain("${glossaryText('common.read_translated_definition', 'Read translated definition')}: ${glossaryLanguageLabel(standardDeckLang)}");
    expect(source).toContain("${glossaryText('common.read_translated_definition', 'Read translated definition')}: ${glossaryLanguageLabel(flashcardLang)}");
    expect(source.match(/min-h-11 max-w-full inline-flex items-center justify-center/g)?.length)
      .toBeGreaterThanOrEqual(9);
    expect(source).toContain('focus-visible:ring-yellow-300 focus-visible:ring-offset-blue-600');
    expect(source).toContain('focus-visible:ring-yellow-300 focus-visible:ring-offset-indigo-700');
  });

  it('keeps root and deployed generated modules synchronized', () => {
    expect(readFileSync('desktop/web-app/public/view_glossary_module.js', 'utf8'))
      .toBe(readFileSync('view_glossary_module.js', 'utf8'));
  });
});
