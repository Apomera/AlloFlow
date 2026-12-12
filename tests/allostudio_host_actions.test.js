import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const React = createRequire(import.meta.url)('../desktop/web-app/node_modules/react');
const isolated = { React, AlloModules: {} };
new Function('window', 'document', readFileSync('studio_module.js', 'utf8'))(isolated, undefined);
const Studio = isolated.AlloModules.AlloStudio;
const host = readFileSync('AlloFlowANTI.txt', 'utf8');
const start = host.indexOf('...AlloStudio.createHostActions({');
const end = host.indexOf('}),', start);
if (start < 0 || end < start) throw new Error('Cannot locate the Studio host callback factory');
const connect = new Function('AlloStudio', 'services', 'with (services) { return ' + host.slice(start + 3, end + 2) + '; }');

function setup() {
  const services = {
    t: () => '', addToast: vi.fn(), callImagen: vi.fn(), callGeminiImageEdit: vi.fn(),
    callGemini: vi.fn(), callGeminiVision: vi.fn(), createTypesetTaggedPdf: vi.fn(), safeDownloadBlob: vi.fn(),
  };
  return { services, actions: connect(Studio, services) };
}

describe('AlloStudio actions from the loaded editor', () => {
  it('uses current providers after the editor opens and handles empty or malformed results', async () => {
    const { services, actions } = setup();
    const previous = services.callGemini;
    services.callGemini = vi.fn().mockResolvedValueOnce('{"changes":[]}').mockResolvedValueOnce('invalid');
    expect(await actions.onAgentEdit({})).toEqual({ changes: [] });
    expect(await actions.onAgentEdit({})).toBeNull();
    expect(previous).not.toHaveBeenCalled();
    services.callGeminiVision = vi.fn().mockResolvedValue('  Diagram  ');
    expect(await actions.onSuggestAlt('data:image/png;base64,ABC')).toBe('Diagram');
    expect(services.callGeminiVision).toHaveBeenCalledWith(expect.any(String), 'ABC', 'image/png');
    expect(await actions.onDesignFeedback('data:image/png;base64,ABC', {})).toBe('Diagram');
    services.callGeminiImageEdit = vi.fn().mockResolvedValue(null);
    expect(await actions.onEditImage('data:image/png;base64,ABC', 'Crop')).toBeNull();
    expect(services.callGeminiImageEdit).toHaveBeenCalledOnce();
  });

  it('downloads only when tagged PDF generation and validation succeed', async () => {
    const { services, actions } = setup();
    const bytes = new Uint8Array([1, 2]);
    services.createTypesetTaggedPdf.mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ bytes, roundTrip: { ok: false } })
      .mockResolvedValueOnce({ bytes, roundTrip: { ok: true } });
    const exportPage = () => actions.onExportTaggedPdf('<p>Example</p>', 'Example', { lang: 'es' });
    expect(await exportPage()).toBe(false);
    expect(await exportPage()).toBe(false);
    expect(services.safeDownloadBlob).not.toHaveBeenCalled();
    expect(await exportPage()).toBe(true);
    expect(services.safeDownloadBlob).toHaveBeenCalledOnce();
  });
});
