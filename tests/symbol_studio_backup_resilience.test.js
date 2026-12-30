import fs from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const source = fs.readFileSync(path.join(process.cwd(), 'symbol_studio_module.js'), 'utf8');
function section(start, end) {
  const first = source.indexOf(start);
  const last = source.indexOf(end, first + start.length);
  if (first < 0 || last < 0) throw new Error(`Missing source markers: ${start} / ${end}`);
  return source.slice(first, last);
}
function helpers(storage = localStorage, ask = async () => true) {
  // Starts at _symIsSharedStudent so store/load get the real _symStorage they read through.
  const storageHelpers = section('  function _symIsSharedStudent() {', '  // Additive Symbol Bank contract.');
  if (!storageHelpers.includes('  function _symStorage() {') || !storageHelpers.includes('  function store(key, val)')) throw new Error('Missing source markers: _symStorage / store');
  const bankHelpers = section('  function normalizeSymbolLabel(value)', '  function portablePackImage(value)');
  const creditHelpers = section('  function pictureKey(image)', '  // Whose credit a cell') +
    section('  function packAttributionForShare(attribution)', '  function packWordForShare(word,');
  const backupHelpers = section('  // Backups keep profile ownership explicit.', '  // ── Storage helpers');
  const profileHelpers = section('  function loadProfiles()', '  // ── JSON helper');
  return new Function('localStorage', 'crypto', 'askSymbolStudioConfirmation', `
    var __alloT = (key, text) => text;
    ${section('  function normalizeBoardAccess(value)', '  function loadBoardAccess(owner)')}
    var STORAGE_GALLERY = 'alloSymbolGallery', STORAGE_BOARDS = 'alloSymbolBoards', STORAGE_SCHEDULES = 'alloSchedules';
    var STORAGE_PROFILES = 'alloStudentProfiles', STORAGE_ACTIVE_PROFILE = 'alloActiveProfileId', STORAGE_AVATAR = 'alloStudentAvatar';
    var STORAGE_BOOKS = 'alloActivitySets', STORAGE_USAGE = 'alloAACUsage', STORAGE_FAMILIARITY = 'alloSymbolFamiliarity';
    var STORAGE_BANK_SCHEMA = 'alloSymbolBankSchemaVersion', STORAGE_PACK_SCHEMA = 'alloVisualPackSchemaVersion';
    var SYMBOL_BANK_SCHEMA_VERSION = 1, VISUAL_PACK_SCHEMA_VERSION = 1, MAX_PROFILES = 8;
    var CN_ADJ = ['Gentle'], CN_ANI = ['Fox'];
    function generateCodename() { return 'Gentle Fox'; }
    function withoutDeviceSpeechReference(board) { var copy = {...board}; delete copy.speechAudioRef; delete copy.speechAudioUpdatedAt; return copy; }
    ${storageHelpers}\n${bankHelpers}\n${creditHelpers}\n${backupHelpers}\n${profileHelpers}
    ${section('  function supportKey(ref)', '  function supportRef(item)')}
    return { studioCloudDirectory, studioCloudImport, studioCloudBody, reviewStudioRestore, pictureKey, load, loadScoped, loadProfiles, loadScopedBank, loadScopedPacks, normalizeStoredRows, validateBackupSection, validateBackupRows, buildStudioBackup, prepareStudioBackupImport, commitStudioBackupImport };
  `)(storage, { randomUUID: () => `test-${Math.random()}` }, ask);
}
const viewSource = section('    function showRestoredWork(prepared)', '    var exportData = useCallback');
function restoreView() {
  const mock = () => vi.fn();
  return { accessDefaults: {}, setAccessEdit: mock(), gardenLangJob: { current: 0 }, refreshRecovery: mock(), refreshSharing: mock(), refreshLearning: [0, mock()],
    transferReceipt: ['', mock()], notifyVisualSupportsUpdated: mock(), __alloT: (key, text) => text, _symIsSharedStudent: () => false,
    ...Object.fromEntries(['Profiles','ActiveProfileId','Gallery','SavedBoards','SavedSchedules','Books','Familiarity','UsageLog',
      'IepGoals','PrevGrowthMap','CustomTemplates','WishSeeds','GardenHomeLang','GardenTranslations','GardenTranslating',
      'AvatarName','AvatarDesc','SavedQuickBoards'].map(k => ['set' + k, mock()])) };
}
function liveState(overrides = {}) {
  return {
    activeProfileId: 'a', profiles: [{ id: 'a', name: 'Student A', codename: 'Gentle Fox' }],
    gallery: [], boards: [], schedules: [], books: [], familiarity: {}, usageLog: {}, iepGoals: [], growthLog: {},
    customTemplates: [], gardenTranslations: {}, gardenHomeLang: '', wishSeeds: [], ...overrides,
  };
}
function put(key, value) { localStorage.setItem(key, JSON.stringify(value)); }

beforeEach(() => localStorage.clear());

describe('Symbol Studio backup and storage resilience', () => {
  it('round-trips completed stories with all page text and illustrations for each learner', () => {
    const h = helpers();
    const story = { id: 'story-a', title: 'A story', situation: 'Taking a break', studentName: 'A', details: 'A quiet corner', pages: [{ id: 'page-a', text: 'I can pause.', image: 'data:image/png;base64,AA==', imagePrompt: 'quiet corner' }] };
    story.pages[0].creditPicture = h.pictureKey(story.pages[0].image);
    story.pages[0].attribution = { set: 'Test', license: 'CC BY 4.0', via: '', url: '' };
    const other = { ...story, id: 'story-b', title: 'B story', studentName: 'B' };
    put('alloSavedStories__b', [other]);
    const backup = h.buildStudioBackup(liveState({ profiles: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], stories: [story] }));
    expect(backup.profileData.a.stories).toEqual([story]); expect(backup.profileData.b.stories).toEqual([other]);
    localStorage.clear();
    const prepared = h.prepareStudioBackupImport(JSON.parse(JSON.stringify(backup)), liveState());
    h.commitStudioBackupImport(prepared.writes);
    expect(h.loadScoped('alloSavedStories', [], 'a')).toEqual([story]);
    expect(h.loadScoped('alloSavedStories', [], 'b')).toEqual([other]);
    expect(h.buildStudioBackup(liveState()).profileData.a.stories).toEqual([]);
    const legacy = h.prepareStudioBackupImport({ version: 7, gallery: [] }, liveState({ stories: [story] }));
    expect(legacy.active.stories).toEqual([story]);
  });

  it('rejects malformed saved story pages before writing a backup', () => {
    const h = helpers();
    expect(() => h.prepareStudioBackupImport({ stories: [{ id: 'bad', title: 'Bad', pages: [] }] }, liveState())).toThrow('must contain pages');
    expect(() => h.prepareStudioBackupImport({ stories: [{ id: 'bad', pages: [{ text: {}, image: null }] }] }, liveState())).toThrow('text');
    expect(() => h.prepareStudioBackupImport({ stories: [{ id: 'bad', pages: [{ text: 'Good', image: {} }] }] }, liveState())).toThrow('image');
    expect(localStorage.getItem('alloSavedStories__a')).toBeNull();
  });
  it('backs up and restores each student dataset under its original profile', () => {
    const h = helpers();
    put('alloSymbolGallery__b', [{ id: 'symbol-b', label: 'Break', image: 'data:image/png;base64,Qg==' }]);
    put('alloSymbolBoards__b', [{ id: 'board-b', title: 'B board', words: [], speechAudioRef: 'device-only' }]);
    put('alloSymbolIEPGoals__b', [{ id: 'goal-b', text: 'Request a break', profileId: 'b', trials: [] }]);
    const backup = h.buildStudioBackup(liveState({
      profiles: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }],
      gallery: [{ id: 'symbol-a', label: 'Help', image: 'data:image/png;base64,QQ==' }],
    }));
    expect(backup.version).toBe(9);
    expect(backup.profileData.a.gallery[0].id).toBe('symbol-a');
    expect(backup.profileData.b.gallery[0].id).toBe('symbol-b');
    expect(backup.profileData.b.boards[0]).not.toHaveProperty('speechAudioRef');
    localStorage.clear();
    const fresh = liveState({ activeProfileId: 'new', profiles: [{ id: 'new', name: 'New' }] });
    const result = h.prepareStudioBackupImport(JSON.parse(JSON.stringify(backup)), fresh);
    h.commitStudioBackupImport(result.writes);
    expect(result.activeProfileId).toBe('a');
    expect(h.loadScoped('alloSymbolGallery', [], 'a')[0].label).toBe('Help');
    expect(h.loadScoped('alloSymbolGallery', [], 'b')[0].label).toBe('Break');
    expect(h.loadScoped('alloSymbolIEPGoals', [], 'b')[0].profileId).toBe('b');
    expect(localStorage.getItem('alloSymbolGallery__new')).toBeNull();
  });

  it('restores a legacy single-profile backup into that profile on a fresh device', () => {
    const h = helpers();
    const prepared = h.prepareStudioBackupImport({ version: 7, profiles: [{ id: 'old', name: 'Restored' }], gallery: [{ id: 'one', label: 'Help' }] }, liveState());
    h.commitStudioBackupImport(prepared.writes);
    expect(prepared.activeProfileId).toBe('old');
    expect(h.loadScoped('alloSymbolGallery', [], 'old')[0].label).toBe('Help');
    expect(localStorage.getItem('alloSymbolGallery__a')).toBeNull();
  });

  it('rejects malformed later sections before writing any earlier section', () => {
    const h = helpers();
    put('alloSymbolGallery__a', [{ id: 'existing', label: 'Stay' }]);
    const before = localStorage.getItem('alloSymbolGallery__a');
    expect(() => h.prepareStudioBackupImport({ version: 7, gallery: [{ id: 'imported', label: 'New' }], usageLog: { a: { sessions: [{ entries: [{ label: 2 }] }] } } }, liveState())).toThrow('label');
    expect(localStorage.getItem('alloSymbolGallery__a')).toBe(before);
    expect(() => h.prepareStudioBackupImport({ schedules: [null] }, liveState())).toThrow('schedules');
    expect(() => h.prepareStudioBackupImport({ profiles: [{ id: 'a', name: {} }] }, liveState())).toThrow('name');
  });

  it('rolls back all prior writes when storage fills partway through an import', () => {
    const persisted = new Map([['one', 'previous'], ['two', 'original']]);
    const storage = {
      getItem: (key) => persisted.get(key) ?? null,
      removeItem: (key) => persisted.delete(key),
      setItem: (key, value) => { if (key === 'three') throw new Error('QuotaExceeded'); persisted.set(key, value); },
    };
    const h = helpers(storage);
    expect(() => h.commitStudioBackupImport([['one', 'changed'], ['two', 'changed'], ['three', 'new']])).toThrow('No backup data was imported');
    expect(Object.fromEntries(persisted)).toEqual({ one: 'previous', two: 'original' });
  });

  it('preserves distinct sessions on the same date and removes exact duplicates', () => {
    const h = helpers();
    const first = { date: '2026-09-12', entries: [{ label: 'Help' }] };
    const second = { date: '2026-09-12', entries: [{ label: 'Break' }] };
    const prepared = h.prepareStudioBackupImport({ usageLog: { a: { sessions: [first, second] } } }, liveState({ usageLog: { a: { sessions: [first] } } }));
    expect(prepared.active.usageLog.a.sessions).toEqual([first, second]);
  });

  it('keeps wishes for different students and never silently truncates profiles', () => {
    const h = helpers();
    const prepared = h.prepareStudioBackupImport({ wishSeeds: [{ profileId: 'b', label: 'Water' }] }, liveState({ wishSeeds: [{ profileId: 'a', label: 'Water' }] }));
    expect(prepared.wishSeeds).toHaveLength(2);
    expect(() => h.prepareStudioBackupImport({ profiles: Array.from({ length: 8 }, (_, i) => ({ id: `new-${i}`, name: 'New' })) }, liveState())).toThrow('profile limit');
  });

  it('recovers from wrong storage shapes and malformed nested records', () => {
    const h = helpers();
    put('alloStudentProfiles', 'broken');
    expect(h.loadProfiles()).toHaveLength(1);
    put('alloStudentProfiles', [null, {}, { id: 'ok', name: 'Valid' }]);
    expect(h.loadProfiles().map((profile) => profile.id)).toEqual(['ok']);
    put('alloActivitySets__a', {});
    expect(h.loadScopedPacks('a')).toEqual([]);
    put('alloSymbolBoards__a', [null, { id: 'safe', title: {}, words: [null, { label: 10 }], pages: {} }]);
    const board = h.loadScoped('alloSymbolBoards', [], 'a')[0];
    expect(board.words[0].label).toBe('10');
    expect(board.pages).toEqual([]);
    put('alloAACUsage__a', { a: { sessions: [null, { date: 5, entries: [null, { label: {} }, { label: 'Hello' }] }] } });
    expect(h.loadScoped('alloAACUsage', {}, 'a').a.sessions[0].entries).toEqual([{ label: 'Hello' }]);
    put('alloSymbolFamiliarity__a', { bad: null, good: { score: 1 } });
    expect(h.loadScoped('alloSymbolFamiliarity', {}, 'a')).toEqual({ good: { score: 1 } });
    put('alloGardenWishSeeds', [null, {}, { label: 'Help' }]);
    expect(h.load('alloGardenWishSeeds', [])).toEqual([{ label: 'Help' }]);
  });

  it('round-trips hidden words, page links and Quick Board data under a verified owner without sending media', async () => {
    const h = helpers(), local = liveState({
      access: { mode: 'scan', scanPattern: 'row-col', manual: true }, gardenHomeLang: 'es',
      boards: [{ id: 'abc', title: 'Read', language: 'fr', words: [{ id: 'hold', label: 'Later', hidden: true, image: 'picture', audioData: 'recording' }],
        pages: [{ id: 'p', words: [{ label: 'More', linkToPageId: 'p2' }] }, { id: 'p2', words: [{ label: 'Help', spokenText: 'Can you help?' }] }] }],
      quickBoards: [{ id: 'pause', mode: 'calming', data: { cmItems: [{ id: 'breath', label: 'Breathe with me', image: 'picture' }] } }],
      usageLog: { b: { sessions: [{ entries: [{ label: 'Unrelated' }] }] } }
    });
    const body = h.studioCloudBody(local);
    for (const value of ['Student A','picture','recording','Unrelated']) expect(body).not.toContain(value);
    expect(JSON.parse(body).omitted).toEqual({visual:2,voice:1});
    const copy = { owner: 'a', revision: 'test', body, codename: 'Blue' };
    const [entry] = h.studioCloudDirectory({learnerCopies:{p_a:copy}});
    expect(() => h.studioCloudImport(entry, {...copy,owner:'b'}, local)).toThrow();
    expect(() => h.studioCloudImport(entry, {...copy,revision:'older'}, local)).toThrow();
    expect(() => h.studioCloudImport(entry, {...copy,body:JSON.stringify({...JSON.parse(body),owner:'b'})},local)).toThrow();
    const samira = liveState({ activeProfileId:'b', profiles:[{id:'a',name:'Alex'},{id:'b',name:'Samira'}],
      iepGoals:[{id:'mine',text:'Goal B'}], boards:[{id:'personal',words:[]}] });
    const restore = await h.reviewStudioRestore(h.studioCloudImport(entry,copy,samira),samira,()=>true,true);
    expect(restore.review.mediaMessage).toContain('full backup');
    expect(restore.activeProfileId).toBe('b'); expect(restore.active.iepGoals[0].id).toBe('mine');
    expect(localStorage.getItem('alloSymbolBoards__b')).toBeNull();
    expect(localStorage.getItem('alloSymbolIEPGoals__b')).toBeNull();
    const first = h.loadScoped('alloSymbolBoards',[],'a')[0];
    expect(first.words[0].hidden).toBe(true);
    expect(first.pages[0].words[0].linkToPageId).toBe('p2');
    expect(first.pages[1].words[0].spokenText).toBe('Can you help?');
    expect(first.language).toBe('fr');
    expect(h.loadScoped('alloSymbolQuickBoards',[],'a')[0].data.cmItems[0].label).toBe('Breathe with me');
    expect(h.loadScoped('alloSymbolAccess',{},'a')).toMatchObject({mode:'scan',manual:true,scanPattern:'row-col'});
    expect(h.loadScoped('alloGardenHomeLang','','a')).toBe('es');
  });
  it('can review, decline or keep both copies without breaking local recordings or existing pack bindings', async () => {
    const board = {id:'home', title:'Local', words:[{id:'node',label:'local'}], speechAudioRef:'do not drop'};
    const local = liveState({ boards:[board], books:[{id:'kit',title:'Kit',boardIds:['home']}], access:{mode:'scan'} });
    const incoming = {version:9,profiles:local.profiles,profileData:{a:{boards:[{...board,title:'Edited elsewhere'}],books:[{id:'kit',title:'Kit',boardIds:['home']}],access:{mode:'touch'}}}};
    const h = helpers(localStorage, async () => false);
    expect(await h.reviewStudioRestore(incoming,local,()=>true,false)).toBeUndefined();
    expect(localStorage.getItem('alloSymbolBoards__a')).toBeNull();
    const r=h.prepareStudioBackupImport(incoming,local,{keepBoth:true});
    expect(r.active.boards).toHaveLength(2); expect(r.active.boards.find(b=>b.id==='home').speechAudioRef).toBe('do not drop');
    const imported=r.active.boards.find(b=>b.id!=='home');
    expect(imported.speechAudioRef).toBeUndefined();
    expect(r.active.books.find(k=>k.id!=='kit').boardIds).toEqual([imported.id]);
    expect(r.active.books.find(k=>k.id==='kit').boardIds).toEqual(['home']);
    expect(r.active.access.mode).toBe('scan');
    const changed = helpers(localStorage,async () => { put('alloSymbolBoards__a',[board]); return true; });
    await expect(changed.reviewStudioRestore(incoming,local,()=>true,false)).rejects.toThrow('changed during review');
    expect(JSON.parse(localStorage.getItem('alloSymbolBoards__a'))).toEqual([board]);
  });

  it('reads the latest render state after file loading and cancels on profile change', async () => {
    const h = helpers();
    let reader;
    const latest = { current: liveState() };
    const active = { current: 'a' };
    const toast = vi.fn();
    const deps = {
      savedStoryLibraryRef: { current: null }, setSavedStoryLibrary: vi.fn(), symbolWorkRef: { current: { epoch: 0 } }, useCallback: (callback) => callback, backupStateRef: latest, backupImportEpochRef: { current: 0 }, activeProfileIdRef: active,
      FileReader: class { constructor() { reader = this; } readAsText() {} },
      reviewStudioRestore: h.reviewStudioRestore, ...restoreView(),
      addToast: toast, warnLog: vi.fn(), notifyVisualSupportsUpdated: vi.fn(),
    };
    ['Profiles', 'ActiveProfileId', 'Gallery', 'SavedBoards', 'SavedSchedules', 'Books', 'Familiarity', 'UsageLog', 'IepGoals', 'PrevGrowthMap', 'CustomTemplates', 'WishSeeds', 'GardenHomeLang', 'GardenTranslations', 'AvatarName', 'AvatarDesc'].forEach((key) => { deps[`set${key}`] = vi.fn(); });
    const callback = new Function(...Object.keys(deps), `${viewSource}\n${section('    var importData = useCallback(function (ev)', '    var syncToCloud = useCallback')}\nreturn importData;`)(...Object.values(deps));
    callback({ target: { files: [{ size: 100 }], value: 'selected' } });
    latest.current = liveState({ iepGoals: [{ id: 'new-goal', text: 'Added while reading' }] });
    await reader.onload({ target: { result: JSON.stringify({ gallery: [{ id: 'new-symbol', label: 'Help' }] }) } });
    expect(deps.setIepGoals).toHaveBeenLastCalledWith([expect.objectContaining({ id: 'new-goal' })]);
    deps.setGallery.mockClear();
    callback({ target: { files: [{ size: 100 }], value: 'selected' } });
    active.current = 'b';
    await reader.onload({ target: { result: JSON.stringify({ gallery: [{ id: 'other', label: 'Stop' }] }) } });
    expect(deps.setGallery).not.toHaveBeenCalled();
    expect(toast).toHaveBeenLastCalledWith(expect.stringContaining('profile changed'), 'info');
  });
});


describe('Symbol Studio cloud and hidden-session resilience', () => {
  function cloudHarness(load, live) {
    const h = helpers();
    const deps = {
      ...restoreView(), isOpen: true, cloudPolicy: {current: null}, cloudPrefs: [false, vi.fn()],
      askSymbolStudioConfirmation: vi.fn(async () => false), boardDateLabel: () => '',
      useCallback: (callback) => callback, cloudSync: { load }, isCanvasEnv: false,
      activeProfileIdRef: { current: live.activeProfileId }, symbolWorkRef: { current: { epoch: 1 } }, cloudLoadEpochRef: { current: 0 },
      savedStoryLibraryRef: { current: { profileId: live.activeProfileId, rows: live.stories || [] } }, setSavedStoryLibrary: vi.fn(),
      backupStateRef: { current: live }, profiles: live.profiles, savedBoards: live.boards, savedSchedules: live.schedules,
      ...h, generateCodename: () => 'Gentle Fox', MAX_PROFILES: 8, uid: () => 'new-cell',
      scopedKey: (key) => `${key}__${live.activeProfileId}`, STORAGE_PROFILES: 'alloStudentProfiles', STORAGE_BOARDS: 'alloSymbolBoards', STORAGE_SCHEDULES: 'alloSchedules',
      t: (key) => key, addToast: vi.fn(), warnLog: vi.fn(),
      setSyncStatus: vi.fn(), setProfiles: vi.fn(), setSavedBoards: vi.fn(), setSavedSchedules: vi.fn(), setLastSynced: vi.fn(),
    };
    const run = new Function(...Object.keys(deps), `${viewSource}\n${section('    function cloudRequest()', '    var syncToCloud = useCallback')}\n${section('    var loadFromCloud = useCallback(async function ()', '    var generateBoardFromTopic = useCallback')}\nreturn loadFromCloud;`)(...Object.values(deps));
    return { run, deps };
  }

  it('preserves local profile identity, multipage boards, actions, and sequence progress on cloud restore', async () => {
    const board = { id: 'board', title: 'Local', speechAudioRef: 'local-audio', pages: [{ id: 'second', title: 'More', words: [] }], words: [{ id: 'cell', label: 'Help', image: 'local-image', action: 'navigate', linkPage: 1 }] };
    const live = liveState({ profiles: [{ id: 'a', name: 'Local student', description: 'Local description', image: 'portrait', codename: 'Fox' }], boards: [board], schedules: [{ id: 'sequence', title: 'Local sequence', nowId: 'step', items: [{ id: 'step', label: 'Start', image: 'step-image', complete: true }] }] });
    const { run, deps } = cloudHarness(async () => ({ profiles: [{ id: 'a', codename: 'Fox' }], boards: [{ id: 'board', title: 'Cloud title', words: [{ label: 'Help' }] }], schedules: [{ id: 'sequence', items: [{ id: 'step', label: 'Start' }] }] }), live);
    await run();
    expect(deps.setProfiles).toHaveBeenCalledWith([expect.objectContaining({ name: 'Local student', description: 'Local description', image: 'portrait', codename: 'Fox' })]);
    expect(deps.setSavedBoards).toHaveBeenCalledWith([expect.objectContaining({ pages: [expect.objectContaining(board.pages[0])], speechAudioRef: 'local-audio', words: [expect.objectContaining({ id: 'cell', action: 'navigate', linkPage: 1, image: 'local-image' })] })]);
    expect(deps.setSavedSchedules).toHaveBeenCalledWith([expect.objectContaining({ nowId: 'step', items: [expect.objectContaining({ complete: true, image: 'step-image' })] })]);
  });

  it('restores only missing stories and keeps local media and the live story library in sync', async () => {
    const local = { id: 'one', title: 'Local', pages: [{ id: 'p', text: 'Hello', image: 'illustration' }] };
    const added = { id: 'two', title: 'Remote', pages: [{ id: 'q', text: 'Welcome' }] };
    const { run, deps } = cloudHarness(async () => ({ storyProfileId: 'a', stories: [{ ...local, title: 'Remote' }, added] }), liveState({ stories: [local] }));
    await run();
    const stored = JSON.parse(localStorage.getItem('alloSavedStories__a'));
    expect(stored).toEqual([local, expect.objectContaining({ id: 'two', title: 'Remote' })]);
    expect(deps.savedStoryLibraryRef.current).toEqual({ profileId: 'a', rows: stored });
    expect(deps.setSavedStoryLibrary).toHaveBeenCalledWith(deps.savedStoryLibraryRef.current);
  });

  it('leaves other learners and ambiguous legacy story backups out of the current library', async () => {
    for (const owner of [{ storyProfileId: 'b' }, { profiles: [{ id: 'a' }, { id: 'b' }] }]) {
      const { run, deps } = cloudHarness(async () => ({ ...owner, stories: [{ id: 'other', pages: [{ text: 'Private' }] }] }), liveState());
      await run();
      expect(deps.askSymbolStudioConfirmation).toHaveBeenCalledTimes(1);
      expect(deps.setSyncStatus).toHaveBeenLastCalledWith('idle');
      expect(deps.setSavedStoryLibrary).not.toHaveBeenCalled();
      expect(localStorage.getItem('alloSavedStories__a')).toBeNull();
    }
  });

  it('discards cloud responses after a student switch away and back', async () => {
    let resolve;
    const { run, deps } = cloudHarness(() => new Promise((ready) => { resolve = ready; }), liveState());
    const pending = run();
    deps.symbolWorkRef.current.epoch += 2;
    resolve({ boards: [{ id: 'stale', words: [{ label: 'Stale' }] }] });
    await pending;
    expect(deps.setSavedBoards).not.toHaveBeenCalled();
    expect(localStorage.getItem('alloSymbolBoards__a')).toBeNull();
  });

  it('installs no keyboard listener, focus timer, or scanner timer while closed', () => {
    const listeners = vi.fn(); const timer = vi.fn();
    const deps = {
      useEffect: (effect) => effect(), isOpen: false, sessionDebrief: null, classState: null, mulberryOpen: false, photoOpen: false, useBoardId: 'board', scanBoardId: 'board',
      tab: 'board', boardWords: [], activePageIdx: 0,
      window: { addEventListener: listeners }, setTimeout: timer, setInterval: timer,
      clearInterval: vi.fn(), scanIntervalRef: { current: null }, scanPaused: false, scanManual: false,
      scanSpeed: 1500, savedBoards: [], activeProfileId: 'a', scanOverlayRef: { current: null },
      scanPanel: '', commandIndex: 0, stripSpeaking: false, scanPage: 0, scanPattern: 'linear', scanIndex: 0, scanPhase: 'row', scanRow: 0, scanCol: 0,
      predEpochRef: { current: 0 }, predTimerRef: { current: null },
      ...Object.fromEntries(['ScanBoardId','ScanPage','ScanStrip','UseBoardId','Strip','Predictions',
        'PredLoading','MorphCell','ShowCommLog','CommLog'].map(k => ['set' + k, vi.fn()])),
    };
    new Function(...Object.keys(deps), section('    // Use-mode keyboard shortcuts stay out', '    var avatarRef'))(...Object.values(deps));
    expect(listeners).not.toHaveBeenCalled();
    expect(timer).not.toHaveBeenCalled();
  });
});


describe('Symbol Studio full-capacity restore and autosave', () => {
  it('restores eight profiles over a pristine generated placeholder, but preserves stored work', () => {
    const h = helpers();
    const fresh = liveState({ profiles: [{ id: 'a', name: 'Student 1', codename: 'Gentle Fox', description: '', image: null }] });
    const profiles = Array.from({ length: 8 }, (_, index) => ({ id: `restored-${index}`, name: `Restored ${index}` }));
    const backup = { version: 8, profiles, activeProfileId: profiles[0].id, profileData: Object.fromEntries(profiles.map((profile) => [profile.id, { gallery: [] }])) };
    const prepared = h.prepareStudioBackupImport(backup, fresh);
    expect(prepared.profiles).toHaveLength(8);
    expect(prepared.profiles.some((profile) => profile.id === 'a')).toBe(false);
    expect(prepared.activeProfileId).toBe(profiles[0].id);
    const legacy = h.prepareStudioBackupImport({ version: 7, profiles, gallery: [{ id: 'legacy-symbol', label: 'Help' }] }, fresh);
    expect(legacy.active.gallery[0].label).toBe('Help');
    put('alloSymbolBoards__a', [{ id: 'saved-while-reading', title: 'Keep me', words: [] }]);
    expect(() => h.prepareStudioBackupImport(backup, fresh)).toThrow('profile limit');
    localStorage.clear();
    put('alloSymbolGallery', [{ id: 'legacy', label: 'Do not lose' }]);
    expect(() => h.prepareStudioBackupImport(backup, fresh)).toThrow('profile limit');
  });

  it('debounces autosave again after edits even though its callback is declared later in the component', () => {
    vi.useFakeTimers();
    let previousDependencies;
    let cleanup;
    const save = vi.fn();
    const env = { cloudSync: {}, cloudAccount: 'test', cloudPrefs: [false], syncStatus:'idle', activeProfileId: 'a', isOpen: true, isCanvasEnv: false, profiles: [], savedBoards: [], savedSchedules: [], savedQuickBoards: [], savedStories: [], iepGoals: [], usageLog: {}, gardenHomeLang: '', boardAccess: {}, refreshLearning: [0] };
    const useEffect = (effect, dependencies) => {
      if (previousDependencies && dependencies.every((value, index) => Object.is(value, previousDependencies[index]))) return;
      if (cleanup) cleanup();
      previousDependencies = dependencies;
      cleanup = effect;
    };
    const renderEffect = new Function('useEffect', 'save', ...Object.keys(env), `${section('    // Auto-save to cloud 5 s', '    // Use-mode keyboard shortcuts')}\nvar syncToCloud = save;`);
    const render = () => {
      const previous = cleanup;
      renderEffect(useEffect, save, ...Object.values(env));
      if (cleanup !== previous) cleanup = cleanup();
    };
    try {
      render(); vi.advanceTimersByTime(5000); expect(save).not.toHaveBeenCalled();
      env.cloudPrefs[0] = true;
      render();
      vi.advanceTimersByTime(5000);
      expect(save).toHaveBeenCalledTimes(1);
      env.savedQuickBoards = [{ id: 'one', title: 'Help' }]; render();
      vi.advanceTimersByTime(3000);
      env.savedBoards = [{ id: 'new-board' }]; render();
      vi.advanceTimersByTime(3000);
      expect(save).toHaveBeenCalledTimes(1);
      vi.advanceTimersByTime(2000);
      expect(save).toHaveBeenCalledTimes(2);
    } finally { if (cleanup) cleanup(); vi.useRealTimers(); }
  });
});

it('keeps a restored routine, pin and practice record linked to the imported board when both versions are kept',()=>{
  const h=helpers(),source={type:'board',id:'board',pageId:'p',cellId:'c'};
  const board={id:'board',title:'On this device',words:[{id:'c',label:'Cat'}]};
  const set={id:'set',title:'Pets',words:[{id:'cat',label:'Cat',source}]};
  const routine={id:'morning',title:'Morning',steps:[{kind:'practice',id:'set'}],talk:{kind:'board',id:'board'}};
  const data=liveState({boards:[board],practiceSets:[set],routines:[routine]});
  const copy=h.buildStudioBackup(liveState({boards:[{...board,title:'Other device'}],practiceSets:[set],routines:[routine],
    favorites:[{id:'routine:morning',ref:{kind:'routine',id:'morning'},pinned:true}],
    practiceLog:[{id:'event',kind:'practice',activityId:'set',routineId:'morning',sourceWord:source,label:'Cat',correct:true}]}));
  const {active}=h.prepareStudioBackupImport(copy,data,{keepBoth:true});
  const imported=active.boards.find(b=>b.id!=='board'),lesson=active.routines.find(r=>r.id!=='morning');
  const practice=active.practiceSets.find(s=>s.id!=='set');
  expect(practice.words[0].source).toEqual({...source,id:imported.id});
  expect(lesson.talk.id).toBe(imported.id);expect(lesson.steps[0].id).toBe(practice.id);
  expect(active.favorites[0]).toMatchObject({id:'routine:'+lesson.id,pinned:true});
  expect(active.practiceLog[0]).toMatchObject({activityId:practice.id,routineId:lesson.id,sourceWord:{id:imported.id}});
  expect(active.routines.find(r=>r.id==='morning').steps[0].id).toBe('set');
  expect(copy.profileData.a.routines[0]).toEqual(routine);
  expect(active.practiceSets.find(s=>s.id==='set').words[0].source).toEqual(source);
});

describe('Studio cloud adapter in the classroom app', () => {
  function adapter(user = {uid:'teacher', isAnonymous:true}, db = new Map(), offline = false) {
    const host = fs.readFileSync(path.resolve('AlloFlowANTI.txt'),'utf8');
    const at = host.indexOf('cloudSync:',host.indexOf('onSaveAACResource: (portablePackage)'));
    const end = host.indexOf('liveSession:',at);
    if (at < 0 || end < at) throw Error('Expected the Symbol Studio host adapter');
    const get = async ref => ({ exists:()=>db.has(ref), data:()=>structuredClone(db.get(ref)) });
    const run = async (_db, work) => work({get, set(ref,value,options) {
      if (options) expect(options.mergeFields).toEqual(['learnerCopies']);
      db.set(ref, structuredClone({...(options ? db.get(ref) : {}), ...value}));
    }});
    return new Function('user','db','appId','_alloFirebaseIsPlaceholder','_fbDoc','_fbGetDoc','_fbRunTransaction',
      'return ({'+host.slice(at,end)+'}).cloudSync;')(user, db, 'demo', offline, (_db,...path)=>path.join('/'), get, run);
  }
  const copy = (owner,revision) => ({owner, revision, savedAt:123, codename:'Fox', body:JSON.stringify({owner,schema:2, content:{boards:[]}})});
  it('keeps text by learner, rejects stale updates and does not discard other learners or legacy data', async () => {
    const db = new Map(), directory='artifacts/demo/users/teacher/data/symbolStudio';
    db.set(directory,{storyProfileId:'a',boards:[{title:'Legacy'}], learnerCopies:{p_b:copy('b','legacy')}});
    const api=adapter(undefined,db);
    expect(api.guest).toBe(true);
    await api.saveLearner('p_a',copy('a','first'),null);
    expect((await api.load()).learnerCopies.p_b).toEqual(copy('b','legacy'));
    await api.saveLearner('p_b',copy('b','next'),'legacy');
    expect((await api.load()).learnerCopies.p_b).not.toHaveProperty('body');
    await api.saveLearner('p_a',copy('a','second'),'first');
    await expect(api.saveLearner('p_a',copy('a','stale'),'first')).rejects.toThrow('Conflict');
    await expect(api.saveLearner('p_a',copy('b','wrong'),'second')).rejects.toThrow('Invalid learner');
    expect(await api.loadLearner('p_a')).toEqual(copy('a','second'));
    expect(await api.loadLearner('p_b')).toEqual(copy('b','next'));
    expect((await api.load()).boards[0].title).toBe('Legacy');
    expect(await adapter({uid:'different'},db).load()).toBeNull();
    db.delete(directory+'_p_a');
    await expect(api.saveLearner('p_a',copy('a','lost'),'second')).rejects.toThrow('Conflict');
  });
  it('stays off for synthetic classroom identities and unconfigured backends', () => {
    expect(adapter(null)).toBeNull();
    expect(adapter({uid:'lan',__alloLanUser:true})).toBeNull();
    expect(adapter({uid:'mb',__alloMailboxUser:true})).toBeNull();
    expect(adapter(undefined,undefined,true)).toBeNull();
  });
});
