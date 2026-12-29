// Exercise the actual self-contained student file with a controlled clock.
const { JSDOM } = require('jsdom');
function play(forms, form, code = 'P001', date = '2027-09-14', attempts = 6, step = 1300) {
  let saved, now = 1000;
  const page = new JSDOM(forms.packet(form), {
    runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://packet.test/check.html',
    beforeParse(w) {
      w.Blob = class { constructor(parts) { this.text = parts.join(''); } };
      w.URL.createObjectURL = b => { saved = b.text; return 'blob:return'; };
      w.URL.revokeObjectURL = () => {};
      w.HTMLAnchorElement.prototype.click = () => {};
      Object.defineProperty(w.performance, 'now', { value: () => now });
      w.Date.now = () => Date.parse(date + 'T14:00:00Z') + now;
      Object.defineProperty(w, 'Date', { value: class extends w.Date {
        constructor(...args) { super(...(args.length ? args : [Date.parse(date + 'T14:00:00Z') + now])); }
      } });
    }
  });
  try {
    const d = page.window.document;
    const q = sel => d.querySelector(sel);
    function click(sel) {
      if (!q(sel)) throw new Error(sel + ' missing. ' + q('#app').textContent.slice(0, 285));
      q(sel).click();
    }
    [...d.querySelectorAll('button')].find(b => b.textContent === 'Type my study code').click();
    q('#learner-name').value = code;
    [...d.querySelectorAll('button')].find(b => b.textContent === 'Next').click();
    let count = 0;
    for (const item of form.items) {
      if (!item.practice && !count++) click('[data-check-begin]');
      now += step;
      if (item.choices) {
        const choice = [...d.querySelectorAll('[data-mz-word]')].find(b => b.dataset.mzWord === item.answer);
        if (!choice) throw new Error('Missing ' + item.answer + '. ' + q('#app').textContent.slice(0, 330));
        choice.click();
      } else if (item.left != null) click('[data-choice="' + item.answer + '"]');
      else {
        for (const digit of item.answer) click('[data-key="' + (digit === '-' ? 'minus' : digit) + '"]');
        click('[data-key="next"]');
      }
      if (item.practice) click('[data-practice-next]');
      if (count === attempts) break;
    }
    now += form.limit * 1000;
    d.dispatchEvent(new page.window.Event('visibilitychange'));
    click('[data-save-json]');
    const json = saved;
    click('[data-save-csv]');
    return { json, csv: saved };
  } finally { page.window.close(); }
}
module.exports = { play };
