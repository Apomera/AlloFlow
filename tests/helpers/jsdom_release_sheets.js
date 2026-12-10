// jsdom keeps the CSSStyleSheet of a <style> (or stylesheet <link>) that leaves the
// document inside a removed subtree: React unmount, container.remove(), innerHTML = ''.
// document.styleSheets then only grows and every later style lookup walks the dead
// sheets, so suites that mount a styled panel per test slow down until they time out
// (educator_evaluation_mutation_results: 1,317 s and 79 timeouts -> 33 s, all passing).
// Real browsers free these sheets. Here each connected sheet element inside a subtree
// is removed on its own first (which frees its sheet) and then put back into the
// now-detached subtree, so the removed content is unchanged.
const GUARD = '__alloReleaseSheetsInstalled';

export function installReleaseSheets(win = globalThis.window) {
  // ALLO_KEEP_JSDOM_SHEET_LEAK=1 turns this off, to compare a run against plain jsdom.
  if (!win || !win.Node || win[GUARD] || process.env.ALLO_KEEP_JSDOM_SHEET_LEAK) return;
  win[GUARD] = true;
  const NodeP = win.Node.prototype, ElementP = win.Element.prototype;
  const removeChild = NodeP.removeChild, insertBefore = NodeP.insertBefore;

  // Descendant sheet elements only (one removed directly frees its own sheet). The
  // document's live lists stay short once nothing leaks, so contains() is cheap.
  function sheetsInside(node) {
    const doc = node.ownerDocument, found = [];
    for (const el of doc.getElementsByTagName('style')) if (el !== node && node.contains(el)) found.push(el);
    for (const el of doc.getElementsByTagName('link')) if (el !== node && /\bstylesheet\b/i.test(el.rel) && node.contains(el)) found.push(el);
    return found;
  }
  function detachSheets(node) {
    if (!node || node.nodeType !== 1 || !node.isConnected) return null;
    const found = sheetsInside(node);
    if (!found.length) return null;
    const saved = found.map(el => [el, el.parentNode, el.nextSibling]);
    for (const [el, parent] of saved) removeChild.call(parent, el);
    return saved;
  }
  function reattach(saved) {
    if (!saved) return;
    for (let i = saved.length - 1; i >= 0; i--) {
      const [el, parent, next] = saved[i];
      insertBefore.call(parent, el, next && next.parentNode === parent ? next : null);
    }
  }
  function wrapRemoval(owner, name, subjectOf) {
    const original = owner[name];
    if (typeof original !== 'function') return;
    owner[name] = function (...args) {
      const saved = detachSheets(subjectOf(this, args));
      try { return original.apply(this, args); } finally { reattach(saved); }
    };
  }
  wrapRemoval(NodeP, 'removeChild', (_self, args) => args[0]);
  wrapRemoval(NodeP, 'replaceChild', (_self, args) => args[1]);
  wrapRemoval(ElementP, 'remove', self => self);
  wrapRemoval(ElementP, 'replaceWith', self => self);

  // Content replaced wholesale is discarded, so its sheets only need freeing.
  function releaseInside(node) {
    if (!node || !node.isConnected) return;
    const root = node.nodeType === 9 ? node.documentElement : node;
    if (!root || root.nodeType !== 1) return;
    for (const sheet of sheetsInside(root)) removeChild.call(sheet.parentNode, sheet);
  }
  for (const [owner, prop] of [[ElementP, 'innerHTML'], [ElementP, 'outerHTML'], [NodeP, 'textContent']]) {
    const d = Object.getOwnPropertyDescriptor(owner, prop);
    if (!d || !d.set) continue;
    Object.defineProperty(owner, prop, { ...d, set(value) { releaseInside(this); return d.set.call(this, value); } });
  }
  for (const owner of [ElementP, win.Document.prototype, win.DocumentFragment.prototype]) {
    const original = owner.replaceChildren;
    if (typeof original !== 'function') continue;
    owner.replaceChildren = function (...nodes) { releaseInside(this); return original.apply(this, nodes); };
  }
}
