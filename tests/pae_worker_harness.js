import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { webcrypto } from 'node:crypto';
import vm from 'node:vm';

const origin = 'https://alloflow.example';
const root = resolve(import.meta.dirname, '..');
const script = readFileSync(resolve(root, 'pae-offline-sw.js'), 'utf8');

// Real generated worker and actual release bytes. The harness substitutes only
// the CacheStorage and event plumbing missing from jsdom.
export function paeWorker({ online = true, stores = new Map(), source = script, alter, clients = [], onReply } = {}) {
  const listeners = {}, requests = [];
  const urlOf = req => new URL(typeof req === 'string' ? req : req.url, origin).href;
  const caches = {
    async keys() { return [...stores.keys()]; },
    async delete(name) { return stores.delete(name); },
    async match(req, opts) { return stores.get(opts.cacheName)?.get(urlOf(req))?.clone(); },
    async open(name) {
      if (!stores.has(name)) stores.set(name, new Map());
      const store = stores.get(name);
      return {
        async keys() { return [...store.keys()].map(url => ({ url })); },
        async delete(req) { return store.delete(urlOf(req)); },
        async put(req, resp) { store.set(urlOf(req), resp); },
        async match(req) { return store.get(urlOf(req))?.clone(); }
      };
    }
  };
  const self = {
    location: new URL('/pae-offline-sw.js', origin), navigator: { onLine: online }, crypto: webcrypto,
    addEventListener(type, cb) { listeners[type] = cb; },
    async skipWaiting() {}, clients: { async claim() {}, async matchAll() { return clients; } }
  };
  async function fetch(req) {
    const url = new URL(urlOf(req));
    if (url.origin !== origin || !/^\/pae[-_][a-z0-9._/-]+$/.test(url.pathname)) throw Error('Unexpected URL');
    const path = url.pathname.slice(1);
    requests.push(path);
    if (!self.navigator.onLine) throw Error('Offline');
    const bytes = readFileSync(resolve(root, path));
    const response = new Response(alter ? alter(path, bytes) : bytes, { headers: {
      'Content-Type': path.endsWith('.mp3') ? 'audio/mpeg' : 'text/html'
    } });
    Object.defineProperty(response, 'url', { value: url.href });
    return response;
  }
  const ctx = vm.createContext({ self, caches, Response, URL, fetch, btoa, AbortController, setTimeout, clearTimeout });
  vm.runInContext(source, ctx, { filename: 'pae-offline-sw.js' });
  const catalog = vm.runInContext('manifest', ctx);
  const url = file => urlOf('/' + file);
  return {
    stores, requests, catalog, url, source,
    get saved() { return stores.get('alloflow-pae-v2-' + catalog.version); },
    offline() { self.navigator.onLine = false; },
    async message(data, from = origin, path = '/pae-study.html', id = 'sender') {
      let work;
      const replies = [];
      listeners.message({
        origin: from, source: { id, url: new URL(path, from).href, postMessage(msg) {
          replies.push(msg);
          onReply?.(msg);
        } },
        data, waitUntil(promise) { work = promise; }
      });
      await work;
      return replies;
    },
    fetch(file, { method = 'GET', range = null, mode = 'navigate' } = {}) {
      let result;
      listeners.fetch({
        request: { url: urlOf(file), method, mode, headers: { get: () => range } },
        respondWith(promise) { result = promise; }
      });
      return result;
    }
  };
}
