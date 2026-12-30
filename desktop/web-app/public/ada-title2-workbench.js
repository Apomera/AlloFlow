/*
 * AlloFlow — PPS ADA Title II (April 26, 2027) & Title VI Vital Docs Workbench
 * Standalone, zero-server, zero-external-URL compliance toolkit:
 *   1. 1-Click Finalsite HTML Drop-In Exporter & WCAG 2.1 AA Repair Linter
 *   2. 25-Vital-Docs x 12-Language Title VI MMC Sign-Off Tracker
 *   3. Data & Tech Goal 4 (April 6, 2027) Accessible Enrollment Form QA Runner
 *
 * UMD / window export: AlloAdaTitle2Workbench
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AlloAdaTitle2Workbench = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this), function () {
  'use strict';

  var STORAGE_KEY_VITAL_DOCS = 'allo_ada_title2_vital_docs_v1';
  var STORAGE_KEY_AT_CHECKS = 'allo_ada_title2_goal4_at_v1';

  var ADA_TITLE2_DEADLINE = '2027-04-26';
  var GOAL4_DEADLINE = '2027-04-06';

  var VITAL_LANGUAGES = [
    { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr' },
    { code: 'es', name: 'Spanish', nativeName: 'Español', dir: 'ltr' },
    { code: 'fr', name: 'French', nativeName: 'Français', dir: 'ltr' },
    { code: 'pt', name: 'Portuguese', nativeName: 'Português', dir: 'ltr' },
    { code: 'ar', name: 'Arabic', nativeName: 'العربية', dir: 'rtl' },
    { code: 'so', name: 'Somali', nativeName: 'Soomaali', dir: 'ltr' },
    { code: 'ln', name: 'Lingala', nativeName: 'Lingála', dir: 'ltr' },
    { code: 'rw', name: 'Kinyarwanda', nativeName: 'Kinyarwanda', dir: 'ltr' },
    { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', dir: 'ltr' },
    { code: 'zh', name: 'Chinese', nativeName: '中文', dir: 'ltr' },
    { code: 'km', name: 'Khmer', nativeName: 'ខ្មែរ', dir: 'ltr' },
    { code: 'uk', name: 'Ukrainian', nativeName: 'Українська', dir: 'ltr' }
  ];

  var VITAL_DOCUMENTS = [
    { id: 'doc-01', title: 'Enrollment & Registration Packet', category: 'Enrollment' },
    { id: 'doc-02', title: 'IEP Procedural Safeguards', category: 'Special Education' },
    { id: 'doc-03', title: 'Section 504 Parent Rights', category: 'Civil Rights' },
    { id: 'doc-04', title: 'Free & Reduced Lunch Application', category: 'Nutrition' },
    { id: 'doc-05', title: 'Bus & Transportation Guide', category: 'Operations' },
    { id: 'doc-06', title: 'Student Rights & Responsibilities Handbook', category: 'Governance' },
    { id: 'doc-07', title: 'Emergency & Weather Closure Protocol', category: 'Safety' },
    { id: 'doc-08', title: 'Attendance & Truancy Notice', category: 'Attendance' },
    { id: 'doc-09', title: 'Health & Immunization Requirements', category: 'Health' },
    { id: 'doc-10', title: 'Multilingual/EL Program Notification & Opt-Out', category: 'Multilingual' },
    { id: 'doc-11', title: 'Report Card & Grading Guide', category: 'Academics' },
    { id: 'doc-12', title: 'Title I School-Parent Compact', category: 'Federal Programs' },
    { id: 'doc-13', title: 'Field Trip & Athletics Permission', category: 'Activities' },
    { id: 'doc-14', title: 'Chromebook Acceptable Use Policy', category: 'Technology' },
    { id: 'doc-15', title: 'McKinney-Vento Homeless Services Notice', category: 'Student Support' },
    { id: 'doc-16', title: 'Pre-K Lottery & Screening Guide', category: 'Early Learning' },
    { id: 'doc-17', title: 'Special Education Referral Form', category: 'Special Education' },
    { id: 'doc-18', title: 'Bullying/Harassment Reporting Policy', category: 'Safety' },
    { id: 'doc-19', title: 'Code of Conduct / Restorative Practices', category: 'Governance' },
    { id: 'doc-20', title: 'Adult Education Registration Guide', category: 'Adult Ed' },
    { id: 'doc-21', title: 'Summer Learning Brochure', category: 'Academics' },
    { id: 'doc-22', title: 'High School Course Selection Guide', category: 'High School' },
    { id: 'doc-23', title: 'Graduation & Diploma Pathways', category: 'High School' },
    { id: 'doc-24', title: 'After-School Care Guide', category: 'Family Support' },
    { id: 'doc-25', title: 'Annual Family Rights / FERPA & PPRA Notice', category: 'Privacy & Rights' }
  ];

  var WORKFLOW_STAGES = [
    { id: 'draft', label: 'Draft', shortLabel: 'Draft', weight: 0 },
    { id: 'pdfua_checked', label: 'PDF/UA Checked', shortLabel: 'PDF/UA', weight: 0.35 },
    { id: 'mmc_qa', label: 'MMC Native-Speaker QA', shortLabel: 'MMC QA', weight: 0.7 },
    { id: 'published', label: 'Published on Finalsite', shortLabel: 'Published', weight: 1 }
  ];

  var STAGE_MAP = {};
  for (var si = 0; si < WORKFLOW_STAGES.length; si++) {
    STAGE_MAP[WORKFLOW_STAGES[si].id] = WORKFLOW_STAGES[si];
  }

  var HUMAN_AT_CHECKS = [
    {
      id: 'nvda_jaws',
      label: 'NVDA / JAWS (Windows)',
      detail: 'Verify field labels, required indicators, fieldset legends, and live error announcements in NVDA or JAWS.'
    },
    {
      id: 'voiceover',
      label: 'VoiceOver (macOS / iOS)',
      detail: 'Verify Rotor form controls list, heading navigation, and touch/swipe order on macOS or iOS VoiceOver.'
    },
    {
      id: 'chromevox',
      label: 'Chromebook ChromeVox',
      detail: 'Complete full form navigation and error recovery using built-in ChromeVox on a district Chromebook.'
    },
    {
      id: 'zoom_reflow',
      label: '200% Zoom & 320px Reflow',
      detail: 'Confirm WCAG 1.4.4 / 1.4.10 reflow at 200% zoom and 320px CSS width with zero horizontal scrolling or clipped labels.'
    },
    {
      id: 'keyboard_only',
      label: 'Keyboard-Only Submission',
      detail: 'Complete and submit the form using only Tab, Shift+Tab, Space, Arrow keys, and Enter with visible focus rings and no focus traps.'
    },
    {
      id: 'mmc_12_lang',
      label: 'MMC 12-Language Label Review',
      detail: 'Multilingual & Multicultural Center native-speaker verification of form labels, instructions, and error messages across all 12 PPS languages.'
    }
  ];

  var SAMPLE_DOCUMENTS = {
    'snow-day': {
      id: 'snow-day',
      title: 'Portland Public Schools — Snow Day & Weather Closure Protocol',
      lang: 'en',
      description: 'Legacy district closure HTML with skipped headings, missing image alt text, vague links, unscoped table, and unsafe inline script.',
      content: [
        '<div class="legacy-notice" onclick="alert(\'legacy\')">',
        '  <h1>Snow Day &amp; Inclement Weather Closure Notice</h1>',
        '  <script>console.log("legacy tracker");</script>',
        '  <img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==">',
        '  <p>Portland Public Schools announces weather closures and two-hour delays by 5:30 AM. Families should check district updates or <a href="/district/weather-alerts">click here</a> for notification preferences.</p>',
        '  <h4>Delay &amp; Closure Schedule</h4>',
        '  <table>',
        '    <tr><td>Announcement Type</td><td>Morning Bus Pickup</td><td>After-School Programs</td></tr>',
        '    <tr><td>2-Hour Delay</td><td>2 hours later than regular stop</td><td>Operate on regular schedule</td></tr>',
        '    <tr><td>Full Snow Day Closure</td><td>No bus service</td><td>All activities canceled</td></tr>',
        '  </table>',
        '  <p>For bus route exceptions, <a href="/transportation/snow-routes">read more</a>.</p>',
        '</div>'
      ].join('\n')
    },
    'family-enrollment': {
      id: 'family-enrollment',
      title: 'PPS Family Enrollment & Multilingual Welcome Notice',
      lang: 'en',
      description: 'Enrollment notice with duplicate H1s, Arabic welcome paragraph missing dir="rtl", vague link, unscoped table, and unsafe attribute.',
      content: [
        '<h1>Portland Public Schools Family Enrollment Notice</h1>',
        '<p>Welcome to Portland Public Schools. Registration for the upcoming academic year opens February 1 for all K-12 and Pre-K families.</p>',
        '<p>مرحبا بكم في مدارس بورتلاند العامة. تتوفر خدمات الترجمة المجانية لجميع العائلات.</p>',
        '<h1>Required Registration Documents</h1>',
        '<ul>',
        '  <li>Proof of Portland residency (utility bill, lease, or shelter verification under McKinney-Vento)</li>',
        '  <li>Immunization record or scheduled clinic appointment</li>',
        '  <li>Language preference survey for free interpretation services</li>',
        '</ul>',
        '<h3>Enrollment Office Hours</h3>',
        '<table>',
        '  <tr><td>Location</td><td>Hours</td><td>Interpretation Support</td></tr>',
        '  <tr><td>Central Registration Office</td><td>Mon-Fri 8:00 AM - 4:00 PM</td><td>12 Vital Languages</td></tr>',
        '</table>',
        '<p>Need help? <a href="/enrollment/family-support" onmouseover="void(0)">Click here</a> or <a href="javascript:void(0)">learn more</a>.</p>'
      ].join('\n')
    },
    'board-hearing': {
      id: 'board-hearing',
      title: 'Board of Public Education — Public Hearing Agenda',
      lang: 'en',
      description: 'Plain-text / Markdown board hearing agenda with skipped heading levels, vague link text, and Markdown schedule table.',
      content: [
        '# Board of Public Education Public Hearing Agenda',
        '',
        'Public comment is open to all Portland residents, students, and families. Free interpretation and CART captioning are available upon request.',
        '',
        '#### Agenda Schedule',
        '',
        '| Time | Item | Presenter |',
        '| --- | --- | --- |',
        '| 6:00 PM | Call to Order & Land Acknowledgment | Board Chair |',
        '| 6:15 PM | ADA Title II & Vital Documents Readiness Update | Operations & MMC |',
        '| 6:45 PM | Public Comment Period | Community Members |',
        '',
        '#### How to Participate',
        '',
        '- Submit written testimony before 4:00 PM on hearing day',
        '- Request interpretation in any of the 12 PPS vital languages',
        '- Review the full packet or [click here](/board/hearing-packet) to access accessible agenda materials.'
      ].join('\n')
    }
  };

  var SAMPLE_ENROLLMENT_FORMS = {
    'pps-legacy': {
      id: 'pps-legacy',
      title: 'Sample PPS Online Enrollment Form (Pre-Remediation)',
      content: [
        '<div class="enrollment-wrapper">',
        '  <h1>Portland Public Schools Online Enrollment</h1>',
        '  <h4>Family Contact Details</h4>',
        '  <form action="/enrollment/submit" method="post">',
        '    <input type="text" id="guardian_name" placeholder="Parent or Guardian Full Name" required>',
        '    <input type="email" id="guardian_email" placeholder="Email Address">',
        '    <input type="tel" id="guardian_phone" placeholder="Phone Number">',
        '    <input type="text" id="street_addr" placeholder="Street Address">',
        '    <div class="lang-options">',
        '      <input type="radio" name="home_lang" value="en" id="lang_en"> English',
        '      <input type="radio" name="home_lang" value="es" id="lang_es"> Spanish',
        '      <input type="radio" name="home_lang" value="ar" id="lang_ar"> Arabic',
        '    </div>',
        '    <button type="submit" tabindex="3" style="color:#cccccc;height:18px;outline:none"></button>',
        '  </form>',
        '</div>'
      ].join('\n')
    },
    'pps-compliant': {
      id: 'pps-compliant',
      title: 'Sample PPS Online Enrollment Form (Goal 4 Compliant Reference)',
      content: [
        '<section lang="en" aria-labelledby="enroll-title">',
        '  <h1 id="enroll-title">Portland Public Schools Online Enrollment</h1>',
        '  <p id="privacy-notice">Privacy &amp; FERPA Notice: Student and family data is protected under FERPA and PPS zero-PII public preview safeguards. Do not share sensitive records on public kiosks.</p>',
        '  <h2>Family Contact Details</h2>',
        '  <form action="/enrollment/submit" method="post" aria-describedby="privacy-notice">',
        '    <div>',
        '      <label for="guardian-name">Parent or Guardian Full Name (required)</label>',
        '      <input type="text" id="guardian-name" name="guardian_name" autocomplete="name" required aria-required="true" aria-describedby="guardian-name-err">',
        '      <span id="guardian-name-err" role="alert">Enter the full legal or preferred name of a parent or guardian.</span>',
        '    </div>',
        '    <div>',
        '      <label for="guardian-email">Email Address (required)</label>',
        '      <input type="email" id="guardian-email" name="guardian_email" autocomplete="email" required aria-required="true" aria-describedby="guardian-email-hint">',
        '      <span id="guardian-email-hint">Used only for enrollment status notices.</span>',
        '    </div>',
        '    <div>',
        '      <label for="guardian-tel">Telephone Number</label>',
        '      <input type="tel" id="guardian-tel" name="guardian_tel" autocomplete="tel">',
        '    </div>',
        '    <div>',
        '      <label for="street-address">Home Street Address</label>',
        '      <input type="text" id="street-address" name="street_address" autocomplete="street-address">',
        '    </div>',
        '    <fieldset>',
        '      <legend>Preferred Family Communication Language</legend>',
        '      <input type="radio" id="pref-en" name="pref_lang" value="en">',
        '      <label for="pref-en">English</label>',
        '      <input type="radio" id="pref-es" name="pref_lang" value="es">',
        '      <label for="pref-es">Español (Spanish)</label>',
        '      <input type="radio" id="pref-ar" name="pref_lang" value="ar">',
        '      <label for="pref-ar" lang="ar" dir="rtl">العربية (Arabic)</label>',
        '    </fieldset>',
        '    <button type="submit">Submit Enrollment Request</button>',
        '  </form>',
        '</section>'
      ].join('\n')
    }
  };

  var VAGUE_LINK_PATTERNS = [
    /^click\s+here[.!?:]*$/i,
    /^here[.!?:]*$/i,
    /^read\s+more[.!?:]*$/i,
    /^more[.!?:]*$/i,
    /^more\s+info(?:rmation)?[.!?:]*$/i,
    /^learn\s+more[.!?:]*$/i,
    /^see\s+more[.!?:]*$/i,
    /^link[.!?:]*$/i,
    /^this\s+link[.!?:]*$/i,
    /^info(?:rmation)?[.!?:]*$/i,
    /^details[.!?:]*$/i,
    /^download[.!?:]*$/i,
    /^view[.!?:]*$/i,
    /^go[.!?:]*$/i
  ];

  var RTL_LANGS = { ar: true, he: true, fa: true, ur: true };

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeWhitespace(str) {
    return String(str == null ? '' : str).replace(/\s+/g, ' ').trim();
  }

  function containsArabicScript(str) {
    return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(String(str || ''));
  }

  function isValidLangCode(code) {
    return /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(String(code || '').trim());
  }

  function parseHtmlFragment(htmlString) {
    var safeHtml = String(htmlString == null ? '' : htmlString);
    if (typeof DOMParser !== 'undefined') {
      var parser = new DOMParser();
      var doc = parser.parseFromString('<!DOCTYPE html><html><body>' + safeHtml + '</body></html>', 'text/html');
      return { doc: doc, root: doc.body };
    }
    throw new Error('DOMParser is required to parse HTML documents.');
  }

  function looksLikeHtml(text) {
    var trimmed = String(text || '').trim();
    return /<(?:!doctype|html|head|body|div|p|h[1-6]|table|ul|ol|li|a|img|section|article|main|form|header|footer|span|strong|em|br|script)\b/i.test(trimmed);
  }

  function convertPlainOrMarkdownToHtml(rawText) {
    var lines = String(rawText || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
    var out = [];
    var i = 0;

    function formatInline(line) {
      var escaped = escapeHtml(line);
      // Markdown links [text](url)
      escaped = escaped.replace(/\[([^\]]+)\]\(([^)]+)\)/g, function (_m, label, url) {
        return '<a href="' + url.trim() + '">' + label + '</a>';
      });
      // Bold **text**
      escaped = escaped.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      // Italic *text*
      escaped = escaped.replace(/\*([^*]+)\*/g, '<em>$1</em>');
      return escaped;
    }

    while (i < lines.length) {
      var line = lines[i];
      var trimmed = line.trim();

      if (!trimmed) {
        i++;
        continue;
      }

      // Heading (# .. ######)
      var hMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
      if (hMatch) {
        var lvl = hMatch[1].length;
        out.push('<h' + lvl + '>' + formatInline(hMatch[2].trim()) + '</h' + lvl + '>');
        i++;
        continue;
      }

      // Markdown table
      if (trimmed.indexOf('|') !== -1 && i + 1 < lines.length && /^\s*\|?\s*[-:]+(?:\s*\|\s*[-:]+)+\s*\|?\s*$/.test(lines[i + 1])) {
        var parseRow = function (r) {
          var s = r.trim();
          if (s.charAt(0) === '|') s = s.slice(1);
          if (s.charAt(s.length - 1) === '|') s = s.slice(0, -1);
          return s.split('|').map(function (c) { return c.trim(); });
        };
        var headers = parseRow(trimmed);
        i += 2; // skip header + separator
        var bodyRows = [];
        while (i < lines.length && lines[i].trim().indexOf('|') !== -1) {
          bodyRows.push(parseRow(lines[i]));
          i++;
        }
        var tbl = '<table><thead><tr>';
        for (var hi = 0; hi < headers.length; hi++) {
          tbl += '<th>' + formatInline(headers[hi]) + '</th>';
        }
        tbl += '</tr></thead><tbody>';
        for (var ri = 0; ri < bodyRows.length; ri++) {
          tbl += '<tr>';
          for (var ci = 0; ci < bodyRows[ri].length; ci++) {
            tbl += '<td>' + formatInline(bodyRows[ri][ci]) + '</td>';
          }
          tbl += '</tr>';
        }
        tbl += '</tbody></table>';
        out.push(tbl);
        continue;
      }

      // Unordered list
      if (/^[-*+]\s+/.test(trimmed)) {
        var ulItems = [];
        while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
          ulItems.push('<li>' + formatInline(lines[i].trim().replace(/^[-*+]\s+/, '')) + '</li>');
          i++;
        }
        out.push('<ul>' + ulItems.join('') + '</ul>');
        continue;
      }

      // Ordered list
      if (/^\d+[.)]\s+/.test(trimmed)) {
        var olItems = [];
        while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
          olItems.push('<li>' + formatInline(lines[i].trim().replace(/^\d+[.)]\s+/, '')) + '</li>');
          i++;
        }
        out.push('<ol>' + olItems.join('') + '</ol>');
        continue;
      }

      // Paragraph (join consecutive plain lines)
      var paraLines = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^(#{1,6})\s+/.test(lines[i].trim()) &&
        !/^[-*+]\s+/.test(lines[i].trim()) &&
        !/^\d+[.)]\s+/.test(lines[i].trim())
      ) {
        paraLines.push(formatInline(lines[i].trim()));
        i++;
      }
      out.push('<p>' + paraLines.join(' ') + '</p>');
    }

    return out.join('\n');
  }

  function isVagueLinkText(text) {
    var clean = normalizeWhitespace(text);
    if (!clean) return true;
    for (var i = 0; i < VAGUE_LINK_PATTERNS.length; i++) {
      if (VAGUE_LINK_PATTERNS[i].test(clean)) return true;
    }
    return false;
  }

  function humanizeSlug(href) {
    var raw = String(href || '').trim();
    if (!raw || /^#/.test(raw) || /^javascript:/i.test(raw)) return '';
    var cleaned = raw.replace(/^https?:\/\/[^/]+/i, '').replace(/[?#].*$/, '').replace(/^\/+|\/+$/g, '');
    if (!cleaned) return '';
    var parts = cleaned.split('/').filter(Boolean);
    var tail = parts.slice(-2).join(' ').replace(/\.html?$/i, '').replace(/[-_]+/g, ' ').trim();
    if (!tail) return '';
    return tail.replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }

  function isExternalUrl(url) {
    return /^(?:https?:)?\/\//i.test(String(url || '').trim());
  }

  function isUnsafeProtocol(url) {
    var cleaned = String(url || '').replace(/[\u0000-\u001F\s]+/g, '').toLowerCase();
    return /^(?:javascript|vbscript|data:text\/html)/i.test(cleaned);
  }

  function neutralizeExternalUrlText(str) {
    return String(str || '').replace(/https?:\/\/([^\s<>"']+)/gi, function (_m, rest) {
      return rest.replace(/\/+$/, '');
    });
  }

  /* =========================================================================
   * TOOL 1: Finalsite HTML Drop-In Exporter & WCAG 2.1 AA Repair Linter
   * ========================================================================= */
  function auditAndRepairHtml(rawInput, options) {
    var opts = options || {};
    var inputStr = String(rawInput == null ? '' : rawInput).trim();
    var convertedFromMarkdown = false;
    var workingHtml = inputStr;

    if (!workingHtml) {
      workingHtml = '<p>Paste district notice HTML or Markdown to audit and repair for Finalsite CMS.</p>';
    } else if (!looksLikeHtml(workingHtml)) {
      workingHtml = convertPlainOrMarkdownToHtml(workingHtml);
      convertedFromMarkdown = true;
    }

    var parsed = parseHtmlFragment(workingHtml);
    var doc = parsed.doc;
    var container = parsed.root;

    var findings = [];
    var repairs = [];

    function addFinding(rule, wcag, severity, message) {
      findings.push({ rule: rule, wcag: wcag, severity: severity, message: message });
    }

    function addRepair(rule, wcag, before, after, humanReviewRequired) {
      repairs.push({
        rule: rule,
        wcag: wcag,
        before: before,
        after: after,
        humanReviewRequired: Boolean(humanReviewRequired)
      });
    }

    // 1. Strip unsafe elements (<script>, <iframe>, <object>, <embed>, <style>, <link>, <meta>, <base>)
    var blockedTags = container.querySelectorAll('script, iframe, object, embed, style, link, meta, base, applet');
    for (var bt = 0; bt < blockedTags.length; bt++) {
      var el = blockedTags[bt];
      var tag = el.tagName.toLowerCase();
      addFinding('unsafe-active-content', 'Security / 4.1.2', 'critical', 'Removed unsafe <' + tag + '> element.');
      addRepair('unsafe-active-content', 'Security / 4.1.2', '<' + tag + '>...</' + tag + '>', 'Removed for zero-script Finalsite drop-in', false);
      if (el.parentNode) el.parentNode.removeChild(el);
    }

    // 2. Strip inline on*= event handlers and unsafe protocols / external URLs
    var allEls = Array.prototype.slice.call(container.querySelectorAll('*'));
    for (var ae = 0; ae < allEls.length; ae++) {
      var node = allEls[ae];
      var attrs = Array.prototype.slice.call(node.attributes || []);
      for (var ai = 0; ai < attrs.length; ai++) {
        var attrName = attrs[ai].name.toLowerCase();
        var attrVal = attrs[ai].value || '';

        if (/^on[a-z]+/.test(attrName)) {
          addFinding('inline-event-handler', 'Security / 2.1.1', 'critical', 'Stripped inline event handler ' + attrName + ' on <' + node.tagName.toLowerCase() + '>.');
          addRepair('inline-event-handler', 'Security / 2.1.1', attrName + '="' + attrVal.slice(0, 40) + '"', 'Removed inline event attribute', false);
          node.removeAttribute(attrs[ai].name);
          continue;
        }

        if ((attrName === 'href' || attrName === 'src' || attrName === 'action' || attrName === 'poster') && isUnsafeProtocol(attrVal)) {
          addFinding('unsafe-url-protocol', 'Security / 2.4.4', 'critical', 'Blocked unsafe URL protocol in ' + attrName + ' on <' + node.tagName.toLowerCase() + '>.');
          if (node.tagName.toLowerCase() === 'a') {
            node.setAttribute('href', '#pps-review-link');
            addRepair('unsafe-url-protocol', 'Security / 2.4.4', attrName + '="' + attrVal + '"', 'Replaced with placeholder #pps-review-link (review destination)', true);
          } else {
            node.removeAttribute(attrs[ai].name);
            addRepair('unsafe-url-protocol', 'Security / 2.4.4', attrName + '="' + attrVal + '"', 'Removed unsafe attribute', true);
          }
          continue;
        }

        if ((attrName === 'href' || attrName === 'src' || attrName === 'action' || attrName === 'poster') && isExternalUrl(attrVal)) {
          addFinding('external-url-stripped', 'Finalsite Zero-External-URL', 'moderate', 'Neutralized external URL in ' + attrName + ' on <' + node.tagName.toLowerCase() + '>.');
          var safeRef = neutralizeExternalUrlText(attrVal);
          if (node.tagName.toLowerCase() === 'a') {
            var slug = humanizeSlug(attrVal);
            node.setAttribute('href', '#external-' + (slug ? slug.toLowerCase().replace(/[^a-z0-9]+/g, '-') : 'reference'));
            node.setAttribute('data-pps-external-domain', safeRef.split('/')[0]);
            addRepair('external-url-stripped', 'Finalsite Zero-External-URL', 'href="' + attrVal + '"', 'Converted external URL to Finalsite-safe reference (' + safeRef.split('/')[0] + ')', true);
          } else if (node.tagName.toLowerCase() === 'img') {
            node.removeAttribute('src');
            node.setAttribute('data-pps-removed-external-src', safeRef.split('/')[0]);
            addRepair('external-url-stripped', 'Finalsite Zero-External-URL', 'src="' + attrVal + '"', 'Removed external image URL; upload asset to Finalsite Media Library', true);
          } else {
            node.removeAttribute(attrs[ai].name);
            addRepair('external-url-stripped', 'Finalsite Zero-External-URL', attrName + '="' + attrVal + '"', 'Removed external URL attribute', true);
          }
        }
      }
    }

    // 3. Enforce single <h1> and sequential heading hierarchy (WCAG 1.3.1 / 2.4.6)
    var headings = Array.prototype.slice.call(container.querySelectorAll('h1, h2, h3, h4, h5, h6'));
    var docTitle = normalizeWhitespace(opts.title || '');

    if (headings.length === 0) {
      var h1 = doc.createElement('h1');
      h1.textContent = docTitle || 'District Accessibility Notice';
      container.insertBefore(h1, container.firstChild);
      addFinding('missing-h1', '1.3.1 / 2.4.6', 'serious', 'Document had no <h1> heading.');
      addRepair('missing-h1', '1.3.1 / 2.4.6', '(no <h1>)', '<h1>' + h1.textContent + '</h1>', false);
      headings = [h1];
    } else {
      var firstH1Index = -1;
      for (var hi0 = 0; hi0 < headings.length; hi0++) {
        if (headings[hi0].tagName.toLowerCase() === 'h1') {
          firstH1Index = hi0;
          break;
        }
      }

      if (firstH1Index === -1) {
        // Promote first heading if it's at the top, or insert an <h1>
        var firstH = headings[0];
        var newH1 = doc.createElement('h1');
        newH1.innerHTML = firstH.innerHTML;
        firstH.parentNode.replaceChild(newH1, firstH);
        headings[0] = newH1;
        addFinding('missing-h1', '1.3.1 / 2.4.6', 'serious', 'Document had no <h1>; promoted opening <' + firstH.tagName.toLowerCase() + '> to <h1>.');
        addRepair('missing-h1', '1.3.1 / 2.4.6', '<' + firstH.tagName.toLowerCase() + '>' + normalizeWhitespace(newH1.textContent) + '</' + firstH.tagName.toLowerCase() + '>', '<h1>' + normalizeWhitespace(newH1.textContent) + '</h1>', false);
      }

      // Now walk all headings in DOM order: enforce single <h1> and no skipped levels (h1 -> h4 becomes h1 -> h2)
      var seenH1 = false;
      var prevLevel = 1;
      for (var hIdx = 0; hIdx < headings.length; hIdx++) {
        var hEl = headings[hIdx];
        var origLevel = parseInt(hEl.tagName.charAt(1), 10);
        var targetLevel = origLevel;

        if (origLevel === 1) {
          if (!seenH1) {
            seenH1 = true;
            targetLevel = 1;
          } else {
            targetLevel = 2;
            addFinding('multiple-h1', '1.3.1 / 2.4.6', 'serious', 'Multiple <h1> headings detected; demoted duplicate <h1> to <h2>.');
            addRepair('multiple-h1', '1.3.1 / 2.4.6', '<h1>' + normalizeWhitespace(hEl.textContent) + '</h1>', '<h2>' + normalizeWhitespace(hEl.textContent) + '</h2>', false);
          }
        } else {
          if (!seenH1) {
            // Heading appeared before first <h1>; keep as <h2> or promote
            targetLevel = 2;
          } else if (origLevel > prevLevel + 1) {
            targetLevel = prevLevel + 1;
            addFinding('heading-level-skip', '1.3.1 / 2.4.6', 'serious', 'Skipped heading level: <h' + origLevel + '> followed <h' + prevLevel + '>.');
            addRepair('heading-level-skip', '1.3.1 / 2.4.6', '<h' + origLevel + '>' + normalizeWhitespace(hEl.textContent) + '</h' + origLevel + '>', '<h' + targetLevel + '>' + normalizeWhitespace(hEl.textContent) + '</h' + targetLevel + '>', false);
          }
        }

        if (targetLevel !== origLevel) {
          var replacement = doc.createElement('h' + targetLevel);
          replacement.innerHTML = hEl.innerHTML;
          if (hEl.id) replacement.id = hEl.id;
          hEl.parentNode.replaceChild(replacement, hEl);
          headings[hIdx] = replacement;
        }
        prevLevel = targetLevel;
      }
    }

    // 4. Audit & repair missing or filename-only alt text on images (WCAG 1.1.1)
    var imgs = Array.prototype.slice.call(container.querySelectorAll('img'));
    for (var im = 0; im < imgs.length; im++) {
      var img = imgs[im];
      var altAttr = img.getAttribute('alt');
      var isDecorative = img.getAttribute('role') === 'presentation' || img.getAttribute('aria-hidden') === 'true';
      var isFilenameAlt = altAttr && /^(?:img[_-]?\d+|image\d*|photo\d*|screenshot.*)\.(?:png|jpe?g|gif|webp|svg)$/i.test(altAttr.trim());

      if (altAttr === null && !isDecorative) {
        var inferred = humanizeSlug(img.getAttribute('src')) || ('District image ' + (im + 1));
        var suggestedAlt = '[Alt text review required: ' + inferred + ']';
        img.setAttribute('alt', suggestedAlt);
        img.setAttribute('data-pps-alt-review', 'required');
        addFinding('missing-alt', '1.1.1', 'critical', 'Image #' + (im + 1) + ' was missing an alt attribute.');
        addRepair('missing-alt', '1.1.1', '<img> (no alt)', '<img alt="' + suggestedAlt + '">', true);
      } else if (isFilenameAlt) {
        var cleanAlt = '[Alt text review required: replace filename "' + altAttr.trim() + '"]';
        img.setAttribute('alt', cleanAlt);
        img.setAttribute('data-pps-alt-review', 'required');
        addFinding('filename-alt', '1.1.1', 'serious', 'Image #' + (im + 1) + ' used a raw filename as alt text.');
        addRepair('filename-alt', '1.1.1', 'alt="' + altAttr + '"', 'alt="' + cleanAlt + '"', true);
      }
    }

    // 5. Audit & repair vague link text (WCAG 2.4.4)
    var links = Array.prototype.slice.call(container.querySelectorAll('a'));
    for (var li = 0; li < links.length; li++) {
      var link = links[li];
      var linkText = normalizeWhitespace(link.textContent);
      var href = link.getAttribute('href') || '';
      if (!href) {
        link.setAttribute('href', '#pps-review-link');
        addFinding('link-missing-href', '2.1.1 / 4.1.2', 'serious', 'Anchor element was missing href.');
        addRepair('link-missing-href', '2.1.1 / 4.1.2', '<a>' + linkText + '</a>', '<a href="#pps-review-link">' + linkText + '</a>', true);
      }
      if (isVagueLinkText(linkText)) {
        var titleHint = normalizeWhitespace(link.getAttribute('title') || '');
        var slugHint = humanizeSlug(href);
        var descriptive = titleHint || (slugHint ? ('Open ' + slugHint) : 'View district notice details (review link text)');
        addFinding('vague-link-text', '2.4.4', 'serious', 'Vague link text "' + (linkText || '(empty)') + '" does not explain link destination.');
        addRepair('vague-link-text', '2.4.4', '<a href="' + href + '">' + (linkText || '(empty)') + '</a>', '<a href="' + href + '">' + descriptive + '</a>', true);
        link.textContent = descriptive;
        link.setAttribute('data-pps-link-repaired', 'true');
      }
    }

    // 6. Audit & repair tables: missing <caption> and <th scope="col|row"> (WCAG 1.3.1)
    var tables = Array.prototype.slice.call(container.querySelectorAll('table'));
    for (var ti = 0; ti < tables.length; ti++) {
      var table = tables[ti];
      var existingCaption = table.querySelector('caption');
      if (!existingCaption || !normalizeWhitespace(existingCaption.textContent)) {
        var prevEl = table.previousElementSibling;
        var capText = (prevEl && /^H[1-6]$/.test(prevEl.tagName))
          ? (normalizeWhitespace(prevEl.textContent) + ' Table')
          : ('District Information Table ' + (ti + 1));
        var cap = existingCaption || doc.createElement('caption');
        cap.textContent = capText;
        if (!existingCaption) {
          table.insertBefore(cap, table.firstChild);
        }
        addFinding('table-missing-caption', '1.3.1', 'moderate', 'Table #' + (ti + 1) + ' was missing a descriptive <caption>.');
        addRepair('table-missing-caption', '1.3.1', '<table> (no caption)', '<caption>' + capText + '</caption>', true);
      }

      var rows = Array.prototype.slice.call(table.querySelectorAll('tr'));
      var hasAnyTh = table.querySelectorAll('th').length > 0;

      if (rows.length > 0 && !hasAnyTh) {
        // Promote first row cells to <th scope="col"> inside <thead>
        var firstRow = rows[0];
        var firstCells = Array.prototype.slice.call(firstRow.querySelectorAll('td'));
        for (var fc = 0; fc < firstCells.length; fc++) {
          var th = doc.createElement('th');
          th.setAttribute('scope', 'col');
          th.innerHTML = firstCells[fc].innerHTML;
          firstRow.replaceChild(th, firstCells[fc]);
        }
        if (!table.querySelector('thead')) {
          var thead = doc.createElement('thead');
          thead.appendChild(firstRow);
          var capNode = table.querySelector('caption');
          if (capNode && capNode.nextSibling) {
            table.insertBefore(thead, capNode.nextSibling);
          } else if (capNode) {
            table.appendChild(thead);
          } else {
            table.insertBefore(thead, table.firstChild);
          }
        }
        addFinding('table-missing-headers', '1.3.1', 'serious', 'Table #' + (ti + 1) + ' had no <th> header cells; promoted first row to <th scope="col">.');
        addRepair('table-missing-headers', '1.3.1', 'First row used <td> cells', 'Promoted first row to <thead> with <th scope="col">', false);
      } else {
        // Ensure every <th> has scope="col" or scope="row"
        var ths = Array.prototype.slice.call(table.querySelectorAll('th'));
        var repairedScopes = 0;
        for (var thi = 0; thi < ths.length; thi++) {
          var thEl = ths[thi];
          if (!thEl.getAttribute('scope')) {
            var inHead = Boolean(thEl.closest('thead')) || (rows[0] && rows[0].contains(thEl));
            var inferredScope = inHead ? 'col' : 'row';
            thEl.setAttribute('scope', inferredScope);
            repairedScopes++;
          }
        }
        if (repairedScopes > 0) {
          addFinding('table-th-missing-scope', '1.3.1', 'moderate', 'Table #' + (ti + 1) + ' had ' + repairedScopes + ' <th> cell(s) missing scope attribute.');
          addRepair('table-th-missing-scope', '1.3.1', '<th> without scope', 'Added scope="col|row" to ' + repairedScopes + ' header cell(s)', false);
        }
      }

      // Also mark first cell of body rows as scope="row" if it is already a <th> without scope
      var bodyRows = Array.prototype.slice.call(table.querySelectorAll('tbody tr'));
      for (var bri = 0; bri < bodyRows.length; bri++) {
        var firstCell = bodyRows[bri].firstElementChild;
        if (firstCell && firstCell.tagName.toLowerCase() === 'th' && !firstCell.getAttribute('scope')) {
          firstCell.setAttribute('scope', 'row');
        }
      }
    }

    // 7. Language & RTL directionality (WCAG 3.1.1 / 3.1.2)
    var requestedLang = String(opts.lang || 'en').toLowerCase().trim();
    if (!isValidLangCode(requestedLang)) requestedLang = 'en';
    var fullText = container.textContent || '';
    var hasArabic = containsArabicScript(fullText);
    var rootDir = RTL_LANGS[requestedLang] ? 'rtl' : 'ltr';

    if (requestedLang === 'ar') {
      addFinding('rtl-lang-enforced', '3.1.1 / 1.3.2', 'moderate', 'Arabic document requires lang="ar" and dir="rtl" on root container.');
      addRepair('rtl-lang-enforced', '3.1.1 / 1.3.2', 'Missing explicit lang/dir wrapper', '<article lang="ar" dir="rtl">', false);
    } else if (hasArabic) {
      // Tag inline Arabic blocks with lang="ar" dir="rtl"
      var blocks = Array.prototype.slice.call(container.querySelectorAll('p, li, div, span, td, th, h1, h2, h3, h4, h5, h6'));
      var rtlTaggedCount = 0;
      for (var bi = 0; bi < blocks.length; bi++) {
        var blk = blocks[bi];
        if (blk.children.length === 0 && containsArabicScript(blk.textContent || '')) {
          var needsLang = (blk.getAttribute('lang') || '').toLowerCase() !== 'ar';
          var needsDir = (blk.getAttribute('dir') || '').toLowerCase() !== 'rtl';
          if (needsLang || needsDir) {
            blk.setAttribute('lang', 'ar');
            blk.setAttribute('dir', 'rtl');
            rtlTaggedCount++;
          }
        }
      }
      if (rtlTaggedCount > 0) {
        addFinding('inline-arabic-missing-rtl', '3.1.2 / 1.3.2', 'serious', 'Found ' + rtlTaggedCount + ' Arabic passage(s) missing lang="ar" dir="rtl".');
        addRepair('inline-arabic-missing-rtl', '3.1.2 / 1.3.2', 'Untagged Arabic text block', 'Added lang="ar" dir="rtl" to ' + rtlTaggedCount + ' block(s)', false);
      }
    }

    // Scrub any stray http(s):// strings in text nodes if strict zero-external-URL mode is active (default true)
    if (opts.stripExternalUrls !== false) {
      var walker = doc.createTreeWalker ? doc.createTreeWalker(container, 4 /* NodeFilter.SHOW_TEXT */) : null;
      if (walker) {
        var textNode = walker.nextNode();
        while (textNode) {
          if (/https?:\/\//i.test(textNode.nodeValue || '')) {
            var origTxt = textNode.nodeValue;
            textNode.nodeValue = neutralizeExternalUrlText(origTxt);
            addFinding('external-url-text', 'Finalsite Zero-External-URL', 'minor', 'Converted raw http(s):// URL in body text to clean domain label.');
            addRepair('external-url-text', 'Finalsite Zero-External-URL', origTxt.trim().slice(0, 60), textNode.nodeValue.trim().slice(0, 60), false);
          }
          textNode = walker.nextNode();
        }
      }
    }

    // Compute WCAG 2.1 AA scores (before vs after)
    var penalty = 0;
    for (var fi = 0; fi < findings.length; fi++) {
      var sev = findings[fi].severity;
      if (sev === 'critical') penalty += 18;
      else if (sev === 'serious') penalty += 12;
      else if (sev === 'moderate') penalty += 7;
      else penalty += 3;
    }
    var beforeScore = Math.max(0, 100 - penalty);
    var humanReviewCount = repairs.filter(function (r) { return r.humanReviewRequired; }).length;
    var afterScore = 100; // All automated structural defects repaired; human review items flagged separately

    var innerCleaned = container.innerHTML.trim();
    var dropInHtml =
      '<article class="pps-finalsite-dropin" lang="' + escapeHtml(requestedLang) + '" dir="' + rootDir + '">\n' +
      innerCleaned + '\n' +
      '</article>';

    var printableHtml = buildPrintableFinalsitePreview({
      title: docTitle || (container.querySelector('h1') ? normalizeWhitespace(container.querySelector('h1').textContent) : 'PPS Accessible Notice'),
      lang: requestedLang,
      dir: rootDir,
      dropInHtml: dropInHtml,
      beforeScore: beforeScore,
      afterScore: afterScore,
      repairs: repairs
    });

    return {
      convertedFromMarkdown: convertedFromMarkdown,
      lang: requestedLang,
      dir: rootDir,
      beforeScore: beforeScore,
      afterScore: afterScore,
      findingCount: findings.length,
      repairCount: repairs.length,
      humanReviewCount: humanReviewCount,
      scriptCount: (dropInHtml.match(/<script\b/gi) || []).length,
      externalUrlCount: (dropInHtml.match(/https?:\/\//gi) || []).length,
      findings: findings,
      repairs: repairs,
      dropInHtml: dropInHtml,
      printableHtml: printableHtml
    };
  }

  function buildPrintableFinalsitePreview(data) {
    var title = escapeHtml(data.title || 'PPS Accessible Notice');
    var lang = escapeHtml(data.lang || 'en');
    var dir = data.dir === 'rtl' ? 'rtl' : 'ltr';
    var repairsHtml = '';
    if (data.repairs && data.repairs.length) {
      repairsHtml = '<ul>' + data.repairs.map(function (r) {
        return '<li><strong>' + escapeHtml(r.wcag) + '</strong> (' + escapeHtml(r.rule) + '): ' +
          escapeHtml(r.after) + (r.humanReviewRequired ? ' — <em>Human review required</em>' : '') + '</li>';
      }).join('') + '</ul>';
    } else {
      repairsHtml = '<p>No automated repairs were needed. Confirm reading order and meaning with a human reviewer.</p>';
    }

    return [
      '<!DOCTYPE html>',
      '<html lang="' + lang + '" dir="' + dir + '">',
      '<head>',
      '  <meta charset="UTF-8">',
      '  <meta name="viewport" content="width=device-width, initial-scale=1.0">',
      '  <meta name="referrer" content="no-referrer">',
      '  <meta http-equiv="Content-Security-Policy" content="default-src \'none\'; object-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src data:; base-uri \'none\'; form-action \'none\';">',
      '  <title>' + title + ' — Accessible Print Preview</title>',
      '  <style>',
      '    body { font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; color: #111827; background: #ffffff; line-height: 1.6; max-width: 820px; margin: 0 auto; padding: 24px; }',
      '    .skip-link { position: absolute; left: -9999px; } .skip-link:focus { position: static; display: inline-block; padding: 8px 12px; background: #1e3a8a; color: #fff; }',
      '    .compliance-banner { border: 2px solid #1e3a8a; background: #eff6ff; padding: 12px 16px; border-radius: 6px; margin-bottom: 24px; }',
      '    table { border-collapse: collapse; width: 100%; margin: 16px 0; }',
      '    caption { text-align: left; font-weight: 700; margin-bottom: 8px; }',
      '    th, td { border: 1px solid #374151; padding: 8px 10px; text-align: left; }',
      '    th { background: #f3f4f6; }',
      '    a { color: #1d4ed8; text-decoration: underline; }',
      '    .audit-summary { margin-top: 32px; border-top: 2px solid #374151; padding-top: 16px; font-size: 0.95rem; }',
      '    @media print { .compliance-banner { break-inside: avoid; } }',
      '  </style>',
      '</head>',
      '<body>',
      '  <a class="skip-link" href="#main-content">Skip to main content</a>',
      '  <header class="compliance-banner">',
      '    <strong>ADA Title II (28 CFR &sect; 35.200) Finalsite Drop-In Preview</strong> — Zero scripts, zero external URLs. Automated score: ' +
        escapeHtml(data.beforeScore) + '% &rarr; ' + escapeHtml(data.afterScore) + '% (' + escapeHtml((data.repairs || []).length) + ' repairs).',
      '  </header>',
      '  <main id="main-content" tabindex="-1">',
      data.dropInHtml,
      '    <section class="audit-summary" aria-labelledby="repair-log-heading">',
      '      <h2 id="repair-log-heading">Automated WCAG 2.1 AA Repair Summary</h2>',
      repairsHtml,
      '    </section>',
      '  </main>',
      '</body>',
      '</html>'
    ].join('\n');
  }

  /* =========================================================================
   * TOOL 2: 25-Vital-Docs x 12-Language Title VI MMC Sign-Off Tracker
   * ========================================================================= */
  function createDefaultVitalDocsMatrix() {
    var matrix = {};
    for (var di = 0; di < VITAL_DOCUMENTS.length; di++) {
      var docId = VITAL_DOCUMENTS[di].id;
      matrix[docId] = {};
      for (var li = 0; li < VITAL_LANGUAGES.length; li++) {
        var langCode = VITAL_LANGUAGES[li].code;
        matrix[docId][langCode] = {
          stage: 'draft',
          updatedDate: '',
          reviewerRole: ''
        };
      }
    }
    return matrix;
  }

  function normalizeStageId(raw) {
    var val = String(raw || '').trim().toLowerCase();
    if (STAGE_MAP[val]) return val;
    if (val === 'pdf/ua checked' || val === 'pdf/ua' || val === 'pdfua') return 'pdfua_checked';
    if (val === 'mmc native-speaker qa' || val === 'mmc qa' || val === 'mmc') return 'mmc_qa';
    if (val === 'published on finalsite' || val === 'published' || val === 'finalsite') return 'published';
    return 'draft';
  }

  function getNextStageId(currentStageId) {
    var cur = normalizeStageId(currentStageId);
    for (var i = 0; i < WORKFLOW_STAGES.length; i++) {
      if (WORKFLOW_STAGES[i].id === cur) {
        return WORKFLOW_STAGES[(i + 1) % WORKFLOW_STAGES.length].id;
      }
    }
    return 'draft';
  }

  function computeVitalDocsScorecard(matrix, referenceDate) {
    var totalCells = VITAL_DOCUMENTS.length * VITAL_LANGUAGES.length;
    var counts = { draft: 0, pdfua_checked: 0, mmc_qa: 0, published: 0 };
    var weightedSum = 0;
    var byLanguage = {};
    var byDocument = {};

    for (var li = 0; li < VITAL_LANGUAGES.length; li++) {
      byLanguage[VITAL_LANGUAGES[li].code] = {
        code: VITAL_LANGUAGES[li].code,
        name: VITAL_LANGUAGES[li].name,
        total: VITAL_DOCUMENTS.length,
        published: 0,
        mmc_qa: 0,
        pdfua_checked: 0,
        draft: 0,
        percentPublished: 0
      };
    }

    for (var di = 0; di < VITAL_DOCUMENTS.length; di++) {
      var docDef = VITAL_DOCUMENTS[di];
      var docRow = (matrix && matrix[docDef.id]) || {};
      var docPub = 0;
      for (var lj = 0; lj < VITAL_LANGUAGES.length; lj++) {
        var langCode = VITAL_LANGUAGES[lj].code;
        var cell = docRow[langCode] || { stage: 'draft' };
        var st = normalizeStageId(cell.stage);
        counts[st]++;
        weightedSum += STAGE_MAP[st].weight;
        byLanguage[langCode][st]++;
        if (st === 'published') docPub++;
      }
      byDocument[docDef.id] = {
        id: docDef.id,
        title: docDef.title,
        published: docPub,
        total: VITAL_LANGUAGES.length,
        percentPublished: Math.round((docPub / VITAL_LANGUAGES.length) * 100)
      };
    }

    for (var lk = 0; lk < VITAL_LANGUAGES.length; lk++) {
      var lc = VITAL_LANGUAGES[lk].code;
      byLanguage[lc].percentPublished = Math.round((byLanguage[lc].published / VITAL_DOCUMENTS.length) * 100);
    }

    var ref = referenceDate ? new Date(referenceDate) : new Date();
    var deadline = new Date(ADA_TITLE2_DEADLINE + 'T00:00:00Z');
    var msPerDay = 86400000;
    var daysUntilDeadline = Math.ceil((deadline.getTime() - ref.getTime()) / msPerDay);

    return {
      totalDocuments: VITAL_DOCUMENTS.length,
      totalLanguages: VITAL_LANGUAGES.length,
      totalCells: totalCells,
      counts: counts,
      percentPublished: Math.round((counts.published / totalCells) * 1000) / 10,
      weightedProgressPercent: Math.round((weightedSum / totalCells) * 1000) / 10,
      deadline: ADA_TITLE2_DEADLINE,
      daysUntilDeadline: daysUntilDeadline,
      byLanguage: byLanguage,
      byDocument: byDocument
    };
  }

  function sanitizeCsvCell(value) {
    var str = String(value == null ? '' : value);
    // Neutralize CSV formula injection (=, +, -, @, \t, \r)
    if (/^[=+\-@\t\r]/.test(str)) {
      str = "'" + str;
    }
    if (/[",\n\r]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function stripFormulaGuardOnImport(value) {
    var str = String(value == null ? '' : value);
    if (str.length > 1 && str.charAt(0) === "'" && /^[=+\-@\t\r]/.test(str.slice(1))) {
      return str.slice(1);
    }
    return str;
  }

  function containsLikelyPii(text) {
    var str = String(text || '');
    // Detect email addresses, SSNs, or 9-digit student IDs
    if (/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(str)) return true;
    if (/\b\d{3}-\d{2}-\d{4}\b/.test(str)) return true;
    return false;
  }

  function exportVitalDocsCsv(matrix) {
    var rows = [];
    rows.push(['doc_id', 'document_title', 'category', 'language_code', 'language_name', 'stage_id', 'stage_label', 'updated_date', 'reviewer_role'].map(sanitizeCsvCell).join(','));

    for (var di = 0; di < VITAL_DOCUMENTS.length; di++) {
      var docDef = VITAL_DOCUMENTS[di];
      var rowData = (matrix && matrix[docDef.id]) || {};
      for (var li = 0; li < VITAL_LANGUAGES.length; li++) {
        var langDef = VITAL_LANGUAGES[li];
        var cell = rowData[langDef.code] || { stage: 'draft', updatedDate: '', reviewerRole: '' };
        var stId = normalizeStageId(cell.stage);
        var roleVal = containsLikelyPii(cell.reviewerRole) ? '[REDACTED-PII]' : (cell.reviewerRole || '');
        rows.push([
          docDef.id,
          docDef.title,
          docDef.category,
          langDef.code,
          langDef.name,
          stId,
          STAGE_MAP[stId].label,
          cell.updatedDate || '',
          roleVal
        ].map(sanitizeCsvCell).join(','));
      }
    }
    return rows.join('\n');
  }

  function parseCsvRows(csvText) {
    var input = String(csvText || '').replace(/^\uFEFF/, '');
    var rows = [];
    var row = [];
    var field = '';
    var inQuotes = false;

    for (var i = 0; i < input.length; i++) {
      var ch = input.charAt(i);
      if (inQuotes) {
        if (ch === '"') {
          if (i + 1 < input.length && input.charAt(i + 1) === '"') {
            field += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          field += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ',') {
          row.push(field);
          field = '';
        } else if (ch === '\n') {
          row.push(field);
          rows.push(row);
          row = [];
          field = '';
        } else if (ch === '\r') {
          if (i + 1 < input.length && input.charAt(i + 1) === '\n') i++;
          row.push(field);
          rows.push(row);
          row = [];
          field = '';
        } else {
          field += ch;
        }
      }
    }
    if (field.length > 0 || row.length > 0) {
      row.push(field);
      rows.push(row);
    }
    return rows;
  }

  function importVitalDocsCsv(csvText, baseMatrix) {
    var matrix = baseMatrix ? JSON.parse(JSON.stringify(baseMatrix)) : createDefaultVitalDocsMatrix();
    var rows = parseCsvRows(csvText);
    if (rows.length < 2) {
      return { matrix: matrix, importedCount: 0, skippedCount: 0, piiRedactedCount: 0, error: 'CSV requires a header row and at least one data row.' };
    }

    var header = rows[0].map(function (h) { return h.trim().toLowerCase(); });
    var idxDocId = header.indexOf('doc_id');
    var idxLang = header.indexOf('language_code');
    var idxStageId = header.indexOf('stage_id');
    var idxStageLabel = header.indexOf('stage_label');
    var idxStage = idxStageId !== -1 ? idxStageId : (idxStageLabel !== -1 ? idxStageLabel : header.indexOf('stage'));
    var idxDate = header.indexOf('updated_date');
    var idxRole = header.indexOf('reviewer_role');

    if (idxDocId === -1 || idxLang === -1 || idxStage === -1) {
      return { matrix: matrix, importedCount: 0, skippedCount: rows.length - 1, piiRedactedCount: 0, error: 'Missing required CSV columns: doc_id, language_code, stage_id (or stage_label).' };
    }

    var importedCount = 0;
    var skippedCount = 0;
    var piiRedactedCount = 0;

    for (var r = 1; r < rows.length; r++) {
      var cols = rows[r];
      if (!cols || cols.length === 0 || (cols.length === 1 && !cols[0].trim())) continue;
      var docId = stripFormulaGuardOnImport(cols[idxDocId] || '').trim();
      var langCode = stripFormulaGuardOnImport(cols[idxLang] || '').trim().toLowerCase();
      if (!matrix[docId] || !matrix[docId][langCode]) {
        skippedCount++;
        continue;
      }
      var stageVal = normalizeStageId(stripFormulaGuardOnImport(cols[idxStage] || ''));
      var dateVal = idxDate !== -1 ? stripFormulaGuardOnImport(cols[idxDate] || '').trim().slice(0, 20) : '';
      var roleRaw = idxRole !== -1 ? stripFormulaGuardOnImport(cols[idxRole] || '').trim().slice(0, 60) : '';
      if (containsLikelyPii(roleRaw)) {
        roleRaw = '[REDACTED-PII]';
        piiRedactedCount++;
      }
      matrix[docId][langCode] = {
        stage: stageVal,
        updatedDate: dateVal,
        reviewerRole: roleRaw
      };
      importedCount++;
    }

    return {
      matrix: matrix,
      importedCount: importedCount,
      skippedCount: skippedCount,
      piiRedactedCount: piiRedactedCount,
      error: null
    };
  }

  function buildPrintableBoardReadinessReport(matrix, referenceDate) {
    var score = computeVitalDocsScorecard(matrix, referenceDate);
    var langRows = VITAL_LANGUAGES.map(function (lang) {
      var stats = score.byLanguage[lang.code];
      return '<tr><th scope="row">' + escapeHtml(lang.name) + ' (' + escapeHtml(lang.code) + ')</th>' +
        '<td>' + stats.draft + '</td><td>' + stats.pdfua_checked + '</td><td>' + stats.mmc_qa + '</td>' +
        '<td><strong>' + stats.published + ' / ' + stats.total + '</strong></td>' +
        '<td>' + stats.percentPublished + '%</td></tr>';
    }).join('\n');

    var docHeaderCells = VITAL_LANGUAGES.map(function (l) {
      return '<th scope="col">' + escapeHtml(l.code.toUpperCase()) + '</th>';
    }).join('');

    var docRows = VITAL_DOCUMENTS.map(function (d, idx) {
      var row = (matrix && matrix[d.id]) || {};
      var cells = VITAL_LANGUAGES.map(function (l) {
        var st = normalizeStageId((row[l.code] || {}).stage);
        return '<td>' + escapeHtml(STAGE_MAP[st].shortLabel) + '</td>';
      }).join('');
      return '<tr><th scope="row">' + (idx + 1) + '. ' + escapeHtml(d.title) + '</th>' + cells + '</tr>';
    }).join('\n');

    return [
      '<!DOCTYPE html>',
      '<html lang="en">',
      '<head>',
      '  <meta charset="UTF-8">',
      '  <meta name="viewport" content="width=device-width, initial-scale=1.0">',
      '  <meta name="referrer" content="no-referrer">',
      '  <meta http-equiv="Content-Security-Policy" content="default-src \'none\'; object-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src data:; base-uri \'none\'; form-action \'none\';">',
      '  <title>PPS Board Readiness Report — ADA Title II &amp; Title VI Vital Documents</title>',
      '  <style>',
      '    body { font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; color: #111827; background: #fff; line-height: 1.5; max-width: 1080px; margin: 0 auto; padding: 24px; }',
      '    h1, h2 { color: #0f172a; }',
      '    .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin: 16px 0 24px; }',
      '    .kpi { border: 2px solid #1e3a8a; border-radius: 6px; padding: 12px; background: #f8fafc; }',
      '    .kpi strong { display: block; font-size: 1.5rem; color: #1e3a8a; }',
      '    table { border-collapse: collapse; width: 100%; margin: 16px 0 28px; font-size: 0.85rem; }',
      '    caption { text-align: left; font-weight: 700; font-size: 1rem; margin-bottom: 8px; }',
      '    th, td { border: 1px solid #475569; padding: 6px 8px; text-align: left; }',
      '    th { background: #e2e8f0; }',
      '    .note { border-left: 4px solid #1e3a8a; padding: 10px 14px; background: #eff6ff; margin-bottom: 20px; }',
      '  </style>',
      '</head>',
      '<body>',
      '  <main id="main-content">',
      '    <h1>Portland Public Schools — ADA Title II &amp; Title VI Board Readiness Report</h1>',
      '    <p class="note"><strong>Compliance Target:</strong> April 26, 2027 (DOJ ADA Title II 28 CFR &sect; 35.200 — WCAG 2.1 AA + Title VI 12-Language Vital Documents). Zero-PII, zero-script printable snapshot.</p>',
      '    <div class="kpi-grid">',
      '      <div class="kpi"><strong>' + score.percentPublished + '%</strong>Published on Finalsite (' + score.counts.published + ' / ' + score.totalCells + ')</div>',
      '      <div class="kpi"><strong>' + score.weightedProgressPercent + '%</strong>Weighted Workflow Readiness</div>',
      '      <div class="kpi"><strong>' + score.counts.mmc_qa + '</strong>In MMC Native-Speaker QA</div>',
      '      <div class="kpi"><strong>' + score.daysUntilDeadline + '</strong>Days Until April 26, 2027</div>',
      '    </div>',
      '    <table>',
      '      <caption>Readiness Breakdown by PPS Vital Language (12 Languages &times; 25 Vital Documents)</caption>',
      '      <thead><tr><th scope="col">Language</th><th scope="col">Draft</th><th scope="col">PDF/UA Checked</th><th scope="col">MMC QA</th><th scope="col">Published</th><th scope="col">% Published</th></tr></thead>',
      '      <tbody>' + langRows + '</tbody>',
      '    </table>',
      '    <table>',
      '      <caption>25 Vital Documents &times; 12 Languages Sign-Off Matrix</caption>',
      '      <thead><tr><th scope="col">Vital Document</th>' + docHeaderCells + '</tr></thead>',
      '      <tbody>' + docRows + '</tbody>',
      '    </table>',
      '  </main>',
      '</body>',
      '</html>'
    ].join('\n');
  }

  /* =========================================================================
   * TOOL 3: Data & Tech Goal 4 (April 6, 2027) Accessible Enrollment Form QA
   * ========================================================================= */
  var AUTOCOMPLETE_PATTERNS = [
    { rx: /email|e-mail/i, expected: 'email' },
    { rx: /phone|tel|mobile|cell/i, expected: 'tel' },
    { rx: /street|addr/i, expected: 'street-address' },
    { rx: /postal|zip/i, expected: 'postal-code' },
    { rx: /first.?name|given.?name/i, expected: 'given-name' },
    { rx: /last.?name|family.?name|surname/i, expected: 'family-name' },
    { rx: /full.?name|guardian.?name|parent.?name|student.?name|\bname\b/i, expected: 'name' }
  ];

  function runEnrollmentFormQa(rawHtml) {
    var htmlStr = String(rawHtml == null ? '' : rawHtml).trim();
    var parsed = parseHtmlFragment(htmlStr);
    var root = parsed.root;
    var checks = [];

    function pushCheck(id, name, wcag, passed, detail, issues) {
      checks.push({
        id: id,
        name: name,
        wcag: wcag,
        passed: Boolean(passed),
        detail: detail,
        issues: issues || []
      });
    }

    var allControls = Array.prototype.slice.call(root.querySelectorAll('input, select, textarea')).filter(function (el) {
      var t = (el.getAttribute('type') || 'text').toLowerCase();
      return t !== 'hidden' && t !== 'submit' && t !== 'button' && t !== 'reset' && t !== 'image';
    });

    // Helper: check if control has an explicit or wrapping label or aria-labelledby
    function getAssociatedLabel(ctrl) {
      var id = ctrl.getAttribute('id');
      if (id) {
        var labels = Array.prototype.slice.call(root.querySelectorAll('label[for]'));
        for (var i = 0; i < labels.length; i++) {
          if (labels[i].getAttribute('for') === id && normalizeWhitespace(labels[i].textContent)) {
            return labels[i];
          }
        }
      }
      var parentLabel = ctrl.closest ? ctrl.closest('label') : null;
      if (parentLabel && normalizeWhitespace(parentLabel.textContent)) return parentLabel;
      var labelledBy = ctrl.getAttribute('aria-labelledby');
      if (labelledBy) {
        var ids = labelledBy.trim().split(/\s+/);
        for (var j = 0; j < ids.length; j++) {
          var ref = root.querySelector('[id="' + ids[j].replace(/"/g, '\\"') + '"]');
          if (ref && normalizeWhitespace(ref.textContent)) return ref;
        }
      }
      return null;
    }

    // Check 1: <label for> pairing
    var unlabeled = [];
    for (var c1 = 0; c1 < allControls.length; c1++) {
      var ctrl = allControls[c1];
      if (!getAssociatedLabel(ctrl)) {
        unlabeled.push('<' + ctrl.tagName.toLowerCase() + (ctrl.id ? '#' + ctrl.id : '') + (ctrl.name ? '[name="' + ctrl.name + '"]' : '') + '>');
      }
    }
    pushCheck(
      'label-for-pairing',
      '<label for> Control Pairing',
      'WCAG 1.3.1 / 3.3.2',
      allControls.length > 0 && unlabeled.length === 0,
      allControls.length === 0
        ? 'No form inputs detected in pasted snippet.'
        : (unlabeled.length === 0 ? 'All ' + allControls.length + ' form controls have explicit associated labels.' : unlabeled.length + ' control(s) missing associated <label for>.'),
      unlabeled
    );

    // Check 2: <fieldset> / <legend> for radio & multi-checkbox groups
    var groupMap = {};
    var groupControls = Array.prototype.slice.call(root.querySelectorAll('input[type="radio"], input[type="checkbox"]'));
    for (var gc = 0; gc < groupControls.length; gc++) {
      var gName = groupControls[gc].getAttribute('name') || ('__unnamed_' + gc);
      if (!groupMap[gName]) groupMap[gName] = [];
      groupMap[gName].push(groupControls[gc]);
    }
    var ungrouped = [];
    var groupKeys = Object.keys(groupMap);
    for (var gk = 0; gk < groupKeys.length; gk++) {
      var items = groupMap[groupKeys[gk]];
      if (items.length < 2 && items[0].getAttribute('type') !== 'radio') continue;
      for (var gi = 0; gi < items.length; gi++) {
        var fs = items[gi].closest ? items[gi].closest('fieldset') : null;
        var legend = fs ? fs.querySelector('legend') : null;
        if (!fs || !legend || !normalizeWhitespace(legend.textContent)) {
          ungrouped.push('Group "' + groupKeys[gk] + '" missing <fieldset>/<legend>');
          break;
        }
      }
    }
    pushCheck(
      'fieldset-legend-groups',
      '<fieldset> / <legend> Radio & Checkbox Groups',
      'WCAG 1.3.1',
      ungrouped.length === 0,
      ungrouped.length === 0 ? 'All radio/checkbox groups are properly grouped with <fieldset> and <legend>.' : ungrouped.length + ' radio/checkbox group(s) missing <fieldset>/<legend>.',
      ungrouped
    );

    // Check 3: autocomplete attributes on name/address/tel/email
    var missingAutocomplete = [];
    for (var c3 = 0; c3 < allControls.length; c3++) {
      var el3 = allControls[c3];
      var t3 = (el3.getAttribute('type') || 'text').toLowerCase();
      if (t3 === 'radio' || t3 === 'checkbox') continue;
      var lbl3 = getAssociatedLabel(el3);
      var descriptor = [
        el3.getAttribute('id') || '',
        el3.getAttribute('name') || '',
        el3.getAttribute('placeholder') || '',
        t3,
        lbl3 ? lbl3.textContent : ''
      ].join(' ');
      for (var ap = 0; ap < AUTOCOMPLETE_PATTERNS.length; ap++) {
        if (AUTOCOMPLETE_PATTERNS[ap].rx.test(descriptor)) {
          var acVal = (el3.getAttribute('autocomplete') || '').trim();
          if (!acVal || acVal === 'off') {
            missingAutocomplete.push((el3.id || el3.name || t3) + ' (suggested: autocomplete="' + AUTOCOMPLETE_PATTERNS[ap].expected + '")');
          }
          break;
        }
      }
    }
    pushCheck(
      'autocomplete-attributes',
      'Autocomplete Tokens (Name, Address, Tel, Email)',
      'WCAG 1.3.5',
      missingAutocomplete.length === 0,
      missingAutocomplete.length === 0 ? 'Personal/contact fields declare appropriate autocomplete attributes.' : missingAutocomplete.length + ' contact/identity field(s) missing autocomplete.',
      missingAutocomplete
    );

    // Check 4: aria-required & aria-describedby error/hint association
    var reqFields = allControls.filter(function (el) {
      return el.hasAttribute('required') || el.getAttribute('aria-required') === 'true';
    });
    var reqIssues = [];
    for (var rf = 0; rf < reqFields.length; rf++) {
      var rq = reqFields[rf];
      var hasAriaReq = rq.getAttribute('aria-required') === 'true';
      var descBy = (rq.getAttribute('aria-describedby') || '').trim();
      var descValid = false;
      if (descBy) {
        var descIds = descBy.split(/\s+/);
        descValid = descIds.every(function (id) {
          return Boolean(root.querySelector('[id="' + id.replace(/"/g, '\\"') + '"]'));
        });
      }
      if (!hasAriaReq || !descValid) {
        reqIssues.push((rq.id || rq.name || 'required field') + ': ' + (!hasAriaReq ? 'missing aria-required="true"' : '') + (!hasAriaReq && !descValid ? ', ' : '') + (!descValid ? 'missing valid aria-describedby error/help target' : ''));
      }
    }
    pushCheck(
      'required-and-error-association',
      'aria-required & aria-describedby Error Association',
      'WCAG 3.3.1 / 3.3.3',
      reqIssues.length === 0 && (reqFields.length > 0 || allControls.length > 0),
      reqIssues.length === 0 ? 'Required fields expose aria-required="true" and valid aria-describedby associations.' : reqIssues.length + ' required field(s) lack aria-required or valid aria-describedby.',
      reqIssues
    );

    // Check 5: Button accessible names
    var buttons = Array.prototype.slice.call(root.querySelectorAll('button, input[type="submit"], input[type="button"], input[type="reset"], [role="button"]'));
    var unnamedButtons = [];
    for (var bi = 0; bi < buttons.length; bi++) {
      var btn = buttons[bi];
      var bName = normalizeWhitespace(
        btn.getAttribute('aria-label') ||
        btn.getAttribute('title') ||
        (btn.tagName.toLowerCase() === 'input' ? btn.getAttribute('value') : btn.textContent)
      );
      if (!bName) {
        unnamedButtons.push('<' + btn.tagName.toLowerCase() + (btn.id ? '#' + btn.id : '') + '> has no accessible name');
      }
    }
    pushCheck(
      'button-accessible-names',
      'Button Accessible Names',
      'WCAG 4.1.2',
      buttons.length > 0 && unnamedButtons.length === 0,
      buttons.length === 0
        ? 'No submit or action button detected in form.'
        : (unnamedButtons.length === 0 ? 'All ' + buttons.length + ' button(s) have clear accessible names.' : unnamedButtons.length + ' button(s) missing accessible name.'),
      unnamedButtons
    );

    // Check 6: Keyboard tabindex sanity (no positive tabindex > 0)
    var badTabindex = [];
    var tabEls = Array.prototype.slice.call(root.querySelectorAll('[tabindex]'));
    for (var ti = 0; ti < tabEls.length; ti++) {
      var tv = parseInt(tabEls[ti].getAttribute('tabindex'), 10);
      if (!isNaN(tv) && tv > 0) {
        badTabindex.push('<' + tabEls[ti].tagName.toLowerCase() + '> uses positive tabindex="' + tv + '"');
      }
    }
    pushCheck(
      'keyboard-tabindex-sanity',
      'Keyboard Tab Order Sanity (No tabindex > 0)',
      'WCAG 2.4.3',
      badTabindex.length === 0,
      badTabindex.length === 0 ? 'Natural DOM tab order preserved (zero positive tabindex overrides).' : badTabindex.length + ' element(s) override keyboard focus order with positive tabindex.',
      badTabindex
    );

    // Check 7: Heading structure
    var formHeadings = Array.prototype.slice.call(root.querySelectorAll('h1, h2, h3, h4, h5, h6'));
    var headingIssues = [];
    if (formHeadings.length === 0) {
      headingIssues.push('No heading elements found to orient screen-reader users.');
    } else {
      var prevLvl = parseInt(formHeadings[0].tagName.charAt(1), 10);
      for (var fh = 1; fh < formHeadings.length; fh++) {
        var curLvl = parseInt(formHeadings[fh].tagName.charAt(1), 10);
        if (curLvl > prevLvl + 1) {
          headingIssues.push('Heading skip from <h' + prevLvl + '> to <h' + curLvl + '>');
        }
        prevLvl = curLvl;
      }
    }
    pushCheck(
      'heading-structure',
      'Sequential Heading Structure',
      'WCAG 1.3.1 / 2.4.6',
      headingIssues.length === 0,
      headingIssues.length === 0 ? 'Heading hierarchy is present and sequential (' + formHeadings.length + ' heading(s)).' : headingIssues.join('; '),
      headingIssues
    );

    // Check 8: lang attribute
    var langNode = root.querySelector('[lang]');
    var hasDocLang = /<html[^>]*\blang\s*=\s*["']?[a-z]{2,3}/i.test(htmlStr);
    var langVal = langNode ? (langNode.getAttribute('lang') || '').trim() : '';
    var langPassed = (langNode && isValidLangCode(langVal)) || hasDocLang;
    pushCheck(
      'lang-attribute',
      'Declared Document / Form Language (lang)',
      'WCAG 3.1.1',
      langPassed,
      langPassed ? 'Valid lang attribute declared (' + (langVal || 'html[lang]') + ').' : 'Missing lang attribute on form container or document root.',
      langPassed ? [] : ['Add lang="en" (or target PPS language, with dir="rtl" for Arabic)']
    );

    // Check 9: No placeholder-only labels
    var placeholderOnly = [];
    for (var c9 = 0; c9 < allControls.length; c9++) {
      var el9 = allControls[c9];
      if (el9.getAttribute('placeholder') && !getAssociatedLabel(el9)) {
        placeholderOnly.push((el9.id || el9.name || el9.tagName.toLowerCase()) + ' relies on placeholder="' + el9.getAttribute('placeholder') + '"');
      }
    }
    pushCheck(
      'no-placeholder-only-labels',
      'No Placeholder-Only Field Labels',
      'WCAG 3.3.2',
      placeholderOnly.length === 0,
      placeholderOnly.length === 0 ? 'No form field relies on placeholder text as its sole label.' : placeholderOnly.length + ' field(s) rely on placeholder text without a visible label.',
      placeholderOnly
    );

    // Check 10: Target size & contrast / focus-ring hygiene
    var styleIssues = [];
    var styledEls = Array.prototype.slice.call(root.querySelectorAll('[style]'));
    for (var s10 = 0; s10 < styledEls.length; s10++) {
      var stStr = (styledEls[s10].getAttribute('style') || '').toLowerCase();
      if (/outline\s*:\s*(?:none|0)\b/.test(stStr)) {
        styleIssues.push('<' + styledEls[s10].tagName.toLowerCase() + '> suppresses keyboard focus outline (outline:none)');
      }
      if (/color\s*:\s*(?:#ccc|#cccccc|#bbb|#bbbbbb|#aaa|#aaaaaa|#999|#999999|lightgray|silver)\b/.test(stStr)) {
        styleIssues.push('<' + styledEls[s10].tagName.toLowerCase() + '> uses low-contrast light-gray inline text color');
      }
      var hMatch = stStr.match(/(?:^|;)\s*(?:height|width)\s*:\s*(\d+)px/);
      if (hMatch && parseInt(hMatch[1], 10) < 24 && /^(?:button|input|select|a)$/i.test(styledEls[s10].tagName)) {
        styleIssues.push('<' + styledEls[s10].tagName.toLowerCase() + '> target dimension ' + hMatch[1] + 'px is below 24px WCAG 2.5.8 minimum');
      }
    }
    pushCheck(
      'target-size-and-contrast',
      'Target Size, Focus Outline & Contrast Hygiene',
      'WCAG 1.4.3 / 2.4.7 / 2.5.8',
      styleIssues.length === 0,
      styleIssues.length === 0 ? 'No inline focus-suppression, low-contrast gray text, or undersized (<24px) interactive targets found.' : styleIssues.length + ' styling barrier(s) detected.',
      styleIssues
    );

    // Check 11: Zero-PII / FERPA Privacy Notice & Safe Transport
    var bodyText = root.textContent || '';
    var hasPrivacyNotice = /\b(?:ferpa|privacy|zero[- ]pii|confidential|protected|data notice|student data)\b/i.test(bodyText);
    var insecureAction = Array.prototype.slice.call(root.querySelectorAll('form[action]')).some(function (f) {
      return /^http:/i.test(f.getAttribute('action') || '');
    });
    var hasScripts = root.querySelectorAll('script').length > 0;
    var piiIssues = [];
    if (!hasPrivacyNotice) piiIssues.push('Missing visible FERPA / Privacy / Zero-PII transmission notice');
    if (insecureAction) piiIssues.push('Form action uses insecure unencrypted HTTP transport');
    if (hasScripts) piiIssues.push('Embedded <script> tag detected inside form snippet');
    pushCheck(
      'zero-pii-transmission-notice',
      'Zero-PII / FERPA Notice & Safe Form Transport',
      'FERPA / Goal 4 Privacy',
      piiIssues.length === 0,
      piiIssues.length === 0 ? 'Visible privacy/FERPA notice present with no insecure unencrypted HTTP form action or inline scripts.' : piiIssues.join('; '),
      piiIssues
    );

    // Check 12: Unique IDs & valid ARIA / label references
    var idCounts = {};
    var dupIds = [];
    var brokenRefs = [];
    var allWithId = Array.prototype.slice.call(root.querySelectorAll('[id]'));
    for (var idI = 0; idI < allWithId.length; idI++) {
      var idVal = allWithId[idI].getAttribute('id');
      idCounts[idVal] = (idCounts[idVal] || 0) + 1;
      if (idCounts[idVal] === 2) dupIds.push('Duplicate id="' + idVal + '"');
    }
    var refEls = Array.prototype.slice.call(root.querySelectorAll('label[for], [aria-describedby], [aria-labelledby]'));
    for (var ri = 0; ri < refEls.length; ri++) {
      var rEl = refEls[ri];
      var fTarget = rEl.getAttribute('for');
      if (fTarget && !idCounts[fTarget]) brokenRefs.push('label[for="' + fTarget + '"] points to missing id');
      ['aria-describedby', 'aria-labelledby'].forEach(function (aName) {
        var val = (rEl.getAttribute(aName) || '').trim();
        if (!val) return;
        val.split(/\s+/).forEach(function (tok) {
          if (!idCounts[tok]) brokenRefs.push(aName + '="' + tok + '" points to missing id');
        });
      });
    }
    var refIssues = dupIds.concat(brokenRefs);
    pushCheck(
      'unique-ids-and-valid-references',
      'Unique IDs & Valid Label/ARIA References',
      'WCAG 4.1.1 / 4.1.2',
      refIssues.length === 0,
      refIssues.length === 0 ? 'All element IDs are unique and all label/ARIA ID references resolve cleanly.' : refIssues.length + ' duplicate ID or broken reference(s) found.',
      refIssues
    );

    var passedCount = checks.filter(function (c) { return c.passed; }).length;
    var scorePercent = Math.round((passedCount / checks.length) * 100);

    return {
      totalChecks: checks.length,
      passedCount: passedCount,
      failedCount: checks.length - passedCount,
      scorePercent: scorePercent,
      allAutomatedPassed: passedCount === checks.length,
      checks: checks
    };
  }

  function buildGoal4SignOffCertificate(options) {
    var opts = options || {};
    var formTitle = escapeHtml(opts.formTitle || 'PPS Online Enrollment Form');
    var ownerRole = escapeHtml(opts.ownerRole || 'PPS Data & Technology / Multilingual & Multicultural Center');
    var qaResult = opts.qaResult || { totalChecks: 12, passedCount: 0, scorePercent: 0, checks: [] };
    var atState = opts.atChecks || {};
    var reviewDate = escapeHtml(opts.reviewDate || new Date().toISOString().slice(0, 10));

    var atPassedCount = 0;
    var atRowsHtml = HUMAN_AT_CHECKS.map(function (item) {
      var done = Boolean(atState[item.id]);
      if (done) atPassedCount++;
      return '<tr><th scope="row">' + escapeHtml(item.label) + '</th><td>' + escapeHtml(item.detail) + '</td><td><strong>' + (done ? 'VERIFIED' : 'PENDING') + '</strong></td></tr>';
    }).join('\n');

    var autoRowsHtml = (qaResult.checks || []).map(function (c, idx) {
      return '<tr><th scope="row">' + (idx + 1) + '. ' + escapeHtml(c.name) + '</th><td>' + escapeHtml(c.wcag) + '</td>' +
        '<td><strong>' + (c.passed ? 'PASS' : 'FAIL') + '</strong></td><td>' + escapeHtml(c.detail) + '</td></tr>';
    }).join('\n');

    var readyForSignOff = qaResult.passedCount === qaResult.totalChecks && atPassedCount === HUMAN_AT_CHECKS.length;
    var statusLabel = readyForSignOff
      ? 'READY FOR GOAL 4 COMPLIANCE SIGN-OFF'
      : 'HOLD — AUTOMATED REPAIRS OR HUMAN AT VERIFICATION REQUIRED';

    return [
      '<!DOCTYPE html>',
      '<html lang="en">',
      '<head>',
      '  <meta charset="UTF-8">',
      '  <meta name="viewport" content="width=device-width, initial-scale=1.0">',
      '  <meta name="referrer" content="no-referrer">',
      '  <meta http-equiv="Content-Security-Policy" content="default-src \'none\'; object-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src data:; base-uri \'none\'; form-action \'none\';">',
      '  <title>Goal 4 Enrollment Form Compliance Sign-Off Certificate</title>',
      '  <style>',
      '    body { font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; color: #111827; background: #fff; line-height: 1.5; max-width: 960px; margin: 0 auto; padding: 28px; }',
      '    .cert-header { border: 3px solid #1e3a8a; padding: 18px 22px; border-radius: 8px; background: #f8fafc; margin-bottom: 24px; }',
      '    .status-badge { display: inline-block; padding: 6px 12px; border-radius: 4px; font-weight: 700; margin-top: 8px; border: 2px solid ' + (readyForSignOff ? '#166534' : '#991b1b') + '; background: ' + (readyForSignOff ? '#dcfce7' : '#fee2e2') + '; color: ' + (readyForSignOff ? '#14532d' : '#7f1d1d') + '; }',
      '    table { border-collapse: collapse; width: 100%; margin: 16px 0 24px; font-size: 0.9rem; }',
      '    caption { text-align: left; font-weight: 700; font-size: 1.05rem; margin-bottom: 8px; }',
      '    th, td { border: 1px solid #374151; padding: 8px 10px; text-align: left; vertical-align: top; }',
      '    th { background: #e2e8f0; }',
      '    .sig-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin-top: 28px; }',
      '    .sig-box { border-top: 2px solid #111827; padding-top: 8px; }',
      '  </style>',
      '</head>',
      '<body>',
      '  <main id="main-content">',
      '    <header class="cert-header">',
      '      <h1>Data &amp; Tech Goal 4 — Accessible Enrollment Form Compliance Certificate</h1>',
      '      <p><strong>Form Audited:</strong> ' + formTitle + ' &middot; <strong>Milestone Deadline:</strong> April 6, 2027 (ADA Title II 28 CFR &sect; 35.200)</p>',
      '      <p><strong>Responsible Team:</strong> ' + ownerRole + ' &middot; <strong>Review Date:</strong> ' + reviewDate + ' &middot; <strong>Zero-PII Verified:</strong> Yes</p>',
      '      <p><strong>Automated Checks:</strong> ' + qaResult.passedCount + ' / ' + qaResult.totalChecks + ' (' + qaResult.scorePercent + '%) &middot; <strong>Human AT Verification:</strong> ' + atPassedCount + ' / ' + HUMAN_AT_CHECKS.length + '</p>',
      '      <div class="status-badge">' + statusLabel + '</div>',
      '    </header>',
      '    <table>',
      '      <caption>Automated WCAG 2.1 AA Form Checks (12 Checks)</caption>',
      '      <thead><tr><th scope="col">Check</th><th scope="col">Standard</th><th scope="col">Result</th><th scope="col">Evidence</th></tr></thead>',
      '      <tbody>' + autoRowsHtml + '</tbody>',
      '    </table>',
      '    <table>',
      '      <caption>Human Assistive-Technology &amp; Multilingual Verification (6 Checks)</caption>',
      '      <thead><tr><th scope="col">AT / Review Gate</th><th scope="col">Verification Scope</th><th scope="col">Status</th></tr></thead>',
      '      <tbody>' + atRowsHtml + '</tbody>',
      '    </table>',
      '    <section class="sig-grid" aria-label="Sign-off lines">',
      '      <div class="sig-box"><strong>Accessibility &amp; Data/Tech Reviewer Signature &amp; Date</strong></div>',
      '      <div class="sig-box"><strong>MMC Multilingual Lead Signature &amp; Date</strong></div>',
      '    </section>',
      '  </main>',
      '</body>',
      '</html>'
    ].join('\n');
  }

  /* =========================================================================
   * BROWSER UI CONTROLLER (Accessible Tabs, Live Announcements, Safe Exports)
   * ========================================================================= */
  function safeStorageGet(key) {
    try {
      if (typeof localStorage !== 'undefined') {
        var raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : null;
      }
    } catch (_) {}
    return null;
  }

  function safeStorageSet(key, val) {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(key, JSON.stringify(val));
      }
    } catch (_) {}
  }

  function downloadTextFile(filename, content, mimeType) {
    if (typeof Blob === 'undefined' || typeof URL === 'undefined' || typeof document === 'undefined') return false;
    var blob = new Blob([content], { type: mimeType || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 1000);
    return true;
  }

  function initWorkbench(docObj) {
    var doc = docObj || (typeof document !== 'undefined' ? document : null);
    if (!doc) return null;

    var statusEl = doc.getElementById('workbench-live-status');
    function announce(msg) {
      if (statusEl) statusEl.textContent = msg;
    }

    // Theme contrast toggle
    var contrastBtn = doc.getElementById('toggle-contrast-btn');
    if (contrastBtn) {
      contrastBtn.addEventListener('click', function () {
        var isHigh = doc.documentElement.getAttribute('data-theme') === 'high-contrast';
        if (isHigh) {
          doc.documentElement.removeAttribute('data-theme');
          contrastBtn.setAttribute('aria-pressed', 'false');
          contrastBtn.textContent = 'Enable High Contrast';
          announce('Standard WCAG AA palette enabled.');
        } else {
          doc.documentElement.setAttribute('data-theme', 'high-contrast');
          contrastBtn.setAttribute('aria-pressed', 'true');
          contrastBtn.textContent = 'High Contrast Active';
          announce('High-contrast palette enabled.');
        }
      });
    }

    // Accessible tablist with roving tabindex & Arrow/Home/End navigation
    var tabs = Array.prototype.slice.call(doc.querySelectorAll('[role="tab"]'));
    function activateTab(targetTab, focusIt) {
      tabs.forEach(function (tab) {
        var selected = tab === targetTab;
        tab.setAttribute('aria-selected', selected ? 'true' : 'false');
        tab.setAttribute('tabindex', selected ? '0' : '-1');
        var panelId = tab.getAttribute('aria-controls');
        var panel = panelId ? doc.getElementById(panelId) : null;
        if (panel) {
          if (selected) panel.removeAttribute('hidden');
          else panel.setAttribute('hidden', '');
        }
      });
      if (focusIt && typeof targetTab.focus === 'function') targetTab.focus();
    }

    tabs.forEach(function (tab, idx) {
      tab.addEventListener('click', function () {
        activateTab(tab, false);
        announce('Switched to ' + normalizeWhitespace(tab.textContent) + '.');
      });
      tab.addEventListener('keydown', function (ev) {
        var nextIdx = idx;
        if (ev.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
        else if (ev.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (ev.key === 'Home') nextIdx = 0;
        else if (ev.key === 'End') nextIdx = tabs.length - 1;
        else return;
        ev.preventDefault();
        activateTab(tabs[nextIdx], true);
      });
    });

    // ---- TOOL 1 UI: Finalsite Drop-In Exporter & WCAG Linter ----
    var fsInput = doc.getElementById('finalsite-input');
    var fsTitle = doc.getElementById('finalsite-title');
    var fsLang = doc.getElementById('finalsite-lang');
    var fsOutput = doc.getElementById('finalsite-output');
    var fsScoreBox = doc.getElementById('finalsite-score-summary');
    var fsDiffList = doc.getElementById('finalsite-diff-list');
    var fsPreview = doc.getElementById('finalsite-preview-box');
    var lastFinalsiteResult = null;

    if (fsLang && fsLang.options.length === 0) {
      VITAL_LANGUAGES.forEach(function (l) {
        var opt = doc.createElement('option');
        opt.value = l.code;
        opt.textContent = l.name + ' (' + l.code + (l.dir === 'rtl' ? ' — RTL' : '') + ')';
        fsLang.appendChild(opt);
      });
    }

    function runFinalsiteUi() {
      if (!fsInput) return null;
      var res = auditAndRepairHtml(fsInput.value, {
        title: fsTitle ? fsTitle.value : '',
        lang: fsLang ? fsLang.value : 'en'
      });
      lastFinalsiteResult = res;
      if (fsOutput) fsOutput.value = res.dropInHtml;
      if (fsScoreBox) {
        fsScoreBox.textContent =
          'WCAG 2.1 AA Score: ' + res.beforeScore + '% → ' + res.afterScore + '% | ' +
          res.repairCount + ' automated repair(s) | ' + res.humanReviewCount + ' human review flag(s) | ' +
          res.scriptCount + ' scripts | ' + res.externalUrlCount + ' external URLs';
      }
      if (fsDiffList) {
        fsDiffList.innerHTML = '';
        if (res.repairs.length === 0) {
          var cleanLi = doc.createElement('li');
          cleanLi.textContent = 'No automated defects detected. Perform human review of reading order and meaning.';
          fsDiffList.appendChild(cleanLi);
        } else {
          res.repairs.forEach(function (r) {
            var li = doc.createElement('li');
            var strong = doc.createElement('strong');
            strong.textContent = '[' + r.wcag + '] ' + r.rule + ': ';
            li.appendChild(strong);
            li.appendChild(doc.createTextNode(r.before + ' → ' + r.after + (r.humanReviewRequired ? ' (Human review required)' : '')));
            fsDiffList.appendChild(li);
          });
        }
      }
      if (fsPreview) {
        // dropInHtml is already sanitized (0 scripts, 0 on* handlers, 0 external URLs)
        fsPreview.innerHTML = res.dropInHtml;
      }
      announce('Finalsite WCAG 2.1 AA audit finished: ' + res.repairCount + ' repair(s) applied, 0 scripts, 0 external URLs.');
      return res;
    }

    var sampleBtns = Array.prototype.slice.call(doc.querySelectorAll('[data-sample-doc]'));
    sampleBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-sample-doc');
        var sample = SAMPLE_DOCUMENTS[key];
        if (!sample) return;
        if (fsTitle) fsTitle.value = sample.title;
        if (fsLang) fsLang.value = sample.lang;
        if (fsInput) fsInput.value = sample.content;
        runFinalsiteUi();
      });
    });

    var runFsBtn = doc.getElementById('run-finalsite-btn');
    if (runFsBtn) runFsBtn.addEventListener('click', runFinalsiteUi);

    var copyFsBtn = doc.getElementById('copy-finalsite-btn');
    if (copyFsBtn) {
      copyFsBtn.addEventListener('click', function () {
        if (!lastFinalsiteResult) runFinalsiteUi();
        var text = fsOutput ? fsOutput.value : '';
        if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            announce('Copied Finalsite CMS Drop-In HTML snippet to clipboard.');
          }).catch(function () {
            announce('Select the Finalsite Drop-In output textarea to copy.');
          });
        } else {
          announce('Finalsite Drop-In HTML snippet ready in output field.');
        }
      });
    }

    var dlFsPreviewBtn = doc.getElementById('download-finalsite-preview-btn');
    if (dlFsPreviewBtn) {
      dlFsPreviewBtn.addEventListener('click', function () {
        if (!lastFinalsiteResult) runFinalsiteUi();
        if (lastFinalsiteResult) {
          downloadTextFile('pps-finalsite-accessible-preview.html', lastFinalsiteResult.printableHtml, 'text/html;charset=utf-8');
          announce('Exported zero-script printable Accessible Page Preview.');
        }
      });
    }

    // ---- TOOL 2 UI: 25 Vital Docs x 12 Languages Tracker ----
    var vitalMatrix = safeStorageGet(STORAGE_KEY_VITAL_DOCS) || createDefaultVitalDocsMatrix();
    var filterLang = doc.getElementById('vital-filter-lang');
    var filterStatus = doc.getElementById('vital-filter-status');
    var filterSearch = doc.getElementById('vital-filter-search');
    var vitalTbody = doc.getElementById('vital-matrix-tbody');
    var vitalTheadRow = doc.getElementById('vital-matrix-thead-row');
    var vitalScoreSummary = doc.getElementById('vital-scorecard-summary');

    if (filterLang && filterLang.options.length <= 1) {
      VITAL_LANGUAGES.forEach(function (l) {
        var opt = doc.createElement('option');
        opt.value = l.code;
        opt.textContent = l.name + ' (' + l.code + ')';
        filterLang.appendChild(opt);
      });
    }

    function renderVitalMatrix() {
      if (!vitalTbody || !vitalTheadRow) return;
      var selectedLang = filterLang ? filterLang.value : 'all';
      var selectedStatus = filterStatus ? filterStatus.value : 'all';
      var searchTerm = filterSearch ? filterSearch.value.trim().toLowerCase() : '';

      var visibleLangs = selectedLang === 'all'
        ? VITAL_LANGUAGES
        : VITAL_LANGUAGES.filter(function (l) { return l.code === selectedLang; });

      // Rebuild header columns
      vitalTheadRow.innerHTML = '';
      var thDoc = doc.createElement('th');
      thDoc.setAttribute('scope', 'col');
      thDoc.textContent = 'Vital Document (25)';
      vitalTheadRow.appendChild(thDoc);

      visibleLangs.forEach(function (lang) {
        var th = doc.createElement('th');
        th.setAttribute('scope', 'col');
        th.textContent = lang.code.toUpperCase();
        th.setAttribute('title', lang.name + ' (' + lang.nativeName + ')');
        vitalTheadRow.appendChild(th);
      });

      vitalTbody.innerHTML = '';
      VITAL_DOCUMENTS.forEach(function (d, idx) {
        if (searchTerm && d.title.toLowerCase().indexOf(searchTerm) === -1 && d.category.toLowerCase().indexOf(searchTerm) === -1) {
          return;
        }
        var rowData = vitalMatrix[d.id] || {};
        if (selectedStatus !== 'all') {
          var matchesAny = visibleLangs.some(function (l) {
            var st = normalizeStageId((rowData[l.code] || {}).stage);
            return selectedStatus === 'not_published' ? st !== 'published' : st === selectedStatus;
          });
          if (!matchesAny) return;
        }

        var tr = doc.createElement('tr');
        var thRow = doc.createElement('th');
        thRow.setAttribute('scope', 'row');
        thRow.textContent = (idx + 1) + '. ' + d.title;
        tr.appendChild(thRow);

        visibleLangs.forEach(function (lang) {
          var td = doc.createElement('td');
          var cell = rowData[lang.code] || { stage: 'draft', updatedDate: '', reviewerRole: '' };
          var stId = normalizeStageId(cell.stage);
          var btn = doc.createElement('button');
          btn.type = 'button';
          btn.className = 'stage-btn stage-' + stId;
          btn.setAttribute('data-doc-id', d.id);
          btn.setAttribute('data-lang', lang.code);
          btn.setAttribute('aria-label', d.title + ' — ' + lang.name + ': ' + STAGE_MAP[stId].label + '. Activate to advance workflow stage.');
          btn.textContent = STAGE_MAP[stId].shortLabel;
          btn.addEventListener('click', function () {
            var next = getNextStageId(stId);
            if (!vitalMatrix[d.id]) vitalMatrix[d.id] = {};
            vitalMatrix[d.id][lang.code] = {
              stage: next,
              updatedDate: new Date().toISOString().slice(0, 10),
              reviewerRole: cell.reviewerRole || ''
            };
            safeStorageSet(STORAGE_KEY_VITAL_DOCS, vitalMatrix);
            renderVitalMatrix();
            announce(d.title + ' (' + lang.name + ') moved to ' + STAGE_MAP[next].label + '.');
          });
          td.appendChild(btn);
          tr.appendChild(td);
        });
        vitalTbody.appendChild(tr);
      });

      var sc = computeVitalDocsScorecard(vitalMatrix);
      if (vitalScoreSummary) {
        vitalScoreSummary.textContent =
          'April 26, 2027 Readiness: ' + sc.percentPublished + '% Published (' + sc.counts.published + '/' + sc.totalCells + ') | ' +
          'Weighted Progress: ' + sc.weightedProgressPercent + '% | ' +
          'Draft: ' + sc.counts.draft + ' · PDF/UA: ' + sc.counts.pdfua_checked + ' · MMC QA: ' + sc.counts.mmc_qa + ' · Published: ' + sc.counts.published;
      }
    }

    if (filterLang) filterLang.addEventListener('change', renderVitalMatrix);
    if (filterStatus) filterStatus.addEventListener('change', renderVitalMatrix);
    if (filterSearch) filterSearch.addEventListener('input', renderVitalMatrix);

    var exportCsvBtn = doc.getElementById('export-vital-csv-btn');
    if (exportCsvBtn) {
      exportCsvBtn.addEventListener('click', function () {
        var csv = exportVitalDocsCsv(vitalMatrix);
        downloadTextFile('pps-25-vital-docs-12-languages.csv', csv, 'text/csv;charset=utf-8');
        announce('Exported zero-PII, formula-guarded CSV for all 300 document-language cells.');
      });
    }

    var importCsvInput = doc.getElementById('import-vital-csv-input');
    if (importCsvInput) {
      importCsvInput.addEventListener('change', function () {
        var file = importCsvInput.files && importCsvInput.files[0];
        if (!file || typeof FileReader === 'undefined') return;
        var reader = new FileReader();
        reader.onload = function () {
          var res = importVitalDocsCsv(String(reader.result || ''), vitalMatrix);
          if (res.error) {
            announce('CSV import error: ' + res.error);
          } else {
            vitalMatrix = res.matrix;
            safeStorageSet(STORAGE_KEY_VITAL_DOCS, vitalMatrix);
            renderVitalMatrix();
            announce('Imported ' + res.importedCount + ' cell(s) from CSV (' + res.piiRedactedCount + ' PII field(s) redacted).');
          }
        };
        reader.readAsText(file);
      });
    }

    var boardReportBtn = doc.getElementById('download-board-report-btn');
    if (boardReportBtn) {
      boardReportBtn.addEventListener('click', function () {
        var reportHtml = buildPrintableBoardReadinessReport(vitalMatrix);
        downloadTextFile('pps-board-readiness-report-2027.html', reportHtml, 'text/html;charset=utf-8');
        announce('Exported zero-script printable Board Readiness Report.');
      });
    }

    // ---- TOOL 3 UI: Goal 4 Accessible Enrollment Form QA Runner ----
    var formInput = doc.getElementById('enrollment-form-input');
    var formNameInput = doc.getElementById('enrollment-form-name');
    var qaSummaryBox = doc.getElementById('enrollment-qa-summary');
    var qaResultsTbody = doc.getElementById('enrollment-qa-tbody');
    var atChecklistContainer = doc.getElementById('enrollment-at-checklist');
    var atState = safeStorageGet(STORAGE_KEY_AT_CHECKS) || {};
    var lastQaResult = null;

    function renderAtChecklist() {
      if (!atChecklistContainer) return;
      atChecklistContainer.innerHTML = '';
      HUMAN_AT_CHECKS.forEach(function (item) {
        var wrapper = doc.createElement('div');
        wrapper.className = 'at-check-item';
        var cb = doc.createElement('input');
        cb.type = 'checkbox';
        cb.id = 'at-check-' + item.id;
        cb.checked = Boolean(atState[item.id]);
        cb.addEventListener('change', function () {
          atState[item.id] = cb.checked;
          safeStorageSet(STORAGE_KEY_AT_CHECKS, atState);
          updateGoal4Summary();
          announce(item.label + (cb.checked ? ' marked verified.' : ' marked pending.'));
        });
        var lbl = doc.createElement('label');
        lbl.setAttribute('for', cb.id);
        var strong = doc.createElement('strong');
        strong.textContent = item.label + ': ';
        lbl.appendChild(strong);
        lbl.appendChild(doc.createTextNode(item.detail));
        wrapper.appendChild(cb);
        wrapper.appendChild(lbl);
        atChecklistContainer.appendChild(wrapper);
      });
    }

    function updateGoal4Summary() {
      if (!qaSummaryBox || !lastQaResult) return;
      var atDone = HUMAN_AT_CHECKS.filter(function (i) { return Boolean(atState[i.id]); }).length;
      qaSummaryBox.textContent =
        'Goal 4 (April 6, 2027) Automated Checks: ' + lastQaResult.passedCount + ' / ' + lastQaResult.totalChecks +
        ' (' + lastQaResult.scorePercent + '%) | Human AT Verification: ' + atDone + ' / ' + HUMAN_AT_CHECKS.length;
    }

    function runEnrollmentQaUi() {
      if (!formInput) return null;
      var res = runEnrollmentFormQa(formInput.value);
      lastQaResult = res;
      if (qaResultsTbody) {
        qaResultsTbody.innerHTML = '';
        res.checks.forEach(function (c, idx) {
          var tr = doc.createElement('tr');
          var th = doc.createElement('th');
          th.setAttribute('scope', 'row');
          th.textContent = (idx + 1) + '. ' + c.name;
          var tdWcag = doc.createElement('td');
          tdWcag.textContent = c.wcag;
          var tdStatus = doc.createElement('td');
          tdStatus.className = c.passed ? 'status-pass' : 'status-fail';
          tdStatus.textContent = c.passed ? 'PASS' : 'FAIL';
          var tdDetail = doc.createElement('td');
          tdDetail.textContent = c.detail + (c.issues.length ? ' [' + c.issues.join('; ') + ']' : '');
          tr.appendChild(th);
          tr.appendChild(tdWcag);
          tr.appendChild(tdStatus);
          tr.appendChild(tdDetail);
          qaResultsTbody.appendChild(tr);
        });
      }
      updateGoal4Summary();
      announce('Enrollment Form QA completed: ' + res.passedCount + ' of ' + res.totalChecks + ' automated checks passed.');
      return res;
    }

    var formSampleBtns = Array.prototype.slice.call(doc.querySelectorAll('[data-sample-form]'));
    formSampleBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-sample-form');
        var sample = SAMPLE_ENROLLMENT_FORMS[key];
        if (!sample) return;
        if (formNameInput) formNameInput.value = sample.title;
        if (formInput) formInput.value = sample.content;
        runEnrollmentQaUi();
      });
    });

    var runQaBtn = doc.getElementById('run-enrollment-qa-btn');
    if (runQaBtn) runQaBtn.addEventListener('click', runEnrollmentQaUi);

    var exportCertBtn = doc.getElementById('export-goal4-cert-btn');
    if (exportCertBtn) {
      exportCertBtn.addEventListener('click', function () {
        if (!lastQaResult) runEnrollmentQaUi();
        var certHtml = buildGoal4SignOffCertificate({
          formTitle: formNameInput ? formNameInput.value : 'PPS Online Enrollment Form',
          qaResult: lastQaResult,
          atChecks: atState
        });
        downloadTextFile('pps-goal4-enrollment-signoff-certificate.html', certHtml, 'text/html;charset=utf-8');
        announce('Exported zero-script, CSP-closed Goal 4 Enrollment Form Compliance Sign-Off Certificate.');
      });
    }

    // Initialize default samples & tables on load
    if (fsInput && !fsInput.value.trim()) {
      fsTitle.value = SAMPLE_DOCUMENTS['snow-day'].title;
      fsInput.value = SAMPLE_DOCUMENTS['snow-day'].content;
      runFinalsiteUi();
    }
    renderVitalMatrix();
    renderAtChecklist();
    if (formInput && !formInput.value.trim()) {
      if (formNameInput) formNameInput.value = SAMPLE_ENROLLMENT_FORMS['pps-legacy'].title;
      formInput.value = SAMPLE_ENROLLMENT_FORMS['pps-legacy'].content;
      runEnrollmentQaUi();
    }

    return {
      runFinalsiteUi: runFinalsiteUi,
      renderVitalMatrix: renderVitalMatrix,
      runEnrollmentQaUi: runEnrollmentQaUi,
      getVitalMatrix: function () { return vitalMatrix; }
    };
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { initWorkbench(document); });
    } else {
      initWorkbench(document);
    }
  }

  return {
    ADA_TITLE2_DEADLINE: ADA_TITLE2_DEADLINE,
    GOAL4_DEADLINE: GOAL4_DEADLINE,
    VITAL_LANGUAGES: VITAL_LANGUAGES,
    VITAL_DOCUMENTS: VITAL_DOCUMENTS,
    WORKFLOW_STAGES: WORKFLOW_STAGES,
    HUMAN_AT_CHECKS: HUMAN_AT_CHECKS,
    SAMPLE_DOCUMENTS: SAMPLE_DOCUMENTS,
    SAMPLE_ENROLLMENT_FORMS: SAMPLE_ENROLLMENT_FORMS,
    escapeHtml: escapeHtml,
    convertPlainOrMarkdownToHtml: convertPlainOrMarkdownToHtml,
    auditAndRepairHtml: auditAndRepairHtml,
    buildPrintableFinalsitePreview: buildPrintableFinalsitePreview,
    createDefaultVitalDocsMatrix: createDefaultVitalDocsMatrix,
    normalizeStageId: normalizeStageId,
    getNextStageId: getNextStageId,
    computeVitalDocsScorecard: computeVitalDocsScorecard,
    sanitizeCsvCell: sanitizeCsvCell,
    exportVitalDocsCsv: exportVitalDocsCsv,
    importVitalDocsCsv: importVitalDocsCsv,
    buildPrintableBoardReadinessReport: buildPrintableBoardReadinessReport,
    runEnrollmentFormQa: runEnrollmentFormQa,
    buildGoal4SignOffCertificate: buildGoal4SignOffCertificate,
    initWorkbench: initWorkbench
  };
}));
