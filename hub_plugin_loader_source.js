// On-demand hub script delivery. The host owns catalog lookup, policy and progress.
(function () {
  'use strict';
  window.AlloModules = window.AlloModules || {};
  if (window.AlloModules.HubPluginLoader) return;

  function create({ label, manifest, registryProbe, states, dependencyStates, stemModuleDependencies,
    publicState, fireProgress, syncLoadingFlag, configurePlugin, t }) {
    var loadTimeoutMs = 20000;
    // How long a STEM plugin script is held back for stem_lab_module.js (see
    // loadOne). Generous because the module is ~560 KB behind the deferred
    // pump on a cold load; bounded so a module that never arrives still ends
    // in this loader's own error card rather than a skeleton forever.
    var stemHostWaitMs = 25000;
    var dependencyJobs = {};
    function removePriorScript(mod) {
      try {
        document.querySelectorAll('script[data-allo-plugin-module]').forEach(function(node) {
          if (node.getAttribute('data-allo-plugin-module') === mod && node.parentNode) node.parentNode.removeChild(node);
        });
      } catch (_) {}
    }

    function loadOne(mod, force) {
      if (!mod) return Promise.resolve(null);
      var previous = states[mod];
      if (!force && previous && previous.status === 'loading') {
        return previous.promise || Promise.resolve(publicState(previous));
      }
      if (!force && previous && previous.status === 'loaded') return Promise.resolve(publicState(previous));
      if (force && previous && typeof previous.cancel === 'function') previous.cancel();
      if (force) removePriorScript(mod);

      var attempt = (previous && previous.attempt || 0) + 1;
      var settleLoad = null;
      var state = states[mod] = {
        module: mod,
        status: 'loading',
        error: '',
        attempt: attempt,
        startedAt: Date.now(),
        finishedAt: 0
      };
      state.promise = new Promise(function(resolve) { settleLoad = resolve; });
      syncLoadingFlag();
      fireProgress(mod);

      var s = document.createElement('script');
      s.setAttribute('data-allo-plugin-module', mod);
      s.setAttribute('data-allo-plugin-attempt', String(attempt));
      // Dependency order is enforced by loadStemModuleWithDependencies;
      // this individual download can remain asynchronous.
      s.async = true;
      s.crossOrigin = 'anonymous';

      var timeoutId = null;
      function finish(status, error) {
        // A late event from a superseded request must not overwrite the retry.
        if (!states[mod] || states[mod].attempt !== attempt) return;
        // A timed-out request is terminal. Without this guard, a very late
        // onload could silently flip the visible error back to loaded.
        if (state.status !== 'loading') return;
        if (timeoutId) { clearTimeout(timeoutId); timeoutId = null; }
        state.status = status;
        state.error = error || '';
        state.finishedAt = Date.now();
        syncLoadingFlag();
        fireProgress(mod);
        if (settleLoad) settleLoad(publicState(state));
      }
      try { configurePlugin(s, mod, attempt); } catch (deliveryError) {
        finish('error', 'This plugin is not approved for this release. Update the app before retrying.');
        return state.promise;
      }
      state.cancel = function() {
        if (state.status !== 'loading') return;
        if (timeoutId) { clearTimeout(timeoutId); timeoutId = null; }
        try { if (s.parentNode) s.parentNode.removeChild(s); } catch (_) {}
        state.status = 'superseded';
        state.finishedAt = Date.now();
        if (settleLoad) settleLoad(publicState(state));
      };
      // Mirror plugin load outcomes into the diagnostics ring buffer as well as
      // the console: in Canvas the console is unreachable, and these two lines are
      // the difference between "never requested", "download blocked" and "ran but
      // never registered". Written directly to the window buffer because this
      // loader runs outside warnLog's scope.
      var pluginDiag = function(level, text) {
        try {
          var buf = window.__alloDiagLog;
          if (!buf) return;
          buf.push({ t: Date.now(), level: level, msg: text });
          if (buf.length > 1000) buf.splice(0, buf.length - 1000);
        } catch (_) {}
      };
      s.onload = function() {
        console.log('[' + label + ' Plugin] Loaded: ' + mod);
        pluginDiag('debug', '[' + label + ' Plugin] Loaded: ' + mod);
        finish('loaded', '');
      };
      s.onerror = function() {
        console.warn('[' + label + ' Plugin] Failed to load: ' + mod);
        pluginDiag('warn', '[' + label + ' Plugin] Failed to load: ' + mod + ' (src: ' + s.src + ')');
        finish('error', 'The plugin file could not be downloaded. Check the connection or school network filter, then try again.');
      };
      var appendPluginScript = function() {
        if (states[mod] !== state || state.status !== 'loading') return;
        timeoutId = setTimeout(function() {
          try { if (s.parentNode) s.parentNode.removeChild(s); } catch (_) {}
          finish('error', 'The plugin took longer than 20 seconds to load. Check the connection, then try again.');
        }, loadTimeoutMs);
        try {
          document.head.appendChild(s);
        } catch (appendError) {
          finish('error', 'The plugin could not be added to this page. Check the browser content policy, then try again.');
        }
      };
      // A STEM plugin registers into window.StemLab, which stem_lab_module.js
      // creates. The shell deep link (?tool=...) requests the plugin the moment
      // the app is ready while that module sits in the deferred pump, so on a
      // cold load the plugin ran first. Twenty-one plugins return when StemLab
      // is absent and were reported as "loaded but did not register" on every
      // shared link; the rest install a bare shim, which the module then kept,
      // so 3D tools opened that way had no ensureThree (measured 2026-09-10 on
      // the live app). Hold the script until the module has executed. The
      // registry check keeps unit harnesses, which have no module pump, on the
      // immediate path.
      var stemHostReady = function() {
        return !!((window.AlloModules && window.AlloModules.StemLab)
          || (window.StemLab && typeof window.StemLab.ensureThree === 'function'));
      };
      var stemHostFree = mod === 'stem_lab/stem_lumen_evidence.js' || mod === 'stem_lab/stem_lumen_documents.js';
      if (label === 'Stem' && !stemHostFree && window.__alloModuleRegistry && !stemHostReady()) {
        var hostWaitStarted = Date.now();
        var waitForStemHost = function() {
          if (states[mod] !== state || state.status !== 'loading') return;
          if (stemHostReady() || Date.now() - hostWaitStarted >= stemHostWaitMs) { appendPluginScript(); return; }
          setTimeout(waitForStemHost, 100);
        };
        waitForStemHost();
      } else {
        appendPluginScript();
      }
      return state.promise;
    }

    function loadStemModuleWithDependencies(mod, force, ancestors) {
      if (!force && dependencyJobs[mod]) return dependencyJobs[mod];
      var existing = states[mod];
      if (!force && existing && existing.status === 'loading') {
        return existing.promise || Promise.resolve(publicState(existing));
      }
      if (!force && existing && existing.status === 'loaded') return Promise.resolve(publicState(existing));

      var dependencies = stemModuleDependencies[mod] || [];
      if (!dependencies.length) return loadOne(mod, !!force);

      var lineage = (ancestors || []).concat(mod);
      var dependencyState = {
        module: mod,
        status: 'loading',
        error: '',
        attempt: (existing && existing.attempt || 0) + 1,
        startedAt: Date.now(),
        finishedAt: 0,
        phase: 'dependencies',
        dependency: dependencies[0] || ''
      };
      dependencyStates[mod] = dependencyState;
      syncLoadingFlag();
      fireProgress(mod, dependencyState);

      var job = Promise.resolve(null);
      dependencies.forEach(function(dependency) {
        job = job.then(function() {
          if (lineage.indexOf(dependency) !== -1) {
            return { status: 'error', error: t('errors.circular_plugin_dependency') || 'A circular plugin dependency was detected.', module: dependency };
          }
          dependencyState.dependency = dependency;
          fireProgress(mod, dependencyState);
          return loadStemModuleWithDependencies(dependency, !!force, lineage);
        }).then(function(result) {
          if (!result || result.status !== 'loaded') {
            var failure = new Error((result && result.error) || 'The support file did not finish loading.');
            failure.dependency = (result && result.dependency) || dependency;
            throw failure;
          }
          return result;
        });
      });

      var trackedJob = job.then(function() {
        // A newer forced retry owns the visible state and must not be
        // overwritten by this older dependency chain.
        if (dependencyJobs[mod] !== trackedJob) return publicState(states[mod]);
        delete dependencyStates[mod];
        syncLoadingFlag();
        return loadOne(mod, !!force);
      }).then(function(result) {
        if (dependencyJobs[mod] === trackedJob) {
          delete dependencyJobs[mod];
          delete dependencyStates[mod];
          syncLoadingFlag();
        }
        return result;
      }, function(error) {
        if (dependencyJobs[mod] !== trackedJob) return publicState(states[mod]);
        delete dependencyJobs[mod];
        delete dependencyStates[mod];
        var failedDependency = error && error.dependency ? error.dependency : dependencyState.dependency;
        var failureState = states[mod] = {
          module: mod,
          status: 'error',
          error: (t('errors.support_file_load_failed', { file: failedDependency.replace(/^.*\//, '') }) || ('A required support file could not load (' + failedDependency.replace(/^.*\//, '') + ').')) + ' ' + ((error && error.message) || t('errors.try_again_period') || 'Try again.'),
          attempt: dependencyState.attempt,
          startedAt: dependencyState.startedAt,
          finishedAt: Date.now(),
          phase: 'dependencies',
          dependency: failedDependency
        };
        syncLoadingFlag();
        fireProgress(mod, failureState);
        return publicState(failureState);
      });
      dependencyJobs[mod] = trackedJob;
      return trackedJob;
    }
    function registryReady() {
      if (registryProbe) return registryProbe();
      if (label === 'Sel') return !!(window.SelHub && window.SelHub.registerTool);
      if (label === 'Stem') return !!(window.StemLab && window.StemLab.registerTool);
      // Arcade modes finish registration themselves once AlloHaven is present.
      return !!(window.AlloModules && window.AlloModules.AlloHaven);
    }

    function start() {
      // Only shared safety and standards support is eager for SEL. The tile
      // catalog can render independently. Arcade still loads its whole batch.
      window['__allo' + label + 'PluginsLoading'] = true;
      var batch = label === 'Sel' ? manifest.filter(mod => !mod.includes('sel_tool_')) : manifest;
      function launch() {
        batch.forEach(mod => loadOne(mod, false));
        syncLoadingFlag();
        if (label === 'Sel') fireProgress(null);
      }
      if (registryReady()) return launch();
      var attempts = 0;
      var interval = setInterval(function() {
        if (!registryReady()) {
          if (++attempts <= 50) return;
          console.warn('[' + label + ' Plugins] registry not found after 5s -- loading anyway');
        }
        clearInterval(interval);
        launch();
      }, 100);
    }

    var load = label === 'Stem' ? loadStemModuleWithDependencies : loadOne;
    function activate(queue, batchRequested) {
      // The host publishes loader placeholders immediately. Clear them before
      // starting the batch so a queued support file can join its real request.
      queue.forEach((_, mod) => { delete states[mod]; });
      if (batchRequested) start();
      queue.forEach((force, mod) => load(mod, force));
      queue.clear();
    }
    return { start, load, activate };
  }
  window.AlloModules.HubPluginLoader = { create };
})();
