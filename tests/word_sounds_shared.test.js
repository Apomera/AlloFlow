import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { setupWordSounds } from './helpers/word_sounds_harness.js';

const require = createRequire(import.meta.url);
const read = file => readFileSync(file, 'utf8');
const run = file => new Function('module', read(file))(undefined);

it('keeps all three app scripts current and free of embedded core implementations', () => {
  const files = execFileSync(process.execPath, ['dev-tools/build_word_sounds_shared.cjs', '--check'],
    { encoding: 'utf8' }).trim().split(/\r?\n/);
  expect(files).toHaveLength(3);
  for (const file of files) {
    expect(read(file).includes('function createWordSoundsCore(')).toBe(false);
    expect(read(file).includes('WordSoundsReadiness.createCore()')).toBe(true);
  }
});

it('matches standalone activity rendering and printed lesson output with independent core state', () => {
  const { React, ReactDOMServer, WordSoundsModal, baseProps, ACTIVITIES } = setupWordSounds();
  run('host_handlers_module.js');
  const api = window.AlloModules.WordSoundsReadiness;
  const assets = { 'word_sounds_shared_module.js': { integrity: 'sha384-+/aaBBcc1234' } };
  expect(api.sharedScriptUrl('./word_sounds_module.js?v=old', assets)).toBe('./word_sounds_shared_module.js?v=-_aaBBcc1234');
  expect(api.sharedScriptUrl('./word_sounds_module.js', {})).toBeNull();
  expect(api.createCore()).not.toBe(api.createCore());
  delete window.AlloModules.WordSoundsModal;
  run('word_sounds_setup_shared_module.js');
  run('word_sounds_shared_module.js');
  expect(window.AlloModules.WordSoundsGenerator).toBeTruthy();
  const shared = window.AlloModules.WordSoundsModal;
  expect(shared).not.toBe(WordSoundsModal);
  for (const activity of ACTIVITIES) {
    const render = Component => ReactDOMServer.renderToStaticMarkup(React.createElement(Component, baseProps(activity)));
    expect(render(shared), activity).toBe(render(WordSoundsModal));
  }
  const standalone = require('../word_sounds_di_loader.js');
  run('word_sounds_di_shared_loader.js');
  function lesson(di) {
    const words = [{ word: 'cat', phonemes: ['k', 'a', 't'], graphemes: ['c', 'a', 't'] }];
    const plan = { activities: [{ id: 'counting', count: 1 }], order: ['counting'], totalItems: 1 };
    return di.scriptToText(di.buildLessonScript(di.analyzeWordSet(words, { language: 'en' }), plan, { delivery: 'paper' }));
  }
  expect(lesson(window.AlloWordSoundsDI)).toContain('cat');
  expect(lesson(window.AlloWordSoundsDI)).toEqual(lesson(standalone));
});
