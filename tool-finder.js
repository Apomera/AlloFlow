(function () {
    'use strict';

    var tools = Array.isArray(window.ALLOFLOW_PUBLIC_TOOLS) ? window.ALLOFLOW_PUBLIC_TOOLS : [];

    function ensureSrStatus() {
        if (typeof document === 'undefined' || !document) return null;
        var node = document.getElementById('tool-finder-sr-status');
        if (!node && document.body) {
            node = document.createElement('div');
            node.id = 'tool-finder-sr-status';
            node.className = 'sr-only';
            node.setAttribute('role', 'status');
            node.setAttribute('aria-live', 'polite');
            node.setAttribute('aria-atomic', 'true');
            document.body.appendChild(node);
        }
        var rc = document.getElementById('toolResultCount');
        if (rc) {
            if (!rc.getAttribute('aria-live')) rc.setAttribute('aria-live', 'polite');
            rc.setAttribute('aria-atomic', 'true');
        }
        var ds = document.getElementById('toolDirStatus');
        if (ds) {
            if (!ds.getAttribute('aria-live')) ds.setAttribute('aria-live', 'polite');
            ds.setAttribute('aria-atomic', 'true');
        }
        return node;
    }

    function announce(msg) {
        var node = ensureSrStatus();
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
        var behavior = prefersReducedMotion() ? 'auto' : ((opts && opts.behavior) || 'smooth');
        var block = (opts && opts.block) || 'start';
        try { node.scrollIntoView({ behavior: behavior, block: block }); }
        catch (_) { try { node.scrollIntoView(); } catch (__) {} }
    }

    function isEditableTarget(target) {
        if (!target) return false;
        var tag = target.tagName;
        return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!target.isContentEditable;
    }

    function wireRovingButtons(container, selector) {
        if (!container || container.getAttribute('data-roving-wired') === '1') return;
        container.setAttribute('data-roving-wired', '1');
        container.addEventListener('keydown', function (ev) {
            if (!ev || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || ev.keyCode === 229) return;
            var k = ev.key;
            if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'Home' && k !== 'End') return;
            var items = Array.prototype.slice.call(container.querySelectorAll(selector)).filter(function (n) { return !n.hidden && !n.disabled; });
            if (items.length < 2) return;
            var idx = items.indexOf(document.activeElement);
            if (idx < 0) return;
            ev.preventDefault();
            var next = idx;
            if (k === 'ArrowRight') next = (idx + 1) % items.length;
            else if (k === 'ArrowLeft') next = (idx - 1 + items.length) % items.length;
            else if (k === 'Home') next = 0;
            else if (k === 'End') next = items.length - 1;
            if (items[next] && typeof items[next].focus === 'function') items[next].focus();
        });
    }

    function isCvdActive() {
        return !!(typeof document !== 'undefined' && document.documentElement
            && document.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito');
    }

    function applyCvdPalette(on) {
        var active = !!on;
        if (typeof document !== 'undefined' && document.documentElement) {
            if (active) document.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
            else document.documentElement.removeAttribute('data-cvd-palette');
        }
        if (typeof document !== 'undefined') {
            Array.prototype.forEach.call(document.querySelectorAll('[data-cvd-toggle="1"]'), function (btn) {
                btn.setAttribute('aria-pressed', active ? 'true' : 'false');
                btn.textContent = active ? 'Colorblind palette: On' : 'Colorblind palette';
            });
        }
    }

    function toggleCvdPalette() {
        var next = !isCvdActive();
        applyCvdPalette(next);
        announce(next ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
    }

    function slugCue(raw) {
        return String(raw || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'general';
    }

    function tagToolCards() {
        if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
        document.querySelectorAll('.tool-result-card').forEach(function (card) {
            var catEl = card.querySelector('.tool-card-category');
            var catSlug = slugCue(catEl ? catEl.textContent : 'general');
            card.setAttribute('data-cvd-cue', catSlug);
            if (catEl) catEl.setAttribute('data-cvd-cue', 'cat-' + catSlug);
            card.querySelectorAll('.tool-badge-source').forEach(function (b) { b.setAttribute('data-cvd-cue', 'source'); });
            card.querySelectorAll('.tool-badge-ai').forEach(function (b) { b.setAttribute('data-cvd-cue', 'ai'); });
        });
    }

    function mountToolFinderCvdAndKeys() {
        if (typeof document === 'undefined' || !document) return;
        ensureSrStatus();
        tagToolCards();
        var resultsHost = document.getElementById('toolResults');
        if (resultsHost && typeof MutationObserver === 'function' && resultsHost.getAttribute('data-cvd-observed') !== '1') {
            resultsHost.setAttribute('data-cvd-observed', '1');
            new MutationObserver(tagToolCards).observe(resultsHost, { childList: true });
        }
        var countNode = document.getElementById('toolResultCount');
        if (countNode && typeof MutationObserver === 'function' && countNode.getAttribute('data-sr-observed') !== '1') {
            countNode.setAttribute('data-sr-observed', '1');
            new MutationObserver(function () {
                if (countNode.textContent) announce(countNode.textContent);
            }).observe(countNode, { childList: true, characterData: true, subtree: true });
        }
        if (!document.getElementById('tool-cvd-toggle')) {
            var host = document.querySelector('.tool-finder-heading-row')
                || document.querySelector('.tool-dir-pills')
                || (document.querySelector('.tool-filter-grid') && document.querySelector('.tool-filter-grid').parentNode);
            if (host) {
                var active = isCvdActive();
                var btn = document.createElement('button');
                btn.type = 'button';
                btn.id = 'tool-cvd-toggle';
                btn.className = 'tool-clear-button tool-cvd-toggle';
                btn.setAttribute('data-cvd-toggle', '1');
                btn.setAttribute('aria-pressed', active ? 'true' : 'false');
                btn.textContent = active ? 'Colorblind palette: On' : 'Colorblind palette';
                btn.addEventListener('click', toggleCvdPalette);
                host.appendChild(btn);
            }
        }
        if (document.documentElement && document.documentElement.getAttribute('data-tool-finder-keys-wired') !== '1') {
            document.documentElement.setAttribute('data-tool-finder-keys-wired', '1');
            document.addEventListener('keydown', function (ev) {
                if (!ev || ev.defaultPrevented || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
                if (!ev.shiftKey && !ev.repeat && (ev.key === 'c' || ev.key === 'C') && !isEditableTarget(ev.target)) {
                    ev.preventDefault();
                    toggleCvdPalette();
                    return;
                }
                if (ev.key === 'Escape') {
                    var bridge = document.getElementById('toolStemBridge');
                    if (bridge && !bridge.hidden && !isEditableTarget(ev.target)) {
                        ev.preventDefault();
                        bridge.hidden = true;
                        announce('Dismissed STEM directory suggestions.');
                        return;
                    }
                    var dirInput = document.getElementById('toolDirSearch');
                    var dirClear = document.querySelector('.tool-dir-clear');
                    if (!isEditableTarget(ev.target) && dirClear && !dirClear.hidden) {
                        ev.preventDefault();
                        dirClear.click();
                        announce('STEM directory filters cleared.');
                        return;
                    }
                    var mainSearchEl = document.getElementById('toolSearch');
                    var mainClearEl = document.getElementById('clearToolFilters');
                    var gridEl = document.querySelector('.tool-filter-grid');
                    var anyMain = (mainSearchEl && mainSearchEl.value.trim()) ||
                        (gridEl && Array.prototype.some.call(gridEl.querySelectorAll('select'), function (s) { return !!s.value; }));
                    if (!isEditableTarget(ev.target) && anyMain && mainClearEl) {
                        ev.preventDefault();
                        mainClearEl.click();
                        announce('Tool filters cleared.');
                        return;
                    }
                    var filterToggleBtn = document.querySelector('.tool-filter-toggle');
                    if (gridEl && filterToggleBtn && !gridEl.hasAttribute('data-phone-collapsed') && !isEditableTarget(ev.target)) {
                        ev.preventDefault();
                        filterToggleBtn.click();
                        announce('Collapsed filter panel.');
                    }
                }
            });
        }
    }
    // Every card lives in tool-catalog-data.js, where check_ai_requirements.cjs can see it. A
    // "Photosynthesis & Plant Science" card used to be injected here for a tool id that no file
    // registers; the tool it meant is the Tree Life Lab card (id treeLab) in the data file.
    tools.forEach(function (tool) {
        tool.tags = (tool.tags || []).concat(['teach', 'learn', 'activity']);
        if (tool.ai === 'required') tool.tags = tool.tags.concat(['create', 'make', 'generate']);
        if (tool.id === 'exitTicket') tool.tags = tool.tags.concat(['article', 'passage', 'source text', 'from', 'an']);
        if (['a11yAuditor', 'documentRemediation'].indexOf(tool.id) !== -1) {
            tool.detailHref = 'remediation.html';
        }
    });

    function enhanceHostedAccessCard() {
        var cards = document.querySelectorAll('.tool-access-card');
        cards.forEach(function (card) {
            var heading = card.querySelector('h3');
            if (!heading || heading.textContent.trim() !== 'Hosted / BYOK' || card.hasAttribute('data-hosted-enhanced')) return;
            card.setAttribute('data-hosted-enhanced', 'true');
            var paragraph = card.querySelector('p');
            if (paragraph) {
                paragraph.textContent = 'Open the Cloudflare-hosted browser app with no embedded AI credential. AI features need a supported provider you configure; ordinary settings and keys remain in this browser\'s unencrypted local storage, so avoid shared or student devices and remove keys after use; needed prompts or content go to that provider.';
            }
            var existing = card.querySelector('a');
            if (existing) existing.remove();
            var actions = document.createElement('div');
            actions.style.display = 'flex';
            actions.style.flexWrap = 'wrap';
            actions.style.gap = '10px 18px';
            actions.style.marginTop = '16px';
            var launch = document.createElement('a');
            launch.href = 'https://alloflow.dev/app/';
            launch.target = '_blank';
            launch.rel = 'noopener noreferrer';
            launch.textContent = 'Open browser app';
            var details = document.createElement('a');
            details.href = 'ways-to-use.html#cloudflare-heading';
            details.textContent = 'How BYOK and data flow work';
            actions.appendChild(launch);
            actions.appendChild(details);
            card.appendChild(actions);
        });
    }

    var resyncStemBridge = null;

    function enhanceToolDirectory() {
        if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return;
        var section = document.querySelector('.tool-directory-section');
        if (!section || section.hasAttribute('data-dir-enhanced')) return;
        var countLine = section.querySelector('.tool-directory-count');
        var groups = Array.prototype.slice.call(section.querySelectorAll('.tool-directory-group'));
        if (!countLine || !groups.length) return;
        section.setAttribute('data-dir-enhanced', 'true');

        function tokenMatches(haystack, token) {
            if (!token) return true;
            if (haystack.indexOf(token) !== -1) return true;
            if (token.length >= 5 && token.slice(-2) === 'es' && haystack.indexOf(token.slice(0, -2)) !== -1) return true;
            if (token.length >= 4 && token.slice(-1) === 's' && token.slice(-2) !== 'ss' && haystack.indexOf(token.slice(0, -1)) !== -1) return true;
            return false;
        }

        function safeUrl(raw) {
            var s = String(raw || '').trim();
            if (!s || /[\u0000-\u001f\u007f\\]/.test(s) || s.indexOf('//') === 0) return '';
            try {
                var base = (typeof window !== 'undefined' && window.location && window.location.href) ? window.location.href : 'https://apomera.github.io/AlloFlow/';
                var parsed = new URL(s, base);
                if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
                return s;
            } catch (_) {
                return '';
            }
        }

        var allItems = [];
        var noAiCount = 0;
        var optAiCount = 0;
        groups.forEach(function (group) {
            var heading = group.querySelector('h3');
            var groupTitle = heading ? heading.textContent.trim() : '';
            var groupId = heading ? heading.id : '';
            group.setAttribute('data-cvd-cue', 'dir-' + slugCue(groupId || groupTitle));
            var items = Array.prototype.slice.call(group.querySelectorAll('li[data-ai]'));
            items.forEach(function (li) {
                var ai = li.getAttribute('data-ai') || '';
                li.setAttribute('data-cvd-cue', ai === 'none' ? 'ai-none' : 'ai-optional');
                if (ai === 'none') noAiCount++;
                else optAiCount++;
                var primaryLink = li.querySelector('a:first-child');
                var aboutLink = li.querySelector('a.tool-directory-about');
                allItems.push({
                    el: li,
                    group: group,
                    groupId: groupId,
                    groupTitle: groupTitle,
                    ai: ai,
                    name: primaryLink ? primaryLink.textContent.trim() : li.textContent.trim(),
                    href: primaryLink ? safeUrl(primaryLink.getAttribute('href')) : '',
                    aboutHref: aboutLink ? safeUrl(aboutLink.getAttribute('href')) : '',
                    text: (groupTitle + ' ' + li.textContent).toLowerCase().replace(/\s+/g, ' ').trim()
                });
            });
        });

        // Subjects start closed: each heading becomes a button. Filtering opens every subject with a
        // match; a #dir- link (jump menu or a tool's own page) opens its subject. Without JS all stay open.
        var openGroups = Object.create(null);
        var groupUi = Object.create(null);
        var untilFound = typeof document.body !== 'undefined' && document.body && 'onbeforematch' in document.body;
        groups.forEach(function (group) {
            var heading = group.querySelector('h3');
            var list = group.querySelector('.tool-directory-list');
            if (!heading || !heading.id || !list) return;
            var total = group.querySelectorAll('li[data-ai]').length;
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'tool-dir-toggle';
            if (!list.id) list.id = heading.id + '-list';
            btn.setAttribute('aria-controls', list.id);
            var name = document.createElement('span');
            name.className = 'tool-dir-toggle-name';
            name.textContent = heading.textContent.trim();
            var count = document.createElement('span');
            count.className = 'tool-dir-toggle-count';
            btn.appendChild(name);
            btn.appendChild(document.createTextNode(' '));
            btn.appendChild(count);
            heading.textContent = '';
            heading.appendChild(btn);
            groupUi[heading.id] = { btn: btn, list: list, count: count, total: total };
            btn.addEventListener('click', function () {
                openGroups[heading.id] = btn.getAttribute('aria-expanded') !== 'true';
                applyDirectoryFilter(true);
            });
            // Find in page (Chrome) can reveal a closed subject; open it properly when it does.
            list.addEventListener('beforematch', function () {
                openGroups[heading.id] = true;
                applyDirectoryFilter(true);
            });
        });

        function openGroupFromHash() {
            var id = (window.location.hash || '').slice(1);
            if (!groupUi[id]) return;
            openGroups[id] = true;
            applyDirectoryFilter(true);
            var target = document.getElementById(id);
            if (target) scrollIntoViewRespectingMotion(target, { block: 'start' });
        }

        var controls = document.createElement('div');
        controls.className = 'tool-dir-controls';
        controls.setAttribute('role', 'search');
        controls.setAttribute('aria-label', 'Filter the shareable STEM tool directory');

        var searchWrap = document.createElement('div');
        searchWrap.className = 'tool-dir-search-row';
        var label = document.createElement('label');
        label.htmlFor = 'toolDirSearch';
        label.className = 'sr-only';
        label.textContent = 'Filter all ' + allItems.length + ' shareable STEM links';
        var input = document.createElement('input');
        input.id = 'toolDirSearch';
        input.type = 'search';
        input.autocomplete = 'off';
        input.placeholder = 'Filter all ' + allItems.length + ' STEM links (e.g., water, circuit, DNA, math, music)…';
        var clearBtn = document.createElement('button');
        clearBtn.type = 'button';
        clearBtn.className = 'tool-dir-clear';
        clearBtn.textContent = 'Reset';
        clearBtn.hidden = true;
        searchWrap.appendChild(label);
        searchWrap.appendChild(input);
        searchWrap.appendChild(clearBtn);

        var pills = document.createElement('div');
        pills.className = 'tool-dir-pills';
        pills.setAttribute('role', 'group');
        pills.setAttribute('aria-label', 'Filter STEM directory by AI requirement');

        var filterDefs = [
            { id: 'all', label: 'All STEM links (' + allItems.length + ')' },
            { id: 'none', label: 'Works without AI (' + noAiCount + ')' },
            { id: 'optional', label: 'AI optional (' + optAiCount + ')' }
        ];
        var activeAi = 'all';
        var pillButtons = filterDefs.map(function (def) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'tool-dir-pill' + (def.id === 'all' ? ' is-active' : '');
            btn.setAttribute('data-ai-filter', def.id);
            btn.setAttribute('data-cvd-cue', 'filter-' + def.id);
            btn.setAttribute('aria-pressed', def.id === 'all' ? 'true' : 'false');
            btn.textContent = def.label;
            pills.appendChild(btn);
            return btn;
        });
        wireRovingButtons(pills, '.tool-dir-pill');

        var status = document.createElement('p');
        status.id = 'toolDirStatus';
        status.className = 'tool-dir-status';
        status.setAttribute('role', 'status');
        status.setAttribute('aria-live', 'polite');
        status.setAttribute('aria-atomic', 'true');

        var empty = document.createElement('div');
        empty.className = 'tool-dir-empty';
        empty.hidden = true;
        var emptyText = document.createElement('p');
        emptyText.textContent = 'No STEM directory links match that filter.';
        var emptyReset = document.createElement('button');
        emptyReset.type = 'button';
        emptyReset.className = 'tool-clear-button';
        emptyReset.textContent = 'Show all ' + allItems.length + ' STEM links';
        empty.appendChild(emptyText);
        empty.appendChild(emptyReset);

        controls.appendChild(searchWrap);
        controls.appendChild(pills);
        controls.appendChild(status);
        countLine.insertAdjacentElement('afterend', controls);
        var jumpNav = section.querySelector('.tool-directory-jump');
        (jumpNav || controls).insertAdjacentElement('afterend', empty);

        function applyDirectoryFilter(keepOpenState) {
            var query = input.value.trim().toLowerCase().replace(/\s+/g, ' ');
            var tokens = query ? query.split(' ') : [];
            var shown = 0;
            var groupCounts = Object.create(null);

            allItems.forEach(function (item) {
                var matchesAi = activeAi === 'all' || (activeAi === 'none' ? item.ai === 'none' : item.ai !== 'none');
                var matchesQuery = !tokens.length || tokens.every(function (t) { return tokenMatches(item.text, t); });
                var visible = matchesAi && matchesQuery;
                item.el.hidden = !visible;
                if (visible) {
                    shown++;
                    groupCounts[item.groupId] = (groupCounts[item.groupId] || 0) + 1;
                }
            });

            var isFiltered = Boolean(query) || activeAi !== 'all';
            var visibleGroups = 0;
            groups.forEach(function (group) {
                var heading = group.querySelector('h3');
                var gid = heading ? heading.id : '';
                var hasItems = (groupCounts[gid] || 0) > 0;
                group.hidden = !hasItems;
                if (hasItems) visibleGroups++;
                var ui = groupUi[gid];
                if (!ui) return;
                if (keepOpenState !== true) openGroups[gid] = isFiltered && hasItems;
                var open = Boolean(openGroups[gid]);
                ui.btn.setAttribute('aria-expanded', String(open));
                if (open) ui.list.removeAttribute('hidden');
                else ui.list.setAttribute('hidden', untilFound ? 'until-found' : '');
                var n = isFiltered ? (groupCounts[gid] || 0) : ui.total;
                ui.count.textContent = isFiltered ? (n + ' of ' + ui.total + ' match') : (n + (n === 1 ? ' tool' : ' tools'));
            });

            if (jumpNav) {
                var jumpLinks = jumpNav.querySelectorAll('a[href^="#"]');
                jumpLinks.forEach(function (a) {
                    var targetId = a.getAttribute('href').slice(1);
                    var li = a.closest('li');
                    if (li) li.hidden = (groupCounts[targetId] || 0) === 0;
                });
                jumpNav.hidden = visibleGroups === 0;
            }

            clearBtn.hidden = !isFiltered;
            empty.hidden = shown > 0;
            if (!isFiltered) {
                status.textContent = shown + ' shareable STEM links across ' + visibleGroups + ' areas. Open a subject to see its tools, or filter above.';
            } else {
                var scope = activeAi === 'none' ? ' no-AI' : (activeAi === 'optional' ? ' AI-optional' : '');
                status.textContent = 'Showing ' + shown + ' of ' + allItems.length + scope + ' STEM links across ' + visibleGroups + ' ' + (visibleGroups === 1 ? 'area' : 'areas') + '.';
                announce(status.textContent);
            }
        }

        function resetDirectory() {
            input.value = '';
            activeAi = 'all';
            pillButtons.forEach(function (b) {
                var on = b.getAttribute('data-ai-filter') === 'all';
                b.classList.toggle('is-active', on);
                b.setAttribute('aria-pressed', String(on));
            });
            applyDirectoryFilter();
        }

        pillButtons.forEach(function (btn) {
            btn.addEventListener('click', function () {
                activeAi = btn.getAttribute('data-ai-filter') || 'all';
                pillButtons.forEach(function (b) {
                    var on = b === btn;
                    b.classList.toggle('is-active', on);
                    b.setAttribute('aria-pressed', String(on));
                });
                applyDirectoryFilter();
            });
        });

        input.addEventListener('input', applyDirectoryFilter);
        input.addEventListener('keydown', function (e) {
            if (e.isComposing || e.keyCode === 229) return;
            if (e.key === 'Escape' && input.value) {
                e.preventDefault();
                input.value = '';
                applyDirectoryFilter();
            }
        });
        clearBtn.addEventListener('click', function () { resetDirectory(); input.focus(); });
        emptyReset.addEventListener('click', function () { resetDirectory(); input.focus(); });
        applyDirectoryFilter();
        if (jumpNav) {
            wireRovingButtons(jumpNav, 'a[href^="#"]');
            jumpNav.addEventListener('click', function (e) {
                var a = e.target && e.target.closest ? e.target.closest('a[href^="#dir-"]') : null;
                var id = a ? a.getAttribute('href').slice(1) : '';
                if (!groupUi[id]) return;
                openGroups[id] = true;
                applyDirectoryFilter(true);
            });
        }
        window.addEventListener('hashchange', openGroupFromHash);
        openGroupFromHash();

        // Bridge the main #toolSearch bar to matching tools in the 152-tool STEM directory
        // so searches like "fractions" or "planets" never hit a dead-end "0 tools found" wall.
        var mainSearch = document.getElementById('toolSearch');
        var mainAi = document.getElementById('toolAi');
        var mainClear = document.getElementById('clearToolFilters');
        var resultsHeading = document.querySelector('.tool-results-heading');
        var mainResults = document.getElementById('toolResults');
        if (mainSearch && resultsHeading && !document.getElementById('toolStemBridge')) {
            var bridge = document.createElement('section');
            bridge.id = 'toolStemBridge';
            bridge.className = 'tool-stem-bridge';
            bridge.setAttribute('aria-label', 'Matching labs in the 152-tool STEM directory');
            bridge.hidden = true;

            var bridgeHeader = document.createElement('div');
            bridgeHeader.className = 'tool-stem-bridge-head';
            var bridgeTitle = document.createElement('p');
            bridgeTitle.className = 'tool-stem-bridge-title';
            var bridgeJump = document.createElement('button');
            bridgeJump.type = 'button';
            bridgeJump.className = 'tool-stem-bridge-jump';
            bridgeHeader.appendChild(bridgeTitle);
            bridgeHeader.appendChild(bridgeJump);

            var bridgeList = document.createElement('div');
            bridgeList.className = 'tool-stem-bridge-links';

            bridge.appendChild(bridgeHeader);
            bridge.appendChild(bridgeList);
            resultsHeading.insertAdjacentElement('afterend', bridge);

            function syncStemBridge() {
                var rawQ = mainSearch.value.trim();
                var normQ = rawQ.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
                var tokens = normQ ? normQ.split(/\s+/).filter(Boolean) : [];
                var aiFilter = mainAi ? mainAi.value : '';
                if (!tokens.length || aiFilter === 'required') {
                    bridge.hidden = true;
                    return;
                }
                var matches = allItems.filter(function (item) {
                    var aiOk = !aiFilter || (aiFilter === 'none' ? item.ai === 'none' : item.ai !== 'none');
                    return aiOk && tokens.every(function (t) { return tokenMatches(item.text, t); });
                });
                if (!matches.length) {
                    bridge.hidden = true;
                    return;
                }

                var topCount = mainResults ? mainResults.querySelectorAll('.tool-result-card').length : 0;
                var noun = matches.length === 1 ? 'interactive lab' : 'interactive labs';
                bridgeTitle.textContent = topCount === 0
                    ? ('Found ' + matches.length + ' matching ' + noun + ' in the ' + allItems.length + '-tool STEM Directory:')
                    : ('Also in the ' + allItems.length + '-tool STEM Directory: ' + matches.length + ' matching ' + noun);
                bridgeJump.textContent = 'Filter & jump to ' + (matches.length === 1 ? 'match' : 'all ' + matches.length) + ' in STEM Directory \u2193';

                bridgeList.replaceChildren();
                matches.slice(0, 4).forEach(function (item) {
                    var link = document.createElement('a');
                    link.className = 'tool-stem-bridge-chip';
                    link.href = item.aboutHref || item.href || '#directory-heading';
                    link.textContent = item.name;
                    bridgeList.appendChild(link);
                });
                bridge.hidden = false;
            }

            bridgeJump.addEventListener('click', function () {
                input.value = mainSearch.value.trim();
                var aiFilter = mainAi ? mainAi.value : '';
                activeAi = (aiFilter === 'none' || aiFilter === 'optional') ? aiFilter : 'all';
                pillButtons.forEach(function (b) {
                    var on = b.getAttribute('data-ai-filter') === activeAi;
                    b.classList.toggle('is-active', on);
                    b.setAttribute('aria-pressed', String(on));
                });
                applyDirectoryFilter();
                var heading = document.getElementById('directory-heading');
                if (heading) {
                    scrollIntoViewRespectingMotion(heading, { block: 'start' });
                }
                input.focus({ preventScroll: true });
            });

            mainSearch.addEventListener('input', function () { setTimeout(syncStemBridge, 0); });
            mainSearch.addEventListener('keydown', function (e) {
                if (e.isComposing || e.keyCode === 229) return;
                if (e.key === 'Escape') setTimeout(syncStemBridge, 0);
            });
            if (mainAi) mainAi.addEventListener('change', function () { setTimeout(syncStemBridge, 0); });
            if (mainClear) mainClear.addEventListener('click', function () { setTimeout(syncStemBridge, 0); });
            resyncStemBridge = syncStemBridge;
            setTimeout(syncStemBridge, 0);
        }
    }

    // Phones: the four filter menus sit behind one button, open whenever a filter is on.
    var refreshFilterToggle = null;
    function enhanceFilterToggle() {
        if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return;
        var grid = document.querySelector('.tool-filter-grid');
        if (refreshFilterToggle) { refreshFilterToggle(); return; }
        if (!grid || grid.getAttribute('data-filter-toggle') === 'ready') return;
        grid.setAttribute('data-filter-toggle', 'ready');
        if (!grid.id) grid.id = 'toolFilterGrid';
        var selects = Array.prototype.slice.call(grid.querySelectorAll('select'));
        var params = new URLSearchParams(window.location.search);
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tool-filter-toggle';
        btn.setAttribute('aria-controls', grid.id);
        function activeCount() {
            return selects.filter(function (s) { return !!s.value; }).length;
        }
        function setOpen(open) {
            if (open) grid.removeAttribute('data-phone-collapsed');
            else grid.setAttribute('data-phone-collapsed', '');
            btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        }
        var clear = document.getElementById('clearToolFilters');
        var search = document.getElementById('toolSearch');
        function label() {
            var n = activeCount();
            if (clear) {
                if (n || (search && search.value.trim())) clear.removeAttribute('data-idle');
                else clear.setAttribute('data-idle', '');
            }
            btn.textContent = (grid.hasAttribute('data-phone-collapsed') ? 'Show filters' : 'Hide filters') +
                ': type, source, AI, access' + (n ? ' (' + n + ' on)' : '');
        }
        var startOpen = ['category', 'source', 'ai', 'access'].some(function (k) { return !!params.get(k); }) || activeCount() > 0;
        setOpen(startOpen);
        label();
        btn.addEventListener('click', function () {
            setOpen(grid.hasAttribute('data-phone-collapsed'));
            label();
        });
        selects.forEach(function (s) { s.addEventListener('change', label); });
        if (clear) clear.addEventListener('click', function () { setTimeout(label, 0); });
        if (search) {
            search.addEventListener('input', label);
            search.addEventListener('keydown', function () { setTimeout(label, 0); });
        }
        grid.parentNode.insertBefore(btn, grid);
        refreshFilterToggle = label;
    }

    function runEnhancements() {
        enhanceFilterToggle();
        enhanceHostedAccessCard();
        enhanceToolDirectory();
        mountToolFinderCvdAndKeys();
        if (typeof resyncStemBridge === 'function') resyncStemBridge();
    }

    var script = document.createElement('script');
    script.src = 'tool-finder-core.js';
    script.async = false;
    script.addEventListener('load', function () {
        runEnhancements();
    }, { once: true });
    document.head.appendChild(script);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', runEnhancements, { once: true });
    else {
        runEnhancements();
        document.addEventListener('DOMContentLoaded', runEnhancements, { once: true });
    }
})();
