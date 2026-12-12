import { readFileSync } from 'node:fs';
import { sliceBetween } from './anchored_slice.js';

// Use the app lookup and the desktop assets that ship together. Each caller
// gets an independent translator to exercise a language switch without reload.
const read = file => JSON.parse(readFileSync('desktop/web-app/public/' + file, 'utf8'));
const host = readFileSync('desktop/web-app/src/AlloFlowANTI.txt', 'utf8');
const hook = sliceBetween(host, '  const t = useCallback((keyString', '  return { t, isTranslating,');
const translator = new Function('languagePack', 'UI_STRINGS', 'WORD_SOUNDS_STRINGS',
  'const useCallback = fn => fn; ' + hook + '\nreturn t;');
const en = { ...read('ui_strings_boot.js'), ...read('ui_strings_studios.js') };
export const fromPack = pack => translator(pack, en, {});
export function deliveredUI(slug) {
  const pack = slug === 'en' ? {} : read('lang/' + slug + '.js');
  return { pack: slug === 'en' ? en : pack, t: fromPack(pack) };
}
