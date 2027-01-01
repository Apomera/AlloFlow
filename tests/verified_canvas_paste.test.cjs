'use strict';
// node --test tests/verified_canvas_paste.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { preparePaste, startupScripts, verifyStartup } = require('../dev-tools/make_verified_canvas.cjs');
const { preparePreview } = require('../dev-tools/make_staging_canvas.cjs');
const { BEGIN_MARKER, END_MARKER, readEmbeddedManifest, buildHostBlock, replaceHostBlock, canonical } = require('../dev-tools/build_browser_delivery_manifest.cjs');
const { canvasCompileWarnings } = require('../dev-tools/check_anti_canvas_compile.cjs');

const host = fs.readFileSync(path.join(__dirname, '..', 'AlloFlowANTI.txt'), 'utf8');
const release = readEmbeddedManifest(host);
const commit = '5'.repeat(40);
const fixture = {
  ...release, fallbackCommit: commit,
  assets: Object.fromEntries(Object.keys(release.assets).map(file => {
    const bytes = Buffer.from('Reviewed ' + file);
    return [file, { bytes: bytes.length, integrity: 'sha384-' + createHash('sha384').update(bytes).digest('base64') }];
  })),
};
const pinned = 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow@' + commit + '/';
const headers = { 'content-type': 'application/javascript; charset=utf-8', 'access-control-allow-origin': '*' };
const script = (file, extra) => ({ bytes: Buffer.from('Reviewed ' + file), headers: new Headers({ ...headers, ...extra }) });
function hostWithMirror(fallbackCommit) {
  const body = { ...release, fallbackCommit };
  delete body.releaseId;
  const releaseId = createHash('sha256').update(canonical(body)).digest('hex');
  return replaceHostBlock(host, buildHostBlock({ ...body, releaseId }));
}

test('startup covers the modules from the failed paste, including deferred panels and recovery', () => {
  const names = startupScripts(host).map(x => x.name);
  for (const name of ['ConfirmDialog', 'UtilsPure', 'MiscComponents', 'HeaderBar', 'AppStyles',
    'ViewLaunchPadModule', 'AlloCommandContext', 'AlloCommands', 'HostHandlers', 'SidebarPanels', 'CanvasRecoveryDialogView']) {
    assert.ok(names.includes(name), name);
  }
  assert.equal(new Set(names).size, names.length);
  assert.ok(startupScripts(host).every(row => new URL(row.url).searchParams.has('v')));
});

test('private preview checks the selected branch and refuses files from another build', async () => {
  const { releaseId, ...body } = fixture;
  const manifest = { ...body, releaseId: createHash('sha256').update(canonical(body)).digest('hex') };
  const source = replaceHostBlock(host, buildHostBlock(manifest));
  const args = ['--verify', '--branch=Teacher-Preview'];
  const urls = [];
  const result = await preparePreview(source, args, async url => {
    urls.push(url);
    return script(new URL(url).pathname.slice(1));
  });
  assert.equal(result.previewHost, 'https://teacher-preview.alloflow-cdn.pages.dev/');
  assert.equal(result.checked, startupScripts(source).length);
  assert.ok(urls.every(url => url.startsWith(result.previewHost) && new URL(url).searchParams.has('v')));
  assert.ok(result.rewritten.includes(result.previewHost + 'view_header_module.js'));
  assert.ok(result.rewritten.includes(manifest.releaseId));
  await assert.rejects(preparePreview(source, args, async () => script('stale')), /preview failed .*Expected \d+ bytes and received/);
  await assert.rejects(preparePreview(source, args, async url =>
    script(new URL(url).pathname.slice(1).replace(/^./, '!'))), /file size matches but the SHA-384 checksum differs/);
  await assert.rejects(preparePreview(source, args, async () => { throw new Error('offline'); }), /offline/);
});

test('branch startup checks and the generated browser loader agree on both HTTPS and blob pages', async () => {
  const { releaseId, ...body } = fixture;
  const manifest = { ...body, releaseId: createHash('sha256').update(canonical(body)).digest('hex') };
  const source = replaceHostBlock(host, buildHostBlock(manifest));
  const requests = [];
  const { rewritten, previewHost } = await preparePreview(source, ['--verify'], async url => {
    requests.push(url);
    return script(new URL(url).pathname.slice(1));
  });
  const policy = rewritten.slice(rewritten.indexOf(BEGIN_MARKER), rewritten.indexOf(END_MARKER));
  const trustedBase = rewritten.match(/function _alloTrustedPageBase\(location\) \{[^}]+\}/)[0];
  const sandbox = { URL };
  vm.runInNewContext(policy + '\n' + trustedBase + '\nthis.base = _alloTrustedPageBase; this.factory = _alloCreateBrowserDeliveryPolicy; this.release = _alloBrowserDeliveryManifest;', sandbox);
  assert.equal(canonical(sandbox.release), canonical(manifest));
  for (const href of ['https://canvas.example.test/preview/', 'blob:https://canvas.example.test/token']) {
    const loader = sandbox.factory(sandbox.release, { baseUrl: sandbox.base({ href }) });
    for (const url of requests) {
      const element = loader.configureScript({}, url);
      const file = new URL(url).pathname.slice(1);
      assert.equal(element.src, url);
      assert.equal(element.integrity, manifest.assets[file].integrity);
      assert.equal(element.crossOrigin, 'anonymous');
    }
    assert.throws(() => loader.configureScript({}, previewHost + 'unknown_module.js'));
    assert.throws(() => loader.configureScript({}, requests[0].replace('staging.', 'other.')));
  }
  assert.ok(rewritten.includes("const WHITEBOARD_ORIGIN = 'https://alloflow-cdn.pages.dev'"));
});

test('both exporters check the actual versioned script path when a release uses it', async () => {
  const file = 'view_header_module.js';
  const { releaseId, assets, ...rest } = fixture;
  const body = {
    ...rest, schemaVersion: 2,
    assets: Object.fromEntries(Object.entries(assets).map(([key, asset]) =>
      [key, { ...asset, versioned: key === file }])),
  };
  const manifest = { ...body, releaseId: createHash('sha256').update(canonical(body)).digest('hex') };
  const source = replaceHostBlock(host, buildHostBlock(manifest));
  const expectedPath = '/app/module-files/' + Buffer.from(assets[file].integrity.slice(7), 'base64').toString('base64url') + '/' + file;
  const urls = [];
  const response = async url => {
    urls.push(url);
    return script(new URL(url).pathname.split('/').pop());
  };
  await verifyStartup(source, manifest, manifest, response);
  await preparePreview(source, ['--verify'], response);
  assert.deepEqual(urls.filter(url => url.includes(file)), [
    'https://alloflow-cdn.pages.dev' + expectedPath,
    'https://staging.alloflow-cdn.pages.dev' + expectedPath,
  ]);
});

test('offline preview uses the same script origin but makes no verification claims', async () => {
  const result = await preparePreview(host, [], async () => assert.fail('unexpected request'));
  assert.equal(result.checked, 0);
  assert.ok(result.rewritten.includes("url.origin === 'https://staging.alloflow-cdn.pages.dev'"));
  assert.ok(result.rewritten.includes("parsed.origin !== 'https://staging.alloflow-cdn.pages.dev'"));
  assert.equal(result.rewritten.replaceAll('https://staging.alloflow-cdn.pages.dev', 'https://alloflow-cdn.pages.dev'), host);
});

test('Canvas offers Retry for an unpublished start screen without blocking working or published builds', () => {
  const section = host.match(/const canvasLaunchHelp = [\s\S]*?\) : null;/);
  assert.ok(section, 'Missing Canvas startup recovery');
  const code = require('esbuild').transformSync(section[0], { loader: 'jsx', jsxFactory: 'element' }).code;
  let retries = 0;
  const show = (overrides = {}) => vm.runInNewContext(code + '\ncanvasLaunchHelp', {
    isCanvas: true, _alloBrowserDeliveryManifest: { fallbackCommit: null }, hasSelectedMode: false,
    isAppReady: false, moduleLoadInfo: { failed: ['ViewLaunchPadModule'] },
    window: { AlloModules: {}, __alloRetryFailedModules: () => { retries++; } },
    t: (_, fallback) => fallback,
    element: (tag, props, ...children) => ({ tag, props, children }),
    ...overrides,
  });
  const notice = show();
  assert.match(JSON.stringify(notice), /verified export/);
  const retry = notice.children[0].children.find(node => node.tag === 'button');
  assert.equal(retries, 0);
  retry.props.onClick();
  assert.equal(retries, 1);
  assert.ok(show({ isAppReady: true }));
  assert.equal(show({ isCanvas: false }), null);
  assert.equal(show({ _alloBrowserDeliveryManifest: { fallbackCommit: commit } }), null);
  assert.equal(show({ moduleLoadInfo: { failed: ['MiscModals'] } }), null);
  assert.equal(show({ hasSelectedMode: true }), null);
  assert.equal(show({ window: { AlloModules: { LaunchPadView: () => {} } } }), null);
});

test('the release stays authoritative if the public host and its script URLs disagree', async () => {
  const stale = 'view_header_module.js';
  const unavailable = 'view_confirm_dialog_module.js';
  const blocked = 'utils_pure_module.js';
  const badType = 'app_styles_module.js';
  const responses = async url => {
    const file = new URL(url).pathname.split('/').pop();
    if (url.startsWith(pinned)) return script(file);
    if (file === stale) return script(file.replace('header', 'olderx'));
    if (file === unavailable) throw new Error('offline');
    if (file === blocked) return script(file, { 'access-control-allow-origin': 'https://example.org' });
    if (file === badType) return script(file, { 'content-type': 'text/html' });
    return script(file);
  };
  const { preferred, report } = await verifyStartup(host, fixture, fixture, responses);
  assert.deepEqual(preferred, new Set([stale, unavailable, blocked, badType]));
  assert.equal(report.length, startupScripts(host).length);
  assert.ok(report.every(x => !preferred.has(x.file) || x.location === pinned + x.file));
});

test('a bad pinned response can only fall back to approved Pages bytes', async () => {
  const published = { assets: { ...fixture.assets, 'misc_components_module.js': { integrity: 'old' } } };
  const result = await verifyStartup(host, fixture, published, async url =>
    script(url.startsWith(pinned) ? 'old' : new URL(url).pathname.split('/').pop()));
  assert.equal(result.preferred.size, 0);
  await assert.rejects(verifyStartup(host, fixture, published, async () => script('bad')), /No verified copy/);
  await assert.rejects(verifyStartup(host, { ...fixture, fallbackCommit: null }, published), /local build/);
});

test('the paste changes Canvas routing only, never the manifest, desktop URLs or unrelated modules', () => {
  // Use a synthetic immutable revision for the pure URL-selection logic.
  const pages = 'https://alloflow-cdn.pages.dev/';
  const file = 'view_header_module.js';
  const published = hostWithMirror(commit);
  const source = preparePaste(published, [file, 'ui_strings_core.js']);
  assert.deepEqual(readEmbeddedManifest(source), readEmbeddedManifest(published));
  const fn = source.slice(source.indexOf('    const canvasPinnedModules = '), source.indexOf('    var localizeModuleUrl = '));
  const target = (url, isCanvas, local, urlFromPolicy = pinned + file) => vm.runInNewContext(
    fn + '\ncanvasModuleUrl(input)', {
      _isCanvasEnv: isCanvas, usesLocalModuleAssets: local, input: url,
      __alloBrowserDelivery: { fallbackUrl: () => urlFromPolicy },
    });
  assert.equal(target(pages + file + '?v=abc', true, false), pinned + file);
  assert.equal(target(pages + file, true, true), pages + file);
  assert.equal(target(pages + file, false, false), pages + file);
  assert.equal(target(pages + file, true, false, null), pages + file);
  for (const url of ['https://example.org/' + file, pages + 'tool_catalog_module.js', './' + file]) {
    assert.equal(target(url, true, false), url);
  }
  assert.ok(source.includes('url !== pagesModuleUrl ? pagesModuleUrl : moduleFallbackUrl(originalUrl, url)'));
  assert.ok(source.includes('__alloBrowserDelivery.configureScript(s, canvasModuleUrl(requestedPluginUrl))'));
  assert.ok(source.includes('https://raw.githubusercontent.com/Apomera/AlloFlow/' + commit + '/'));
  assert.deepEqual(canvasCompileWarnings(source), []);
  assert.equal(preparePaste(published, []), published);
  assert.throws(() => preparePaste(published, ['unapproved.js']), /Unrecognized/);
  assert.throws(() => preparePaste(hostWithMirror(null), [file]), /local build/);
  assert.throws(() => preparePaste(published.replace('var localizeModuleUrl', 'var otherLoader'), [file]), /loader changed/);
});
