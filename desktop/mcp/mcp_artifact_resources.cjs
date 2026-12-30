'use strict';

/**
 * MCP Artifact Resource Store (Phase 4 Wave 2 extraction from alloflow-remediation-mcp-stdio.cjs).
 *
 * Publishes completed remediation and narration artifacts as bounded MCP resources
 * (`alloflow-remediation://artifact/<runId>/<role>`) with on-disk re-stat checks,
 * allowed-root enforcement, and atomic index persistence.
 */

const fs = require('fs');
const path = require('path');

const ARTIFACT_URI_PREFIX = 'alloflow-remediation://artifact/';
const ARTIFACT_ROLE_META = {
  source: { label: 'Original document (before)', description: 'The untouched input document the remediation started from.' },
  accessibleHtml: { label: 'Accessible HTML (after)', description: 'The remediated, accessible version of the document.' },
  taggedPdf: { label: 'Tagged PDF (check verification report)', description: 'The tagged export; review-required filenames and report status identify outputs needing further verification.' },
  report: { label: 'Remediation report', description: 'Scores, distribution verdict and every fidelity/honesty disclosure.' },
  completionManifest: { label: 'Completion manifest', description: 'Role, size and sha256 of each artifact, bound to the source hash.' },
  audioWav: { label: 'Complete narration (WAV)', description: 'Uncompressed PCM audio narration of the accessible document.' },
  audioMp3: { label: 'Complete narration (MP3)', description: 'Compressed MP3 audio narration of the accessible document.' },
  narratedHtml: { label: 'Document with audio playback', description: 'Accessible HTML document paired with synchronized audio playback controls.' },
  readalongEpub: { label: 'Synchronized read-along EPUB', description: 'EPUB 3 read-along package with SMIL Media Overlays synchronized to the narration.' },
  narrationReport: { label: 'Narration coverage report', description: 'Narration coverage, voice routing, timing, and EPUB verification report.' },
};
const ARTIFACT_ROLE_ORDER = Object.keys(ARTIFACT_ROLE_META);
// Big enough for real remediated documents, small enough that one read cannot
// wedge a stdio transport. Oversized artifacts still list, and the error names
// the path so the caller can open it directly.
const ARTIFACT_MAX_READ_BYTES = 12 * 1024 * 1024;
const ARTIFACT_MIME_BY_EXT = {
  '.html': 'text/html', '.htm': 'text/html', '.json': 'application/json',
  '.pdf': 'application/pdf', '.md': 'text/markdown', '.txt': 'text/plain',
  '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.epub': 'application/epub+zip',
};
const ARTIFACT_TEXT_MIMES = new Set(['text/html', 'application/json', 'text/markdown', 'text/plain']);
const MAX_ARTIFACT_RUNS = 100;
const ARTIFACT_INDEX_SCHEMA = 1;
const ARTIFACT_INDEX_FILE = 'artifact-index.json';

function artifactUri(runId, role) {
  return ARTIFACT_URI_PREFIX + encodeURIComponent(runId) + '/' + role;
}

function parseArtifactUri(uri) {
  if (typeof uri !== 'string' || !uri.startsWith(ARTIFACT_URI_PREFIX)) return null;
  const rest = uri.slice(ARTIFACT_URI_PREFIX.length);
  const slash = rest.lastIndexOf('/');
  if (slash <= 0) return null;
  const role = rest.slice(slash + 1);
  if (!Object.prototype.hasOwnProperty.call(ARTIFACT_ROLE_META, role)) return null;
  let runId;
  try { runId = decodeURIComponent(rest.slice(0, slash)); } catch (_) { return null; }
  if (!runId || runId.length > 200) return null;
  return { runId, role };
}

function createArtifactResourceStore(deps) {
  const {
    stateDir,
    atomicWriteJson,
    readBoundedJsonFileSync,
    enforceAllowedRoot,
    authorizedOpenInputFile,
    isInitialized,
    send,
    log,
  } = deps;

  function resolveStateDir() {
    return typeof stateDir === 'function' ? stateDir() : stateDir;
  }

  function artifactIndexPath() {
    return path.join(resolveStateDir(), ARTIFACT_INDEX_FILE);
  }

  // runId -> { runId, sourcePath, outDir, completedAt, entries: Map(role -> absolute path) }
  const artifactRuns = new Map();
  let artifactRunsRehydrated = false;

  // Registration happens only after the artifact is written, so a listed resource
  // is one that existed at least once. Reads re-stat before serving.
  function registerRunArtifacts(runId, sourcePath, outDir, files, completedAt) {
    if (!runId || !files) return null;
    const entries = new Map();
    try {
      if (sourcePath) {
        const ls = fs.lstatSync(sourcePath);
        if (!ls.isSymbolicLink() && ls.isFile()) entries.set('source', path.resolve(sourcePath));
      }
    } catch (_) {}
    for (const role of ARTIFACT_ROLE_ORDER) {
      if (role === 'source') continue;
      const candidate = files[role];
      if (!candidate || typeof candidate !== 'string') continue;
      try {
        const ls = fs.lstatSync(candidate);
        if (!ls.isSymbolicLink() && ls.isFile()) entries.set(role, path.resolve(candidate));
      } catch (_) {}
    }
    if (!entries.size) return null;
    artifactRuns.delete(runId);
    artifactRuns.set(runId, {
      runId,
      sourcePath: sourcePath ? path.resolve(sourcePath) : null,
      outDir: outDir ? path.resolve(outDir) : null,
      completedAt: completedAt || new Date().toISOString(),
      entries,
    });
    // Insertion-ordered Map: the oldest registration is the first key.
    while (artifactRuns.size > MAX_ARTIFACT_RUNS) {
      const oldest = artifactRuns.keys().next().value;
      if (oldest === undefined) break;
      artifactRuns.delete(oldest);
    }
    return artifactRuns.get(runId);
  }

  function persistArtifactIndex() {
    try {
      const runs = [];
      for (const run of artifactRuns.values()) {
        runs.push({
          runId: run.runId,
          sourcePath: run.sourcePath,
          outDir: run.outDir,
          completedAt: run.completedAt,
          entries: [...run.entries.entries()].map(([role, filePath]) => ({ role, path: filePath })),
        });
      }
      fs.mkdirSync(resolveStateDir(), { recursive: true });
      atomicWriteJson(artifactIndexPath(), { schema: ARTIFACT_INDEX_SCHEMA, runs });
    } catch (e) {
      if (!persistArtifactIndex._warned) {
        persistArtifactIndex._warned = true;
        log('artifact index is not persisting (' + ((e && e.message) || e) + ') — published resources will not survive a restart');
      }
    }
  }

  // Entries are read back as data, never trusted as paths to serve blindly:
  // registerRunArtifacts re-stats every one, so an index naming a file that has
  // since been deleted, replaced by a directory, or hand-edited to point
  // somewhere else still only republishes what actually exists — and a read
  // re-stats again before serving a byte.
  function loadPersistedArtifactIndex() {
    let parsed;
    try { parsed = readBoundedJsonFileSync(artifactIndexPath(), 16 * 1024 * 1024, false); } catch (_) { return; }
    if (!parsed || parsed.schema !== ARTIFACT_INDEX_SCHEMA || !Array.isArray(parsed.runs)) return;
    const ordered = parsed.runs
      .filter((run) => run && typeof run.runId === 'string' && Array.isArray(run.entries))
      .sort((a, b) => Date.parse(a.completedAt || 0) - Date.parse(b.completedAt || 0));
    for (const run of ordered) {
      const files = {};
      for (const entry of run.entries) {
        if (!entry || typeof entry.role !== 'string' || typeof entry.path !== 'string') continue;
        if (entry.role === 'source') continue;
        if (!Object.prototype.hasOwnProperty.call(ARTIFACT_ROLE_META, entry.role)) continue;
        files[entry.role] = entry.path;
      }
      registerRunArtifacts(run.runId, run.sourcePath, run.outDir, files, run.completedAt);
    }
  }

  // Persisted job records already carry result.files and result.input, so a
  // server restart can republish everything it produced without new state.
  function rehydrateArtifactRuns() {
    if (artifactRunsRehydrated) return;
    artifactRunsRehydrated = true;
    loadPersistedArtifactIndex();
    let names;
    try { names = fs.readdirSync(resolveStateDir()); } catch (_) { return; }
    const records = [];
    for (const n of names) {
      if (!/^rjob-.*\.json$/.test(n)) continue;
      try {
        const rec = readBoundedJsonFileSync(path.join(resolveStateDir(), n), 16 * 1024 * 1024, false);
        if (rec && rec.result && rec.result.files) records.push(rec);
      } catch (_) {}
    }
    records.sort((a, b) => Date.parse(a.finishedAt || a.createdAt || 0) - Date.parse(b.finishedAt || b.createdAt || 0));
    for (const rec of records) {
      registerRunArtifacts(rec.jobId, rec.result.input || rec.input, null, rec.result.files, rec.finishedAt);
    }
  }

  // Register, then tell the client its resource list grew. Without the
  // notification a client that listed resources before the run finished would
  // keep showing an empty shelf until someone re-listed by hand.
  function publishRunArtifacts(runId, sourcePath, outDir, files) {
    try {
      rehydrateArtifactRuns();
      const run = registerRunArtifacts(runId, sourcePath, outDir, files);
      if (!run) return null;
      persistArtifactIndex();
      if (typeof isInitialized === 'function' && isInitialized()) {
        send({ jsonrpc: '2.0', method: 'notifications/resources/list_changed' });
      }
      const published = [];
      for (const role of ARTIFACT_ROLE_ORDER) {
        const filePath = run.entries.get(role);
        if (!filePath) continue;
        published.push({
          role,
          label: ARTIFACT_ROLE_META[role].label,
          uri: artifactUri(run.runId, role),
          path: filePath,
          mimeType: ARTIFACT_MIME_BY_EXT[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
        });
      }
      return published;
    } catch (e) {
      // Publishing is a convenience over artifacts that are already safely on
      // disk and already named in the tool result. It must never fail a run.
      log('artifact resources not published (' + ((e && e.message) || e) + ')');
      return null;
    }
  }

  function listArtifactResources() {
    rehydrateArtifactRuns();
    const out = [];
    for (const run of artifactRuns.values()) {
      for (const role of ARTIFACT_ROLE_ORDER) {
        const filePath = run.entries.get(role);
        if (!filePath) continue;
        const meta = ARTIFACT_ROLE_META[role];
        let sizeBytes = null;
        try {
          enforceAllowedRoot(filePath, 'artifact');
          const ls = fs.lstatSync(filePath);
          if (ls.isSymbolicLink() || !ls.isFile()) continue;
          sizeBytes = ls.size;
        } catch (_) { continue; }
        out.push({
          uri: artifactUri(run.runId, role),
          name: run.runId + '/' + role,
          title: meta.label + ' — ' + path.basename(filePath),
          description: meta.description + ' Local path: ' + filePath,
          mimeType: ARTIFACT_MIME_BY_EXT[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
          size: sizeBytes,
        });
      }
    }
    return out;
  }

  function readArtifactResource(parsed) {
    rehydrateArtifactRuns();
    const run = artifactRuns.get(parsed.runId);
    const filePath = run && run.entries.get(parsed.role);
    if (!filePath) return null;
    enforceAllowedRoot(filePath, 'artifact');
    let fd = null;
    try {
      try {
        fd = authorizedOpenInputFile(filePath);
      } catch (err) {
        if (err && err.code === 'ENOENT') {
          throw new Error('That artifact is no longer on disk (' + filePath + '). It was moved or deleted after the run finished.');
        }
        if (err && err.rpcCode) throw err;
        throw new Error('That artifact is no longer accessible (' + filePath + '): ' + ((err && err.message) || err));
      }
      const stat = fs.fstatSync(fd);
      if (!stat.isFile()) throw new Error('That artifact is no longer a file: ' + filePath);
      if (stat.size > ARTIFACT_MAX_READ_BYTES) {
        throw new Error('Artifact is ' + stat.size + ' bytes, over the ' + ARTIFACT_MAX_READ_BYTES
          + '-byte inline limit. Open it directly: ' + filePath);
      }
      const mimeType = ARTIFACT_MIME_BY_EXT[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
      if (ARTIFACT_TEXT_MIMES.has(mimeType)) {
        return { uri: artifactUri(parsed.runId, parsed.role), mimeType, text: fs.readFileSync(fd, 'utf8') };
      }
      return { uri: artifactUri(parsed.runId, parsed.role), mimeType, blob: fs.readFileSync(fd).toString('base64') };
    } finally {
      if (fd !== null) try { fs.closeSync(fd); } catch (_) {}
    }
  }

  return {
    artifactRuns,
    artifactIndexPath,
    artifactUri,
    parseArtifactUri,
    registerRunArtifacts,
    persistArtifactIndex,
    loadPersistedArtifactIndex,
    publishRunArtifacts,
    rehydrateArtifactRuns,
    listArtifactResources,
    readArtifactResource,
  };
}

module.exports = {
  ARTIFACT_URI_PREFIX,
  ARTIFACT_ROLE_META,
  ARTIFACT_ROLE_ORDER,
  ARTIFACT_MAX_READ_BYTES,
  ARTIFACT_MIME_BY_EXT,
  ARTIFACT_TEXT_MIMES,
  MAX_ARTIFACT_RUNS,
  ARTIFACT_INDEX_SCHEMA,
  ARTIFACT_INDEX_FILE,
  artifactUri,
  parseArtifactUri,
  createArtifactResourceStore,
};
