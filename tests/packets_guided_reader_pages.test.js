// Exercise the real Packets shell and markup without loading any network resources.
import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const read = file => readFileSync(file, 'utf8');
const makers = ['comprehension', 'morphology', 'grammar', 'quiz-export', 'sel', 'typing'];

async function open(name, opts = {}) {
  const page = 'packets-' + name + '.html';
  const dom = new JSDOM(read(page), { url: 'https://local.test/' + page, runScripts: 'outside-only' });
  const w = dom.window;
  const d = w.document;
  const speech = {
    cancel: vi.fn(), speak: vi.fn(), getVoices: () => [
      { localService: false, lang: 'ar' },
      { localService: true, lang: 'en-US' },
      { localService: true, lang: 'ar-EG' },
    ],
  };
  w.HTMLMediaElement.prototype.pause = vi.fn();
  w.speechSynthesis = speech;
  w.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  if (opts.quiet) w.localStorage.setItem('alloflow-packets-udl/1', JSON.stringify({ srQuiet: true }));
  if (opts.offline) {
    const meta = d.createElement('meta');
    meta.name = 'alloflow-offline-only';
    meta.content = '1';
    d.head.appendChild(meta);
  }
  if (opts.maker) {
    w.fetch = () => Promise.reject(new Error('Offline'));
    w.HTMLElement.prototype.scrollIntoView = vi.fn();
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
  }
  for (const tag of d.querySelectorAll('script[src]')) {
    const src = tag.getAttribute('src');
    if (opts.maker || ['packets-page.js', 'packets_guided_reader.js', 'packets-typing.js'].includes(src)) {
      expect(tag.defer).toBe(true);
      w.eval(read(src));
    }
  }
  if (opts.maker) w.eval(read('packets_docx.js'));
  if (d.readyState === 'loading') await new Promise(resolve => d.addEventListener('DOMContentLoaded', resolve, { once: true }));
  return { w, d, speech, reader: w.AlloPacketGuidedReader, byId: id => d.getElementById(id) };
}

describe('Guided Reader on the Wave 1 Packets pages', () => {
  it.each(makers)('provides one optional reader after the %s heading and honors quiet mode immediately', async name => {
    const { w, d, speech, reader, byId } = await open(name);
    try {
      expect(d.querySelectorAll('link[rel="stylesheet"][href="packets-guided-reader.css"]')).toHaveLength(1);
      expect(d.querySelectorAll('script[src="packets_guided_reader.js"]')).toHaveLength(1);
      expect(d.querySelectorAll('main h1 + [data-udl-comfort-host] #udl-comfort-bar')).toHaveLength(1);
      expect(d.querySelectorAll('#gr-launch-btn')).toHaveLength(1);
      expect(reader.isEnabled()).toBe(false);
      expect(speech.speak).not.toHaveBeenCalled();
      expect(w.localStorage.length).toBe(0);
      byId('udl-comfort-bar').open = true;
      w.AlloPacketUdl.setLang('ar');
      expect(byId('udl-comfort-bar').dir).toBe('rtl');
      expect(byId('gr-launch-btn').lang).toBe('en');
      byId('gr-launch-btn').click();
      expect(d.activeElement).toBe(byId('gr-category-select'));
      byId('gr-btn-next').click();
      expect(d.activeElement).toBe(d.querySelector('h1'));
      d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'g', altKey: true, shiftKey: true, bubbles: true }));
      expect(d.activeElement).toBe(byId('gr-category-select'));
      byId('gr-btn-speak').click();
      expect(speech.speak.mock.calls[0][0].voice.localService).toBe(true);
      reader.setReflow(200);
      byId('gr-btn-quick-jump').click();
      w.AlloPacketUdl.setPref('srQuiet', true);
      expect(reader.isEnabled()).toBe(false);
      expect(reader.isShortcutListenerBound()).toBe(false);
      expect(reader.getReflow()).toBe(100);
      expect(byId('gr-reader-dock').hidden && byId('gr-quick-jump-modal').hidden && byId('gr-launch-btn').hidden).toBe(true);
      expect(speech.cancel).toHaveBeenCalled();
      expect(reader.speakCurrent()).toBe(false);
      expect(speech.speak).toHaveBeenCalledTimes(1);
      w.AlloPacketUdl.setPref('srQuiet', false);
      expect(byId('gr-launch-btn').hidden).toBe(false);
      expect(reader.isEnabled()).toBe(false);
    } finally { w.close(); }
  });

  it('ignores closed menus, unrevealed answers and password values, including when reading a whole section', async () => {
    const { w, d, reader, speech } = await open('typing');
    try {
      const sample = d.createElement('section');
      const label = d.createElement('h2');
      label.textContent = 'Practice';
      const hidden = d.createElement('span');
      hidden.setAttribute('aria-hidden', 'true');
      hidden.textContent = 'answer';
      const password = d.createElement('input');
      password.type = 'password';
      password.value = 'test-only-secret';
      password.setAttribute('aria-label', 'Code');
      const fold = d.createElement('details');
      const summary = d.createElement('summary');
      summary.textContent = 'Hint';
      const child = d.createElement('button');
      child.lang = 'ar';
      child.textContent = 'تدريب';
      fold.append(summary, child);
      sample.append(label, hidden, password, fold);
      d.querySelector('main').append(sample);
      reader.enable();
      expect(reader.collectElements('control')).toContain(summary);
      expect(reader.collectElements('control')).not.toContain(child);
      reader.focusElement(sample, { speak: true });
      expect(speech.speak.mock.calls[0][0].text).toBe('Practice Hint');
      reader.focusElement(password, { speak: true });
      expect(speech.speak.mock.calls[1][0].text).toBe('Code');
      fold.open = true;
      reader.focusElement(child, { speak: true });
      expect(speech.speak.mock.calls[2][0].voice).toMatchObject({ localService: true, lang: 'ar-EG' });
      fold.open = false;
      reader.repeat();
      expect(speech.speak.mock.calls.at(-1)[0].text).not.toContain(child.textContent);
    } finally { w.close(); }
  });

  it('downloads large print and linear documents from the real Comprehension export step without a teacher key', async () => {
    const { w, d, byId } = await open('comprehension', { maker: true });
    try {
      const downloads = [];
      let blob;
      w.URL.createObjectURL = value => { blob = value; return 'blob:sample'; };
      w.URL.revokeObjectURL = vi.fn();
      w.HTMLAnchorElement.prototype.click = function () { downloads.push({ name: this.download, blob }); };
      byId('next-1').click();
      byId('next-2').click();
      expect(byId('step-3').hidden).toBe(false);
      const status = byId('worksheet-status');
      expect(status.getAttribute('role')).toBe('status');
      for (const button of d.querySelectorAll('[data-reading-copy], #download-docx')) {
        button.click();
        await new Promise(resolve => w.setTimeout(resolve, 1));
        expect(status.textContent).toContain('Download started');
        const saved = downloads.pop();
        expect(status.textContent).toContain(saved.name);
        const bytes = await new Promise((resolve, reject) => {
          const r = new w.FileReader();
          r.onload = () => resolve(Buffer.from(r.result));
          r.onerror = reject;
          r.readAsArrayBuffer(saved.blob);
        });
        // packets_zip uses STORE, so inspect the actual document body in the downloaded file.
        const raw = bytes.toString('utf8');
        const text = saved.name.endsWith('.txt') ? raw : raw.match(/<w:document\b[\s\S]+?<\/w:document>/)?.[0];
        expect(text?.includes('[P1]')).toBe(true);
        expect(text.includes('Comprehension Strategy Questions')).toBe(true);
        expect(text.includes('Click a Sentence')).toBe(false);
        const teacher = button.id === 'download-docx';
        expect(text.includes('Answer Key')).toBe(teacher);
        expect(text.includes('Teacher Oral Discussion')).toBe(teacher);
        if (button.dataset.readingCopy === 'large') {
          expect(text.includes('w:sz w:val="40"')).toBe(true);
          expect(raw.includes('Atkinson Hyperlegible')).toBe(true);
        } else if (button.dataset.readingCopy === 'braille') {
          expect(text.includes('<w:tbl>')).toBe(false);
          expect(text.includes('Heading1')).toBe(true);
          expect(text.includes('Heading2')).toBe(true);
        } else if (button.dataset.readingCopy === 'text') {
          expect(saved.name).toMatch(/\.txt$/);
          expect(text.includes('## Passage')).toBe(true);
          expect(text.includes('   A. ')).toBe(true);
        }
      }
      expect(d.querySelectorAll('[data-reading-copy]')).toHaveLength(3);
    } finally { w.close(); }
  });

  it('works offline with a saved quiet preference and gives keyboard corrections without recording keystrokes', async () => {
    const { w, d, reader, byId, speech } = await open('typing', { offline: true, quiet: true });
    try {
      expect(d.querySelector('meta[http-equiv="Content-Security-Policy"]').content).toContain("connect-src 'none'");
      expect(d.querySelectorAll('style, [style], script:not([src])')).toHaveLength(0);
      expect(byId('typing-more').hidden).toBe(true);
      expect(byId('gr-launch-btn').hidden).toBe(true);
      expect(reader.enable()).toBe(false);
      const entry = byId('typing-entry');
      const check = byId('typing-check');
      const model = byId('typing-model');
      const set = byId('typing-set');
      const feedback = byId('typing-feedback');
      const enter = () => entry.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      expect(feedback.getAttribute('role')).toBe('status');
      entry.value = 'san';
      enter();
      expect(feedback.textContent).toContain('lowercase u');
      expect([entry.selectionStart, entry.selectionEnd]).toEqual([1, 2]);
      expect(entry.getAttribute('aria-invalid')).toBe('true');
      byId('typing-clear').click();
      expect(entry.value).toBe('');
      expect(d.activeElement).toBe(entry);
      for (const option of set.options) {
        set.value = option.value;
        set.dispatchEvent(new w.Event('change'));
        for (let i = 1; i <= 3; i++) {
          expect(byId('typing-step').textContent).toBe('Line ' + i + ' of 3');
          entry.value = model.textContent;
          enter();
          expect(check.textContent).toBe(i === 3 ? 'Practice again' : 'Next line');
          expect(d.activeElement).toBe(check);
          check.click();
          expect(d.activeElement).toBe(entry);
          expect(entry.value).toBe('');
        }
        expect(byId('typing-step').textContent).toBe('Line 1 of 3');
      }
      expect(w.localStorage.length).toBe(1);
      expect(speech.speak).not.toHaveBeenCalled();
    } finally { w.close(); }
  });
});
