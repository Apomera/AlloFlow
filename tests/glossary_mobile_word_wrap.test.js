import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(__dirname, '..');

describe('Glossary mobile whole-word wrapping', () => {
  const src = readFileSync(resolve(ROOT, 'view_glossary_source.jsx'), 'utf8');
  const mod = readFileSync(resolve(ROOT, 'view_glossary_module.js'), 'utf8');
  const mirror = readFileSync(resolve(ROOT, 'desktop/web-app/public/view_glossary_module.js'), 'utf8');

  it('uses break-word + normal word-break (never anywhere) on glossary cards and flashcards', () => {
    expect(src).toContain('overflow-wrap:break-word;word-break:normal;hyphens:none;background-color:transparent;');
    expect(src).not.toContain('tbody>tr>td{box-sizing:border-box;display:block;width:100%;min-width:0;max-width:100%;padding:14px 16px;border:0;overflow-wrap:anywhere');
    expect(src).toContain('[data-glossary-word-list] [data-glossary-term-top]{flex-direction:column;align-items:stretch;gap:8px;}');
    expect(src).toContain('[data-glossary-word-list] [data-glossary-term-text]{font-size:clamp(1.0625rem,4.6cqi,1.25rem);overflow-wrap:break-word;word-break:normal;hyphens:none;}');
    expect(src).toContain("overflowWrap: 'break-word', wordBreak: 'normal', hyphens: 'none'");
    expect(src).toContain('[data-flashcard-face] [data-flashcard-speech-btn]{width:100%;max-width:100%;min-width:0;}');
  });

  it('keeps compiled view_glossary_module.js and desktop mirror synchronized', () => {
    expect(mod).toContain('flex-direction:column;align-items:stretch;gap:8px;');
    expect(mirror).toBe(mod);
  });

  it('enforces global full-width prose.max-w-none, Adapted Reading whole-word wrapping, and Lesson Map Golden Thread indicator', () => {
    const appStyles = readFileSync(resolve(ROOT, 'app_styles_source.jsx'), 'utf8');
    const simpSrc = readFileSync(resolve(ROOT, 'view_simplified_source.jsx'), 'utf8');
    const lmSrc = readFileSync(resolve(ROOT, 'view_lesson_map_source.jsx'), 'utf8');
    const anti = readFileSync(resolve(ROOT, 'AlloFlowANTI.txt'), 'utf8');

    expect(appStyles).toContain('.prose.max-w-none { max-width: none !important; width: 100%; }');
    expect(anti).toContain('className="prose prose-sm max-w-none text-slate-700 whitespace-pre-line font-serif leading-relaxed"');
    expect(simpSrc).toContain("var style = { whiteSpace: 'pre-wrap', overflowWrap: 'break-word', wordBreak: 'normal', hyphens: 'none', lineHeight: 'inherit' };");
    expect(simpSrc).toContain('data-adapted-word-help-entry className="space-y-2 break-words text-base leading-relaxed" style={{ overflowWrap: \'break-word\', wordBreak: \'normal\', hyphens: \'none\' }}');
    expect(lmSrc).toContain('data-lesson-map-golden-thread');
    expect(lmSrc).toContain('data-lesson-map-clear-golden-thread');
    const advSrc = readFileSync(resolve(ROOT, 'view_adventure_source.jsx'), 'utf8');
    expect(advSrc).not.toContain('[overflow-wrap:anywhere]');
    expect(advSrc).toContain('[overflow-wrap:break-word] [word-break:normal] [hyphens:none]');
  });
});
