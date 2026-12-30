// Shared by the dedicated teacher worker and the folder checker. Invitations,
// drafts, returns and teacher records are never inputs to this installer.
(function (root) {
  'use strict';
  const FORMAT = 'alloflow-teaching-kit/1';
  const INVENTORY = 'kit-inventory.js';
  const PREFIX = 'window.AlloTeachingKitInventory=';
  const SHELL = ['index.html', 'kit.css', 'kit-store.js', 'kit-data.js', 'kit.js', 'kit.webmanifest'];
  const TOOLS = { 'packets-comprehension.html': 'reading', 'packets-math-practice.html': 'math', 'packets-results.html': 'review' };
  const SUBJECTS = Object.values(TOOLS);
  function validPath(name) {
    if (SHELL.includes(name)) return true;
    if (typeof name !== 'string' || !/^program\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-][A-Za-z0-9_.-]*$/.test(name) || name.includes('..')) return false;
    if (name.endsWith('.html')) return /^program\/packets-[a-z0-9-]+\.html$/.test(name);
    return /\.(js|css|svg|png|woff2?|webp|txt|md|gif|jpe?g|mp3|wav|ogg)$/.test(name);
  }
  function validate(manifest) {
    const list = manifest && manifest.files;
    if (!manifest || manifest.format !== FORMAT || !/^[a-z0-9][a-z0-9.-]{0,63}$/.test(manifest.version || '') ||
        !Array.isArray(list) || !list.length || list.length > 10000) throw Error('Unknown teacher kit. Use a complete release from your school.');
    let bytes = 0;
    const names = new Set();
    for (const file of list) {
      if (!file || !validPath(file.path) || names.has(file.path) || !Number.isSafeInteger(file.bytes) ||
          file.bytes < 1 || file.bytes > 25 * 1024 * 1024 || !/^[a-f0-9]{64}$/.test(file.sha256)) {
        throw Error('The teacher kit has a missing, duplicate or unexpected file entry.');
      }
      names.add(file.path);
      bytes += file.bytes;
    }
    for (const name of SHELL.concat(Object.keys(TOOLS).map(page => 'program/' + page))) {
      if (!names.has(name)) throw Error('Missing required file ' + name);
    }
    if (manifest.bytes !== bytes) throw Error('The kit size does not match its file list.');
    return manifest;
  }
  function encode(manifest) { return PREFIX + JSON.stringify(validate(manifest)) + ';\n'; }
  function decode(text) {
    const s = text.trim();
    if (s.length > 3000000 || !s.startsWith(PREFIX) || !s.endsWith(';')) throw Error('The file list did not download correctly.');
    return validate(JSON.parse(s.slice(PREFIX.length, -1)));
  }
  async function sameFile(file, body, crypto) {
    if (!body || body.byteLength !== file.bytes) return false;
    const hash = await crypto.subtle.digest('SHA-256', body);
    return Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2, '0')).join('') === file.sha256;
  }
  async function checkFiles(manifest, read, crypto, progress) {
    validate(manifest);
    if (!crypto || !crypto.subtle) throw Error('This browser cannot check saved files. Use a current browser.');
    const missing = [], changed = [];
    let count = 0;
    for (const file of manifest.files) {
      try {
        const bytes = await read(file.path);
        if (!bytes) missing.push(file.path);
        else if (!await sameFile(file, bytes, crypto)) changed.push(file.path);
      } catch (_) { missing.push(file.path); }
      if (progress) progress(++count, manifest.files.length);
    }
    return { missing, changed, ok: !missing.length && !changed.length };
  }
  function createStore(env) {
    const base = new URL(env.scope);
    if (!base.pathname.endsWith('/teacher-kit/')) throw Error('Keep teacher tools in their own teacher-kit folder.');
    const url = key => new URL(key, base).href;
    const prefix = 'alloflow-teacher-kit:' + base.pathname + ':';
    const storage = env.caches;
    const stateKey = url('_installed');
    const response = (text, type) => new Response(text, { headers: { 'Content-Type': type, 'Cache-Control': 'no-store' } });
    const inventory = (cache) => cache.match(url(INVENTORY)).then(async r => {
      if (!r) throw Error('The saved file list is missing. Connect to your school and prepare the tools again.');
      return decode(await r.text());
    });
    const checked = slot => !!(slot && slot.audited && SUBJECTS.every(subject => slot.checked && slot.checked[subject]));
    const owned = slot => slot && typeof slot.cache === 'string' && slot.cache.startsWith(prefix + 'files-');
    async function readState() {
      const res = await (await storage.open(prefix + 'status')).match(stateKey);
      if (!res) return {};
      const state = await res.json();
      if ([state.current, state.previous, state.pending].some(slot => slot && !owned(slot))) throw Error('Unrecognized installation. Ask your school for help.');
      return state;
    }
    async function writeState(state) {
      await (await storage.open(prefix + 'status')).put(stateKey, response(JSON.stringify(state), 'application/json'));
    }
    async function publicFile(path) {
      // Some school servers canonicalize /index.html to / and /page.html to /page.
      // Request that exact in-scope alternative ourselves. Never follow a redirect.
      const paths = [path];
      if (path.endsWith('.html')) paths.push(path === 'index.html' ? '' : path.slice(0, -5));
      for (const candidate of paths) {
        try {
          const res = await env.fetch(url(candidate), { cache: 'no-store', credentials: 'omit', redirect: 'error' });
          if (res && res.ok && !res.redirected) return res;
        } catch (_) {}
      }
      throw Error('Missing kit file ' + path + '. Check the connection to your school.');
    }
    async function newest() { return decode(await (await publicFile(INVENTORY)).text()); }
    function snapshot(state) {
      const slot = state.current;
      return {
        version: slot && slot.version, bytes: slot && slot.bytes, ready: checked(slot), checked: slot && slot.checked,
        audited: !!(slot && slot.audited), previous: state.previous && state.previous.version
      };
    }
    async function remove(slot) {
      if (owned(slot)) await storage.delete(slot.cache).catch(() => false);
    }
    async function status(state) {
      const result = snapshot(state);
      if (state.pending) {
        const slot = state.pending;
        const count = (await (await storage.open(slot.cache)).keys()).length;
        result.pending = { version: slot.version, remaining: Math.max(0, slot.count - count), count: slot.count };
      }
      if (state.current) {
        const cache = await storage.open(state.current.cache);
        try {
          const list = await inventory(cache);
          const present = new Set((await cache.keys()).map(r => r.url));
          result.missing = list.files.filter(f => !present.has(url(f.path))).map(f => f.path);
        } catch (_) { result.missing = [INVENTORY]; }
        if (result.missing.length) {
          result.ready = result.audited = state.current.audited = false;
          result.checked = state.current.checked = {};
          await writeState(state);
        }
      }
      return result;
    }
    async function install(state, req, progress) {
      const manifest = await newest();
      if (req.version !== manifest.version) throw Error('The school kit changed. Check the new size and try again.');
      const inventoryText = encode(manifest);
      const needed = manifest.bytes + new TextEncoder().encode(inventoryText).length;
      const resume = state.pending && state.pending.version === manifest.version;
      if (!resume && Number.isFinite(req.available) && req.available < needed) throw Error('Not enough room for the new tools. Keep the working copy and free space before retrying.');
      const id = resume ? state.pending.cache : prefix + 'files-' + manifest.version + '-' + env.crypto.randomUUID();
      const fresh = { cache: id, version: manifest.version, bytes: needed, count: manifest.files.length, checked: {}, installedBy: req.boot, audited: false };
      try {
        const stale = state.pending;
        state.pending = fresh;
        await writeState(state);
        if (!resume) await remove(stale);
        const cache = await storage.open(id);
        let count = 0;
        for (const file of manifest.files) {
          if (resume) {
            const partial = await cache.match(url(file.path));
            if (partial && await sameFile(file, await partial.arrayBuffer(), env.crypto)) {
              progress(++count, manifest.files.length);
              continue;
            }
          }
          const res = await publicFile(file.path);
          const body = await res.arrayBuffer();
          if (!await sameFile(file, body, env.crypto)) throw Error('The file is incomplete or from another version. Check ' + file.path);
          const headers = new Headers();
          for (const name of ['Content-Type', 'Content-Security-Policy', 'Permissions-Policy', 'X-Frame-Options', 'X-Content-Type-Options', 'Referrer-Policy']) {
            if (res.headers.has(name)) headers.set(name, res.headers.get(name));
          }
          await cache.put(url(file.path), new Response(body, { headers }));
          progress(++count, manifest.files.length);
        }
        await cache.put(url(INVENTORY), response(inventoryText, 'text/javascript;charset=utf-8'));
        if ((await inventory(cache)).version !== fresh.version || (await cache.keys()).length !== manifest.files.length + 1) {
          throw Error('The browser could not keep all the files. Free space before trying again.');
        }
        // Only this final operation changes which release answers requests.
        // A terminated worker or a refused write leaves the old pointer intact.
        const previous = checked(state.current) ? state.current : state.previous || state.current;
        await writeState({ current: fresh, previous });
        for (const slot of [state.current, state.previous]) if (slot !== previous) await remove(slot);
        return snapshot({ current: fresh, previous });
      } catch (err) {
        if (err && err.name === 'QuotaExceededError') throw Error('Storage filled during setup. Nothing was switched. Free space and resume, or discard the incomplete download.');
        throw err;
      }
    }
    async function handle(req, source, progress) {
      const state = await readState(), current = state.current;
      if (req.action === 'status') return status(state);
      if (req.action === 'cancel' && state.pending) {
        const partial = state.pending;
        delete state.pending;
        await writeState(state);
        await remove(partial);
        return status(state);
      }
      if (req.action === 'check-update') {
        const latest = await newest();
        return { version: latest.version, bytes: latest.bytes + new TextEncoder().encode(encode(latest)).length, count: latest.files.length };
      }
      if (req.action === 'install') return install(state, req, progress);
      if (req.action === 'rollback' && state.previous) {
        state.current = state.previous;
        state.previous = current;
        await writeState(state);
        return status(state);
      }
      if (!current) throw Error('Prepare the teacher tools while connected first.');
      if (req.action === 'verify') {
        const cache = await storage.open(current.cache);
        const manifest = await inventory(cache);
        const audit = await checkFiles(manifest, async path => {
          const res = await cache.match(url(path));
          return res && res.arrayBuffer();
        }, env.crypto, progress);
        if (!audit.ok) { current.audited = false; current.checked = {}; }
        else if (req.offline && req.boot && req.boot !== current.installedBy) current.audited = true;
        await writeState(state);
        return Object.assign(snapshot(state), { audit });
      }
      if (req.action === 'opened') {
        const name = relative(source || ''), parts = name && /^v\/([a-z0-9.-]+)\/program\/(packets-[a-z0-9-]+\.html)$/.exec(name);
        const subject = parts && TOOLS[parts[2]];
        if (subject && parts[1] === current.version && current.audited && req.offline) {
          current.checked[subject] = true;
          await writeState(state);
        }
        return snapshot(state);
      }
      throw Error('This version cannot perform that setup step.');
    }
    // Serialize installers and readiness messages from separate tabs.
    let writing = Promise.resolve();
    function run(req, source, progress) {
      const job = writing.then(() => handle(req, source, progress || (() => {})));
      writing = job.catch(() => {});
      return job;
    }
    function relative(href) {
      const u = new URL(href, base);
      return u.origin === base.origin && u.pathname.startsWith(base.pathname) ? u.pathname.slice(base.pathname.length) : null;
    }
    async function serve(request) {
      const key = relative(request.url);
      if (key == null || request.method !== 'GET') return null;
      const state = await readState();
      if (!state.current) return null;
      const route = /^v\/([a-z0-9.-]+)\/(.+)$/.exec(key);
      let name = route ? route[2] : key || 'index.html';
      if (/^program\/packets-[a-z0-9-]+$/.test(name)) name += '.html';
      const slot = !route ? state.current : [state.current, state.previous].find(s => s && s.version === route[1]);
      if (slot && (validPath(name) || name === INVENTORY)) {
        const hit = await (await storage.open(slot.cache)).match(url(name));
        if (hit) return hit;
      }
      if (!route && SHELL.concat(INVENTORY).includes(name)) return null;
      return new Response('This version of the teacher tools is missing a file. Reopen the kit start page and check the installation.', {
        status: 503, headers: { 'Content-Type': 'text/plain;charset=utf-8', 'Cache-Control': 'no-store' }
      });
    }
    return { run, serve, relative };
  }
  const api = { FORMAT, INVENTORY, SHELL, TOOLS, validPath, validate, encode, decode, sameFile, checkFiles, createStore };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.AlloTeachingKitStore = api;
})(typeof self !== 'undefined' ? self : globalThis);
