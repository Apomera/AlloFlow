import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const read = file => readFileSync(file, 'utf8');
const pages = [];
afterEach(() => { for (const w of pages.splice(0)) w.close(); });

function openPage({ url = 'https://packets.test/packets.html', offlineOnly = false, prepare } = {}) {
  const page = new URL(url).pathname.split('/').pop();
  const { window: w } = new JSDOM(read(page), { url, runScripts: 'outside-only' });
  pages.push(w);
  const d = w.document, q = selector => d.querySelector(selector);
  const visit = hash => {
    w.history.replaceState(null, '', hash);
    w.dispatchEvent(new w.HashChangeEvent('hashchange'));
  };
  const search = (selector, value) => {
    const box = q(selector);
    box.value = value;
    box.dispatchEvent(new w.Event('input'));
    return box;
  };
  if (offlineOnly) d.head.insertAdjacentHTML('beforeend', '<meta name="alloflow-offline-only" content="1">');
  if (prepare) prepare(q);
  w.open = vi.fn(() => null);
  w.eval(read('packets-page.js'));
  return { w, d, q, visit, search };
}

function launcher(url, registration = null) {
  const { w, d, q } = openPage({ url });
  const serviceWorker = { getRegistration: vi.fn(async () => registration), register: vi.fn(async () => registration) };
  Object.defineProperty(w.navigator, 'serviceWorker', { value: serviceWorker });
  for (const s of d.querySelectorAll('script[src]:not([src="packets-page.js"])')) w.eval(read(s.getAttribute('src')));
  return { w, serviceWorker, row: q('#offline-launcher-row'), button: q('#offline-launcher-btn'), said: q('#offline-launcher-said') };
}

describe('Standalone practice launcher', () => {
  const url = 'https://packets.test/packets-open.html';
  const worker = (path = 'packets-open-sw.js') => ({
    scope: 'https://packets.test/', active: { scriptURL: 'https://packets.test/' + path, postMessage: vi.fn() },
    unregister: vi.fn(async () => true)
  });

  it.each(['127.0.0.1', 'localhost', '[::1]'])('explains the included launcher without changing the app worker on %s', host => {
    const { serviceWorker, row, button, said } = launcher('http://' + host + ':32173/app/packets-open.html');
    expect(row.hidden).toBe(false);
    expect(button.hidden).toBe(true);
    expect(said.textContent).toMatch(/included.*student file/i);
    button.click();
    expect(serviceWorker.getRegistration).not.toHaveBeenCalled();
    expect(serviceWorker.register).not.toHaveBeenCalled();
  });

  it('keeps file-only launches independent of service workers', () => {
    const { serviceWorker, row } = launcher('file:///kit/packets-open.html');
    expect(row.hidden).toBe(true);
    expect(serviceWorker.getRegistration).not.toHaveBeenCalled();
  });

  it('checks the scope again before either save or remove when another worker takes over', async () => {
    for (const current of [null, worker()]) {
      const { button, serviceWorker, said } = launcher(url, current);
      await vi.waitFor(() => expect(button.dataset.offlineReady).toBe(current ? '1' : '0'));
      const other = worker('sw.js');
      serviceWorker.getRegistration.mockResolvedValue(other);
      button.click();
      await vi.waitFor(() => expect(said.textContent).toMatch(/unavailable/i));
      expect(serviceWorker.register).not.toHaveBeenCalled();
      expect(other.active.postMessage).not.toHaveBeenCalled();
      expect(other.unregister).not.toHaveBeenCalled();
    }
  });

  it('does not treat a similarly named worker or a pending replacement as this launcher', async () => {
    for (const reg of [worker('other-packets-open-sw.js'), { ...worker(), waiting: worker('sw.js').active }]) {
      const { button, serviceWorker, said } = launcher(url, reg);
      await vi.waitFor(() => expect(said.textContent).toMatch(/unavailable/i));
      button.click();
      expect(serviceWorker.register).not.toHaveBeenCalled();
      expect(reg.unregister).not.toHaveBeenCalled();
    }
  });

  it('leaves a broader parent worker alone when a nested standalone launcher is saved', async () => {
    const parent = worker('sw.js');
    const { button, serviceWorker } = launcher('https://packets.test/kit/packets-open.html', parent);
    const own = { scope: 'https://packets.test/kit/', active: { scriptURL: 'https://packets.test/kit/packets-open-sw.js' } };
    serviceWorker.register.mockResolvedValue(own);
    await vi.waitFor(() => expect(button.dataset.offlineReady).toBe('0'));
    button.click();
    await vi.waitFor(() => expect(button.dataset.offlineReady).toBe('1'));
    expect(serviceWorker.register).toHaveBeenCalledWith('packets-open-sw.js', { scope: './' });
    expect(parent.unregister).not.toHaveBeenCalled();
    expect(parent.active.postMessage).not.toHaveBeenCalled();
  });

  it('waits for activation and removes only its own saved launcher', async () => {
    const { w, button, said, serviceWorker } = launcher(url);
    await vi.waitFor(() => expect(button.dataset.offlineReady).toBe('0'));
    const reg = worker(), pending = Object.assign(new w.EventTarget(), reg.active, { state: 'installing' });
    reg.active = null;
    reg.installing = pending;
    serviceWorker.register.mockResolvedValue(reg);
    button.click();
    await vi.waitFor(() => expect(serviceWorker.register).toHaveBeenCalledTimes(1));
    expect(button.dataset.offlineReady).toBe('0');
    expect(said.textContent).not.toMatch(/Ready offline/);
    serviceWorker.getRegistration.mockResolvedValue(reg);
    reg.installing = null;
    reg.active = pending;
    pending.state = 'activated';
    pending.dispatchEvent(new w.Event('statechange'));
    await vi.waitFor(() => expect(button.dataset.offlineReady).toBe('1'));
    button.click();
    await vi.waitFor(() => expect(reg.unregister).toHaveBeenCalledTimes(1));
    expect(reg.active.postMessage).toHaveBeenCalledWith({ type: 'CLEAR_OPEN_CACHE' });
    expect(button.dataset.offlineReady).toBe('0');
    expect(said.textContent).toMatch(/Removed the offline launcher/);
  });
});

describe('Practice file entry', () => {
  it('separates opening, making and reading a file without requiring a popup or saving a preference', () => {
    const { w, d, q, visit } = openPage();
    const shortcuts = q('#practice-files');
    expect(shortcuts.hidden).toBe(false);
    expect(q('#what .showcase-facts')).toBeTruthy();
    expect(q('#practice-file-hint').textContent).toMatch(/Connect.*launcher.*student file separately/);
    expect([...shortcuts.querySelectorAll('a')].map(a => [a.textContent, a.getAttribute('href'), a.target])).toEqual([
      ['Open a saved file (.html)', 'packets-open.html', ''],
      ['Make a quiz', 'packets-quiz-export.html', ''],
      ['Read results (.csv)', 'packets-results.html', '']
    ]);
    for (const hash of ['#practice', '#tools', '#results']) {
      visit(hash);
      expect(shortcuts.hidden).toBe(true);
      visit(q('.guide-back').hash);
      expect(shortcuts.hidden).toBe(false);
      expect(d.activeElement).toBe(q('#guide-question'));
    }
    w.AlloPacketUdl.setLang('ar', { persist: false });
    expect(w.AlloPacketUdl.isRtl()).toBe(true);
    expect(q('#practice-files a').href).toBe('https://packets.test/packets-open.html');
    expect(w.localStorage.length).toBe(0);
    expect(w.open).not.toHaveBeenCalled();
  });

  it('keeps the desktop launcher local and keeps the full set of maker choices', () => {
    const { q, visit } = openPage({ url: 'http://127.0.0.1:31000/app/packets.html' });
    expect(q('#practice-file-hint').textContent).toMatch(/included here/);
    expect(q('#practice-files a').href).toBe('http://127.0.0.1:31000/app/packets-open.html');
    expect(q('#what .how').textContent).not.toContain('Save this launcher');
    expect(q('#what .how a[href="packets-open.html"]').href).toBe(q('#practice-files a').href);
    visit('#more-tools');
    expect(q('.guide-next a[href^="packets-pictures.html"]').hidden).toBe(false);
    visit('#tools');
    expect(q('#more-packs a[href="packets-quiz-export.html"]')).toBeTruthy();
    expect(q('#results a[href="packets-qr.html"]')).toBeTruthy();
  });

  it('keeps omitted tools out of later route changes, directory searches and resets in an offline build', () => {
    const { q, visit, search } = openPage({ offlineOnly: true });
    expect(q('#practice-file-hint').textContent).toMatch(/included here/);
    visit('#teach');
    visit('#more-tools');
    expect(q('.guide-next a[href^="packets-quiz-export.html"]').hidden).toBe(false);
    for (const page of ['packets-pictures.html', 'packets-voice.html']) {
      expect(q('.guide-next a[href^="' + page + '"]').hidden).toBe(true);
      visit('#tools');
      const item = q('#tools a[href="' + page + '"]').closest('li');
      search('#hub-search', item.querySelector('a').textContent);
      expect(item.hidden).toBe(true);
      q('#hub-filter-clear').click();
      expect(item.hidden).toBe(true);
      visit('#more-tools');
    }
  });

  it('finds files in plain language, announces arrow selection and lets composition finish before Enter', () => {
    const { w, q, search } = openPage();
    const find = value => search('#home-quick-find-input', value);
    for (const [words, file] of [['saved file', 'open'], ['write questions', 'quiz-export'], ['returned csv', 'results']]) {
      find(words);
      expect(q('.home-quick-find-link').getAttribute('href')).toBe('packets-' + file + '.html');
    }
    const box = find('reading');
    const key = (key, options) => box.dispatchEvent(new w.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...options }));
    key('ArrowDown');
    const next = q('.home-quick-find-link[aria-current="true"]');
    expect(q('#home-quick-find [role="status"]').textContent).toContain(next.querySelector('strong').textContent);
    const click = vi.spyOn(next, 'click').mockImplementation(() => {});
    expect(key('Enter', { isComposing: true })).toBe(true);
    expect(click).not.toHaveBeenCalled();
    expect(key('Enter')).toBe(false);
    expect(click).toHaveBeenCalledTimes(1);
    key('Escape');
    expect(box.value).toBe('');
  });

  it('jumps to writing without altering the incoming quiz, drafts, export descriptions or paper options', () => {
    const url = 'https://packets.test/packets-quiz-export.html#form-lines=Sample';
    const { q, d, w } = openPage({ url, prepare(q) {
      q('#qe-download-offline').setAttribute('aria-describedby', 'qe-status');
      q('#qe-items').value = '2 + 2 | 3 | *4 | 5';
    } });
    q('#qe-write-questions').click();
    expect(d.activeElement).toBe(q('#qe-title'));
    expect(w.location.href).toBe(url);
    expect(q('#qe-items').value).toBe('2 + 2 | 3 | *4 | 5');
    expect(q('#qe-download-offline').getAttribute('aria-describedby')).toBe('qe-status qe-offline-hint');
    expect(q('#qe-offline-hint').textContent).toMatch(/\.html.*Downloads.*Wi-Fi off.*\.csv/);
    expect(q('#qe-step-3 #qe-download-bubble')).toBeTruthy();
    expect(q('#qe-more-exports #qe-download-paper')).toBeTruthy();
    expect(q('#qe-more-imports #qe-save-json')).toBeTruthy();
    expect(q('#qe-bank').open).toBe(false);
    expect(w.localStorage.length).toBe(0);
  });
});
