import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';

// A new JSDOM instance has a new browser profile. Every script is read locally and
// evaluated in the order in the actual teacher page. No fetch can leave the test.
async function fresh(name, setup, beforeEditor) {
  const errors = [];
  const virtualConsole = new VirtualConsole().on('jsdomError', (e) => {
    if (!/Not implemented: (?:HTMLCanvasElement|HTMLMediaElement|navigation)/i.test(e.message)) errors.push(e);
  });
  const dom = new JSDOM(readFileSync('packets-' + name + '.html', 'utf8'), {
    runScripts: 'outside-only', url: 'https://offline.test/packets-' + name + '.html', virtualConsole,
  });
  const w = dom.window;
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.confirm = () => true;
  w.scrollTo = w.HTMLElement.prototype.scrollIntoView = () => {};
  w.HTMLMediaElement.prototype.pause = w.HTMLMediaElement.prototype.load = () => {};
  w.URL.createObjectURL = () => 'blob:offline';
  w.URL.revokeObjectURL = () => {};
  w.fetch = async () => { throw new Error('Offline'); };
  if (setup) setup(w);
  const $ = (id) => w.document.getElementById(id);
  function input(id, value, event) {
    const node = $(id);
    if (typeof value === 'boolean') node.checked = value;
    else node.value = value;
    node.dispatchEvent(new w.Event(event || (node.options || node.type === 'checkbox' ? 'change' : 'input'), { bubbles: true }));
  }
  try {
    for (const script of w.document.querySelectorAll('script[src]')) {
      const src = script.getAttribute('src').split('?')[0];
      if (beforeEditor && src === 'packets-' + name + '.js') beforeEditor(w);
      w.eval(readFileSync(src, 'utf8') + '\n//# sourceURL=' + src);
    }
    await new Promise((resolve) => w.setTimeout(resolve, 0));
    const api = w.AlloPacketTeacherDrafts?.active;
    expect(errors).toEqual([]);
    expect(api?.editor).toBe(name);
    return {
      w, $, input, api,
      button: (label) => [...$('teacher-draft').querySelectorAll('button')].find((b) => b.textContent === label),
      status: () => $('teacher-draft').querySelector('.teacher-draft-status').textContent,
      saved: () => w.localStorage.getItem(api.storageKey),
      close() { w.close(); expect(errors).toEqual([]); },
    };
  } catch (err) {
    w.close();
    throw err;
  }
}

const editorExamples = [
  ['grammar', 'f-custom-gram', 'A small dog | unfinished'],
  ['morphology', 'f-custom-words', 'pre + view\nre +'],
  ['stem-lab', 'f-dat-csv', 'Time,Height\n1,2.7\n2,'],
  ['choice', 'f-tw-prompt', 'Compare the last two'],
  ['life-skills', 'f-items', 'Wait | First I need to'],
  ['manipulatives', 'f-items', '2 | 3 | next'],
  ['sel', 'f-ft-first', 'Put away the'],
  ['maze', 'f-passage', 'Tides rose and fell. Clouds'],
  ['check', 'f-problems', '6 + 3\n4 +'],
  ['math-practice', 'f-facts', '7+3, 8+'],
  ['compile', 'f-json', '{\'blocks\':[{\'items\':[{\'prompt\':\'Unfinished'],
  ['quiz-export', 'qe-items', 'Half of ten | 3 | *'],
  ['drive', 'form-items', 'Finish | A | B | *'],
  ['lesson-block', 'lb-steps', '5 | Say the word | phonics | Begin\n3 |'],
  ['week-planner', 'wk-rows', 'Period A | 20 min | PRIVATE-LIST | sun | phonics\nGroup |', 'Period A | 20 min || sun | phonics\nGroup |'],
  ['story-trail', 'st-custom-question', 'Which landmark did'],
  ['sound-check', 'sc-start', '4'],
  ['cat', 'cat-start', '4'],
  ['literacy-cbm', 'f-lit-page-size', 'a4'],
  ['math-routines', 'mr-mix-round', 'B'],
  ['reading-plan', 'rp-band', 'hs'],
  ['symbol-runner', 'sr-custom', 'red, blue'],
  ['area-model-teach', 'am-problems', 'Incomplete | step'],
  ['balance-teach', 'bs-equations', 'Incomplete | step'],
  ['chain-teach', 'wc-words', 'Incomplete | step'],
  ['fluency-teach', 'ft-passage', 'Incomplete | step'],
  ['fraction-teach', 'fr-pairs', 'Incomplete | step'],
  ['math-teach', 'mt-facts', 'Incomplete | step'],
  ['morphology-teach', 'mt-words', 'Incomplete | step'],
  ['number-line-teach', 'nl-problems', 'Incomplete | step'],
  ['place-value-teach', 'pv-problems', 'Incomplete | step'],
  ['sentence-teach', 'se-stems', 'Incomplete | step'],
  ['spelling-teach', 'st-words', 'Incomplete | step'],
  ['time-teach', 'tm-problems', 'Incomplete | step'],
  ['vocab-teach', 'vt-words', 'Incomplete | step'],
  ['word-problem-teach', 'wp-problems', 'Incomplete | step'],
];

function holds(value, text) {
  return text === value || !!(value && typeof value === 'object' && Object.values(value).some((v) => holds(v, text)));
}

describe('Draft files on a second computer, offline', () => {
  it.each(editorExamples)('%s restores the editable setup and omits private controls', async (name, id, value, expected = value) => {
    const one = await fresh(name);
    let file;
    try {
      for (const field of ['f-teacher-code', 'f-qr-key', 'f-batch-names', 'f-check-code', 'f-code', 'f-draft-writing',
        'sc-batch-names', 'cat-batch-names', 'sr-teacher-code', 'sr-learners', 'st-learner', 'f-lit-learner',
        'qe-qr-pass', 'qe-roster-codes', 'form-qr-pass', 'form-roster-codes', 'drive-token', 'mr-group-codes',
        'lb-learners', 'wk-add-codes', 'mt-learner', 'mt-learners', 'rp-group', 'rp-codes']) {
        if (one.$(field)) one.$(field).value = 'PRIVATE-TEST';
      }
      one.input(id, value);
      if (name === 'story-trail') {
        one.input('st-custom-text', 'A story that is not yet complete.');
        one.input('st-adv-question', 'Where will you');
      }
      file = one.api.prepare();
      expect(file.text).not.toMatch(/PRIVATE-/);
      expect(holds(JSON.parse(file.text), expected)).toBe(true);
    } finally { one.close(); }
    const other = await fresh(name);
    try {
      expect(other.api.open(file.text)).toBe(true);
      expect(holds(JSON.parse(other.api.prepare().text), expected)).toBe(true);
      if (name === 'story-trail') expect(other.$('st-adv-question').value).toBe('Where will you');
      if (name === 'week-planner') expect(other.$('wk-rows').value).toBe(expected);
      expect(other.w.localStorage.getItem(other.api.storageKey) || '').not.toContain('PRIVATE-');
    } finally { other.close(); }
  });
});

describe('Editable private teacher drafts', () => {
  it('keeps the last working save after a refused write, exports current unfinished work and retries', async () => {
    const p = await fresh('comprehension');
    const passage = 'One morning the tide turned.\n\nRain was coming.';
    p.input('f-custom-text', passage);
    p.input('f-custom-items', 'MC | Cause | Why did');
    p.input('f-teacher-code', 'PRIVATE-CODE');
    p.input('f-batch-names', 'FICTIONAL-K9');
    expect(p.saved()).not.toContain(passage.slice(0, 15));
    expect(p.status()).toMatch(/Partly saved/);
    p.$('teacher-draft').querySelector('input[type=checkbox]').click();
    const original = p.saved();
    expect(JSON.parse(original).lesson.customText).toEqual(passage);
    const storage = vi.spyOn(p.w.Storage.prototype, 'setItem').mockImplementation(() => {
      throw new p.w.DOMException('Full', 'QuotaExceededError');
    });
    const latest = 'MC | Cause | Why did the boat';
    p.input('f-custom-items', latest);
    expect(p.saved()).toEqual(original);
    expect(p.status()).toMatch(/Unsaved.*Last browser save/);
    expect(p.$('f-custom-items').value).toEqual(latest);
    const recovered = await fresh('comprehension', (w) => w.localStorage.setItem(p.api.storageKey, original));
    expect(recovered.$('f-custom-items').value).toEqual('MC | Cause | Why did');
    recovered.close();
    const file = p.api.prepare();
    expect(file.text).not.toMatch(/PRIVATE-CODE|FICTIONAL-K9/);
    p.w.URL.createObjectURL = () => { throw new Error('Blocked'); };
    p.button('Save Complete Draft').click();
    p.button('Download draft').click();
    expect(p.status()).toMatch(/Unsaved/);
    expect(p.$('teacher-draft').textContent).toMatch(/download could not start/);
    storage.mockRestore();
    p.button('Retry').click();
    expect(JSON.parse(p.saved()).lesson.customItemsText).toEqual(latest);
    p.close();
    const other = await fresh('comprehension', (w) => Object.defineProperty(w, 'localStorage', {
      get() { throw new w.DOMException('Blocked', 'SecurityError'); },
    }));
    other.api.open(file.text);
    expect(other.$('f-custom-text').value).toEqual(passage);
    expect(other.$('f-custom-items').value).toEqual(latest);
    other.input('f-custom-items', '');
    other.$('next-1').click();
    expect(other.$('step-1-problem').textContent).toMatch(/valid custom question/);
    expect(other.status()).toMatch(/Unsaved/);
    other.close();
  });

  it('refuses damaged, wrong-editor or future files before touching any controls', async () => {
    const p = await fresh('comprehension');
    p.input('f-custom-text', 'Keep the first copy.');
    const { text } = p.api.prepare();
    p.input('f-custom-text', 'Keep my current edit.');
    for (const bad of [text.slice(0, -1), text.replace('first', 'worst'), text.replace('comprehension', 'grammar'),
      text.replace('"version":1', '"version":2'), text.replace('"clips":[]', '"__proto__":{"private":true}')]) {
      expect(() => p.api.open(bad)).toThrow();
      expect(p.$('f-custom-text').value).toBe('Keep my current edit.');
    }
    p.close();
  });
});

const picture = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mN8+A8AAgMBgDF5nGIAAAAASUVORK5CYII=';
const clip = 'data:audio/wav;base64,UklGRjAwMDBXQVZFQUJDRA==';
const wait = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('Optional attachments and unfinished edits', () => {
  it('preserves six AAC pictures and three voices on their own buttons without copying unused media', async () => {
    const p = await fresh('aac');
    const board = p.w.AlloPacketAacMaker.getState();
    const folder = board.folders[0];
    for (let i = 0; i < 6; i++) {
      const t = folder.tiles[i];
      t.label = 'Label ' + i;
      t.imageId = 'pic' + i;
      board.images[t.imageId] = picture;
      if (i < 3) {
        t.audioId = 'sound' + i;
        board.audio[t.audioId] = clip;
      }
    }
    board.images.unused = 'PRIVATE-NOT-ON-BOARD';
    expect(p.api.saveLocal()).toBe(true);
    const saved = p.saved();
    expect(p.status()).toMatch(/Partly saved/);
    expect(saved).not.toMatch(/data:(image|audio)|PRIVATE/);
    const file = p.api.prepare();
    expect(JSON.parse(file.text).attachments).toHaveLength(9);
    expect(file.missing).toHaveLength(0);
    expect(file.text).not.toMatch(/PRIVATE/);
    p.button('Save Complete Draft').click();
    expect(p.$('teacher-draft-review').textContent).toMatch(/9\)/);
    p.button('Leave out all').click();
    expect(p.$('teacher-draft-review').textContent).toMatch(/Partial copy/);
    const small = p.api.prepare([]);
    expect(small.missing).toHaveLength(9);
    expect(small.size).toBeLessThan(file.size);
    p.close();
    const other = await fresh('aac');
    try {
      other.api.open(small.text);
      expect(other.$('tile-list').textContent).toMatch(/missing picture/i);
      expect(other.api.prepare().missing).toEqual(small.missing);
      other.api.open(file.text);
      const copy = other.w.AlloPacketAacMaker.getState();
      copy.folders[0].tiles.slice(0, 6).forEach((tile, i) => {
        expect(tile.label).toBe('Label ' + i);
        expect(copy.images[tile.imageId]).toBe(picture);
        if (i < 3) expect(copy.audio[tile.audioId]).toBe(clip);
      });
    } finally { other.close(); }
  });

  it('holds imported Playlist activities until review, without a silent starter fallback', async () => {
    const p = await fresh('playlist');
    const list = p.w.AlloPlaylistPrint.getState();
    const item = { id: 'a', prompt: '1 + 2' };
    list.stages[1] = { source: 'imported', activity: 'math_computation', label: 'My check', importedPacket: true,
      blocks: [{ activity: 'math_computation', items: [item] }] };
    const full = p.api.prepare(), partial = p.api.prepare([]);
    p.api.saveLocal();
    expect(p.saved()).not.toContain('1 + 2');
    item.prompt = '<script>window.ran = true</script>';
    expect(() => p.api.prepare()).toThrow();
    expect(p.w.ran).toBeUndefined();
    p.close();
    const other = await fresh('playlist');
    try {
      const stage = () => other.w.AlloPlaylistPrint.getState().stages[1];
      other.api.open(partial.text);
      expect(stage().label).toBe('My check');
      expect(stage().heldImport).toBe(true);
      expect(stage().items).toBeUndefined();
      expect(other.$('step-2').textContent).toMatch(/Missing activity/);
      other.api.open(full.text);
      expect(stage().heldImport).toBe(true);
      other.$('next-2').click();
      expect(other.$('step-2-problem').textContent).toMatch(/review/i);
      other.$('step-2').querySelector('.stage-review button').click();
      expect(stage().items[0].prompt).toBe('1 + 2');
      expect(stage().heldImport).toBeUndefined();
    } finally { other.close(); }
  });

  it('leaves the Read Along passage and recordings in the tab until requested', async () => {
    const p = await fresh('read-along');
    const passage = 'The rain made the grass green. It made the flower grow.';
    p.input('f-text', passage);
    p.input('chk-prompt', 'Why did');
    p.input('sup-text', 'My note');
    const key = p.w.AlloPacketReadAlong.clipKey('The rain made the grass green.');
    const s = p.w.AlloPacketReadAlongPage.state;
    s.clips[key] = { uri: clip, ms: 1212, source: 'teacher' };
    s.clips.other = { uri: 'PRIVATE-NOT-IN-PASSAGE' };
    s.customSupports = [{ id: 'sup1', line: 0, text: 'An unfinished note', imgUri: picture }];
    expect(p.api.saveLocal()).toBe(false);
    expect(p.saved()).toBeNull();
    const file = p.api.prepare(), small = p.api.prepare([]);
    expect(file.text).not.toMatch(/PRIVATE/);
    expect(small.missing).toHaveLength(2);
    p.close();
    const other = await fresh('read-along');
    try {
      other.api.open(small.text);
      expect(other.api.prepare().missing).toEqual(small.missing);
      other.api.open(file.text);
      const copy = other.w.AlloPacketReadAlongPage.state;
      expect(copy.clips[key].uri).toBe(clip);
      expect(copy.customSupports[0].imgUri).toBe(picture);
      expect(other.$('f-text').value).toBe(passage);
      expect(other.$('chk-prompt').value).toBe('Why did');
      expect(other.$('sup-text').value).toBe('My note');
      expect(other.saved()).toBeNull();
    } finally { other.close(); }
  });

  it('keeps Class rosters, unused clips, inactive tools and private links out of reusable materials', async () => {
    let readings;
    const p = await fresh('class', null, (w) => {
      const original = w.AlloPacketClassReading.mount;
      w.AlloPacketClassReading = { ...w.AlloPacketClassReading, mount(options) { readings = original(options); return readings; } };
    });
    p.$('sample').click();
    p.$('next').click();
    p.input('today', 'read_along');
    p.input('passage', 'My shared passage.');
    p.input('facts', 'PRIVATE-UNSELECTED');
    p.$('endpoint').value = 'PRIVATE-LINK';
    const key = p.w.AlloPacketReadAlong.clipKey('My shared passage.');
    readings.restore('My shared passage.', 'en', { text: 'My shared passage.', lang: 'en', voice: '',
      clips: { [key]: clip, unused: 'PRIVATE-UNUSED' }, clipSources: { [key]: 'teacher' }, timings: {} });
    const file = p.api.prepare(), partial = p.api.prepare([]);
    expect(file.text).toContain(clip);
    expect(file.text).not.toMatch(/PRIVATE|roster|students|endpoint/i);
    for (const code of p.w.AlloPacketClassActiveCodes()) expect(file.text).not.toContain(code);
    expect(p.saved()).toBeNull();
    p.close();
    const other = await fresh('class');
    try {
      other.$('sample').click();
      other.$('next').click();
      const codes = other.w.AlloPacketClassActiveCodes();
      other.api.open(partial.text);
      expect(other.status()).toMatch(/partial draft/i);
      expect(other.api.prepare().missing).toEqual(partial.missing);
      other.api.open(file.text);
      expect(other.$('passage').value).toBe('My shared passage.');
      expect(other.api.prepare().text).toContain(clip);
      expect(other.w.AlloPacketClassActiveCodes()).toEqual(codes);
    } finally { other.close(); }
  });

  it('keeps Vocabulary pending edits and only the words chosen from the library', async () => {
    const p = await fresh('vocab');
    p.w.AlloPacketMyWords.getManyMedia = async () => ({
      sun: { picture: { dataUri: picture }, clip: { dataUri: clip } },
      unused: { picture: { dataUri: 'PRIVATE' } },
    });
    p.w.AlloPacketMyWords.getMeaningClips = async () => ({});
    p.input('f-words', 'sun, star, moon, planet');
    p.input('f-code', 'PRIVATE');
    await p.api.prepareReady();
    p.$('next-1').click();
    p.input('edit-sun-def-0-0', 'Half filled');
    p.input('edit-star-def-0-0', 'Another half');
    const file = await p.api.prepareReady();
    expect(file.text).not.toMatch(/PRIVATE/);
    expect(file.text).toContain(picture);
    expect(file.text).toContain(clip);
    const auto = p.saved();
    expect(auto).not.toContain(clip);
    expect(auto).not.toContain(picture);
    p.close();
    const other = await fresh('vocab');
    try {
      other.api.open(file.text);
      other.$('next-1').click();
      expect(other.$('edit-sun-def-0-0').value).toBe('Half filled');
      expect(other.$('edit-star-def-0-0').value).toBe('Another half');
      const copy = await other.api.prepareReady();
      expect(copy.text).toContain(picture);
      expect(copy.text).toContain(clip);
    } finally { other.close(); }
  });

  it('carries selected Phonics media and exact typed text without a batch list', async () => {
    const p = await fresh('make');
    p.w.AlloPacketMyWords.getMany = async () => ({
      sun: { picture: { dataUri: picture }, clip: { dataUri: clip } },
      unused: { picture: { dataUri: 'PRIVATE' } },
    });
    p.w.document.querySelector('input[name=mode][value=own]').click();
    p.input('f-own', 'sun, star, moon, planet');
    p.input('f-batch-names', 'PRIVATE');
    const file = await p.api.prepareReady();
    expect(file.text).not.toContain('PRIVATE');
    expect(file.text).toContain(clip);
    expect(file.text).toContain(picture);
    p.close();
    const other = await fresh('make');
    try {
      const previous = other.saved();
      other.api.open(file.text);
      expect(other.$('f-own').value).toBe('sun, star, moon, planet');
      expect(other.saved()).toEqual(previous);
      expect(other.api.prepare().text).toContain(picture);
    } finally { other.close(); }
  });

  it('reopens Word Cards including a picture and typed empty lines', async () => {
    const p = await fresh('present-export');
    const controller = p.w.AlloPacketsPresentExport.getController();
    controller.setPack({ title: 'Cards', words: [{ word: 'sun', image: picture, definition: 'A star' }, { word: 'day' }] });
    const area = p.w.document.querySelector('.awp-grid .awp-fields textarea');
    area.value = 'sun\n\nday';
    const file = p.api.prepare(), small = p.api.prepare([]);
    expect(file.text).toContain(picture);
    p.close();
    const other = await fresh('present-export');
    try {
      other.api.open(small.text);
      expect(other.api.prepare().missing).toHaveLength(1);
      other.api.open(file.text);
      expect(other.w.document.querySelector('.awp-grid .awp-fields textarea').value).toBe('sun\n\nday');
      const card = other.w.AlloPacketsPresentExport.getController().getPack().items[0];
      expect(card.picture.src).toBe(picture);
      expect(card.definition).toBe('A star');
    } finally { other.close(); }
  });

  it('carries only selected Symbol Runner cues and restores the cue after an omitted copy', async () => {
    const p = await fresh('symbol-runner');
    p.input('sr-custom', 'red, blue');
    p.input('sr-teacher-code', 'PRIVATE');
    p.input('sr-learners', 'PRIVATE');
    const cues = p.w.AlloPacketsSymbolRunner.getPictures();
    cues.red = { src: picture, alt: 'red', credit: 'test', set: 'custom' };
    cues.unused = { src: 'PRIVATE' };
    const file = await p.api.prepareReady(), blank = p.api.prepare([]);
    expect(file.text).not.toContain('PRIVATE');
    expect(JSON.parse(file.text).attachments).toHaveLength(1);
    p.close();
    const other = await fresh('symbol-runner');
    try {
      other.api.open(blank.text);
      expect(other.api.prepare().missing).toHaveLength(1);
      other.api.open(file.text);
      expect(other.w.AlloPacketsSymbolRunner.getPictures().red.src).toBe(picture);
    } finally { other.close(); }
  });

  it('retains a local CAT pool, blocks a check when prompts are missing, and accepts the full copy', async () => {
    const p = await fresh('cat');
    const source = JSON.stringify({ format: 'alloflow-cat-pool/1', poolId: 'trial', label: 'Fictional set',
      items: Array.from({ length: 16 }, (_, i) => ({ id: 'trial-' + i, word: 'cat', tier: 1 + i % 8, b: 0,
        choices: ['cat', 'cot', 'hat', 'mat'], audio: clip })) });
    const fileInput = p.$('cat-local-pool-file');
    Object.defineProperty(fileInput, 'files', { value: [{ name: 'trial.json', size: source.length, text: async () => source }] });
    fileInput.dispatchEvent(new p.w.Event('change'));
    await wait();
    const file = p.api.prepare(), small = p.api.prepare([]);
    expect(JSON.parse(file.text).attachments).toHaveLength(16);
    p.close();
    const other = await fresh('cat');
    try {
      other.api.open(small.text);
      expect(other.$('cat-begin').disabled).toBe(true);
      expect(other.api.prepare().missing).toHaveLength(16);
      other.api.open(file.text);
      expect(other.$('cat-begin').disabled).toBe(false);
    } finally { other.close(); }
  });

  it('carries only the selected Story Trail handoff cues, independent of the student game', async () => {
    const p = await fresh('story-trail', null, (w) => {
      w.history.replaceState(null, '', '#import-draft');
      w.AlloPacketHandoff = { ...w.AlloPacketHandoff, takeDraft: async () => ({
        kind: 'story_trail', subject: 'phonics', words: ['sun', 'moon', 'star'],
        pictures: { sun: picture, unused: 'PRIVATE' }, audioClips: { sun: clip },
      }) };
    });
    const file = p.api.prepare(), small = p.api.prepare([]);
    expect(file.text).not.toContain('PRIVATE');
    expect(file.text).toContain(picture);
    expect(file.text).toContain(clip);
    p.close();
    const other = await fresh('story-trail');
    try {
      other.api.open(small.text);
      expect(other.api.prepare().missing).toHaveLength(2);
      other.api.open(file.text);
      expect(other.api.prepare().text).toContain(clip);
    } finally { other.close(); }
  });

  it('restores Comprehension audio offline with named missing sentence positions', async () => {
    const p = await fresh('comprehension', (w) => {
      w.fetch = async (url) => {
        const path = String(url);
        if (path.includes('packets_comp_audio_shards/index.json')) {
          const id = JSON.parse(w.AlloPacketTeacherDrafts.active.prepare().text).lesson.passageId;
          return { ok: true, json: async () => ({ passages: { [id]: { file: 'test.json' } } }) };
        }
        if (path.includes('packets_comp_audio_shards/test.json')) return { ok: true, json: async () => ({ clips: { s_0_0: clip, s_0_1: clip } }) };
        throw new Error('Offline');
      };
    });
    await wait();
    const file = p.api.prepare(), partial = p.api.prepare([true, false]);
    expect(file.text).toContain(clip);
    expect(partial.missing).toHaveLength(1);
    p.close();
    const other = await fresh('comprehension');
    try {
      other.api.open(partial.text);
      expect(other.api.prepare().missing).toEqual(partial.missing);
      other.api.open(file.text);
      expect(other.api.prepare().missing).toHaveLength(0);
      expect(other.api.prepare().text).toContain(clip);
    } finally { other.close(); }
  });
});

describe('Draft recovery messages and boundaries', () => {
  it('never silently replaces a conflicting browser copy or a damaged record', async () => {
    const p = await fresh('compile');
    p.input('f-json', '{"blocks":[{');
    const first = p.saved();
    expect(first).toBeTruthy();
    p.input('f-json', 'x'.repeat(210000));
    expect(p.saved()).toBe(first);
    expect(p.status()).toContain('Unsaved');
    expect(p.api.prepare().size).toBeGreaterThan(210000);
    p.input('f-json', '{"learner":"PRIVATE"');
    expect(() => p.api.prepare()).toThrow(/private/);
    expect(p.saved()).toBe(first);
    p.w.localStorage.setItem(p.api.storageKey, 'unreadable');
    p.input('f-json', 'in progress');
    expect(p.status()).toMatch(/Another tab/);
    expect(p.saved()).toBe('unreadable');
    const key = p.api.storageKey;
    p.close();
    const other = await fresh('compile', (w) => w.localStorage.setItem(key, 'unreadable'));
    try {
      expect(other.status()).toContain('Unsaved');
      other.input('f-json', 'more in progress');
      expect(other.api.saveLocal()).toBe(false);
      expect(other.saved()).toBe('unreadable');
      expect(other.api.prepare().text).toContain('more in progress');
    } finally { other.close(); }
  });

  it('requires the actual requested bytes to verify a download and protects the working copy on cancellation', async () => {
    const p = await fresh('grammar');
    const data = [];
    p.w.AlloPacketStudioHelpers = { ...p.w.AlloPacketStudioHelpers,
      downloadBlob: (_doc, _root, name, body) => { data.push({ name, body }); return true; } };
    try {
      p.input('f-custom-gram', 'We goes | go | Why');
      p.button('Save Complete Draft').click();
      p.button('Download draft').click();
      expect(data).toHaveLength(1);
      expect(p.$('teacher-draft').textContent).toMatch(/Download requested/);
      const file = p.$('teacher-draft').querySelector('input[type=file]');
      async function choose(label, body) {
        p.button(label).click();
        Object.defineProperty(file, 'files', { configurable: true, value: [{ size: body.length, text: async () => body }] });
        file.dispatchEvent(new p.w.Event('change'));
        await wait();
      }
      p.input('f-custom-gram', 'My newer edit');
      await choose('Verify downloaded copy', p.api.prepare().text);
      expect(p.$('teacher-draft').textContent).toMatch(/does not match/);
      await choose('Verify downloaded copy', data[0].body);
      expect(p.$('teacher-draft').textContent).toMatch(/Verified the file/);
      p.w.confirm = () => false;
      await choose('Open draft', data[0].body);
      expect(p.$('f-custom-gram').value).toBe('My newer edit');
    } finally { p.close(); }
  });
});
