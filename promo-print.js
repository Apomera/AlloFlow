(() => {
    'use strict';
    document.querySelectorAll('[data-print]').forEach((button) => {
        button.addEventListener('click', () => window.print());
    });

    const deck = document.querySelector('[data-briefing-deck]');
    if (!deck) return;
    const slides = Array.from(deck.querySelectorAll('section'));
    const previous = deck.querySelector('#previous');
    const next = deck.querySelector('#next');
    const status = deck.querySelector('[role="status"]');
    const controls = deck.querySelector('footer');
    if (!slides.length || !previous || !next || !status || !controls) return;
    let current = 0;
    function show(index, moveFocus) {
        current = Math.max(0, Math.min(index, slides.length - 1));
        slides.forEach((slide, i) => { slide.hidden = i !== current; });
        status.textContent = 'Slide ' + (current + 1) + ' of ' + slides.length;
        previous.disabled = current === 0;
        next.disabled = current === slides.length - 1;
        if (moveFocus) {
            const heading = slides[current].firstElementChild;
            if (heading) {
                heading.tabIndex = -1;
                heading.focus();
            }
        }
    }
    previous.addEventListener('click', () => show(current - 1, true));
    next.addEventListener('click', () => show(current + 1, true));
    document.addEventListener('keydown', (event) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === 'ArrowRight' && current < slides.length - 1) show(current + 1, true);
        if (event.key === 'ArrowLeft' && current > 0) show(current - 1, true);
    });
    show(0, false);
    controls.hidden = false;
})();
