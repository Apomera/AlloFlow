// Single-source-of-truth District Procurement, ITI VPAT 2.5Rev (50 WCAG 2.1 A/AA + 6 WCAG 2.2 AA),
// SDPC NDPA v2.2 Schedule B, AGPL-3.0 Counsel FAQ, ChromeOS Admin Policy, Vendor Migration Playbooks,
// Unified 7-Check AT QA Checklist, and 5-Slide School Board Deck generator.
// 100% browser-local, zero network calls, zero localStorage writes, pure DOM construction on live pages.
(function (root) {
  'use strict';

  function escHtml(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }

  function csvCell(v) {
    var raw = String(v == null ? '' : v);
    var s = raw.replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
    if (/^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(raw) || /^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(s)) {
      s = "'" + s;
    }
    return '"' + s.replace(/"/g, '""') + '"';
  }

  function formatUsd(n) {
    return '$' + Math.max(0, Math.round(Number(n) || 0)).toLocaleString('en-US');
  }

  var META = {
    reportTitle: 'AlloFlow Packets Accessibility Conformance Report (VPAT 2.5Rev WCAG)',
    productName: 'AlloFlow Packets (Zero-AI Standalone K-12 Suite)',
    version: '2026.12 (AGPL-3.0)',
    reportDate: 'December 31, 2026',
    contact: 'AlloFlow Open-Source Project (https://github.com/Apomera/AlloFlow/issues)',
    license: 'AGPL-3.0',
    costPerStudentUsd: 0,
    evaluationMethods: 'Automated live Chromium axe-core 4.12 (WCAG 2.0/2.1/2.2 A/AA) and IBM Equal Access sweeps across 436 total browser states covering all 90 Packets pages + PAE Study/Library + AlloPedia K-3 (93 HTML pages with 100% skip-link, <main tabindex="-1">, and table caption/scope parity), all 22 offline packet builders plus standalone Offline Quiz & Visual Math Practice exporters (29 offline High-Contrast states, 15 live-region feedback states, 4 Arabic RTL states across PAE Study, AlloPedia, Offline Quiz & Visual Math, 10 Standalone STEM Labs, 4 RTI role tabs, 12 live visual math studios, 42 live Typing/VPAT/Pilot/STEM/Projector/Forced-Colors views, 17 live E2E flows, 395 WCAG 2.2 SC 2.5.8 target checks, 7 keyboard + SC 2.4.11 focus checks, 5 320px reflow checks, 0 violations, 0 page errors), plus 200% zoom and Windows Forced-Colors.',
    disclaimer: 'This Accessibility Conformance Report is self-prepared using reproducible open-source automated gates and manual keyboard/reflow/Forced-Colors checks; it is not an external third-party certification. Districts requiring independent assistive-technology validation should run the bundled 15-Minute ChromeVox, NVDA, JAWS, VoiceOver, and Switch Scanning QA Checklist on managed hardware.',
    liveAudit: {
      views: 42,
      violations: 0,
      pageErrors: 0,
      reflow320pxPages: 5,
      keyboardTabWalkPages: 7,
      targetSizeChecks: 395,
      targetSizePages: 7,
      liveE2eFlows: 17,
      packetsPages: 90,
      packetsStates: 436,
      offlineBuilders: 22,
      standaloneOfflineExporters: 2,
      highContrastOfflineStates: 29,
      liveFeedbackStates: 15,
      arabicRtlStates: 4,
      exportedPacks: 23,
      auditCommand: 'npm run check:typing-vpat-wcag'
    },
    typingCspDisclosure: 'Typing Practice (packets-typing.html) and all 10 Standalone STEM Labs (packets-graphcalc.html through packets-dna.html) enforce default-src \'none\'; script-src \'self\'; style-src \'self\' with zero AI, zero student accounts, and zero network calls by default. They support optional Mode B AES-256-GCM encrypted Google Mailbox Lite turn-in (oauthScopes: [], connecting to script.google.com only when a teacher explicitly attaches #lite-turnin=) plus dormant opt-in District Hub Sync on Typing, and dev-tools/build_packets_site.cjs --offline-only automatically downgrades them to strict connect-src \'none\' for air-gapped builds. Procurement and classroom launch pages (packets-vpat.html, packets-typing-vpat.html, packets-pilot-kit.html, packets-it.html, packets-desk-cards.html, packets-projector.html, packets-stem-suite.html, without-ai.html) stay strictly connect-src \'none\' with zero browser storage.'
  };

  // Complete 30 WCAG 2.1 Level A criteria (ITI VPAT 2.5Rev WCAG)
  var WCAG_21_LEVEL_A = [
    ['1.1.1 Non-text Content', 'Supports', 'Decorative SVG icons and visual keyboards carry aria-hidden="true" and focusable="false" across all 90 HTML pages and offline builders; instructional diagrams, picture cards, QR codes, and active-key cues provide semantic text equivalents, and all 12 visual math studios, Guided Math Pathway plotters, 6 interactive manipulatives, Secondary Math, Math Placement, Offline Quiz, and Visual Math Practice include pure-DOM text/table model disclosures without answer leakage.'],
    ['1.2.1 Audio-only and Video-only (Prerecorded)', 'Supports', 'Pre-recorded phonics, fluency, AlloPedia K-3 (6,282 6-language studio clips across 104 articles & 7 categories), AAC (166-clip 6-language studio bank), starter read-aloud (475 clips), and Direct Instruction literacy & math (227/227 studio cues across 8 shards) audio clips are paired with full on-screen text instructions, sentence/word pacing, and visual equivalents; no prerecorded video-only media is required.'],
    ['1.2.2 Captions (Prerecorded)', 'Not Applicable', 'AlloFlow Packets ships no synchronized prerecorded video content; spoken read-aloud clips accompany visible on-screen text.'],
    ['1.2.3 Audio Description or Media Alternative (Prerecorded)', 'Not Applicable', 'No synchronized prerecorded video media is present in AlloFlow Packets.'],
    ['1.3.1 Info and Relationships', 'Supports', 'Semantic landmarks (header, nav, main, footer), ordered heading hierarchy, explicit <label for> bindings, fieldset/legend groups, and table caption/scope="col"/"row" markup across tools.'],
    ['1.3.2 Meaningful Sequence', 'Supports', 'DOM reading order matches visual sequence across Light, Dark, High-Contrast, Focus View, and 320px reflow layouts so screen readers traverse content logically.'],
    ['1.3.3 Sensory Characteristics', 'Supports', 'Instructions and typing/STEM cues identify controls by explicit visible text labels, key names, and headings rather than shape, size, color, or visual location alone.'],
    ['1.4.1 Use of Color', 'Supports', 'Feedback, status pills, active keys, and error cues pair text labels, icons, underlines, or dashed outlines with color rather than relying on hue alone.'],
    ['1.4.2 Audio Control', 'Supports', 'No audio plays automatically on page load; typing sounds are muted by default, universal Screen Reader Quiet Mode (data-sr-quiet="1") suppresses automatic spoken prompts, WebAudio chimes, and ambient oscillators across live pages and offline CAT/Sound Check/Read-Along/Pathway files while preserving explicit Replay activation with pause/stop controls.'],
    ['2.1.1 Keyboard', 'Supports', 'All Packets makers, student activities, Typing drills, 10 NGSS STEM Labs, QR Desk Cards, Results dashboards, and VPAT tools are 100% keyboard operable, plus built-in Row-Column Switch Scanning.'],
    ['2.1.2 No Keyboard Trap', 'Supports', 'Full Tab/Shift+Tab traversal is preserved across all tools; active typing drills provide clean Escape exit confirmation dialogs and native <details>/dialog dismiss paths.'],
    ['2.1.4 Character Key Shortcuts', 'Supports', 'Typing drills capture character keys only inside the active typing target surface; outside text entry, shortcuts require modifier keys or function keys (e.g., F2 repeat cue) and never hijack assistive-tech typing.'],
    ['2.2.1 Timing Adjustable', 'Supports', 'Core practice, lessons, passages, STEM labs, and untimed benchmarks have no time limits; opt-in timed tests and fluency checks support clean pause/resume without penalty.'],
    ['2.2.2 Pause, Stop, Hide', 'Supports', 'No auto-advancing carousels or blinking banners; animations respect prefers-reduced-motion: reduce, interactive timers pause cleanly, and Typing includes an explicit Reduce Motion toggle.'],
    ['2.3.1 Three Flashes or Below Threshold', 'Supports', 'No content flashes more than three times per second; calm classroom palettes and reduced-motion modes avoid strobing effects.'],
    ['2.4.1 Bypass Blocks', 'Supports', 'Every live Packets, PAE, and AlloPedia HTML page (93/93) opens with an RTL-safe clip-path:inset(50%) skip link jumping directly to <main tabindex="-1">, and all standalone offline Pathway, CAT, Sound Skills Check, Quiz, and Visual Math Practice files provide RTL-safe keyboard skip controls targeting the main activity surface (verified via automated keyboard tab-walk).'],
    ['2.4.2 Page Titled', 'Supports', 'Every page sets a unique, descriptive <title> prefixed with product identity via packets-page.js and paired with a matching <h1>.'],
    ['2.4.3 Focus Order', 'Supports', 'Interactive controls follow logical top-to-bottom, left-to-right (or RTL logical) focus order without positive tabindex hijacking.'],
    ['2.4.4 Link Purpose (In Context)', 'Supports', 'Links and action buttons carry descriptive, self-contained labels (e.g., "Open Pre-Populated Typing Demo", "Export VPAT 2.5 Matrix (.csv)").'],
    ['2.5.1 Pointer Gestures', 'Supports', 'No multipoint or path-based gestures are required; all sliders, manipulatives, graphing, and typing controls operate with single clicks, taps, or keyboard keys.'],
    ['2.5.2 Pointer Cancellation', 'Supports', 'Interactive buttons and links trigger on click/release rather than irreversible down-events, allowing pointer abort by moving off target.'],
    ['2.5.3 Label in Name', 'Supports', 'Accessible names match or begin with visible control labels so voice-control users (e.g., Dragon, Voice Control) can activate buttons reliably.'],
    ['2.5.4 Motion Actuation', 'Supports', 'No functionality depends on shaking, tilting, or device-motion sensors.'],
    ['3.1.1 Language of Page', 'Supports', 'Every HTML page declares <html lang="en"> (and localized printed family letters declare exact lang and dir="rtl" for Arabic).'],
    ['3.2.1 On Focus', 'Supports', 'Receiving keyboard focus never triggers unexpected page navigation, form submission, or modal popups.'],
    ['3.2.2 On Input', 'Supports', 'Changing inputs updates live calculations or previews cleanly without unexpected context changes or focus theft.'],
    ['3.3.1 Error Identification', 'Supports', 'Typing errors, invalid CSV/JSON inputs, and form checks identify errors clearly in text and polite ARIA status regions.'],
    ['3.3.2 Labels or Instructions', 'Supports', 'Every form field, selector, and numeric input includes a visible <label>, constraints, and plain-language guidance.'],
    ['4.1.1 Parsing', 'Supports', 'Valid HTML5 document structure with unique IDs, properly nested elements, and automated axe-core DOM checks (0 violations).'],
    ['4.1.2 Name, Role, Value', 'Supports', 'Native HTML semantics plus explicit ARIA roles and states (aria-pressed, aria-expanded, aria-current, aria-valuenow, WAI-ARIA roving-tabindex tablists/radiogroups, and deduplicated spoken MathML button aria-labels) verified across all 90 pages, 22+2 offline exporters, and 42 live Chromium views (0 violations).']
  ];

  // Complete 20 WCAG 2.1 Level AA criteria (ITI VPAT 2.5Rev WCAG)
  var WCAG_21_LEVEL_AA = [
    ['1.2.4 Captions (Live)', 'Not Applicable', 'AlloFlow Packets does not stream live audio or video broadcasts.'],
    ['1.2.5 Audio Description (Prerecorded)', 'Not Applicable', 'No synchronized prerecorded video content is included in AlloFlow Packets.'],
    ['1.3.4 Orientation', 'Supports', 'Layouts adapt cleanly to both portrait and landscape orientations on Chromebooks, iPads, and phones without orientation locks.'],
    ['1.3.5 Identify Input Purpose', 'Supports', 'Because AlloFlow Packets uses zero student accounts and collects no personal contact/payment fields, autocomplete/personal input fields are avoided by architecture; optional teacher code-name inputs declare explicit labels and types.'],
    ['1.4.3 Contrast (Minimum)', 'Supports', 'Text and controls meet >= 4.5:1 contrast across Light, Dark, Warm, Sepia, High-Contrast, and Windows Forced-Colors themes; verified across all 90 Packets pages, 29 offline High-Contrast student file states, 10 Standalone STEM Labs, and 42 live Chromium views (0 violations).'],
    ['1.4.4 Resize Text', 'Supports', 'Fluid rem typography supports 200% browser zoom without clipping or loss of functionality, complemented by built-in Large-Key mode and vendored Lexend & Atkinson Hyperlegible fonts.'],
    ['1.4.5 Images of Text', 'Supports', 'All instructional copy, VPAT tables, keyboard keys, and printed packets use real selectable HTML/CSS text rather than rasterized text images (except functional QR codes paired with text URLs).'],
    ['1.4.10 Reflow', 'Supports', 'Responsive layouts reflow cleanly at 320 CSS px and 1366x768 Chromebooks with zero unintended page-level horizontal scroll; wide tables sit inside keyboard-focusable regions (verified on 5 core procurement/classroom pages).'],
    ['1.4.11 Non-text Contrast', 'Supports', 'Control borders, active toggles, focus outlines, keyboard guides, and chart indicators maintain >= 3:1 contrast against adjacent surfaces across themes and Forced-Colors.'],
    ['1.4.12 Text Spacing', 'Supports', 'Cards, drill boxes, buttons, and tables accommodate WCAG 1.4.12 line-height, paragraph, letter, and word spacing overrides without overlapping or clipped text.'],
    ['1.4.13 Content on Hover or Focus', 'Supports', 'Interactive disclosures use click/keyboard-activated <details> or dismissible panels rather than hover-only traps that obscure content.'],
    ['2.4.5 Multiple Ways', 'Supports', 'Users can navigate across tools via the top "All tools" menu, hub landing pages (packets.html, packets-stem-suite.html, packets-pilot-kit.html), and footer cross-links.'],
    ['2.4.6 Headings and Labels', 'Supports', 'Clear, descriptive headings and form labels identify every section, table, calculator input, and instructional drill.'],
    ['2.4.7 Focus Visible', 'Supports', 'High-contrast keyboard focus outlines remain clearly visible across Light, Dark, High-Contrast, and Windows Forced-Colors modes.'],
    ['3.1.2 Language of Parts', 'Supports', 'Multilingual passages, Spanish DLI accents, and 7-to-14-language family/home directions declare per-element lang and dir="auto"/"rtl" attributes.'],
    ['3.2.3 Consistent Navigation', 'Supports', 'Shared header branding, "All tools" navigation menu, Display & Focus menu, and footer links appear in consistent relative order across Packets pages.'],
    ['3.2.4 Consistent Identification', 'Supports', 'Repeated actions (Print/PDF, Turn-In QR, Display & Focus, Focus View, VPAT/IT links) use consistent labels and semantics across the suite.'],
    ['3.3.3 Error Suggestion', 'Supports', 'Validation messages and typing/STEM feedback explain how to resolve errors (e.g., key finger cue, valid CSV header format, Caps Lock warning).'],
    ['3.3.4 Error Prevention (Legal, Financial, Data)', 'Supports', 'No legal or financial transactions occur; destructive local actions (reset/clear) require explicit confirmation and progress remains local with JSON backup/restore.'],
    ['4.1.3 Status Messages', 'Supports', 'Polite ARIA live regions (role="status" aria-live="polite") announce verification receipts, exports, filter changes, and typing feedback without stealing keyboard focus.']
  ];

  // WCAG 2.2 Level AA Forward-Readiness Appendix (6 new A/AA criteria)
  var WCAG_22_LEVEL_AA = [
    ['2.4.11 Focus Not Obscured (Minimum)', 'Supports', 'Sticky headers and overlays are paired with scroll clearance so keyboard-focused controls remain visible when tabbing through pages.'],
    ['2.5.7 Dragging Movements', 'Supports', 'No classroom activity, manipulative, STEM lab, or procurement control requires dragging; every interaction has single-pointer and keyboard equivalents.'],
    ['2.5.8 Target Size (Minimum)', 'Supports', 'Primary interactive controls, inputs, buttons, and key/numpad targets exceed the 24x24 CSS px minimum (targeting 42-44px classroom touch ergonomics; 395 controls verified across 7 pages with 0 failures).'],
    ['3.2.6 Consistent Help', 'Supports', 'Privacy proof disclosures, Display & Focus controls, and IT/VPAT help links appear in consistent header/footer positions across pages.'],
    ['3.3.7 Redundant Entry', 'Supports', 'District profile inputs propagate automatically to all generated emails, certificates, scorecards, Board decks, and ZIP binder files without re-typing.'],
    ['3.3.8 Accessible Authentication (Minimum)', 'Supports', 'Zero-login architecture eliminates cognitive function tests, passwords, CAPTCHAs, and student authentication barriers entirely.']
  ];

  // SDPC National Data Privacy Agreement (NDPA v2.2) Exhibit B — Schedule of Data
  var SDPC_SCHEDULE_B = [
    ['Application Technology Meta Data (IP, Device ID, Cookies)', 'No (0)', 'No accounts, 0 cookies, 0 analytics SDKs; strict connect-src \'none\' on VPAT/Pilot/Desk Cards/Projector/STEM Suite/IT/Without-AI, and zero network calls by default on Typing + 10 STEM Labs (downgraded to strict connect-src \'none\' in --offline-only builds).'],
    ['Student Legal Name (First / Middle / Last)', 'No (0)', 'Uses teacher-chosen pseudonymous code names (e.g., BlueFox) kept locally on device or on laminated QR desk cards.'],
    ['Student Email Address / Username / Password', 'No (0)', 'Zero student accounts, zero login forms, zero SSO/Clever/ClassLink sync required.'],
    ['Student State / District / SIS ID Number', 'No (0)', 'Never requested or transmitted; teachers optionally match code names locally in Synergy/Canvas CSV.'],
    ['Date of Birth / Age / Gender / Demographics', 'No (0)', 'Not collected or stored anywhere in AlloFlow Packets.'],
    ['Special Education / IEP / 504 / Disability Flags', 'No (0)', 'Accessibility presets (Lexend, Switch Scan, High Contrast) run purely client-side; SETT AT reports generate locally in teacher browser.'],
    ['Free & Reduced Lunch / Socioeconomic / Foster / Migrant Status', 'No (0)', 'Not collected.'],
    ['Student Contact Info (Home Address, Phone, Parent Email)', 'No (0)', 'Not collected; 13-language Family Privacy Letters (+ Bilingual EN + Home, including Arabic & Farsi RTL) print locally with zero transmission.'],
    ['Attendance, Discipline, Health, or Medical Records', 'No (0)', 'Not collected.'],
    ['Grades, Transcripts, Standardized Test Scores', 'No (0)', 'Practice scores stay in local browser storage or local files; never sent to AlloFlow servers.'],
    ['Student Work Products / Free-Text Essays / Keystroke Telemetry', 'No (0)', 'Remains 100% on the student device until student exports a local JSON/CSV or teacher-locked Sealed QR (ChaCha20-Poly1305).'],
    ['Audio / Voice Recordings / Microphone Data', 'No (0)', 'Standard practice/typing/STEM tools never access the mic; optional read-along voice practice stays in tab memory only.'],
    ['Photos, Videos, Camera Frames, or Biometrics', 'No (0)', 'Zero biometrics; QR scanner processes frames strictly in browser memory with zero upload.'],
    ['Precise Geolocation / Behavioral Ad Profiling / AI Training Data', 'No (0)', 'Zero AI models, zero third-party sub-processors, zero advertising or behavioral tracking.']
  ];

  var STATE_PRIVACY_ADDENDA = {
    federal: {
      label: 'Federal Baseline (FERPA 34 CFR §99.31 & COPPA)',
      citation: 'FERPA (20 U.S.C. §1232g; 34 CFR Part 99) & COPPA (16 CFR Part 312)',
      determination: 'Zero-PII Static Tool / Non-Operator Determination: Because AlloFlow Packets (Mode A Standalone & Air-Gapped Builds) operates with zero vendor servers, zero student accounts, zero cookies, and browser-enforced connect-src \'none\', AlloFlow receives, stores, or processes zero Education Records and does not act as a third-party "School Official" or online data operator. Districts retain 100% exclusive custody on managed devices or self-hosted district infrastructure.'
    },
    'ny-2d': {
      label: 'New York Education Law §2-d (Parents\' Bill of Rights)',
      citation: 'NY Ed Law §2-d & 8 NYCRR Part 121',
      determination: 'NY Ed Law §2-d Non-Third-Party-Contractor Determination: Under Mode A (static self-hosted or offline-only HTML/JS/CSS), AlloFlow does not receive student PII or APPR data, employs 0 subcontractors, stores 0 records in vendor clouds, and requires no data destruction certificate upon contract end because no vendor custody occurs. Optional Mode B/C Google Workspace deployments remain solely inside the district\'s own Google tenant.'
    },
    'ca-sopipa': {
      label: 'California SOPIPA (SB 1177) & AB 1584',
      citation: 'Cal. Bus. & Prof. Code §22584 (SOPIPA) & Cal. Ed. Code §49073.1 (AB 1584)',
      determination: 'California SOPIPA / AB 1584 Alignment: Zero targeted advertising, zero student profiling, zero sale/disclosure of student records, and 100% district ownership/control of locally generated student files. Self-hosting static files eliminates third-party cloud custody entirely.'
    },
    'or-osipa': {
      label: 'Oregon OSIPA (ORS 336.184)',
      citation: 'Oregon Student Information Protection Act (ORS 336.184)',
      determination: 'Oregon OSIPA Alignment: No covered student information is collected, maintained, or transmitted to AlloFlow; zero behavioral advertising, zero third-party trackers, and built-in OSAS / Smarter Balanced (SBAC) constructed-response practice running 100% offline.'
    },
    'il-soppa': {
      label: 'Illinois SOPPA (105 ILCS 85)',
      citation: 'Illinois Student Online Personal Protection Act (105 ILCS 85)',
      determination: 'Illinois SOPPA Alignment: Under Mode A air-gapped or district self-hosted deployment, no operator receives covered information and zero sub-processors exist, qualifying for zero-PII static educational software review and transparent public posting on district SOPPA portals.'
    },
    'tx-scope': {
      label: 'Texas SCOPE Act (HB 18) & TEC Chapter 32',
      citation: 'Texas Securing Children Online through Parental Empowerment Act & TEC §32.151',
      determination: 'Texas SCOPE / TEC Ch. 32 Alignment: Zero student accounts, zero social/algorithmic feeds, zero generative AI, zero commercial advertising, and printable 13-language Caregiver Privacy Letters (+ Bilingual EN + Home) supporting full parental visibility.'
    }
  };

  var AGPL_COUNSEL_FAQ = [
    ['1. Does running AlloFlow on district Chromebooks or a district web server force us to open-source student data or our SIS?', 'No. AGPL-3.0 applies exclusively to the AlloFlow software source code—never to student work, teacher lessons, CSV/JSON results, district configurations, or separate systems like Synergy, Canvas, or Google Classroom.'],
    ['2. What if District IT self-hosts the unmodified static HTML/CSS/JS files on an internal server?', 'Hosting unmodified static files triggers zero obligation to publish any district code. Simply retain the existing license notice and link to the public AlloFlow GitHub repository (already included in the footer).'],
    ['3. When does the AGPL-3.0 network copyleft clause actually apply?', 'Only if your district modifies AlloFlow\'s own source code AND serves that modified software over a network to users—in which case you simply provide those users a link to your modified source files.'],
    ['4. Are there any per-seat fees, auto-renewals, or hidden commercial accessibility tiers?', 'No. AlloFlow Packets is $0/student/year forever under AGPL-3.0, including every SPED/AT feature (Switch Scanning, 1-Hand Dvorak, Lexend/Atkinson, SETT IEP Reports, and all 10 NGSS STEM Labs).'],
    ['5. Can we freeze a verified release snapshot on our district server for multi-year ADA Title II stability?', 'Yes. District IT can build a pinned static folder with dev-tools/build_packets_site.cjs --offline-only, verify its SHA-256 checksums and WCAG gate locally, and host that exact snapshot indefinitely without vendor lock-in.']
  ];

  var VENDOR_MIGRATION_PLAYBOOKS = {
    typing: {
      id: 'typing',
      title: 'Switch from TypingClub / Typing.com / Learning.com in 1 Week',
      savingsTag: 'Typical replacement: $2-$6 / student / yr -> $0',
      steps: [
        ['Day 1 — Zero-Clever Roster Prep (10 min)', 'Drop a raw Clever, Infinite Campus, or Synergy CSV directly into packets-desk-cards.html to auto-generate anonymous codenames locally (zero student names or emails stored or placed in QR codes) and print laminated QR launch cards.'],
        ['Day 2 — Placement, Engagement & Grade-Band Parity', 'Map existing cohorts directly: Grades K-2 -> Picture Words (#autoStart=picture-words); Grades 3-5 -> Home-Row Lesson Path + Curated Passages; Grades 6-8 -> 2-Min Placement Check + OSAS/SBAC State Test Writing; Grades 9-12 CTE -> 10-Key Number Pad & Code Syntax; DLI -> Spanish Accents (#autoStart=es-accents); plus an opt-in, WCAG-safe Rail Runner / Cascade Arcade Mode for ADHD/high-dopamine engagement alongside calm Focus Mode.'],
        ['Day 3 — SPED / OT Accommodation Carryover', 'Pin student IEP accommodations directly inside each student\'s QR desk card (#preset=dyslexia, #preset=low-vision, #preset=screen-reader, #switchScan=1, #wpmGoal=25&accGoal=92)—features incumbent tools lack or paywall.'],
        ['Day 4 — Weekly Gradebook Sync (Zero Accounts)', 'Students click Turn-in QR (scan in packets-qr.html) or Turn in (.json) and teachers drop files into packets-results.html for 1-click Synergy, Canvas, Google Classroom, Schoology, or Infinite Campus CSV upload.'],
        ['Day 5 — Renewal Non-Renewal & Baseline Archive', 'Export legacy vendor end-of-term WPM averages as CSV for historical reference, run Week 1 AlloFlow baseline timed test, and submit 30-day contract non-renewal notice before May/June budget lock.']
      ],
      parityRows: [
        ['WCAG 2.1 AA / ADA Title II Proof', 'Opaque vendor PDFs; frequent keyboard/contrast gaps', '42 live Chromium views (0 violations), 50-criterion VPAT 2.5 + reproducible local audit script'],
        ['Student PII / SDPC DPA Delay', 'Requires Clever/ClassLink rostering + multi-month DPA', 'Zero accounts, zero cookies, Mode A connect-src \'none\', printable SDPC Exhibit B'],
        ['SPED / Motor / Switch AT', 'Limited font/theme toggles; no built-in switch scanning', 'Row-Column Switch Scan, Slow/Bounce Keys, 1-Hand Dvorak, Eyes-Free ChromeVox, SETT A/B IEP Report'],
        ['Offline Chromebook / Air-Gap', 'Cloud-dependent; breaks during Wi-Fi outages', 'Opt-in offline Service Worker + static intranet self-hosting; zero ads or upsells']
      ]
    },
    stem: {
      id: 'stem',
      title: 'Switch from Paid STEM Sims (Gizmos / Paid Desmos Activities / Labster)',
      savingsTag: 'Typical replacement: $4-$12 / student / yr -> $0',
      steps: [
        ['Step 1 — Pick Your 10 Zero-AI NGSS Labs', 'Open packets-stem-suite.html: Graphing Calculator (HSA-REI/HSF-IF), Algebra CAS (HSA-CED), Statistics & Data (HSS-ID/HSS-IC), AP Calculus Riemann Lab (AP Calc AB), Physics Mechanics (HS-PS2-1), Optics & Waves (HS-PS4-1), Magnetism (HS-PS2-5), Chemistry Balancing (HS-PS1-7), Punnett Genetics (HS-LS3-3), DNA & CRISPR (HS-LS1-1/HS-LS3-1).'],
        ['Step 2 — Pin Today\'s Lab Goal via #task= QR', 'Use packets-projector.html (SmartBoard Launch Wall) or packets-desk-cards.html to embed today\'s exact inquiry prompt (#task=Balance+3+combustion+equations) right at the top of the lab.'],
        ['Step 3 — Print 1-Page NGSS CER Worksheets', 'Click Print CER Lab Worksheet inside any lab (or the Hub) for paper/pencil Claim-Evidence-Reasoning capture alongside interactive simulation milestones.'],
        ['Step 4 — Grade Without Student Logins', 'Students click Turn-In QR (st-qr/1) or save .json; drop into packets-results.html to export a single Class STEM CSV with milestones completed and summary evidence.']
      ],
      parityRows: [
        ['Audio-Sonified Graphing & Keyboard Labs', 'Mouse-heavy Flash/Canvas sims often fail keyboard & screen reader checks', 'Keyboard-operable controls, WCAG 2.1 AA contrast/Forced-Colors, sonified graph inspection'],
        ['Zero-AI Assessment Integrity', 'Students can trigger cloud AI helpers or browse ads', 'Hard-disabled AI runtime flags + zero network calls by default (optional Mode B AES-256-GCM #lite-turnin= mailbox downgraded to strict connect-src \'none\' in --offline-only builds)'],
        ['Cost & Device Footprint', 'Per-student annual licensing + heavy cloud logins', '$0 forever (AGPL-3.0), runs offline on 4GB managed Chromebooks']
      ]
    },
    intervention: {
      id: 'intervention',
      title: 'Reading Fluency, Phonics & RTI Add-Ons (Honest Scope Boundaries)',
      savingsTag: 'Supplements or replaces $6-$15 / student / yr practice tools',
      steps: [
        ['Honest Scope Check (Builds Curriculum Trust)', 'If your state mandates a specific nationally normed universal screener (e.g., DIBELS 8, Acadience, aimswebPlus, MAP) for dyslexia legislation reporting, KEEP that screener for state compliance and use AlloFlow Packets to replace costly supplemental practice/fluency/phonics/vocabulary/math-fact seat licenses ($0/yr).'],
        ['Step 1 — Weekly Progress Monitoring & Dynamic Check', 'Use packets-literacy-cbm.html (ORF/Maze/CBM), packets-make.html (Phonics & Word Sounds Dynamic Check), packets-comprehension.html, packets-morphology.html, and packets-math-practice.html—each exports offline single-file HTML packets.'],
        ['Step 2 — Local RTI Norms & Encrypted Study Vault', 'Aggregate local student returns in packets-results.html and packets-rti.html (ChaCha20-Poly1305 passphrase-locked local vault with optional District IT recovery key—zero cloud PII).'],
        ['Step 3 — Cross-Domain IEP / 504 SETT Reports', 'Combine Reading CBM + Math Facts + Typing + STEM results in packets-results.html to print empirical A/B accommodation trial reports for IEP/504 teams.']
      ],
      parityRows: [
        ['Supplemental Practice & Progress Monitoring', 'Paid per-seat reading/math/phonics/AAC portals', 'Included at $0 offline HTML packets with 14-language home directions & local audio'],
        ['State-Mandated Normed Universal Screeners', 'Required by state dyslexia/MTSS statutes', 'Honest boundary: AlloFlow provides local norms & CBM practice; keep state-mandated normed screener where statute requires it']
      ]
    }
  };

  function computeTitle2Deadline(tier, nowDate) {
    var isUnder = tier === 'under50k';
    var deadlineIso = isUnder ? '2028-04-26' : '2027-04-26';
    var deadlineLabel = isUnder ? 'April 26, 2028' : 'April 26, 2027';
    var tierLabel = isUnder ? 'Population < 50,000 (DOJ 28 CFR Part 35 — 3-Year Tier)' : 'Population >= 50,000 (DOJ 28 CFR Part 35 — 2-Year Tier)';
    var now = nowDate instanceof Date ? nowDate : new Date();
    var target = new Date(deadlineIso + 'T00:00:00Z');
    var diffDays = Math.max(0, Math.ceil((target.getTime() - now.getTime()) / 86400000));
    var monthsRemaining = Math.max(0, Math.round((diffDays / 30.4375) * 10) / 10);
    return {
      tier: isUnder ? 'under50k' : '50k+',
      tierLabel: tierLabel,
      deadlineIso: deadlineIso,
      deadlineLabel: deadlineLabel,
      daysRemaining: diffDays,
      monthsRemaining: monthsRemaining,
      milestones: [
        '1. Inventory & Risk Triage: Identify non-compliant per-seat typing, math, STEM, and intervention subscriptions renewing before ' + deadlineLabel + '.',
        '2. 10-Minute IT Security & Self-Host Gate: Verify CSP (connect-src \'none\' in Mode A), generate SDPC Exhibit B, and optionally deploy an air-gapped static snapshot.',
        '3. 15-Minute Manual AT Validation: Run the signed 7-check ChromeVox/NVDA/VoiceOver/Switch QA protocol on managed district Chromebooks and file in your Title II binder.',
        '4. 6-Week Pilot -> Board Resolution: Review empirical Week 1 vs Week 6 KPIs and SETT AT Trial Reports, then pass district-wide adoption before vendor renewal notice deadlines.'
      ]
    };
  }

  function buildChromeOsBookmarksJson(baseUrl, districtName) {
    var cleanBase = String(baseUrl || '').trim();
    if (!/^https?:\/\//i.test(cleanBase)) cleanBase = 'https://packets.yourdistrict.k12.us/';
    if (cleanBase.charAt(cleanBase.length - 1) !== '/') cleanBase += '/';
    var folderName = (String(districtName || '').trim() ? String(districtName).trim().slice(0, 48) + ' — ' : '') + 'AlloFlow Zero-AI Tools';
    var policy = [
      { toplevel_name: folderName },
      { name: 'Accessible Typing Practice (Focus View)', url: cleanBase + 'packets-typing.html#zen=1' },
      { name: '10-Lab NGSS STEM Suite', url: cleanBase + 'packets-stem-suite.html' },
      { name: 'My Progress Backpack', url: cleanBase + 'packets-my-progress.html' },
      {
        name: 'Teacher & SPED Tools',
        children: [
          { name: 'Multi-Tool QR Desk Cards', url: cleanBase + 'packets-desk-cards.html' },
          { name: 'Classroom Projector Launch Wall', url: cleanBase + 'packets-projector.html' },
          { name: 'Add Up Results & SETT AT Reports', url: cleanBase + 'packets-results.html' },
          { name: 'Collect by Sealed QR', url: cleanBase + 'packets-qr.html' },
          { name: 'WCAG 2.1/2.2 VPAT & IT Binder', url: cleanBase + 'packets-vpat.html' }
        ]
      }
    ];
    return JSON.stringify(policy, null, 2);
  }

  function buildFullVpatCsv(opts) {
    opts = opts || {};
    var include22 = opts.includeWcag22 !== false;
    var lines = [['WCAG 2.1 Criterion', 'Level', 'Conformance Status', 'Remarks and Evidence'].map(csvCell).join(',')];
    WCAG_21_LEVEL_A.forEach(function (r) {
      lines.push([r[0], 'Level A', r[1], r[2]].map(csvCell).join(','));
    });
    WCAG_21_LEVEL_AA.forEach(function (r) {
      lines.push([r[0], 'Level AA', r[1], r[2]].map(csvCell).join(','));
    });
    if (include22) {
      WCAG_22_LEVEL_AA.forEach(function (r) {
        lines.push([r[0], 'WCAG 2.2 AA', r[1], r[2]].map(csvCell).join(','));
      });
    }
    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }

  function buildAtQaChecklistHtml(districtName) {
    var district = String(districtName || '').trim().slice(0, 80) || 'Our School District';
    var today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    var rows = [
      ['1. Chromebook ChromeVox (Skip & Landmarks)', 'Open packets-typing.html#preset=screen-reader with ChromeVox on. Press Tab -> confirm "Skip to the main part" announces and jumps to #main; landmarks announce cleanly.'],
      ['2. Eyes-Free Live Typing Drill', 'Start any lesson or benchmark. Confirm next-key spoken guidance, error feedback without focus loss, F2 key repeat, and Escape exit dialog announce clearly.'],
      ['3. NVDA / JAWS / VoiceOver Tables', 'Open packets-vpat.html and packets-results.html. Navigate tables via table shortcuts; verify captions, column headers (scope="col"), and ARIA status announcements.'],
      ['4. Keyboard-Only & Zero Traps', 'Tab through packets-typing.html, packets-desk-cards.html, packets-pilot-kit.html, and packets-stem-suite.html without a mouse. Confirm visible focus outline on every control and clean Shift+Tab return.'],
      ['5. Motor & Row-Column Switch Scanning', 'Open packets-typing.html#switchScan=1. Confirm Step 1 scans rows, pressing Space/Enter locks the row, Step 2 scans keys, and selecting a key types accurately.'],
      ['6. Low-Vision, 320px Reflow & Forced-Colors', 'Test 200% browser zoom, 320px width (zero horizontal overflow), local Lexend/Atkinson fonts, 3-line Reading Ruler, and Windows High Contrast (Forced-Colors) legibility.'],
      ['7. Network, CSP & Privacy Spot-Check', 'Open DevTools Network tab (or click 5-Second Browser IT Self-Check). Confirm 0 external third-party hosts, 0 cookies, zero localStorage writes on read-only pages, and strict connect-src \'none\' CSP.']
    ];
    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; object-src \'none\'; style-src \'unsafe-inline\'; form-action \'none\'; base-uri \'none\'">\n' +
      '<title>15-Minute District ChromeVox &amp; AT Manual QA Checklist — ' + escHtml(district) + '</title>\n' +
      '<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:820px;margin:16px auto;padding:20px;color:#0f172a;background:#fff;line-height:1.45;font-size:.88rem}h1{margin:0 0 4px;font-size:1.35rem;color:#1e3a8a}.sub{margin:0 0 12px;color:#475569}.meta-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:12px}.meta-box{border:1px solid #cbd5e1;border-radius:6px;padding:6px 8px;background:#f8fafc;font-size:.8rem}table{width:100%;border-collapse:collapse;font-size:.82rem;margin:8px 0 14px}th,td{border:1px solid #cbd5e1;padding:6px 8px;text-align:left;vertical-align:top}th{background:#f1f5f9}.chk{white-space:nowrap;font-family:ui-monospace,monospace}.sigs{display:grid;grid-template-columns:repeat(2,1fr);gap:24px;margin-top:24px}.sig{border-top:1.5px solid #475569;padding-top:5px;font-size:.82rem;color:#334155}@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important;scroll-behavior:auto!important}}@media(forced-colors:active){body,.meta-box,table,th,td{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}@media print{body{margin:0;padding:10px}}</style>\n' +
      '</head>\n<body>\n<main>\n' +
      '<h1>15-Minute District Assistive Technology &amp; ChromeVox QA Checklist</h1>\n' +
      '<p class="sub"><strong>District:</strong> ' + escHtml(district) + ' &middot; <strong>Standard:</strong> ADA Title II / WCAG 2.1 &amp; 2.2 Level AA &middot; <strong>Date:</strong> ' + escHtml(today) + '</p>\n' +
      '<div class="meta-grid"><div class="meta-box"><strong>Device / OS:</strong><br>&nbsp;</div><div class="meta-box"><strong>AT Tested (ChromeVox / NVDA / VO / Switch):</strong><br>&nbsp;</div><div class="meta-box"><strong>Browser Version:</strong><br>&nbsp;</div></div>\n' +
      '<table aria-label="15-minute assistive technology verification checklist"><thead><tr><th scope="col">Manual Verification Check</th><th scope="col">15-Minute Test Protocol</th><th scope="col">Result</th><th scope="col">Reviewer Notes</th></tr></thead><tbody>' +
      rows.map(function (r) { return '<tr><td><strong>' + escHtml(r[0]) + '</strong></td><td>' + escHtml(r[1]) + '</td><td class="chk">[ ] Pass<br>[ ] Issue</td><td>&nbsp;</td></tr>'; }).join('') +
      '</tbody></table>\n' +
      '<p>Companion to automated Chromium <code>axe-core 4.12</code> verification (<strong>' + META.liveAudit.views + ' live views, ' + META.liveAudit.liveE2eFlows + ' live E2E flows, ' + META.liveAudit.targetSizeChecks + ' WCAG 2.2 SC 2.5.8 target checks, ' + META.liveAudit.violations + ' violations</strong>; reproduce with <code>' + escHtml(META.liveAudit.auditCommand) + '</code>). File this completed sheet in your district ADA Title II compliance binder.</p>\n' +
      '<div class="sigs"><div class="sig">AT Specialist / Accessibility Reviewer &amp; Date</div><div class="sig">SPED / IT Approver &amp; Date</div></div>\n' +
      '</main>\n</body>\n</html>';
  }

  function buildSdpcExhibitHtml(opts) {
    opts = opts || {};
    var district = String(opts.district || '').trim().slice(0, 80) || 'Our School District';
    var stateKey = Object.prototype.hasOwnProperty.call(STATE_PRIVACY_ADDENDA, opts.stateKey) ? opts.stateKey : 'federal';
    var st = STATE_PRIVACY_ADDENDA[stateKey];
    var audit = opts.audit || null;
    var today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    var proofBanner = audit
      ? ('<div class="box"><strong>Live Browser Verification Receipt (' + escHtml(audit.checkedAt || today) + '):</strong> External third-party hosts: <strong>' + (audit.externalHosts ? audit.externalHosts.length : 0) + '</strong> &middot; Cookies set: <strong>' + (audit.cookieCount || 0) + '</strong> &middot; Strict offline CSP (<code>default-src \'none\'; connect-src \'none\'</code>): <strong>' + (audit.strictCsp ? 'PASS' : 'Check') + '</strong></div>')
      : '';
    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; object-src \'none\'; style-src \'unsafe-inline\'; form-action \'none\'; base-uri \'none\'">\n' +
      '<title>SDPC NDPA v2.2 Exhibit B &amp; AGPL-3.0 Counsel Brief — ' + escHtml(district) + '</title>\n' +
      '<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:860px;margin:16px auto;padding:20px;color:#0f172a;background:#fff;line-height:1.45;font-size:.86rem}h1{margin:0 0 4px;font-size:1.35rem;color:#1e3a8a}h2{margin:16px 0 6px;font-size:1.02rem;border-bottom:1.5px solid #cbd5e1;padding-bottom:3px}.sub{margin:0 0 12px;color:#475569}.box{padding:10px 12px;border:1px solid #cbd5e1;border-radius:8px;background:#f8fafc;margin:10px 0}table{width:100%;border-collapse:collapse;font-size:.8rem;margin:8px 0 12px}th,td{border:1px solid #cbd5e1;padding:5px 7px;text-align:left;vertical-align:top}th{background:#f1f5f9}.sigs{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:22px}.sig{border-top:1.5px solid #475569;padding-top:5px;font-size:.8rem;color:#334155}@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important;scroll-behavior:auto!important}}@media(forced-colors:active){body,.box,table,th,td{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}@media print{body{margin:0;padding:10px}h2{break-after:avoid}}</style>\n' +
      '</head>\n<body>\n<main>\n' +
      '<h1>SDPC NDPA v2.2 Zero-PII Exhibit B, State Privacy Addendum &amp; AGPL-3.0 Counsel Brief</h1>\n' +
      '<p class="sub"><strong>LEA / District:</strong> ' + escHtml(district) + ' &middot; <strong>Product:</strong> AlloFlow Packets (Mode A Zero-AI Standalone / Air-Gap Build, AGPL-3.0, $0/yr) &middot; <strong>Date:</strong> ' + escHtml(today) + '</p>\n' +
      proofBanner +
      '<div class="box"><strong>Selected Legal Framework: ' + escHtml(st.label) + '</strong> (' + escHtml(st.citation) + ')<br>' + escHtml(st.determination) + '</div>\n' +
      '<h2>1. SDPC NDPA v2.2 Exhibit B — Schedule of Data (Mode A Zero-PII Static Deployment)</h2>\n' +
      '<table aria-label="SDPC NDPA Exhibit B schedule of data"><thead><tr><th scope="col">SDPC Data Category</th><th scope="col">Collected / Transmitted?</th><th scope="col">Technical Architecture Verification</th></tr></thead><tbody>' +
      SDPC_SCHEDULE_B.map(function (r) { return '<tr><td><strong>' + escHtml(r[0]) + '</strong></td><td>' + escHtml(r[1]) + '</td><td>' + escHtml(r[2]) + '</td></tr>'; }).join('') +
      '</tbody></table>\n' +
      '<h2>2. Transparent Deployment Mode Boundary (Mode A vs Optional Mode B / C)</h2>\n' +
      '<table aria-label="Deployment mode privacy and network boundary"><thead><tr><th scope="col">Deployment Mode</th><th scope="col">External Network Calls</th><th scope="col">Student PII Custody</th><th scope="col">Setup Tool</th></tr></thead><tbody>' +
      '<tr><td><strong>Mode A — Air-Gapped / Static Only (Recommended)</strong></td><td>0 external hosts (strict <code>connect-src \'none\'</code> on VPAT/Pilot/Desk Cards/Projector/STEM Suite/IT/Without-AI; Typing &amp; 10 STEM Labs make zero network calls by default and downgrade to strict <code>connect-src \'none\'</code> in <code>--offline-only</code>)</td><td>100% local on Chromebook/iPad; QR/JSON turn-in only</td><td><code>packets-district-setup.html</code> (Mode A)</td></tr>' +
      '<tr><td><strong>Mode B — Optional Mailbox Lite (Domain-Locked Apps Script)</strong></td><td>District\'s own <code>script.google.com</code> mailbox only — AES-256-GCM encrypted Mailbox Lite turn-in (<code>oauthScopes: []</code>, active only when a teacher explicitly attaches <code>#lite-turnin=</code>)</td><td>Stays solely inside District Google Workspace tenant</td><td><code>packets-district-setup.html</code> (Mode B)</td></tr>' +
      '<tr><td><strong>Mode C — Optional Internal OAuth Classroom Import</strong></td><td>Teacher-only Google Classroom code-name import via District OAuth ID</td><td>Zero vendor servers; optional teacher-only voice/lookup pages disabled in Mode A</td><td><code>packets-district-setup.html</code> (Mode C)</td></tr>' +
      '</tbody></table>\n' +
      '<p><strong>Typing &amp; 10 Standalone STEM Labs CSP Disclosure:</strong> ' + escHtml(META.typingCspDisclosure) + '</p>\n' +
      '<h2>3. Plain-English AGPL-3.0 District General Counsel FAQ</h2>\n' +
      '<table aria-label="AGPL-3.0 district counsel FAQ"><thead><tr><th scope="col">Legal / Procurement Question</th><th scope="col">Plain-English Answer</th></tr></thead><tbody>' +
      AGPL_COUNSEL_FAQ.map(function (r) { return '<tr><td><strong>' + escHtml(r[0]) + '</strong></td><td>' + escHtml(r[1]) + '</td></tr>'; }).join('') +
      '</tbody></table>\n' +
      '<h2>4. Shared-Cart &amp; Ephemeral Chromebook Hygiene Note</h2>\n' +
      '<p>On 1:1 Chromebooks, practice state persists in browser <code>localStorage</code> per teacher code name. On shared Chromebook carts with <code>ForceEphemeralProfiles</code> enabled, students save progress at the end of a block via <strong>Turn-in QR</strong> (teacher scans in <code>packets-qr.html</code>) or <strong>Backup (.json)</strong>—zero data remains on the shared device after sign-out.</p>\n' +
      '<div class="sigs"><div class="sig">Data Privacy Officer / CTO &amp; Date</div><div class="sig">District Legal Counsel &amp; Date</div><div class="sig">Curriculum / SPED Sponsor &amp; Date</div></div>\n' +
      '</main>\n</body>\n</html>';
  }

  function buildVendorMigrationHtml(districtName) {
    var district = String(districtName || '').trim().slice(0, 80) || 'Our School District';
    var today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    var keys = ['typing', 'stem', 'intervention'];
    var sections = keys.map(function (k) {
      var pb = VENDOR_MIGRATION_PLAYBOOKS[k];
      return '<section class="sec"><h2>' + escHtml(pb.title) + '</h2>' +
        '<p class="tag">' + escHtml(pb.savingsTag) + '</p>' +
        '<ol>' + pb.steps.map(function (s) { return '<li><strong>' + escHtml(s[0]) + ':</strong> ' + escHtml(s[1]) + '</li>'; }).join('') + '</ol>' +
        '<table aria-label="' + escHtml(pb.title) + ' parity comparison"><thead><tr><th scope="col">Evaluation Dimension</th><th scope="col">Typical Per-Seat Incumbent</th><th scope="col">AlloFlow Packets ($0 AGPL-3.0)</th></tr></thead><tbody>' +
        pb.parityRows.map(function (r) { return '<tr><td><strong>' + escHtml(r[0]) + '</strong></td><td>' + escHtml(r[1]) + '</td><td>' + escHtml(r[2]) + '</td></tr>'; }).join('') +
        '</tbody></table></section>';
    }).join('\n');
    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; object-src \'none\'; style-src \'unsafe-inline\'; form-action \'none\'; base-uri \'none\'">\n' +
      '<title>Switch in 1 Week: Vendor Migration Playbook — ' + escHtml(district) + '</title>\n' +
      '<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:860px;margin:16px auto;padding:20px;color:#0f172a;background:#fff;line-height:1.45;font-size:.86rem}h1{margin:0 0 4px;font-size:1.38rem;color:#1e3a8a}.sub{margin:0 0 12px;color:#475569}.sec{border:1px solid #cbd5e1;border-radius:10px;padding:12px 14px;margin:12px 0;break-inside:avoid}.sec h2{margin:0 0 4px;font-size:1.05rem;color:#1e3a8a}.tag{margin:0 0 8px;font-weight:700;color:#166534;font-size:.84rem}ol{margin:6px 0 10px;padding-left:20px}li{margin:4px 0}table{width:100%;border-collapse:collapse;font-size:.8rem;margin-top:8px}th,td{border:1px solid #cbd5e1;padding:5px 7px;text-align:left;vertical-align:top}th{background:#f1f5f9}@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important;scroll-behavior:auto!important}}@media(forced-colors:active){body,.sec,table,th,td{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}@media print{body{margin:0;padding:10px}}</style>\n' +
      '</head>\n<body>\n<main>\n' +
      '<h1>Switch in 1 Week: K-12 Vendor Migration &amp; Standards Playbook</h1>\n' +
      '<p class="sub"><strong>Prepared for:</strong> ' + escHtml(district) + ' &middot; <strong>Date:</strong> ' + escHtml(today) + ' &middot; Zero Clever/ClassLink Sync &middot; 1-Click Synergy/Canvas/Classroom CSV</p>\n' +
      sections +
      '</main>\n</body>\n</html>';
  }

  function buildBoardDeckHtml(opts) {
    opts = opts || {};
    var district = String(opts.district || '').trim().slice(0, 80) || 'Our School District';
    var students = Number(opts.students) || 45000;
    var grossAnnual = Number(opts.annual) || 360000;
    var implCost = Math.max(0, Number(opts.implCost) || 0);
    var netYear1 = Math.max(0, grossAnnual - implCost);
    var net3Yr = Math.max(0, grossAnnual * 3 - implCost);
    var staffLabel = String(opts.staffLabel || '~4 full-time paraeducators / specialists');
    var tierInfo = computeTitle2Deadline(opts.tier || (students < 50000 ? 'under50k' : '50k+'));
    var kpi = opts.kpi || {};
    var verdict = String(kpi.verdict || 'Ready for 6-Week Pilot Launch');
    var today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; object-src \'none\'; style-src \'unsafe-inline\'; form-action \'none\'; base-uri \'none\'">\n' +
      '<title>School Board 5-Slide Executive Deck — ' + escHtml(district) + '</title>\n' +
      '<style>' +
      '@page{size:landscape;margin:0.4in}' +
      'body{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;margin:0;padding:20px;background:#e2e8f0;color:#0f172a;line-height:1.45}' +
      '.slide{max-width:960px;min-height:540px;margin:0 auto 24px;padding:34px 42px;background:#fff;border:2px solid #cbd5e1;border-radius:14px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;break-after:page;page-break-after:always}' +
      '.slide:last-child{break-after:auto;page-break-after:auto}' +
      '.kicker{font-size:.78rem;font-weight:800;text-transform:uppercase;letter-spacing:.08em;color:#1d4ed8;margin:0 0 8px}' +
      'h1{margin:0 0 12px;font-size:2rem;color:#0f172a;line-height:1.18}' +
      'h2{margin:0 0 12px;font-size:1.55rem;color:#1e3a8a;border-bottom:2px solid #dbeafe;padding-bottom:6px}' +
      '.grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin:14px 0}' +
      '.grid2{display:grid;grid-template-columns:repeat(2,1fr);gap:16px;margin:14px 0}' +
      '.card{border:1.5px solid #cbd5e1;border-radius:10px;padding:14px 16px;background:#f8fafc}' +
      '.card strong{display:block;font-size:.78rem;text-transform:uppercase;color:#475569;margin-bottom:4px}' +
      '.big{font-size:1.55rem;font-weight:800;color:#1e3a8a}' +
      'ul{margin:8px 0;padding-left:22px}li{margin:6px 0;font-size:.98rem}' +
      '.motion{border-left:5px solid #1d4ed8;background:#eff6ff;padding:14px 18px;border-radius:8px;font-size:.96rem;margin:12px 0}' +
      '.sfoot{display:flex;justify-content:space-between;font-size:.78rem;color:#475569;border-top:1px solid #e2e8f0;padding-top:8px;margin-top:14px}' +
      '@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important;scroll-behavior:auto!important}}' +
      '@media(forced-colors:active){body,.slide,.card,.motion{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}' +
      '@media print{body{background:#fff;padding:0}.slide{margin:0;border:none;border-radius:0;min-height:92vh;max-width:none;padding:24px 32px}}' +
      '</style>\n</head>\n<body>\n<main>\n' +
      // Slide 1
      '<section class="slide"><div><p class="kicker">School Board Briefing &middot; ' + escHtml(today) + '</p>' +
      '<h1>ADA Title II Compliance &amp; Zero-PII EdTech Consolidation</h1>' +
      '<p><strong>' + escHtml(district) + '</strong> (' + students.toLocaleString('en-US') + ' students) &middot; Replacing Per-Seat Typing, Intervention &amp; STEM Licenses with Open-Source AlloFlow Packets ($0/yr)</p>' +
      '<div class="grid3">' +
      '<div class="card"><strong>Federal ADA Deadline</strong><span class="big">' + escHtml(tierInfo.deadlineLabel) + '</span><span>' + escHtml(tierInfo.monthsRemaining + ' months remaining') + '</span></div>' +
      '<div class="card"><strong>3-Year Net Budget Relief</strong><span class="big">' + escHtml(formatUsd(net3Yr)) + '</span><span>' + escHtml(staffLabel) + '</span></div>' +
      '<div class="card"><strong>Student PII &amp; AI Risk</strong><span class="big">0 Accounts / 0 AI</span><span>Browser-enforced offline CSP</span></div>' +
      '</div></div><div class="sfoot"><span>' + escHtml(district) + ' &middot; AlloFlow Packets (AGPL-3.0)</span><span>Slide 1 of 5</span></div></section>\n' +
      // Slide 2
      '<section class="slide"><div><p class="kicker">Slide 2 &middot; Compliance &amp; Privacy</p>' +
      '<h2>Why Now: Federal ADA Title II Mandate + Zero-DPA Privacy Architecture</h2>' +
      '<div class="grid2">' +
      '<div class="card"><strong>DOJ 28 CFR Part 35 (ADA Title II)</strong><ul>' +
      '<li>Mandates WCAG 2.1 Level AA across district web &amp; instructional EdTech by <strong>' + escHtml(tierInfo.deadlineLabel) + '</strong>.</li>' +
      '<li>AlloFlow Packets ships a full 50-criterion VPAT 2.5Rev WCAG + WCAG 2.2 AA readiness table verified across <strong>42 live Chromium views, 17 live E2E flows &amp; 395 SC 2.5.8 target checks (0 violations, 0 page errors)</strong>.</li>' +
      '<li>Built-in SPED/AT: Row-Column Switch Scanning, Slow/Bounce Keys, 1-Hand Dvorak, Eyes-Free ChromeVox, Lexend/Atkinson local fonts, SETT A/B IEP Reports.</li></ul></div>' +
      '<div class="card"><strong>Zero-PII / SDPC NDPA Exhibit B</strong><ul>' +
      '<li>Zero student accounts, zero cookies, zero third-party sub-processors, zero generative AI.</li>' +
      '<li>Zero network calls by default across Typing &amp; 10 STEM Labs; optional Mode B AES-256-GCM Mailbox Lite (<code>oauthScopes: []</code>, <code>#lite-turnin=</code>) downgrades to strict <code>connect-src \'none\'</code> in <code>--offline-only</code> builds.</li>' +
      '<li>Self-hostable on district servers at $0/yr under AGPL-3.0 with zero copyleft impact on student records or SIS.</li></ul></div>' +
      '</div></div><div class="sfoot"><span>' + escHtml(district) + ' &middot; Compliance &amp; Privacy</span><span>Slide 2 of 5</span></div></section>\n' +
      // Slide 3
      '<section class="slide"><div><p class="kicker">Slide 3 &middot; Financial Impact</p>' +
      '<h2>Honest 3-Year Net TCO &amp; Staffing Reinvestment</h2>' +
      '<div class="grid3">' +
      '<div class="card"><strong>Annual License Relief</strong><span class="big">' + escHtml(formatUsd(grossAnnual)) + ' / yr</span><span>Typing, Reading/CBM, Math, STEM, AAC/SEL</span></div>' +
      '<div class="card"><strong>One-Time Local Setup</strong><span class="big">' + escHtml(formatUsd(implCost)) + '</span><span>IT hosting, laminated QR cards &amp; PD</span></div>' +
      '<div class="card"><strong>Year-1 Net Savings</strong><span class="big">' + escHtml(formatUsd(netYear1)) + '</span><span>3-Year Net: ' + escHtml(formatUsd(net3Yr)) + '</span></div>' +
      '</div>' +
      '<ul><li><strong>Zero renewal escalator:</strong> $0/student/year permanently with no per-seat caps or paid accessibility tiers.</li>' +
      '<li><strong>Zero Clever/ClassLink rostering overhead:</strong> Laminated QR desk cards + 1-click Synergy/Canvas/Classroom CSV gradebook export.</li>' +
      '<li><strong>Local staffing reinvestment:</strong> Reclaims equivalent of <strong>' + escHtml(staffLabel) + '</strong> directly for classroom instruction and SPED support.</li></ul>' +
      '</div><div class="sfoot"><span>' + escHtml(district) + ' &middot; Net TCO Model</span><span>Slide 3 of 5</span></div></section>\n' +
      // Slide 4
      '<section class="slide"><div><p class="kicker">Slide 4 &middot; Evidence &amp; Accountability</p>' +
      '<h2>6-Week Controlled Pilot KPI Gate &amp; SPED Evidence</h2>' +
      '<div class="grid2">' +
      '<div class="card"><strong>Pilot Scope &amp; Measured Gate</strong><ul>' +
      '<li><strong>Pilot Cohort:</strong> ' + escHtml(String(kpi.schools || 3)) + ' schools &middot; ' + escHtml(String(kpi.classrooms || 12)) + ' classrooms &middot; ' + escHtml(String(kpi.spedCaseloads || 2)) + ' SPED/OT caseloads</li>' +
      '<li><strong>WPM / Accuracy Delta:</strong> ' + escHtml(kpi.wpmSummary || 'Baseline -> Week 6 target (+4 WPM or >= 92% accuracy)') + '</li>' +
      '<li><strong>Launch Friction / IT Tickets:</strong> ' + escHtml(kpi.opsSummary || '< 2 min QR launch; 0 privacy/DPA incidents') + '</li>' +
      '<li><strong>Current Gate Status:</strong> ' + escHtml(verdict) + '</li></ul></div>' +
      '<div class="card"><strong>Instructional Coverage (K-12)</strong><ul>' +
      '<li><strong>K-12 Keyboarding &amp; CTE:</strong> K-2 Picture Words, 3-8 Path, OSAS/SBAC State Test Writing, 10-Key, Code, Spanish DLI Accents, plus opt-in WCAG-safe Rail Runner / Cascade Arcade Mode (ADHD engagement) alongside calm Focus Mode.</li>' +
      '<li><strong>Zero-PII Roster &amp; 10 NGSS STEM Labs:</strong> Drop raw Clever/Infinite Campus/Synergy CSVs into Desk Cards for local anonymous codenames (zero names/emails stored or in QR codes); Graphing, Algebra, Stats, Calculus, Physics, Optics, Magnetism, Chemistry, Genetics, DNA.</li>' +
      '<li><strong>13-Language Family Privacy Letters (+ Bilingual EN + Home):</strong> English, Spanish, French, Chinese, Vietnamese, Arabic (RTL), Russian, Portuguese, Korean, Tagalog, Ukrainian, Somali, and Farsi (RTL).</li></ul></div>' +
      '</div></div><div class="sfoot"><span>' + escHtml(district) + ' &middot; Pilot KPI Evidence</span><span>Slide 4 of 5</span></div></section>\n' +
      // Slide 5
      '<section class="slide"><div><p class="kicker">Slide 5 &middot; Recommended Board Action</p>' +
      '<h2>Consent-Agenda Motion &amp; 6-Week Implementation Timeline</h2>' +
      '<div class="motion"><strong>Sample Board Resolution / Consent-Agenda Motion:</strong><br>' +
      '"Move that the Board of Education of ' + escHtml(district) + ' authorize a zero-cost ($0 license fee), zero-PII 6-week instructional pilot of AlloFlow Packets across designated K-12 and Special Education classrooms, subject to IT verification of Mode A static/offline CSP controls and a Week 6 KPI report-back prior to upcoming annual EdTech subscription renewals."</div>' +
      '<ul><li><strong>Week 1:</strong> 10-minute IT verification, ChromeOS ManagedBookmarks push, and 15-minute ChromeVox/AT QA sign-off.</li>' +
      '<li><strong>Weeks 2-5:</strong> Classroom rollout with laminated QR desk cards (zero PD budget; 1-page Substitute Quick-Start).</li>' +
      '<li><strong>Week 6:</strong> Present empirical WPM/accuracy gains, SETT IEP AT Trial Reports, and renewal cancellation savings to the Board.</li></ul>' +
      '</div><div class="sfoot"><span>' + escHtml(district) + ' &middot; Recommended Motion</span><span>Slide 5 of 5</span></div></section>\n' +
      '</main>\n</body>\n</html>';
  }

  function renderCriteriaTbody(tbody, criteria) {
    if (!tbody || !Array.isArray(criteria) || typeof document === 'undefined') return;
    while (tbody.firstChild) tbody.removeChild(tbody.firstChild);
    criteria.forEach(function (row) {
      var tr = document.createElement('tr');
      var td0 = document.createElement('td');
      var strong = document.createElement('strong');
      strong.textContent = row[0];
      td0.appendChild(strong);

      var td1 = document.createElement('td');
      var badge = document.createElement('span');
      var status = String(row[1] || 'Supports');
      badge.className = 'vpat-badge ' + (/not applicable/i.test(status) ? 'vpat-badge-na' : (/partial/i.test(status) ? 'vpat-badge-partial' : 'vpat-badge-supports'));
      badge.textContent = status;
      td1.appendChild(badge);

      var td2 = document.createElement('td');
      td2.textContent = row[2];

      tr.append(td0, td1, td2);
      tbody.appendChild(tr);
    });
  }

  root.AlloPacketsVpatData = {
    META: META,
    AUDIT_METRICS: META.liveAudit,
    WCAG_21_LEVEL_A: WCAG_21_LEVEL_A,
    WCAG_21_LEVEL_AA: WCAG_21_LEVEL_AA,
    WCAG_22_LEVEL_AA: WCAG_22_LEVEL_AA,
    SDPC_SCHEDULE_B: SDPC_SCHEDULE_B,
    STATE_PRIVACY_ADDENDA: STATE_PRIVACY_ADDENDA,
    AGPL_COUNSEL_FAQ: AGPL_COUNSEL_FAQ,
    VENDOR_MIGRATION_PLAYBOOKS: VENDOR_MIGRATION_PLAYBOOKS,
    computeTitle2Deadline: computeTitle2Deadline,
    buildChromeOsBookmarksJson: buildChromeOsBookmarksJson,
    buildFullVpatCsv: buildFullVpatCsv,
    buildAtQaChecklistHtml: buildAtQaChecklistHtml,
    buildSdpcExhibitHtml: buildSdpcExhibitHtml,
    buildVendorMigrationHtml: buildVendorMigrationHtml,
    buildBoardDeckHtml: buildBoardDeckHtml,
    renderCriteriaTbody: renderCriteriaTbody
  };
})(typeof window !== 'undefined' ? window : globalThis);
