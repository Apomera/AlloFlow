#!/usr/bin/env node
// Regenerates the vector plates and cross-sections embedded in stem_tool_brainatlas.js
// from the bundled Human Reference Atlas model (CC BY 4.0, see
// stem_lab/assets/brainatlas/ATTRIBUTION.md).
//
//   node dev-tools/build_brainatlas_plates.cjs --write      replace the block in the tool
//   node dev-tools/build_brainatlas_plates.cjs <out.json>   write the data (with an audit) elsewhere
//
// Orthographic projections give each gyrus its true visible outline; sulcal shading is
// the depth buffer minus its own local average; sections are exact plane/mesh cuts.
// Everything is quantised and delta-encoded so the runtime needs no image or request.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const toolFile = path.join(root, 'stem_lab/stem_tool_brainatlas.js');
const write = process.argv.includes('--write');
const out = path.resolve(process.argv.slice(2).find((a) => !a.startsWith('--')) || 'brainatlas_plates.json');
const { chromium } = require(path.join(root, 'node_modules/playwright'));
// The tool owns the source-name corrections; reuse them so plates and 3D always agree.
const toolSource = fs.readFileSync(toolFile, 'utf8');
const nameFixes = JSON.parse(/BRAIN_ATLAS_MODEL_NAME_FIXES = (\{[^}]+\})/.exec(toolSource)[1]);

const PAGE = `<!doctype html><meta charset="utf-8"><body><script src="/vendor/three-r128/three.min.js"></script><script src="/vendor/three-r128/GLTFLoader.js"></script></body>`;
const TYPES = { '.js': 'text/javascript', '.glb': 'model/gltf-binary' };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(PAGE); }
  const file = path.join(root, p);
  if (!file.startsWith(root) || !fs.existsSync(file)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

// Runs in the page.
async function extract(nameFixes) {
  const THREE = window.THREE; let t0 = performance.now(); const lap = (n) => { console.log(n, Math.round(performance.now() - t0) + ' ms'); t0 = performance.now(); };
  const { MeshoptDecoder } = await import('/vendor/meshoptimizer/meshopt_decoder.module.js');
  await MeshoptDecoder.ready;
  const loader = new THREE.GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await new Promise((ok, no) => loader.load('/stem_lab/assets/brainatlas/alloflow-brain-atlas-meshopt.glb', ok, null, no));
  gltf.scene.updateMatrixWorld(true);

  // One world-space, de-quantised, indexed geometry per named structure.
  const parts = [];
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    let n = o; while (n && !/^(Allen|VH)_/.test(n.name || '')) n = n.parent;
    if (!n) return;
    const src = o.geometry.attributes.position;
    const pos = new Float32Array(src.count * 3); const v = new THREE.Vector3();
    // r128 returns raw integers for normalised attributes, so scale them here.
    const arr = (src.data ? src.data.array : src.array); const k = src.normalized ? 1 / ({ Int16Array: 32767, Uint16Array: 65535, Int8Array: 127, Uint8Array: 255 }[arr.constructor.name] || 1) : 1;
    for (let i = 0; i < src.count; i++) { v.fromBufferAttribute(src, i).multiplyScalar(k).applyMatrix4(o.matrixWorld); pos.set([v.x, v.y, v.z], i * 3); }
    const idx = o.geometry.index ? Array.from(o.geometry.index.array) : Array.from({ length: src.count }, (_, i) => i);
    parts.push({ name: n.name.replace(/^Allen_(.+?)(_[LR])?$/, (m, base, side) => 'Allen_' + (nameFixes[base] || base) + (side || '')), pos, idx });
  });
  // The file's mirror plane sits a few degrees off the axes. Fit x = a + b*y + c*z through the
  // midpoints of every left/right pair, then turn the model so that plane becomes x = 0.
  const centroid = (p) => { const s = [0, 0, 0]; for (let i = 0; i < p.pos.length; i++) s[i % 3] += p.pos[i]; return s.map((v) => v / (p.pos.length / 3)); };
  const mids = parts.filter((p) => /_L$/.test(p.name)).map((p) => { const r = parts.find((o) => o.name === p.name.replace(/_L$/, '_R')); return r && centroid(p).map((v, i) => (v + centroid(r)[i]) / 2); }).filter(Boolean);
  const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], V = [0, 0, 0];
  mids.forEach((m) => { const row = [1, m[1], m[2]]; row.forEach((u, i) => { V[i] += u * m[0]; row.forEach((v, j) => { M[i][j] += u * v; }); }); });
  const inv = new THREE.Matrix3().set(...M[0], ...M[1], ...M[2]).invert(); const fit = new THREE.Vector3(...V).applyMatrix3(inv);
  const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, -fit.y, -fit.z).normalize(), new THREE.Vector3(1, 0, 0));
  const square = new THREE.Matrix4().makeRotationFromQuaternion(turn); const onPlane = new THREE.Vector3(fit.x, 0, 0).applyMatrix4(square); square.premultiply(new THREE.Matrix4().makeTranslation(-onPlane.x, 0, 0));
  parts.forEach((p) => { const v = new THREE.Vector3(); for (let i = 0; i < p.pos.length; i += 3) { v.set(p.pos[i], p.pos[i + 1], p.pos[i + 2]).applyMatrix4(square); p.pos[i] = v.x; p.pos[i + 1] = v.y; p.pos[i + 2] = v.z; } });
  const off = parts.filter((p) => /_L$/.test(p.name)).map((p) => { const r = parts.find((o) => o.name === p.name.replace(/_L$/, '_R')); return r ? Math.abs(centroid(p)[0] + centroid(r)[0]) * 500 : 0; }).sort((a, b) => a - b);
  console.log('mirror plane turned by', (2 * Math.acos(turn.w) * 180 / Math.PI).toFixed(2) + ' deg; pair error mm: median', off[off.length >> 1].toFixed(3), 'max', off[off.length - 1].toFixed(3));
  lap('model loaded');
  const box = new THREE.Box3();
  parts.forEach((p) => { for (let i = 0; i < p.pos.length; i += 3) box.expandByPoint(new THREE.Vector3(p.pos[i], p.pos[i + 1], p.pos[i + 2])); });
  const centreX = (re) => { let s = 0, c = 0; parts.filter((p) => re.test(p.name)).forEach((p) => { for (let i = 0; i < p.pos.length; i += 3) { s += p.pos[i]; c++; } }); return s / c; };
  const centreZ = (re) => { let s = 0, c = 0; parts.filter((p) => re.test(p.name)).forEach((p) => { for (let i = 0; i < p.pos.length; i += 3) { s += p.pos[i + 2]; c++; } }); return s / c; };
  const namedLeftSign = Math.sign(centreX(/_L$/) - centreX(/_R$/));
  const frontSign = Math.sign(centreZ(/olfactory_bulb/) - centreZ(/occipital_pole/));
  // Right-handed frame, +y up: whoever faces frontSign*z has their left at frontSign*x. The source
  // names put _L on the other side, so sides come from geometry (the atlas is one mirrored hemisphere).
  const leftSign = frontSign, swap = namedLeftSign !== leftSign;
  if (swap) parts.forEach((p) => { p.name = p.name.replace(/_([LR])$/, (m, s) => s === 'L' ? '_R' : '_L'); });

  // ---------- helpers ----------
  const COLS = 1040;
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  const mats = parts.map((p, i) => new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: { uId: { value: (i + 1) / 255 }, uIdHi: { value: 0 }, uNear: { value: 0 }, uFar: { value: 1 }, uMode: { value: 0 } },
    vertexShader: 'varying float vZ; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vZ=-mv.z; gl_Position=projectionMatrix*mv; }',
    fragmentShader: 'varying float vZ; uniform float uId,uIdHi,uNear,uFar,uMode; void main(){ if(uMode<0.5){ gl_FragColor=vec4(uId,uIdHi,1.0,1.0); } else { float d=clamp((vZ-uNear)/(uFar-uNear),0.0,0.99999); vec3 e=fract(d*vec3(1.0,255.0,65025.0)); e-=e.yzz*vec3(1.0/255.0,1.0/255.0,0.0); gl_FragColor=vec4(e,1.0);} }'
  }));
  parts.forEach((p, i) => {
    mats[i].uniforms.uId.value = ((i + 1) % 256) / 255; mats[i].uniforms.uIdHi.value = Math.floor((i + 1) / 256) / 255;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p.pos, 3)); g.setIndex(p.idx);
    p.mesh = new THREE.Mesh(g, mats[i]);
  });

  function boxBlur(src, mask, w, h, r) {
    // Separable masked box blur (three passes approximate a Gaussian).
    let a = Float32Array.from(src);
    for (let pass = 0; pass < 3; pass++) {
      for (const horizontal of [true, false]) {
        const b = new Float32Array(a.length);
        const outer = horizontal ? h : w, inner = horizontal ? w : h;
        for (let o = 0; o < outer; o++) {
          const at = (i) => horizontal ? o * w + i : i * w + o;
          let s = 0, c = 0;
          for (let i = -r; i < inner; i++) {
            const add = i + r, rem = i - r - 1;
            if (add < inner && mask[at(add)]) { s += a[at(add)]; c++; }
            if (rem >= 0 && mask[at(rem)]) { s -= a[at(rem)]; c--; }
            if (i >= 0 && mask[at(i)]) b[at(i)] = c ? s / c : a[at(i)];
          }
        }
        a = b;
      }
    }
    return a;
  }
  // Marching squares on a scalar field; returns closed rings in pixel units.
  function contours(field, w, h, level) {
    const W2 = w + 2, H2 = h + 2;
    const f = (x, y) => (x < 1 || y < 1 || x > w || y > h) ? -1e3 : field[(y - 1) * w + (x - 1)];
    const next = new Map(); const key = (a) => a[0].toFixed(3) + ',' + a[1].toFixed(3);
    const lerp = (a, b) => { const t = (level - a) / (b - a); return Math.max(0.02, Math.min(0.98, isFinite(t) ? t : 0.5)); };
    const put = (a, b) => { const k = key(a); if (!next.has(k)) next.set(k, []); next.get(k).push([a, b]); };
    for (let y = 0; y < H2 - 1; y++) for (let x = 0; x < W2 - 1; x++) {
      const tl = f(x, y), tr = f(x + 1, y), br = f(x + 1, y + 1), bl = f(x, y + 1);
      const c = (tl > level ? 8 : 0) | (tr > level ? 4 : 0) | (br > level ? 2 : 0) | (bl > level ? 1 : 0);
      if (!c || c === 15) continue;
      const T = [x + (tl < -900 || tr < -900 ? 0.5 : lerp(tl, tr)), y], R = [x + 1, y + (tr < -900 || br < -900 ? 0.5 : lerp(tr, br))];
      const B = [x + (bl < -900 || br < -900 ? 0.5 : lerp(bl, br)), y + 1], L = [x, y + (tl < -900 || bl < -900 ? 0.5 : lerp(tl, bl))];
      // Direction keeps the inside on one side so rings chain head to tail.
      const seg = { 1: [[L, B]], 2: [[B, R]], 3: [[L, R]], 4: [[R, T]], 5: [[L, T], [R, B]], 6: [[B, T]], 7: [[L, T]], 8: [[T, L]], 9: [[T, B]], 10: [[T, R], [B, L]], 11: [[T, R]], 12: [[R, L]], 13: [[R, B]], 14: [[B, L]] }[c];
      seg.forEach((s) => put(s[0], s[1]));
    }
    const rings = [];
    for (const [k0, list0] of next) {
      while (list0.length) {
        const ring = []; let seg = list0.pop(); ring.push(seg[0]);
        for (let guard = 0; guard < 1e6; guard++) {
          const k = key(seg[1]); if (k === k0) break;
          ring.push(seg[1]); const l = next.get(k); if (!l || !l.length) break; seg = l.pop();
        }
        if (ring.length > 3) rings.push(ring.map((p) => [p[0] - 0.5, p[1] - 0.5]));
      }
    }
    return rings;
  }
  const area = (r) => { let s = 0; for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
  function simplify(ring, tol) {
    if (ring.length < 5) return ring;
    let far = 0, best = -1; ring.forEach((p, i) => { const d = Math.hypot(p[0] - ring[0][0], p[1] - ring[0][1]); if (d > best) { best = d; far = i; } });
    const dp = (pts) => {
      const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1; const stack = [[0, pts.length - 1]];
      while (stack.length) {
        const [s, e] = stack.pop(); let m = 0, mi = -1; const a = pts[s], b = pts[e]; const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1e-9;
        for (let i = s + 1; i < e; i++) { const d = Math.abs(dy * (pts[i][0] - a[0]) - dx * (pts[i][1] - a[1])) / L; if (d > m) { m = d; mi = i; } }
        if (m > tol) { keep[mi] = 1; stack.push([s, mi], [mi, e]); }
      }
      return pts.filter((_, i) => keep[i]);
    };
    const a = dp(ring.slice(0, far + 1)), b = dp(ring.slice(far).concat([ring[0]]));
    return a.slice(0, -1).concat(b.slice(0, -1));
  }
  // Printable-ASCII delta coding: one char per axis when |delta| <= 40, else an escape.
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_.:;<=>?@[]^`{|}~*+,/()!#$%&';
  function encode(rings, q) {
    const num = (n) => { const v = n + 40; if (v >= 0 && v <= 80) return A[v]; const u = n + 4000; return '&' + A[Math.floor(u / 81)] + A[u % 81]; };
    return rings.map((r) => { let px = 0, py = 0, s = ''; r.forEach((p) => { const x = Math.round(p[0] * q), y = Math.round(p[1] * q); if (s && x === px && y === py) return; s += num(x - px) + num(y - py); px = x; py = y; }); return s; }).filter((s) => s.length > 6).join(' ');
  }

  // ---------- projected plates ----------
  const size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3()).setX(0);
  const D = size.length() * 2;
  const VIEWS = {
    lateral: { dir: [leftSign, 0, 0], up: [0, 1, 0], use: (n) => /_L$/.test(n) && !/olfactory_bulb/.test(n) },
    // Midline fluid spaces and the white-matter block hide the callosum, thalamus and hypothalamus.
    medial: { dir: [leftSign, 0, 0], up: [0, 1, 0], use: (n) => /_R$/.test(n) && !/olfactory_bulb|third_ventricle|lateral_ventricle|white_matter_of_forebrain/.test(n) },
    superior: { dir: [0, 1, 0], up: [0, 0, frontSign], use: (n) => !/olfactory_bulb/.test(n) },
    inferior: { dir: [0, -1, 0], up: [0, 0, frontSign], use: (n) => !/olfactory_bulb/.test(n) }
  };
  const result = { leftSign, frontSign, swappedNames: swap, plates: {}, sections: {}, names: [] };
  const nameId = {}; const idOf = (n) => { const base = n.replace(/_[LR]$/, ''); if (!(base in nameId)) { nameId[base] = result.names.length; result.names.push(base); } return nameId[base]; };
  for (const [view, cfg] of Object.entries(VIEWS)) {
    const scene = new THREE.Scene(); parts.filter((p) => cfg.use(p.name)).forEach((p) => scene.add(p.mesh));
    const spanU = view === 'superior' || view === 'inferior' ? size.x : size.z, spanV = view === 'superior' || view === 'inferior' ? size.z : size.y;
    const w = COLS, unit = spanU / (COLS - 20), h = Math.ceil(spanV / unit) + 20;
    const cam = new THREE.OrthographicCamera(-w * unit / 2, w * unit / 2, h * unit / 2, -h * unit / 2, 0.001, D * 2);
    cam.position.copy(mid).add(new THREE.Vector3(...cfg.dir).multiplyScalar(D)); cam.up.set(...cfg.up); cam.lookAt(mid); cam.updateMatrixWorld(true);
    renderer.setSize(w, h, false);
    const gl = renderer.getContext(); const read = (mode) => { mats.forEach((m) => { m.uniforms.uMode.value = mode; m.uniforms.uNear.value = D - size.length() / 2; m.uniforms.uFar.value = D + size.length() / 2; }); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(scene, cam); const buf = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, buf); return buf; };
    const ids = read(0), dep = read(1);
    const label = new Uint16Array(w * h), depth = new Float32Array(w * h), mask = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const s = ((h - 1 - y) * w + x) * 4, d = y * w + x;
      if (ids[s + 2] > 127) { mask[d] = 1; label[d] = ids[s] + ids[s + 1] * 256; depth[d] = (dep[s] / 255 + dep[s + 1] / 65025 + dep[s + 2] / 16581375) * size.length() / unit; }
    }
    const q = 1000 / w; // plate units: 1000 across
    const ringsOf = (field, level, minArea, tol) => contours(field, w, h, level).filter((r) => Math.abs(area(r)) >= minArea).map((r) => simplify(r, tol));
    const plate = { w: 1000, h: Math.round(h * q), regions: [] };
    const solid = Float32Array.from(mask); plate.outline = encode(ringsOf(boxBlur(solid, new Uint8Array(w * h).fill(1), w, h, 1), 0.5, 400, 0.9), q);
    // Depth relative to surroundings: positive = sunk into a sulcus.
    const fine = boxBlur(depth, mask, w, h, 1), broad = boxBlur(depth, mask, w, h, 13), rel = new Float32Array(w * h);
    for (let i = 0; i < rel.length; i++) rel[i] = mask[i] ? Math.max(-30, Math.min(30, fine[i] - broad[i])) : 0;
    const smooth = boxBlur(rel, mask, w, h, 1); for (let i = 0; i < smooth.length; i++) if (!mask[i]) smooth[i] = -50;
    plate.shade = [2.2, 6, 12].map((lv, i) => encode(ringsOf(smooth, lv, [70, 50, 40][i], 1.05), q));
    const neg = smooth.map((v, i) => mask[i] ? -v : -50); plate.crest = [2.6, 5].map((lv) => encode(ringsOf(neg, lv, 80, 1.15), q));
    // Visible patch of each structure.
    const present = {}; for (let i = 0; i < label.length; i++) if (label[i]) present[label[i]] = (present[label[i]] || 0) + 1;
    const merged = {}; Object.keys(present).forEach((l) => { const part = parts[l - 1], side = /_R$/.test(part.name) ? 'R' : 'L', k = idOf(part.name) + side; (merged[k] = merged[k] || { id: idOf(part.name), side, labels: [], n: 0 }).labels.push(+l); merged[k].n += present[l]; });
    // The source is one mirrored hemisphere, so two-sided plates keep the left half only.
    Object.values(merged).filter((m) => m.n > 260 && (view === 'lateral' || view === 'medial' || m.side === 'L')).sort((a, b) => b.n - a.n).forEach((m) => {
      let sx = 0, sy = 0, x0 = w, y0 = h, x1 = 0, y1 = 0; const want = new Set(m.labels);
      for (let i = 0; i < label.length; i++) if (want.has(label[i])) { const x = i % w, y = (i - x) / w; sx += x; sy += y; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      x0 -= 4; y0 -= 4; const cw = x1 - x0 + 5, ch = y1 - y0 + 5, f = new Float32Array(cw * ch);
      for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const gx = x + x0, gy = y + y0; if (gx >= 0 && gy >= 0 && gx < w && gy < h && want.has(label[gy * w + gx])) f[y * cw + x] = 1; }
      const rings = contours(boxBlur(f, new Uint8Array(cw * ch).fill(1), cw, ch, 1), cw, ch, 0.5).filter((r) => Math.abs(area(r)) >= 90).map((r) => simplify(r, 1.0).map((p) => [p[0] + x0, p[1] + y0])); if (!rings.length) return;
      plate.regions.push({ s: m.id, c: [Math.round(sx / m.n * q), Math.round(sy / m.n * q)], p: encode(rings, q) });
    });
    lap('plate ' + view); result.plates[view] = plate; parts.forEach((p) => { if (p.mesh.parent) p.mesh.parent.remove(p.mesh); });
  }

  // ---------- exact sections ----------
  function slice(axis, c, uAxis, uSign, zoom = 1, centre = 500, keep = null) {
    const items = [];
    const scale = (axis === 1 || axis === 2 ? size.x : size.z) ; const full = 1000 / (Math.max(size.x, size.z) * 1.02);
    parts.filter((p) => /_L$/.test(p.name) && (!keep || keep.test(p.name))).forEach((p) => {
      const P = p.pos, I = p.idx; const segs = new Map(); const k = (a) => Math.round(a[0] * 5e4) + ',' + Math.round(a[1] * 5e4); let any = false;
      const add = (a, b) => { const ka = k(a), kb = k(b); if (ka === kb) return; any = true; for (const [x, y, kx] of [[a, b, ka], [b, a, kb]]) { if (!segs.has(kx)) segs.set(kx, []); segs.get(kx).push({ from: x, to: y, twin: null }); } const la = segs.get(ka), lb = segs.get(kb); la[la.length - 1].twin = lb[lb.length - 1]; lb[lb.length - 1].twin = la[la.length - 1]; };
      const V = axis === 1 ? 2 : 1;
      for (let t = 0; t < I.length; t += 3) {
        const pts = []; for (let e = 0; e < 3; e++) { const a = I[t + e] * 3, b = I[t + (e + 1) % 3] * 3; const da = P[a + axis] - c, db = P[b + axis] - c; if ((da > 0) !== (db > 0)) { const f = da / (da - db); pts.push([P[a + uAxis] + (P[b + uAxis] - P[a + uAxis]) * f, P[a + V] + (P[b + V] - P[a + V]) * f]); } }
        if (pts.length === 2) add(pts[0], pts[1]);
      }
      if (!any) return;
      const rings = [];
      for (const list of segs.values()) for (const s0 of list) {
        if (s0.used) continue; const ring = [s0.from]; let s = s0; for (let g = 0; g < 1e5; g++) { s.used = true; s.twin.used = true; ring.push(s.to); const n = (segs.get(k(s.to)) || []).find((x) => !x.used); if (!n) break; s = n; }
        if (ring.length > 4) rings.push(ring);
      }
      const vMid = axis === 1 ? mid.z : mid.y, uMid = uAxis === 0 ? mid.x : mid.z, vSign = axis === 1 ? -frontSign : -1;
      const px = rings.map((r) => r.map((a) => [(a[0] - uMid) * uSign * full * zoom + 500, ((a[1] - vMid) * vSign * full + 500 - centre) * zoom + 500])).filter((r) => Math.abs(area(r)) > 14).map((r) => simplify(r, 0.9));
      if (!px.length) return;
      let sx = 0, sy = 0, sa = 0; const big = px.slice().sort((a, b) => Math.abs(area(b)) - Math.abs(area(a)))[0]; big.forEach((a) => { sx += a[0]; sy += a[1]; }); px.forEach((r) => { sa += Math.abs(area(r)); });
      items.push({ s: idOf(p.name), c: [Math.round(sx / big.length), Math.round(sy / big.length)], p: encode(px, 1) });
    });
    return items.sort((a, b) => b.p.length - a.p.length);
  }
  // Coronal: radiological-neutral teaching view from the front would flip sides; we look from behind so left stays left.
  const zf = frontSign > 0 ? box.max.z : box.min.z, zb = frontSign > 0 ? box.min.z : box.max.z;
  result.sections.coronal = [0.14, 0.22, 0.3, 0.36, 0.41, 0.46, 0.51, 0.57, 0.64, 0.72, 0.8, 0.88].map((f) => ({ f, items: slice(2, zf + (zb - zf) * f, 0, -leftSign) }));
  result.sections.axial = [0.16, 0.25, 0.33, 0.39, 0.44, 0.49, 0.54, 0.61, 0.7].map((f) => ({ f, items: slice(1, box.max.y + (box.min.y - box.max.y) * f, 0, -leftSign) }));
  // Sagittal: left hemisphere seen from its outer side, front at left. d is the distance from the midline in section units.
  const full = 1000 / (Math.max(size.x, size.z) * 1.02);
  result.sections.sagittal = [12, 48, 92, 132, 172, 212, 262, 312].map((d) => ({ f: +(0.5 - d / (size.x * full)).toFixed(4), items: slice(0, leftSign * d / full, 2, -frontSign) }));
  // Row-major 3x4 matrix from section units [across, front-to-back, top-to-bottom] to the model file's own space,
  // so tract courses drawn in slice coordinates land in the 3D model.
  const toFile = new THREE.Matrix4().set(-leftSign / full, 0, 0, leftSign * 500 / full, 0, 0, -1 / full, mid.y + 500 / full, 0, -frontSign / full, 0, mid.z + frontSign * 500 / full, 0, 0, 0, 1).premultiply(square.clone().invert());
  result.frame = toFile.transpose().elements.slice(0, 12).map((v) => +v.toFixed(7));
  // Midbrain, pons and medulla cut across, four times larger than the other slices and all at one scale.
  const stem = /pons|pontine|medulla|midbrain|collicul|red_nucleus|nigra|olive|aqueduct|fourth_ventricle|peduncle|pretectal/;
  const at = (v) => +((v - 69.6) / 860.8).toFixed(4);
  const level = (v, ...more) => ({ f: at(v), items: slice(1, box.max.y + (box.min.y - box.max.y) * at(v), 0, -leftSign, ...more) });
  result.extra = { brainstem: [[576, 513], [715, 535], [812, 535]].map(([v, centre]) => level(v, 4, centre, stem)),
    // One level through the optic tract, its thalamic relay and the visual cortex.
    visual: [level(556)] };
  lap('sections');
  result.audit = parts.filter((p) => /_L$/.test(p.name) || !/_[LR]$/.test(p.name)).map((p) => { const s = [0, 0, 0]; const n = p.pos.length / 3; for (let i = 0; i < p.pos.length; i++) s[i % 3] += p.pos[i]; return [p.name, ...s.map((v, i) => +((v / n - box.min.toArray()[i]) / size.toArray()[i]).toFixed(2)), n]; });
  result.bounds = { min: box.min.toArray(), max: box.max.toArray() };
  return result;
}

server.listen(0, '127.0.0.1', async () => {
  const browser = process.env.BA_WS ? await chromium.connect(process.env.BA_WS) : await chromium.launch({ channel: process.env.BA_CHANNEL || 'chrome', headless: true });
  try {
    const page = await browser.newPage();
    page.on('console', (m) => console.log('[page]', m.text()));
    await page.goto('http://127.0.0.1:' + server.address().port + '/');
    await page.waitForFunction('window.THREE && window.THREE.GLTFLoader');
    const data = await page.evaluate(extract, nameFixes);
    if (write) {
      const block = /var BRAIN_ATLAS_PLATES = .*;\n\/\/ END BRAIN ATLAS PLATES/;
      if (!block.test(toolSource)) throw new Error('plate block not found in the tool');
      const embed = JSON.stringify({ names: data.names, plates: data.plates, sections: data.sections, frame: data.frame, extra: data.extra });
      fs.writeFileSync(toolFile, toolSource.replace(block, () => 'var BRAIN_ATLAS_PLATES = ' + embed + ';\n// END BRAIN ATLAS PLATES'));
    } else fs.writeFileSync(out, JSON.stringify(data));
    const kb = (x) => (JSON.stringify(x).length / 1024).toFixed(1) + ' KB';
    console.log('leftSign', data.leftSign, 'frontSign', data.frontSign, 'names', data.names.length, 'total', kb(data));
    Object.entries(data.plates).forEach(([k, v]) => console.log(k, v.w + 'x' + v.h, kb(v), 'outline', kb(v.outline), 'shade', v.shade.map(kb).join('/'), 'crest', v.crest.map(kb).join('/'), 'regions', v.regions.length, kb(v.regions)));
    Object.entries(data.sections).forEach(([k, v]) => v.forEach((s) => console.log(k, s.f, 'items', s.items.length, kb(s))));
  } finally { await browser.close(); server.close(); }
});
