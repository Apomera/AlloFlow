// Only the packaged pages use this adapter. Browsers generally refuse fetch()
// between local files. Each approved JSON bank is also a classic script, loaded
// on demand, delivering its original text to the same bank reader as on HTTPS.
(function (root, doc) {
  'use strict';
  const kit = root.AlloTeachingKitInventory;
  if (!kit || !Array.isArray(kit.files)) return;
  const base = new URL('./', doc.currentScript.src);
  const paths = new Map();
  kit.files.forEach(file => {
    if (/^program\/[A-Za-z0-9_./-]+\.json\.js$/.test(file.path) && !file.path.includes('..')) {
      const raw = file.path.slice(0, -3);
      paths.set(new URL(raw, base).href, raw);
    }
  });
  const waiting = new Map();
  function deliver(name, text) {
    const pending = waiting.get(name);
    if (pending && typeof text === 'string') pending.value = text;
  }
  function read(name) {
    const existing = waiting.get(name);
    if (existing) return existing.promise;
    if (paths.get(new URL(name, base).href) !== name) return Promise.reject(Error('Missing teaching material ' + name));
    const tag = doc.createElement('script');
    const pending = {};
    pending.promise = new Promise((resolve, reject) => {
      function finish() {
        tag.remove();
        waiting.delete(name);
        if (typeof pending.value === 'string') resolve(pending.value);
        else {
          doc.dispatchEvent(new CustomEvent('alloflowkiterror', { detail: name }));
          reject(Error('Unable to load ' + name));
        }
      }
      tag.src = new URL(name + '.js', base).href;
      tag.onload = tag.onerror = finish;
    });
    waiting.set(name, pending);
    doc.head.appendChild(tag);
    return pending.promise;
  }
  root.AlloTeachingKitData = { deliver, read };
  if (doc.documentElement.hasAttribute('data-teaching-tool') && root.fetch) {
    const nativeFetch = root.fetch.bind(root);
    root.fetch = function (input, options) {
      const source = input && input.url || input;
      let key;
      try {
        const u = new URL(source, doc.baseURI);
        u.search = u.hash = '';
        key = paths.get(u.href);
      } catch (_) {}
      if (key && String(options && options.method || input && input.method || 'GET').toUpperCase() === 'GET') {
        return read(key).then(text => new Response(text, { headers: { 'Content-Type': 'application/json' } }));
      }
      return nativeFetch(input, options);
    };
  }
})(window, document);
