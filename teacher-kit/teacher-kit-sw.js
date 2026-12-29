// Only the teacher-kit/ subfolder. Never register at the student opener scope.
'use strict';
importScripts('./kit-store.js');
const store = self.AlloTeachingKitStore.createStore({ scope: self.registration.scope, caches, crypto, fetch: self.fetch.bind(self) });
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('message', event => {
  const port = event.ports && event.ports[0], source = event.source && event.source.url;
  if (!source || !event.data || event.data.kind !== 'alloflow-teaching-kit/1') return;
  const path = store.relative(source);
  if (path == null || (event.data.action !== 'opened' && !['', 'index.html'].includes(path))) return;
  function send(payload) { if (port) port.postMessage(payload); }
  const task = store.run(event.data, source, (done, total) => {
    if (done === total || done % 5 === 0) send({ done, total });
  });
  event.waitUntil(task.then(result => send({ result }), err => send({ error: err.message || 'Unable to prepare the kit.' })));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || store.relative(event.request.url) == null) return;
  event.respondWith(store.serve(event.request).then(response => response || self.fetch(event.request)));
});
