// Loaded ahead of the ordinary page scripts in each packaged tool, including
// the extracted-file version. No learner or teacher data crosses this boundary.
(function (root, doc) {
  'use strict';
  const inventory = root.AlloTeachingKitInventory;
  const pages = new Set(inventory ? inventory.files.map(file => file.path) : []);
  const path = location.pathname, page = path.split('/').pop().replace(/\.html$/, '') + '.html';
  let failure = '';
  function warn(text) {
    const status = doc.getElementById('kit-warning');
    if (status) {
      status.hidden = false;
      status.textContent = text;
    }
  }
  function absent(name) {
    const audio = /audio|recording|phoneme/i.test(name);
    failure = 'This kit could not open ' + name + '. Check the files on the kit start page.' +
      (audio ? ' Use an installed device voice or print the text and read it together before assigning this activity.' : '');
    warn(failure);
  }
  doc.addEventListener('alloflowkiterror', event => absent(event.detail));
  root.addEventListener('error', event => {
    const el = event.target;
    if (el && /^(SCRIPT|LINK)$/.test(el.tagName)) absent((el.src || el.href || '').split('/').pop());
    else if (event.error && doc.readyState !== 'complete') absent('a required tool');
  }, true);
  doc.addEventListener('click', event => {
    const target = event.target && event.target.closest && event.target.closest('a[href]');
    if (!target) return;
    const name = target.getAttribute('href').split(/[?#]/)[0];
    if (/^packets-[a-z0-9-]+\.html$/.test(name) && !pages.has('program/' + name)) {
      event.preventDefault();
      warn('That tool needs the full school site. Use the kit start page for the available offline activities.');
    }
  }, true);
  root.addEventListener('load', () => {
    if (!inventory || !root.AlloTeachingKitData) absent('the file list');
    const visible = id => { const el = doc.getElementById(id); return el && !el.hidden; };
    const checks = {
      'packets-comprehension.html': () => root.AlloCompPassages && root.AlloPacketComprehension && root.AlloWordSoundsTakeHome,
      'packets-math-practice.html': () => root.AlloMathWorksheet && !visible('load-problem') && !visible('loading'),
      'packets-results.html': () => root.AlloPacketResults && root.AlloPacketFollowup
    };
    if (checks[page] && !checks[page]()) absent('the ' + page.replace(/^packets-|\..*$/g, '') + ' editor');
    if (failure) { warn(failure); return; }
    if (!checks[page] || navigator.onLine !== false || location.protocol === 'file:') return;
    const worker = navigator.serviceWorker && navigator.serviceWorker.controller;
    if (worker) worker.postMessage({ kind: 'alloflow-teaching-kit/1', action: 'opened', offline: true });
  });
})(window, document);
