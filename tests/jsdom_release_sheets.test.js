import { describe, expect, it } from 'vitest';

function box(css = 'p{color:red}') {
  const div = document.createElement('div');
  div.innerHTML = '<section><style>' + css + '</style><p>a</p><style>b{}</style></section>';
  document.body.appendChild(div);
  return div;
}

describe('jsdom removed-subtree style sheets are freed (tests/helpers/jsdom_release_sheets.js)', () => {
  it('frees sheets on removeChild / remove / innerHTML / textContent / replaceChildren / replaceWith', () => {
    const base = document.styleSheets.length;
    const a = box(); expect(document.styleSheets.length).toBe(base + 2);
    document.body.removeChild(a); expect(document.styleSheets.length).toBe(base);
    const b = box(); b.remove(); expect(document.styleSheets.length).toBe(base);
    const c = box(); c.innerHTML = ''; expect(document.styleSheets.length).toBe(base); c.remove();
    const d = box(); d.textContent = 'x'; expect(document.styleSheets.length).toBe(base); d.remove();
    const e = box(); e.replaceChildren(); expect(document.styleSheets.length).toBe(base); e.remove();
    const f = box(); f.replaceWith(document.createElement('span')); expect(document.styleSheets.length).toBe(base);
    document.body.replaceChildren();
    expect(document.styleSheets.length).toBe(base);
  });
  it('keeps a removed subtree intact, in order, and re-attaching it restores the sheets', () => {
    const base = document.styleSheets.length;
    const a = box('p{color:blue}');
    const before = a.innerHTML;
    a.remove();
    expect(a.innerHTML).toBe(before);
    expect(document.styleSheets.length).toBe(base);
    document.body.appendChild(a);
    expect(document.styleSheets.length).toBe(base + 2);
    expect(getComputedStyle(a.querySelector('p')).color).toBe('rgb(0, 0, 255)');
    a.remove();
  });
  it('leaves styles in the document head and connected styles alone', () => {
    const s = document.createElement('style'); s.textContent = 'i{}'; document.head.appendChild(s);
    const base = document.styleSheets.length;
    const other = document.createElement('div'); document.body.appendChild(other); other.remove();
    expect(document.styleSheets.length).toBe(base);
    s.remove();
    expect(document.styleSheets.length).toBe(base - 1);
  });
});
