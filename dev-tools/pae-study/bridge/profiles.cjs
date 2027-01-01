'use strict';

// Never persist a PIN, a name, a voice sample, or a shared-device guest visit.
// Encrypted profiles keep their key in this tab only. Local backups use the same envelope.
module.exports = function profiles(window, model, onProblem) {
  const prefix = 'alloflow.pae.bridge.v1.';
  const avatars = ['bus', 'morning', 'school', 'pay', 'phone', 'thanks', 'clock', 'rent', 'directions', 'name', 'welcome', 'office'];
  let id = '', key = null, salt = '', expected = null, pending = Promise.resolve();
  let failed = false;
  const normalizeCode = input => String(input).trim().replace(/[٠-٩۰-۹០-៩０-９]/g, digit => String(digit.charCodeAt(0) & 15));
  function read(name) {
    try { return window.localStorage.getItem(prefix + name); }
    catch (_) { return null; }
  }
  function write(name, text) {
    try {
      if (text === null) window.localStorage.removeItem(prefix + name);
      else window.localStorage.setItem(prefix + name, text);
      return true;
    } catch (_) { return false; }
  }
  function info(name) {
    const raw = read(name);
    if (raw === null) return null;
    try {
      const row = JSON.parse(raw);
      return { name, locked: row.type !== 'local', invalid: !['local', 'locked'].includes(row.type) };
    } catch (_) { return { name, locked: true, invalid: true }; }
  }
  const list = () => avatars.map((name, i) => {
    const item = info(name);
    return item && { ...item, number: i + 1 };
  }).filter(Boolean);
  const vacant = () => avatars.find(name => read(name) === null);
  // Keep a loaner visit a loaner even if storage is unavailable, or another
  // tab changes the device preference while this learner is practicing.
  let sharedHere = false;
  const shared = () => sharedHere || read('shared') === '1';
  function setShared(on) {
    const cleared = write('last', null);
    const saved = write('shared', on ? '1' : null);
    sharedHere = !!on || !cleared || !saved;
    return cleared && saved;
  }
  const b64 = data => {
    let text = '';
    const bytes = new Uint8Array(data);
    for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192));
    return window.btoa(text);
  };
  const unb64 = value => Uint8Array.from(window.atob(value), c => c.charCodeAt(0));
  const random = size => window.crypto.getRandomValues(new Uint8Array(size));
  async function derive(code, encodedSalt) {
    const pin = normalizeCode(code);
    const bytes = unb64(encodedSalt);
    if (!/^\d{6}$/.test(pin) || bytes.length !== 16) throw Error('Invalid code');
    const subtle = window.crypto.subtle;
    const root = await subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveKey']);
    return subtle.deriveKey({ name: 'PBKDF2', salt: bytes, iterations: 600000, hash: 'SHA-256' },
      root, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function wrap(raw, secret, encodedSalt) {
    if (!secret) return JSON.stringify({ format: 'pae-practice-v1', type: 'local', progress: JSON.parse(raw) });
    const iv = random(12);
    const data = await window.crypto.subtle.encrypt({ name: 'AES-GCM', iv }, secret, new TextEncoder().encode(raw));
    return JSON.stringify({ format: 'pae-practice-v1', type: 'locked', salt: encodedSalt, iv: b64(iv), data: b64(data) });
  }
  async function decode(text, code) {
    if (!text || text.length > 1500000) throw Error('Invalid backup');
    const row = JSON.parse(text);
    if (row.format !== 'pae-practice-v1') throw Error('Unknown backup');
    if (row.type === 'local') return { progress: model.restore(row.progress), key: null, salt: '' };
    if (row.type !== 'locked' || unb64(row.iv).length !== 12) throw Error('Unknown profile');
    const secret = await derive(code, row.salt);
    const result = await window.crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(row.iv) }, secret, unb64(row.data));
    return { progress: model.restore(JSON.parse(new TextDecoder().decode(result))), key: secret, salt: row.salt };
  }
  function reset(name = '') {
    id = name;
    expected = null;
    failed = false;
    key = null;
    salt = '';
  }
  function report(reason) {
    if (failed) return;
    failed = true;
    onProblem(reason);
  }
  function persist(name, encoded) {
    if (id !== name || failed) return false;
    if (read(name) !== expected) { report('lost'); return false; }
    if (!write(name, encoded)) { report('volatile'); return false; }
    expected = encoded;
    if (!shared() && !key) write('last', name);
    return true;
  }
  function save(p) {
    if (!p.goal || !id || failed) return pending;
    const name = id;
    // Flush ordinary profiles synchronously, including when a mobile tab is suspended.
    if (!key) {
      persist(name, JSON.stringify({ format: 'pae-practice-v1', type: 'local', progress: p }));
      return pending;
    }
    const raw = JSON.stringify(p), secret = key, sessionSalt = salt;
    pending = pending.then(async () => persist(name, await wrap(raw, secret, sessionSalt))).catch(() => report('volatile'));
    return pending;
  }
  async function protect(p, code) {
    await pending;
    const newSalt = b64(random(16));
    const secret = await derive(code, newSalt);
    if (!id || failed) throw Error('Could not save');
    if (p.goal) {
      const encoded = await wrap(JSON.stringify(p), secret, newSalt);
      if (read(id) !== expected || !write(id, encoded)) throw Error('Could not save');
      expected = encoded;
    }
    key = secret;
    salt = newSalt;
    setShared(true);
  }
  async function open(name, code, current = () => true) {
    await pending;
    if (!avatars.includes(name)) throw Error('Unknown profile');
    const raw = read(name);
    const state = await decode(raw, code);
    // A code prompt belongs to a protected profile. Another tab can remove
    // that profile and reuse its slot while the prompt is still open.
    if (code !== undefined && !state.key) throw Error('Profile changed');
    if (!current() || read(name) !== raw) throw Error('Visit ended');
    reset(name);
    expected = raw;
    key = state.key;
    salt = state.salt;
    if (!shared() && !key) write('last', name);
    return state.progress;
  }
  async function recover(text, code, current = () => true) {
    await pending;
    const state = await decode(text, code);
    if (!current()) throw Error('Visit ended');
    const slot = vacant();
    if (!slot) throw Error('No empty profile');
    // Encrypt a plain backup before writing a single byte to a loaner.
    // A guest preview uses model.restore directly and never comes here.
    if (!state.key && code) {
      state.salt = b64(random(16));
      state.key = await derive(code, state.salt);
    }
    const clean = await wrap(JSON.stringify(state.progress), state.key, state.salt);
    if (!current() || (!state.key && shared()) || read(slot) !== null || !write(slot, clean)) throw Error('Could not restore');
    reset(slot);
    key = state.key;
    salt = state.salt;
    expected = clean;
    if (key) setShared(true);
    else if (!shared()) write('last', slot);
    return state.progress;
  }
  const backup = p => wrap(JSON.stringify(p), key, salt);
  async function erase() {
    await pending;
    if (!id || read(id) !== expected || !write(id, null)) return false;
    if (read('last') === id) write('last', null);
    reset();
    return true;
  }
  function last() {
    const name = read('last');
    return !shared() && avatars.includes(name) && !info(name)?.locked && read(name) ? name : '';
  }
  function changed() {
    if (id && expected !== read(id)) { report('lost'); return true; }
    return false;
  }
  return {
    list, vacant, shared, setShared, last, reset, save, open, protect, backup, recover, erase, changed, normalizeCode,
    get name() { return id; }, get locked() { return !!key; }, get failed() { return failed; },
    get supported() { return !!window.crypto?.subtle; }, flush: () => pending
  };
};
