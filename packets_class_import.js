// Local class and results files. Only the explicitly chosen class file supplies settings.
(function (root) {
  'use strict';
  const MiB = 1024 * 1024;
  const drafts = typeof module === 'object' && module.exports ? require('./packets_class_draft.js') : root.AlloPacketClassDraft;
  const example = value => /(?:^|[\\/])(?:sample|demo)(?:[.\s_-]|$)/i.test(String(value || ''));
  const marked = value => value && (value.sample === true || value.demo === true || value.isSample === true || value.isDemo === true);
  const excluded = row => !row || marked(row) || row.integrity === 'changed' ||
    [row.sessionId, row.packetId, row.title, row.sourceFile].some(example);

  async function load(file, zip) {
    if (zip && typeof file.arrayBuffer === 'function') return file.arrayBuffer();
    if (!zip && typeof file.text === 'function') return file.text();
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(fr.result);
      fr.onerror = fr.onabort = () => reject(new Error('Unreadable file'));
      if (zip) fr.readAsArrayBuffer(file);
      else fr.readAsText(file);
    });
  }

  async function readFiles(files, reader) {
    const sessions = [];
    const count = files ? files.length : 0;
    if (!reader || typeof reader.read !== 'function') return { sessions, skipped: count };
    const maxBytes = Math.min(reader.MAX_BYTES || 2 * MiB, 2 * MiB);
    const maxFiles = Math.min(reader.MAX_FILES || 100, 100);
    const maxSessions = Math.min(reader.MAX_SESSIONS || 400, 400);
    const top = Math.min(count, maxFiles);
    let skipped = count - top, slots = maxFiles, itemRoom = 12000;
    let inputRoom = 24 * MiB, textRoom = 24 * MiB;

    async function add(text, name, lastModified) {
      if (slots <= 0 || sessions.length >= maxSessions || !itemRoom) { skipped++; return; }
      slots--;
      try {
        if (typeof text !== 'string' || !text || text.length > maxBytes || example(name)) { skipped++; return; }
        const bytes = new TextEncoder().encode(text).length;
        if (bytes > maxBytes || bytes > textRoom) { skipped++; return; }
        textRoom -= bytes;
        let bundleSize = 0;
        // read() deliberately drops example flags. Check those before normalization.
        if (/^\s*\{/.test(text)) {
          const data = JSON.parse(text.trimStart(), (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
          const raw = data.kind === 'alloflow-take-home-submission' ? data.takeHomeResult : data;
          if (marked(data) || excluded(raw) || (raw.items && raw.items.length > reader.MAX_ITEMS)) { skipped++; return; }
          if (data.kind === reader.BUNDLE_KIND && Array.isArray(data.sessions)) {
            bundleSize = data.sessions.length;
            // Bound compact bundles before the reader expands items and computes summaries.
            const rows = [];
            let room = itemRoom;
            for (const row of data.sessions.slice(0, reader.MAX_SESSIONS)) {
              if (rows.length >= maxSessions - sessions.length) break;
              if (excluded(row) || typeof row !== 'object' || !row.sessionId) continue;
              const size = Array.isArray(row.items) ? row.items.length : 0;
              if (size > reader.MAX_ITEMS || size > room) continue;
              // The bundle omits the original rows needed to verify the checksum.
              delete row.integrity;
              rows.push(row);
              room -= size;
            }
            text = JSON.stringify({ kind: data.kind, version: data.version, sessions: rows });
          }
        }
        const result = await reader.read(text, { name, lastModified });
        const rows = result && result.ok && (result.bundle || result).sessions;
        if (!Array.isArray(rows) || !rows.length) { skipped += bundleSize || 1; return; }
        skipped += Math.max(0, bundleSize - rows.length);
        for (const s of rows) {
          if (excluded(s) || sessions.length >= maxSessions || s.items.length > itemRoom) { skipped++; continue; }
          if (result.bundle) s.integrity = 'unchecked';
          sessions.push(s);
          itemRoom -= s.items.length;
        }
      } catch (_) { skipped++; }
    }

    for (let i = 0; i < top; i++) {
      try {
        const file = files[i];
        const zip = /\.zip$/i.test(file.name) || /^application\/(?:x-zip-compressed|zip)$/i.test(file.type);
        if (slots <= 0 || sessions.length >= maxSessions || !itemRoom || !textRoom || example(file.name) ||
            !Number.isSafeInteger(file.size) || file.size <= 0 || file.size > inputRoom ||
            (!zip && (!/\.(?:json|csv)$/i.test(file.name) || file.size > maxBytes))) { skipped++; continue; }
        inputRoom -= file.size;
        const input = await load(file, zip);
        if (!zip) { await add(input, file.name, file.lastModified); continue; }
        if (!input || input.byteLength !== file.size) { skipped++; continue; }
        const archive = await reader.unpackZip(input, { maxFiles: slots, maxBytes: Math.min(maxBytes, textRoom) });
        const omitted = archive.skipped.length + archive.leftOut;
        if (!archive.ok || !archive.entries.length) { skipped += omitted || 1; continue; }
        skipped += omitted;
        for (const entry of archive.entries) await add(entry.text, entry.name, file.lastModified);
      } catch (_) { skipped++; }
    }
    return { sessions, skipped };
  }

  async function openDraft(file) {
    if (!file || !/\.json$/i.test(file.name) || !Number.isSafeInteger(file.size) || file.size < 1)
      throw Error('Choose a lesson draft ending in .json.');
    if (file.size > drafts.maxBytes) throw Error('This lesson draft is too large. Choose a saved draft up to 8 MB.');
    return drafts.decode(await load(file,false));
  }

  // Classify the whole selection before changing any page state. Tracking files are
  // teacher bookmarks only. They supply neither a mailbox address nor credentials.
  async function openSelection(files, kit, reader, opts) {
    if (files.length > 101) throw Error('Open one class and up to 100 other files at once.');
    const unlockVault = opts && typeof opts.unlockVault === 'function' ? opts.unlockVault : null;
    let group = null, checklist = null, mailboxHash = '', assignments = 0;
    const lessons = new Map(), results = [];
    const alone = () => {
      if (files.length !== 1) throw Error('Open a lesson draft on its own. To check returns, open your class with its results instead.');
    };
    for (const file of files) {
      const isText = /\.txt$/i.test(file.name);
      // Recorded drafts can be larger than a roster. Recognize the format at the
      // start of our own files without parsing whole batches of large results.
      if (drafts && /\.json$/i.test(file.name) && file.size > 65536 && typeof file.slice === 'function' &&
          (await load(file.slice(0,512),false)).includes(drafts.kind)) {
        alone();
        return {draft:await openDraft(file)};
      }
      if (!isText && (!/\.json$/i.test(file.name) || file.size > 131072)) {
        results.push(file);
        continue;
      }
      if (isText && file.size > 65536) throw Error('Choose a smaller class file with up to 40 code names.');
      let raw = await load(file, false);
      let data;
      if (!isText || /^\s*\{/.test(raw)) {
        try { data = JSON.parse(raw.trimStart(), (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v); }
        catch (_) {
          if (isText) throw Error('Check the class file and open it again.');
          results.push(file);
          continue;
        }
      }
      if (data?.kind === 'packets-rti-locked/1') {
        if (!unlockVault) throw Error('This class file is locked with a passphrase. Open it on Make for my class to unlock it.');
        const unlocked = await unlockVault(data, file.name);
        if (!unlocked || typeof unlocked !== 'object') throw Error('Unlock canceled.');
        data = unlocked;
        raw = JSON.stringify(unlocked);
      }
      if (drafts && data?.kind === drafts.kind) {
        alone();
        return {draft:drafts.clean(data)};
      }
      if (data?.kind === 'alloflow-packets-changes')
        throw Error('Open the changes file in the AlloFlow roster. Here, choose your saved Packets class.');
      if (data?.kind === 'alloflow-packets-assignment') {
        const assignment = kit.track(data);
        if (mailboxHash && mailboxHash !== assignment.mailboxHash)
          throw Error('Choose tracking files from the same Class Mailbox.');
        mailboxHash = assignment.mailboxHash;
        let added = false;
        for (const row of assignment.rows) {
          const known = lessons.get(row.packId);
          if (known && JSON.stringify(known) !== JSON.stringify(row))
            throw Error('Two tracking files disagree about a lesson. Use the original files.');
          if (!known) { lessons.set(row.packId, row); added = true; }
        }
        if (added) assignments++;
      } else if (data?.kind === kit.kind || isText) {
        if (group) throw Error('Choose just one class file with its matching work.');
        group = kit.parse(raw);
        if (data?.fileReturns !== undefined) checklist = kit.checklist(group, data.fileReturns);
      } else results.push(file);
    }
    if (lessons.size > 300) throw Error('Choose fewer tracking files. Check up to 300 student lessons at a time.');
    if (!group && (results.length || assignments !== 1))
      throw Error('Select your class settings file together with the results or tracking files.');
    const rows = [...lessons.values()];
    if (group && rows.some(row => !group.students.some(s => s.code === row.code)))
      throw Error('Some tracked code names are missing from this class. Choose matching files.');
    const work = results.length ? await readFiles(results, reader) : { sessions: [], skipped: 0 };
    if (results.length && !work.sessions.length)
      throw Error('No usable results were found. Choose original results or a class results ZIP with your class file.');
    if (work.sessions.length && !work.sessions.some(row => group.students.some(s =>
      s.code.toLowerCase() === String(row.learner || '').trim().normalize('NFC').toLowerCase())))
      throw Error('None of these results match the class. Check the code names and choose the files again.');
    return { group, work, checklist, tracking: assignments ? {kind: 'alloflow-packets-assignment', version: 1, mailboxHash, rows, assignments} : null };
  }

  const api = { readFiles, openSelection, openDraft };
  if (root) root.AlloPacketClassImport = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof window === 'object' ? window : globalThis);
