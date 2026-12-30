'use strict';

/**
 * Deterministic PDF Active-Content Inspector & Benign-Trigger Sanitizer for AlloFlow MCP.
 *
 * Real-world InDesign / Acrobat annual reports, booklets, and sponsorship packets often embed
 * benign `/AA` (additional actions), `/OpenAction`, or `/JS` print/page-navigation triggers that
 * cause fail-closed active-content gates to quarantine the document.
 *
 * This module inspects the full indirect object graph via `pdf-lib` and classifies findings into:
 *   - High-risk (NEVER stripped unless `allowHighRiskStrip: true`):
 *     `/Launch`, `/SubmitForm`, `/ImportData`, `/EmbeddedFiles`, `/RichMedia`, `/GoToE`
 *   - Sanitizable action/script triggers (stripped safely while preserving `/URI`, `/GoTo` links,
 *     page visuals, text, fonts, and form fields):
 *     `/OpenAction`, `/AA`, `/JavaScript`, `/JS`, `/Screen`, `/Movie`, `/Sound`, `/Rendition`
 *
 * After stripping, the output PDF bytes are re-loaded and re-inspected to verify 0 active-content
 * triggers remain. The original file is never modified in place.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const HIGH_RISK_ACTION_SUBTYPES = new Set(['Launch', 'SubmitForm', 'ImportData', 'GoToE', 'GoToR', 'RichMediaExecute']);
const SANITIZABLE_ACTION_SUBTYPES = new Set(['JavaScript', 'Rendition', 'Movie', 'Sound']);
const SANITIZABLE_ANNOT_SUBTYPES = new Set(['Screen', 'Movie', 'Sound']);
const HIGH_RISK_ANNOT_SUBTYPES = new Set(['RichMedia', 'FileAttachment']);

function resolvePdfLib(opts) {
  const o = opts || {};
  if (o.PDFLib && typeof o.PDFLib.PDFDocument === 'function') return o.PDFLib;
  const assetsRoots = [
    o.assetsRoot,
    process.env.ALLOFLOW_MCP_ASSETS_DIR,
    path.join(__dirname, '..', 'assets'),
    path.join(__dirname, '..', '..'),
  ].filter(Boolean);
  const candidates = [
    path.join(__dirname, 'vendor', 'pdf-lib.min.js'),
    ...assetsRoots.map((r) => path.join(r, 'runtime_assets', 'document', 'pdf-lib-1.17.1', 'pdf-lib.min.js')),
    path.join(__dirname, '..', '..', 'desktop', 'mcp', 'vendor', 'pdf-lib.min.js'),
    'pdf-lib',
  ];
  for (const cand of candidates) {
    try {
      if (cand !== 'pdf-lib' && !fs.existsSync(cand)) continue;
      const mod = require(cand);
      if (mod && typeof mod.PDFDocument === 'function') return mod;
    } catch (_) { /* continue */ }
  }
  throw new Error('pdf-lib is unavailable for PDF active-content inspection/sanitization.');
}

function pdfNameString(val) {
  if (!val) return '';
  if (typeof val.decodeText === 'function') return String(val.decodeText());
  const s = typeof val.asString === 'function' ? val.asString() : String(val);
  return s.startsWith('/') ? s.slice(1) : s;
}

function lookupDict(context, val, PDFDict, PDFRef) {
  if (!val) return null;
  const resolved = (val instanceof PDFRef) ? context.lookup(val) : val;
  return (resolved instanceof PDFDict) ? resolved : null;
}

function lookupArray(context, val, PDFArray, PDFRef) {
  if (!val) return null;
  const resolved = (val instanceof PDFRef) ? context.lookup(val) : val;
  return (resolved instanceof PDFArray) ? resolved : null;
}

function addFinding(counts, kind, risk) {
  const key = `${risk}:${kind}`;
  counts.set(key, (counts.get(key) || 0) + 1);
}

function isUnsafeUriString(val, context) {
  if (!val) return false;
  const resolved = context && typeof context.lookup === 'function' ? context.lookup(val) : val;
  if (!resolved) return false;
  let raw = '';
  if (typeof resolved.decodeText === 'function') raw = String(resolved.decodeText());
  else if (typeof resolved.asString === 'function') raw = String(resolved.asString());
  else return false;
  const compact = raw.replace(/[\x00-\x20\x7f]+/g, '');
  if (!compact) return false;
  const m = /^([a-z][a-z0-9+.-]*):/i.exec(compact);
  if (!m) return false;
  return !/^(?:http|https|mailto|tel)$/i.test(m[1]);
}

function inspectLoadedPdf(pdfDoc, PDFLib) {
  const { PDFDict, PDFArray, PDFName } = PDFLib;
  const ctx = pdfDoc.context;
  const counts = new Map();

  const visited = new WeakSet();

  const inspectValue = (val) => {
    if (val instanceof PDFDict) {
      inspectDict(val);
    } else if (val instanceof PDFArray) {
      if (visited.has(val)) return;
      visited.add(val);
      for (let i = 0; i < val.size(); i++) {
        inspectValue(val.get(i));
      }
    }
  };

  const inspectDict = (dict) => {
    if (!(dict instanceof PDFDict) || visited.has(dict)) return;
    visited.add(dict);
    const sVal = dict.get(PDFName.of('S'));
    const sName = sVal ? pdfNameString(sVal) : '';
    const subVal = dict.get(PDFName.of('Subtype'));
    const subName = subVal ? pdfNameString(subVal) : '';

    if (dict.has(PDFName.of('OpenAction'))) addFinding(counts, 'OpenAction', 'benign');
    if (dict.has(PDFName.of('AA'))) addFinding(counts, 'AA', 'benign');
    if (dict.has(PDFName.of('JavaScript'))) addFinding(counts, 'JavaScript', 'benign');
    if (dict.has(PDFName.of('JS'))) addFinding(counts, 'JS', 'benign');
    if (dict.has(PDFName.of('EmbeddedFiles'))) addFinding(counts, 'EmbeddedFiles', 'high_risk');
    if (dict.has(PDFName.of('EF'))) addFinding(counts, 'EmbeddedFiles', 'high_risk');
    if (dict.has(PDFName.of('XFA'))) addFinding(counts, 'XFA', 'high_risk');
    if (dict.has(PDFName.of('RichMediaContent')) || dict.has(PDFName.of('RichMediaSettings'))) {
      addFinding(counts, 'RichMedia', 'high_risk');
    }
    if (dict.has(PDFName.of('URI')) && isUnsafeUriString(dict.get(PDFName.of('URI')), ctx)) {
      addFinding(counts, 'UnsafeURI', 'high_risk');
    }

    if (sName) {
      if (HIGH_RISK_ACTION_SUBTYPES.has(sName)) addFinding(counts, sName, 'high_risk');
      else if (SANITIZABLE_ACTION_SUBTYPES.has(sName)) addFinding(counts, sName, 'benign');
    }
    if (subName) {
      if (HIGH_RISK_ANNOT_SUBTYPES.has(subName)) addFinding(counts, subName, 'high_risk');
      else if (SANITIZABLE_ANNOT_SUBTYPES.has(subName)) addFinding(counts, subName, 'benign');
    }

    // Recursively inspect every direct PDFDict/PDFArray child (never dereferencing PDFRef,
    // so indirect objects enumerated by ctx.enumerateIndirectObjects() are not double-counted).
    for (const [, v] of dict.entries()) {
      inspectValue(v);
    }
  };

  for (const [, obj] of ctx.enumerateIndirectObjects()) {
    if (obj instanceof PDFDict) inspectDict(obj);
    else if (obj && obj.dict instanceof PDFDict) inspectDict(obj.dict);
  }
  // Ensure catalog dict itself is always checked
  if (pdfDoc.catalog instanceof PDFDict) {
    // Already included in enumerateIndirectObjects, so don't double-count.
  }

  const benignFindings = [];
  const highRiskFindings = [];
  const findingsByType = {};
  for (const [k, count] of counts.entries()) {
    const [risk, type] = k.split(':');
    findingsByType[type] = (findingsByType[type] || 0) + count;
    if (risk === 'high_risk') highRiskFindings.push({ type, count });
    else benignFindings.push({ type, count });
  }
  const totalFindings = benignFindings.reduce((s, f) => s + f.count, 0) + highRiskFindings.reduce((s, f) => s + f.count, 0);
  return {
    totalFindings,
    benignFindings,
    highRiskFindings,
    findingsByType,
    hasActiveContent: totalFindings > 0,
    canAutoSanitize: totalFindings > 0 && highRiskFindings.length === 0,
  };
}

function toRealmUint8Array(pdfBytes) {
  if (typeof pdfBytes === 'string') return pdfBytes;
  if (pdfBytes instanceof Uint8Array) return new Uint8Array(pdfBytes.buffer, pdfBytes.byteOffset, pdfBytes.byteLength);
  if (ArrayBuffer.isView(pdfBytes)) return new Uint8Array(pdfBytes.buffer, pdfBytes.byteOffset, pdfBytes.byteLength);
  if (pdfBytes instanceof ArrayBuffer) return new Uint8Array(pdfBytes);
  return Uint8Array.from(pdfBytes);
}

async function inspectPdfActiveContent(pdfBytes, opts = {}) {
  const PDFLib = resolvePdfLib(opts);
  const input = toRealmUint8Array(pdfBytes);
  const pdfDoc = await PDFLib.PDFDocument.load(input, { updateMetadata: false, ignoreEncryption: false });
  return inspectLoadedPdf(pdfDoc, PDFLib);
}

function isDisallowedActionDict(dict, context, PDFLib, allowHighRisk) {
  if (!dict) return false;
  const { PDFName } = PDFLib;
  if (dict.has(PDFName.of('JS')) || dict.has(PDFName.of('JavaScript'))) return true;
  const sVal = dict.get(PDFName.of('S'));
  const sName = sVal ? pdfNameString(sVal) : '';
  if (SANITIZABLE_ACTION_SUBTYPES.has(sName)) return true;
  if (allowHighRisk && HIGH_RISK_ACTION_SUBTYPES.has(sName)) return true;
  if (allowHighRisk && isUnsafeUriString(dict.get(PDFName.of('URI')), context)) return true;
  return false;
}

function isDisallowedAnnotDict(dict, PDFLib, allowHighRisk) {
  if (!dict) return false;
  const { PDFName } = PDFLib;
  const subVal = dict.get(PDFName.of('Subtype'));
  const subName = subVal ? pdfNameString(subVal) : '';
  if (SANITIZABLE_ANNOT_SUBTYPES.has(subName)) return true;
  if (allowHighRisk && HIGH_RISK_ANNOT_SUBTYPES.has(subName)) return true;
  return false;
}

async function sanitizePdfActiveContent(pdfBytes, opts = {}) {
  const PDFLib = resolvePdfLib(opts);
  const { PDFDict, PDFArray, PDFName, PDFRef } = PDFLib;
  const allowHighRisk = opts.allowHighRiskStrip === true;
  const buf = Buffer.isBuffer(pdfBytes) ? pdfBytes : Buffer.from(pdfBytes);
  const pdfDoc = await PDFLib.PDFDocument.load(toRealmUint8Array(buf), { updateMetadata: false, ignoreEncryption: false });

  const before = inspectLoadedPdf(pdfDoc, PDFLib);
  if (!before.hasActiveContent) {
    return {
      ok: true,
      modified: false,
      blockedByHighRisk: false,
      before,
      after: before,
      strippedCounts: {},
      bytes: buf,
    };
  }
  if (before.highRiskFindings.length > 0 && !allowHighRisk) {
    return {
      ok: false,
      modified: false,
      blockedByHighRisk: true,
      before,
      after: before,
      strippedCounts: {},
      bytes: null,
      error: `Refusing auto-sanitization: high-risk active content detected (${before.highRiskFindings.map((f) => `${f.type}x${f.count}`).join(', ')}).`,
    };
  }

  const ctx = pdfDoc.context;
  const strippedCounts = {};
  const recordStrip = (k) => { strippedCounts[k] = (strippedCounts[k] || 0) + 1; };
  const refsToDelete = new Set();

  const strippedVisited = new WeakSet();

  const neutralizeKeys = ['S', 'Subtype', 'JS', 'JavaScript', 'AA', 'OpenAction', 'Next', 'F', 'P', 'R', 'C', 'EF', 'URI', 'XFA'];

  const collectNameTreeSubtree = (nodeVal, outRefs, seen = new WeakSet()) => {
    if (!nodeVal) return;
    if (nodeVal instanceof PDFRef) outRefs.add(nodeVal);
    const nodeDict = lookupDict(ctx, nodeVal, PDFDict, PDFRef);
    if (!nodeDict || seen.has(nodeDict)) return;
    seen.add(nodeDict);
    const kidsVal = nodeDict.get(PDFName.of('Kids'));
    if (kidsVal instanceof PDFRef) outRefs.add(kidsVal);
    const kidsArr = lookupArray(ctx, kidsVal, PDFArray, PDFRef);
    if (kidsArr) {
      for (let i = 0; i < kidsArr.size(); i++) {
        collectNameTreeSubtree(kidsArr.get(i), outRefs, seen);
      }
    }
    const namesVal = nodeDict.get(PDFName.of('Names'));
    if (namesVal instanceof PDFRef) outRefs.add(namesVal);
    const namesArr = lookupArray(ctx, namesVal, PDFArray, PDFRef);
    if (namesArr) {
      for (let i = 0; i < namesArr.size(); i++) {
        const entry = namesArr.get(i);
        if (entry instanceof PDFRef) {
          outRefs.add(entry);
          const entryDict = lookupDict(ctx, entry, PDFDict, PDFRef);
          if (entryDict) {
            for (const k of neutralizeKeys) {
              if (entryDict.has(PDFName.of(k))) entryDict.delete(PDFName.of(k));
            }
          }
        } else if (entry instanceof PDFDict) {
          for (const k of neutralizeKeys) {
            if (entry.has(PDFName.of(k))) entry.delete(PDFName.of(k));
          }
        }
      }
      while (namesArr.size() > 0) namesArr.remove(namesArr.size() - 1);
    }
    for (const k of ['Kids', 'Names', 'Limits']) {
      if (nodeDict.has(PDFName.of(k))) nodeDict.delete(PDFName.of(k));
    }
  };

  const stripDirectValue = (val) => {
    if (val instanceof PDFDict) {
      stripDict(val, null);
    } else if (val instanceof PDFArray) {
      if (strippedVisited.has(val)) return;
      strippedVisited.add(val);
      for (let i = 0; i < val.size(); i++) {
        stripDirectValue(val.get(i));
      }
    }
  };

  const stripDict = (dict, ownRef) => {
    if (!(dict instanceof PDFDict) || strippedVisited.has(dict)) return;
    strippedVisited.add(dict);
    // Remove top-level benign keys
    const directStripKeys = ['OpenAction', 'AA', 'JavaScript', 'JS', 'Rendition', 'Movie', 'Sound'];
    if (allowHighRisk) directStripKeys.push('EmbeddedFiles', 'EF', 'RichMediaContent', 'RichMediaSettings', 'XFA');
    for (const k of directStripKeys) {
      const nameObj = PDFName.of(k);
      if (dict.has(nameObj)) {
        const val = dict.get(nameObj);
        if (val instanceof PDFRef) refsToDelete.add(val);
        dict.delete(nameObj);
        recordStrip(k);
      }
    }

    // If this dictionary is a /Names dictionary, remove /JavaScript (and optionally /EmbeddedFiles)
    const namesVal = dict.get(PDFName.of('Names'));
    const namesDict = lookupDict(ctx, namesVal, PDFDict, PDFRef);
    if (namesDict) {
      if (namesDict.has(PDFName.of('JavaScript'))) {
        const jsTree = namesDict.get(PDFName.of('JavaScript'));
        collectNameTreeSubtree(jsTree, refsToDelete);
        namesDict.delete(PDFName.of('JavaScript'));
        recordStrip('Names.JavaScript');
      }
      if (allowHighRisk && namesDict.has(PDFName.of('EmbeddedFiles'))) {
        const efTree = namesDict.get(PDFName.of('EmbeddedFiles'));
        collectNameTreeSubtree(efTree, refsToDelete);
        namesDict.delete(PDFName.of('EmbeddedFiles'));
        recordStrip('Names.EmbeddedFiles');
      }
    }

    // Clean /A and /Next references that point to scripting/multimedia actions (preserving /URI & /GoTo!)
    for (const keyName of ['A', 'Next']) {
      const keyObj = PDFName.of(keyName);
      if (!dict.has(keyObj)) continue;
      const val = dict.get(keyObj);
      const actDict = lookupDict(ctx, val, PDFDict, PDFRef);
      if (actDict) {
        if (isDisallowedActionDict(actDict, ctx, PDFLib, allowHighRisk)) {
          if (val instanceof PDFRef) refsToDelete.add(val);
          dict.delete(keyObj);
          recordStrip(`Action.${pdfNameString(actDict.get(PDFName.of('S'))) || keyName}`);
        } else {
          stripDict(actDict, val instanceof PDFRef ? val : null);
        }
      } else {
        const actArr = lookupArray(ctx, val, PDFArray, PDFRef);
        if (actArr) {
          for (let i = actArr.size() - 1; i >= 0; i--) {
            const el = actArr.get(i);
            const elDict = lookupDict(ctx, el, PDFDict, PDFRef);
            if (elDict && isDisallowedActionDict(elDict, ctx, PDFLib, allowHighRisk)) {
              if (el instanceof PDFRef) refsToDelete.add(el);
              actArr.remove(i);
              recordStrip(`Action.${pdfNameString(elDict.get(PDFName.of('S'))) || 'Next'}`);
            } else if (elDict) {
              stripDict(elDict, el instanceof PDFRef ? el : null);
            }
          }
          if (actArr.size() === 0) dict.delete(keyObj);
        }
      }
    }

    // Clean /Annots arrays on pages to remove Screen/Movie/Sound (and optional RichMedia/FileAttachment)
    if (dict.has(PDFName.of('Annots'))) {
      const annotsArr = lookupArray(ctx, dict.get(PDFName.of('Annots')), PDFArray, PDFRef);
      if (annotsArr) {
        for (let i = annotsArr.size() - 1; i >= 0; i--) {
          const el = annotsArr.get(i);
          const elDict = lookupDict(ctx, el, PDFDict, PDFRef);
          if (elDict) {
            if (isDisallowedAnnotDict(elDict, PDFLib, allowHighRisk)) {
              if (el instanceof PDFRef) refsToDelete.add(el);
              annotsArr.remove(i);
              recordStrip(`Annot.${pdfNameString(elDict.get(PDFName.of('Subtype')))}`);
            } else {
              stripDict(elDict, el instanceof PDFRef ? el : null);
            }
          }
        }
      }
    }

    // If this object (indirect OR direct inline dict) itself is a disallowed action or annotation dict, neutralize it
    const disallowedAction = isDisallowedActionDict(dict, ctx, PDFLib, allowHighRisk);
    const disallowedAnnot = !disallowedAction && isDisallowedAnnotDict(dict, PDFLib, allowHighRisk);
    if (disallowedAction || disallowedAnnot) {
      const tagName = disallowedAction
        ? `Action.${pdfNameString(dict.get(PDFName.of('S'))) || 'Direct'}`
        : `Annot.${pdfNameString(dict.get(PDFName.of('Subtype'))) || 'Direct'}`;
      for (const k of neutralizeKeys) {
        if (dict.has(PDFName.of(k))) dict.delete(PDFName.of(k));
      }
      recordStrip(tagName);
      if (ownRef) refsToDelete.add(ownRef);
    }

    // Recurse into remaining direct PDFDict and PDFArray values (skipping PDFRef).
    for (const [, v] of dict.entries()) {
      stripDirectValue(v);
    }
  };

  for (const [ref, obj] of ctx.enumerateIndirectObjects()) {
    if (obj instanceof PDFDict) stripDict(obj, ref);
    else if (obj && obj.dict instanceof PDFDict) stripDict(obj.dict, ref);
  }
  for (const ref of refsToDelete) {
    try { ctx.delete(ref); } catch (_) { /* ignore if still referenced */ }
  }

  const outBytes = Buffer.from(await pdfDoc.save({ useObjectStreams: false }));
  const after = await inspectPdfActiveContent(outBytes, opts);
  const ok = !after.hasActiveContent;
  return {
    ok,
    modified: true,
    blockedByHighRisk: false,
    before,
    after,
    strippedCounts,
    bytes: outBytes,
    inputSha256: crypto.createHash('sha256').update(buf).digest('hex'),
    outputSha256: crypto.createHash('sha256').update(outBytes).digest('hex'),
    ...(ok ? {} : { error: `Sanitization incomplete: ${after.totalFindings} active-content object(s) remained.` }),
  };
}

const MAX_PDF_SANITIZE_BYTES = 128 * 1024 * 1024;

function readBoundedPdfNoFollow(filePath, maxBytes = MAX_PDF_SANITIZE_BYTES) {
  const ls = fs.lstatSync(filePath);
  if (ls.isSymbolicLink() || !ls.isFile() || ls.size > maxBytes) {
    throw new Error('sanitizePdfFile rejected input (symlink, non-file, or exceeds 128 MiB limit).');
  }
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile() || st.size > maxBytes) {
      throw new Error('sanitizePdfFile rejected input after open (non-file or exceeds 128 MiB limit).');
    }
    return fs.readFileSync(fd);
  } finally {
    fs.closeSync(fd);
  }
}

async function sanitizePdfFile(inputPath, outputPath, opts = {}) {
  const maxBytes = Number.isFinite(Number(opts.maxPdfBytes)) && Number(opts.maxPdfBytes) > 0
    ? Number(opts.maxPdfBytes)
    : MAX_PDF_SANITIZE_BYTES;
  const inBytes = readBoundedPdfNoFollow(inputPath, maxBytes);
  const res = await sanitizePdfActiveContent(inBytes, opts);
  if (!res.ok || !res.bytes) return res;
  const resolvedIn = path.resolve(inputPath);
  const resolvedOut = path.resolve(outputPath);
  const samePath = (a, b) => (process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b);
  let isSameFile = samePath(resolvedIn, resolvedOut);
  if (!isSameFile && fs.existsSync(resolvedOut)) {
    try {
      const outStat = fs.lstatSync(resolvedOut);
      if (outStat.isSymbolicLink()) {
        throw new Error('sanitizePdfFile refuses to overwrite a symbolic link outputPath.');
      }
      isSameFile = samePath(fs.realpathSync(resolvedIn), fs.realpathSync(resolvedOut));
    } catch (err) {
      if (err && /symbolic link/i.test(String(err.message))) throw err;
    }
  }
  if (isSameFile) {
    throw new Error('sanitizePdfFile refuses to overwrite the original PDF in place; provide a distinct outputPath.');
  }
  fs.mkdirSync(path.dirname(resolvedOut), { recursive: true });
  const tmp = resolvedOut + '.' + crypto.randomUUID() + '.tmp';
  try {
    fs.writeFileSync(tmp, res.bytes, { flag: 'wx', mode: 0o600 });
    fs.renameSync(tmp, resolvedOut);
  } finally {
    try { if (fs.existsSync(tmp)) fs.unlinkSync(tmp); } catch (_) {}
  }
  return Object.assign({}, res, { inputPath: resolvedIn, outputPath: resolvedOut, outputBytes: res.bytes.length });
}

module.exports = {
  HIGH_RISK_ACTION_SUBTYPES,
  SANITIZABLE_ACTION_SUBTYPES,
  SANITIZABLE_ANNOT_SUBTYPES,
  HIGH_RISK_ANNOT_SUBTYPES,
  inspectPdfActiveContent,
  sanitizePdfActiveContent,
  sanitizePdfFile,
};
