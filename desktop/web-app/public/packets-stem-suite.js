// Interactive directory & 1-click daily lab goal QR generator for packets-stem-suite.html.
// Strict CSP-safe: pure DOM construction, zero innerHTML, zero external requests.
(function () {
  'use strict';

  var LABS = [
    {
      id: 'graphCalc',
      file: 'packets-graphcalc.html',
      title: 'Accessible Graphing Calculator',
      subject: 'math',
      subjectLabel: 'Mathematics',
      standards: 'CCSS HSF-IF · Audio Graph',
      cerCols: ['Function / Equation', 'x- & y-Intercepts', 'Key Feature / Intersection'],
      sampleGoal: 'Plot y = 2x + 1 and y = x^2 - 3 and find their intersection points',
      presets: [
        { value: '', label: 'Default workspace' },
        { value: 'expr:2*x+1;x^2-3', label: 'Linear vs. Quadratic (2x+1 & x²−3)' },
        { value: 'expr:sin(x);cos(x)', label: 'Trig Waves (sin x & cos x)' },
        { value: 'expr:2^x;x^2', label: 'Exponential vs. Quadratic (2^x & x²)' }
      ],
      desc: 'Plot multiple functions, trace coordinates with keyboard + audio sonification, inspect tables, and test sliders offline.'
    },
    {
      id: 'algebraCAS',
      file: 'packets-algebra.html',
      title: 'Algebra & Equation Lab',
      subject: 'math',
      subjectLabel: 'Mathematics',
      standards: 'CCSS HSA-REI · Balance Scale',
      cerCols: ['Original Equation', 'Step-by-Step Operations', 'Verified Solution'],
      sampleGoal: 'Solve 3 two-step linear equations using the balance scale model',
      presets: [
        { value: '', label: 'Default workspace' },
        { value: 'mode:scale', label: 'Visual Balance Scale' },
        { value: 'mode:solve', label: 'Step-by-Step Symbolic Solver' },
        { value: 'mode:factor', label: 'Factoring & Quadratics' },
        { value: 'mode:practice', label: 'Streak Practice' }
      ],
      desc: 'Step-by-step symbolic equation solving, visual balance-scale manipulation, factoring, and streak practice.'
    },
    {
      id: 'statsLab',
      file: 'packets-stats.html',
      title: 'Statistics & Data Lab',
      subject: 'math',
      subjectLabel: 'Mathematics',
      standards: 'CCSS HSS-ID · AP Statistics',
      cerCols: ['Dataset / Variables', 'Test & Statistic (mean, r, t, p)', 'What the Distribution Shows'],
      sampleGoal: 'Run a linear regression and interpret r, r^2, and residuals for a dataset',
      presets: [
        { value: '', label: 'Default workspace' },
        { value: 'mode:data', label: 'Datasets & Descriptive Plots' },
        { value: 'mode:ttest_independent', label: 'Compare Means (Independent t-test)' },
        { value: 'mode:pearson', label: 'Correlation & Linear Regression' },
        { value: 'mode:wizard', label: 'Statistical Test Decision Wizard' }
      ],
      desc: 'Descriptive statistics, histograms, box plots, t-tests, ANOVA, correlation, linear regression, and APA-style summaries.'
    },
    {
      id: 'calculus',
      file: 'packets-calculus.html',
      title: 'Calculus, Derivatives & Riemann Sums Lab',
      subject: 'math',
      subjectLabel: 'Mathematics',
      standards: 'AP Calculus AB/BC · FTC',
      cerCols: ['Function & Interval [a, b]', 'Method & n Rectangles', 'Approx. Area vs. Exact'],
      sampleGoal: 'Compare Left, Right, Midpoint, and Trapezoid Riemann sums as n increases to 32',
      presets: [
        { value: '', label: 'Default workspace' },
        { value: 'mode:integral', label: 'Riemann Sums & Definite Integrals' },
        { value: 'mode:derivative', label: 'Tangent Slopes & Derivatives' },
        { value: 'expr:sin(x)', label: 'Typed Function: f(x) = sin(x)' }
      ],
      desc: 'Interactive definite integral approximations, tangent slope explorers, and guided calculus discovery missions.'
    },
    {
      id: 'physics',
      file: 'packets-physics.html',
      title: 'Physics Mechanics & Projectile Lab',
      subject: 'physics',
      subjectLabel: 'Physics',
      standards: 'NGSS HS-PS2-1 · Kinematics',
      cerCols: ['Launch Angle / Speed', 'Range / Peak Height', 'Effect of Gravity or Drag'],
      sampleGoal: 'Compare 30 deg, 45 deg, and 60 deg launch angles and hit 3 target crates',
      presets: [
        { value: '', label: 'Default workspace' },
        { value: 'mode:missions', label: 'Projectile Missions & Targets' },
        { value: 'mode:analyze', label: 'Kinematics Analysis & Comparison' },
        { value: 'mode:notebook', label: 'Lab Evidence Notebook' },
        { value: 'mode:learn', label: "Newton's Laws & Concept Checks" }
      ],
      desc: 'Launch projectiles with gravity & air resistance, explore 1D collisions, kinematics readouts, and Newton myth checks.'
    },
    {
      id: 'opticsLab',
      file: 'packets-optics.html',
      title: 'Optics & Wave Physics Lab',
      subject: 'physics',
      subjectLabel: 'Physics',
      standards: 'NGSS HS-PS4-1 · Waves & Light',
      cerCols: ['Optical Setup (Lens / Mirror / Slit)', 'Angle / Focal Distance', 'Image or Pattern Observed'],
      sampleGoal: 'Find the focal point of a converging lens and trigger total internal reflection',
      presets: [
        { value: '', label: 'Optics Home Hub' },
        { value: 'mode:lenses', label: 'Converging & Diverging Lenses' },
        { value: 'mode:refraction', label: "Snell's Law & Total Internal Reflection" },
        { value: 'mode:interference', label: "Young's Double-Slit Interference" },
        { value: 'mode:diffraction', label: 'Single-Slit Diffraction & Gratings' },
        { value: 'mode:polarization', label: 'Polarizers & Malus Law' }
      ],
      desc: 'Interactive ray tracing for lenses and mirrors, Snell law refraction, double-slit interference, diffraction, and polarizers.'
    },
    {
      id: 'magnetism',
      file: 'packets-magnetism.html',
      title: 'Magnetism & Electromagnetism Lab',
      subject: 'physics',
      subjectLabel: 'Physics',
      standards: 'NGSS HS-PS2-5 · Induction',
      cerCols: ['Setup (Compass / Coils / Motor)', 'Variable Changed', 'Field / Strength Observation'],
      sampleGoal: 'Trace magnetic field lines with a compass and build a 40-coil electromagnet',
      presets: [
        { value: '', label: 'Field Explorer (Compass)' },
        { value: 'mode:electro', label: 'Electromagnet Coils' },
        { value: 'mode:motor', label: 'DC Motor & Lorentz Force' },
        { value: 'mode:induce', label: 'Faraday Generator Induction' },
        { value: 'mode:materials', label: 'Magnetic Materials & Domains' },
        { value: 'mode:earth', label: "Earth's Magnetic Shield" }
      ],
      desc: 'Compass field mapping, electromagnet coil testing, DC motor spin, Faraday generator induction, and Earth magnetosphere.'
    },
    {
      id: 'chemBalance',
      file: 'packets-chemistry.html',
      title: 'Chemistry & Equation Balancing Lab',
      subject: 'chemistry',
      subjectLabel: 'Chemistry',
      standards: 'NGSS HS-PS1-7 · Stoichiometry',
      cerCols: ['Unbalanced Reaction', 'Balanced Coefficients', 'Atom Count Check (L = R)'],
      sampleGoal: 'Balance 3 combustion or synthesis equations and check atom counts on both sides',
      presets: [
        { value: '', label: 'Equation Balancer' },
        { value: 'mode:balance', label: 'Conservation of Mass Balancer' },
        { value: 'mode:reactions', label: 'Reaction Types & Classification' },
        { value: 'mode:stoich', label: 'Stoichiometry & Mole Ratios' },
        { value: 'mode:molecular', label: 'Molecular Models' }
      ],
      desc: 'Conservation of mass equation balancing, reaction types, atom counters, molecular models, and mastery quizzes.'
    },
    {
      id: 'punnett',
      file: 'packets-genetics.html',
      title: 'Genetics & Punnett Square Lab',
      subject: 'biology',
      subjectLabel: 'Biology',
      standards: 'NGSS HS-LS3-3 · Heredity',
      cerCols: ['Parent Genotypes (P1 × P2)', 'Offspring Genotype Ratio', 'Phenotype Ratio Observed'],
      sampleGoal: 'Run 3 heterozygous crosses (Bb x Bb) and compare genotype vs. phenotype ratios',
      presets: [
        { value: '', label: 'Punnett Cross Workbench' },
        { value: 'mode:cross', label: 'Monohybrid & Dihybrid Crosses' },
        { value: 'mode:pedigree', label: 'Pedigree Inheritance Explorer' },
        { value: 'mode:population', label: 'Population Allele Frequencies' },
        { value: 'mode:traits', label: 'Human Traits Explorer' }
      ],
      desc: 'Monohybrid and dihybrid Punnett squares, dominant/recessive inheritance, pedigrees, and population allele ratios.'
    },
    {
      id: 'dnaLab',
      file: 'packets-dna.html',
      title: 'DNA Transcription, Translation & CRISPR Lab',
      subject: 'biology',
      subjectLabel: 'Biology',
      standards: 'NGSS HS-LS1-1 · HS-LS3-2',
      cerCols: ['DNA Template Sequence', 'Transcribed mRNA & Amino Acids', 'Effect of Mutation / Edit'],
      sampleGoal: 'Transcribe DNA to mRNA, translate the amino acid chain, and test a frameshift mutation',
      presets: [
        { value: '', label: 'DNA Builder & Helix' },
        { value: 'mode:transcribe', label: 'Transcription (DNA → mRNA)' },
        { value: 'mode:translate', label: 'Translation (Codons → Protein)' },
        { value: 'mode:mutate', label: 'Point & Frameshift Mutations' },
        { value: 'mode:crispr', label: 'CRISPR-Cas9 Gene Editing' }
      ],
      desc: 'DNA base-pairing, mRNA transcription, codon table protein translation, point/frameshift mutations, and CRISPR editing.'
    }
  ];

  var gridEl = document.getElementById('suite-grid');
  var filterStatusEl = document.getElementById('suite-filter-status');
  var labSelectEl = document.getElementById('suite-lab-select');
  var studentEl = document.getElementById('suite-student');
  var gradeEl = document.getElementById('suite-grade');
  var modeEl = document.getElementById('suite-mode');
  var presetEl = document.getElementById('suite-preset');
  var taskEl = document.getElementById('suite-task');
  var zenEl = document.getElementById('suite-zen');
  var urlEl = document.getElementById('suite-url');
  var copyBtn = document.getElementById('suite-copy-btn');
  var qrBtn = document.getElementById('suite-qr-btn');
  var openBtn = document.getElementById('suite-open-btn');
  var statusEl = document.getElementById('suite-action-status');
  var qrBox = document.getElementById('suite-qr-box');
  var qrHost = document.getElementById('suite-qr-host');

  var currentSubject = 'all';
  var qrVisible = false;
  var lastAutoGoal = '';
  var _qrCryptoPromise = null;

  function ensureQrCrypto() {
    if (window.AlloPacketQrCrypto && typeof window.AlloPacketQrCrypto.qrPngDataUrl === 'function') {
      return Promise.resolve(window.AlloPacketQrCrypto);
    }
    if (_qrCryptoPromise) return _qrCryptoPromise;
    _qrCryptoPromise = new Promise(function (resolve) {
      var finish = function () {
        var api = window.AlloPacketQrCrypto && typeof window.AlloPacketQrCrypto.qrPngDataUrl === 'function' ? window.AlloPacketQrCrypto : null;
        if (!api) _qrCryptoPromise = null;
        resolve(api);
      };
      if (typeof document === 'undefined') {
        finish();
        return;
      }
      var existing = document.querySelector('script[data-suite-qr-crypto="1"]');
      if (existing) {
        existing.addEventListener('load', finish, { once: true });
        existing.addEventListener('error', finish, { once: true });
        return;
      }
      var s = document.createElement('script');
      s.src = 'packets_qr_crypto.js';
      s.async = true;
      s.setAttribute('data-suite-qr-crypto', '1');
      s.onload = finish;
      s.onerror = finish;
      (document.head || document.documentElement).appendChild(s);
    });
    return _qrCryptoPromise;
  }

  function cleanCode(raw) {
    return String(raw || '').replace(/[^\w .-]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 48);
  }

  function baseDir() {
    if (window.location && /^https?:/.test(window.location.protocol)) {
      return window.location.origin + window.location.pathname.replace(/[^/]*$/, '');
    }
    return '';
  }

  function getSelectedLab() {
    var id = labSelectEl ? labSelectEl.value : LABS[0].id;
    for (var i = 0; i < LABS.length; i++) {
      if (LABS[i].id === id) return LABS[i];
    }
    return LABS[0];
  }

  function populateModeOptions(lab) {
    if (!modeEl || !lab) return;
    while (modeEl.firstChild) modeEl.removeChild(modeEl.firstChild);
    var list = Array.isArray(lab.presets) && lab.presets.length ? lab.presets : [{ value: '', label: 'Default lab start' }];
    list.forEach(function (item) {
      var opt = document.createElement('option');
      opt.value = item.value;
      opt.textContent = item.label;
      modeEl.appendChild(opt);
    });
  }

  function buildHashParts(includeStudent) {
    var parts = [];
    var stu = cleanCode(studentEl && studentEl.value);
    var grade = String((gradeEl && gradeEl.value) || '').trim();
    var preset = String((presetEl && presetEl.value) || '').trim();
    var modeSpec = String((modeEl && modeEl.value) || '').trim();
    var task = String((taskEl && taskEl.value) || '').replace(/\s+/g, ' ').trim().slice(0, 240);
    if (includeStudent && stu) parts.push('student=' + encodeURIComponent(stu));
    if (zenEl && zenEl.checked) parts.push('zen=1');
    if (preset === 'dyslexia' || preset === 'low-vision') parts.push('preset=' + encodeURIComponent(preset));
    if (grade === '9-12' || grade === 'AP') parts.push('grade=' + encodeURIComponent(grade));
    if (modeSpec.indexOf('mode:') === 0) parts.push('mode=' + encodeURIComponent(modeSpec.slice(5)));
    else if (modeSpec.indexOf('expr:') === 0) parts.push('expr=' + encodeURIComponent(modeSpec.slice(5)));
    if (task.length >= 5) parts.push('task=' + encodeURIComponent(task));
    return parts;
  }

  function buildLabUrl(labOverride) {
    var lab = labOverride || getSelectedLab();
    var parts = buildHashParts(true);
    return baseDir() + lab.file + (parts.length ? ('#' + parts.join('&')) : '');
  }

  function renderQr(url) {
    if (!qrHost) return;
    while (qrHost.firstChild) qrHost.removeChild(qrHost.firstChild);
    if (!qrVisible) return;
    qrHost.textContent = 'Preparing QR…';
    var urlSnapshot = url;
    ensureQrCrypto().then(function (api) {
      if (!qrVisible || !qrHost || (urlEl && urlEl.value && urlEl.value !== urlSnapshot)) return;
      while (qrHost.firstChild) qrHost.removeChild(qrHost.firstChild);
      if (!api || typeof api.qrPngDataUrl !== 'function') {
        qrHost.textContent = 'QR encoder unavailable.';
        return;
      }
      try {
        var res = api.qrPngDataUrl(urlSnapshot, 5);
        var src = typeof res === 'string' ? res : ((res && res.url) || '');
        if (!src) throw new Error('QR unavailable');
        var img = document.createElement('img');
        img.src = src;
        img.alt = 'Scannable QR code for ' + getSelectedLab().title;
        qrHost.appendChild(img);
      } catch (_) {
        qrHost.textContent = 'Link is too long for one QR code — shorten the daily lab goal text.';
      }
    });
  }

  function syncBuilder() {
    var lab = getSelectedLab();
    var url = buildLabUrl(lab);
    if (urlEl) urlEl.value = url;
    if (openBtn) openBtn.setAttribute('href', url);
    var projBtn = document.getElementById('suite-project-btn');
    if (projBtn) {
      var goalText = String((taskEl && taskEl.value) || '').replace(/\s+/g, ' ').trim().slice(0, 160);
      var stationParts = buildHashParts(false);
      var stationHref = lab.file + (stationParts.length ? ('#' + stationParts.join('&')) : '#zen=1');
      var pParts = ['station=' + encodeURIComponent(stationHref), 'title=' + encodeURIComponent('STEM Lab — ' + lab.title)];
      if (goalText.length >= 5) pParts.push('goal=' + encodeURIComponent(goalText));
      projBtn.setAttribute('href', 'packets-projector.html#' + pParts.join('&'));
    }
    if (qrVisible) renderQr(url);
  }

  function renderCards() {
    if (!gridEl) return;
    while (gridEl.firstChild) gridEl.removeChild(gridEl.firstChild);
    var shown = LABS.filter(function (lab) {
      return currentSubject === 'all' || lab.subject === currentSubject;
    });
    shown.forEach(function (lab) {
      var card = document.createElement('article');
      card.className = 'suite-card';
      card.setAttribute('data-lab-id', lab.id);

      var badges = document.createElement('div');
      badges.className = 'suite-card-badges';
      var b1 = document.createElement('span');
      b1.className = 'suite-badge';
      b1.textContent = lab.subjectLabel;
      var b2 = document.createElement('span');
      b2.className = 'suite-badge';
      b2.textContent = lab.standards;
      badges.append(b1, b2);

      var h3 = document.createElement('h3');
      h3.textContent = lab.title;

      var p = document.createElement('p');
      p.textContent = lab.desc;

      var acts = document.createElement('div');
      acts.className = 'suite-card-actions';
      var openA = document.createElement('a');
      openA.className = 'btn btn-primary';
      openA.href = lab.file;
      openA.textContent = 'Open lab';

      var assignBtn = document.createElement('button');
      assignBtn.type = 'button';
      assignBtn.className = 'btn';
      assignBtn.textContent = 'Pin goal & QR';
      assignBtn.addEventListener('click', function () {
        if (labSelectEl) labSelectEl.value = lab.id;
        populateModeOptions(lab);
        // Replace empty or previously auto-filled sample goal, while preserving any custom teacher-typed goal.
        if (taskEl) {
          var currentGoal = taskEl.value.trim();
          if (!currentGoal || currentGoal === lastAutoGoal) {
            taskEl.value = lab.sampleGoal;
            lastAutoGoal = lab.sampleGoal;
          }
        }
        qrVisible = true;
        if (qrBtn) {
          qrBtn.setAttribute('aria-pressed', 'true');
          qrBtn.textContent = 'Hide QR';
        }
        if (qrBox) qrBox.hidden = false;
        syncBuilder();
        if (statusEl) statusEl.textContent = 'Loaded ' + lab.title + ' with a sample daily goal and scannable QR code.';
        if (taskEl) taskEl.focus();
      });

      acts.append(openA, assignBtn);
      card.append(badges, h3, p, acts);
      gridEl.appendChild(card);
    });
    if (filterStatusEl) {
      filterStatusEl.textContent = currentSubject === 'all'
        ? ('Showing all ' + shown.length + ' zero-AI STEM labs.')
        : ('Showing ' + shown.length + ' ' + currentSubject + ' zero-AI STEM lab' + (shown.length === 1 ? '' : 's') + '.');
    }
  }

  if (labSelectEl) {
    LABS.forEach(function (lab) {
      var opt = document.createElement('option');
      opt.value = lab.id;
      opt.textContent = lab.subjectLabel + ' — ' + lab.title;
      labSelectEl.appendChild(opt);
    });
    labSelectEl.addEventListener('change', function () {
      var lab = getSelectedLab();
      populateModeOptions(lab);
      if (taskEl && taskEl.value.trim() && taskEl.value.trim() === lastAutoGoal) {
        taskEl.value = lab.sampleGoal;
        lastAutoGoal = lab.sampleGoal;
      }
      syncBuilder();
    });
  }

  var filterBtns = document.querySelectorAll('.suite-filter-btn');
  for (var i = 0; i < filterBtns.length; i++) {
    filterBtns[i].addEventListener('click', function () {
      currentSubject = this.getAttribute('data-subject') || 'all';
      for (var j = 0; j < filterBtns.length; j++) {
        filterBtns[j].setAttribute('aria-pressed', filterBtns[j] === this ? 'true' : 'false');
      }
      renderCards();
    });
  }

  [studentEl, gradeEl, modeEl, presetEl, taskEl, zenEl].forEach(function (node) {
    if (!node) return;
    node.addEventListener('input', syncBuilder);
    node.addEventListener('change', syncBuilder);
  });

  if (copyBtn && urlEl) {
    copyBtn.addEventListener('click', function () {
      syncBuilder();
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(urlEl.value).then(function () {
          if (statusEl) statusEl.textContent = 'Zero-AI lab assignment link copied to clipboard.';
        }).catch(function () {
          urlEl.select();
          if (statusEl) statusEl.textContent = 'Link selected — press Ctrl+C or Cmd+C to copy.';
        });
      } else {
        urlEl.select();
        if (statusEl) statusEl.textContent = 'Link selected — press Ctrl+C or Cmd+C to copy.';
      }
    });
  }

  if (qrBtn && qrBox) {
    qrBtn.addEventListener('click', function () {
      qrVisible = !qrVisible;
      qrBtn.setAttribute('aria-pressed', qrVisible ? 'true' : 'false');
      qrBtn.textContent = qrVisible ? 'Hide QR' : 'Show scannable QR';
      qrBox.hidden = !qrVisible;
      syncBuilder();
    });
  }

  var cerBtn = document.getElementById('suite-cer-btn');
  if (cerBtn) {
    cerBtn.addEventListener('click', function () {
      var lab = getSelectedLab();
      var url = buildLabUrl(lab);
      var goal = String((taskEl && taskEl.value) || '').trim() || lab.sampleGoal;
      var cols = (Array.isArray(lab.cerCols) && lab.cerCols.length === 3)
        ? lab.cerCols
        : ['Setup / Variables Tested', 'Measurement / Observation', 'Pattern / Result'];
      ensureQrCrypto().then(function (api) {
        var qrSrc = '';
        try {
          if (api && typeof api.qrPngDataUrl === 'function') {
            var res = api.qrPngDataUrl(url, 4);
            qrSrc = typeof res === 'string' ? res : ((res && res.url) || '');
          }
        } catch (_) {}
        var esc = function (v) {
          return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
            return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
          });
        };
        var html = '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
          '<meta name="viewport" content="width=device-width,initial-scale=1">' +
          '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; form-action \'none\'; base-uri \'none\'">' +
          '<title>NGSS CER Lab Sheet — ' + esc(lab.title) + '</title>' +
          '<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:820px;margin:14px auto;padding:18px;color:#0f172a;background:#fff;line-height:1.45;font-size:.9rem}.hdr{display:flex;justify-content:space-between;gap:14px;border-bottom:2px solid #1d4ed8;padding-bottom:10px;margin-bottom:12px}.hdr h1{margin:0 0 4px;font-size:1.3rem;color:#1e3a8a}.qr img{width:86px;height:86px;border:1px solid #cbd5e1;padding:3px;border-radius:6px}.goal{padding:9px 12px;border-radius:8px;border:1.5px solid #1d4ed8;background:#eff6ff;margin-bottom:12px}table{width:100%;border-collapse:collapse;margin-bottom:12px}th,td{border:1px solid #64748b;padding:7px 8px;text-align:left}th{background:#f1f5f9}td{height:30px}.cer{border:1.5px solid #64748b;border-radius:8px;padding:8px 10px;margin-bottom:10px;min-height:66px}.cer strong{display:block;font-size:.84rem;color:#1e3a8a;margin-bottom:4px}@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important;scroll-behavior:auto!important}}@media(forced-colors:active){body,.goal,.cer,table,th,td{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}@media print{body{margin:0;padding:10px}}</style></head><body><main>' +
          '<div class="hdr"><div><h1>NGSS Lab Investigation: ' + esc(lab.title) + '</h1>' +
          '<p><strong>Standards:</strong> ' + esc(lab.standards) + ' &middot; <strong>Name:</strong> ___________________ &middot; <strong>Date:</strong> __________</p></div>' +
          (qrSrc ? ('<div class="qr"><img src="' + esc(qrSrc) + '" alt="Scan to open lab"></div>') : '') + '</div>' +
          '<div class="goal"><strong>Today&#39;s Inquiry Goal:</strong> ' + esc(goal) + '</div>' +
          '<table aria-label="NGSS inquiry trial data"><thead><tr><th scope="col">Trial</th>' + cols.map(function (c) { return '<th scope="col">' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
          '<tr><td>1</td><td></td><td></td><td></td></tr><tr><td>2</td><td></td><td></td><td></td></tr><tr><td>3</td><td></td><td></td><td></td></tr><tr><td>4</td><td></td><td></td><td></td></tr></tbody></table>' +
          '<div class="cer"><strong>Claim (Answer the inquiry goal in one clear sentence):</strong></div>' +
          '<div class="cer"><strong>Evidence (Cite exact measurements or observations from your trials above):</strong></div>' +
          '<div class="cer"><strong>Reasoning (Explain the science or math principle connecting evidence to claim):</strong></div>' +
          '</main></body></html>';
        if (typeof Blob !== 'undefined' && typeof URL !== 'undefined' && URL.createObjectURL) {
          var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
          var blobUrl = URL.createObjectURL(blob);
          var w = window.open(blobUrl, '_blank', 'noopener');
          if (!w) {
            var a = document.createElement('a');
            a.href = blobUrl;
            a.download = lab.id.toLowerCase() + '-ngss-cer-sheet.html';
            a.rel = 'noopener';
            document.body.appendChild(a);
            a.click();
            a.remove();
          }
          if (statusEl) statusEl.textContent = 'Opened 1-page printable NGSS CER Lab Worksheet for ' + lab.title + '.';
        }
      });
    });
  }

  populateModeOptions(getSelectedLab());
  renderCards();
  syncBuilder();

  window.AlloPacketsStemSuite = {
    LABS: LABS,
    buildLabUrl: buildLabUrl
  };
})();
