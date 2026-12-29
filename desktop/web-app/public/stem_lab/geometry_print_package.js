/* Local reader shared by Geometry World and Print Lab. Packages contain a
 * final-size print mesh and, when available, a separately editable world. */
(function () {
  'use strict';
  var MiB = 1024 * 1024;
  var entryLimits = {'manifest.json':256 * 1024, 'model.stl':5 * MiB, 'editable-world.json':512 * 1024};
  var archiveLimit = 10 * MiB, expandedLimit = 12 * MiB, entryLimit = 16;
  var lab = window.StemLab = window.StemLab || {};
  var sidecarUrl = document.currentScript && document.currentScript.src;

  async function zipLibrary() {
    if (typeof window.JSZip === 'function') return window.JSZip;
    if (typeof lab.loadScriptResilient !== 'function') throw new Error('The local ZIP reader is unavailable. Try opening the extracted files instead.');
    var paths = ['jszip/3.10.1/jszip.min.js','vendor/jszip-3.10.1.min.js'];
    if (sidecarUrl) paths = paths.map(function(path){return new URL('../'+path,sidecarUrl).href;}).concat(paths);
    await lab.loadScriptResilient(paths,{
      cacheKey:'print-lab-zip', check:function(){return typeof window.JSZip === 'function';},
      failMessage:'The local ZIP reader could not load. Try opening the extracted files instead.'
    });
    return window.JSZip;
  }

  function invalidArchive() {
    return new Error('This file is not a supported Geometry World print ZIP. Choose the original print package.');
  }
  // These packages use ordinary ZIP headers. Alternative path and ZIP64
  // records could make the decompressor interpret different names or sizes.
  function checkExtraFields(view, start, end) {
    while (start < end) {
      if (start+4 > end) throw invalidArchive();
      var kind = view.getUint16(start,true), length = view.getUint16(start+2,true);
      if (kind === 0x7075 || kind === 0x0001 || start+4+length > end) throw invalidArchive();
      start += 4+length;
    }
  }
  async function fileBytes(file) {
    if (!file || !Number.isSafeInteger(file.size) || file.size < 22) throw invalidArchive();
    if (file.size > archiveLimit) throw new Error('Choose a print package no larger than 10 MiB.');
    var buffer = file.arrayBuffer ? await file.arrayBuffer() : await new Promise(function(resolve,reject){
      var reader = new FileReader();
      reader.onload = function(){resolve(reader.result);};
      reader.onerror = function(){reject(new Error('The print package could not be read. Choose the file again.'));};
      reader.readAsArrayBuffer(file);
    });
    if (!buffer || buffer.byteLength !== file.size) throw invalidArchive();
    return new Uint8Array(buffer);
  }

  // Check the directory before handing it to JSZip. Its sanitized file map
  // cannot distinguish duplicate names or a path that aliases a required file.
  function packageDirectory(bytes) {
    var view = new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
    var get16 = function(pos){return view.getUint16(pos,true);};
    var get32 = function(pos){return view.getUint32(pos,true);};
    // JSZip uses the last end-of-directory signature. Validate that same
    // record, including its comment length, so the two parsers cannot diverge.
    var end = bytes.length-4, earliest = Math.max(0,bytes.length-65557);
    while (end >= earliest && get32(end)!==0x06054b50) end--;
    if (end < earliest || end+22 > bytes.length || end+22+get16(end+20)!==bytes.length ||
        get16(end+4) || get16(end+6)) throw invalidArchive();
    var count = get16(end+10), start = get32(end+16);
    if (!count || count > entryLimit || get16(end+8) !== count || start+get32(end+12) !== end) throw invalidArchive();
    var cursor = start, expanded = 0, entries = new Map(), aliases = new Set();
    var decoder = new TextDecoder('utf-8',{fatal:true});
    function decodeName(slice) {
      try { return decoder.decode(slice); } catch (_) { throw invalidArchive(); }
    }
    for (var i=0;i<count;i++) {
      if (cursor+46 > end || get32(cursor) !== 0x02014b50) throw invalidArchive();
      var nameLength = get16(cursor+28), next = cursor+46+nameLength+get16(cursor+30)+get16(cursor+32);
      if (next > end || !nameLength || nameLength > 256 || get16(cursor+34)) throw invalidArchive();
      var name = decodeName(bytes.subarray(cursor+46,cursor+46+nameLength));
      checkExtraFields(view,cursor+46+nameLength,cursor+46+nameLength+get16(cursor+30));
      if (name.includes('\\') || name.startsWith('/') || /[:\x00-\x1f]/.test(name) || name.split('/').some(function(part){return part==='.' || part==='..';}) || aliases.has(name.toLowerCase())) throw invalidArchive();
      aliases.add(name.toLowerCase());
      var size = get32(cursor+24), compressed = get32(cursor+20), local = get32(cursor+42);
      expanded += size;
      if (expanded > expandedLimit || (Object.prototype.hasOwnProperty.call(entryLimits,name) && size > entryLimits[name])) {
        throw new Error('This ZIP expands beyond the supported print-package size. Choose a smaller package.');
      }
      var method = get16(cursor+10);
      if ((method!==0 && method!==8) || (get16(cursor+8) & 1) || local+30 > start || get32(local) !== 0x04034b50) throw invalidArchive();
      var dataOffset = local+30+get16(local+26)+get16(local+28);
      if (get16(local+26) !== nameLength || dataOffset+compressed > start || get16(local+8)!==method || get16(local+6)!==get16(cursor+8) ||
          decodeName(bytes.subarray(local+30,local+30+nameLength))!==name) throw invalidArchive();
      checkExtraFields(view,local+30+nameLength,dataOffset);
      entries.set(name,{size:size,crc:get32(cursor+16)});
      cursor = next;
    }
    if (cursor !== end) throw invalidArchive();
    return entries;
  }

  var crcTable = Uint32Array.from({length:256},function(_,value){
    for (var bit=0;bit<8;bit++) value = (value >>> 1) ^ ((value & 1) ? 0xedb88320 : 0);
    return value;
  });
  function crc32(bytes) {
    var crc = -1;
    for (var i=0;i<bytes.length;i++) crc = (crc >>> 8) ^ crcTable[(crc ^ bytes[i]) & 255];
    return (crc ^ -1) >>> 0;
  }
  function readEntry(zip, directory, name) {
    var info = directory.get(name), entry = zip.file(name);
    if (!info || !entry || entry.dir || !info.size) throw new Error('The print package is missing a usable '+name+'.');
    // Stop expanding at the verified budget even if the entry's declared
    // size is false. Never inflate unused members such as optional notes.
    return new Promise(function(resolve,reject){
      var out = new Uint8Array(info.size), used = 0, stopped = false;
      var stream = entry.internalStream('uint8array');
      stream.on('data',function(chunk){
        if (stopped) return;
        if (used+chunk.length > out.length) {
          stopped = true; stream.pause(); reject(new Error(name+' expands beyond its declared size.')); return;
        }
        out.set(chunk,used); used += chunk.length;
      }).on('error',function(){stopped = true; reject(new Error(name+' could not be unpacked.'));})
        .on('end',function(){
          if (stopped) return;
          if (used!==out.length || crc32(out)!==info.crc) {reject(new Error(name+' is damaged. Choose the original package.'));return;}
          resolve(out);
        }).resume();
    });
  }
  function json(bytes,name) {
    try {return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes), function(k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });}
    catch (_) {throw new Error(name+' does not contain readable JSON.');}
  }
  function validateManifest(manifest) {
    if (!manifest || manifest.schema!=='alloflow-print-package/1') throw new Error('Choose a Geometry World print package with a supported manifest.');
    var model = manifest.model, source = manifest.source;
    if (!model || model.file!=='model.stl' || model.units!=='mm' || model.coordinateSystem!=='z-up' ||
        typeof model.sha256!=='string' || !/^[a-f0-9]{64}$/i.test(model.sha256)) throw new Error('The package must identify a millimeter, Z-up model.stl and its SHA-256 hash.');
    if (!source || source.tool!=='geometryWorld' || !Number.isFinite(source.millimetersPerBlock) ||
        source.millimetersPerBlock<0.01 || source.millimetersPerBlock>1000 ||
        (source.printTurnDegrees!==undefined && source.printTurnDegrees!==0 && source.printTurnDegrees!==90) ||
        (source.editableFile!=null && source.editableFile!=='editable-world.json')) throw new Error('The package has an unsupported Geometry World scale, orientation, or editable file.');
  }
  function meshDimensions(bytes) {
    if (bytes.length < 84) throw new Error('The package model.stl is incomplete.');
    var view = new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength), count = view.getUint32(80,true);
    if (!count || 84+50*count!==bytes.length) throw new Error('The package model.stl has an invalid triangle count.');
    var min=[Infinity,Infinity,Infinity], max=[-Infinity,-Infinity,-Infinity];
    for (var triangle=0;triangle<count;triangle++) {
      var start=84+triangle*50;
      for (var component=0;component<12;component++) {
        var value=view.getFloat32(start+component*4,true);
        if (!Number.isFinite(value)) throw new Error('The package model.stl contains an invalid coordinate.');
        if (component<3) continue; // facet normal
        var axis=component%3; min[axis]=Math.min(min[axis],value); max[axis]=Math.max(max[axis],value);
      }
    }
    return {width:max[0]-min[0],depth:max[1]-min[1],height:max[2]-min[2]};
  }
  async function read(file) {
    var bytes = await fileBytes(file), directory = packageDirectory(bytes);
    var Zip = await zipLibrary(), zip = await Zip.loadAsync(bytes);
    var manifest = json(await readEntry(zip,directory,'manifest.json'),'manifest.json');
    validateManifest(manifest);
    var model = await readEntry(zip,directory,'model.stl');
    if (!window.crypto || !window.crypto.subtle) throw new Error('This browser cannot verify the model hash. Open the package in a browser with local file verification.');
    var digest = new Uint8Array(await window.crypto.subtle.digest('SHA-256',model));
    var hash = Array.from(digest,function(value){return value.toString(16).padStart(2,'0');}).join('');
    if (hash!==manifest.model.sha256.toLowerCase()) throw new Error('The STL does not match the hash in the package manifest. Choose the original package.');
    var dimensions = meshDimensions(model), editableWorld = null;
    if (manifest.source.editableFile) {
      editableWorld = json(await readEntry(zip,directory,'editable-world.json'),'editable-world.json');
      if (!editableWorld || editableWorld.schema!=='alloflow-geometry-world/2' || !Array.isArray(editableWorld.blocks) || !editableWorld.blocks.length) {
        throw new Error('The package does not contain a valid editable Geometry World file.');
      }
    }
    return {manifest:manifest,modelBytes:model,editableWorld:editableWorld,dimensions:dimensions};
  }
  function escHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function formatMm(value) {
    return Number.isFinite(Number(value)) ? (Math.round(Number(value) * 10) / 10).toFixed(1) + ' mm' : 'Not measured';
  }
  function safePreviewDataUrl(url) {
    var s = String(url || '').trim();
    return /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s) ? s : '';
  }
  var PRINT_SHEET_CSP = "default-src 'none'; style-src 'unsafe-inline'; img-src data:; script-src 'none'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
  function buildPrintSheetHtml(pkg, opts) {
    var data = pkg && typeof pkg === 'object' ? pkg : {};
    var options = opts && typeof opts === 'object' ? opts : {};
    var manifest = data.manifest && typeof data.manifest === 'object' ? data.manifest : data;
    var model = manifest.model && typeof manifest.model === 'object' ? manifest.model : {};
    var source = manifest.source && typeof manifest.source === 'object' ? manifest.source : {};
    var dims = data.dimensions && typeof data.dimensions === 'object' ? data.dimensions : (model.dimensionsMm && typeof model.dimensionsMm === 'object' ? model.dimensionsMm : {});
    var editableWorld = data.editableWorld && typeof data.editableWorld === 'object' ? data.editableWorld : null;
    var title = String(options.title || manifest.title || 'Geometry World Print Package').slice(0, 120);
    var description = String(options.description || manifest.description || '3D fabrication geometry handoff and preflight verification sheet.').slice(0, 320);
    var rawLang = String(options.lang || (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || 'en').replace(/[^\w-]/g, '') || 'en';
    var isRtl = options.dir === 'rtl' || (typeof document !== 'undefined' && document.documentElement && document.documentElement.dir === 'rtl') || /^(?:ar|he|iw|fa|ur|ps|sd|yi|ckb|dv)(?:-|$)/i.test(rawLang);
    var scaleMm = Number.isFinite(Number(source.millimetersPerBlock)) ? Number(source.millimetersPerBlock) + ' mm / block' : 'Not declared';
    var turnDeg = source.printTurnDegrees === 90 ? '90° bed turn applied' : '0° original orientation';
    var blockCount = editableWorld && Array.isArray(editableWorld.blocks) ? String(editableWorld.blocks.length) + ' block(s)' : (source.editableFile ? 'Included (' + String(source.editableFile) + ')' : 'Mesh only');
    var shaPrefix = typeof model.sha256 === 'string' && /^[a-f0-9]{64}$/i.test(model.sha256) ? model.sha256.toLowerCase().slice(0, 16) + '…' : 'Pending local SHA-256 check';
    var preview = safePreviewDataUrl(options.previewDataUrl || data.previewDataUrl);
    var rows = [
      ['Package Schema', String(manifest.schema || 'alloflow-print-package/1')],
      ['Model File & Units', String(model.file || 'model.stl') + ' · ' + String(model.units || 'mm') + ' (' + String(model.coordinateSystem || 'z-up') + ')'],
      ['Measured Envelope', formatMm(dims.width) + ' × ' + formatMm(dims.depth) + ' × ' + formatMm(dims.height)],
      ['Scale & Orientation', scaleMm + ' · ' + turnDeg],
      ['Material & Status', String(manifest.material || 'PLA') + ' · ' + String(manifest.reviewStatus || 'AWAITING_SLICER_AND_STAFF_REVIEW')],
      ['Editable World', blockCount],
      ['STL Integrity Digest', shaPrefix]
    ];
    var css = [
      '*,*::before,*::after{box-sizing:border-box}',
      ':root{color-scheme:light;print-color-adjust:exact;-webkit-print-color-adjust:exact}',
      '@page{margin:14mm}',
      'html,body{margin:0;padding:0;width:100%;max-width:100%;overflow-x:hidden;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a;background:#ffffff;line-height:1.5}',
      '.sheet{max-width:820px;width:100%;margin:0 auto;padding:16px}',
      '.hdr{border-bottom:3px solid #0284c7;padding-bottom:12px;margin-bottom:16px}',
      '.badge{display:inline-block;max-width:100%;font-size:12px;font-weight:700;background:#e0f2fe;color:#075985;border:1px solid #7dd3fc;padding:3px 10px;border-radius:999px;margin-bottom:8px}',
      'h1{margin:0 0 6px;font-size:clamp(20px,4vw,28px);line-height:1.25;overflow-wrap:anywhere}',
      'h2{margin:18px 0 8px;font-size:17px;line-height:1.3;color:#0f172a}',
      '.desc{margin:0;font-size:14px;color:#334155;overflow-wrap:anywhere}',
      '.pii-header{display:flex;flex-wrap:wrap;gap:8px 16px;margin-top:12px;padding:10px 12px;border:1px solid #cbd5e1;border-radius:8px;background:#f8fafc;font-size:13px;color:#1e293b}',
      '.pii-field{display:inline-flex;align-items:baseline;gap:6px;flex:1 1 130px;min-width:0}',
      '.pii-blank{flex:1 1 60px;min-width:48px;border-bottom:1px solid #64748b;height:14px}',
      '.table-wrap{width:100%;max-width:100%;overflow-x:auto;border:1px solid #cbd5e1;border-radius:8px}',
      'table{width:100%;border-collapse:collapse;table-layout:fixed}',
      'th,td{border-bottom:1px solid #cbd5e1;padding:8px 10px;text-align:left;vertical-align:top;font-size:13px;overflow-wrap:anywhere;word-break:break-word}',
      'tr:last-child th,tr:last-child td{border-bottom:0}',
      'th{background:#f8fafc;font-weight:700;width:38%}',
      '.preview{margin:14px 0;padding:10px;border:1px solid #cbd5e1;border-radius:8px;background:#f8fafc}',
      '.preview img{display:block;max-width:100%;height:auto;margin:0 auto}',
      '.prompt{border:1px solid #cbd5e1;border-radius:8px;padding:12px;margin:10px 0}',
      '.prompt p{margin:0 0 8px;font-size:14px;font-weight:600;overflow-wrap:anywhere}',
      '.line{border-bottom:1px solid #94a3b8;height:24px}',
      '.foot{margin-top:16px;padding-top:10px;border-top:1px solid #cbd5e1;font-size:12px;color:#475569;overflow-wrap:anywhere}',
      ':focus-visible{outline:3px solid #0284c7;outline-offset:2px}',
      '@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:0.01ms !important;animation-iteration-count:1 !important;transition-duration:0.01ms !important;scroll-behavior:auto !important}}',
      '@media (forced-colors: active){html,body,.sheet,.hdr,.badge,.pii-header,.table-wrap,.preview,.prompt,table,th,td{forced-color-adjust:auto;background:Canvas !important;color:CanvasText !important;border-color:CanvasText !important}:focus-visible{outline:3px solid Highlight !important;outline-offset:2px !important}}',
      '@media print{.sheet{max-width:none;padding:0}}'
    ].join('');
    return '<!doctype html>\n<html lang="' + escHtml(rawLang) + '"' + (isRtl ? ' dir="rtl"' : '') + '>\n<head>\n'
      + '<meta charset="utf-8">\n'
      + '<meta name="viewport" content="width=device-width,initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + PRINT_SHEET_CSP + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>' + escHtml(title) + ' — Printable Geometry Sheet</title>\n'
      + '<style>' + css + '</style>\n'
      + '</head>\n<body>\n<main class="sheet">\n'
      + '<header class="hdr">\n'
      + '<span class="badge">Zero-PII Offline Printable Geometry Sheet</span>\n'
      + '<h1>' + escHtml(title) + '</h1>\n'
      + '<p class="desc">' + escHtml(description) + '</p>\n'
      + '<div class="pii-header" aria-label="Zero-PII write-in header">'
      + '<span class="pii-field"><strong>Initials / Seat:</strong><span class="pii-blank" aria-hidden="true"></span></span>'
      + '<span class="pii-field"><strong>Date:</strong><span class="pii-blank" aria-hidden="true"></span></span>'
      + '<span class="pii-field"><strong>Class / Period:</strong><span class="pii-blank" aria-hidden="true"></span></span>'
      + '</div>\n'
      + '</header>\n'
      + '<section aria-labelledby="geo-spec-heading">\n'
      + '<h2 id="geo-spec-heading">Geometry &amp; Print Package Specifications</h2>\n'
      + '<div class="table-wrap" tabindex="0" role="region" aria-label="Geometry print specifications"><table><tbody>'
      + rows.map(function (r) { return '<tr><th scope="row">' + escHtml(r[0]) + '</th><td>' + escHtml(r[1]) + '</td></tr>'; }).join('')
      + '</tbody></table></div>\n'
      + '</section>\n'
      + (preview ? '<figure class="preview"><img src="' + escHtml(preview) + '" alt="Geometry World 3D model preview"><figcaption class="desc">Local model preview snapshot</figcaption></figure>\n' : '')
      + '<section aria-labelledby="geo-reflect-heading">\n'
      + '<h2 id="geo-reflect-heading">Preflight &amp; Geometry Reflection</h2>\n'
      + '<div class="prompt"><p>1. Verify the width, depth, and height in millimeters. Does the model fit the printer build volume with safe overhangs?</p><div class="line"></div><div class="line"></div></div>\n'
      + '<div class="prompt"><p>2. Which faces rest on the build plate after orientation, and what design adjustment would reduce material waste?</p><div class="line"></div><div class="line"></div></div>\n'
      + '</section>\n'
      + '<footer class="foot">Local zero-PII print specification generated offline by AlloFlow Geometry Print Package (no accounts, no trackers, no scripts).</footer>\n'
      + '</main>\n</body>\n</html>';
  }
  lab.geometryPrintPackage = {
    read: read,
    buildPrintSheetHtml: buildPrintSheetHtml,
    renderPrintSheetHtml: buildPrintSheetHtml,
    PRINT_SHEET_CSP: PRINT_SHEET_CSP
  };
})();
