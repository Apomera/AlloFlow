import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const script = readFileSync('apps_script/session_mailbox/Code.gs', 'utf8');
const token = 'T'.repeat(40);
const folderMime = 'application/vnd.google-apps.folder';
const owner = () => ({ getEmail: () => 'teacher@example.test' });

// Exercise the actual Drive adapter without credentials or a network. Each
// invocation gets a fresh Apps Script context. Properties and files persist.
function deployment(flags = {}) {
  const files = new Map(), properties = new Map(), requests = [], cache = new Map();
  let sequence = 0, locked = false;
  const props = {
    getProperty: k => properties.get(k) ?? null, setProperty: (k, v) => properties.set(k, String(v)),
    deleteProperty: k => properties.delete(k), getProperties: () => Object.fromEntries(properties),
  };
  const reply = (body, status = 200) => ({
    getResponseCode: () => status, getContentText: () => typeof body === 'string' ? body : JSON.stringify(body),
  });
  function fetch(url, opts) {
    const u = new URL(url);
    const route = /^\/(upload\/)?drive\/v3\/files(?:\/([\w-]+))?$/.exec(u.pathname);
    const id = route?.[2], type = u.searchParams.get('uploadType');
    requests.push({ u, opts, type, id });
    if (!route || u.origin !== 'https://www.googleapis.com' || opts.followRedirects !== false ||
        opts.headers.Authorization !== 'Bearer stub' || !opts.muteHttpExceptions) throw Error('unexpected request');
    if (flags.denied) return reply({ error: { message: 'private detail', reason: flags.denied } }, 403);
    if (opts.method === 'post') {
      let meta, text = '';
      if (type === 'multipart') {
        const boundary = opts.contentType.split('boundary=')[1];
        const parts = Buffer.from(opts.payload).toString().split('--' + boundary);
        meta = JSON.parse(parts[1].split('\r\n\r\n')[1]);
        text = parts[2].slice(parts[2].indexOf('\r\n\r\n') + 4, -2);
      } else meta = JSON.parse(opts.payload);
      const item = { ...meta, id: 'file_' + ++sequence, ownedByMe: true, shared: false,
        trashed: false, createdTime: new Date().toISOString(), text };
      files.set(item.id, item);
      return reply(item);
    }
    if (!id) {
      const q = u.searchParams.get('q');
      const parent = /'([^']+)' in parents/.exec(q)?.[1];
      const name = /and name = '([^']+)'/.exec(q)?.[1];
      const found = [...files.values()].filter(f => f.parents?.includes(parent) && !f.trashed && (!name || f.name === name)
        && (!q.includes("name contains 'submission-'") || f.name.startsWith('submission-')));
      if (flags.pages && name) {
        const page = u.searchParams.get('pageToken');
        if (!page) return reply({ files: [], nextPageToken: 'first' });
        if (page === 'first') return reply({ files: found, nextPageToken: 'more' });
        if (flags.pages === 'cycle') return reply({ files: [], nextPageToken: 'first' });
        return reply({ files: flags.pages === 'duplicate' ? found.map(f => ({ ...f, id: 'file_extra' })) : [] });
      }
      return reply({ files: found });
    }
    const item = files.get(id);
    if (!item) return reply({}, 404);
    if (flags.indexFail && item.name === 'submissions-index.json' && u.searchParams.get('alt') === 'media') return reply({}, 503);
    if (opts.method === 'delete') {
      if (flags.cleanup) return reply({}, 403);
      if (!item.name.startsWith('alloflow-check-')) throw Error('unexpected deletion');
      files.delete(id);
      return reply('', 204);
    }
    if (opts.method === 'patch') {
      if (type === 'media') item.text = Buffer.from(opts.payload).toString();
      else Object.assign(item, JSON.parse(opts.payload));
    }
    return u.searchParams.get('alt') === 'media' ? reply(flags.readFail ? 'truncated' : item.text) : reply(item);
  }
  function context() {
    const ctx = {
      Session: { getActiveUser: owner, getEffectiveUser: owner },
      PropertiesService: { getScriptProperties: () => props },
      LockService: { getScriptLock: () => ({ hasLock: () => locked, tryLock: () => !locked && (locked = true), releaseLock() { locked = false; } }) },
      CacheService: { getScriptCache: () => ({
        get: k => cache.get(k) ?? null, put: (k,v) => cache.set(k,v), remove: k => cache.delete(k),
        getAll: keys => Object.fromEntries(keys.filter(k => cache.has(k)).map(k => [k, cache.get(k)])),
      }) },
      ContentService: { MimeType: { JSON: 'json' }, createTextOutput: text => ({ setMimeType: () => JSON.parse(text) }) },
      ScriptApp: { getOAuthToken: () => 'stub', AuthMode: { FULL: 1 }, getAuthorizationInfo: () => ({ getAuthorizedScopes: () =>
        flags.forms ? ['https://www.googleapis.com/auth/forms'] : ['https://www.googleapis.com/auth/drive.file'] }) },
      Utilities: { getUuid: randomUUID, newBlob: (data, mime, name) => ({
        getBytes: () => [...Buffer.from(data)], getName: () => name, getContentType: () => mime,
      }) },
      UrlFetchApp: { fetch },
    };
    vm.runInNewContext(script.replace("PRECONFIGURED_ADMIN_TOKEN = ''", "PRECONFIGURED_ADMIN_TOKEN = '" + token + "'"), ctx);
    return ctx;
  }
  const call = (a, params = {}) => context().doPost({ postData: { contents: JSON.stringify({ a, admin: token, ...params }) } });
  return { call, context, requests, properties, files };
}

describe('Packets Drive setup with the deployed Full script', () => {
  const url = 'https://script.google.com/macros/s/AKfycbVerifiedMailbox/exec';
  const next = () => new Promise(resolve => setImmediate(resolve));
  function page(flags = {}, delivery) {
    const d = deployment(flags), calls = [];
    const w = new JSDOM(readFileSync('packets-drive.html', 'utf8'), {
      runScripts: 'outside-only', url: 'https://class.example.test/packets-drive.html',
    }).window;
    const $ = id => w.document.getElementById(id);
    w.fetch = async (endpoint, opts) => {
      const body = JSON.parse(opts.body);
      calls.push({ endpoint, body, opts });
      const reply = delivery && (body.a === 'deliver' || body.a === 'deliverform')
        ? await delivery(body) : d.context().doPost({ postData: { contents: opts.body } });
      return { ok: true, json: async () => reply };
    };
    w.eval(readFileSync('packets_quiz_export.js', 'utf8'));
    w.eval(readFileSync('packets_drive_deliver.js', 'utf8'));
    function connect(endpoint = url) {
      $('drive-endpoint').value = endpoint;
      $('drive-token').value = token;
      $('drive-connect').click();
    }
    return { w, $, connect, calls };
  }

  it('keeps Drive locked on a failed probe and retries after the problem is resolved', async () => {
    const flags = { denied: 'insufficientPermissions' };
    const { w, $, connect, calls } = page(flags);
    try {
      connect();
      expect($('drive-endpoint').disabled).toBe(true);
      expect($('drive-token').disabled).toBe(true);
      await next();
      expect($('drive-send-section').hidden).toBe(true);
      expect($('drive-connect-status').textContent).toMatch(/drive-permission/);
      expect($('drive-endpoint').disabled).toBe(false);
      expect(calls.map(c => c.body.a)).toEqual(['hello', 'auth', 'checkdrive']);
      expect(calls[0].body).toEqual({ a: 'hello' });
      delete flags.denied;
      connect();
      await next();
      expect(calls.every(c => c.endpoint === url && c.opts.credentials === 'omit' && c.opts.signal)).toBe(true);
      expect($('drive-connect-status').textContent).toMatch(/Drive storage verified/);
      expect($('drive-send-section').hidden).toBe(false);
      expect($('drive-cap-card').textContent).toContain('Optional permission is off');
      expect($('drive-endpoint').disabled).toBe(true);
      expect($('drive-token').value).toBe('');
      expect($('drive-load-conn').disabled).toBe(true);
      $('drive-send-form').click();
      expect($('drive-form-status').textContent).toContain('Optional Forms access is off');
      expect(calls).toHaveLength(6);
      $('drive-disconnect').click();
      expect($('drive-endpoint').disabled).toBe(false);
      expect($('drive-cap-card').hidden).toBe(true);
      expect(w.localStorage.length).toBe(0);
    } finally { w.close(); }
  });

  it('ignores late responses and never retargets a file when switching mailboxes', async () => {
    let resolveDelivery, resolveRead;
    const { w, $, connect, calls } = page({ forms: true }, () => new Promise(resolve => { resolveDelivery = resolve; }));
    try {
      connect();
      await next();
      expect($('drive-cap-card').textContent).toContain('Authorized');
      const input = $('drive-file');
      Object.defineProperty(input, 'files', { value: [{ name: 'private.txt', size: 4, type: 'text/plain',
        arrayBuffer: () => new Promise(resolve => { resolveRead = resolve; }) }] });
      $('drive-send-file').click();
      $('form-items').value = 'Pick one | A | B';
      $('drive-send-form').click();
      await next();
      expect(calls.at(-1).body.a).toBe('deliverform');
      expect($('drive-send-form').disabled).toBe(true);
      $('drive-disconnect').click();
      connect(url.replace('Verified', 'Second'));
      await next();
      resolveRead(new ArrayBuffer(4));
      resolveDelivery({ ok: true, editUrl: 'https://docs.google.com/forms/d/first/edit' });
      await next();
      expect(calls.map(c => c.body.a)).toEqual(['hello', 'auth', 'checkdrive', 'deliverform', 'hello', 'auth', 'checkdrive']);
      expect($('drive-form-status').textContent).toBe('');
      expect($('drive-form-link').hidden).toBe(true);
      expect($('drive-file-status').textContent).toBe('');
      expect($('drive-send-form').disabled).toBe(false);
      expect($('drive-send-file').disabled).toBe(false);
    } finally { w.close(); }
  });
});

describe('Full mailbox with drive.file only', () => {
  it('uses the prefilled credential, verifies a pinned private folder and cleans up only its own disposable file', () => {
    expect(script).not.toMatch(/\bDriveApp\b/);
    const d = deployment();
    d.context().setupMailboxOwner();
    expect(d.properties.get('admin')).toBe(token);
    expect(d.call('hello').delivery).not.toContain('form');
    expect(d.call('auth').admin).toBe(true);
    expect(d.call('checkdrive', { admin: 'wrong' }).e).toBe('not-admin');
    expect(d.requests).toHaveLength(0);
    expect(d.call('checkdrive')).toMatchObject({ ok: true, drive: true, forms: false });
    const id = d.properties.get('mailbox_folder_id');
    expect([...d.files.keys()]).toEqual([id]);
    expect(d.files.get(id).mimeType).toBe(folderMime);
    expect(d.call('checkdrive').drive).toBe(true);
    expect([...d.files.keys()]).toEqual([id]);
    expect(d.requests.filter(r => r.opts.method === 'delete')).toHaveLength(2);
    expect(d.requests.some(r => r.opts.payload && Buffer.from(r.opts.payload).toString().includes(token))).toBe(false);
    expect(d.call('listsubmissions')).toMatchObject({ ok: true, items: [] });
    d.context().replacePackFileV7('my-file.txt', 'test', 'text/plain');
    d.context().replacePackFileV7('my-file.txt', 'Hi 学生', 'text/plain');
    const file = d.context().findNamedPackFileV7('my-file.txt');
    expect(file.getBlob().getDataAsString()).toBe('Hi 学生');
    file.setTrashed(true);
    expect(d.files.get(file.getId()).trashed).toBe(true);
  });

  it.each([
    [{ denied: 'accessNotConfigured' }, 'drive-disabled'], [{ denied: 'insufficientPermissions' }, 'drive-permission'],
    [{ readFail: true }, 'drive-read'], [{ cleanup: true }, 'drive-cleanup'],
  ])('does not report storage ready for %o', (flags, reason) => {
    const d = deployment(flags);
    expect(d.call('auth').admin).toBe(true);
    expect(d.call('checkdrive')).toEqual({ ok: false, drive: false, e: reason });
    if (flags.readFail) expect(d.files.size).toBe(1);
  });

  it.each([['single', true, undefined], ['duplicate', false, 'drive-duplicate'], ['cycle', false, 'drive-error']])(
    'checks all exact-name Drive pages and rejects only ambiguous or incomplete results (%s)', (pages, ok, error) => {
      const d = deployment({ pages });
      expect(d.call('auth').admin).toBe(true);
      const result = d.call('checkdrive');
      expect(result.drive).toBe(ok);
      expect(result.e).toBe(error);
      expect(d.files.size).toBe(1);
      expect(d.requests.filter(r => r.u.searchParams.has('q'))).toHaveLength(3);
    });

  it('recovers a submission saved during an index outage without resetting previously collected files', () => {
    const flags = {}, d = deployment(flags), pack = 'PK-' + randomUUID(), secret = 'Q'.repeat(32);
    expect(d.call('auth').admin).toBe(true);
    d.context().replacePackFileV7('pack-' + pack + '.json', JSON.stringify({ k: secret }), 'application/json');
    const put = studentName => d.call('putsubmission', {
      admin: undefined, sid: 'SUB-' + randomUUID(), id: pack, k: secret, part: 1, of: 1, data: JSON.stringify({ studentName }),
    });
    const first = put('BlueFox');
    expect(first.ok).toBe(true);
    expect(d.call('listsubmissions', { srcs: [pack] }).items).toHaveLength(1);
    expect(d.call('marksubmissions', { names: [first.filename] }).marked).toBe(1);
    const index = [...d.files.values()].find(f => f.name === 'submissions-index.json');
    const original = index.text;
    flags.indexFail = true;
    const second = put('YellowBird');
    expect(second.ok).toBe(true);
    expect(index.text).toBe(original);
    expect(d.properties.get('mailbox_index_pending')).toBe('1');
    const saved = [...d.files.values()].find(f => f.name === second.filename);
    expect(saved.appProperties).toEqual({ mailboxSource: pack });
    flags.indexFail = false;
    const recovered = d.call('listsubmissions', { srcs: [pack] });
    expect(recovered.complete).toBe(true);
    expect(recovered.items.map(x => x.n)).toEqual([second.filename]);
    expect(d.properties.has('mailbox_index_pending')).toBe(false);
    expect(d.requests.some(r => r.id === saved.id && r.opts.method === 'get')).toBe(false);
    expect(d.call('listsubmissions', { all: true }).items).toHaveLength(2);
    index.text = '{';
    expect(d.call('listsubmissions').e).toBe('drive-index');
    expect(index.text).toBe('{');
  });

  it('requires explicit migration and refuses a shared, missing or non-owned root without replacing it', () => {
    const d = deployment({ forms: true });
    d.properties.set('admin', token);
    expect(d.call('hello').delivery).toContain('form');
    expect(d.call('checkdrive').e).toBe('drive-migration');
    expect(d.files.size).toBe(0);
    d.context().startNewMailboxFolder();
    const id = d.properties.get('mailbox_folder_id'), root = d.files.get(id);
    for (const changes of [{ shared: true }, { ownedByMe: false }, { trashed: true }, { mimeType: 'text/plain' }]) {
      d.files.set(id, { ...root, ...changes });
      expect(d.call('checkdrive').e).toBe('drive-folder');
    }
    d.files.delete(id);
    expect(d.call('checkdrive').e).toBe('drive-folder');
    expect(d.files.size).toBe(0);
    expect(d.properties.get('mailbox_folder_id')).toBe(id);
  });
});
