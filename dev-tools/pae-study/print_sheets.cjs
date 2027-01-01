'use strict';

// The on-screen chooser contains the document H1. It is hidden in print,
// so each stand-alone sheet needs its own top-level heading in the PDF.
// Leave the original tags in place for the sheet-specific print styles.
module.exports = async function printSheets(page) {
  await page.evaluate(() => {
    for (const el of document.querySelectorAll('.sheet h2, .sheet h3')) {
      el.setAttribute('aria-level', el.tagName === 'H2' ? '1' : '2');
    }
  });
  return page.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
};
