// The image-association check protects where an image sits among the SOURCE words. Text a fix adds beside
// an image is not a moved image. Before 2026-11-29 the 12 words on each side had to be identical, so a
// heading placed next to a letterhead image was always refused (first replay recording, an ED policy letter).
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

import { sliceBetween } from './helpers/anchored_slice.js';
const harnessSource = fs.readFileSync('tests/aifix_chunk_gates.test.js', 'utf8');
const make = new Function('fs', 'path',
  sliceBetween(harnessSource, 'const SRC =', 'const DOC =', { file: 'tests/aifix_chunk_gates.test.js' }) + '\nreturn harness;')(fs, path);
const decide = (before, after) => make(s => s).acceptFixedHtmlDetailed(after, before, { mode: 'faithful', strictContent: true });

const figure = '<figure><img src="__ALLOFLOW_DATAURL_FINAL_1__" alt="Agency letterhead with seal"><figcaption>Letterhead banner for the agency office.</figcaption></figure>';
const opening = '<p>Dear Colleagues:</p><p>This letter answers questions about translating program documents for families who read another language.</p>';
const closing = '<p>Districts should keep written records of each translation request and respond to families promptly. </p>'.repeat(8);
const letter = '<!DOCTYPE html><html lang="en"><body><a href="#main-content" class="sr-only">Skip to main content</a><main id="main-content">'
  + figure + opening + closing + '</main></body></html>';
const heading = '<h1>Dear Colleague Letter: Translating Program Documents for Families</h1>';

describe('text added beside an image', () => {
  it('accepts a title heading placed right after a letterhead image', () => {
    const decision = decide(letter, letter.replace('</figure>', '</figure>' + heading));
    expect(decision.reason).not.toBe('image-association-changed');
    expect(decision).toMatchObject({ accepted: true });
  });

  it('accepts a title heading placed right before a letterhead image', () => {
    const decision = decide(letter, letter.replace('<figure>', heading + '<figure>'));
    expect(decision.reason).not.toBe('image-association-changed');
    expect(decision).toMatchObject({ accepted: true });
  });

  it('accepts a harmless repair elsewhere in a page that holds an image', () => {
    expect(decide(letter, letter.replace('<p>Dear Colleagues:</p>', '<p lang="en">Dear Colleagues:</p>'))).toMatchObject({ accepted: true });
  });
});

describe('an image must stay where it was among the source words', () => {
  it('refuses an image moved below the paragraph that followed it', () => {
    const moved = letter.replace(figure, '').replace('<p>Dear Colleagues:</p>', '<p>Dear Colleagues:</p>' + figure);
    expect(decide(letter, moved)).toMatchObject({ accepted: false, reason: 'image-association-changed' });
  });

  it('refuses an image moved to the end of the document', () => {
    const moved = letter.replace(figure, '').replace('</main>', figure + '</main>');
    expect(decide(letter, moved)).toMatchObject({ accepted: false, reason: 'image-association-changed' });
  });

  it('refuses an image moved above the text that preceded it', () => {
    const middle = letter.replace(figure, '').replace('<p>Dear Colleagues:</p>', '<p>Dear Colleagues:</p>' + figure);
    const moved = middle.replace(figure, '').replace('<main id="main-content">', '<main id="main-content">' + figure);
    expect(decide(middle, moved)).toMatchObject({ accepted: false, reason: 'image-association-changed' });
  });

  it('refuses an image moved, even when a heading is added where it used to be', () => {
    const moved = letter.replace(figure, heading).replace('<p>Dear Colleagues:</p>', '<p>Dear Colleagues:</p>' + figure);
    expect(decide(letter, moved)).toMatchObject({ accepted: false, reason: 'image-association-changed' });
  });

  it('refuses a removed image', () => {
    expect(decide(letter, letter.replace(figure, ''))).toMatchObject({ accepted: false });
  });

  it('refuses a long passage inserted between an image and its text', () => {
    const wedge = '<p>' + 'Unrelated extra wording placed here by mistake. '.repeat(8) + '</p>';
    const decision = decide(letter, letter.replace('</figure>', '</figure>' + wedge));
    expect(decision.accepted).toBe(false);
  });

  it('keeps each of two images with its own text', () => {
    const second = '<figure><img src="__ALLOFLOW_DATAURL_FINAL_2__" alt="Signature"><figcaption>Signature of the director.</figcaption></figure>';
    const two = letter.replace('</main>', '<p>Sincerely, the program director.</p>' + second + '</main>');
    expect(decide(two, two.replace('</figure>', '</figure>' + heading))).toMatchObject({ accepted: true });
    const moved = two.replace(second, '').replace('<p>Dear Colleagues:</p>', '<p>Dear Colleagues:</p>' + second);
    expect(decide(two, moved)).toMatchObject({ accepted: false, reason: 'image-association-changed' });
  });
});
