(function () {
    'use strict';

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
        var tag = target.tagName ? String(target.tagName).toUpperCase() : '';
        return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!target.isContentEditable;
    }

    function getStatusRegion() {
        var existing = document.querySelector('.tool-page-copy-status') || document.getElementById('tool-page-status');
        if (existing) {
            if (!existing.getAttribute('role')) existing.setAttribute('role', 'status');
            if (!existing.getAttribute('aria-live')) existing.setAttribute('aria-live', 'polite');
            if (!existing.getAttribute('aria-atomic')) existing.setAttribute('aria-atomic', 'true');
            return existing;
        }
        var host = document.querySelector('.tool-page-hero .tool-page-actions') || document.querySelector('.tool-page') || document.body;
        if (!host) return null;
        var status = document.createElement('span');
        status.id = 'tool-page-status';
        status.className = 'tool-page-copy-status';
        status.setAttribute('role', 'status');
        status.setAttribute('aria-live', 'polite');
        status.setAttribute('aria-atomic', 'true');
        host.appendChild(status);
        return status;
    }

    function announce(msg) {
        var status = getStatusRegion();
        if (status) status.textContent = String(msg == null ? '' : msg);
    }

    function isCvdActive() {
        return !!(document.documentElement && document.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito');
    }

    function applyCvdPalette(on) {
        var active = !!on;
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
        var next = !isCvdActive();
        applyCvdPalette(next);
        announce(next ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
    }

    function mountCvdToggle() {
        var existing = document.getElementById('tool-page-cvd-toggle') || document.querySelector('[data-cvd-toggle="1"]');
        if (existing) {
            applyCvdPalette(isCvdActive());
            return existing;
        }
        var active = isCvdActive();
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'tool-page-cvd-toggle';
        btn.className = 'tool-page-copy-btn';
        btn.setAttribute('data-cvd-toggle', '1');
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        btn.textContent = active ? 'Colorblind palette: On' : 'Colorblind palette';
        btn.addEventListener('click', toggleCvdPalette);
        var host = document.querySelector('.tool-page-hero .tool-page-actions')
            || document.querySelector('.tool-page-url-actions')
            || document.querySelector('.tool-page')
            || document.body;
        if (host) host.appendChild(btn);
        return btn;
    }

    function applyToolPageCues() {
        var eyebrow = document.querySelector('.tool-page-eyebrow');
        if (eyebrow) eyebrow.setAttribute('data-cvd-cue', 'tool-category');
        var openLink = document.querySelector('.tool-page-open');
        if (openLink) openLink.setAttribute('data-cvd-cue', 'tool-launch');
        var manualLink = document.querySelector('.tool-page-manual');
        if (manualLink) manualLink.setAttribute('data-cvd-cue', 'tool-manual');
        var urlBox = document.querySelector('.tool-page-url');
        if (urlBox) urlBox.setAttribute('data-cvd-cue', 'tool-share-url');
        Array.prototype.forEach.call(document.querySelectorAll('.tool-page-block'), function (sec, idx) {
            sec.setAttribute('data-cvd-cue', 'tool-section-' + (idx + 1));
        });
    }

    function fallbackCopy(text) {
        var prevFocus = document.activeElement;
        var area = null;
        var copied = false;
        try {
            area = document.createElement('textarea');
            area.value = text;
            area.setAttribute('readonly', '');
            area.setAttribute('aria-hidden', 'true');
            area.tabIndex = -1;
            area.style.position = 'fixed';
            area.style.left = '-9999px';
            area.style.top = '0';
            document.body.appendChild(area);
            area.select();
            copied = Boolean(document.execCommand && document.execCommand('copy'));
        } catch (_err) {
            copied = false;
        } finally {
            if (area && area.parentNode) area.parentNode.removeChild(area);
            try {
                if (prevFocus && prevFocus !== document.body && typeof prevFocus.focus === 'function') {
                    prevFocus.focus({ preventScroll: true });
                }
            } catch (_f) {
                try { prevFocus.focus(); } catch (_f2) {}
            }
        }
        return copied;
    }

    function copyText(text) {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            return navigator.clipboard.writeText(text).then(function () {
                return true;
            }, function () {
                return fallbackCopy(text);
            });
        }
        return Promise.resolve(fallbackCopy(text));
    }

    function enhanceShareLink() {
        var urlBox = document.querySelector('.tool-page-url');
        if (!urlBox || urlBox.querySelector('.tool-page-copy-btn:not([data-cvd-toggle])')) return;
        var code = urlBox.querySelector('code');
        var url = code ? String(code.textContent || '').trim() : '';
        if (!url) return;

        var heading = document.querySelector('.tool-page-hero h1');
        var toolName = heading ? String(heading.textContent || '').trim() : 'this tool';

        var actions = document.createElement('span');
        actions.className = 'tool-page-url-actions';

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tool-page-copy-btn';
        btn.setAttribute('data-cvd-cue', 'tool-copy-link');
        btn.textContent = 'Copy Cloudflare link';
        btn.setAttribute('aria-label', 'Copy Cloudflare link for ' + toolName);

        var status = document.createElement('span');
        status.className = 'tool-page-copy-status';
        status.setAttribute('role', 'status');
        status.setAttribute('aria-live', 'polite');
        status.setAttribute('aria-atomic', 'true');

        btn.addEventListener('click', function () {
            if (btn.getAttribute('aria-disabled') === 'true') return;
            btn.setAttribute('aria-disabled', 'true');
            status.textContent = '';
            copyText(url).then(function (ok) {
                status.textContent = ok
                    ? 'Copied Cloudflare link for ' + toolName + '.'
                    : 'Copy unavailable. Select and copy the link above.';
            }).finally(function () {
                btn.removeAttribute('aria-disabled');
            });
        });

        actions.appendChild(btn);
        actions.appendChild(status);
        urlBox.appendChild(actions);
    }

    function scrollHashTarget() {
        var raw = String((window.location && window.location.hash) || '').replace(/^#/, '');
        if (!raw) return;
        var target = null;
        try { target = document.getElementById(decodeURIComponent(raw)); } catch (_) {}
        if (target) scrollIntoViewRespectingMotion(target, { block: 'start' });
    }

    function wireKeyboardAndMotion() {
        if (!document.documentElement || document.documentElement.getAttribute('data-tool-page-wired') === '1') return;
        document.documentElement.setAttribute('data-tool-page-wired', '1');
        window.addEventListener('hashchange', scrollHashTarget);
        document.addEventListener('keydown', function (ev) {
            if (!ev || ev.defaultPrevented || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
            if (ev.key === 'Escape') {
                var openDetails = document.querySelectorAll('details[open]');
                if (openDetails && openDetails.length) {
                    var lastDet = openDetails[openDetails.length - 1];
                    ev.preventDefault();
                    lastDet.open = false;
                    var sum = lastDet.querySelector('summary');
                    if (sum) {
                        scrollIntoViewRespectingMotion(sum, { block: 'nearest' });
                        try { sum.focus(); } catch (_) {}
                    }
                    announce('Closed details panel.');
                    return;
                }
                var status = document.querySelector('.tool-page-copy-status');
                if (status && status.textContent) {
                    ev.preventDefault();
                    status.textContent = '';
                }
                return;
            }
            if (!isEditableTarget(ev.target) && String(ev.key || '').toLowerCase() === 'c') {
                ev.preventDefault();
                toggleCvdPalette();
            }
        });
    }

    function initToolPage() {
        enhanceShareLink();
        mountCvdToggle();
        applyToolPageCues();
        wireKeyboardAndMotion();
        scrollHashTarget();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initToolPage);
    } else {
        initToolPage();
    }
})();
