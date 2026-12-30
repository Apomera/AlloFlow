(function () {
    'use strict';

    const controls = document.querySelector('[data-manual-controls]');
    const search = document.querySelector('[data-manual-search]');
    const status = document.querySelector('[data-manual-status]');
    const cards = Array.from(document.querySelectorAll('[data-manual-card]'));
    const groups = Array.from(document.querySelectorAll('[data-manual-group]'));
    const filters = Array.from(document.querySelectorAll('[data-manual-filter]'));

    if (!controls || !search || !status || cards.length === 0) return;

    function ensureSrStatus() {
        let node = document.getElementById('manual-sr-status');
        if (!node && document.body) {
            node = document.createElement('div');
            node.id = 'manual-sr-status';
            node.className = 'sr-only';
            node.setAttribute('role', 'status');
            node.setAttribute('aria-live', 'polite');
            node.setAttribute('aria-atomic', 'true');
            document.body.appendChild(node);
        }
        if (status) {
            status.setAttribute('aria-atomic', 'true');
        }
        return node;
    }

    function announce(msg) {
        const node = ensureSrStatus();
        if (node) node.textContent = String(msg == null ? '' : msg);
    }

    function prefersReducedMotion() {
        try {
            return !!(window && typeof window.matchMedia === 'function'
                && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        } catch (_) {
            return false;
        }
    }

    function scrollIntoViewRespectingMotion(node, opts) {
        if (!node || typeof node.scrollIntoView !== 'function') return;
        const behavior = prefersReducedMotion() ? 'auto' : ((opts && opts.behavior) || 'smooth');
        const block = (opts && opts.block) || 'start';
        try { node.scrollIntoView({ behavior: behavior, block: block }); }
        catch (_) { try { node.scrollIntoView(); } catch (__) {} }
    }

    function isEditableTarget(target) {
        if (!target) return false;
        const tag = target.tagName;
        return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!target.isContentEditable;
    }

    function wireRovingButtons(container, selector) {
        if (!container || container.getAttribute('data-roving-wired') === '1') return;
        container.setAttribute('data-roving-wired', '1');
        container.addEventListener('keydown', function (ev) {
            if (!ev || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || ev.keyCode === 229) return;
            const k = ev.key;
            if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'Home' && k !== 'End') return;
            const items = Array.prototype.slice.call(container.querySelectorAll(selector)).filter(function (n) { return !n.hidden && !n.disabled; });
            if (items.length < 2) return;
            const idx = items.indexOf(document.activeElement);
            if (idx < 0) return;
            ev.preventDefault();
            let next = idx;
            if (k === 'ArrowRight') next = (idx + 1) % items.length;
            else if (k === 'ArrowLeft') next = (idx - 1 + items.length) % items.length;
            else if (k === 'Home') next = 0;
            else if (k === 'End') next = items.length - 1;
            if (items[next] && typeof items[next].focus === 'function') items[next].focus();
        });
    }

    function isCvdActive() {
        return !!(document.documentElement && document.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito');
    }

    function applyCvdPalette(on) {
        const active = !!on;
        if (document.documentElement) {
            if (active) document.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
            else document.documentElement.removeAttribute('data-cvd-palette');
        }
        Array.prototype.forEach.call(document.querySelectorAll('[data-cvd-toggle="1"]'), function (btn) {
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
            btn.textContent = active ? 'Colorblind palette: On' : 'Colorblind palette';
        });
    }

    function toggleCvdPalette() {
        const next = !isCvdActive();
        applyCvdPalette(next);
        announce(next ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
    }

    function mountCvdToggle() {
        let btn = document.getElementById('manual-cvd-toggle');
        if (btn) {
            applyCvdPalette(isCvdActive());
            return btn;
        }
        const active = isCvdActive();
        btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'manual-cvd-toggle';
        btn.className = 'manual-reset-btn manual-cvd-btn';
        btn.setAttribute('data-cvd-toggle', '1');
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        btn.textContent = active ? 'Colorblind palette: On' : 'Colorblind palette';
        btn.addEventListener('click', toggleCvdPalette);
        const filterList = controls.querySelector('[data-manual-filters]');
        if (filterList && filterList.parentNode) {
            filterList.parentNode.insertBefore(btn, filterList.nextSibling);
        } else {
            controls.appendChild(btn);
        }
        return btn;
    }

    function applyManualCues() {
        filters.forEach(function (btn) {
            const val = normalize(btn.dataset.manualFilter) || 'all';
            btn.setAttribute('data-cvd-cue', 'filter-' + val);
        });
        cards.forEach(function (card) {
            const auds = normalize(card.dataset.audience).split(' ').filter(Boolean);
            const cue = auds.length >= 4 ? 'all-audiences' : (auds[0] || 'general');
            card.setAttribute('data-cvd-cue', cue);
            const eyebrow = card.querySelector('.manual-card__eyebrow');
            if (eyebrow) eyebrow.setAttribute('data-cvd-cue', cue);
        });
    }

    let activeAudience = 'all';

    const resetButton = document.createElement('button');
    resetButton.type = 'button';
    resetButton.className = 'manual-reset-btn';
    resetButton.textContent = 'Reset search & filters';
    resetButton.setAttribute('data-manual-reset', 'true');
    resetButton.hidden = true;
    if (status.parentNode) {
        status.parentNode.insertBefore(resetButton, status.nextSibling);
    }

    // Phones show the first few guides in each section; CSS ignores the mark on wider screens.
    const PHONE_LIMIT = 3;
    const expanded = new Set();
    const moreButtons = new Map();
    groups.forEach(function (group) {
        if (group.id === 'quick-help') return;
        const grid = group.querySelector('.manuals-grid');
        if (!grid) return;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'manual-more-btn';
        button.hidden = true;
        grid.parentNode.insertBefore(button, grid.nextSibling);
        moreButtons.set(group, button);
        button.addEventListener('click', function () {
            const first = group.querySelector('[data-manual-card][data-manual-more]');
            expanded.add(group);
            update(true);
            const heading = first && first.querySelector('h3');
            if (heading) {
                heading.setAttribute('tabindex', '-1');
                heading.focus();
            }
        });
    });

    function applyPhoneLimit(filtering) {
        moreButtons.forEach(function (button, group) {
            let shown = 0;
            let extra = 0;
            group.querySelectorAll('[data-manual-card]').forEach(function (card) {
                const more = !filtering && !expanded.has(group) && !card.hidden && shown++ >= PHONE_LIMIT;
                if (more) { card.setAttribute('data-manual-more', ''); extra += 1; } else card.removeAttribute('data-manual-more');
            });
            button.hidden = extra === 0;
            button.textContent = 'Show ' + extra + ' more ' + (group.id === 'video-walkthroughs' ? (extra === 1 ? 'video' : 'videos') : (extra === 1 ? 'guide' : 'guides'));
        });
    }

    function openHashTarget() {
        let target = null;
        try { target = window.location.hash ? document.getElementById(decodeURIComponent(window.location.hash.slice(1))) : null; } catch (_) {}
        const group = target && target.closest('[data-manual-group]');
        if (!group || !moreButtons.has(group) || expanded.has(group)) return;
        expanded.add(group);
        update(true);
        scrollIntoViewRespectingMotion(target, { block: 'start' });
    }

    function normalize(value) {
        return String(value || '').toLocaleLowerCase().replace(/\s+/g, ' ').trim();
    }

    function searchWords(value) {
        return normalize(value).replace(/['’]/g, '').replace(/[^a-z0-9\u00c0-\uffff]+/gi, ' ').trim();
    }

    function syncUrl() {
        if (!window.history || typeof window.history.replaceState !== 'function' || typeof URLSearchParams !== 'function') return;
        try {
            const params = new URLSearchParams(window.location.search || '');
            // Accept old links, but keep newly typed questions out of the address bar.
            params.delete('q');
            if (activeAudience && activeAudience !== 'all') params.set('audience', activeAudience); else params.delete('audience');
            const qs = params.toString();
            window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : '') + (window.location.hash || ''));
        } catch (_) {}
    }

    function applyInitialQuery() {
        if (typeof URLSearchParams !== 'function') return;
        try {
            const params = new URLSearchParams(window.location.search || '');
            const q = params.get('q');
            if (q) search.value = String(q).slice(0, 120);
            const aud = normalize(params.get('audience'));
            const matchingBtn = aud ? filters.find(function (b) { return normalize(b.dataset.manualFilter) === aud; }) : null;
            if (matchingBtn) {
                activeAudience = matchingBtn.dataset.manualFilter;
                filters.forEach(function (candidate) {
                    candidate.setAttribute('aria-pressed', String(candidate === matchingBtn));
                });
            }
        } catch (_) {}
    }

    function update(skipUrlSync) {
        const query = normalize(search.value);
        const words = searchWords(query).split(' ').filter(Boolean);
        const topics = words.filter(function (word) {
            return !/^(a|an|the|i|my|we|do|did|how|is|are|where|why|can|to|in|there|it)$/.test(word);
        });
        const queryTokens = topics.length ? topics : words;
        let visibleCount = 0;
        let otherMatches = 0;

        cards.forEach(function (card) {
            const audiences = normalize(card.dataset.audience).split(' ');
            const searchable = searchWords(card.textContent + ' ' + (card.dataset.keywords || ''));
            const audienceMatch = activeAudience === 'all' || audiences.includes(activeAudience);
            const queryMatch = queryTokens.every(function (token) { return searchable.includes(token); });
            const visible = audienceMatch && queryMatch;
            if (!audienceMatch && queryMatch) otherMatches += 1;
            card.hidden = !visible;
            if (card.tagName === 'DETAILS' && card.matches('#quick-help details')) {
                if (visible && query && !card.open) {
                    card.open = true;
                    card.dataset.searchOpened = 'true';
                } else if ((!visible || !query) && card.dataset.searchOpened) {
                    card.open = false;
                    delete card.dataset.searchOpened;
                }
            }
            if (visible) visibleCount += 1;
        });

        groups.forEach(function (group) {
            group.hidden = !group.querySelector('[data-manual-card]:not([hidden])');
        });
        applyPhoneLimit(activeAudience !== 'all' || query !== '');

        resetButton.hidden = activeAudience === 'all' && query === '';

        const audienceLabel = activeAudience === 'all'
            ? 'all audiences'
            : filters.find(function (button) { return button.dataset.manualFilter === activeAudience; }).textContent;
        status.textContent = visibleCount
            ? 'Showing ' + visibleCount + ' of ' + cards.length + ' guides and answers for ' + audienceLabel + '.'
            : otherMatches
                ? 'Choose All guides to see matches for other audiences.'
                : 'No matches. Try one or two words, such as “sound” or “lesson”, or search inside the Teacher Guide.';
        if (!skipUrlSync) {
            announce(status.textContent);
            syncUrl();
        }
    }

    filters.forEach(function (button) {
        button.addEventListener('click', function () {
            activeAudience = button.dataset.manualFilter;
            filters.forEach(function (candidate) {
                candidate.setAttribute('aria-pressed', String(candidate === button));
            });
            update(false);
        });
    });

    resetButton.addEventListener('click', function () {
        activeAudience = 'all';
        search.value = '';
        filters.forEach(function (candidate) {
            candidate.setAttribute('aria-pressed', String(candidate.dataset.manualFilter === 'all'));
        });
        update(false);
        search.focus();
    });

    search.addEventListener('input', function () { update(false); });
    search.addEventListener('keydown', function (event) {
        if (event.isComposing || event.keyCode === 229) return;
        if (event.key === 'Escape' && search.value) {
            event.preventDefault();
            search.value = '';
            update(false);
        }
    });
    controls.hidden = false;
    ensureSrStatus();
    mountCvdToggle();
    applyManualCues();
    wireRovingButtons(controls.querySelector('[data-manual-filters]'), '[data-manual-filter]');
    if (document.documentElement && document.documentElement.getAttribute('data-manual-keys-wired') !== '1') {
        document.documentElement.setAttribute('data-manual-keys-wired', '1');
        document.addEventListener('keydown', function (event) {
            if (!event || event.defaultPrevented || event.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
            if (!event.shiftKey && !event.repeat && (event.key === 'c' || event.key === 'C') && !isEditableTarget(event.target)) {
                event.preventDefault();
                toggleCvdPalette();
                return;
            }
            if (event.key === 'Escape') {
                const openAnswer = document.querySelector('#quick-help details[open]');
                if (openAnswer) {
                    event.preventDefault();
                    openAnswer.open = false;
                    announce('Closed quick answer.');
                    const sum = openAnswer.querySelector('summary');
                    if (sum && typeof sum.focus === 'function') sum.focus();
                    return;
                }
                if (!isEditableTarget(event.target) && (search.value || activeAudience !== 'all')) {
                    event.preventDefault();
                    activeAudience = 'all';
                    search.value = '';
                    filters.forEach(function (candidate) {
                        candidate.setAttribute('aria-pressed', String(candidate.dataset.manualFilter === 'all'));
                    });
                    update(false);
                    announce('Search and filters cleared.');
                }
            }
        });
    }
    applyInitialQuery();
    update(true);
    openHashTarget();
    window.addEventListener('hashchange', openHashTarget);

    const printAnswers = document.querySelector('[data-print-answers]');
    if (printAnswers && typeof window.print === 'function') {
        printAnswers.hidden = false;
        printAnswers.addEventListener('click', function () {
            // Use the same answers even when the visitor has filtered or collapsed them.
            const sheet = document.createElement('div');
            sheet.className = 'manual-print-sheet';
            function line(tag, text) {
                const element = document.createElement(tag);
                element.textContent = text;
                sheet.appendChild(element);
            }
            line('h1', 'AlloFlow · Quick answers for class');
            document.querySelectorAll('#quick-help details').forEach(function (item) {
                line('h2', item.querySelector('summary').textContent);
                line('p', item.querySelector('p').textContent);
            });
            line('footer', 'More help at ' + document.querySelector('link[rel="canonical"]').href + '#quick-help');
            document.body.appendChild(sheet);
            const clearSheet = function () { sheet.remove(); };
            window.addEventListener('afterprint', clearSheet, { once: true });
            try {
                announce('Opening print dialog for quick answers.');
                window.print();
            } catch (error) {
                clearSheet();
                throw error;
            }
        });
    }

    const backBtn = document.querySelector('.back-to-top');
    if (backBtn) {
        const syncBackBtn = function () {
            backBtn.classList.toggle('visible', window.scrollY > 500);
        };
        backBtn.addEventListener('click', function (ev) {
            if (typeof window.scrollTo === 'function') {
                ev.preventDefault();
                window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
            }
        });
        window.addEventListener('scroll', syncBackBtn, { passive: true });
        syncBackBtn();
    }
}());
