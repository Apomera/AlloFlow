# AlloFlow Document Accessibility MCPB — Consolidated Third-Party Notices

This consolidated notice accompanies the root of the packaged `.mcpb` bundle. Exact digests for `server/vendor/*` remain recorded in `server/vendor/manifest.json` (whose original `server/vendor/THIRD_PARTY_NOTICES.md` is preserved byte-exact).

## Core Server Vendor Assets (`server/vendor/`)

- `pdfjs.min.js`, `pdf.worker.min.js`: `pdfjs-dist@3.11.174`, Apache-2.0.
- `pdf-lib.min.js`: `pdf-lib@1.17.1`, MIT.
- `pako.min.js`: `pako@2.1.0`, MIT.
- `fontkit.umd.min.js`: `@pdf-lib/fontkit@1.1.1`, MIT.
- `axe.min.js`: `axe-core@4.10.2`, Mozilla Public License 2.0.
- `tesseract.min.js`, `tesseract.worker.min.js`: `tesseract.js@5.1.1`, Apache-2.0.
- `tesseract-core-simd-lstm.wasm`, `tesseract-core-simd-lstm.wasm.js`: `tesseract.js-core@5.1.1` (SIMD LSTM build), Apache-2.0.
- `tessdata/eng.traineddata.gz`: `@tesseract.js-data/eng/4.0.0_best_int`, Apache-2.0.
- `epubcheck/`: W3C EPUBCheck `5.3.0`, MIT (maintained by the DAISY Consortium; dependency notices included inside `server/vendor/epubcheck/`).
- `@daisy/ace-cli@1.4.6` (bundled npm runtime): MIT (dependency licenses accompany `node_modules/`).

## Document Remediation Runtime Assets (`assets/runtime_assets/document/`)

- `axe-core-4.12.1`: MPL-2.0.
- `dompurify-3.4.17`: MPL-2.0 OR Apache-2.0.
- `fontkit-1.1.1`: MIT.
- `ibm-ace-3.1.83`: Apache-2.0 (`accessibility-checker-engine`).
- `jszip-3.10.1`: MIT OR GPL-3.0-or-later.
- `mammoth-1.6.0`: BSD-2-Clause.
- `mathmaps/`: Speech Rule Engine mathmaps, Apache-2.0.
- `pako-2.1.0`: MIT.
- `pdfjs-3.11.174`: Apache-2.0.
- `pdf-lib-1.17.1`: MIT.
- `sheetjs-0.20.3`: Apache-2.0.
- `temml-0.10.34`: MIT.
- `tesseract-5.1.1`, `tesseract-core-5.1.1` (both SIMD `tesseract-core-simd-lstm.wasm*` and non-SIMD fallback `tesseract-core-lstm.wasm*`): Apache-2.0.

## Offline Semantic Math (`assets/sre-assets/`)

- Speech Rule Engine `4.1.5` (`sre.js`, `mathmaps/*.json`): Apache-2.0 (see `assets/sre-assets/LICENSE-SPEECH-RULE-ENGINE.txt`).
- Temml `0.14.1` (`temml.min.js`, `Temml-Local.css`, `Temml.woff2`): MIT (see `assets/sre-assets/LICENSE-TEMML.txt`).

## Stage 7 Substitute Fonts (`assets/vendor/fonts/substitutes/`)

Exact per-file byte lengths and SHA-256 digests are listed in `assets/vendor/fonts/substitutes/THIRD_PARTY_NOTICES.md`.

- `LiberationSans-*.ttf` (4 weights): SIL Open Font License 1.1 (Liberation Fonts).
- `Tinos_*.ttf` (4 weights): Apache License 2.0 (Croscore / Tinos).
- `DejaVuSerif*.ttf` (4 weights): Bitstream Vera / DejaVu Fonts License.
- `DejaVuSansMono*.ttf` (4 weights): Bitstream Vera / DejaVu Fonts License.

## Offline PDF/UA Validator (`assets/verapdf/`)

- `verapdf-cli.jar` (16,038,834 bytes, SHA-256 `287cc9c9757f99dcff4a2d39b68268245b48103fb6af443162d5a29df2afa332`): veraPDF CLI, dual-licensed GPL-3.0-or-later / MPL-2.0+ (https://verapdf.org).

## Additional Bundled Browser Libraries (`assets/`)

- `lame.min.js` (lamejs MP3 encoder): LGPL-3.0.
- `playwright@1.60.0`, `jsdom@29.1.0` (non-lean bundles): Apache-2.0 / MIT (full license texts inside `node_modules/`). Puppeteer is replaced by the first-party fail-closed stub `@alloflow/disabled-puppeteer`; Ace runs on Playwright.
