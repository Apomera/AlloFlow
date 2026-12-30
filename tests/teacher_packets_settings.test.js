import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const packets = require(resolve('packets_class.js'));
const { act } = React;
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
let api, root, container, current, editRoster;

beforeAll(() => {
  globalThis.React = window.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('teacher_module.js');
  api = window.AlloModules.RosterIdentityInternals;
});

afterEach(async () => {
  if (root) await act(async () => root.unmount());
  root = null;
  container?.remove();
  delete window.__alloStudentView;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const roster = () => ({
  classId: 'CLS-fake', className: 'Private class',
  groups: { teal: { name: 'Private group', profile: { readingLevel: 'Teacher note' } } },
  students: { 'Blue Fox': 'teal', 'Gray Owl': 'teal', 'Sun Bird': '' },
  learnerIds: { 'Blue Fox': 'LRN-1', 'Gray Owl': 'LRN-2', 'Sun Bird': 'LRN-3' },
  learnerPreferences: { 'LRN-1': { readingTheme: 'blue', favoriteReadingThemes: ['warm'] } }
});

async function mount(value, props = {}) {
  container = document.createElement('div');
  document.body.appendChild(container);
  function Host() {
    const [state, setState] = React.useState(() => api.ensureRosterIdentity(value));
    current = state;
    editRoster = setState;
    return React.createElement(window.AlloModules.RosterKeyPanel, {
      isOpen: true, onClose() {}, rosterKey: state, setRosterKey: setState, t: key => key, ...props
    });
  }
  root = createRoot(container);
  await act(async () => root.render(React.createElement(Host)));
}

const find = selector => container.querySelector(selector);
const select = name => find('select[name="packet-' + name + '"]');
const choose = (name, value) => act(async () => {
  const control = select(name);
  control.value = value;
  expect(control.value).toBe(value);
  control.dispatchEvent(new Event('change', { bubbles: true }));
});

function watchDownloads() {
  const downloads = [];
  let blob;
  vi.stubGlobal('URL', class extends globalThis.URL {
    static createObjectURL(value) { blob = value; return 'blob:test'; }
    static revokeObjectURL() {}
  });
  vi.stubGlobal('Blob', class { constructor(parts) { this.body = parts.join(''); } });
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () {
    downloads.push({ name: this.download, body: blob.body });
  });
  return downloads;
}

describe('learning settings in the actual Teacher roster', () => {
  it('uses class, group and learner choices in order, with explicit off, English and reset', async () => {
    await mount(roster());
    const downloads = watchDownloads();
    for (const name of ['language', 'focus', 'difficulty']) {
      expect([...select(name).options].slice(1).map(option => option.value)).toEqual(Object.keys(packets[name]));
    }
    await choose('language', 'es');
    await choose('count', '7');
    await choose('target', 'group:teal');
    await choose('focus', 'blending');
    await choose('largeText', 'true');
    await choose('difficulty', 'easy');
    await act(async () => find('[aria-controls="roster-group-teal"]').click());
    await act(async () => find('[aria-label="Learning settings for Blue Fox"]').click());
    expect(find('[data-packets-class-list]').open).toBe(true);
    expect(document.activeElement).toBe(select('target'));
    expect(select('target').value).toBe('student:Blue Fox');
    expect(select('focus').selectedOptions[0].textContent).toContain('Blend sounds');
    await choose('focus', 'rhyming');
    await choose('language', 'en');
    await choose('largeText', 'false');
    await choose('count', '3');
    await choose('count', '');
    expect(current.learnerPreferences).toEqual(roster().learnerPreferences);
    expect(current.groups).toEqual(roster().groups);
    expect(current.packetSettings.learners).toEqual({ 'LRN-1': { focus: 'rhyming', language: 'en', largeText: false } });
    const save = find('[data-packets-save-settings]');
    await act(async () => save.click());
    expect(downloads[0].name).toBe('Packets-class-settings.json');
    const parsed = JSON.parse(downloads[0].body);
    expect(packets.parse(downloads[0].body)).toEqual(parsed);
    expect(packets.plan(parsed)[0]).toMatchObject({
      profile: { focus: 'rhyming', difficulty: 'easy', count: 7, language: 'en', largeText: false }, codes: ['Blue Fox']
    });
    expect(parsed).toEqual({
      kind: 'alloflow-packets-class', version: 1, defaults: { language: 'es', count: 7 },
      students: [
        { code: 'Blue Fox', profile: { focus: 'rhyming', difficulty: 'easy', largeText: false, language: 'en' } },
        { code: 'Gray Owl', profile: { focus: 'blending', difficulty: 'easy', largeText: true } },
        { code: 'Sun Bird', profile: {} }
      ]
    });
    find('[name=packetGroup]').value = '1';
    await act(async () => save.click());
    expect(JSON.parse(downloads[1].body).students).toEqual(parsed.students.slice(0, 2));
    await act(async () => find('[data-packets-class-list] button[type=submit]').click());
    expect(downloads[2]).toEqual({ name: 'Packets-class-list.txt', body: 'Blue Fox\r\nGray Owl\r\n' });
    await act(async () => find('[aria-label="Learning settings for Sun Bird"]').click());
    expect(select('target').value).toBe('student:Sun Bird');
    expect(select('language').selectedOptions[0].textContent).toContain('Spanish');
  });

  it('keeps settings through app startup, reading preference changes and a teacher backup', async () => {
    const values = {
      defaults: { spacing: true }, groups: { teal: { count: 8 } },
      learners: { 'LRN-1': { language: 'ar', readingGuide: true } }
    };
    const app = readFileSync('AlloFlowANTI.txt', 'utf8');
    const normalizeHost = new Function(app.slice(indexOfOrThrow(app, 'const generateUUID ='), indexOfOrThrow(app, 'const alloStableAssignmentId =')) +
      '\nreturn alloNormalizeRosterIdentity;')();
    const initial = normalizeHost(JSON.parse(JSON.stringify({ ...roster(), packetSettings: values })));
    expect(initial.packetSettings).toEqual(values);
    await mount(initial);
    const downloads = watchDownloads();
    await act(async () => [...container.querySelectorAll('button')].find(button => button.textContent.includes('roster.export')).click());
    const file = JSON.parse(downloads[0].body);
    expect(api.normalizeRosterImport(file).packetSettings).toEqual(values);
    expect(api.planRosterUpdate(current, file).canApply).toBe(true);
    expect(api.buildStoreRosterManifest(current)).not.toHaveProperty('packetSettings');
    expect(normalizeHost({ ...current, learnerPreferences: {} }).packetSettings).toEqual(values);
  });

  it('allowlists every profile, follows IDs across codenames and prunes removed members', () => {
    const safe = api.normalizeRosterImport({
      ...roster(), packetSettings: {
        defaults: { language: 'toString', focus: 'bad', difficulty: '__proto__', count: 0, readingGuide: 'true', notes: 'private' },
        groups: { teal: { spacing: true, location: 'private' }, unknown: { language: 'es' } },
        learners: { 'LRN-1': { contrast: false, count: 41, language: 'fr' }, departed: { count: 5 }, 'Gray Owl': { largeText: true } }
      }
    });
    expect(safe.packetSettings).toEqual({
      defaults: {}, groups: { teal: { spacing: true } }, learners: { 'LRN-1': { contrast: false, language: 'fr' } }
    });
    expect(api.ensureRosterIdentity(safe)).toBe(safe);
    const moved = api.ensureRosterIdentity({ ...safe, students: { Leaf: '' }, learnerIds: { Leaf: 'LRN-1' } });
    expect(moved.packetSettings.learners).toEqual(safe.packetSettings.learners);
    const cleared = api.ensureRosterIdentity({ ...api.removeGroupReferences(moved, 'teal'), students: {} });
    expect(cleared).not.toHaveProperty('packetSettings');
  });

  it.each([{ isParentMode: true }, { isIndependentMode: true }, { preview: true }])('omits settings outside teacher view %j', async props => {
    window.__alloStudentView = !!props.preview;
    await mount(roster(), props);
    expect(find('[data-packets-class-list]')).toBeNull();
    expect(find('[data-packets-review]')).toBeNull();
    expect(find('[aria-label="Learning settings for Sun Bird"]')).toBeNull();
  });
});

const change = (code, before = {}, after = {}) => ({
  code, before: { focus: 'isolation', difficulty: 'medium', ...before },
  after: { focus: 'isolation', difficulty: 'stretch', ...after }
});
const changesFile = changes => ({ kind: 'alloflow-packets-changes', version: 1, changes });
const review = () => find('[data-packets-review]');
const checks = () => [...review().querySelectorAll('input[type=checkbox]')];
const apply = () => find('[data-packets-apply]');
const click = element => act(async () => element.click());
const readChanges = (file, size) => act(async () => {
  const input = review().querySelector('input[type=file]');
  const text = typeof file === 'string' ? file : JSON.stringify(file);
  Object.defineProperty(input, 'files', { value: [{ text, size: size ?? text.length }], configurable: true });
  input.dispatchEvent(new Event('change', { bubbles: true }));
});

describe('reviewing practice changes returned from Packets', () => {
  async function open(value = roster()) {
    await mount(value);
    vi.stubGlobal('FileReader', class { readAsText(file) { this.onload({ target: { result: file.text } }); } });
  }

  it('updates only selected fields and students while preserving inherited choices and reading supports', async () => {
    const settings = {
      defaults: { language: 'es', count: 8, readingGuide: true, difficulty: 'easy' },
      groups: { teal: { focus: 'blending', difficulty: 'medium', spacing: true } },
      learners: { 'LRN-1': { largeText: true, spacing: false }, 'LRN-3': { language: 'en', contrast: true, difficulty: 'all' } }
    };
    await open({ ...roster(), packetSettings: settings });
    const initial = JSON.stringify(current);
    await readChanges(changesFile([
      change('Blue Fox', { focus: 'blending' }, { focus: 'blending' }),
      change('Gray Owl', { focus: 'blending' }, { focus: 'rhyming' }),
      change('Sun Bird', { difficulty: 'all' }, { focus: 'segmentation', difficulty: 'guided' })
    ]));
    expect(review().textContent).toContain('3 ready');
    expect(review().textContent).toContain('Standard → Stretch');
    expect(review().textContent).toContain('Full challenge → Guided');
    expect(apply().disabled).toBe(true);
    await click(checks()[0]); // Select all, then omit one learner.
    await click(checks()[2]);
    expect(review().textContent).toContain('2 selected');
    expect(JSON.stringify(current)).toBe(initial);
    await click(apply());
    expect(review().textContent).toContain('2 of 2');
    expect(current.packetSettings).toEqual({ ...settings, learners: {
      'LRN-1': { largeText: true, spacing: false, difficulty: 'stretch' },
      'LRN-3': { language: 'en', contrast: true, difficulty: 'guided', focus: 'segmentation' }
    } });
    expect({ ...current, packetSettings: settings }).toEqual({ ...JSON.parse(initial), packetSettings: settings });
    const downloads = watchDownloads();
    await click(find('[data-packets-save-settings]'));
    const updated = packets.parse(downloads[0].body);
    expect(packets.plan(updated).map(item => item.profile.difficulty)).toEqual(['stretch', 'medium', 'guided']);
    expect(downloads[0].body).not.toContain('before');
    expect(downloads[0].body).not.toContain('LRN-');
  });

  it('never applies stale, duplicate, fuzzy, missing or already satisfied changes', async () => {
    await open({ ...roster(), packetSettings: { defaults: { difficulty: 'easy' }, groups: { teal: { focus: 'rhyming' } } } });
    const before = current;
    await readChanges(changesFile([
      change('Blue Fox'), change('Gray Owl'), change('Gray-Owl'), change('sun bird', { difficulty: 'easy' }), change('Unknown')
    ]));
    expect(review().textContent).toContain('0 ready · 5 skipped');
    expect(review().textContent).toContain('Duplicate code in the file');
    expect(review().textContent).toContain('No unique code match');
    expect(review().textContent).toContain('Current settings differ');
    expect(checks().every(box => box.disabled)).toBe(true);
    await readChanges(changesFile([change('Sun Bird', {}, { difficulty: 'easy' })]));
    expect(review().textContent).toContain('Already set');
    expect(apply().disabled).toBe(true);
    expect(current).toBe(before);
  });

  it('handles conflicts per learner on apply, including an ID change queued during the click', async () => {
    await open();
    await readChanges(changesFile(['Blue Fox', 'Gray Owl', 'Sun Bird'].map(code => change(code))));
    await click(checks()[0]);
    await choose('target', 'student:Gray Owl');
    await choose('difficulty', 'easy');
    expect(review().textContent).toContain('2 ready · 1 skipped');
    await act(async () => {
      editRoster(state => ({ ...state, learnerIds: { ...state.learnerIds, 'Blue Fox': 'LRN-new' } }));
      apply().click();
    });
    expect(current.packetSettings.learners).toEqual({
      'LRN-2': { difficulty: 'easy' }, 'LRN-3': { difficulty: 'stretch' }
    });
  });

  it('rejects malformed, oversized or extra data and lets a teacher cancel a valid file', async () => {
    await open();
    const before = current, item = change('Blue Fox');
    for (const file of [
      '{', changesFile([]), changesFile(Array(41).fill(item)), { ...changesFile([item]), version: 2 },
      { ...changesFile([item]), score: 24 }, changesFile([{ ...item, learnerId: 'LRN-1' }]),
      changesFile([change('Blue Fox', { difficulty: 'unknown' })]),
      changesFile([change('Blue Fox', {}, { focus: '__proto__' })]),
      changesFile([change('Blue Fox', {}, { largeText: true })])
    ]) {
      await readChanges(file);
      expect(apply()).toBeNull();
      expect(review().textContent).toContain('No settings changed');
    }
    await readChanges(changesFile([item]), 65537);
    expect(apply()).toBeNull();
    await readChanges(changesFile([item]));
    await click(checks()[0]);
    await click([...review().querySelectorAll('button')].find(button => button.textContent === 'Cancel'));
    expect(apply()).toBeNull();
    expect(current).toBe(before);
  });
});
