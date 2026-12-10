// Host files are read through the helper so handlers moved to host_handlers_source.jsx
// (wave 6, 2026-11-16) are found where they used to be.
import { readFileSync } from './helpers/host_source.js';
import { readFileSync as rawReadFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (file) => readFileSync(resolve(process.cwd(), file), 'utf8');

describe('read-aloud artifact host integration', () => {
  it('loads the contract, shared audio preparer, and private Persona runtime in both hosts', () => {
    const root = read('AlloFlowANTI.txt');
    const deploy = read('desktop/web-app/src/AlloFlowANTI.txt');
    // Since the mirror unification both shells are byte-identical CDN-pinned
    // copies; build-desktop-web rewrites URLs for the desktop bundle at build
    // time instead of in the committed source.
    const cdnLoaderPin = (file) => new RegExp(
      "loadModule\\('[A-Za-z]+Module', 'https://alloflow-cdn\\.pages\\.dev/" + file + "(\\?v=[A-Za-z0-9]+)?'\\)"
    );
    for (const file of ['read_aloud_artifact_contract_module\\.js', 'read_aloud_artifact_audio_module\\.js', 'persona_session_artifact_module\\.js']) {
      expect(root).toMatch(cdnLoaderPin(file));
      expect(deploy).toMatch(cdnLoaderPin(file));
    }
  });

  it('routes explicit artifact narration through the selected voice with Kore as the only host default', () => {
    const host = read('AlloFlowANTI.txt');
    const start = host.indexOf('const prepareReadAloudArtifactAudio = async');
    const end = host.indexOf('_exportLiveRef.current =', start);
    const helper = host.slice(start, end);
    expect(start).toBeGreaterThan(0);
    expect(helper).toContain("defaultVoice: options.defaultVoice || selectedVoice || 'Kore'");
    expect(helper).not.toMatch(/Puck/i);
    expect(host).toContain('handleSavePersonaChat: handleSavePrivatePersonaSession');
    // The shim itself is pinned in the host as written (the helper shows moved bodies instead).
    expect(rawReadFileSync(resolve(process.cwd(), 'AlloFlowANTI.txt'), 'utf8')).toContain('_alloHostHandlers().handleSavePrivatePersonaSession(...__a)');
    // Persona saving moved to the extracted handler; the host supplies the
    // shared audio preparer through its live dependency object.
    const handlers = read('host_handlers_source.jsx');
    expect(handlers.includes("source: 'persona-owner-save'")).toBe(true);
  });

  it('keeps private Persona artifacts outside student sharing and strips legacy inline transcripts', () => {
    const host = read('AlloFlowANTI.txt');
    ['persona-transcript', 'persona-reflection', 'persona-summary', 'persona-session', 'persona-session-read-aloud']
      .forEach((type) => expect(host).toContain("'" + type + "'"));

    for (const file of ['personas_source.jsx', 'personas_module.js', 'desktop/web-app/public/personas_module.js']) {
      const source = read(file);
      expect(source).toContain('chatHistory: _chatHistory');
      expect(source).toContain('savedDialogue: _savedDialogue');
      expect(source).not.toMatch(/chatHistory:\s*(?:persistedChatHistory|finalHistory),\s*\r?\n\s*savedDialogue:\s*(?:persistedChatHistory|finalHistory),/);
    }
  });

  it('shows a visible pending indicator while a private Persona artifact is saving', () => {
    const source = read('view_persona_chat_source.jsx');
    expect(source).toContain('transcriptSavePending ? <RefreshCw size={16}');
    // Stale-pin repair 2026-08-23: the label evolved to name Persona and
    // rides the button title; the spinner + aria-busy pins carry the rest.
    // 3886848bbf added an English fallback after the key: (t(key) || 'Saving transcript…').
    expect(source).toContain("transcriptSavePending ? (t('persona.save_transcript_title_saving') || 'Saving transcript…')");
    expect(source).toContain("aria-busy={transcriptSavePending ? 'true' : 'false'}");
  });

  it('registers all artifact modules for content-hash pinning', () => {
    const build = read('build.js');
    ['read_aloud_artifact_contract_module.js', 'read_aloud_artifact_audio_module.js', 'persona_session_artifact_module.js']
      .forEach((file) => expect(build).toContain("'" + file + "'"));
  });
});
