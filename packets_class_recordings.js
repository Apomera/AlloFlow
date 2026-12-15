// Sentence audio is shared material. Nothing else from a Read-Along file
// (code names, destinations, questions or teacher settings) enters the class.
(function (root) {
  'use strict';
  const read = typeof module === 'object' && module.exports ? require('./packet_read_along_builder.js') : root.AlloPacketReadAlong;
  const own = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
  const maxFile = 12 * 1024 * 1024;
  // Leave room for the passage and the lesson envelope within the 8 MiB link limit.
  const maxAudio = 6 * 1024 * 1024;
  const wrongFile = 'Choose an HTML file saved by Read-Along with sentence recordings.';
  const tooLarge = 'This recording is too large for a class lesson. Use a shorter passage or make smaller recordings in Read-Along.';
  const wrongVoice = 'The recorded voice does not match the passage language. Check the language in Read-Along and make the recordings again.';
  function voiceFor(voice, lang) {
    if (typeof voice !== 'string' || !voice || voice.length > 60 ||
        !voice.split(/, */).every(tag => lang === 'en' ? /^[ab][fm]_[a-z]{2,16}$/.test(tag) : tag === 'piper_' + lang)) {
      throw Error(wrongVoice);
    }
    return voice;
  }
  function clean(data, languages) {
    if (!data || typeof data.text !== 'string' || !data.text.trim() || !own(languages, data.lang) ||
        typeof data.lang !== 'string' || data.text.length > read.MAX_CHARS || read.sentenceCount(data.text) > read.MAX_SENTENCES) {
      throw Error('Check the passage language and use up to 6,000 characters and 120 sentences.');
    }
    const clips = Object.create(null), clipSources = Object.create(null), timings = Object.create(null);
    let size = 0, computer = false;
    for (const row of read.splitPassage(data.text)) {
      const k = read.clipKey(row.text);
      if (own(clips, k) || !own(data.clips, k)) continue;
      const uri = data.clips[k];
      if (typeof uri !== 'string' || !uri || uri.length > read.MAX_CLIP_CHARS ||
          !/^data:audio\/(?:mpeg|mp3|wav);base64,[a-zA-Z0-9+/]+={0,2}$/.test(uri)) throw Error(wrongFile);
      size += uri.length;
      if (size > maxAudio) throw Error(tooLarge);
      clips[k] = uri;
      clipSources[k] = own(data.clipSources, k) && data.clipSources[k] === 'teacher' ? 'teacher' : 'computer';
      if (clipSources[k] === 'computer') computer = true;
      const times = own(data.timings, k) && data.timings[k];
      if (Array.isArray(times) && times.length && times.length <= 120 &&
          times.every((n, i) => Number.isInteger(n) && n >= 1 && n <= 1000 && (!i || n >= times[i - 1]))) timings[k] = times.slice();
    }
    if (!size) throw Error('There are no sentence recordings here. Make or record at least one sentence in Read-Along first.');
    return { text: data.text, lang: data.lang, clips, clipSources, timings, voice: computer ? voiceFor(data.voice, data.lang) : '' };
  }
  function fromFile(parts, languages) {
    const lesson = parts?.lesson, blocks = lesson?.blocks, items = blocks?.[0]?.items;
    if (!parts?.ok || !parts.manifest?.readAlong || lesson?.mode !== 'practice' || lesson.helpPlan?.mode === 'check' ||
        !Array.isArray(blocks) || blocks.length !== 1 || blocks[0]?.activity !== read.ACTIVITY ||
        !Array.isArray(items) || !items.length || items.length > read.MAX_SENTENCES ||
        items.some(item => !Array.isArray(item?.lines) || !item.lines.length) ||
        items.reduce((sum, item) => sum + item.lines.length, 0) > read.MAX_SENTENCES) throw Error(wrongFile);
    let back;
    try { back = read.readBack(parts); } catch (_) { throw Error(wrongFile); }
    if (!back.ok || (lesson.language && back.lang !== lesson.language)) throw Error(wrongFile);
    return clean(back, languages);
  }
  function match(source, text, lang) {
    if (!source || source.lang !== lang) return { count: 0, options: null };
    const rows = read.splitPassage(text);
    let count = 0, teachers = 0;
    for (const row of rows) {
      const k = read.clipKey(row.text);
      if (!own(source.clips, k)) continue;
      count++;
      if (source.clipSources[k] === 'teacher') teachers++;
    }
    const engine = lang === 'en' ? 'Kokoro' : 'Piper';
    const label = !count ? '' : teachers === count ? 'Teacher voice' : teachers ? 'Teacher voice and ' + engine : engine;
    // The builder looks up sentence keys itself. It never copies unused clips.
    const options = count ? { clips: source.clips, clipSources: source.clipSources,
      timings: source.timings, voice: source.voice } : null;
    return { options, label, count, total: rows.length };
  }
  // Link recipients rebuild the same intro, audio credits and manifest as a file.
  // Count actual playable lines, including repeated sentences, rather than clip IDs.
  function forPlayer(lesson) {
    const items = lesson.blocks[0].items;
    const info = lesson.classReading;
    delete lesson.classReading;
    const lines = items.flatMap(item => item.lines || []);
    const recorded = lines.filter(line => line.audio && own(lesson.audio, line.audio));
    const ids = new Set(Array.isArray(info?.teacherClips) ? info.teacherClips : []);
    const teacherClips = [...new Set(recorded.filter(line => ids.has(line.audio)).map(line => line.audio))];
    const teacherRecorded = recorded.filter(line => ids.has(line.audio)).length;
    const computerRecorded = recorded.length - teacherRecorded;
    const voice = computerRecorded ? voiceFor(info?.voice, lesson.language) : '';
    const split = lines.filter(line => typeof line.syl === 'string' && line.syl).length;
    const syllables = split ? { sentences: split,
      source: lesson.language === 'es' ? 'Spanish orthographic syllable rules (on-device)' : '' } : null;
    return { lesson, deviceVoice: true, sentences: lines.length, pages: items.length, recorded: recorded.length,
      missing: lines.length - recorded.length, teacherClips, teacherRecorded, computerRecorded, voice, syllables,
      fluencyPath: items.some(item => item && item.fluencyPath === true) };
  }
  const api = { maxFile, tooLarge, clean, fromFile, match, forPlayer };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AlloPacketClassRecordings = api;
})(typeof window === 'undefined' ? globalThis : window);
