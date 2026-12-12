(() => {
    'use strict';
    const choice = document.querySelector('#role-choice');
    const stories = document.querySelectorAll('.role-story');
    const showRole = () => {
        stories.forEach((story, i) => { story.hidden = i !== choice.selectedIndex; });
    };
    choice.addEventListener('change', showRole);
    window.addEventListener('pageshow', showRole);
    showRole();
    choice.parentElement.hidden = false;

    document.querySelectorAll('.role-preview').forEach(link => {
        link.addEventListener('click', event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            const tab = document.getElementById('tutorial-tab-' + link.dataset.tutorial);
            if (!tab) return;
            event.preventDefault();
            document.querySelector('.cycle-audio').pause();
            tab.click();
            // Changing tabs already starts the new clip if the player was open.
            document.querySelector('#video-poster')?.click();
            document.querySelector('#video-container').scrollIntoView({ block: 'center' });
        });
    });
    document.querySelector('.cycle-audio').addEventListener('play', () => {
        document.querySelector('#video-container video')?.pause();
    });
    const bilingual = document.querySelector('#bilingual-reading');
    const openTranslation = () => {
        if (location.hash === '#bilingual-reading') bilingual.open = true;
    };
    document.querySelector('a[href="#bilingual-reading"]').addEventListener('click', () => { bilingual.open = true; });
    window.addEventListener('hashchange', openTranslation);
    openTranslation();

    const feedback = [
        'That is precipitation (3). Rain adds water to the puddle. Try again.',
        'Yes! Evaporation (1) changes liquid water into a gas. Where might the water go next?',
        'That is condensation (2). Look for the change from a liquid to a gas. Try again.'
    ];
    const check = document.querySelector('.cycle-check');
    const answers = check.querySelectorAll('button');
    answers.forEach(button => {
        button.addEventListener('click', () => {
            answers.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
            check.querySelector('p').textContent = feedback[button.dataset.answer];
        });
        button.setAttribute('aria-pressed', 'false');
    });
    check.hidden = false;
})();
