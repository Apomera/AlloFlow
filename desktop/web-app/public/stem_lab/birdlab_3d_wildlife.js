/* Small woodland residents, built locally for Three.js r128.
 * Fieldmarks/proportions: Cornell Lab, allaboutbirds.org/guide/american_robin/id
 * and allaboutbirds.org/guide/black-capped_chickadee/overview. Shared residents
 * cite their own fieldmarks in avian_woodland_birds.js.
 * Guided observations are seekable; free mode chooses short actions at runtime.
 * Both are illustrative rather than a validated ecological model.
 */
(function (global) {
  'use strict';
  if (!global || typeof global !== 'object') return;
  var TAU = Math.PI * 2, PERIOD = 44;
  function own(obj, key) { return !!obj && Object.prototype.hasOwnProperty.call(obj, key); }
  function clamp(x) { return Math.max(0, Math.min(1, x)); }
  function smooth(x) { x = clamp(x); return x * x * x * (10 + x * (-15 + 6 * x)); }
  function pulse(t, start, duration) {
    var u = (t - start) / duration;
    return u > 0 && u < 1 ? Math.pow(Math.sin(Math.PI * u), 4) : 0;
  }

  function create(THREE, scene, options) {
    if (!THREE || !THREE.Group) throw new Error('BirdLab3DWildlife.create requires THREE.');
    options = options || {};
    var detailed = options.quality !== 'low', disposed = false, resources = [], mode = 'guided', freeTime = 0;
    var highContrast = !!options.highContrast;
    if (!highContrast) {
      try {
        if (typeof document !== 'undefined') {
          var docEl = document.documentElement, bodyEl = document.body;
          if ((docEl && (docEl.classList.contains('theme-contrast') || docEl.classList.contains('high-contrast') || docEl.getAttribute('data-theme') === 'high-contrast')) ||
              (bodyEl && (bodyEl.classList.contains('theme-contrast') || bodyEl.classList.contains('high-contrast')))) highContrast = true;
        }
      } catch (ignore) {}
    }
    var plumeRimStrength = { value: highContrast ? 0.0 : 1.0 };
    var rawHeight = typeof options.groundHeight === 'function' ? options.groundHeight : null;
    var height = rawHeight ? function (x, z) { var y = rawHeight(x, z); return Number.isFinite(y) ? y : 0; } : function () { return 0; };
    var blocked = typeof options.isBlocked === 'function' ? options.isBlocked : function () { return false; };
    var root = new THREE.Group(); root.name = 'birdlab-woodland-residents';
    if (scene && typeof scene.add === 'function') scene.add(root);
    function keep(value) { resources.push(value); return value; }
    function color(hex) { return new THREE.Color(hex).convertSRGBToLinear(); }
    function material(hex, extra) {
      return keep(new THREE.MeshStandardMaterial(Object.assign({ color: color(hex), roughness: .91 }, extra || {})));
    }
    function featherGrain(mat, individualVanes) {
      mat.extensions = Object.assign({}, mat.extensions, { derivatives: true });
      mat.onBeforeCompile = function (shader) {
        shader.uniforms.blPlumeRim = plumeRimStrength;
        shader.vertexShader = 'varying vec2 blResidentUV;\n' + shader.vertexShader;
        shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nblResidentUV = uv;');
        shader.fragmentShader = 'uniform float blPlumeRim;\nvarying vec2 blResidentUV;\n' + shader.fragmentShader;
        shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', [
          '#include <color_fragment>',
          individualVanes ? 'vec2 blCell = vec2(blResidentUV.x - .5, blResidentUV.y);' :
            'float blRow = floor(blResidentUV.y * 32.0);\nvec2 blCell = vec2(fract(blResidentUV.x * 28.0 + mod(blRow, 2.0) * .5) - .5, fract(blResidentUV.y * 32.0));',
          individualVanes ? 'float blBarbPhase = blCell.y * 389.5575 - abs(blCell.x) * 30.0;' :
            'float blBarbPhase = blCell.y * 37.6991 + abs(blCell.x) * 10.0;',
          // Derivative filtering lets the tiny vane strokes fade at a distance.
          'float blDetail = 1.0 - smoothstep(.7, 2.8, fwidth(blBarbPhase));',
          'float blBarbs = cos(blBarbPhase) * blDetail;',
          individualVanes ? 'float blOverlap = (1.0 - smoothstep(0.0, .13, blCell.y)) * .35;' :
            'float blOverlap = smoothstep(.66, 1.0, blCell.y) * (1.0 - smoothstep(.27, .5, abs(blCell.x)));',
          'diffuseColor.rgb *= 1.0 + blBarbs * .023 - blOverlap * .035;',
          individualVanes ? 'float blRelief = blBarbs * .000012;' : 'float blRelief = blBarbs * .000025;'
        ].join('\n'));
        shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_maps>', [
          '#include <normal_fragment_maps>',
          'vec3 blSigmaX = dFdx(-vViewPosition), blSigmaY = dFdy(-vViewPosition);',
          'vec3 blR1 = cross(blSigmaY, normal), blR2 = cross(normal, blSigmaX);',
          'float blDet = dot(blSigmaX, blR1);',
          'if (abs(blDet) > 1e-12) normal = normalize(abs(blDet) * normal - sign(blDet) * (dFdx(blRelief) * blR1 + dFdy(blRelief) * blR2));'
        ].join('\n'));
        shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_end>', [
          '#include <lights_fragment_end>',
          'if (blPlumeRim > 0.01) {',
          '  float blRim = pow(1.0 - max(0.0, abs(dot(normalize(normal), normalize(geometry.viewDir)))), 2.55);',
          '  float blBarbSheen = 0.84 + 0.16 * blBarbs;',
          '  vec3 blRimLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse * 0.42;',
          '  vec3 blWarmPlume = mix(diffuseColor.rgb * 1.18, vec3(1.0, 0.87, 0.68), 0.32);',
          '  reflectedLight.directDiffuse += blWarmPlume * blRimLight * blRim * blBarbSheen * ' + (individualVanes ? '0.26' : '0.32') + ' * blPlumeRim;',
          '}'
        ].join('\n'));
      };
      mat.customProgramCacheKey = function () { return individualVanes ? 'birdlab-resident-vane-grain-v2' : 'birdlab-resident-contour-grain-v2'; };
      return mat;
    }
    var plumage = keep(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .93, side: THREE.DoubleSide }));
    var contourMaterial = featherGrain(keep(plumage.clone()));
    var vaneMaterial = featherGrain(keep(plumage.clone()), true);
    var eye = material('#171714', { roughness: .29 });
    var legMaterial = material('#645346'), dark = material('#242725'), pale = material('#d8d7cb');
    var sphere = keep(new THREE.SphereGeometry(1, detailed ? 20 : 12, detailed ? 14 : 9));
    var stem = keep(new THREE.CylinderGeometry(1, 1, 1, 5, 1));
    var axis = new THREE.Vector3(0, 1, 0), delta = new THREE.Vector3();
    function ellipsoid(parent, name, mat, position, scale) {
      var mesh = new THREE.Mesh(sphere, mat); mesh.name = name;
      mesh.position.fromArray(position); mesh.scale.fromArray(scale); mesh.castShadow = true; parent.add(mesh); return mesh;
    }
    function rod(parent, name, mat, a, b, radius) {
      var mesh = new THREE.Mesh(stem, mat); mesh.name = name;
      mesh.position.set((a[0] + b[0]) * .5, (a[1] + b[1]) * .5, (a[2] + b[2]) * .5);
      delta.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      mesh.scale.set(radius, delta.length(), radius); mesh.quaternion.setFromUnitVectors(axis, delta.normalize());
      parent.add(mesh); return mesh;
    }
    function surfaceBuilder() { return { p: [], c: [], uv: [], indices: [], folds: [] }; }
    function vertex(data, x, y, z, c, u, v) {
      data.p.push(x, y, z); data.c.push(c.r, c.g, c.b);
      data.uv.push(u === undefined ? .5 : u, v === undefined ? 0 : v);
    }
    function finish(data, name, parent, materialOverride) {
      var geometry = keep(new THREE.BufferGeometry());
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(data.p, 3));
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(data.c, 3));
      geometry.setAttribute('uv', new THREE.Float32BufferAttribute(data.uv, 2));
      geometry.setIndex(data.indices); geometry.computeVertexNormals();
      if (data.folds.length) {
        geometry.attributes.position.setUsage(THREE.DynamicDrawUsage); geometry.attributes.normal.setUsage(THREE.DynamicDrawUsage);
        geometry.userData.nesting = { feathers: data.folds, source: new Float32Array(geometry.attributes.position.array),
          normals: new Float32Array(geometry.attributes.normal.array), fold: -1 };
        var radius = 0;
        data.folds.forEach(function (feather) {
          var rootRadius = Math.max(Math.hypot.apply(Math, feather.root), Math.hypot.apply(Math, feather.closed.root));
          for (var i = feather.first; i < feather.first + feather.count; i++) {
            radius = Math.max(radius, rootRadius + Math.hypot(data.p[i * 3] - feather.root[0], data.p[i * 3 + 1] - feather.root[1], data.p[i * 3 + 2] - feather.root[2]));
          }
        });
        // Every rotated vertex stays within root distance + shaft distance,
        // including all intermediate poses, so culling never uses a stale fan.
        geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), radius + .001);
      }
      var mesh = new THREE.Mesh(geometry, materialOverride || vaneMaterial); mesh.name = name; mesh.castShadow = true; mesh.receiveShadow = true;
      parent.add(mesh); return mesh;
    }
    function nestFeathers(mesh, fold) {
      var g = mesh.geometry, nesting = g.userData.nesting;
      if (!nesting || nesting.fold === fold) return;
      var p = g.attributes.position.array, n = g.attributes.normal.array, source = nesting.source, normals = nesting.normals;
      if (fold === 0) { p.set(source); n.set(normals); }
      else nesting.feathers.forEach(function (feather) {
        var angle = feather.closed.turn * fold, cs = Math.cos(angle), sn = Math.sin(angle), tilt = feather.closed.tilt * fold;
        var ct = Math.cos(tilt), st = Math.sin(tilt), a = feather.root, b = feather.closed.root;
        var rootX = a[0] + (b[0] - a[0]) * fold, rootY = a[1] + (b[1] - a[1]) * fold, rootZ = a[2] + (b[2] - a[2]) * fold;
        for (var vertexIndex = feather.first; vertexIndex < feather.first + feather.count; vertexIndex++) {
          var i = vertexIndex * 3, x = source[i] - a[0], y = source[i + 1] - a[1], z = source[i + 2] - a[2];
          var turnedX = cs * x - sn * z, normalX = cs * normals[i] - sn * normals[i + 2];
          p[i] = rootX + ct * turnedX - st * y; p[i + 1] = rootY + st * turnedX + ct * y; p[i + 2] = rootZ + sn * x + cs * z;
          n[i] = ct * normalX - st * normals[i + 1]; n[i + 1] = st * normalX + ct * normals[i + 1]; n[i + 2] = sn * normals[i] + cs * normals[i + 2];
        }
      });
      nesting.fold = fold; g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true;
    }
    function smoothSurfaceNormals(geometry) {
      // Sphere UVs duplicate the longitude seam and poles. Reconcile lighting
      // by physical position while keeping those UV seams and all shape intact.
      geometry.computeVertexNormals();
      var p = geometry.attributes.position, n = geometry.attributes.normal, index = geometry.index;
      var groups = Object.create(null), keys = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
      for (var i = 0; i < p.count; i++) {
        var key = Math.round(p.getX(i) * 1e7) + ',' + Math.round(p.getY(i) * 1e7) + ',' + Math.round(p.getZ(i) * 1e7);
        keys.push(key); if (!groups[key]) groups[key] = new THREE.Vector3();
      }
      for (var face = 0; face < index.count; face += 3) {
        var ia = index.getX(face), ib = index.getX(face + 1), ic = index.getX(face + 2);
        a.fromBufferAttribute(p, ia); b.fromBufferAttribute(p, ib); c.fromBufferAttribute(p, ic);
        b.sub(a).cross(c.sub(a)); groups[keys[ia]].add(b); groups[keys[ib]].add(b); groups[keys[ic]].add(b);
      }
      Object.keys(groups).forEach(function (key) { groups[key].normalize(); });
      for (var i = 0; i < p.count; i++) { var normal = groups[keys[i]]; n.setXYZ(i, normal.x, normal.y, normal.z); }
    }
    // Cambered, tapered vanes share one retained mesh per tract; the narrow
    // central color strip is the rachis. Only folding rewrites these buffers.
    function feather(data, a, b, width, base, edging, closed) {
      var index = data.p.length / 3, dx = b[0] - a[0], dz = b[2] - a[2];
      var length = Math.hypot(dx, dz), nx = -dz / length, nz = dx / length, sections = detailed ? 7 : 4;
      for (var row = 0; row <= sections; row++) {
        var t = row / sections, breadth = width * (.28 + .72 * Math.sin(Math.PI * Math.pow(t, .76))) * (1 - .94 * Math.pow(t, 7));
        for (var col = 0; col < 5; col++) {
          var across = (col - 2) / 2, c = base.clone();
          c.lerp(edging, Math.abs(across) > .9 ? .21 : t > .85 ? .09 : .025);
          if (col === 2) c.multiplyScalar(.94);
          vertex(data, a[0] + dx * t + nx * breadth * across,
            a[1] + (b[1] - a[1]) * t + breadth * (1 - across * across) * .15,
            a[2] + dz * t + nz * breadth * across, c, (across + 1) * .5, t);
        }
        if (row < sections) for (var colIndex = 0; colIndex < 4; colIndex++) {
          var k = index + row * 5 + colIndex; data.indices.push(k, k + 5, k + 1, k + 1, k + 5, k + 6);
        }
      }
      if (closed) data.folds.push({ first: index, count: (sections + 1) * 5, root: a,
        closed: { root: closed.root, turn: closed.angle - Math.atan2(dz, dx), tilt: closed.tilt || 0 } });
    }
    function bodySurface(parent, chickadee) {
      var geometry = keep(new THREE.SphereGeometry(1, detailed ? 40 : 24, detailed ? 26 : 16));
      var p = geometry.attributes.position, colors = [], back = color(chickadee ? '#767c7b' : '#626460');
      var breast = color(chickadee ? '#d2c5a6' : '#a55932'), belly = color(chickadee ? '#dedac9' : '#d7ceba');
      function bodyPoint(x, y, z) {
        var taper = 1 - .12 * Math.max(0, z) - .08 * Math.max(0, -z);
        return new THREE.Vector3(x * .033 * taper, y * .041 * (1 - .10 * Math.max(0, y)), z * .064);
      }
      function bodyColor(y, z) {
        var c = back.clone().lerp(breast, smooth((-y + .4 - z * .44) * 1.45));
        return c.lerp(belly, smooth((-y - .35 + z * .48) * 1.7));
      }
      for (var i = 0; i < p.count; i++) {
        var x = p.getX(i), y = p.getY(i), z = p.getZ(i), point = bodyPoint(x, y, z), c = bodyColor(y, z);
        p.setXYZ(i, point.x, point.y, point.z);
        colors.push(c.r, c.g, c.b);
      }
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); smoothSurfaceNormals(geometry);
      var mesh = new THREE.Mesh(geometry, contourMaterial); mesh.name = 'contour-body'; mesh.castShadow = true; parent.add(mesh);
      // Short overlapping contour feathers break the ellipsoid outline without
      // adding hundreds of draws or a canvas-texture dependency.
      var tract = surfaceBuilder(), rows = detailed ? 14 : 8, columns = detailed ? 26 : 16;
      for (var row = 1; row < rows; row++) for (var col = 0; col < columns; col++) {
        var theta = Math.PI * row / rows, angle = TAU * (col + (row % 2) * .5) / columns;
        var index = tract.p.length / 3, sections = detailed ? 5 : 3;
        for (var section = 0; section <= sections; section++) {
          var along = section / sections, next = Math.min(Math.PI - .012, theta + along * .22);
          var breadth = (.60 + .40 * Math.sin(Math.PI * along)) * (1 - .97 * Math.pow(along, 3));
          for (var side = -1; side <= 1; side++) {
            var phi = angle + side * .115 * breadth, x = Math.sin(next) * Math.cos(phi), y = Math.sin(next) * Math.sin(phi), z = -Math.cos(next);
            var point = bodyPoint(x, y, z), normal = new THREE.Vector3(x / .033, y / .041, z / .064).normalize();
            var lift = .00016 + .00023 * Math.sin(Math.PI * along) * (1 - side * side);
            var c = bodyColor(y, z).multiplyScalar(.99 + .018 * Math.sin(row * 4.13 + col * 2.17));
            vertex(tract, point.x + normal.x * lift, point.y + normal.y * lift, point.z + normal.z * lift, c, (side + 1) * .5, along);
          }
          if (section < sections) for (var half = 0; half < 2; half++) {
            var k = index + section * 3 + half;
            tract.indices.push(k, k + 1, k + 3, k + 1, k + 4, k + 3);
          }
        }
      }
      finish(tract, 'overlapping-contour-feathers', parent);
    }
    // The cheek and bib are colors within the same feathered surface, avoiding
    // the separate raised white ovals that made the small residents look toy-like.
    function headSurface(parent, chickadee) {
      var charcoal = color(chickadee ? '#242825' : '#454942'), cheek = color('#dddacc'), throat = color('#bbb5a0');
      function headPoint(x, y, z) {
        var front = Math.max(0, -z), crown = Math.max(0, y);
        return new THREE.Vector3(x * .025 * (1 - .10 * front), y * .027 * (1 - .12 * crown), z * .029);
      }
      function headColor(x, y, z) {
        var c = charcoal.clone();
        if (chickadee) {
          var cheekMask = smooth((Math.abs(x) - .18) / .42) * smooth((.20 - y) / .13) * smooth((y + .77) / .20) * smooth((.72 - z) / .25);
          c.lerp(cheek, cheekMask);
        } else {
          var throatMask = smooth((-y - .36) / .32) * smooth((-z + .25) / .45);
          var streak = .62 + .23 * Math.cos(x * 37 + z * 7);
          c.lerp(throat, throatMask * streak);
        }
        return c;
      }
      var geometry = keep(new THREE.SphereGeometry(1, detailed ? 40 : 24, detailed ? 26 : 16));
      var p = geometry.attributes.position, colors = [];
      for (var i = 0; i < p.count; i++) {
        var x = p.getX(i), y = p.getY(i), z = p.getZ(i), point = headPoint(x, y, z), c = headColor(x, y, z);
        p.setXYZ(i, point.x, point.y, point.z); colors.push(c.r, c.g, c.b);
      }
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); smoothSurfaceNormals(geometry);
      var mesh = new THREE.Mesh(geometry, contourMaterial); mesh.name = 'head-plumage'; mesh.castShadow = true;
      mesh.userData.fieldmarks = chickadee ? ['black-cap', 'white-cheek', 'black-bib'] : ['dark-crown', 'streaked-throat']; parent.add(mesh);
      // Short recumbent crown and throat feathers follow the shaped surface.
      // One retained batch supplies tiny soft edges, rather than a spiky halo.
      var tract = surfaceBuilder(), rows = detailed ? 15 : 9, columns = detailed ? 24 : 16;
      for (var row = 1; row < rows; row++) for (var col = 0; col < columns; col++) {
        var theta = Math.PI * row / rows, angle = TAU * (col + .5 * (row % 2)) / columns;
        var s = Math.sin(theta), cy = Math.cos(theta), nx = s * Math.cos(angle), nz = s * Math.sin(angle);
        var point = headPoint(nx, cy, nz), normal = new THREE.Vector3(nx / .025, cy / .027, nz / .029).normalize();
        var endTheta = Math.min(Math.PI - .01, theta + .14), es = Math.sin(endTheta);
        var end = headPoint(es * Math.cos(angle), Math.cos(endTheta), es * Math.sin(angle));
        var side = new THREE.Vector3().crossVectors(new THREE.Vector3().subVectors(end, point), normal).normalize();
        var width = .0018 * Math.pow(s, .55), c = headColor(nx, cy, nz), first = tract.p.length / 3;
        var lift = .00010, crest = .00020;
        vertex(tract, point.x - side.x * width + normal.x * lift, point.y - side.y * width + normal.y * lift, point.z - side.z * width + normal.z * lift, c, 0, 0);
        vertex(tract, point.x + normal.x * crest, point.y + normal.y * crest, point.z + normal.z * crest, c.clone().multiplyScalar(1.018), .5, 0);
        vertex(tract, point.x + side.x * width + normal.x * lift, point.y + side.y * width + normal.y * lift, point.z + side.z * width + normal.z * lift, c, 1, 0);
        vertex(tract, end.x + normal.x * .00013, end.y + normal.y * .00013, end.z + normal.z * .00013, c.clone().multiplyScalar(.98), .5, 1);
        tract.indices.push(first, first + 1, first + 3, first + 1, first + 2, first + 3);
      }
      finish(tract, 'crown-and-throat-feathers', parent);
    }
    function makeBird(id, name, scientificName, x, z, phase, scale) {
      var chickadee = id === 'chickadee', bird = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
      bird.name = 'woodland-' + id; bird.scale.setScalar(scale); root.add(bird); bird.add(body);
      body.position.y = .098; body.name = id + '-body'; body.add(head); head.position.set(0, .039, -.052); head.name = id + '-head';
      bodySurface(body, chickadee);
      var headMat = featherGrain(material(chickadee ? '#212624' : '#383c3b'));
      ellipsoid(head, 'nape-plumage', headMat, [0, -.020, .014], [.020, .021, .021]);
      headSurface(head, chickadee);
      if (!chickadee) {
        for (var side = -1; side <= 1; side += 2) {
          for (var arc = 0; arc < 2; arc++) {
            var eyeArc = new THREE.Mesh(keep(new THREE.TorusGeometry(.0043, .0006, 4, 10, 1.12)), pale);
            eyeArc.name = 'broken-eye-ring'; eyeArc.position.set(side * .0219, .006, -.0128);
            eyeArc.rotation.set(0, side * Math.PI / 2, .50 + arc * Math.PI); head.add(eyeArc);
          }
        }
      }
      for (var side = -1; side <= 1; side += 2) ellipsoid(head, 'eye', eye, [side * .0216, .006, -.013], [.0017, .0032, .0032]);
      var bill = keep(new THREE.ConeGeometry(1, 1, detailed ? 10 : 7)), beak = new THREE.Mesh(bill, chickadee ? dark : material('#bda257'));
      beak.name = 'tapered-bill'; beak.rotation.x = -Math.PI / 2;
      beak.scale.set(.0062, chickadee ? .019 : .029, .0046); beak.position.set(0, -.003, chickadee ? -.034 : -.039); head.add(beak);
      var wings = [], featherColor = color(chickadee ? '#555f63' : '#535856'), edgeColor = color(chickadee ? '#b4b6ac' : '#9b9b87');
      for (var side = -1; side <= 1; side += 2) {
        var wing = new THREE.Group(); wing.name = id + '-wing-' + side; wing.position.set(side * .027, .013, -.018); body.add(wing);
        var featherGroup = new THREE.Group(); featherGroup.scale.x = side; wing.add(featherGroup);
        var inner = surfaceBuilder();
        for (var i = 0; i < 9; i++) feather(inner, [.005 + i * .0062, .001, i * .001], [.012 + i * .006, -.003, .062 - i * .0027], .0085, featherColor, edgeColor,
          { root: [.003 + i * .0037, .001 + i * .00012, -.009 - i * .0014], angle: -.25 - i * .018, tilt: -.12 });
        for (var i = 0; i < 8; i++) feather(inner, [.004 + i * .007, .004, -.008], [.016 + i * .006, .004, .022], .009, featherColor.clone().multiplyScalar(1.05), edgeColor,
          { root: [.002 + i * .0045, .004 + i * .00014, -.003 - i * .001], angle: -.35 - i * .009, tilt: -.12 });
        var innerMesh = finish(inner, 'layered-secondaries', featherGroup);
        var wrist = new THREE.Group(); wrist.position.set(.058, 0, .002); featherGroup.add(wrist); wrist.name = 'wrist';
        var hand = surfaceBuilder();
        for (var i = 0; i < 9; i++) feather(hand, [.001 + i * .002, .001, i * .002], [.080 - i * .0045, -.001 - i * .0008, .010 + i * .006], .007, featherColor, edgeColor,
          { root: [.001 + i * .0014, .001 + i * .00012, -.004 - i * .0007], angle: -.10 - i * .007, tilt: -.22 });
        for (var i = 0; i < 5; i++) feather(hand, [i * .006, .004, -.002], [.032 + i * .005, .004, .019 + i * .003], .0065, featherColor, edgeColor,
          { root: [i * .0035, .004 + i * .00014, -.001 - i * .0007], angle: -.12 - i * .012, tilt: -.22 });
        var handMesh = finish(hand, 'layered-primaries', wrist);
        wings.push({ root: wing, wrist: wrist, side: side, meshes: [innerMesh, handMesh] });
      }
      var tail = new THREE.Group(); tail.position.set(0, .003, .052); body.add(tail); tail.name = id + '-tail';
      var rectrices = surfaceBuilder();
      for (var i = 0; i < 12; i++) feather(rectrices, [(i - 5.5) * .0014, 0, 0], [(i - 5.5) * .004, -.001, .075 - Math.abs(i - 5.5) * .0008], .0051, featherColor, edgeColor);
      finish(rectrices, 'individual-tail-feathers', tail);
      var feet = [], legs = [];
      for (var side = -1; side <= 1; side += 2) {
        var foot = new THREE.Group(); foot.position.set(side * .015, 0, -.002); foot.name = id + '-foot-' + side; bird.add(foot); feet.push(foot);
        rod(foot, 'tarsus', legMaterial, [0, .003, 0], [0, .039, .008], .0016);
        legs.push(rod(foot, 'feathered-thigh', headMat, [0, .039, .008], [0, .069, .010], .0042));
        for (var toe = -1; toe <= 1; toe++) rod(foot, 'forward-toe', legMaterial, [0, .003, 0], [toe * .007, .002, -.018 + Math.abs(toe) * .004], .0009);
        rod(foot, 'hind-toe', legMaterial, [0, .003, 0], [0, .002, .012], .0009);
      }
      return { id: id, name: name, scientificName: scientificName, root: bird, body: body, head: head, wings: wings, tail: tail, feet: feet,
        originX: x, originZ: z, phase: phase, scale: scale, baseYaw: chickadee ? -.82 : .46, behavior: 'Scanning', altitude: 0 };
    }
    // With the shared factory the robin and chickadee use its feathered anatomy;
    // the local builder remains for hosts that load an older factory.
    var factory = global.AvianWoodlandBirds;
    var sharedRobinChickadee = !!(factory && factory.supports('mourningDove') && factory.supports('grouse') &&
      factory.supports('americanRobin') && factory.supports('blackCappedChickadee'));
    var birds = sharedRobinChickadee ? [] : [makeBird('robin', 'American robin', 'Turdus migratorius', 1.65, -.75, 0, 1),
      makeBird('chickadee', 'Black-capped chickadee', 'Poecile atricapillus', -1.45, 1.3, 7.3, .57)];
    // Both labs instantiate this same species factory. Only the observation
    // course belongs here; threat response belongs to Raptor Lab's controller.
    var sharedBirds = [];
    // Guided flight height, wingbeat rate and feeding times for the hopping
    // songbirds; they also take the cardinal's paired-hop ground course.
    var RIVAL_HOME = 9.2;
    var RESIDENT_TUNING = {
      robin: {lift: .47, beat: 6.4, forage: [7.1, 9.1]},
      chickadee: {lift: .36, beat: 8.0, forage: [5.4, 7.2], hop: true},
      darkEyedJunco: {lift: .40, beat: 7.2, forage: [10.6, 12.1], hop: true},
      tuftedTitmouse: {lift: .42, beat: 7.0, forage: [9.2, 10.9], hop: true},
      easternTowhee: {lift: .34, beat: 6.2, forage: [6.4, 8.0], hop: true},
      americanGoldfinch: {lift: .52, beat: 7.6, forage: [8.2, 10.0], hop: true},
      easternBluebird: {lift: .58, beat: 6.8, forage: [10.5, 12.3], hop: true},
      whiteThroatedSparrow: {lift: .32, beat: 7.0, forage: [5.6, 7.2], hop: true},
      chippingSparrow: {lift: .40, beat: 7.6, forage: [7.6, 9.2], hop: true},
      americanTreeSparrow: {lift: .36, beat: 7.2, forage: [8.8, 10.4], hop: true},
      hermitThrush: {lift: .44, beat: 6.6, forage: [9.8, 11.6], hop: true},
      purpleFinch: {lift: .50, beat: 7.0, forage: [6.2, 7.9], hop: true}
    };
    var sharedPlumageWrapped = new Set();
    function applySharedPlumageRim(birdRoot) {
      if (!detailed || highContrast || !birdRoot) return;
      birdRoot.traverse(function (node) {
        var mat = node.material;
        if (!mat || !mat.vertexColors || mat.isShaderMaterial || sharedPlumageWrapped.has(mat)) return;
        sharedPlumageWrapped.add(mat);
        var previous = mat.onBeforeCompile;
        var previousKey = typeof mat.customProgramCacheKey === 'function' ? mat.customProgramCacheKey.call(mat) : '';
        mat.onBeforeCompile = function (shader, renderer) {
          if (typeof previous === 'function') previous.call(this, shader, renderer);
          shader.uniforms.blSharedPlumeRim = plumeRimStrength;
          shader.fragmentShader = 'uniform float blSharedPlumeRim;\n' + shader.fragmentShader.replace('#include <lights_fragment_end>', [
            '#include <lights_fragment_end>',
            'if (blSharedPlumeRim > 0.01) {',
            '  float blSRim = pow(1.0 - max(0.0, abs(dot(normalize(normal), normalize(geometry.viewDir)))), 2.6);',
            '  vec3 blSLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse * 0.40;',
            '  vec3 blSWarm = mix(diffuseColor.rgb * 1.16, vec3(1.0, 0.88, 0.70), 0.30);',
            '  reflectedLight.directDiffuse += blSWarm * blSLight * blSRim * 0.28 * blSharedPlumeRim;',
            '}'
          ].join('\n'));
        };
        mat.customProgramCacheKey = function () { return previousKey + '|birdlab-shared-plumage-rim-v1'; };
        mat.needsUpdate = true;
      });
    }
    function addSharedBird(id, name, scientific, x, z, yaw, course, factoryId) {
      var catalog = global.StemSimAssets, nativeId = factoryId || id;
      var model = nativeId === 'mourningDove' && catalog && catalog.version === '1.0.0' && typeof catalog.available === 'function' && typeof catalog.create === 'function' && catalog.available('animal.mourning-dove', '1.0.0')
        ? catalog.create(THREE, 'animal.mourning-dove', '1.0.0', {quality: detailed ? 'high' : 'low'})
        : global.AvianWoodlandBirds.create(THREE, nativeId, {quality: detailed ? 'high' : 'low'});
      model.root.name = 'woodland-' + id; root.add(model.root);
      applySharedPlumageRim(model.root);
      var resident = {id:id, name:name, scientificName:scientific, root:model.root, body:model.body,
        model:model, originX:x, originZ:z, baseYaw:yaw, course:course, behavior:'Scanning', altitude:0,
        footRest:model.feet.map(function(foot){return [foot.position.x,foot.position.y,foot.position.z];}),
        footModel:model.feet.map(function(foot){return [foot.position.x,foot.position.y,foot.position.z,foot.rotation.x,foot.rotation.y,foot.rotation.z];}),
        footTargets:[{x:0,y:0,z:0,swing:-1},{x:0,y:0,z:0,swing:-1}],
        hopSample:{},
        pose:{flight:0, phase:0, effort:0, bank:0, lookYaw:0, lookPitch:0, peck:0, stride:0, walking:0, tailSpread:0, landing:0, footTargets:null}};
      sharedBirds.push(resident);
      if (id === 'blueJay') addAcorn(resident);
      if (id === 'chickadee') addSeed(resident);
    }
    function addAcorn(resident) {
      var bill = resident.model.head.getObjectByName('woodland-eyes-and-bill'), tipZ = .05;
      if (bill && bill.geometry) { bill.geometry.computeBoundingBox(); tipZ = bill.geometry.boundingBox.max.z; }
      var nut = keep(new THREE.SphereGeometry(1, 10, 8)), cap = keep(new THREE.SphereGeometry(1, 10, 6, 0, TAU, 0, Math.PI * .5));
      var acorn = new THREE.Group(); acorn.name = 'woodland-jay-acorn'; acorn.visible = false;
      var body = new THREE.Mesh(nut, keep(new THREE.MeshStandardMaterial({ color: new THREE.Color('#7a4a22').convertSRGBToLinear(), roughness: .5 }))); body.scale.set(.0062, .0062, .0088);
      var top = new THREE.Mesh(cap, keep(new THREE.MeshStandardMaterial({ color: new THREE.Color('#5a4a32').convertSRGBToLinear(), roughness: .95 }))); top.scale.set(.0066, .0042, .0066); top.rotation.x = Math.PI / 2; top.position.z = -.0042;
      acorn.add(body); acorn.add(top); acorn.position.set(0, -.0045, tipZ - .009); acorn.rotation.y = Math.PI / 2;
      resident.model.head.add(acorn); resident.cacheItem = acorn;
    }
    function addSeed(resident) {
      var bill = resident.model.head.getObjectByName('woodland-eyes-and-bill'), tipZ = .03;
      if (bill && bill.geometry) { bill.geometry.computeBoundingBox(); tipZ = bill.geometry.boundingBox.max.z; }
      var seed = new THREE.Mesh(keep(new THREE.SphereGeometry(1, 8, 6)), keep(new THREE.MeshStandardMaterial({ color: new THREE.Color('#b3a994').convertSRGBToLinear(), roughness: .6 })));
      seed.name = 'woodland-chickadee-seed'; seed.visible = false; seed.scale.set(.0026, .0022, .0046); seed.position.set(0, -.003, tipZ - .002); seed.rotation.y = Math.PI / 2;
      resident.model.head.add(seed); resident.cacheItem = seed;
    }
    if (global.AvianWoodlandBirds && global.AvianWoodlandBirds.supports('mourningDove') && global.AvianWoodlandBirds.supports('grouse')) {
      // Robin and chickadee lead the resident list, so every free-roam seed holds.
      // The robin keeps its former running course; local models faced -Z, hence +PI.
      if (sharedRobinChickadee) {
        addSharedBird('robin', 'American robin', 'Turdus migratorius', 1.65, -.75, .46 + Math.PI, [
          {start:2.7,end:3.35,x:.10,z:-.09,kind:'ground'},
          {start:4.2,end:4.8,x:.18,z:-.16,kind:'ground'},
          {start:13.7,end:14.9,x:.44,z:.08,kind:'flight'},
          {start:22.1,end:22.7,x:.32,z:.14,kind:'ground'},
          {start:24.2,end:24.8,x:.21,z:.12,kind:'ground'},
          {start:32,end:33.15,x:0,z:0,kind:'flight'}
        ], 'americanRobin');
        addSharedBird('chickadee', 'Black-capped chickadee', 'Poecile atricapillus', -1.45, 1.3, -.82 + Math.PI, [
          {start:3.0,end:3.8,x:.08,z:.04,kind:'ground',hops:2},
          {start:11.0,end:11.9,x:.40,z:.30,kind:'flight'},
          {start:19.0,end:19.8,x:.34,z:.26,kind:'ground',hops:2},
          {start:30.5,end:31.4,x:0,z:0,kind:'flight'}
        ], 'blackCappedChickadee');
      }
      addSharedBird('mourningDove', 'Mourning dove', 'Zenaida macroura', -.7, -1.6, -.65, [
        {start:3.8,end:6.2,x:.18,z:.04,kind:'ground'},
        {start:12,end:13.4,x:2.05,z:-.28,kind:'flight'},
        {start:21,end:23.5,x:1.88,z:-.18,kind:'ground'},
        {start:29.5,end:31.1,x:0,z:0,kind:'flight'}
      ]);
      addSharedBird('grouse', 'Ruffed grouse', 'Bonasa umbellus', 2.0, 1.55, -1.1, [
        {start:5,end:8.2,x:-.24,z:.02,kind:'ground'},
        {start:18,end:19.1,x:-1.55,z:.22,kind:'flight'},
        {start:25,end:28,x:-1.37,z:.12,kind:'ground'},
        {start:34,end:35.2,x:0,z:0,kind:'flight'}
      ]);
      if (global.AvianWoodlandBirds.supports('blueJay')) addSharedBird('blueJay', 'Blue jay', 'Cyanocitta cristata', -1.8, 1.2, .7, [
        {start:7,end:9.4,x:.18,z:.08,kind:'ground'},
        {start:15,end:16.8,x:1.55,z:.40,kind:'flight'},
        {start:23,end:25.5,x:1.36,z:.36,kind:'ground'},
        {start:32,end:34,x:0,z:0,kind:'flight'}
      ]);
      // Append residents so existing species retain their deterministic seeds.
      if (global.AvianWoodlandBirds.supports('northernCardinal')) addSharedBird('northernCardinal', 'Northern cardinal', 'Cardinalis cardinalis', -.35, 2.45, .35, [
        {start:4.4,end:5.8,x:.17,z:.08,kind:'ground',hops:2},
        {start:13,end:14.2,x:1.18,z:-.30,kind:'flight'},
        {start:22,end:23.4,x:1.34,z:-.30,kind:'ground',hops:2},
        {start:31,end:32.3,x:0,z:0,kind:'flight'}
      ]);
      if (global.AvianWoodlandBirds.supports('darkEyedJunco')) addSharedBird('darkEyedJunco', 'Dark-eyed junco', 'Junco hyemalis', .85, -1.35, -.5, [
        {start:3.2,end:4.5,x:.16,z:.06,kind:'ground',hops:2},
        {start:16.5,end:17.6,x:.30,z:1.0,kind:'flight'},
        {start:26,end:27.3,x:.26,z:.93,kind:'ground',hops:2},
        {start:37,end:38.1,x:0,z:0,kind:'flight'}
      ]);
      if (global.AvianWoodlandBirds.supports('tuftedTitmouse')) addSharedBird('tuftedTitmouse', 'Tufted titmouse', 'Baeolophus bicolor', 1.15, .95, 2.4, [
        {start:6,end:7.2,x:-.14,z:.07,kind:'ground',hops:2},
        {start:20.2,end:21.4,x:-.95,z:.45,kind:'flight'},
        {start:28.6,end:29.8,x:-.81,z:.39,kind:'ground',hops:2},
        {start:34.5,end:35.7,x:0,z:0,kind:'flight'}
      ]);
      // The towhee rakes the litter with backward double-scratch hops.
      if (global.AvianWoodlandBirds.supports('easternTowhee')) addSharedBird('easternTowhee', 'Eastern towhee', 'Pipilo erythrophthalmus', -2.0, .35, 1.2, [
        {start:2.6,end:3.9,x:.10,z:.05,kind:'ground',hops:2},
        {start:14.6,end:15.6,x:1.15,z:-.30,kind:'flight'},
        {start:24.5,end:25.8,x:1.01,z:-.25,kind:'ground',hops:2},
        {start:33.5,end:34.5,x:0,z:0,kind:'flight'}
      ]);
      // Append newcomers to preserve the existing residents' deterministic seeds.
      // These seekable clearing visits illustrate movement, not habitat or cadence data.
      if (global.AvianWoodlandBirds.supports('americanGoldfinch')) addSharedBird('americanGoldfinch', 'American goldfinch', 'Spinus tristis', .45, 1.55, -1.15, [
        {start:4.8,end:6.1,x:.13,z:.06,kind:'ground',hops:2},
        {start:17.4,end:18.65,x:-.62,z:.60,kind:'flight'},
        {start:27.2,end:28.5,x:-.49,z:.54,kind:'ground',hops:2},
        {start:36,end:37.25,x:0,z:0,kind:'flight'}
      ]);
      if (global.AvianWoodlandBirds.supports('easternBluebird')) addSharedBird('easternBluebird', 'Eastern bluebird', 'Sialia sialis', 1.25, 2.05, -.7, [
        {start:6.6,end:7.8,x:-.14,z:.06,kind:'ground',hops:2},
        {start:21.6,end:23.0,x:-.80,z:.42,kind:'flight'},
        {start:29.6,end:30.8,x:-.66,z:.36,kind:'ground',hops:2},
        {start:38.2,end:39.6,x:0,z:0,kind:'flight'}
      ]);
      if (global.AvianWoodlandBirds.supports('whiteThroatedSparrow')) addSharedBird('whiteThroatedSparrow', 'White-throated sparrow', 'Zonotrichia albicollis', -1.15, -.15, 1.9, [
        {start:2.0,end:3.4,x:.14,z:-.04,kind:'ground',hops:2},
        {start:12.4,end:13.55,x:.75,z:-.45,kind:'flight'},
        {start:23.6,end:25.0,x:.61,z:-.41,kind:'ground',hops:2},
        {start:32.4,end:33.6,x:0,z:0,kind:'flight'}
      ]);
      // Second expansion, appended for the same reason. The chipping sparrow
      // (spring to autumn) and the American tree sparrow (winter) are look-alikes
      // that trade places with the seasons; see SEASON_ABSENT.
      if (global.AvianWoodlandBirds.supports('chippingSparrow')) addSharedBird('chippingSparrow', 'Chipping sparrow', 'Spizella passerina', 2.45, .30, 2.2, [
        {start:3.6,end:4.9,x:-.13,z:.05,kind:'ground',hops:2},
        {start:15.8,end:16.95,x:-.70,z:.40,kind:'flight'},
        {start:25.2,end:26.5,x:-.57,z:.35,kind:'ground',hops:2},
        {start:35.2,end:36.35,x:0,z:0,kind:'flight'}
      ]);
      if (global.AvianWoodlandBirds.supports('americanTreeSparrow')) addSharedBird('americanTreeSparrow', 'American tree sparrow', 'Spizelloides arborea', 2.40, -.40, 2.6, [
        {start:4.0,end:5.3,x:-.13,z:-.05,kind:'ground',hops:2},
        {start:14.2,end:15.35,x:-.72,z:-.38,kind:'flight'},
        {start:24.0,end:25.3,x:-.59,z:-.33,kind:'ground',hops:2},
        {start:33.8,end:34.95,x:0,z:0,kind:'flight'}
      ]);
      if (global.AvianWoodlandBirds.supports('hermitThrush')) addSharedBird('hermitThrush', 'Hermit thrush', 'Catharus guttatus', -2.35, -.90, .9, [
        {start:5.4,end:6.7,x:.15,z:.06,kind:'ground',hops:2},
        {start:18.8,end:20.1,x:.85,z:.45,kind:'flight'},
        {start:27.8,end:29.1,x:.71,z:.40,kind:'ground',hops:2},
        {start:36.6,end:37.9,x:0,z:0,kind:'flight'}
      ]);
      if (global.AvianWoodlandBirds.supports('purpleFinch')) addSharedBird('purpleFinch', 'Purple finch', 'Haemorhous purpureus', .20, -2.20, -.2, [
        {start:2.2,end:3.5,x:-.12,z:.07,kind:'ground',hops:2},
        {start:13.4,end:14.6,x:-.55,z:.75,kind:'flight'},
        {start:22.6,end:23.9,x:-.44,z:.68,kind:'ground',hops:2},
        {start:30.8,end:32.0,x:0,z:0,kind:'flight'}
      ]);
      // Rival males that visit the resident robin's and cardinal's patches in spring.
      if (sharedRobinChickadee) { addSharedBird('rivalRobin', 'American robin (rival male)', 'Turdus migratorius', 0, RIVAL_HOME, Math.PI, [], 'americanRobin'); sharedBirds[sharedBirds.length - 1].visitor = true; sharedBirds[sharedBirds.length - 1].kin = 'robin'; }
      if (global.AvianWoodlandBirds.supports('northernCardinal')) { addSharedBird('rivalCardinal', 'Northern cardinal (rival male)', 'Cardinalis cardinalis', 0, RIVAL_HOME, Math.PI, [], 'northernCardinal'); sharedBirds[sharedBirds.length - 1].visitor = true; sharedBirds[sharedBirds.length - 1].kin = 'northernCardinal'; }
    }
    // Soft contact shadows. A songbird is far below the shadow map's texel, so
    // without these the residents float. One batched mesh keeps a single draw
    // call; each footprint follows its bird and fades as the bird takes off.
    var shadowBirds = birds.concat(sharedBirds), shadowSizes = [];
    root.updateMatrixWorld(true);
    shadowBirds.forEach(function (bird) {
      var box = new THREE.Box3().setFromObject(bird.root), size = box.getSize(new THREE.Vector3());
      shadowSizes.push({ halfWidth: Math.max(.012, size.x * .58), halfLength: Math.max(.02, size.z * .40) });
    });
    // One spare footprint lets the host ground another animal (the squirrel).
    var shadowCount = shadowBirds.length + 1, extraShadow = shadowBirds.length, shadowPositions = new Float32Array(shadowCount * 12);
    var shadowAlpha = new Float32Array(shadowCount * 4), shadowUv = new Float32Array(shadowCount * 8), shadowIndex = [];
    for (var shadowQuad = 0; shadowQuad < shadowCount; shadowQuad++) {
      shadowUv.set([-1, -1, 1, -1, 1, 1, -1, 1], shadowQuad * 8);
      var corner = shadowQuad * 4; shadowIndex.push(corner, corner + 2, corner + 1, corner, corner + 3, corner + 2);
    }
    var shadowGeometry = keep(new THREE.BufferGeometry());
    shadowGeometry.setAttribute('position', new THREE.BufferAttribute(shadowPositions, 3).setUsage(THREE.DynamicDrawUsage));
    shadowGeometry.setAttribute('uv', new THREE.BufferAttribute(shadowUv, 2));
    shadowGeometry.setAttribute('blShadowAlpha', new THREE.BufferAttribute(shadowAlpha, 1).setUsage(THREE.DynamicDrawUsage));
    shadowGeometry.setIndex(shadowIndex);
    var shadowMaterial = keep(new THREE.MeshBasicMaterial({ color: 0x1b130c, transparent: true, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    shadowMaterial.onBeforeCompile = function (shader) {
      shader.vertexShader = 'attribute float blShadowAlpha; varying float vBlShadowAlpha; varying vec2 vBlShadowUv;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvBlShadowAlpha = blShadowAlpha; vBlShadowUv = uv;');
      shader.fragmentShader = 'varying float vBlShadowAlpha; varying vec2 vBlShadowUv;\n' +
        shader.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nfloat blShadowFall = 1. - smoothstep(.0, 1., length(vBlShadowUv));\ndiffuseColor.a *= pow(blShadowFall, 1.25) * vBlShadowAlpha;');
    };
    shadowMaterial.customProgramCacheKey = function () { return 'birdlab-resident-contact-shadow-v1'; };
    var contactShadows = new THREE.Mesh(shadowGeometry, shadowMaterial);
    contactShadows.name = 'resident-contact-shadows'; contactShadows.frustumCulled = false; contactShadows.renderOrder = 1;
    root.add(contactShadows);
    // Tracks in snow. A print is pressed where a foot is planted, so hopping
    // birds leave side-by-side pairs and walking birds an alternating line,
    // exactly as each model moves. Sizes are typical real track lengths (m).
    var TRACK_LENGTH={chickadee:.022,tuftedTitmouse:.022,americanGoldfinch:.02,darkEyedJunco:.024,easternBluebird:.025,whiteThroatedSparrow:.025,
      chippingSparrow:.021,americanTreeSparrow:.024,hermitThrush:.027,purpleFinch:.024,
      easternTowhee:.03,northernCardinal:.028,robin:.045,blueJay:.04,mourningDove:.04,grouse:.06};
    var TRACK_MAX=detailed?900:420,tracks=null,trackClock=0,trackNext=0,trackPoint=new THREE.Vector3();
    function buildTracks(){
      var canvasNode=global.document&&global.document.createElement('canvas'),paint=null;
      try{if(canvasNode){canvasNode.width=canvasNode.height=64;paint=canvasNode.getContext('2d');}}catch(ignore){paint=null;}
      if(paint){
        paint.strokeStyle='#fff';paint.lineCap='round';
        // Three forward toes and the hind toe of a perching bird's foot.
        [[32,40,32,5,8],[32,40,12,11,7],[32,40,52,11,7],[32,40,32,61,7]].forEach(function(toe){
          paint.lineWidth=toe[4];paint.beginPath();paint.moveTo(toe[0],toe[1]);paint.lineTo(toe[2],toe[3]);paint.stroke();
        });
      }
      var map=paint?keep(new THREE.CanvasTexture(canvasNode)):null;
      var positions=new Float32Array(TRACK_MAX*12),alpha=new Float32Array(TRACK_MAX*4),uv=new Float32Array(TRACK_MAX*8),index=[];
      for(var q=0;q<TRACK_MAX;q++){uv.set([0,0,1,0,1,1,0,1],q*8);var c=q*4;index.push(c,c+2,c+1,c,c+3,c+2);}
      var geometry=keep(new THREE.BufferGeometry());
      geometry.setAttribute('position',new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage));
      geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));
      geometry.setAttribute('blTrackAlpha',new THREE.BufferAttribute(alpha,1).setUsage(THREE.DynamicDrawUsage));
      geometry.setIndex(index);
      var material=keep(new THREE.MeshBasicMaterial({color:0x4f5d72,map:map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
      material.onBeforeCompile=function(shader){
        shader.vertexShader='attribute float blTrackAlpha; varying float vBlTrackAlpha;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBlTrackAlpha = blTrackAlpha;');
        shader.fragmentShader='varying float vBlTrackAlpha;\n'+shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb = vec3(.22,.27,.36); diffuseColor.a *= vBlTrackAlpha;');
      };
      material.customProgramCacheKey=function(){return 'birdlab-snow-tracks-v1';};
      var mesh=new THREE.Mesh(geometry,material);mesh.name='snow-tracks';mesh.frustumCulled=false;mesh.renderOrder=1;root.add(mesh);
      tracks={mesh:mesh,positions:positions,alpha:alpha,born:new Float32Array(TRACK_MAX),count:0};
    }
    function clearTracks(){
      trackClock=0;trackNext=0;
      birds.concat(sharedBirds).forEach(function(bird){bird.track=null;});
      if(!tracks)return;
      tracks.alpha.fill(0);tracks.born.fill(0);tracks.count=0;tracks.mesh.visible=seasonName==='winter';
      tracks.mesh.geometry.attributes.blTrackAlpha.needsUpdate=true;
    }
    function pressTrack(x,z,yaw,length){
      var slot=trackNext;trackNext=(trackNext+1)%TRACK_MAX;tracks.count=Math.min(TRACK_MAX,tracks.count+1);
      var w=length*.42,l=length*.5,c=Math.cos(yaw),sn=Math.sin(yaw),y=height(x,z)+.002;
      var corners=[[-w,-l],[w,-l],[w,l],[-w,l]];
      for(var k=0;k<4;k++){
        var cx=corners[k][0],cz=corners[k][1],at=slot*12+k*3;
        tracks.positions[at]=x+cx*c+cz*sn;tracks.positions[at+1]=y;tracks.positions[at+2]=z-cx*sn+cz*c;
      }
      tracks.born[slot]=trackClock;
    }
    function updateTracks(dt){
      if(seasonName!=='winter'||!(dt>0))return;
      if(!tracks)buildTracks();
      tracks.mesh.visible=true;trackClock+=dt;root.updateMatrixWorld(true);
      birds.concat(sharedBirds).forEach(function(bird){
        if(absent(bird)||bird.roostHidden)return;
        var feet=bird.model?bird.model.feet:bird.feet,length=own(TRACK_LENGTH,bird.id)?TRACK_LENGTH[bird.id]:.026;
        if(!feet||!feet.length)return;
        if(!bird.track)bird.track=feet.map(function(){return {low:Infinity,x:0,z:0,has:false};});
        var forward=bird.root.rotation.y+(bird.model?0:Math.PI);
        feet.forEach(function(foot,i){
          var mark=bird.track[i];foot.getWorldPosition(trackPoint);
          var lift=trackPoint.y-height(trackPoint.x,trackPoint.z);
          mark.low=Math.min(mark.low,lift);
          // Planted: on the ground, at its lowest, and moved since the last print.
          if((bird.altitude||0)>.004||lift>mark.low+.003||lift>.09)return;
          if(mark.has&&Math.hypot(trackPoint.x-mark.x,trackPoint.z-mark.z)<Math.max(.012,length*.55))return;
          mark.has=true;mark.x=trackPoint.x;mark.z=trackPoint.z;
          pressTrack(trackPoint.x,trackPoint.z,forward,length);
        });
      });
      // Old prints soften; falling snow fills them in three times as fast.
      var fade=wet?3:1;
      for(var p=0;p<tracks.count;p++){
        var age=(trackClock-tracks.born[p])*fade,a=.88*(1-Math.min(1,Math.max(0,(age-150)/90)));
        tracks.alpha[p*4]=tracks.alpha[p*4+1]=tracks.alpha[p*4+2]=tracks.alpha[p*4+3]=a;
      }
      tracks.mesh.geometry.attributes.position.needsUpdate=true;tracks.mesh.geometry.attributes.blTrackAlpha.needsUpdate=true;
    }
    function writeShadow(index, x, z, yaw, halfWidth, halfLength, altitude, strength) {
      var y = height(x, z) + .003, spread = 1 + altitude * 2.2, w = halfWidth * spread, l = halfLength * spread;
      var c = Math.cos(yaw), sn = Math.sin(yaw), corners = [[-w, -l], [w, -l], [w, l], [-w, l]];
      for (var k = 0; k < 4; k++) {
        var cx = corners[k][0], cz = corners[k][1], at = index * 12 + k * 3;
        shadowPositions[at] = x + cx * c + cz * sn; shadowPositions[at + 1] = y; shadowPositions[at + 2] = z - cx * sn + cz * c;
        shadowAlpha[index * 4 + k] = strength * Math.exp(-altitude / .16);
      }
    }
    function updateContactShadows() {
      shadowBirds.forEach(function (bird, index) {
        var size = shadowSizes[index];
        writeShadow(index, bird.root.position.x, bird.root.position.z, bird.root.rotation.y, size.halfWidth, size.halfLength, Math.max(0, bird.altitude || 0), absent(bird) || bird.roostHidden ? 0 : .78);
      });
      shadowGeometry.attributes.position.needsUpdate = true; shadowGeometry.attributes.blShadowAlpha.needsUpdate = true;
    }
    // Pass null to hide the spare footprint.
    function setExtraContactShadow(spec) {
      if (disposed) return;
      if (spec && [spec.x, spec.z, spec.heading, spec.halfWidth, spec.halfLength].every(Number.isFinite)) writeShadow(extraShadow, spec.x, spec.z, spec.heading, spec.halfWidth, spec.halfLength, 0, .7);
      else shadowAlpha.fill(0, extraShadow * 4, extraShadow * 4 + 4);
      shadowGeometry.attributes.position.needsUpdate = true; shadowGeometry.attributes.blShadowAlpha.needsUpdate = true;
    }
    function sampleCardinalHop(bird,move,u,startX,startZ) {
      var out=bird.hopSample,hops=move.hops||2,index=Math.min(hops-1,Math.floor(u*hops));
      var local=clamp(u*hops-index),air=clamp((local-.18)/.47);
      // A paired-foot hop has a planted preparation and landing hold. Travel
      // happens only in the air; every join has zero velocity/acceleration.
      var progress=(index+smooth(air))/hops,arc=smooth(air/.45)*smooth((1-air)/.55);
      var crouch=local<.18?.0045*pulse(local,0,.18):.0035*pulse(local,.65,.35);
      out.x=startX+(move.x-startX)*progress;out.z=startZ+(move.z-startZ)*progress;
      // Recovery ends before the landing arc does. The feet can unfold and
      // aim at their next contact while there is still room below the body.
      var recovery=arc*(1-smooth((air-.48)/.32));
      out.lift=.047*arc-crouch;out.tuck=.0055*recovery;out.crouch=crouch;out.gait=arc;
      out.swing=local>.18&&local<.65?air:-1;out.phase=local;
      return out;
    }
    // Calls cued by the sound layer, on a clock that stops with the scene.
    // The posture rises just before the first syllable; the bill opens with
    // each one, wider for higher notes. Uncued birds keep their poses.
    var songClock=0;
    function cueSong(id,notes,delay){
      var bird=sharedBirds.filter(function(entry){return entry.id===id;})[0];
      if(disposed||!bird||absent(bird)||id==='mourningDove'||!Array.isArray(notes))return false;
      var start=songClock+(Number.isFinite(delay)?Math.max(0,delay):0),list=[],end=start;
      notes.forEach(function(note){
        var on=Number(note&&note.on),dur=Number(note&&note.dur);
        if(!Number.isFinite(on)||on<0||!Number.isFinite(dur)||dur<=0)return;
        var freq=Number(note.freq),trill=Number(note.trill);
        list.push({on:start+on,dur:dur,freq:Number.isFinite(freq)?freq:2500,trill:Number.isFinite(trill)?trill:0});end=Math.max(end,start+on+dur);
      });
      if(!list.length)return false;
      bird.song={start:start,end:end,notes:list};
      return true;
    }
    // A bird that bolts stops mid-song: later notes are dropped and the posture eases back.
    function endSong(bird){if(bird.song){bird.song.end=Math.min(bird.song.end,songClock);bird.song.notes=bird.song.notes.filter(function(note){return note.on<=songClock;});}}
    function songPose(bird){
      var song=bird.song,now=songClock;
      if(now>song.end+.45){bird.song=null;return {song:0,gape:0};}
      var open=0;
      song.notes.forEach(function(note){
        if(now<note.on||now>note.on+note.dur+.06)return;
        var amount=smooth((now-note.on)/.035)*smooth((note.on+note.dur+.06-now)/.06)*(.45+.45*clamp((note.freq-1200)/3800));
        if(note.trill)amount*=.78+.22*Math.sin(TAU*note.trill*(now-note.on));
        open=Math.max(open,amount);
      });
      return {song:smooth((now-song.start+.22)/.22)*(1-smooth((now-song.end-.05)/.4)),gape:open};
    }
    function updateSharedBird(bird, time) {
      var autonomous = mode === 'free', t = autonomous ? bird.free.elapsed : ((time % PERIOD) + PERIOD) % PERIOD;
      var kin = bird.kin || bird.id, grouse = bird.id === 'grouse', jay = bird.id === 'blueJay', cardinal = kin === 'northernCardinal';
      var extra = own(RESIDENT_TUNING, kin) ? RESIDENT_TUNING[kin] : null, hopper = cardinal || !!(extra && extra.hop);
      var course = autonomous ? bird.free.course : bird.course;
      var x=0,z=0,lift=0,opening=0,walking=0,stride=0,bank=0,pitch=0,yaw=bird.baseYaw,behavior='Scanning';
      var effort=grouse?.86:.72,tailFan=0,landing=0,scanReady=1,groundMove=null,groundU=0,startX=0,startZ=0,freeFlight=null;
      var hop=null,cardinalFlightMove=null;
      for (var i=0;i<course.length;i++) {
        var move=course[i], previousX=i?course[i-1].x:0,previousZ=i?course[i-1].z:0;
        var preparation=autonomous?move.start:.42;
        if(cardinal&&move.kind==='flight'&&t>=move.start-.16&&t<move.end+.52)cardinalFlightMove=move;
        if(t>=move.end){x=move.x;z=move.z;}
        if(t>move.start-preparation && t<move.end+.42) {
          var turn=smooth((t-move.start+preparation)/preparation)*smooth((move.end+.42-t)/.42);
          var heading=Math.atan2(move.x-previousX,move.z-previousZ);
          yaw += Math.atan2(Math.sin(heading-yaw),Math.cos(heading-yaw))*turn;
          var u=clamp((t-move.start)/(move.end-move.start));
          var approach=move.kind==='flight'?smooth((u-.55)/.30):0;
          if(move.kind==='flight') {
            if(cardinal)cardinalFlightMove=move;
            effort=(grouse?.91:.84)-(grouse?.12:.24)*smooth(u/.42)+.12*approach;
            tailFan=(grouse?.20:.10)+(grouse?.52:.29)*approach;
            // Extend the feet before contact while the wings still flare.
            // Keep the feet planted until the independent wing fold finishes.
            landing=smooth((u-.65)/.23)*(1-smooth((t-move.end-.12)/.20));
            // Keep the sightline quiet through contact and wing closure, then
            // resume scanning before this existing settling interval ends.
            var approachHold=smooth((u-.55)/.25);
            scanReady=1-approachHold*(1-smooth((t-move.end-.12)/.30));
          }
          if(t>=move.start && t<=move.end) {
            var progress=smooth(u);x=previousX+(move.x-previousX)*progress;z=previousZ+(move.z-previousZ)*progress;
            if(move.kind==='flight') {
              // A quick, rounded climb leads into a longer approach. Unlike a
              // sine arc, both the lift and its acceleration join the floor.
              var crest=grouse?.40:.43,arc=smooth(u/crest)*smooth((1-u)/(1-crest));
              var climb=1-smooth(u/.45);
              lift=arc*(extra?extra.lift:grouse?.48:cardinal?.46:.68);z+=arc*(grouse?.035:.055);
              bank=-(grouse?.095:.14)*Math.sin(TAU*u)*arc;
              pitch=arc*(-.13*climb+.055*(1-climb)-.18*approach);
              behavior=u<.18?'Taking flight':u>.78?'Alighting':grouse?'Short woodland flight':'Flying across the clearing';
            } else if(hopper) {
              hop=sampleCardinalHop(bird,move,u,previousX,previousZ);
              x=hop.x;z=hop.z;lift=hop.lift;walking=hop.gait;
              scanReady=1-smooth(u/.10)*smooth((1-u)/.10);
              behavior=hop.swing>=0?'Hopping and searching':'Checking the ground';
            } else {
              walking=smooth(u/.12)*smooth((1-u)/.12);stride=autonomous?Math.PI*move.steps*u:TAU*3*u;
              groundMove=move;groundU=u;startX=previousX;startZ=previousZ;
              behavior='Walking and searching';
            }
          }
          if(move.kind==='flight') opening=smooth((t-move.start+.08)/.24)*smooth((move.end+.12-t)/.26);
        }
        if(autonomous && t>=move.end) yaw=Math.atan2(move.x-previousX,move.z-previousZ);
      }
      if(autonomous&&course.length&&course[0].kind==='flight') {
        if(cardinal)cardinalFlightMove=course[0];
        freeFlight=sampleFreeFlight(bird,course[0],t);
        x=freeFlight.x;z=freeFlight.z;lift=freeFlight.lift;yaw=freeFlight.yaw;
        opening=freeFlight.opening;pitch=freeFlight.pitch;bank=freeFlight.bank;
        effort=freeFlight.effort;tailFan=freeFlight.tailFan;landing=freeFlight.landing;
        scanReady=freeFlight.scanReady;
        behavior=freeFlight.airborne?(freeFlight.u<.18?'Taking flight':freeFlight.u>.78?'Alighting':grouse?'Short woodland flight':'Flying across the clearing'):'Scanning';
      }
      var pivot=autonomous&&course.length&&course[0].turnSteps&&t<course[0].turnDuration?course[0]:null;
      if(pivot) {
        // Reorient with short alternating steps. The supporting ankle and
        // toes retain their world contact instead of skating with the torso.
        yaw=bird.baseYaw+pivot.turnAngle*smooth(t/pivot.turnDuration);
        walking=smooth(t/.10)*smooth((pivot.turnDuration-t)/.10);
        stride=Math.PI*pivot.turnSteps*t/pivot.turnDuration;
        behavior='Turning to move';
        // A hopper's turn is a few small hops: the body lifts and the feet go with it.
        if(hopper)lift=Math.pow(Math.sin(Math.PI*((t/pivot.turnDuration*pivot.turnSteps/2)%1)),2)*bird.model.profile.stepLift*.65;
      } else if(autonomous&&course.length&&t<course[0].start&&course[0].turnSteps)yaw=bird.free.heading;
      var forage=autonomous ? (bird.free.kind==='forage'?(bird.free.food?Math.max(pulse(t,.55,.7),pulse(t,1.5,.65),pulse(t,2.5,.7),pulse(t,3.45,.65),pulse(t,4.5,.7)):Math.max(pulse(t,.65,.8),pulse(t,1.85,.75))):0) :
        Math.max(pulse(t,extra?extra.forage[0]:grouse?10.1:jay?10.4:8.1,.86),pulse(t,extra?extra.forage[1]:grouse?12.2:jay?11.8:9.5,.72),pulse(t,38.2,.9),pulse(t,40.2,.8));
      var peck=(hop?0:1)*(1-walking)*(1-opening)*forage;
      var pose=bird.pose;
      pose.flight=opening;pose.phase=autonomous?TAU*((extra?extra.beat:grouse?8.5:jay?5.8:cardinal?6.4:6.8)*freeTime+bird.free.beatOffset+(freeFlight?freeFlight.beat:0)):TAU*(extra?extra.beat:grouse?8.5:jay?5.8:cardinal?6.4:6.8)*t;pose.effort=effort;pose.bank=bank;
      pose.lookYaw=scanReady*(1-opening)*(1-peck)*(1-walking)*residentGaze(bird,scanYaw(autonomous?freeTime%PERIOD:t));
      pose.lookPitch=-pitch*.82;pose.peck=peck;pose.stride=stride;pose.walking=walking;
      pose.tailSpread=opening*tailFan;pose.landing=landing;
      if(autonomous&&bird.free.bathFrom>=0){
        // Standing in the shallows: landing 1 keeps the feet down while the wings flutter.
        var bath=bathPose(bird.free);
        if(bath.flutter>0){pose.flight=Math.max(pose.flight,bath.flutter*.5);pose.landing=1;pose.effort=Math.max(pose.effort,.55*bath.flutter);pose.tailSpread=Math.max(pose.tailSpread,.5*bath.flutter);}
        pose.peck=Math.max(pose.peck,bath.dip);
      }
      var wormed=autonomous&&bird.free.wormPhase&&inBout(bird.free)?wormPose(bird.free):null;
      if(wormed&&wormed.hold){pose.lookYaw*=1-wormed.hold;pose.lookPitch+=wormed.pitch;if(wormed.peck>=0)pose.peck=wormed.peck;}
      var scratched=autonomous&&bird.free.scratchPhase==='scratch'&&inBout(bird.free)?scratchPose(bird):null;
      if(scratched&&scratched.hold){
        pose.lookYaw*=0;pose.peck=scratched.peck;pose.tailSpread=Math.max(pose.tailSpread,.35*scratched.kick);
        x+=Math.sin(yaw)*scratched.fwd;z+=Math.cos(yaw)*scratched.fwd;lift+=scratched.lift;pitch+=.12*scratched.kick;
      }
      // The shared cardinal rig coordinates the chest, stable head, tail and
      // paired feet inside the existing route without altering its timing.
      if(hopper)pose.hopPhase=hop?hop.phase:-1;
      if(cardinal) {
        // Wings prepare before departure, but the toes still support the
        // bird. Separate that opening from actual airborne leg gathering.
        // These analytic loads compress the rig over fixed soles, leaving
        // the seeded route, takeoff time and continuous wingbeat untouched.
        pose.launchLoad=cardinalFlightMove?pulse(t,cardinalFlightMove.start-.16,.30):0;
        pose.landingLoad=cardinalFlightMove?pulse(t,cardinalFlightMove.end,.32):0;
        pose.flightTuck=cardinalFlightMove?smooth((t-cardinalFlightMove.start)/.20)*(1-landing)*smooth((cardinalFlightMove.end-t)/.12):0;
        pose.landingReach=cardinalFlightMove?pulse(t,cardinalFlightMove.start+(cardinalFlightMove.end-cardinalFlightMove.start)*.64,
          (cardinalFlightMove.end-cardinalFlightMove.start)*.36):0;
        // A brief settling hold lets the crest and tail relax after the wings
        // close. Both ends have zero velocity/acceleration, within the existing
        // action's recovery time, with the toes and route left untouched.
        var afterContact=cardinalFlightMove?t-cardinalFlightMove.end:-1;
        pose.landingSettle=smooth(afterContact/.10)*(1-smooth((afterContact-.10)/.42));
        // Once the feet take the load, release the last active stroke into
        // a quiet fold. Retain the running phase so the next flight never
        // restarts a beat; the quintic envelope also preserves both joins.
        pose.effort*=1-smooth(afterContact/.08);
      }
      var grooming=autonomous?preenAmount(bird.free):0;
      if(autonomous&&(bird.free.kind==='freeze'||bird.free.kind==='mob')) {
        var still=smooth(t/.25);
        pose.lookYaw*=1-still;pose.lookPitch+=(-.24-pose.lookPitch)*still;
      }
      pose.preen=grooming;pose.preenSide=autonomous?bird.free.preenSide:1;
      var singing=0;
      if(bird.song) {
        var sung=songPose(bird);pose.song=sung.song;pose.gape=grouse?0:sung.gape;pose.drum=grouse?sung.gape:0;
        if(grouse)pose.tailSpread=Math.max(pose.tailSpread,sung.song*.8);
        singing=opening>0||walking>0||peck>0||landing>0||grooming>0?0:sung.song;
      }
      if(cardinal&&autonomous) {
        var attention=cardinalAttention(bird,freeTime);
        // Let the gaze settle before a hop, takeoff or bill stroke. Observer
        // vigilance retains its established bearing as this quiet scan fades.
        var quietLook=scanReady*(1-opening)*(1-peck)*(1-walking)*(1-grooming)*(1-smooth(bird.free.alertness/.30));
        if(hop)quietLook*=1-smooth(hop.phase/.18)*(1-smooth((hop.phase-.65)/.35));
        if(cardinalFlightMove)quietLook*=1-smooth((t-cardinalFlightMove.start+.16)/.16)+smooth((t-cardinalFlightMove.end)/.38);
        if(quietLook>0) {
          pose.lookYaw+=quietLook*(1-smooth(bird.free.alertness/.6)*.88)*(attention.yaw-scanYaw(freeTime%PERIOD));
          pose.lookPitch+=quietLook*attention.pitch;
        }
      }
      // Short separated bill strokes leave quiet holds between feather checks.
      // The action envelope returns the neck before another step or takeoff.
      pose.preenStroke=grooming?pulse((t-.72)% .76,0,.44):0;
      pose.footTargets=groundMove||pivot||hop?bird.footTargets:null;
      if(scratched&&scratched.hold&&!groundMove&&!pivot&&!hop) {
        // Both feet together: carried through the little hop, then raked back.
        pose.footTargets=bird.footTargets;
        for(var scratchFoot=0;scratchFoot<2;scratchFoot++) {
          var scratchTarget=bird.footTargets[scratchFoot],scratchRest=bird.footRest[scratchFoot];
          scratchTarget.x=scratchRest[0];scratchTarget.z=scratchRest[2]-.034*scratched.kick;
          scratchTarget.y=scratchRest[1]-scratched.lift*.6;scratchTarget.yaw=0;scratchTarget.swing=scratched.swing;
        }
      }
      if(hop) {
        var hopCos=Math.cos(yaw),hopSin=Math.sin(yaw);
        for(var hopFoot=0;hopFoot<2;hopFoot++) {
          var hopTarget=bird.footTargets[hopFoot],hopRest=bird.footRest[hopFoot];
          var hopX=bird.originX+x+hopCos*hopRest[0]+hopSin*hopRest[2];
          var hopZ=bird.originZ+z-hopSin*hopRest[0]+hopCos*hopRest[2];
          hopTarget.x=hopRest[0];hopTarget.z=hopRest[2];hopTarget.yaw=0;hopTarget.swing=hop.swing;
          // The torso compresses over planted soles, then both feet travel
          // with the root and tuck together during the airborne interval.
          hopTarget.y=hopRest[1]+height(hopX,hopZ)-height(bird.originX+x,bird.originZ+z)+hop.crouch+hop.tuck;
        }
      }
      if(pivot) {
        var turnU=clamp(t/pivot.turnDuration),turnCos=Math.cos(yaw),turnSin=Math.sin(yaw),ankleZ=bird.model.profile.ankleZ;
        for(var pivotFoot=0;pivotFoot<2;pivotFoot++) {
          var pivotTarget=bird.footTargets[pivotFoot],pivotRest=bird.footRest[pivotFoot],footTurn=0,pivotLift=0;
          pivotTarget.swing=-1;
          // Walkers alternate feet; hoppers turn in small two-footed hops, so both
          // feet lift and land together (paired prints in snow).
          var pivotCount=hopper?pivot.turnSteps/2:pivot.turnSteps;
          for(var pivotStep=hopper?0:pivotFoot;pivotStep<pivotCount;pivotStep+=hopper?1:2) {
            var pivotStart=pivotStep/pivotCount,pivotEnd=(pivotStep+1)/pivotCount;
            var turnLanding=hopper?(pivotStep>=pivotCount-1?1:smooth((pivotStep+1)/pivotCount)):pivotStep>=pivot.turnSteps-2?1:smooth((pivotStep+1.5)/pivot.turnSteps);
            if(turnU<pivotStart)break;
            if(turnU>=pivotEnd){footTurn=turnLanding;continue;}
            var pivotSwing=(turnU-pivotStart)*pivotCount;
            footTurn+=(turnLanding-footTurn)*smooth(pivotSwing);pivotTarget.swing=pivotSwing;
            pivotLift=hopper?0:Math.pow(Math.sin(Math.PI*pivotSwing),2)*bird.model.profile.stepLift*.65;break;
          }
          var soleYaw=bird.baseYaw+pivot.turnAngle*footTurn,soleCos=Math.cos(soleYaw),soleSin=Math.sin(soleYaw);
          var ankleX=soleCos*pivotRest[0]+soleSin*(pivotRest[2]+ankleZ);
          var ankleForward=-soleSin*pivotRest[0]+soleCos*(pivotRest[2]+ankleZ);
          pivotTarget.x=turnCos*ankleX-turnSin*ankleForward;
          pivotTarget.z=turnSin*ankleX+turnCos*ankleForward-ankleZ;
          pivotTarget.y=pivotRest[1]+height(bird.originX+ankleX-soleSin*ankleZ,bird.originZ+ankleForward-soleCos*ankleZ)-height(bird.originX,bird.originZ)+pivotLift;
          pivotTarget.yaw=soleYaw-yaw;
        }
      }
      if(groundMove) {
        // Course footholds keep the support sole still while the body moves.
        // Supply the targets before shared anatomy articulates the lifted toes
        // and keeps each upper leg attached beneath the advancing body.
        var steps=autonomous?groundMove.steps:6,cosYaw=Math.cos(yaw),sinYaw=Math.sin(yaw);
        for(var footIndex=0;footIndex<2;footIndex++) {
          var target=bird.footTargets[footIndex],rest=bird.footRest[footIndex],footProgress=0,footLift=0;
          target.swing=-1;target.yaw=0;
          for(var step=footIndex;step<steps;step+=2) {
            var stepStart=step/steps,stepEnd=(step+1)/steps;
            var footLanding=step>=steps-2?1:smooth((step+1.5)/steps);
            if(groundU<stepStart)break;
            if(groundU>=stepEnd){footProgress=footLanding;continue;}
            var swing=(groundU-stepStart)*steps;
            footProgress+=(footLanding-footProgress)*smooth(swing);
            target.swing=swing;
            footLift=Math.pow(Math.sin(Math.PI*swing),2)*(grouse?.016:jay?.012:.011);break;
          }
          var dx=startX+(groundMove.x-startX)*footProgress-x,dz=startZ+(groundMove.z-startZ)*footProgress-z;
          target.x=rest[0]+cosYaw*dx-sinYaw*dz;
          target.z=rest[2]+sinYaw*dx+cosYaw*dz;
          var worldX=bird.originX+x+cosYaw*target.x+sinYaw*target.z;
          var worldZ=bird.originZ+z-sinYaw*target.x+cosYaw*target.z;
          target.y=rest[1]+height(worldX,worldZ)-height(bird.originX+x,bird.originZ+z)+footLift;
        }
      }
      // Restore the factory output before its pose cache runs. Terrain/stance
      // offsets must not accumulate when an identical time is sampled twice.
      for(var restoreIndex=0;restoreIndex<2;restoreIndex++) {
        var restored=bird.model.feet[restoreIndex],saved=bird.footModel[restoreIndex];
        restored.position.set(saved[0],saved[1],saved[2]);restored.rotation.set(saved[3],saved[4],saved[5]);
      }
      if(bird.puffShown)setPlumage(bird,0);
      if(bird.headRoll){bird.model.head.rotation.z-=bird.headRoll;bird.headRoll=0;}
      bird.model.update(pose);
      if(wormed&&wormed.roll){bird.model.head.rotation.z+=wormed.roll;bird.headRoll=wormed.roll;}
      if(bird.cacheItem){var hold=bird.free;bird.cacheItem.visible=autonomous&&(!!hold.hoard&&!(hold.caching&&hold.elapsed>hold.duration*.55)||!!hold.retrieving&&hold.elapsed>hold.duration*.3&&hold.elapsed<hold.duration*.9);}
      var shownPuff=bird.puff||0;if(autonomous&&bird.free.shakeFrom>=0)shownPuff=Math.max(shownPuff,shakeAmount(bird.free)*.9);
      bird.puffShown=!!(bird.body&&shownPuff);
      if(bird.puffShown)setPlumage(bird,shownPuff);
      for(var saveIndex=0;saveIndex<2;saveIndex++) {
        var modelFoot=bird.model.feet[saveIndex],modelState=bird.footModel[saveIndex];
        modelState[0]=modelFoot.position.x;modelState[1]=modelFoot.position.y;modelState[2]=modelFoot.position.z;
        modelState[3]=modelFoot.rotation.x;modelState[4]=modelFoot.rotation.y;modelState[5]=modelFoot.rotation.z;
      }
      var perchLift=autonomous?courseLift(bird,t):0,sink=autonomous?roostSink(bird,t)+dustSink(bird.free)+bathSink(bird.free):0;
      if(autonomous&&bird.free.shakeFrom>=0&&!bird.free.course.length)bank+=shakeAmount(bird.free)*.28*Math.sin(TAU*8*(freeTime-bird.free.shakeFrom));
      if(wormed&&wormed.lean)pitch+=wormed.lean;
      if(autonomous&&bird.free.dustFrom>=0){var shuffle=dustBurst(bird.free),wiggle=(freeTime-bird.free.dustFrom-.6)%1.7;bank+=shuffle*.16*Math.sin(TAU*3*wiggle);pitch+=shuffle*.06;}
      bird.root.position.set(bird.originX+x,height(bird.originX+x,bird.originZ+z)+lift+perchLift-sink,bird.originZ+z);
      if(sink||bird.roostHidden){bird.roostHidden=sink>ROOST_DEPTH*.92;bird.root.visible=!absent(bird)&&!bird.roostHidden;}
      bird.root.rotation.set(pitch,yaw,bank,'YXZ');bird.altitude=(hopper?Math.max(0,lift):lift)+perchLift;
      // A limb is level under the feet; only the ground follows the terrain.
      if(!groundMove&&!pivot&&!hop&&perchLift<.01) {
        for(var restingIndex=0;restingIndex<2;restingIndex++) {
          var restingFoot=bird.model.feet[restingIndex];
          var restingX=bird.originX+x+Math.cos(yaw)*restingFoot.position.x+Math.sin(yaw)*restingFoot.position.z;
          var restingZ=bird.originZ+z-Math.sin(yaw)*restingFoot.position.x+Math.cos(yaw)*restingFoot.position.z;
          restingFoot.position.y+=(height(restingX,restingZ)-height(bird.originX+x,bird.originZ+z))*(cardinal?1-pose.flightTuck:1-opening+opening*landing);
        }
      }
      bird.behavior=grooming>.02?'Preening shoulder feathers':peck>.08?'Foraging':opening>.05 && lift===0?'Settling wings':singing>.3?(grouse?(autonomous&&bird.perch&&bird.perch===drum.log?'Drumming on its favourite log':'Drumming'):'Calling'):behavior;
    }
    var moves = [
      { start: 2.7, end: 3.35, x: .10, z: -.09, kind: 'ground' },
      { start: 4.2, end: 4.8, x: .18, z: -.16, kind: 'ground' },
      { start: 13.7, end: 14.9, x: .44, z: .08, kind: 'flight' },
      { start: 22.1, end: 22.7, x: .32, z: .14, kind: 'ground' },
      { start: 24.2, end: 24.8, x: .21, z: .12, kind: 'ground' },
      { start: 32.0, end: 33.15, x: 0, z: 0, kind: 'flight' }
    ];
    // Deliberate looks with quiet visual holds. The final hold matches the first
    // across the 44-second seam; quintic shifts keep gaze acceleration bounded.
    var scanShifts = [
      [1.1, 1.34, -.34], [3.9, 4.12, .19], [5.5, 5.78, .42], [8.2, 8.40, -.21],
      [10.3, 10.61, .12], [12.1, 12.32, -.30], [17.2, 17.49, .35], [19.7, 19.92, -.14],
      [21.0, 21.24, .03], [23.7, 23.94, .32], [26.0, 26.26, -.28], [28.0, 28.21, .19],
      [30.1, 30.37, -.38], [35.1, 35.4, .23], [38.0, 38.26, -.24], [40.7, 40.99, .08]
    ];
    function scanYaw(t) {
      var angle = .08;
      for (var i = 0; i < scanShifts.length; i++) {
        var shift = scanShifts[i];
        if (t < shift[0]) break;
        if (t < shift[1]) return angle + (shift[2] - angle) * smooth((t - shift[0]) / (shift[1] - shift[0]));
        angle = shift[2];
      }
      return angle;
    }
    function attentionHash(seed,index,channel) {
      var value=(seed^Math.imul(index+1,374761393)^Math.imul(channel+1,668265263))>>>0;
      value=Math.imul(value^(value>>>13),1274126177);
      return ((value^(value>>>16))>>>0)/4294967296;
    }
    function attentionPitch(seed,index) {
      var kind=attentionHash(seed,index,2),amount=attentionHash(seed,index,3);
      return kind<.36?.08+amount*.08:kind>.76?-.055-amount*.055:(amount-.5)*.045;
    }
    function cardinalAttention(bird,time) {
      var out=bird.free.attention,slot=Math.floor(time/4.6);
      if(out.slot!==slot) {
        out.slot=slot;
        out.fromYaw=slot?(.88*attentionHash(out.seed,slot-1,1)-.44):.08;
        out.fromPitch=slot?attentionPitch(out.seed,slot-1):0;
        out.toYaw=.88*attentionHash(out.seed,slot,1)-.44;
        out.toPitch=attentionPitch(out.seed,slot);
        out.start=slot*4.6+.75+1.45*attentionHash(out.seed,slot,4);
        out.duration=.30+.18*attentionHash(out.seed,slot,5);
      }
      // A separate hash channel leaves action selection and routes unchanged.
      // Most of each interval is a visual hold; shifts join it at zero speed
      // and acceleration, with no repeated 44-second observation timeline.
      var shift=smooth((time-out.start)/out.duration);
      out.yaw=out.fromYaw+(out.toYaw-out.fromYaw)*shift;
      out.pitch=out.fromPitch+(out.toPitch-out.fromPitch)*shift;
      return out;
    }
    // The action rig supplies smooth, anatomically bounded movements. This
    // separate controller chooses their timing and destinations from the current
    // scene, rather than looping a course or drawing random positions per frame.
    var residents = birds.concat(sharedBirds);
    residents.forEach(function(bird,index) {
      bird.guided = {x:bird.originX,z:bird.originZ,yaw:bird.baseYaw};
      bird.free = {seed:0,elapsed:0,duration:0,kind:'rest',course:[],cooldown:0,
        actionCount:0,alarmed:false,heading:0,index:index,alertness:0,watchYaw:0,
        observerX:0,observerZ:0,hasObserver:false,escapeArmed:true,quietTime:0,beatOffset:0,flightSample:{},
        preenAfter:0,preenSide:1,preenExit:-1,preenExitWeight:0,freezeAfter:0,alarm:null,hoard:false,caching:false,retrieve:false,retrieving:false,drums:0,drumTrip:false,drumStart:-1,wary:false,slipping:false,sneaking:false,sneak:0,
        flushAt:-1,flushGen:0,followAt:-1,followX:0,followZ:0,flocking:false,flushX:0,flushZ:0,startledAt:-1,perchSeed:0,perchUntil:0,roostSeed:0,roost:null,roostAfter:0,dustSeed:0,dustAfter:0,dustFrom:-1,dustTo:-1,bathSeed:0,bathAfter:0,bathFrom:-1,bathTo:-1,bathTrip:false,afterBath:false,bathX:0,bathZ:0,shakeAt:-1,shakeFrom:-1,huntSeed:0,huntAfter:0,hunt:0,huntPhase:'',huntPerch:null,wormSeed:0,wormAfter:0,worm:0,wormPhase:'',wormEnd:0,wormFrom:-1,wormPull:0,wormSide:1,wormHole:null};
      bird.perch=null;bird.perchOffset=0;
      if((bird.kin||bird.id)==='northernCardinal')bird.free.attention={seed:0,slot:-1,yaw:.08,pitch:0};
    });
    // Feeding study (opt-in). Relative preferences over this clearing's foods,
    // simplified from Cornell Lab diet accounts. With no study, nothing below
    // runs and no seeded draw changes.
    var DIETS={
      robin:{worm:.55,berry:.35,insect:.10},chickadee:{seed:.55,insect:.45},mourningDove:{seed:1},
      grouse:{berry:.45,acorn:.35,insect:.20},blueJay:{acorn:.60,seed:.30,insect:.10},
      northernCardinal:{seed:.75,berry:.20,insect:.05},darkEyedJunco:{seed:.85,insect:.15},
      tuftedTitmouse:{seed:.50,insect:.40,acorn:.10},easternTowhee:{insect:.55,seed:.35,berry:.10},
      americanGoldfinch:{seed:1},easternBluebird:{insect:.60,berry:.40},whiteThroatedSparrow:{seed:.60,insect:.25,berry:.15},
      chippingSparrow:{seed:.70,insect:.30},americanTreeSparrow:{seed:.90,berry:.10},
      hermitThrush:{insect:.70,berry:.30},purpleFinch:{seed:.70,berry:.20,insect:.10}
    };
    // Blue jays displace smaller birds; the grouse is too large to be moved off.
    function displacedByJay(bird){return bird.id!=='blueJay'&&bird.id!=='grouse';}
    var feeding=null,wet=false,predator=null,perchedHawk=null,hawkAt=null,songPerches=[],flushes=[];
    // The latest alarm a resident raised, for other animals that listen in.
    var alarmCount=0,latestAlarm=null;
    function raiseAlarm(x,z){alarmCount++;latestAlarm={id:alarmCount,x:x,z:z,at:freeTime};}
    // Winter mixed flock: the chickadee leads it slowly round the clearing and the
    // titmouse, junco, tree sparrow and goldfinch follow its flights. Own seeded
    // stream; off outside winter and during the feeding study.
    var FLOCK_LEADER='chickadee',FLOCK_FOLLOWERS=['tuftedTitmouse','darkEyedJunco','americanTreeSparrow','americanGoldfinch'],flock={seed:1,x:0,z:0,shiftAt:0};
    function flockRandom(){flock.seed=(Math.imul(flock.seed,1664525)+1013904223)>>>0;return flock.seed/4294967296;}
    function flockActive(){return mode==='free'&&seasonName==='winter'&&!feeding;}
    function flockLeader(){for(var i=0;i<residents.length;i++)if(residents[i].id===FLOCK_LEADER&&!absent(residents[i]))return residents[i];return null;}
    function flockMember(bird){return bird.id===FLOCK_LEADER||FLOCK_FOLLOWERS.indexOf(bird.id)>=0;}
    // Where a calm flock member heads: the leader toward its roaming waypoint, a
    // follower back toward the leader once it has drifted away. Null: no pull.
    function flockPull(bird){
      if(!flockActive()||!flockMember(bird))return null;
      var leader=flockLeader();if(!leader)return null;
      var tx=bird===leader?flock.x:leader.originX,tz=bird===leader?flock.z:leader.originZ;
      return Math.hypot(tx-bird.originX,tz-bird.originZ)>(bird===leader?1:2.4)?Math.atan2(tx-bird.originX,tz-bird.originZ):null;
    }
    function flockDeparts(bird,dx,dz){
      if(!flockActive()||bird!==flockLeader())return;
      residents.forEach(function(other){
        var state=other.free;
        if(FLOCK_FOLLOWERS.indexOf(other.id)<0||absent(other)||state.followAt>=0||state.cooldown>0)return;
        if(Math.hypot(other.originX-bird.originX,other.originZ-bird.originZ)>7)return;
        state.followAt=freeTime+.6+flockRandom()*2.4;state.followX=bird.originX+dx;state.followZ=bird.originZ+dz;
      });
    }
    function followFlock(bird,state,observer){
      for(var attempt=0;attempt<10;attempt++){
        var a=flockRandom()*TAU,r=.8+flockRandom()*1.4,x=state.followX+Math.sin(a)*r,z=state.followZ+Math.cos(a)*r,dx=x-bird.originX,dz=z-bird.originZ,travel=Math.hypot(dx,dz);
        if(travel<.5)return false;
        if(travel>6.5||!isSafeRoute(bird,x,z,true,0,observer?observer.position:null,false,null))continue;
        state.course.length=0;state.elapsed=0;state.actionCount++;state.kind='flight';state.alarmed=false;state.flocking=true;
        commitMove(bird,state,dx,dz,'flight',false,observer);return true;
      }
      return false;
    }
    // Snow roost: in winter a ruffed grouse flies straight into soft snow and
    // roosts under it, out of the cold, leaving a hole. It bursts out later, or
    // at once when someone walks up. Own seeded stream; other seasons unchanged.
    var ROOST_DEPTH=.55,roostHole=null,roostHoleUntil=-1;
    function roostRandom(state){state.roostSeed=(Math.imul(state.roostSeed,1664525)+1013904223)>>>0;return state.roostSeed/4294967296;}
    function roostReady(bird){return bird.id==='grouse'&&mode==='free'&&seasonName==='winter'&&!feeding&&sharedBirds.indexOf(bird)>=0;}
    function roostFlight(bird,state,observer,near,far){
      for(var attempt=0;attempt<8;attempt++){
        var a=roostRandom(state)*TAU,r=near+roostRandom(state)*(far-near),dx=Math.sin(a)*r,dz=Math.cos(a)*r;
        if(!isSafeRoute(bird,bird.originX+dx,bird.originZ+dz,true,0,observer?observer.position:null,false,null))continue;
        state.kind='flight';state.alarmed=false;commitMove(bird,state,dx,dz,'flight',false,observer);return true;
      }
      return false;
    }
    function startRoost(bird,state,observer){
      if(!roostFlight(bird,state,observer,1.2,2.8))return false;
      state.roost={phase:'dive'};return true;
    }
    function showRoostHole(bird,until){
      if(!roostHole){
        roostHole=new THREE.Mesh(keep(new THREE.CircleGeometry(.13,20)),keep(new THREE.MeshBasicMaterial({color:0x5d6f86,transparent:true,opacity:.75,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})));
        roostHole.name='grouse-snow-roost';roostHole.rotation.x=-Math.PI/2;roostHole.scale.set(1,.78,1);roostHole.renderOrder=1;root.add(roostHole);
      }
      roostHole.position.set(bird.originX,height(bird.originX,bird.originZ)+.004,bird.originZ);roostHole.rotation.z=bird.baseYaw;
      roostHoleUntil=until;roostHole.visible=true;
    }
    // Called at each new decision while a roost is under way.
    function continueRoost(bird,state,observer,escape){
      var roost=state.roost;
      if(roost.phase==='burst'){state.roost=null;state.roostAfter=freeTime+70+roostRandom(state)*60;return false;}
      if(roost.phase==='dive'&&!escape&&roostReady(bird)){
        roost.phase='under';state.kind='roost';state.alarmed=false;state.duration=40+roostRandom(state)*50;
        showRoostHole(bird,Infinity);return true;
      }
      roost.phase='burst';roostHoleUntil=freeTime+45;
      // An escape picks its own way out, away from whoever came too close.
      if(escape)return false;
      if(roostFlight(bird,state,observer,1.6,3.2))return true;
      roost.phase='under';state.kind='roost';state.duration=5;return true;
    }
    function roostSink(bird,t){
      var roost=bird.free.roost,move=bird.free.course[0],flight=move&&move.kind==='flight';
      if(!roost)return 0;
      if(roost.phase==='under')return ROOST_DEPTH;
      if(roost.phase==='dive')return flight?ROOST_DEPTH*smooth((t-move.end+.1)/.4):ROOST_DEPTH;
      return flight?ROOST_DEPTH*(1-smooth(t/Math.max(.2,move.start))):0;
    }
    // Summer dust bath: on dry days a resting ruffed grouse settles belly-down in
    // bare soil, fluffs up and works dust through its feathers with wing and body
    // shuffles, leaving a shallow dust bowl. Own seeded stream; free roam only.
    var DUST_DEPTH=.045,DUST_COUNT=64,dustBowl=null,dustBowlUntil=-1,dustBowlFrom=0,dustFx=null;
    function dustRandom(state){state.dustSeed=(Math.imul(state.dustSeed,1664525)+1013904223)>>>0;return state.dustSeed/4294967296;}
    function dustReady(bird){return bird.id==='grouse'&&mode==='free'&&seasonName==='summer'&&!wet&&!feeding&&sharedBirds.indexOf(bird)>=0;}
    function startDust(bird,state){
      state.kind='rest';state.alarmed=false;state.duration=9+dustRandom(state)*5;
      state.dustFrom=freeTime;state.dustTo=freeTime+state.duration;state.dustAfter=state.dustTo+60+dustRandom(state)*60;
      if(!dustBowl){
        // A dusty centre inside a fainter rim, so the bowl has a soft edge.
        var dustLayer=function(geometry,opacity){return new THREE.MeshBasicMaterial({color:color('#9a8262'),transparent:true,opacity:opacity,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});};
        dustBowl=new THREE.Mesh(keep(new THREE.CircleGeometry(.085,20)),keep(dustLayer(null,.5)));
        dustBowl.add(new THREE.Mesh(keep(new THREE.RingGeometry(.085,.14,20)),keep(dustLayer(null,.22))));
        dustBowl.name='grouse-dust-bowl';dustBowl.rotation.x=-Math.PI/2;dustBowl.renderOrder=1;root.add(dustBowl);
      }
      // Attached only while in use, so a mode change leaves the rig as it was.
      if(dustBowl.parent!==root)root.add(dustBowl);
      dustBowl.position.set(bird.originX,height(bird.originX,bird.originZ)+.004,bird.originZ);dustBowl.rotation.z=bird.baseYaw;
      dustBowlUntil=state.dustTo+90;dustBowlFrom=freeTime;
    }
    // Shuffling bursts: about 0.9 s of wing-and-body work every 1.7 s, held while alert.
    function dustBurst(state){
      var into=freeTime-state.dustFrom,phase=(into-.6)%1.7;
      if(state.dustFrom<0||into<.6||freeTime>state.dustTo-.8||state.alertness>.3||phase>.9)return 0;
      return Math.sin(Math.PI*phase/.9);
    }
    function dustSink(state){
      if(state.dustFrom<0||freeTime>state.dustTo)return 0;
      return DUST_DEPTH*smooth((freeTime-state.dustFrom)/.6)*(1-smooth((freeTime-state.dustTo+.5)/.5));
    }
    // Small point clouds kicked up in bursts (dust, splashed water), each on its own stream.
    var sprays=[],scratchAt=new THREE.Vector3();
    // A white dot with a soft edge (dust, snow) or a crisp one (water drops).
    var dots={};
    function dotTexture(soft){
      var key=soft?'soft':'crisp';if(dots[key])return dots[key];
      var n=32,pixels=new Uint8Array(n*n*4);
      for(var py=0;py<n;py++)for(var px=0;px<n;px++){
        var d=Math.hypot(px-15.5,py-15.5)/15.5,q=(py*n+px)*4;pixels[q]=pixels[q+1]=pixels[q+2]=255;
        pixels[q+3]=Math.round(255*(1-smooth(soft?d:(d-.7)/.28)));
      }
      var texture=keep(new THREE.DataTexture(pixels,n,n,THREE.RGBAFormat));
      texture.magFilter=texture.minFilter=THREE.LinearFilter;texture.needsUpdate=true;
      return dots[key]=texture;
    }
    function makeSpray(name,hex,size,opacity,soft){
      var geometry=keep(new THREE.BufferGeometry());geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(DUST_COUNT*3),3));
      var points=new THREE.Points(geometry,keep(new THREE.PointsMaterial({color:color(hex),map:dotTexture(soft),size:size,transparent:true,opacity:opacity,depthWrite:false})));
      points.name=name;points.frustumCulled=false;root.add(points);
      var fx={points:points,array:geometry.attributes.position.array,velocity:new Float32Array(DUST_COUNT*3),life:new Float32Array(DUST_COUNT),next:0,seed:1,burst:-1};
      sprays.push(fx);return fx;
    }
    // Dead leaves that tumble, land and lie a moment: small cupped, pointed blades.
    var LEAF_TONES=['#3b2a1d','#5c4027','#5b3523','#635845','#66502a'].map(color),leafMatrix=new THREE.Matrix4(),leafTurn=new THREE.Quaternion(),leafEuler=new THREE.Euler(),leafAt=new THREE.Vector3(),leafScale=new THREE.Vector3();
    function makeLeaves(name){
      var geometry=keep(new THREE.BufferGeometry()),spots=[],faces=[],halves=[0,.2,.27,.18,0];
      for(var row=0;row<5;row++)for(var side=-1;side<2;side++){
        var along=row/4-.5;spots.push(side*halves[row],Math.abs(side)*halves[row]*.35+.12*along*along*4,along);
        if(row<4&&side<1){var c=row*3+side+1;faces.push(c,c+3,c+1,c+1,c+3,c+4);}
      }
      geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(spots),3));geometry.setIndex(faces);geometry.computeVertexNormals();
      var mesh=new THREE.InstancedMesh(geometry,keep(new THREE.MeshStandardMaterial({roughness:.95,side:THREE.DoubleSide})),DUST_COUNT);
      mesh.name=name;mesh.frustumCulled=false;root.add(mesh);if(typeof mesh.dispose==='function')keep(mesh);
      for(var k=0;k<DUST_COUNT;k++)mesh.setColorAt(k,LEAF_TONES[(k*7)%5]);
      var fx={points:mesh,array:new Float32Array(DUST_COUNT*3),velocity:new Float32Array(DUST_COUNT*3),life:new Float32Array(DUST_COUNT),landed:new Uint8Array(DUST_COUNT),spin:new Float32Array(DUST_COUNT),next:0,seed:1,burst:-1};
      sprays.push(fx);return fx;
    }
    function stepLeaves(fx,dt,gravity,drag){
      var array=fx.array,live=0;
      for(var k=0;k<DUST_COUNT;k++){
        var size=0;
        if(fx.life[k]>0){
          fx.life[k]-=dt;live++;
          if(!fx.landed[k]){
            fx.velocity[k*3+1]-=gravity*dt;fx.spin[k]+=dt*(7+k%5);
            for(var axis=0;axis<3;axis++){fx.velocity[k*3+axis]*=Math.exp(-drag*dt);array[k*3+axis]+=fx.velocity[k*3+axis]*dt;}
            var floor=height(array[k*3],array[k*3+2])+.003;
            if(array[k*3+1]<=floor){array[k*3+1]=floor;fx.landed[k]=1;}
          }
          size=(.018+(k*5%7)*.0022)*smooth(fx.life[k]/.4);
        }
        leafEuler.set(fx.landed[k]?.1:fx.spin[k],k*2.4,fx.landed[k]?-.08:fx.spin[k]*.6);
        leafMatrix.compose(leafAt.set(array[k*3],array[k*3+1],array[k*3+2]),leafTurn.setFromEuler(leafEuler),leafScale.setScalar(size));
        fx.points.setMatrixAt(k,leafMatrix);
      }
      fx.points.instanceMatrix.needsUpdate=true;fx.points.visible=mode==='free'&&live>0;
    }
    // One burst of n particles from p: speeds up [lo,hi], outward [lo,hi], life [lo,hi].
    function emitSpray(fx,seed,p,n,ring,up,out,life,aim,spread){
      function fxRandom(){fx.seed=(Math.imul(fx.seed,1664525)+1013904223)>>>0;return fx.seed/4294967296;}
      var array=fx.array;fx.seed=seed||1;if(fx.points.parent!==root)root.add(fx.points);
      for(var k=0;k<n;k++){
        var i=fx.next,a=aim===undefined?fxRandom()*TAU:aim+(fxRandom()-.5)*spread,away=out[0]+fxRandom()*(out[1]-out[0]);fx.next=(fx.next+1)%DUST_COUNT;
        array[i*3]=p.x+Math.sin(a)*ring;array[i*3+1]=p.y+.03;array[i*3+2]=p.z+Math.cos(a)*ring;
        fx.velocity[i*3]=Math.sin(a)*away;fx.velocity[i*3+1]=up[0]+fxRandom()*(up[1]-up[0]);fx.velocity[i*3+2]=Math.cos(a)*away;fx.life[i]=life[0]+fxRandom()*(life[1]-life[0]);
        if(fx.landed)fx.landed[i]=0;
      }
    }
    function stepSpray(fx,dt,gravity,drag){
      var array=fx.array,live=0;
      for(var k=0;k<DUST_COUNT;k++){
        if(fx.life[k]<=0){array[k*3+1]=-50;continue;}
        fx.life[k]-=dt;live++;fx.velocity[k*3+1]-=gravity*dt;
        for(var axis=0;axis<3;axis++){fx.velocity[k*3+axis]*=Math.exp(-drag*dt);array[k*3+axis]+=fx.velocity[k*3+axis]*dt;}
      }
      fx.points.geometry.attributes.position.needsUpdate=true;fx.points.visible=mode==='free'&&live>0;
    }
    // Dust kicked up by each shuffle of the dust bath.
    function dustCloud(dt){
      var grouse=null;sharedBirds.forEach(function(bird){if(bird.id==='grouse'&&bird.free&&bird.free.dustFrom>=0)grouse=bird;});
      if(!dustFx&&!grouse)return;
      if(!dustFx)dustFx=makeSpray('grouse-dust-puffs','#b89b72',.15,.3,true);
      if(grouse&&mode==='free'&&dustBurst(grouse.free)>.5){
        var state=grouse.free,count=Math.floor((freeTime-state.dustFrom-.6)/1.7);
        if(count!==dustFx.burst){dustFx.burst=count;emitSpray(dustFx,(state.dustSeed^(count*2654435761))>>>0,grouse.root.position,14,.07,[.35,.7],[.12,.4],[.9,1.4]);}
      }
      stepSpray(dustFx,dt,1.1,1.6);
    }
    // Spring and summer bath: on dry days the robin flies to the pond edge, stands in
    // the shallows and bathes in bursts, dipping its breast and fluttering its wings
    // so water flies, then preens. Own seeded stream; free roam only, not in rain or
    // the feeding study. Bathing is ordinary feather care in birds.
    var pond=null,BATH_DEPTH=.01,splashFx=null;
    function setPond(value){pond=value&&Number.isFinite(value.x)&&Number.isFinite(value.z)&&typeof value.edge==='function'?value:null;}
    function bathRandom(state){state.bathSeed=(Math.imul(state.bathSeed,1664525)+1013904223)>>>0;return state.bathSeed/4294967296;}
    function bathReady(bird){return bird.id==='robin'&&!!pond&&mode==='free'&&(seasonName==='spring'||seasonName==='summer')&&!wet&&!feeding&&sharedBirds.indexOf(bird)>=0;}
    function robinBath(bird,state,prior,observer){
      var calm=!predator&&!perchedHawk&&state.cooldown===0&&state.alertness<=.3;
      if(state.bathTrip){
        // Only where it landed: a rival chase on arrival takes it away from the water.
        state.bathTrip=false;if(!calm||!bathReady(bird)||Math.hypot(bird.originX-state.bathX,bird.originZ-state.bathZ)>.15)return false;
        state.kind='rest';state.alarmed=false;state.duration=6+bathRandom(state)*3;state.bathFrom=freeTime;state.bathTo=freeTime+state.duration;
        state.afterBath=true;state.bathAfter=state.bathTo+90+bathRandom(state)*60;return true;
      }
      if(!bathReady(bird)||!calm||bird.perch||state.bathFrom>=0||freeTime<state.bathAfter||bathRandom(state)>=.5)return false;
      var at=observer&&observer.position?observer.position:null,toward=Math.atan2(bird.originZ-pond.z,bird.originX-pond.x);
      for(var k=0;k<8;k++){
        var spot=pond.edge(toward+(bathRandom(state)-.5)*1.2,.9),dx=spot.x-bird.originX,dz=spot.z-bird.originZ,run=Math.hypot(dx,dz);
        if(run<.6||run>13||(at&&Math.hypot(at.x-spot.x,at.z-spot.z)<2.5)||!isSafeRoute(bird,spot.x,spot.z,true,0,at,false,null))continue;
        state.bathTrip=true;state.bathVia=0;state.bathX=spot.x;state.bathZ=spot.z;state.alarmed=false;commitMove(bird,state,dx,dz,'flight',false,observer);state.kind='flight';
        return true;
      }
      // No clear line to the water: fly part of the way round the trees, then look again.
      var pondward=Math.atan2(pond.x-bird.originX,pond.z-bird.originZ),far=Math.hypot(pond.x-bird.originX,pond.z-bird.originZ);
      for(var via=0;far>3&&state.bathVia<2&&via<8;via++){
        var a=pondward+(bathRandom(state)-.5)*1.6,d=Math.min(5,far*(.3+bathRandom(state)*.3)),vx=bird.originX+Math.sin(a)*d,vz=bird.originZ+Math.cos(a)*d;
        if((at&&Math.hypot(at.x-vx,at.z-vz)<2)||!isSafeRoute(bird,vx,vz,true,0,at,false,null))continue;
        state.bathVia++;state.alarmed=false;commitMove(bird,state,vx-bird.originX,vz-bird.originZ,'flight',false,observer);state.kind='flight';return true;
      }
      state.bathVia=0;state.bathAfter=freeTime+15;
      return false;
    }
    // Each 1.3 s: a breast dip, then a wing flutter. Held while alert.
    function bathPose(state){
      var into=freeTime-state.bathFrom,phase=(into-.4)%1.3,out={dip:0,flutter:0};
      if(state.bathFrom<0||into<.4||freeTime>state.bathTo-.4||state.alertness>.3)return out;
      if(phase<.5)out.dip=Math.sin(Math.PI*phase/.5);
      if(phase>.45&&phase<1)out.flutter=Math.sin(Math.PI*(phase-.45)/.55);
      return out;
    }
    function bathSink(state){
      if(state.bathFrom<0||freeTime>state.bathTo)return 0;
      return BATH_DEPTH*smooth((freeTime-state.bathFrom)/.4)*(1-smooth((freeTime-state.bathTo+.3)/.3));
    }
    function splashCloud(dt){
      var robin=null;sharedBirds.forEach(function(bird){if(bird.id==='robin'&&bird.free&&bird.free.bathFrom>=0)robin=bird;});
      if(!splashFx&&!robin)return;
      if(!splashFx)splashFx=makeSpray('robin-bath-splash','#e3eef5',.02,.85,false);
      if(robin&&mode==='free'&&bathPose(robin.free).flutter>.4){
        var state=robin.free,count=Math.floor((freeTime-state.bathFrom-.4)/1.3);
        if(count!==splashFx.burst){splashFx.burst=count;emitSpray(splashFx,(state.bathSeed^(count*2246822519))>>>0,robin.root.position,12,.05,[.5,.9],[.25,.55],[.55,.85]);}
      }
      stepSpray(splashFx,dt,4.5,.5);
    }
    // In winter cold a resting bird fluffs its feathers to trap warm air; an alarmed
    // bird sleeks them flat, ready to fly. Free roam, shared models only.
    var plumageScale=new THREE.Vector3();
    function plumageGoal(bird){
      if(mode!=='free'||!bird.free||!bird.body||bird.roostHidden||absent(bird))return 0;
      var state=bird.free,course=state.course[0];
      if(state.alarmed||state.kind==='freeze'||state.alertness>.42)return -1;
      if(!course&&state.dustFrom>=0&&freeTime<state.dustTo-.3)return 1;
      if(seasonName!=='winter'||(course&&course.kind==='flight'))return 0;
      return course||state.kind==='forage'||state.kind==='mob'?.45:1;
    }
    // Folded wings move out with the fluffed body so they stay on its surface.
    function setPlumage(bird,puff){
      var fluff=Math.max(0,puff),sleek=Math.max(0,-puff),wide=1+.10*fluff-.07*sleek;
      // The factory poses some bodies' scale; a reset (puff 0) clears what was added.
      if(puff)bird.body.scale.multiply(plumageScale.set(wide,1+.12*fluff-.07*sleek,1+.06*fluff+.02*sleek));else bird.body.scale.set(1,1,1);
      if(bird.model.wings)bird.model.wings.forEach(function(wing){wing.scale.x=(wing.scale.x<0?-1:1)*wide;});
    }
    function updatePlumage(bird,dt){
      var goal=plumageGoal(bird),now=bird.puff||0;
      bird.puff=now+(goal-now)*(1-Math.exp(-dt*(goal<now?4:.8)));
      if(goal===0&&Math.abs(bird.puff)<.002)bird.puff=0;
    }
    // Spring rivals. Male robins and cardinals defend a patch in the breeding
    // season: now and then another male flies in, and the resident flies straight
    // at him until he leaves. One visit at a time; free roam in spring only; its
    // own random stream.
    var rival={cast:[],bird:null,owner:null,word:'',seed:1,nextAt:0,phase:null,landedAt:0,chased:false,move:null};
    sharedBirds.forEach(function(bird){
      if(!bird.visitor)return;
      var owner=sharedBirds.filter(function(other){return other.id===bird.kin;})[0];
      if(owner)rival.cast.push({visitor:bird,owner:owner,word:bird.kin==='robin'?'robin':'cardinal'});
    });
    // Spring: a male ruffed grouse drums from one favourite log, standing upright
    // and beating his wings in thumps that speed up into a roll, then repeats it.
    // Own seeded stream; free roam only, off in the feeding study.
    var drum={seed:1,log:null,nextAt:0},DRUM_NOTES=[];
    [.9,.76,.62,.5,.4,.32,.26,.21,.17,.14,.12,.1].forEach(function(gap,i,list){var on=i?DRUM_NOTES[i-1].on+.08+list[i-1]:0;DRUM_NOTES.push({on:on,dur:.08,freq:92});});
    for(var drumRoll=0;drumRoll<16;drumRoll++){var drumPrior=DRUM_NOTES[DRUM_NOTES.length-1];DRUM_NOTES.push({on:drumPrior.on+drumPrior.dur+(drumRoll?.055:.1),dur:.06,freq:92});}
    function drumRandom(){drum.seed=(Math.imul(drum.seed,1664525)+1013904223)>>>0;return drum.seed/4294967296;}
    function drumLog(){
      if(drum.log&&songPerches.indexOf(drum.log)>=0)return drum.log;
      var logs=songPerches.filter(function(spot){return !spot.high;});
      drum.log=logs.length?logs[Math.min(logs.length-1,Math.floor(drumRandom()*logs.length))]:null;
      return drum.log;
    }
    function drumDecides(bird,state,observer){
      if(mode!=='free'||seasonName!=='spring'||feeding||!bird.model||absent(bird)){state.drums=0;state.drumTrip=false;return false;}
      var calm=!predator&&!perchedHawk&&state.cooldown===0&&state.alertness<=.3,log=drumLog();
      if(!calm||!log){state.drums=0;state.drumTrip=false;return false;}
      if(state.drumTrip){state.drumTrip=false;if(bird.perch!==log)return false;state.drums=2+Math.floor(drumRandom()*2);}
      else if(!state.drums&&bird.perch===log&&freeTime>=drum.nextAt)state.drums=2+Math.floor(drumRandom()*2);
      if(state.drums>0&&bird.perch===log){
        // One drum lasts about 7.5 s; he stands still a few seconds before the next.
        state.drums--;state.kind='rest';state.alarmed=false;state.duration=11+drumRandom()*4;state.drumStart=freeTime;
        cueSong(bird.id,DRUM_NOTES,.9);
        if(!state.drums){state.perchUntil=freeTime+state.duration;drum.nextAt=freeTime+state.duration+45+drumRandom()*40;}
        return true;
      }
      if(bird.perch||freeTime<drum.nextAt||log.occupant)return false;
      var run=Math.hypot(log.x-bird.originX,log.z-bird.originZ),at=observer&&observer.position?observer.position:null;
      if(run<.5||run>7||(at&&Math.hypot(at.x-log.x,at.z-log.z)<3)||!isSafeRoute(bird,log.x,log.z,true,0,at,false,{to:true}))return false;
      state.drumTrip=true;state.alarmed=false;commitMove(bird,state,log.x-bird.originX,log.z-bird.originZ,'flight',false,observer,log);state.kind='flight';
      return true;
    }
    // A drummer that sees the observer coming stops drumming and holds still on the
    // log (one drum already under way is finished). If they keep coming he hops off
    // the far side and walks quietly away rather than flushing; a rush still flushes him.
    // Once they back off he drums again after a few seconds. No main-stream draws.
    function drummerWatch(bird,state,observer){
      if(mode!=='free'||seasonName!=='spring'||feeding||!drum.log||bird.perch!==drum.log){state.wary=false;return false;}
      if(!state.wary&&state.alertness>.3){state.wary=true;state.drums=0;}
      if(state.wary&&state.alertness<.2){
        state.wary=false;drum.nextAt=freeTime+6+drumRandom()*6;state.perchUntil=Math.max(state.perchUntil,drum.nextAt+.5);return false;
      }
      var at=observer&&observer.position;
      if(!state.wary||!at||state.alertness<.55||state.course.length||state.cooldown>0||state.elapsed<.15||(bird.song&&songClock<bird.song.end))return false;
      var away=Math.atan2(bird.originX-at.x,bird.originZ-at.z),turns=[0,.35,-.35,.7,-.7,1.05,-1.05];
      for(var k=0;k<turns.length;k++){
        var dx=Math.sin(away+turns[k])*.8,dz=Math.cos(away+turns[k])*.8;
        if(!isSafeRoute(bird,bird.originX+dx,bird.originZ+dz,true,0,at,false,{from:true}))continue;
        state.course.length=0;state.elapsed=0;state.actionCount++;state.kind='flight';state.alarmed=false;
        state.wary=false;state.drums=0;state.drumTrip=false;state.slipping=true;state.sneak=2;
        commitMove(bird,state,dx,dz,'flight',false,observer);drum.nextAt=Math.max(drum.nextAt,freeTime+40);
        return true;
      }
      return false;
    }
    function drummerSneaks(bird,state,observer){
      state.slipping=state.sneaking=false;
      if(state.wary&&bird.perch===drum.log){state.kind='rest';state.alarmed=false;state.duration=.8;return true;}
      if(state.sneak<=0)return false;
      state.sneak--;
      var at=observer&&observer.position?observer.position:drum.log;if(!at){state.sneak=0;return false;}
      var away=Math.atan2(bird.originX-at.x,bird.originZ-at.z),turns=[0,.4,-.4,.8,-.8];
      for(var k=0;k<turns.length;k++){
        var dx=Math.sin(away+turns[k])*.5,dz=Math.cos(away+turns[k])*.5;
        if(!isSafeRoute(bird,bird.originX+dx,bird.originZ+dz,false,0,observer&&observer.position?observer.position:null,false,null))continue;
        state.kind='ground';state.alarmed=false;state.sneaking=true;commitMove(bird,state,dx,dz,'ground',false,observer);return true;
      }
      state.sneak=0;return false;
    }
    // Robin worm hunt: outside winter the robin runs a few steps, stops with its head
    // cocked to look at the ground with one eye, and now and then jabs and tugs up an
    // earthworm. Worms come up on wet ground, so it hunts this way more in rain and for
    // two minutes after. Own seeded stream; free roam only, not the feeding study.
    var rainEndedAt=-1,wormMesh=null,wormTipZ=.03,wormA=null,wormB=null,wormUp=null;
    function wormRandom(state){state.wormSeed=(Math.imul(state.wormSeed,1664525)+1013904223)>>>0;return state.wormSeed/4294967296;}
    function wormReady(bird){return bird.id==='robin'&&mode==='free'&&seasonName!=='winter'&&!feeding&&sharedBirds.indexOf(bird)>=0;}
    function wormDamp(){return wet||(rainEndedAt>=0&&freeTime-rainEndedAt<120);}
    function endWorm(state){state.worm=0;state.wormPhase='';state.wormFrom=-1;state.wormHole=null;}
    function robinWorms(bird,state,observer){
      var calm=!predator&&!perchedHawk&&state.cooldown===0&&state.alertness<=.3,at=observer&&observer.position?observer.position:null;
      var busy=bird.perch||state.afterBath||(state.bathFrom>=0&&freeTime<state.bathTo+.5)||(state.shakeFrom>=0&&freeTime-state.shakeFrom<1);
      // Interrupted (a chase, a flush): the last action was not one of the hunt's own.
      if(state.wormPhase&&Math.abs(freeTime-state.wormEnd)>.2){state.wormAfter=freeTime+20;endWorm(state);}
      if(!wormReady(bird)||!calm||busy){if(state.wormPhase)state.wormAfter=freeTime+20;endWorm(state);return false;}
      var damp=wormDamp(),autumn=seasonName==='autumn';
      if(!state.wormPhase){
        if(freeTime<state.wormAfter)return false;
        if(wormRandom(state)>=(damp?.9:autumn?.3:.6)){state.wormAfter=freeTime+10+wormRandom(state)*15;return false;}
        state.worm=4+Math.floor(wormRandom(state)*5);
      }
      if(state.wormPhase==='look'){
        // After a look: strike at a worm, or run on to the next spot.
        if(wormRandom(state)<(damp?.55:autumn?.2:.32)){
          state.wormPhase='tug';state.kind='rest';state.alarmed=false;state.wormPull=1.1+wormRandom(state)*1.2;
          state.duration=.25+state.wormPull+1;state.wormFrom=freeTime;state.wormHole=null;state.wormEnd=freeTime+state.duration;return true;
        }
        if(--state.worm<=0){state.wormAfter=freeTime+(damp?10+wormRandom(state)*15:30+wormRandom(state)*30);endWorm(state);return false;}
      }else if(state.wormPhase==='tug'){
        state.wormFrom=-1;state.wormHole=null;
        if(--state.worm<=0){state.wormAfter=freeTime+(damp?10+wormRandom(state)*15:30+wormRandom(state)*30);endWorm(state);return false;}
      }else if(state.wormPhase==='run'){
        state.wormPhase='look';state.kind='rest';state.alarmed=false;state.wormSide=wormRandom(state)<.5?-1:1;
        state.duration=1.2+wormRandom(state)*1.6;state.wormFrom=freeTime;state.wormEnd=freeTime+state.duration;return true;
      }
      // A short run, mostly straight on, so there is little turning before it.
      for(var k=0;k<10;k++){
        var a=bird.baseYaw+(wormRandom(state)-.5)*(k<6?1.4:TAU),d=.35+wormRandom(state)*.7,x=bird.originX+Math.sin(a)*d,z=bird.originZ+Math.cos(a)*d;
        if(Math.hypot(x,z)>6.3||(at&&Math.hypot(at.x-x,at.z-z)<1.8)||!isSafeRoute(bird,x,z,false,0,at,false,null))continue;
        state.wormPhase='run';state.alarmed=false;state.wormFrom=-1;commitMove(bird,state,x-bird.originX,z-bird.originZ,'ground',false,observer);state.kind='ground';
        var move=state.course[state.course.length-1];move.end=move.start+.4+d*.5;state.duration=move.end+.1;state.wormEnd=freeTime+state.duration;return true;
      }
      state.wormAfter=freeTime+20;endWorm(state);return false;
    }
    // Double-scratch: towhees and ground sparrows hop forward, then jump back with
    // both feet together, raking the leaf litter (or snow), and peck at what it
    // uncovers. A few rounds at one spot, a hop to the next. Own seeded stream;
    // free roam only, not in the feeding study, not in the winter flock.
    var SCRATCHERS={easternTowhee:.75,whiteThroatedSparrow:.5,darkEyedJunco:.35},SCRATCH_CYCLE=.62,leafFx=null,snowFx=null;
    var scratchOut={fwd:0,lift:0,kick:0,swing:-1,peck:-1,hold:0};
    function scratchRandom(state){state.scratchSeed=(Math.imul(state.scratchSeed,1664525)+1013904223)>>>0;return state.scratchSeed/4294967296;}
    function scratchReady(bird){return own(SCRATCHERS,bird.id)&&mode==='free'&&!feeding&&sharedBirds.indexOf(bird)>=0&&!(flockActive()&&FLOCK_FOLLOWERS.indexOf(bird.id)>=0);}
    function endScratch(state){state.scratchPhase='';state.scratchFrom=-1;state.scratchBouts=0;}
    function litterScratch(bird,state,observer){
      var calm=!predator&&!perchedHawk&&state.cooldown===0&&state.alertness<=.3,at=observer&&observer.position?observer.position:null;
      var busy=bird.perch||(state.shakeFrom>=0&&freeTime-state.shakeFrom<1);
      // Interrupted (a chase, a flush): the last action was not one of the bout's own.
      if(state.scratchPhase&&Math.abs(freeTime-state.scratchEnd)>.2){state.scratchAfter=freeTime+15;endScratch(state);}
      if(!scratchReady(bird)||!calm||busy){if(state.scratchPhase)state.scratchAfter=freeTime+15;endScratch(state);return false;}
      if(!state.scratchPhase){
        if(freeTime<state.scratchAfter)return false;
        if(scratchRandom(state)>=SCRATCHERS[bird.id]){state.scratchAfter=freeTime+8+scratchRandom(state)*12;return false;}
        state.scratchBouts=2+Math.floor(scratchRandom(state)*3);
      }else if(state.scratchPhase==='scratch'){
        if(--state.scratchBouts<=0){state.scratchAfter=freeTime+25+scratchRandom(state)*30;endScratch(state);return false;}
        // A short hop on to a fresh patch, mostly ahead.
        for(var k=0;k<8;k++){
          var a=bird.baseYaw+(scratchRandom(state)-.5)*(k<5?1.6:TAU),d=.12+scratchRandom(state)*.22,x=bird.originX+Math.sin(a)*d,z=bird.originZ+Math.cos(a)*d;
          if(Math.hypot(x,z)>6.3||(at&&Math.hypot(at.x-x,at.z-z)<1.6)||!isSafeRoute(bird,x,z,false,0,at,false,null))continue;
          state.scratchPhase='hop';state.alarmed=false;state.scratchFrom=-1;commitMove(bird,state,x-bird.originX,z-bird.originZ,'ground',false,observer);state.kind='ground';
          state.scratchEnd=freeTime+state.duration;return true;
        }
        state.scratchAfter=freeTime+25;endScratch(state);return false;
      }
      state.scratchPhase='scratch';state.kind='rest';state.alarmed=false;
      state.scratchCycles=2+Math.floor(scratchRandom(state)*3);state.scratchPecks=1+Math.floor(scratchRandom(state)*3);state.scratchBurst=-1;
      state.duration=.15+state.scratchCycles*SCRATCH_CYCLE+state.scratchPecks*.45+.25;
      state.scratchFrom=freeTime;state.scratchEnd=freeTime+state.duration;return true;
    }
    // Each cycle: a small hop forward, then the backward two-footed kick; pecks after.
    function scratchPose(bird){
      var state=bird.free,o=scratchOut,size=(TRACK_LENGTH[bird.id]||.025)/.025;
      o.fwd=o.lift=o.kick=0;o.swing=-1;o.peck=-1;o.hold=0;
      if(state.scratchPhase!=='scratch'||state.scratchFrom<0||state.alertness>.3)return o;
      var into=freeTime-state.scratchFrom-.15;if(into<0)return o;
      o.hold=1;
      if(into<state.scratchCycles*SCRATCH_CYCLE){
        var u=into%SCRATCH_CYCLE;o.peck=0;
        if(u<.18){var f=u/.18;o.fwd=.03*size*smooth(f);o.lift=.009*size*Math.sin(Math.PI*f);o.swing=.5*f;}
        else if(u<.42){var v=(u-.18)/.24;o.fwd=.03*size*(1-smooth(v));o.lift=.016*size*Math.sin(Math.PI*v);o.kick=Math.sin(Math.PI*v);o.swing=v;}
        return o;
      }
      var e=into-state.scratchCycles*SCRATCH_CYCLE,w=e%.45;
      o.peck=e<state.scratchPecks*.45&&w<.35?Math.pow(Math.sin(Math.PI*w/.35),2):0;
      return o;
    }
    // Litter (snow in winter) flung back by each kick.
    function scratchLitter(dt){
      var any=false;
      sharedBirds.forEach(function(bird){
        var state=bird.free;if(!state||state.scratchPhase!=='scratch'||!inBout(state)||state.scratchFrom<0||state.alertness>.3||mode!=='free')return;
        any=true;var into=freeTime-state.scratchFrom-.15,cycle=Math.floor(into/SCRATCH_CYCLE),u=into-cycle*SCRATCH_CYCLE;
        if(into<0||cycle>=state.scratchCycles||u<.24||cycle===state.scratchBurst)return;
        var snowy=seasonName==='winter';state.scratchBurst=cycle;
        if(!leafFx)leafFx=makeLeaves('scratched-leaf-litter');
        if(snowy&&!snowFx)snowFx=makeSpray('scratched-snow','#f4f8fb',.035,.9,true);
        var yaw=bird.root.rotation.y,p=bird.root.position;
        scratchAt.set(p.x-Math.sin(yaw)*.02,height(p.x,p.z)-.02,p.z-Math.cos(yaw)*.02);
        var throwSeed=(state.scratchSeed^(cycle*2654435761))>>>0;
        // Under snow a kick brings up a few buried leaves with it.
        emitSpray(leafFx,throwSeed,scratchAt,snowy?3:7,.01,[.4,.8],[.2,.55],[1.2,2],yaw+Math.PI,1.3);
        if(snowy)emitSpray(snowFx,throwSeed^1540483477,scratchAt,14,.01,[.35,.7],[.2,.5],[.4,.7],yaw+Math.PI,1.3);
      });
      if(leafFx&&(any||leafFx.points.visible))stepLeaves(leafFx,dt,3,2);
      if(snowFx&&(any||snowFx.points.visible))stepSpray(snowFx,dt,3,2);
    }
    // Pose while looking (head cocked) and tugging (jab, pull leaning back, then swallow).
    function wormPose(state){
      var out={roll:0,pitch:0,peck:-1,lean:0,hold:0};
      if(state.wormFrom<0||state.alertness>.3)return out;
      var into=freeTime-state.wormFrom,calm=1-smooth(state.alertness/.3);
      if(state.wormPhase==='look'){
        var s=smooth(into/.25)*(1-smooth((into-(state.wormEnd-state.wormFrom)+.3)/.3))*calm;
        out.roll=state.wormSide*.65*s;out.pitch=.2*s;out.hold=s;return out;
      }
      if(state.wormPhase!=='tug')return out;
      var pull=state.wormPull;
      out.hold=1;
      if(into<.25)out.peck=smooth(into/.12);
      else if(into<.25+pull){var u=into-.25,tug=smooth(u/.3);out.peck=1-tug*(.45-.12*Math.sin(TAU*2.2*u));out.lean=-.14*tug*(.75+.25*Math.sin(TAU*2.2*u));}
      else{var e=into-.25-pull;out.peck=.25*(1-smooth(e/.3))+.15*pulse(e,.55,.3);out.pitch=-.15*smooth(e/.3)*(1-smooth((e-.7)/.3));}
      return out;
    }
    // The earthworm: stretched from the bill to its hole while pulled, then hanging
    // from the bill and shortening as it is swallowed.
    function wormStrand(){
      var robin=null;sharedBirds.forEach(function(bird){if(bird.id==='robin'&&bird.free&&bird.free.wormPhase==='tug'&&inBout(bird.free)&&bird.free.wormFrom>=0)robin=bird;});
      if(!robin||mode!=='free'||robin.free.alertness>.3){if(wormMesh)wormMesh.visible=false;return;}
      var state=robin.free,into=freeTime-state.wormFrom,pull=state.wormPull;
      if(into<.2||into>.25+pull+.9){if(wormMesh)wormMesh.visible=false;return;}
      if(!wormMesh){
        var bill=robin.model.head.getObjectByName('woodland-eyes-and-bill');
        if(bill&&bill.geometry){bill.geometry.computeBoundingBox();wormTipZ=bill.geometry.boundingBox.max.z;}
        var geometry=keep(new THREE.CylinderGeometry(1,.8,1,6,1));geometry.translate(0,.5,0);
        wormMesh=new THREE.Mesh(geometry,keep(new THREE.MeshStandardMaterial({color:new THREE.Color('#b97a74').convertSRGBToLinear(),roughness:.45})));
        wormMesh.name='robin-earthworm';wormA=new THREE.Vector3();wormB=new THREE.Vector3();wormUp=new THREE.Vector3(0,1,0);
      }
      if(wormMesh.parent!==root)root.add(wormMesh);
      robin.root.updateMatrixWorld(true);
      robin.model.head.localToWorld(wormA.set(0,-.002,wormTipZ-.004));root.worldToLocal(wormA);
      if(into<.25+pull){
        if(!state.wormHole)state.wormHole={x:wormA.x,z:wormA.z};
        wormB.set(state.wormHole.x,height(state.wormHole.x,state.wormHole.z)-.004,state.wormHole.z);
      }else{
        var left=.045*(1-smooth((into-.25-pull)/.85));
        if(left<.004){wormMesh.visible=false;return;}
        wormB.set(wormA.x,wormA.y-left,wormA.z);
      }
      wormB.sub(wormA);var length=wormB.length();if(length<.002){wormMesh.visible=false;return;}
      wormMesh.position.copy(wormA);wormMesh.scale.set(.0024,length,.0024);
      wormMesh.quaternion.setFromUnitVectors(wormUp,wormB.divideScalar(length));wormMesh.visible=true;
    }
    // Perch-and-pounce: outside winter the eastern bluebird hunts insects from a low
    // perch. It watches the ground, drops onto prey, grabs it and flies back up to
    // watch again, a few times per bout. Robins, by contrast, walk and peck. Own
    // seeded stream; free roam only, not in rain or the feeding study.
    function huntRandom(state){state.huntSeed=(Math.imul(state.huntSeed,1664525)+1013904223)>>>0;return state.huntSeed/4294967296;}
    function huntReady(bird){return bird.id==='easternBluebird'&&mode==='free'&&seasonName!=='winter'&&!wet&&!feeding&&songPerches.length>0&&sharedBirds.indexOf(bird)>=0;}
    function huntPerch(bird,state,at){
      var best=null,bestScore=-1;
      songPerches.forEach(function(spot){
        var run=Math.hypot(spot.x-bird.originX,spot.z-bird.originZ),score=huntRandom(state)/(1+run*.4)+(spot===state.huntPerch?.5:0);
        if(spot.occupant||run<.5||run>5||(at&&Math.hypot(at.x-spot.x,at.z-spot.z)<1.6))return;
        if(!isSafeRoute(bird,spot.x,spot.z,true,0,at,false,{to:true}))return;
        if(score>bestScore){bestScore=score;best=spot;}
      });
      return best;
    }
    // A hunting or scratching bout shows only during its own action; anything else
    // the bird breaks off to do (a bath, mobbing, a chase) silences it at once.
    function inBout(state){return state.bout===state.actionCount;}
    function endHunt(state){state.hunt=0;state.huntPhase='';}
    function bluebirdHunt(bird,state,observer){
      var calm=!predator&&!perchedHawk&&state.cooldown===0&&state.alertness<=.3,at=observer&&observer.position?observer.position:null,spot;
      if(!huntReady(bird)||!calm){if(state.huntPhase)state.huntAfter=freeTime+30;endHunt(state);return false;}
      if(!state.huntPhase){
        if(freeTime<state.huntAfter||huntRandom(state)>=.6)return false;
        state.hunt=2+Math.floor(huntRandom(state)*3);
        if(bird.perch){state.huntPerch=bird.perch;state.huntPhase='toPerch';}
        else{
          spot=huntPerch(bird,state,at);if(!spot){endHunt(state);return false;}
          state.huntPerch=spot;state.huntPhase='toPerch';state.alarmed=false;commitMove(bird,state,spot.x-bird.originX,spot.z-bird.originZ,'flight',false,observer,spot);state.kind='flight';return true;
        }
      }
      if(state.huntPhase==='toPerch'){
        if(!bird.perch){endHunt(state);return false;}
        state.huntPhase='watch';state.kind='rest';state.alarmed=false;state.duration=3+huntRandom(state)*5;return true;
      }
      if(state.huntPhase==='watch'){
        for(var k=0;k<10&&bird.perch;k++){
          // Prey it spotted ahead: a pounce needs little or no turn on the perch.
          var a=bird.baseYaw+(huntRandom(state)-.5)*(k<6?2.1:TAU),d=1+huntRandom(state)*1.8,x=bird.originX+Math.sin(a)*d,z=bird.originZ+Math.cos(a)*d;
          if(Math.hypot(x,z)>6.3||(at&&Math.hypot(at.x-x,at.z-z)<1.6)||!isSafeRoute(bird,x,z,true,0,at,false,{from:true}))continue;
          state.huntPhase='pounce';state.alarmed=false;commitMove(bird,state,x-bird.originX,z-bird.originZ,'flight',false,observer);state.kind='flight';
          // A pounce drops straight off the perch: no climb first, and slowing into the grab.
          var drop=state.course[state.course.length-1];drop.height=.04;drop.drop=true;return true;
        }
        endHunt(state);return false;
      }
      if(state.huntPhase==='pounce'){state.huntPhase='grab';state.kind='forage';state.alarmed=false;state.duration=.5+huntRandom(state)*.5;return true;}
      // After a catch: back up to watch again, or end the bout.
      if(--state.hunt<=0){state.huntAfter=freeTime+50+huntRandom(state)*50;endHunt(state);return false;}
      spot=huntPerch(bird,state,at);if(!spot){state.huntAfter=freeTime+30;endHunt(state);return false;}
      state.huntPerch=spot;state.huntPhase='toPerch';state.alarmed=false;commitMove(bird,state,spot.x-bird.originX,spot.z-bird.originZ,'flight',false,observer,spot);state.kind='flight';
      return true;
    }
    // Autumn hoarders store food one item at a time for winter. Blue jays carry an
    // acorn off and push it into the ground (Darley-Hill & Johnson 1981, Oecologia
    // 50:231-232); chickadees tuck single seeds into bark (Sherry 1984, Animal
    // Behaviour 32:451-464) and in winter go back to them. One random stream for both.
    var HOARDERS={blueJay:{chance:.4,perch:false},chickadee:{chance:.35,perch:true}};
    var jayCache={seed:1,spots:[]};
    function jayRandom(){jayCache.seed=(Math.imul(jayCache.seed,1664525)+1013904223)>>>0;return jayCache.seed/4294967296;}
    // A free log or limb within reach, chosen from the hoarding stream.
    // In winter it goes back to a perch where it stored seeds this visit, if one is in reach.
    function cachePerch(bird,at,recall){
      var best=null,bestScore=-1;
      songPerches.forEach(function(spot){
        var score=jayRandom(),run=Math.hypot(spot.x-bird.originX,spot.z-bird.originZ);
        if(spot.occupant||run<.8||run>5.5||(at&&Math.hypot(at.x-spot.x,at.z-spot.z)<1.6))return;
        if(!isSafeRoute(bird,spot.x,spot.z,true,0,at,false,{to:true}))return;
        score=score/(1+run*.25)+(recall&&jayCache.spots.indexOf(spot)>=0?1:0);
        if(score>bestScore){bestScore=score;best=spot;}
      });
      return best;
    }
    function hoardCaching(bird,state,prior,observer){
      var plan=HOARDERS[bird.id];
      // A stored item ends the trip; the next one must be found by foraging first.
      if(state.caching){state.caching=false;state.hoard=false;return false;}
      if(state.retrieving){state.retrieving=false;state.perchUntil=freeTime;return false;}
      if(mode==='free'&&seasonName==='winter'&&!feeding&&bird.model&&plan.perch)return retrieveCache(bird,state,prior,observer);
      state.retrieve=false;
      if(mode!=='free'||seasonName!=='autumn'||feeding||!bird.model){state.hoard=false;return false;}
      var calm=!predator&&!perchedHawk&&state.cooldown===0&&state.alertness<=.3;
      if(state.hoard){
        if(!calm||(bird.perch&&!plan.perch))return false;
        // Arrived with it: push it into the leaf litter, or into a bark crevice.
        state.kind='forage';state.caching=true;state.alarmed=false;state.duration=(plan.perch?2.2:2.6)+jayRandom()*1.4;return true;
      }
      if(!calm||bird.perch||prior!=='forage'||jayRandom()>=plan.chance)return false;
      var at=observer&&observer.position?observer.position:null;
      if(plan.perch){
        var spot=cachePerch(bird,at);
        if(!spot)return false;
        if(jayCache.spots.indexOf(spot)<0)jayCache.spots.push(spot);
        state.hoard=true;state.alarmed=false;commitMove(bird,state,spot.x-bird.originX,spot.z-bird.originZ,'flight',false,observer,spot);state.kind='flight';
        return true;
      }
      for(var k=0;k<10;k++){
        var a=jayRandom()*TAU,d=1.6+jayRandom()*1.8,tx=bird.originX+Math.sin(a)*d,tz=bird.originZ+Math.cos(a)*d;
        if(Math.hypot(tx,tz)>6.3||!isSafeRoute(bird,tx,tz,true,0,at,false,null))continue;
        state.hoard=true;state.alarmed=false;commitMove(bird,state,tx-bird.originX,tz-bird.originZ,'flight',false,observer);state.kind='flight';
        return true;
      }
      return false;
    }
    // Winter: after foraging, fly to a stored seed, pull it out of the bark and eat it.
    function retrieveCache(bird,state,prior,observer){
      var calm=!predator&&!perchedHawk&&state.cooldown===0&&state.alertness<=.3;
      if(state.retrieve){
        state.retrieve=false;if(!calm||!bird.perch)return false;
        state.kind='forage';state.retrieving=true;state.alarmed=false;state.duration=2.8+jayRandom()*1.4;return true;
      }
      if(!calm||bird.perch||prior!=='forage'||jayRandom()>=.3)return false;
      var spot=cachePerch(bird,observer&&observer.position?observer.position:null,true);
      if(!spot)return false;
      var dx=spot.x-bird.originX,dz=spot.z-bird.originZ;
      state.retrieve=true;state.alarmed=false;commitMove(bird,state,dx,dz,'flight',false,observer,spot);state.kind='flight';flockDeparts(bird,dx,dz);
      return true;
    }
    function rivalRandom(){rival.seed=(Math.imul(rival.seed,1664525)+1013904223)>>>0;return rival.seed/4294967296;}
    function rivalSeason(){return mode==='free'&&seasonName==='spring'&&!feeding&&!predator&&!perchedHawk;}
    function rivalReady(){return rivalSeason()&&!!rival.owner&&!absent(rival.owner);}
    function ownerReady(owner){var o=owner.free;return !absent(owner)&&!o.alarmed&&o.cooldown===0&&!o.roost&&o.alertness<=.3;}
    function rivalRouteClear(fromX,fromZ,toX,toZ){
      for(var i=1;i<=24;i++){var px=fromX+(toX-fromX)*i/24,pz=fromZ+(toZ-fromZ)*i/24;if(Math.hypot(px,pz)<=6.8&&blocked(px,pz,.32))return false;}
      return true;
    }
    function startRival(observer){
      var ready=rival.cast.filter(function(pair){return ownerReady(pair.owner);});
      if(!ready.length)return false;
      var pair=ready[Math.min(ready.length-1,Math.floor(rivalRandom()*ready.length))];
      var v=pair.visitor,owner=pair.owner,at=observer&&observer.position;
      for(var attempt=0;attempt<12;attempt++){
        var a=rivalRandom()*TAU,r=4+rivalRandom()*1.2,lx=Math.sin(a)*r,lz=Math.cos(a)*r,sx=Math.sin(a)*RIVAL_HOME,sz=Math.cos(a)*RIVAL_HOME;
        var fromOwner=Math.hypot(lx-owner.originX,lz-owner.originZ);
        if(fromOwner<2.2||fromOwner>5.5||blocked(lx,lz,.32)||(at&&Math.hypot(lx-at.x,lz-at.z)<2.5)||!rivalRouteClear(sx,sz,lx,lz))continue;
        var state=v.free;
        v.originX=sx;v.originZ=sz;v.baseYaw=Math.atan2(lx-sx,lz-sz);v.perch=null;v.perchOffset=0;
        state.course.length=0;state.elapsed=0;state.cooldown=0;state.alertness=0;state.alarmed=false;state.kind='rest';
        state.flushAt=-1;state.followAt=-1;state.hasObserver=false;state.escapeArmed=true;state.quietTime=0;state.startledAt=-1;
        rival.bird=v;rival.owner=owner;rival.word=pair.word;
        v.visiting=true;v.root.visible=true;rival.phase='arrive';rival.chased=false;rival.move=null;
        commitMove(v,state,lx-sx,lz-sz,'flight',false,null);
        return true;
      }
      return false;
    }
    // A visit ends naturally when he is gone; a season or mode change also stops the chase.
    function endRival(abort){
      rival.cast.forEach(function(pair){
        var v=pair.visitor;
        if(v.visiting){v.visiting=false;v.root.visible=false;v.free.course.length=0;v.originX=0;v.originZ=RIVAL_HOME;}
        if(abort){pair.owner.free.chasing=false;pair.owner.free.guardUntil=0;}
      });
      rival.bird=rival.owner=null;rival.phase=null;rival.chased=false;rival.move=null;
    }
    function advanceRival(observer){
      if(!rival.cast.length)return;
      var v=rival.bird,owner=rival.owner;
      if(!v){
        if(freeTime>=rival.nextAt&&rivalSeason()&&!startRival(observer))rival.nextAt=freeTime+10;
        return;
      }
      // Once the resident is on his way, the rival leaves at his next chance.
      var state=v.free,chase=owner.free.course[0];
      var underway=rival.chased&&(chase!==rival.move||owner.free.elapsed>=chase.start+(chase.end-chase.start)*.25);
      if(rival.phase==='landed'&&underway&&!state.course.length&&state.kind!=='freeze')state.elapsed=Math.max(state.elapsed,state.duration);
    }
    function rivalDecides(bird,state,escape){
      state.mobApproach=false;state.alarmed=false;
      if(bird!==rival.bird){bird.visiting=false;bird.root.visible=false;state.kind='rest';state.duration=5;return;}
      if(rival.phase==='leave'){endRival();rival.nextAt=freeTime+70+rivalRandom()*70;return;}
      if(rival.phase==='arrive'){rival.phase='landed';rival.landedAt=freeTime;}
      if(escape||rival.chased||freeTime-rival.landedAt>14||!rivalReady()){
        // Back out the way he came, to the edge of the woods.
        var a=Math.atan2(bird.originX,bird.originZ);
        rival.phase='leave';state.kind='flight';
        commitMove(bird,state,Math.sin(a)*RIVAL_HOME-bird.originX,Math.cos(a)*RIVAL_HOME-bird.originZ,'flight',false,null);
        // He springs up at once and turns in the air rather than stepping round first.
        var move=state.course[state.course.length-1],shift=move.start-.25;move.effortBoost*=1.3;move.beatBoost*=1.3;
        delete move.turnSteps;delete move.turnAngle;move.turnDuration=.8;move.start-=shift;move.end-=shift;state.duration-=shift;
        return;
      }
      state.kind='forage';state.duration=1.6+randomChoice(state)*1.4;
    }
    function chaseRival(bird,state,observer){
      var v=rival.bird,a=Math.atan2(v.originX,v.originZ),at=observer&&observer.position?observer.position:null;
      // Land where the rival stood, a little beyond it, or else just short of it.
      for(var k=0;k<2;k++){
        var reach=k?-.6:.4,tx=v.originX+Math.sin(a)*reach,tz=v.originZ+Math.cos(a)*reach;
        if(Math.hypot(tx,tz)>6.3||!isSafeRoute(bird,tx,tz,true,0,at,false,bird.perch?{from:true}:null))continue;
        commitMove(bird,state,tx-bird.originX,tz-bird.originZ,'flight',false,observer);
        var move=state.course[state.course.length-1];move.effortBoost*=1.25;move.beatBoost*=1.3;
        state.kind='flight';state.chasing=rival.word;rival.chased=true;rival.move=move;
        return true;
      }
      return false;
    }
    function endRoosts(){
      residents.forEach(function(bird){
        var state=bird.free;if(!state.roost&&!bird.roostHidden)return;
        state.roost=null;bird.roostHidden=false;if(state.kind==='roost')state.kind='rest';
      });
      roostHoleUntil=-1;if(roostHole)roostHole.visible=false;
    }
    // Logs and dead limbs the habitat offers as perches. Without them every
    // resident stays on the ground, as in guided study.
    function setPerches(list){
      if(disposed)return;
      songPerches=[];
      (Array.isArray(list)?list:[]).forEach(function(spot){
        var x=Number(spot&&spot.x),y=Number(spot&&spot.y),z=Number(spot&&spot.z);
        if(![x,y,z].every(Number.isFinite)||Math.hypot(x,z)>6.6)return;
        var lift=y-height(x,z);if(!(lift>.02&&lift<4.5))return;
        songPerches.push({x:x,z:z,lift:lift,high:lift>1.5,occupant:null});
      });
      residents.forEach(function(bird){bird.perch=null;bird.perchOffset=0;});
    }
    // Species that use the dead oak's high limbs; all use the logs.
    var PERCH_HIGH={robin:1,chickadee:1,blueJay:1,northernCardinal:1,tuftedTitmouse:1,americanGoldfinch:1,easternBluebird:1,
      purpleFinch:1,mourningDove:1,easternTowhee:1,hermitThrush:1};
    var PERCH_LIKES={grouse:.5,darkEyedJunco:.3,whiteThroatedSparrow:.3,chippingSparrow:.35,americanTreeSparrow:.3,hermitThrush:.35,easternTowhee:.4,mourningDove:.35};
    // Perch choices draw from their own stream: a flight that does not end
    // on a perch leaves the resident's usual seeded sequence unchanged.
    function perchRandom(state){state.perchSeed=(Math.imul(state.perchSeed,1664525)+1013904223)>>>0;return state.perchSeed/4294967296;}
    function choosePerch(bird,state,observer){
      if(!songPerches.length||!bird.model||bird.perch)return null;
      if(perchRandom(state)>=(own(PERCH_LIKES,bird.id)?PERCH_LIKES[bird.id]:.5))return null;
      var best=null,bestScore=-1;
      songPerches.forEach(function(spot){
        var score=perchRandom(state);
        if(spot.occupant||(spot.high&&!PERCH_HIGH[bird.id]))return;
        var run=Math.hypot(spot.x-bird.originX,spot.z-bird.originZ);
        if(run<.5||run>5.5||(observer&&Math.hypot(observer.x-spot.x,observer.z-spot.z)<1.6))return;
        if(hawkAt&&Math.hypot(hawkAt.x-spot.x,hawkAt.y-height(spot.x,spot.z)-spot.lift,hawkAt.z-spot.z)<1.8)return;
        if(!isSafeRoute(bird,spot.x,spot.z,true,0,observer,false,{to:true}))return;
        score/=1+run*.25;
        if(score>bestScore){bestScore=score;best=spot;}
      });
      return best;
    }
    function leavePerch(bird,state,observer){
      for(var attempt=0;attempt<16;attempt++){
        var bearing=perchRandom(state)*TAU,distance=.7+perchRandom(state)*1.8,dx=Math.sin(bearing)*distance,dz=Math.cos(bearing)*distance;
        if(isSafeRoute(bird,bird.originX+dx,bird.originZ+dz,true,0,observer?observer.position:null,false,{from:true})){
          state.kind='flight';commitMove(bird,state,dx,dz,'flight',false,observer);return true;
        }
      }
      return false;
    }
    // Height above the ground in free roam: on a perch, or easing between
    // perch and ground during the flight that joins them.
    function courseLift(bird,t){
      var move=bird.free.course[0];
      if(!move||move.kind!=='flight')return bird.perchOffset;
      var from=move.fromLift||0,to=move.toLift||0;
      if(from===to)return from;
      var u=clamp((t-move.start)/(move.end-move.start));
      if(move.drop)return from+(to-from)*(1-(1-u)*(1-u));
      return from+(to-from)*(to>from?smooth(u/.8):smooth((u-.2)/.8));
    }
    // Birds that gang up on a perched hawk; the others keep their distance.
    var MOBBERS=['blueJay','chickadee','tuftedTitmouse','robin'];
    // When rain stops each bird soon gives a quick full-body shake to throw off the
    // water (fluffed feathers, a fast side-to-side wiggle), then preens. Staggered
    // starts come from a stream seeded per shower; nothing else is drawn or moved.
    var shower={count:0,seed:1,base:17391};
    function showerRandom(){shower.seed=(Math.imul(shower.seed,1664525)+1013904223)>>>0;return shower.seed/4294967296;}
    function setWeather(value){
      var was=wet;wet=value==='rain';
      if(was===wet)return;
      rainEndedAt=wet?-1:freeTime;
      shower.count++;shower.seed=(shower.base^Math.imul(shower.count,2654435761))>>>0||1;
      sharedBirds.forEach(function(bird){
        if(!bird.free)return;
        bird.free.shakeAt=!wet&&mode==='free'&&!absent(bird)&&!bird.visitor?freeTime+.4+showerRandom()*3.5:-1;
      });
    }
    function shakeAmount(state){
      var u=(freeTime-state.shakeFrom)/.7;
      return state.shakeFrom<0||u<0||u>1?0:Math.sin(Math.PI*u);
    }
    // Seasons: a Maine winter without the towhee, which leaves for the southern
    // states (robins, bluebirds and white-throated sparrows partly stay), and
    // goldfinches in drab olive winter plumage, molting in autumn.
    // Chipping sparrows and hermit thrushes leave too; the American tree sparrow
    // nests in the far north and is here only in winter.
    var TREE_SPARROW_AWAY={americanTreeSparrow:true};
    var SEASON_ABSENT={winter:{easternTowhee:true,chippingSparrow:true,hermitThrush:true},spring:TREE_SPARROW_AWAY,summer:TREE_SPARROW_AWAY,autumn:TREE_SPARROW_AWAY},absentIds=TREE_SPARROW_AWAY,goldfinchDrab={value:0},drabReady=false,seasonName='summer';
    // Food through the year: frozen winter ground holds no reachable
    // earthworms and few active insects; autumn brings the acorn and berry crop.
    var FOOD_SEASON={winter:{cap:{worm:0,insect:.25},grow:{}},autumn:{cap:{},grow:{acorn:2.5,berry:1.5}},
      // Spring: thawed, wet soil and the first insect hatches; last year's berries and acorns are nearly gone.
      spring:{cap:{berry:.3,acorn:.4},grow:{worm:1.6,insect:1.5}}};
    function foodCap(kind){var entry=own(FOOD_SEASON,seasonName)?FOOD_SEASON[seasonName]:null;return entry&&own(entry.cap,kind)&&entry.cap[kind]!=null?entry.cap[kind]:1;}
    function foodGrow(kind){var entry=own(FOOD_SEASON,seasonName)?FOOD_SEASON[seasonName]:null;return entry&&own(entry.grow,kind)&&entry.grow[kind]!=null?entry.grow[kind]:1;}
    function absent(bird){return !!(bird&&((own(absentIds,bird.id)&&absentIds[bird.id])||(bird.visitor&&!bird.visiting)));}
    sharedBirds.forEach(function(bird){if(absent(bird))bird.root.visible=false;});
    function setSeason(value){
      if(disposed||['spring','summer','autumn','winter'].indexOf(value)<0)return;
      absentIds=SEASON_ABSENT[value]||{};seasonName=value;
      if(feeding)feeding.sources.forEach(function(source){source.amount=Math.min(source.amount,foodCap(source.kind));});
      // Shadows on snow are blue-grey, not the brown of bare soil.
      shadowMaterial.color.set(value==='winter'?0x26303f:0x1b130c);
      clearTracks();
      if(value!=='winter')endRoosts();
      if(value!=='spring')endRival(true);else rival.nextAt=Math.max(rival.nextAt,freeTime+15);
      if(value!=='autumn')sharedBirds.forEach(function(bird){if(bird.free)bird.free.hoard=bird.free.caching=false;});
      if(value!=='winter')sharedBirds.forEach(function(bird){if(bird.free)bird.free.retrieve=bird.free.retrieving=false;});
      if(value!=='summer')sharedBirds.forEach(function(bird){var state=bird.free;if(state&&state.dustFrom>=0&&freeTime<state.dustTo-.5)state.dustTo=freeTime+.5;});
      if(value!=='spring'&&value!=='summer')sharedBirds.forEach(function(bird){var state=bird.free;if(!state)return;state.bathTrip=false;if(state.bathFrom>=0&&freeTime<state.bathTo-.3)state.bathTo=freeTime+.3;});
      birds.concat(sharedBirds).forEach(function(bird){bird.root.visible=!absent(bird)&&!bird.roostHidden;});
      // A resident leaving for the season gives up its perch.
      residents.forEach(function(bird){
        var move=bird.free.course[0];
        if(!absent(bird)||!(bird.perch||bird.perchOffset||(move&&move.perch)))return;
        if(bird.perch)bird.perch.occupant=null;
        if(move&&move.perch&&move.perch.occupant===bird)move.perch.occupant=null;
        bird.perch=null;bird.perchOffset=0;bird.free.course.length=0;
      });
      goldfinchDrab.value=value==='winter'?1:value==='autumn'?.55:value==='spring'?.3:0;
      var finch=sharedBirds.filter(function(bird){return bird.id==='americanGoldfinch';})[0];
      if(goldfinchDrab.value&&!drabReady&&finch){
        drabReady=true;
        finch.root.traverse(function(node){
          var mat=node.material;if(!mat||!mat.vertexColors||mat.userData.blDrab)return;
          mat.userData.blDrab=true;
          var previous=mat.onBeforeCompile,previousKey=typeof mat.customProgramCacheKey==='function'?mat.customProgramCacheKey.call(mat):'';
          mat.onBeforeCompile=function(shader,renderer){
            if(typeof previous==='function')previous.call(this,shader,renderer);
            shader.uniforms.blDrab=goldfinchDrab;
            var plumage=shader.fragmentShader.indexOf('awPlumageLocal')>=0;
            shader.fragmentShader='uniform float blDrab;\n'+shader.fragmentShader.replace('#include <lights_physical_fragment>',[
              '{vec3 c=diffuseColor.rgb;float yellow=smoothstep(.14,.34,min(c.r,c.g)-c.b)*smoothstep(.45,.62,c.g/max(c.r,.001));',
              'diffuseColor.rgb=mix(c,vec3(.165,.14,.06)*(.7+dot(c,vec3(.3,.6,.1))*.5),blDrab*yellow*.92);',
              // The male's black cap (painted a touch less blue than the wings)
              // fades to olive-brown; the wings stay black with pale bars.
              plumage?'#ifdef USE_COLOR\nif(vColor.b<.0114&&vColor.r<.0096&&vColor.g<.0106)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.085,.04),blDrab*.9);\n#endif':
                // The orange breeding bill turns dark grey.
                'if(c.r>.6&&c.g>.28&&c.g<.48&&c.b>.12&&c.b<.27)diffuseColor.rgb=mix(c,vec3(.09,.085,.08),blDrab*.85);',
              '}','#include <lights_physical_fragment>'].join('\n'));
          };
          mat.customProgramCacheKey=function(){return previousKey+'|birdlab-goldfinch-drab-v1';};
          mat.needsUpdate=true;
        });
      }
      updateContactShadows();
    }
    // The engine reports the hawk while it is airborne in free roam, else null.
    // A perched report ({flying:false}) only counts once the hawk has just
    // landed, so the hawk already sitting there on arrival is not mobbed.
    function setPredator(value){
      if(!(value&&Number.isFinite(value.x)&&Number.isFinite(value.y)&&Number.isFinite(value.z))){predator=null;perchedHawk=null;hawkAt=null;return;}
      hawkAt={x:value.x,y:value.y,z:value.z};
      if(value.flying!==false){predator={x:value.x,y:value.y,z:value.z};perchedHawk=null;return;}
      if(predator)perchedHawk={x:value.x,y:value.y,z:value.z,since:freeTime};
      predator=null;
    }
    function mobbers(){return residents.filter(function(bird){return mode==='free'&&bird.free&&bird.free.kind==='mob';}).length;}
    function planMobbing(bird,state,observer){
      if(!perchedHawk||MOBBERS.indexOf(bird.id)<0||freeTime-perchedHawk.since>12||state.mobbedAt===perchedHawk.since)return false;
      var toX=perchedHawk.x-bird.originX,toZ=perchedHawk.z-bird.originZ,range=Math.hypot(toX,toZ);
      if(range>7)return false;
      if(range<2.2){state.mobbedAt=perchedHawk.since;beginMob(state);return true;}
      if(bird.perch)return false;
      // Fly in when it is worth it, else walk; a blocked route is retried at the next decision.
      var stop=(range-1.8)/range,dx=toX*stop,dz=toZ*stop,kinds=range-1.8>.6?['flight','ground']:['ground'];
      for(var k=0;k<kinds.length;k++) {
        if(!isSafeRoute(bird,bird.originX+dx,bird.originZ+dz,kinds[k]==='flight',0,observer?observer.position:null,false))continue;
        state.mobbedAt=perchedHawk.since;state.kind=kinds[k];state.mobApproach=true;commitMove(bird,state,dx,dz,kinds[k],false,observer);return true;
      }
      return false;
    }
    // Scold from close range: loud, broadband calls that are easy to locate.
    function beginMob(state){state.mobApproach=false;state.kind='mob';state.elapsed=0;state.duration=4.5;state.alarm={at:freeTime,danger:.15,mob:true};if(feeding){state.food=null;state.target=null;}}
    function jayFeedingAt(source){
      return residents.some(function(other){return other.id==='blueJay'&&other.free.kind==='forage'&&other.free.food===source;});
    }
    function planFeeding(bird,state,observer){
      var diet=own(DIETS,bird.id)?DIETS[bird.id]:null;if(!diet)return false;
      var here=null,best=null,bestScore=0;
      feeding.sources.forEach(function(source){
        // Earthworms come up on wet ground, so rain draws worm-eaters to the lawn.
        var baseWeight=own(diet,source.kind)?diet[source.kind]:0;
        var weight=baseWeight*(wet&&source.kind==='worm'?2.2:1);if(!weight||source.amount<.12)return;
        if(state.avoid&&state.avoid.id===source.id&&freeTime<state.avoid.until)return;
        if(displacedByJay(bird)&&jayFeedingAt(source))return;
        var distance=Math.hypot(bird.originX-source.x,bird.originZ-source.z);
        var hereWeight=here&&own(diet,here.kind)?diet[here.kind]:0;
        if(distance<source.radius&&(!here||weight>hereWeight))here=source;
        var score=weight*source.amount/(1+distance*.35)*(.75+.5*randomChoice(state));
        if(score>bestScore){bestScore=score;best=source;}
      });
      // A bird already at a suitable food usually keeps feeding there.
      if(here&&(here===best||randomChoice(state)<.7)){
        state.kind='forage';state.food=here;state.duration=3.6+randomChoice(state)*2.4;
        // A bite was .08 with twelve residents; fifteen now share the same food.
        // Only the robin takes earthworms, so its bite is unchanged.
        here.amount=Math.max(0,here.amount-(here.kind==='worm'?.08:.064));return true;
      }
      if(!best)return false;
      for(var attempt=0;attempt<10;attempt++){
        var angle=randomChoice(state)*TAU,reach=Math.sqrt(randomChoice(state))*best.radius*.85;
        var dx=best.x+Math.cos(angle)*reach-bird.originX,dz=best.z+Math.sin(angle)*reach-bird.originZ,travel=Math.hypot(dx,dz);
        if(travel<.05)continue;
        var kind=travel>.45?'flight':'ground';
        if(isSafeRoute(bird,bird.originX+dx,bird.originZ+dz,kind==='flight',0,observer?observer.position:null,false)){
          state.kind=kind;state.target=best;commitMove(bird,state,dx,dz,kind,false,observer);return true;
        }
      }
      return false;
    }
    function setFeedingStudy(sources){
      if(disposed)return;
      var valid=[];
      if(Array.isArray(sources)){
        for(var i=0;i<sources.length;i++){
          var source=sources[i];
          if(!source||typeof source!=='object')continue;
          var sx=Number(source.x),sz=Number(source.z);
          if(!Number.isFinite(sx)||!Number.isFinite(sz))continue;
          var sr=Number(source.radius),sg=Number(source.regrow);
          valid.push({id:source.id,kind:source.kind,label:source.label,place:source.place,eat:source.eat,
            x:sx,z:sz,radius:Number.isFinite(sr)&&sr>0?sr:.4,regrow:Number.isFinite(sg)&&sg>=0?sg:0,amount:foodCap(source.kind)});
        }
      }
      feeding=valid.length?{sources:valid}:null;
      residents.forEach(function(bird){bird.free.food=null;bird.free.target=null;bird.free.avoid=null;bird.free.displaced=-1;});
    }
    function foodLevels(){
      return feeding?feeding.sources.map(function(source){return {id:source.id,kind:source.kind,label:source.label,amount:source.amount};}):[];
    }
    function randomChoice(state) {
      state.seed=(Math.imul(state.seed,1664525)+1013904223)>>>0;
      return state.seed/4294967296;
    }
    function preenAmount(state) {
      if(state.kind!=='preen')return 0;
      var weight=smooth(state.elapsed/.62)*(1-smooth((state.elapsed-state.duration+.66)/.66));
      if(state.preenExit>=0)weight=Math.min(weight,state.preenExitWeight*(1-smooth((state.elapsed-state.preenExit)/.48)));
      return weight;
    }
    function residentGaze(bird,scanning) {
      if(mode!=='free')return scanning;
      var weight=smooth(bird.free.alertness/.6)*.88;
      return scanning+(bird.free.watchYaw-scanning)*weight;
    }
    function observerResponse(bird,observer,dt) {
      var state=bird.free,position=observer&&observer.position,target=0,look=0,urgent=false;
      if(position&&Number.isFinite(position.x)&&Number.isFinite(position.z)) {
        var dx=bird.root.position.x-position.x,dz=bird.root.position.z-position.z,distance=Math.hypot(dx,dz);
        var speed=Math.min(2,Math.max(0,Number(observer.speed)||0)),approach=0;
        // Measure the observer's approach, not the bird's own movement. Walking
        // past or away is less disturbing than closing directly on a resident.
        if(state.hasObserver&&distance>.001) {
          approach=Math.max(0,Math.min(speed,((position.x-state.observerX)*dx+(position.z-state.observerZ)*dz)/(distance*dt)));
        }
        state.observerX=position.x;state.observerZ=position.z;state.hasObserver=true;
        var comfort=(bird.id==='grouse'?2.2:bird.id==='chickadee'?1.1:1.65)*(observer.crouching?.72:1)*(bird.perchOffset>1.5?.75:1);
        var notice=comfort*1.8+speed*.22,proximity=clamp((notice-distance)/(notice-comfort*.4));
        var intrusion=smooth((comfort*.65-distance)/(comfort*.65));
        target=clamp(proximity*(.45+.16*clamp(speed/1.65)+.42*clamp(approach/.9))+.65*intrusion);
        urgent=distance<comfort*.30;
        var bearing=Math.atan2(-dx,-dz)+(bird.model?0:Math.PI)-bird.root.rotation.y;
        look=Math.max(-.8,Math.min(.8,Math.atan2(Math.sin(bearing),Math.cos(bearing))));
      } else state.hasObserver=false;
      // Vigilance rises promptly but fades over several seconds. A stationary
      // observer at a respectful distance can watch the bird settle again.
      state.alertness+=(target-state.alertness)*(1-Math.exp(-dt/(target>state.alertness?.42:3.2)));
      state.watchYaw+=(look-state.watchYaw)*(1-Math.exp(-dt/.28));
      state.quietTime=state.alertness<.25?state.quietTime+dt:0;
      if(state.quietTime>1.5)state.escapeArmed=true;
      return state.cooldown===0&&state.alertness>.72&&(state.escapeArmed||urgent);
    }
    // A short free flight is still mostly direct. Any shallow correction is
    // checked with the same clearance as the straight route, and both its
    // heading and bank follow the actual tangent rather than an unrelated sway.
    function isSafeRoute(bird,x,z,flying,bend,observer,escaping,ends) {
      // A perch sits on a log or limb, so the stretch next to a perched end is
      // above the obstacle rather than through it.
      var fromPerch=!!(ends&&ends.from),toPerch=!!(ends&&ends.to);
      if(Math.hypot(x,z)>6.8||(!toPerch&&blocked(x,z,flying?.32:.15)))return false;
      var dx=x-bird.originX,dz=z-bird.originZ,length=Math.hypot(dx,dz),steps=Math.max(2,Math.ceil(length/.12));
      if(length<1e-6)return false;
      var rightX=dz/length,rightZ=-dx/length,previousRange=-1;
      // Even a calm bird should not plan a low flight or a feeding step
      // through the observer. If already crowded, permit only outward travel.
      var observerClearance=bird.id==='grouse'?.74:.60,startedInside=false;
      if(observer)previousRange=Math.hypot(bird.originX-observer.x,bird.originZ-observer.z);
      startedInside=observer&&previousRange<observerClearance;
      for(var i=1;i<=steps;i++) {
        var p=i/steps,correction=(bend||0)*Math.pow(Math.sin(Math.PI*p),2);
        var routeX=bird.originX+dx*p+rightX*correction,routeZ=bird.originZ+dz*p+rightZ*correction;
        var overPerch=(fromPerch&&Math.hypot(routeX-bird.originX,routeZ-bird.originZ)<.6)||(toPerch&&Math.hypot(routeX-x,routeZ-z)<.6);
        if(Math.hypot(routeX,routeZ)>6.8||(!overPerch&&blocked(routeX,routeZ,flying?.32:.15)))return false;
        if(observer) {
          var range=Math.hypot(routeX-observer.x,routeZ-observer.z);
          if((escaping||startedInside)&&range+1e-8<previousRange)return false;
          if(!escaping&&!startedInside&&range<observerClearance+.08)return false;
          previousRange=range;
        }
      }
      if(!toPerch)for(var other=0;other<residents.length;other++)if(residents[other]!==bird) {
        var position=residents[other].root.position;
        if(Math.hypot(x-position.x,z-position.z)<.32)return false;
      }
      return true;
    }
    function smoothIntegral(t,width) {
      if(t<=0)return 0;
      if(t>=width)return t-width*.5;
      var u=t/width;
      return width*(2.5*Math.pow(u,4)-3*Math.pow(u,5)+Math.pow(u,6));
    }
    function extraWingbeats(move,t) {
      var span=move.end-move.start+.12,elapsed=t-move.start+.12;
      // Integrate the burst rate analytically. It joins the cruise frequency
      // smoothly and leaves a retained phase offset instead of restarting a
      // wingbeat at takeoff, touchdown, or the next behavioral decision.
      return move.beatBoost*(smoothIntegral(elapsed,.20)-smoothIntegral(elapsed-(span-.30),.30));
    }
    function sampleFreeFlight(bird,move,t) {
      var out=bird.free.flightSample,u=clamp((t-move.start)/(move.end-move.start)),p=smooth(u);
      var length=Math.hypot(move.x,move.z),rightX=move.z/length,rightZ=-move.x/length;
      var bend=move.bend||0,correction=bend*Math.pow(Math.sin(Math.PI*p),2);
      var tangent=bend*Math.PI*Math.sin(TAU*p),curvature=bend*2*Math.PI*Math.PI*Math.cos(TAU*p);
      var tangentX=move.x+rightX*tangent,tangentZ=move.z+rightZ*tangent;
      var heading=Math.atan2(tangentX,tangentZ)+(bird.model?0:Math.PI);
      var turn=Math.atan2(Math.sin(heading-bird.baseYaw),Math.cos(heading-bird.baseYaw));
      var crest=bird.id==='grouse'?.38:bird.id==='chickadee'?.44:.42;
      var arc=smooth(u/crest)*smooth((1-u)/(1-crest));
      var progressRate=30*u*u*(1-u)*(1-u)/(move.end-move.start);
      var speed=Math.hypot(tangentX,tangentZ)*progressRate;
      var turnRate=length*curvature/(length*length+tangent*tangent)*progressRate;
      var approach=smooth((u-.58)/.27),settle=smooth((t-move.end)/.38);
      var launch=1-smooth(u/.36),grouse=bird.id==='grouse';
      out.x=move.x*p+rightX*correction;out.z=move.z*p+rightZ*correction;
      out.yaw=bird.baseYaw+turn*smooth(t/(move.turnDuration||move.start));
      out.lift=arc*move.height;out.u=u;out.airborne=t>=move.start&&t<move.end;
      out.bank=Math.max(-.16,Math.min(.16,-Math.atan2(speed*turnRate,9.81)))*arc;
      out.pitch=-arc*(.13*launch+.14*approach);
      out.opening=smooth((t-move.start+.16)/.30)*(1-smooth((t-move.end-.045)/.32));
      // Full supporting wings at contact, then a separate fold. Keep the toes
      // extended throughout that fold so they cannot curl back off the ground.
      out.landing=smooth((u-.57)/.26)*(1-smooth((t-move.end-.37)/.12));
      var flightEffort=(grouse?.76:.61)+move.effortBoost*launch+.08*approach;
      // The last power strokes give way to an outstretched braking wing.
      // Sustained downstrokes after the feet extend would clip the ground.
      var powerWindow=smooth((t-move.start+.02)/.14)*(1-smooth((u-.65)/.32));
      out.effort=.12+(flightEffort-.12)*powerWindow;
      out.tailFan=(grouse?.20:.10)+(grouse?.50:.30)*approach*(1-settle);
      out.scanReady=1-smooth((u-.55)/.25)*(1-smooth((t-move.end-.28)/.25));
      out.beat=extraWingbeats(move,t);
      return out;
    }
    // Shared by ordinary moves and feeding-study trips; draws from the same
    // seeded stream in the same order as the original inline planner.
    function commitMove(bird,state,dx,dz,kind,escape,observer,spot) {
      var kin=bird.kin||bird.id,flying=kind==='flight',chickadee=bird.id==='chickadee',cardinal=kin==='northernCardinal',hopper=cardinal||!!(RESIDENT_TUNING[kin]&&RESIDENT_TUNING[kin].hop);
      var localChickadee=chickadee&&!bird.model;
      var travel=Math.hypot(dx,dz),pace=bird.id==='grouse'?4:bird.id==='mourningDove'?3.5:3;
      // A perch flight also climbs or drops; the ground-to-ground timing is unchanged.
      var fromLift=bird.perchOffset||0,toLift=spot?spot.lift:0,ends={from:fromLift>0,to:!!spot};
      if(bird.perch){bird.perch.occupant=null;bird.perch=null;}
      if(spot)spot.occupant=bird;
      var duration=flying?Math.max(.9,(travel+Math.abs(toLift-fromLift)*.7)/pace):localChickadee?.36:hopper?1.3+randomChoice(state)*.35:bird.model?1.8+randomChoice(state)*.6:1.1+randomChoice(state)*.4;
      state.heading=Math.atan2(dx,dz)+(bird.model?0:Math.PI);
      var turning=Math.abs(Math.atan2(Math.sin(state.heading-bird.baseYaw),Math.cos(state.heading-bird.baseYaw)));
      var preparation=Math.max(.45,turning/2.8);
      var move={start:preparation,end:preparation+duration,x:dx,z:dz,kind:kind};
      if(fromLift||toLift){move.fromLift=fromLift;move.toLift=toLift;if(spot)move.perch=spot;}
      if(hopper&&!flying)move.hops=2;
      if(bird.model) {
        // Use the shared anatomy's reach: a longer foraging route earns
        // another pair of steps rather than stretching a fixed stride.
        move.steps=Math.max(4,Math.min(8,2*Math.ceil(travel/(bird.model.profile.walkReach*3))));
        if(turning>.015) {
          move.turnAngle=Math.atan2(Math.sin(state.heading-bird.baseYaw),Math.cos(state.heading-bird.baseYaw));
          move.turnSteps=2*Math.ceil(turning/.90);
          move.turnDuration=Math.max(.42,move.turnSteps*.22);
          preparation=Math.max(preparation,move.turnDuration+(flying?.18:.06));
          move.start=preparation;move.end=preparation+duration;
        }
      }
      if(flying) {
        // Flight variation uses the decision's retained seed, not random
        // numbers drawn during rendering. Doves keep particularly direct
        // routes, and a threatened bird minimizes sideways correction.
        var variation=(state.seed>>>8)%1024/1023;
        var bend=(variation-.5)*Math.min(.28,travel*.10)*(bird.id==='mourningDove'?.45:1)*(escape?.45:1);
        if(!isSafeRoute(bird,bird.originX+dx,bird.originZ+dz,true,bend,observer?observer.position:null,escape,ends))bend=0;
        move.bend=bend;
        move.height=(bird.id==='grouse'?.48:bird.id==='mourningDove'?.68:bird.id==='blueJay'?.59:chickadee?.36:.47)*
          Math.max(.84,Math.min(1.12,travel/2.2))*(escape?1.08:1);
        move.effortBoost=(bird.id==='grouse'?.16:.20)*(escape?1.12:1);
        move.beatBoost=(bird.id==='grouse'?.8:chickadee?1.1:hopper?1.4:bird.id==='blueJay'?.55:.65)*(escape?1.15:1);
      }
      state.course.push(move);
      state.duration=duration+preparation+.63;
      if(escape){
        state.cooldown=8+randomChoice(state)*4;state.escapeArmed=false;state.quietTime=0;
        // A bird bolting from danger alarms the residents around it.
        flushes.push({from:bird,x:bird.root.position.x,z:bird.root.position.z,gen:state.flushGen});state.flushGen=0;raiseAlarm(bird.root.position.x,bird.root.position.z);
      }
    }
    function beginFreeAction(bird,observer,escape) {
      var state=bird.free,prior=state.kind;
      if(state.course.length) {
        var completed=state.course[0];
        if(completed.kind==='flight')state.beatOffset+=extraWingbeats(completed,completed.end);
        bird.originX+=completed.x;bird.originZ+=completed.z;
        bird.baseYaw=state.heading;
        if(completed.fromLift||completed.toLift) {
          bird.perchOffset=completed.toLift;bird.perch=completed.perch||null;
          // Breeding-season birds hold a song perch longer.
          if(bird.perch)state.perchUntil=freeTime+(7+perchRandom(state)*14)*(seasonName==='spring'||seasonName==='summer'?1.5:1);
        }
      }
      state.course.length=0;state.elapsed=0;state.actionCount++;state.flocking=false;
      // A dust bath ends with this decision; a bird that bolts first rises out of the bowl.
      if(state.dustFrom>=0){if(freeTime<state.dustTo-.5)state.dustTo=freeTime+.5;if(freeTime>=state.dustTo)state.dustFrom=-1;}
      if(state.bathFrom>=0){if(freeTime<state.bathTo-.3)state.bathTo=freeTime+.3;if(freeTime>=state.bathTo)state.bathFrom=-1;}
      if(escape)state.bathTrip=state.afterBath=false;
      if(state.mobApproach&&!escape){beginMob(state);return;}
      if(bird.visitor){rivalDecides(bird,state,escape);return;}
      if(state.chasing){state.chasing=false;if(!escape){state.kind='rest';state.alarmed=false;state.duration=3.5;state.guardStart=freeTime;state.guardUntil=freeTime+3.5;return;}}
      if(bird===rival.owner&&!escape&&rival.phase==='landed'&&!rival.chased&&state.cooldown===0&&state.alertness<.42&&!state.roost&&!state.mobApproach&&chaseRival(bird,state,observer))return;
      state.mobApproach=false;
      if(state.roost&&continueRoost(bird,state,observer,escape))return;
      if(own(HOARDERS,bird.id)){if(escape)state.caching=state.retrieve=state.retrieving=false;else if(hoardCaching(bird,state,prior,observer))return;}
      if(bird.id==='robin'&&!escape&&robinBath(bird,state,prior,observer))return;
      if(bird.id==='easternBluebird'){if(escape)endHunt(state);else if(bluebirdHunt(bird,state,observer)){state.bout=state.actionCount;return;}}
      if(bird.id==='robin'){if(escape)endWorm(state);else if(robinWorms(bird,state,observer)){state.bout=state.actionCount;return;}}
      if(own(SCRATCHERS,bird.id)){if(escape)endScratch(state);else if(litterScratch(bird,state,observer)){state.bout=state.actionCount;return;}}
      if(bird.id==='grouse'){if(escape){state.drums=state.sneak=0;state.drumTrip=state.wary=state.slipping=state.sneaking=false;if(seasonName==='spring')endSong(bird);}else if(drummerSneaks(bird,state,observer)||drumDecides(bird,state,observer))return;}
      var choice=randomChoice(state),flyChance=bird.id==='grouse'?.12:bird.id==='blueJay'?.32:.25;
      // In steady rain birds sit tight: fewer flights, more rest and preening,
      // while robins keep working the ground. The same draws are reweighted,
      // so a dry woodland follows exactly its usual sequence.
      var robinWet=wet&&bird.id==='robin';
      var kind=escape?'flight':(prior==='ground'||prior==='flight')?(choice<(robinWet?.75:wet?.5:.65)?'forage':'rest'):
        choice<flyChance*(wet?.4:1)?'flight':choice<(robinWet?.35:wet?.45:.70)?'ground':choice<(robinWet?.85:wet?.72:.89)?'forage':'rest';
      // Hold and assess after a disturbance before resuming feeding; this also
      // avoids an automatic flight/forage/flight cycle beside a quiet observer.
      if(!escape&&(state.alertness>.42||state.cooldown>0))kind='rest';
      // Groom only when settled, with a refractory interval so it stays an
      // occasional maintenance behavior rather than a repeated idle loop.
      if(kind==='rest'&&bird.model&&state.alertness<.18&&state.cooldown===0&&freeTime>=state.preenAfter&&
          (choice>(wet?.8:.94)||((prior==='ground'||prior==='flight')&&choice>(wet?.6:.78))))kind='preen';
      // After a bath a bird preens its wet feathers.
      if(state.afterBath){state.afterBath=false;if(!escape&&bird.model&&state.alertness<.42&&state.cooldown===0)kind='preen';}
      state.kind=kind;state.alarmed=!!escape;
      state.preenExit=-1;state.preenExitWeight=0;
      if(feeding){state.food=null;state.target=null;}
      if(perchedHawk&&!escape&&kind!=='preen'&&planMobbing(bird,state,observer))return;
      // On a perch a bird rests, preens or watches, then flies back down.
      if(bird.perch&&!escape&&kind!=='preen') {
        if(freeTime>=state.perchUntil&&leavePerch(bird,state,observer))return;
        kind=state.kind='rest';
      }
      // A settled winter grouse may dive into the snow to roost; snowfall makes it likelier.
      if(kind==='rest'&&!escape&&!state.roost&&roostReady(bird)&&!bird.perch&&state.cooldown===0&&state.alertness<.3&&
          freeTime>=state.roostAfter&&roostRandom(state)<(wet?.7:.4)&&startRoost(bird,state,observer))return;
      if(kind==='rest'&&!escape&&dustReady(bird)&&!bird.perch&&state.cooldown===0&&state.alertness<.3&&state.dustFrom<0&&
          freeTime>=state.dustAfter&&dustRandom(state)<.5){startDust(bird,state);return;}
      if(feeding&&!escape&&kind!=='preen'&&kind!=='rest'&&planFeeding(bird,state,observer))return;
      if(kind==='preen') {
        state.preenSide=randomChoice(state)<.5?-1:1;
        state.duration=3.4+randomChoice(state)*1.3;
        state.preenAfter=freeTime+(18+randomChoice(state)*12)*(wet?.5:1);
        return;
      }
      if(escape)state.cooldown=2.2;
      if(kind==='ground'||kind==='flight') {
        var flying=kind==='flight',chickadee=bird.id==='chickadee',cardinal=bird.id==='northernCardinal',hopper=cardinal||!!(RESIDENT_TUNING[bird.id]&&RESIDENT_TUNING[bird.id].hop);
        var localChickadee=chickadee&&!bird.model;
        var angle=bird.baseYaw+(bird.model?0:Math.PI),found=false,dx=0,dz=0;
        var pull=escape?null:flockPull(bird);
        if(pull!==null)angle=pull;
        if(flying&&!escape&&!(flockActive()&&flockMember(bird))) {
          var spot=choosePerch(bird,state,observer?observer.position:null);
          if(spot){commitMove(bird,state,spot.x-bird.originX,spot.z-bird.originZ,'flight',false,observer,spot);return;}
        }
        if(escape&&observer&&observer.position)angle=Math.atan2(bird.originX-observer.position.x,bird.originZ-observer.position.z);
        for(var attempt=0;attempt<24;attempt++) {
          var bearing=angle+(randomChoice(state)-.5)*(attempt<8?(escape?.75:pull!==null?.9:flying?3.2:1.3):TAU);
          var distance=flying?(escape?2.4:hopper?.95:1.3)+randomChoice(state)*(hopper&&!escape?.85:1.5):
            localChickadee?.055+randomChoice(state)*.045:hopper?.14+randomChoice(state)*.12:.13+randomChoice(state)*.10;
          dx=Math.sin(bearing)*distance;dz=Math.cos(bearing)*distance;
          if(escape&&observer&&observer.position) {
            var awayX=bird.originX-observer.position.x,awayZ=bird.originZ-observer.position.z;
            // If cover blocks the direct escape, permit a tangential route but
            // never choose a fallback that crosses or approaches the observer.
            if(dx*awayX+dz*awayZ<0)continue;
          }
          if(isSafeRoute(bird,bird.originX+dx,bird.originZ+dz,flying,0,observer?observer.position:null,escape,bird.perch?{from:true}:null)){found=true;break;}
        }
        if(found){commitMove(bird,state,dx,dz,kind,escape,observer);if(flying&&!escape)flockDeparts(bird,dx,dz);return;}
        state.kind='rest';state.alarmed=false;
      }
      state.duration=state.kind==='forage'?3.1+randomChoice(state)*1.8:1.8+randomChoice(state)*3.4;
    }
    // visitSeed, when given, makes this free-roam visit a different day.
    function setMode(value,visitSeed) {
      if(disposed||(value!=='guided'&&value!=='free')||value===mode)return;
      mode=value;freeTime=0;
      sharedBirds.forEach(function(bird){bird.puff=0;});
      var baseSeed=Number.isFinite(visitSeed)&&visitSeed>0?visitSeed>>>0:(Number(options.seed)||17391);
      endRival(true);rival.seed=(baseSeed^1597334677)>>>0||1;rival.nextAt=25+rivalRandom()*35;jayCache.seed=(baseSeed^2135587861)>>>0||1;jayCache.spots=[];drum.seed=(baseSeed^3735928559)>>>0||1;drum.log=null;drum.nextAt=10+drumRandom()*20;
      flushes.length=0;latestAlarm=null;songPerches.forEach(function(spot){spot.occupant=null;});roostHoleUntil=-1;if(roostHole)roostHole.visible=false;dustBowlUntil=-1;if(dustBowl){dustBowl.visible=false;root.remove(dustBowl);}sprays.forEach(function(fx){fx.life.fill(0);fx.burst=-1;fx.points.visible=false;root.remove(fx.points);});
      flock.seed=(baseSeed^2654435769)>>>0||1;flock.shiftAt=0;shower.base=baseSeed;shower.count=0;rainEndedAt=-1;if(wormMesh){wormMesh.visible=false;root.remove(wormMesh);}
      residents.forEach(function(bird,index) {
        bird.originX=bird.guided.x;bird.originZ=bird.guided.z;bird.baseYaw=bird.guided.yaw;bird.perch=null;bird.perchOffset=0;
        var state=bird.free;state.seed=(baseSeed+Math.imul(index+1,2654435761))>>>0;
        state.perchSeed=(state.seed^1540483477)>>>0;state.perchUntil=0;state.roostSeed=(state.seed^3266489917)>>>0;state.dustSeed=(state.seed^1540483477^2246822507)>>>0;state.dustAfter=25+dustRandom(state)*30;state.dustFrom=state.dustTo=-1;state.bathSeed=(state.seed^668265263)>>>0;state.bathAfter=30+bathRandom(state)*30;state.bathFrom=state.bathTo=-1;state.bathTrip=state.afterBath=false;state.bathVia=0;state.shakeAt=state.shakeFrom=-1;state.huntSeed=(state.seed^1013904223)>>>0;state.huntAfter=20+huntRandom(state)*25;state.hunt=0;state.huntPhase='';state.bout=-1;state.huntPerch=null;state.wormSeed=(state.seed^2869860233)>>>0;state.wormAfter=8+wormRandom(state)*20;endWorm(state);state.scratchSeed=(state.seed^3735928559)>>>0;state.scratchAfter=6+scratchRandom(state)*18;endScratch(state);state.roost=null;state.roostAfter=20+roostRandom(state)*25;bird.roostHidden=false;bird.root.visible=!absent(bird);state.flushAt=-1;state.flushGen=0;state.startledAt=-1;state.followAt=-1;state.flocking=false;
        if(state.attention){state.attention.seed=(state.seed^2246822507)>>>0;state.attention.slot=-1;}
        state.elapsed=0;state.kind=index%2?'forage':'rest';state.duration=3.1+randomChoice(state)*2;
        state.course.length=0;state.cooldown=0;state.actionCount=0;state.alarmed=false;
        state.alertness=0;state.watchYaw=0;state.hasObserver=false;state.escapeArmed=true;state.quietTime=0;state.beatOffset=0;
        state.preenAfter=5+index*1.1;state.preenSide=1;state.preenExit=-1;state.preenExitWeight=0;state.freezeAfter=0;state.alarm=null;state.hoard=state.caching=state.retrieve=state.retrieving=false;state.drums=0;state.drumTrip=false;state.drumStart=-1;state.wary=state.slipping=state.sneaking=false;state.sneak=0;
        state.food=null;state.target=null;state.avoid=null;state.displaced=-1;
      });
      if(feeding)feeding.sources.forEach(function(source){source.amount=foodCap(source.kind);});
      clearTracks();
      update(0,0);
    }
    function advanceFree(dt,observer) {
      freeTime+=dt;
      if(flockActive()&&freeTime>=flock.shiftAt){
        var leader=flockLeader();
        if(leader){var wa=flockRandom()*TAU,wr=1.2+flockRandom()*3.4;flock.x=Math.sin(wa)*wr;flock.z=Math.cos(wa)*wr;}
        flock.shiftAt=freeTime+25+flockRandom()*20;
      }
      if(feeding) {
        // Wet ground brings earthworms up, so the lawn restocks faster in rain.
        feeding.sources.forEach(function(source){source.amount=Math.min(foodCap(source.kind),source.amount+source.regrow*(wet&&source.kind==='worm'?3:1)*foodGrow(source.kind)*dt);});
        residents.forEach(function(jay){
          if(jay.id!=='blueJay'||jay.free.kind!=='forage'||!jay.free.food)return;
          residents.forEach(function(other){
            var state=other.free;
            if(other===jay||!displacedByJay(other)||state.kind!=='forage'||state.food!==jay.free.food||state.course.length)return;
            state.avoid={id:state.food.id,until:freeTime+8};state.displaced=freeTime;state.elapsed=Math.max(state.elapsed,state.duration);
          });
        });
      }
      advanceRival(observer);
      residents.forEach(function(bird) {
        if(absent(bird))return;
        var state=bird.free;state.cooldown=Math.max(0,state.cooldown-dt);
        var near=observerResponse(bird,observer,dt);
        if(state.shakeAt>=0){
          if(freeTime-state.shakeAt>12||state.roost||bird.roostHidden)state.shakeAt=-1;
          else if(freeTime>=state.shakeAt&&!state.course.length&&state.kind!=='freeze'&&state.kind!=='mob'&&state.alertness<=.42){
            // Stop pecking or preening for the shake itself; the next action is a preen.
            state.shakeFrom=freeTime;state.shakeAt=-1;endWorm(state);endScratch(state);state.kind='rest';state.elapsed=0;state.duration=.9;if(feeding){state.food=null;state.target=null;}if(bird.model)state.afterBath=true;
          }
        }
        // A hawk crossing low over the clearing: small birds freeze where they
        // stand and watch the sky rather than flush. Closer passes hold them
        // longer and raise a stronger alarm. No random draw is spent here.
        if(predator&&state.kind!=='freeze'&&state.kind!=='preen'&&state.kind!=='roost'&&!state.course.length&&freeTime>=state.freezeAfter) {
          var hawkRange=Math.hypot(bird.originX-predator.x,bird.originZ-predator.z),hawkHeight=predator.y-height(bird.originX,bird.originZ);
          if(hawkRange<9&&hawkHeight<10) {
            var danger=clamp(1-hawkRange/9);
            state.kind='freeze';state.elapsed=0;state.duration=2.6+danger*2;state.freezeAfter=freeTime+state.duration+5;
            state.alarm={at:freeTime,danger:danger};raiseAlarm(bird.originX,bird.originZ);
            if(feeding){state.food=null;state.target=null;}
          }
        }
        if(state.kind==='preen'&&state.preenExit<0&&state.alertness>.30) {
          state.preenExitWeight=preenAmount(state);state.preenExit=state.elapsed;
        }
        // Finish a planted step or an airborne arc before making a new route;
        // react immediately from a quiet pose without teleporting mid-stride.
        var pecking=state.kind==='forage'?Math.max(pulse(state.elapsed,.65,.8),pulse(state.elapsed,1.85,.75)):0;
        if(bird.id==='grouse'&&drummerWatch(bird,state,observer)){}
        else if(near&&!state.course.length&&state.elapsed>.15&&pecking<.001&&preenAmount(state)<.001)beginFreeAction(bird,observer,true);
        // A hawk settling beside a perched songbird sends it off the limb; mobbers stay to scold.
        else if(bird.perch&&!predator&&hawkAt&&MOBBERS.indexOf(bird.id)<0&&!state.course.length&&state.cooldown===0&&preenAmount(state)<.001&&
          Math.hypot(hawkAt.x-bird.root.position.x,hawkAt.y-bird.root.position.y,hawkAt.z-bird.root.position.z)<1.5)
          beginFreeAction(bird,{position:{x:hawkAt.x,y:hawkAt.y,z:hawkAt.z}},true);
        else if(state.flushAt>=0&&freeTime>=state.flushAt) {
          // Flushing with a neighbor, away from the observer or else from the bird that bolted.
          if(freeTime-state.flushAt>2.5||state.cooldown>0||state.kind==='freeze'||state.kind==='mob'){state.flushAt=-1;state.flushGen=0;}
          else if(!state.course.length&&pecking<.001&&preenAmount(state)<.001) {
            state.flushAt=-1;
            beginFreeAction(bird,observer&&observer.position?observer:{position:{x:state.flushX,y:0,z:state.flushZ}},true);
          }
        }
        else if(state.followAt>=0&&freeTime>=state.followAt) {
          // A flock member follows the leader a moment after it flies.
          if(!flockActive()||freeTime-state.followAt>4||state.cooldown>0||state.alertness>.42||state.kind==='freeze'||state.kind==='mob'||bird.perch)state.followAt=-1;
          else if(!state.course.length&&pecking<.001&&preenAmount(state)<.001){state.followAt=-1;followFlock(bird,state,observer);}
        }
        state.elapsed+=dt;
        if(state.kind==='preen'&&state.preenExit>=0&&state.elapsed-state.preenExit>=.48) {
          // Finish raising the head before choosing the outward departure.
          if(near)beginFreeAction(bird,observer,true);
          else {state.kind='rest';state.elapsed=0;state.duration=.75;}
        }
        if(state.elapsed>=state.duration) {
          var remaining=state.elapsed-state.duration;
          beginFreeAction(bird,observer,near);state.elapsed=remaining;
        }
      });
      // Alarm spreads: residents near a bolting bird look up and stop feeding,
      // and the closest flush with it. Two waves pass it on; a third only startles.
      while(flushes.length) {
        var flush=flushes.shift();
        residents.forEach(function(other) {
          if(other===flush.from||absent(other))return;
          var state=other.free,range=Math.hypot(other.root.position.x-flush.x,other.root.position.z-flush.z);
          if(range>4.5||state.kind==='freeze'||state.kind==='mob'||state.kind==='roost')return;
          state.startledAt=freeTime;state.quietTime=0;
          state.alertness=Math.max(state.alertness,.30+.38*(1-range/4.5));
          if(flush.gen<2&&range<(flush.gen?1.1:1.8)&&state.cooldown===0&&state.flushAt<0) {
            state.flushAt=freeTime+.12+range*.16;state.flushGen=flush.gen+1;state.flushX=flush.x;state.flushZ=flush.z;
          }
        });
      }
    }
    function update(time,dt,observer) {
      if (disposed) return;
      if (!Number.isFinite(time)) time = 0;
      var safeDt = Number.isFinite(dt) && dt > 0 ? Math.min(dt, .1) : 0;
      if(mode==='free'&&safeDt>0)advanceFree(safeDt,observer);
      if(safeDt>0)songClock+=safeDt;
      birds.forEach(function (bird) {
        var autonomous=mode==='free',t=autonomous?bird.free.elapsed:((time + bird.phase) % PERIOD + PERIOD) % PERIOD, chickadee = bird.id === 'chickadee';
        var course=autonomous?bird.free.course:moves;
        var x = 0, z = 0, lift = 0, wingOpen = 0, active = null, yaw = bird.baseYaw, movePhase = 0, bank = 0;
        var activeStartX = 0, activeStartZ = 0, freeFlight = null;
        for (var i = 0; i < course.length; i++) {
          var move = course[i], startX = i ? course[i - 1].x : 0, startZ = i ? course[i - 1].z : 0;
          var preparation=autonomous?move.start:.45;
          if (t >= move.end) { x = move.x; z = move.z; }
          if (t > move.start - preparation && t < move.end + .45) {
            var u = clamp((t - move.start) / (move.end - move.start)), traveling = t >= move.start && t <= move.end;
            var envelope = smooth((t - move.start + preparation) / preparation) * smooth((move.end + .45 - t) / .45);
            var heading = Math.atan2(-(move.x - startX), -(move.z - startZ));
            yaw += Math.atan2(Math.sin(heading - yaw), Math.cos(heading - yaw)) * envelope;
            if (traveling) {
              var progress = smooth(u); x = startX + (move.x - startX) * progress; z = startZ + (move.z - startZ) * progress;
              active = move; movePhase = u; activeStartX = startX; activeStartZ = startZ;
              if (move.kind === 'flight') {
                lift = Math.pow(Math.sin(Math.PI * u), 2) * (chickadee ? .36 : .47);
                var curve = Math.pow(Math.sin(Math.PI * u), 2) * .055;
                x += curve; bank = -.12 * Math.sin(TAU * u) * Math.pow(Math.sin(Math.PI * u), 2);
              } else if (chickadee) lift = Math.pow(Math.sin(Math.PI * u), 2) * .036;
            }
            if (move.kind === 'flight') wingOpen = smooth((t - move.start + .16) / .34) * smooth((move.end + .22 - t) / .40);
          }
          if(autonomous&&t>=move.end)yaw=bird.free.heading;
        }
        if(autonomous&&course.length&&course[0].kind==='flight') {
          freeFlight=sampleFreeFlight(bird,course[0],t);
          x=freeFlight.x;z=freeFlight.z;lift=freeFlight.lift;yaw=freeFlight.yaw;
          wingOpen=freeFlight.opening;bank=freeFlight.bank;movePhase=freeFlight.u;
        }
        var peck = autonomous?(bird.free.kind==='forage'?Math.max(pulse(t,.65,.8),pulse(t,1.85,.75)):0):
          Math.max(pulse(t, 7.1, .8), pulse(t, 9.1, .65), pulse(t, 26.7, .7), pulse(t, 28.9, .75));
        var flight = active && active.kind === 'flight', groundMove = active && active.kind === 'ground';
        bird.altitude = lift; bird.root.position.set(bird.originX + x, height(bird.originX + x, bird.originZ + z) + lift, bird.originZ + z);
        bird.root.rotation.y = yaw; bird.body.position.y = .098 - peck * .024;
        bird.body.rotation.set(-peck * .91 + wingOpen * .17 - (freeFlight?freeFlight.pitch:0), 0, bank);
        var groundAttention = groundMove ? smooth(movePhase / .17) * smooth((1 - movePhase) / .17) : 0;
        bird.head.rotation.set(-peck * .37 - wingOpen * .12 + (freeFlight?freeFlight.pitch*.8:0), (1 - peck) * (1 - wingOpen) *
          (1 - groundAttention) * residentGaze(bird,scanYaw(autonomous?(freeTime+bird.phase)%PERIOD:t)) * (chickadee ? 1.08 : 1), -bank * .6);
        bird.tail.rotation.set(peck * .24 - wingOpen * .12 + .025 * Math.sin(TAU * (autonomous?freeTime:t) / 11) - (freeFlight?freeFlight.landing*wingOpen*.10:0), 0, 0);
        var beat = autonomous?TAU*((chickadee?11:7)*(freeTime+bird.phase)+bird.free.beatOffset+(freeFlight?freeFlight.beat:0)):TAU*(chickadee?11:7)*t;
        // Fast supporting downstroke; recovery flexes the hand with a small lag.
        var stroke = (Math.sin(beat) + .18 * Math.sin(beat * 2)) * (freeFlight?freeFlight.effort/.75:1);
        bird.wings.forEach(function (wing) {
          var fold = 1 - wingOpen;
          // Nested shafts turn aft as the shoulder rolls their upper surfaces
          // out against the flank. Feather lengths stay rigid during folding.
          wing.root.position.x = wing.side * (.027 + fold * .002);
          wing.root.rotation.set(0, -wing.side * fold * 1.48,
            wing.side * (-fold * 1.42 + wingOpen * (.13 + stroke * .79)), 'ZYX');
          wing.wrist.position.x = .058 - fold * .018;
          wing.wrist.position.z = .002 - fold * .014;
          wing.wrist.rotation.set(0, -(1 - wingOpen) * .15, wingOpen * (.14 + Math.sin(beat - .38) * .28));
          wing.meshes.forEach(function (mesh) { nestFeathers(mesh, fold); });
        });
        var footTuck = flight ? smooth(movePhase / .16) * smooth((1 - movePhase) / .24) : 0;
        bird.feet.forEach(function (foot, index) {
          var stepLift = 0;
          foot.position.x = (index ? 1 : -1) * .015;
          foot.position.z = -.002 + footTuck * .010;
          if (groundMove && !chickadee) {
            // Six alternating swings. A completed swing fixes its world-space
            // foothold until the next lift; only the body advances in stance.
            // Interior footholds sit at mid-stance, keeping the hips over the
            // support foot. The last pair closes exactly at the resting stance.
            var footProgress = 0;
            for (var stepIndex = index; stepIndex < 6; stepIndex += 2) {
              var stepStart = stepIndex / 6, stepEnd = (stepIndex + 1) / 6;
              var targetProgress = stepIndex >= 4 ? 1 : smooth((stepIndex + 1.5) / 6);
              if (movePhase < stepStart) break;
              if (movePhase >= stepEnd) { footProgress = targetProgress; continue; }
              var swing = (movePhase - stepStart) * 6;
              footProgress += (targetProgress - footProgress) * smooth(swing);
              stepLift = Math.pow(Math.sin(Math.PI * swing), 2) * .020;
              break;
            }
            var stanceX = activeStartX + (active.x - activeStartX) * footProgress - x;
            var stanceZ = activeStartZ + (active.z - activeStartZ) * footProgress - z;
            foot.position.x += (Math.cos(yaw) * stanceX - Math.sin(yaw) * stanceZ) / bird.scale;
            foot.position.z += (Math.sin(yaw) * stanceX + Math.cos(yaw) * stanceZ) / bird.scale;
          }
          var footX = bird.root.position.x + bird.scale * (Math.cos(yaw) * foot.position.x + Math.sin(yaw) * foot.position.z);
          var footZ = bird.root.position.z + bird.scale * (-Math.sin(yaw) * foot.position.x + Math.cos(yaw) * foot.position.z);
          var slopeOffset = (height(footX, footZ) - height(bird.root.position.x, bird.root.position.z)) / bird.scale;
          foot.position.y = slopeOffset + stepLift + footTuck * .027;
          foot.rotation.x = footTuck * .65;
        });
        if (groundMove && !chickadee) bird.body.position.y += Math.sin(movePhase * TAU * 6) * Math.sin(Math.PI * movePhase) * .002;
        bird.behavior = flight ? (movePhase < .18 ? 'Taking flight' : movePhase > .78 ? 'Alighting' : 'Short flight') :
          groundMove ? (chickadee ? 'Hopping' : 'Scurrying') : peck > .05 ? 'Foraging' : freeFlight&&wingOpen>.05?'Settling wings':'Scanning';
      });
      sharedBirds.forEach(function(bird) { updatePlumage(bird,safeDt);updateSharedBird(bird,time); });
      dustCloud(mode==='free'?safeDt:0);splashCloud(mode==='free'?safeDt:0);scratchLitter(mode==='free'?safeDt:0);wormStrand();
      updateTracks(safeDt);
      if(roostHole)roostHole.visible=mode==='free'&&seasonName==='winter'&&freeTime<roostHoleUntil;
      if(dustBowl){dustBowl.visible=mode==='free'&&seasonName==='summer'&&freeTime<dustBowlUntil;var grown=.35+.65*smooth((freeTime-dustBowlFrom)/3);dustBowl.scale.set(grown,grown*.8,1);}
      if(mode==='free')residents.forEach(function(bird) {
        var state=bird.free,course=state.course[0];
        if(state.alarmed&&course&&state.elapsed<course.start)bird.behavior='Alert — preparing to move away';
        else if(!course&&bird.behavior==='Scanning') {
          if(state.flushAt>=0)bird.behavior='Alert — a neighbor took flight';
          else if(state.startledAt>=0&&freeTime-state.startledAt<3&&state.alertness>.30)bird.behavior='Alert — startled by a fleeing bird';
          else if(state.alertness>.30)bird.behavior='Watching the observer';
          else if(state.cooldown>0)bird.behavior='Settling after disturbance';
          else if(state.kind==='forage')bird.behavior='Searching for food';
          else if(wet&&state.kind==='rest')bird.behavior=absentIds===SEASON_ABSENT.winter?'Sitting tight in the snow':'Sitting tight in the rain';
          else if(state.kind==='freeze')bird.behavior='Freezing as the hawk passes';
          else if(state.kind==='mob')bird.behavior='Mobbing the perched hawk';
        }
        if(state.mobApproach&&course)bird.behavior='Moving in to mob the hawk';
        if(state.flocking&&course&&course.kind==='flight'&&!state.alarmed&&state.elapsed>=course.start&&state.elapsed<course.end)bird.behavior='Flying with the winter flock';
        if(state.roost){
          if(state.roost.phase==='under')bird.behavior='Roosting under the snow';
          else if(state.roost.phase==='burst'&&course&&course.kind==='flight')bird.behavior='Flying out of its snow roost';
          else if(course&&course.kind==='flight'&&state.elapsed>=course.start)bird.behavior='Flying into the snow to roost';
        }
        if(!course&&bird.perch&&bird.behavior==='Scanning')bird.behavior=bird.perch.high?'Scanning from a dead oak limb':'Scanning from a fallen log';
        if(state.hoard&&course&&course.kind==='flight'&&!state.alarmed&&state.elapsed>=course.start&&state.elapsed<course.end)bird.behavior=bird.id==='blueJay'?'Flying off with an acorn to hide it':'Flying off with a seed to store it';
        if(state.caching&&!course&&state.alertness<=.30)bird.behavior=bird.id==='blueJay'?'Hiding an acorn under the leaves':bird.perch?'Tucking a seed into the bark':'Tucking a seed under the leaves';
        if(!course&&state.dustFrom>=0&&freeTime<state.dustTo-.5&&state.alertness<=.30)bird.behavior='Dust bathing to clean its feathers';
        if(!course&&state.bathFrom>=0&&freeTime<state.bathTo-.3&&state.alertness<=.30)bird.behavior='Bathing at the pond edge';
        if(!course&&state.shakeFrom>=0&&freeTime-state.shakeFrom<.7)bird.behavior='Shaking off the rain';
        if(inBout(state)&&state.huntPhase==='watch'&&!course&&bird.perch&&state.alertness<=.30&&bird.behavior!=='Settling wings')bird.behavior='Perched, searching the ground for insects';
        if(inBout(state)&&state.huntPhase==='pounce'&&course&&course.kind==='flight'&&!state.alarmed&&state.elapsed>=course.start&&state.elapsed<course.end)bird.behavior='Pouncing on an insect';
        else if(inBout(state)&&state.huntPhase==='pounce'&&!state.alarmed&&!bird.perch&&(!course||state.elapsed>=course.end))bird.behavior='Catching an insect';
        if(inBout(state)&&state.huntPhase==='grab'&&!course&&state.alertness<=.30)bird.behavior='Catching an insect';
        if(inBout(state)&&state.wormPhase==='run'&&course&&course.kind==='ground'&&!state.alarmed&&state.elapsed>=(course.turnSteps?Math.min(course.start,course.turnDuration):course.start))bird.behavior='Running a few steps, then stopping';
        if(inBout(state)&&state.wormPhase==='look'&&!course&&state.wormFrom>=0&&state.alertness<=.30)bird.behavior='Head cocked, searching the ground for worms';
        if(inBout(state)&&state.wormPhase==='tug'&&!course&&state.wormFrom>=0&&state.alertness<=.30)bird.behavior=freeTime-state.wormFrom<.25+state.wormPull?'Pulling up an earthworm':'Eating an earthworm';
        if(inBout(state)&&state.scratchPhase==='scratch'&&!course&&state.scratchFrom>=0&&state.alertness<=.30)bird.behavior=freeTime-state.scratchFrom-.15<state.scratchCycles*SCRATCH_CYCLE?(seasonName==='winter'?'Scratching in the snow with both feet':'Scratching in the leaf litter with both feet'):'Eating what it scratched up';
        if(inBout(state)&&state.scratchPhase==='hop'&&course&&course.kind==='ground'&&!state.alarmed)bird.behavior='Hopping to a fresh spot to scratch';
        if(state.bathTrip&&course&&course.kind==='flight'&&!state.alarmed&&state.elapsed>=course.start&&state.elapsed<course.end)bird.behavior='Flying to the pond to bathe';
        if(state.wary&&!course&&bird.perch&&!/^Drumming/.test(bird.behavior))bird.behavior='Alert — frozen still on its drumming log';
        if(state.slipping&&course)bird.behavior='Hopping off the back of its log';
        if(state.sneaking&&course)bird.behavior='Walking quietly away from the observer';
        if(state.drumTrip&&course&&course.kind==='flight'&&!state.alarmed&&state.elapsed>=course.start&&state.elapsed<course.end)bird.behavior='Flying to its drumming log';
        if(state.retrieve&&course&&course.kind==='flight'&&!state.alarmed&&state.elapsed>=course.start&&state.elapsed<course.end)bird.behavior='Flying to a seed it stored in autumn';
        if(state.retrieving&&!course&&state.alertness<=.30)bird.behavior=state.elapsed<state.duration*.5?'Pulling a stored seed from the bark':'Eating a seed it stored in autumn';
        if(!course&&bird.puff>.6&&bird.behavior==='Scanning')bird.behavior='Scanning, feathers fluffed against the cold';
        if(state.chasing&&course&&course.kind==='flight'&&state.elapsed>=course.start-.3)bird.behavior='Flying at a rival '+state.chasing;
        else if(!course&&state.guardUntil>freeTime&&bird.behavior==='Scanning')bird.behavior='Scanning its patch after the chase';
        if(course&&course.kind==='flight'&&!state.alarmed&&!state.hoard&&!state.retrieve&&!state.drumTrip&&!state.slipping&&state.huntPhase!=='pounce'&&(course.fromLift||course.toLift)&&state.elapsed>=course.start&&state.elapsed<course.end)
          bird.behavior=course.toLift>course.fromLift?'Flying up to a perch':'Flying down from a perch';
        if(feeding&&!state.alarmed) {
          if(state.displaced>=0&&freeTime-state.displaced<2.5)bird.behavior='Displaced by a blue jay';
          else if(course&&state.target)bird.behavior=(course.kind==='flight'?'Flying to ':'Moving to ')+state.target.place;
          else if(!course&&state.food&&state.kind==='forage'&&state.alertness<=.30)bird.behavior=state.food.eat;
        }
      });
      updateContactShadows();
    }
    function classifyBehaviorCode(text) {
      var b = String(text || '');
      if (/Freezing as the hawk/.test(b)) return 'freezing';
      if (/Mobbing the perched hawk|mob the hawk/.test(b)) return 'mobbing';
      if (/Sitting tight in the (rain|snow)/.test(b)) return 'sheltering';
      if (/Preening|^Dust bathing|^Bathing|^Shaking off/.test(b)) return 'preening';
      if (/^Calling|^Drumming/.test(b)) return 'calling';
      if (/Foraging|Searching for food|searching|^Eating|^Pulling|^Scratching|^Taking acorns|^Hiding an acorn|^Tucking a seed|^Pouncing on|^Catching an insect/.test(b)) return 'foraging';
      if (/flight|Flying|Hopping|Walking|Scurrying|^Running|Alighting|Moving|Turning to move|Settling wings|^Displaced/.test(b)) return 'moving';
      if (/^Scanning|Watching the observer|Alert|^Settling after/.test(b)) return 'vigilance';
      return '';
    }
    function snapshot() {
      return birds.concat(sharedBirds).filter(function (bird) { return !absent(bird)&&!bird.visitor; }).map(function (bird) { return { id: bird.id, name: bird.name, scientificName: bird.scientificName,
        behavior: bird.behavior, behaviorCode: classifyBehaviorCode(bird.behavior), position: bird.root.position.toArray(), altitude: bird.altitude, heading:bird.root.rotation.y,
        alertness:mode==='free'?bird.free.alertness:0,recovering:mode==='free'&&bird.free.cooldown>0,perched:mode==='free'&&bird.perch?true:undefined,roosting:mode==='free'&&bird.free.roost&&bird.free.roost.phase==='under'?true:undefined,plumage:bird.puff?Math.round(bird.puff*100)/100:undefined,proclaiming:mode==='free'&&bird.free.guardUntil>freeTime?bird.free.guardStart:mode==='free'&&bird.free.drumStart>=0&&freeTime-bird.free.drumStart<2?bird.free.drumStart:undefined,
        food:mode==='free'&&feeding&&bird.free.food&&bird.free.kind==='forage'&&!bird.free.course.length?{kind:bird.free.food.kind,source:bird.free.food.id,label:bird.free.food.eat}:undefined,
        alarm:mode==='free'&&(bird.free.kind==='freeze'||bird.free.kind==='mob')&&bird.free.alarm?{at:bird.free.alarm.at,danger:bird.free.alarm.danger,mob:!!bird.free.alarm.mob}:undefined }; });
    }
    function getFocus(id, out) {
      if (disposed || (own(absentIds, id) && absentIds[id])) return null;
      var target = out || new THREE.Vector3();
      for (var i = 0; i < birds.length; i++) if (birds[i].id === id) {
        root.updateMatrixWorld(true); return birds[i].body.getWorldPosition(target);
      }
      for (var j = 0; j < sharedBirds.length; j++) if (sharedBirds[j].id === id) {
        if (sharedBirds[j].roostHidden) return null;
        root.updateMatrixWorld(true); return sharedBirds[j].body.getWorldPosition(target);
      }
      return null;
    }
    function dispose() {
      if (disposed) return; disposed = true;
      if (root.parent) root.parent.remove(root);
      else if (scene && typeof scene.remove === 'function') scene.remove(root);
      resources.forEach(function (resource) { resource.dispose(); });
      resources.length = 0;
      sharedPlumageWrapped.clear();
      sharedBirds.forEach(function(bird) { bird.model.dispose(); });
    }
    update(0);
    // True when the resident uses the shared model (it faces +Z, unlike the local fallback).
    function isShared(id) { return sharedBirds.some(function(bird) { return bird.id === id; }); }
    // Samples the deterministic guided course at each bird's feeding times,
    // then restores the caller's time. Guided updates hold no history.
    function guidedForageSpots(restoreTime) {
      if(disposed||mode!=='guided')return [];
      var spots=[],times=Object.create(null);
      sharedBirds.forEach(function(bird){
        var extra=own(RESIDENT_TUNING,bird.id)?RESIDENT_TUNING[bird.id]:null;
        times[bird.id]=[extra?extra.forage[0]:bird.id==='grouse'?10.1:bird.id==='blueJay'?10.4:8.1,38.2];
      });
      [0,1].forEach(function(slot){
        sharedBirds.forEach(function(bird){
          update(times[bird.id][slot]);
          var diet=own(DIETS,bird.id)?DIETS[bird.id]:null;if(!diet)return;
          var kind=Object.keys(diet).sort(function(a,b){return diet[b]-diet[a];})[0];
          var x=bird.root.position.x+Math.sin(bird.root.rotation.y)*.05,z=bird.root.position.z+Math.cos(bird.root.rotation.y)*.05;
          if(!spots.some(function(spot){return Math.hypot(spot.x-x,spot.z-z)<.12;}))spots.push({id:bird.id,kind:kind,x:x,z:z});
        });
      });
      update(Number.isFinite(restoreTime)?restoreTime:0);
      return spots;
    }
    return { root: root, update: update, setMode: setMode, snapshot: snapshot, getFocus: getFocus, isShared: isShared, setExtraContactShadow: setExtraContactShadow,
      setFeedingStudy: setFeedingStudy, setPond: setPond, foodLevels: foodLevels, cueSong: cueSong, setWeather: setWeather, setSeason: setSeason, isPresent: function(id){return !(own(absentIds,id)&&absentIds[id]);}, setPredator: setPredator, latestAlarm: function(){return mode==='free'&&latestAlarm&&freeTime-latestAlarm.at<2?latestAlarm:null;}, setPerches: setPerches, mobbers: mobbers, guidedForageSpots: guidedForageSpots, dispose: dispose };
  }
  global.BirdLab3DWildlife = { create: create };
}(typeof window !== 'undefined' && window && typeof window === 'object' ? window : (typeof globalThis !== 'undefined' ? globalThis : null)));
