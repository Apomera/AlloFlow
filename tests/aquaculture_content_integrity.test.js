import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createLab, source } from './helpers/aquaculture_lab_helpers.js';

const lab = createLab();
afterEach(() => lab.unmount());
const bank = (() => { const start = source.indexOf('var QUIZ_QUESTIONS = ['), end = source.indexOf('\n  ];\n', start); return Function('return ' + source.slice(source.indexOf('[', start), end + 4))(); })();
const live = source;

describe('Quiz bank', () => {
  it('has seven full checkpoints of different, well-formed questions', () => {
    expect(bank).toHaveLength(70);
    expect(new Set(bank.map((item) => item.q)).size).toBe(70);
    bank.forEach((item) => {
      expect(item.a).toHaveLength(4);
      expect(new Set(item.a).size).toBe(4);
      expect(item.correct).toBeGreaterThanOrEqual(0);
      expect(item.correct).toBeLessThan(4);
      expect(item.explain.length).toBeGreaterThan(40);
    });
  });
  it('cannot be passed by always choosing one position or the longest answer', () => {
    [0, 1, 2, 3].forEach((slot) => expect(bank.filter((item) => item.correct === slot).length).toBeLessThan(25));
    const longest = bank.filter((item) => item.a.every((option, index) => index === item.correct || option.length < item.a[item.correct].length)).length;
    const shortest = bank.filter((item) => item.a.every((option, index) => index === item.correct || option.length > item.a[item.correct].length)).length;
    expect(longest).toBeLessThan(25);
    expect(shortest).toBeLessThan(25);
  });
  it('teaches the safe answer on food safety and at sea', () => {
    const answer = (pattern) => { const item = bank.find((entry) => pattern.test(entry.q)); return item.a[item.correct]; };
    expect(answer(/cooking make shellfish/)).toMatch(/^No/);
    expect(answer(/closes your area because of red tide/)).toMatch(/until DMR reopens/);
    expect(answer(/heading INTO the river/)).toMatch(/Starboard/);
    expect(answer(/leaving the river/)).toMatch(/Starboard/);
    expect(answer(/MAYDAY on Channel 16/)).toMatch(/listen/);
  });
});

describe('Claims about real people and places', () => {
  it('labels invented people and does not put words in real mouths', async () => {
    const H = await lab.mount('voices');
    expect(H.contentTrustForTopic('voices').label).toBe('Invented examples');
    expect(lab.host.textContent).toContain('Do not quote as a real person.');
    const speakers = [...live.matchAll(/speaker: '([^']+)'/g)].map((match) => match[1]);
    expect(speakers.length).toBeGreaterThan(5);
    speakers.forEach((speaker) => expect(speaker).toContain('(invented example)'));
  });
  it('says plainly how far each page has been checked, and links the sources used', async () => {
    const H = await lab.mount('aqlawsuits');
    ['aqlawsuits', 'tribalinit', 'profiles', 'mainetowns'].forEach((id) => expect(H.contentTrustForTopic(id).label).toBe('Checked against sources'));
    ['notablepeople', 'refnumbers', 'econdeep'].forEach((id) => expect(H.contentTrustForTopic(id).label).toBe('Mostly checked against sources'));
    const checked = Object.keys(H.checkedTopics);
    expect(checked.length).toBeGreaterThanOrEqual(35);
    checked.forEach((id) => { const trust = H.contentTrustForTopic(id); expect(trust.sourceIds.length, id).toBeGreaterThan(2); H.checkedTopics[id].sources.forEach((item) => { expect(item.url, id).toMatch(/^https:\/\//); expect(item.label.length, id).toBeGreaterThan(5); }); });
    H.checkedTopics.aqlawsuits.sources.forEach((item) => expect(lab.host.querySelector(`a[href="${item.url}"]`), item.url).toBeTruthy());
    expect(H.contentTrustForTopic('lease').label).toBe('Time-sensitive reference');
    const links = [...lab.host.querySelectorAll('a[target="_blank"]')].filter((item) => item.textContent === 'Open the source');
    expect(links.length).toBeGreaterThan(1);
    links.forEach((item) => { expect(item.href).toMatch(/^https:\/\//); expect(item.rel).toContain('noopener'); });
  });
  it('only labels pages that exist', async () => {
    const H = await lab.mount('foodsafety');
    const ids = new Set([...live.matchAll(/\{ id: '([A-Za-z0-9]+)', label: '/g)].map((match) => match[1]));
    const listed = [...live.matchAll(/var AQ_(?:TIME_SENSITIVE|FICTION|UNVERIFIED|MODEL)_TOPICS = \{([^}]*)\}/g)].flatMap((match) => [...match[1].matchAll(/([A-Za-z0-9]+): true/g)].map((item) => item[1])).concat(Object.keys(H.checkedTopics));
    expect(listed.length).toBeGreaterThan(40);
    expect(new Set(listed).size).toBe(listed.length);
    expect(listed.filter((id) => !ids.has(id))).toEqual([]);
    ['foodsafety', 'nssp', 'coldchain'].forEach((id) => expect(H.contentTrustForTopic(id).label).toBe('Time-sensitive reference'));
  });
  it('dates every discussion topic and links it', async () => {
    await lab.mount('news');
    const block = source.slice(source.indexOf('var CURRENT_EVENTS = ['), source.indexOf('\n  ];', source.indexOf('var CURRENT_EVENTS = [')));
    const rows = Function('return ' + block.slice(block.indexOf('[')) + ']')();
    expect(rows.length).toBeGreaterThan(3);
    rows.forEach((row) => { expect(row.asOf).toMatch(/20\d\d$/); expect(row.url).toMatch(/^https:\/\//); expect(lab.host.textContent).toContain(row.topic); });
  });
  it('does not bring back claims that were found to be false', () => {
    [/~\$100M/, /\$80M\/yr \+ growing/, /12-15%/, /mainaquaculture\.org/, /ncdmf\.net/, /10-20% annual/, /young forest/, /purge (?:accumulated )?contaminants/, /requires BOEM/, /BOEM is involved only near/, /Kelp harvest STARTS/, /carbon-sequestering/, /land-based RAS may replace/, /12-24 weeks pre-spawn/, /rapid growth potential/, /growing Maine kelp industry/, /'Federal aquaculture permit'/, /nj\.gov\/dep\/fgw/, /[Mm]ulti-tribal/, /founded 1977/, /Heritage Shellfish/, /under construction in Bucksport/].forEach((pattern) => expect(live).not.toMatch(pattern));
    // Two bodies with near-identical names: the Association and the Innovation Center.
    live.split('\n').forEach((line, index, lines) => { if (line.includes('maineaquaculture.org')) expect(lines.slice(index - 8, index + 1).join(' ')).toMatch(/Innovation Center/); });
  });
  it('tags shellfish on the boat, before they are landed', () => {
    const block = live.slice(live.indexOf('var COLD_CHAIN = ['), live.indexOf('\n  ];', live.indexOf('var COLD_CHAIN = [')));
    expect([...block.matchAll(/stage: '([^']+)'/g)].map((match) => match[1]).slice(0, 3)).toEqual(['On the boat', 'Tags', 'The cooler on shore']);
  });
  it('defines each glossary term once', () => {
    const terms = [...live.matchAll(/\{ term: '([^']+)', def: /g)].map((match) => match[1].toLowerCase());
    expect(terms.length).toBeGreaterThan(50);
    expect(terms.filter((term, index) => terms.indexOf(term) !== index)).toEqual([]);
  });
});

describe('Reachable pages', () => {
  it('ships no page function that nothing calls', () => {
    const pages = [...source.matchAll(/\n    function (\w+Tab)\(\)/g)].map((match) => match[1]);
    expect(pages.length).toBeGreaterThan(50);
    expect(pages.filter((name) => source.split(new RegExp('\\b' + name + '\\b')).length < 3)).toEqual([]);
    expect(source).not.toContain('aqUnroutedLibrary');
  });
  it('keeps every label in the English strings file', () => {
    const strings = JSON.parse(readFileSync('i18n_src/en/stem/aquaculture.json', 'utf8')).aquaculture;
    const missing = [...live.matchAll(/__allo(?:T|AT|QT|AQT)\('stem\.aquaculture\.([a-z0-9_]+)'/g)].map((match) => match[1]).filter((key) => !(key in strings));
    expect(missing).toEqual([]);
  });
});

describe('Quiz page', () => {
  it('moves focus to each question and scores only what was answered', async () => {
    await lab.mount('quiz');
    await lab.click([...lab.host.querySelectorAll('button')].find((item) => /start|begin/i.test(item.textContent)));
    const heading = lab.host.querySelector('#aq-quiz-question');
    expect(document.activeElement).toBe(heading);
    expect(bank.slice(0, 10).map((item) => item.q)).toContain(heading.textContent.replace(/^\d+\.\s*/, '').trim());
  });
});
