// Short local typing practice. The shared reader is optional. Feedback is text only.
(function () {
  'use strict';

  var sets = {
    words: ['sun', 'shell', 'ocean'],
    home: ['I need a bus pass.', 'Is this my stop?', 'Thank you for your help.'],
    work: ['I can start today.', 'My shift begins at 9.', 'Can we meet on Friday?']
  };
  function find(id) { return document.getElementById('typing-' + id); }
  var entry = find('entry');
  var selector = find('set');
  var model = find('model');
  var check = find('check');
  var clear = find('clear');
  var feedback = find('feedback');
  var index = 0;

  function resetEntry() {
    entry.value = '';
    entry.readOnly = false;
    entry.removeAttribute('aria-invalid');
    feedback.textContent = '';
    check.textContent = 'Check my line';
    clear.hidden = false;
  }

  function showLine(n) {
    var lines = sets[selector.value];
    index = n % lines.length;
    find('step').textContent = 'Line ' + (index + 1) + ' of ' + lines.length;
    model.textContent = lines[index];
    resetEntry();
  }

  function hint(ch) {
    if (ch === ' ') return 'a space';
    if (ch === '.') return 'a period';
    if (ch === '?') return 'a question mark';
    if (/[0-9]/.test(ch)) return 'the number ' + ch;
    return (/[A-Z]/.test(ch) ? 'capital ' : 'lowercase ') + ch;
  }

  function checkLine() {
    if (entry.readOnly) {
      showLine(index + 1);
      entry.focus();
      return;
    }
    var expected = model.textContent;
    var typed = entry.value;
    var i = 0;
    while (i < expected.length && typed[i] === expected[i]) i += 1;
    if (typed === expected) {
      var done = index === sets[selector.value].length - 1;
      entry.readOnly = true;
      entry.removeAttribute('aria-invalid');
      feedback.textContent = done ? 'You matched all three lines! Choose a new set or try this one again.' : 'That matches! You can go to the next line.';
      check.textContent = done ? 'Practice again' : 'Next line';
      clear.hidden = true;
      check.focus();
      return;
    }
    entry.setAttribute('aria-invalid', 'true');
    entry.focus();
    entry.setSelectionRange(i, i === expected.length ? typed.length : i + 1);
    feedback.textContent = i === expected.length ? 'You matched the line. Delete the extra text at the end.' :
      (i === typed.length ? 'Type ' : 'Check character ' + (i + 1) + '. Use ') + hint(expected[i]) + (i === typed.length ? ' next.' : ' here.');
  }

  selector.addEventListener('change', function () { showLine(0); });
  clear.addEventListener('click', function () { resetEntry(); entry.focus(); });
  check.addEventListener('click', checkLine);
  entry.addEventListener('input', function () {
    entry.removeAttribute('aria-invalid');
    feedback.textContent = '';
  });
  entry.addEventListener('keydown', function (event) {
    if (event.key === 'Enter' && !event.isComposing && !event.repeat) {
      event.preventDefault();
      checkLine();
    }
  });
  if (window.AlloPacketPage && !window.AlloPacketPage.isOfflineOnly() && window.location.protocol !== 'file:') {
    find('more').hidden = false;
  }
  showLine(0);
})();
