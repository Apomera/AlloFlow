(() => {
    'use strict';
    const editor = document.getElementById('teacher-note');
    const print = document.getElementById('print-note');
    print.addEventListener('click', () => window.print());
    print.hidden = false;
    const fields = Array.from(editor.querySelectorAll('[data-note]'));
    function preview() {
        for (const field of fields) {
            document.getElementById(field.dataset.note).textContent = field.value.trim();
        }
    }
    editor.addEventListener('input', preview);
    document.getElementById('clear-note').addEventListener('click', () => {
        for (const field of fields) field.value = '';
        preview();
        fields[0].focus();
    });
    window.addEventListener('beforeprint', preview);
    window.addEventListener('pageshow', preview);
    editor.hidden = false;
    preview();
})();
