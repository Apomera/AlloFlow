import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

const DeskCards = require(path.join(ROOT, 'packets_literacy_desk_cards.js'));
const SoundWall = require(path.join(ROOT, 'packets_sound_wall_card.js'));
const HeartWords = require(path.join(ROOT, 'packets_heart_words_en.js'));
const Zip = require(path.join(ROOT, 'packets_zip.js'));
const MyProgress = require(path.join(ROOT, 'packets-my-progress.js'));

describe('Literacy Enhancements Waves 31-35 (2026-12-26)', () => {
  it('Wave 31: Printable Frayer Academic Vocabulary Study Cards enforce script-src none CSP and wire into Vocabulary Maker', () => {
    const res = DeskCards.buildFrayerVocabCardsHtml({
      title: 'Ecosystems Vocabulary Frayer Cards',
      rows: [
        { word: 'adapt', def: 'change to fit an environment', parts: 'ad- + apt', example: 'Arctic foxes adapt by growing thick white fur.' },
        { word: 'habitat', def: 'the natural home of a living thing', parts: 'habit + -at', example: 'Wetlands provide a vital habitat for frogs.' }
      ]
    });
    expect(res.cardCount).toBe(2);
    expect(res.html).toContain("script-src 'none'");
    expect(res.html).toContain("connect-src 'none'");
    expect(res.html).not.toContain('<script');
    expect(res.html).toContain('1. Student-Friendly Meaning');
    expect(res.html).toContain('2. Word Parts / Cognate');
    expect(res.html).toContain('3. Real-Life Example');
    expect(res.html).toContain('4. Non-Example &amp; Own Sentence');
    expect(res.html).toContain('Arctic foxes adapt');

    expect(read('packets-vocab.html')).toContain('id="btn-vocab-frayer-cards"');
    expect(read('packets-vocab.js')).toContain("loadScript('packets_literacy_desk_cards.js')");
  });

  it('Wave 32: Complete K-12 Printable Literacy Desk Kit ZIP bundles all 5 print-ready student HTML tools + Teacher Guide and wires into Starter Packs', () => {
    const kit = DeskCards.buildCompleteLiteracyDeskKitZip({
      zipApi: Zip,
      soundWallCard: SoundWall,
      heartWords: HeartWords,
      font: 'atkinson'
    });
    expect(kit.fileName).toBe('alloflow-k12-printable-literacy-desk-kit.zip');
    expect(kit.files).toEqual(expect.arrayContaining([
      '01-K2-Sound-Wall-and-Heart-Words-Desk-Card.html',
      '02-G2-12-Syllable-Types-and-Morphemes-Desk-Card.html',
      '03-G2-12-Academic-Writing-Transitions-and-Revision-Desk-Card.html',
      '04-K12-Fluency-and-Prosody-Reading-Bookmarks-3up.html',
      '05-Academic-Vocabulary-Frayer-Cards-Template.html',
      'README-Classroom-Print-Guide.txt'
    ]));
    expect(kit.bytes).toBeGreaterThan(20000);

    expect(read('packets-packs.html')).toContain('id="btn-packs-literacy-desk-kit"');
    expect(read('packets-packs.js')).toContain("'packets_sound_wall_card.js'");
    expect(read('packets-packs.js')).toContain("'packets_literacy_desk_cards.js'");
    expect(read('packets-packs.js')).toContain('buildCompleteLiteracyDeskKitZip');
  });

  it('Wave 33: My Reading Progress adds Elementary (2-5) Track picker and printable Reading & Writing Showcase HTML export', () => {
    const html = MyProgress.buildWrittenPortfolioHtml({
      learner: 'BlueFox',
      sessionCount: 4,
      writtenPortfolio: [
        { title: 'Opinion Paragraph (OREO)', date: '2026-12-26', wordCount: 42, scaffold: 'Level 2', text: 'In my opinion, school gardens help students learn science.' },
        { title: 'Vocabulary Own It', date: '2026-12-26', wordCount: 15, scaffold: '', text: 'Camels adapt to the desert by storing energy.' }
      ]
    });
    expect(html).toContain("script-src 'none'");
    expect(html).toContain("connect-src 'none'");
    expect(html).not.toContain('<script');
    expect(html).toContain('My Reading &amp; Writing Showcase');
    expect(html).toContain('BlueFox');
    expect(html).toContain('Opinion Paragraph (OREO)');
    expect(html).toContain('Camels adapt to the desert');

    const mpHtml = read('packets-my-progress.html');
    const mpJs = read('packets-my-progress.js');
    expect(mpHtml).toContain('data-band-pick="elem"');
    expect(mpHtml).toContain('id="download-writing-portfolio"');
    expect(mpJs).toContain("packets-packs.html#path=path_25_reading");
    expect(mpJs).toContain('buildWrittenPortfolioHtml');
  });

  it('Wave 34: Vocabulary Maker exposes 1-click Multilingual Family Vocabulary Slip with deep_vocab home tip', () => {
    expect(read('packets-vocab.html')).toContain('id="btn-vocab-family-slip"');
    const vJs = read('packets-vocab.js');
    expect(vJs).toContain("loadScript('packets_family_note.js')");
    expect(vJs).toContain("literacySkill: 'deep_vocab'");
  });

  it('Wave 35: Research & Evidence page documents Waves 1-34 literacy capabilities cleanly without tripping AI wording rules', () => {
    const resHtml = read('packets-research.html');
    expect(resHtml).toContain('Elkonin Sound-Box Dictation');
    expect(resHtml).toContain('Decodable Mini-Book Reader');
    expect(resHtml).toContain('Bilingual Academic Cognate Detective');
    expect(resHtml).toContain('Grammar-to-Writing Transfer');
    expect(resHtml).toContain('Sound-Wall &amp; Heart-Word desk cards');
    expect(resHtml).not.toContain('zero-AI');
  });
});
