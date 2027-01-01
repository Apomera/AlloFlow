'use strict';

// Source for the Grade 2 concept-sort WebPs. Render the 768px SVG on a canvas
// at its native size with image/webp quality 0.93. The full number, its units
// and the description stay together. No category or selected digit is passed in.
function baseTen(n) {
  if (!Number.isInteger(n) || n < 1 || n > 999) throw Error('Expected a whole number from 1 to 999');
  const hundreds = Math.floor(n / 100), tens = Math.floor(n / 10) % 10, ones = n % 10;
  const cols = Math.ceil(Math.sqrt(hundreds)), rows = Math.ceil(hundreds / (cols || 1));
  const looseCols = Math.min(2, ones), looseRows = Math.ceil(ones / 2);
  const blocks = [];
  const add = (x, y, w, h, color, border) => {
    const count = w * h;
    const units = [];
    for (let i = 0; i < count; i++) {
      units.push(`<rect data-unit="1" x="${i%w*10+.6}" y="${Math.floor(i/w)*10+.6}" width="8.8" height="8.8" rx=".45"/>`);
    }
    blocks.push(`<g transform="translate(${x} ${y})" data-block="${count}" fill="${color}"><rect width="${w*10}" height="${h*10}" fill="#fffdf7" rx="1.2" stroke="${border}" stroke-width="1.4"/>${units.join('')}</g>`);
  };
  // Each unit is 10 wide. Leave space between flats, between places,
  // and after every fifth rod so the smaller groups can be counted.
  const looseHeight = looseRows * 21 - 11;
  const h = Math.max(rows * 116 - 16, tens ? 100 : 0, looseHeight);
  let width = 0;
  if (hundreds) {
    for (let i = 0; i < hundreds; i++) add(i % cols * 116, Math.floor(i / cols) * 116, 10, 10, '#447fa7','#204f76');
    width = cols*116-16;
  }
  if (tens) {
    if (width) width += 28;
    for (let i = 0; i < tens; i++) add(width + i * 18 + (i >= 5 ? 6 : 0), (h - 100) / 2, 1, 10, '#267875','#154f4e');
    width += tens * 18 - 8 + (tens > 5 ? 6 : 0);
  }
  if (ones) {
    if (width) width += 28;
    for (let i = 0; i < ones; i++) add(width + i % 2 * 21, (h - looseHeight) / 2 + Math.floor(i / 2) * 21, 1, 1, '#e9a128','#8d4c0c');
    width += looseCols * 21 - 11;
  }
  const box = Math.max(width, h) * 1.099;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="768" height="768" viewBox="${(width-box)/2} ${(h-box)/2} ${box} ${box}"><rect x="${-box}" y="${-box}" width="${box*3}" height="${box*3}" fill="#fffcf6"/>${blocks.join('')}</svg>`;
  const label = (num,singular,plural) => num ? `${num} ${num===1?singular:plural}` : '';
  const groups = [label(hundreds,'flat of 100 squares','flats of 100 squares'),label(tens,'rod of 10 squares','rods of 10 squares'),label(ones,'loose square','loose squares')].filter(Boolean);
  const last = groups.pop();
  const alt = 'Base-ten blocks show ' + (groups.length ? groups.join(', ') + ' and ' : '') + last + '.';
  return { svg, alt };
}

module.exports = baseTen;
if (require.main === module) process.stdout.write(baseTen(Number(process.argv[2])).svg + '\n');
