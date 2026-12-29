(function() {
'use strict';
if (window.AlloModules && window.AlloModules.LiveAac) { console.log('[CDN] LiveAac already loaded, skipping'); return; }
var React = window.React;
var useState = React.useState;
var useEffect = React.useEffect;
var useRef = React.useRef;
  // The Live AAC builder and offline HTML reuse this exact, dependency-free player.
  // Only data from the normalized board crosses a device boundary. No executable
  // markup or callbacks are ever accepted from a file or a live session.
  function connectStudioAccess(root, preferences, options) {
    var prefs = preferences || {}, motor = prefs.motor || {}, opts = options || {};
    var manual = prefs.manual === true, scanning = prefs.mode === 'scan', group = prefs.scanPattern === 'row-col';
    var speed = [1000, 2000, 3000, 4000].indexOf(+prefs.scanSpeed) >= 0 ? +prefs.scanSpeed : 2000;
    var hold = [250, 500, 800].indexOf(+motor.holdMs) >= 0 ? +motor.holdMs : 0;
    var bounce = [300, 500, 800].indexOf(+motor.bounceMs) >= 0 ? +motor.bounceMs : 0;
    var row = -1, cursor = 0, timer, dwell, held, activated, suppress, ownedClick, lockedUntil = 0;
    var events = [], lastCue = '', lastSet = [], paused = false;
    function on(node, key, fn, capture) {
      node.addEventListener(key, fn, !!capture);
      events.push(function () { node.removeEventListener(key, fn, !!capture); });
    }
    function targetOf(ev) {
      var btn = ev.target.closest && ev.target.closest('[data-ss-pick]');
      return btn && !btn.disabled && root.contains(btn) ? btn : null;
    }
    function release() {
      clearTimeout(dwell);
      if (held) held.removeAttribute('data-holding');
      held = null;
    }
    function press(btn) {
      if (!btn || btn.disabled || !root.contains(btn) || Date.now() < lockedUntil) return;
      ownedClick = true;
      try { btn.click(); } finally { ownedClick = false; }
    }
    function start(ev, hover) {
      if (ev.isPrimary === false || ev.button > 0) return;
      var btn = targetOf(ev);
      if (!btn || held === btn) return;
      release();
      if (hover && (ev.pointerType === 'touch' || !motor.hoverDwell || !hold)) return;
      if (!hold && !motor.releaseToActivate) return;
      held = btn; activated = false;
      if (hold) {
        btn.setAttribute('data-holding', 'true');
        dwell = setTimeout(function () {
          if (held !== btn) return;
          activated = true; btn.removeAttribute('data-holding'); press(btn);
        }, hold);
      }
    }
    on(root, 'pointerover', function (ev) {
      if (ev.buttons || !motor.hoverDwell || ev.pointerType === 'touch') return;
      var btn = targetOf(ev);
      if (!btn || btn.contains(ev.relatedTarget)) return;
      start(ev, true);
    });
    on(root, 'pointerdown', function (ev) { start(ev, false); });
    on(root, 'pointerout', function (ev) {
      if (held && !held.contains(ev.relatedTarget)) release();
    });
    on(root, 'pointercancel', release);
    on(root, 'pointerup', function (ev) {
      if (!held || targetOf(ev) !== held) { release(); return; }
      var button = held;
      if (!hold && !activated && motor.releaseToActivate) press(button);
      suppress = button; release();
    });
    on(root, 'click', function (ev) {
      var btn = targetOf(ev);
      if (!btn) return;
      if (Date.now() < lockedUntil || (!ownedClick && ev.detail > 0 && (hold || motor.releaseToActivate || suppress === btn))) {
        ev.preventDefault(); ev.stopImmediatePropagation(); suppress = null; return;
      }
      lockedUntil = Date.now() + bounce;
    }, true);
    function groups() {
      var list = [], lastY;
      Array.prototype.forEach.call(root.querySelectorAll('[data-ss-pick]'), function (button) {
        if (button.disabled || button.closest('[hidden],[inert]')) return;
        var y = button.getBoundingClientRect().top;
        if (!group || !list.length || Math.abs(y - lastY) > 4) list.push([]);
        list[list.length - 1].push(button); lastY = y;
      });
      return list;
    }
    function clear() {
      lastSet.forEach(function (el) { el.removeAttribute('data-scanning'); }); lastSet = [];
      clearTimeout(timer);
    }
    function show(silent) {
      clear();
      if (!scanning || paused || root.closest('[inert]') || document.hidden) return;
      var all = groups();
      if (!all.length) return;
      if (row >= all.length) row = -1;
      cursor %= row >= 0 ? all[row].length : all.length;
      lastSet = row < 0 ? all[cursor] : [all[row][cursor]];
      lastSet.forEach(function (el) { el.setAttribute('data-scanning', 'true'); });
      var first = lastSet[0];
      if (first.scrollIntoView) first.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
      var cue = lastSet.map(function (el) { return el.getAttribute('aria-label') || el.textContent; }).join(', ');
      if (!silent && prefs.cues && opts.cue && lastCue !== cue) opts.cue(cue);
      lastCue = cue;
      if (!manual) timer = setTimeout(next, speed);
    }
    function next() {
      if (row >= 0 && ++cursor >= (groups()[row] || []).length) { cursor = row + 1; row = -1; }
      else if (row < 0) cursor++;
      show(false);
    }
    function choose() {
      if (Date.now() < lockedUntil) return;
      if (lastSet.length > 1) { row = cursor; cursor = 0; show(false); return; }
      var button = lastSet[0];
      if (row >= 0) { cursor = row; row = -1; }
      press(button); show(true);
    }
    function toggle() { paused = !paused; if (opts.pause) opts.pause(paused); show(false); }
    on(root, 'keydown', function (ev) {
      if (ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.altKey || ev.metaKey) return;
      if (ev.key === 'Escape' || ev.code === 'Escape') {
        if (!opts.close) return;
        ev.preventDefault(); ev.stopPropagation(); opts.close(); return;
      }
      if (ev.key === 'Tab' && opts.trap) {
        ev.stopPropagation();
        var focusable = Array.prototype.filter.call(root.querySelectorAll('a[href],button,[tabindex="0"],input,textarea,select'), function (node) {
          return !node.disabled && node.tabIndex !== -1 && !node.closest('[hidden],[inert]');
        });
        var i = focusable.indexOf(document.activeElement);
        if (i === -1 || (ev.shiftKey ? i === 0 : i === focusable.length - 1)) {
          ev.preventDefault(); (focusable[ev.shiftKey ? focusable.length - 1 : 0] || root).focus();
        }
        return;
      }
      if (!scanning || ![' ', 'Space', 'Enter', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'p', 'P'].includes(ev.key)) return;
      if (ev.key === 'p' || ev.key === 'P') { ev.preventDefault(); ev.stopPropagation(); if (!ev.repeat) toggle(); return; }
      if (paused || ev.target !== root && !targetOf(ev)) return;
      ev.preventDefault(); ev.stopPropagation();
      if (ev.repeat) return;
      if (/^Arrow/.test(ev.key)) next(); else choose();
    });
    function refresh() { cursor = 0; row = -1; show(true); }
    on(window, 'resize', refresh);
    on(window, 'blur', release);
    on(document, 'visibilitychange', refresh);
    show(true);
    return { toggle: toggle, reset: refresh, destroy: function () { clear(); release(); events.forEach(function (remove) { remove(); }); } };
  }
  function quickPlayerStrings(t) {
    return {
      first: t('symbol_studio.q_first', 'First'), then: t('symbol_studio.q_then', 'Then'),
      step: t('symbol_studio.q_step', 'Step'), back: t('symbol_studio.q_back', 'Back'), next: t('symbol_studio.q_next', 'Next'),
      reset: t('symbol_studio.q_reset', 'Reset'), exit: t('symbol_studio.q_exit', 'Back to teacher'),
      closeName: t('symbol_studio.exit_quick_board_present', 'Exit Quick Board student view'),
      pause: t('symbol_studio.q_pause', 'Pause scanning'), resume: t('symbol_studio.q_resume', 'Resume scanning'),
      manual: t('symbol_studio.q_manual', 'Arrow to move · Space to select · P to pause'),
      scan: t('symbol_studio.q_scan', 'Space to select · P to pause scanning'),
      level: t('symbol_studio.q_level', 'Pain level'), where: t('symbol_studio.q_where', 'Where does it hurt?'),
      levels: [t('symbol_studio.pain_none', 'No pain'), t('symbol_studio.pain_little', 'A little'), t('symbol_studio.pain_some', 'Some'),
        t('symbol_studio.pain_mild', 'Mild'), t('symbol_studio.pain_moderate', 'Moderate'), t('symbol_studio.pain_more', 'More'),
        t('symbol_studio.pain_strong', 'Strong'), t('symbol_studio.pain_bad', 'Very bad'), t('symbol_studio.pain_severe', 'Severe'), t('symbol_studio.pain_worst', 'Worst')],
      token: t('symbol_studio.q_token', 'Token'), of: t('symbol_studio.q_of', 'of'),
      done: t('symbol_studio.q_earned', 'Goal reached'), contrast: t('symbol_studio.q_contrast', 'Contrast'),
      silent: t('symbol_studio.q_silent', 'Speech unavailable. The selection is shown on screen.'),
      image: t('symbol_studio.q_image', 'Picture unavailable'),
      restart: t('symbol_studio.q_restart', 'Start again'), preview: t('symbol_studio.q_preview', 'Preview · Nothing is recorded')
    };
  }
  function quickPlayerCSS() {
    return `
    .ss-qplay{--ink:#152842;--muted:#425875;--paper:#f0f5fa;--sheet:#fff;--edge:#8ea4ba;--select:#006555;--fill:#e0f7ef;--mark:#1e48b6;--focus:#143ab0;
      background:var(--paper);color:var(--ink);color-scheme:light;font:500 16px/1.32 system-ui,sans-serif;display:flex;flex-direction:column;isolation:isolate;text-align:start;overflow-wrap:anywhere;overscroll-behavior:contain}
    .ss-qplay,.ss-qplay *{box-sizing:border-box}
    .ss-qplay[data-dark=true]{--ink:#fff;--muted:#e2e8f0;--paper:#081629;--sheet:#14263d;--edge:#becde0;--select:#8ff3c9;--fill:#0d3d35;--mark:#b2d7ff;--focus:#ffde66;color-scheme:dark}
    .ss-qplay[data-contrast=true]{--paper:#000;--ink:#fff;--sheet:#000;--muted:#fff;--edge:#fff;--select:#ffed63;--fill:#192f27;--mark:#ffed63;--focus:#8ff7ff}
    .ss-qplay button{background:var(--sheet);color:var(--ink);border:1.5px solid var(--edge);border-radius:12px;min-height:46px;min-width:46px;font:inherit;font-weight:700;cursor:pointer;padding:.57rem .9rem;line-height:1.3;white-space:normal;overflow-wrap:anywhere;touch-action:manipulation}
    .ss-qplay button:disabled{cursor:default;color:var(--muted);opacity:.65}
    .ss-qplay button[aria-pressed=true]{background:var(--fill);border-color:var(--select);color:var(--select);box-shadow:inset 0 0 0 2px var(--select)}
    .ss-qplay button:focus-visible,.ss-qplay a:focus-visible,.ss-qplay button[data-scanning]{outline:4px solid var(--focus);outline-offset:3px}
    .ss-qplay button[data-holding]{box-shadow:inset 0 0 0 6px var(--mark)}
    .ss-qplay button[data-scanning]{outline-style:double;outline-width:7px}
    .ss-qplay .sq-head,.ss-qplay .sq-controls{display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center}
    .ss-qplay .sq-head{padding:12px clamp(14px,3vw,40px);border-bottom:1px solid var(--edge);background:var(--sheet);flex:none}
    .ss-qplay .sq-titles{flex:1 1 180px;min-width:0}
    .ss-qplay h1,.ss-qplay h2{font:800 clamp(18px,2.6vw,26px)/1.18 system-ui,sans-serif;color:var(--ink);margin:0;max-width:100%}
    .ss-qplay h2{font-size:clamp(16px,2.2vw,21px);margin:8px 0 12px}
    .ss-qplay .sq-note{color:var(--muted);font-size:14px;line-height:1.38;font-weight:650}
    .ss-qplay .sq-stage{min-height:0;flex:1 1 auto;overflow:auto;overscroll-behavior:contain;scroll-padding:12px;display:flex;flex-direction:column;padding:clamp(15px,2.6vw,36px);gap:18px}
    .ss-qplay .sq-body{width:100%;max-width:1140px;margin:auto;display:grid;gap:18px}
    .ss-qplay .sq-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,max(170px,21%)),1fr));gap:16px}
    .ss-qplay .sq-card{display:flex;flex-direction:column;gap:9px;position:relative;justify-content:center;align-items:center;min-height:clamp(100px,20vh,260px);padding:clamp(12px,2.4vw,28px);font-size:clamp(18px,2.1vw,30px);border-width:2px;border-radius:18px}
    .ss-qplay .sq-card img{display:block;width:100%;height:clamp(94px,17vh,186px);object-fit:contain;max-width:360px;border-radius:10px}
    .ss-qplay .sq-type{color:var(--mark);font-size:clamp(14px,1.5vw,19px);letter-spacing:.02em;font-weight:800}
    .ss-qplay .sq-card[aria-pressed=true]::after,.ss-qplay .sq-level[aria-pressed=true]::after{content:'✓';display:block;position:absolute;top:5px;inset-inline-end:6px;font-weight:900;line-height:1}
    .ss-qplay .sq-levels,.ss-qplay .sq-tokens{display:grid;gap:13px;grid-template-columns:repeat(auto-fit,minmax(80px,1fr))}
    .ss-qplay .sq-level,.ss-qplay .sq-star{display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:14px;position:relative;padding:.6rem .35rem;min-height:68px}
    .ss-qplay .sq-level b,.ss-qplay .sq-star b{font-size:25px;line-height:1.22}
    .ss-qplay .sq-response{padding:8px 14px;color:var(--select);font-weight:750;text-align:center;flex:none;background:var(--sheet);max-height:22vh;overflow:auto}
    .ss-qplay .sq-response:empty{display:none}
    .ss-qplay [hidden]{display:none!important}
    .ss-qplay .sq-credits{font-size:13px;color:var(--muted);max-width:1100px;margin:0 auto}
    @media(min-width:800px){.ss-qplay[data-mode=firstthen] .sq-card,.ss-qplay[data-mode=transition] .sq-card{min-height:43vh;font-size:clamp(26px,3.2vw,44px)}}
    @media(max-width:540px){.ss-qplay .sq-grid{grid-template-columns:repeat(auto-fit,minmax(min(100%,124px),1fr));gap:14px}.ss-qplay .sq-head{gap:8px;padding:10px 13px}.ss-qplay .sq-titles{flex-basis:130px}.ss-qplay .sq-levels{grid-template-columns:repeat(5,minmax(0,1fr));gap:9px}.ss-qplay .sq-level{min-width:0;font-size:12px;min-height:72px;padding:8px 2px}.ss-qplay .sq-level b{font-size:18px}.ss-qplay .sq-level[aria-pressed=true]::after{inset-inline-end:1px;top:1px}.ss-qplay .sq-head button{font-size:14px;padding:.48rem}}
    @media(max-width:360px){.ss-qplay[data-mode=firstthen] .sq-grid{grid-template-columns:1fr}.ss-qplay .sq-levels{gap:8px}.ss-qplay .sq-level{font-size:12px;letter-spacing:-.03em;padding-inline:0}.ss-qplay .sq-level span{hyphens:auto}}
    @media(max-height:500px){.ss-qplay .sq-stage{padding:13px}.ss-qplay .sq-card{min-height:90px}.ss-qplay .sq-head{padding-block:7px}.ss-qplay .sq-titles{flex-basis:120px}.ss-qplay .sq-card img{height:72px}.ss-qplay .sq-response{padding:4px}}
    @media(forced-colors:active){.ss-qplay button[aria-pressed=true]{border:4px double Highlight}.ss-qplay button:focus-visible,.ss-qplay button[data-scanning]{outline-color:Highlight}}
    @media(prefers-reduced-motion:reduce){.ss-qplay,.ss-qplay *{transition:none!important;animation:none!important}}
    `;
  }
  function mountQuickActivity(root, model, prefs, text, options) {
    var opts = options || {}, items = model.items, mode = model.mode, state = Object.assign({}, model.state);
    var access, alive = true, hasFocus = document.activeElement, overlay = !!opts.close;
    root.classList.add('ss-qplay'); root.dataset.mode = mode;
    root.setAttribute('dir', model.direction || 'ltr');
    root.setAttribute('lang', model.language || 'en');
    root.dataset.contrast = String(!!opts.contrast); root.dataset.dark = String(!!opts.dark);
    root.tabIndex = -1;
    function node(parent, tag, cls, value) {
      var part = document.createElement(tag);
      if (cls) part.className = cls;
      if (value != null) part.textContent = value;
      parent.appendChild(part);
      return part;
    }
    function button(parent, cls, label, fn, pick) {
      var btn = node(parent, 'button', cls, label);
      btn.type = 'button'; btn.addEventListener('click', fn);
      if (pick) btn.setAttribute('data-ss-pick', '');
      return btn;
    }
    function setPressed(btn, pressed) { btn.setAttribute('aria-pressed', String(!!pressed)); }
    function label(btn, name) { btn.setAttribute('aria-label', name); }
    node(root, 'style', '', quickPlayerCSS());
    var header = node(root, 'div', 'sq-head'), titles = node(header, 'div', 'sq-titles');
    if (opts.preview) node(titles, 'div', 'sq-note', text.preview);
    node(titles, 'h1', '', model.title);
    var pause;
    if (prefs.mode === 'scan') {
      node(titles, 'div', 'sq-note', prefs.manual ? text.manual : text.scan);
      pause = button(header, '', text.pause, function () { access.toggle(); });
      pause.setAttribute('aria-keyshortcuts', 'P');
    }
    if (!overlay) {
      var contrast = button(header, '', text.contrast, function () {
        root.dataset.contrast = String(root.dataset.contrast !== 'true'); setPressed(contrast, root.dataset.contrast === 'true');
      });
      setPressed(contrast, false);
    }
    if (opts.actions) opts.actions(header, button);
    if (overlay) {
      var close = button(header, '', opts.back || text.exit, opts.close);
      label(close, opts.closeName || text.closeName); close.setAttribute('aria-keyshortcuts', 'Escape');
    }
    var stage = node(root, 'div', 'sq-stage'), body = node(stage, 'div', 'sq-body');
    var info = node(root, 'div', 'sq-response'); info.setAttribute('role', 'status'); info.setAttribute('aria-atomic', 'true');
    var levels = [], stars = [], cards = [], count, nav, previous, next, generation = 0;
    function say(value, id, cue) {
      if (!alive || !value) return;
      if (!cue) info.textContent = value;
      var order = ++generation;
      function unavailable() { if (alive && generation === order && !cue) info.textContent = value + ' · ' + text.silent; }
      try {
        if (opts.speak) return opts.speak(value, id, unavailable);
        if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return unavailable();
        window.speechSynthesis.cancel();
        var speech = new window.SpeechSynthesisUtterance(value);
        speech.lang = model.language; speech.rate = prefs.rate || 1;
        speech.onerror = function (ev) { if (ev.error !== 'canceled' && ev.error !== 'interrupted') unavailable(); };
        window.speechSynthesis.speak(speech);
      } catch (_) { unavailable(); }
    }
    function paint(changed) {
      levels.forEach(function (btn, i) { setPressed(btn, i + 1 === state.level); });
      stars.forEach(function (btn, i) {
        var earned = i < state.earned;
        setPressed(btn, earned);
        btn.firstChild.textContent = earned ? '★' : '☆';
      });
      cards.forEach(function (btn, i) {
        if (mode === 'transition') btn.hidden = i !== state.step;
        else if (mode === 'firstthen') { if (i === 0) setPressed(btn, state.firstDone); }
        else if (mode !== 'token') setPressed(btn, state.selected === i);
      });
      if (mode === 'transition') {
        count.textContent = text.step + ' ' + (state.step + 1) + ' ' + text.of + ' ' + items.length;
        previous.disabled = state.step === 0; next.disabled = state.step + 1 >= items.length;
      }
      if (mode === 'token') count.textContent = state.earned === state.total ? text.done : state.earned + ' ' + text.of + ' ' + state.total;
      if (changed && opts.change) opts.change(Object.assign({}, state));
    }
    function pick(i) {
      if (mode === 'firstthen') { if (i === 0) state.firstDone = !state.firstDone; }
      else if (mode !== 'transition' && mode !== 'token') state.selected = i;
      paint(true); say(items[i].voice, items[i].id);
    }
    if (mode === 'bodycheck') {
      var scale = node(body, 'section'); node(scale, 'h2', '', text.level);
      var levelsRow = node(scale, 'div', 'sq-levels');
      text.levels.forEach(function (name, index) {
        var detail = text.level + ' ' + (index + 1) + ', ' + name;
        var item = button(levelsRow, 'sq-level', '', function () {
          state.level = index + 1; paint(true); say(detail, 'level-' + state.level);
        }, true);
        node(item, 'b', '', index + 1); node(item, 'span', '', name);
        label(item, detail); levels.push(item);
      });
    }
    if (mode === 'token') {
      var tokens = node(body, 'section'); count = node(tokens, 'h2');
      count.setAttribute('aria-live', 'polite'); count.setAttribute('aria-atomic', 'true');
      var track = node(tokens, 'div', 'sq-tokens');
      Array.from({ length: state.total }).forEach(function (_, index) {
        var star = button(track, 'sq-star', '', function () {
          state.earned = index + 1 === state.earned ? index : index + 1; paint(true);
          say(count.textContent + (state.earned === state.total ? '. ' + items[items.length - 1].voice : ''), 'token-' + state.earned);
        }, true);
        node(star, 'b').setAttribute('aria-hidden', 'true'); node(star, 'span', '', index + 1);
        label(star, text.token + ' ' + (index + 1) + ' ' + text.of + ' ' + state.total); stars.push(star);
      });
    }
    if (mode === 'transition') {
      count = node(body, 'h2');
      count.setAttribute('aria-live', 'polite'); count.setAttribute('aria-atomic', 'true');
    }
    var section = node(body, 'section');
    if (mode === 'bodycheck') node(section, 'h2', '', text.where);
    var grid = node(section, 'div', 'sq-grid');
    items.forEach(function (item, i) {
      var btn = button(grid, 'sq-card', '', function () { pick(i); }, true);
      var prefix = mode === 'firstthen' ? (i === 0 ? text.first : text.then) : '';
      if (prefix) node(btn, 'span', 'sq-type', prefix);
      if (item.image) {
        var image = node(btn, 'img'); image.alt = ''; image.referrerPolicy = 'no-referrer'; image.draggable = false;
        image.onerror = function () { image.hidden = true; node(btn, 'span', 'sq-note', text.image); };
        image.src = item.image;
      }
      node(btn, 'span', 'sq-label', item.label).dir = 'auto';
      label(btn, (prefix ? prefix + ': ' : '') + item.label);
      cards.push(btn);
    });
    var onTransitionKey = null;
    if (mode === 'transition') {
      nav = node(body, 'div', 'sq-controls');
      function move(offset) {
        state.step = Math.min(Math.max(0, state.step + offset), items.length - 1); paint(true);
        if (document.activeElement === document.body || document.activeElement.disabled) cards[state.step].focus();
        say(items[state.step].voice, items[state.step].id);
        access.reset();
      }
      previous = button(nav, '', text.back, function () { move(-1); }, true);
      next = button(nav, '', text.next, function () { move(1); }, true);
      onTransitionKey = function (ev) {
        if (!alive || (prefs && prefs.mode === 'scan') || ev.ctrlKey || ev.metaKey || ev.altKey || ev.shiftKey) return;
        var tag = ev.target && ev.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        var isRtl = model.direction === 'rtl';
        if (ev.key === 'ArrowRight') { ev.preventDefault(); move(isRtl ? -1 : 1); }
        else if (ev.key === 'ArrowLeft') { ev.preventDefault(); move(isRtl ? 1 : -1); }
      };
      root.addEventListener('keydown', onTransitionKey);
    }
    if (opts.credits) node(stage, 'div', 'sq-credits', opts.credits);
    paint(false);
    if (overlay) root.focus({ preventScroll: true });
    access = connectStudioAccess(root, prefs, {
      trap: overlay, close: opts.close, pause: function (paused) { if (pause) pause.textContent = paused ? text.resume : text.pause; },
      cue: function (cue) { say(cue, 'cue', true); }
    });
    return function () {
      alive = false; access.destroy();
      if (onTransitionKey) root.removeEventListener('keydown', onTransitionKey);
      if (opts.stop) opts.stop(); else if (window.speechSynthesis) window.speechSynthesis.cancel();
      root.replaceChildren();
      if (overlay && hasFocus && hasFocus.isConnected && hasFocus.focus && !hasFocus.closest('[inert]')) hasFocus.focus({ preventScroll: true });
    };
  }

function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
let _alloW2DTFn = null;
function _alloW2DT(key, english, params) {
  const fn = typeof _alloW2DTFn === 'function' ? _alloW2DTFn : typeof window !== 'undefined' && typeof window.__alloT === 'function' ? window.__alloT : null;
  let value = '';
  try {
    value = fn ? fn(key, params) : '';
  } catch (_) {
    value = '';
  }
  const out = typeof value === 'string' && value && value !== key ? value : english;
  if (params && typeof params === 'object') {
    return String(out).replace(/\{([^{}]+)\}/g, (m, k) => params[k] !== undefined && params[k] !== null ? String(params[k]) : m);
  }
  return out;
}
// Keep only portable speech provenance; imported lesson data cannot add fields
// to the delivery envelope through clip metadata.
function sanitizeWordSoundsAudioProvenance(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const out = {
    version: 1
  };
  ['provider', 'engine', 'resolvedVoice', 'voice', 'language', 'model'].forEach(key => {
    if (Object.prototype.hasOwnProperty.call(value, key) && typeof value[key] === 'string' && value[key].length && value[key].length <= 120) out[key] = value[key];
  });
  if (['synthesized', 'recorded_bank', 'unknown', 'teacher_recording'].includes(value.source)) out.source = value.source;
  return Object.keys(out).length > 1 ? out : null;
}
const ALLO_AAC_BOARD_FORMAT = 'alloflow.aac-board';
const ALLO_AAC_BOARD_VERSION = 1;
const ALLO_LIVE_AAC_SCHEMA = 'alloflow.live-aac';
const ALLO_LIVE_AAC_VERSION = 2;
const ALLO_LIVE_AAC_TTL_MS = 15 * 60 * 1000;
const ALLO_AAC_MAX_PAGES = 12;
const ALLO_AAC_MAX_CELLS_PER_PAGE = 64;
const ALLO_AAC_MAX_CELLS = 256;
const ALLO_AAC_MAX_IMAGE_CHARS = 128 * 1024;
const ALLO_AAC_LIVE_IMAGE_ITEM_CHARS = 256 * 1024;
const ALLO_AAC_PACK_IMAGE_ITEM_CHARS = 2 * 1024 * 1024;
const ALLO_AAC_LIVE_IMAGE_CHARS = 480 * 1024;
const ALLO_AAC_PACK_IMAGE_CHARS = 4 * 1024 * 1024;
const ALLO_AAC_MAX_AUDIO_CHARS = 256 * 1024;
const ALLO_AAC_PACK_AUDIO_ITEM_CHARS = 1024 * 1024;
const ALLO_AAC_PACK_AUDIO_CHARS = 1024 * 1024;
const _alloAacText = (value, max = 240) => String(value == null ? String() : value).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
// Device-speech fallback when no recording or cloud/host voice played the phrase.
const _alloAacStudentDeviceVoice = (text, locale, onDone, rate) => {
  const finish = () => {
    if (typeof onDone === 'function') {
      try {
        onDone();
      } catch (_) {}
    }
  };
  if (typeof window === 'undefined') {
    finish();
    return false;
  }
  try {
    if (typeof window.__alloIsGlobalMuted === 'function' ? window.__alloIsGlobalMuted() : window._alloGlobalMute) {
      finish();
      return false;
    }
  } catch (_) {}
  try {
    if (JSON.parse(window.localStorage.getItem('alloflow_ai_config') || '{}', function (k, v) {
      return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v;
    }).ttsProvider === 'off') {
      finish();
      return false;
    }
  } catch (_) {}
  const synth = window.speechSynthesis;
  const phrase = String(text == null ? '' : text).trim();
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined' || !phrase) {
    finish();
    return false;
  }
  try {
    const u = new SpeechSynthesisUtterance(phrase);
    u.rate = Math.max(0.5, Math.min(2, Number(rate) || Number(window.__alloPlaybackRate) || 1));
    if (typeof window.__alloVoiceVolume === 'number' && isFinite(window.__alloVoiceVolume)) u.volume = Math.max(0, Math.min(1, window.__alloVoiceVolume));
    if (locale && /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(locale))) u.lang = String(locale);
    let settled = false;
    let fallbackTimer = null;
    const settle = () => {
      if (settled) return;
      settled = true;
      if (fallbackTimer) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      finish();
    };
    u.onend = settle;
    u.onerror = settle;
    fallbackTimer = setTimeout(settle, 15000);
    synth.cancel();
    synth.speak(u);
    return true;
  } catch (_) {
    finish();
    return false;
  }
};
const _alloAacInteger = (value, min, max, fallback) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(min, Math.min(max, Math.round(number))) : fallback;
};
const _alloAacHash = value => {
  const text = typeof value === 'string' ? value : JSON.stringify(value || null);
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
};
const _alloAacId = (value, fallback) => {
  const clean = _alloAacText(value, 96).replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
  return clean || fallback;
};
const _alloAacLocale = value => {
  const locale = _alloAacText(value, 40);
  return /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}$/.test(locale) ? locale : 'en-US';
};
const _alloAacIsRtlLocale = locale => /^(?:ar|fa|he|ur|ps|sd|ug)(?:-|$)/i.test(locale);
const _alloAacTimestamp = value => {
  let ms = NaN;
  if (value instanceof Date) ms = value.getTime();else if (value && typeof value.toMillis === 'function') ms = Number(value.toMillis());else if (typeof value === 'number') ms = value;else if (typeof value === 'string' && value.trim()) {
    const num = Number(value);
    ms = Number.isFinite(num) ? num : Date.parse(value);
  } else {
    const num = Number(value);
    ms = Number.isFinite(num) ? num : Date.parse(String(value || String()));
  }
  return Number.isFinite(ms) && Math.abs(ms) <= 8640000000000000 ? ms : 0;
};
// A picture's credit (Mulberry is CC BY-SA, Commons photos their own licence)
// travels with the picture it names; text only, links only when https.
const _alloAacCredit = value => {
  if (!value || typeof value !== 'object' || typeof value.license !== 'string' || !value.license.trim()) return null;
  const credit = {
    license: _alloAacText(value.license, 120)
  };
  ['set', 'author', 'via'].forEach(key => {
    const text = _alloAacText(value[key], 160);
    if (text) credit[key] = text;
  });
  const title = _alloAacText(value.title, 160);
  if (title) credit.title = title;
  ['url', 'licenseUrl'].forEach(key => {
    const link = _alloAacText(value[key], 500);
    if (/^https:\/\/[^\s]+$/i.test(link)) credit[key] = link;
  });
  if (value.modified === true) credit.modified = true;
  return credit;
};
const _alloAacSafeImage = (value, remaining, perItemLimit = ALLO_AAC_MAX_IMAGE_CHARS) => {
  if (typeof value !== 'string' || value.length > perItemLimit || value.length > remaining) return null;
  if (/^data:image\/(?:png|jpe?g|webp|gif|avif);base64,[A-Za-z0-9+/]*={0,2}$/i.test(value)) return value;
  const match = value.match(/^data:image\/svg\+xml;base64,([A-Za-z0-9+/]*={0,2})$/i);
  if (!match || typeof atob !== 'function') return null;
  try {
    const svg = atob(match[1]);
    if (svg.length > perItemLimit || !/<svg(?:\s|>)/i.test(svg)) return null;
    const unsafe = /<\s*(?:script|foreignObject|iframe|object|embed|link|style|image|audio|video|a|use|animate|animateTransform|animateMotion|set|feImage|handler|mpath)\b/i.test(svg) || /<!\s*(?:DOCTYPE|ENTITY)\b|<\?xml-stylesheet\b/i.test(svg) || /&#(?:x[0-9a-f]+|\d+);/i.test(svg) || /\son[a-z]+\s*=/i.test(svg) || /(?:href|xlink:href)\s*=\s*(?:['"]\s*(?!#)|[^\s'">#])/i.test(svg) || /(?:url\s*\(|@import|javascript:|vbscript:|expression\s*\()/i.test(svg);
    return unsafe ? null : value;
  } catch (_) {
    return null;
  }
};
const _alloAacSafeAudio = (audio, remaining, preparedOnly, perItemLimit = ALLO_AAC_MAX_AUDIO_CHARS) => {
  if (!audio || typeof audio !== 'object' || Array.isArray(audio)) return null;
  const kind = audio.kind === 'prepared' ? 'prepared' : audio.kind === 'custom' ? 'custom' : null;
  if (!kind || preparedOnly && kind !== 'prepared') return null;
  const data = typeof audio.data === 'string' ? audio.data : String();
  if (!data || data.length > perItemLimit || data.length > remaining) return null;
  const match = data.match(/^data:(audio\/(?:mpeg|mp3|mp4|aac|ogg|wav|webm|flac|x-wav));base64,[A-Za-z0-9+/]*={0,2}$/i);
  if (!match) return null;
  const mime = _alloAacText(audio.mime, 80).toLowerCase();
  if (!mime || mime !== match[1].toLowerCase()) return null;
  const clean = {
    kind,
    mime,
    data
  };
  if (audio.profile && typeof audio.profile === 'object' && !Array.isArray(audio.profile)) {
    const profile = {};
    ['voice', 'language', 'provider', 'engine', 'model', 'voiceResolverVersion'].forEach(key => {
      const text = _alloAacText(audio.profile[key], 80);
      if (text) profile[key] = text;
    });
    const rate = Number(audio.profile.synthesisRate);
    if (Number.isFinite(rate)) profile.synthesisRate = Math.max(0.25, Math.min(4, rate));
    if (Object.keys(profile).length) clean.profile = profile;
  }
  return clean;
};
const _alloAacLegacyPackage = raw => {
  if (!raw || typeof raw !== 'object') return null;
  const type = raw.type === 'board' ? 'board' : raw.type === 'schedule' || raw.type === 'sequence' ? 'schedule' : null;
  if (!type) return null;
  const title = _alloAacText(raw.title, 160) || (type === 'board' ? 'AAC Board' : 'Visual Sequence');
  const pageSources = type === 'board' ? Array.isArray(raw.pages) && raw.pages.length ? raw.pages : [{
    id: 'page-1',
    title,
    cols: raw.cols,
    words: raw.words
  }] : [{
    id: 'page-1',
    title,
    cols: 1,
    words: raw.items
  }];
  return {
    format: ALLO_AAC_BOARD_FORMAT,
    version: ALLO_AAC_BOARD_VERSION,
    exportedAt: new Date(_alloAacTimestamp(raw.timestamp) || Date.now()).toISOString(),
    board: {
      id: _alloAacId(raw.id, 'legacy-board'),
      title,
      locale: _alloAacLocale(raw.locale || raw.language),
      direction: raw.direction,
      pinCoreRow: raw.pinCoreRow === true
    },
    pages: pageSources.map((page, pageIndex) => ({
      id: page && page.id || 'page-' + (pageIndex + 1),
      title: _alloAacText(page && page.title, 160) || title,
      cols: type === 'schedule' ? 1 : _alloAacInteger(page && page.cols, 1, 12, _alloAacInteger(raw.cols, 1, 12, 4)),
      cells: (Array.isArray(page && page.cells) ? page.cells : Array.isArray(page && page.words) ? page.words : []).map((cell, cellIndex) => {
        const source = cell && typeof cell === 'object' ? cell : {
          word: cell
        };
        const label = _alloAacText(source.displayLabel || source.translatedLabel || source.label || source.word, 160);
        const cols = Math.max(1, Number(page && page.cols) || Number(raw.cols) || 4);
        return {
          id: _alloAacId(source.id, 'cell-' + (pageIndex + 1) + '-' + (cellIndex + 1)),
          index: cellIndex,
          row: type === 'schedule' ? cellIndex : Math.floor(cellIndex / cols),
          col: type === 'schedule' ? 0 : cellIndex % cols,
          displayLabel: label,
          hidden: source.hidden === true,
          isSpacer: source.isSpacer === true,
          linkToPageId: source.linkToPageId,
          vocalLabel: _alloAacText(source.spokenText || source.vocalLabel || source.translatedLabel || source.word || source.label, 500) || label,
          originalLabel: _alloAacText(source.originalLabel || source.label || source.word, 160) || label,
          description: _alloAacText(source.description, 400),
          category: _alloAacText(source.category || source.wordType, 80),
          image: source.image || null
        };
      })
    })),
    metadata: {
      privacy: {
        customAudioIncluded: false,
        preparedAudioIncluded: false
      },
      omittedNonportableImages: 0,
      omittedCustomAudio: 0,
      omittedPreparedAudio: 0,
      warnings: ['Opened from a legacy visual support.']
    }
  };
};
// Quick Board state is bounded metadata. The student cards, words and all
// media are reconstructed exclusively from the normalized AAC page below.
const _alloAacQuick = (data, pages) => {
  const modes = ['firstthen', 'choice', 'token', 'calming', 'sensory', 'askme', 'bodycheck', 'transition'];
  if (!data || !modes.includes(data.mode) || pages.length !== 1) return null;
  const {
      mode
    } = data,
    cells = pages[0].cells;
  if (!cells.length || cells.length > 30 || cells.some(c => !c.displayLabel || c.hidden || c.isSpacer || c.linkToPageId)) return null;
  if (mode === 'firstthen' && cells.length !== 2 || mode === 'choice' && (cells.length < 2 || cells.length > 4)) return null;
  const supplied = data.state || {},
    access = data.access || {},
    motor = access.motor || {};
  const state = {
    selected: _alloAacInteger(supplied.selected, -1, cells.length - 1, -1)
  };
  if (mode === 'token') {
    state.total = _alloAacInteger(supplied.total, 2, 10, 5);
    state.earned = _alloAacInteger(supplied.earned, 0, state.total, 0);
  }
  if (mode === 'firstthen') state.firstDone = supplied.firstDone === true;
  if (mode === 'bodycheck') state.level = _alloAacInteger(supplied.level, 0, 10, 0);
  if (mode === 'transition') state.step = _alloAacInteger(supplied.step, 0, cells.length - 1, 0);
  const holdMs = [250, 500, 800].includes(motor.holdMs) ? motor.holdMs : 0;
  return {
    mode,
    state,
    access: {
      mode: access.mode === 'scan' ? 'scan' : 'touch',
      manual: access.manual === true,
      cues: access.cues === true,
      scanPattern: access.scanPattern === 'row-col' ? 'row-col' : 'linear',
      scanSpeed: [1000, 3000, 4000].includes(access.scanSpeed) ? access.scanSpeed : 2000,
      rate: [.75, 1.2].includes(access.rate) ? access.rate : 1,
      motor: {
        holdMs,
        bounceMs: [300, 500, 800].includes(motor.bounceMs) ? motor.bounceMs : 0,
        hoverDwell: !!holdMs && motor.hoverDwell === true,
        releaseToActivate: !holdMs && motor.releaseToActivate === true
      }
    }
  };
};
const _alloNormalizePortableAacBoardPackage = (value, options = {}) => {
  const isVersioned = !!(value && value.format === ALLO_AAC_BOARD_FORMAT && Number(value.version) === ALLO_AAC_BOARD_VERSION);
  const source = isVersioned ? value : options.allowLegacy ? _alloAacLegacyPackage(value) : null;
  if (!source || !source.board || !Array.isArray(source.pages)) return null;
  const allowAudio = options.allowAudio === true;
  const preparedOnly = options.preparedOnly === true;
  const privacy = source.metadata && source.metadata.privacy && typeof source.metadata.privacy === 'object' ? source.metadata.privacy : {};
  const hasMaxImg = options.maxImageChars !== undefined && options.maxImageChars !== null && options.maxImageChars !== '' && Number.isFinite(Number(options.maxImageChars));
  const hasMaxAud = options.maxAudioChars !== undefined && options.maxAudioChars !== null && options.maxAudioChars !== '' && Number.isFinite(Number(options.maxAudioChars));
  let remainingImages = Math.max(0, hasMaxImg ? Number(options.maxImageChars) : ALLO_AAC_PACK_IMAGE_CHARS);
  let remainingAudio = Math.max(0, hasMaxAud ? Number(options.maxAudioChars) : ALLO_AAC_PACK_AUDIO_CHARS);
  const imageItemLimit = Math.max(1, Number(options.maxImageItemChars) || ALLO_AAC_MAX_IMAGE_CHARS);
  const audioItemLimit = Math.max(1, Number(options.maxAudioItemChars) || ALLO_AAC_MAX_AUDIO_CHARS);
  let cellCount = 0;
  let customIncluded = false;
  let preparedIncluded = false;
  let omittedImages = Math.max(0, _alloAacInteger(source.metadata && source.metadata.omittedNonportableImages, 0, 100000, 0));
  let omittedCustom = Math.max(0, _alloAacInteger(source.metadata && source.metadata.omittedCustomAudio, 0, 100000, 0));
  let omittedPrepared = Math.max(0, _alloAacInteger(source.metadata && source.metadata.omittedPreparedAudio, 0, 100000, 0));
  const boundedPages = source.pages.slice(0, ALLO_AAC_MAX_PAGES);
  const usedIds = new Set();
  const targets = new Map();
  const pageIds = boundedPages.map((page, pageIndex) => {
    const raw = String(page && page.id || '');
    let id = _alloAacId(raw, 'page-' + (pageIndex + 1));
    let suffix = 0;
    while (usedIds.has(id)) id = 'page-' + (pageIndex + 1) + '-' + ++suffix;
    usedIds.add(id);
    if (raw) targets.set(raw, targets.has(raw) ? null : id);
    return id;
  });
  let truncated = source.pages.length > boundedPages.length;
  const pages = boundedPages.map((page, pageIndex) => {
    const sourceCells = Array.isArray(page && page.cells) ? page.cells : [];
    const columns = _alloAacInteger(page && page.cols, 1, 12, 4);
    if (sourceCells.length > ALLO_AAC_MAX_CELLS_PER_PAGE || cellCount + sourceCells.length > ALLO_AAC_MAX_CELLS) truncated = true;
    const cells = sourceCells.slice(0, ALLO_AAC_MAX_CELLS_PER_PAGE).flatMap((cell, cellIndex) => {
      if (cellCount >= ALLO_AAC_MAX_CELLS) return [];
      cellCount += 1;
      if (!cell || typeof cell !== 'object' || cell.hidden === true || cell.isSpacer === true) {
        // Old packages can still contain a masked label and audio. Only its
        // grid coordinates may reach a student, even if audio is opted in.
        return [{
          id: 'empty-' + pageIndex + '-' + cellIndex,
          index: cellIndex,
          row: Math.floor(cellIndex / columns),
          col: cellIndex % columns,
          displayLabel: '',
          vocalLabel: '',
          originalLabel: '',
          description: '',
          category: 'other',
          image: null,
          ...(cell && cell.hidden === true ? {
            hidden: true
          } : {}),
          ...(!cell || typeof cell !== 'object' || cell.isSpacer === true ? {
            isSpacer: true
          } : {})
        }];
      }
      const displayLabel = _alloAacText(cell.displayLabel || cell.vocalLabel || cell.originalLabel, 160);
      const vocalLabel = _alloAacText(cell.spokenText || cell.vocalLabel || cell.displayLabel || cell.originalLabel, 500) || displayLabel;
      const safeImage = _alloAacSafeImage(cell.image, remainingImages, imageItemLimit);
      if (safeImage) remainingImages -= safeImage.length;else if (cell.image) omittedImages += 1;
      const clean = {
        id: _alloAacId(cell.id, 'cell-' + (pageIndex + 1) + '-' + (cellIndex + 1)),
        index: _alloAacInteger(cell.index, 0, 999, cellIndex),
        row: _alloAacInteger(cell.row, 0, 99, Math.floor(cellIndex / columns)),
        col: _alloAacInteger(cell.col, 0, 99, cellIndex % columns),
        displayLabel,
        vocalLabel,
        originalLabel: _alloAacText(cell.originalLabel || cell.displayLabel || cell.vocalLabel, 160) || displayLabel,
        description: _alloAacText(cell.description, 400),
        category: _alloAacText(cell.category, 80),
        image: safeImage
      };
      const target = typeof cell.linkToPageId === 'string' && targets.get(cell.linkToPageId);
      if (target) clean.linkToPageId = target;
      const credit = safeImage ? _alloAacCredit(cell.credit) : null;
      if (credit) clean.credit = credit;
      if (cell.audio && cell.audio.kind === 'custom') {
        if (allowAudio && !preparedOnly && privacy.customAudioIncluded === true) {
          const audio = _alloAacSafeAudio(cell.audio, remainingAudio, false, audioItemLimit);
          if (audio && audio.kind === 'custom') {
            clean.audio = audio;
            remainingAudio -= audio.data.length;
            customIncluded = true;
          } else {
            omittedCustom += 1;
          }
        } else {
          omittedCustom += 1;
        }
      } else if (cell.audio && cell.audio.kind === 'prepared') {
        if (allowAudio && privacy.preparedAudioIncluded === true) {
          const audio = _alloAacSafeAudio(cell.audio, remainingAudio, preparedOnly, audioItemLimit);
          if (audio && audio.kind === 'prepared') {
            clean.audio = audio;
            remainingAudio -= audio.data.length;
            preparedIncluded = true;
          } else {
            omittedPrepared += 1;
          }
        } else {
          omittedPrepared += 1;
        }
      }
      return isVersioned || displayLabel || vocalLabel || safeImage ? [clean] : [];
    });
    return {
      id: pageIds[pageIndex],
      title: _alloAacText(page && page.title, 160) || 'Page ' + (pageIndex + 1),
      cols: columns,
      cells
    };
  }).filter(page => isVersioned || page.cells.length);
  if (!pages.length) return null;
  const reached = new Set(pages.filter(pg => pg.cells.length).map(pg => pg.id));
  pages.forEach(pg => pg.cells.forEach(cell => {
    if (cell.linkToPageId && !reached.has(cell.linkToPageId)) delete cell.linkToPageId;
  }));
  const locale = _alloAacLocale(source.board.locale);
  const warnings = (Array.isArray(source.metadata && source.metadata.warnings) ? source.metadata.warnings : []).slice(0, 20).map(warning => _alloAacText(warning, 240)).filter(Boolean);
  const quick = source.board.quick ? _alloAacQuick(source.board.quick, pages) : null;
  if (source.board.quick && (!quick || truncated || omittedImages > 0)) return null;
  const sizeWarning = 'Some pages or cells exceed this destination’s size limit.';
  if (truncated && !warnings.includes(sizeWarning)) warnings.unshift(sizeWarning);
  return {
    format: ALLO_AAC_BOARD_FORMAT,
    version: ALLO_AAC_BOARD_VERSION,
    exportedAt: _alloAacText(source.exportedAt, 80),
    board: {
      id: _alloAacId(source.board.id, 'board'),
      title: _alloAacText(source.board.title, 160) || 'AAC Board',
      locale,
      ...(source.board.pinCoreRow === true ? {
        pinCoreRow: true
      } : {}),
      ...(quick ? {
        quick
      } : {}),
      direction: source.board.direction === 'rtl' || source.board.direction !== 'ltr' && _alloAacIsRtlLocale(locale) ? 'rtl' : 'ltr'
    },
    pages,
    metadata: {
      privacy: {
        customAudioIncluded: customIncluded,
        preparedAudioIncluded: preparedIncluded
      },
      omittedNonportableImages: omittedImages,
      omittedCustomAudio: omittedCustom,
      omittedPreparedAudio: omittedPrepared,
      warnings
    }
  };
};
const _alloBuildLiveAacPayload = (raw, now = Date.now()) => {
  const portable = _alloNormalizePortableAacBoardPackage(raw, {
    allowLegacy: true,
    allowAudio: false,
    maxImageChars: ALLO_AAC_LIVE_IMAGE_CHARS,
    maxImageItemChars: ALLO_AAC_LIVE_IMAGE_ITEM_CHARS
  });
  if (!portable) return null;
  const timestamp = Math.round(Number(now) || Date.now());
  const hash = _alloAacHash(portable);
  return {
    schema: ALLO_LIVE_AAC_SCHEMA,
    version: ALLO_LIVE_AAC_VERSION,
    payloadId: 'aac-' + timestamp.toString(36) + '-' + hash,
    timestamp,
    expiresAt: timestamp + ALLO_LIVE_AAC_TTL_MS,
    sender: 'Teacher',
    package: portable
  };
};
const _alloReadLiveAacPayload = (raw, now = Date.now()) => {
  if (!raw || typeof raw !== 'object') return null;
  const current = Number(now) || Date.now();
  const isVersioned = raw.schema === ALLO_LIVE_AAC_SCHEMA && Number(raw.version) === ALLO_LIVE_AAC_VERSION;
  const timestamp = _alloAacTimestamp(raw.timestamp);
  const expiresAt = isVersioned ? _alloAacTimestamp(raw.expiresAt) : timestamp + ALLO_LIVE_AAC_TTL_MS;
  if (!timestamp || timestamp > current + 5 * 60 * 1000 || expiresAt <= current || expiresAt <= timestamp || expiresAt > timestamp + 60 * 60 * 1000) return null;
  const portable = _alloNormalizePortableAacBoardPackage(isVersioned ? raw.package : raw, {
    allowLegacy: !isVersioned,
    allowAudio: false,
    maxImageChars: ALLO_AAC_LIVE_IMAGE_CHARS,
    maxImageItemChars: ALLO_AAC_LIVE_IMAGE_ITEM_CHARS
  });
  if (!portable) return null;
  return {
    schema: ALLO_LIVE_AAC_SCHEMA,
    version: ALLO_LIVE_AAC_VERSION,
    payloadId: _alloAacId(isVersioned ? raw.payloadId : null, 'aac-' + timestamp.toString(36) + '-' + _alloAacHash(portable)),
    timestamp,
    expiresAt,
    sender: 'Teacher',
    package: portable
  };
};
const _alloBuildLocalAacPayload = (raw, resourceId, now = Date.now()) => {
  const portable = _alloNormalizePortableAacBoardPackage(raw, {
    allowAudio: true,
    maxImageChars: ALLO_AAC_PACK_IMAGE_CHARS,
    maxImageItemChars: ALLO_AAC_PACK_IMAGE_ITEM_CHARS,
    maxAudioChars: ALLO_AAC_PACK_AUDIO_CHARS,
    maxAudioItemChars: ALLO_AAC_PACK_AUDIO_ITEM_CHARS
  });
  if (!portable) return null;
  const timestamp = Math.round(Number(now) || Date.now());
  return {
    schema: ALLO_LIVE_AAC_SCHEMA,
    version: ALLO_LIVE_AAC_VERSION,
    payloadId: 'history-' + _alloAacId(resourceId, _alloAacHash(portable)) + '-' + timestamp.toString(36),
    timestamp,
    expiresAt: timestamp + 24 * 60 * 60 * 1000,
    sender: 'Teacher',
    localOnly: true,
    package: portable
  };
};
// Student homework/QR packs share the same portable AAC media contract as
// live delivery. Generic resources receive the host Firestore sanitizers;
// pack-only quiz images and prepared Word Sounds audio remain tightly bounded.
const _alloSerializeResourceForStudentPack = (item, deps = {}) => {
  const sanitizeHistoryForCloud = deps && deps.sanitizeHistoryForCloud;
  const stripUndefined = deps && deps.stripUndefined;
  if (!item || typeof item !== 'object' || !item.id || !item.type) return null;
  // An imported submission copy is the teacher's review record, never a student resource.
  if (item.data && typeof item.data === 'object' && item.data.submissionCopy) return null;
  // A Study or Family Guide travels only as its learner projection.
  const guideTransport = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.SessionTransport;
  if (item.type === 'lesson-plan' && typeof guideTransport?.isStudentDeliverableGuide === 'function' && guideTransport.isStudentDeliverableGuide(item)) {
    item = guideTransport.projectStudentGuide(item) || item;
  }
  const referenceAudioSource = item;
  // Hydrated or not, explicit reading text is decoded exactly once. Invalid
  // envelopes retain their marker so packing cannot turn them into ready prose.
  if (item.type === 'simplified' && item.dataEncoding === 'json-text/v1') {
    try {
      const decoded = typeof item.data === 'string' ? JSON.parse(item.data, function (k, v) {
        return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v;
      }) : null;
      if (typeof decoded === 'string') item = {
        ...item,
        data: decoded,
        dataEncoding: 'text/v1'
      };
    } catch (_) {/* retain the invalid explicit envelope through sanitization */}
  }
  // Student packs are an independent egress boundary. A lesson or import
  // can wrap Memory Aids several levels down, so both the shared helper and
  // this fail-closed local gate inspect the entire resource graph. Evidence
  // fields on neutral sibling resources remain untouched.
  const sharedMemoryAidSanitizer = deps && deps.sanitizeMemoryAidResourceForBoundary || typeof window !== 'undefined' && window.sanitizeMemoryAidResourceForBoundary;
  if (typeof sharedMemoryAidSanitizer === 'function') {
    try {
      const sharedSafeItem = sharedMemoryAidSanitizer(item);
      if (sharedSafeItem && typeof sharedSafeItem === 'object') item = sharedSafeItem;
    } catch (_) {}
  }
  // Always run the local pass as the last gate: a stale/identity helper must
  // not silently turn offline, QR, or mailbox delivery into a pass-through.
  const privateEvidenceKeys = new Set(['practiceAttempts', 'retrievalAttempts']);
  const isMemoryAidNode = value => value && typeof value === 'object' && !Array.isArray(value) && [value.type, value.artifactType].some(candidate => typeof candidate === 'string' && candidate.trim().toLowerCase().replace(/[\s_]+/g, '-') === 'memory-aid');
  const sanitizeNestedMemoryAidEvidence = (value, inMemoryAid, seen) => {
    if (!value || typeof value !== 'object' || value instanceof Date) return value;
    const prototype = Object.getPrototypeOf(value);
    if (!Array.isArray(value) && prototype !== Object.prototype && prototype !== null) return value;
    const memoryAidScope = !!inMemoryAid || isMemoryAidNode(value);
    const visited = seen || {
      neutral: new WeakMap(),
      memoryAid: new WeakMap()
    };
    const cache = memoryAidScope ? visited.memoryAid : visited.neutral;
    if (cache.has(value)) return cache.get(value);
    const safeValue = Array.isArray(value) ? [] : {};
    cache.set(value, safeValue);
    Object.entries(value).forEach(([key, nestedValue]) => {
      if (memoryAidScope && privateEvidenceKeys.has(key)) return;
      safeValue[key] = sanitizeNestedMemoryAidEvidence(nestedValue, memoryAidScope, visited);
    });
    return safeValue;
  };
  item = sanitizeNestedMemoryAidEvidence(item, false);
  // Source excerpts belong to the teacher project, including nested challenges.
  const stripAppliedSources = (value, scoped = false, seen = {
    neutral: new WeakMap(),
    applied: new WeakMap()
  }) => {
    if (!value || typeof value !== 'object' || value instanceof Date) return value;
    const prototype = Object.getPrototypeOf(value);
    if (!Array.isArray(value) && prototype !== Object.prototype && prototype !== null) return value;
    const active = scoped || [value.type, value.artifactType].some(type => typeof type === 'string' && type.trim().toLowerCase().replace(/[\s_]+/g, '-') === 'applied-challenge');
    const cache = active ? seen.applied : seen.neutral;
    if (cache.has(value)) return cache.get(value);
    const result = Array.isArray(value) ? [] : {};
    cache.set(value, result);
    Object.entries(value).forEach(([key, nested]) => {
      if (!(active && ['sourceExcerpt', 'qualityReview'].includes(key))) result[key] = stripAppliedSources(nested, active, seen);
    });
    return result;
  };
  item = stripAppliedSources(item);
  // AAC homework and QR packs use an explicit portable-media contract.
  // The package privacy flag is the teacher's per-export consent boundary:
  // prepared speech may travel only when that flag is true. Custom voice
  // recordings are never serialized to a student pack.
  if (item.type === 'aac-board') {
    const portable = _alloNormalizePortableAacBoardPackage(item.data, {
      allowAudio: true,
      preparedOnly: true,
      maxImageChars: ALLO_AAC_PACK_IMAGE_CHARS,
      maxImageItemChars: ALLO_AAC_PACK_IMAGE_ITEM_CHARS,
      maxAudioChars: ALLO_AAC_PACK_AUDIO_CHARS,
      maxAudioItemChars: ALLO_AAC_PACK_AUDIO_ITEM_CHARS
    });
    if (!portable) return null;
    portable.pages.forEach(page => {
      page.cells.forEach(cell => {
        if (cell.audio) {
          cell.audio = {
            kind: cell.audio.kind,
            mime: cell.audio.mime,
            data: cell.audio.data
          };
        }
      });
    });
    const timestamp = _alloAacTimestamp(item.timestamp);
    const meta = typeof item.meta === 'string' ? _alloAacText(item.meta, 240) : String();
    const source = typeof item.source === 'string' && /^[a-z0-9][a-z0-9._-]{0,63}$/i.test(item.source.trim()) ? item.source.trim() : String();
    return stripUndefined({
      id: _alloAacId(item.id, 'aac-board-' + _alloAacHash(portable)),
      type: 'aac-board',
      title: _alloAacText(item.title, 160) || portable.board.title || 'AAC Board',
      data: portable,
      meta: meta || undefined,
      timestamp: timestamp > 0 ? timestamp : undefined,
      source: source || undefined
    });
  }
  if (typeof sanitizeHistoryForCloud !== 'function') return null;
  let cleaned;
  try {
    const viaCloud = sanitizeHistoryForCloud([item]);
    if (!Array.isArray(viaCloud) || !viaCloud[0] || typeof viaCloud[0] !== 'object') return null; // private item — never packs
    cleaned = viaCloud[0];
  } catch (_) {
    return null;
  }
  if (typeof window !== 'undefined' && typeof window.sanitizeSessionValue === 'function') {
    try {
      cleaned = window.sanitizeSessionValue(cleaned, 'resource');
    } catch (_) {
      return null;
    }
    if (!cleaned || typeof cleaned !== 'object') return null;
  }
  // Lesson-path planning data (seed text, parents, roles) stays with the teacher,
  // and a "Start blank" resource that is still unfilled never packs.
  const blankDraftMinimum = item.lessonPath && item.lessonPath.seed && item.lessonPath.seed.kind === 'blank' && typeof window !== 'undefined' && window.AlloModules && window.AlloModules.GenDispatcher && window.AlloModules.GenDispatcher.hasMinimumContent;
  if (typeof blankDraftMinimum === 'function' && !blankDraftMinimum(item.type, item.data)) return null;
  if (cleaned && typeof cleaned === 'object' && 'lessonPath' in cleaned) {
    cleaned = {
      ...cleaned
    };
    delete cleaned.lessonPath;
  }
  // Chunked packs retain only validated reading leaves after BOTH privacy
  // sanitizers run. All other sanitized fields, including audio, stay as-is.
  const readingContract = typeof window !== 'undefined' && window.AlloModules?.InstructionalContext;
  const readingSnapshot = item.type === 'simplified' && typeof item.data === 'string' && item.dataEncoding !== 'json-text/v1' && readingContract?.getSourceSnapshot?.(item);
  if (readingSnapshot && cleaned && typeof cleaned === 'object') {
    cleaned.data = item.data;
    cleaned.dataEncoding = 'text/v1';
    cleaned.sourceSnapshot = readingSnapshot;
    if (item.sourceInstructionalText && readingContract.normalizeSourceInstructionalText) {
      cleaned.sourceInstructionalText = readingContract.normalizeSourceInstructionalText(item.sourceInstructionalText);
    }
    if (item.readingSupports && readingContract.validateReadingSupports) {
      cleaned.readingSupports = readingContract.validateReadingSupports(item, item.readingSupports);
    }
    // A complete input can recover its normalized role after live-budget
    // cleanup downgraded it; never upgrade an already incomplete input.
    const inputProfile = readingContract.getInstructionalText(item);
    if (item.syncTruncated !== true && (inputProfile.form !== 'same-text-supported' || readingContract.isSupportedOriginal(item))) {
      cleaned.instructionalText = readingContract.normalizeInstructionalText(inputProfile, {
        defaultForm: 'adapted'
      });
      if (cleaned.config && typeof cleaned.config === 'object') cleaned.config.instructionalText = {
        ...cleaned.instructionalText
      };
      delete cleaned.readingSourceAvailability;
      delete cleaned.readingPreservation;
      delete cleaned.syncTruncated;
      delete cleaned.syncNotice;
    }
  }
  // Adapted word help is anchored to the adapted text itself, so it is restored
  // whether or not the reading has a captured original. Students receive only
  // help the teacher has shown; hidden or stale help (unreviewed AI text
  // included) stays on the teacher's copy, and fails closed without a validator.
  let adaptedHelpWithheld = null;
  if (cleaned && typeof cleaned === 'object') {
    const studentHelp = item.adaptedReadingSupports && typeof readingContract?.studentAdaptedReadingSupports === 'function' ? readingContract.studentAdaptedReadingSupports(item, item.adaptedReadingSupports) : null;
    if (studentHelp) cleaned.adaptedReadingSupports = studentHelp;else {
      delete cleaned.adaptedReadingSupports;
      const teacherHelp = item.adaptedReadingSupports && typeof readingContract?.validateAdaptedReadingSupports === 'function' ? readingContract.validateAdaptedReadingSupports(item, item.adaptedReadingSupports) : null;
      if (teacherHelp?.status === 'stale') adaptedHelpWithheld = 'stale';else if (teacherHelp?.annotations?.length && teacherHelp.shown !== true) adaptedHelpWithheld = 'hidden';
    }
  }
  // The shared Firestore sanitizer must stay conservative because session
  // documents have a strict size ceiling. Mailbox/P2P packs are already
  // chunked, so restore the instructional image fields after sanitization.
  // This includes single pictures, glossary/timeline illustrations, visual
  // panels and quiz choices, including those inside lesson resources. Use
  // one image budget per resource and leave audio/privacy gates intact.
  let remainingImageChars = 5 * 1024 * 1024;
  const safePackImageSource = value => {
    if (typeof value !== 'string') return null;
    const original = value.trim();
    if (!original) return null;
    if (typeof deps.onImageSource === 'function') deps.onImageSource(original);
    const source = deps.imageOverrides?.get(original) || original;
    const omitted = reason => {
      if (typeof deps.onImageOmitted === 'function') deps.onImageOmitted(reason);
      return null;
    };
    if (source.length > remainingImageChars) return omitted('too-large');
    const isHttps = source.length <= 4096 && /^https:\/\/[^\s]+$/i.test(source);
    const isSafeInline = /^data:image\/(?:png|jpe?g|webp|gif|avif);base64,[a-z0-9+/=\r\n]+$/i.test(source);
    if (!isHttps && !isSafeInline) return omitted('unsupported');
    remainingImageChars -= source.length;
    return source;
  };
  const restorePackImages = (source, target, seen = new WeakSet()) => {
    if (!source || !target || typeof source !== 'object' || typeof target !== 'object' || seen.has(target)) return;
    seen.add(target);
    // Only image leaves may be restored. Never recreate a removed parent
    // such as a recording, original-image backup, or private evidence.
    // sceneImage is the Adventure scene's art. It was missing from this list,
    // which is the whole reason glossary images reached mailbox students and
    // adventure art did not: every egress path here restores by KEY NAME,
    // and adventure happens to use a different key. It goes through the same
    // safePackImageSource budget as the others, so a large scene is dropped
    // on the byte cap rather than blowing up the pack.
    for (const key of ALLO_PACK_IMAGE_FIELDS) {
      // Top-level Memory Aid cards are restored with their alt text below.
      if (key === 'visualImage' && item.type === 'memory-aid') continue;
      // A word-support picture is an object, restored validated above; nulling it here dropped it.
      if (!Object.prototype.hasOwnProperty.call(source, key) || source[key] && typeof source[key] === 'object') continue;
      target[key] = safePackImageSource(source[key]);
      if (!target[key] && typeof source[key] === 'string' && source[key].trim()) (ALLO_PACK_IMAGE_ALT_FIELDS[key] || []).forEach(alt => {
        delete target[alt];
      });
    }
    Object.keys(source).forEach(key => {
      if (!_alloIsPackImageListField(key) || !source[key] || typeof source[key] !== 'object' || !target[key] || typeof target[key] !== 'object') return;
      if (Array.isArray(source[key])) {
        const packed = target[key];
        if (Array.isArray(packed)) target[key] = source[key].map((entry, index) => typeof entry === 'string' ? safePackImageSource(entry) : packed[index]);
        return;
      }
      Object.keys(source[key]).forEach(id => {
        if (typeof source[key][id] === 'string' && !['__proto__', 'constructor', 'prototype'].includes(id)) target[key][id] = safePackImageSource(source[key][id]);
      });
    });
    // Animated visual panels need their still frames for pause/step and
    // reduced-motion viewing as well as the composed GIF in imageUrl.
    if (Array.isArray(source.frames) && Array.isArray(target.frames) && typeof source.imageUrl === 'string') {
      target.frames = source.frames.map(safePackImageSource);
    }
    Object.keys(target).forEach(key => restorePackImages(source[key], target[key], seen));
  };
  restorePackImages(item, cleaned);
  // Memory Aid cards carry one visual each and the description that names it.
  // Restore both together through the module's shared deliverable predicate,
  // so a student never receives a description of a picture that was dropped.
  if (item.type === 'memory-aid' && Array.isArray(item?.data?.cards) && Array.isArray(cleaned?.data?.cards)) {
    const memoryAidRules = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.MemoryAid && window.AlloModules.MemoryAid.exportRules || null;
    const safeMemoryAidImageSource = value => {
      if (typeof value !== 'string') return null;
      const source = value.trim();
      if (!source) return null;
      const deliverable = memoryAidRules && typeof memoryAidRules.isDeliverableVisual === 'function' ? memoryAidRules.isDeliverableVisual(source) : source.length <= 4096 && /^https:\/\/[^\s]+$/i.test(source) || /^data:image\/(?:png|jpe?g|webp|gif|avif);base64,[a-z0-9+/=\r\n]+$/i.test(source);
      if (!deliverable) {
        if (typeof deps.onImageSource === 'function') deps.onImageSource(source);
        if (typeof deps.onImageOmitted === 'function') deps.onImageOmitted('unsupported');
        return null;
      }
      return safePackImageSource(source);
    };
    item.data.cards.forEach((sourceCard, cardIndex) => {
      const packedCard = cleaned.data.cards[cardIndex];
      if (!sourceCard || !packedCard || typeof packedCard !== 'object') return;
      const restored = safeMemoryAidImageSource(sourceCard.visualImage);
      packedCard.visualImage = restored;
      // A description without its picture is worse than neither: it tells a
      // screen-reader student about something nobody else can see.
      if (!restored) {
        packedCard.visualAlt = '';
        packedCard.visualAltSource = '';
      }
    });
  }
  // Word Sounds packs are chunked, so they may carry teacher-prepared
  // speech. The shared session sanitizer removes nested `base64` fields;
  // restore only this tool-owned, tightly validated audio map. Microphone
  // recordings and arbitrary resource audio remain excluded.
  if (item.type === 'word-sounds') {
    let remainingAudioChars = 6 * 1024 * 1024;
    let remainingAudioItems = 512;
    const omittedAudioKeys = new Set();
    const safeTtsKey = value => String(value || '').trim().toLowerCase().replace(/\s+/g, ' ').replace(/[\u0000-\u001f\u007f]/g, '').slice(0, 240);
    const recordOmittedTtsKey = (key, omittedKeys) => {
      if (!key || !omittedAudioKeys.has(key) && omittedAudioKeys.size >= 512) return;
      omittedAudioKeys.add(key);
      omittedKeys.add(key);
    };
    const safePortableTtsAssets = (value, omittedKeys) => {
      if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
      const safeAssets = Object.create(null);
      for (const [rawKey, rawAsset] of Object.entries(value)) {
        const key = safeTtsKey(rawKey);
        if (!key) continue;
        const dataAudio = typeof rawAsset === 'string' ? rawAsset.match(/^data:([^;]+);base64,([\s\S]*)$/i) : null;
        const asset = dataAudio ? {
          mime: dataAudio[1],
          base64: dataAudio[2]
        } : rawAsset;
        const mime = asset && typeof asset === 'object' && !Array.isArray(asset) ? String(asset.mime || '').trim().toLowerCase() : '';
        const base64 = asset && typeof asset.base64 === 'string' ? asset.base64.replace(/\s+/g, '') : '';
        if (!/^audio\/[a-z0-9.+-]{1,48}$/i.test(mime) || !base64 || base64.length > 512 * 1024 || base64.length > remainingAudioChars || remainingAudioItems <= 0 || !/^[a-z0-9+/]+={0,2}$/i.test(base64) || base64.length % 4 === 1 || base64.includes('=') && base64.length % 4 !== 0) {
          recordOmittedTtsKey(key, omittedKeys);
          continue;
        }
        if (Object.prototype.hasOwnProperty.call(safeAssets, key)) {
          recordOmittedTtsKey(key, omittedKeys);
          continue;
        }
        const provenance = sanitizeWordSoundsAudioProvenance(asset.provenance);
        safeAssets[key] = {
          mime,
          base64,
          ...(provenance ? {
            provenance
          } : {})
        };
        remainingAudioChars -= base64.length;
        remainingAudioItems -= 1;
      }
      return Object.keys(safeAssets).length > 0 ? safeAssets : null;
    };
    const safeRequiredTtsKeys = value => {
      if (!Array.isArray(value)) return null;
      const keys = Array.from(new Set(value.map(safeTtsKey).filter(Boolean))).slice(0, 1024);
      return keys.length > 0 ? keys : null;
    };
    ['wsPreloadedWords', 'data'].forEach(layout => {
      if (!Array.isArray(referenceAudioSource[layout]) || !Array.isArray(cleaned?.[layout])) return;
      referenceAudioSource[layout].forEach((sourceWord, wordIndex) => {
        const packedWord = cleaned[layout][wordIndex];
        if (!sourceWord || !packedWord || typeof packedWord !== 'object') return;
        const omittedKeys = new Set();
        const sourceTarget = sourceWord.targetWord || sourceWord.word || sourceWord.term || sourceWord.singleWord || sourceWord.displayWord;
        const targetWord = packedWord.targetWord || packedWord.word || packedWord.term || packedWord.singleWord || packedWord.displayWord;
        const rowMatches = safeTtsKey(sourceTarget) === safeTtsKey(targetWord);
        const metadataSource = rowMatches ? sourceWord : packedWord;
        const safeAssets = rowMatches ? safePortableTtsAssets(sourceWord._ttsAssets, omittedKeys) : null;
        if (!rowMatches) recordOmittedTtsKey(safeTtsKey(targetWord), omittedKeys);
        if (safeAssets) packedWord._ttsAssets = safeAssets;else delete packedWord._ttsAssets;
        const requiredKeys = safeRequiredTtsKeys([targetWord, ...(Array.isArray(metadataSource._ttsRequiredKeys) ? metadataSource._ttsRequiredKeys : [])]);
        if (requiredKeys) packedWord._ttsRequiredKeys = requiredKeys;else delete packedWord._ttsRequiredKeys;
        const priorOmittedKeys = safeRequiredTtsKeys(metadataSource._ttsOmittedKeys) || [];
        priorOmittedKeys.forEach(key => recordOmittedTtsKey(key, omittedKeys));
        const unresolvedOmittedKeys = Array.from(omittedKeys).filter(key => !safeAssets || !Object.prototype.hasOwnProperty.call(safeAssets, key));
        if (unresolvedOmittedKeys.length) packedWord._ttsOmittedKeys = unresolvedOmittedKeys;else delete packedWord._ttsOmittedKeys;
      });
    });
  }
  const syllableTransport = typeof window !== 'undefined' && window.AlloModules?.WordSoundsReadiness;
  if (item.type === 'word-sounds' && typeof syllableTransport?.restoreReviewedSyllables === 'function') {
    syllableTransport.restoreReviewedSyllables(referenceAudioSource, cleaned);
  }
  const readAloud = typeof window !== 'undefined' && window.AlloModules?.ResourceReadAloud;
  const audioChannel = ['qr', 'live', 'student-pack'].includes(deps.audioChannel) ? deps.audioChannel : 'student-pack';
  let audioBudget = readAloud?.deliveryLimits?.[audioChannel] || 0;
  const restoreReferenceAudio = (source, target, seen = new WeakSet()) => {
    if (!source || !target || typeof source !== 'object' || typeof target !== 'object' || seen.has(target)) return;
    seen.add(target);
    if (['memory-aid', 'applied-challenge'].includes(source.type)) {
      const audio = readAloud?.portableAudio(source, audioChannel, audioBudget);
      delete target.karaokeStudentAudio;
      delete target.karaokeAudio;
      if (audio) {
        target.karaokeAudio = audio;
        audioBudget -= Object.values(audio.entries).reduce((sum, entry) => sum + Math.ceil(entry.audio.length * 3 / 4), 0);
      }
    }
    Object.keys(target).forEach(key => {
      if (key !== 'karaokeAudio') restoreReferenceAudio(source[key], target[key], seen);
    });
  };
  restoreReferenceAudio(referenceAudioSource, cleaned);
  if (item.type === 'simplified' && cleaned && typeof cleaned === 'object') {
    // This route does not yet have an approved portable reading-audio
    // contract. Record the omission, never infer delivery from a host cache.
    const omittedAudio = !!item.karaokeAudio || item.readingDelivery?.referenceAudio?.reason === 'route-unsupported';
    const priorPictureKeys = new Set(item.readingDelivery?.version === 1 && Array.isArray(item.readingDelivery.pictures?.omittedSupportKeys) ? item.readingDelivery.pictures.omittedSupportKeys.filter(key => typeof key === 'string' && /^[a-z0-9]{1,16}$/.test(key)).slice(0, 10000) : []);
    const omittedPictureKeys = new Set();
    const pictureKey = (scope, envelope, note) => {
      // Identity only: no gloss or media bytes in delivery metadata.
      const identity = JSON.stringify([scope, envelope?.sourceFingerprint, envelope?.sourceFamilyId, envelope?.unitId, note.id, note.start, note.end, note.quote]);
      let hash = 2166136261;
      for (let i = 0; i < identity.length; i += 1) hash = Math.imul(hash ^ identity.charCodeAt(i), 16777619);
      return (hash >>> 0).toString(36);
    };
    for (const key of ['readingSupports', 'adaptedReadingSupports']) {
      const accepted = Array.isArray(cleaned[key]?.annotations) ? cleaned[key].annotations : [];
      const annotations = Array.isArray(item[key]?.annotations) ? item[key].annotations : [];
      for (const kept of accepted) {
        if (kept.origin !== 'educator' || kept.image) continue;
        const identity = pictureKey(key, cleaned[key], kept);
        const entry = annotations.find(note => note && note.start === kept.start && note.end === kept.end && note.quote === kept.quote);
        // Retain omissions only for unchanged surviving supports without art.
        if (entry?.image || priorPictureKeys.has(identity)) omittedPictureKeys.add(identity);
      }
    }
    const omittedSupportKeys = [...omittedPictureKeys].slice(0, 10000);
    cleaned.readingDelivery = {
      version: 1,
      referenceAudio: {
        inclusion: 'omitted',
        reason: omittedAudio ? 'route-unsupported' : 'not-provided'
      },
      pictures: {
        omittedCount: omittedSupportKeys.length,
        omittedSupportKeys
      },
      // State only, never the help itself: lets the sharing teacher see why none was sent.
      ...(adaptedHelpWithheld ? {
        adaptedWordHelp: adaptedHelpWithheld
      } : {})
    };
  }
  // Teacher working data never reaches a student copy. A quiz fact check stays
  // only when the student view could already show it as an explanation (not
  // disputed or stale); keyCheck shrinks to a bare confirmation. Mirrors
  // stripTeacherOnlyResourceFields in firestore_sync_module.js.
  const teacherOnlyKeys = ['teacherNotes', 'facilitationNotes', 'visualCheck', 'distractorQuality', 'distractorReview', 'sourceEvidence', 'contentReview'];
  const studentFactCheck = node => {
    const text = typeof node.factCheck === 'string' ? node.factCheck : '';
    if (!text.trim() || typeof node.question !== 'string') return '';
    const quality = typeof window !== 'undefined' && window.AlloModules?.QuizView?.keyQuality;
    if (typeof quality?.studentExplanation === 'function') {
      try {
        return quality.studentExplanation(node, true) ? text : '';
      } catch (_) {
        return '';
      }
    }
    const check = node.keyCheck && typeof node.keyCheck === 'object' ? node.keyCheck : null;
    if (check && (!['confirmed', 'unclear'].includes(check.status) || String(check.checkedKey ?? '') !== String(node.correctAnswer ?? ''))) return '';
    return /\[\[\s*KEY\s*:\s*DISPUTED|CORRECTION\s*\/\s*WARNING|Actual Correct Answer/i.test(text) ? '' : text;
  };
  const stripTeacherOnlyFields = (value, memoryAid = false, seen = new WeakMap()) => {
    if (!value || typeof value !== 'object' || value instanceof Date) return value;
    const prototype = Object.getPrototypeOf(value);
    if (!Array.isArray(value) && prototype !== Object.prototype && prototype !== null) return value;
    if (seen.has(value)) return seen.get(value);
    const scope = memoryAid || !Array.isArray(value) && isMemoryAidNode(value);
    const out = Array.isArray(value) ? [] : {};
    seen.set(value, out);
    const explanation = !Array.isArray(value) && !scope && Object.prototype.hasOwnProperty.call(value, 'factCheck') ? studentFactCheck(value) : '';
    Object.entries(value).forEach(([key, nested]) => {
      if (teacherOnlyKeys.includes(key)) return;
      // KWL teacher examples: keep the branch (the student prompt renders), not its items.
      if (value.teacherExample === true && (key === 'items' || key === 'items_en') && Array.isArray(nested)) {
        out[key] = [];
        return;
      }
      if (key === 'factCheck') {
        if (explanation) out.factCheck = explanation;
        return;
      }
      if (key === 'keyCheck') {
        if (explanation && nested && nested.status === 'confirmed' && String(nested.checkedKey ?? '') === String(value.correctAnswer ?? '')) out.keyCheck = {
          status: 'confirmed',
          checkedKey: nested.checkedKey
        };
        return;
      }
      out[key] = stripTeacherOnlyFields(nested, scope, seen);
    });
    return out;
  };
  // A quiz the teacher marked graded travels without its key: answers,
  // per-option correctness, explanations, answer guides, fact checks and
  // rubrics stay on the teacher's copy, which live quizzes grade against.
  // Mirrors withholdGradedQuizKeys in firestore_sync_module.js.
  const gradedKeyFields = ['correctAnswer', 'correctAnswers', 'correctIndex', 'correctIndices', 'correct', 'correctEvidence', 'expectedEvidence', 'correctValue', 'tolerance', 'acceptableUnits', 'expectedAnswer', 'expectedFill', 'acceptableAlternatives', 'rubric', 'sampleAnswer', 'exemplarAnswer', 'modelAnswer', 'referenceAnswer', 'answer', 'answerKey', 'explanation', 'answerExplanation', 'rationale', 'feedback', 'optionFeedback', 'transferPrompt', 'transferCriteria', 'factCheck', 'keyCheck', 'distractorQuality', 'sourceEvidence', 'contentReview', 'intentionallyWrongIndex', 'orderingPrinciple', 'wrongPairIndex', 'correctPartnerForWrong', 'correctOrder', 'correctSequence'];
  const gradedOptionFields = ['isCorrect', 'correct', 'isAnswer', 'feedback', 'explanation', 'rationale'];
  // Sequence Sense items in their displayed order: canonical order is the key.
  // Mirrors QuizLiveAggregators.sequenceDisplayForm.
  const deterministicSequenceFallbackOrder = question => {
    const items = question && Array.isArray(question.items) ? question.items : null;
    if (!items || items.length < 2) return null;
    const seedStr = String(question.id || question.question || items.map(v => String(v == null ? '' : v)).join('|'));
    let h = 2166136261 >>> 0;
    for (let i = 0; i < seedStr.length; i++) {
      h ^= seedStr.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    const perm = items.map((_, idx) => idx);
    for (let i = perm.length - 1; i > 0; i--) {
      h = Math.imul(h, 1664525) + 1013904223 >>> 0;
      const j = h % (i + 1);
      const tmp = perm[i];
      perm[i] = perm[j];
      perm[j] = tmp;
    }
    if (perm.every((val, idx) => val === idx)) perm.push(perm.shift());
    return perm;
  };
  const sequenceDisplayOrder = question => {
    const items = (question.type || question.itemType) === 'sequence-sense' && Array.isArray(question.items) ? question.items : null;
    if (!items || items.length < 2) return question;
    let order = question.presentedOrder;
    const valid = Array.isArray(order) && order.length === items.length && new Set(order).size === items.length && order.every(value => Number.isInteger(value) && value >= 0 && value < items.length);
    if (!valid) {
      if (question.itemsInDisplayOrder === true) return question;
      order = deterministicSequenceFallbackOrder(question);
      if (!order) return question;
    }
    const out = {
      ...question,
      presentedOrder: order.map((_, index) => index),
      itemsInDisplayOrder: true
    };
    ['items', 'items_en', 'itemImageUrls', 'itemImageAltTexts', 'itemImagePrompts'].forEach(field => {
      if (Array.isArray(question[field]) && question[field].length === order.length) out[field] = order.map(index => question[field][index]);
    });
    return out;
  };
  // teacher-release copies are withheld too; a release made for this exact
  // version (feedbackReleaseKeys) rides along so learners get their feedback.
  const withholdGradedQuizKeys = resource => {
    const data = resource && resource.type === 'quiz' && resource.data && typeof resource.data === 'object' && !Array.isArray(resource.data) ? resource.data : null;
    if (!data) return resource;
    const omit = (value, fields) => Object.fromEntries(Object.entries(value).filter(([key]) => !fields.includes(key)));
    const settings = data.deliverySettings && typeof data.deliverySettings === 'object' ? data.deliverySettings : {};
    // Match QuizView. An unrecognized teacher setting must never include an answer key.
    const timing = typeof settings.feedbackTiming === 'string' ? settings.feedbackTiming.trim().toLowerCase() : '';
    if (!timing.startsWith('teacher')) {
      return Object.prototype.hasOwnProperty.call(data, 'feedbackReleaseKeys') ? {
        ...resource,
        data: omit(data, ['feedbackReleaseKeys'])
      } : resource;
    }
    const release = data.feedbackReleaseKeys;
    // Only a release for the current version ships: an edit after release
    // must not send the old key to new learners. No signer -> withheld.
    const quality = typeof window !== 'undefined' && window.AlloModules?.QuizView?.keyQuality;
    const released = timing === 'teacher-release' && release && typeof release === 'object' && typeof release.signature === 'string' && release.signature === settings.feedbackReleasedFor && Array.isArray(release.questions) && typeof quality?.feedbackSignature === 'function' && typeof quality?.releaseKeyVersion === 'function' && (() => {
      try {
        return quality.feedbackSignature(data) === release.signature && quality.releaseKeyVersion(data) === release.keyVersion;
      } catch (_) {
        return false;
      }
    })();
    const questions = Array.isArray(data.questions) ? data.questions.map(question => {
      if (!question || typeof question !== 'object' || Array.isArray(question)) return question;
      const kept = omit(question, gradedKeyFields);
      ['options', 'answerOptions', 'evidenceOptions'].forEach(field => {
        if (Array.isArray(kept[field])) kept[field] = kept[field].map(option => option && typeof option === 'object' && !Array.isArray(option) ? omit(option, gradedOptionFields) : option);
      });
      return sequenceDisplayOrder(kept);
    }) : data.questions;
    return {
      ...resource,
      data: {
        ...omit(data, ['answerKey', 'distractorReview', 'feedbackReleaseKeys', 'contentReview']),
        ...(released ? {
          feedbackReleaseKeys: release
        } : {}),
        questions,
        answerKeysWithheld: true
      }
    };
  };
  // Resources with "Hide translations from students" ship without companion *_en fields.
  // Mirrors withholdHiddenTranslations in firestore_sync_module.js.
  const translationLockTypes = ['quiz', 'sentence-frames', 'outline', 'timeline', 'faq'];
  const stripCompanionTranslations = (value, seen = new WeakMap()) => {
    if (!value || typeof value !== 'object' || value instanceof Date) return value;
    if (seen.has(value)) return seen.get(value);
    if (Array.isArray(value)) {
      const arr = [];
      seen.set(value, arr);
      for (let i = 0; i < value.length; i++) arr.push(stripCompanionTranslations(value[i], seen));
      return arr;
    }
    const out = {};
    seen.set(value, out);
    Object.entries(value).forEach(([k, v]) => {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
      if (/_en$/.test(k) || (k === 'translation' || k === 'trans') && typeof v === 'string') return;
      out[k] = stripCompanionTranslations(v, seen);
    });
    return out;
  };
  const withholdHiddenTranslations = resource => {
    if (!resource || typeof resource !== 'object') return resource;
    const rType = typeof resource.type === 'string' ? resource.type.trim().toLowerCase() : '';
    if (translationLockTypes.indexOf(rType) < 0 || !Object.prototype.hasOwnProperty.call(resource, 'data')) return resource;
    let rawData = resource.data;
    const wasString = typeof rawData === 'string';
    if (wasString) {
      try {
        const parsed = JSON.parse(rawData, function (k, v) {
          return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v;
        });
        if (parsed && typeof parsed === 'object') rawData = parsed;
      } catch (_) {}
    }
    const dataHidden = !Array.isArray(rawData) && rawData && typeof rawData === 'object' && rawData.deliverySettings && rawData.deliverySettings.hideTranslations === true;
    const cfgHidden = rType === 'faq' && (resource.config && resource.config.deliverySettings && resource.config.deliverySettings.hideTranslations === true || resource.deliverySettings && resource.deliverySettings.hideTranslations === true);
    if (!dataHidden && !cfgHidden) return resource;
    const strippedData = rawData && typeof rawData === 'object' ? stripCompanionTranslations(rawData) : rawData;
    return {
      ...resource,
      data: wasString && strippedData && typeof strippedData === 'object' ? JSON.stringify(strippedData) : strippedData
    };
  };
  const {
    karaokeStudentAudio,
    ...safe
  } = cleaned || {};
  const packedResource = stripUndefined(withholdHiddenTranslations(withholdGradedQuizKeys(stripTeacherOnlyFields(safe))));
  // Runs on the final pack: stripUndefined drops "__proto__"/"constructor" keys, so a word with that name would lose its audio.
  const restorePrototypeNamedWordAudio = packed => {
    if (item.type !== 'word-sounds' || !packed) return packed;
    ['wsPreloadedWords', 'data'].forEach(layout => {
      if (!Array.isArray(cleaned?.[layout]) || !Array.isArray(packed?.[layout])) return;
      cleaned[layout].forEach((word, index) => {
        const assets = word?._ttsAssets;
        const target = packed[layout][index];
        if (!assets || !target || typeof target !== 'object') return;
        Object.keys(assets).filter(key => key === '__proto__' || key === 'constructor' || key === 'prototype').forEach(key => {
          if (!Object.prototype.hasOwnProperty.call(assets, key)) return;
          if (!target._ttsAssets || typeof target._ttsAssets !== 'object' || Array.isArray(target._ttsAssets)) target._ttsAssets = Object.create(null);
          Object.defineProperty(target._ttsAssets, key, {
            value: {
              mime: assets[key].mime,
              base64: assets[key].base64,
              ...(sanitizeWordSoundsAudioProvenance(assets[key].provenance) ? {
                provenance: sanitizeWordSoundsAudioProvenance(assets[key].provenance)
              } : {})
            },
            enumerable: true,
            configurable: true,
            writable: true
          });
        });
      });
    });
    return packed;
  };
  // Independent fail-closed research gate for offline packs. The shared
  // sanitizer may not be loaded, and earlier image/audio restoration must
  // never reintroduce a teacher's full evidence report or private appendix.
  const sanitizeResearch = (value, seen = new WeakMap()) => {
    const appendix = /^#{1,6}[ \t]+(?:Your Document References|Research Review)[ \t]*:?[ \t]*\r?$/mi;
    const api = typeof window !== 'undefined' && (window.AlloModules?.StudentSources || window.AlloModules?.TextPipelineHelpers?.studentSources);
    const publicText = (text, record) => {
      try {
        if (typeof api?.publicText === 'function') return api.publicText(text, record);
      } catch (_) {}
      const marker = appendix.exec(text);
      return marker ? text.slice(0, marker.index).trimEnd() : text;
    };
    if (typeof value === 'string') return publicText(value, null);
    if (!value || typeof value !== 'object' || value instanceof Date) return value;
    const prototype = Object.getPrototypeOf(value);
    if (!Array.isArray(value) && prototype !== Object.prototype && prototype !== null) return value;
    const report = value.version === 1 && (Array.isArray(value.supplied) && Array.isArray(value.citedIds) || Array.isArray(value.items) && value.sourceDecisions && Array.isArray(value.activity));
    if (report) return undefined;
    if (seen.has(value)) return seen.get(value);
    const out = Array.isArray(value) ? [] : prototype === null ? Object.create(null) : {};
    seen.set(value, out);
    if (Array.isArray(value)) {
      for (let i = 0; i < value.length; i++) {
        const nested = value[i];
        if (typeof nested === 'string') out.push(publicText(nested, null));else {
          const safe = sanitizeResearch(nested, seen);
          if (safe !== undefined) out.push(safe);
        }
      }
      return out;
    }
    // defineProperty keeps a "__proto__" word key (restored above) as an own key.
    const put = (key, nested) => Object.defineProperty(out, key, {
      value: nested,
      enumerable: true,
      configurable: true,
      writable: true
    });
    let reading = typeof value.data === 'string' ? value.data : typeof value.text === 'string' ? value.text : null;
    let decoded = false,
      withholdEncodedReading = false;
    if (value.type === 'simplified' && value.dataEncoding === 'json-text/v1' && reading !== null) {
      try {
        const parsed = JSON.parse(reading, function (k, v) {
          return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v;
        });
        if (typeof parsed === 'string') {
          reading = parsed;
          decoded = true;
        }
      } catch (_) {}
      withholdEncodedReading = !decoded && /\\n#{1,6}[ \t]+(?:Your Document References|Research Review)/i.test(reading);
      if (withholdEncodedReading) reading = null;
    }
    let record = null;
    if (reading !== null && (value.type === 'simplified' || value.studentSources) && typeof api?.sanitize === 'function' && typeof api?.forText === 'function') {
      try {
        record = api.sanitize(api.forText(value.studentSources, reading));
      } catch (_) {}
    }
    Object.entries(value).forEach(([key, nested]) => {
      if (key === 'data' && withholdEncodedReading) return;
      if (['researchEvidence', 'researchPacket', 'reviewedResearch', 'researchConfig', 'studentSources'].includes(key)) return;
      if (key === 'sourceProvenance' && nested && typeof nested === 'object' && ['signature', 'researchEvidence', 'researchPacket', 'reviewedResearch'].some(field => Object.prototype.hasOwnProperty.call(nested, field))) return;
      if (key === 'sourceSnapshot' && nested && typeof nested.text === 'string' && appendix.test(nested.text)) return;
      if (key === 'sourceSnapshot' && nested && typeof nested === 'object' && !Array.isArray(nested)) {
        const {
          signature,
          preview,
          ...snapshot
        } = nested;
        put(key, sanitizeResearch(snapshot, seen));
        return;
      }
      if (['generationInputText', 'fromText'].includes(key) && typeof nested === 'string' && appendix.test(nested)) return;
      if (typeof nested === 'string') put(key, publicText(key === 'data' && decoded ? reading : nested, record));else {
        const safe = sanitizeResearch(nested, seen);
        if (safe !== undefined) put(key, safe);
      }
    });
    if (decoded) out.dataEncoding = 'text/v1';
    if (record) out.studentSources = record;
    return typeof window?.normalizeReadingPreservation === 'function' ? window.normalizeReadingPreservation(out, 'student-research-privacy') : out;
  };
  return restorePrototypeNamedWordAudio(stripUndefined(sanitizeResearch(packedResource)));
};

// Every image leaf a resource can carry. The session sanitizer nulls data:
// strings, so a field missing here reaches students blank (anchor-chart
// iconUrl did). Superset of RESOURCE_IMAGE_FIELDS in
// resource_image_controls_source.jsx; tests/pack_image_fields.test.js guards it.
const ALLO_PACK_IMAGE_FIELDS = ['image', 'imageUrl', 'iconUrl', 'visualImage', 'avatarUrl', 'portrait', 'sceneImage', 'leftImageUrl', 'rightImageUrl', 'coverImage', 'backgroundImage', 'referenceImage', 'imageSrc', 'frayerExampleImage'];
// Per-choice picture lists (optionImageUrls, answerImageUrls, ...) and id-keyed maps.
const _alloIsPackImageListField = key => /ImageUrls$/.test(key) || key === 'images';
// Descriptions that name a picture; dropped with it so nobody hears about a blank.
const ALLO_PACK_IMAGE_ALT_FIELDS = {
  iconUrl: ['iconAlt', 'iconAltSource'],
  visualImage: ['visualAlt', 'visualAltSource'],
  sceneImage: ['sceneImageAlt']
};
// Mailbox media preparation is separate from the synchronous privacy serializer.
// Only inline still pictures are resized; remote URLs are never fetched here,
// and animated GIFs retain their animation. Teacher originals are not modified.
const _alloResizeMailboxImage = (source, maxChars, options = {}) => new Promise(resolve => {
  const ImageClass = options.Image || (typeof Image === 'function' ? Image : null);
  const createCanvas = options.createCanvas || (() => {
    const c = document.createElement('canvas');
    c.setAttribute('aria-hidden', 'true');
    return c;
  });
  if (!ImageClass || !/^data:image\/(?:png|jpe?g|webp|avif);base64,/i.test(source) || source.length > 20 * 1024 * 1024) return resolve(null);
  const image = new ImageClass();
  let done = false;
  const finish = value => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    image.onload = image.onerror = null;
    resolve(value);
  };
  const timer = setTimeout(() => finish(null), 8000);
  image.onerror = () => finish(null);
  image.onload = () => {
    try {
      const width = image.naturalWidth,
        height = image.naturalHeight;
      if (!width || !height || width * height > 40000000) return finish(null);
      for (const [edge, quality] of [[1600, 0.85], [1200, 0.78], [800, 0.72], [480, 0.65]]) {
        const scale = Math.min(1, edge / Math.max(width, height));
        const canvas = createCanvas();
        canvas.width = Math.max(1, Math.round(width * scale));
        canvas.height = Math.max(1, Math.round(height * scale));
        const context = canvas.getContext('2d');
        if (!context) break;
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const result = canvas.toDataURL('image/webp', quality);
        if (/^data:image\/(?:webp|png);base64,/i.test(result) && result.length <= maxChars && result.length < source.length) return finish(result);
      }
    } catch (_) {}
    finish(null);
  };
  image.src = source;
});
function _alloValidMailboxImageDelivery(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  var allowed = ['version', 'resourceId', 'status', 'loaded', 'total', 'omitted', 'assignmentAt', 'at'];
  var keys = Object.keys(value);
  if (keys.length !== 8 || keys.some(function (key) {
    return allowed.indexOf(key) < 0;
  })) return false;
  if (value.version !== 1 || typeof value.resourceId !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9:_-]{0,159}$/.test(value.resourceId)) return false;
  if (['loading', 'ready', 'failed'].indexOf(value.status) < 0) return false;
  var validCount = function (n, max) {
    return typeof n === 'number' && isFinite(n) && Math.floor(n) === n && n >= 0 && n <= max;
  };
  if (!validCount(value.total, 100000) || value.total < 1 || !validCount(value.loaded, value.total) || !validCount(value.omitted, value.total - value.loaded)) return false;
  if (value.status === 'ready' && value.loaded !== value.total) return false;
  return validCount(value.assignmentAt, 999999999999999) && validCount(value.at, 999999999999999) && value.at > 0;
}
const _alloNormalizeMailboxImageDelivery = value => _alloValidMailboxImageDelivery(value) ? {
  ...value
} : null;
const _alloMailboxImageFailure = ({
  ready,
  total,
  omitted = 0
}) => {
  const missing = Math.max(0, total - ready - omitted);
  const omittedText = omitted ? omitted + (omitted === 1 ? ' image was' : ' images were') + ' not included in the teacher pack. Ask your teacher to replace or resize ' + (omitted === 1 ? 'it.' : 'them.') : '';
  const missingText = missing ? missing + (missing === 1 ? ' image could' : ' images could') + ' not load. Check your connection, then retry.' : '';
  return {
    retry: missing > 0,
    text: [missingText, omittedText].filter(Boolean).join(' ')
  };
};
const _alloPrepareMailboxResource = async (item, deps = {}) => {
  const sources = [];
  const base = _alloSerializeResourceForStudentPack(item, {
    ...deps,
    onImageSource: source => sources.push(source)
  });
  if (!base) return {
    resource: null,
    report: {
      total: 0,
      omitted: 0,
      resized: 0
    }
  };
  const overrides = new Map();
  const inline = sources.filter(source => /^data:image\//i.test(source));
  const totalChars = inline.reduce((total, source) => total + source.length, 0);
  const fairShare = Math.max(1024, Math.floor(4.8 * 1024 * 1024 / Math.max(1, inline.length)));
  const targetChars = totalChars > 5 * 1024 * 1024 ? Math.min(750 * 1024, fairShare) : 750 * 1024;
  const resize = deps.resizeImage || _alloResizeMailboxImage;
  for (const source of new Set(inline)) {
    if (source.length <= targetChars) continue;
    try {
      const resized = await resize(source, targetChars);
      if (typeof resized === 'string' && resized.length < source.length) overrides.set(source, resized);
    } catch (_) {/* keep the source; the serializer reports any omission */}
  }
  const report = {
    total: sources.length,
    omitted: 0,
    resized: sources.filter(source => overrides.has(source)).length,
    tooLarge: 0,
    unsupported: 0
  };
  const resource = _alloSerializeResourceForStudentPack(item, {
    ...deps,
    imageOverrides: overrides,
    onImageOmitted: reason => {
      report.omitted += 1;
      if (reason === 'too-large') report.tooLarge += 1;else report.unsupported += 1;
    }
  });
  if (resource && report.total) resource.mailboxImageReport = {
    version: 1,
    ...report
  };
  return {
    resource,
    report
  };
};
const _alloMailboxResourceImages = resource => {
  const sources = new Set();
  const seen = new WeakSet();
  let omittedReadingPictures = 0;
  const add = value => {
    if (typeof value === 'string' && /^(?:https:\/\/|data:image\/)/i.test(value)) sources.add(value);
  };
  const visit = value => {
    if (!value || typeof value !== 'object' || seen.has(value)) return;
    seen.add(value);
    if (value.type === 'simplified' && value.readingDelivery?.version === 1) {
      omittedReadingPictures += Math.max(0, Math.min(10000, Math.trunc(Number(value.readingDelivery.pictures?.omittedCount) || 0)));
    }
    for (const key of ALLO_PACK_IMAGE_FIELDS) add(value[key]);
    // Reading word-support pictures are objects with a validated src leaf.
    // They need the same recipient load check as string-valued pictures.
    if (value.image && typeof value.image === 'object') add(value.image.src);
    Object.keys(value).forEach(key => {
      if (_alloIsPackImageListField(key) && value[key] && typeof value[key] === 'object') Object.values(value[key]).forEach(add);
    });
    if (typeof value.imageUrl === 'string' && Array.isArray(value.frames)) value.frames.forEach(add);
    Object.keys(value).forEach(key => {
      if (!/^(?:originalImage|karaokeAudio|karaokeStudentAudio|audioRecording|recording|practiceAttempts|retrievalAttempts)$/.test(key)) visit(value[key]);
    });
  };
  visit(resource);
  const omitted = Math.min(10000, omittedReadingPictures + Math.max(0, Math.min(10000, Math.trunc(Number(resource?.mailboxImageReport?.omitted) || 0))));
  const list = [...sources];
  // A compact signature keeps React effects stable when non-image resource
  // fields change, without putting image data in roster receipts or logs.
  let hash = 2166136261;
  // Sort and frame each source so object order and concatenation cannot make
  // two different image sets look like the same delivered revision.
  list.sort().forEach(source => {
    const framed = source.length + ':' + source;
    for (let i = 0; i < framed.length; i += 1) hash = Math.imul(hash ^ framed.charCodeAt(i), 16777619);
  });
  const revision = (hash >>> 0).toString(36) + '-' + list.length + '-' + omitted;
  return {
    sources: list,
    omitted,
    revision,
    key: String(resource?.id || '') + ':' + revision
  };
};
// Version the resource identity inside the existing bounded receipt field.
// This is an equality token, not authentication or proof of decoding.
const _alloMailboxImageReceiptId = (resourceId, revision) => {
  if (typeof revision !== 'string' || !/^[a-z0-9-]{1,48}$/.test(revision)) return null;
  const raw = String(resourceId || '');
  if (!raw) return null;
  let hash = 2166136261;
  for (let i = 0; i < raw.length; i += 1) hash = Math.imul(hash ^ raw.charCodeAt(i), 16777619);
  const id = raw.trim().replace(/[^A-Za-z0-9:_-]/g, '-').slice(0, 80).replace(/^[^A-Za-z0-9]+/, '') || 'resource';
  return id + ':images:' + (hash >>> 0).toString(36) + ':' + revision;
};
const _alloLoadMailboxImage = (source, signal) => new Promise(resolve => {
  if (typeof Image !== 'function' || signal?.aborted) return resolve(false);
  const image = new Image();
  let done = false;
  const finish = ready => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    image.onload = image.onerror = null;
    signal?.removeEventListener('abort', abort);
    if (!ready) image.removeAttribute('src');
    resolve(ready);
  };
  const abort = () => finish(false);
  const timer = setTimeout(() => finish(false), 12000);
  signal?.addEventListener('abort', abort, {
    once: true
  });
  image.onload = () => finish(image.naturalWidth > 0 && image.naturalHeight > 0);
  image.onerror = () => finish(false);
  image.src = source;
});
const _alloCheckMailboxImages = async (manifest, options = {}) => {
  const sources = manifest.sources || [];
  const omitted = manifest.omitted || 0;
  const total = sources.length + omitted;
  let next = 0,
    ready = 0;
  const load = options.loadImage || _alloLoadMailboxImage;
  const snapshot = status => ({
    status,
    ready,
    total,
    omitted
  });
  options.onProgress?.(snapshot(total ? 'loading' : 'idle'));
  await Promise.all(Array.from({
    length: Math.min(3, sources.length)
  }, async () => {
    while (next < sources.length && !options.signal?.aborted) {
      const source = sources[next++];
      try {
        if (await load(source, options.signal)) ready += 1;
      } catch (_) {}
      if (!options.signal?.aborted) options.onProgress?.(snapshot('loading'));
    }
  }));
  return snapshot(!total ? 'idle' : ready === total ? 'ready' : 'failed');
};
const _alloUseMailboxImageDelivery = ({
  resource,
  enabled,
  sessionKey,
  assignmentAt,
  retryEpoch
}) => {
  const manifest = React.useMemo(() => _alloMailboxResourceImages(enabled ? resource : null), [resource, enabled]);
  const key = enabled ? [sessionKey, manifest.key, assignmentAt || 0, retryEpoch || 0].join('|') : '';
  const [state, setState] = useState({
    key: '',
    status: 'idle',
    ready: 0,
    total: 0,
    omitted: 0
  });
  useEffect(() => {
    if (!enabled) return undefined;
    const controller = new AbortController();
    const update = value => {
      if (!controller.signal.aborted) setState({
        ...value,
        key
      });
    };
    _alloCheckMailboxImages(manifest, {
      signal: controller.signal,
      onProgress: update
    }).then(update);
    return () => controller.abort();
  }, [key]);
  return {
    ...(state.key === key ? state : {
      key,
      status: enabled && (manifest.sources.length || manifest.omitted) ? 'loading' : 'idle',
      ready: 0,
      total: manifest.sources.length + manifest.omitted,
      omitted: manifest.omitted
    }),
    revision: manifest.revision
  };
};
const _alloAacFallbackLangCtx = typeof React !== 'undefined' && typeof React.createContext === 'function' ? React.createContext(null) : null;
const LIVE_AAC_A11Y_CSS_ID = 'allo-live-aac-a11y-css';
function _ensureLiveAacA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById(LIVE_AAC_A11Y_CSS_ID)) return;
  const style = document.createElement('style');
  style.id = LIVE_AAC_A11Y_CSS_ID;
  const SC = '[data-live-aac="true"]';
  const RT = 'html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body';
  const DARK = ['html.dark body', 'html.theme-dark body', 'html[data-reading-theme="dark"] body', 'html body.dark', 'html body.theme-dark', 'html body[data-reading-theme="dark"]', 'html body .dark', 'html body .theme-dark', 'html body [data-reading-theme="dark"]'];
  const HC = ['html.theme-contrast body', 'html[data-reading-theme="highContrast"] body', 'html body.theme-contrast', 'html body[data-reading-theme="highContrast"]', 'html body .theme-contrast', 'html body [data-reading-theme="highContrast"]'];
  const on = (ps, suf) => ps.map(p => `${p} ${SC}${suf}`).join(', ');
  style.textContent = [
  // Keep the dialog usable in offline windows without the host utility sheet.
  ':where([data-live-aac="true"][role="dialog"] .allo-docsuite) { background: #fff; color: #0f172a; border-radius: 20px; box-shadow: 0 14px 50px #0f172a38; }', '[data-live-aac="true"][role="dialog"] :where(h2,strong,button,span) { overflow-wrap: anywhere; }', ':where([data-live-aac="true"][role="dialog"] button, [data-live-aac="true"][role="dialog"] select) { background: #fff; color: #1e293b; font-weight: 650; font-size: 14px; border: 1px solid #b8c6db; border-radius: 9px; }', ':where([data-live-aac="true"] [data-help-key="live_aac_controls"] label) { display: inline-flex; gap: 8px; align-items:center; font-size: 13px; font-weight: 650; }', ':where([data-live-aac="true"] [data-help-key="live_aac_sentence_strip"]) { border-radius: 12px; background: #eef2ff; color: #312e81; }', ':where([data-live-aac="true"] [data-aac-cell="true"]) { position: relative; font-weight: 700; background-color: #f1f5f9; border-radius: 12px; }', ':where([data-live-aac="true"] [data-aac-cell].bg-yellow-100) { background-color: #fef9c3; }', ':where([data-live-aac="true"] [data-aac-cell].bg-green-100) { background-color: #dcfce7; }', ':where([data-live-aac="true"] [data-aac-cell].bg-blue-100) { background-color: #dbeafe; }', '[data-live-aac="true"] [data-aac-cell] img { max-width: 100%; }', ':where([data-live-aac="true"] [data-aac-cell] [aria-hidden="true"].rounded) { padding: 3px; border-radius: 4px; font-size: 12px; background: white; }', '[data-live-aac="true"] [data-aac-cell][aria-current="true"], [data-live-aac="true"] [data-ss-page-links] [aria-current="true"] { outline: 3px solid currentColor; outline-offset: -6px; }', '[data-live-aac="true"] [data-ss-page-links] button[aria-current="true"] { background: #fef08a; color: #172554; box-shadow: 0 0 0 3px #7c3aed; }', '[data-live-aac="true"] [data-ss-page-links] button:disabled { opacity: 0.48; cursor: default; }', '[data-live-aac="true"] [data-ss-page-links]:focus-visible { outline: 3px solid #6366f1; outline-offset: 3px; border-radius: 9px; }', '[data-live-aac="true"] [data-ss-page-links] select { min-width: 0; min-height: 44px; max-width: min(42%, 340px); padding-inline: 10px; text-overflow: ellipsis; }', '@media (max-width:560px) {', '  [data-live-aac="true"][role="dialog"] { padding: 6px !important; }', '  [data-live-aac="true"] [data-aac-print-label], [data-live-aac="true"] [data-aac-back-label] { display:none; }', '  [data-live-aac="true"] [data-live-aac-export-html] { min-width:44px; }', '  [data-live-aac="true"] [data-help-key="live_aac_board"] > div { padding: 10px !important; }', '  [data-live-aac="true"] [data-help-key="live_aac_grid"] { gap: 6px !important; --allo-aac-slot:60px; }', '  [data-live-aac="true"] [data-aac-cell] img { width:100% !important; max-width:62px; height:clamp(44px,13vw,60px) !important; margin-top:10px; }', '  [data-live-aac="true"] [data-aac-cell] [data-aac-shortcut] { top:2px !important; inset-inline-start:2px !important; font-size:11px; padding:1px 3px; }', '  [data-live-aac="true"] [data-help-key="live_aac_grid"] [data-aac-cell] { padding: 6px 2px !important; min-width: 0; }', '  [data-live-aac="true"] [data-help-key="live_aac_controls"] { gap: 5px !important; }', '  [data-live-aac="true"] [data-help-key="live_aac_controls"] button { padding-inline: 8px !important; }', '  [data-live-aac="true"] [data-ss-page-links] { flex-wrap: wrap; justify-content: center !important; }', '  [data-live-aac="true"] [data-ss-page-links] :is(strong,select) { order: -1; width: 100%; text-align: center; max-width: 100%; }', '  [data-live-aac="true"] [data-ss-page-links] button { flex: 1 1 0; padding-inline: 3px !important; font-size: 13px; }', '  [data-live-aac="true"] [data-help-key="live_aac_controls"] > button { flex:1 1 auto; }', '  [data-live-aac="true"] [data-help-key="live_aac_controls"] > label { flex:auto; display:grid; text-align:center; gap:2px; min-width:0; }', '  [data-live-aac="true"] [data-help-key="live_aac_controls"] select { max-width:100%; min-width:0; }', '}', '@media (max-width:360px) { [data-live-aac="true"] [data-aac-cell] [data-aac-word] { font-size:13px !important; letter-spacing:-.01em; } }', '[data-live-aac="true"] :where(button, a, summary, input, select, textarea, label) { touch-action: manipulation; }', '[data-live-aac="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid #4f46e5 !important; outline-offset: 2px !important; }', '.theme-contrast [data-live-aac="true"] :focus-visible, [data-live-aac="true"] .allo-docsuite[data-reading-theme="highContrast"] :focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }', '[data-live-aac="true"] .allo-docsuite[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) { background-color: var(--allo-rt-bg, #ffffff) !important; color: var(--allo-rt-fg, #0f172a) !important; border-color: var(--allo-rt-border, #cbd5e1) !important; }', '.theme-dark [data-live-aac="true"] [data-aac-cell="true"] { border-color: rgba(148,163,184,0.45) !important; }', '.theme-contrast [data-live-aac="true"] [data-aac-cell="true"], [data-live-aac="true"] .allo-docsuite[data-reading-theme="highContrast"] [data-aac-cell="true"] { background-color: #000000 !important; color: #ffff00 !important; border-color: #ffff00 !important; }', '.theme-contrast [data-live-aac="true"] [data-aac-cell="true"] span, [data-live-aac="true"] .allo-docsuite[data-reading-theme="highContrast"] [data-aac-cell="true"] span { color: #ffff00 !important; }', '.theme-dark [data-live-aac="true"][data-aac-mailbox-monitor="true"] { background: #1e293b !important; color: #f8fafc !important; border-color: #94a3b8 !important; }', '.theme-contrast [data-live-aac="true"][data-aac-mailbox-monitor="true"] { background: #000000 !important; color: #ffff00 !important; border: 2px solid #ffff00 !important; }', '.theme-dark [data-live-aac="true"][data-aac-mailbox-status="true"] { color: #e2e8f0 !important; }', '.theme-contrast [data-live-aac="true"][data-aac-mailbox-status="true"] { color: #ffff00 !important; }', '@media (forced-colors: active) {', '  [data-live-aac="true"][role="dialog"] > div, [data-live-aac="true"][data-aac-mailbox-monitor="true"] { background: Canvas !important; color: CanvasText !important; border: 2px solid CanvasText !important; }', '  [data-live-aac="true"] :where(button, input, select, textarea) { background: ButtonFace !important; color: ButtonText !important; border: 2px solid ButtonText !important; }', '  [data-live-aac="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid Highlight !important; outline-offset: 2px !important; }', '}', '@media (prefers-reduced-motion: reduce) {', '  [data-live-aac="true"], [data-live-aac="true"] * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }', '}', '@media screen {', `${RT} ${SC} .allo-docsuite, ${RT} ${SC}[data-aac-mailbox-monitor="true"], ${RT} ${SC} :where(div, header, section, footer, aside):is([class*="bg-"], [style*="background"]):not([data-aac-cell="true"]):not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-emerald-7"]):not([class*="bg-teal-7"]) { background-color: var(--allo-rt-surface, #faf5eb) !important; background-image: none !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #cbd5e1) !important; }`, `${RT} ${SC} [data-aac-cell="true"] { background-color: var(--allo-rt-surface-raised, #fffdf8) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #94a3b8) !important; }`, `${RT} ${SC} :where(h1, h2, h3, h4, p, span, label, li, strong, small, div):not(.text-white):not(button[class*="bg-indigo-"] *):not(button[class*="bg-emerald-7"] *):not(button[class*="bg-teal-7"] *) { color: var(--allo-rt-fg, #1f2937) !important; }`, `${RT} ${SC}[data-aac-mailbox-status="true"] { color: var(--allo-rt-fg, #1f2937) !important; }`, `${RT} ${SC} :where(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), select, textarea) { background-color: var(--allo-rt-control, var(--allo-rt-surface-raised, #fffdf8)) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #94a3b8) !important; }`, `${RT} ${SC} button:not([data-aac-cell="true"]):not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-emerald-7"]):not([class*="bg-teal-7"]):not([class*="bg-slate-9"]) { background-color: var(--allo-rt-control, var(--allo-rt-surface-raised, #fffdf8)) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #94a3b8) !important; }`, `${RT} ${SC} button:is([class*="bg-indigo-6"], [class*="bg-indigo-7"], [class*="bg-slate-9"]), ${RT} ${SC} button:is([class*="bg-indigo-6"], [class*="bg-indigo-7"], [class*="bg-slate-9"]) * { background-color: #3730a3 !important; color: #ffffff !important; border-color: #312e81 !important; }`, `${RT} ${SC} button:is([class*="bg-emerald-7"], [class*="bg-teal-7"]), ${RT} ${SC} button:is([class*="bg-emerald-7"], [class*="bg-teal-7"]) * { background-color: #047857 !important; color: #ffffff !important; border-color: #065f46 !important; }`, `${on(DARK, ' .allo-docsuite')}, ${on(DARK, '[data-aac-mailbox-monitor="true"]')} { background-color: #0f172a !important; color: #f1f5f9 !important; border-color: #475569 !important; color-scheme: dark; }`, `${on(DARK, ' :where(div, header, section, footer, aside):is([class*="bg-"], [style*="background"]):not([data-aac-cell="true"]):not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-emerald-7"]):not([class*="bg-teal-7"])')} { background-color: #1e293b !important; background-image: none !important; color: #f1f5f9 !important; border-color: #475569 !important; }`, `${on(DARK, ' [data-aac-cell="true"]')} { background-color: #1e293b !important; color: #f8fafc !important; border-color: #64748b !important; }`, `${on(DARK, ' :where(h1, h2, h3, h4, p, span, label, li, strong, small, div):not(.text-white)')}, ${on(DARK, '[data-aac-mailbox-status="true"]')} { color: #f1f5f9 !important; }`, `${on(DARK, ' :where(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), select, textarea)')} { background-color: #020617 !important; color: #f8fafc !important; border-color: #64748b !important; }`, `${on(DARK, ' button:not([data-aac-cell="true"]):not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-emerald-7"]):not([class*="bg-teal-7"])')} { background-color: #1e293b !important; color: #f8fafc !important; border-color: #64748b !important; }`, `${on(DARK, ' button:is([class*="bg-indigo-6"], [class*="bg-indigo-7"])')} { background-color: #4338ca !important; color: #ffffff !important; border-color: #818cf8 !important; }`, `${on(DARK, ' button:is([class*="bg-emerald-7"], [class*="bg-teal-7"])')} { background-color: #047857 !important; color: #ffffff !important; border-color: #34d399 !important; }`, `${on(HC, ' .allo-docsuite')}, ${on(HC, '[data-aac-mailbox-monitor="true"]')}, ${on(HC, ' :where(div, header, section, footer, aside):is([class*="bg-"], [style*="background"])')} { background-color: #000000 !important; background-image: none !important; color: #ffffff !important; border-color: #ffff00 !important; color-scheme: dark; }`, `${on(HC, ' :where(h1, h2, h3, h4, p, span, label, li, strong, small, div)')}, ${on(HC, '[data-aac-mailbox-status="true"]')} { color: #ffffff !important; }`, `${on(HC, ' :where(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), select, textarea)')} { background-color: #000000 !important; color: #ffffff !important; border: 2px solid #ffff00 !important; }`, `${on(HC, ' button')}, ${on(HC, ' [data-aac-cell="true"]')} { background-color: #000000 !important; background-image: none !important; color: #ffff00 !important; border: 2px solid #ffff00 !important; }`, `${on(HC, ' button *')}, ${on(HC, ' [data-aac-cell="true"] *')} { color: #ffff00 !important; }`, `${on(HC, ' :focus-visible')} { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }`, '}'].join('\n');
  document.head.appendChild(style);
}
_ensureLiveAacA11yCss();
const LiveAacBoardDialog = props => props.payload?.package?.board?.quick ? /*#__PURE__*/React.createElement(LiveQuickDialog, _extends({}, props, {
  key: props.payload.payloadId
})) : /*#__PURE__*/React.createElement(LiveCommunicationDialog, props);
const LiveQuickDialog = props => {
  const root = useRef(null),
    latest = useRef(props);
  latest.current = props;
  const {
    board,
    pages
  } = props.payload.package;
  const language = React.useContext(window.AlloLanguageContext || _alloAacFallbackLangCtx);
  React.useLayoutEffect(() => {
    const target = root.current,
      returnTo = document.activeElement;
    const t = props.t || language?.t || _alloW2DT;
    const words = quickPlayerStrings((key, fallback) => {
      const translated = typeof t === 'function' && t(key, fallback);
      return translated && translated !== key ? translated : fallback;
    });
    const credits = new Set();
    const items = pages[0].cells.map(cell => {
      const c = cell.credit;
      if (c && cell.image) credits.add([c.title, c.set, c.author, c.license, c.via, c.url, c.licenseUrl].filter(Boolean).join(' · '));
      return {
        id: cell.id,
        label: cell.displayLabel,
        voice: cell.vocalLabel || cell.displayLabel,
        image: cell.image
      };
    });
    const meta = board.quick;
    const model = {
      title: board.title,
      language: board.locale,
      direction: board.direction,
      mode: meta.mode,
      state: meta.state,
      items
    };
    let active = true,
      request = 0;
    const end = mountQuickActivity(target, model, meta.access, words, {
      close: () => latest.current.onDismiss?.(),
      closeName: t('live_aac.close', 'Close board'),
      back: t('live_aac.close', 'Close board'),
      preview: props.preview,
      credits: [...credits].join(' / '),
      speak: async (phrase, id, failed) => {
        const order = ++request;
        let played;
        try {
          played = await latest.current.onSpeak?.(phrase, pages[0].cells.find(cell => cell.id === id) || null);
        } catch (_) {}
        if (active && order === request && !played && !_alloAacStudentDeviceVoice(phrase, board.locale, null, meta.access.rate)) failed();
      },
      stop: () => {
        active = false;
        try {
          window.AlloSpeechPlayer?.stop?.();
          window.speechSynthesis?.cancel?.();
        } catch (_) {}
      }
    });
    const siblings = [];
    for (let branch = target; branch && branch !== document.body; branch = branch.parentElement) {
      for (const sibling of branch.parentElement?.children || []) {
        if (sibling !== branch && !sibling.hasAttribute('inert') && !/^(SCRIPT|STYLE|LINK)$/.test(sibling.tagName)) {
          sibling.setAttribute('inert', '');
          siblings.push(sibling);
        }
      }
    }
    return () => {
      siblings.forEach(node => node.removeAttribute('inert'));
      end();
      if (returnTo?.isConnected && !returnTo.closest('[inert]')) returnTo.focus({
        preventScroll: true
      });
    };
  }, [props.payload.payloadId]);
  return /*#__PURE__*/React.createElement("div", {
    ref: root,
    role: "dialog",
    "aria-modal": "true",
    "aria-label": board.title,
    "data-live-quick-board": board.quick.mode,
    style: {
      position: 'fixed',
      inset: 0,
      zIndex: 2147483610,
      overflow: 'hidden'
    }
  });
};
const LiveCommunicationDialog = ({
  payload,
  onDismiss,
  onSpeak,
  t,
  addToast,
  preview = false
}) => {
  if (typeof t === 'function') _alloW2DTFn = t;
  const portable = payload && payload.package;
  const pages = portable && Array.isArray(portable.pages) ? portable.pages : [];
  const [pageIndex, setPageIndex] = useState(0);
  const [sentence, setSentence] = useState([]);
  const [scanning, setScanning] = useState(false);
  const [scanIndex, setScanIndex] = useState(0);
  const [scanIntervalMs, setScanIntervalMs] = useState(1400);
  const dialogRef = useRef(null);
  const cardRef = useRef(null);
  const pageLinksRef = useRef(null);
  const gridScrollRef = useRef(null);
  const lastPageRef = useRef(0);
  const backdropDownRef = useRef(null);
  const openerRef = useRef(null);
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;
  const langCtx = React.useContext(typeof window !== 'undefined' && window.AlloLanguageContext || _alloAacFallbackLangCtx);
  const tFn = typeof t === 'function' ? t : langCtx && typeof langCtx.t === 'function' ? langCtx.t : null;
  const tr = (k, fb) => {
    try {
      const v = tFn ? tFn(k, fb) : null;
      return v && v !== k ? v : fb;
    } catch (_) {
      return fb;
    }
  };
  const safePageIndex = Math.max(0, Math.min(pageIndex, Math.max(0, pages.length - 1)));
  const page = pages[safePageIndex] || {
    title: _alloW2DT("live_aac.default_title", "AAC Board"),
    cols: 4,
    cells: []
  };
  const isChoice = cell => !!(cell && !cell.hidden && !cell.isSpacer && (cell.displayLabel || cell.vocalLabel || cell.originalLabel || cell.image));
  // A separate grid preserves the home row when a topic uses a different number of columns.
  const layoutForPage = (pg, index) => {
    const grids = [];
    if (index > 0 && portable?.board?.pinCoreRow && Array.isArray(pages[0]?.cells)) {
      const homeCols = _alloAacInteger(pages[0].cols, 1, 12, 4);
      grids.push({
        pinned: true,
        colCount: homeCols,
        cells: pages[0].cells.slice(0, homeCols)
      });
    }
    grids.push({
      pinned: false,
      colCount: _alloAacInteger(pg.cols, 1, 12, 4),
      cells: Array.isArray(pg.cells) ? pg.cells : []
    });
    return grids;
  };
  const pictureCredits = layout => {
    const lines = new Set();
    for (const grid of layout) for (const cell of grid.cells) {
      if (!isChoice(cell) || !cell.image || !cell.credit) continue;
      const credit = _alloAacCredit(cell.credit);
      if (!credit) continue;
      lines.add([credit.title, credit.set, credit.author, credit.license, credit.via, credit.modified && tr('live_aac.picture_edited', 'Edited'), credit.url, credit.licenseUrl].filter(Boolean).join(' · '));
    }
    return Array.from(lines);
  };
  const grids = layoutForPage(page, safePageIndex);
  const credits = pictureCredits(grids);
  const interactiveCells = grids.flatMap(grid => grid.cells.filter(isChoice));
  // A lesson page need not have a folder. Keep numeric shortcuts on the grid
  // and let a single switch reach each distinct page action after the words.
  const scanItems = interactiveCells.slice();
  const addPageAction = (action, target, label) => {
    scanItems.push({
      action,
      target,
      displayLabel: label + ' · ' + pages[target].title
    });
  };
  if (safePageIndex > 0) addPageAction('home', 0, tr('live_aac.home', 'Home'));
  if (safePageIndex > 1) addPageAction('previous', safePageIndex - 1, tr('live_aac.previous_page', 'Previous page'));
  if (safePageIndex < pages.length - 1) addPageAction('next', safePageIndex + 1, tr('live_aac.next_page', 'Next page'));
  const activeScanItem = scanning && scanItems.length ? scanItems[scanIndex % scanItems.length] : null;
  const locale = portable && portable.board ? portable.board.locale : 'en-US';
  const direction = portable && portable.board && portable.board.direction === 'rtl' ? 'rtl' : 'ltr';
  const bionicHookRef = useRef(typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function' ? window.__alloUseBionic : () => false);
  const bionicOn = bionicHookRef.current();
  const bt = s => bionicOn && typeof s === 'string' && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function' ? window.__alloBionicReact(s) : s;
  const [readingTheme, setReadingTheme] = useState(() => {
    try {
      return typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function' && window.__alloReadingSettings.get()?.readingTheme || '';
    } catch (_) {
      return '';
    }
  });
  const canOpenReadingSettings = () => typeof window !== 'undefined' && (typeof window.__alloOpenReadingSettings === 'function' && !!(window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function') || !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable()));
  const [rsReady, setRsReady] = useState(canOpenReadingSettings);
  const [isSpeakingSentence, setIsSpeakingSentence] = useState(false);
  const speakingSentenceRef = useRef(false);
  const mountedAacRef = useRef(true);
  const speakTapRef = useRef(0);
  const stopAacSpeech = React.useCallback(() => {
    speakTapRef.current += 1;
    speakingSentenceRef.current = false;
    if (mountedAacRef.current) setIsSpeakingSentence(false);
    try {
      if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') window.AlloSpeechPlayer.stop();
    } catch (_) {}
    try {
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') window.speechSynthesis.cancel();
    } catch (_) {}
  }, []);
  useEffect(() => {
    mountedAacRef.current = true;
    if (typeof window === 'undefined') return () => {
      mountedAacRef.current = false;
    };
    const syncReading = e => {
      setRsReady(canOpenReadingSettings());
      try {
        const nextTheme = e && e.detail && typeof e.detail.readingTheme === 'string' ? e.detail.readingTheme : window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function' && window.__alloReadingSettings.get()?.readingTheme || '';
        setReadingTheme(nextTheme || '');
      } catch (_) {}
    };
    const onMute = () => {
      try {
        const muted = window.__alloMuted === true || window._alloGlobalMute === true || window._alloGlobalMuted === true || typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted();
        if (muted && speakingSentenceRef.current) stopAacSpeech();
      } catch (_) {}
    };
    const onSpeechState = e => {
      const d = e && e.detail;
      if (d && (d.playing === false || d.isPlaying === false || d.state === 'idle' || d.state === 'stopped' || d.state === 'ended' || d.state === 'error' || d.status === 'idle' || d.status === 'stopped')) {
        speakingSentenceRef.current = false;
        if (mountedAacRef.current) setIsSpeakingSentence(false);
      }
    };
    syncReading();
    window.addEventListener('alloflow:reading-settings-changed', syncReading);
    window.addEventListener('alloflow:module-registry-changed', syncReading);
    window.addEventListener('alloflow-mute-changed', onMute);
    window.addEventListener('allo-speech-state', onSpeechState);
    return () => {
      mountedAacRef.current = false;
      window.removeEventListener('alloflow:reading-settings-changed', syncReading);
      window.removeEventListener('alloflow:module-registry-changed', syncReading);
      window.removeEventListener('alloflow-mute-changed', onMute);
      window.removeEventListener('allo-speech-state', onSpeechState);
    };
  }, [stopAacSpeech]);
  const speak = React.useCallback((text, cell, trackSentence) => {
    const phrase = _alloAacText(text, 2000);
    if (!phrase) return;
    const tap = ++speakTapRef.current;
    if (trackSentence) {
      speakingSentenceRef.current = true;
      if (mountedAacRef.current) setIsSpeakingSentence(true);
    }
    const finishSentence = () => {
      if (trackSentence && tap === speakTapRef.current) {
        speakingSentenceRef.current = false;
        if (mountedAacRef.current) setIsSpeakingSentence(false);
      }
    };
    if (typeof onSpeak !== 'function') {
      if (!_alloAacStudentDeviceVoice(phrase, locale, finishSentence)) finishSentence();
      return;
    }
    try {
      const result = onSpeak(phrase, cell || null);
      if (result && typeof result.then === 'function') {
        result.then(played => {
          if (!played && tap === speakTapRef.current) {
            if (!_alloAacStudentDeviceVoice(phrase, locale, finishSentence)) finishSentence();
            return;
          }
          finishSentence();
        }, () => {
          if (tap === speakTapRef.current) {
            if (!_alloAacStudentDeviceVoice(phrase, locale, finishSentence)) finishSentence();
            return;
          }
          finishSentence();
        });
      } else if (result === false) {
        if (!_alloAacStudentDeviceVoice(phrase, locale, finishSentence)) finishSentence();
      } else {
        finishSentence();
      }
    } catch (_) {
      if (tap === speakTapRef.current) {
        if (!_alloAacStudentDeviceVoice(phrase, locale, finishSentence)) finishSentence();
      } else {
        finishSentence();
      }
    }
  }, [onSpeak, locale]);
  const activateCell = React.useCallback(cell => {
    if (!isChoice(cell)) return;
    if (cell.linkToPageId) {
      const target = pages.findIndex(pg => pg.id === cell.linkToPageId);
      if (target >= 0) {
        setScanIndex(0);
        setPageIndex(target);
        dialogRef.current?.focus();
        return;
      }
    }
    const phrase = cell.vocalLabel || cell.displayLabel || cell.originalLabel;
    if (!phrase) return;
    const display = _alloAacText(cell.displayLabel || phrase, 160);
    const vocal = _alloAacText(phrase, 500);
    setSentence(previous => previous.concat([{
      display,
      vocal
    }]).slice(-24));
    speak(phrase, cell);
  }, [speak, pages]);
  useEffect(() => {
    openerRef.current = document.activeElement;
    return () => {
      speakTapRef.current += 1;
      try {
        if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') window.AlloSpeechPlayer.stop();
      } catch (_) {}
      try {
        if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') window.speechSynthesis.cancel();
      } catch (_) {}
      const opener = openerRef.current;
      try {
        if (opener && typeof opener.focus === 'function' && document.contains(opener)) opener.focus();
      } catch (_) {}
    };
  }, []);
  useEffect(() => {
    speakTapRef.current += 1;
    speakingSentenceRef.current = false;
    setIsSpeakingSentence(false);
    setPageIndex(0);
    setSentence([]);
    setScanning(false);
    setScanIndex(0);
    const timer = setTimeout(() => {
      const dialog = dialogRef.current;
      if (dialog && !dialog.contains(dialog.ownerDocument.activeElement)) dialog.focus();
    }, 0);
    return () => clearTimeout(timer);
  }, [payload && payload.payloadId]);
  useEffect(() => {
    if (scanning && scanItems.length < 1) {
      setScanning(false);
      return undefined;
    }
    if (!scanning || scanItems.length < 1) return undefined;
    const timer = setInterval(() => setScanIndex(current => (current + 1) % scanItems.length), scanIntervalMs);
    return () => clearInterval(timer);
  }, [scanning, scanItems.length, safePageIndex, scanIntervalMs]);
  useEffect(() => {
    if (lastPageRef.current === safePageIndex) return;
    lastPageRef.current = safePageIndex;
    setScanIndex(0);
    // A folder near the end of a long board must open at the start of the new grid.
    const card = cardRef.current;
    const links = pageLinksRef.current;
    const grid = gridScrollRef.current;
    if (!card || !links || !grid) return;
    grid.scrollLeft = 0;
    card.scrollTop = 0;
    const focused = card.ownerDocument.activeElement;
    if (!scanning && (!focused || focused.disabled || focused === card.ownerDocument.body || focused === dialogRef.current || grid.contains(focused))) {
      links.focus({
        preventScroll: true
      });
    }
    const first = grid.querySelector('[data-help-key=live_aac_grid]:not([data-pinned-core-row]) [data-aac-cell]');
    if (first && first.getBoundingClientRect().bottom > card.getBoundingClientRect().bottom) {
      card.scrollTop = Math.max(0, links.getBoundingClientRect().top - card.getBoundingClientRect().top - 6);
    }
  }, [safePageIndex, scanning]);
  useEffect(() => {
    if (!scanning || !cardRef.current) return;
    const target = cardRef.current.querySelector('[data-aac-cell][aria-current="true"], [data-ss-page-links] [aria-current="true"]');
    if (target && target.scrollIntoView) target.scrollIntoView({
      block: 'nearest',
      inline: 'nearest',
      behavior: 'instant'
    });
  }, [scanning, safePageIndex, scanIndex]);
  const keyboardStateRef = useRef(null);
  keyboardStateRef.current = {
    activateCell,
    interactiveCells,
    activeScanItem,
    scanning,
    pageCount: pages.length,
    direction
  };
  useEffect(() => {
    _ensureLiveAacA11yCss();
    const dialog = dialogRef.current;
    const stack = typeof window !== 'undefined' ? window.__alloFocusTrapStack = window.__alloFocusTrapStack || [] : null;
    const trap = {
      root: dialog
    };
    if (stack) stack.push(trap);
    const lockState = typeof window !== 'undefined' ? window.__alloScrollLockState = window.__alloScrollLockState || {
      count: 0,
      prev: ''
    } : null;
    if (lockState && typeof document !== 'undefined' && document.body) {
      if (lockState.count === 0) lockState.prev = document.body.style.overflow;
      lockState.count += 1;
      document.body.style.overflow = 'hidden';
    }
    const hiddenNodes = [];
    const liveSel = '[aria-live], [role="status"], [role="alert"], [role="log"], [data-toast-region], [data-allo-reading-settings]';
    if (typeof document !== 'undefined' && dialog) {
      const seenHidden = new Set();
      let cur = dialog;
      while (cur && cur !== document.body && cur.parentElement) {
        const parent = cur.parentElement;
        Array.from(parent.children || []).forEach(node => {
          if (!node || node === cur || node === dialog || node.contains(dialog) || seenHidden.has(node)) return;
          if (/^(SCRIPT|STYLE|LINK|TEMPLATE)$/i.test(node.tagName)) return;
          if (node.matches?.(liveSel) || node.querySelector?.(liveSel)) return;
          seenHidden.add(node);
          const hadInert = node.hasAttribute('inert');
          const prevHidden = node.getAttribute('aria-hidden');
          if (!hadInert) node.setAttribute('inert', '');
          try {
            node.inert = true;
          } catch (_) {}
          node.setAttribute('aria-hidden', 'true');
          hiddenNodes.push({
            node,
            hadInert,
            prevHidden
          });
        });
        cur = parent;
      }
    }
    const isTopTrap = () => {
      if (!stack || !stack.length) return true;
      const top = stack[stack.length - 1];
      return top === trap || Boolean(top && top.root && dialog && dialog.contains(top.root) && top.root === dialog);
    };
    const isEditableTarget = target => {
      if (!target || !target.tagName) return false;
      const tag = String(target.tagName).toUpperCase();
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || Boolean(target.isContentEditable);
    };
    const handleKey = event => {
      if (event.target && typeof event.target.closest === 'function' && event.target.closest('[data-allo-reading-settings]')) return;
      if (event.defaultPrevented || event.isComposing || event.nativeEvent && event.nativeEvent.isComposing || event.keyCode === 229 || !isTopTrap()) return;
      const currentDialog = dialogRef.current;
      const kb = keyboardStateRef.current;
      if (event.key === 'Tab' && !event.ctrlKey && !event.metaKey && !event.altKey) {
        const focusable = currentDialog ? Array.from(currentDialog.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])')).filter(el => {
          if (!el || el.disabled || el.hidden || el.closest('[hidden], [inert], [aria-hidden="true"]') || el.getAttribute('aria-hidden') === 'true') return false;
          if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
            const cs = window.getComputedStyle(el);
            if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return false;
          }
          return true;
        }) : [];
        if (!focusable.length) {
          event.preventDefault();
          try {
            currentDialog && currentDialog.focus();
          } catch (_) {}
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && (document.activeElement === first || document.activeElement === currentDialog || !currentDialog.contains(document.activeElement))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !currentDialog.contains(document.activeElement))) {
          event.preventDefault();
          first.focus();
        }
        return;
      }
      if (event.key === 'Escape') {
        if (event.defaultPrevented || event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
        event.preventDefault();
        event.stopPropagation();
        if (typeof onDismissRef.current === 'function') onDismissRef.current();
        return;
      }
      if (isEditableTarget(event.target)) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === 'Backspace') {
        event.preventDefault();
        setSentence(previous => previous.slice(0, -1));
        return;
      }
      if (event.key === 'ArrowLeft' && kb.pageCount > 1) {
        event.preventDefault();
        const delta = kb.direction === 'rtl' ? 1 : -1;
        setPageIndex(current => Math.max(0, Math.min(kb.pageCount - 1, current + delta)));
        return;
      }
      if (event.key === 'ArrowRight' && kb.pageCount > 1) {
        event.preventDefault();
        const delta = kb.direction === 'rtl' ? -1 : 1;
        setPageIndex(current => Math.max(0, Math.min(kb.pageCount - 1, current + delta)));
        return;
      }
      if (kb.scanning && (event.key === 'Enter' || event.key === ' ') && !(event.target && event.target.closest && event.target.closest('button:not([data-aac-cell="true"]), a[href], summary, [role="button"]:not([data-aac-cell="true"])'))) {
        event.preventDefault();
        event.stopPropagation();
        if (event.repeat) return;
        if (kb.activeScanItem?.action) {
          setScanIndex(0);
          setPageIndex(kb.activeScanItem.target);
          dialogRef.current?.focus();
        } else if (kb.activeScanItem) kb.activateCell(kb.activeScanItem);
        return;
      }
      if (/^[1-9]$/.test(event.key)) {
        const index = Number(event.key) - 1;
        if (kb.interactiveCells[index]) {
          event.preventDefault();
          kb.activateCell(kb.interactiveCells[index]);
        }
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('keydown', handleKey);
      hiddenNodes.forEach(({
        node,
        hadInert,
        prevHidden
      }) => {
        try {
          if (!hadInert) {
            node.removeAttribute('inert');
            node.inert = false;
          }
          if (prevHidden === null) node.removeAttribute('aria-hidden');else node.setAttribute('aria-hidden', prevHidden);
        } catch (_) {}
      });
      if (lockState && typeof document !== 'undefined' && document.body) {
        lockState.count = Math.max(0, lockState.count - 1);
        if (lockState.count === 0) {
          document.body.style.overflow = lockState.prev !== undefined ? lockState.prev : lockState.overflow || '';
        }
      }
      if (stack) {
        const idx = stack.lastIndexOf(trap);
        if (idx >= 0) stack.splice(idx, 1);
      }
    };
  }, []);
  const sentenceSpeakText = sentence.map(item => typeof item === 'string' ? item : item && (item.vocal || item.display) || '').filter(Boolean).join(' ');
  const activeScanAnnouncement = activeScanItem ? tr('live_aac.scanning_current', 'Scanning:') + ' ' + (activeScanItem.displayLabel || activeScanItem.vocalLabel || tr('live_aac.symbol', 'Symbol')) : '';
  const exportBoardPrintableHtml = () => {
    try {
      const esc = v => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
      const boardTitle = portable && portable.board && portable.board.title || tr('live_aac.default_title', 'AAC Board');
      const safeLocale = /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(locale || '')) ? String(locale) : 'en';
      const safeDir = direction === 'rtl' ? 'rtl' : 'ltr';
      const bgMap = {
        noun: '#fef9c3',
        verb: '#dcfce7',
        adjective: '#dbeafe',
        other: '#f1f5f9'
      };
      const exportPages = pages.length ? pages : page ? [page] : [];
      if (!exportPages.length) return;
      const pagesHtml = exportPages.map((pg, pgIdx) => {
        const tile = c => {
          if (!isChoice(c)) return '<div class="cell empty"></div>';
          const bg = bgMap[c.category] || bgMap[c.pos] || bgMap.other;
          const imgSrc = typeof c.image === 'string' && /^(?:data:image\/(?:png|jpe?g|webp|gif|avif|svg\+xml);base64,[A-Za-z0-9+/=\s]+|https:\/\/[^\s"'<>]+)$/i.test(c.image.trim()) ? c.image.trim() : '';
          const label = c.displayLabel || c.vocalLabel || c.originalLabel || '';
          if (!label && !imgSrc) return '<div class="cell empty"></div>';
          return '<div class="cell" style="background:' + bg + '">' + (imgSrc ? '<img src="' + esc(imgSrc) + '" alt="' + (label ? '' : esc(boardTitle)) + '"' + (label ? ' aria-hidden="true"' : '') + ' />' : '') + (label ? '<div class="lbl">' + esc(label) + '</div>' : '') + (c.originalLabel && c.originalLabel !== label ? '<div class="sub">' + esc(c.originalLabel) + '</div>' : '') + (c.linkToPageId ? '<div class="sub">' + esc(tr('live_aac.page', 'Page')) + ' ' + (exportPages.findIndex(target => target.id === c.linkToPageId) + 1) + '</div>' : '') + '</div>';
        };
        const layout = layoutForPage(pg, pgIdx);
        const lines = pictureCredits(layout);
        const attribution = lines.length ? '<footer><b>' + esc(tr('live_aac.picture_credits', 'Picture credits')) + '</b><ul>' + lines.map(line => '<li>' + esc(line) + '</li>').join('') + '</ul></footer>' : '';
        const sections = layout.map(grid => '<div class="grid" style="grid-template-columns:repeat(' + grid.colCount + ',minmax(0,1fr))">' + grid.cells.map(tile).join('') + '</div>').join('');
        return '<section class="board-page">' + (exportPages.length > 1 ? '<h2>' + esc(pg.title || 'Page ' + (pgIdx + 1)) + '</h2>' : '') + sections + attribution + '</section>';
      }).join('');
      const html = '<!DOCTYPE html><html lang="' + esc(safeLocale) + '" dir="' + safeDir + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data: https:; base-uri \'none\'; form-action \'none\'; object-src \'none\';"><meta name="referrer" content="no-referrer"><title>' + esc(boardTitle) + '</title><style>:root{color-scheme:light;print-color-adjust:exact;-webkit-print-color-adjust:exact}@page{size:landscape;margin:10mm}body{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;margin:16px auto;max-width:1040px;padding:0 12px;color:#0f172a;background:#ffffff}h1{font-size:1.3rem;margin:0 0 8px;border-bottom:2px solid #4338ca;padding-bottom:6px}h2{font-size:1rem;margin:12px 0 8px}.board-page{page-break-after:always;margin-bottom:20px}.board-page:last-child{page-break-after:auto}.grid{display:grid;gap:8px}.cell{border:2px solid #475569;border-radius:10px;padding:8px;min-height:84px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;break-inside:avoid}.cell.empty{border-style:dashed;border-color:#cbd5e1;background:#ffffff}.cell{min-width:0;overflow-wrap:anywhere}.cell img{max-width:min(56px,100%);max-height:56px;object-fit:contain;margin-bottom:4px}footer{margin-top:10px;font-size:10px;overflow-wrap:anywhere}footer ul{margin:2px 0;padding-inline-start:18px}.lbl{font-size:14px;font-weight:800}.sub{font-size:11px;color:#475569;margin-top:2px}@media print{body{margin:0;padding:0}}</style></head><body><main><h1>' + esc(boardTitle) + '</h1>' + pagesHtml + '</main></body></html>';
      const slug = (String(boardTitle || 'aac-board').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'aac-board').slice(0, 60);
      const blob = new Blob([html], {
        type: 'text/html;charset=utf-8'
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = slug + '-printable.html';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => {
        try {
          URL.revokeObjectURL(url);
        } catch (_) {}
      }, 1500);
      if (typeof addToast === 'function') addToast(tr('live_aac.printable_downloaded', 'Printable AAC board HTML downloaded.'), 'success');
    } catch (_) {
      if (typeof addToast === 'function') addToast(tr('live_aac.printable_failed', 'Could not export printable AAC board.'), 'error');
    }
  };
  const cellClasses = {
    noun: 'bg-yellow-100 text-slate-900',
    verb: 'bg-green-100 text-slate-900',
    adjective: 'bg-blue-100 text-slate-900',
    other: 'bg-slate-100 text-slate-900'
  };
  return /*#__PURE__*/React.createElement("div", {
    "data-live-aac": "true",
    role: "dialog",
    "aria-modal": "true",
    "aria-label": preview ? tr('live_aac.preview_title', 'Student board preview') : tr('live_aac.board_from_teacher', 'AAC Board from Teacher'),
    lang: locale,
    dir: direction,
    ref: dialogRef,
    tabIndex: -1,
    onMouseDown: event => {
      backdropDownRef.current = event.target === event.currentTarget;
    },
    onClick: event => {
      const allowClose = backdropDownRef.current !== false;
      backdropDownRef.current = null;
      if (event.target === event.currentTarget && allowClose && typeof onDismiss === 'function') onDismiss();
    },
    style: {
      position: 'fixed',
      inset: 0,
      zIndex: 99998,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'rgba(0,0,0,0.58)',
      padding: 12
    }
  }, /*#__PURE__*/React.createElement("div", {
    ref: cardRef,
    "data-help-key": "live_aac_board",
    "data-reading-theme": readingTheme && readingTheme !== 'default' ? readingTheme : undefined,
    className: "allo-docsuite bg-white text-slate-900 rounded-[20px] shadow-2xl border border-slate-200",
    onClick: event => event.stopPropagation(),
    style: {
      width: 'min(900px,96vw)',
      maxHeight: '94vh',
      overflowY: 'auto'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "border-b border-slate-200",
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      padding: '14px 18px'
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", {
    className: "text-indigo-800 font-bold",
    style: {
      margin: 0,
      fontSize: 20
    }
  }, portable && portable.board ? portable.board.title : tr('live_aac.default_title', 'AAC Board')), /*#__PURE__*/React.createElement("div", {
    className: "text-slate-600",
    style: {
      fontSize: 12
    }
  }, preview ? tr('live_aac.preview_only', 'Preview only · No learner activity is recorded') : bt(tr('live_aac.shared_by_teacher', 'Shared by Teacher')))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 6,
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-live-aac-export-html": "true",
    onClick: exportBoardPrintableHtml,
    "aria-label": tr('live_aac.download_printable_board', 'Download printable AAC board (HTML)'),
    title: tr('live_aac.download_printable_board', 'Download printable AAC board (HTML)'),
    className: "rounded-lg border border-slate-300 bg-white text-slate-800 font-bold hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600",
    style: {
      minHeight: 44,
      padding: '0 10px',
      cursor: 'pointer',
      fontSize: 12
    }
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "\uD83D\uDDA8\uFE0F"), /*#__PURE__*/React.createElement("span", {
    "data-aac-print-label": "true"
  }, " ", tr('live_aac.download_label', 'Download'))), rsReady && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-live-aac-reading-settings": "true",
    "aria-haspopup": "dialog",
    "aria-label": tr('reading_settings.title', 'Reading & Display Settings'),
    title: tr('reading_settings.title', 'Reading & Display Settings'),
    onClick: event => {
      const opts = {
        opener: event.currentTarget,
        container: cardRef.current || dialogRef.current,
        t: tFn
      };
      if (typeof window.__alloOpenReadingSettings === 'function') window.__alloOpenReadingSettings(opts);else if (window.AlloModules?.UIFontLibrary?.openReadingSettings) window.AlloModules.UIFontLibrary.openReadingSettings(opts);
    },
    className: "rounded-lg border border-slate-300 bg-white text-slate-800 font-black hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600",
    style: {
      minWidth: 44,
      minHeight: 44,
      padding: '0 10px',
      cursor: 'pointer',
      fontSize: 13
    }
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "Aa")), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => {
      if (typeof onDismiss === 'function') onDismiss();
    },
    "aria-label": preview ? tr('live_aac.back_to_editor', 'Back to editor') : tr('live_aac.close_board', 'Close AAC Board'),
    className: "bg-slate-100 text-slate-800 hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600",
    style: {
      border: 0,
      borderRadius: 10,
      minWidth: 44,
      minHeight: 44,
      cursor: 'pointer',
      fontSize: 20,
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 5,
      padding: '0 10px'
    }
  }, preview && /*#__PURE__*/React.createElement("span", {
    "data-aac-back-label": "true",
    style: {
      fontSize: 13,
      fontWeight: 700
    }
  }, tr('live_aac.back_to_editor', 'Back to editor')), /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "\xD7")))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '14px 18px'
    }
  }, pages.length > 1 && /*#__PURE__*/React.createElement("div", {
    ref: pageLinksRef,
    "data-ss-page-links": "true",
    tabIndex: -1,
    role: "group",
    "aria-label": tr('live_aac.board_pages', 'AAC Board pages') + ' · ' + (page.title || '') + ' (' + (safePageIndex + 1) + ' / ' + pages.length + ')',
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-current": activeScanItem?.action === 'previous' || undefined,
    onClick: () => setPageIndex(current => Math.max(0, current - 1)),
    disabled: safePageIndex === 0,
    className: "rounded-lg border border-slate-300 bg-white text-slate-900 font-bold hover:bg-slate-50 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:opacity-50",
    style: {
      minHeight: 44,
      minWidth: 44,
      padding: '8px 12px'
    }
  }, tr('live_aac.previous_page', 'Previous page')), /*#__PURE__*/React.createElement("strong", {
    "aria-live": "polite",
    "aria-atomic": "true",
    style: pages.length > 2 ? {
      position: 'absolute',
      clipPath: 'inset(50%)',
      width: 1,
      height: 1,
      overflow: 'hidden'
    } : undefined
  }, page.title, " (", safePageIndex + 1, " / ", pages.length, ")"), pages.length > 2 && /*#__PURE__*/React.createElement("select", {
    "aria-label": tr('live_aac.board_pages', 'AAC Board pages'),
    value: safePageIndex,
    onChange: event => setPageIndex(Number(event.currentTarget.value))
  }, pages.map((target, index) => /*#__PURE__*/React.createElement("option", {
    key: index,
    value: index
  }, (target.title || tr('live_aac.page', 'Page')) + ' (' + (index + 1) + ' / ' + pages.length + ')'))), safePageIndex > 0 && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-current": activeScanItem?.action === 'home' || undefined,
    onClick: () => setPageIndex(0),
    className: "rounded-lg border border-slate-300 bg-white text-slate-900 font-bold",
    style: {
      minHeight: 44,
      minWidth: 44,
      padding: '8px 12px'
    }
  }, tr('live_aac.home', 'Home')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-current": activeScanItem?.action === 'next' || undefined,
    onClick: () => setPageIndex(current => Math.min(pages.length - 1, current + 1)),
    disabled: safePageIndex === pages.length - 1,
    className: "rounded-lg border border-slate-300 bg-white text-slate-900 font-bold hover:bg-slate-50 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:opacity-50",
    style: {
      minHeight: 44,
      minWidth: 44,
      padding: '8px 12px'
    }
  }, tr('live_aac.next_page', 'Next page'))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
      marginBottom: 4
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-bold uppercase tracking-wide text-slate-600"
  }, tr('live_aac.sentence_strip', 'Sentence strip')), sentence.length > 0 && /*#__PURE__*/React.createElement("span", {
    "data-testid": "live-aac-word-count",
    className: "rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-bold text-indigo-900"
  }, sentence.length, " / 24")), /*#__PURE__*/React.createElement("div", {
    "data-help-key": "live_aac_sentence_strip",
    role: "status",
    "aria-live": "polite",
    "aria-label": _alloW2DT("live_aac.sentence_strip", "Sentence strip"),
    className: "bg-indigo-50 text-slate-900 border-2 border-indigo-200 rounded-xl font-bold",
    style: {
      minHeight: 48,
      padding: 10,
      marginBottom: 10,
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: 6
    }
  }, sentence.length > 0 ? sentence.map((word, wordIdx) => /*#__PURE__*/React.createElement(React.Fragment, {
    key: wordIdx
  }, /*#__PURE__*/React.createElement("span", {
    className: "inline-flex items-center rounded-lg border border-indigo-300 bg-white px-2.5 py-1 text-sm font-extrabold text-slate-900 shadow-sm"
  }, typeof word === 'string' ? word : word && (word.display || word.vocal) || ''), wordIdx < sentence.length - 1 ? ' ' : '')) : bt(tr('live_aac.select_symbols_prompt', 'Select symbols to build a sentence.'))), /*#__PURE__*/React.createElement("div", {
    "data-help-key": "live_aac_controls",
    style: {
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: 8,
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-pressed": isSpeakingSentence,
    onClick: () => isSpeakingSentence ? stopAacSpeech() : speak(sentenceSpeakText, null, true),
    disabled: !sentenceSpeakText && !isSpeakingSentence,
    className: "rounded-lg border border-indigo-600 bg-indigo-700 text-white font-bold hover:bg-indigo-800 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 disabled:border-slate-300 disabled:bg-white disabled:text-slate-900 disabled:opacity-50",
    style: {
      minHeight: 44,
      minWidth: 44,
      padding: '8px 12px'
    }
  }, isSpeakingSentence ? tr('live_aac.stop_speaking', 'Stop') : tr('live_aac.speak_sentence', 'Speak sentence')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => setSentence(previous => previous.slice(0, -1)),
    disabled: !sentence.length,
    "aria-keyshortcuts": "Backspace",
    className: "rounded-lg border border-slate-300 bg-white text-slate-900 font-bold hover:bg-slate-50 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:opacity-50",
    style: {
      minHeight: 44,
      minWidth: 44,
      padding: '8px 12px'
    }
  }, tr('live_aac.undo', 'Undo')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => setSentence([]),
    disabled: !sentence.length,
    className: "rounded-lg border border-slate-300 bg-white text-slate-900 font-bold hover:bg-slate-50 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:opacity-50",
    style: {
      minHeight: 44,
      minWidth: 44,
      padding: '8px 12px'
    }
  }, tr('live_aac.clear', 'Clear')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-aac-scan-toggle": "true",
    "aria-pressed": scanning,
    disabled: scanItems.length === 0,
    onClick: () => {
      setScanning(current => {
        const next = !current;
        if (next && dialogRef.current && typeof dialogRef.current.focus === 'function') {
          try {
            dialogRef.current.focus();
          } catch (_) {}
        }
        return next;
      });
    },
    className: 'rounded-lg border font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:opacity-50 ' + (scanning ? 'border-violet-700 bg-violet-700 text-white hover:bg-violet-800' : 'border-slate-300 bg-white text-slate-900 hover:bg-slate-50'),
    style: {
      minHeight: 44,
      minWidth: 44,
      padding: '8px 12px'
    }
  }, scanning ? tr('live_aac.stop_scanning', 'Stop scanning') : tr('live_aac.start_scanning', 'Start scanning')), /*#__PURE__*/React.createElement("label", {
    className: "inline-flex items-center gap-1.5 text-xs font-bold text-slate-700"
  }, /*#__PURE__*/React.createElement("span", null, tr('live_aac.scan_speed', 'Scan speed')), /*#__PURE__*/React.createElement("select", {
    "data-testid": "live-aac-scan-speed",
    "aria-label": tr('live_aac.scan_speed', 'Scan speed'),
    value: String(scanIntervalMs),
    disabled: scanItems.length === 0,
    onChange: event => {
      const next = Number(event.target.value);
      if (Number.isFinite(next) && next >= 600 && next <= 4000) setScanIntervalMs(next);
    },
    className: "rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-bold text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:opacity-50",
    style: {
      minHeight: 44
    }
  }, /*#__PURE__*/React.createElement("option", {
    value: "2200"
  }, tr('live_aac.scan_slow', 'Slow (2.2s)')), /*#__PURE__*/React.createElement("option", {
    value: "1400"
  }, tr('live_aac.scan_medium', 'Medium (1.4s)')), /*#__PURE__*/React.createElement("option", {
    value: "900"
  }, tr('live_aac.scan_fast', 'Fast (0.9s)'))))), /*#__PURE__*/React.createElement("div", {
    ref: gridScrollRef,
    style: {
      overflowX: 'auto',
      WebkitOverflowScrolling: 'touch',
      paddingBottom: 4
    }
  }, grids.map(({
    cells,
    colCount,
    pinned
  }) => {
    const rows = [];
    for (let i = 0; i < cells.length; i += colCount) rows.push(cells.slice(i, i + colCount));
    return /*#__PURE__*/React.createElement("div", {
      key: pinned ? 'pinned' : 'page',
      "data-pinned-core-row": pinned || undefined,
      "data-help-key": "live_aac_grid",
      role: "grid",
      "aria-label": pinned ? tr('live_aac.pinned', 'Pinned words') : page.title || tr('live_aac.board_symbols', 'AAC Board symbols'),
      style: {
        display: 'grid',
        marginBottom: pinned ? 9 : 0,
        gridTemplateColumns: 'repeat(' + colCount + ', minmax(var(--allo-aac-slot,76px),1fr))',
        gap: 9
      }
    }, rows.map((rowCells, rowIndex) => /*#__PURE__*/React.createElement("div", {
      key: rowIndex,
      role: "row",
      style: {
        display: 'contents'
      }
    }, rowCells.map((cell, colIndex) => {
      const index = rowIndex * colCount + colIndex;
      const isScanning = scanning && cell === activeScanItem;
      const category = cell.category && cellClasses[cell.category] ? cell.category : 'other';
      const isBlank = !isChoice(cell);
      const folder = !isBlank && cell.linkToPageId && pages.find(pg => pg.id === cell.linkToPageId);
      const shortcutIndex = isBlank ? -1 : interactiveCells.indexOf(cell);
      return /*#__PURE__*/React.createElement("div", {
        key: index,
        role: "gridcell",
        style: {
          display: 'flex'
        }
      }, /*#__PURE__*/React.createElement("button", {
        type: "button",
        "data-aac-cell": "true",
        onClick: () => activateCell(cell),
        disabled: isBlank,
        "aria-label": isBlank ? tr('live_aac.empty_slot', 'Empty AAC slot') : (cell.displayLabel || cell.vocalLabel || tr('live_aac.symbol', 'Symbol')) + (folder ? ', ' + tr('live_aac.open_page', 'Open page') + ' ' + folder.title : '') + (shortcutIndex >= 0 && shortcutIndex < 9 ? ', ' + tr('live_aac.shortcut', 'shortcut') + ' ' + (shortcutIndex + 1) : String()),
        "aria-current": isScanning ? 'true' : undefined,
        className: 'relative rounded-xl transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ' + cellClasses[category],
        style: {
          flex: 1,
          width: '100%',
          minHeight: 104,
          border: isScanning ? '2px solid #7c3aed' : '2px solid rgba(15,23,42,0.2)',
          padding: 8,
          cursor: isBlank ? 'default' : 'pointer',
          visibility: isBlank ? 'hidden' : 'visible',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          boxShadow: isScanning ? '0 0 0 2px #7c3aed, inset 0 0 0 1px #7c3aed' : 'none'
        }
      }, shortcutIndex >= 0 && shortcutIndex < 9 && /*#__PURE__*/React.createElement("span", {
        "aria-hidden": "true",
        "data-aac-shortcut": "true",
        className: "rounded bg-white/90 border border-slate-300 px-1.5 py-0.5 text-xs font-extrabold text-slate-700",
        style: {
          position: 'absolute',
          top: 6,
          insetInlineStart: 6,
          lineHeight: 1
        }
      }, shortcutIndex + 1), !isBlank && /*#__PURE__*/React.createElement(React.Fragment, null, folder && /*#__PURE__*/React.createElement("span", {
        "aria-hidden": "true",
        style: {
          position: 'absolute',
          top: 4,
          insetInlineEnd: 4,
          fontSize: 14
        }
      }, "\uD83D\uDCC2"), cell.image ? /*#__PURE__*/React.createElement("img", {
        src: cell.image,
        alt: String(),
        style: {
          width: 64,
          height: 64,
          objectFit: 'contain'
        }
      }) : /*#__PURE__*/React.createElement("span", {
        "aria-hidden": "true",
        style: {
          fontSize: 28
        }
      }, "Aa"), /*#__PURE__*/React.createElement("span", {
        dir: "auto",
        "data-aac-word": "true",
        className: "font-extrabold text-slate-900",
        style: {
          maxWidth: '100%',
          fontSize: 14,
          overflowWrap: 'anywhere'
        }
      }, cell.displayLabel || cell.vocalLabel), cell.originalLabel && cell.originalLabel !== cell.displayLabel && /*#__PURE__*/React.createElement("span", {
        dir: "auto",
        className: "text-xs font-semibold text-slate-700"
      }, cell.originalLabel))));
    }))));
  })), credits.length > 0 && /*#__PURE__*/React.createElement("details", {
    "data-aac-picture-credits": "true",
    style: {
      fontSize: 12,
      marginTop: 6,
      overflowWrap: 'anywhere'
    }
  }, /*#__PURE__*/React.createElement("summary", {
    style: {
      cursor: 'pointer',
      padding: '9px 0',
      fontWeight: 600
    }
  }, tr('live_aac.picture_credits', 'Picture credits')), /*#__PURE__*/React.createElement("ul", {
    style: {
      margin: '2px 0',
      paddingInlineStart: 18
    }
  }, credits.map((line, index) => /*#__PURE__*/React.createElement("li", {
    key: index,
    dir: "auto"
  }, line)))), scanning && /*#__PURE__*/React.createElement("p", {
    role: "status",
    className: "text-violet-800 font-bold",
    style: {
      margin: '12px 0 0'
    }
  }, bt(tr('live_aac.scan_hint', 'Press Enter or Space to choose the highlighted symbol.'))), /*#__PURE__*/React.createElement("div", {
    "data-aac-scan-live": "true",
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true",
    className: "sr-only"
  }, activeScanAnnouncement))));
};
const MailboxImageDeliveryMonitor = ({
  resource,
  enabled,
  sessionKey,
  assignmentAt,
  onReceipt,
  receiveError,
  onRetryResource,
  revisionReceipts = false
}) => {
  const [retryEpoch, setRetryEpoch] = useState(0);
  const state = _alloUseMailboxImageDelivery({
    resource,
    enabled,
    sessionKey,
    assignmentAt,
    retryEpoch
  });
  const receiptRef = useRef(onReceipt);
  const receiptQueue = useRef(Promise.resolve());
  receiptRef.current = onReceipt;
  const completed = state.status === 'loading' ? 0 : state.ready;
  useEffect(() => {
    if (!enabled || !resource?.id || !state.total) return undefined;
    let cancelled = false,
      timer;
    const publish = async attempt => {
      try {
        const work = receiptQueue.current.catch(() => {}).then(() => {
          if (!cancelled) return receiptRef.current?.({
            resourceId: revisionReceipts ? _alloMailboxImageReceiptId(resource.id, state.revision) : resource.id,
            status: state.status,
            ready: completed,
            total: state.total,
            omitted: state.omitted,
            assignmentAt: Number(assignmentAt) || 0
          });
        });
        receiptQueue.current = work;
        await work;
      } catch (_) {
        if (!cancelled && attempt < 3) timer = setTimeout(() => publish(attempt + 1), 600 * attempt);
      }
    };
    publish(1);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [enabled, state.key, state.status, completed, state.total, state.omitted, revisionReceipts]);
  useEffect(() => {
    _ensureLiveAacA11yCss();
  }, []);
  if (!enabled || !receiveError && (state.status === 'idle' || state.status === 'ready')) return null;
  const failed = receiveError || state.status === 'failed';
  const failure = _alloMailboxImageFailure(state);
  return /*#__PURE__*/React.createElement("div", {
    "data-live-aac": "true",
    "data-aac-mailbox-monitor": "true",
    className: "no-print",
    style: {
      position: 'fixed',
      bottom: 92,
      left: 12,
      zIndex: 145,
      width: 'min(430px, calc(100vw - 24px))',
      boxSizing: 'border-box',
      padding: 12,
      borderRadius: 10,
      border: '1px solid ' + (failed ? '#be123c' : '#0369a1'),
      background: failed ? '#fff1f2' : '#f0f9ff',
      color: failed ? '#881337' : '#075985',
      fontSize: 14
    }
  }, /*#__PURE__*/React.createElement("span", {
    role: failed ? 'alert' : 'status',
    "aria-live": "polite"
  }, receiveError ? _alloW2DT("live_aac.ui.a_class_resource_could_not_be", "A class resource could not be opened. Retry to download it again.") : failed ? failure.text : _alloW2DT("live_aac.ui.loading_class_images", "Loading class images:") + " " + state.ready + ' of ' + state.total + '.'), (receiveError || failed && failure.retry) && /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => {
      if (receiveError) onRetryResource?.();
      setRetryEpoch(value => value + 1);
    },
    style: {
      minHeight: 44,
      marginTop: 8,
      padding: '8px 12px',
      display: 'block',
      border: '1px solid #9f1239',
      borderRadius: 6,
      background: 'white',
      color: '#881337',
      fontWeight: 700
    }
  }, receiveError ? _alloW2DT("live_aac.ui.retry_resource", "Retry resource") : _alloW2DT("live_aac.ui.retry_images", "Retry images")));
};
const _alloMailboxImageReceiptState = ({
  entry,
  resourceId,
  resourceAt,
  mediaRevision,
  now = Date.now(),
  mailboxVersion = 23
}) => {
  if (mailboxVersion < 23) return {
    status: 'unavailable',
    label: mailboxVersion ? _alloW2DT("live_aac.ui.image_status_needs_a_mailbox_update", "Image status needs a mailbox update") : _alloW2DT("live_aac.ui.image_status_unavailable", "Image status unavailable"),
    retry: false
  };
  const receipt = _alloNormalizeMailboxImageDelivery(entry?.imageDelivery);
  const id = mediaRevision === undefined ? String(resourceId || '').trim().replace(/[^A-Za-z0-9:_-]/g, '-').slice(0, 160) : _alloMailboxImageReceiptId(resourceId, mediaRevision);
  if (!id || !receipt || receipt.resourceId !== id || receipt.assignmentAt !== (Number(resourceAt) || 0)) return {
    status: 'waiting',
    label: _alloW2DT("live_aac.ui.images_awaiting_device", "Images: awaiting device"),
    retry: true
  };
  if (receipt.status === 'loading' && now - receipt.at > 30000) return {
    status: 'waiting',
    label: _alloW2DT("live_aac.ui.images_no_recent_response", "Images: no recent response"),
    retry: true
  };
  if (receipt.status === 'ready') return {
    status: 'ready',
    label: _alloW2DT("live_aac.ui.images_loaded", "Images loaded") + " " + receipt.loaded + '/' + receipt.total,
    retry: false
  };
  if (receipt.status === 'loading') return {
    status: 'loading',
    label: _alloW2DT("live_aac.ui.images_loading", "Images loading"),
    retry: false
  };
  const missing = receipt.total - receipt.loaded - receipt.omitted;
  const omittedLabel = receipt.omitted ? receipt.omitted + ' omitted: replace or resize in the pack' : '';
  return {
    status: 'failed',
    label: [missing ? 'Images missing ' + missing + '/' + receipt.total : '', omittedLabel].filter(Boolean).join('. '),
    retry: missing > 0
  };
};
// Retry feedback belongs to a delivery target, not to the lifetime of a roster row.
// A keyed child also retires pending callbacks across an A -> B -> A transition.
const MailboxImageStatus = props => {
  if (typeof props?.t === 'function') _alloW2DTFn = props.t;
  const {
    entry,
    resourceId,
    resourceAt,
    mediaRevision,
    mailboxVersion,
    sessionKey,
    recipientId
  } = props;
  const status = _alloMailboxImageReceiptState(props);
  const retryKey = JSON.stringify([sessionKey || '', recipientId || entry?.uid || '', resourceId || '', Number(resourceAt) || 0, [mediaRevision !== undefined, mediaRevision ?? null], mailboxVersion ?? 23, status.retry]);
  return /*#__PURE__*/React.createElement(MailboxImageStatusFeedback, {
    key: retryKey,
    entry: entry,
    status: status,
    onRetry: props.onRetry
  });
};
const MailboxImageStatusFeedback = ({
  entry,
  status,
  onRetry
}) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pendingRef = useRef(null);
  useEffect(() => {
    _ensureLiveAacA11yCss();
    return () => {
      pendingRef.current = null;
    };
  }, []);
  const retry = async () => {
    // React state may not have rendered between two activation events.
    if (pendingRef.current || !status.retry) return;
    const attempt = {};
    pendingRef.current = attempt;
    setBusy(true);
    setError('');
    try {
      await onRetry();
    } catch (_) {
      if (pendingRef.current === attempt) setError('Could not resend. Try again.');
    } finally {
      if (pendingRef.current === attempt) {
        pendingRef.current = null;
        setBusy(false);
      }
    }
  };
  return /*#__PURE__*/React.createElement("span", {
    "data-live-aac": "true",
    "data-aac-mailbox-status": "true",
    style: {
      display: 'inline-flex',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: 4,
      fontSize: 12,
      color: status.status === 'ready' ? '#166534' : status.status === 'failed' ? '#9f1239' : '#075985'
    }
  }, /*#__PURE__*/React.createElement("span", null, status.label), status.retry && /*#__PURE__*/React.createElement("button", {
    type: "button",
    disabled: busy,
    "aria-label": _alloW2DT("live_aac.ui.retry_images_for", "Retry images for") + " " + (entry?.name || _alloW2DT("live_aac.ui.student", "student")),
    onClick: retry,
    style: {
      minHeight: 44,
      padding: '4px 8px',
      background: 'white',
      color: '#075985',
      border: '1px solid #0369a1',
      borderRadius: 6,
      fontWeight: 700
    }
  }, busy ? _alloW2DT("live_aac.ui.resending_images", "Resending images…") : _alloW2DT("live_aac.ui.retry_images", "Retry images")), error && /*#__PURE__*/React.createElement("span", {
    role: "alert"
  }, error));
};
window.AlloModules = window.AlloModules || {};
window.AlloModules.LiveAac = {
  normalizePortable: _alloNormalizePortableAacBoardPackage,
  buildLive: _alloBuildLiveAacPayload,
  readLive: _alloReadLiveAacPayload,
  buildLocal: _alloBuildLocalAacPayload,
  text: _alloAacText,
  integer: _alloAacInteger,
  hash: _alloAacHash,
  id: _alloAacId,
  locale: _alloAacLocale,
  timestamp: _alloAacTimestamp,
  serializeResourceForStudentPack: _alloSerializeResourceForStudentPack,
  normalizeMailboxImageDelivery: _alloNormalizeMailboxImageDelivery,
  mailboxImageFailure: _alloMailboxImageFailure,
  prepareMailboxResource: _alloPrepareMailboxResource,
  resizeMailboxImage: _alloResizeMailboxImage,
  mailboxResourceImages: _alloMailboxResourceImages,
  mailboxImageReceiptId: _alloMailboxImageReceiptId,
  checkMailboxImages: _alloCheckMailboxImages,
  useMailboxImageDelivery: _alloUseMailboxImageDelivery,
  mailboxImageReceiptState: _alloMailboxImageReceiptState,
  MailboxImageDeliveryMonitor,
  MailboxImageStatus,
  LiveAacBoardDialog
};
console.log('[CDN] LiveAac loaded');
})();
