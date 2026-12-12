import { expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';

function runtime(file) {
  const host = { AlloModules: {}, console, setTimeout, clearTimeout, TextEncoder, TextDecoder };
  host.window = host;
  const context = vm.createContext(host);
  const run = filename => vm.runInContext(readFileSync(filename, 'utf8'), context, { filename });
  run(file);
  return { host, run, create: host.AlloModules.createDocPipeline };
}

it('keeps the standalone pipeline API and retries deferred tagging across instances', async () => {
  const { host, run, create } = runtime('doc_pipeline_browser_module.js');
  const standalone = runtime('doc_pipeline_module.js').create;
  const pipeline = create({});
  expect(Object.keys(create).sort()).toEqual(Object.keys(standalone).sort());
  expect(Object.keys(pipeline).sort()).toEqual(Object.keys(standalone({})).sort());
  expect(host.AlloModules.PdfTagging).toBeUndefined();
  const load = vi.fn().mockRejectedValue(new Error('reached PDF parser'));
  host.PDFLib = { PDFDocument: { load } };
  host.__alloEnsurePdfTagging = vi.fn(async () => {
    run('pdf_tagging_module.js');
    return host.AlloModules.PdfTagging;
  }).mockRejectedValueOnce(new Error('download failed'));
  const bytes = new Uint8Array([37, 80, 68, 70]);
  await expect(pipeline.createTaggedPdf(bytes, {})).rejects.toThrow('download failed');
  expect(load).not.toHaveBeenCalled();
  for (const instance of [pipeline, create({})]) {
    await expect(instance.createTaggedPdf(bytes, {})).rejects.toThrow('reached PDF parser');
  }
  expect(load).toHaveBeenCalledWith(bytes, { updateMetadata: false });
  expect(host.__alloEnsurePdfTagging).toHaveBeenCalledTimes(2);
});

it('keeps run ownership through a failed download, retry and document replacement', async () => {
  const { host, run, create } = runtime('doc_pipeline_browser_module.js');
  host.__alloPdfDocumentEpoch = 1;
  const pipeline = create({ warnLog() {}, addToast() {}, t: key => key, state: {} });
  const input = { base64: 'JVBERg==', fileName: 'lesson.pdf', auditResult: { score: 0 } };
  host.__alloEnsurePdfRemediation = vi.fn(async () => {
    host.__alloPdfDocumentEpoch++;
    run('pdf_remediation_module.js');
    return host.AlloModules.PdfRemediation;
  }).mockRejectedValueOnce(new Error('download failed'));
  await expect(pipeline.fixAndVerifyPdf({ ...input, auditResult: { score: -1 } }))
    .rejects.toMatchObject({ code: 'BASELINE_AUDIT_REQUIRED' });
  expect(host.__alloEnsurePdfRemediation).not.toHaveBeenCalled();
  const first = pipeline.fixAndVerifyPdf(input);
  await expect(pipeline.fixAndVerifyPdf(input)).rejects.toMatchObject({ isAlreadyRunning: true });
  await expect(first).rejects.toThrow('download failed');
  await expect(pipeline.fixAndVerifyPdf(input)).rejects.toMatchObject({ code: 'ALLO_STALE_DOCUMENT' });
  await expect(pipeline.fixAndVerifyPdf({ ...input, fileName: 'invalid.gif' }))
    .rejects.toMatchObject({ code: 'ALLO_IMAGE_TYPE_UNSUPPORTED' });
  expect(host.__alloEnsurePdfRemediation).toHaveBeenCalledTimes(2);
  expect(host.AlloModules.PdfTagging).toBeUndefined();
});

it('derives the browser scripts and public copies from the standalone pipeline', () => {
  execFileSync(process.execPath, ['dev-tools/build_doc_pipeline_browser.cjs', '--check']);
}, 30000);
