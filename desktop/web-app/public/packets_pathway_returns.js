// Shared by the two Guided Pathways. A return covers a contiguous range of
// work. Only a confirmed handoff or a started download closes that range.
(function (root) {
  'use strict';

  var MAX_ROWS = 600; // Add up results accepts at most 600 items per session.
  // Lite stores a JSON file inside another JSON object. Measure its escaped
  // UTF-8 bytes and leave room for the envelope and the pathway summary.
  var LITE_BYTES = 60 * 1024;

  function escapedSize(result) {
    var text = JSON.stringify(JSON.stringify(result));
    if (typeof TextEncoder === 'function') return new TextEncoder().encode(text).length;
    return encodeURIComponent(text).replace(/%[a-fA-F0-9]{2}/g, '.').length;
  }

  function boundary(rows, count) {
    // Keep a correction with its original problem if it fits in this file.
    var next = rows[count];
    if (!next || !next.firstSeq) return count;
    var end = count;
    while (end > 0 && rows[end - 1].firstSeq === next.firstSeq) end--;
    return end || count;
  }

  function build(profile, win, options, render) {
    var p = profile || {};
    var last = p.returnSequence || 0;
    var held = win.closed || win.pending;
    var cap = held ? win.through : last;
    function included(row) {
      return row && (row.seq == null ? !win.after : row.seq > win.after && row.seq <= cap);
    }
    var attempts = (p.attemptHistory || []).filter(included);
    var oral = (p.oralChecks || []).filter(included);
    var writing = (p.cerWrites || []).filter(included);
    var rows = oral.length || writing.length ? attempts.concat(oral, writing).sort(function (a, b) { return a.seq - b.seq; }) : attempts;
    var count = held ? rows.length : boundary(rows, Math.min(rows.length, MAX_ROWS));
    var lite = options && options.mode === 'lite';
    var current = Math.max(win.activeBase, Number(p.activeSeconds) || 0);
    for (;;) {
      var tail = rows[count - 1];
      var split = count < rows.length;
      var through = split ? tail.seq : cap;
      // Older backpacks have a session total but no per-answer clock.
      // Carry unallocated time to the last part instead of estimating it.
      var seconds = held ? win.seconds : split
        ? Math.min(current, Math.max(win.activeBase, Number(tail.activeSecondsAt) || 0)) : current;
      var finished = held ? win.finished : split ? tail.timestamp || tail.at || tail.recordedAt : '';
      var batch = {
        through: through, activeMs: count ? Math.max(0, seconds - win.activeBase) * 1000 : 0,
        finished: finished, first: rows[0],
        history: split ? attempts.filter(function (r) { return r.seq <= through; }) : attempts,
        oral: split ? oral.filter(function (r) { return r.seq <= through; }) : oral,
        writing: split ? writing.filter(function (r) { return r.seq <= through; }) : writing
      };
      var result = render(batch);
      if (through < last) result.moreToReturn = true;
      if (held || !lite || count < 2) return result;
      var bytes = escapedSize(result);
      if (bytes <= LITE_BYTES) return result;
      count = boundary(rows, Math.max(1, Math.floor(count * LITE_BYTES / bytes * 0.96)));
    }
  }

  function hold(profile, result) {
    var win = profile && profile.resultWindow;
    if (!win || win.closed || !result || result.sessionId !== win.id ||
        !Array.isArray(result.items) || !result.items.length ||
        !Number.isSafeInteger(result.returnSequence) || result.returnSequence <= win.after ||
        result.returnSequence > profile.returnSequence ||
        !Number.isFinite(result.activeMs) || result.activeMs < 0) return false;
    if (win.pending) return win.through === result.returnSequence;
    // Save the boundary only. Never put a connection, room key or token in a backpack.
    win.pending = true;
    win.through = result.returnSequence;
    win.seconds = win.activeBase + result.activeMs / 1000;
    win.finished = result.finishedLocal;
    return true;
  }

  function markReturned(profile, result) {
    if (!hold(profile, result)) return false;
    var win = profile.resultWindow;
    delete win.pending;
    win.closed = true;
    return true;
  }

  function sortOralChecks(list) {
    if (!Array.isArray(list) || list.length < 2) return;
    list.sort(function (a, b) {
      var sa = a && Number.isSafeInteger(a.seq) ? a.seq : null;
      var sb = b && Number.isSafeInteger(b.seq) ? b.seq : null;
      if (sa !== null && sb !== null && sa !== sb) return sa - sb;
      var ta = a ? Date.parse(a.recordedAt || a.timestamp || a.at || '') : NaN;
      var tb = b ? Date.parse(b.recordedAt || b.timestamp || b.at || '') : NaN;
      if (Number.isFinite(ta) && Number.isFinite(tb) && ta !== tb) return ta - tb;
      return String((a && (a.recordedAt || a.timestamp || a.at)) || '')
        .localeCompare(String((b && (b.recordedAt || b.timestamp || b.at)) || ''));
    });
  }

  function restore(profile, data, pattern) {
    var win = data.resultWindow;
    var seq = data.returnSequence;
    var seen = new Set();
    // Older quick writes had no receipt number. Keep existing receipt
    // boundaries intact and add the imported work to the next return.
    var writing = profile.cerWrites || [];
    var earlier = writing.filter(function (w) { return !w.seq; });
    var all = (profile.attemptHistory || []).concat(profile.oralChecks || [],
      writing.filter(function (w) { return !!w.seq; }));
    var valid = win && typeof win.id === 'string' && pattern.test(win.id) &&
      Number.isSafeInteger(seq) && seq >= 0 && seq < Number.MAX_SAFE_INTEGER &&
      Number.isSafeInteger(win.after) && win.after >= 0 && win.after <= seq &&
      Number.isFinite(win.activeBase) && win.activeBase >= 0 &&
      (!(win.closed || win.pending) || (Number.isSafeInteger(win.through) &&
        win.through > win.after && win.through <= seq && Number.isFinite(win.seconds) &&
        win.seconds >= win.activeBase)) && all.every(function (entry) {
          if (!Number.isSafeInteger(entry.seq) || entry.seq < 1 || entry.seq > seq || seen.has(entry.seq)) return false;
          seen.add(entry.seq);
          return true;
        });
    if (valid) {
      profile.resultWindow = win;
      profile.returnSequence = seq;
      earlier.forEach(function (w) { w.seq = ++profile.returnSequence; });
      profile.attemptHistory.sort(function (a, b) { return a.seq - b.seq; });
      sortOralChecks(profile.oralChecks);
      return true;
    }
    // Older files have no sequence numbers. Keep every valid response.
    sortOralChecks(profile.oralChecks);
    all = (profile.attemptHistory || []).concat(profile.oralChecks || [],
      writing.filter(function (w) { return !!w.seq; }));
    all.concat(earlier).forEach(function (row) { row.seq = ++profile.returnSequence; });
    return false;
  }

  // One deliberate turn-in can require several receipts. Stop at the first
  // unconfirmed part, a learner switch, or an answer made during the send.
  async function deliver(profile, delivery, first, actions) {
    var result = first;
    var receipt;
    var parts = 0;
    var end = profile.returnSequence;
    if (!delivery.pending && !profile.resultWindow.pending) delivery.until = end;
    for (;;) {
      // Detach live progress (e.g. math strand totals) before the first send of each part.
      if (result !== delivery.pending) delivery.pending = JSON.parse(JSON.stringify(result));
      result = delivery.pending;
      if (hold(profile, result)) actions.persist();
      if (parts || result.moreToReturn) actions.progress(parts + 1);
      receipt = await actions.send(result);
      var advanced = markReturned(profile, result);
      parts++;
      if (!actions.current()) break;
      actions.persist();
      if (!advanced || !result.moreToReturn || profile.returnSequence !== end ||
          delivery.until !== end || result.returnSequence >= end) break;
      var next = actions.next();
      if (!next.items.length || next.returnSequence <= result.returnSequence) break;
      result = next;
    }
    delete delivery.until;
    return { result: result, receipt: receipt, parts: parts };
  }

  // Identical rosters can belong to different classrooms. A new mailbox link
  // gets an opaque history entry. A reload after URL cleanup keeps that entry.
  function stationEntry(newLink) {
    if (newLink) {
      var id = root.crypto && typeof root.crypto.randomUUID === 'function'
        ? root.crypto.randomUUID() : Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
      return { stationId: id };
    }
    var entry = root.history && root.history.state;
    return entry && typeof entry.stationId === 'string' && /^[a-z0-9-]{6,60}$/i.test(entry.stationId)
      ? { stationId: entry.stationId } : null;
  }

  // Next Student applies to this history entry, including reloads. Keep the
  // saved learner available on a normal visit without storing a code here.
  function setFreshStart(on) {
    try {
      var entry = root.history.state || {};
      if ((entry.pathwayFresh === true) === on) return true;
      var next = Object.assign({}, entry);
      if (on) next.pathwayFresh = true;
      else delete next.pathwayFresh;
      root.history.replaceState(next, '');
      return true;
    } catch (_) { return false; }
  }

  // Only the primary backpack has a separate opt-in flag. If either write
  // fails, leave the previous copy and its opt-in state alone.
  function saveDeviceBackpack(storage, slot, text, flag) {
    var previous = flag && storage.getItem(flag);
    var mark = flag && previous !== '1';
    if (mark) storage.setItem(flag, '1');
    try {
      storage.setItem(slot, text);
    } catch (err) {
      if (mark) {
        if (previous == null) storage.removeItem(flag);
        else storage.setItem(flag, previous);
      }
      throw err;
    }
    if (flag) setFreshStart(false);
  }

  var api = { build: build, hold: hold, markReturned: markReturned, restore: restore,
    deliver: deliver, stationEntry: stationEntry, saveDeviceBackpack: saveDeviceBackpack, setFreshStart: setFreshStart };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloPathwayReturns = api;
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
