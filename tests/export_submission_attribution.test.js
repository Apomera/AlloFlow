import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';

// The addresses, public-key labels and student work here are synthetic.
// No Google service or real return endpoint is involved.
const read = name => readFileSync(name, 'utf8');
const handlers = read('export_handlers_module.js');
const view = read('view_export_preview_source.jsx');
const packageBody = view.slice(view.indexOf('  const runPackageExport = React.useCallback'), view.indexOf('\n', view.indexOf('builderResourceIds, typeof builderViewFilter', view.indexOf('  const runPackageExport = React.useCallback'))));
const key = { kty: 'AKP', alg: 'X-Wing', pub: 'class-demo' };
const route = { url: 'https://example.invalid/class', id: 'PK-00000000-0000-0000-0000-000000000000', k: 'current-example', expiresAt: '2099-01-01T00:00:00.000Z' };
const identity = { classId: 'science', assignmentId: 'water' };
const jsonTag = (name, value) => '<script type="application/json" id="alloflow-' + name + '">' + JSON.stringify(value) + '</script>';
function page({ id = identity, publicKey = key, target = route } = {}) {
  const html = '<!doctype html><html><head><title>Water</title>' +
    jsonTag('class-public-key', publicKey) +
    (id ? jsonTag('submission-identity', id) : '') +
    (target ? jsonTag('mailbox-target', target) : '') +
    '</head><body><main><h1>Water</h1><p>Where did it go?</p><textarea>PRIVATE_RESPONSE</textarea></main>' +
    '<div id="alloflow-save-cta"><p>Finished?</p><p data-allo-file-description="Envíe un archivo.">Send to mailbox</p>' +
    '<button id="alloflow-save-submission-btn">Save work</button></div></body></html>';
  return new DOMParser().parseFromString(html, 'text/html');
}
const resources = () => [{ id: 'water', type: 'quiz', data: { question: 'First edit' } }];
function context() {
  const history = resources();
  return {
    _docPipeline: {}, history, sourceTopic: 'Rain',
    getExportableHistory: () => history, getSkippedResources: () => [],
    rosterKey: { classId: 'science', submissionKey: { classId: 'science', publicJwk: key } },
    alloStableAssignmentId: list => list[0]?.id,
    _alloResolveExportMailboxTarget: vi.fn(() => route),
    addToast: vi.fn()
  };
}
let previous, oldLoader, api, downloads, clicked;
beforeEach(() => {
  previous = window.AlloModules;
  oldLoader = window.__alloEnsureLazyModule;
  window.AlloModules = {};
  new Function(handlers)();
  api = window.AlloModules.ExportHandlers;
  downloads = [];
  clicked = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  class FileURL extends URL {}
  FileURL.createObjectURL = blob => { downloads.push(blob); return 'blob:example-' + downloads.length; };
  FileURL.revokeObjectURL = () => {};
  vi.stubGlobal('URL', FileURL);
});
afterEach(() => {
  for (const el of document.querySelectorAll('[data-allo-read-aloud-modal],#allo-project-backup-download,#allo-private-teacher-download')) el.remove();
  window.AlloModules = previous;
  window.__alloEnsureLazyModule = oldLoader;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
function blobText(blob) {
  if (blob.text) return blob.text();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsText(blob);
  });
}

describe('Student return attribution', () => {
  it.each([key, { kty: 'RSA', n: 'demo', e: 'label' }])('keeps the single verified matching route for a %s class', publicKey => {
    const deps = context();
    deps.rosterKey.submissionKey.publicJwk = publicKey;
    const root = page({ publicKey }).documentElement;
    expect(api.verifySubmissionReturn(root, deps)).toBe(true);
    expect(deps._alloResolveExportMailboxTarget).toHaveBeenCalledWith(deps.history, 'science', 'water');
    expect(JSON.parse(root.querySelector('#alloflow-mailbox-target').textContent)).toEqual(route);
  });
  it.each([
    ['unverified', null],
    ['different endpoint', { ...route, url: 'https://example.invalid/other' }],
    ['reissued', { ...route, k: 'changed' }],
    ['changed assignment pack', { ...route, id: 'PK-10000000-0000-0000-0000-000000000000' }],
    ['expired', { ...route, expiresAt: '2021-01-01T00:00:00Z' }],
    ['invalid expiry', { ...route, expiresAt: 'invalid' }]
  ])('removes a %s route but retains the file return', (why, active) => {
    const deps = context();
    deps._alloResolveExportMailboxTarget = () => active;
    const saved = /expir/.test(why) ? active : route;
    const root = page({ target: saved });
    expect(api.verifySubmissionReturn(root, deps)).toBe(true);
    expect(root.querySelector('#alloflow-mailbox-target')).toBeNull();
    expect(root.querySelector('#alloflow-class-public-key')).toBeTruthy();
    expect(root.querySelector('#alloflow-save-submission-btn')).toBeTruthy();
    expect(root.querySelector('#alloflow-save-cta').textContent).toContain('Envíe un archivo.');
    expect(root.documentElement.outerHTML).not.toContain('current-example');
  });
  it('never chooses a route from duplicate tags or a legacy page without assignment identity', () => {
    for (const root of [page(), page({ id: null })]) {
      if (root.querySelector('#alloflow-submission-identity')) root.head.insertAdjacentHTML('beforeend', jsonTag('mailbox-target', route));
      expect(api.verifySubmissionReturn(root, context())).toBe(true);
      expect(root.querySelectorAll('#alloflow-mailbox-target')).toHaveLength(0);
    }
  });
  it.each([
    { id: { ...identity, classId: 'another' } },
    { id: { ...identity, assignmentId: 'other-task' } },
    { publicKey: { ...key, pub: 'former-class' } },
    { publicKey: null },
  ])('blocks a stale class or task even when handing in a file, %j', options => {
    expect(() => api.verifySubmissionReturn(page({ ...options, target: null }), context())).toThrow(/class or assignment/);
  });
  it('does not reuse a configured target or a recent unrelated share when regenerating a direct quiz', async () => {
    const deps = context();
    const old = { ...route, k: 'old-class' };
    deps._alloResolveExportMailboxTarget = vi.fn(() => null);
    deps._alloResolveHostedShareMailbox = vi.fn(() => old);
    deps.recentQrShares = [{ type: 'assignment-pack-hosted', packId: old.id, packSecret: old.k }];
    deps.exportConfig = { assessmentMode: true, classId: 'previous', classPublicJwk: { ...key, pub: 'old' }, assignmentId: 'previous-task', mailboxSubmitTarget: old };
    deps.studentResponses = { answer: 'PRIVATE_RESPONSE' };
    deps.generateFullPackHTML = vi.fn((list, topic, paper, responses, config) => {
      return page({ publicKey: config.classPublicJwk, id: { classId: config.classId, assignmentId: config.assignmentId }, target: config.mailboxSubmitTarget || null }).documentElement.outerHTML;
    });
    const pending = api.handleExport('html', deps);
    deps.history[0].data.question = 'Changed later';
    deps.exportConfig.assessmentMode = false;
    expect(await pending).toBe(true);
    const [items, , , answers, cfg] = deps.generateFullPackHTML.mock.calls[0];
    expect(items[0].data.question).toBe('First edit');
    expect(cfg).toMatchObject({ assessmentMode: true, classId: 'science', classPublicJwk: key, assignmentId: 'water' });
    expect(cfg.mailboxSubmitTarget).toBeUndefined();
    expect(deps._alloResolveHostedShareMailbox).not.toHaveBeenCalled();
    expect(answers).toEqual({});
    expect(clicked).toHaveBeenCalledTimes(1);
    const html = await blobText(downloads[0]);
    expect(html).not.toMatch(/old-class|PRIVATE_RESPONSE|alloflow-mailbox-target/);
    expect(html).toContain('alloflow-class-public-key');
    expect(deps.addToast).toHaveBeenCalledWith(expect.stringContaining('download requested'), 'success');
  });
  it.each(['stale key', 'revoked share', 'matching'])('checks the actual Builder HTML before release with %s', async state => {
    const deps = context();
    const doc = page(state === 'stale key' ? { publicKey: { ...key, pub: 'yesterday' } } : {});
    const close = vi.fn();
    const pending = api.executeExportFromPreview({ ...deps, exportPreviewMode: 'html', exportPreviewRef: { current: { contentDocument: doc } },
      exportConfig: { includeStudentResponses: false }, builderViewFilter: 'student', setShowExportPreview: close });
    if (state === 'revoked share') deps._alloResolveExportMailboxTarget.mockReturnValue(null);
    document.querySelector('[data-allo-read-aloud-modal] [data-r="no"]').click();
    expect(await pending).toBe(state !== 'stale key');
    if (state === 'stale key') {
      expect(clicked).not.toHaveBeenCalled();
      expect(close).not.toHaveBeenCalled();
      expect(deps.addToast).toHaveBeenCalledWith(expect.stringContaining('different class'), 'error');
    } else {
      const html = await blobText(downloads[0]);
      expect(html.includes('current-example')).toBe(state === 'matching');
      expect(html).not.toContain('PRIVATE_RESPONSE');
      expect(html).toContain('alloflow-save-submission-btn');
      expect(doc.querySelector('#alloflow-mailbox-target')).toBeTruthy();
    }
  });
});

describe('Return requests in student IMS packages', () => {
  it.each(['matching', 'revoked', 'unavailable', 'other class'])('checks the cloned page when the mailbox is %s', async state => {
    const deps = context();
    const doc = page(state === 'other class' ? { id: { ...identity, classId: 'wrong' } } : {});
    if (state === 'revoked') deps._alloResolveExportMailboxTarget = () => null;
    const deliver = vi.fn(async () => true);
    const success = vi.fn(), release = vi.fn();
    const env = {
      React: { useCallback: fn => fn }, props: { verifyBuilderReturn: root => window.AlloModules.ExportHandlers?.verifySubmissionReturn?.(root, deps) === true },
      altExportBusy: false, beginAlternativeExport: () => true, finishAlternativeExport: release, builderResourceIds: [],
      handleExportIMS: deliver, handleExportH5P: null, handleExportQTI: null, addToast: vi.fn(), qtiAssessments: [], selectedQtiKey: '',
      h5pActivities: [], selectedH5PKey: '', exportConfig: { includeStudentResponses: false }, onExportSuccess: success, t: null,
      builderText: (_, en) => en, getCleanBuilderDocument: () => ({ title: 'Water', clone: doc.documentElement.cloneNode(true) })
    };
    const lib = view.slice(view.indexOf('const _BUILDER_STYLE_GALLERY'), view.indexOf('function ExportPreviewView'));
    const run = new Function(...Object.keys(env), lib + '\n' + packageBody + '\nreturn runPackageExport;')(...Object.values(env));
    delete window.AlloModules.ExportHandlers;
    window.__alloEnsureLazyModule = vi.fn(async () => {
      if (state !== 'unavailable') window.AlloModules.ExportHandlers = api;
    });
    await run('ims');
    expect(release).toHaveBeenCalledOnce();
    expect(window.__alloEnsureLazyModule).toHaveBeenCalledOnce();
    if (state === 'other class' || state === 'unavailable') {
      expect(deliver).not.toHaveBeenCalled();
      expect(success).not.toHaveBeenCalled();
      expect(env.addToast).toHaveBeenCalledWith(expect.any(String), 'error');
    } else {
      expect(deliver).toHaveBeenCalledOnce();
      const { liveHtml } = deliver.mock.calls[0][0];
      expect(liveHtml).not.toContain('PRIVATE_RESPONSE');
      expect(liveHtml.includes('current-example')).toBe(state === 'matching');
      expect(liveHtml).toContain('alloflow-save-submission-btn');
      expect(success).toHaveBeenCalledOnce();
    }
    expect(doc.querySelector('#alloflow-mailbox-target')).toBeTruthy();
  });
});
