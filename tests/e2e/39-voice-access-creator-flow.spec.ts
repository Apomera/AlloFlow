import { expect, Page, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

type VoiceWindow = Window & {
  __alloLastCommandNarration?: string;
  __alloVoiceLoop?: {
    getState?: () => { confirmation?: { commandId?: string } | null };
  };
  AlloFlowVoice?: {
    getActiveVoiceSessionStatus?: () => { owner?: string | null; state?: string } | null;
  };
  __voiceE2E?: {
    afterBootstrap: boolean;
    emit: (text: string, confidence?: number) => boolean;
    emitInterim: (text: string) => boolean;
    canSpeak: () => boolean;
    inputEvents: Array<{ type: string; key: string }>;
    spoken: string[];
    transcripts: string[];
  };
};

async function installDeterministicCreatorVoiceBrowser(page: Page): Promise<void> {
  await page.addInitScript(() => {
    type RecognitionHandler = ((event?: any) => void) | null;

    class MockSpeechRecognition {
      static instances: MockSpeechRecognition[] = [];
      continuous = false;
      interimResults = false;
      lang = 'en-US';
      onstart: RecognitionHandler = null;
      onend: RecognitionHandler = null;
      onerror: RecognitionHandler = null;
      onresult: RecognitionHandler = null;
      onspeechstart: RecognitionHandler = null;
      onspeechend: RecognitionHandler = null;
      private started = false;

      constructor() { MockSpeechRecognition.instances.push(this); }
      start() {
        if (this.started) return;
        this.started = true;
        queueMicrotask(() => { if (this.started && typeof this.onstart === 'function') this.onstart({ type: 'start' }); });
      }
      stop() {
        const shouldEnd = this.started;
        this.started = false;
        if (shouldEnd) queueMicrotask(() => this.onend?.({ type: 'end' }));
      }
      abort() { this.stop(); }
      isStarted() { return this.started; }
      emit(text: string, confidence: number) {
        if (!this.started || typeof this.onresult !== 'function') return false;
        const result: any = [{ transcript: text, confidence }];
        result.isFinal = true;
        const results: any = [result];
        results.item = (index: number) => results[index];
        this.onspeechstart?.({ type: 'speechstart' });
        this.onresult({ results, resultIndex: 0 });
        this.onspeechend?.({ type: 'speechend' });
        return true;
      }
      emitInterim(text: string) {
        if (!this.started || typeof this.onresult !== 'function') return false;
        const result: any = [{ transcript: text, confidence: 0.5 }];
        result.isFinal = false;
        const results: any = [result];
        results.item = (index: number) => results[index];
        this.onspeechstart?.({ type: 'speechstart' });
        this.onresult({ results, resultIndex: 0 });
        return true;
      }
      static active() {
        return [...MockSpeechRecognition.instances].reverse().find((i) => i.isStarted()) || null;
      }
    }

    class MockSpeechSynthesisUtterance {
      text: string;
      lang = '';
      rate = 1;
      pitch = 1;
      volume = 1;
      voice: SpeechSynthesisVoice | null = null;
      onend: ((event?: any) => void) | null = null;
      onerror: ((event?: any) => void) | null = null;
      onstart: ((event?: any) => void) | null = null;
      constructor(text = '') { this.text = String(text); }
    }

    const harness = {
      afterBootstrap: false,
      inputEvents: [] as Array<{ type: string; key: string }>,
      spoken: [] as string[],
      transcripts: [] as string[],
      canSpeak: () => Boolean(MockSpeechRecognition.active()),
      emit: (text: string, confidence = 0.99) => {
        const active = MockSpeechRecognition.active();
        if (!active) return false;
        harness.transcripts.push(String(text));
        return active.emit(String(text), confidence);
      },
      emitInterim: (text: string) => {
        const active = MockSpeechRecognition.active();
        if (!active) return false;
        return active.emitInterim(String(text));
      },
    };

    Object.defineProperty(window, 'SpeechRecognition', { configurable: true, writable: true, value: MockSpeechRecognition });
    Object.defineProperty(window, 'webkitSpeechRecognition', { configurable: true, writable: true, value: MockSpeechRecognition });
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, writable: true, value: MockSpeechSynthesisUtterance });

    let currentUtterance: MockSpeechSynthesisUtterance | null = null;
    let utteranceTimer: number | null = null;
    const finishUtterance = () => {
      if (utteranceTimer != null) window.clearTimeout(utteranceTimer);
      utteranceTimer = null;
      const utterance = currentUtterance;
      currentUtterance = null;
      if (utterance && typeof utterance.onend === 'function') utterance.onend({ type: 'end', utterance });
    };
    const synthesis = {
      get paused() { return false; },
      get pending() { return currentUtterance != null; },
      get speaking() { return currentUtterance != null; },
      onvoiceschanged: null,
      getVoices: () => [],
      pause: () => {},
      resume: () => {},
      cancel: () => finishUtterance(),
      speak: (utterance: MockSpeechSynthesisUtterance) => {
        finishUtterance();
        currentUtterance = utterance;
        harness.spoken.push(String(utterance.text || ''));
        if (typeof utterance.onstart === 'function') utterance.onstart({ type: 'start', utterance });
        utteranceTimer = window.setTimeout(finishUtterance, 20);
      },
    };
    try {
      Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: synthesis });
    } catch (_) {
      Object.assign(window.speechSynthesis, synthesis);
    }

    try {
      Object.defineProperty(navigator, 'mediaDevices', {
        configurable: true,
        value: {
          getUserMedia: () => Promise.reject(new DOMException('No real microphone in deterministic test.', 'NotAllowedError')),
        },
      });
    } catch (_) {}

    for (const eventType of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'keydown', 'keyup']) {
      window.addEventListener(eventType, (event: Event) => {
        if (!harness.afterBootstrap || !event.isTrusted) return;
        harness.inputEvents.push({ type: event.type, key: 'key' in event ? String((event as KeyboardEvent).key || '') : '' });
      }, true);
    }

    (window as unknown as VoiceWindow).__voiceE2E = harness;
    try {
      localStorage.clear();
      sessionStorage.clear();
      localStorage.setItem('allo_voice_engine', 'webspeech');
      localStorage.setItem('alloflow_lesson_map_mode', 'on');
      localStorage.setItem('alloflow_ai_config', JSON.stringify({ backend: 'gemini', ttsProvider: 'browser' }));
    } catch (_) {}
  });
}

async function routeWorkspaceModulesLocally(page: Page): Promise<void> {
  const publicRoot = path.join(process.cwd(), 'desktop', 'web-app', 'public');
  await page.route(/^https:\/\/alloflow-cdn\.pages\.dev\/.*/, async (route) => {
    const url = new URL(route.request().url());
    const relative = decodeURIComponent(url.pathname.replace(/^\/+/, ''));
    const candidate = path.resolve(publicRoot, relative.replaceAll('/', path.sep));
    const safeRoot = path.resolve(publicRoot) + path.sep;
    if (!candidate.startsWith(safeRoot) || !fs.existsSync(candidate) || !fs.statSync(candidate).isFile()) {
      return route.continue();
    }
    const ext = path.extname(candidate).toLowerCase();
    const contentType = ext === '.js' || ext === '.mjs' ? 'application/javascript' : ext === '.json' ? 'application/json' : 'application/octet-stream';
    return route.fulfill({ status: 200, contentType, headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(candidate) });
  });
}

async function waitForAgentListening(page: Page): Promise<void> {
  await expect.poll(async () => page.evaluate(() => {
    const w = window as unknown as VoiceWindow;
    const status = w.AlloFlowVoice?.getActiveVoiceSessionStatus?.() || null;
    const loop = w.__alloVoiceLoop?.getState?.() || null;
    const canSpeak = w.__voiceE2E?.canSpeak() === true;
    const ready = status?.owner === 'agent-command' && status.state === 'listening' && canSpeak;
    return ready ? 'ready' : JSON.stringify({ status, loop, canSpeak, spoken: w.__voiceE2E?.spoken?.slice(-3) });
  }), { timeout: 15_000 }).toBe('ready');
}

async function speak(page: Page, text: string): Promise<void> {
  await waitForAgentListening(page);
  const emitted = await page.evaluate((utterance) => (window as unknown as VoiceWindow).__voiceE2E?.emit(utterance, 0.99) === true, text);
  expect(emitted, `mock recognizer did not accept: ${text}`).toBe(true);
}

async function speakInterim(page: Page, text: string): Promise<void> {
  await waitForAgentListening(page);
  const emitted = await page.evaluate((utterance) => (window as unknown as VoiceWindow).__voiceE2E?.emitInterim(utterance) === true, text);
  expect(emitted, `mock recognizer did not accept interim: ${text}`).toBe(true);
}

async function lastNarration(page: Page): Promise<string> {
  return page.evaluate(() => String((window as unknown as VoiceWindow).__alloLastCommandNarration || ''));
}

test.describe('creator zero-pointer Lesson Map voice flow', () => {
  test('plans, verbally refines, cancels, and inspects Lesson Map with zero pointer/keyboard events after Voice Access activation', async ({ page }) => {
    await installDeterministicCreatorVoiceBrowser(page);
    await routeWorkspaceModulesLocally(page);
    await page.goto('./', { waitUntil: 'domcontentloaded', timeout: 120_000 });

    const launchPad = page.getByRole('region', { name: 'Choose how to use AlloFlow' });
    await expect(launchPad).toBeVisible({ timeout: 180_000 });

    // Enter Independent Learner's visual Lesson Map, then activate our Lesson Map Hands-Free Voice toggle.
    await launchPad.getByRole('button', { name: /Learn independently/i }).click();
    await expect(page.locator('[data-lesson-map="true"]')).toBeVisible({ timeout: 60_000 });

    const voiceToggle = page.locator('[data-lesson-map-voice-toggle]');
    await expect(voiceToggle).toBeVisible({ timeout: 30_000 });

    // Single allowed microphone activation gesture; zero pointer/keyboard input afterwards.
    await voiceToggle.click();
    await waitForAgentListening(page);
    await expect(voiceToggle).toHaveAttribute('aria-pressed', 'true');
    await page.evaluate(() => { (window as unknown as VoiceWindow).__voiceE2E!.afterBootstrap = true; });

    await speak(page, 'where am I');
    await expect.poll(() => lastNarration(page)).toMatch(/Lesson Map/i);

    await speak(page, 'plan a 5th grade photosynthesis lesson in Spanish with reading and vocabulary');
    await expect(page.locator('[data-lesson-map-bot-preview]')).toBeVisible({ timeout: 30_000 });
    await expect.poll(() => lastNarration(page)).toMatch(/Photosynthesis|Spanish|build it/i);

    await speak(page, 'change grade to 3rd');
    await expect.poll(() => lastNarration(page)).toMatch(/3rd Grade/i);

    await speak(page, 'add a quiz');
    await expect.poll(() => lastNarration(page)).toMatch(/Quiz|Check/i);

    await speak(page, 'cancel plan');
    await expect(page.locator('[data-lesson-map-bot-preview]')).toHaveCount(0);

    await speak(page, 'quick single tool');
    await expect.poll(() => lastNarration(page)).toMatch(/Quick Single Tool/i);

    await speak(page, 'connected lesson');
    await expect.poll(() => lastNarration(page)).toMatch(/Connected Lesson/i);

    await speak(page, 'stop listening');
    await expect.poll(() => page.evaluate(() => {
      const status = (window as unknown as VoiceWindow).AlloFlowVoice?.getActiveVoiceSessionStatus?.();
      return !status?.owner || status.state === 'idle' || status.state === 'stopped';
    })).toBe(true);

    const inputEvents = await page.evaluate(() => (window as unknown as VoiceWindow).__voiceE2E!.inputEvents);
    expect(inputEvents).toEqual([]);
  });

  test('loads example, rehearses via Spoken Walkthrough + Auto-Preview + Spanish aliases purely by voice with zero pointer/keyboard events', async ({ page }) => {
    await installDeterministicCreatorVoiceBrowser(page);
    await routeWorkspaceModulesLocally(page);
    await page.goto('./', { waitUntil: 'domcontentloaded', timeout: 120_000 });

    const launchPad = page.getByRole('region', { name: 'Choose how to use AlloFlow' });
    await expect(launchPad).toBeVisible({ timeout: 180_000 });

    await launchPad.getByRole('button', { name: /Learn independently/i }).click();
    await expect(page.locator('[data-lesson-map="true"]')).toBeVisible({ timeout: 60_000 });

    // Single allowed microphone activation gesture; even loading the finished example is 100% spoken!
    const voiceToggle = page.locator('[data-lesson-map-voice-toggle]');
    await voiceToggle.click();
    await waitForAgentListening(page);
    await expect(page.locator('[data-voice-live-strip="true"]')).toBeVisible({ timeout: 15_000 });
    await page.evaluate(() => { (window as unknown as VoiceWindow).__voiceE2E!.afterBootstrap = true; });

    await speak(page, 'load finished example');
    await expect(page.locator('[data-lesson-map-walkthrough]')).toBeVisible({ timeout: 30_000 });
    await expect.poll(() => lastNarration(page)).toMatch(/finished.*example|preview my lesson/i);

    await speak(page, 'preview my lesson');
    const stageBar = page.locator('[data-lesson-walkthrough-bar="true"]');
    await expect(stageBar).toBeVisible({ timeout: 30_000 });
    await expect(page.locator('[data-walkthrough-voice-strip="true"]')).toBeVisible({ timeout: 15_000 });
    await expect.poll(() => lastNarration(page)).toMatch(/Step 1 of \d+/i);

    await speak(page, 'where am I');
    await expect.poll(() => lastNarration(page)).toMatch(/walkthrough preview/i);

    await speak(page, 'play walkthrough');
    await expect(page.locator('[data-walkthrough-autoplay="true"]')).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => lastNarration(page)).toMatch(/Auto-preview on/i);

    await speak(page, 'pause walkthrough');
    await expect(page.locator('[data-walkthrough-autoplay="true"]')).toHaveAttribute('aria-pressed', 'false');
    await expect.poll(() => lastNarration(page)).toMatch(/Paused auto-preview/i);

    await speak(page, 'siguiente paso');
    await expect.poll(() => lastNarration(page)).toMatch(/Step 2 of \d+/i);

    await speak(page, 'previous step');
    await expect.poll(() => lastNarration(page)).toMatch(/Step 1 of \d+/i);

    await speak(page, 'list steps');
    await expect.poll(() => lastNarration(page)).toMatch(/walkthrough steps/i);

    await speak(page, 'salir de la vista previa');
    await expect(stageBar).toHaveCount(0);
    await expect(page.locator('[data-lesson-map="true"]')).toBeVisible({ timeout: 30_000 });

    await speak(page, 'stop listening');
    await expect.poll(() => page.evaluate(() => {
      const status = (window as unknown as VoiceWindow).AlloFlowVoice?.getActiveVoiceSessionStatus?.();
      return !status?.owner || status.state === 'idle' || status.state === 'stopped';
    })).toBe(true);

    const inputEvents = await page.evaluate(() => (window as unknown as VoiceWindow).__voiceE2E!.inputEvents);
    expect(inputEvents).toEqual([]);
  });

  test('runs end-to-end from LaunchPad through role selection, source dictation, example loading, readiness check, and walkthrough exit with zero pointer/keyboard events after LaunchPad Voice Access activation', async ({ page }) => {
    await installDeterministicCreatorVoiceBrowser(page);
    await routeWorkspaceModulesLocally(page);
    await page.goto('./', { waitUntil: 'domcontentloaded', timeout: 120_000 });

    const launchPad = page.getByRole('region', { name: 'Choose how to use AlloFlow' });
    await expect(launchPad).toBeVisible({ timeout: 180_000 });

    // Single allowed activation click directly on LaunchPad's top-bar Enable Voice Access pill;
    // zero pointer/keyboard input for the entire rest of the session (including choosing role!).
    const launchVoiceBtn = page.locator('[data-launch-pad-voice-access="true"]');
    await expect(launchVoiceBtn).toBeVisible({ timeout: 30_000 });
    await launchVoiceBtn.click();
    await waitForAgentListening(page);
    await page.evaluate(() => { (window as unknown as VoiceWindow).__voiceE2E!.afterBootstrap = true; });

    await speak(page, 'where am I');
    await expect.poll(() => lastNarration(page)).toMatch(/launch pad/i);

    await speak(page, 'learn independently');
    await expect.poll(() => lastNarration(page)).toMatch(/choose independent|say yes/i);
    await speak(page, 'yes');
    await expect(page.locator('[data-lesson-map="true"]')).toBeVisible({ timeout: 60_000 });
    await expect(page.locator('[data-voice-live-strip="true"]')).toBeVisible({ timeout: 15_000 });

    await speak(page, 'set source text to Plants use sunlight chlorophyll and water to make glucose and release oxygen');
    await expect.poll(() => lastNarration(page)).toMatch(/Saved your spoken source material/i);

    await speak(page, 'read my source');
    await expect.poll(() => lastNarration(page)).toMatch(/sunlight chlorophyll/i);
    // Live caption strip on Lesson Map must update reactively on read-only narration!
    await expect(page.locator('[data-voice-live-strip="true"]')).toContainText(/sunlight chlorophyll/i, { timeout: 10_000 });

    await speak(page, 'load finished example');
    await expect(page.locator('[data-lesson-map-walkthrough]')).toBeVisible({ timeout: 30_000 });

    await speak(page, 'preview my lesson');
    const stageBar = page.locator('[data-lesson-walkthrough-bar="true"]');
    await expect(stageBar).toBeVisible({ timeout: 30_000 });
    await expect(page.locator('[data-walkthrough-readiness="true"]')).toBeVisible({ timeout: 15_000 });

    await speak(page, 'readiness check');
    await expect.poll(() => lastNarration(page)).toMatch(/Lesson readiness check/i);
    // Walkthrough live caption strip must also update reactively on read-only narration!
    await expect(page.locator('[data-walkthrough-voice-strip="true"]')).toContainText(/Lesson readiness check/i, { timeout: 10_000 });

    await speak(page, 'last step');
    await expect.poll(() => lastNarration(page)).toMatch(/Step \d+ of \d+/i);

    await speak(page, 'first step');
    await expect.poll(() => lastNarration(page)).toMatch(/Step 1 of \d+/i);

    await speak(page, 'exit preview');
    await expect(stageBar).toHaveCount(0);
    await expect(page.locator('[data-lesson-map="true"]')).toBeVisible({ timeout: 30_000 });

    await speak(page, 'stop listening');
    await expect.poll(() => page.evaluate(() => {
      const status = (window as unknown as VoiceWindow).AlloFlowVoice?.getActiveVoiceSessionStatus?.();
      return !status?.owner || status.state === 'idle' || status.state === 'stopped';
    })).toBe(true);

    const inputEvents = await page.evaluate(() => (window as unknown as VoiceWindow).__voiceE2E!.inputEvents);
    expect(inputEvents).toEqual([]);
  });

  test('reorders walkthrough steps and operates Save Lesson File and Print & Export review dialogs purely by voice with zero pointer/keyboard events', async ({ page }) => {
    await installDeterministicCreatorVoiceBrowser(page);
    await routeWorkspaceModulesLocally(page);
    await page.goto('./', { waitUntil: 'domcontentloaded', timeout: 120_000 });

    const launchPad = page.getByRole('region', { name: 'Choose how to use AlloFlow' });
    await expect(launchPad).toBeVisible({ timeout: 180_000 });

    const launchVoiceBtn = page.locator('[data-launch-pad-voice-access="true"]');
    await expect(launchVoiceBtn).toBeVisible({ timeout: 30_000 });
    await launchVoiceBtn.click();
    await waitForAgentListening(page);
    await page.evaluate(() => { (window as unknown as VoiceWindow).__voiceE2E!.afterBootstrap = true; });

    // LaunchPad "what can I say" lists live role choices (not legacy Full Platform paths)
    await speak(page, 'what can I say');
    await expect.poll(() => lastNarration(page)).toMatch(/Choose Teacher|Choose Independent/i);

    await speak(page, 'learn independently');
    await expect.poll(() => lastNarration(page)).toMatch(/choose independent|say yes/i);
    await speak(page, 'yes');
    await expect(page.locator('[data-lesson-map="true"]')).toBeVisible({ timeout: 60_000 });

    await speak(page, 'load finished example');
    await expect(page.locator('[data-lesson-map-walkthrough]')).toBeVisible({ timeout: 30_000 });

    // Exercise single-resource Lesson Viewer scope (priority 45) + live voice rail strip directly from Lesson Map
    await speak(page, 'open latest');
    await expect(page.locator('[data-lesson-map-rail-voice-strip="true"]')).toBeVisible({ timeout: 15_000 });
    await speak(page, 'previous resource');
    await expect.poll(() => lastNarration(page)).toMatch(/Opened resource \d+ of \d+/i);
    await speak(page, 'back to lesson map');
    await expect(page.locator('[data-lesson-map="true"]')).toBeVisible({ timeout: 30_000 });

    await speak(page, 'preview my lesson');
    const stageBar = page.locator('[data-lesson-walkthrough-bar="true"]');
    await expect(stageBar).toBeVisible({ timeout: 30_000 });
    await expect(page.locator('[data-walkthrough-move-down="true"]')).toBeVisible({ timeout: 15_000 });

    // Reorder step 1 -> step 2 and adjust preview pacing by voice
    await speak(page, 'move this step down');
    await expect.poll(() => lastNarration(page)).toMatch(/Moved .+ to step 2 of \d+/i);

    await speak(page, 'slower preview');
    await expect.poll(() => lastNarration(page)).toMatch(/5\.0 seconds/i);

    // Open Save Lesson File review dialog by voice, verify floating review strip, inspect, rename, switch scope, and cancel
    await speak(page, 'save lesson file');
    await expect.poll(() => lastNarration(page)).toMatch(/Save Lesson File/i);
    await expect(page.locator('[data-voice-review-strip="true"]')).toBeVisible({ timeout: 10_000 });

    await speak(page, 'read filename');
    await expect.poll(() => lastNarration(page)).toMatch(/Current filename:/i);

    await speak(page, 'set filename to Solar Plants Unit');
    await expect.poll(() => lastNarration(page)).toMatch(/Filename set to Solar Plants Unit/i);

    await speak(page, 'save lesson only');
    await expect.poll(() => lastNarration(page)).toMatch(/this lesson only/i);

    await speak(page, 'cancel');
    await expect.poll(() => lastNarration(page)).toMatch(/Save dialog closed/i);

    // Re-enter walkthrough from viewer and operate Print & Export review dialog (format, answer key, theme, floating review strip) by voice
    await speak(page, 'preview my lesson');
    await expect(stageBar).toBeVisible({ timeout: 30_000 });

    await speak(page, 'print or export');
    await expect.poll(() => lastNarration(page)).toMatch(/Print and Export review/i);
    await expect(page.locator('[data-voice-review-strip="true"]')).toBeVisible({ timeout: 10_000 });

    await speak(page, 'switch to worksheet');
    await expect.poll(() => lastNarration(page)).toMatch(/Worksheet mode/i);

    await speak(page, 'include answer key');
    await expect.poll(() => lastNarration(page)).toMatch(/answer key included/i);

    await speak(page, 'high contrast theme');
    await expect.poll(() => lastNarration(page)).toMatch(/High Contrast/i);

    await speak(page, 'where am I');
    await expect.poll(() => lastNarration(page)).toMatch(/Worksheet mode.*High Contrast.*Answer key included/i);

    await speak(page, 'close export');
    await expect.poll(() => lastNarration(page)).toMatch(/Closed Print and Export review/i);

    await speak(page, 'exit preview');
    await expect(page.locator('[data-lesson-map="true"]')).toBeVisible({ timeout: 30_000 });

    // Open and operate Learning Hub purely by voice in Independent Learner mode (priority 116)
    await speak(page, 'command open the learning hub');
    await expect(page.locator('[data-voice-review-strip="true"]')).toBeVisible({ timeout: 10_000 });
    await speak(page, 'list tools');
    await expect.poll(() => lastNarration(page)).toMatch(/Learning Hub is open with 13 studios/i);
    await speak(page, 'close learning hub');
    await expect.poll(() => lastNarration(page)).toMatch(/Closed Learning Hub/i);

    await speak(page, 'stop listening');
    await expect.poll(() => page.evaluate(() => {
      const status = (window as unknown as VoiceWindow).AlloFlowVoice?.getActiveVoiceSessionStatus?.();
      return !status?.owner || status.state === 'idle' || status.state === 'stopped';
    })).toBe(true);

    const inputEvents = await page.evaluate(() => (window as unknown as VoiceWindow).__voiceE2E!.inputEvents);
    expect(inputEvents).toEqual([]);
  });

  test('activates via Alt+Shift+V with zero clicks, verifies patient mode, volume, voice status, live interim Hearing caption, Translation dialog, and Assignment Directions composer', async ({ page }) => {
    await installDeterministicCreatorVoiceBrowser(page);
    await routeWorkspaceModulesLocally(page);
    await page.goto('./', { waitUntil: 'domcontentloaded', timeout: 120_000 });

    const launchPad = page.getByRole('region', { name: 'Choose how to use AlloFlow' });
    await expect(launchPad).toBeVisible({ timeout: 180_000 });

    // Activate Voice Access via global keyboard/switch shortcut Alt+Shift+V (zero mouse clicks!)
    await page.keyboard.press('Alt+Shift+V');
    await waitForAgentListening(page);
    await page.evaluate(() => { (window as unknown as VoiceWindow).__voiceE2E!.afterBootstrap = true; });

    // Universal floating Live Voice Dock must appear directly over LaunchPad!
    await expect(page.locator('[data-voice-global-dock="true"]')).toBeVisible({ timeout: 10_000 });

    await speak(page, 'learn independently');
    await expect.poll(() => lastNarration(page)).toMatch(/choose independent|say yes/i);
    // Multimodal pending-confirmation bar must appear with Yes / No / Repeat controls!
    await expect(page.locator('[data-voice-confirmation-bar="true"]')).toBeVisible({ timeout: 10_000 });
    await speak(page, 'sí');
    await expect(page.locator('[data-voice-confirmation-bar="true"]')).toHaveCount(0);
    await expect(page.locator('[data-lesson-map="true"]')).toBeVisible({ timeout: 60_000 });
    await expect(page.locator('[data-voice-live-strip="true"]')).toBeVisible({ timeout: 15_000 });

    // Exercise Text Settings semantic dialog scope (priority 137) purely by voice
    await speak(page, 'open text settings');
    await expect(page.locator('[data-voice-review-strip="true"]')).toBeVisible({ timeout: 10_000 });
    await speak(page, 'warm theme');
    await expect.poll(() => lastNarration(page)).toMatch(/Reading theme set to warm/i);
    await speak(page, 'reading ruler');
    await expect.poll(() => lastNarration(page)).toMatch(/Toggled Reading Ruler/i);
    await speak(page, 'close');
    await expect.poll(() => lastNarration(page)).toMatch(/Closed Text Settings/i);

    // Exercise Voice Settings semantic dialog scope (priority 138) purely by voice
    await speak(page, 'open voice settings');
    await expect(page.locator('[data-voice-review-strip="true"]')).toBeVisible({ timeout: 10_000 });
    await speak(page, 'read voice settings');
    await expect.poll(() => lastNarration(page)).toMatch(/Voice Settings is open/i);
    await speak(page, 'close');
    await expect.poll(() => lastNarration(page)).toMatch(/Closed Voice Settings/i);

    // Exercise Study Timer semantic dialog scope (priority 134) purely by voice
    await speak(page, 'command study timer');
    await expect(page.locator('[data-voice-review-strip="true"]')).toBeVisible({ timeout: 10_000 });
    await speak(page, 'set timer to 10 minutes');
    await expect.poll(() => lastNarration(page)).toMatch(/10 minutes/i);
    await speak(page, 'set task to Review chlorophyll notes');
    await expect.poll(() => lastNarration(page)).toMatch(/Review chlorophyll notes/i);
    await speak(page, 'start timer');
    await expect.poll(() => lastNarration(page)).toMatch(/Study Timer started/i);
    await speak(page, 'add 5 minutes');
    await expect.poll(() => lastNarration(page)).toMatch(/Added 5 minutes/i);
    await speak(page, 'pause timer');
    await expect.poll(() => lastNarration(page)).toMatch(/Study Timer paused/i);
    await speak(page, 'close timer');
    await expect.poll(() => lastNarration(page)).toMatch(/Closed Study Timer/i);

    // Patient Listening Mode + spoken volume + voice status diagnostics (all direct-act)
    await speak(page, 'patient listening mode');
    await expect.poll(() => lastNarration(page)).toMatch(/Patient listening mode on/i);

    await speak(page, 'quieter');
    await expect.poll(() => lastNarration(page)).toMatch(/Voice volume is now 80%/i);

    await speak(page, 'louder');
    await expect.poll(() => lastNarration(page)).toMatch(/Voice volume is now 100%/i);

    await speak(page, 'voice status');
    await expect.poll(() => lastNarration(page)).toMatch(/Voice status:.*patient listening on.*100%/i);

    // Live interim transcript shows transient "Hearing: …" caption in Lesson Map voice strip
    await speakInterim(page, 'plan a fourth grade water cycle lesson');
    await expect(page.locator('[data-voice-live-strip="true"] [data-voice-interim="true"]')).toContainText(/Hearing:.*water cycle/i, { timeout: 10_000 });

    // Final transcript clears interim caption and loads example
    await speak(page, 'load finished example');
    await expect(page.locator('[data-lesson-map-walkthrough]')).toBeVisible({ timeout: 30_000 });
    await expect(page.locator('[data-voice-live-strip="true"] [data-voice-interim="true"]')).toHaveCount(0);

    // Operate Assignment Directions Composer purely by voice (priority 132) + floating review strip
    await speak(page, 'open assignment directions');
    await expect.poll(() => lastNarration(page)).toMatch(/Assignment Directions/i);
    await expect(page.locator('[data-voice-review-strip="true"]')).toBeVisible({ timeout: 10_000 });

    await speak(page, 'set title to Plant Energy Lab');
    await expect.poll(() => lastNarration(page)).toMatch(/Plant Energy Lab/i);

    await speak(page, 'dictate directions Read the passage carefully and answer all questions');
    await expect.poll(() => lastNarration(page)).toMatch(/Updated your assignment directions/i);

    await speak(page, 'add goal Explain how chlorophyll traps sunlight');
    await expect.poll(() => lastNarration(page)).toMatch(/Added student goal:.*1 total/i);

    await speak(page, 'read directions');
    await expect.poll(() => lastNarration(page)).toMatch(/Plant Energy Lab.*1 student goal/i);

    await speak(page, 'cancel');
    await expect.poll(() => lastNarration(page)).toMatch(/Closed Assignment Directions/i);

    // Operate Translation Modal purely by voice (priority 136) + floating review strip
    await speak(page, 'command translate');
    await expect(page.locator('[data-voice-review-strip="true"]')).toBeVisible({ timeout: 10_000 });

    await speak(page, 'translate to Spanish');
    await expect.poll(() => lastNarration(page)).toMatch(/Target language set to Spanish/i);

    await speak(page, 'whole workspace');
    await expect.poll(() => lastNarration(page)).toMatch(/whole resource pack/i);

    await speak(page, 'where am I');
    await expect.poll(() => lastNarration(page)).toMatch(/Target language: Spanish.*whole resource pack/i);

    await speak(page, 'cancel');
    await expect.poll(() => lastNarration(page)).toMatch(/Closed the Translation dialog/i);

    // Direct-act voice speed & hands-free scrolling
    await speak(page, 'speak faster');
    await expect.poll(() => lastNarration(page)).toMatch(/1\.25x/i);

    await speak(page, 'normal voice speed');
    await expect.poll(() => lastNarration(page)).toMatch(/1x/i);

    await speak(page, 'scroll down');
    await expect.poll(() => lastNarration(page)).toMatch(/Scrolled down|Already at the bottom/i);

    await speak(page, 'scroll to top');
    await expect.poll(() => lastNarration(page)).toMatch(/Scrolled to the top|Already at the top/i);

    // Operate Notebook Overlay purely by voice (priority 133) + floating review strip
    await speak(page, 'command open my notebook');
    await expect(page.locator('[data-voice-review-strip="true"]')).toBeVisible({ timeout: 10_000 });
    await speak(page, 'where am I');
    await expect.poll(() => lastNarration(page)).toMatch(/notebook/i);
    await speak(page, 'close notebook');
    await expect.poll(() => lastNarration(page)).toMatch(/Closed Notebook/i);

    // Operate Source Generator purely by voice (priority 131) + confirmation guard
    await speak(page, 'command source generator');
    await expect(page.locator('[data-voice-review-strip="true"]')).toBeVisible({ timeout: 10_000 });
    await speak(page, 'set topic to Water Cycle Ecosystems');
    await expect.poll(() => lastNarration(page)).toMatch(/Water Cycle Ecosystems/i);
    await speak(page, 'set level to 6th grade');
    await expect.poll(() => lastNarration(page)).toMatch(/6th Grade/i);
    await speak(page, 'set length to short');
    await expect.poll(() => lastNarration(page)).toMatch(/150 words/i);
    await speak(page, 'set tone to narrative');
    await expect.poll(() => lastNarration(page)).toMatch(/Narrative/i);
    await speak(page, 'where am I');
    await expect.poll(() => lastNarration(page)).toMatch(/Water Cycle Ecosystems.*6th Grade.*150 words.*Narrative/i);
    await speak(page, 'generate passage');
    await expect(page.locator('[data-voice-confirmation-bar="true"]')).toBeVisible({ timeout: 10_000 });
    await speak(page, 'cancelar');
    await expect(page.locator('[data-voice-confirmation-bar="true"]')).toHaveCount(0);
    await speak(page, 'close');
    await expect.poll(() => lastNarration(page)).toMatch(/Closed Source Generator/i);

    // Operate Online Resource Finder purely by voice (priority 128) + confirmation guard
    await speak(page, 'command find a resource online');
    await expect(page.locator('[data-voice-review-strip="true"]')).toBeVisible({ timeout: 10_000 });
    await speak(page, 'search for solar energy');
    await expect.poll(() => lastNarration(page)).toMatch(/solar energy/i);
    await speak(page, 'set url to example.org/plants');
    await expect.poll(() => lastNarration(page)).toMatch(/https:\/\/example\.org\/plants/i);
    await speak(page, 'import url');
    await expect(page.locator('[data-voice-confirmation-bar="true"]')).toBeVisible({ timeout: 10_000 });
    await speak(page, 'cancelar');
    await expect(page.locator('[data-voice-confirmation-bar="true"]')).toHaveCount(0);
    await speak(page, 'close');
    await expect.poll(() => lastNarration(page)).toMatch(/Closed Online Resource Finder/i);

    // Operate Export Menu purely by voice (priority 129) -> seamless Document Builder handoff
    await speak(page, 'command open the export menu');
    await expect(page.locator('[data-voice-review-strip="true"]')).toBeVisible({ timeout: 10_000 });
    await speak(page, 'worksheet');
    await expect.poll(() => lastNarration(page)).toMatch(/Worksheet mode/i);
    await speak(page, 'close export');
    await expect.poll(() => lastNarration(page)).toMatch(/Closed Print and Export/i);

    // Operate Project Settings purely by voice (priority 125)
    await speak(page, 'command open project settings');
    await expect(page.locator('[data-voice-review-strip="true"]')).toBeVisible({ timeout: 10_000 });
    await speak(page, 'read project settings');
    await expect.poll(() => lastNarration(page)).toMatch(/Project Settings open/i);
    await speak(page, 'turn on work story');
    await expect.poll(() => lastNarration(page)).toMatch(/Work Story provenance to on/i);
    await speak(page, 'guided preset');
    await expect.poll(() => lastNarration(page)).toMatch(/Guided learner preset/i);
    await speak(page, 'close');
    await expect.poll(() => lastNarration(page)).toMatch(/Closed Project Settings/i);

    // Operate AI Setup purely by voice (priority 124, zero API key disclosure) + verify what did you hear
    await speak(page, 'command open ai settings');
    await expect(page.locator('[data-voice-review-strip="true"]')).toBeVisible({ timeout: 10_000 });
    await speak(page, 'read ai status');
    await expect.poll(() => lastNarration(page)).toMatch(/AI Setup is open.*Provider:/i);
    await speak(page, 'close ai settings');
    await expect.poll(() => lastNarration(page)).toMatch(/Closed AI Setup/i);

    await speak(page, 'what did you hear');
    await expect.poll(() => lastNarration(page)).toMatch(/I last heard:.*close ai settings/i);

    // Open and operate AlloFlow Info (122), Hints & Messages (123), and UDL Guide (118) purely by voice
    await speak(page, 'about alloflow');
    await expect(page.locator('[data-voice-review-strip="true"]')).toBeVisible({ timeout: 10_000 });
    await speak(page, 'privacy tab');
    await expect.poll(() => lastNarration(page)).toMatch(/Privacy tab/i);
    await speak(page, 'close');
    await expect.poll(() => lastNarration(page)).toMatch(/Closed AlloFlow Info/i);

    await speak(page, 'open recent messages');
    await expect(page.locator('[data-voice-review-strip="true"]')).toBeVisible({ timeout: 10_000 });
    await speak(page, 'read messages');
    await expect.poll(() => lastNarration(page)).toMatch(/Recent messages:|no recent messages/i);
    await speak(page, 'close');
    await expect.poll(() => lastNarration(page)).toMatch(/Closed Hints and Messages/i);

    await speak(page, 'command open the udl guide');
    await expect(page.locator('[data-voice-review-strip="true"]')).toBeVisible({ timeout: 10_000 });
    await speak(page, 'where am I');
    await expect.poll(() => lastNarration(page)).toMatch(/UDL Guide and Assistant is open/i);
    await speak(page, 'expand');
    await expect.poll(() => lastNarration(page)).toMatch(/Expanded UDL Guide/i);
    await speak(page, 'close guide');
    await expect.poll(() => lastNarration(page)).toMatch(/Closed UDL Guide/i);

    await speak(page, 'stop listening');
    await expect.poll(() => page.evaluate(() => {
      const status = (window as unknown as VoiceWindow).AlloFlowVoice?.getActiveVoiceSessionStatus?.();
      return !status?.owner || status.state === 'idle' || status.state === 'stopped';
    })).toBe(true);

    const inputEvents = await page.evaluate(() => (window as unknown as VoiceWindow).__voiceE2E!.inputEvents);
    expect(inputEvents).toEqual([]);
  });

  test('runs zero-pointer Student onboarding via Alt+Shift+V -> StudentEntryModal -> Student workspace controls (Text Settings, Notebook, Study Timer)', async ({ page }) => {
    await installDeterministicCreatorVoiceBrowser(page);
    await routeWorkspaceModulesLocally(page);
    await page.goto('./', { waitUntil: 'domcontentloaded', timeout: 120_000 });

    const launchPad = page.getByRole('region', { name: 'Choose how to use AlloFlow' });
    await expect(launchPad).toBeVisible({ timeout: 180_000 });

    // Activate Voice Access via global keyboard/switch shortcut Alt+Shift+V (zero mouse clicks!)
    await page.keyboard.press('Alt+Shift+V');
    await waitForAgentListening(page);
    await page.evaluate(() => { (window as unknown as VoiceWindow).__voiceE2E!.afterBootstrap = true; });
    await expect(page.locator('[data-voice-global-dock="true"]')).toBeVisible({ timeout: 10_000 });

    // Choose Student role purely by voice -> confirmation bar -> StudentEntryModal
    await speak(page, 'I am a student');
    await expect(page.locator('[data-voice-confirmation-bar="true"]')).toBeVisible({ timeout: 10_000 });
    await speak(page, 'yes');
    await expect(page.locator('[data-allo-ui-modal="student-entry"]')).toBeVisible({ timeout: 30_000 });
    await expect(page.locator('[data-voice-review-strip="true"]')).toBeVisible({ timeout: 10_000 });

    // Operate StudentEntryModal with zero PII disclosure
    await speak(page, 'where am I');
    await expect.poll(() => lastNarration(page)).toMatch(/Student setup is open.*private codename/i);

    await speak(page, 'different codename');
    await expect.poll(() => lastNarration(page)).toMatch(/different private codename/i);

    await speak(page, 'start new work');
    await expect(page.locator('[data-voice-confirmation-bar="true"]')).toBeVisible({ timeout: 10_000 });
    await speak(page, 'sí');
    await expect(page.locator('[data-allo-ui-modal="student-entry"]')).toHaveCount(0, { timeout: 20_000 });
    await expect(page.locator('[data-voice-global-dock="true"]')).toBeVisible({ timeout: 15_000 });

    // Student workspace accessibility & study tools purely by voice
    await speak(page, 'open text settings');
    await expect(page.locator('[data-voice-review-strip="true"]')).toBeVisible({ timeout: 10_000 });
    await speak(page, 'warm theme');
    await expect.poll(() => lastNarration(page)).toMatch(/Reading theme set to warm/i);
    await speak(page, 'close');
    await expect.poll(() => lastNarration(page)).toMatch(/Closed Text Settings/i);

    await speak(page, 'command open my notebook');
    await expect(page.locator('[data-voice-review-strip="true"]')).toBeVisible({ timeout: 10_000 });
    await speak(page, 'where am I');
    await expect.poll(() => lastNarration(page)).toMatch(/notebook/i);
    await speak(page, 'close notebook');
    await expect.poll(() => lastNarration(page)).toMatch(/Closed Notebook/i);

    await speak(page, 'command study timer');
    await expect(page.locator('[data-voice-review-strip="true"]')).toBeVisible({ timeout: 10_000 });
    await speak(page, 'set timer to 5 minutes');
    await expect.poll(() => lastNarration(page)).toMatch(/5 minutes/i);
    await speak(page, 'close timer');
    await expect.poll(() => lastNarration(page)).toMatch(/Closed Study Timer/i);

    await speak(page, 'read this page');
    await expect(page.locator('[data-voice-review-strip="true"]')).toBeVisible({ timeout: 10_000 });
    await speak(page, 'where am I');
    await expect.poll(() => lastNarration(page)).toMatch(/Read This Page is open/i);
    await speak(page, 'pause');
    await expect.poll(() => lastNarration(page)).toMatch(/Paused Read This Page/i);
    await speak(page, 'close reader');
    await expect.poll(() => lastNarration(page)).toMatch(/Closed Read This Page/i);

    // Open and close Voice Commands Quick Reference purely by voice (priority 147)
    await speak(page, 'show voice commands');
    await expect(page.locator('[data-voice-help-modal="true"]')).toBeVisible({ timeout: 10_000 });
    await speak(page, 'read commands');
    await expect.poll(() => lastNarration(page)).toMatch(/Voice Commands guide/i);
    await speak(page, 'close');
    await expect(page.locator('[data-voice-help-modal="true"]')).toHaveCount(0);

    await speak(page, 'speak faster');
    await expect.poll(() => lastNarration(page)).toMatch(/1\.25x/i);
    await speak(page, 'normal voice speed');
    await expect.poll(() => lastNarration(page)).toMatch(/1x/i);

    // Operate Visual Supports purely by voice (priority 121) + verify what did you hear
    await speak(page, 'command toggle visual supports');
    await expect(page.locator('[data-voice-review-strip="true"]')).toBeVisible({ timeout: 10_000 });
    await speak(page, 'visual schedules');
    await expect.poll(() => lastNarration(page)).toMatch(/Visual Schedules/i);
    await speak(page, 'first then boards');
    await expect.poll(() => lastNarration(page)).toMatch(/First-Then and Choice Boards/i);
    await speak(page, 'close visual supports');
    await expect.poll(() => lastNarration(page)).toMatch(/Closed Visual Supports/i);

    await speak(page, 'what did you hear');
    await expect.poll(() => lastNarration(page)).toMatch(/I last heard:.*close visual supports/i);

    // Open and operate XP Progress (119) purely by voice as a Student
    await speak(page, 'open my xp');
    await expect(page.locator('[data-voice-review-strip="true"]')).toBeVisible({ timeout: 10_000 });
    await speak(page, 'read progress');
    await expect.poll(() => lastNarration(page)).toMatch(/Level \d+, \d+ total XP/i);
    await speak(page, 'read history');
    await expect.poll(() => lastNarration(page)).toMatch(/Recent XP activities:|No XP activities/i);
    await speak(page, 'close');
    await expect.poll(() => lastNarration(page)).toMatch(/Closed XP Progress/i);

    // Open and operate Learning Hub purely by voice as a Student (priority 116)
    await speak(page, 'command open the learning hub');
    await expect(page.locator('[data-voice-review-strip="true"]')).toBeVisible({ timeout: 10_000 });
    await speak(page, 'list tools');
    await expect.poll(() => lastNarration(page)).toMatch(/Learning Hub is open with 13 studios/i);
    await speak(page, 'close learning hub');
    await expect.poll(() => lastNarration(page)).toMatch(/Closed Learning Hub/i);

    await speak(page, 'stop listening');
    await expect.poll(() => page.evaluate(() => {
      const status = (window as unknown as VoiceWindow).AlloFlowVoice?.getActiveVoiceSessionStatus?.();
      return !status?.owner || status.state === 'idle' || status.state === 'stopped';
    })).toBe(true);

    const inputEvents = await page.evaluate(() => (window as unknown as VoiceWindow).__voiceE2E!.inputEvents);
    expect(inputEvents).toEqual([]);
  });
});
