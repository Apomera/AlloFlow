(function () {
    'use strict';

    function initMobileNavigation() {
        var menu = document.getElementById('mobileNav');
        var openButton = document.querySelector('.mobile-menu-btn');
        if (!menu || !openButton) return;
        var closeButton = menu.querySelector('.close-btn');
        var lastFocused = null;
        function items() { return Array.prototype.slice.call(menu.querySelectorAll('a[href], button:not([disabled])')); }
        function setPageInert(inert) {
            document.querySelectorAll('body > *:not(#mobileNav)').forEach(function (element) {
                if (element.tagName === 'SCRIPT') return;
                if (inert) { element.setAttribute('inert', ''); element.setAttribute('data-site-inert', ''); }
                else if (element.hasAttribute('data-site-inert')) { element.removeAttribute('inert'); element.removeAttribute('data-site-inert'); }
            });
        }
        function openMenu() {
            lastFocused = document.activeElement;
            menu.hidden = false;
            menu.classList.add('open');
            menu.setAttribute('aria-hidden', 'false');
            openButton.setAttribute('aria-expanded', 'true');
            document.body.classList.add('site-menu-open');
            setPageInert(true);
            (closeButton || items()[0] || menu).focus();
        }
        function closeMenu(restoreFocus) {
            menu.classList.remove('open');
            menu.hidden = true;
            menu.setAttribute('aria-hidden', 'true');
            openButton.setAttribute('aria-expanded', 'false');
            document.body.classList.remove('site-menu-open');
            setPageInert(false);
            if (restoreFocus !== false && lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
        }
        openButton.addEventListener('click', openMenu);
        if (closeButton) closeButton.addEventListener('click', function () { closeMenu(true); });
        menu.querySelectorAll('a[href]').forEach(function (link) { link.addEventListener('click', function () { closeMenu(false); }); });
        menu.addEventListener('click', function (event) { if (event.target === menu) closeMenu(true); });
        menu.addEventListener('keydown', function (event) {
            if (event.isComposing || event.keyCode === 229) return;
            if (event.key === 'Escape') { event.preventDefault(); closeMenu(true); return; }
            if (event.key !== 'Tab') return;
            var focusables = items();
            if (!focusables.length) return;
            var first = focusables[0];
            var last = focusables[focusables.length - 1];
            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
        });
        document.addEventListener('keydown', function (event) {
            if (menu.hidden || event.isComposing || event.keyCode === 229) return;
            if (event.key === 'Escape') { event.preventDefault(); closeMenu(true); }
        });
        window.addEventListener('resize', function () {
            if (menu.hidden) return;
            var btnStyle = window.getComputedStyle ? window.getComputedStyle(openButton) : null;
            if (btnStyle && btnStyle.display === 'none') closeMenu(false);
        });
        closeMenu(false);
    }

    function hardenExternalLinks() {
        document.querySelectorAll('a[target="_blank"]').forEach(function (link) {
            var values = new Set((link.getAttribute('rel') || '').split(/\s+/).filter(Boolean));
            values.add('noopener'); values.add('noreferrer');
            link.setAttribute('rel', Array.from(values).join(' '));
        });
    }

    function syncReleaseVersion() {
        var nodes = document.querySelectorAll('[data-release-version]');
        if (!nodes.length || typeof window.fetch !== 'function') return;
        fetch('release.json?site-version=' + Date.now(), { cache: 'no-store' })
            .then(function (response) {
                if (!response.ok) throw new Error('release metadata unavailable');
                return response.json();
            })
            .then(function (release) {
                if (!release || typeof release.version !== 'string' || !release.version) return;
                nodes.forEach(function (node) { node.textContent = 'v' + release.version; });
            })
            .catch(function () { /* Keep the bundled fallback version when offline. */ });
    }

    function fallbackCopyText(text) {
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

    function initExampleCopy() {
        var button = document.getElementById('copy-example-source');
        var source = document.getElementById('classroom-example-source');
        var status = document.getElementById('copy-example-status');
        var hasClipboard = Boolean(window.isSecureContext && navigator.clipboard && typeof navigator.clipboard.writeText === 'function');
        var hasFallback = typeof document.execCommand === 'function';
        if (!button || !source || !status || (!hasClipboard && !hasFallback)) return;
        button.hidden = false;
        button.addEventListener('click', async function () {
            if (button.getAttribute('aria-disabled') === 'true') return;
            button.setAttribute('aria-disabled', 'true');
            status.textContent = 'Copying sample text...';
            try {
                var text = source.textContent.trim();
                var copied = false;
                if (hasClipboard) {
                    try {
                        await navigator.clipboard.writeText(text);
                        copied = true;
                    } catch (_clipErr) {
                        copied = fallbackCopyText(text);
                    }
                } else {
                    copied = fallbackCopyText(text);
                }
                status.textContent = copied
                    ? 'Copied. Open AlloFlow and paste the passage into your source.'
                    : 'Copy is unavailable. Download the text file or select and copy the passage above.';
            } catch (error) {
                status.textContent = 'Copy is unavailable. Download the text file or select and copy the passage above.';
            } finally {
                button.removeAttribute('aria-disabled');
            }
        });
    }

    function trackStickyCallToAction() {
        var sticky = document.getElementById('stickyCta');
        if (!sticky || typeof MutationObserver === 'undefined') return;
        var sync = function () { document.body.classList.toggle('has-sticky-cta', sticky.classList.contains('visible')); };
        new MutationObserver(sync).observe(sticky, { attributes: true, attributeFilter: ['class'] });
        sync();
    }

    document.addEventListener('DOMContentLoaded', function () {
        if (window.lucide) window.lucide.createIcons();
        document.querySelectorAll('svg.lucide, i[data-lucide]').forEach(function (icon) {
            if (!icon.hasAttribute('aria-label') && !icon.hasAttribute('aria-labelledby')) {
                icon.setAttribute('aria-hidden', 'true');
            }
        });
        initMobileNavigation();
        hardenExternalLinks();
        syncReleaseVersion();
        trackStickyCallToAction();
        initExampleCopy();
    });

})();
