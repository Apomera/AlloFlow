import { readFileSync } from 'node:fs';
import { vi } from 'vitest';

const host = readFileSync('AlloFlowANTI.txt', 'utf8').replace(/\r\n/g, '\n');
const script = readFileSync('packet_exports_module.js', 'utf8');
const start = host.indexOf('  const resolvePacketsPageUrl =');
const end = host.indexOf('  useEffect(() => {\n    window.__alloRunDictationTextCleanup', start);
if (start < 0 || end <= start) throw Error('Missing packet export wiring');

// Exercise both the actual host dispatch and the compiled CDN module.
export function packetHandlers(deps) {
  const win = deps.window;
  win.AlloModules = { ...win.AlloModules };
  win.__alloEnsurePacketExports ??= vi.fn(async () => {
    new Function('window', 'FileReader', script)(win, 'FileReader' in deps ? deps.FileReader : window.FileReader);
    return win.AlloModules.PacketExports;
  });
  const values = {
    inputText: '', sourceTopic: '', leveledTextLanguage: 'English', currentUiLanguage: 'English',
    history: [], stickers: [], stickersMapRef: { current: {} }, generatedContent: null,
    _isCanvasEnv: false, addToast: vi.fn(), warnLog: vi.fn(), t: () => '', setConfirmDialog: vi.fn(),
    ...deps,
  };
  return new Function(...Object.keys(values), host.slice(start, end) +
    '\nreturn {handleSendToReadAlongPacket,handleSendToVocabPacket,handleSendToWordSoundsPacket};')(...Object.values(values));
}
