// Computer-voice page (packets-voice.html): fast on-device voices (2.3–6.5 MB) + Kokoro (~88 MB).
(function () {
'use strict';
var d = document, w = window, $ = function (id) { return d.getElementById(id); };
var MAX = 60, CLIP_LIMIT = 409600, CVD_KEY = 'alloflow-packets-voice:cvd';
var eng = w.AlloPacketVoiceEngine || null, mw = w.AlloPacketMyWords || null;
var wl = (w.AlloModules && w.AlloModules.WordSoundsWordlist) || null;
function rowOf(s) { try { return wl ? wl.get(s) : null; } catch (_) { return null; } }
function builtIn(s) { var r = rowOf(s); return !!(r && (r.kokoro || r.shards)); }
function notUsed(s) { var r = rowOf(s); return !!(r && r.blocked); }
var st = { words: [], entries: Object.create(null), ready: false, getting: false, making: false, sampling: false, removing: Object.create(null), stop: null, sampleStop: null, makeRun: 0, refreshRun: 0, storage: true, playing: null, cvd: false };
function mkCtrl() {
if (typeof w.AbortController === 'function') return new w.AbortController();
var c = { signal: { aborted: false }, abort: function () { c.signal.aborted = true; } };
return c;
}
function abortErr() { var e = new Error('Stopped'); e.name = 'AbortError'; return e; }
function cancelMake() { st.makeRun += 1; if (st.stop) { try { st.stop.abort(); } catch (_) {} st.stop = null; } st.making = false; syncBusy(); }
function on(n, ev, fn) { if (n) n.addEventListener(ev, fn); }
function sa(n, k, v) { if (n) n.setAttribute(k, v); return n; }
function el(t, c, x) { var n = d.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
function setText(id, x) { var n = $(id); if (n && n.textContent !== x) n.textContent = x; }
function show(id, v) { var n = $(id); if (n) n.hidden = !v; }
function count(n, o, m) { return n + ' ' + (n === 1 ? o : m || o + 's'); }
function btn(c, x, al, fn) { var b = el('button', c, x); b.type = 'button'; if (al) sa(b, 'aria-label', al); if (fn) on(b, 'click', fn); return b; }

function ensureSr() {
var n = $('packets-sr-status');
if (!n && d.body) { n = el('div', 'sr-only'); n.id = 'packets-sr-status'; d.body.appendChild(n); }
if (n) { if (!n.classList.contains('sr-only')) n.classList.add('sr-only'); sa(n, 'role', 'status'); sa(n, 'aria-live', 'polite'); sa(n, 'aria-atomic', 'true'); }
return n;
}
function say(m) { var sr = ensureSr(); if (sr) sr.textContent = m == null ? '' : String(m); }
function reducedMotion() { try { return !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (_) { return false; } }
function scrollSafe(n) {
if (!n || !n.scrollIntoView) return;
try { n.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'nearest' }); } catch (_) { try { n.scrollIntoView(); } catch (__) {} }
}
function isEdit(t) { return !!(t && (/^(?:INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)); }
function applyCvd(v) {
st.cvd = !!v;
if (d.documentElement) { if (st.cvd) sa(d.documentElement, 'data-cvd-palette', 'okabe-ito'); else d.documentElement.removeAttribute('data-cvd-palette'); }
var b = $('voice-cvd-toggle');
if (b) { sa(b, 'aria-pressed', st.cvd ? 'true' : 'false'); sa(b, 'data-cvd-cue', st.cvd ? 'cvd-on' : 'cvd-off'); b.textContent = st.cvd ? 'Colorblind palette: On' : 'Colorblind palette'; }
}
function toggleCvd() {
applyCvd(!st.cvd);
try { if (w.localStorage) { if (st.cvd) w.localStorage.setItem(CVD_KEY, '1'); else w.localStorage.removeItem(CVD_KEY); } } catch (_) {}
say(st.cvd ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
}
function mountCvd() {
if ($('voice-cvd-toggle')) return;
var host = d.querySelector('.ra-voice-row') || $('voice-title');
if (!host) return;
try { st.cvd = !!(w.localStorage && w.localStorage.getItem(CVD_KEY) === '1'); } catch (_) {}
var b = btn('btn btn-small', st.cvd ? 'Colorblind palette: On' : 'Colorblind palette', null, toggleCvd);
b.id = 'voice-cvd-toggle'; sa(b, 'data-cvd-toggle', '1');
host.appendChild(b); applyCvd(st.cvd);
}
function bindRoving(box, sel) {
if (!box || box.getAttribute('data-roving-bound') === '1') return;
sa(box, 'data-roving-bound', '1');
on(box, 'keydown', function (ev) {
if (!ev || ev.ctrlKey || ev.metaKey || ev.altKey) return;
var k = ev.key;
if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'Home' && k !== 'End') return;
var items = [].filter.call(box.querySelectorAll(sel), function (n) { return !n.hidden && !n.disabled; });
if (items.length < 2) return;
var i = items.indexOf(d.activeElement);
if (i < 0) return;
ev.preventDefault();
var ni = k === 'Home' ? 0 : k === 'End' ? items.length - 1 : (i + (k === 'ArrowRight' ? 1 : -1) + items.length) % items.length;
if (items[ni] && items[ni].focus) items[ni].focus();
});
}

function readWords() {
var seen = Object.create(null), words = [], refused = [];
String($('f-words').value || '').replace(/^\uFEFF/, '').split(/\r?\n/).forEach(function (line) {
line.replace(/^\s*(?:\(\d{1,3}\)|\d{1,3}[.)]|[\u2022\u25CF\u25CB\u25AA\u2023\u2043*\u2013\u2014-])\s+/, '').split(/[\s,;]+/).forEach(function (raw) {
var tr = raw.trim();
if (!tr) return;
var wd = tr.replace(/^["'\u201c\u201d\u2018\u2019(\[{]+|["'\u201c\u201d\u2018\u2019)\]}.,!?:;]+$/g, '').toLowerCase();
if (!/^[a-z]{2,24}$/.test(wd)) { if (refused.indexOf(tr) < 0) refused.push(tr); return; }
if (seen[wd]) return;
seen[wd] = true; words.push(wd);
});
});
var over = Math.max(0, words.length - MAX);
st.words = words.slice(0, MAX);
var said = [];
if (refused.length) said.push('Left out (a word here is 2 to 24 letters, and letters only): ' + refused.slice(0, 6).join(', ') + (refused.length > 6 ? ' and ' + (refused.length - 6) + ' more' : '') + '.');
if (over) said.push('Only the first ' + MAX + ' words are used.');
setText('words-said', said.join(' '));
}

function refreshEntries() {
var run = ++st.refreshRun;
if (!mw || !st.storage || !st.words.length) { st.entries = Object.create(null); return Promise.resolve(); }
return mw.getMany(st.words).then(function (found) {
if (run === st.refreshRun) st.entries = Object.assign(Object.create(null), found || {});
}, function () { if (run === st.refreshRun) st.entries = Object.create(null); });
}
function clipOf(s) { var e = st.entries[s]; return e && e.clip ? e.clip : null; }
function needing() { return st.words.filter(function (s) { return !clipOf(s) && !builtIn(s) && !notUsed(s); }); }
function stateCue(s) { var c = clipOf(s); return !c ? (notUsed(s) ? 'blocked' : builtIn(s) ? 'built-in' : 'missing') : (c.source === 'computer-voice' ? 'computer-voice' : 'teacher-voice'); }
function stateLine(s) {
var c = clipOf(s);
if (!c && notUsed(s)) return 'The makers do not use this word, so it needs no recording.';
if (!c && builtIn(s)) return 'Packets already has a recording of this word. It needs nothing here.';
if (!c) return 'No recording yet.';
return c.source === 'computer-voice' ? 'Has a computer-voice recording' + (c.ms ? ', ' + (c.ms / 1000).toFixed(1) + ' seconds.' : '.') : 'Has your own recording. It is kept as it is.';
}

function draw() {
var list = $('word-rows'), mm = d.body.getAttribute('data-making-meanings') === '1';
list.textContent = '';
st.words.forEach(function (wd) {
var clip = clipOf(wd), cue = stateCue(wd), row = el('li', 'voice-row' + (clip ? ' is-made' : ''));
sa(row, 'data-word', wd); sa(row, 'data-cvd-cue', cue);
row.appendChild(el('span', 'voice-word', wd));
var line = el('span', 'voice-state', stateLine(wd));
line.id = 'voice-state-' + wd; sa(line, 'data-cvd-cue', cue);
row.appendChild(line);
if (clip) row.appendChild(sa(btn('btn btn-small', 'Play', 'Play the recording of ' + wd, function () { playClip(wd); }), 'data-play', wd));
if ((!clip && !builtIn(wd) && !notUsed(wd)) || (clip && clip.source === 'computer-voice')) {
var mk = sa(btn('btn btn-small', clip ? 'Make again' : 'Make recording', clip ? 'Make the recording of ' + wd + ' again' : 'Make a recording of ' + wd, function () { makeSome([wd], true); }), 'data-make', wd);
mk.disabled = !st.ready || st.making || st.sampling || !st.storage || mm;
row.appendChild(mk);
}
if (clip && clip.source === 'computer-voice') {
var rm = sa(btn('btn btn-text btn-small', 'Remove', 'Remove the computer-voice recording of ' + wd, function () { removeClip(wd); }), 'data-remove', wd);
rm.disabled = st.making || mm;
row.appendChild(rm);
}
bindRoving(row, 'button'); list.appendChild(row);
});
var need = needing().length, ma = $('make-all');
ma.disabled = !st.ready || st.making || st.sampling || !st.storage || !need || mm;
sa(ma, 'aria-busy', st.making ? 'true' : 'false'); sa(ma, 'data-cvd-cue', st.making ? 'busy' : need ? 'ready' : 'idle');
ma.textContent = need ? 'Make recordings for the ' + count(need, 'word') + ' that ' + (need === 1 ? 'has' : 'have') + ' none' : 'Make recordings for the words that have none';
show('stop', st.making);
var v = ($('f-voice') && $('f-voice').value) || 'af_heart_fast', gv = $('get-voice');
gv.disabled = st.getting || st.ready;
sa(gv, 'aria-busy', st.getting ? 'true' : 'false'); sa(gv, 'data-cvd-cue', st.ready ? 'ready' : st.getting ? 'loading' : 'idle');
gv.textContent = st.ready ? 'The voice is ready' : v === 'af_heart_fast' ? 'Get Heart Fast (about 2.3 MB)' : /_fast$/i.test(v) ? 'Get fast voice (about ' + (v === 'bm_edwin_fast' ? '6.5' : '5.3') + ' MB)' : 'Get the voice (about 88 MB)';
var sb = $('hear-sample');
if (sb) sb.disabled = !st.ready || st.making || st.sampling || mm;
}

function redraw() { return refreshEntries().then(draw); }
function stopClip() {
var a = st.playing; if (!a) return false;
st.playing = null; a.onended = a.onerror = null;
var wasOn = !a.paused; try { a.pause(); } catch (_) {}
return wasOn;
}
function playClip(wd) {
var c = clipOf(wd);
if (!c || typeof c.dataUri !== 'string' || !/^data:audio\//i.test(c.dataUri)) return;
stopClip();
var a = new w.Audio(c.dataUri); st.playing = a;
var rel = function () { if (st.playing === a) st.playing = null; a.onended = a.onerror = null; };
a.onended = a.onerror = rel;
Promise.resolve().then(function () { return a.play(); }).catch(function () { rel(); setText('rows-said', 'This browser could not play the recording of ' + wd + '.'); say('Could not play ' + wd + '.'); });
}
function removeClip(wd) {
if (!mw || st.removing[wd]) return;
st.removing[wd] = true;
mw.put(wd, { clip: null }).then(function () {
var msg = 'The computer-voice recording of ' + wd + ' is removed.';
setText('rows-said', msg); say(msg); return redraw();
}, function (err) { setText('rows-said', (err && err.message) || 'The recording could not be removed.'); })
.then(function () { delete st.removing[wd]; var a = d.querySelector('[data-make="' + wd + '"]'); if (a) a.focus(); });
}
function syncBusy() { if (d.body) { if (st.making || st.sampling) sa(d.body, 'data-voice-busy', '1'); else d.body.removeAttribute('data-voice-busy'); } }
function cancelSample() { if (st.sampleStop) { try { st.sampleStop.abort(); } catch (_) {} st.sampleStop = null; } st.sampling = false; syncBusy(); }

function hearSample() {
if (!st.ready || st.making || st.sampling || !eng || d.body.getAttribute('data-making-meanings') === '1') return;
var voice = ($('f-voice') && $('f-voice').value) || 'af_heart', stop = mkCtrl();
st.sampling = true; st.sampleStop = stop; syncBusy();
setText('sample-said', 'Making a short sample...'); say('Making a short sample.'); draw();
Promise.resolve().then(function () { return eng.speak('The quick fox jumped over the brown log.', voice, { signal: stop.signal }); }).then(function (wav) {
if (st.sampleStop === stop) st.sampleStop = null;
st.sampling = false; syncBusy(); draw();
if (stop.signal.aborted) { setText('sample-said', 'Stopped.'); say('Stopped sample.'); return; }
stopClip();
var a = new w.Audio(eng.toDataUri(wav, 'audio/wav')); st.playing = a;
var rel = function () { if (st.playing === a) st.playing = null; a.onended = a.onerror = null; };
a.onended = a.onerror = rel;
setText('sample-said', 'Playing sample.'); say('Playing sample.');
return Promise.resolve().then(function () { return a.play(); }).catch(function () { rel(); setText('sample-said', 'This browser could not play the sample.'); });
}).catch(function (err) {
if (st.sampleStop === stop) st.sampleStop = null;
st.sampling = false; syncBusy(); draw();
setText('sample-said', stop.signal.aborted || (err && err.name === 'AbortError') ? 'Stopped.' : 'The voice could not make a sample just now.');
});
}

function progress(info) {
var pct = info && typeof info.pct === 'number' ? Math.max(0, Math.min(1, info.pct)) : 0, pW = Math.round(pct * 100);
var lbl = (info && info.stage ? String(info.stage).slice(0, 120) : 'Getting the voice') + (pct ? ': ' + pW + ' percent' : '');
show('voice-making', true);
var bar = $('voice-bar');
if (bar) { bar.value = pW; sa(bar, 'aria-valuetext', lbl); sa(bar, 'data-cvd-cue', 'voice-progress'); }
setText('voice-line', lbl);
}
function vKey() { var v = ($('f-voice') && $('f-voice').value) || 'af_heart_fast'; return /_fast$/i.test(v) ? v : 'en'; }
function getVoice() {
if (st.getting || st.ready) return;
var key = vKey(); st.getting = true;
setText('voice-problem', ''); setText('voice-said', 'Getting the voice. Keep this tab open.'); say('Getting the voice.');
progress({ stage: 'Starting', pct: 0 }); scrollSafe($('voice-making')); draw();
(eng ? eng.get(progress, key) : Promise.reject(new Error('The voice could not be started in this browser.')))
.then(function () {
st.getting = false; var ck = vKey();
st.ready = (ck === key) || !!(eng && typeof eng.isReady === 'function' && eng.isReady(ck));
show('voice-making', false);
var msg = st.ready ? 'The voice is ready. It stays in this browser, so next time it starts faster.' : 'Downloaded, but you switched to another voice. Press Get voice to load it.';
setText('voice-said', msg); say(msg); setText('make-said', ''); draw();
try { d.dispatchEvent(new w.CustomEvent('packets-voice-ready')); } catch (_) {}
var nx = $('make-all'); if (nx && !nx.disabled) nx.focus();
})
.catch(function (err) {
st.getting = false; show('voice-making', false); setText('voice-said', '');
var pMsg = ((err && err.message) || 'The voice could not be downloaded.') + ' Nothing was changed. You can try again.';
setText('voice-problem', pMsg); say(pMsg); scrollSafe($('voice-problem')); draw();
});
}

function makeOne(wd, sig) {
var voice = $('f-voice').value || 'af_heart';
if (sig && sig.aborted) return Promise.reject(abortErr());
return eng.speak(wd, voice, { word: true, signal: sig }).then(function (bytes) {
if (sig && sig.aborted) throw abortErr();
var ms = eng.wavMs(bytes);
var mp3P = typeof eng.getMp3 === 'function' ? eng.getMp3().catch(function () { return false; }) : Promise.resolve(false);
return mp3P.then(function (hasMp3) {
if (sig && sig.aborted) throw abortErr();
var mp3 = hasMp3 && typeof eng.wavToMp3 === 'function' ? eng.wavToMp3(bytes, 64) : null;
if (sig && sig.aborted) throw abortErr();
var out = mp3 || bytes, mime = mp3 ? 'audio/mpeg' : 'audio/wav';
if (out.length > CLIP_LIMIT) throw new Error('The recording of ' + wd + ' is too long to keep.');
return mw.put(wd, { clip: { dataUri: eng.toDataUri(out, mime), source: 'computer-voice', made: new Date().toISOString(), ms: ms } });
});
}, function (err) {
if (err && err.code === 'no_sound') throw new Error('The voice gave no sound for ' + wd + '.');
if (err && err.code === 'bad_sound') throw new Error('The voice gave a sound this page cannot keep for ' + wd + '.');
throw err;
});
}
function makeSome(words, again) {
if (st.making || st.sampling || !st.ready || !mw || d.body.getAttribute('data-making-meanings') === '1') return;
var list = words.filter(function (wd) { var c = clipOf(wd); return !c || (again && c.source === 'computer-voice'); });
if (!list.length) return;
var run = ++st.makeRun, stop = mkCtrl();
st.making = true; st.stop = stop; syncBusy();
setText('make-problem', ''); setText('rows-said', ''); draw();
var done = 0, failed = [], stopped = false;
var step = function (idx) {
if (run !== st.makeRun || stop.signal.aborted) { stopped = true; return Promise.resolve(); }
if (idx >= list.length) return Promise.resolve();
var wd = list[idx];
setText('make-said', 'Making ' + (idx + 1) + ' of ' + list.length + ': ' + wd + '.');
return Promise.resolve().then(function () { return makeOne(wd, stop.signal); }).then(function () {
done += 1; return run === st.makeRun ? redraw() : null;
}).catch(function (err) {
if (run !== st.makeRun || stop.signal.aborted || (err && err.name === 'AbortError')) { stopped = true; return; }
failed.push(wd + (err && err.code === 'storage_full' ? ' (this browser is out of room)' : ''));
}).then(function () { return (stopped || run !== st.makeRun) ? null : step(idx + 1); });
};
var fin = function (err) {
if (run !== st.makeRun) return;
st.making = false; if (st.stop === stop) st.stop = null; syncBusy();
return Promise.resolve().then(redraw).catch(function () {}).then(function () {
if (run !== st.makeRun) return;
var s = (stopped ? 'Stopped. ' : '') + count(done, 'recording') + ' made and kept in My words on this device.' + (done ? ' Press Play to hear each one.' : '');
setText('make-said', s); say(s);
if (failed.length) { setText('make-problem', 'Not made: ' + failed.join(', ') + '. You can press Make recording on a word to try it again.'); scrollSafe($('make-problem')); }
else if (err) setText('make-problem', 'Recording stopped unexpectedly. Try again.');
var f = list.length === 1 ? d.querySelector('[data-play="' + list[0] + '"]') : $('make-all');
if (f && !f.disabled) f.focus();
});
};
step(0).then(function () { return fin(null); }, function (err) { return fin(err); });
}

function start() {
if (st.started) return;
st.started = true;
ensureSr(); mountCvd(); bindRoving(d.querySelector('.ra-voice-row'), 'button');
var handed = /[#&]words=([^&]*)/.exec(w.location.hash || '');
if (handed) { try { $('f-words').value = decodeURIComponent(handed[1]).split(',').join('\n').slice(0, 2000); } catch (_) {} }
var timer = 0;
on(d, 'alloflow-meanings-state', draw);
on($('f-words'), 'input', function () {
if (st.making) { cancelMake(); setText('make-said', 'Stopped because the word list changed.'); }
setText('rows-said', ''); w.clearTimeout(timer);
timer = w.setTimeout(function () { readWords(); redraw(); }, 250);
});
on($('get-voice'), 'click', getVoice);
on($('f-voice'), 'change', function () { st.ready = !!(eng && eng.isReady && eng.isReady(vKey())); draw(); say('Selected voice ' + ($('f-voice').value || '') + '.'); });
on($('hear-sample'), 'click', hearSample);
on($('make-all'), 'click', function () { makeSome(needing(), false); });
on($('stop'), 'click', function () { if (st.stop) st.stop.abort(); });
on(d, 'keydown', function (ev) {
if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
if (ev.key === 'Escape') {
if (st.making && st.stop) { ev.preventDefault(); st.stop.abort(); say('Stopped recording.'); return; }
if (st.sampling && st.sampleStop) { ev.preventDefault(); cancelSample(); draw(); setText('sample-said', 'Stopped.'); say('Stopped sample.'); return; }
if (stopClip()) { ev.preventDefault(); setText('rows-said', 'Playback stopped.'); say('Playback stopped.'); return; }
var id = ($('voice-problem') && $('voice-problem').textContent) ? 'voice-problem' : (($('make-problem') && $('make-problem').textContent) ? 'make-problem' : '');
if (id) { ev.preventDefault(); setText(id, ''); say('Dismissed notice.'); }
return;
}
if ((ev.key === 'c' || ev.key === 'C') && !isEdit(ev.target)) { ev.preventDefault(); toggleCvd(); }
});
on(w, 'pagehide', function () { cancelMake(); cancelSample(); stopClip(); });
(mw && typeof mw.available === 'function' ? mw.available() : Promise.resolve(false))
.then(function (ok) { st.storage = !!ok; }, function () { st.storage = false; })
.then(function () { show('no-storage', !st.storage); readWords(); return redraw(); });
}

w.AlloPacketVoice = { readWords: readWords };
if (d.readyState === 'loading') on(d, 'DOMContentLoaded', start); else start();
})();
