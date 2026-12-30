// A saved activity has its own scope. Leave the app and the practice-file launcher in control of their pages.
(function (win) {
  'use strict';

  function requestPack(reg, pack) {
    return new Promise(function (resolve, reject) {
      var worker = reg.installing || reg.waiting || reg.active;
      if (!worker) return reject(new Error('Offline worker unavailable'));
      var channel = new MessageChannel();
      var timeout = win.setTimeout(function () { finish(false); }, 45000);
      function finish(ok) {
        win.clearTimeout(timeout);
        worker.removeEventListener('statechange', sendWhenReady);
        channel.port1.close();
        if (ok) resolve();
        else reject(new Error('Could not save all activity files'));
      }
      function sendWhenReady() {
        if (worker.state === 'redundant') return finish(false);
        if (worker.state !== 'activated') return;
        worker.removeEventListener('statechange', sendWhenReady);
        channel.port1.onmessage = function (event) {
          var msg = event.data || {};
          finish(msg.type === 'PACK_CACHED' && msg.pack === pack &&
            msg.total > 0 && msg.cached === msg.total && msg.failed === 0);
        };
        try {
          worker.postMessage({ type: 'CACHE_PACK', pack: pack }, [channel.port2]);
        } catch (_) { finish(false); }
      }
      worker.addEventListener('statechange', sendWhenReady);
      sendWhenReady();
    });
  }

  win.AlloSavePacketActivity = function (pack) {
    var api = win.navigator.serviceWorker;
    // Both the clean URL and its .html form should keep working without Wi-Fi.
    var scope = new URL(win.location.pathname.replace(/\.html$/, ''), win.location.href);
    var script = new URL('packets-offline-sw.js', win.location.href);
    if (!/\/[a-z][a-z0-9-]*$/i.test(scope.pathname)) return Promise.reject(new Error('Unknown activity address'));
    return api.getRegistration(scope.href).then(function (reg) {
      if (reg && reg.scope === scope.href && [reg.active, reg.installing, reg.waiting].some(function (sw) {
        return sw && sw.scriptURL !== script.href;
      })) throw new Error('Another offline app manages this address');
      return api.register(script.href, { scope: scope.href });
    }).then(function (reg) { return requestPack(reg, pack); });
  };
})(window);
