import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

let AC;
let Voice;

beforeAll(() => {
  const noop = () => {};
  vi.stubGlobal('React', {
    createElement: noop,
    useState: () => [undefined, noop],
    useEffect: noop,
    useRef: () => ({ current: null }),
    useMemo: noop,
    useCallback: (f) => f,
  });
  loadAlloModule('voice_module.js');
  loadAlloModule('allo_commands_module.js');
  Voice = window.AlloFlowVoice;
  AC = window.AlloModules.AlloCommands;
  if (!Voice || !AC) throw new Error('Voice or AlloCommands failed to register');
});

beforeEach(() => {
  localStorage.removeItem('allo_voice_patient_mode');
  localStorage.removeItem('allo_voice_standby');
});

afterEach(() => {
  localStorage.removeItem('allo_voice_patient_mode');
  localStorage.removeItem('allo_voice_standby');
  vi.restoreAllMocks();
});

describe('Phase 10 platform-wide voice accessibility, ergonomics, and dialog scopes', () => {
  it('supports Patient Listening Mode persistence, extended VAD silence (1800ms), and 90s confirmation timeout', () => {
    const vad = Voice._handsFreePure.createHandsFreeVad({ sampleRate: 16000, silenceMs: 1800 });
    expect(vad.getSilenceMs()).toBe(1800);
    const voiced = new Float32Array(1600).fill(0.08); // 100 ms
    const silent = new Float32Array(1600); // 100 ms
    vad.push(voiced);
    vad.push(voiced);
    // 1.0s pause (10 silent frames) must NOT cut off a patient-mode speaker!
    for (let i = 0; i < 10; i++) {
      expect(vad.push(silent).segment).toBeNull();
    }
    // Continuing speech resets silence counter cleanly
    expect(vad.push(voiced).speaking).toBe(true);
    // Only after 1.8s continuous silence does the turn finalize
    let segment = null;
    for (let i = 0; i < 18; i++) segment = vad.push(silent).segment || segment;
    expect(segment).toBeInstanceOf(Float32Array);

    // Command toggles localStorage and updates live loop immediately
    const setPatientMode = vi.fn();
    window.__alloVoiceLoop = { isActive: () => true, setPatientMode };
    try {
      const onRes = AC.runCommandById({}, 'toggle_patient_listening', {}, {});
      expect(onRes.handled).toBe(true);
      expect(localStorage.getItem('allo_voice_patient_mode')).toBe('on');
      expect(setPatientMode).toHaveBeenCalledWith(true);
      expect(onRes.narration).toMatch(/1\.8 seconds|90 seconds/i);

      const offRes = AC.runCommandById({}, 'toggle_patient_listening', {}, {});
      expect(offRes.handled).toBe(true);
      expect(localStorage.getItem('allo_voice_patient_mode')).toBe('off');
      expect(setPatientMode).toHaveBeenCalledWith(false);
    } finally {
      delete window.__alloVoiceLoop;
    }

    // Kernel honors dynamic 90s confirmation timeout via getConfirmationMs
    let clock = 1000;
    const unregister = AC.registerCommandScope({
      id: 'patient-confirm-test',
      priority: 150,
      isActive: () => true,
      getCommands: () => [{ id: 'risky_action', risk: 'destructive', confirmation: 'always' }],
      execute: () => ({ ok: true, narration: 'Confirmed.' }),
    });
    try {
      const kernel = AC.createCommandKernel({}, {
        channel: 'voice',
        now: () => clock,
        confirmationMs: 45000,
        getConfirmationMs: () => 90000,
      });
      kernel.execute('risky_action', {}, { scopeId: 'patient-confirm-test' });
      expect(kernel.getState().pendingConfirmation.expiresAt).toBe(91000);
      clock = 70000;
      expect(kernel.confirm('yes').ok).toBe(true);
    } finally {
      unregister();
    }
  });

  it('routes spoken volume controls (louder / quieter) and voice status as direct-act commands across all roles', async () => {
    let volume = 0.6;
    const ctx = {
      commandAudience: 'student',
      isTeacherMode: false,
      voiceSpeed: 1.25,
      voiceVolume: volume,
      voiceLang: 'en-US',
      adjustVoiceVolume: vi.fn((delta) => {
        volume = Math.round(Math.max(0.1, Math.min(1, volume + delta)) * 100) / 100;
        ctx.voiceVolume = volume;
        return volume;
      }),
      setShowVoiceSettings: vi.fn(),
    };

    const kernel = AC.createCommandKernel(() => ctx, { channel: 'voice' });

    const up = await kernel.handleUtterance('louder', { channel: 'voice', recognitionConfidence: 0.95 });
    expect(up.handled).toBe(true);
    expect(up.confirmationRequired).toBeFalsy();
    expect(ctx.adjustVoiceVolume).toHaveBeenCalledWith(0.2);
    expect(ctx.setShowVoiceSettings).not.toHaveBeenCalled();
    expect(up.narration).toContain('80%');

    const down = await kernel.handleUtterance('quieter', { channel: 'voice', recognitionConfidence: 0.95 });
    expect(down.handled).toBe(true);
    expect(down.confirmationRequired).toBeFalsy();
    expect(ctx.adjustVoiceVolume).toHaveBeenCalledWith(-0.2);
    expect(down.narration).toContain('60%');

    const status = await kernel.handleUtterance('voice status', { channel: 'voice', recognitionConfidence: 0.95 });
    expect(status.handled).toBe(true);
    expect(status.confirmationRequired).toBeFalsy();
    expect(status.narration).toMatch(/en-US/i);
    expect(status.narration).toMatch(/1\.25x/i);
    expect(status.narration).toMatch(/60%/i);
  });

  it('emits privacy-filtered alloflow:voice-interim captions and never leaks private recognition text', () => {
    const prevSR = window.SpeechRecognition;
    const instances = [];
    class FakeInterimRec {
      constructor() {
        this.start = vi.fn();
        this.stop = vi.fn();
        instances.push(this);
      }
    }
    window.SpeechRecognition = FakeInterimRec;
    const seen = [];
    const onInterim = (ev) => seen.push(ev.detail.text);
    window.addEventListener('alloflow:voice-interim', onInterim);

    let capturedInterimCb = null;
    let capturedLang = '';
    const mockRecognizer = {
      start: vi.fn(() => true),
      stop: vi.fn(),
      abort: vi.fn(),
      setLang: vi.fn((lang) => { capturedLang = lang; return true; }),
      setSilenceMs: vi.fn((ms) => ms),
      getState: () => 'listening',
    };
    const mockVoiceService = {
      acquireVoiceSession: vi.fn(() => ({ update: vi.fn(), release: vi.fn(), isActive: () => true })),
      createHandsFreeRecognizer: vi.fn((opts) => {
        capturedInterimCb = opts.onInterimTranscript;
        capturedLang = opts.lang;
        return mockRecognizer;
      }),
    };

    try {
      const loop = AC.createVoiceLoop(
        () => ({ voiceLang: 'en-US', addToast: vi.fn(), setVoiceActive: vi.fn() }),
        { voiceService: mockVoiceService },
      );
      expect(loop.start()).toBe(true);
      expect(typeof capturedInterimCb).toBe('function');

      // Normal speech emits transient live caption
      capturedInterimCb('plan a fifth grade lesson on photosynthesis');
      expect(seen[seen.length - 1]).toBe('plan a fifth grade lesson on photosynthesis');

      // Private School Store / student award recognition text MUST be filtered out (never emitted!)
      capturedInterimCb('give 5 points to Alice Smith for helping');
      expect(seen.some((s) => /Alice Smith/i.test(s))).toBe(false);

      // Live language sync forwards cleanly to active recognizer
      expect(loop.syncLanguage('es-ES')).toBe(true);
      expect(mockRecognizer.setLang).toHaveBeenCalledWith('es-ES');
      expect(capturedLang).toBe('es-ES');

      // Stop clears interim caption
      loop.stop();
      expect(seen[seen.length - 1]).toBe('');
    } finally {
      window.removeEventListener('alloflow:voice-interim', onInterim);
      window.SpeechRecognition = prevSR;
    }
  });

  it('gives immediate actionable diagnostics on audio-capture error in createHandsFreeRecognizer', () => {
    const prevSR = window.SpeechRecognition;
    const instances = [];
    class FakeErrRec {
      constructor() {
        this.start = vi.fn();
        this.stop = vi.fn();
        instances.push(this);
      }
    }
    window.SpeechRecognition = FakeErrRec;
    const states = [];
    try {
      const controller = Voice.createHandsFreeRecognizer({
        engine: 'webspeech',
        continuous: true,
        onStateChange: (st) => states.push(st),
      });
      expect(controller.start()).toBe(true);
      instances[0].onerror({ error: 'audio-capture' });
      const last = states[states.length - 1];
      expect(last.state).toBe('error');
      expect(last.reason).toBe('audio-capture');
      expect(last.message).toMatch(/No microphone was detected/i);
    } finally {
      window.SpeechRecognition = prevSR;
    }
  });

  it('operates translate-modal-dialog (priority 136) in EN/ES with mandatory confirmation before translating', async () => {
    const state = {
      isOpen: true,
      targetLang: '',
      scope: 'single',
      busy: false,
      itemTitle: 'Photosynthesis Reading',
      aiAvailable: true,
    };
    const invoke = vi.fn(async (action, params) => {
      if (action === 'setLanguage') state.targetLang = params.language;
      if (action === 'setScope') state.scope = params.scope;
      if (action === 'cancel') state.isOpen = false;
      return true;
    });
    const unregister = AC.registerCommandScope(AC.createTranslateDialogAdapter({
      id: 'translate-modal-dialog-test',
      priority: 136,
      getState: () => state,
      invoke,
    }));
    try {
      const kernel = AC.createCommandKernel(() => ({ isTeacherMode: false, commandAudience: 'student' }), { channel: 'voice' });

      const pick = await kernel.handleUtterance('translate to Spanish', { channel: 'voice' });
      expect((pick.pending ? await pick.completion : pick).ok).toBe(true);
      expect(state.targetLang).toBe('Spanish');

      const whole = await kernel.handleUtterance('whole workspace', { channel: 'voice' });
      expect((whole.pending ? await whole.completion : whole).ok).toBe(true);
      expect(state.scope).toBe('pack');

      const desc = await kernel.handleUtterance('where am I', { channel: 'voice' });
      expect((desc.pending ? await desc.completion : desc).narration).toContain('Spanish');

      const offer = await kernel.handleUtterance('translate now', { channel: 'voice' });
      expect(offer.confirmationRequired).toBe(true);
      expect(offer.narration).toContain('Spanish');
      expect(invoke).not.toHaveBeenCalledWith('translateNow', expect.anything());

      const yes = await kernel.handleUtterance('yes', { channel: 'voice' });
      expect((yes.pending ? await yes.completion : yes).ok).toBe(true);
      expect(invoke).toHaveBeenCalledWith('translateNow', { scope: 'pack', language: 'Spanish' });

      const close = await kernel.handleUtterance('cancel', { channel: 'voice' });
      expect((close.pending ? await close.completion : close).ok).toBe(true);
      expect(state.isOpen).toBe(false);
    } finally {
      unregister();
    }
  });

  it('operates directions-composer-dialog (priority 132) with title, body, due date, goals, auto-draft, and confirmed save', async () => {
    const state = {
      isOpen: true,
      title: '',
      body: '',
      due: '',
      objectives: [],
      deriving: false,
      aiAvailable: true,
    };
    const invoke = vi.fn(async (action, params) => {
      if (action === 'setTitle') state.title = params.title;
      if (action === 'setBody') state.body = params.append && state.body ? `${state.body}\n${params.text}` : params.text;
      if (action === 'setDue') state.due = params.due;
      if (action === 'addGoal') state.objectives.push({ id: `g-${state.objectives.length + 1}`, kind: 'manual', label: params.goal });
      if (action === 'cancel') state.isOpen = false;
      return true;
    });
    const unregister = AC.registerCommandScope(AC.createDirectionsComposerAdapter({
      id: 'directions-composer-dialog-test',
      priority: 132,
      getState: () => state,
      invoke,
    }));
    try {
      const kernel = AC.createCommandKernel(() => ({ isTeacherMode: true }), { channel: 'voice' });

      await kernel.handleUtterance('set title to Plant Energy Lab', { channel: 'voice' });
      expect(state.title).toBe('Plant Energy Lab');

      await kernel.handleUtterance('dictate directions Read the passage and answer all 4 questions', { channel: 'voice' });
      expect(state.body).toBe('Read the passage and answer all 4 questions');

      await kernel.handleUtterance('append directions Share one reflection at the end', { channel: 'voice' });
      expect(state.body).toContain('Share one reflection at the end');

      await kernel.handleUtterance('set due date to Friday', { channel: 'voice' });
      expect(state.due).toBe('Friday');

      await kernel.handleUtterance('add goal Explain how chlorophyll traps sunlight', { channel: 'voice' });
      expect(state.objectives).toHaveLength(1);

      const read = await kernel.handleUtterance('read directions', { channel: 'voice' });
      const readText = (read.pending ? await read.completion : read).narration;
      expect(readText).toContain('Plant Energy Lab');
      expect(readText).toContain('1 student goal');

      const saveOffer = await kernel.handleUtterance('save directions', { channel: 'voice' });
      expect(saveOffer.confirmationRequired).toBe(true);
      expect(invoke).not.toHaveBeenCalledWith('save', expect.anything());

      const confirmed = await kernel.handleUtterance('yes', { channel: 'voice' });
      expect((confirmed.pending ? await confirmed.completion : confirmed).ok).toBe(true);
      expect(invoke).toHaveBeenCalledWith('save', {});

      await kernel.handleUtterance('cancel', { channel: 'voice' });
      expect(state.isOpen).toBe(false);
    } finally {
      unregister();
    }
  });

  it('uses zero DOM .click() simulation in the new Translation, Directions, Confirm, Voice Settings, and Text Settings adapters', () => {
    const src = readFileSync(resolve(process.cwd(), 'allo_commands_source.jsx'), 'utf8');
    const tStart = src.indexOf('function createTranslateDialogAdapter');
    const end = src.indexOf('function _listActiveCommandScopeRegistrations', tStart);
    const slice = src.slice(tStart, end);
    expect(tStart).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(tStart);
    expect(slice).not.toContain('.click(');
  });

  it('supports Spanish confirmation grammar (sí / cancelar / repetir) and emits privacy-safe alloflow:voice-confirmation events', async () => {
    const confirmedEvents = [];
    const onConfirm = (ev) => confirmedEvents.push(ev.detail);
    window.addEventListener('alloflow:voice-confirmation', onConfirm);

    let emitTranscript = null;
    const mockVoiceService = {
      acquireVoiceSession: vi.fn(() => ({ update: vi.fn(), release: vi.fn(), isActive: () => true })),
      createHandsFreeRecognizer: vi.fn((opts) => {
        emitTranscript = opts.onTranscript;
        return { start: vi.fn(() => true), stop: vi.fn(), abort: vi.fn(), getState: () => 'listening' };
      }),
    };
    const clearWorkspace = vi.fn();
    const loop = AC.createVoiceLoop(
      () => ({ clearWorkspace, isTeacherMode: true, addToast: vi.fn(), setVoiceActive: vi.fn(), voiceSpeakReplies: false }),
      { voiceService: mockVoiceService },
    );

    try {
      expect(loop.start()).toBe(true);
      await emitTranscript('clear workspace', true, { confidence: 0.99, engine: 'web-speech' });
      expect(confirmedEvents.length).toBeGreaterThan(0);
      const armed = confirmedEvents[confirmedEvents.length - 1];
      expect(armed).toMatchObject({ kind: 'kernel-command', commandId: 'clear_workspace' });
      expect(armed.prompt).toBeTruthy();

      // Spanish "repetir" refreshes confirmation without executing
      await emitTranscript('repetir', true, { confidence: 0.99, engine: 'web-speech' });
      expect(clearWorkspace).not.toHaveBeenCalled();

      // Spanish "sí" executes and clears pending confirmation event
      await emitTranscript('sí', true, { confidence: 0.99, engine: 'web-speech' });
      expect(clearWorkspace).toHaveBeenCalledTimes(1);
      expect(confirmedEvents[confirmedEvents.length - 1]).toBeNull();
    } finally {
      loop.stop();
      window.removeEventListener('alloflow:voice-confirmation', onConfirm);
    }
  });

  it('operates confirm-dialog (priority 150), voice-settings-dialog (priority 138), and text-settings-dialog (priority 137)', async () => {
    // 1. ConfirmDialog
    const cState = { isOpen: true, title: 'Delete Unit', message: 'Delete this unit?', detail: '', tone: 'danger' };
    const cInvoke = vi.fn(async (action) => { if (action === 'confirm' || action === 'cancel') cState.isOpen = false; return true; });
    const unConfirm = AC.registerCommandScope(AC.createConfirmDialogAdapter({ id: 'confirm-dialog-test', priority: 150, getState: () => cState, invoke: cInvoke }));

    // 2. VoiceSettings
    const vState = { isOpen: true, engine: 'auto', speed: 1, volume: 0.8, patientMode: false, speakReplies: true };
    const vInvoke = vi.fn((action, params) => {
      if (action === 'setEngine') { vState.engine = params.engine; return { ok: true, narration: `Voice input engine set to ${params.engine}.` }; }
      if (action === 'setSpeed') { vState.speed = params.reset ? 1 : vState.speed + params.delta; return vState.speed; }
      if (action === 'setVolume') { vState.volume = params.value != null ? params.value : vState.volume + params.delta; return vState.volume; }
      if (action === 'close') { vState.isOpen = false; return true; }
      return true;
    });
    const unVoice = AC.registerCommandScope(AC.createVoiceSettingsDialogAdapter({ id: 'voice-settings-test', priority: 138, getState: () => vState, invoke: vInvoke }));

    // 3. TextSettings
    const tState = { isOpen: true, fontSize: 16, lineHeight: 1.6, readingTheme: 'default', fontId: 'sans', readingRuler: false, focusMode: false };
    const tInvoke = vi.fn((action, params) => {
      if (action === 'setSize') { tState.fontSize = params.reset ? 16 : tState.fontSize + params.delta; return tState.fontSize; }
      if (action === 'setTheme') { tState.readingTheme = params.theme; return tState.readingTheme; }
      if (action === 'setFont') { tState.fontId = params.font; return 'OpenDyslexic'; }
      if (action === 'toggleFeature') { if (params.feature === 'ruler') tState.readingRuler = !tState.readingRuler; return { ok: true, narration: 'Toggled Reading Ruler.' }; }
      if (action === 'close') { tState.isOpen = false; return true; }
      return true;
    });
    const unText = AC.registerCommandScope(AC.createTextSettingsDialogAdapter({ id: 'text-settings-test', priority: 137, getState: () => tState, invoke: tInvoke }));

    try {
      const kernel = AC.createCommandKernel(() => ({ isTeacherMode: false, commandAudience: 'student' }), { channel: 'voice' });

      // ConfirmDialog outranks Voice/Text Settings (priority 150 > 138 > 137)
      const cDesc = await kernel.handleUtterance('where am I', { channel: 'voice', recognitionConfidence: 0.99 });
      expect((cDesc.pending ? await cDesc.completion : cDesc).narration).toContain('Delete this unit?');
      const cOk = await kernel.handleUtterance('confirmar', { channel: 'voice', recognitionConfidence: 0.99 });
      expect((cOk.pending ? await cOk.completion : cOk).ok).toBe(true);
      expect(cInvoke).toHaveBeenCalledWith('confirm', {});
      expect(cState.isOpen).toBe(false);

      // Voice Settings now active
      await kernel.handleUtterance('use whisper', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(vState.engine).toBe('whisper');
      await kernel.handleUtterance('faster', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(vState.speed).toBe(1.25);
      await kernel.handleUtterance('close', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(vState.isOpen).toBe(false);

      // Text Settings now active
      await kernel.handleUtterance('warm theme', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(tState.readingTheme).toBe('warm');
      await kernel.handleUtterance('dyslexia font', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(tState.fontId).toBe('dyslexia');
      await kernel.handleUtterance('reading ruler', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(tState.readingRuler).toBe(true);
      await kernel.handleUtterance('close', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(tState.isOpen).toBe(false);
    } finally {
      unConfirm();
      unVoice();
      unText();
    }
  });

  it('operates prompt-dialog (priority 149) with text entry, validation, private password masking, and choice selection', async () => {
    const pState = {
      isOpen: true,
      title: 'Rename Unit',
      message: 'Enter a unit name:',
      defaultValue: 'Unit 1',
      inputType: 'text',
      choices: [],
    };
    const submitted = [];
    const pInvoke = vi.fn(async (action, params) => {
      if (action === 'submit') {
        if (params.value === 'bad') return { ok: false, narration: 'Name is invalid.' };
        submitted.push(params.value);
        pState.isOpen = false;
        return true;
      }
      if (action === 'cancel') { pState.isOpen = false; return true; }
      return false;
    });
    const unPrompt = AC.registerCommandScope(AC.createPromptDialogAdapter({
      id: 'prompt-dialog-test',
      priority: 149,
      getState: () => pState,
      invoke: pInvoke,
    }));
    try {
      const kernel = AC.createCommandKernel(() => ({ isTeacherMode: true }), { channel: 'voice' });

      const desc = await kernel.handleUtterance('where am I', { channel: 'voice', recognitionConfidence: 0.99 });
      expect((desc.pending ? await desc.completion : desc).narration).toContain('Enter a unit name');

      // Validation error keeps dialog open and reports honestly
      const bad = await kernel.handleUtterance('enter bad', { channel: 'voice', recognitionConfidence: 0.99 });
      const badDone = bad.pending ? await bad.completion : bad;
      expect(badDone.ok).toBe(false);
      expect(badDone.narration).toContain('invalid');
      expect(pState.isOpen).toBe(true);

      // Valid text entry submits and closes
      const ok = await kernel.handleUtterance('enter Solar Systems Unit', { channel: 'voice', recognitionConfidence: 0.99 });
      expect((ok.pending ? await ok.completion : ok).ok).toBe(true);
      expect(submitted[0]).toBe('Solar Systems Unit');
      expect(pState.isOpen).toBe(false);

      // Radio choices mode picks by ordinal or label
      pState.isOpen = true;
      pState.choices = [{ value: 'a', label: 'Keep existing' }, { value: 'b', label: 'Start fresh' }];
      const pick = await kernel.handleUtterance('choose option 2', { channel: 'voice', recognitionConfidence: 0.99 });
      expect((pick.pending ? await pick.completion : pick).narration).toContain('Start fresh');
      expect(submitted[1]).toBe('b');
    } finally {
      unPrompt();
    }
  });

  it('operates study-timer-dialog (priority 134) and global direct-act voice engine commands across all roles', async () => {
    const tState = { isOpen: true, running: false, timeLeft: 900, duration: 900, taskLabel: '' };
    const tInvoke = vi.fn((action, params) => {
      if (action === 'start') tState.running = true;
      if (action === 'pause') tState.running = false;
      if (action === 'reset') { tState.running = false; tState.timeLeft = tState.duration; }
      if (action === 'setMinutes') { tState.duration = params.minutes * 60; tState.timeLeft = params.minutes * 60; tState.running = !!params.start; }
      if (action === 'extend') { tState.timeLeft += params.minutes * 60; tState.duration += params.minutes * 60; }
      if (action === 'setTask') tState.taskLabel = params.task;
      if (action === 'close') tState.isOpen = false;
      return true;
    });
    const unTimer = AC.registerCommandScope(AC.createStudyTimerDialogAdapter({
      id: 'study-timer-test',
      priority: 134,
      getState: () => tState,
      invoke: tInvoke,
    }));
    try {
      const kernel = AC.createCommandKernel(() => ({ isTeacherMode: false, commandAudience: 'student' }), { channel: 'voice' });

      await kernel.handleUtterance('set timer to 10 minutes', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(tState.duration).toBe(600);
      await kernel.handleUtterance('set task to Reading comprehension', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(tState.taskLabel).toBe('Reading comprehension');
      await kernel.handleUtterance('start timer', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(tState.running).toBe(true);
      await kernel.handleUtterance('add 5 minutes', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(tState.timeLeft).toBe(900);
      const left = await kernel.handleUtterance('how much time is left', { channel: 'voice', recognitionConfidence: 0.99 });
      expect((left.pending ? await left.completion : left).narration).toMatch(/15 minutes.*Reading comprehension/i);
      await kernel.handleUtterance('close timer', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(tState.isOpen).toBe(false);

      // Global direct-act voice engine commands work outside settings dialogs
      const engW = await kernel.handleUtterance('use on device whisper', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(engW.handled).toBe(true);
      expect(engW.confirmationRequired).toBeFalsy();
      expect(Voice.loadPreference().engine).toBe('whisper');

      const engA = await kernel.handleUtterance('use auto voice', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(engA.handled).toBe(true);
      expect(Voice.loadPreference().engine).toBe('auto');
    } finally {
      unTimer();
    }
  });

  it('supports direct-act voice_speed_up / voice_speed_down / voice_speed_reset and hands-free scroll_page_* commands across all roles', async () => {
    let speed = 1;
    const adjustVoiceSpeed = vi.fn((delta) => {
      speed = Math.round(Math.max(0.5, Math.min(2, speed + delta)) * 100) / 100;
      return speed;
    });
    const scrollToSpy = vi.fn();
    const origScrollTo = window.scrollTo;
    window.scrollTo = scrollToSpy;
    try {
      const kernel = AC.createCommandKernel(() => ({
        isTeacherMode: false,
        commandAudience: 'student',
        voiceSpeed: speed,
        adjustVoiceSpeed,
      }), { channel: 'voice' });

      const faster = await kernel.handleUtterance('speak faster', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(faster.handled).toBe(true);
      expect(faster.confirmationRequired).toBeFalsy();
      expect(speed).toBe(1.25);

      const reset = await kernel.handleUtterance('normal voice speed', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(reset.handled).toBe(true);
      expect(reset.confirmationRequired).toBeFalsy();
      expect(speed).toBe(1);

      const down = await kernel.handleUtterance('scroll down', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(down.handled).toBe(true);
      expect(down.confirmationRequired).toBeFalsy();
      expect(scrollToSpy).toHaveBeenCalled();

      const top = await kernel.handleUtterance('scroll to top', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(top.handled).toBe(true);
      expect(top.confirmationRequired).toBeFalsy();
    } finally {
      window.scrollTo = origScrollTo;
    }
  });

  it('operates notebook-overlay-dialog (priority 133) and source-generator-dialog (priority 131, mandatory confirmation on generate)', async () => {
    const openedEntries = [];
    const nState = {
      isOpen: true,
      entries: [
        { id: 'n1', type: 'note-taking', title: 'Photosynthesis Notes' },
        { id: 'n2', type: 'anchor-chart', title: 'Water Cycle Anchor' },
      ],
    };
    const unNotebook = AC.registerCommandScope(AC.createNotebookDialogAdapter({
      id: 'notebook-overlay-test',
      priority: 133,
      getState: () => nState,
      invoke: (action, params) => {
        if (action === 'open' && params.entry) { openedEntries.push(params.entry.id); nState.isOpen = false; return true; }
        if (action === 'close') { nState.isOpen = false; return true; }
        return false;
      },
    }));

    const sState = { isOpen: true, topic: '', level: '5th Grade', length: '250', tone: 'Informative', generating: false };
    const sGenerate = vi.fn(() => true);
    const unSource = AC.registerCommandScope(AC.createSourceGeneratorDialogAdapter({
      id: 'source-generator-test',
      priority: 131,
      getState: () => sState,
      invoke: (action, params) => {
        if (action === 'setTopic') { sState.topic = params.topic; return true; }
        if (action === 'setLevel') { sState.level = '6th Grade'; return sState.level; }
        if (action === 'setLength') { sState.length = '150'; return sState.length; }
        if (action === 'setTone') { sState.tone = 'Narrative'; return sState.tone; }
        if (action === 'generate') return sGenerate();
        if (action === 'close') { sState.isOpen = false; return true; }
        return false;
      },
    }));

    try {
      const kernel = AC.createCommandKernel(() => ({ isTeacherMode: true }), { channel: 'voice' });

      // Notebook (priority 133) outranks Source Generator (priority 131)
      const list = await kernel.handleUtterance('list entries', { channel: 'voice', recognitionConfidence: 0.99 });
      expect((list.pending ? await list.completion : list).narration).toContain('Photosynthesis Notes');

      const open2 = await kernel.handleUtterance('open entry 2', { channel: 'voice', recognitionConfidence: 0.99 });
      expect((open2.pending ? await open2.completion : open2).narration).toContain('Water Cycle Anchor');
      expect(openedEntries).toEqual(['n2']);
      expect(nState.isOpen).toBe(false);

      // Source Generator now active
      await kernel.handleUtterance('set topic to Rain Forest Food Webs', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(sState.topic).toBe('Rain Forest Food Webs');
      await kernel.handleUtterance('set level to 6th grade', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(sState.level).toBe('6th Grade');
      await kernel.handleUtterance('set length to short', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(sState.length).toBe('150');
      await kernel.handleUtterance('set tone to narrative', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(sState.tone).toBe('Narrative');

      // Generate passage requires mandatory confirmation
      const genOffer = await kernel.handleUtterance('generate passage', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(genOffer.confirmationRequired).toBe(true);
      expect(sGenerate).not.toHaveBeenCalled();

      const genOk = await kernel.handleUtterance('sí', { channel: 'voice', recognitionConfidence: 0.99 });
      expect((genOk.pending ? await genOk.completion : genOk).ok).toBe(true);
      expect(sGenerate).toHaveBeenCalledTimes(1);

      await kernel.handleUtterance('close', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(sState.isOpen).toBe(false);
    } finally {
      unNotebook();
      unSource();
    }
  });

  it('operates audit-close-confirm-dialog (priority 148) with mandatory confirmation on save and destructive discard', async () => {
    const state = { isOpen: true };
    const invoke = vi.fn((action) => {
      if (action === 'saveAndClose' || action === 'discardAndClose' || action === 'cancel') state.isOpen = false;
      return true;
    });
    const un = AC.registerCommandScope(AC.createAuditCloseConfirmAdapter({
      id: 'audit-close-test',
      priority: 148,
      getState: () => state,
      invoke,
    }));
    try {
      const kernel = AC.createCommandKernel(() => ({ isTeacherMode: true }), { channel: 'voice' });

      const desc = await kernel.handleUtterance('where am I', { channel: 'voice', recognitionConfidence: 0.99 });
      expect((desc.pending ? await desc.completion : desc).narration).toMatch(/Unsaved PDF remediation/i);

      // Discard requires mandatory confirmation
      const discardOffer = await kernel.handleUtterance('discard and close', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(discardOffer.confirmationRequired).toBe(true);
      expect(invoke).not.toHaveBeenCalled();

      await kernel.handleUtterance('cancelar', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(state.isOpen).toBe(true);

      // Save and close also requires confirmation
      const saveOffer = await kernel.handleUtterance('save and close', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(saveOffer.confirmationRequired).toBe(true);
      const saved = await kernel.handleUtterance('yes', { channel: 'voice', recognitionConfidence: 0.99 });
      expect((saved.pending ? await saved.completion : saved).ok).toBe(true);
      expect(invoke).toHaveBeenCalledWith('saveAndClose', {});
      expect(state.isOpen).toBe(false);
    } finally {
      un();
    }
  });

  it('operates export-menu-dialog (priority 129) with preview handoff and mandatory confirmation for QTI/IMS downloads', async () => {
    const state = { isOpen: true, hasContent: true, isQuiz: true };
    const calls = [];
    const un = AC.registerCommandScope(AC.createExportMenuDialogAdapter({
      id: 'export-menu-test',
      priority: 129,
      getState: () => state,
      invoke: (action, params) => {
        calls.push({ action, params });
        state.isOpen = false;
        return true;
      },
    }));
    try {
      const kernel = AC.createCommandKernel(() => ({ isTeacherMode: true }), { channel: 'voice' });

      // QTI download requires confirmation
      const qtiOffer = await kernel.handleUtterance('export qti', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(qtiOffer.confirmationRequired).toBe(true);
      expect(calls).toHaveLength(0);
      await kernel.handleUtterance('yes', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(calls[0]).toEqual({ action: 'exportQti', params: {} });

      // Reopen and hand off to Document Builder worksheet mode
      state.isOpen = true;
      const ws = await kernel.handleUtterance('worksheet', { channel: 'voice', recognitionConfidence: 0.99 });
      expect((ws.pending ? await ws.completion : ws).narration).toMatch(/Worksheet mode/i);
      expect(calls[1]).toEqual({ action: 'openPreview', params: { mode: 'worksheet' } });
    } finally {
      un();
    }
  });

  it('operates url-source-dialog (priority 128) for URL import, AI search, and result selection with mandatory confirmations', async () => {
    const state = {
      isOpen: true,
      isSearchMode: false,
      url: '',
      query: '',
      options: [
        { url: 'https://example.org/sunlight', title: 'Sunlight and Plants' },
        { url: 'https://example.org/water', title: 'Water Cycle Guide' },
      ],
      extracting: false,
    };
    const picked = [];
    const fetched = [];
    const searched = vi.fn(() => true);
    const un = AC.registerCommandScope(AC.createUrlSourceDialogAdapter({
      id: 'url-source-test',
      priority: 128,
      getState: () => state,
      invoke: (action, params) => {
        if (action === 'setUrl') { state.url = params.url; state.isSearchMode = false; return true; }
        if (action === 'setQuery') { state.query = params.query; state.isSearchMode = true; return true; }
        if (action === 'runSearch') return searched();
        if (action === 'pickResult') { picked.push(params.option.title); return true; }
        if (action === 'fetch') { fetched.push(params.url); state.isOpen = false; return true; }
        if (action === 'close') { state.isOpen = false; return true; }
        return false;
      },
    }));
    try {
      const kernel = AC.createCommandKernel(() => ({ isTeacherMode: true }), { channel: 'voice' });

      await kernel.handleUtterance('search for photosynthesis articles', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(state.query).toBe('photosynthesis articles');

      const searchOffer = await kernel.handleUtterance('run search', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(searchOffer.confirmationRequired).toBe(true);
      expect(searched).not.toHaveBeenCalled();
      await kernel.handleUtterance('yes', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(searched).toHaveBeenCalledTimes(1);

      const pick = await kernel.handleUtterance('open result 2', { channel: 'voice', recognitionConfidence: 0.99 });
      expect((pick.pending ? await pick.completion : pick).narration).toContain('Water Cycle Guide');
      expect(picked).toEqual(['Water Cycle Guide']);

      await kernel.handleUtterance('set url to example.org/lesson', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(state.url).toBe('https://example.org/lesson');

      const fetchOffer = await kernel.handleUtterance('import url', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(fetchOffer.confirmationRequired).toBe(true);
      expect(fetched).toHaveLength(0);
      await kernel.handleUtterance('sí', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(fetched).toEqual(['https://example.org/lesson']);
      expect(state.isOpen).toBe(false);
    } finally {
      un();
    }
  });

  it('hardens initWebSpeechCapture to stop immediately on audio-capture and trip after 3 consecutive network errors', () => {
    vi.useFakeTimers();
    const instances = [];
    class MockRec {
      constructor() {
        this.startCalls = 0;
        instances.push(this);
      }
      start() { this.startCalls += 1; }
      stop() {}
    }
    const origSR = window.SpeechRecognition;
    window.SpeechRecognition = MockRec;
    try {
      // 1. audio-capture stops immediately with no auto-restart
      const onError1 = vi.fn();
      const rec1 = Voice.initWebSpeechCapture({ restartOnEnd: true, onError: onError1 });
      expect(rec1.start()).toBe(true);
      const inst1 = instances[instances.length - 1];
      inst1.onerror({ error: 'audio-capture' });
      inst1.onend();
      vi.advanceTimersByTime(5000);
      expect(instances).toHaveLength(1);
      expect(onError1).toHaveBeenCalledTimes(1);

      // 2. network errors back off exponentially and stop after 3 consecutive errors
      const rec2 = Voice.initWebSpeechCapture({ restartOnEnd: true, onError: vi.fn() });
      expect(rec2.start()).toBe(true);
      // Error 1 -> backs off 350ms, restarts
      instances[instances.length - 1].onerror({ error: 'network' });
      instances[instances.length - 1].onend();
      vi.advanceTimersByTime(100);
      expect(instances).toHaveLength(2);
      vi.advanceTimersByTime(300);
      expect(instances).toHaveLength(3);
      // Error 2 -> backs off 700ms, restarts
      instances[instances.length - 1].onerror({ error: 'network' });
      instances[instances.length - 1].onend();
      vi.advanceTimersByTime(500);
      expect(instances).toHaveLength(3);
      vi.advanceTimersByTime(250);
      expect(instances).toHaveLength(4);
      // Error 3 -> circuit breaker trips; no more restarts
      instances[instances.length - 1].onerror({ error: 'network' });
      instances[instances.length - 1].onend();
      vi.advanceTimersByTime(5000);
      expect(instances).toHaveLength(4);
    } finally {
      window.SpeechRecognition = origSR;
      vi.useRealTimers();
    }
  });

  it('prevents where_is from hijacking exact command labels/aliases like "find a resource online" and "show me around"', async () => {
    const openSourceUrl = vi.fn();
    const startAppTour = vi.fn();
    const whereIs = vi.fn(() => 'Spotlighted something');
    const ctx = {
      isTeacherMode: true,
      openSourceUrl,
      startAppTour,
      whereIs,
    };

    const r1 = await AC.routeUtterance(ctx, 'find a resource online');
    expect(r1.commandId).toBe('open_source_url');
    expect(whereIs).not.toHaveBeenCalled();

    const r2 = await AC.routeUtterance(ctx, 'show me around');
    expect(r2.commandId).toBe('app_tour');
    expect(whereIs).not.toHaveBeenCalled();

    // True visual lookup still routes cleanly to where_is
    const r3 = await AC.routeUtterance(ctx, 'where is the export button');
    expect(r3.commandId).toBe('where_is');
    expect(whereIs).toHaveBeenCalledWith('export button');
  });

  it('operates read-this-page-dialog (priority 127) and student-signals-dialog (priority 126) cleanly in EN + ES', async () => {
    const rtpState = { isOpen: true, playbackState: 'playing' };
    const rtpCalls = [];
    const unRtp = AC.registerCommandScope(AC.createReadThisPageDialogAdapter({
      id: 'read-this-page-test',
      priority: 127,
      getState: () => rtpState,
      invoke: (action) => {
        rtpCalls.push(action);
        if (action === 'pause') rtpState.playbackState = 'paused';
        if (action === 'resume' || action === 'play') rtpState.playbackState = 'playing';
        if (action === 'close') rtpState.isOpen = false;
        return true;
      },
    }));

    const sigState = { isOpen: true, hasActiveSession: true, currentSignal: '' };
    const sigCalls = [];
    const unSig = AC.registerCommandScope(AC.createStudentSignalsDialogAdapter({
      id: 'student-signals-test',
      priority: 126,
      getState: () => sigState,
      invoke: (action, params) => {
        sigCalls.push({ action, params });
        if (action === 'send') sigState.currentSignal = params.signal;
        if (action === 'clear') sigState.currentSignal = '';
        if (action === 'close') sigState.isOpen = false;
        return true;
      },
    }));

    try {
      const kernel = AC.createCommandKernel(() => ({ isTeacherMode: false, commandAudience: 'student' }), { channel: 'voice' });

      // ReadThisPage (127) outranks StudentSignals (126)
      await kernel.handleUtterance('pause', { channel: 'voice', recognitionConfidence: 0.99 });
      await kernel.handleUtterance('next', { channel: 'voice', recognitionConfidence: 0.99 });
      await kernel.handleUtterance('repetir', { channel: 'voice', recognitionConfidence: 0.99 });
      await kernel.handleUtterance('close reader', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(rtpCalls).toEqual(['pause', 'next', 'repeat', 'close']);
      expect(rtpState.isOpen).toBe(false);

      // StudentSignals now active
      const s1 = await kernel.handleUtterance('slow down', { channel: 'voice', recognitionConfidence: 0.99 });
      expect((s1.pending ? await s1.completion : s1).narration).toContain('Please slow down');
      expect(sigState.currentSignal).toBe('slow');
      await kernel.handleUtterance('clear signal', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(sigState.currentSignal).toBe('');
      await kernel.handleUtterance('cerrar', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(sigState.isOpen).toBe(false);
    } finally {
      unRtp();
      unSig();
    }
  });

  it('keeps confirmation and fallback controls in the host and loads the voice UI on demand', () => {
    const host = readFileSync(resolve(process.cwd(), 'AlloFlowANTI.txt'), 'utf8');
    const view = readFileSync(resolve(process.cwd(), 'view_voice_commands_source.jsx'), 'utf8');
    expect(host).toContain('moduleKey="VoiceCommandsView" loaderName="__alloLazyVoiceCommandsView"');
    expect(host).toContain('data-voice-confirm-no="true"');
    expect(host).toContain('onClick={stopVoice}');
    expect(view).toContain('min-h-11');
    expect(view).not.toContain('fixed bottom-24 left-4 z-[11500]');
    expect(host).not.toContain('fixed bottom-24 left-4 z-[11500]');
    expect(host).toContain('data-voice-error-banner="true"');
    expect(view).toContain('data-voice-global-dock="true"');
    expect(view).toContain('data-voice-review-strip="true"');
    expect(host).toContain('data-help-key="voice_skip_audio"');
    expect(host).toContain('aria-keyshortcuts="Space"');
    expect(view).toContain('data-voice-help-modal="true"');
  });

  it('supports direct-act open_voice_help command and voice-help-dialog (priority 147) across all roles', async () => {
    const events = [];
    const onHelp = (ev) => events.push(ev.detail);
    window.addEventListener('alloflow:voice-help', onHelp);
    const hState = { isOpen: false, screenActions: ['read this page', 'open text settings'] };
    const unHelp = AC.registerCommandScope(AC.createVoiceHelpDialogAdapter({
      id: 'voice-help-test',
      priority: 147,
      getState: () => hState,
      invoke: (action) => { if (action === 'close') { hState.isOpen = false; return true; } return false; },
    }));
    try {
      const kernel = AC.createCommandKernel(() => ({ isTeacherMode: false, commandAudience: 'student' }), { channel: 'voice' });

      const openRes = await kernel.handleUtterance('show voice commands', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(openRes.handled).toBe(true);
      expect(openRes.confirmationRequired).toBeFalsy();
      expect(events).toEqual([{ open: true }]);

      hState.isOpen = true;
      const readRes = await kernel.handleUtterance('read commands', { channel: 'voice', recognitionConfidence: 0.99 });
      expect((readRes.pending ? await readRes.completion : readRes).narration).toContain('read this page');

      const closeRes = await kernel.handleUtterance('close', { channel: 'voice', recognitionConfidence: 0.99 });
      expect((closeRes.pending ? await closeRes.completion : closeRes).narration).toMatch(/Closed Voice Commands guide/i);
      expect(hState.isOpen).toBe(false);
    } finally {
      unHelp();
      window.removeEventListener('alloflow:voice-help', onHelp);
    }
  });

  it('operates project-settings-dialog (priority 125) for safe learner support toggles and presets', async () => {
    const pState = {
      isOpen: true,
      allowDictation: true,
      allowSocraticTutor: true,
      allowFreeResponse: true,
      adventureEnabled: true,
      workStoryEnabled: false,
      hideStudentAiFeatures: false,
    };
    const presets = [];
    const unProj = AC.registerCommandScope(AC.createProjectSettingsDialogAdapter({
      id: 'project-settings-test',
      priority: 125,
      getState: () => pState,
      invoke: (action, params) => {
        if (action === 'setSetting') { pState[params.key] = !!params.value; return true; }
        if (action === 'applyPreset') {
          presets.push(params.preset);
          if (params.preset === 'guided') pState.allowFreeResponse = false;
          return true;
        }
        if (action === 'close') { pState.isOpen = false; return true; }
        return false;
      },
    }));
    try {
      const kernel = AC.createCommandKernel(() => ({ isTeacherMode: true }), { channel: 'voice' });

      const read = await kernel.handleUtterance('read project settings', { channel: 'voice', recognitionConfidence: 0.99 });
      expect((read.pending ? await read.completion : read).narration).toMatch(/Dictation: on.*Work Story: off/i);

      await kernel.handleUtterance('turn on work story', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(pState.workStoryEnabled).toBe(true);

      await kernel.handleUtterance('turn off dictation', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(pState.allowDictation).toBe(false);

      await kernel.handleUtterance('guided preset', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(presets).toEqual(['guided']);
      expect(pState.allowFreeResponse).toBe(false);

      await kernel.handleUtterance('cerrar', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(pState.isOpen).toBe(false);
    } finally {
      unProj();
    }
  });

  it('tracks transient privacy-filtered last heard phrase via voice_last_heard without persisting or leaking secrets', async () => {
    const loop = AC.createVoiceLoop(() => ({ isTeacherMode: true, voiceSpeakReplies: false }), {});
    const origLoop = window.__alloVoiceLoop;
    const ctxBase = { isTeacherMode: false, commandAudience: 'student' };
    try {
      window.__alloVoiceLoop = { getLastHeard: () => ({ text: '', redacted: false }) };
      const kernel = AC.createCommandKernel(() => ctxBase, { channel: 'voice' });
      const emptyRes = await kernel.handleUtterance('what did you hear', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(emptyRes.handled).toBe(true);
      expect(emptyRes.confirmationRequired).toBeFalsy();
      expect(emptyRes.narration).toMatch(/have not heard a spoken phrase/i);

      window.__alloVoiceLoop = { getLastHeard: () => ({ text: 'bigger text', redacted: false }) };
      const safeRes = await kernel.handleUtterance('what did you hear', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(safeRes.narration).toContain('bigger text');

      window.__alloVoiceLoop = { getLastHeard: () => ({ text: '', redacted: true }) };
      const redRes = await kernel.handleUtterance('qué escuchaste', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(redRes.narration).toMatch(/private|privada/i);

      // Defensive redaction even if a caller somehow returned a secret-shaped string
      window.__alloVoiceLoop = { getLastHeard: () => ({ text: 'my api key is AIzaSyD12345678901234567890123456789', redacted: false }) };
      const guardRes = await kernel.handleUtterance('last heard', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(guardRes.narration).toMatch(/private/i);
      expect(guardRes.narration).not.toContain('AIzaSy');

      // Controller exposes getLastHeard() and clears cleanly on stop()
      expect(typeof loop.getLastHeard).toBe('function');
      expect(loop.getLastHeard()).toEqual({ text: '', redacted: false });
      loop.stop();
      expect(loop.getLastHeard()).toEqual({ text: '', redacted: false });
    } finally {
      window.__alloVoiceLoop = origLoop;
    }
  });

  it('operates ai-setup-dialog (priority 124) with strict zero API key disclosure and Canvas recovery support', async () => {
    const state = {
      isOpen: true,
      isCanvasEnv: false,
      providerLabel: 'Gemini',
      modelName: 'gemini-2.5-flash',
      hasKeyConfigured: true,
      canOpenRecovery: false,
    };
    const calls = [];
    const unAi = AC.registerCommandScope(AC.createAiSetupDialogAdapter({
      id: 'ai-setup-test',
      priority: 124,
      getState: () => state,
      invoke: (action) => {
        calls.push(action);
        if (action === 'close' || action === 'openRecovery') state.isOpen = false;
        return true;
      },
    }));
    try {
      const kernel = AC.createCommandKernel(() => ({ isTeacherMode: true }), { channel: 'voice' });
      const desc = await kernel.handleUtterance('read AI status', { channel: 'voice', recognitionConfidence: 0.99 });
      const narration = (desc.pending ? await desc.completion : desc).narration;
      expect(narration).toMatch(/Provider: Gemini, model gemini-2\.5-flash/i);
      expect(narration).toMatch(/never spoken aloud/i);

      state.isCanvasEnv = true;
      state.canOpenRecovery = true;
      const rec = await kernel.handleUtterance('open recovery', { channel: 'voice', recognitionConfidence: 0.99 });
      expect((rec.pending ? await rec.completion : rec).narration).toMatch(/recovery manager/i);
      expect(calls).toEqual(['openRecovery']);

      state.isOpen = true;
      const closeRes = await kernel.handleUtterance('cerrar', { channel: 'voice', recognitionConfidence: 0.99 });
      expect((closeRes.pending ? await closeRes.completion : closeRes).ok).toBe(true);
      expect(state.isOpen).toBe(false);
    } finally {
      unAi();
    }
  });

  it('operates hints-notifications-dialog (priority 123) with privacy filtering, hint apply, and mandatory clear confirmation', async () => {
    const state = {
      isOpen: true,
      hints: [
        { id: 'h1', tool: 'glossary', text: 'Try adding a visual glossary for key terms.' },
        { id: 'h2', tool: 'quiz', text: 'Add a quick formative check.' },
      ],
      messages: [
        { id: 'm1', type: 'info', message: 'Reading theme set to warm.' },
        { id: 'm2', type: 'warning', message: 'my password is secretpassword123' },
      ],
    };
    const applied = [];
    const cleared = vi.fn(() => { state.messages = []; return true; });
    const unHints = AC.registerCommandScope(AC.createHintsNotificationsDialogAdapter({
      id: 'hints-modal-test',
      priority: 123,
      getState: () => state,
      invoke: (action, params) => {
        if (action === 'applyHint') { applied.push(params.index); return true; }
        if (action === 'clearMessages') return cleared();
        if (action === 'close') { state.isOpen = false; return true; }
        return false;
      },
    }));
    try {
      const kernel = AC.createCommandKernel(() => ({ isTeacherMode: false, commandAudience: 'student' }), { channel: 'voice' });

      // Private message is filtered out before narration
      const msgs = await kernel.handleUtterance('read messages', { channel: 'voice', recognitionConfidence: 0.99 });
      const msgNar = (msgs.pending ? await msgs.completion : msgs).narration;
      expect(msgNar).toContain('Reading theme set to warm.');
      expect(msgNar).not.toContain('secretpassword123');

      const hints = await kernel.handleUtterance('read hints', { channel: 'voice', recognitionConfidence: 0.99 });
      expect((hints.pending ? await hints.completion : hints).narration).toContain('visual glossary');

      const applyRes = await kernel.handleUtterance('apply hint 2', { channel: 'voice', recognitionConfidence: 0.99 });
      expect((applyRes.pending ? await applyRes.completion : applyRes).ok).toBe(true);
      expect(applied).toEqual([1]);

      // Clearing message history is destructive -> mandatory confirmation
      const clearOffer = await kernel.handleUtterance('clear messages', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(clearOffer.confirmationRequired).toBe(true);
      expect(cleared).not.toHaveBeenCalled();
      await kernel.handleUtterance('yes', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(cleared).toHaveBeenCalledTimes(1);

      await kernel.handleUtterance('close', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(state.isOpen).toBe(false);
    } finally {
      unHints();
    }
  });

  it('operates info-modal-dialog (priority 122) and visual-supports-dialog (priority 121) cleanly in EN + ES', async () => {
    const infoState = { isOpen: true, tab: 'about' };
    const unInfo = AC.registerCommandScope(AC.createInfoModalDialogAdapter({
      id: 'info-modal-test',
      priority: 122,
      getState: () => infoState,
      invoke: (action, params) => {
        if (action === 'setTab') { infoState.tab = params.tab; return true; }
        if (action === 'close') { infoState.isOpen = false; return true; }
        return false;
      },
    }));
    const vsState = { isOpen: true, tab: 'boards' };
    const unVs = AC.registerCommandScope(AC.createVisualSupportsDialogAdapter({
      id: 'visual-supports-test',
      priority: 121,
      getState: () => vsState,
      invoke: (action, params) => {
        if (action === 'setTab') { vsState.tab = params.tab; return true; }
        if (action === 'close') { vsState.isOpen = false; return true; }
        return false;
      },
    }));
    try {
      const kernel = AC.createCommandKernel(() => ({ isTeacherMode: false, commandAudience: 'student' }), { channel: 'voice' });

      // InfoModal (122) outranks VisualSupports (121)
      await kernel.handleUtterance('privacy tab', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(infoState.tab).toBe('privacy');
      await kernel.handleUtterance('codigo abierto', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(infoState.tab).toBe('opensource');
      await kernel.handleUtterance('close', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(infoState.isOpen).toBe(false);

      // VisualSupports now active
      const vsDesc = await kernel.handleUtterance('where am I', { channel: 'voice', recognitionConfidence: 0.99 });
      expect((vsDesc.pending ? await vsDesc.completion : vsDesc).narration).toMatch(/Visual Supports is open/i);
      await kernel.handleUtterance('visual schedules', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(vsState.tab).toBe('schedules');
      await kernel.handleUtterance('tableros', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(vsState.tab).toBe('boards');
      await kernel.handleUtterance('close visual supports', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(vsState.isOpen).toBe(false);
    } finally {
      unInfo();
      unVs();
    }
  });

  it('supports direct-act open_hints_messages, open_xp_progress, and open_app_info across all roles', async () => {
    const opened = [];
    const onOpen = (ev) => opened.push(ev.detail && ev.detail.modal);
    window.addEventListener('alloflow:voice-open-modal', onOpen);
    try {
      const kernel = AC.createCommandKernel(() => ({ isTeacherMode: false, commandAudience: 'student' }), { channel: 'voice' });

      const r1 = await kernel.handleUtterance('open recent messages', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(r1.handled).toBe(true);
      expect(r1.confirmationRequired).toBeFalsy();

      const r2 = await kernel.handleUtterance('open my xp', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(r2.handled).toBe(true);
      expect(r2.confirmationRequired).toBeFalsy();

      const r3 = await kernel.handleUtterance('about alloflow', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(r3.handled).toBe(true);
      expect(r3.confirmationRequired).toBeFalsy();

      expect(opened).toEqual(['hints', 'xp', 'info']);
    } finally {
      window.removeEventListener('alloflow:voice-open-modal', onOpen);
    }
  });

  it('operates xp-progress-dialog (priority 119) with level/XP summary and privacy-filtered history in EN + ES', async () => {
    const state = {
      isOpen: true,
      level: 3,
      totalPoints: 240,
      currentLevelXP: 40,
      nextLevelXP: 100,
      progressPercent: 40,
      history: [
        { activity: 'Completed Glossary Check', points: 25 },
        { activity: 'my password is secretpassword999', points: 10 },
      ],
    };
    const unXp = AC.registerCommandScope(AC.createXpProgressDialogAdapter({
      id: 'xp-progress-test',
      priority: 119,
      getState: () => state,
      invoke: (action) => { if (action === 'close') { state.isOpen = false; return true; } return false; },
    }));
    try {
      const kernel = AC.createCommandKernel(() => ({ isTeacherMode: false, commandAudience: 'student' }), { channel: 'voice' });

      const desc = await kernel.handleUtterance('read progress', { channel: 'voice', recognitionConfidence: 0.99 });
      expect((desc.pending ? await desc.completion : desc).narration).toMatch(/Level 3, 240 total XP, 40% progress\. 60 XP remaining to Level 4/i);

      const hist = await kernel.handleUtterance('read history', { channel: 'voice', recognitionConfidence: 0.99 });
      const histNar = (hist.pending ? await hist.completion : hist).narration;
      expect(histNar).toContain('Completed Glossary Check');
      expect(histNar).not.toContain('secretpassword999');

      await kernel.handleUtterance('cerrar', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(state.isOpen).toBe(false);
    } finally {
      unXp();
    }
  });

  it('operates udl-guide-dialog (priority 118) for reading replies, asking questions safely, expanding, and confirmed save', async () => {
    const state = {
      isOpen: true,
      messages: [
        { role: 'user', text: 'How can I scaffold reading?' },
        { role: 'model', text: 'Try chunked paragraphs with visual vocabulary anchors.' },
      ],
      isProcessing: false,
      isExpanded: false,
      canSaveAdvice: true,
    };
    const asked = [];
    const saved = [];
    const unUdl = AC.registerCommandScope(AC.createUdlGuideDialogAdapter({
      id: 'udl-guide-test',
      priority: 118,
      getState: () => state,
      invoke: (action, params) => {
        if (action === 'ask') { asked.push(params.question); return true; }
        if (action === 'toggleExpand') { state.isExpanded = !state.isExpanded; return true; }
        if (action === 'save') { saved.push(params.mode); return true; }
        if (action === 'close') { state.isOpen = false; return true; }
        return false;
      },
    }));
    try {
      const kernel = AC.createCommandKernel(() => ({ isTeacherMode: true }), { channel: 'voice' });

      const reply = await kernel.handleUtterance('read last reply', { channel: 'voice', recognitionConfidence: 0.99 });
      expect((reply.pending ? await reply.completion : reply).narration).toContain('visual vocabulary anchors');

      await kernel.handleUtterance('ask add sentence frames for fifth grade', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(asked).toEqual(['add sentence frames for fifth grade']);

      // Rejects secret-shaped questions
      const blocked = await kernel.handleUtterance('ask my api key is AIzaSyD12345678901234567890123456789', { channel: 'voice', recognitionConfidence: 0.99 });
      expect((blocked.pending ? await blocked.completion : blocked).ok).toBe(false);
      expect(asked).toHaveLength(1);

      await kernel.handleUtterance('expand', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(state.isExpanded).toBe(true);

      // Saving chat requires mandatory confirmation
      const saveOffer = await kernel.handleUtterance('save chat', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(saveOffer.confirmationRequired).toBe(true);
      expect(saved).toHaveLength(0);
      await kernel.handleUtterance('yes', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(saved).toEqual(['full']);

      await kernel.handleUtterance('close guide', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(state.isOpen).toBe(false);
    } finally {
      unUdl();
    }
  });

  it('operates class-session-dialog (priority 117) and end-session-preview-dialog (priority 146) with strict privacy and destructive guards', async () => {
    const sessState = { isOpen: true, connectedCount: 14, isMailboxSession: false, mode: 'sync', canOpenGroups: true, canToggleMode: true };
    const endState = { isOpen: false, connectedCount: 14, busy: false };
    const calls = [];
    const unSess = AC.registerCommandScope(AC.createClassSessionDialogAdapter({
      id: 'class-session-test',
      priority: 117,
      getState: () => sessState,
      invoke: (action) => {
        calls.push('sess:' + action);
        if (action === 'requestEnd') endState.isOpen = true;
        if (action === 'close') sessState.isOpen = false;
        return true;
      },
    }));
    const unEnd = AC.registerCommandScope(AC.createEndSessionPreviewDialogAdapter({
      id: 'end-session-test',
      priority: 146,
      getState: () => endState,
      invoke: (action) => {
        calls.push('end:' + action);
        endState.isOpen = false;
        if (action === 'completeEnd') sessState.isOpen = false;
        return true;
      },
    }));
    try {
      const kernel = AC.createCommandKernel(() => ({ isTeacherMode: true }), { channel: 'voice' });

      const status = await kernel.handleUtterance('session status', { channel: 'voice', recognitionConfidence: 0.99 });
      expect((status.pending ? await status.completion : status).narration).toMatch(/14 connected students, teacher-paced mode/i);

      await kernel.handleUtterance('open groups', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(calls).toEqual(['sess:openGroups']);

      // Switching mode requires confirmation
      const modeOffer = await kernel.handleUtterance('switch pacing mode', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(modeOffer.confirmationRequired).toBe(true);
      await kernel.handleUtterance('yes', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(calls).toContain('sess:toggleMode');

      // Requesting end session requires confirmation, then hands off to EndSessionPreview (146 > 117)
      const endOffer = await kernel.handleUtterance('end session', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(endOffer.confirmationRequired).toBe(true);
      await kernel.handleUtterance('yes', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(endState.isOpen).toBe(true);

      // EndSessionPreview (146) now owns the floor over ClassSession (117)
      const endDesc = await kernel.handleUtterance('read summary', { channel: 'voice', recognitionConfidence: 0.99 });
      expect((endDesc.pending ? await endDesc.completion : endDesc).narration).toMatch(/End Live Session review is open.*14 connected students/i);

      const finalOffer = await kernel.handleUtterance('end session now', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(finalOffer.confirmationRequired).toBe(true);
      expect(calls).not.toContain('end:completeEnd');
      await kernel.handleUtterance('sí', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(calls).toContain('end:completeEnd');
      expect(endState.isOpen).toBe(false);
      expect(sessState.isOpen).toBe(false);
    } finally {
      unSess();
      unEnd();
    }
  });

  it('operates learning-hub-dialog (priority 116) across all roles in EN + ES', async () => {
    const state = { isOpen: true };
    const opened = [];
    const unLh = AC.registerCommandScope(AC.createLearningHubDialogAdapter({
      id: 'learning-hub-test',
      priority: 116,
      getState: () => state,
      invoke: (action, params) => {
        if (action === 'openTool') { opened.push(params.tool); state.isOpen = false; return true; }
        if (action === 'close') { state.isOpen = false; return true; }
        return false;
      },
    }));
    try {
      const kernel = AC.createCommandKernel(() => ({ isTeacherMode: false, commandAudience: 'student' }), { channel: 'voice' });
      const desc = await kernel.handleUtterance('list tools', { channel: 'voice', recognitionConfidence: 0.99 });
      expect((desc.pending ? await desc.completion : desc).narration).toMatch(/Learning Hub is open with 13 studios/i);

      await kernel.handleUtterance('biblioteca', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(opened).toEqual(['readingLibrary']);
      expect(state.isOpen).toBe(false);

      state.isOpen = true;
      await kernel.handleUtterance('test prep', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(opened).toEqual(['readingLibrary', 'testPrep']);

      state.isOpen = true;
      await kernel.handleUtterance('cerrar', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(state.isOpen).toBe(false);
    } finally {
      unLh();
    }
  });

  it('operates educator-hub-dialog (priority 115) with strict teacher-only gating for Family/Independent roles', async () => {
    const state = { isOpen: true, isTeacherOnly: false };
    const opened = [];
    const unEh = AC.registerCommandScope(AC.createEducatorHubDialogAdapter({
      id: 'educator-hub-test',
      priority: 115,
      getState: () => state,
      invoke: (action, params) => {
        if (action === 'openTool') { opened.push(params.tool); state.isOpen = false; return true; }
        if (action === 'close') { state.isOpen = false; return true; }
        return false;
      },
    }));
    try {
      const parentKernel = AC.createCommandKernel(() => ({ isTeacherMode: true, isParentMode: true }), { channel: 'voice' });

      // Family/Parent cannot open teacher-only Class Analytics
      const denied = await parentKernel.handleUtterance('class analytics', { channel: 'voice', recognitionConfidence: 0.99 });
      expect((denied.pending ? await denied.completion : denied).ok).toBe(false);
      expect(opened).toEqual([]);
      expect(state.isOpen).toBe(true);

      // Family/Parent CAN open shared Accessibility Lab
      await parentKernel.handleUtterance('accessibility lab', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(opened).toEqual(['accessibilityLab']);

      // Teacher CAN open teacher-only Class Analytics
      state.isOpen = true;
      state.isTeacherOnly = true;
      const teacherKernel = AC.createCommandKernel(() => ({ isTeacherMode: true }), { channel: 'voice' });
      await teacherKernel.handleUtterance('class analytics', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(opened).toEqual(['accessibilityLab', 'classAnalytics']);
    } finally {
      unEh();
    }
  });

  it('operates group-session-dialog (priority 114) with zero student PII and confirmed group creation', async () => {
    const state = {
      isOpen: true,
      groups: [
        { id: 'g1', name: 'Red Team', memberCount: 4 },
        { id: 'g2', name: 'Blue Team', memberCount: 5 },
      ],
    };
    const created = [];
    const unGrp = AC.registerCommandScope(AC.createGroupSessionDialogAdapter({
      id: 'group-session-test',
      priority: 114,
      getState: () => state,
      invoke: (action, params) => {
        if (action === 'createGroup') { created.push(params.name); return true; }
        if (action === 'close') { state.isOpen = false; return true; }
        return false;
      },
    }));
    try {
      const kernel = AC.createCommandKernel(() => ({ isTeacherMode: true }), { channel: 'voice' });
      const list = await kernel.handleUtterance('list groups', { channel: 'voice', recognitionConfidence: 0.99 });
      expect((list.pending ? await list.completion : list).narration).toMatch(/2 class groups: Red Team \(4 students\), Blue Team \(5 students\)/i);

      // Group creation requires confirmation
      const createOffer = await kernel.handleUtterance('create group Green Team', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(createOffer.confirmationRequired).toBe(true);
      expect(created).toEqual([]);
      await kernel.handleUtterance('yes', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(created).toEqual(['Green Team']);

      await kernel.handleUtterance('close groups', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(state.isOpen).toBe(false);
    } finally {
      unGrp();
    }
  });

  it('operates storybook-export-dialog (priority 113) with mandatory confirmation for full and text-only exports', async () => {
    const state = { isOpen: true, isProcessing: false };
    const exportsRun = [];
    const unSb = AC.registerCommandScope(AC.createStorybookExportDialogAdapter({
      id: 'storybook-export-test',
      priority: 113,
      getState: () => state,
      invoke: (action, params) => {
        if (action === 'export') { exportsRun.push(params); return true; }
        if (action === 'close') { state.isOpen = false; return true; }
        return false;
      },
    }));
    try {
      const kernel = AC.createCommandKernel(() => ({ isTeacherMode: false, commandAudience: 'student' }), { channel: 'voice' });

      const textOffer = await kernel.handleUtterance('export text only', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(textOffer.confirmationRequired).toBe(true);
      expect(exportsRun).toHaveLength(0);
      await kernel.handleUtterance('yes', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(exportsRun[0]).toEqual({ includeImages: false, includeNarration: false });

      const fullOffer = await kernel.handleUtterance('export storybook', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(fullOffer.confirmationRequired).toBe(true);
      await kernel.handleUtterance('sí', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(exportsRun[1]).toEqual({ includeImages: true, includeNarration: true });

      await kernel.handleUtterance('close', { channel: 'voice', recognitionConfidence: 0.99 });
      expect(state.isOpen).toBe(false);
    } finally {
      unSb();
    }
  });
});
