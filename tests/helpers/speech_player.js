import { readFileSync } from 'node:fs';
import { sliceTopLevelBlock } from './host_source.js';

export function playerBlock(file = 'AlloFlowANTI.txt') {
  return sliceTopLevelBlock(readFileSync(file, 'utf8'),
    "if (typeof window !== 'undefined' && !window.AlloSpeechPlayer)", { file });
}

// Run both scripts in the test's injected browser environment in app order.
export const ttsScript = readFileSync('tts_module.js', 'utf8');
export const playerSource = playerBlock() + '\n' + ttsScript;
