// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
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
    expect(get('input').disabled).toBe(true);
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
      expect(get('#sound').textContent.includes('needs an installed voice')).toBe(!lang.recorded);
    }
    expect(get('input').disabled).toBe(false);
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
    expect(get('input:not([type=radio]),textarea,a,[src],[action],iframe')).toBeNull();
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
    change('#section', 'phrases');
    expect(count()).toBe(23);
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
    expect(count()).toBe(53);
    change('li:not([hidden]) select', 'clear');
    expect(get('li:not([hidden]) textarea').hidden).toBe(true);
    change('#section','phrases');
    expect(count()).toBe(23);
    expect((await exportFile()).items).toEqual([{ id:'word.name', result:'clear', note:'' }]);
    change('#language','pt');
    expect(count()).toBe(22);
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
    expect(row('pt').cells[1].textContent).toContain('49 unchecked');
    expect(row('pt').cells[2].textContent).toContain('240 unchecked');
    expect(row('pt').cells[2].textContent).toContain('1 flagged');
    expect(row('ar').cells[1].textContent).toContain('0 flagged');
    expect(row('ar').cells[2].textContent).toContain('1 flagged');
    expect(row('km').cells[1].textContent).toContain('52 unchecked');
    expect(row('km').cells[2].textContent).toContain('242 unchecked');
    expect(row('ar').querySelector('bdi').dir).toBe('rtl');
    expect(get('#overview').textContent).not.toMatch(/unpublished|Listen again/);
    get('#print-overview').click();
    expect(w.print).toHaveBeenCalledOnce();
    for (const [code, section, filter, size] of [['pt','first','flagged',1], ['ar','words','flagged',1],
      ['km','replies','flagged',1], ['fa','first','pending',52]]) {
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
