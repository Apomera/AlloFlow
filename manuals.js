(function () {
    'use strict';

    const controls = document.querySelector('[data-manual-controls]');
    const search = document.querySelector('[data-manual-search]');
    const status = document.querySelector('[data-manual-status]');
    const cards = Array.from(document.querySelectorAll('[data-manual-card]'));
    const groups = Array.from(document.querySelectorAll('[data-manual-group]'));
    const filters = Array.from(document.querySelectorAll('[data-manual-filter]'));

    if (!controls || !search || !status || cards.length === 0) return;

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
        target.scrollIntoView();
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
        if (!skipUrlSync) syncUrl();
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
        window.addEventListener('scroll', syncBackBtn, { passive: true });
        syncBackBtn();
    }
}());
