// Multi-Tool Zero-Storage Student QR Desk Card Sheet generator.
// Never saves student code names to browser storage; generates all QR codes 100% locally via packets_qr_crypto.js.
(function () {
  'use strict';

  var HEADER_RE = /^(?:student|student_name|student_code|learner|code|code_name|codename|anonymous_code|learner_code|alias|name|first_name|id)$/i;
  var EXPLICIT_CODENAME_HEADER_RE = /^(?:codename|anonymous_code|student_code|code_name|code|learner_code|alias)$/i;
  var SIS_PII_HEADER_RE = /^(?:sis_id|student_number|student_id|state_id|clever_id|person_id|student_email|email_address|email|first_name|last_name|given_name|family_name|student_name|full_name|name)$/i;
  var MAX_ROSTER_STUDENTS = 150;

  var ANON_ADJECTIVES = [
    'Calm', 'Blue', 'Cedar', 'Maple', 'River', 'Pine', 'Sunny', 'Swift',
    'Bright', 'Quiet', 'Clear', 'Golden', 'Silver', 'Meadow', 'Coral', 'Amber',
    'Breezy', 'Crisp', 'Steady', 'Kind', 'Brisk', 'Forest', 'Harbor', 'Summit',
    'Willow', 'Pebble', 'Clover', 'Frosty', 'Misty', 'Lively', 'Copper', 'Velvet',
  ];
  var ANON_ANIMALS = [
    'Fox', 'Jay', 'Owl', 'Hawk', 'Wren', 'Otter', 'Lynx', 'Robin',
    'Finch', 'Heron', 'Crane', 'Panda', 'Koala', 'Seal', 'Deer', 'Hare',
    'Lark', 'Dove', 'Bear', 'Wolf', 'Swallow', 'Badger', 'Beaver', 'Falcon',
    'Osprey', 'Turtle', 'Dolphin', 'Puffin', 'Salmon', 'Marmot', 'Ferret', 'Gecko',
  ];

  function cleanCode(raw) {
    return String(raw || '').replace(/[^\w .-]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 48);
  }

  function cleanRawCell(raw) {
    return String(raw == null ? '' : raw).replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function normalizeHeaderKey(raw) {
    return String(raw == null ? '' : raw)
      .replace(/^\uFEFF/, '')
      .replace(/^"+|"+$/g, '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');
  }

  function splitCsvRow(line, delim) {
    var src = String(line || '');
    if (delim === '\t') {
      return src.split('\t').map(function (c) { return String(c || '').replace(/^"+|"+$/g, '').trim(); });
    }
    var cols = [];
    var cur = '';
    var inQuotes = false;
    for (var i = 0; i < src.length; i++) {
      var ch = src.charAt(i);
      if (inQuotes) {
        if (ch === '"') {
          if (i + 1 < src.length && src.charAt(i + 1) === '"') {
            cur += '"';
            i += 1;
          } else {
            inQuotes = false;
          }
        } else {
          cur += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        cols.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    cols.push(cur.trim());
    return cols;
  }

  function fnv1a32(str) {
    var h = 0x811c9dc5;
    var s = String(str || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h >>> 0;
  }

  function makeDeterministicCodename(seed, usedMap) {
    var baseSeed = String(seed || 'student');
    for (var attempt = 0; attempt < 64; attempt++) {
      var h = fnv1a32(attempt === 0 ? baseSeed : (baseSeed + '#' + attempt));
      var adj = ANON_ADJECTIVES[h % ANON_ADJECTIVES.length];
      var ani = ANON_ANIMALS[(h >>> 5) % ANON_ANIMALS.length];
      var num = String(((h >>> 10) % 90) + 10);
      var code = adj + ani + '-' + num;
      if (!usedMap || !usedMap[code.toLowerCase()]) return code;
    }
    var fallbackNum = 10;
    while (usedMap && usedMap[('calmfox-' + fallbackNum)]) fallbackNum += 1;
    return 'CalmFox-' + fallbackNum;
  }

  function normalizeGradeToBand(rawGrade) {
    var g = String(rawGrade == null ? '' : rawGrade).trim().toUpperCase().replace(/^GRADE\s*/i, '').replace(/^G(?=\d|K)/i, '').trim();
    if (!g) return '';
    if (VALID_BANDS[g]) return g;
    if (/^(?:K|KG|KINDER|KINDERGARTEN|PK|PRE-?K|0|00)$/.test(g)) return 'K';
    if (/^(?:K-2|K–2)$/.test(g)) return '2-3';
    if (/^(?:3-5|3–5)$/.test(g)) return '4-5';
    if (/^(?:6-8|6–8|MS)$/.test(g)) return '6-8';
    if (/^(?:9-12|9–12|HS)$/.test(g)) return '9-12';
    var numMatch = /^0?(\d{1,2})(?:ST|ND|RD|TH)?$/.exec(g);
    if (numMatch) {
      var n = parseInt(numMatch[1], 10);
      if (n <= 0) return 'K';
      if (n === 1) return '1';
      if (n === 2 || n === 3) return '2-3';
      if (n === 4 || n === 5) return '4-5';
      if (n >= 6 && n <= 8) return '6-8';
      if (n >= 9 && n <= 12) return '9-12';
    }
    return '';
  }

  function csvSafeCell(val) {
    var s = String(val == null ? '' : val).replace(/\r\n?/g, '\n');
    if (/^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(s)) s = "'" + s;
    return /[",\n]/.test(s) ? ('"' + s.replace(/"/g, '""') + '"') : s;
  }

  var VALID_PRESETS = {
    dyslexia: true,
    'low-vision': true,
    'motor-planning': true,
    focus: true,
    'screen-reader': true,
  };
  var VALID_LAYOUTS = {
    'qwerty-us': true,
    dvorak: true,
    colemak: true,
    'dvorak-left': true,
    'dvorak-right': true,
    'azerty-fr': true,
    'qwertz-de': true,
  };
  var VALID_BANDS = { K: true, '1': true, '2-3': true, '4-5': true, '6-8': true, '9-12': true };
  var VALID_DRILL_LANGS = { en: true, es: true, fr: true, de: true };
  var VALID_HOME_LANGS = { en: true, es: true, fr: true, zh: true, vi: true, ar: true, ru: true, pt: true, ko: true, tl: true, uk: true, so: true, fa: true };
  var SUPPORT_TOKEN_MAP = {
    ruler: 'ruler',
    readingruler: 'ruler',
    reading_ruler: 'ruler',
    dictation: 'dictation',
    switchscan: 'switchScan',
    'switch-scan': 'switchScan',
    switch_scan: 'switchScan',
    untimed: 'untimed',
  };

  function parseSupportTokens(raw) {
    var out = [];
    var seen = Object.create(null);
    String(raw || '').split(/[|;+\s]+/).forEach(function (tok) {
      var k = String(tok || '').trim().toLowerCase();
      var mapped = SUPPORT_TOKEN_MAP[k];
      if (mapped && !seen[mapped]) {
        seen[mapped] = true;
        out.push(mapped);
      }
    });
    return out;
  }

  var lastOverflowCount = 0;
  var anonymizedKeyRows = [];
  var lastSisFormatLabel = '';

  function detectSisCsvFormat(rawText) {
    var empty = { isSis: false, formatLabel: '', delim: ',', columns: null };
    var lines = String(rawText || '').replace(/^\uFEFF/, '').split(/\r?\n/);
    var headerLine = '';
    for (var li = 0; li < lines.length; li++) {
      var trimmed = String(lines[li] || '').trim();
      if (trimmed) { headerLine = trimmed; break; }
    }
    if (!headerLine) return empty;
    var delim = headerLine.indexOf('\t') >= 0 ? '\t' : (headerLine.indexOf(',') >= 0 ? ',' : '');
    if (!delim) return empty;
    var rawCols = splitCsvRow(headerLine, delim);
    if (rawCols.length < 2) return empty;
    var cols = {
      codename: -1,
      sisId: -1,
      email: -1,
      firstName: -1,
      lastName: -1,
      fullName: -1,
      grade: -1,
      group: -1,
      wpm: -1,
      acc: -1,
      preset: -1,
      layout: -1,
      drillLang: -1,
      homeLang: -1,
      supports: -1,
    };
    var hasPiiHeader = false;
    var hasCleverHint = false;
    var hasIcSynergyHint = false;
    var hasClassroomHint = false;

    for (var i = 0; i < rawCols.length; i++) {
      var h = normalizeHeaderKey(rawCols[i]);
      if (!h) continue;
      if (EXPLICIT_CODENAME_HEADER_RE.test(h) && cols.codename < 0) cols.codename = i;
      if (SIS_PII_HEADER_RE.test(h)) hasPiiHeader = true;
      if (h === 'sis_id' || h === 'clever_id' || h === 'student_id' || h === 'student_number' || h === 'state_id' || h === 'person_id') {
        if (cols.sisId < 0) cols.sisId = i;
        if (h === 'sis_id' || h === 'clever_id') hasCleverHint = true;
        if (h === 'student_number' || h === 'state_id') hasIcSynergyHint = true;
      } else if (h === 'student_email' || h === 'email_address' || h === 'email') {
        if (cols.email < 0) cols.email = i;
        if (h === 'email_address') hasClassroomHint = true;
      } else if (h === 'first_name' || h === 'given_name' || h === 'first') {
        if (cols.firstName < 0) cols.firstName = i;
      } else if (h === 'last_name' || h === 'family_name' || h === 'last') {
        if (cols.lastName < 0) cols.lastName = i;
      } else if (h === 'student_name' || h === 'full_name' || h === 'name' || h === 'real_name') {
        if (cols.fullName < 0) cols.fullName = i;
      } else if (h === 'grade' || h === 'grade_level' || h === 'grade_band' || h === 'band') {
        if (cols.grade < 0) cols.grade = i;
        if (h === 'grade_level') hasIcSynergyHint = true;
      } else if (h === 'section_name' || h === 'homeroom' || h === 'period' || h === 'group' || h === 'class' || h === 'station') {
        if (cols.group < 0) cols.group = i;
        if (h === 'section_name') hasCleverHint = true;
        if (h === 'homeroom') hasIcSynergyHint = true;
      } else if (h === 'wpm' || h === 'wpm_goal' || h === 'target_wpm') {
        if (cols.wpm < 0) cols.wpm = i;
      } else if (h === 'acc' || h === 'acc_goal' || h === 'accuracy' || h === 'accuracy_goal') {
        if (cols.acc < 0) cols.acc = i;
      } else if (h === 'preset' || h === 'support_preset') {
        if (cols.preset < 0) cols.preset = i;
      } else if (h === 'supports' || h === 'support' || h === 'accommodations' || h === 'flags') {
        if (cols.supports < 0) cols.supports = i;
      } else if (h === 'layout' || h === 'keyboard' || h === 'keyboard_layout') {
        if (cols.layout < 0) cols.layout = i;
      } else if (h === 'drill_lang' || h === 'drilllang' || h === 'typing_lang') {
        if (cols.drillLang < 0) cols.drillLang = i;
      } else if (h === 'home_lang' || h === 'homelang' || h === 'family_lang' || h === 'lang' || h === 'language') {
        if (cols.homeLang < 0) cols.homeLang = i;
      }
    }

    if (cols.codename >= 0 || !hasPiiHeader) return empty;
    var label = hasCleverHint
      ? 'Clever/SIS'
      : (hasIcSynergyHint ? 'Infinite Campus / Synergy SIS' : (hasClassroomHint ? 'Google Classroom / SIS' : 'Clever/SIS'));
    return { isSis: true, formatLabel: label, delim: delim, columns: cols };
  }

  function anonymizeSisRosterCsv(rawText) {
    var detected = detectSisCsvFormat(rawText);
    if (!detected.isSis || !detected.columns) {
      return { isSis: false, formatLabel: '', entries: [], keyRows: [], overflow: 0, keyCsv: '' };
    }
    var colsMap = detected.columns;
    var lines = String(rawText || '').replace(/^\uFEFF/, '').split(/\r?\n/);
    var seenIdentity = Object.create(null);
    var usedCodes = Object.create(null);
    var entries = [];
    var keyRows = [];
    var overflow = 0;
    var headerConsumed = false;
    var rowNum = 0;

    lines.forEach(function (rawLine) {
      var line = String(rawLine || '').trim();
      if (!line) return;
      if (!headerConsumed) {
        headerConsumed = true;
        return;
      }
      rowNum += 1;
      var row = splitCsvRow(line, detected.delim);
      var colAt = function (idx) {
        if (idx < 0 || idx >= row.length) return '';
        return cleanRawCell(row[idx]);
      };
      var sisId = colAt(colsMap.sisId).slice(0, 64);
      var email = colAt(colsMap.email).slice(0, 96);
      var first = colAt(colsMap.firstName);
      var last = colAt(colsMap.lastName);
      var full = colAt(colsMap.fullName);
      var realLabel = (first || last) ? cleanRawCell((first + ' ' + last).trim()) : full;
      if (!realLabel && email) realLabel = email;
      if (!realLabel && sisId) realLabel = sisId;
      realLabel = realLabel.slice(0, 96);
      if (!realLabel && !sisId && !email) return;

      var identityKey = (sisId ? ('id:' + sisId.toLowerCase()) : (email ? ('em:' + email.toLowerCase()) : ('nm:' + realLabel.toLowerCase() + ':' + rowNum)));
      if (seenIdentity[identityKey]) return;
      seenIdentity[identityKey] = true;

      if (entries.length >= MAX_ROSTER_STUDENTS) {
        overflow += 1;
        return;
      }

      var hashSeed = sisId ? ('sis:' + sisId) : (email ? ('mail:' + email.toLowerCase()) : ('row:' + realLabel.toLowerCase() + ':' + rowNum));
      var codename = makeDeterministicCodename(hashSeed, usedCodes);
      usedCodes[codename.toLowerCase()] = true;

      var wpmStr = colAt(colsMap.wpm);
      var accStr = colAt(colsMap.acc);
      var wpmRaw = wpmStr !== '' ? Number(wpmStr) : NaN;
      var accRaw = accStr !== '' ? Number(accStr) : NaN;
      var presetRaw = colAt(colsMap.preset).toLowerCase();
      var supportsRaw = colAt(colsMap.supports);
      if (!presetRaw && supportsRaw && VALID_PRESETS[supportsRaw.toLowerCase()]) {
        presetRaw = supportsRaw.toLowerCase();
      }
      var entry = {
        code: codename,
        wpmGoal: (isFinite(wpmRaw) && wpmRaw >= 5 && wpmRaw <= 120) ? Math.round(wpmRaw) : null,
        accGoal: (isFinite(accRaw) && accRaw >= 50 && accRaw <= 100) ? Math.round(accRaw) : null,
        preset: VALID_PRESETS[presetRaw] ? presetRaw : '',
      };
      var layoutRaw = colAt(colsMap.layout).toLowerCase();
      if (VALID_LAYOUTS[layoutRaw]) entry.layout = layoutRaw;
      var bandMapped = normalizeGradeToBand(colAt(colsMap.grade));
      if (bandMapped) entry.band = bandMapped;
      var drillRaw = colAt(colsMap.drillLang).toLowerCase();
      if (VALID_DRILL_LANGS[drillRaw]) entry.drillLang = drillRaw;
      var homeRaw = colAt(colsMap.homeLang).toLowerCase();
      if (VALID_HOME_LANGS[homeRaw]) entry.homeLang = homeRaw;
      var groupRaw = cleanCode(colAt(colsMap.group)).slice(0, 32);
      if (groupRaw) entry.group = groupRaw;
      var supportTokens = parseSupportTokens(supportsRaw);
      if (supportTokens.length) entry.supports = supportTokens;

      entries.push(entry);
      keyRows.push({
        realLabel: realLabel,
        sisId: sisId,
        codename: codename,
        group: groupRaw,
        band: bandMapped,
      });
    });

    return {
      isSis: true,
      formatLabel: detected.formatLabel,
      entries: entries,
      keyRows: keyRows,
      overflow: overflow,
      keyCsv: buildNameKeyCsv(keyRows),
    };
  }

  function buildNameKeyCsv(rows) {
    var out = ['real_name,sis_id,codename,group,band'];
    (Array.isArray(rows) ? rows : []).forEach(function (r) {
      if (!r || !r.codename) return;
      out.push([
        csvSafeCell(r.realLabel || ''),
        csvSafeCell(r.sisId || ''),
        csvSafeCell(r.codename || ''),
        csvSafeCell(r.group || ''),
        csvSafeCell(r.band || ''),
      ].join(','));
    });
    return '\uFEFF' + out.join('\r\n') + '\r\n';
  }

  function detectHeaderMap(cols) {
    if (!cols || !cols.length) return null;
    var codeIdx = -1;
    for (var ci = 0; ci < cols.length; ci++) {
      var hc = normalizeHeaderKey(cols[ci]);
      if (EXPLICIT_CODENAME_HEADER_RE.test(hc)) {
        codeIdx = ci;
        break;
      }
    }
    var firstNorm = normalizeHeaderKey(cols[0]);
    if (codeIdx < 0) {
      if (!HEADER_RE.test(firstNorm)) return null;
      codeIdx = 0;
    }
    var map = { code: codeIdx, wpm: -1, acc: -1, preset: -1, layout: -1, band: -1, drillLang: -1, homeLang: -1, group: -1, supports: -1 };
    for (var i = 0; i < cols.length; i++) {
      if (i === codeIdx) continue;
      var h = normalizeHeaderKey(cols[i]);
      if (h === 'wpm' || h === 'wpm_goal' || h === 'target_wpm') map.wpm = i;
      else if (h === 'acc' || h === 'acc_goal' || h === 'accuracy' || h === 'accuracy_goal') map.acc = i;
      else if (h === 'preset' || h === 'support_preset') map.preset = i;
      else if (h === 'supports' || h === 'support' || h === 'accommodations' || h === 'flags') map.supports = i;
      else if (h === 'layout' || h === 'keyboard' || h === 'keyboard_layout') map.layout = i;
      else if (h === 'band' || h === 'grade' || h === 'grade_band' || h === 'grade_level') map.band = i;
      else if (h === 'drill_lang' || h === 'drilllang' || h === 'typing_lang') map.drillLang = i;
      else if (h === 'home_lang' || h === 'homelang' || h === 'family_lang' || h === 'lang' || h === 'language') map.homeLang = i;
      else if (h === 'group' || h === 'period' || h === 'station' || h === 'class' || h === 'section_name' || h === 'homeroom') map.group = i;
    }
    return map;
  }

  function parseRosterEntries(rawText) {
    var sisCheck = detectSisCsvFormat(rawText);
    if (sisCheck.isSis) {
      var anon = anonymizeSisRosterCsv(rawText);
      lastOverflowCount = anon.overflow;
      anonymizedKeyRows = anon.keyRows.slice();
      lastSisFormatLabel = anon.formatLabel;
      return anon.entries;
    }
    var seen = Object.create(null);
    var out = [];
    var overflow = 0;
    var headerMap = null;
    var firstSeen = false;
    String(rawText || '').replace(/^\uFEFF/, '').split(/\r?\n/).forEach(function (rawLine) {
      var line = String(rawLine || '').trim();
      if (!line) return;
      var delim = line.indexOf('\t') >= 0 ? '\t' : (line.indexOf(',') >= 0 ? ',' : '');
      var cols = delim ? splitCsvRow(line, delim) : [line];
      if (!firstSeen) {
        firstSeen = true;
        var detected = detectHeaderMap(cols);
        if (detected) {
          headerMap = detected;
          return;
        }
      }
      var colAt = function (idx) {
        if (idx < 0 || idx >= cols.length) return '';
        return String(cols[idx] || '').replace(/^"+|"+$/g, '').trim();
      };
      var rawCode = colAt(headerMap ? headerMap.code : 0);
      var cleaned = cleanCode(rawCode);
      if (!cleaned) return;
      var key = cleaned.toLowerCase();
      if (seen[key]) return;
      seen[key] = true;
      if (out.length >= MAX_ROSTER_STUDENTS) {
        overflow += 1;
        return;
      }
      var wpmIdx = headerMap ? headerMap.wpm : 1;
      var accIdx = headerMap ? headerMap.acc : 2;
      var presetIdx = headerMap ? headerMap.preset : 3;
      var layoutIdx = headerMap ? headerMap.layout : 4;
      var bandIdx = headerMap ? headerMap.band : 5;
      var drillLangIdx = headerMap ? headerMap.drillLang : 6;
      var homeLangIdx = headerMap ? headerMap.homeLang : 7;
      var groupIdx = headerMap ? headerMap.group : 8;
      var supportsIdx = headerMap ? headerMap.supports : 9;

      var wpmStr = colAt(wpmIdx);
      var accStr = colAt(accIdx);
      var wpmRaw = wpmStr !== '' ? Number(wpmStr) : NaN;
      var accRaw = accStr !== '' ? Number(accStr) : NaN;
      var presetRaw = colAt(presetIdx).toLowerCase();
      var supportsRaw = colAt(supportsIdx);
      if (!presetRaw && supportsRaw && VALID_PRESETS[supportsRaw.toLowerCase()]) {
        presetRaw = supportsRaw.toLowerCase();
      }
      var entry = {
        code: cleaned,
        wpmGoal: (isFinite(wpmRaw) && wpmRaw >= 5 && wpmRaw <= 120) ? Math.round(wpmRaw) : null,
        accGoal: (isFinite(accRaw) && accRaw >= 50 && accRaw <= 100) ? Math.round(accRaw) : null,
        preset: VALID_PRESETS[presetRaw] ? presetRaw : '',
      };
      var layoutRaw = colAt(layoutIdx).toLowerCase();
      if (VALID_LAYOUTS[layoutRaw]) entry.layout = layoutRaw;
      var bandRaw = normalizeGradeToBand(colAt(bandIdx));
      if (bandRaw) entry.band = bandRaw;
      var drillRaw = colAt(drillLangIdx).toLowerCase();
      if (VALID_DRILL_LANGS[drillRaw]) entry.drillLang = drillRaw;
      var homeRaw = colAt(homeLangIdx).toLowerCase();
      if (VALID_HOME_LANGS[homeRaw]) entry.homeLang = homeRaw;
      var groupRaw = cleanCode(colAt(groupIdx)).slice(0, 32);
      if (groupRaw) entry.group = groupRaw;
      var supportTokens = parseSupportTokens(supportsRaw);
      if (supportTokens.length) entry.supports = supportTokens;
      out.push(entry);
    });
    lastOverflowCount = overflow;
    return out;
  }

  function parseRoster(rawText) {
    return parseRosterEntries(rawText).map(function (entry) { return entry.code; });
  }

  function baseOriginDir() {
    if (window.location && /^https?:/.test(window.location.protocol)) {
      return window.location.origin + window.location.pathname.replace(/[^/]*$/, '');
    }
    return '';
  }

  function buildToolUrl(toolKey, studentCode, opts) {
    opts = opts || {};
    var dir = baseOriginDir();
    var parts = ['student=' + encodeURIComponent(studentCode)];
    var supList = Array.isArray(opts.supports) ? opts.supports : parseSupportTokens(opts.supports);
    if (opts.zen) parts.push('zen=1');
    if (toolKey === 'typing') {
      if (opts.preset) parts.push('preset=' + encodeURIComponent(opts.preset));
      if (opts.layout) parts.push('layout=' + encodeURIComponent(opts.layout));
      if (opts.band) parts.push('band=' + encodeURIComponent(opts.band));
      if (opts.drillLang) parts.push('drillLang=' + encodeURIComponent(opts.drillLang));
      if (opts.wpmGoal) parts.push('wpmGoal=' + encodeURIComponent(String(opts.wpmGoal)));
      if (opts.accGoal) parts.push('accGoal=' + encodeURIComponent(String(opts.accGoal)));
      if (opts.typingAutoStart) parts.push('autoStart=' + encodeURIComponent(opts.typingAutoStart));
      supList.forEach(function (tok) { parts.push(tok + '=1'); });
      return dir + 'packets-typing.html#' + parts.join('&');
    }
    if (toolKey === 'reading') {
      if (opts.preset) parts.push('preset=' + encodeURIComponent(opts.preset));
      if (supList.indexOf('ruler') >= 0) parts.push('ruler=1');
      if (supList.indexOf('untimed') >= 0) parts.push('untimed=1');
      return dir + 'packets-pathway.html#' + parts.join('&');
    }
    if (toolKey === 'math') {
      if (opts.preset) parts.push('preset=' + encodeURIComponent(opts.preset));
      if (supList.indexOf('ruler') >= 0) parts.push('ruler=1');
      if (supList.indexOf('untimed') >= 0) parts.push('untimed=1');
      return dir + 'packets-math-pathway.html#' + parts.join('&');
    }
    var stemFileMap = {
      graphcalc: 'packets-graphcalc.html',
      algebra: 'packets-algebra.html',
      stats: 'packets-stats.html',
      optics: 'packets-optics.html',
      magnetism: 'packets-magnetism.html',
      physics: 'packets-physics.html',
      chemistry: 'packets-chemistry.html',
      genetics: 'packets-genetics.html',
      dna: 'packets-dna.html',
      calculus: 'packets-calculus.html',
    };
    if (Object.prototype.hasOwnProperty.call(stemFileMap, toolKey)) {
      if (opts.preset) parts.push('preset=' + encodeURIComponent(opts.preset));
      if (supList.indexOf('ruler') >= 0) parts.push('ruler=1');
      return dir + stemFileMap[toolKey] + '#' + parts.join('&');
    }
    if (toolKey === 'progress') return dir + 'packets-my-progress.html#student=' + encodeURIComponent(studentCode);
    return dir + 'packets.html';
  }

  var TOOL_META = [
    { key: 'typing', id: 'dc-tool-typing', label: 'Typing Practice' },
    { key: 'reading', id: 'dc-tool-reading', label: 'Reading Pathway' },
    { key: 'math', id: 'dc-tool-math', label: 'Math Pathway' },
    { key: 'graphcalc', id: 'dc-tool-graphcalc', label: 'Graphing Calc' },
    { key: 'algebra', id: 'dc-tool-algebra', label: 'Algebra Lab' },
    { key: 'stats', id: 'dc-tool-stats', label: 'Statistics Lab' },
    { key: 'calculus', id: 'dc-tool-calculus', label: 'Calculus Lab' },
    { key: 'optics', id: 'dc-tool-optics', label: 'Optics Lab' },
    { key: 'magnetism', id: 'dc-tool-magnetism', label: 'Magnetism Lab' },
    { key: 'physics', id: 'dc-tool-physics', label: 'Physics Lab' },
    { key: 'chemistry', id: 'dc-tool-chemistry', label: 'Chemistry Lab' },
    { key: 'genetics', id: 'dc-tool-genetics', label: 'Genetics Lab' },
    { key: 'dna', id: 'dc-tool-dna', label: 'DNA Lab' },
    { key: 'progress', id: 'dc-tool-progress', label: 'My Progress' },
  ];

  var GRADE_PRESETS = {
    k2: { label: 'K–2 Starter', tools: ['typing', 'reading', 'math'], preset: '', typingAutoStart: 'picture-words' },
    '35': { label: '3–5 Elementary', tools: ['typing', 'reading', 'math', 'progress'], preset: '', typingAutoStart: '' },
    '68': { label: '6–8 Middle School', tools: ['typing', 'reading', 'math', 'graphcalc'], preset: '', typingAutoStart: '' },
    '912': { label: '9–12 High School STEM', tools: ['graphcalc', 'algebra', 'calculus', 'chemistry', 'dna'], preset: '', typingAutoStart: '' },
    sped: { label: 'SPED / OT Caseload', tools: ['typing', 'reading', 'math', 'progress'], preset: 'motor-planning', typingAutoStart: '' },
  };
  var activeTypingAutoStart = '';
  var renderTimer = null;

  var rosterEl = document.getElementById('dc-roster');
  var printFormatEl = document.getElementById('dc-print-format');
  var presetEl = document.getElementById('dc-preset');
  var layoutEl = document.getElementById('dc-layout');
  var typingAutoEl = document.getElementById('dc-typing-autostart');
  var bandEl = document.getElementById('dc-band');
  var drillLangEl = document.getElementById('dc-drill-lang');
  var zenEl = document.getElementById('dc-zen');
  var bilingualFooterEl = document.getElementById('dc-bilingual-footer');
  var cardLangEl = document.getElementById('dc-card-lang');
  var schoolNameEl = document.getElementById('dc-school-name');
  var familyLangEl = document.getElementById('dc-family-lang');
  var familyDualLangEl = document.getElementById('dc-family-duallang');
  var familyLetterBtn = document.getElementById('dc-family-letter-btn');
  var familyBatchBtn = document.getElementById('dc-family-batch-btn');
  var copyCfgBtn = document.getElementById('dc-copy-cfg-btn');
  var toolCountBadge = document.getElementById('dc-tool-count-badge');
  var statusEl = document.getElementById('dc-status');
  var sheetEl = document.getElementById('dc-sheet');
  var printBtn = document.getElementById('dc-print-btn');
  var importBtn = document.getElementById('dc-import-btn');
  var downloadNameKeyBtn = document.getElementById('dc-download-name-key');
  var downloadCsvTemplateBtn = document.getElementById('dc-download-csv-template');
  var sampleBtn = document.getElementById('dc-sample-btn');
  var fileInput = document.getElementById('dc-file-input');
  var clearBtn = document.getElementById('dc-clear-btn');

  function getSelectedTools() {
    return TOOL_META.filter(function (m) {
      var cb = document.getElementById(m.id);
      return cb && cb.checked;
    });
  }

  function renderQrData(url) {
    var qrApi = window.AlloPacketQrCrypto;
    if (!qrApi || typeof qrApi.qrPngDataUrl !== 'function') return '';
    try {
      var res = qrApi.qrPngDataUrl(url, 4);
      return typeof res === 'string' ? res : ((res && res.url) || '');
    } catch (_) {
      return '';
    }
  }

  function scanTipForLang(langCode) {
    var code = String(langCode || 'es').trim().toLowerCase();
    if (window.AlloPacketsFamilyPrivacy && typeof window.AlloPacketsFamilyPrivacy.getCardScanTip === 'function') {
      return window.AlloPacketsFamilyPrivacy.getCardScanTip(code);
    }
    if (code === 'en') return 'Scan with Chromebook or iPad camera';
    return 'Scan with Chromebook or iPad camera · Escanea con la cámara del Chromebook o iPad';
  }

  function buildRowOpts(entry, baseOpts) {
    return {
      preset: (entry && entry.preset) || baseOpts.preset,
      layout: (entry && entry.layout) || baseOpts.layout,
      band: (entry && entry.band) || baseOpts.band,
      drillLang: (entry && entry.drillLang) || baseOpts.drillLang,
      supports: (entry && Array.isArray(entry.supports)) ? entry.supports : [],
      zen: baseOpts.zen,
      wpmGoal: entry ? entry.wpmGoal : null,
      accGoal: entry ? entry.accGoal : null,
      typingAutoStart: baseOpts.typingAutoStart,
    };
  }

  function buildBlankCsvTemplate() {
    return '\uFEFF' + [
      'code,wpm_goal,acc_goal,preset,layout,band,drill_lang,home_lang,group,supports',
      'BlueFox,25,92,dyslexia,,4-5,en,es,Period 1,ruler|untimed',
      'CedarJay,18,90,motor-planning,dvorak-left,4-5,en,en,Period 1,switchScan',
    ].join('\r\n') + '\r\n';
  }

  function getBaseOpts() {
    return {
      preset: (presetEl && presetEl.value) || '',
      layout: (layoutEl && layoutEl.value) || '',
      band: (bandEl && bandEl.value) || '',
      drillLang: (drillLangEl && drillLangEl.value) || '',
      zen: !zenEl || zenEl.checked,
      typingAutoStart: (typingAutoEl && typingAutoEl.value) || activeTypingAutoStart,
    };
  }

  function scheduleRenderSheet() {
    if (typeof window !== 'undefined' && typeof window.setTimeout === 'function') {
      if (renderTimer && typeof window.clearTimeout === 'function') window.clearTimeout(renderTimer);
      renderTimer = window.setTimeout(function () {
        renderTimer = null;
        renderSheet();
      }, 180);
    } else {
      renderSheet();
    }
  }

  function renderSheet() {
    if (renderTimer && typeof window !== 'undefined' && typeof window.clearTimeout === 'function') {
      window.clearTimeout(renderTimer);
      renderTimer = null;
    }
    if (!rosterEl || !sheetEl) return;
    var entries = parseRosterEntries(rosterEl.value);
    var tools = getSelectedTools();
    var fmt = (printFormatEl && printFormatEl.value) || 'quarter';
    sheetEl.setAttribute('data-print-format', fmt);
    if (downloadNameKeyBtn) downloadNameKeyBtn.hidden = anonymizedKeyRows.length === 0;

    if (toolCountBadge) {
      var crowded = tools.length > 4;
      toolCountBadge.setAttribute('data-crowded', crowded ? 'true' : 'false');
      toolCountBadge.textContent = tools.length === 0
        ? '0 tools selected — pick 1 to 4 tools for clean desk cards'
        : (crowded
          ? (tools.length + ' QR codes per card — consider 4 or fewer for easiest scanning')
          : (tools.length + ' QR code' + (tools.length === 1 ? '' : 's') + ' per card · fits cleanly on 1 card'));
    }
    var baseOpts = getBaseOpts();

    while (sheetEl.firstChild) sheetEl.removeChild(sheetEl.firstChild);

    if (!entries.length || !tools.length) {
      if (!entries.length) {
        anonymizedKeyRows = [];
        lastSisFormatLabel = '';
        if (downloadNameKeyBtn) downloadNameKeyBtn.hidden = true;
      }
      if (printBtn) printBtn.disabled = true;
      if (familyBatchBtn) familyBatchBtn.disabled = true;
      if (statusEl) {
        statusEl.textContent = !entries.length
          ? 'Paste or import 1–150 student code names to preview and print laminated desk cards (never stored on this device).'
          : 'Select at least 1 tool above to include on each student desk card.';
      }
      return;
    }

    if (printBtn) printBtn.disabled = false;
    if (familyBatchBtn) familyBatchBtn.disabled = false;
    if (statusEl) {
      var overflowNote = lastOverflowCount > 0
        ? (' (' + lastOverflowCount + ' extra row' + (lastOverflowCount === 1 ? '' : 's') + ' above the 150-student per-sheet limit were skipped — split into 2 sheets).')
        : '';
      if (anonymizedKeyRows.length > 0) {
        statusEl.textContent = 'Detected ' + (lastSisFormatLabel || 'Clever/SIS') + ' CSV — mapped ' + entries.length
          + ' student' + (entries.length === 1 ? '' : 's') + ' to anonymous codenames locally (zero names/emails stored or placed in QR codes).' + overflowNote;
      } else {
        statusEl.textContent = 'Ready: ' + entries.length + ' student desk card' + (entries.length === 1 ? '' : 's') +
          ' × ' + tools.length + ' scannable QR code' + (tools.length === 1 ? '' : 's') + ' (zero storage, zero accounts).' + overflowNote;
      }
    }

    var distinctGroups = Object.create(null);
    var groupCount = 0;
    entries.forEach(function (e) {
      if (e.group && !distinctGroups[e.group]) {
        distinctGroups[e.group] = true;
        groupCount += 1;
      }
    });
    var lastGroupShown = '';
    var defaultCardLang = (cardLangEl && cardLangEl.value) || 'es';

    entries.forEach(function (entry) {
      if (groupCount > 1 && entry.group && entry.group !== lastGroupShown) {
        lastGroupShown = entry.group;
        var grpHdr = document.createElement('div');
        grpHdr.className = 'dc-group-header';
        grpHdr.textContent = entry.group;
        sheetEl.appendChild(grpHdr);
      }

      var code = entry.code;
      var rowOpts = buildRowOpts(entry, baseOpts);
      var badgeParts = ['Zero AI'];
      if (entry.group) badgeParts.push(entry.group);
      if (rowOpts.preset) badgeParts.push('Preset: ' + rowOpts.preset);
      if (rowOpts.layout) badgeParts.push('Layout: ' + rowOpts.layout);
      if (rowOpts.band) badgeParts.push('Band: ' + rowOpts.band);
      if (rowOpts.drillLang) badgeParts.push('Drills: ' + rowOpts.drillLang.toUpperCase());
      if (rowOpts.supports && rowOpts.supports.length) badgeParts.push('Supports: ' + rowOpts.supports.join(', '));
      if (rowOpts.wpmGoal || rowOpts.accGoal) {
        badgeParts.push('IEP Goal: ' + (rowOpts.wpmGoal ? rowOpts.wpmGoal + ' WPM' : '') + (rowOpts.wpmGoal && rowOpts.accGoal ? ' / ' : '') + (rowOpts.accGoal ? rowOpts.accGoal + '%' : ''));
      }

      var card = document.createElement('article');
      card.className = 'dc-student-card';

      var head = document.createElement('div');
      head.className = 'dc-student-head';
      var nameEl = document.createElement('strong');
      nameEl.textContent = code;
      var metaEl = document.createElement('span');
      metaEl.className = 'dc-student-meta';
      metaEl.textContent = badgeParts.join(' · ');
      head.append(nameEl, metaEl);

      var row = document.createElement('div');
      row.className = 'dc-qr-row';

      tools.forEach(function (tool) {
        var tile = document.createElement('div');
        tile.className = 'dc-qr-tile';
        var url = buildToolUrl(tool.key, code, rowOpts);
        var src = renderQrData(url);
        if (src) {
          var img = document.createElement('img');
          img.src = src;
          img.alt = tool.label + ' QR code for ' + code;
          tile.appendChild(img);
        }
        var lbl = document.createElement('span');
        lbl.className = 'dc-qr-label';
        lbl.textContent = tool.label;
        tile.appendChild(lbl);
        row.appendChild(tile);
      });

      card.append(head, row);
      if (!bilingualFooterEl || bilingualFooterEl.checked) {
        var foot = document.createElement('p');
        foot.className = 'dc-card-footer';
        foot.textContent = scanTipForLang(entry.homeLang || defaultCardLang);
        card.appendChild(foot);
      }
      var tentBack = document.createElement('div');
      tentBack.className = 'dc-tent-back';
      tentBack.textContent = 'Fold along dashed line · 1. Scan QR (No Login) · 2. Practice calmly · 3. Click Turn-in QR when finished';
      card.appendChild(tentBack);

      sheetEl.appendChild(card);
    });
  }

  function applyGradePreset(presetKey) {
    var cfg = GRADE_PRESETS[presetKey];
    if (!cfg) return;
    activeTypingAutoStart = cfg.typingAutoStart || '';
    if (typingAutoEl) typingAutoEl.value = activeTypingAutoStart;
    TOOL_META.forEach(function (m) {
      var cb = document.getElementById(m.id);
      if (cb) cb.checked = cfg.tools.indexOf(m.key) >= 0;
    });
    if (presetEl && cfg.preset !== undefined) presetEl.value = cfg.preset;
    renderSheet();
    if (statusEl) {
      statusEl.textContent = 'Applied "' + cfg.label + '" preset (' + cfg.tools.length + ' zero-AI tools selected).';
    }
  }

  function buildConfigTemplateUrl() {
    var dir = baseOriginDir();
    var parts = [];
    var tools = getSelectedTools().map(function (t) { return t.key; });
    if (tools.length) parts.push('tools=' + encodeURIComponent(tools.join(',')));
    if (printFormatEl && printFormatEl.value) parts.push('fmt=' + encodeURIComponent(printFormatEl.value));
    if (presetEl && presetEl.value) parts.push('preset=' + encodeURIComponent(presetEl.value));
    if (layoutEl && layoutEl.value) parts.push('layout=' + encodeURIComponent(layoutEl.value));
    if (typingAutoEl && typingAutoEl.value) parts.push('auto=' + encodeURIComponent(typingAutoEl.value));
    if (bandEl && bandEl.value) parts.push('band=' + encodeURIComponent(bandEl.value));
    if (drillLangEl && drillLangEl.value) parts.push('drill=' + encodeURIComponent(drillLangEl.value));
    if (cardLangEl && cardLangEl.value) parts.push('cardLang=' + encodeURIComponent(cardLangEl.value));
    if (familyLangEl && familyLangEl.value) parts.push('famLang=' + encodeURIComponent(familyLangEl.value));
    if (zenEl && !zenEl.checked) parts.push('zen=0');
    return dir + 'packets-desk-cards.html' + (parts.length ? ('#' + parts.join('&')) : '');
  }

  function applyConfigHash() {
    var rawHash = String((window.location && window.location.hash) || '').replace(/^#/, '');
    if (!rawHash || typeof URLSearchParams === 'undefined') return;
    var p = new URLSearchParams(rawHash);
    var tRaw = String(p.get('tools') || '').trim();
    if (tRaw) {
      var picked = tRaw.split(',').filter(Boolean);
      TOOL_META.forEach(function (m) {
        var cb = document.getElementById(m.id);
        if (cb) cb.checked = picked.indexOf(m.key) >= 0;
      });
    }
    var fmt = String(p.get('fmt') || '').trim();
    if (printFormatEl && /^(quarter|badge|tent|large)$/.test(fmt)) printFormatEl.value = fmt;
    var pr = String(p.get('preset') || '').trim();
    if (presetEl && VALID_PRESETS[pr]) presetEl.value = pr;
    var ly = String(p.get('layout') || '').trim();
    if (layoutEl && VALID_LAYOUTS[ly]) layoutEl.value = ly;
    var au = String(p.get('auto') || '').trim();
    if (typingAutoEl && au) { typingAutoEl.value = au; activeTypingAutoStart = au; }
    var bd = String(p.get('band') || '').trim();
    if (bandEl && VALID_BANDS[bd]) bandEl.value = bd;
    var dr = String(p.get('drill') || '').trim();
    if (drillLangEl && VALID_DRILL_LANGS[dr]) drillLangEl.value = dr;
    var cl = String(p.get('cardLang') || '').trim();
    if (cardLangEl && VALID_HOME_LANGS[cl]) cardLangEl.value = cl;
    var fl = String(p.get('famLang') || '').trim();
    if (familyLangEl && VALID_HOME_LANGS[fl]) familyLangEl.value = fl;
    if (zenEl && p.get('zen') === '0') zenEl.checked = false;
  }

  var presetBtns = document.querySelectorAll('.dc-preset-btn');
  for (var pIdx = 0; pIdx < presetBtns.length; pIdx++) {
    presetBtns[pIdx].addEventListener('click', function () {
      applyGradePreset(this.getAttribute('data-dc-preset'));
    });
  }

  if (rosterEl) rosterEl.addEventListener('input', scheduleRenderSheet);
  [printFormatEl, presetEl, layoutEl, typingAutoEl, bandEl, drillLangEl, zenEl, bilingualFooterEl, cardLangEl].forEach(function (el) {
    if (el) el.addEventListener('change', function () {
      if (el === typingAutoEl) activeTypingAutoStart = typingAutoEl.value || '';
      renderSheet();
    });
  });
  if (sampleBtn && rosterEl) {
    sampleBtn.addEventListener('click', function () {
      anonymizedKeyRows = [];
      lastSisFormatLabel = '';
      rosterEl.value = [
        'BlueFox,25,92,dyslexia',
        'CedarJay,18,90,motor-planning',
        'MapleOwl,30,94',
        'RiverHawk,20,90,focus',
        'PineWren,15,88,low-vision'
      ].join('\n');
      renderSheet();
      if (statusEl) statusEl.textContent = 'Loaded 5-student fictional IEP sample roster (never saved to device).';
    });
  }
  TOOL_META.forEach(function (m) {
    var cb = document.getElementById(m.id);
    if (cb) cb.addEventListener('change', renderSheet);
  });

  if (importBtn && fileInput) {
    importBtn.addEventListener('click', function () { fileInput.click(); });
    fileInput.addEventListener('change', function () {
      var file = fileInput.files && fileInput.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var rawText = String(reader.result || '');
        var sisCheck = detectSisCsvFormat(rawText);
        if (!sisCheck.isSis) {
          anonymizedKeyRows = [];
          lastSisFormatLabel = '';
        }
        var parsedEntries = parseRosterEntries(rawText);
        if (rosterEl) {
          var hasExt = parsedEntries.some(function (e) { return !!(e.layout || e.band || e.drillLang || e.homeLang || e.group || (e.supports && e.supports.length)); });
          var lines = parsedEntries.map(function (e) {
            if (!hasExt && !e.wpmGoal && !e.accGoal && !e.preset) return e.code;
            var cols = [e.code, e.wpmGoal || '', e.accGoal || '', e.preset || ''];
            if (hasExt) cols.push(e.layout || '', e.band || '', e.drillLang || '', e.homeLang || '', e.group || '', (e.supports && e.supports.length) ? e.supports.join('|') : '');
            return cols.join(',').replace(/,+$/, '');
          });
          if (hasExt) lines.unshift('code,wpm_goal,acc_goal,preset,layout,band,drill_lang,home_lang,group,supports');
          rosterEl.value = lines.join('\n');
        }
        renderSheet();
        fileInput.value = '';
      };
      reader.readAsText(file);
    });
  }

  if (downloadNameKeyBtn) {
    downloadNameKeyBtn.addEventListener('click', function () {
      if (!anonymizedKeyRows.length) return;
      if (typeof Blob === 'undefined' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') return;
      var csv = buildNameKeyCsv(anonymizedKeyRows);
      var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'alloflow-private-name-to-codename-key.csv';
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      a.remove();
      if (typeof window !== 'undefined' && typeof window.setTimeout === 'function') {
        window.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 15000);
      } else {
        try { URL.revokeObjectURL(url); } catch (_) {}
      }
      if (statusEl) statusEl.textContent = 'Downloaded private Name-to-Codename Key for ' + anonymizedKeyRows.length + ' student' + (anonymizedKeyRows.length === 1 ? '' : 's') + ' (keep locally for your records; never uploaded).';
    });
  }

  if (downloadCsvTemplateBtn) {
    downloadCsvTemplateBtn.addEventListener('click', function () {
      if (typeof Blob === 'undefined' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') return;
      var csv = buildBlankCsvTemplate();
      var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'alloflow-desk-cards-roster-template.csv';
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      a.remove();
      if (typeof window !== 'undefined' && typeof window.setTimeout === 'function') {
        window.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 15000);
      } else {
        try { URL.revokeObjectURL(url); } catch (_) {}
      }
      if (statusEl) statusEl.textContent = 'Downloaded 10-column CSV roster template (alloflow-desk-cards-roster-template.csv).';
    });
  }

  if (clearBtn && rosterEl) {
    clearBtn.addEventListener('click', function () {
      anonymizedKeyRows = [];
      lastSisFormatLabel = '';
      rosterEl.value = '';
      renderSheet();
    });
  }

  if (printBtn) {
    printBtn.addEventListener('click', function () {
      if (typeof window.print === 'function') window.print();
    });
  }

  if (copyCfgBtn) {
    copyCfgBtn.addEventListener('click', function () {
      var cfgUrl = buildConfigTemplateUrl();
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(cfgUrl).then(function () {
          if (statusEl) statusEl.textContent = 'Copied zero-PII Desk Cards setup template link (contains tool picks only, never student names).';
        }).catch(function () {
          if (statusEl) statusEl.textContent = 'Setup template link: ' + cfgUrl;
        });
      } else if (statusEl) {
        statusEl.textContent = 'Setup template link: ' + cfgUrl;
      }
    });
  }

  function buildLetterConfigForEntry(entry, tools, baseOpts) {
    var code = entry ? entry.code : '';
    var rowOpts = buildRowOpts(entry, baseOpts);
    var qrTiles = code ? tools.map(function (t) {
      return { label: t.label, qrDataUrl: renderQrData(buildToolUrl(t.key, code, rowOpts)) };
    }).filter(function (x) { return !!x.qrDataUrl; }) : [];
    return {
      lang: (entry && entry.homeLang) || (familyLangEl && familyLangEl.value) || 'en',
      studentCode: code,
      schoolName: (schoolNameEl && schoolNameEl.value) ? String(schoolNameEl.value).trim() : '',
      dualLang: !!(familyDualLangEl && familyDualLangEl.checked),
      qrTiles: qrTiles,
    };
  }

  if (familyLetterBtn) {
    familyLetterBtn.addEventListener('click', function () {
      if (!window.AlloPacketsFamilyPrivacy || typeof window.AlloPacketsFamilyPrivacy.openFamilyPrivacyLetter !== 'function') return;
      var entries = rosterEl ? parseRosterEntries(rosterEl.value) : [];
      var tools = getSelectedTools();
      var baseOpts = getBaseOpts();
      var cfg = buildLetterConfigForEntry(entries[0] || null, tools, baseOpts);
      cfg.lang = (familyLangEl && familyLangEl.value) || cfg.lang || 'en';
      window.AlloPacketsFamilyPrivacy.openFamilyPrivacyLetter(cfg);
    });
  }

  if (familyBatchBtn) {
    familyBatchBtn.addEventListener('click', function () {
      var api = window.AlloPacketsFamilyPrivacy;
      if (!api || typeof api.openBatchFamilyPrivacyLetters !== 'function') return;
      var entries = rosterEl ? parseRosterEntries(rosterEl.value) : [];
      if (!entries.length) {
        if (statusEl) statusEl.textContent = 'Enter at least 1 student code name to print personalized family letters.';
        return;
      }
      var tools = getSelectedTools();
      var baseOpts = getBaseOpts();
      var letters = entries.map(function (entry) {
        return buildLetterConfigForEntry(entry, tools, baseOpts);
      });
      api.openBatchFamilyPrivacyLetters(letters, {
        lang: (familyLangEl && familyLangEl.value) || 'en',
        schoolName: (schoolNameEl && schoolNameEl.value) ? String(schoolNameEl.value).trim() : '',
        dualLang: !!(familyDualLangEl && familyDualLangEl.checked),
      });
      if (statusEl) statusEl.textContent = 'Opened ' + letters.length + ' personalized Family Privacy & QR letter' + (letters.length === 1 ? '' : 's') + ' (1 per page, zero storage).';
    });
  }

  applyConfigHash();
  renderSheet();

  window.AlloPacketsDeskCards = {
    parseRoster: parseRoster,
    parseRosterEntries: parseRosterEntries,
    detectSisCsvFormat: detectSisCsvFormat,
    anonymizeSisRosterCsv: anonymizeSisRosterCsv,
    buildNameKeyCsv: buildNameKeyCsv,
    getAnonymizedKeyRows: function () { return anonymizedKeyRows.slice(); },
    applyGradePreset: applyGradePreset,
    buildToolUrl: buildToolUrl,
    buildConfigTemplateUrl: buildConfigTemplateUrl,
    buildBlankCsvTemplate: buildBlankCsvTemplate,
    renderSheet: renderSheet,
  };
})();
