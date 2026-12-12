// The class maker never needs a voice model or microphone permission.
(function (w) {
  'use strict';
  function mount({ $, say, show, task, problem, refresh, canAttach, languages, changed }) {
    const audio = w.AlloPacketClassRecordings;
    const text = $('passage'), language = $('lang');
    let recording, serial = 0, pending;
    function stopWaiting() {
      if (pending) pending.close();
      pending = null;
    }
    function update() {
      const lang = language.value;
      const part = audio.match(recording, text.value, lang);
      const local = 'Uses a matching device voice when available.';
      const warning = recording && (recording.lang !== lang ? 'Recording paused for this language.' :
        !part.count ? 'No sentences match the recording.' : '');
      say('recording-status', part.count ?
        part.label + ' · ' + part.count + ' of ' + part.total + ' recorded.' +
          (part.count < part.total ? ' Other sentences need a matching device voice.' : '') :
        warning ? warning + ' ' + local : local);
      $('recording-status').classList.toggle('brief', !!recording && part.count !== part.total);
      say('recording-label', recording ? 'Change or remove recording' : 'Add a recording (optional)');
      show('recording-remove', !!recording);
      const name = languages[lang];
      const model = lang === 'en' ? 'Kokoro' : /^(es|fr|de|ar|pt|sw|zh|vi)$/.test(lang) ? 'Piper' : '';
      say('recording-help', (model ? 'Use ' + model + ' for ' + name + ' or record your own voice.' :
        'Record your own voice for ' + name + '.') + ' Read-Along opens in a new tab.');
      say('recording-tip', '');
    }
    function restore(value, lang, source) {
      stopWaiting();
      text.value = value;
      language.value = lang;
      recording = source;
      serial++;
      update();
      $('recording').open = false;
    }
    function attach(source) {
      restore(source.text,source.lang,source);
      problem('');
      refresh();
      changed();
      $('recording-label').focus();
    }
    function clear() {
      stopWaiting();
      recording = null;
      serial++;
      $('recording').open = false;
      update();
    }
    $('recording-remove').onclick = () => {
      clear();
      changed();
      $('recording-label').focus();
    };
    // Give just this maker tab a one-use route back. No class data or passage
    // in the URL, no shared draft key and no stored recording.
    $('recording-make').onclick = () => {
      problem('');
      if (!text.value.trim()) {
        say('recording-tip', 'Enter the passage above first.');
        text.focus();
        return;
      }
      try { w.AlloPacketClassBuild.inspect('passage', text.value); }
      catch (e) { problem(e.message); return; }
      const original = { text: text.value, lang: language.value };
      const fallback = 'In Read-Along, save the HTML file. Then choose Use a saved Read-Along here.';
      let channel, tab;
      try {
        const token = Array.from(w.crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, '0')).join('');
        if (w.BroadcastChannel && w.location.origin !== 'null') channel = new w.BroadcastChannel('packets-reading-' + token);
        tab = w.open('', '_blank');
        if (!tab) throw Error();
        tab.opener = null;
        tab.sessionStorage.setItem('packets-class-passage/1', JSON.stringify({ ...original, at: Date.now(), token: channel ? token : '' }));
        tab.location.replace('packets-read-along.html#class-passage');
      } catch (_) {
        if (channel) channel.close();
        if (tab) tab.close();
        problem('Allow a new tab to open Read-Along, or use a saved Read-Along file.');
        return;
      }
      stopWaiting();
      pending = channel;
      say('recording-tip', channel ? 'Choose Use in class after recording. Keep this class tab open.' : fallback);
      if (!channel) return;
      channel.onmessage = event => {
        if (channel !== pending || event.data?.kind !== 'recording') return;
        if (!canAttach() || original.text !== text.value || original.lang !== language.value) {
          channel.postMessage({ error: 'Your class lesson changed. Save an HTML copy, then choose Use a saved Read-Along in the class tab.' });
          return;
        }
        let source;
        try { source = audio.clean(event.data, languages); }
        catch (e) { channel.postMessage({ error: e.message }); return; }
        // Only close the recording tab after the class has installed the audio.
        pending = null;
        try { attach(source); channel.postMessage({ received: true }); }
        catch (_) { channel.postMessage({ error: 'Save an HTML copy and open it in the class tab.' }); }
        finally { channel.close(); }
      };
    };
    $('recording-open').onclick = () => $('recording-file').click();
    $('recording-file').onchange = () => {
      const file = $('recording-file').files[0];
      $('recording-file').value = '';
      if (!file) return;
      task(async () => {
        if (file.size > audio.maxFile) throw Error(audio.tooLarge);
        say('notice', 'Checking the passage and recordings…');
        const verify = await verifier();
        const source = audio.fromFile(verify.readParts(await file.arrayBuffer()), languages);
        await checkAudio(source);
        if ((text.value.trim() && (text.value.trim() !== source.text.trim() || language.value !== source.lang) || recording) &&
            !w.confirm('Use the passage and recordings from this file instead? This changes only the reading material.')) return;
        attach(source);
        w.setTimeout(() => $('recording-label').focus(), 0);
      });
    };
    // A valid file can still contain a truncated clip. Decode one unique
    // sentence at a time, without playing it or requesting microphone access.
    async function checkAudio(source) {
      const Offline = w.OfflineAudioContext || w.webkitOfflineAudioContext;
      if (!Offline) return;
      const decoder = new Offline(1,1,22050);
      const seen = new Set(), read = w.AlloPacketReadAlong;
      const rows = read.splitPassage(source.text);
      for (const [i,row] of rows.entries()) {
        const uri = source.clips[read.clipKey(row.text)];
        if (!uri || seen.has(uri)) continue;
        seen.add(uri);
        if (rows.length > 6) say('notice','Checking audio for sentence ' + (i+1) + ' of ' + rows.length + '…');
        try {
          const bytes = w.atob(uri.slice(uri.indexOf(',')+1));
          const wav = await decoder.decodeAudioData(Uint8Array.from(bytes, ch => ch.charCodeAt(0)).buffer);
          if (!wav.length || !wav.duration) throw Error();
        } catch (_) {
          throw Error('The recording for sentence ' + (i+1) + ' could not play here. Make that recording again in Read-Along or choose another copy.');
        }
      }
    }
    // Only a saved file needs the HTML data reader. Never run the imported file.
    function verifier() {
      if (w.AlloPacketVerify) return Promise.resolve(w.AlloPacketVerify);
      return new Promise((resolve, reject) => {
        const script = w.document.createElement('script');
        script.src = 'packets_verify_core.js';
        script.onerror = () => { script.remove(); reject(Error('The file reader could not open. Check the connection and try again.')); };
        script.onload = () => w.AlloPacketVerify ? resolve(w.AlloPacketVerify) : script.onerror();
        w.document.head.appendChild(script);
      });
    }
    text.addEventListener('input', update);
    language.addEventListener('change', update);
    w.addEventListener('pagehide', stopWaiting);
    update();
    return { clear, update, restore, checkAudio, get recording() { return recording; }, get serial() { return serial; } };
  }
  w.AlloPacketClassReading = { mount };
})(window);
