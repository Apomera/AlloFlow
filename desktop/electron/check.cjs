#!/usr/bin/env node
'use strict';

const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const files = [
  path.join(__dirname, 'main.cjs'),
  path.join(__dirname, 'preload.cjs'),
  path.join(__dirname, 'security.cjs'),
  path.join(__dirname, 'coach-window-tracker.cjs'),
  path.join(__dirname, '..', '..', 'desktop/web-app', 'public', 'alloflow_desktop_bridge.js'),
  path.join(__dirname, '..', 'runtime', 'alloflow-desktop-runtime.cjs'),
  path.join(__dirname, '..', 'runtime', 'web-source-fetch.cjs'),
  path.join(__dirname, '..', 'command-center', 'command-center.js'),
  path.join(__dirname, '..', 'scripts', 'package-windows-safe.cjs'),
  path.join(__dirname, '..', 'scripts', 'verify-desktop-artifacts.cjs'),
  path.join(__dirname, '..', 'scripts', 'verify-packaged-layout.cjs'),
  path.join(__dirname, '..', 'scripts', 'test-desktop-artifact-verifier.cjs'),
];

for (const file of files) {
  execFileSync(process.execPath, ['-c', file], { stdio: 'inherit' });
}

const { isSameOrigin } = require('./security.cjs');
const trustedUrl = 'http://127.0.0.1:32170';
if (!isSameOrigin(trustedUrl + '/settings', trustedUrl)) {
  throw new Error('Desktop navigation guard rejected a trusted same-origin route.');
}
if (isSameOrigin('http://127.0.0.1:32170@evil.example/', trustedUrl)) {
  throw new Error('Desktop navigation guard accepted a userinfo-prefix origin bypass.');
}
if (isSameOrigin('http://127.0.0.1:32171/', trustedUrl)) {
  throw new Error('Desktop navigation guard accepted a different loopback port.');
}

const mainSource = fs.readFileSync(path.join(__dirname, 'main.cjs'), 'utf8');
for (const requiredBoundary of [
  "crypto.randomBytes(32).toString('base64url')",
  'configurePrivateApiRequestHeaders(mainWindow)',
  'details.frame.parent === null',
  "key.toLowerCase() === 'x-allo-desktop-token'",
  'runtime.configurePrivateApiToken(PRIVATE_API_TOKEN)',
]) {
  if (!mainSource.includes(requiredBoundary)) {
    throw new Error('Electron private API boundary is missing: ' + requiredBoundary);
  }
}

for (const requiredCoachOverlayBoundary of [
  "handleTrustedIpc('alloflow-desktop:coach-overlay-update'",
  "handleTrustedIpc('alloflow-desktop:coach-overlay-hide'",
  'transparent: true',
  'alwaysOnTop: true',
  'focusable: false',
  'coachOverlayWindow.setIgnoreMouseEvents(true',
  "displaySurface === 'monitor'",
  'screen.getDisplayNearestPoint(screen.getCursorScreenPoint())',
  'resolveTrackedCoachWindow(payload.sourceLabel, requestEpoch)',
  "process.platform !== 'win32'",
  'coach-window-bounds-windows.ps1',
]) {
  if (!mainSource.includes(requiredCoachOverlayBoundary)) {
    throw new Error('Electron coach overlay boundary is missing: ' + requiredCoachOverlayBoundary);
  }
}
const {
  parseWindowHandle,
  selectUniqueWindowSource,
} = require('./coach-window-tracker.cjs');
if (parseWindowHandle('window:12345:0') !== '12345') {
  throw new Error('Coach window tracker did not parse a decimal HWND source id.');
}
if (parseWindowHandle('window:0x2a:0') !== '42' || parseWindowHandle('screen:1:0') !== '') {
  throw new Error('Coach window tracker accepted an invalid source or rejected a hexadecimal HWND.');
}
const uniqueSource = selectUniqueWindowSource([
  { id: 'window:101:0', name: 'Example Settings' },
  { id: 'window:202:0', name: 'Other Window' },
], 'Example Settings');
if (!uniqueSource || uniqueSource.handle !== '101') {
  throw new Error('Coach window tracker did not select a unique exact title match.');
}
if (selectUniqueWindowSource([
  { id: 'window:101:0', name: 'Duplicate' },
  { id: 'window:202:0', name: 'Duplicate' },
], 'Duplicate') !== null) {
  throw new Error('Coach window tracker guessed between duplicate window titles.');
}
if (selectUniqueWindowSource([
  { id: 'window:101:0', name: 'Settings for Student A' },
], 'Settings') !== null) {
  throw new Error('Coach window tracker used unsafe fuzzy title matching.');
}
const preloadSource = fs.readFileSync(path.join(__dirname, 'preload.cjs'), 'utf8');
for (const requiredCoachOverlayBridge of [
  'updateCoachOverlay:',
  'hideCoachOverlay:',
  "ipcRenderer.invoke('alloflow-desktop:coach-overlay-update'",
  "ipcRenderer.invoke('alloflow-desktop:coach-overlay-hide'",
]) {
  if (!preloadSource.includes(requiredCoachOverlayBridge)) {
    throw new Error('Electron coach overlay preload bridge is missing: ' + requiredCoachOverlayBridge);
  }
}

const privateApiFilterMatch = mainSource.match(
  /function configurePrivateApiRequestHeaders\s*\([^)]*\)\s*\{[\s\S]*?const\s+filter\s*=\s*\{\s*urls\s*:\s*\[([\s\S]*?)\]\s*,?\s*\};[\s\S]*?onBeforeSendHeaders\s*\(\s*filter\s*,/
);
if (!privateApiFilterMatch) {
  throw new Error('Electron private API request filter could not be located.');
}
const privateApiFilterUrls = privateApiFilterMatch[1];
for (const requiredPrivateApiUrl of [
  "getBundledAppOrigin() + '/api/*'",
  "getCommandCenterUrl() + '/api/*'",
]) {
  if (!privateApiFilterUrls.includes(requiredPrivateApiUrl)) {
    throw new Error(
      'Electron private API request filter is missing scoped URL: ' + requiredPrivateApiUrl
    );
  }
}

for (const requiredContextMenuBoundary of [
  "Menu.buildFromTemplate(template)",
  "contents.on('context-menu'",
  "params.dictionarySuggestions",
  "contents.replaceMisspelling(suggestion)",
  "contents.session.addWordToSpellCheckerDictionary(misspelledWord)",
  "frame: contextFrame",
  "sourceType: params.menuSourceType",
  "app.on('browser-window-created'",
  "editableContextMenuWebContents.has(contents)",
  "contents.on('did-attach-webview'",
]) {
  if (!mainSource.includes(requiredContextMenuBoundary)) {
    throw new Error('Electron editable context menu is missing: ' + requiredContextMenuBoundary);
  }
}
for (const role of ['undo', 'redo', 'cut', 'copy', 'paste', 'delete', 'selectAll']) {
  if (!mainSource.includes("role: '" + role + "'")) {
    throw new Error('Electron editable context menu is missing standard edit role: ' + role);
  }
  const flag = 'can' + role.charAt(0).toUpperCase() + role.slice(1);
  if (!mainSource.includes("editFlag(params, '" + flag + "'")) {
    throw new Error('Electron editable context menu does not honor edit flag: ' + flag);
  }
}

const runtime = require(path.join(__dirname, '..', 'runtime', 'alloflow-desktop-runtime.cjs'));
const commandCenterSource = fs.readFileSync(path.join(__dirname, '..', 'command-center', 'command-center.js'), 'utf8');
for (const requiredBridgeBoundary of [
  'event.source !== target.window',
  'event.origin !== target.origin',
  "appBridgeRequest('config.apply'",
  "appBridgeRequest('kokoro.download'",
  "appBridgeRequest('sd.download'",
]) {
  if (!commandCenterSource.includes(requiredBridgeBoundary)) {
    throw new Error('Command-center app bridge boundary is missing: ' + requiredBridgeBoundary);
  }
}
const appBridgeSource = fs.readFileSync(path.join(__dirname, '..', '..', 'desktop/web-app', 'public', 'alloflow_desktop_bridge.js'), 'utf8');
const bridgeActions = Array.from(appBridgeSource.matchAll(/action === '([^']+)'/g), (match) => match[1]).sort();
if (JSON.stringify(bridgeActions) !== JSON.stringify(['config.apply', 'images.configure', 'kokoro.download', 'kokoro.test', 'sd.download', 'status.get'])) {
  throw new Error('Isolated app bridge exposes an unexpected capability set: ' + bridgeActions.join(', '));
}
const packageMetadata = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));
if (typeof packageMetadata.description !== 'string' || packageMetadata.description.length > 160) {
  throw new Error('Desktop package description must stay under 160 characters; NSIS uses it in fixed-size Windows metadata fields.');
}

if (appBridgeSource.includes('/api/config') || appBridgeSource.includes('X-Allo-Desktop-Token')) {
  throw new Error('Isolated app bridge contains a privileged API capability.');
}

const packagedResourcesRoot = path.join('C:', 'AlloFlow', 'resources');
if (runtime.resolveStaticAppDir(packagedResourcesRoot) !== path.join(packagedResourcesRoot, 'app-build')) {
  throw new Error('Packaged runtime did not resolve the external app-build resource.');
}

const builderConfig = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'electron-builder.json'), 'utf8'));
if (!Array.isArray(builderConfig.asarUnpack)
    || !builderConfig.asarUnpack.includes('electron/coach-window-bounds-windows.ps1')) {
  throw new Error('The native coach window bounds helper must be unpacked from app.asar for PowerShell.');
}
const packagingFiles = Array.isArray(builderConfig.files) ? builderConfig.files : [];
if (packagingFiles.includes('**/*')) {
  for (const resource of ['app-build', 'schoolbox', 'build-resources']) {
    if (!packagingFiles.includes('!' + resource + '/**')) {
      throw new Error('Desktop packaging would duplicate or archive external resource: ' + resource);
    }
  }
}

const installerSource = fs.readFileSync(path.join(__dirname, '..', 'build-resources', 'installer.nsh'), 'utf8');
for (const installerBoundary of [
  'FileSeek $InstallDiagnosticHandle 0 END',
  'ERROR=x64InstallerOnArm64',
  'ERROR=arm64InstallerOnX64',
  '/SD IDOK',
]) {
  if (!installerSource.includes(installerBoundary)) {
    throw new Error('Windows installer compatibility guard is missing: ' + installerBoundary);
  }
}
if ((installerSource.match(/SetErrorLevel 2/g) || []).length < 3) {
  throw new Error('Installer compatibility rejections must return explicit error level 2.');
}
if (builderConfig.nsis?.useZip !== true || builderConfig.nsis?.differentialPackage !== false) {
  throw new Error('Windows NSIS packages must use ZIP/nsisunz; Nsis7z silently failed extraction on Windows ARM.');
}
if (builderConfig.asar !== true) {
  throw new Error('Packaged desktop builds must keep asar enabled for embedded ASAR integrity validation.');
}
const requiredFuses = {
  runAsNode: false,
  enableCookieEncryption: true,
  enableNodeOptionsEnvironmentVariable: false,
  enableNodeCliInspectArguments: false,
  enableEmbeddedAsarIntegrityValidation: true,
  onlyLoadAppFromAsar: true,
  grantFileProtocolExtraPrivileges: false,
  resetAdHocDarwinSignature: true,
};
for (const [fuseKey, expectedValue] of Object.entries(requiredFuses)) {
  if (builderConfig.electronFuses?.[fuseKey] !== expectedValue) {
    throw new Error('Electron security fuse "' + fuseKey + '" must be set to ' + expectedValue + ' in desktop/electron-builder.json.');
  }
}

const safePackagerSource = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'package-windows-safe.cjs'), 'utf8');
for (const stagingBoundary of [
  'fs.mkdtempSync',
  'looksSynchronized(stageBase)',
  'verify-packaged-layout.cjs',
  'verify-desktop-artifacts.cjs',
  'copyVerified',
  'writeChecksumManifest(stageDist, windowsInstallers)',
  'checksumManifestName',
  'minimumStageFreeBytes',
  'fs.statfsSync(stageBase)',
]) {
  if (!safePackagerSource.includes(stagingBoundary)) {
    throw new Error('Safe Windows packaging is missing: ' + stagingBoundary);
  }
}
if (!String(packageMetadata.scripts?.['package:win']).includes('package-windows-safe.cjs')) {
  throw new Error('Local Windows packaging must use the safe out-of-sync-folder wrapper.');
}
const artifactVerifierSource = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'verify-desktop-artifacts.cjs'), 'utf8');
for (const integrityBoundary of [
  'parseUpdaterMetadata',
  'sha512 is attached to the wrong or modified artifact',
  'requireChecksumManifest',
  'SHA256SUMS-windows.txt',
]) {
  if (!artifactVerifierSource.includes(integrityBoundary)) {
    throw new Error('Release artifact integrity check is missing: ' + integrityBoundary);
  }
}
const installerSmokeSource = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'verify-windows-installer.ps1'), 'utf8');
for (const smokeBoundary of [
  'Refusing to run the destructive installer smoke test',
  'Get-AlloFlowRegistrations',
  'Test-RegistrationForRoot',
  'Wait-ProcessWithTimeout',
  'Get-PeMachine',
  'ARM64-only installer rejection returned',
  'ERROR=arm64InstallerOnX64',
  'WrongArchitectureRoot',
]) {
  if (!installerSmokeSource.includes(smokeBoundary)) {
    throw new Error('Windows installer smoke safety is missing: ' + smokeBoundary);
  }
}
if (!String(packageMetadata.scripts?.['verify:installer:win']).includes('verify-windows-installer.ps1')) {
  throw new Error('Windows installer smoke test is not wired into package scripts.');
}


const safeConfigPatch = runtime.sanitizeConfigPatch({
  selectedProvider: 'gemini',
  providers: { gemini: { baseUrl: 'https://generativelanguage.googleapis.com/v1beta' } },
  localEngine: { cloudFallbackEnabled: false },
});
if (safeConfigPatch.selectedProvider !== 'gemini' || safeConfigPatch.providers.gemini.baseUrl.indexOf('https://') !== 0) {
  throw new Error('Browser configuration allowlist rejected safe command-center fields.');
}
for (const unsafePatch of [
  { app: { command: 'powershell.exe' } },
  { localEngine: { binaryUrl: 'https://evil.example/tool.exe' } },
]) {
  let rejected = false;
  try {
    runtime.sanitizeConfigPatch(unsafePatch);
  } catch (_) {
    rejected = true;
  }
  if (!rejected) throw new Error('Browser configuration allowlist accepted a privileged field.');
}
console.log('[AlloFlow Desktop] Electron scaffold check passed');
