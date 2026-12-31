// The "Find a picture" page (packets-pictures.html).
// This is the one Packets page that may contact other websites, and it does so only after the teacher
// turns on "Search for pictures online" and presses Search. Nothing is sent when the page opens.
// What is sent: the search word, to the three services below, and then requests for the pictures shown.
// No cookies (every request is made without credentials), no referrer, no account, no key.
// A chosen picture is made small and kept, with its credit, by packets_my_words.js in this browser.
// Everything a service returns is shown as text (textContent). No markup is ever built from it.
//
// The services, their public keyless interfaces, and what was read before this was written:
//   Global Symbols      globalsymbols.com/api/v1/labels/search   "Public endpoints are available without
//                       an API key." Each result names its symbol set and the set's license.
//   Openverse           api.openverse.org/v1/images/             anonymous use: 20 searches a minute and 200 a
//                       day for each network address. Its terms ask a page to say that it uses Openverse
//                       and is not endorsed by it; the page says so beside the results.
//   Wikimedia Commons   commons.wikimedia.org/w/api.php          one request for each search, origin=*.
(function (root) {
  'use strict';

  // The only addresses this page asks for. The page's rule (connect-src, img-src) names the same hosts.
  var GS_SEARCH = 'https://globalsymbols.com/api/v1/labels/search';
  var GS_SET = 'https://globalsymbols.com/symbolsets/';
  var OV_IMAGES = 'https://api.openverse.org/v1/images/';
  var COMMONS_API = 'https://commons.wikimedia.org/w/api.php';
  // Written into a credit as text. Never asked for.
  var CC = 'https://creativecommons.org/';
  var HOSTS = {
    search: ['globalsymbols.com', 'api.openverse.org', 'commons.wikimedia.org'],
    pictures: ['globalsymbols.com', 'api.openverse.org', 'thumb.wikimedia.org', 'upload.wikimedia.org'],
  };
  var SERVICES = [
    { id: 'globalsymbols', name: 'Global Symbols' },
    { id: 'openverse', name: 'Openverse' },
    { id: 'commons', name: 'Wikimedia Commons' },
  ];
  var MOST = 8;                 // pictures shown for each service
  var SEARCH_MS = 25000;
  var COPY_MS = 25000;
  var COPY_MAX = 8388608;       // a picture file larger than this is not copied
  var KEEP_KEY = 'alloflow-packets-pictures/1';
  var SHARED_UDL_KEY = 'alloflow-packets-packs-udl/1';
  var WALL_CSP = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'";
  var WALL_FONTS = {
    arial: { id: 'arial', label: 'Default Arial', docx: 'Arial', css: 'Arial, Helvetica, sans-serif' },
    lexend: { id: 'lexend', label: 'Lexend', docx: 'Lexend', css: 'Lexend, "Atkinson Hyperlegible", Verdana, sans-serif' },
    atkinson: { id: 'atkinson', label: 'Atkinson Hyperlegible', docx: 'Atkinson Hyperlegible', css: '"Atkinson Hyperlegible", Verdana, sans-serif' },
    opendyslexic: { id: 'opendyslexic', label: 'OpenDyslexic', docx: 'OpenDyslexic', css: 'OpenDyslexic, "Comic Sans MS", Arial, sans-serif' },
    andika: { id: 'andika', label: 'Andika', docx: 'Andika', css: 'Andika, Verdana, sans-serif' },
  };
  var HOMOGRAPH_NOTE = 'This word has more than one meaning \u2014 double-check the picture or draw/upload your own.';
  var PHRASE_MATCH_NOTE = 'Related phrase \u2014 check that the picture matches this exact word.';
  var HOMOGRAPH_FALLBACK = Object.assign(Object.create(null), {
    bat: 1, bark: 1, bank: 1, crane: 1, date: 1, fan: 1, jam: 1, match: 1, mint: 1, mole: 1,
    nail: 1, palm: 1, pitch: 1, seal: 1, spring: 1, trunk: 1, ash: 1, needle: 1, frank: 1, swift: 1,
  });
  var FALLBACK_PNG_URI = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==';
  // The service spells this field the British way.
  var GS_LICENSE = 'licen' + 'ce';

  // Words in a title, a description, a tag or a category that keep a picture off the page. The same list
  // the app uses for its own picture search (alt_text_source.jsx): clear signals only.
  var BLOCK = /\b(nud(e|es|ity|ism|ist|ists)|naked (man|men|woman|women|people|persons?|body|bodies|girls?|boys?|child|children)|erotic\w*|porn\w*|genital\w*|penis(es)?|vagina\w*|vulva\w*|nipples?|topless|bottomless|lingerie|bdsm|fetish\w*|masturbat\w*|sexual (intercourse|activity|acts?)|sex acts?|gore|gory|corpses?|cadavers?|dead bodies|decapitat\w*|beheading\w*|mutilat\w*|lynching\w*|executions?|torture\w*|suicide\w*|self[- ]harm\w*)\b/i;
  // A picture or a symbol set that says a model made it is left out.
  var MADE = /\b(?:a[.]?i[.]?[- ](?:generated|made|created|art|artwork|images?|pictures?)|(?:generated|made|created) (?:by|with|using) (?:an? )?(?:a[.]?i\b|artificial)|artificial intelligence|machine[- ]generated|stable[- ]?diffusion|midjourney|dall[- ]?e\b|generative)/i;
  var MADE_SET = /\bA[.]?I[.]?\b/;

  function isObject(value) { return !!value && typeof value === 'object' && !Array.isArray(value); }
  function text(value, max) { return (typeof value === 'string' || typeof value === 'number' ? String(value) : '').slice(0, max); }

  // HTML from a service, as one line of plain text: tags out, character references read.
  var NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
  function plain(value, max) {
    var out = text(value, 20000).replace(/<[^>]*>/g, ' ').replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, function (whole, name) {
      var code = /^#x/i.test(name) ? parseInt(name.slice(2), 16) : /^#/.test(name) ? parseInt(name.slice(1), 10) : -1;
      if (code >= 0) { try { return String.fromCodePoint(code >= 32 ? code : 32); } catch (_) { return ' '; } }
      return Object.prototype.hasOwnProperty.call(NAMED, name.toLowerCase()) ? NAMED[name.toLowerCase()] : whole;
    });
    return out.replace(/[\x00-\x1f\x7f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || 200);
  }

  // An https address on one of the named hosts, without its query, or ''.
  function httpsOn(address, hosts) {
    var parsed;
    try { parsed = new URL(text(address, 2000)); } catch (_) { return ''; }
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password || parsed.port || hosts.indexOf(parsed.hostname) < 0) return '';
    return 'https://' + parsed.hostname + parsed.pathname;
  }
  // Any https address, for a credit. It is stored as text and never asked for.
  function httpsAny(address) {
    var parsed;
    try { parsed = new URL(text(address, 500)); } catch (_) { return ''; }
    return parsed.protocol === 'https:' && !parsed.username && !parsed.password ? parsed.href : '';
  }

  // ---------------------------------------------------------------------------------------------------
  // Licenses. Shown: public domain, CC0, CC BY, CC BY-SA. Everything else is left out, and so is a picture
  // with no stated license. Takes a code ("by-sa", "cc-by-sa-4.0", "pdm") or a name ("CC BY-SA 4.0").
  // Returns { label, url } or null.
  // ---------------------------------------------------------------------------------------------------
  function notOpen(value) { return /(^|[^a-z])(nc|nd)([^a-z]|$)|non-?commercial|no-?deriv/i.test(text(value, 200)); }
  function openLicense(code, version, address) {
    var t = text(code, 120).toLowerCase().trim().replace(/creative\s*commons/g, 'cc').replace(/[\s_]+/g, '-').replace(/^cc-(?=by|zero|pd)/, '');
    if (!t || notOpen(t)) return null;
    var given = '';
    try { var parsed = new URL(text(address, 500)); if (parsed.hostname === 'creativecommons.org' && /^https?:$/.test(parsed.protocol)) given = CC + parsed.pathname.replace(/^\/+/, ''); } catch (_) { given = ''; }
    if (/^(cc0|zero)(-|$)/.test(t)) return { label: 'CC0', url: CC + 'publicdomain/zero/1.0/' };
    if (/^(pdm|pd|public-domain|publicdomain)(-|$)/.test(t)) return { label: 'Public domain', url: /publicdomain/.test(given) ? given : '' };
    var found = /^by(-sa)?(?:-(\d(?:\.\d)?))?(?:-([a-z]{2,5}))?$/.exec(t);
    if (!found) return null;
    var kind = found[1] ? 'by-sa' : 'by';
    var number = found[2] || (/^\d(?:\.\d)?$/.test(text(version, 8)) ? text(version, 8) : '');
    var computed = number ? CC + 'licenses/' + kind + '/' + number + '/' + (found[3] ? found[3] + '/' : '') : '';
    return { label: 'CC ' + kind.toUpperCase() + (number ? ' ' + number : '') + (found[3] ? ' ' + found[3] : ''), url: given.indexOf(CC + 'licenses/' + kind + '/') === 0 ? given : computed };
  }

  // ---------------------------------------------------------------------------------------------------
  // What each service returns, as a list of pictures: { key, service, title, author, license,
  // licenseUrl, source, sourceUrl, show }. `show` is the one address the browser asks for: to show the
  // picture, and again to copy it. leftOut counts what was dropped (license, wording, no picture).
  // ---------------------------------------------------------------------------------------------------
  // Whole-word match check for Global Symbols labels so server-side fuzzy matches
  // (e.g. "duck" for "duct", or "catch" for "cat") never slip into the symbol results.
  function wordMatchForms(word) {
    var w = String(word == null ? '' : word).trim().toLowerCase().replace(/[^a-z]/g, '');
    var forms = Object.create(null);
    if (!w) return forms;
    var add = function (s) { if (s && s.length >= 2) forms[s] = true; };
    var expand = function (base) {
      add(base);
      add(base + 's');
      add(base + 'es');
      if (base.length >= 2 && /[^aeiou]y$/.test(base)) {
        add(base.slice(0, -1) + 'ies');
        add(base.slice(0, -1) + 'ied');
      }
      if (base.length >= 3 && /fe$/.test(base)) add(base.slice(0, -2) + 'ves');
      else if (base.length >= 3 && /f$/.test(base)) add(base.slice(0, -1) + 'ves');
      add(base + 'ed');
      add(base + 'ing');
      if (base.length >= 3 && /e$/.test(base) && !/ee$/.test(base)) {
        add(base + 'd');
        add(base.slice(0, -1) + 'ing');
      }
      if (base.length >= 3 && /[aeiou][bcdfghjklmnpqrstvz]$/.test(base)) {
        var dbl = base + base.charAt(base.length - 1);
        add(dbl + 'ed');
        add(dbl + 'ing');
      }
    };
    expand(w);
    if (w.length >= 5 && /ies$/.test(w)) expand(w.slice(0, -3) + 'y');
    else if (w.length >= 5 && /ves$/.test(w)) { expand(w.slice(0, -3) + 'f'); expand(w.slice(0, -3) + 'fe'); }
    else if (w.length >= 4 && /(?:ch|sh|[sxz]|o)es$/.test(w)) expand(w.slice(0, -2));
    if (w.length >= 4 && /s$/.test(w) && !/ss$/.test(w)) expand(w.slice(0, -1));
    return forms;
  }
  function titleMatchesWord(title, word) {
    var w = String(word == null ? '' : word).trim().toLowerCase().replace(/[^a-z]/g, '');
    if (!w) return true;
    var tokens = String(title == null ? '' : title).toLowerCase().split(/[^a-z]+/).filter(Boolean);
    if (!tokens.length) return false;
    var forms = wordMatchForms(w);
    for (var i = 0; i < tokens.length; i++) {
      if (forms[tokens[i]]) return true;
    }
    return false;
  }

  function fromGlobalSymbols(rows, word) {
    var out = [], seen = Object.create(null), left = 0;
    var queryWord = String(word == null ? '' : word).trim().toLowerCase();
    (Array.isArray(rows) ? rows : []).forEach(function (row) {
      var picto = isObject(row) && isObject(row.picto) ? row.picto : null, set = picto && isObject(picto.symbolset) ? picto.symbolset : null;
      var show = picto ? httpsOn(picto.image_url, ['globalsymbols.com']) : '';
      if (!show || seen[show]) return;
      var terms = set && isObject(set[GS_LICENSE]) ? set[GS_LICENSE] : null;
      var license = terms && !notOpen(terms.name) && !notOpen(terms.properties) ? openLicense(terms.properties || terms.name, terms.version, terms.url) : null;
      var title = plain(row.text, 120), setName = set ? plain(set.name, 80) : '';
      if (!license || !title || !setName || MADE_SET.test(setName) || MADE.test(setName) || BLOCK.test(title + ' | ' + plain(row.description, 400)) || (queryWord && !titleMatchesWord(title, queryWord))) { left++; return; }
      seen[show] = true;
      out.push({ key: 'globalsymbols:' + text(picto.id, 20), service: 'globalsymbols', title: title, author: plain(set.publisher, 160), license: license.label, licenseUrl: license.url,
        source: setName + ', on Global Symbols', sourceUrl: /^[a-z0-9-]{1,80}$/.test(text(set.slug, 90)) ? GS_SET + set.slug : '', show: show,
        exact: title.toLowerCase() === queryWord });
    });
    // A symbol named exactly as the word comes before "cat bed" and "catch".
    var ordered = out.filter(function (one) { return one.exact; }).concat(out.filter(function (one) { return !one.exact; }));
    // At most three from one symbol set at first, so that one large set does not fill the group.
    var perSet = {}, first = [], rest = [];
    ordered.forEach(function (one) {
      perSet[one.source] = (perSet[one.source] || 0) + 1;
      (perSet[one.source] <= 3 ? first : rest).push(one);
    });
    return { pictures: first.concat(rest).slice(0, MOST).map(function (one) { delete one.exact; return one; }), leftOut: left };
  }

  function fromOpenverse(json) {
    var out = [], left = 0;
    (isObject(json) && Array.isArray(json.results) ? json.results : []).forEach(function (row) {
      if (!isObject(row) || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(text(row.id, 40))) return;
      var license = openLicense(row.license, row.license_version, row.license_url);
      var title = plain(row.title, 120), author = plain(row.creator, 160);
      var tags = (Array.isArray(row.tags) ? row.tags : []).slice(0, 60).map(function (tag) { return isObject(tag) ? plain(tag.name, 60) : ''; }).join(' | ');
      // The strictest setting the service has: only results it marks as not mature, with no sensitivity note at all.
      var calm = row.mature === false && (!Array.isArray(row.unstable__sensitivity) || !row.unstable__sensitivity.length);
      var words = title + ' | ' + author + ' | ' + tags;
      if (!license || !calm || BLOCK.test(words) || MADE.test(words)) { left++; return; }
      out.push({ key: 'openverse:' + row.id, service: 'openverse', title: title, author: author, license: license.label, licenseUrl: license.url,
        source: 'Openverse', sourceUrl: httpsAny(row.foreign_landing_url), show: OV_IMAGES + row.id + '/thumb/' });
    });
    return { pictures: out.slice(0, MOST), leftOut: left };
  }

  function fromCommons(json) {
    var pages = isObject(json) && isObject(json.query) ? json.query.pages : null;
    var list = Array.isArray(pages) ? pages.slice() : isObject(pages) ? Object.keys(pages).map(function (key) { return pages[key]; }) : [];
    list.sort(function (a, b) { return (Number(a && a.index) || 0) - (Number(b && b.index) || 0); });
    var out = [], left = 0;
    list.forEach(function (page) {
      var info = isObject(page) && Array.isArray(page.imageinfo) && isObject(page.imageinfo[0]) ? page.imageinfo[0] : null;
      // Still pictures only.
      if (!info || !/^image\/(jpeg|png|webp)$/i.test(text(info.mime, 40))) return;
      var meta = isObject(info.extmetadata) ? info.extmetadata : {};
      var value = function (key) { return isObject(meta[key]) && meta[key].value != null ? meta[key].value : ''; };
      var short = plain(value('LicenseShortName'), 120), code = plain(value('License'), 60);
      var license = notOpen(short) || notOpen(code) ? null : openLicense(short, '', value('LicenseUrl')) || openLicense(code, '', value('LicenseUrl'));
      var show = httpsOn(info.thumburl, ['thumb.wikimedia.org', 'upload.wikimedia.org']);
      var title = plain(text(page.title, 300).replace(/^File:/i, '').replace(/\.[a-z0-9]{2,5}$/i, '').replace(/_/g, ' '), 120);
      var author = plain(value('Attribution'), 160) || plain(value('Artist'), 160);
      var words = title + ' | ' + author + ' | ' + plain(value('ImageDescription'), 600) + ' | ' + plain(value('Categories'), 4000);
      if (!license || !show || !title || BLOCK.test(words) || MADE.test(words)) { left++; return; }
      out.push({ key: 'commons:' + text(page.pageid, 20), service: 'commons', title: title, author: author, license: license.label, licenseUrl: license.url,
        source: 'Wikimedia Commons', sourceUrl: httpsOn(info.descriptionurl, ['commons.wikimedia.org']), show: show });
    });
    return { pictures: out.slice(0, MOST), leftOut: left };
  }

  // The address of one search. The word is letters only (the store's rule), so it is sent as it is.
  function searchAddress(service, word) {
    if (typeof word !== 'string' || !/^[a-z]{2,24}$/.test(word)) return '';
    if (service === 'globalsymbols') return GS_SEARCH + '?query=' + word + '&language=eng&language_iso_format=639-3&limit=100&expand=picto.symbolset';
    if (service === 'openverse') return OV_IMAGES + '?q=' + word + '&license=cc0,pdm,by,by-sa&mature=false&page_size=20';
    if (service === 'commons') return COMMONS_API + '?action=query&format=json&formatversion=2&origin=*&generator=search&gsrsearch=' + word + '%20filetype%3Abitmap&gsrnamespace=6&gsrlimit=20'
      + '&prop=imageinfo&iiprop=url%7Cmime%7Cextmetadata&iiurlwidth=330&iiextmetadatafilter=LicenseShortName%7CLicense%7CLicenseUrl%7CArtist%7CAttribution%7CImageDescription%7CCategories';
    return '';
  }
  var READ = { globalsymbols: fromGlobalSymbols, openverse: fromOpenverse, commons: fromCommons };

  function normalizeWallFont(value) {
    var s = String(value == null ? '' : value).trim().toLowerCase().replace(/[\s_-]+/g, '');
    if (s === 'lexend') return 'lexend';
    if (s === 'atkinson' || s === 'atkinsonhyperlegible') return 'atkinson';
    if (s === 'opendyslexic') return 'opendyslexic';
    if (s === 'andika' || s === 'andikasil') return 'andika';
    return 'arial';
  }
  function normalizePageSize(value) {
    return String(value == null ? '' : value).trim().toLowerCase() === 'a4' ? 'a4' : 'letter';
  }
  function escHtml(value) {
    var _h = root && root.AlloPacketStudioHelpers;
    if (_h && typeof _h.escHtml === 'function') return _h.escHtml(value);
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function stripSchemes(value) {
    return String(value == null ? '' : value).replace(/\b[a-z][a-z0-9+.-]{1,12}:\/\/+/gi, '').replace(/\/{2,}/g, '/');
  }
  function isHomographWord(word, hit) {
    if (hit && hit.homograph === true) return true;
    var matcher = root && (root.AlloWordPictureMatcher || (root.AlloModules && root.AlloModules.WordPictureMatcher));
    if (matcher && typeof matcher.isHomograph === 'function') {
      try { if (matcher.isHomograph(word)) return true; } catch (_) {}
    }
    var clean = String(word == null ? '' : word).trim().toLowerCase().replace(/[^a-z]/g, '');
    return !!(clean && HOMOGRAPH_FALLBACK[clean]);
  }
  function buildWordWallHtml(entries, opts) {
    var options = isObject(opts) ? opts : {};
    var fontId = normalizeWallFont(options.fontFamily || options.font);
    var fontCss = (WALL_FONTS[fontId] || WALL_FONTS.arial).css;
    var pageSize = normalizePageSize(options.pageSize);
    var pageRule = pageSize === 'a4' ? 'A4' : 'letter';
    var creditFn = typeof options.creditLine === 'function'
      ? options.creditLine
      : (root && root.AlloPacketMyWords && typeof root.AlloPacketMyWords.creditLine === 'function' ? root.AlloPacketMyWords.creditLine : null);
    var list = (Array.isArray(entries) ? entries : []).filter(function (e) {
      return e && typeof e.word === 'string' && e.word.trim() && e.picture && typeof e.picture.dataUri === 'string' && /^data:image\/(?:png|jpeg|jpg|webp|gif|svg\+xml)[;,]/i.test(e.picture.dataUri);
    });
    var pages = [];
    for (var i = 0; i < list.length; i += 4) pages.push(list.slice(i, i + 4));
    var cvdOn = options.cvdPalette === true;
    var css = [
      '@page { size: ' + pageRule + '; margin: 12mm; }',
      '* { box-sizing: border-box; }',
      'html, body { margin: 0; padding: 0; background: #ffffff; color: #000000; font-family: ' + fontCss + '; }',
      'body { padding: 12mm; }',
      cvdOn ? ':root { --cvd-blue: #0072B2; --cvd-vermillion: #D55E00; --cvd-green: #009E73; --cvd-orange: #E69F00; --cvd-sky: #56B4E9; --cvd-purple: #CC79A7; }' : '',
      '.ww-noprint { margin: 0 0 8mm; padding: 3mm 4mm; border: 1px solid #808080; color: #000000; background: #ffffff; font-size: 11pt; }',
      '.ww-page { display: grid; grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(2, 1fr); gap: 8mm; min-height: 240mm; page-break-after: always; break-after: page; }',
      '.ww-page:last-of-type { page-break-after: auto; break-after: auto; }',
      '.ww-card { display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: 6mm; border: 2px solid ' + (cvdOn ? 'var(--cvd-blue, #0072B2)' : '#000000') + '; background: #ffffff; color: #000000; break-inside: avoid; text-align: center; }',
      '.ww-pic { width: 58mm; height: 58mm; max-width: 100%; object-fit: contain; background: #ffffff; border: 1px solid ' + (cvdOn ? 'var(--cvd-green, #009E73)' : '#808080') + '; }',
      '.ww-word { margin: 4mm 0 2mm; font-size: 32pt; font-weight: 700; line-height: 1.15; letter-spacing: 0.02em; color: #000000; word-break: break-word; }',
      '.ww-credit { margin: 0; font-size: 8.5pt; line-height: 1.3; color: #000000; }',
      ':focus-visible { outline: 3px solid #000000; outline-offset: 2px; }',
      '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; } }',
      '@media (forced-colors: active) { html, body, .ww-noprint, .ww-card, .ww-pic { background: Canvas; color: CanvasText; border-color: CanvasText; } }',
      '@media print { body { padding: 0; } .ww-noprint { display: none; } .ww-card { border-color: #000000; } .ww-pic { border-color: #808080; } }',
    ].filter(Boolean).join('\n');
    var pagesHtml = pages.length
      ? pages.map(function (group, idx) {
          var cardsHtml = group.map(function (entry) {
            var creditText = creditFn ? creditFn(entry.picture.credit) : (entry.picture.credit && entry.picture.credit.own ? "The teacher's own picture." : '');
            return '<article class="ww-card" data-word="' + escHtml(entry.word) + '">'
              + '<img class="ww-pic" src="' + escHtml(entry.picture.dataUri) + '" alt="' + escHtml(entry.word) + '">'
              + '<div class="ww-word">' + escHtml(entry.word) + '</div>'
              + (creditText ? '<p class="ww-credit">' + escHtml(stripSchemes(creditText)) + '</p>' : '')
              + '</article>';
          }).join('\n');
          return '<section class="ww-page" data-page="' + (idx + 1) + '" aria-label="Word Wall page ' + (idx + 1) + '">\n' + cardsHtml + '\n</section>';
        }).join('\n')
      : '<section class="ww-page" data-page="1"><article class="ww-card"><div class="ww-word">No saved pictures</div></article></section>';
    return [
      '<!doctype html>',
      '<html lang="en" data-wall-font="' + escHtml(fontId) + '" data-page-size="' + escHtml(pageSize) + '"' + (cvdOn ? ' data-cvd-palette="okabe-ito"' : '') + '>',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width,initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + WALL_CSP + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>Classroom Word Wall Cards</title>',
      '<style>',
      css,
      '</style>',
      '</head>',
      '<body>',
      '<main>',
      '<p class="ww-noprint">Classroom Word Wall (4 large-print cards per page). Print from your browser menu at 100% scale.</p>',
      pagesHtml,
      '</main>',
      '</body>',
      '</html>',
    ].join('\n');
  }

  var api = { SERVICES: SERVICES, HOSTS: HOSTS, MOST: MOST, KEEP_KEY: KEEP_KEY, WALL_FONTS: WALL_FONTS, HOMOGRAPH_NOTE: HOMOGRAPH_NOTE, openLicense: openLicense, fromGlobalSymbols: fromGlobalSymbols, fromOpenverse: fromOpenverse, fromCommons: fromCommons, searchAddress: searchAddress, plain: plain, isHomographWord: isHomographWord, buildWordWallHtml: buildWordWallHtml };
  if (root) root.AlloPacketPictures = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;

  // ---------------------------------------------------------------------------------------------------
  // The page
  // ---------------------------------------------------------------------------------------------------
  var doc = root && root.document;
  if (!doc || !doc.getElementById('word') || !doc.getElementById('online-on')) return;
  var store = root.AlloPacketMyWords;

  var $ = function (id) { return doc.getElementById(id); };
  var el = function (tag, className, words) {
    var node = doc.createElement(tag);
    if (className) node.className = className;
    if (words != null) node.textContent = words;
    return node;
  };
  var add = function (parent) {
    for (var i = 1; i < arguments.length; i++) if (arguments[i]) parent.appendChild(arguments[i]);
    return parent;
  };
  var setText = function (id, words) { var node = $(id); if (node) node.textContent = words; };
  var show = function (id, on) { var node = $(id); if (node) node.hidden = !on; };
  var empty = function (node) { while (node && node.firstChild) node.removeChild(node.firstChild); };
  var count = function (n, one, many) { return n + ' ' + (n === 1 ? one : many); };
  function ensureSrStatus() {
    var node = $('said');
    if (!node && doc && doc.body) {
      node = doc.createElement('p');
      node.id = 'said';
      node.className = 'sr-only';
      doc.body.appendChild(node);
    }
    if (node) {
      if (!node.classList.contains('sr-only')) node.classList.add('sr-only');
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
    }
    return node;
  }
  var say = function (words) {
    var node = ensureSrStatus();
    if (!node) return;
    node.textContent = '';
    node.textContent = words == null ? '' : String(words);
  };
  function prefersReducedMotion() {
    try {
      return !!(root && typeof root.matchMedia === 'function'
        && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }
  function scrollIntoViewRespectingMotion(node, opts) {
    if (!node || typeof node.scrollIntoView !== 'function') return;
    var behavior = prefersReducedMotion() ? 'auto' : ((opts && opts.behavior) || 'smooth');
    var block = (opts && opts.block) || 'nearest';
    try {
      node.scrollIntoView({ behavior: behavior, block: block });
    } catch (_) {
      try { node.scrollIntoView(); } catch (__) {}
    }
  }
  function isEditableTarget(target) {
    if (!target) return false;
    var tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!target.isContentEditable;
  }
  var PIC_CATEGORY_CUES = {
    globalsymbols: { cue: 'symbol', label: '[Symbol]' },
    openverse: { cue: 'photo', label: '[Photo]' },
    commons: { cue: 'commons', label: '[Commons]' },
    diagram: { cue: 'diagram', label: '[Diagram]' },
    teacher: { cue: 'teacher', label: '[My File]' },
    open: { cue: 'open-license', label: '[Open License]' },
  };
  function makeCategoryCue(kind) {
    var meta = PIC_CATEGORY_CUES[kind] || { cue: 'picture', label: '[Picture]' };
    var tag = el('span', 'pic-category-cue', meta.label);
    tag.setAttribute('data-cvd-cue', meta.cue);
    tag.setAttribute('data-pic-category-cue', meta.cue);
    return tag;
  }
  function applyCvdPalette(on) {
    var active = !!on;
    if (doc && doc.documentElement) {
      if (active) doc.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
      else doc.documentElement.removeAttribute('data-cvd-palette');
    }
    var btn = $('pictures-cvd-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.textContent = active ? 'Colorblind palette: On' : 'Colorblind palette';
    }
  }
  function toggleCvdPalette() {
    state.cvdPalette = !state.cvdPalette;
    applyCvdPalette(state.cvdPalette);
    say(state.cvdPalette ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
  }
  function mountCvdPaletteToggle() {
    if ($('pictures-cvd-toggle') || !doc) return $('pictures-cvd-toggle');
    var host = $('word-wall-controls') || ($('device') && $('device').querySelector('.source-go')) || doc.querySelector('main .wrap');
    if (!host) return null;
    var btn = el('button', 'btn btn-small', state && state.cvdPalette ? 'Colorblind palette: On' : 'Colorblind palette');
    btn.type = 'button';
    btn.id = 'pictures-cvd-toggle';
    btn.setAttribute('data-cvd-toggle', '1');
    btn.setAttribute('aria-pressed', state && state.cvdPalette ? 'true' : 'false');
    btn.addEventListener('click', toggleCvdPalette);
    host.appendChild(btn);
    applyCvdPalette(!!(state && state.cvdPalette));
    return btn;
  }
  var nameOf = function (service) { return SERVICES.filter(function (one) { return one.id === service; })[0].name; };

  var state = { word: '', searched: '', online: false, run: 0, busy: false, offlineRun: 0, queue: [], hadQueue: false, savedCount: 0, customWords: Object.create(null), cvdPalette: false };
  var offlineTimer = 0;

  function makeHomographBadge() {
    var badge = el('span', 'homograph-badge', 'Multiple meanings');
    badge.setAttribute('data-homograph-warn', 'true');
    badge.setAttribute('title', HOMOGRAPH_NOTE);
    var sr = el('span', 'sr-only', ' (' + HOMOGRAPH_NOTE + ')');
    badge.appendChild(sr);
    return badge;
  }
  function makePhraseBadge() {
    var badge = el('span', 'homograph-badge', 'Related phrase');
    badge.setAttribute('data-phrase-badge', 'true');
    badge.setAttribute('title', PHRASE_MATCH_NOTE);
    var sr = el('span', 'sr-only', ' (' + PHRASE_MATCH_NOTE + ')');
    badge.appendChild(sr);
    return badge;
  }
  function hasCustomPicture(word) {
    var clean = store && typeof store.normalizeWord === 'function' ? store.normalizeWord(word) : String(word || '').trim().toLowerCase();
    return !!(clean && state.customWords[clean] === true);
  }
  function mountHomographHost() {
    var hint = $('word-hint');
    if (!hint || !hint.parentNode || $('word-homograph-warn')) return;
    var row = el('p', 'hint');
    row.id = 'word-homograph-warn';
    row.hidden = true;
    hint.parentNode.appendChild(row);
  }
  function syncWordHomographWarn() {
    var box = $('word-homograph-warn');
    if (box) {
      empty(box);
      if (state.word && !hasCustomPicture(state.word) && isHomographWord(state.word)) {
        box.appendChild(makeHomographBadge());
        box.hidden = false;
      } else {
        box.hidden = true;
      }
    }
    if (state.word && hasCustomPicture(state.word)) {
      var offlineList = $('pics-offline');
      if (offlineList) {
        Array.prototype.slice.call(offlineList.querySelectorAll('[data-homograph-warn="true"]')).forEach(function (n) {
          if (n.parentNode) n.parentNode.removeChild(n);
        });
      }
      var resultsBox = $('results');
      if (resultsBox && state.searched === state.word) {
        Array.prototype.slice.call(resultsBox.querySelectorAll('[data-homograph-warn="true"]')).forEach(function (n) {
          if (n.parentNode) n.parentNode.removeChild(n);
        });
      }
    }
  }

  function storage() { try { return root.localStorage; } catch (_) { return null; } }
  function safeJsonParse(raw) {
    var _h = root && root.AlloPacketStudioHelpers;
    if (_h && typeof _h.safeJsonParse === 'function') return _h.safeJsonParse(raw, { throwOnError: true });
    return JSON.parse(raw, function (k, v) {
      return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
    });
  }
  function kept() {
    try { var saved = safeJsonParse((storage() && storage().getItem(KEEP_KEY)) || 'null'); return !!(saved && saved.online === true); } catch (_) { return false; }
  }
  function keep(on) {
    try {
      var place = storage();
      if (!place) return false;
      if (on) place.setItem(KEEP_KEY, JSON.stringify({ online: true })); else place.removeItem(KEEP_KEY);
      return true;
    } catch (_) { return false; }
  }

  // The word: from the address (#word=cat, #from=present&word=cat, or #word=cat&more=dog,sun) or typed
  function wordFromAddress() {
    var found = /[#&]word=([^&]*)/.exec(String(root.location && root.location.hash || ''));
    if (!found) return '';
    try { return store.normalizeWord(decodeURIComponent(found[1])); } catch (_) { return ''; }
  }
  function queueFromAddress(firstWord) {
    var found = /[#&]more=([^&]*)/.exec(String(root.location && root.location.hash || ''));
    if (!found) return [];
    var seen = Object.create(null), out = [];
    if (firstWord) seen[firstWord] = true;
    try {
      decodeURIComponent(found[1]).split(',').forEach(function (part) {
        if (out.length >= 50) return;
        var w = store.normalizeWord(part);
        if (w && !seen[w]) { seen[w] = true; out.push(w); }
      });
    } catch (_) {}
    return out;
  }
  function mountQueueControls() {
    var hint = $('word-hint');
    if (!hint || !hint.parentNode || $('queue-note')) return;
    var row = el('p', 'hint');
    row.id = 'queue-note';
    row.hidden = true;
    var skip = el('button', 'btn btn-text btn-small', 'Skip word');
    skip.type = 'button';
    skip.id = 'queue-skip';
    skip.hidden = true;
    skip.addEventListener('click', function () {
      if (!state.queue.length) return;
      var nextWord = state.queue.shift();
      $('word').value = nextWord;
      takeWord(nextWord, { immediate: true });
      drawQueueNote();
      $('word').focus();
    });
    hint.parentNode.appendChild(row);
    hint.parentNode.appendChild(skip);
  }
  function drawQueueNote() {
    var note = $('queue-note'), skip = $('queue-skip');
    if (!note) return;
    if (!state.queue.length) {
      note.textContent = '';
      note.hidden = true;
      if (skip) skip.hidden = true;
      return;
    }
    var preview = state.queue.slice(0, 4).join(', ') + (state.queue.length > 4 ? ', and more' : '');
    note.textContent = 'Next in your list (' + state.queue.length + ' more): ' + preview + '.';
    note.hidden = false;
    if (skip) skip.hidden = false;
  }
  function takeWord(value, options) {
    var opts = options || {};
    var word = store.normalizeWord(String(value || ''));
    if (word === state.word) return;
    state.word = word;
    state.offlineRun++;
    root.clearTimeout(offlineTimer);
    // Pictures found for another word are put away.
    if (state.searched && state.searched !== word) { state.run++; state.searched = ''; state.busy = false; show('results', false); drawSearch(); }
    if (!opts.keepSaved) show('saved', false);
    setText('device-said', '');
    setText('online-said', '');
    setText('offline-said', '');
    if ($('pics-offline')) empty($('pics-offline'));
    syncWordHomographWarn();
    if (word) {
      if (opts.immediate) searchOfflineDiagrams({ auto: true });
      else offlineTimer = root.setTimeout(function () { searchOfflineDiagrams({ auto: true }); }, 200);
    }
  }
  function needWord(saidId) {
    if (state.word) return true;
    setText(saidId, 'Type a word first: one word, 2 to 24 letters.');
    say('Type a word first: one word, 2 to 24 letters.');
    $('word').focus();
    return false;
  }

  // After a picture is saved
  function showSaved(word, entry) {
    var picture = entry && entry.picture;
    if (!picture) return;
    state.savedCount++;
    state.customWords[word] = !!(picture.credit && picture.credit.own === true);
    state.queue = state.queue.filter(function (item) { return item !== word; });
    var nextWord = state.queue.length ? state.queue.shift() : '';
    $('saved-picture').src = picture.dataUri;
    var line = 'Saved for the word ' + word + '. It is on this device only.';
    if (nextWord) {
      line = 'Saved for the word ' + word + '. Next word ready above: ' + nextWord + (state.queue.length ? ' (' + state.queue.length + ' more after that).' : '.');
    } else if (state.hadQueue) {
      line = 'Saved for the word ' + word + '. All words in your list are done. It is on this device only.';
    }
    setText('saved-line', line);
    setText('saved-credit', store.creditLine(picture.credit));
    show('saved', true);
    if (nextWord) {
      $('word').value = nextWord;
      takeWord(nextWord, { keepSaved: true, immediate: true });
    }
    drawQueueNote();
    syncWordHomographWarn();
    var title = $('saved-title');
    title.focus();
    scrollIntoViewRespectingMotion(title, { behavior: 'smooth', block: 'center' });
    say(line);
    drawMine();
  }
  function problemText(error, fallback) {
    return error && typeof error.code === 'string' && error.message ? error.message : fallback;
  }

  // 1. From my device
  function chooseFile() {
    setText('device-said', '');
    if (needWord('device-said')) $('file').click();
  }
  function fileChosen() {
    var input = $('file'), file = input.files && input.files[0], word = state.word;
    if (!file || !word) return;
    setText('device-said', 'Reading the picture.');
    store.resizeToDataUri(file, store.LIMITS.pictureSide).then(function (dataUri) {
      return store.put(word, { picture: { dataUri: dataUri, credit: { own: true } } });
    }).then(function (entry) {
      setText('device-said', '');
      if (state.word !== word) { drawMine(); return; }
      showSaved(word, entry);
    }, function (error) {
      if (state.word !== word) return;
      var words = problemText(error, 'That file could not be read as a picture. Choose another file.');
      setText('device-said', words);
      say(words);
    }).then(function () { try { input.value = ''; } catch (_) {} });
  }

  // 2. Search online: off until the teacher turns it on
  function drawSearch() {
    var button = $('search');
    button.textContent = state.busy ? 'Searching' : 'Search';
    if (state.busy) button.setAttribute('aria-disabled', 'true'); else button.removeAttribute('aria-disabled');
  }
  function drawOnline() {
    $('online-on').checked = state.online;
    show('online-more', state.online);
    drawSearch();
  }
  var activeStops = [];
  function abortOnline() {
    var list = activeStops.slice();
    activeStops = [];
    list.forEach(function (ctrl) { try { ctrl.abort(); } catch (_) {} });
  }
  var MAX_REMOTE_IMAGE_BYTES = 10 * 1024 * 1024;
  var MAX_REMOTE_JSON_BYTES = 2 * 1024 * 1024;
  function ask(address, ms, how) {
    if (root && (root._isDesktopBundledApp === true || root.__ALLOFLOW_DESKTOP_OFFLINE__ === true)) {
      return Promise.reject(new Error('offline'));
    }
    var control = typeof root.AbortController === 'function' ? new root.AbortController() : null;
    if (control) activeStops.push(control);
    var timer = root.setTimeout(function () { if (control) control.abort(); }, ms);
    var options = { method: 'GET', mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer' };
    if (control) options.signal = control.signal;
    var done = function () {
      root.clearTimeout(timer);
      if (control) activeStops = activeStops.filter(function (c) { return c !== control; });
    };
    var limitBytes = how === 'file' ? MAX_REMOTE_IMAGE_BYTES : MAX_REMOTE_JSON_BYTES;
    return root.fetch(address, options).then(function (response) {
      if (!response || !response.ok) { var refused = new Error('refused'); refused.status = response ? response.status : 0; throw refused; }
      var declaredLen = Number(response.headers && typeof response.headers.get === 'function' ? response.headers.get('content-length') : NaN);
      if (isFinite(declaredLen) && declaredLen > limitBytes) {
        if (response.body && typeof response.body.cancel === 'function') { try { response.body.cancel(); } catch (_) {} }
        throw new Error('too_big');
      }
      if (how === 'file') {
        return response.blob().then(function (blob) {
          if (blob && Number(blob.size) > limitBytes) throw new Error('too_big');
          return blob;
        });
      }
      if (typeof response.text === 'function') {
        return response.text().then(function (text) {
          if (text.length > limitBytes) throw new Error('too_big');
          return safeJsonParse(text);
        });
      }
      return response.json();
    }).then(function (value) { done(); return value; }, function (error) { done(); throw error; });
  }
  function pictureCard(picture, onDrop) {
    var item = el('li', 'pic');
    var image = el('img');
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.width = 160; image.height = 160;
    // Asked for without cookies and without a referrer, like the search itself.
    image.crossOrigin = 'anonymous';
    image.referrerPolicy = 'no-referrer';
    // A picture that does not arrive cannot be looked at, so it is not offered.
    image.addEventListener('error', function () {
      if (item.parentNode) {
        item.parentNode.removeChild(item);
        if (typeof onDrop === 'function') onDrop();
      }
    });
    image.src = picture.show;
    var by = picture.author ? 'by ' + picture.author : 'Author not named';
    var button = el('button', 'btn', 'Use this picture');
    button.type = 'button';
    button.setAttribute('aria-label', 'Use this picture: ' + (picture.title || 'no title') + ', ' + by + ', ' + picture.license);
    button.addEventListener('click', function () { usePicture(picture, item, button); });
    var activeWord = state.searched || state.word;
    var warnBadge = (activeWord && !hasCustomPicture(activeWord) && isHomographWord(activeWord)) ? makeHomographBadge() : null;
    if (!warnBadge && picture.service === 'globalsymbols' && activeWord && String(picture.title || '').trim().toLowerCase() !== String(activeWord).trim().toLowerCase()) {
      warnBadge = makePhraseBadge();
    }
    var catMeta = PIC_CATEGORY_CUES[picture.service] || { cue: 'picture', label: '[Picture]' };
    item.setAttribute('data-cvd-cue', catMeta.cue);
    return add(item, image, makeCategoryCue(picture.service), el('p', 'pic-title', picture.title || 'No title'), el('p', 'pic-by', by), el('p', 'pic-license', picture.license), warnBadge, button);
  }
  function searchOne(service, word, run) {
    var said = 'said-' + service, list = $('pics-' + service);
    empty(list);
    setText(said, 'Searching.');
    return ask(searchAddress(service, word), SEARCH_MS, 'json').then(function (json) {
      if (run !== state.run) return null;
      var found = READ[service](json, word);
      var remaining = found.pictures.length;
      var showCount = function () {
        setText(said, remaining ? count(remaining, 'picture.', 'pictures.') : 'No pictures with an open license were found here for this word.');
      };
      found.pictures.forEach(function (picture) {
        list.appendChild(pictureCard(picture, function () {
          if (run !== state.run) return;
          remaining = Math.max(0, remaining - 1);
          showCount();
        }));
      });
      showCount();
      return nameOf(service) + ': ' + (found.pictures.length ? count(found.pictures.length, 'picture', 'pictures') : 'no pictures') + '.';
    }, function (error) {
      if (run !== state.run) return null;
      var busy = error && error.status === 429;
      setText(said, busy ? nameOf(service) + ' has had too many searches from this network for now. Try again later.' : nameOf(service) + ' is not answering right now. Search again in a moment.');
      return nameOf(service) + ': ' + (busy ? 'too many searches for now' : 'not answering') + '.';
    });
  }
  function search() {
    if (state.busy || !state.online) return;
    setText('online-said', '');
    if (!needWord('online-said')) return;
    if (root.navigator && root.navigator.onLine === false) {
      setText('online-said', 'This device is offline. Connect to the internet, then search again.');
      say('This device is offline. Connect to the internet, then search again.');
      return;
    }
    var word = state.word, run = ++state.run;
    state.searched = word;
    state.busy = true;
    drawSearch();
    show('saved', false);
    setText('results-title', 'Pictures for the word ' + word);
    show('results', true);
    $('results-title').focus();
    say('Searching three services for ' + word + '.');
    Promise.all(SERVICES.map(function (service) { return searchOne(service.id, word, run); })).then(function (lines) {
      if (run !== state.run) return;
      state.busy = false;
      drawSearch();
      say(lines.filter(Boolean).join(' '));
    });
  }
  function usePicture(picture, item, button) {
    var word = state.searched, run = state.run, said = 'said-' + picture.service;
    if (!word || button.getAttribute('aria-disabled') === 'true') return;
    button.setAttribute('aria-disabled', 'true');
    item.classList.add('is-busy');
    say('Copying the picture.');
    var free = function () { button.removeAttribute('aria-disabled'); item.classList.remove('is-busy'); };
    ask(picture.show, COPY_MS, 'file').then(function (file) {
      var _h = root && root.AlloPacketStudioHelpers;
      if (_h && typeof _h.isFileWithinLimit === 'function' ? (!file || !file.size || !_h.isFileWithinLimit(file, COPY_MAX)) : (!file || !file.size || file.size > COPY_MAX)) throw new Error('size');
      return store.resizeToDataUri(file, store.LIMITS.pictureSide);
    }).then(function (dataUri) {
      var credit = { title: picture.title, author: picture.author, license: picture.license, licenseUrl: picture.licenseUrl, source: picture.source, sourceUrl: picture.sourceUrl,
        resized: dataUri.indexOf('data:image/svg') !== 0 };
      return store.put(word, { picture: { dataUri: dataUri, credit: credit } });
    }).then(function (entry) {
      free();
      if (run !== state.run || state.word !== word) { drawMine(); return; }
      showSaved(word, entry);
    }, function (error) {
      free();
      if (run !== state.run || state.word !== word) return;
      var words = problemText(error, 'This picture could not be copied. Choose another one.');
      setText(said, words);
      say(words);
    });
  }

  // My pictures
  function drawMine() {
    return store.list().then(function (rows) {
      var words = rows.filter(function (row) { return row.picture; }).map(function (row) { return row.word; });
      return store.getMany(words).then(function (entries) { return words.filter(function (word) { return entries[word] && entries[word].picture; }).map(function (word) { return entries[word]; }); });
    }).then(function (entries) {
      var list = $('mine-list');
      empty(list);
      state.customWords = Object.create(null);
      entries.forEach(function (entry) {
        var isOwn = !!(entry.picture && entry.picture.credit && entry.picture.credit.own === true);
        if (isOwn) state.customWords[entry.word] = true;
        var image = el('img');
        image.alt = '';
        image.width = 64; image.height = 64;
        image.src = entry.picture.dataUri;
        var button = el('button', 'btn btn-small', 'Remove');
        button.type = 'button';
        button.setAttribute('aria-label', 'Remove the picture for ' + entry.word);
        button.setAttribute('data-word', entry.word);
        button.addEventListener('click', function () { removeOne(entry.word); });
        var wordEl = el('p', 'mine-word', entry.word);
        var catCue = makeCategoryCue(isOwn ? 'teacher' : 'open');
        wordEl.appendChild(doc.createTextNode(' '));
        wordEl.appendChild(catCue);
        var warn = (!isOwn && isHomographWord(entry.word)) ? makeHomographBadge() : null;
        if (warn) { wordEl.appendChild(doc.createTextNode(' ')); wordEl.appendChild(warn); }
        var mineLi = el('li');
        mineLi.setAttribute('data-cvd-cue', isOwn ? 'teacher' : 'open-license');
        list.appendChild(add(mineLi, image, wordEl, el('p', 'mine-credit', store.creditLine(entry.picture.credit)), button));
      });
      syncWordHomographWarn();
      drawPicturesDiActions(entries);
      setText('mine-line', entries.length ? count(entries.length, 'word has a picture.', 'words have a picture.') + ' They are kept in this browser, on this device.' : 'No pictures yet.');
      show('remove-all', entries.length > 1);
      if (entries.length < 2) show('remove-all-ask', false);
      return entries.length;
    }).catch(function () {
      setText('mine-line', 'Could not read saved pictures in this browser.');
      return 0;
    });
  }
  function drawPicturesDiActions(entries) {
    var anchor = $('download-word-wall-docx') || $('download-word-wall') || $('mine-line');
    if (!anchor || !anchor.parentNode) return;
    var host = $('pictures-di-actions');
    var words = [];
    var seen = Object.create(null);
    (Array.isArray(entries) ? entries : []).forEach(function (entry) {
      var clean = String((entry && entry.word) || '').trim().replace(/\s+/g, ' ');
      var low = clean.toLowerCase();
      if (!clean || !/^[A-Za-z][A-Za-z' -]{0,30}$/.test(clean) || seen[low] || words.length >= 20) return;
      seen[low] = true;
      words.push(clean);
    });
    if (!words.length) {
      if (host) host.hidden = true;
      return;
    }
    if (!host) {
      host = el('p', 'actions no-print');
      host.id = 'pictures-di-actions';
      host.setAttribute('data-pictures-di-actions', '1');
      if (anchor.parentNode.parentNode && anchor.parentNode.classList && anchor.parentNode.classList.contains('actions')) {
        if (anchor.parentNode.nextSibling) anchor.parentNode.parentNode.insertBefore(host, anchor.parentNode.nextSibling);
        else anchor.parentNode.parentNode.appendChild(host);
      } else if (anchor.nextSibling) {
        anchor.parentNode.insertBefore(host, anchor.nextSibling);
      } else {
        anchor.parentNode.appendChild(host);
      }
    }
    host.hidden = false;
    host.textContent = '';
    var mkLink = function (label, href, attr) {
      var a = el('a', 'btn btn-small', label);
      a.href = href;
      a.target = '_blank';
      a.rel = 'noopener';
      a.setAttribute(attr, '1');
      return a;
    };
    host.appendChild(mkLink('Word-Card DI drill', 'packets-present-export.html#words=' + encodeURIComponent(words.join(',')) + '&script=1', 'data-pictures-di-cards'));
    host.appendChild(mkLink('Vocab Teacher script', 'packets-vocab.html#rehearse=' + encodeURIComponent(words.join(',')) + '&script=1', 'data-pictures-di-vocab'));
    var singleWords = words.filter(function (wTxt) { return /^[A-Za-z][A-Za-z'-]{1,23}$/.test(wTxt); }).slice(0, 12);
    if (singleWords.length) {
      host.appendChild(mkLink('Teach vocab live', 'packets-vocab-teach.html#words=' + encodeURIComponent(singleWords.join(',')), 'data-pictures-di-vocab-live'));
      host.appendChild(mkLink('Teach spelling live', 'packets-spelling-teach.html#words=' + encodeURIComponent(singleWords.join(',')), 'data-pictures-di-spelling-live'));
      host.appendChild(mkLink('Teach & blend saved words', 'packets-make.html#rehearse=' + encodeURIComponent(singleWords.join(',')) + '&teach=words', 'data-pictures-di-blend'));
    }
  }
  function removeOne(word) {
    var buttons = Array.prototype.slice.call($('mine-list').querySelectorAll('button[data-word]'));
    var at = buttons.map(function (button) { return button.getAttribute('data-word'); }).indexOf(word);
    var next = buttons[at + 1] ? buttons[at + 1].getAttribute('data-word') : buttons[at - 1] ? buttons[at - 1].getAttribute('data-word') : '';
    store.put(word, { picture: null }).then(function () {
      if ($('saved-line').textContent.indexOf(' ' + word + '.') >= 0) show('saved', false);
      return drawMine();
    }).then(function () {
      say('Removed the picture for ' + word + '.');
      var target = next ? $('mine-list').querySelector('button[data-word="' + next + '"]') : null;
      (target || $('mine-title')).focus();
    }, function (error) { say(problemText(error, 'The picture could not be removed.')); });
  }
  function removeAll() {
    store.list().then(function (rows) {
      var words = rows.filter(function (row) { return row.picture; }).map(function (row) { return row.word; });
      // One at a time. Only the picture goes: a recording or a split for the same word stays.
      return words.reduce(function (before, word) { return before.then(function () { return store.put(word, { picture: null }); }); }, Promise.resolve()).then(function () { return words.length; });
    }).then(function (n) {
      show('remove-all-ask', false);
      show('saved', false);
      return drawMine().then(function () { say('Removed ' + count(n, 'picture.', 'pictures.')); $('mine-title').focus(); });
    }, function (error) { say(problemText(error, 'The pictures could not be removed.')); });
  }

  // Built-in offline diagrams (word_picture_matcher.js, loaded on demand from this site only, zero external requests).
  var offlineLoader = null;
  function getOfflineMatcher() {
    return root.AlloWordPictureMatcher || (root.AlloModules && root.AlloModules.WordPictureMatcher) || null;
  }
  function loadOfflineMatcher() {
    if (getOfflineMatcher()) return Promise.resolve(getOfflineMatcher());
    if (!offlineLoader) {
      offlineLoader = new Promise(function (resolve) {
        if (!doc || !doc.head || typeof doc.createElement !== 'function') { offlineLoader = null; resolve(null); return; }
        var done = false;
        var script = el('script');
        var finish = function (failed) {
          if (done) return;
          done = true;
          var m = getOfflineMatcher();
          if (failed || !m) {
            offlineLoader = null;
            try { if (script && script.parentNode) script.parentNode.removeChild(script); } catch (_) {}
          }
          resolve(m);
        };
        var timer = root.setTimeout(function () { finish(true); }, 4000);
        script.src = 'word_picture_matcher.js';
        script.onload = function () { root.clearTimeout(timer); finish(false); };
        script.onerror = function () { root.clearTimeout(timer); finish(true); };
        doc.head.appendChild(script);
      });
    }
    return offlineLoader;
  }
  function svgToDataUri(svg) {
    if (typeof svg !== 'string' || !svg.trim()) return '';
    try {
      if (typeof root.TextEncoder === 'function' && typeof root.btoa === 'function') {
        var bytes = new root.TextEncoder().encode(svg), bin = '';
        for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return 'data:image/svg+xml;base64,' + root.btoa(bin);
      }
      return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    } catch (_) { return ''; }
  }
  function mountOfflineSection() {
    var device = $('device');
    if (!device || !device.parentNode || $('offline-lib')) return;
    var section = el('section', 'source');
    section.id = 'offline-lib';
    section.setAttribute('aria-labelledby', 'offline-title');
    var h2 = el('h2', '', 'Built-in diagrams');
    h2.id = 'offline-title';
    var about = el('p', 'source-about', 'Browse 696 K-12 curriculum diagrams bundled on this site. Works offline and sends nothing to other websites.');
    about.id = 'offline-about';
    var go = el('p', 'source-go');
    var btn = el('button', 'btn', 'Search built-in diagrams');
    btn.type = 'button';
    btn.id = 'offline-search';
    btn.setAttribute('aria-describedby', 'offline-about');
    go.appendChild(btn);
    var saidLine = el('p', 'source-said');
    saidLine.id = 'offline-said';
    var list = el('ul', 'pics');
    list.id = 'pics-offline';
    add(section, h2, about, go, saidLine, list);
    device.parentNode.insertBefore(section, device.nextSibling);
    btn.addEventListener('click', searchOfflineDiagrams);
  }
  function searchOfflineDiagrams(options) {
    var auto = !!(options && options.auto === true);
    if (!state.word) { if (!auto) needWord('offline-said'); return; }
    var word = state.word, run = ++state.offlineRun;
    var saidLine = $('offline-said'), list = $('pics-offline');
    if (!saidLine || !list) return;
    if (!auto) setText('offline-said', 'Searching built-in diagrams.');
    empty(list);
    loadOfflineMatcher().then(function (matcher) {
      if (run !== state.offlineRun || state.word !== word) return;
      if (!matcher) {
        if (!auto) {
          var fail = 'Built-in diagrams could not be loaded on this page.';
          setText('offline-said', fail); say(fail);
        }
        return;
      }
      var hits = [];
      if (typeof matcher.searchSymbolsWithDiagrams === 'function') {
        hits = matcher.searchSymbolsWithDiagrams(word, { preferDiagrams: true, limit: 12 }).filter(function (h) { return h && typeof h.svg === 'string'; });
      } else if (typeof matcher.getDiagram === 'function') {
        var one = matcher.getDiagram(word, '', word);
        if (one && typeof one.svg === 'string') hits = [one];
      }
      empty(list);
      if (!hits.length) {
        var none = auto ? 'No built-in diagram matched "' + word + '".' : 'No built-in diagram matched "' + word + '". Try choosing a file from your device or searching online.';
        setText('offline-said', none);
        if (!auto) say(none);
        return;
      }
      hits.forEach(function (hit) {
        var uri = svgToDataUri(hit.svg);
        if (!uri) return;
        var title = plain(hit.label || hit.alt || hit.word || word, 120);
        var li = el('li', 'pic');
        var img = el('img');
        img.src = uri;
        img.alt = '';
        img.width = 160; img.height = 160;
        var useBtn = el('button', 'btn', 'Use this picture');
        useBtn.type = 'button';
        useBtn.setAttribute('aria-label', 'Use ' + title + ' for ' + word);
        var useSaving = false;
        useBtn.addEventListener('click', function () {
          if (useSaving || useBtn.disabled) return;
          useSaving = true;
          useBtn.disabled = true;
          var targetWord = state.word || word;
          store.put(targetWord, { picture: { dataUri: uri, credit: { title: title, author: 'AlloFlow', license: 'AGPL-3.0', source: 'AlloFlow Curriculum Diagrams' } } }).then(function (entry) {
            useSaving = false;
            useBtn.disabled = false;
            showSaved(targetWord, entry);
          }, function (error) {
            useSaving = false;
            useBtn.disabled = false;
            var errMsg = problemText(error, 'This picture could not be saved.');
            setText('offline-said', errMsg); say(errMsg);
          });
        });
        var warnBadge = (!hasCustomPicture(word) && isHomographWord(word, hit)) ? makeHomographBadge() : null;
        li.setAttribute('data-cvd-cue', 'diagram');
        list.appendChild(add(li, img, makeCategoryCue('diagram'), el('p', 'pic-title', title), el('p', 'pic-by', 'Built-in curriculum diagram'), el('p', 'pic-license', 'AGPL-3.0'), warnBadge, useBtn));
      });
      var doneMsg = count(hits.length, 'built-in diagram', 'built-in diagrams') + ' for "' + word + '".';
      setText('offline-said', doneMsg);
      if (!auto) say(doneMsg);
    });
  }

  // ---------------------------------------------------------------------------------------------------
  // Offline Draw / Crop Studio modal (strict-CSP DOM-built, JSDOM-safe getContext('2d') guard)
  // ---------------------------------------------------------------------------------------------------
  var STUDIO_COLORS = [
    { hex: '#111111', cvdHex: '#000000', name: 'Black', cue: 'black' },
    { hex: '#1d4ed8', cvdHex: '#0072B2', name: 'Blue', cue: 'blue' },
    { hex: '#b91c1c', cvdHex: '#D55E00', name: 'Red', cue: 'vermillion' },
    { hex: '#15803d', cvdHex: '#009E73', name: 'Green', cue: 'green' },
  ];
  var STUDIO_SIZES = [
    { px: 4, label: 'Small' },
    { px: 10, label: 'Medium' },
    { px: 18, label: 'Large' },
  ];
  var studioModal = null;

  function safeCtx2d(canvas) {
    if (!canvas || typeof canvas.getContext !== 'function') return null;
    try { return canvas.getContext('2d') || null; } catch (_) { return null; }
  }

  function closeStudio(restoreFocus) {
    if (!studioModal) return;
    if (studioModal.onKey) doc.removeEventListener('keydown', studioModal.onKey);
    if (typeof studioModal.cleanup === 'function') {
      try { studioModal.cleanup(); } catch (_) {}
    }
    if (studioModal.el && studioModal.el.parentNode) studioModal.el.parentNode.removeChild(studioModal.el);
    var opener = studioModal.opener;
    studioModal = null;
    if (restoreFocus && opener && typeof opener.focus === 'function') opener.focus();
  }

  function openStudio() {
    setText('device-said', '');
    if (!needWord('device-said')) return;
    closeStudio(false);
    var targetWord = state.word;
    var activeTab = 'draw';
    var ink = STUDIO_COLORS[0].hex;
    var brushSize = STUDIO_SIZES[1].px;
    var erasing = false;
    var drawing = false;
    var lastPt = null;
    var undoStack = [];
    var strokes = [];
    var cropImg = null;

    var modal = el('div', 'source studio-modal');
    modal.id = 'studio-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'studio-title');

    var head = el('div', 'studio-head');
    var title = el('p', 'mine-word', 'Draw or crop picture for "' + targetWord + '"');
    title.id = 'studio-title';
    title.tabIndex = -1;
    var closeBtn = el('button', 'btn btn-small', 'Close');
    closeBtn.type = 'button';
    closeBtn.id = 'studio-close';
    closeBtn.addEventListener('click', function () { closeStudio(true); });
    add(head, title, closeBtn);

    var tabs = el('div', 'studio-tabs');
    tabs.setAttribute('role', 'tablist');
    var tabDraw = el('button', 'btn btn-small', 'Draw');
    tabDraw.type = 'button';
    tabDraw.id = 'studio-tab-draw';
    tabDraw.tabIndex = 0;
    tabDraw.setAttribute('role', 'tab');
    tabDraw.setAttribute('aria-selected', 'true');
    tabDraw.setAttribute('aria-controls', 'studio-panel-draw');
    var tabCrop = el('button', 'btn btn-small', 'Crop / Frame');
    tabCrop.type = 'button';
    tabCrop.id = 'studio-tab-crop';
    tabCrop.tabIndex = -1;
    tabCrop.setAttribute('role', 'tab');
    tabCrop.setAttribute('aria-selected', 'false');
    tabCrop.setAttribute('aria-controls', 'studio-panel-crop');
    add(tabs, tabDraw, tabCrop);

    // Draw panel
    var drawPanel = el('div', 'studio-panel');
    drawPanel.id = 'studio-panel-draw';
    drawPanel.setAttribute('role', 'tabpanel');
    drawPanel.setAttribute('aria-labelledby', 'studio-tab-draw');

    var drawCanvas = el('canvas', 'studio-canvas');
    drawCanvas.id = 'studio-draw-canvas';
    drawCanvas.width = 360;
    drawCanvas.height = 360;
    drawCanvas.style.touchAction = 'none';
    drawCanvas.setAttribute('aria-label', 'Drawing canvas for ' + targetWord);
    var drawCtx = safeCtx2d(drawCanvas);

    function fillCanvasWhite(ctx, w, h) {
      if (!ctx) return;
      try {
        ctx.fillStyle = '#ffffff';
        if (typeof ctx.fillRect === 'function') ctx.fillRect(0, 0, w, h);
      } catch (_) {}
    }
    fillCanvasWhite(drawCtx, 360, 360);

    function captureSnapshot() {
      var imgData = null;
      if (drawCtx && typeof drawCtx.getImageData === 'function') {
        try { imgData = drawCtx.getImageData(0, 0, 360, 360); } catch (_) { imgData = null; }
      }
      return { imgData: imgData, strokes: strokes.slice() };
    }
    function syncUndoBtn() {
      undoBtn.disabled = undoStack.length === 0;
    }
    function pushUndo() {
      undoStack.push(captureSnapshot());
      if (undoStack.length > 20) undoStack.shift();
      syncUndoBtn();
    }
    function replayStrokes() {
      fillCanvasWhite(drawCtx, 360, 360);
      if (!drawCtx) return;
      strokes.forEach(function (st) {
        if (!st || !st.pts || !st.pts.length) return;
        try {
          drawCtx.strokeStyle = st.color;
          drawCtx.lineWidth = st.size;
          drawCtx.lineCap = 'round';
          drawCtx.lineJoin = 'round';
          if (typeof drawCtx.beginPath === 'function') drawCtx.beginPath();
          if (typeof drawCtx.moveTo === 'function') drawCtx.moveTo(st.pts[0].x, st.pts[0].y);
          for (var i = 1; i < st.pts.length; i++) {
            if (typeof drawCtx.lineTo === 'function') drawCtx.lineTo(st.pts[i].x, st.pts[i].y);
          }
          if (typeof drawCtx.stroke === 'function') drawCtx.stroke();
        } catch (_) {}
      });
    }
    function canvasPoint(ev) {
      var rect = typeof drawCanvas.getBoundingClientRect === 'function' ? drawCanvas.getBoundingClientRect() : { left: 0, top: 0, width: 360, height: 360 };
      var w = rect.width || 360, h = rect.height || 360;
      var cx = ev && typeof ev.clientX === 'number' ? ev.clientX : 0;
      var cy = ev && typeof ev.clientY === 'number' ? ev.clientY : 0;
      return { x: Math.max(0, Math.min(360, (cx - rect.left) * (360 / w))), y: Math.max(0, Math.min(360, (cy - rect.top) * (360 / h))) };
    }
    var activeInputKind = '';
    var lastPointerEventAt = 0;
    function beginStroke(ev) {
      var isPtr = !!(ev && /^pointer/.test(String(ev.type || '')));
      var now = Date.now();
      if (isPtr) {
        lastPointerEventAt = now;
        if (drawing) return;
        activeInputKind = 'pointer';
        if (typeof drawCanvas.setPointerCapture === 'function' && ev.pointerId != null) {
          try { drawCanvas.setPointerCapture(ev.pointerId); } catch (_) {}
        }
      } else {
        if (drawing || (now - lastPointerEventAt) < 600) return;
        activeInputKind = 'mouse';
      }
      if (ev && typeof ev.preventDefault === 'function' && isPtr) ev.preventDefault();
      pushUndo();
      drawing = true;
      lastPt = canvasPoint(ev);
      var col = erasing ? '#ffffff' : ink;
      strokes.push({ color: col, size: brushSize, pts: [lastPt] });
      if (drawCtx) {
        try {
          drawCtx.fillStyle = col;
          if (typeof drawCtx.beginPath === 'function') drawCtx.beginPath();
          if (typeof drawCtx.arc === 'function') drawCtx.arc(lastPt.x, lastPt.y, brushSize / 2, 0, Math.PI * 2);
          if (typeof drawCtx.fill === 'function') drawCtx.fill();
        } catch (_) {}
      }
    }
    function moveStroke(ev) {
      if (!drawing) return;
      var isPtr = !!(ev && /^pointer/.test(String(ev.type || '')));
      if (isPtr && activeInputKind !== 'pointer') return;
      if (!isPtr && activeInputKind !== 'mouse') return;
      if (isPtr) lastPointerEventAt = Date.now();
      var pt = canvasPoint(ev);
      var cur = strokes[strokes.length - 1];
      if (cur) cur.pts.push(pt);
      if (drawCtx && lastPt) {
        try {
          drawCtx.strokeStyle = erasing ? '#ffffff' : ink;
          drawCtx.lineWidth = brushSize;
          drawCtx.lineCap = 'round';
          drawCtx.lineJoin = 'round';
          if (typeof drawCtx.beginPath === 'function') drawCtx.beginPath();
          if (typeof drawCtx.moveTo === 'function') drawCtx.moveTo(lastPt.x, lastPt.y);
          if (typeof drawCtx.lineTo === 'function') drawCtx.lineTo(pt.x, pt.y);
          if (typeof drawCtx.stroke === 'function') drawCtx.stroke();
        } catch (_) {}
      }
      lastPt = pt;
    }
    function endStroke(ev) {
      if (!drawing) return;
      var isPtr = !!(ev && /^pointer/.test(String(ev.type || '')));
      if (isPtr) lastPointerEventAt = Date.now();
      if (isPtr && activeInputKind && activeInputKind !== 'pointer') return;
      if (!isPtr && activeInputKind && activeInputKind !== 'mouse') return;
      drawing = false;
      activeInputKind = '';
      lastPt = null;
    }
    drawCanvas.addEventListener('pointerdown', beginStroke);
    drawCanvas.addEventListener('pointermove', moveStroke);
    drawCanvas.addEventListener('pointerup', endStroke);
    drawCanvas.addEventListener('pointercancel', endStroke);
    drawCanvas.addEventListener('mousedown', beginStroke);
    drawCanvas.addEventListener('mousemove', moveStroke);
    drawCanvas.addEventListener('mouseup', endStroke);
    if (root && typeof root.addEventListener === 'function') {
      root.addEventListener('pointerup', endStroke);
      root.addEventListener('pointercancel', endStroke);
      root.addEventListener('mouseup', endStroke);
    }

    var swatchRow = el('div', 'studio-row');
    swatchRow.setAttribute('role', 'group');
    swatchRow.setAttribute('aria-label', 'Ink colors');
    var swatchBtns = STUDIO_COLORS.map(function (sw, idx) {
      var activeHex = state.cvdPalette && sw.cvdHex ? sw.cvdHex : sw.hex;
      var b = el('button', 'btn btn-small', sw.name);
      b.type = 'button';
      b.setAttribute('data-studio-color', activeHex);
      b.setAttribute('data-cvd-cue', sw.cue || sw.name.toLowerCase());
      b.setAttribute('aria-pressed', idx === 0 ? 'true' : 'false');
      b.addEventListener('click', function () {
        ink = state.cvdPalette && sw.cvdHex ? sw.cvdHex : sw.hex;
        erasing = false;
        eraserBtn.setAttribute('aria-pressed', 'false');
        swatchBtns.forEach(function (other) { other.setAttribute('aria-pressed', other === b ? 'true' : 'false'); });
      });
      swatchRow.appendChild(b);
      return b;
    });
    swatchRow.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft' || ev.key === 'Home' || ev.key === 'End') {
        var cur = swatchBtns.indexOf(doc.activeElement);
        if (cur < 0) return;
        ev.preventDefault();
        var nextIdx = ev.key === 'Home' ? 0 : ev.key === 'End' ? swatchBtns.length - 1 : (cur + (ev.key === 'ArrowRight' ? 1 : -1) + swatchBtns.length) % swatchBtns.length;
        if (swatchBtns[nextIdx]) swatchBtns[nextIdx].focus();
      }
    });

    var sizeRow = el('div', 'studio-row');
    sizeRow.setAttribute('role', 'group');
    sizeRow.setAttribute('aria-label', 'Brush size');
    var sizeBtns = STUDIO_SIZES.map(function (sz, idx) {
      var b = el('button', 'btn btn-small', sz.label);
      b.type = 'button';
      b.setAttribute('data-studio-size', String(sz.px));
      b.setAttribute('aria-pressed', idx === 1 ? 'true' : 'false');
      b.addEventListener('click', function () {
        brushSize = sz.px;
        sizeBtns.forEach(function (other) { other.setAttribute('aria-pressed', other === b ? 'true' : 'false'); });
      });
      sizeRow.appendChild(b);
      return b;
    });

    var toolRow = el('div', 'studio-row');
    var eraserBtn = el('button', 'btn btn-small', 'Eraser');
    eraserBtn.type = 'button';
    eraserBtn.id = 'studio-eraser';
    eraserBtn.setAttribute('aria-pressed', 'false');
    eraserBtn.addEventListener('click', function () {
      erasing = !erasing;
      eraserBtn.setAttribute('aria-pressed', erasing ? 'true' : 'false');
    });
    var undoBtn = el('button', 'btn btn-small', 'Undo');
    undoBtn.type = 'button';
    undoBtn.id = 'studio-undo';
    undoBtn.disabled = true;
    undoBtn.addEventListener('click', function () {
      if (!undoStack.length) return;
      var snap = undoStack.pop();
      strokes = snap.strokes || [];
      if (snap.imgData && drawCtx && typeof drawCtx.putImageData === 'function') {
        try { drawCtx.putImageData(snap.imgData, 0, 0); } catch (_) { replayStrokes(); }
      } else {
        replayStrokes();
      }
      syncUndoBtn();
    });
    var clearBtn = el('button', 'btn btn-small', 'Clear');
    clearBtn.type = 'button';
    clearBtn.id = 'studio-clear';
    clearBtn.addEventListener('click', function () {
      pushUndo();
      strokes = [];
      fillCanvasWhite(drawCtx, 360, 360);
    });
    add(toolRow, eraserBtn, undoBtn, clearBtn);
    add(drawPanel, drawCanvas, swatchRow, sizeRow, toolRow);

    // Crop / Frame panel
    var cropPanel = el('div', 'studio-panel');
    cropPanel.id = 'studio-panel-crop';
    cropPanel.setAttribute('role', 'tabpanel');
    cropPanel.setAttribute('aria-labelledby', 'studio-tab-crop');
    cropPanel.hidden = true;

    var cropFileLabel = el('label', '', 'Choose a local image');
    cropFileLabel.htmlFor = 'studio-crop-file';
    var cropFileInput = el('input');
    cropFileInput.type = 'file';
    cropFileInput.id = 'studio-crop-file';
    cropFileInput.accept = 'image/*';
    var cropCanvas = el('canvas', 'studio-canvas');
    cropCanvas.id = 'studio-crop-canvas';
    cropCanvas.width = 256;
    cropCanvas.height = 256;
    cropCanvas.style.touchAction = 'none';
    cropCanvas.setAttribute('aria-label', 'Crop preview for ' + targetWord);
    var cropCtx = safeCtx2d(cropCanvas);
    fillCanvasWhite(cropCtx, 256, 256);

    function makeRange(id, labelText, min, max, step, val) {
      var wrap = el('div', 'studio-range');
      var lbl = el('label', '', labelText);
      lbl.htmlFor = id;
      var inp = el('input');
      inp.type = 'range';
      inp.id = id;
      inp.min = String(min);
      inp.max = String(max);
      inp.step = String(step);
      inp.value = String(val);
      var out = el('span', 'hint', '');
      add(wrap, lbl, inp, out);
      return { wrap: wrap, input: inp, out: out };
    }
    var zoomCtl = makeRange('studio-zoom', 'Zoom', 1, 3, 0.1, 1);
    var panXCtl = makeRange('studio-pan-x', 'Pan X', -100, 100, 1, 0);
    var panYCtl = makeRange('studio-pan-y', 'Pan Y', -100, 100, 1, 0);

    function renderCropPreview() {
      var zoom = Math.max(1, Math.min(3, Number(zoomCtl.input.value) || 1));
      var panX = Math.max(-100, Math.min(100, Number(panXCtl.input.value) || 0));
      var panY = Math.max(-100, Math.min(100, Number(panYCtl.input.value) || 0));
      zoomCtl.out.textContent = zoom.toFixed(1) + '\u00d7';
      panXCtl.out.textContent = panX + '%';
      panYCtl.out.textContent = panY + '%';
      fillCanvasWhite(cropCtx, 256, 256);
      if (!cropImg || !cropCtx || typeof cropCtx.drawImage !== 'function') return;
      var iw = Number(cropImg.naturalWidth || cropImg.width) || 256;
      var ih = Number(cropImg.naturalHeight || cropImg.height) || 256;
      var baseScale = Math.max(256 / iw, 256 / ih);
      var dw = iw * baseScale * zoom;
      var dh = ih * baseScale * zoom;
      var dx = (256 - dw) / 2 + (panX / 100) * 128;
      var dy = (256 - dh) / 2 + (panY / 100) * 128;
      try { cropCtx.drawImage(cropImg, dx, dy, dw, dh); } catch (_) {}
    }
    renderCropPreview();

    zoomCtl.input.addEventListener('input', renderCropPreview);
    panXCtl.input.addEventListener('input', renderCropPreview);
    panYCtl.input.addEventListener('input', renderCropPreview);

    cropFileInput.addEventListener('change', function () {
      var file = cropFileInput.files && cropFileInput.files[0];
      cropFileInput.value = '';
      if (!file) return;
      if (typeof file.size === 'number' && file.size > 12 * 1024 * 1024) {
        studioStatus.textContent = 'That image file is over 12 MB. Choose a smaller picture.';
        return;
      }
      studioStatus.textContent = 'Loading image.';
      var loadUrl = function (dataUrl) {
        if (typeof root.Image !== 'function') { studioStatus.textContent = 'Image preview is ready.'; return; }
        var img = new root.Image();
        img.onload = function () { cropImg = img; renderCropPreview(); studioStatus.textContent = 'Image loaded. Adjust zoom and pan, then save.'; };
        img.onerror = function () { studioStatus.textContent = 'That file could not be read as a picture.'; };
        img.src = dataUrl;
      };
      if (typeof root.FileReader === 'function') {
        var reader = new root.FileReader();
        reader.onload = function () { loadUrl(String(reader.result || '')); };
        reader.onerror = function () { studioStatus.textContent = 'That file could not be read.'; };
        try { reader.readAsDataURL(file); } catch (_) { studioStatus.textContent = 'That file could not be read.'; }
      }
    });

    add(cropPanel, cropFileLabel, cropFileInput, cropCanvas, zoomCtl.wrap, panXCtl.wrap, panYCtl.wrap);

    function switchTab(next) {
      activeTab = next === 'crop' ? 'crop' : 'draw';
      var isDraw = activeTab === 'draw';
      tabDraw.setAttribute('aria-selected', isDraw ? 'true' : 'false');
      tabCrop.setAttribute('aria-selected', isDraw ? 'false' : 'true');
      tabDraw.tabIndex = isDraw ? 0 : -1;
      tabCrop.tabIndex = isDraw ? -1 : 0;
      drawPanel.hidden = !isDraw;
      cropPanel.hidden = isDraw;
    }
    tabDraw.addEventListener('click', function () { switchTab('draw'); });
    tabCrop.addEventListener('click', function () { switchTab('crop'); });
    tabs.addEventListener('keydown', function (ev) {
      if (!ev || ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || ev.keyCode === 229) return;
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
        ev.preventDefault();
        var next = activeTab === 'draw' ? 'crop' : 'draw';
        switchTab(next);
        (next === 'crop' ? tabCrop : tabDraw).focus();
      } else if (ev.key === 'Home') {
        ev.preventDefault();
        switchTab('draw');
        tabDraw.focus();
      } else if (ev.key === 'End') {
        ev.preventDefault();
        switchTab('crop');
        tabCrop.focus();
      }
    });

    var studioStatus = el('p', 'source-said');
    studioStatus.id = 'studio-status';
    studioStatus.setAttribute('role', 'status');

    var actionsRow = el('div', 'studio-row');
    var saveBtn = el('button', 'btn btn-primary', 'Save picture');
    saveBtn.type = 'button';
    saveBtn.id = 'studio-save';
    var cancelBtn = el('button', 'btn', 'Cancel');
    cancelBtn.type = 'button';
    cancelBtn.addEventListener('click', function () { closeStudio(true); });
    add(actionsRow, saveBtn, cancelBtn);

    function exportStudioPng() {
      var srcCanvas = activeTab === 'crop' ? cropCanvas : drawCanvas;
      var uri = '';
      if (activeTab === 'draw') {
        var outCanvas = el('canvas');
        outCanvas.width = 256; outCanvas.height = 256;
        var outCtx = safeCtx2d(outCanvas);
        if (outCtx && typeof outCtx.drawImage === 'function') {
          try {
            fillCanvasWhite(outCtx, 256, 256);
            outCtx.drawImage(srcCanvas, 0, 0, 360, 360, 0, 0, 256, 256);
            if (typeof outCanvas.toDataURL === 'function') uri = outCanvas.toDataURL('image/png');
          } catch (_) { uri = ''; }
        }
      }
      if (!/^data:image\/png;base64,/i.test(uri) && srcCanvas && typeof srcCanvas.toDataURL === 'function') {
        try { uri = srcCanvas.toDataURL('image/png'); } catch (_) { uri = ''; }
      }
      return /^data:image\/png;base64,[A-Za-z0-9+/=]+$/i.test(uri) ? uri : FALLBACK_PNG_URI;
    }

    var studioSaving = false;
    saveBtn.addEventListener('click', function () {
      if (studioSaving || saveBtn.disabled) return;
      if (activeTab === 'crop' && !cropImg) {
        studioStatus.textContent = 'Choose an image first to crop and save.';
        say('Choose an image first to crop and save.');
        return;
      }
      studioSaving = true;
      saveBtn.disabled = true;
      var pngUri = exportStudioPng();
      studioStatus.textContent = 'Saving picture.';
      store.put(targetWord, { picture: { dataUri: pngUri, credit: { own: true } } }).then(function (entry) {
        studioSaving = false;
        saveBtn.disabled = false;
        closeStudio(false);
        showSaved(targetWord, entry);
      }, function (error) {
        studioSaving = false;
        saveBtn.disabled = false;
        var msg = problemText(error, 'This picture could not be saved.');
        studioStatus.textContent = msg;
        say(msg);
      });
    });

    add(modal, head, tabs, drawPanel, cropPanel, studioStatus, actionsRow);
    var deviceSec = $('device');
    if (deviceSec && deviceSec.parentNode) deviceSec.parentNode.insertBefore(modal, deviceSec.nextSibling);
    else doc.body.appendChild(modal);

    function studioFocusables() {
      var nodes = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      var out = [];
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        if (!n || n.disabled || n.hidden) continue;
        if (n.tabIndex < 0) continue;
        var hiddenParent = false;
        for (var p = n.parentNode; p && p !== modal; p = p.parentNode) {
          if (p.hidden) { hiddenParent = true; break; }
        }
        if (!hiddenParent) out.push(n);
      }
      return out;
    }
    var onKey = function (ev) {
      if (!ev || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || ev.keyCode === 229) return;
      if (ev.key === 'Escape' && !ev.repeat) { ev.preventDefault(); closeStudio(true); return; }
      if (ev.key === 'Tab') {
        var list = studioFocusables();
        if (!list.length) return;
        var first = list[0], last = list[list.length - 1], active = doc.activeElement;
        if (ev.shiftKey) {
          if (active === first || active === title || !modal.contains(active)) {
            ev.preventDefault();
            last.focus();
          }
        } else if (active === last || !modal.contains(active)) {
          ev.preventDefault();
          first.focus();
        }
      }
    };
    doc.addEventListener('keydown', onKey);
    var cleanupStudio = function () {
      if (root && typeof root.removeEventListener === 'function') {
        root.removeEventListener('pointerup', endStroke);
        root.removeEventListener('pointercancel', endStroke);
        root.removeEventListener('mouseup', endStroke);
      }
    };
    studioModal = { el: modal, onKey: onKey, cleanup: cleanupStudio, opener: $('open-studio') };
    scrollIntoViewRespectingMotion(modal, { behavior: 'smooth', block: 'nearest' });
    title.focus();
    say('Opened Draw or crop studio for ' + targetWord + '.');
  }

  // ---------------------------------------------------------------------------------------------------
  // Printable Classroom Word Wall (#download-word-wall) + UDL seeding
  // ---------------------------------------------------------------------------------------------------
  function seedWordWallControls() {
    var fontEl = $('f-pic-font'), pageEl = $('f-pic-page-size');
    if (!fontEl && !pageEl) return;
    try {
      var st = storage();
      var raw = st && typeof st.getItem === 'function' ? st.getItem(SHARED_UDL_KEY) : '';
      if (!raw) return;
      var parsed = safeJsonParse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return;
      var rf = parsed.fontFamily != null ? parsed.fontFamily : parsed.font;
      if (fontEl && typeof rf === 'string' && rf.trim()) fontEl.value = normalizeWallFont(rf);
      if (pageEl && typeof parsed.pageSize === 'string' && parsed.pageSize.trim()) pageEl.value = normalizePageSize(parsed.pageSize);
    } catch (_) {}
  }

  function downloadWallHtml(html, filename) {
    var link = el('a');
    link.setAttribute('download', filename);
    link.hidden = true;
    var url = '';
    var revoke = false;
    var urlObj = root.URL;
    if (typeof root.Blob === 'function' && urlObj && typeof urlObj.createObjectURL === 'function') {
      try {
        url = urlObj.createObjectURL(new root.Blob([html], { type: 'text/html;charset=utf-8' }));
        revoke = true;
      } catch (_) { url = ''; }
    }
    if (!url) url = 'data:text/html;charset=utf-8,' + encodeURIComponent(html);
    link.setAttribute('href', url);
    doc.body.appendChild(link);
    link.click();
    if (link.parentNode) link.parentNode.removeChild(link);
    if (revoke && urlObj && typeof urlObj.revokeObjectURL === 'function') {
      root.setTimeout(function () { try { urlObj.revokeObjectURL(url); } catch (_) {} }, 30000);
    }
  }

  function downloadWordWall() {
    return store.list().then(function (rows) {
      var words = rows.filter(function (row) { return row.picture; }).map(function (row) { return row.word; });
      if (!words.length) {
        say('Save at least one picture first to download a Classroom Word Wall.');
        return '';
      }
      return store.getMany(words).then(function (entries) {
        var list = words.filter(function (w) { return entries[w] && entries[w].picture; }).map(function (w) { return entries[w]; });
        if (!list.length) {
          say('Save at least one picture first to download a Classroom Word Wall.');
          return '';
        }
        var fontVal = $('f-pic-font') ? $('f-pic-font').value : 'arial';
        var pageVal = $('f-pic-page-size') ? $('f-pic-page-size').value : 'letter';
        var html = buildWordWallHtml(list, { fontFamily: fontVal, pageSize: pageVal, creditLine: store.creditLine, cvdPalette: state.cvdPalette });
        downloadWallHtml(html, 'classroom-word-wall.html');
        say('Downloaded Classroom Word Wall (classroom-word-wall.html).');
        return html;
      });
    }).catch(function () {
      say('Could not create the Classroom Word Wall.');
      return '';
    });
  }

  var picDocxPromise = null;
  function loadScriptOnce(src, isReady) {
    return new Promise(function (resolve) {
      var settled = false, timer = 0, sc = null;
      var finish = function (ok) {
        if (settled) return;
        settled = true;
        if (timer) { try { root.clearTimeout(timer); } catch (_) {} timer = 0; }
        var good = !!ok && (typeof isReady !== 'function' || !!isReady());
        if (!good) { try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {} }
        resolve(good);
      };
      try {
        sc = el('script');
        if (src === 'packets_zip.js') sc.src = 'packets_zip.js';
        else if (src === 'packets_docx.js') sc.src = 'packets_docx.js';
        else { finish(false); return; }
        sc.async = true;
        sc.onload = function () { finish(true); };
        sc.onerror = function () { finish(false); };
        if (typeof root.setTimeout === 'function') timer = root.setTimeout(function () { finish(false); }, 12000);
        (doc.head || doc.body || doc.documentElement).appendChild(sc);
      } catch (_) {
        finish(false);
      }
    });
  }
  function ensurePicturesDocxTools() {
    var hasZip = !!(root.AlloPacketZip && typeof root.AlloPacketZip.create === 'function');
    var docxExisting = root.AlloPacketDocx || root.AlloPacketsDocx || null;
    var hasDocx = !!(docxExisting && typeof docxExisting.buildWordCardsDocx === 'function');
    if (hasZip && hasDocx) return Promise.resolve({ zip: root.AlloPacketZip, docx: docxExisting });
    if (picDocxPromise) return picDocxPromise;
    var tasks = [];
    if (!hasZip) tasks.push(loadScriptOnce('packets_zip.js', function () { return !!(root.AlloPacketZip && typeof root.AlloPacketZip.create === 'function'); }));
    if (!hasDocx) tasks.push(loadScriptOnce('packets_docx.js', function () { var d = root.AlloPacketDocx || root.AlloPacketsDocx; return !!(d && typeof d.buildWordCardsDocx === 'function'); }));
    picDocxPromise = Promise.all(tasks).then(function () {
      var z = root.AlloPacketZip || null;
      var d = root.AlloPacketDocx || root.AlloPacketsDocx || null;
      if (z && typeof z.create === 'function' && d && typeof d.buildWordCardsDocx === 'function') {
        return { zip: z, docx: d };
      }
      picDocxPromise = null;
      return null;
    }, function () {
      picDocxPromise = null;
      return null;
    });
    return picDocxPromise;
  }

  function downloadWordWallDocx() {
    var btn = $('download-word-wall-docx');
    if (btn) btn.disabled = true;
    return store.list().then(function (rows) {
      var words = rows.filter(function (row) { return row.picture; }).map(function (row) { return row.word; });
      if (!words.length) {
        say('Save at least one picture first to download a Classroom Word Wall (.docx).');
        return false;
      }
      return store.getMany(words).then(function (entries) {
        var list = words.filter(function (w) {
          return entries[w] && entries[w].picture && typeof entries[w].picture.dataUri === 'string' && /^data:image\/(?:png|jpeg|jpg|webp|gif|svg\+xml)[;,]/i.test(entries[w].picture.dataUri);
        }).map(function (w) { return entries[w]; });
        if (!list.length) {
          say('Save at least one picture first to download a Classroom Word Wall (.docx).');
          return false;
        }
        say('Preparing Classroom Word Wall (.docx)...');
        return ensurePicturesDocxTools().then(function (tools) {
          if (!tools || !tools.docx || !tools.zip) {
            say('Could not load the Word Wall builder. Try Download Classroom Word Wall (HTML) instead.');
            return false;
          }
          var fontId = normalizeWallFont($('f-pic-font') ? $('f-pic-font').value : 'arial');
          var fontEntry = WALL_FONTS[fontId] || WALL_FONTS.arial;
          var pageVal = normalizePageSize($('f-pic-page-size') ? $('f-pic-page-size').value : 'letter');
          var cards = list.map(function (e) {
            return { word: e.word, displayWord: e.word, pictureUri: e.picture.dataUri };
          });
          var credits = [];
          if (typeof store.creditLine === 'function') {
            var seenCred = Object.create(null);
            list.forEach(function (e) {
              var cl = e.picture && e.picture.credit ? String(store.creditLine(e.picture.credit) || '').trim() : '';
              if (cl && !seenCred[cl]) { seenCred[cl] = true; credits.push(cl); }
            });
          }
          var model = {
            title: 'Classroom Word Wall',
            cards: cards,
            size: 4,
            shows: 'both',
            lines: true,
            pages: 'cards',
            fontFamily: fontEntry.docx,
            pageSize: pageVal,
            credits: credits,
          };
          var prep = typeof tools.docx.prepareImagesAsync === 'function'
            ? Promise.resolve(tools.docx.prepareImagesAsync(model, root, doc)).then(function (p) { return p || model; }, function () { return model; })
            : Promise.resolve(model);
          return prep.then(function (prepared) {
            var res = tools.docx.buildWordCardsDocx(prepared, {
              zip: tools.zip,
              filename: 'classroom-word-wall.docx',
              size: 4,
              shows: 'both',
              lines: true,
              pages: 'cards',
              fontFamily: fontEntry.docx,
              pageSize: pageVal,
            });
            if (typeof tools.docx.downloadDocx === 'function' && tools.docx.downloadDocx(res, root, doc)) {
              say('Downloaded Classroom Word Wall (' + res.filename + ').');
              return true;
            }
            say('This browser could not save the Classroom Word Wall (.docx).');
            return false;
          });
        });
      });
    }).then(function (ok) {
      if (btn) btn.disabled = false;
      return ok;
    }, function () {
      if (btn) btn.disabled = false;
      say('Could not create the Classroom Word Wall (.docx).');
      return false;
    });
  }

  function mountWordWallDocxButton() {
    var htmlBtn = $('download-word-wall');
    if (!htmlBtn || !htmlBtn.parentNode || $('download-word-wall-docx')) return;
    var btn = el('button', 'btn', 'Download Word Wall (.docx)');
    btn.type = 'button';
    btn.id = 'download-word-wall-docx';
    btn.setAttribute('data-download-word-wall-docx', '1');
    btn.addEventListener('click', downloadWordWallDocx);
    htmlBtn.parentNode.insertBefore(btn, htmlBtn.nextSibling);
  }

  var started = false;
  function start() {
    if (started) return;
    started = true;
    if (doc && doc.documentElement && typeof doc.documentElement.setAttribute === 'function') doc.documentElement.setAttribute('data-packets-pictures-root', 'true');
    mountOfflineSection();
    mountQueueControls();
    mountHomographHost();
    seedWordWallControls();
    var input = $('word');
    // Back to the page the teacher came from: Present, Vocab, Symbol Runner, Read-Along or Word Sounds via #from=...; else the Word Sounds maker.
    var rawHash = String(root.location && root.location.hash || '');
    var backHref = '', backLabel = '';
    if (/[#&]from=present(?:&|$)/.test(rawHash)) {
      backHref = 'packets-present-export.html'; backLabel = 'Back to Present & print word cards';
    } else if (/[#&]from=vocab(?:&|$)/.test(rawHash)) {
      backHref = 'packets-vocab.html'; backLabel = 'Back to Make vocabulary practice';
    } else if (/[#&]from=symbol-runner(?:&|$)/.test(rawHash)) {
      backHref = 'packets-symbol-runner.html'; backLabel = 'Back to Make quick-naming practice';
    } else if (/[#&]from=read-along(?:&|$)/.test(rawHash)) {
      backHref = 'packets-read-along.html'; backLabel = 'Back to Make a read-along';
    } else if (/[#&]from=make(?:&|$)/.test(rawHash)) {
      backHref = 'packets-make.html'; backLabel = 'Back to the maker';
    }
    if (backHref) {
      var back = $('back-link'), topBack = $('from-back-link');
      if (back) { back.setAttribute('href', backHref); back.textContent = backLabel; }
      if (topBack) { topBack.setAttribute('href', backHref); topBack.textContent = backLabel; }
      show('from-back', true);
    }
    state.word = wordFromAddress();
    state.queue = queueFromAddress(state.word);
    if (!state.word && state.queue.length) state.word = state.queue.shift();
    state.hadQueue = state.queue.length > 0;
    input.value = state.word;
    drawQueueNote();
    syncWordHomographWarn();
    input.addEventListener('input', function () { takeWord(input.value); });
    input.addEventListener('keydown', function (event) {
      if (event.isComposing || (event.nativeEvent && event.nativeEvent.isComposing) || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === 'Enter' && !event.repeat) {
        event.preventDefault();
        if (state.online) search();
        else searchOfflineDiagrams();
      }
    });
    root.addEventListener('hashchange', function () {
      var word = wordFromAddress();
      var more = queueFromAddress(word);
      if (more.length) { state.queue = more; state.hadQueue = true; }
      if (!word && state.queue.length) word = state.queue.shift();
      if (word) { input.value = word; takeWord(word, { immediate: true }); }
      drawQueueNote();
    });

    $('choose').addEventListener('click', chooseFile);
    $('file').addEventListener('change', fileChosen);
    if ($('open-studio')) $('open-studio').addEventListener('click', openStudio);
    if ($('download-word-wall')) $('download-word-wall').addEventListener('click', downloadWordWall);
    mountWordWallDocxButton();
    ensureSrStatus();
    mountCvdPaletteToggle();
    if ($('word-wall-controls')) {
      $('word-wall-controls').addEventListener('keydown', function (ev) {
        var btns = $('word-wall-controls').querySelectorAll('button');
        if (!btns.length) return;
        var cur = Array.prototype.indexOf.call(btns, doc.activeElement);
        if (cur < 0) return;
        if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft' || ev.key === 'Home' || ev.key === 'End') {
          ev.preventDefault();
          var targetIdx = ev.key === 'Home' ? 0 : ev.key === 'End' ? btns.length - 1 : (cur + (ev.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length;
          if (btns[targetIdx] && typeof btns[targetIdx].focus === 'function') btns[targetIdx].focus();
        }
      });
    }
    doc.addEventListener('keydown', function (ev) {
      if (ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.altKey || ev.ctrlKey || ev.metaKey) return;
      if (ev.key === 'Escape') {
        if (studioModal) return;
        var ask = $('remove-all-ask');
        if (ask && !ask.hidden) {
          ev.preventDefault();
          show('remove-all-ask', false);
          if ($('remove-all') && typeof $('remove-all').focus === 'function') $('remove-all').focus();
          say('Kept all saved pictures.');
          return;
        }
        var savedBox = $('saved');
        if (savedBox && !savedBox.hidden) {
          ev.preventDefault();
          show('saved', false);
          if ($('word') && typeof $('word').focus === 'function') $('word').focus();
          say('Closed saved picture notice.');
          return;
        }
        return;
      }
      if ((ev.key === 'c' || ev.key === 'C') && !isEditableTarget(ev.target)) {
        ev.preventDefault();
        toggleCvdPalette();
      }
    });

    // The switch is off unless the teacher asked this device to keep it on. Turning it on sends nothing.
    state.online = kept();
    $('online-keep').checked = state.online;
    drawOnline();
    $('online-on').addEventListener('change', function () {
      state.online = $('online-on').checked;
      if (!state.online) {
        abortOnline();
        state.run++; state.busy = false; state.searched = '';
        show('results', false);
        keep(false);
        $('online-keep').checked = false;
      }
      setText('online-said', '');
      drawOnline();
      say(state.online ? 'On. Nothing is sent until you press Search.' : 'Off. This page sends nothing.');
    });
    $('online-keep').addEventListener('change', function () {
      var want = $('online-keep').checked;
      if (want && !keep(true)) { $('online-keep').checked = false; say('This browser could not keep the setting.'); return; }
      if (!want) keep(false);
      say(want ? 'This device will keep the switch on.' : 'This device will not keep the switch on.');
    });
    $('search').addEventListener('click', search);

    $('remove-all').addEventListener('click', function () {
      setText('remove-all-line', 'Remove every picture from this device? Recordings are not touched.');
      show('remove-all-ask', true);
      $('remove-all-yes').focus();
    });
    $('remove-all-yes').addEventListener('click', removeAll);
    $('remove-all-no').addEventListener('click', function () { show('remove-all-ask', false); $('remove-all').focus(); });
    if ($('remove-all-ask')) $('remove-all-ask').addEventListener('keydown', function (event) { if (event.repeat || event.isComposing || (event.nativeEvent && event.nativeEvent.isComposing) || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return; if (event.key === 'Escape') { event.preventDefault(); show('remove-all-ask', false); $('remove-all').focus(); } });

    store.available().then(function (yes) {
      show('not-keeping', !yes);
      show('device', yes);
      show('offline-lib', yes);
      show('online', yes);
      show('mine', yes);
      if (yes) {
        drawMine();
        if (state.word) searchOfflineDiagrams({ auto: true });
      }
    });
    // A picture added or removed in another tab shows here too.
    store.onChange(function (change) { if (!change.here) drawMine(); });
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
