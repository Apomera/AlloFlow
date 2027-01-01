// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const { html, files } = require('../dev-tools/build_pae_study.cjs').buildPaeStudy();
const data = JSON.parse(html.match(/id="lesson-data">(.+?)<\/script>/)[1]);
const review = require('../dev-tools/pae-study/bridge/language-review.cjs')(html, JSON.parse(files['pae_bridge_audio/manifest.json']));
const sheets = require('../dev-tools/pae-study/bridge/phrase-sheets.cjs')(html);
const device = require('../dev-tools/pae-study/bridge/device-check.cjs')(html);
const open = [];
afterEach(() => {
  while (open.length) {
    const w = open.pop();
    // jsdom queues a native toggle after the synchronous event in staff().
    const notes = w.document.getElementById('review-notes');
    if (notes) notes.ontoggle = null;
    w.close();
  }
});

describe('Blank observation sheet and print kit', () => {
  it('detects changes to the screen, form or generated PDF before packaging', () => {
    const { checkPilotPrint } = require('../dev-tools/build_pae_pilot_pdf.cjs');
    const pdf = Buffer.from('%PDF-blank-sheet');
    const sources = { guide: 'new', form: 'new' };
    const receipt = { sources, pdf: createHash('sha256').update(pdf).digest('hex') };
    expect(() => checkPilotPrint(pdf, receipt, sources)).not.toThrow();
    for (const key of Object.keys(sources)) {
      expect(() => checkPilotPrint(pdf, receipt, { ...sources, [key]:'outdated' })).toThrow(/refresh the blank kit/);
    }
    expect(() => checkPilotPrint(Buffer.from('%PDF-filled-sheet'), receipt, sources)).toThrow(/refresh the blank kit/);
    expect(() => checkPilotPrint(pdf, null, sources)).toThrow(/refresh the blank kit/);
  });
});

describe('Staff device and privacy checks', () => {
  function phone() {
    const { window:w } = new JSDOM(device, { url:'https://example.test/staff/pae-device-check.html', runScripts:'dangerously' });
    open.push(w);
    const get = selector => w.document.querySelector(selector);
    const select = (id, index) => {
      const el = get('#' + id);
      el.selectedIndex = index;
      el.dispatchEvent(new w.Event('change',{bubbles:true}));
    };
    return { w, get, select };
  }
  it('uses the displayed prompts for all 16 guide languages and distinguishes local voice support', () => {
    const { w, get, select } = phone();
    expect(get('#steps input[type=radio]').disabled).toBe(true);
    expect(get('#language').options).toHaveLength(17);
    const fields = [...w.document.querySelectorAll('[data-key]')];
    expect(fields).toHaveLength(11);
    select('device',1);
    select('browser',1);
    for (const [i, lang] of data.languages.entries()) {
      select('language', i + 1);
      expect(get('#language').value).toBe(lang.code);
      for (const field of fields) {
        expect(field.dir).toBe(lang.dir);
        expect(field.lang).toBe(lang.code);
        expect(field.textContent).toBe(lang.code === 'en' ? '' : data.ui[lang.code][field.dataset.key]);
      }
      expect(lang.recorded).toBe(true);
      expect(get('#sound').textContent.includes('needs an installed voice')).toBe(!lang.recorded);
      if (lang.code !== 'en') {
        expect(get('#sound').textContent).toContain('recorded greetings, phrases and spoken guidance');
      }
    }
    expect(get('#steps input[type=radio]').disabled).toBe(false);
  });
  it('keeps privacy, failed playback, skipped checks and untested steps separate through print and reset', () => {
    const { w, get, select } = phone();
    w.print = vi.fn();
    w.confirm = vi.fn().mockReturnValueOnce(false).mockReturnValueOnce(true);
    select('device',2);
    select('browser',2);
    select('language',4);
    get('#start [value=worked]').click();
    get('#english-sound [value=problem]').click();
    get('#language-sound [value=skip]').click();
    get('#privacy [value=problem]').click();
    expect(get('#privacy aside').hidden).toBe(false);
    expect(get('#privacy .print-only').textContent).toBe('Problem');
    expect(get('#language').disabled).toBe(true);
    expect(get('#next').textContent).toContain('Pause shared use');
    get('#paper').click();
    expect(w.print).toHaveBeenCalledOnce();
    expect(get('#paper-setup').textContent).toMatch(/iPhone.*Safari.*Arabic/);
    expect(get('#paper-status').textContent).toContain('1 worked · 2 problems · 1 skipped · 7 untested');
    get('#clear').click();
    expect(get('#privacy [value=problem]').checked).toBe(true);
    get('#privacy [value=worked]').click();
    expect(get('#privacy aside').hidden).toBe(true);
    expect(get('#next').textContent).toContain('Review the marked problems');
    get('#clear').click();
    expect(get(':checked[type=radio]')).toBeNull();
    expect(get('#language').disabled).toBe(false);
    expect(get('#language').selectedIndex).toBe(0);
    expect(w.document.activeElement).toBe(get('#device'));
    expect(get('#summary').textContent).toContain('11 untested');
  });
  it('has no free-text collection, profile reads, telemetry or external dependencies', () => {
    const { w, get } = phone();
    expect(get('input:not([type=radio]):not([type=file]),textarea,a,[src],[action],iframe')).toBeNull();
    expect(device).not.toMatch(/\bfetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|indexedDB|userAgent/);
    expect(device).toContain("form-action 'none'");
    expect(device).toContain(createHash('sha256').update(html).digest('hex').slice(0,12));
    for (const el of w.document.querySelectorAll('style,script:not([type])')) {
      expect(device).toContain("'sha256-" + createHash('sha256').update(el.textContent).digest('base64') + "'");
    }
    expect(w.localStorage.length).toBe(0);
    expect(w.sessionStorage.length).toBe(0);
  });
});

function staff() {
  const saved = [];
  const { window: w } = new JSDOM(review, {
    url:'https://example.test/staff/pae-language-review.html', runScripts:'dangerously',
    beforeParse(win) {
      win.Blob = Blob;
      win.URL.createObjectURL = file => { saved.push(file); return 'blob:https://example.test/staff'; };
      win.URL.revokeObjectURL = vi.fn();
      win.HTMLAnchorElement.prototype.click = vi.fn();
      win.print = vi.fn();
    }
  });
  open.push(w);
  const get = selector => w.document.querySelector(selector);
  const change = (selector, value) => {
    const el = get(selector);
    el.value = value;
    el.dispatchEvent(new w.Event(el.matches('textarea,input') ? 'input' : 'change'));
  };
  const readMany = async (bodies, size = 320) => {
    const field = get('#file-notes');
    const files = bodies.map(body => ({ size, text:async () => JSON.stringify(body) }));
    Object.defineProperty(field, 'files', { value:files, configurable:true });
    await field.onchange({target:field});
    return get('#note-notice').textContent;
  };
  const read = (body, size) => readMany([body], size);
  const exportFile = async () => {
    get('#save-notes').click();
    return JSON.parse(await saved.at(-1).text());
  };
  const count = () => w.document.querySelectorAll('#rows li:not([hidden])').length;
  get('#review-notes').open = true;
  get('#review-notes').dispatchEvent(new w.Event('toggle'));
  return { get, change, count, read, readMany, exportFile, w, saved };
}

describe('Local language review', () => {
  it('puts the whole invitation and audio controls in the first safety review', () => {
    const { get, change, w } = staff();
    change('#language', 'ar');
    expect(get('#section').value).toBe('first');
    const rows = [...w.document.querySelectorAll('#rows li')];
    for (const key of ['intro', 'lab', 'privacyNotice', 'preview', 'listen', 'stop', 'soundHelp']) {
      const matches = rows.filter(row => row.textContent.includes(data.ui.ar[key]));
      expect(matches.length, key).toBeGreaterThan(0);
    }
  });

  it('keeps one correction across sections, filters marked rows, and exports only the chosen language', async () => {
    const { get, change, count, exportFile, w, saved } = staff();
    get('#save-notes').click();
    expect(saved).toHaveLength(0);
    const totalWords = Object.values(data.cards).filter(card => card.meaning).length;
    const totalPhrases = Object.values(data.cards).filter(card => card.meaning && !card.letter).length;
    expect(totalWords).toBe(66);
    expect(totalPhrases).toBe(36);
    change('#section', 'phrases');
    expect(count()).toBe(totalPhrases);
    change('#find-item', 'interpreter');
    expect(count()).toBe(1);
    change('li:not([hidden]) select','both');
    const note = 'Check pronunciation <b>with a reviewer</b>';
    change('li:not([hidden]) textarea', note);
    change('#filter','flagged');
    change('#section','words');
    expect(count()).toBe(1);
    expect(get('li:not([hidden]) textarea').value).toBe(note);
    expect(get('.flagged .printed-note').textContent).toContain(note);
    expect(get('.flagged b')).toBeNull();
    get('#print').click();
    expect(w.print).toHaveBeenCalledOnce();
    change('#language','ar');
    expect(count()).toBe(0);
    change('#filter','pending');
    expect(count()).toBe(totalWords);
    change('li:not([hidden]) select', 'clear');
    expect(get('li:not([hidden]) textarea').hidden).toBe(true);
    change('#section','phrases');
    expect(count()).toBe(totalPhrases);
    expect((await exportFile()).items).toEqual([{ id:'word.name', result:'clear', note:'' }]);
    change('#language','pt');
    expect(count()).toBe(totalPhrases - 1);
    const json = await exportFile();
    expect(json.language).toBe('pt');
    expect(json.items).toEqual([{ id:'word.hlth-01', result:'both', note }]);
    expect(w.localStorage.length + w.sessionStorage.length).toBe(0);
  });

  it('keeps priority prompts inside the totals and opens the next flags without printing a correction', async () => {
    const { get, change, count, readMany, exportFile, w } = staff();
    change('#find-item', 'privacyNotice');
    change('li:not([hidden]) select', 'words');
    change('li:not([hidden]) textarea', 'An unpublished suggestion');
    const primary = await exportFile();
    const secondary = { ...primary, language:'ar', items:[{id:'word.name', result:'sound', note:'Listen again'}] };
    const answer = JSON.parse(get('#content').textContent).replies[0][0];
    const spoken = { ...primary, language:'km', items:[{id:'choice.' + answer, result:'sound', note:''}] };
    expect(get('#file-notes').multiple).toBe(true);
    await readMany([primary, secondary, secondary, spoken]);
    expect(get('#individual').hidden).toBe(true);
    expect(get('#overview').hidden).toBe(false);
    expect(get('#batch-notice').textContent).toContain('Opened 4 files');
    const rows = [...get('#progress-list').rows];
    expect(rows).toHaveLength(16);
    const row = code => rows[data.languages.findIndex(lang => lang.code === code)];
    const extraNoteCount = code => ['libraryNote', 'voiceNote'].filter(key => data.languages.find(lang => lang.code === code)?.[key]).length;
    const { libGuides, lesllaNums } = JSON.parse(get('#content').textContent);
    const baseTotal = Object.keys(data.ui.en).length +
      Object.values(data.cards).filter(card => card.meaning).length +
      Object.keys(data.answerClips).length + libGuides.length + lesllaNums.length;
    expect(extraNoteCount('km')).toBe(1);
    expect(extraNoteCount('fa')).toBe(1);
    expect(row('pt').cells[1].textContent).toContain('49 unchecked');
    expect(row('pt').cells[2].textContent).toContain((baseTotal - 1) + ' unchecked');
    expect(row('pt').cells[2].textContent).toContain('1 flagged');
    expect(row('ar').cells[1].textContent).toContain('0 flagged');
    expect(row('ar').cells[2].textContent).toContain('1 flagged');
    expect(row('km').cells[1].textContent).toContain((50 + extraNoteCount('km')) + ' unchecked');
    expect(row('km').cells[2].textContent).toContain((baseTotal + extraNoteCount('km') - 1) + ' unchecked');
    expect(row('ar').querySelector('bdi').dir).toBe('rtl');
    expect(get('#overview').textContent).not.toMatch(/unpublished|Listen again/);
    get('#print-overview').click();
    expect(w.print).toHaveBeenCalledOnce();
    for (const [code, section, filter, size] of [['pt','first','flagged',1], ['ar','words','flagged',1],
      ['km','replies','flagged',1], ['fa','first','pending',50 + extraNoteCount('fa')]]) {
      if (get('#overview').hidden) get('#show-progress').click();
      get('#progress-list').rows[data.languages.findIndex(lang => lang.code === code)].querySelector('button').click();
      expect(get('#overview').hidden).toBe(true);
      expect(get('#language').value).toBe(code);
      expect(get('#section').value).toBe(section);
      expect(get('#filter').value).toBe(filter);
      expect(count()).toBe(size);
      expect(w.document.activeElement).toBe(get('#heading'));
    }
    get('#show-progress').click();
    get('#back-to-review').click();
    expect(w.document.activeElement).toBe(get('#show-progress'));
    change('#language', 'ar');
    expect(await exportFile()).toEqual(secondary);
    expect(w.localStorage.length + w.sessionStorage.length).toBe(0);
  });

  it('counts both library sections and opens the flagged recordings without losing a clear mark', async () => {
    const { get, change, w, exportFile, read } = staff();
    const entries = JSON.parse(get('#content').textContent);
    const total = Object.keys(entries.ui.pt).length + entries.words.length + entries.replies.length +
      entries.libGuides.length + entries.lesllaNums.length;
    const progress = () => get('#progress-list').rows[entries.languages.findIndex(lang => lang.code === 'pt')];
    const visible = () => [...w.document.querySelectorAll('.extra-item:not([hidden])')];
    change('#section', 'libGuide');
    const [welcome, english] = visible();
    welcome.querySelector('input').click();
    expect(welcome.querySelectorAll('input')[1].disabled).toBe(true);
    english.querySelectorAll('input')[1].click();
    expect(get('#review-status').textContent).toContain('1 clear · 1 flagged · 6 unchecked');
    change('#section', 'lesllaNum');
    change('#find-item', 'money-01');
    expect(visible()).toHaveLength(1);
    visible()[0].querySelector('input').click();
    expect(get('#review-status').textContent).toContain('3 marked');
    const saved = await exportFile();
    expect(saved.items).toContainEqual({ id:'libGuide.libGuideEsol', result:'clear', note:'' });
    get('#show-progress').click();
    expect(progress().cells[2].textContent).toContain((total - 3) + ' unchecked');
    expect(progress().cells[2].textContent).toContain('2 flagged');
    expect(progress().querySelector('button').textContent).toBe('Check flags');
    progress().querySelector('button').click();
    expect(get('#section').value).toBe('libGuide');
    expect(get('#filter').value).toBe('flagged');
    expect(get('#lib-guide-review').open).toBe(true);
    expect(w.document.activeElement).toBe(get('#lib-guide-summary'));
    expect(visible().map(row => row.dataset.reviewId)).toEqual(['libGuide.libGuideWelcome']);
    visible()[0].querySelector('input').click();
    get('#show-progress').click();
    expect(progress().cells[2].textContent).toContain('1 flagged');
    progress().querySelector('button').click();
    expect(get('#section').value).toBe('lesllaNum');
    expect(visible().map(row => row.dataset.reviewId)).toEqual(['lesllaNum.money-01']);
    expect(w.document.activeElement).toBe(get('#leslla-num-summary'));
    change('#filter', 'pending');
    expect(visible()).toHaveLength(24);
    expect(await read(saved)).toMatch(/Opened 3/);
    change('#section', 'libGuide');
    expect(visible()[1].querySelectorAll('input')[1].checked).toBe(true);
    expect(w.localStorage.length + w.sessionStorage.length).toBe(0);
  });

  it('keeps an imported recording note separate from suggested words and refuses conflicting recording reviews', async () => {
    const { get, change, read, exportFile } = staff();
    const { edition, lesllaNums } = JSON.parse(get('#content').textContent);
    const audio = {
      format: 'pae-language-review-v1', edition, language: 'ar',
      items: [{ id: 'lesllaNum.money-01', result: 'sound', note: 'Read the price more slowly' }]
    };
    expect(await read(audio)).toMatch(/Opened 1/);
    change('#section', 'lesllaNum');
    const row = get('[data-review-id="lesllaNum.money-01"]');
    expect(row.querySelector('textarea').value).toBe(lesllaNums.find(item => item.id === 'money-01').local.ar);
    expect(row.querySelector('.extra-status').textContent).toContain(audio.items[0].note);
    expect(row.querySelector('.printed-note').textContent).toContain(audio.items[0].note);
    expect(await read({ ...audio, items:[{ ...audio.items[0], result:'clear', note:'' }] })).toMatch(/disagree/);
    const restore = row.querySelector('button');
    const text = row.querySelector('textarea');
    expect(restore.hidden).toBe(true);
    change('[data-review-id="lesllaNum.money-01"] textarea', 'مثال');
    expect(restore.hidden).toBe(false);
    expect(row.querySelectorAll('input')[1].disabled).toBe(true);
    restore.click();
    expect(restore.hidden).toBe(true);
    expect(text.ownerDocument.activeElement).toBe(text);
    expect(row.querySelector('input').checked).toBe(true);
    expect(text.value).toBe(lesllaNums.find(item => item.id === 'money-01').local.ar);
    expect(await exportFile()).toEqual(audio);
    row.querySelector('input').click();
    row.querySelectorAll('input')[1].click();
    expect((await exportFile()).items).toEqual([{ id:'lesllaNum.money-01', result:'clear', note:'' }]);
    expect(row.querySelector('textarea').hidden).toBe(false);
    change('[data-review-id="lesllaNum.money-01"] textarea', 'مثال');
    expect((await exportFile()).items).toEqual([{ id:'lesllaNum.money-01', result:'words', note:'مثال' }]);
    restore.click();
    expect(row.querySelectorAll('input')[1].disabled).toBe(false);
    expect(row.querySelector('.extra-status').textContent).toBe('Not yet checked');
  });

  it('keeps every language intact on mixed editions, reviewer disagreement or an edit during a file read', async () => {
    const { get, readMany, exportFile, change, saved } = staff();
    change('li:not([hidden]) select', 'clear');
    const original = await exportFile();
    const other = { ...original, language:'ar' };
    const conflict = { ...other, items:[{ ...other.items[0], result:'words' }] };
    expect(await readMany([other, conflict])).toMatch(/disagree/);
    expect(await readMany([other, { ...original, edition:'older' }])).toMatch(/Different wording/);
    expect(await readMany([other, { ...original, items:[null] }])).toMatch(/valid PAE/);
    expect(await readMany(Array(17).fill(other))).toMatch(/up to 16/);
    const loading = readMany([other, original]);
    change('li:not([hidden]) select', 'sound');
    expect(await loading).toMatch(/changed while reading/);
    expect(get('#individual').hidden).toBe(false);
    expect(get('#load-notes').disabled).toBe(false);
    expect((await exportFile()).items[0].result).toBe('sound');
    change('#language','ar');
    get('#save-notes').click();
    expect(get('#note-notice').textContent).toMatch(/at least one/);
    expect(saved).toHaveLength(2);
  });

  it('reopens notes for the same edition and leaves the current review intact on conflict, duplicates or stale input', async () => {
    const first = staff();
    first.change('#language','fa');
    first.change('#find-item','voiceNote');
    first.change('li:not([hidden]) select','words');
    first.change('li:not([hidden]) textarea','متن پیشنهادی');
    const file = await first.exportFile();
    const { get, change, exportFile, read, w } = staff();
    expect(await read(file)).toMatch(/Opened 1/);
    expect(get('#language').value).toBe('fa');
    expect(get('.flagged textarea').value).toBe('متن پیشنهادی');
    expect(await read(file)).toMatch(/Opened 1/);
    expect(await read({...file, edition:'previous'})).toMatch(/Different wording/);
    expect(await read({...file, items:[{id:'text.lab',result:'clear',note:''}, {...file.items[0],note:'different'}]})).toMatch(/disagree/);
    for (const items of [[], [...file.items, ...file.items], [{id:'word.missing',result:'clear',note:''}],
      [{id:'text.lab',result:'clear',note:'hidden'}], [{id:'text.lab',result:'words',note:'x'.repeat(401)}],
      [{id:'text.lab',result:'unexpected',note:''}]]) {
      expect(await read({...file,items})).toMatch(/valid PAE/);
    }
    expect(await read(file, 1000001)).toMatch(/valid PAE/);
    expect(await exportFile()).toEqual(file);
    change('#section','all');
    expect(get('.flagged textarea').value).toBe('متن پیشنهادی');
    expect(w.localStorage.length + w.sessionStorage.length).toBe(0);
  });

  it('plays all 46 EN and 46 localized (45 spokenLocal + startintro) prompts and km/rn/ps/fa card glosses directly in language-review.html', async () => {
    const { get, change, count, w } = staff();
    w.HTMLMediaElement.prototype.play = vi.fn().mockResolvedValue();
    w.HTMLMediaElement.prototype.pause = vi.fn();
    w.HTMLMediaElement.prototype.load = vi.fn();

    // All 46 English spoken prompts expose Listen buttons (including startintro, largeText, highContrast, nightMode).
    change('#language', 'en');
    change('#section', 'all');
    const enButtons = [...w.document.querySelectorAll('button[aria-label^="Listen in English · "]')];
    expect(enButtons).toHaveLength(46);
    for (const [key, expectedFile] of [
      ['intro', 'startintro.mp3'],
      ['largeText', 'largetext.mp3'],
      ['highContrast', 'highcontrast.mp3'],
      ['nightMode', 'nightmode.mp3'],
    ]) {
      const btn = w.document.querySelector(`button[aria-label="Listen in English · ${key}"]`);
      expect(btn, 'en.' + key).toBeTruthy();
      btn.click();
      expect(get('#player').src).toContain('/site/pae_bridge_audio/' + expectedFile);
    }

    // All 45 spokenLocal + startintro = 46 localized spoken prompts expose Listen buttons in non-EN languages.
    change('#language', 'so');
    change('#section', 'all');
    expect(get('#voice').textContent).toContain('Spoken guidance and Words and phrases include draft recordings');
    const localButtons = [...w.document.querySelectorAll('button[aria-label^="Listen · Soomaali · "]')];
    expect(localButtons).toHaveLength(46);

    for (const [key, expectedFile] of [
      ['intro', 'so/startintro.mp3'],
      ['goal', 'so/goal.mp3'],
      ['helpText', 'so/helptext.mp3'],
      ['lab', 'so/lab.mp3'],
      ['privacyNotice', 'so/privacynotice.mp3'],
      ['privacy', 'so/privacy.mp3'],
      ['download', 'so/download.mp3'],
      ['audioTest', 'so/audiotest.mp3'],
      ['revisitNote', 'so/revisitnote.mp3'],
      ['largeText', 'so/largetext.mp3'],
      ['highContrast', 'so/highcontrast.mp3'],
      ['nightMode', 'so/nightmode.mp3'],
    ]) {
      const btn = w.document.querySelector(`button[aria-label="Listen · Soomaali · ${key}"]`);
      expect(btn, key).toBeTruthy();
      btn.click();
      expect(get('#player').src).toContain('/site/pae_bridge_audio/' + expectedFile);
    }
    expect(w.document.querySelector('button[aria-label="Listen · Soomaali · home"]')).toBeNull();

    // Extra languages (km/rn/ps/fa) play recorded card-local MP3s for existing and Phase 2 words.
    for (const [code, nativeName] of [['km', 'ខ្មែរ'], ['rn', 'Kirundi'], ['ps', 'پښتو'], ['fa', 'فارسی']]) {
      change('#language', code);
      change('#section', 'words');
      expect(count()).toBe(66);
      const cardBtn = w.document.querySelector(`button[aria-label="Listen · ${nativeName} · work-05"]`);
      expect(cardBtn, code).toBeTruthy();
      cardBtn.click();
      expect(get('#player').src).toContain(`/site/pae_bridge_audio/${code}/card-work-05.mp3`);
    }

    // Expanded spoken answer choices all appear in replies.
    change('#section', 'replies');
    expect(count()).toBe(47);
  });

  it('embeds collapsible Library Spoken Guides (8) and Bilingual Survival Math Prompts (25) with inline audio, edits, audio flags, and JSON round-trip', async () => {
    const { get, change, exportFile, read, w } = staff();
    // Verify strict SHA-256 CSP on language-review.html itself.
    const styleBody = w.document.querySelector('style').textContent;
    const scriptBody = w.document.querySelector('script:not([type])').textContent;
    expect(review).toContain("'sha256-" + createHash('sha256').update(styleBody).digest('base64') + "'");
    expect(review).toContain("'sha256-" + createHash('sha256').update(scriptBody).digest('base64') + "'");

    change('#language', 'ar');
    const libDetails = get('#lib-guide-review');
    const lesllaDetails = get('#leslla-num-review');
    expect(libDetails.tagName).toBe('DETAILS');
    expect(lesllaDetails.tagName).toBe('DETAILS');
    expect(libDetails.open).toBe(false);
    expect(lesllaDetails.open).toBe(false);

    expect(w.document.querySelectorAll('audio.extra-audio')).toHaveLength(0);
    change('#section', 'libGuide');
    expect(libDetails.open).toBe(true);
    expect(lesllaDetails.hidden).toBe(true);
    const libRows = [...w.document.querySelectorAll('#lib-guide-rows > li')];
    expect(libRows).toHaveLength(8);

    // Inline <audio> tags point to exact ../site/pae_bridge_audio/<lang>/... paths (EN reference + target language).
    const arWelcomeRow = libRows.find(li => li.dataset.reviewId === 'libGuide.libGuideWelcome');
    expect(arWelcomeRow).toBeTruthy();
    const welcomeAudios = [...arWelcomeRow.querySelectorAll('audio.extra-audio')].map(a => a.getAttribute('src'));
    expect(welcomeAudios).toEqual([
      '../site/pae_bridge_audio/lib-guide-welcome.mp3',
      '../site/pae_bridge_audio/ar/lib-guide-welcome.mp3',
    ]);
    expect(arWelcomeRow.querySelector('textarea').dir).toBe('rtl');

    // Edit the guide and flag the audio, then move to the math section.
    const editedWelcome = 'أهلاً بكم في مكتبة الدراسة لتعليم الكبار في بورتلاند.';
    const welcomeTextarea = arWelcomeRow.querySelector('textarea');
    welcomeTextarea.value = editedWelcome;
    welcomeTextarea.dispatchEvent(new w.Event('input'));
    const welcomeFlag = arWelcomeRow.querySelector('input[type="checkbox"]');
    welcomeFlag.checked = true;
    welcomeFlag.dispatchEvent(new w.Event('change'));
    change('#section', 'lesllaNum');
    expect(libDetails.hidden).toBe(true);
    expect(libDetails.querySelectorAll('audio')).toHaveLength(0);
    expect(lesllaDetails.open).toBe(true);
    const lesllaRows = [...w.document.querySelectorAll('#leslla-num-rows > li')];
    expect(lesllaRows).toHaveLength(25);
    const arMoneyRow = lesllaRows.find(li => li.dataset.reviewId === 'lesllaNum.money-01');
    expect(arMoneyRow).toBeTruthy();
    const moneyAudios = [...arMoneyRow.querySelectorAll('audio.extra-audio')].map(a => a.getAttribute('src'));
    expect(moneyAudios).toEqual([
      '../site/pae_bridge_audio/leslla-num-money-01.mp3',
      '../site/pae_bridge_audio/ar/leslla-num-money-01.mp3',
    ]);
    expect(arMoneyRow.querySelector('textarea').dir).toBe('rtl');

    const moneyFlag = arMoneyRow.querySelector('input[type="checkbox"]');
    moneyFlag.checked = true;
    moneyFlag.dispatchEvent(new w.Event('change'));

    const exported = await exportFile();
    expect(exported.language).toBe('ar');
    expect(exported.items).toEqual([
      { id: 'libGuide.libGuideWelcome', result: 'both', note: editedWelcome },
      { id: 'lesllaNum.money-01', result: 'sound', note: '' },
    ]);

    // Reopen exported JSON in a fresh sheet and verify both libGuide.* and lesllaNum.* restore cleanly.
    const fresh = staff();
    expect(await fresh.read(exported)).toMatch(/Opened 2/);
    expect(fresh.get('#language').value).toBe('ar');
    fresh.change('#section', 'libGuide');
    const restoredWelcome = fresh.w.document.querySelector('#lib-guide-rows > li[data-review-id="libGuide.libGuideWelcome"]');
    expect(restoredWelcome.querySelector('textarea').value).toBe(editedWelcome);
    expect(restoredWelcome.querySelector('input[type="checkbox"]').checked).toBe(true);
    fresh.change('#section', 'lesllaNum');
    const restoredMoney = fresh.w.document.querySelector('#leslla-num-rows > li[data-review-id="lesllaNum.money-01"]');
    expect(restoredMoney.querySelector('input[type="checkbox"]').checked).toBe(true);
    expect(await fresh.exportFile()).toEqual(exported);
    expect(w.localStorage.length + w.sessionStorage.length).toBe(0);
  });
});

describe('Everyday phrase sheets', () => {
  it('prints the same eight phrases in every language with isolated direction and no external resources', () => {
    const { window:w } = new JSDOM(sheets);
    open.push(w);
    const doc = w.document;
    expect(doc.querySelector('script,iframe,[src],form,[href]:not([href^="#"])')).toBeNull();
    expect(sheets).toContain("'sha256-" + createHash('sha256').update(doc.querySelector('style').textContent).digest('base64') + "'");
    expect(doc.querySelectorAll('.sheet')).toHaveLength(16);
    const order = ['hlth-01','lab-02','pol-07','pol-05','city-01','hlth-05','pol-12','pol-02'];
    for (const {code,dir,name} of data.languages) {
      const page = doc.getElementById('sheet-' + code);
      expect(doc.querySelector('a[href="#sheet-' + code + '"] bdi').textContent).toBe(name);
      const rows = [...page.querySelectorAll('li')];
      expect(rows.map(row => row.dataset.key)).toEqual(order);
      if (code !== 'en') {
        expect(rows[0].querySelector('.language').textContent).toBe(data.languages.find(l => l.code === code).englishName);
        expect(page.querySelectorAll('.language')).toHaveLength(1);
      }
      expect(data.cards['lab-02'].image).toBe('slowTalk');
      for (const row of rows) {
        const card = data.cards[row.dataset.key];
        expect(row.querySelector('svg path')).toBeTruthy();
        expect(row.querySelector('strong[lang=en][dir=ltr]').textContent).toBe(card.en);
        if (code === 'en') expect(row.querySelector('.line')).toBeTruthy();
        else expect(row.querySelector('p[lang=' + code + '][dir=' + dir + ']').textContent).toBe(card.meaning[code]);
      }
    }
  });
});

describe('Language review CLI (apply_pae_language_review.cjs)', () => {
  const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const cliPath = path.join(repoRoot, 'dev-tools', 'apply_pae_language_review.cjs');
  const reviewCli = require('../dev-tools/apply_pae_language_review.cjs');
  const languageReviewFn = require('../dev-tools/pae-study/bridge/language-review.cjs');
  const tempDirs = [];

  afterEach(() => {
    while (tempDirs.length) {
      fs.rmSync(tempDirs.pop(), { recursive: true, force: true });
    }
  });

  function makeTempWorkspace() {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pae-review-cli-'));
    tempDirs.push(tmp);
    fs.writeFileSync(path.join(tmp, 'pae-study.html'), html, 'utf8');
    fs.mkdirSync(path.join(tmp, 'pae_bridge_audio'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'pae_bridge_audio', 'manifest.json'), files['pae_bridge_audio/manifest.json'], 'utf8');
    for (const dir of ['pae_audio', 'pae_multilingual_audio', 'pae_prelit_audio']) {
      fs.mkdirSync(path.join(tmp, dir), { recursive: true });
      fs.copyFileSync(path.join(repoRoot, dir, 'manifest.json'), path.join(tmp, dir, 'manifest.json'));
    }
    const bridgeDest = path.join(tmp, 'dev-tools', 'pae-study', 'bridge');
    const bridgeSrc = path.join(repoRoot, 'dev-tools', 'pae-study', 'bridge');
    fs.mkdirSync(bridgeDest, { recursive: true });
    for (const code of reviewCli.SUPPORTED_LANGUAGES) {
      fs.copyFileSync(path.join(bridgeSrc, code + '.json'), path.join(bridgeDest, code + '.json'));
    }
    fs.copyFileSync(path.join(bridgeSrc, 'extra-glosses.json'), path.join(bridgeDest, 'extra-glosses.json'));
    fs.copyFileSync(path.join(bridgeSrc, 'page-reader.json'), path.join(bridgeDest, 'page-reader.json'));
    const studyDest = path.join(tmp, 'dev-tools', 'pae-study');
    const studySrc = path.join(repoRoot, 'dev-tools', 'pae-study');
    fs.copyFileSync(path.join(studySrc, 'ui_i18n.json'), path.join(studyDest, 'ui_i18n.json'));
    fs.copyFileSync(path.join(studySrc, 'preliterate_phonics.json'), path.join(studyDest, 'preliterate_phonics.json'));
    const inputDir = path.join(tmp, 'reviews');
    fs.mkdirSync(inputDir, { recursive: true });
    const writeReview = (name, payload) => {
      const p = path.join(inputDir, name);
      fs.writeFileSync(p, JSON.stringify(payload, null, 2) + '\n', 'utf8');
      return p;
    };
    return { tmp, bridgeDest, writeReview };
  }

  it('computes the exact edition hash matching language-review.cjs', () => {
    const { tmp } = makeTempWorkspace();
    const builtPrompts = JSON.parse(files['pae_bridge_audio/manifest.json']);
    expect(Object.keys(builtPrompts.clips).length).toBeGreaterThanOrEqual(3234);
    expect(builtPrompts.clips['casas-doc-q-casas-doc-01-q1']).toBeTruthy();
    expect(builtPrompts.clips['esol-q-esol-l1-01-1']).toBeTruthy();
    expect(builtPrompts.clips['mcq-hiset-001']).toBeTruthy();
    expect(builtPrompts.clips['hiset-passage-hiset-transit-a']).toBeTruthy();
    expect(builtPrompts.clips['leslla-num-money-01']).toBeTruthy();
    expect(builtPrompts.clips['lesson-hiset-reading']).toBeTruthy();
    expect(builtPrompts.clips['pron-pair-01']).toBeTruthy();
    expect(builtPrompts.clips['esol-sent-01']).toBeTruthy();
    expect(builtPrompts.clips['esol-gram-01']).toBeTruthy();
    expect(builtPrompts.clips['story-efl1-metro']).toBeTruthy();
    expect(builtPrompts.clips['vocab-hiset-01']).toBeTruthy();
    expect(builtPrompts.clips['ar/nightMode']).toBeTruthy();
    expect(builtPrompts.clips['casas-listen-01']).toBeTruthy();
    expect(builtPrompts.clips['hiset-lab-01']).toBeTruthy();
    expect(builtPrompts.clips['lib-guide-welcome']).toBeTruthy();
    expect(builtPrompts.clips['ar/lib-guide-esol']).toBeTruthy();
    expect(builtPrompts.clips['ar/leslla-num-money-01']).toBeTruthy();
    const expectedFromBuilt = JSON.parse(review.match(/id="content">(.+?)<\/script>/)[1]).edition;
    expect(reviewCli.computeCurrentEdition(tmp)).toBe(expectedFromBuilt);

    const diskHtml = fs.readFileSync(path.join(repoRoot, 'pae-study.html'), 'utf8');
    const diskPrompts = JSON.parse(fs.readFileSync(path.join(repoRoot, 'pae_bridge_audio', 'manifest.json'), 'utf8'));
    const expectedFromDisk = JSON.parse(languageReviewFn(diskHtml, diskPrompts).match(/id="content">(.+?)<\/script>/)[1]).edition;
    expect(reviewCli.computeCurrentEdition(repoRoot)).toBe(expectedFromDisk);
  });

  it('runs valid dry-run triage, merges identical duplicates, maps all item types, and generates the re-recording queue', () => {
    const { tmp, bridgeDest, writeReview } = makeTempWorkspace();
    const edition = reviewCli.computeCurrentEdition(tmp);
    const ptBefore = fs.readFileSync(path.join(bridgeDest, 'pt.json'), 'utf8');
    const extraBefore = fs.readFileSync(path.join(bridgeDest, 'extra-glosses.json'), 'utf8');

    const ptFile1 = writeReview('pt-1.json', {
      format: 'pae-language-review-v1',
      edition,
      language: 'pt',
      items: [
        { id: 'text.intro', result: 'sound', note: 'Check welcome title clip' },
        { id: 'text.goal', result: 'both', note: 'O que você quer aprender hoje?' },
        { id: 'text.privacyNotice', result: 'sound', note: 'Check Portuguese privacy prompt pacing' },
        { id: 'text.home', result: 'clear', note: '' },
        { id: 'text.back', result: 'words', note: '' },
        { id: 'word.hlth-01', result: 'both', note: 'Check Portuguese stress on intérprete' },
      ],
    });
    const ptFile2 = writeReview('pt-2.json', {
      format: 'pae-language-review-v1',
      edition,
      language: 'pt',
      items: [
        { id: 'text.goal', result: 'both', note: '  O que você quer aprender hoje?  ' },
      ],
    });
    const soFile = writeReview('so.json', {
      format: 'pae-language-review-v1',
      edition,
      language: 'so',
      items: [
        { id: 'text.helpText', result: 'sound', note: 'Slow down Somali instruction' },
        { id: 'text.revisitNote', result: 'sound', note: 'Check Somali revisit prompt' },
        { id: 'word.work-05', result: 'words', note: 'Check expanded shift phrase wording' },
      ],
    });
    const arFile = writeReview('ar.json', {
      format: 'pae-language-review-v1',
      edition,
      language: 'ar',
      items: [
        { id: 'word.name', result: 'sound', note: 'Trim trailing pause' },
        { id: 'word.emergency', result: 'words', note: 'Check sign wording' },
      ],
    });
    const faFile = writeReview('fa.json', {
      format: 'pae-language-review-v1',
      edition,
      language: 'fa',
      items: [
        { id: 'text.voiceNote', result: 'words', note: 'متن پیشنهادی برای صدای دستگاه' },
        { id: 'word.hlth-01', result: 'both', note: 'برای زبان خودم به مترجم نیاز دارم.' },
        { id: 'word.work-05', result: 'sound', note: 'Check Persian recording pace' },
      ],
    });
    const kmFile = writeReview('km.json', {
      format: 'pae-language-review-v1',
      edition,
      language: 'km',
      items: [
        { id: 'choice.answer-47', result: 'sound', note: 'Check expanded spoken choice' },
        { id: 'text.voiceNote', result: 'sound', note: 'Check device voice reading' },
      ],
    });

    const reportPath = path.join(tmp, 'out', 'triage-report.json');
    const queuePath = path.join(tmp, 'out', 'rerecording-queue.md');
    const stdout = execFileSync(process.execPath, [
      cliPath,
      '--root=' + tmp,
      '--report-json=' + reportPath,
      '--queue-md=' + queuePath,
      ptFile1, ptFile2, soFile, arFile, faFile, kmFile,
    ], { encoding: 'utf8' });

    // Safe dry-run writes nothing to source JSON files.
    expect(fs.readFileSync(path.join(bridgeDest, 'pt.json'), 'utf8')).toBe(ptBefore);
    expect(fs.readFileSync(path.join(bridgeDest, 'extra-glosses.json'), 'utf8')).toBe(extraBefore);
    expect(stdout).toContain('[DRY RUN]');
    expect(stdout).toContain('1 identical duplicate mark(s) merged');

    const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
    expect(report.mode).toBe('dry-run');
    expect(report.duplicateCount).toBe(1);
    expect(report.triage).toMatchObject({
      total: 16,
      clear: 1,
      words: 4,
      sound: 8,
      both: 3,
      flagged: 15,
      autoTextUpdates: 3,
      manualReviewCount: 4,
      rerecordingCount: 11,
      uniqueAudioFiles: 10,
    });

    // Verify exact source mappings and localized bridge audio advisories.
    expect(report.textUpdates.map(u => [u.language, u.id, u.file, u.jsonPath, u.localAudioAdvisory])).toEqual([
      ['pt', 'text.goal', 'dev-tools/pae-study/bridge/pt.json', 'goal', 'pae_bridge_audio/pt/goal.mp3'],
      ['fa', 'text.voiceNote', 'dev-tools/pae-study/bridge/extra-glosses.json', 'fa.voiceNote', null],
      ['fa', 'word.hlth-01', 'dev-tools/pae-study/bridge/extra-glosses.json', 'fa.meaning.hlth-01', 'pae_bridge_audio/fa/card-hlth-01.mp3'],
    ]);

    const ptWordManual = report.manualReviewItems.find(m => m.language === 'pt' && m.id === 'word.hlth-01');
    expect(ptWordManual).toMatchObject({
      reason: 'shared_bank_word',
      bank: 'phrasebook_12lang.json',
      sourceFile: 'dev-tools/pae-study/phrasebook_12lang.json',
      bankRecordId: 'pb-hlth-01',
    });
    const soExpandedManual = report.manualReviewItems.find(m => m.language === 'so' && m.id === 'word.work-05');
    expect(soExpandedManual).toMatchObject({
      reason: 'shared_bank_word',
      bank: 'phrasebook_12lang.json',
      sourceFile: 'dev-tools/pae-study/phrasebook_12lang.json',
      bankRecordId: 'pb-work-05',
    });
    const arSignManual = report.manualReviewItems.find(m => m.language === 'ar' && m.id === 'word.emergency');
    expect(arSignManual).toMatchObject({
      reason: 'shared_bank_word',
      bank: 'preliterate_phonics.json',
      sourceFile: 'dev-tools/pae-study/preliterate_phonics.json',
      bankRecordId: 'prelit-sign-02',
    });
    const ptEmptyManual = report.manualReviewItems.find(m => m.language === 'pt' && m.id === 'text.back');
    expect(ptEmptyManual.reason).toBe('missing_replacement_note');

    // Verify Phase 3 re-recording queue MP3 paths (42 spokenLocal + startintro + km/rn/ps/fa cards + expanded choices) and device-voice fallback.
    expect(report.uniqueAudioPaths).toEqual([
      'pae_bridge_audio/answer-47.mp3',
      'pae_bridge_audio/fa/card-hlth-01.mp3',
      'pae_bridge_audio/fa/card-work-05.mp3',
      'pae_bridge_audio/pt/goal.mp3',
      'pae_bridge_audio/pt/privacynotice.mp3',
      'pae_bridge_audio/pt/startintro.mp3',
      'pae_bridge_audio/so/helptext.mp3',
      'pae_bridge_audio/so/revisitnote.mp3',
      'pae_multilingual_audio/pt/pb-hlth-01.mp3',
      'pae_prelit_audio/ar/prelit-sight-01.mp3',
    ]);
    const ptIntroQueue = report.rerecordingQueue.find(q => q.language === 'pt' && q.id === 'text.intro');
    expect(ptIntroQueue.audioPaths).toEqual(['pae_bridge_audio/pt/startintro.mp3']);
    expect(ptIntroQueue.englishAudioPath).toBe('pae_bridge_audio/startintro.mp3');
    expect(ptIntroQueue.deviceVoiceNote).toBeNull();
    const faWordQueue = report.rerecordingQueue.find(q => q.language === 'fa' && q.id === 'word.hlth-01');
    expect(faWordQueue.audioPaths).toEqual(['pae_bridge_audio/fa/card-hlth-01.mp3']);
    expect(faWordQueue.localAudioPath).toBe('pae_bridge_audio/fa/card-hlth-01.mp3');
    expect(faWordQueue.englishAudioPath).toBe('pae_multilingual_audio/en/pb-hlth-01.mp3');
    expect(faWordQueue.deviceVoiceNote).toBeNull();
    const soHelpQueue = report.rerecordingQueue.find(q => q.language === 'so' && q.id === 'text.helpText');
    expect(soHelpQueue.audioPaths).toEqual(['pae_bridge_audio/so/helptext.mp3']);
    expect(soHelpQueue.deviceVoiceNote).toBeNull();
    const kmNoteQueue = report.rerecordingQueue.find(q => q.language === 'km' && q.id === 'text.voiceNote');
    expect(kmNoteQueue.audioPaths).toEqual([]);
    expect(kmNoteQueue.deviceVoiceNote).toMatch(/Device voice only for Khmer \(km\)/);

    const queueMd = fs.readFileSync(queuePath, 'utf8');
    expect(queueMd).toContain('# PAE Audio Re-Recording Queue');
    expect(queueMd).toContain('`pae_bridge_audio/pt/startintro.mp3`');
    expect(queueMd).toContain('`pae_bridge_audio/pt/privacynotice.mp3`');
    expect(queueMd).toContain('`pae_bridge_audio/pt/goal.mp3`');
    expect(queueMd).toContain('`pae_bridge_audio/so/helptext.mp3`');
    expect(queueMd).toContain('`pae_bridge_audio/so/revisitnote.mp3`');
    expect(queueMd).toContain('`pae_bridge_audio/fa/card-hlth-01.mp3`');
    expect(queueMd).toContain('`pae_bridge_audio/fa/card-work-05.mp3`');
    expect(queueMd).toContain('`pae_bridge_audio/answer-47.mp3`');
    expect(queueMd).toContain('`pae_multilingual_audio/pt/pb-hlth-01.mp3`');
    expect(queueMd).toContain('`pae_prelit_audio/ar/prelit-sight-01.mp3`');
    expect(queueMd).toContain('Device voice only for Khmer (km)');
    expect(queueMd).toContain('phrasebook_12lang.json');
    expect(queueMd).toContain('preliterate_phonics.json');
    expect(queueMd).toContain('pb-work-05');
  });

  it('rejects edition mismatches by default and honors --allow-edition-mismatch explicitly', () => {
    const { tmp, bridgeDest, writeReview } = makeTempWorkspace();
    const ptBefore = fs.readFileSync(path.join(bridgeDest, 'pt.json'), 'utf8');
    const staleFile = writeReview('stale-pt.json', {
      format: 'pae-language-review-v1',
      edition: 'stale-edition-0000',
      language: 'pt',
      items: [{ id: 'text.privacyNotice', result: 'words', note: 'Você decide o que deseja compartilhar.' }],
    });

    expect(() => reviewCli.loadAndValidateReviews([staleFile], { root: tmp })).toThrow(/Edition mismatch/);
    let cliError = null;
    try {
      execFileSync(process.execPath, [cliPath, '--apply', '--root=' + tmp, staleFile], { encoding: 'utf8', stdio: 'pipe' });
    } catch (err) {
      cliError = err;
    }
    expect(cliError).toBeTruthy();
    expect(cliError.status).toBe(1);
    expect(cliError.stderr).toContain('--allow-edition-mismatch');
    expect(fs.readFileSync(path.join(bridgeDest, 'pt.json'), 'utf8')).toBe(ptBefore);

    const validated = reviewCli.loadAndValidateReviews([staleFile], { root: tmp, allowEditionMismatch: true });
    expect(validated.warnings).toHaveLength(1);
    expect(validated.warnings[0]).toContain('--allow-edition-mismatch');
    const plan = reviewCli.planReviewUpdates(validated, { root: tmp });
    expect(plan.textUpdates).toHaveLength(1);
  });

  it('rejects cross-file conflicts with exact conflicting items and zero file mutations', () => {
    const { tmp, bridgeDest, writeReview } = makeTempWorkspace();
    const edition = reviewCli.computeCurrentEdition(tmp);
    const ptBefore = fs.readFileSync(path.join(bridgeDest, 'pt.json'), 'utf8');

    const reviewerA = writeReview('reviewer-a.json', {
      format: 'pae-language-review-v1',
      edition,
      language: 'pt',
      items: [
        { id: 'text.privacyNotice', result: 'words', note: 'Texto válido sem conflito.' },
        { id: 'text.goal', result: 'words', note: 'Sugestão A' },
        { id: 'text.home', result: 'clear', note: '' },
      ],
    });
    const reviewerB = writeReview('reviewer-b.json', {
      format: 'pae-language-review-v1',
      edition,
      language: 'pt',
      items: [
        { id: 'text.goal', result: 'words', note: 'Sugestão B' },
        { id: 'text.home', result: 'sound', note: 'Check audio' },
      ],
    });

    let err;
    try {
      reviewCli.loadAndValidateReviews([reviewerA, reviewerB], { root: tmp });
    } catch (caught) {
      err = caught;
    }
    expect(err).toBeTruthy();
    expect(err.code).toBe('CONFLICT');
    expect(err.conflicts).toHaveLength(2);
    expect(err.message).toContain('(pt, text.goal)');
    expect(err.message).toContain('(pt, text.home)');

    let cliErr = null;
    try {
      execFileSync(process.execPath, [cliPath, '--apply', '--root=' + tmp, reviewerA, reviewerB], { encoding: 'utf8', stdio: 'pipe' });
    } catch (caught) {
      cliErr = caught;
    }
    expect(cliErr).toBeTruthy();
    expect(cliErr.status).toBe(1);
    expect(cliErr.stderr).toContain('(pt, text.goal)');
    expect(cliErr.stderr).toContain('(pt, text.home)');
    // Zero mutations even for non-conflicting text.privacyNotice!
    expect(fs.readFileSync(path.join(bridgeDest, 'pt.json'), 'utf8')).toBe(ptBefore);
  });

  it('fails closed on invalid schema, unsupported languages, invalid clear notes, overlong notes, and in-file duplicates', () => {
    const { tmp, writeReview } = makeTempWorkspace();
    const edition = reviewCli.computeCurrentEdition(tmp);
    const badPayloads = [
      { format: 'wrong-v0', edition, language: 'pt', items: [{ id: 'text.home', result: 'clear', note: '' }] },
      { format: 'pae-language-review-v1', edition, language: 'xx', items: [{ id: 'text.home', result: 'clear', note: '' }] },
      { format: 'pae-language-review-v1', edition, language: 'pt', items: [] },
      { format: 'pae-language-review-v1', edition, language: 'pt', items: [{ id: 'text.voiceNote', result: 'words', note: 'Only for km/rn/ps/fa' }] },
      { format: 'pae-language-review-v1', edition, language: 'km', items: [{ id: 'text.libraryNote', result: 'words', note: 'Removed once all 16 languages are native in library' }] },
      { format: 'pae-language-review-v1', edition, language: 'pt', items: [{ id: 'word.missing', result: 'clear', note: '' }] },
      { format: 'pae-language-review-v1', edition, language: 'pt', items: [{ id: 'text.home', result: 'clear', note: '' }, { id: 'text.home', result: 'clear', note: '' }] },
      { format: 'pae-language-review-v1', edition, language: 'pt', items: [{ id: 'text.home', result: 'clear', note: 'should be empty' }] },
      { format: 'pae-language-review-v1', edition, language: 'pt', items: [{ id: 'text.home', result: 'clear', note: ' ' }] },
      { format: 'pae-language-review-v1', edition, language: 'pt', items: [{ id: 'text.home', result: 'words', note: 'x'.repeat(401) }] },
      { format: 'pae-language-review-v1', edition, language: 'pt', items: [{ id: 'text.home', result: 'unexpected', note: '' }] },
    ];
    for (const [idx, payload] of badPayloads.entries()) {
      const f = writeReview(`bad-${idx}.json`, payload);
      expect(() => reviewCli.loadAndValidateReviews([f], { root: tmp }), `bad-${idx}`).toThrow(/validation failed/i);
    }
  });

  it('routes all 32 Page Reader labels to the right language and position without requesting new audio', () => {
    const { tmp, bridgeDest, writeReview } = makeTempWorkspace();
    const file = 'dev-tools/pae-study/bridge/page-reader.json';
    const target = path.join(tmp, file);
    const read = () => fs.readFileSync(target, 'utf8');
    const before = read();
    const expected = JSON.parse(before);
    const context = reviewCli.loadReviewContext(tmp);
    const reviews = reviewCli.SUPPORTED_LANGUAGES.map(language => {
      const keys = ['stepReader', 'stepFind'];
      expect(expected[language]).toEqual(keys.map(key => context.ui[language][key]));
      expected[language] = expected[language].map(label => label + '!');
      return writeReview(language + '.json', {
        format: reviewCli.REVIEW_FORMAT, edition: context.edition, language,
        items: keys.map((key, i) => ({
          id: 'text.' + key, result: i ? 'both' : 'words', note: expected[language][i],
        })),
      });
    });
    const validated = reviewCli.loadAndValidateReviews(reviews, { context });
    const plan = reviewCli.planReviewUpdates(validated, { context });
    expect(plan.textUpdates).toHaveLength(32);
    expect(plan.targetFiles).toEqual([file]);
    expect(plan.uniqueAudioPaths).toEqual([]);
    expect(plan.rerecordingQueue).toHaveLength(16);
    expect(plan.rerecordingQueue.every(item => item.deviceVoiceNote)).toBe(true);
    expect(plan.textUpdates.find(item => item.id === 'text.stepFind' && item.language === 'ar'))
      .toMatchObject({ jsonPath: 'ar[1]', currentText: context.ui.ar.stepFind });
    expect(reviewCli.applyReviewPlan(plan, { root: tmp, dryRun: true }).writtenFiles).toEqual([]);
    expect(read()).toBe(before);
    const ordinary = fs.readFileSync(path.join(bridgeDest, 'ar.json'), 'utf8');
    expect(reviewCli.applyReviewPlan(plan, { root: tmp }).updatedCount).toBe(32);
    expect(JSON.parse(read())).toEqual(expected);
    expect(read().split('\n')).toHaveLength(before.split('\n').length);
    expect(fs.readFileSync(path.join(bridgeDest, 'ar.json'), 'utf8')).toBe(ordinary);
    expect(reviewCli.planReviewUpdates(validated, { context }).unchangedUpdates).toHaveLength(32);
  });

  it('keeps the newer wording and makes no partial updates when a planned translation changes', () => {
    const { tmp, bridgeDest, writeReview } = makeTempWorkspace();
    const context = reviewCli.loadReviewContext(tmp);
    const review = writeReview('en.json', {
      format: reviewCli.REVIEW_FORMAT, edition: context.edition, language: 'en',
      items: [
        { id: 'text.privacyNotice', result: 'words', note: 'Choose what to share.' },
        { id: 'text.stepReader', result: 'words', note: 'Read this page aloud' },
      ],
    });
    const plan = reviewCli.planReviewUpdates(reviewCli.loadAndValidateReviews([review], { context }), { context });
    const guide = path.join(bridgeDest, 'en.json');
    const before = fs.readFileSync(guide, 'utf8');
    const reader = path.join(bridgeDest, 'page-reader.json');
    const labels = JSON.parse(fs.readFileSync(reader, 'utf8'));
    labels.en[0] = 'Another reviewer’s wording';
    fs.writeFileSync(reader, JSON.stringify(labels));
    expect(() => reviewCli.applyReviewPlan(plan, { root: tmp })).toThrow(/Translation changed/);
    expect(fs.readFileSync(guide, 'utf8')).toBe(before);
    expect(JSON.parse(fs.readFileSync(reader, 'utf8'))).toEqual(labels);
  });

  it('atomically updates bridge/<lang>.json and extra-glosses.json on --apply, preserves keys/formatting, and rejects PII', () => {
    const { tmp, bridgeDest, writeReview } = makeTempWorkspace();
    const edition = reviewCli.computeCurrentEdition(tmp);

    const enBefore = fs.readFileSync(path.join(bridgeDest, 'en.json'), 'utf8');
    const ptKeysBefore = Object.keys(JSON.parse(fs.readFileSync(path.join(bridgeDest, 'pt.json'), 'utf8')));
    const faKeysBefore = Object.keys(JSON.parse(fs.readFileSync(path.join(bridgeDest, 'fa.json'), 'utf8')));
    const extraBeforeObj = JSON.parse(fs.readFileSync(path.join(bridgeDest, 'extra-glosses.json'), 'utf8'));

    const ptFile = writeReview('apply-pt.json', {
      format: 'pae-language-review-v1',
      edition,
      language: 'pt',
      items: [
        { id: 'text.privacyNotice', result: 'words', note: 'Você decide o que compartilhar.' },
      ],
    });
    const faFile = writeReview('apply-fa.json', {
      format: 'pae-language-review-v1',
      edition,
      language: 'fa',
      items: [
        { id: 'text.privacyNotice', result: 'words', note: 'شما تصمیم می‌گیرید چه چیزی را به اشتراک بگذارید.' },
        { id: 'text.voiceNote', result: 'words', note: 'صدای انگلیسی همراه درس‌هاست و پخش فارسی به صدای دستگاه بستگی دارد.' },
        { id: 'word.name', result: 'words', note: 'نام کامل' },
      ],
    });
    const kmFile = writeReview('apply-km.json', {
      format: 'pae-language-review-v1',
      edition,
      language: 'km',
      items: [
        { id: 'text.voiceNote', result: 'words', note: 'ឃ្លាសំខាន់ៗ និងការណែនាំមូលដ្ឋានមានសំឡេងថតទុកជាភាសាខ្មែរ។' },
        { id: 'word.hlth-01', result: 'both', note: 'ខ្ញុំត្រូវការអ្នកបកប្រែភាសារបស់ខ្ញុំ។' },
        { id: 'word.work-05', result: 'words', note: 'តើខ្ញុំអាចប្តូរវេនការងារបានទេ?' },
      ],
    });

    const stdout = execFileSync(process.execPath, [
      cliPath, '--apply', '--root=' + tmp, ptFile, faFile, kmFile,
    ], { encoding: 'utf8' });

    expect(stdout).toContain('[APPLY]');
    expect(stdout).toContain('node dev-tools/build_pae_bridge_audio.cjs');
    expect(stdout).toContain('node dev-tools/build_pae_study.cjs');
    expect(stdout).toContain('node dev-tools/mirror_deliverables.cjs');
    expect(stdout).toContain('node dev-tools/package_pae_pilot.cjs');

    // Verify exact updates, 2-space pretty formatting, LF, trailing newline, and unchanged key sets.
    const ptRaw = fs.readFileSync(path.join(bridgeDest, 'pt.json'), 'utf8');
    const ptAfter = JSON.parse(ptRaw);
    expect(ptAfter.privacyNotice).toBe('Você decide o que compartilhar.');
    expect(Object.keys(ptAfter)).toEqual(ptKeysBefore);
    expect(ptRaw).toBe(JSON.stringify(ptAfter, null, 2) + '\n');
    expect(ptRaw.includes('\r\n')).toBe(false);

    const faRaw = fs.readFileSync(path.join(bridgeDest, 'fa.json'), 'utf8');
    const faAfter = JSON.parse(faRaw);
    expect(faAfter.privacyNotice).toBe('شما تصمیم می‌گیرید چه چیزی را به اشتراک بگذارید.');
    expect(Object.keys(faAfter)).toEqual(faKeysBefore);
    expect(faRaw).toBe(JSON.stringify(faAfter, null, 2) + '\n');

    const extraRaw = fs.readFileSync(path.join(bridgeDest, 'extra-glosses.json'), 'utf8');
    const extraAfter = JSON.parse(extraRaw);
    expect(extraAfter.fa.voiceNote).toBe('صدای انگلیسی همراه درس‌هاست و پخش فارسی به صدای دستگاه بستگی دارد.');
    expect(extraAfter.fa.meaning.name).toBe('نام کامل');
    expect(extraAfter.km.voiceNote).toBe('ឃ្លាសំខាន់ៗ និងការណែនាំមូលដ្ឋានមានសំឡេងថតទុកជាភាសាខ្មែរ។');
    expect(extraAfter.km.libraryNote).toBeUndefined();
    expect(extraAfter.km.meaning['hlth-01']).toBe('ខ្ញុំត្រូវការអ្នកបកប្រែភាសារបស់ខ្ញុំ។');
    expect(extraAfter.km.meaning['work-05']).toBe('តើខ្ញុំអាចប្តូរវេនការងារបានទេ?');
    expect(Object.keys(extraAfter)).toEqual(Object.keys(extraBeforeObj));
    for (const code of reviewCli.EXTRA_LANGUAGES) {
      expect(Object.keys(extraAfter[code].meaning)).toEqual(Object.keys(extraBeforeObj[code].meaning));
    }
    expect(extraRaw).toBe(JSON.stringify(extraAfter, null, 2) + '\n');

    // Unrelated files untouched and no leftover temp files.
    expect(fs.readFileSync(path.join(bridgeDest, 'en.json'), 'utf8')).toBe(enBefore);
    expect(fs.readdirSync(bridgeDest).filter(name => name.includes('.tmp-'))).toEqual([]);

    // Re-running with identical inputs is idempotent (0 writes).
    const secondValidated = reviewCli.loadAndValidateReviews([ptFile, faFile, kmFile], { root: tmp });
    const secondPlan = reviewCli.planReviewUpdates(secondValidated, { root: tmp });
    expect(secondPlan.textUpdates).toHaveLength(0);
    expect(secondPlan.unchangedUpdates).toHaveLength(7);
    const secondApply = reviewCli.applyReviewPlan(secondPlan, { root: tmp });
    expect(secondApply.writtenFiles).toEqual([]);

    // Rejects potential PII in replacement text with zero partial writes across staged files.
    const piiPt = writeReview('pii-pt.json', {
      format: 'pae-language-review-v1',
      edition,
      language: 'pt',
      items: [{ id: 'text.home', result: 'words', note: 'Início atualizado' }],
    });
    const piiFa = writeReview('pii-fa.json', {
      format: 'pae-language-review-v1',
      edition,
      language: 'fa',
      items: [{ id: 'text.home', result: 'words', note: 'Contact student@example.org for help' }],
    });
    const piiValidated = reviewCli.loadAndValidateReviews([piiPt, piiFa], { root: tmp });
    const piiPlan = reviewCli.planReviewUpdates(piiValidated, { root: tmp });
    expect(() => reviewCli.applyReviewPlan(piiPlan, { root: tmp })).toThrow(/potential PII/i);
    expect(fs.readFileSync(path.join(bridgeDest, 'pt.json'), 'utf8')).toBe(ptRaw);
    expect(fs.readFileSync(path.join(bridgeDest, 'fa.json'), 'utf8')).toBe(faRaw);
  });

  it('handles English audio advisories, choice both-flags, empty queue markdown, and CLI flag errors', () => {
    const { tmp, writeReview } = makeTempWorkspace();
    const edition = reviewCli.computeCurrentEdition(tmp);

    // Clear-only review produces an empty re-recording queue cleanly.
    const clearFile = writeReview('clear-only.json', {
      format: 'pae-language-review-v1',
      edition,
      language: 'en',
      items: [{ id: 'text.home', result: 'clear', note: '' }],
    });
    const clearPlan = reviewCli.planReviewUpdates(reviewCli.loadAndValidateReviews([clearFile], { root: tmp }), { root: tmp });
    expect(reviewCli.formatQueueMarkdown(clearPlan)).toContain('_No audio items flagged for re-recording._');

    // English spoken text update (including text.intro -> startintro.mp3) + English prelit/phrase words + choice "both" + Markdown pipe escaping.
    const enFile = writeReview('en-mixed.json', {
      format: 'pae-language-review-v1',
      edition,
      language: 'en',
      items: [
        { id: 'text.intro', result: 'words', note: 'Start learning today while you wait' },
        { id: 'text.goal', result: 'words', note: 'What do you want to practice?' },
        { id: 'word.name', result: 'both', note: 'Check pause | slow down' },
        { id: 'word.hlth-01', result: 'sound', note: 'Clearer opening' },
        { id: 'choice.answer-01', result: 'both', note: 'Say "Bus number two."' },
      ],
    });
    const enPlan = reviewCli.planReviewUpdates(reviewCli.loadAndValidateReviews([enFile], { root: tmp }), { root: tmp });
    expect(enPlan.textUpdates).toHaveLength(2);
    expect(enPlan.textUpdates.map(u => [u.id, u.englishAudioAdvisory])).toEqual([
      ['text.intro', 'pae_bridge_audio/startintro.mp3'],
      ['text.goal', 'pae_bridge_audio/goal.mp3'],
    ]);
    expect(enPlan.manualReviewItems.map(m => [m.id, m.reason, m.sourceFile])).toEqual([
      ['word.name', 'shared_bank_word', 'dev-tools/pae-study/preliterate_phonics.json'],
      ['choice.answer-01', 'spoken_choice', 'dev-tools/pae-study/bridge/answer-clips.json'],
    ]);
    expect(enPlan.uniqueAudioPaths).toEqual([
      'pae_audio/prelit-sight-01.mp3',
      'pae_bridge_audio/answer-01.mp3',
      'pae_multilingual_audio/en/pb-hlth-01.mp3',
    ]);
    const md = reviewCli.formatQueueMarkdown(enPlan);
    expect(md).toContain('Check pause \\| slow down');
    expect(md).toContain('`pae_audio/prelit-sight-01.mp3`');
    expect(md).toContain('`pae_multilingual_audio/en/pb-hlth-01.mp3`');
    expect(md).toContain('`pae_bridge_audio/answer-01.mp3`');

    // CLI help and invalid flag checks.
    const helpOut = execFileSync(process.execPath, [cliPath, '--help'], { encoding: 'utf8' });
    expect(helpOut).toContain('apply_pae_language_review.cjs');
    expect(helpOut).toContain('--validate-audio');
    for (const badArgs of [[], ['--unknown-flag', clearFile], ['--apply', '--dry-run', clearFile]]) {
      let failed = null;
      try {
        execFileSync(process.execPath, [cliPath, ...badArgs], { encoding: 'utf8', stdio: 'pipe' });
      } catch (err) {
        failed = err;
      }
      expect(failed, badArgs.join(' ')).toBeTruthy();
      expect(failed.status).toBe(1);
    }
  });

  it('validates queued MP3 paths on disk and against audio manifests via --validate-audio', () => {
    const { tmp, writeReview } = makeTempWorkspace();
    const edition = reviewCli.computeCurrentEdition(tmp);

    // Copy real audio bytes for two queued clips, tamper one clip, and omit one clip.
    const copyAudio = rel => {
      const dest = path.join(tmp, rel);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(path.join(repoRoot, rel), dest);
    };
    copyAudio('pae_bridge_audio/so/startintro.mp3');
    copyAudio('pae_bridge_audio/so/privacynotice.mp3');
    const tamperedPath = path.join(tmp, 'pae_bridge_audio', 'fa', 'card-pol-09.mp3');
    fs.mkdirSync(path.dirname(tamperedPath), { recursive: true });
    fs.writeFileSync(tamperedPath, Buffer.concat([Buffer.from('ID3'), Buffer.alloc(1400, 0x22)]));

    const soReview = writeReview('val-so.json', {
      format: 'pae-language-review-v1',
      edition,
      language: 'so',
      items: [
        { id: 'text.intro', result: 'sound', note: 'Check intro' },
        { id: 'text.privacyNotice', result: 'sound', note: 'Check privacy notice' },
      ],
    });
    const faReview = writeReview('val-fa.json', {
      format: 'pae-language-review-v1',
      edition,
      language: 'fa',
      items: [
        { id: 'word.pol-09', result: 'sound', note: 'Check greeting' },
        { id: 'choice.answer-47', result: 'sound', note: 'Check answer 47' },
      ],
    });

    const reportPath = path.join(tmp, 'out', 'validate-report.json');
    const queuePath = path.join(tmp, 'out', 'validate-queue.md');
    const stdout = execFileSync(process.execPath, [
      cliPath,
      '--root=' + tmp,
      '--validate-audio',
      '--report-json=' + reportPath,
      '--queue-md=' + queuePath,
      soReview, faReview,
    ], { encoding: 'utf8' });

    expect(stdout).toContain('Audio validation (--validate-audio): 4 checked · 3 exist · 1 missing · 2 manifestMatch');
    const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
    expect(report.audioValidation).toMatchObject({
      checked: 4,
      exists: 3,
      missing: 1,
      manifestMatch: 2,
      mismatched: 1,
      allValid: false,
    });
    const byPath = new Map(report.audioValidation.entries.map(e => [e.path, e]));
    expect(byPath.get('pae_bridge_audio/so/startintro.mp3')).toMatchObject({ exists: true, missing: false, manifestMatch: true, status: 'ok' });
    expect(byPath.get('pae_bridge_audio/so/privacynotice.mp3')).toMatchObject({ exists: true, missing: false, manifestMatch: true, status: 'ok' });
    expect(byPath.get('pae_bridge_audio/fa/card-pol-09.mp3')).toMatchObject({ exists: true, missing: false, manifestMatch: false, status: 'manifest_mismatch' });
    expect(byPath.get('pae_bridge_audio/answer-47.mp3')).toMatchObject({ exists: false, missing: true, manifestMatch: false, status: 'missing' });

    const queueMd = fs.readFileSync(queuePath, 'utf8');
    expect(queueMd).toContain('## Audio Validation (`--validate-audio`)');
    expect(queueMd).toContain('`manifest_mismatch`');
    expect(queueMd).toContain('`missing`');

    // Restore valid clips and confirm allValid === true.
    copyAudio('pae_bridge_audio/fa/card-pol-09.mp3');
    copyAudio('pae_bridge_audio/answer-47.mp3');
    const validated = reviewCli.loadAndValidateReviews([soReview, faReview], { root: tmp });
    const plan = reviewCli.planReviewUpdates(validated, { root: tmp });
    const cleanCheck = reviewCli.validateQueueAudio(plan, { root: tmp });
    expect(cleanCheck).toMatchObject({
      checked: 4,
      exists: 4,
      missing: 0,
      manifestMatch: 4,
      mismatched: 0,
      allValid: true,
    });
  });

  it('validates, dry-runs, applies, and builds exact selective --force --ids re-record commands for libGuide.* and lesllaNum.* items', () => {
    const { tmp, writeReview } = makeTempWorkspace();
    const edition = reviewCli.computeCurrentEdition(tmp);

    const uiBeforePath = path.join(tmp, 'dev-tools', 'pae-study', 'ui_i18n.json');
    const prelitBeforePath = path.join(tmp, 'dev-tools', 'pae-study', 'preliterate_phonics.json');
    const uiBeforeRaw = fs.readFileSync(uiBeforePath, 'utf8');
    const prelitBeforeRaw = fs.readFileSync(prelitBeforePath, 'utf8');

    const copyAudio = rel => {
      const dest = path.join(tmp, rel);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(path.join(repoRoot, rel), dest);
    };
    copyAudio('pae_bridge_audio/ar/lib-guide-welcome.mp3');
    copyAudio('pae_bridge_audio/ar/leslla-num-money-01.mp3');
    copyAudio('pae_bridge_audio/so/leslla-num-clock-02.mp3');

    const editedArGuide = 'أهلاً بك في مكتبة بورتلاند لتعليم الكبار. اختر هدفك اليومي وابدأ بهدوء.';
    const editedArMath = 'عد الأوراق النقدية على الطاولة. لديك ورقتان من فئة دولار واحد وورقة واحدة من فئة خمسة دولارات.';
    const arFile = writeReview('ar-library-review.json', {
      format: 'pae-language-review-v1',
      edition,
      language: 'ar',
      items: [
        { id: 'libGuide.libGuideWelcome', result: 'words', note: editedArGuide },
        { id: 'lesllaNum.money-01', result: 'both', note: editedArMath },
      ],
    });
    const soFile = writeReview('so-library-review.json', {
      format: 'pae-language-review-v1',
      edition,
      language: 'so',
      items: [
        { id: 'lesllaNum.clock-02', result: 'sound', note: 'Slow down clock reading slightly' },
      ],
    });

    // 1. Dry-run + --validate-audio must not mutate ui_i18n.json or preliterate_phonics.json.
    const reportPath = path.join(tmp, 'out', 'lib-review-report.json');
    const queuePath = path.join(tmp, 'out', 'lib-review-queue.md');
    const dryStdout = execFileSync(process.execPath, [
      cliPath,
      '--root=' + tmp,
      '--validate-audio',
      '--report-json=' + reportPath,
      '--queue-md=' + queuePath,
      arFile, soFile,
    ], { encoding: 'utf8' });

    expect(fs.readFileSync(uiBeforePath, 'utf8')).toBe(uiBeforeRaw);
    expect(fs.readFileSync(prelitBeforePath, 'utf8')).toBe(prelitBeforeRaw);

    const expectedCmd = 'node dev-tools/build_pae_bridge_audio.cjs --force --ids ar/leslla-num-money-01,ar/lib-guide-welcome,so/leslla-num-clock-02';
    expect(dryStdout).toContain(expectedCmd);
    expect(dryStdout).toContain('Audio validation (--validate-audio): 3 checked · 3 exist · 0 missing · 3 manifestMatch');

    const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
    expect(report.selectiveBridgeClipIds).toEqual([
      'ar/leslla-num-money-01',
      'ar/lib-guide-welcome',
      'so/leslla-num-clock-02',
    ]);
    expect(report.selectiveReRecordCommand).toBe(expectedCmd);
    expect(report.audioValidation.allValid).toBe(true);

    const queueMd = fs.readFileSync(queuePath, 'utf8');
    expect(queueMd).toContain('## Selective Re-Recording Command');
    expect(queueMd).toContain(expectedCmd);

    // 2. --apply atomically updates ONLY the targeted keys in ui_i18n.json and preliterate_phonics.json.
    const applyStdout = execFileSync(process.execPath, [
      cliPath,
      '--root=' + tmp,
      '--apply',
      arFile, soFile,
    ], { encoding: 'utf8' });
    expect(applyStdout).toContain('Applied 2 text update(s) across 2 file(s):');
    expect(applyStdout).toContain(expectedCmd);

    const uiAfter = JSON.parse(fs.readFileSync(uiBeforePath, 'utf8'));
    const uiBefore = JSON.parse(uiBeforeRaw);
    expect(uiAfter.languages.ar.strings.libGuideWelcome).toBe(editedArGuide);
    expect(uiAfter.languages.ar.strings.libGuideEsol).toBe(uiBefore.languages.ar.strings.libGuideEsol);
    expect(Object.keys(uiAfter.languages.ar.strings)).toEqual(Object.keys(uiBefore.languages.ar.strings));

    const prelitAfter = JSON.parse(fs.readFileSync(prelitBeforePath, 'utf8'));
    const prelitBefore = JSON.parse(prelitBeforeRaw);
    const moneyAfter = prelitAfter.survivalNumeracy.find(r => r.id === 'money-01');
    const moneyBefore = prelitBefore.survivalNumeracy.find(r => r.id === 'money-01');
    expect(moneyAfter.localizedAudioText.ar).toBe(editedArMath);
    expect(moneyAfter.localizedAudioText.so).toBe(moneyBefore.localizedAudioText.so);
    expect(moneyAfter.audioText).toBe(moneyBefore.audioText);
    expect(prelitAfter.survivalNumeracy).toHaveLength(prelitBefore.survivalNumeracy.length);

    // 3. Reject unknown libGuide / lesllaNum IDs and PII inside proposed text.
    const badIdFile = writeReview('bad-extra-id.json', {
      format: 'pae-language-review-v1',
      edition,
      language: 'ar',
      items: [{ id: 'libGuide.notARealKey', result: 'words', note: 'Bad key' }],
    });
    expect(() => reviewCli.loadAndValidateReviews([badIdFile], { root: tmp })).toThrow(/unknown item id/);

    const piiFile = writeReview('pii-extra.json', {
      format: 'pae-language-review-v1',
      edition,
      language: 'ar',
      items: [{ id: 'libGuide.libGuideEsol', result: 'words', note: 'Email student@example.org for help' }],
    });
    const piiValidated = reviewCli.loadAndValidateReviews([piiFile], { root: tmp });
    const piiPlan = reviewCli.planReviewUpdates(piiValidated, { root: tmp });
    expect(() => reviewCli.applyReviewPlan(piiPlan, { root: tmp, dryRun: false })).toThrow(/potential PII/);
  });
});

describe('PAE Host Bundle Verifier (verify_pae_host_bundle.cjs)', () => {
  const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const verifierPath = path.join(repoRoot, 'dev-tools', 'verify_pae_host_bundle.cjs');
  const hostVerifier = require('../dev-tools/verify_pae_host_bundle.cjs');
  const tempDirs = [];

  afterEach(() => {
    while (tempDirs.length) {
      fs.rmSync(tempDirs.pop(), { recursive: true, force: true });
    }
  });

  function makeTempSiteBundle() {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pae-host-bundle-'));
    tempDirs.push(tmp);
    const siteDir = path.join(tmp, 'site');
    fs.mkdirSync(siteDir, { recursive: true });
    const sumsPath = path.join(tmp, 'SHA256SUMS.txt');

    const validHeaders = [
      '/pae-study.html',
      '  X-Frame-Options: DENY',
      '  Referrer-Policy: no-referrer',
      '  Permissions-Policy: camera=(), microphone=(), geolocation=()',
      '  Cache-Control: no-cache',
      '/pae-library.html',
      '  X-Frame-Options: DENY',
      '  Referrer-Policy: no-referrer',
      '  Permissions-Policy: camera=(), microphone=(self), geolocation=()',
      '  Cache-Control: no-cache',
      '/pae-offline-sw.js',
      '  Cache-Control: no-cache',
      '  X-Content-Type-Options: nosniff',
      '/pae_bridge_audio/*',
      '  Cache-Control: public, max-age=0, must-revalidate',
      '  X-Content-Type-Options: nosniff',
      '/pae_audio/*',
      '  Cache-Control: public, max-age=31536000, immutable',
      '  X-Content-Type-Options: nosniff',
      '/pae_multilingual_audio/*',
      '  Cache-Control: public, max-age=31536000, immutable',
      '  X-Content-Type-Options: nosniff',
      '/pae_prelit_audio/*',
      '  Cache-Control: public, max-age=31536000, immutable',
      '  X-Content-Type-Options: nosniff',
      '',
    ].join('\n');

    const fileMap = new Map([
      ['pae-study.html', Buffer.from('<!doctype html><title>Study</title>\n', 'utf8')],
      ['pae-library.html', Buffer.from('<!doctype html><title>Library</title>\n', 'utf8')],
      ['pae-offline-sw.js', Buffer.from("'use strict'; // sw\n", 'utf8')],
      ['_headers', Buffer.from(validHeaders, 'utf8')],
    ]);

    const bankFixtures = [
      ['pae_audio', [['prelit-sight-01', 'prelit-sight-01.mp3']]],
      ['pae_bridge_audio', [['goal', 'goal.mp3'], ['fa/card-pol-09', 'fa/card-pol-09.mp3']]],
      ['pae_multilingual_audio', [['en/pb-lab-01', 'en/pb-lab-01.mp3']]],
      ['pae_prelit_audio', [['ar/prelit-sight-01', 'ar/prelit-sight-01.mp3']]],
    ];

    for (const [bank, entries] of bankFixtures) {
      const clips = {};
      for (const [clipId, relFile] of entries) {
        const mp3 = Buffer.concat([Buffer.from('ID3'), Buffer.from(clipId), Buffer.alloc(1100, 0x33)]);
        fileMap.set(`${bank}/${relFile}`, mp3);
        clips[clipId] = {
          file: relFile,
          bytes: mp3.length,
          sha256: createHash('sha256').update(mp3).digest('hex'),
        };
      }
      fileMap.set(`${bank}/manifest.json`, Buffer.from(JSON.stringify({ clips }, null, 2) + '\n', 'utf8'));
    }

    const sumLines = [];
    for (const [rel, buf] of fileMap) {
      const dest = path.join(siteDir, rel);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, buf);
      sumLines.push(`${createHash('sha256').update(buf).digest('hex')}  site/${rel}`);
    }
    sumLines.sort();
    fs.writeFileSync(sumsPath, sumLines.join('\n') + '\n', 'utf8');
    return { tmp, siteDir, sumsPath, fileMap };
  }

  it('passes cleanly on a valid site/ bundle via API and CLI (--json) and fails closed on tampered bytes or stray files', () => {
    const { siteDir, sumsPath } = makeTempSiteBundle();
    const res = hostVerifier.verifyLocalSiteBundle({ siteDir, sumsPath });
    expect(res.ok).toBe(true);
    expect(res.sums).toMatchObject({ totalSiteEntries: 13, verified: 13, missing: 0, mismatched: 0, extraFiles: [] });
    expect(res.headers.ok).toBe(true);
    expect(res.totalAudioClips).toBe(5);

    const cliJson = JSON.parse(execFileSync(process.execPath, [
      verifierPath, '--site=' + siteDir, '--sums=' + sumsPath, '--json',
    ], { encoding: 'utf8' }));
    expect(cliJson.ok).toBe(true);
    expect(cliJson.local.sums.verified).toBe(13);

    // Tamper 1 byte in pae-study.html -> fails closed with SHA-256 mismatch
    const studyPath = path.join(siteDir, 'pae-study.html');
    const originalStudy = fs.readFileSync(studyPath);
    fs.writeFileSync(studyPath, Buffer.concat([originalStudy, Buffer.from(' ')]));
    let failed = null;
    try {
      execFileSync(process.execPath, [verifierPath, '--site=' + siteDir, '--sums=' + sumsPath], { encoding: 'utf8', stdio: 'pipe' });
    } catch (err) {
      failed = err;
    }
    expect(failed).toBeTruthy();
    expect(failed.status).toBe(1);
    expect(failed.stdout).toContain('SHA-256 mismatch for site/pae-study.html');
    fs.writeFileSync(studyPath, originalStudy);

    // Tamper an audio clip -> detected in both SHA256SUMS and audio manifest check
    const mp3Path = path.join(siteDir, 'pae_bridge_audio', 'goal.mp3');
    const originalMp3 = fs.readFileSync(mp3Path);
    fs.writeFileSync(mp3Path, Buffer.from('not-an-mp3-anymore'));
    const badAudio = hostVerifier.verifyLocalSiteBundle({ siteDir, sumsPath });
    expect(badAudio.ok).toBe(false);
    expect(badAudio.errors.some(e => e.includes('pae_bridge_audio/goal.mp3'))).toBe(true);
    fs.writeFileSync(mp3Path, originalMp3);

    // Unexpected stray file inside site/ -> fails closed
    fs.writeFileSync(path.join(siteDir, 'stray-debug.txt'), 'oops', 'utf8');
    const withStray = hostVerifier.verifyLocalSiteBundle({ siteDir, sumsPath });
    expect(withStray.ok).toBe(false);
    expect(withStray.sums.extraFiles).toEqual(['stray-debug.txt']);
    fs.rmSync(path.join(siteDir, 'stray-debug.txt'));

    // Optional sibling staff/* verification (e.g. pae-tutor-companion.html & PDF)
    const staffDir = path.join(path.dirname(sumsPath), 'staff');
    fs.mkdirSync(staffDir, { recursive: true });
    const tutorHtmlBuf = Buffer.from('<!doctype html><title>Tutor Companion</title>\n', 'utf8');
    const tutorPdfBuf = Buffer.from('%PDF-1.4\n%%EOF\n', 'utf8');
    fs.writeFileSync(path.join(staffDir, 'pae-tutor-companion.html'), tutorHtmlBuf);
    fs.writeFileSync(path.join(staffDir, 'PAE-Tutor-Companion.pdf'), tutorPdfBuf);
    const baseSums = fs.readFileSync(sumsPath, 'utf8');
    fs.writeFileSync(sumsPath, baseSums +
      `${createHash('sha256').update(tutorHtmlBuf).digest('hex')}  staff/pae-tutor-companion.html\n` +
      `${createHash('sha256').update(tutorPdfBuf).digest('hex')}  staff/PAE-Tutor-Companion.pdf\n`);
    const withStaff = hostVerifier.verifyLocalSiteBundle({ siteDir, sumsPath });
    expect(withStaff.ok).toBe(true);
    expect(withStaff.staff).toEqual({ totalStaffEntries: 2, verified: 2, missing: 0, mismatched: 0 });
    fs.writeFileSync(path.join(staffDir, 'pae-tutor-companion.html'), Buffer.from('tampered', 'utf8'));
    const tamperedStaff = hostVerifier.verifyLocalSiteBundle({ siteDir, sumsPath });
    expect(tamperedStaff.ok).toBe(false);
    expect(tamperedStaff.staff.mismatched).toBe(1);
    expect(tamperedStaff.errors.some(e => e.includes('staff/pae-tutor-companion.html'))).toBe(true);
  });

  it('detects missing security and caching directives in site/_headers', () => {
    const incomplete = [
      '/pae-study.html',
      '  Referrer-Policy: no-referrer',
      '  Permissions-Policy: camera=(), microphone=(self)',
      '/pae-library.html',
      '  X-Frame-Options: DENY',
      '  Cache-Control: no-cache',
      '/pae-offline-sw.js',
      '  Cache-Control: public, max-age=3600',
      '/pae_bridge_audio/*',
      '  Cache-Control: public, max-age=0',
      '',
    ].join('\n');
    const audit = hostVerifier.auditHeadersFile(incomplete, { rawText: true });
    expect(audit.ok).toBe(false);
    expect(audit.errors.some(e => e.includes('/pae-study.html: missing "X-Frame-Options: DENY"'))).toBe(true);
    expect(audit.errors.some(e => e.includes('microphone=()'))).toBe(true);
    expect(audit.errors.some(e => e.includes('/pae-study.html: missing "Cache-Control: no-cache"'))).toBe(true);
    expect(audit.errors.some(e => e.includes('/pae-library.html: missing "Referrer-Policy: no-referrer"'))).toBe(true);
    expect(audit.errors.some(e => e.includes('/pae-offline-sw.js: missing "Cache-Control: no-cache"'))).toBe(true);
    expect(audit.errors.some(e => e.includes('/pae-offline-sw.js: missing "X-Content-Type-Options: nosniff"'))).toBe(true);
    expect(audit.errors.some(e => e.includes('/pae_bridge_audio/*: missing "X-Content-Type-Options: nosniff"'))).toBe(true);
    expect(audit.errors.some(e => e.includes('missing required audio route block: /pae_audio/*'))).toBe(true);
  });

  it('verifies opt-in --live-url parity with mocked fetch (clean pass, byte mismatch, missing header, and non-HTTPS rejection)', async () => {
    const { siteDir, sumsPath, fileMap } = makeTempSiteBundle();
    const makeMockFetch = (overrides = {}) => async url => {
      const rel = url.replace('https://pilot.example.org/', '');
      const override = overrides[rel] || {};
      const body = override.body ?? fileMap.get(rel);
      const isHtml = rel.endsWith('.html');
      const isSw = rel === 'pae-offline-sw.js';
      const defaultHeaders = isHtml
        ? {
            'x-frame-options': 'DENY',
            'referrer-policy': 'no-referrer',
            'permissions-policy': 'camera=(), microphone=()',
            'cache-control': 'no-cache',
          }
        : isSw
          ? { 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff' }
          : { 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' };
      const headers = new Map(Object.entries({ ...defaultHeaders, ...(override.headers || {}) }));
      return {
        status: override.status ?? 200,
        headers: { get: name => headers.get(name.toLowerCase()) || null },
        arrayBuffer: async () => body.buffer.slice(body.byteOffset, body.byteOffset + body.byteLength),
      };
    };

    const passRun = await hostVerifier.runCli(
      ['--site=' + siteDir, '--sums=' + sumsPath, '--live-url=https://pilot.example.org', '--json'],
      { fetchImpl: makeMockFetch() }
    );
    expect(passRun.exitCode).toBe(0);
    expect(passRun.ok).toBe(true);
    expect(passRun.live.checkedCount).toBe(8);
    expect(passRun.live.passedCount).toBe(8);

    // Mismatched remote bytes + missing X-Frame-Options -> fails closed
    const badLive = await hostVerifier.verifyLiveHostBundle('https://pilot.example.org/', {
      siteDir,
      fetchImpl: makeMockFetch({
        'pae-study.html': {
          body: Buffer.from('<!doctype html><title>Stale</title>\n', 'utf8'),
          headers: { 'x-frame-options': '' },
        },
        'pae_bridge_audio/goal.mp3': { status: 404 },
      }),
    });
    expect(badLive.ok).toBe(false);
    expect(badLive.errors.some(e => e.includes('pae-study.html: SHA-256 mismatch'))).toBe(true);
    expect(badLive.errors.some(e => e.includes('pae-study.html: Missing/invalid X-Frame-Options'))).toBe(true);
    expect(badLive.errors.some(e => e.includes('pae_bridge_audio/goal.mp3: Expected HTTP 200, got 404'))).toBe(true);

    // Non-HTTPS URL rejected strictly
    await expect(hostVerifier.verifyLiveHostBundle('http://insecure.example.org', {
      siteDir,
      fetchImpl: makeMockFetch(),
    })).rejects.toThrow(/https:\/\//);
  });
});
