import { describe, expect, it } from 'vitest';
import fs from 'node:fs';

const source = fs.readFileSync('view_faq_source.jsx', 'utf8');

describe('FAQ keyboard and control semantics', () => {
  it('uses named native buttons for question and answer sentence audio plus Play all', () => {
    expect(source.match(/<button type="button" key=\{sIdx\} id=\{`sentence-/g)?.length).toBe(2);
    expect(source.match(/aria-label=\{label\('faq\.read_sentence',\s*'Read sentence: \{sentence\}'\)\.replace\('\{sentence\}',\s*s\)\}/g)?.length).toBe(2);
    expect(source).toContain('data-faq-listen-question');
    expect(source).toContain('data-faq-play-all');
  });

  it('uses a dedicated accordion button instead of a button role containing controls', () => {
    expect(source).toContain('onClick={() => toggleFaq(idx)} aria-expanded={isExpanded}');
    expect(source).toContain('aria-controls={`faq-answer-${idx}`}');
    expect(source).not.toContain('role={!isEditingFaq ? "button" : undefined}');
  });

  it('provides a visible 44 pixel focus target for answer expansion', () => {
    expect(source).toContain('min-w-11 min-h-11 inline-flex items-center justify-center');
    expect(source).toContain('focus:ring-2 focus:ring-cyan-500');
    expect(fs.readFileSync('desktop/web-app/public/view_faq_module.js', 'utf8')).toBe(fs.readFileSync('view_faq_module.js', 'utf8'));
  });

  it('announces FAQ audio loading with a motion-safe busy status', () => {
    expect(source).toContain('var isGeneratingAudio = !!props.isGeneratingAudio;');
    expect(source).toContain('role="status" aria-live="polite" aria-atomic="true" aria-busy={isGeneratingAudio}');
    expect(source).toContain('Loading FAQ audio...');
    expect(source).toContain('animate-spin motion-reduce:animate-none text-cyan-600');
    expect(source).toContain('animate-pulse motion-reduce:animate-none');
    expect(source).toContain('prepState.busy ? `${prepState.done}/${prepState.total');
  });

  it('uses the shared sanitizer and compatibility-aware audio statuses', () => {
    expect(source).toContain("typeof phaseK.toSpokenText === 'function'");
    expect(source).toContain('return phaseK.toSpokenText(sentence);');
    expect(source).toContain("return String(sentence || '').replace(");
    expect(source).toContain("window.__alloInspectReadAloudAudio?.(entry, 'reference'");
    expect(source).toContain('voice: selectedVoice');
    expect(source).toContain('language: effectiveLanguage');
    expect(source).toContain('segment.segmentId === entry.segmentId');
    expect(source).toContain('synthesisRate: audioSpeed');
    expect(source).toContain("'TTS ' + summary.ready + '/' + summary.total");
    expect(source).not.toContain('summary.saved');
    expect(source).not.toContain('hasStoredReadAloudAudio');
  });

  it('styles disabled controls distinctly in Dark/HC and uses RTL-safe logical search padding', () => {
    expect(source).toContain('button:not([data-faq-sentence="true"]):not(:disabled):not([aria-disabled="true"])');
    expect(source).toContain('button:is(:disabled,[aria-disabled="true"]):not([data-faq-sentence="true"])');
    expect(source).toContain("border:2px dashed #94a3b8!important;color:#cbd5e1!important;opacity:1!important");
    expect(source).toContain("insetInlineEnd: '0.125rem'");
  });
});
