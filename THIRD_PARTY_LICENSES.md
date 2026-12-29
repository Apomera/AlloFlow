# Third-Party Licenses & Notices

AlloFlow itself is licensed under the **GNU Affero General Public License v3.0**
(see [`LICENSE`](./LICENSE)). It is built on the open-source work listed below.
This file is the consolidated NOTICES surface that backs the in-app
**About → Open Source** tab (the live, human-facing attribution list, defined in
`view_info_modal_source.jsx` → `OSS_CREDITS`). Keep the two in sync when a runtime
dependency is added or removed — `dev-tools/check_oss_credits.cjs` enforces this.

Each entry below carries the dependency's **own copyright notice**, reproduced so
that the notice-retention condition of the permissive licenses (MIT, BSD, ISC) and
the attribution requirements of the copyleft and Creative Commons licenses are met
directly in this file — not by pointing elsewhere.

## Full license texts ship with the source

The complete, verbatim text of every non-trivial license used here is bundled in
the [`licenses/`](./licenses) directory, so the attribution travels with the code
even offline (this matters for the **School Box** desktop app, which is designed to
run with no internet):

| License | Bundled text |
|---|---|
| Apache-2.0 | [`licenses/Apache-2.0.txt`](./licenses/Apache-2.0.txt) |
| MPL-2.0 | [`licenses/MPL-2.0.txt`](./licenses/MPL-2.0.txt) |
| SIL OFL-1.1 | [`licenses/OFL-1.1.txt`](./licenses/OFL-1.1.txt) |
| GPL-2.0 | [`licenses/GPL-2.0.txt`](./licenses/GPL-2.0.txt) |
| GPL-3.0 | [`licenses/GPL-3.0.txt`](./licenses/GPL-3.0.txt) |
| LGPL-2.1 | [`licenses/LGPL-2.1.txt`](./licenses/LGPL-2.1.txt) |
| LGPL-3.0 | [`licenses/LGPL-3.0.txt`](./licenses/LGPL-3.0.txt) |
| CC BY 4.0 | [`licenses/CC-BY-4.0.txt`](./licenses/CC-BY-4.0.txt) |
| CC BY-SA 4.0 | [`licenses/CC-BY-SA-4.0.txt`](./licenses/CC-BY-SA-4.0.txt) |
| CC0 1.0 | [`licenses/CC0-1.0.txt`](./licenses/CC0-1.0.txt) |
| WordNet License (Princeton WordNet 3.1) | [`licenses/Princeton-WordNet-3.1-LICENSE.txt`](./licenses/Princeton-WordNet-3.1-LICENSE.txt) |
| ODbL 1.0 (OpenStreetMap data) | [`vendor/skyschool-cities/ODbL-1.0.txt`](./vendor/skyschool-cities/ODbL-1.0.txt) |

The short permissive licenses (MIT, ISC, BSD-2-Clause, BSD-3-Clause) are reproduced
in full at the end of this file; each dependency's specific copyright line is in its
row below.

> Note: hosted AI features use the provider configured in AlloFlow — for example,
> Gemini (and optionally Imagen), OpenAI, Claude, or an OpenAI-compatible endpoint.
> These are services, not bundled software, and are governed by the selected
> provider's terms rather than an open-source license. See About → Privacy for
> configuration-dependent data-handling details.

## How the copyleft dependencies are used (compliance posture)

- **Copyleft engines loaded at runtime** — liblouis (library and tables
  LGPL-2.1+; the liblouis-js `easy-api.js` wrapper GPL-3.0) and the eSpeak NG
  phonics engine (GPL-3.0) are fetched at runtime from their **own upstream
  distributions** on jsDelivr. The **Piper and Kokoro speech engines are
  self-hosted**: `app/runtime_assets/engine/` serves their WebAssembly and data
  files byte-identical to the jsDelivr originals (sha384 pins in
  `engine_runtime_provenance.json`), and their JavaScript re-bundled into single
  files by `dev-tools/build_browser_runtime_graphs.cjs` (esbuild; Node-only
  branches replaced by stubs). Both speech bundles contain **eSpeak NG
  (GPL-3.0-or-later) compiled to WebAssembly** — in Piper's `piper_phonemize`
  build and in Kokoro's phonemizer. Their complete corresponding source is at the
  URLs below.
- **GPLv2 simulations run in iframes** — CircuitJS1 (GPLv2) and PhET (GPLv3 code)
  are embedded as **separate programs in isolated iframes**, i.e. mere aggregation.
  They must stay iframe-isolated and never be statically linked into the AGPL app;
  GPLv2-only code linked into an AGPLv3 work would be a license conflict.
- **The one vendored copyleft binary** — `ffmpeg-core.wasm` (GPL-2.0-or-later) is
  shipped unmodified with its version and source pointer; see
  [`video_studio/vendor/ffmpeg/THIRD_PARTY_NOTICES.md`](./video_studio/vendor/ffmpeg/THIRD_PARTY_NOTICES.md)
  and the Apache/GPL NOTICES section below.
- **veraPDF** is dual-licensed **GPLv3+ / MPLv2**; AlloFlow **elects the MPL-2.0**
  option for it.
- **Share-alike content** — Mulberry Symbols (3.6.1), OpenMoji (17.0.0), Wiktionary data, the NAWL
  word list and the HYG star catalog are **CC BY-SA 4.0**; the OpenStreetMap city
  data in SkySchool is **ODbL 1.0** (attribution and share-alike for the database).
  The shared offline symbol bank (`symbol_bank.js`, combining `word_sounds_symbols_en.js`
  and `reading_symbols_ext_en.js` with `reading_symbols/en-ext-*.json` shards) serves
  Mulberry Symbols and OpenMoji offline across Reading, Symbol Studio, and Packets AAC.
  When a teacher exports an AAC board or material that incorporates them, the
  incorporated symbols/text remain under CC BY-SA and any adaptation of them must be
  shared alike, with attribution preserved. AlloFlow uses them as-is and credits the
  source per item.
- **Optional non-commercial pictograms (ARASAAC, free builds only)** — When a free
  deployment explicitly sets `ALLOFLOW_ALLOW_NC_SYMBOLS = true`, `symbol_bank.js` may
  query the ARASAAC API (`https://arasaac.org`, Sergio Palao / Government of Aragon) as
  an online miss fallback. ARASAAC pictograms are licensed under **CC BY-NC-SA 4.0**
  (non-commercial). They are never bundled in offline packets or commercial builds, and
  whenever displayed or exported they carry the notice: *"Not for sale: contains ARASAAC
  pictures licensed for non-commercial use."*

## Modifications to third-party components

AlloFlow integrates the components above **as libraries, through their public
APIs, or as unmodified vendored upstream builds** — it does not maintain forks
that change their source. Some concrete cases:

- **The Whiteboard** mounts an **unmodified** Excalidraw (loaded from jsDelivr) and
  wraps it with AlloFlow's own UI and graphic-organizer templates; Excalidraw's own
  code is not altered.
- **Vendored minified copies** — lamejs (`lame.min.js`), iframe-phone
  (`data_lab/vendor/iframe-phone.js`), A-Frame (`immersive_geometry/vendor/aframe.min.js`),
  and Temml (`sre-assets/temml.min.js`, `Temml-Local.css`, and `Temml.woff2`) — are upstream release builds. Each carries its
  original copyright/license banner at the top of the file (restored where an earlier
  minification step had stripped it, so the notice travels with the code).
- **FFmpeg** (`video_studio/vendor/ffmpeg/`) is the unmodified upstream `@ffmpeg/core`
  build; see its `THIRD_PARTY_NOTICES.md`.
- **Grist Desktop and Grist Core** are used as separately managed, unmodified
  upstream programs. AlloFlow downloads the pinned Grist Desktop v0.3.13
  distribution on first use or connects to a separately administered Grist Core
  server; AlloFlow does not maintain a fork of either project.

Because none of these components is modified, no per-file "changed" notices are
triggered. **Policy if that ever changes:** a component that AlloFlow forks or
edits at the source level must carry the modification notice its license requires,
recorded here —

- **Apache-2.0 §4(b)** — modified files must carry prominent notices stating they were changed.
- **GPL / LGPL / AGPL** — modified files must carry a notice of the change and its date, and the modified source must be made available.
- **CC BY / CC BY-SA** — the attribution must indicate that changes were made (CC BY-SA adaptations stay under CC BY-SA).
- **SIL OFL-1.1** — a modified font must be renamed and must not use the original's Reserved Font Name.

**lamejs (LGPL-3.0)** is used as a library: it is loaded dynamically and can be
replaced with a compatible build. Its complete corresponding source is at
https://github.com/zhuker/lamejs and the full license text is in
[`licenses/LGPL-3.0.txt`](./licenses/LGPL-3.0.txt).

## Optional media sources and Video Studio policy

Video Studio may link to optional media-discovery sources, but those sites are
not bundled dependencies unless a specific asset is included in this repository.
Each video project can store per-asset title, creator, source URL, license,
modification status, and attribution text in `media_credits.json` /
`media_credits.txt`.

| Source | How to treat it in an AGPL-3.0 project |
|---|---|
| [Openverse](https://openverse.org) | Search/index for openly licensed media. Verify and record the actual asset license from the source page. |
| [Wikimedia Commons](https://commons.wikimedia.org) | Prefer public domain, CC0, or CC BY files. Follow the file page attribution and share-alike requirements when present. |
| [Freesound](https://freesound.org) | Prefer CC0 or CC BY sounds. CC BY-NC/noncommercial sounds should not be treated as safe for general redistribution or commercial/public sharing. |
| [Pixabay](https://pixabay.com) | Free stock under Pixabay's custom Content License, not open source/open content. Do not bundle Pixabay assets as a reusable stock library in the AGPL source. |

Future local studio-sound candidates such as [RNNoise](https://github.com/xiph/rnnoise)
(BSD-3-Clause), [DeepFilterNet](https://github.com/Rikorose/DeepFilterNet)
(MIT/Apache-2.0), and [whisper.cpp](https://github.com/ggml-org/whisper.cpp)
(MIT) should be added here and in `OSS_CREDITS` only when they are actually
bundled, with their notices and source links preserved.

---

## Dependency inventory

The **Copyright** column reproduces each project's own notice (from its LICENSE /
NOTICE, or, for projects that keep the notice in source headers, the copyright
holder those headers state). Where a range ends in "present," the upstream notice
uses an open range.

### App framework
| Library | Used for | License | Copyright |
|---|---|---|---|
| [React & React DOM](https://react.dev) | UI framework (app + Whiteboard window) | MIT | Copyright (c) Meta Platforms, Inc. and affiliates. |
| [Lucide](https://lucide.dev) | icon set | ISC | Copyright (c) 2020 Lucide Contributors; portions (c) 2013-present Cole Bemis (Feather, MIT) |
| [Tailwind CSS](https://tailwindcss.com) | styling | MIT | Copyright (c) Tailwind Labs, Inc. |
| [Blockly](https://developers.google.com/blockly) | accessible visual block coding | Apache-2.0 | Copyright Google LLC and Blockly contributors |
| [Firebase JS SDK](https://firebase.google.com) | sign-in & class sync | Apache-2.0 | Copyright (c) Google LLC |

### Documents, PDF & accessibility
| Library | Used for | License | Copyright |
|---|---|---|---|
| [pdf.js](https://mozilla.github.io/pdf.js/) | reading & rendering PDFs | Apache-2.0 | Copyright (c) Mozilla Foundation and pdf.js contributors |
| [pdf-lib](https://pdf-lib.js.org) | building accessible PDFs | MIT | Copyright (c) 2019 Andrew Dillon |
| [fontkit](https://github.com/foliojs/fontkit) | embedding fonts in PDFs | MIT | Copyright (c) 2014 Devon Govett |
| [Tesseract.js](https://tesseract.projectnaptha.com) | OCR of scanned handouts | Apache-2.0 | Copyright (c) 2015 Kevin Kwok and Jerome Wu |
| [veraPDF](https://verapdf.org) | PDF/UA-1 conformance checks | GPLv3+ / MPLv2 (AlloFlow elects MPL-2.0) | Copyright (c) veraPDF Consortium |
| [Apache PDFBox](https://pdfbox.apache.org) | PDF parsing inside veraPDF | Apache-2.0 | Copyright 2014 The Apache Software Foundation (see NOTICE below) |
| [CheerpJ](https://cheerpj.com) | runs the veraPDF engine in the browser (`verapdf/verapdf_validator.html`); the CheerpJ 3.1 runtime loads from LeaningTech's own CDN (`cjrtnc.leaningtech.com`) and is not shipped by AlloFlow | **Proprietary — not open source.** CheerpJ's licensing terms (cheerpj.com/docs/licensing) make it free for personal, educational and hobby use and for non-commercial open-source projects that load it from the CheerpJ CDN with a "Built with CheerpJ" credit; business use needs a paid licence | © Leaning Technologies Ltd. Built with CheerpJ |
| [mathml2omml](https://github.com/fiduswriter/mathml2omml) | converting MathML to Word equations (OMML) in .docx export; v0.5.0 loaded at runtime from jsDelivr, unmodified | LGPL-3.0-or-later ([`licenses/LGPL-3.0.txt`](./licenses/LGPL-3.0.txt)) | Copyright (c) Johannes Wilm / Fidus Writer (package author) |
| [SheetJS Community Edition](https://sheetjs.com) | reading spreadsheets (.xlsx/.xls/.csv) for import and Lumen; v0.20.3 self-hosted unmodified at `app/runtime_assets/document/sheetjs-0.20.3/` | Apache-2.0 | (C) 2013-present SheetJS (the file's own banner) |
| [axe-core](https://github.com/dequelabs/axe-core) | accessibility rule checks | MPL-2.0 | Copyright (c) Deque Systems, Inc. |
| [IBM Equal Access](https://github.com/IBMa/equal-access) | second accessibility checker | Apache-2.0 | Copyright (c) IBM Corp. |
| [DOMPurify](https://github.com/cure53/DOMPurify) | HTML sanitizing | Apache-2.0 / MPL-2.0 | Copyright (c) 2015 Dr.-Ing. Mario Heiderich, Cure53 |
| [Harper](https://writewithharper.com) | grammar & spelling checks; v2.4.0 runtime vendored under `vendor/harper/2.4.0/` | Apache-2.0 ([vendored license](./vendor/harper/2.4.0/LICENSE)) | Copyright 2024 Elijah Potter |
| [Free Dictionary API](https://dictionaryapi.dev) | word definitions/pronunciation | API free; data CC BY-SA (Wiktionary) | Definitions © Wiktionary contributors (CC BY-SA) |
| [Wiktionary](https://www.wiktionary.org/) reviewed lexical pilot | Small, locally bundled English/French/Spanish word-family, cognate, borrowing, and false-friend records in `lexical_graph_module.js`; each relationship retains its source record URL, review date, and attribution | CC BY-SA 4.0 | © Wiktionary contributors; AlloFlow's reviewed subset and relationship annotations are distributed under CC BY-SA 4.0, with changes identified in the dataset manifest |
| [liblouis](https://liblouis.io) | UEB Grade 2 braille (.brf) translation; loaded at runtime from jsDelivr, unmodified: the liblouis C library compiled to JavaScript (`liblouis-build@3.2.0-rc`, tables `unicode.dis` + `en-ueb-g2.ctb`) and the liblouis-js `easy-api.js` wrapper (`liblouis@0.4.0`) | LGPL-2.1-or-later (library and tables; [`licenses/LGPL-2.1.txt`](./licenses/LGPL-2.1.txt)) / GPL-3.0 (liblouis-js wrapper; [`licenses/GPL-3.0.txt`](./licenses/GPL-3.0.txt)) | Copyright (c) liblouis contributors; `en-ueb-g2.ctb` (C) 2004-2008 ViewPlus Technologies, Inc., (C) 2004-2006 JJB Software, Inc., (C) 2016 American Printing House for the Blind, Inc., (C) 2016 Joseph Lee; liblouis-js by Reiner Dolp |
| [Open Board Format (OBF/OBZ)](https://www.openboardformat.org) | AAC board interchange (Symbol Studio) | open specification | © Open AAC / CoughDrop |
| [Mulberry Symbols](https://mulberrysymbols.org) | validated AAC symbol set (Symbol Studio); v3.6.1 vendored in `data/vendor/mulberry/` as the offline pictures for the glossary, Word Sounds, Math Fluency and word practice | CC BY-SA 4.0 ([`licenses/CC-BY-SA-4.0.txt`](./licenses/CC-BY-SA-4.0.txt)) | Copyright 2018-2026 Steve Lee (share-alike; see note above) |
| [OpenMoji](https://openmoji.org) | second offline picture set (glossary, Word Sounds, Math Fluency, word practice); v17.0.0 vendored in `data/vendor/openmoji/`, SVGs converted to the picture bank | CC BY-SA 4.0 ([`licenses/CC-BY-SA-4.0.txt`](./licenses/CC-BY-SA-4.0.txt)) | All emojis designed by OpenMoji – the open-source emoji and icon project (HfG Schwäbisch Gmünd and contributors). License: CC BY-SA 4.0 |
| [Global Symbols](https://globalsymbols.com) | open symbol-search service | platform free; symbols under own licenses | © Global Symbols CIC |
| [KaTeX](https://katex.org) | math typesetting | MIT | Copyright (c) 2013-2020 Khan Academy and other contributors |
| [Temml](https://temml.org) | LaTeX → MathML | MIT | Copyright (c) 2020 Ron Kok |
| [Speech Rule Engine](https://github.com/Speech-Rule-Engine/speech-rule-engine) | spoken math | Apache-2.0 | Copyright 2014-2018 Volker Sorge; 2019-present the MathJax Consortium |
| [MathLive](https://mathlive.io) | accessible equation editor | MIT | Copyright (c) 2017-present Arno Gourdol |
| [Prism](https://prismjs.com) | code syntax highlighting | MIT | Copyright (c) 2012 Lea Verou |
| [mammoth.js](https://github.com/mwilliamson/mammoth.js) | importing Word documents | BSD-2-Clause | Copyright (c) 2013 Michael Williamson |
| [docx](https://docx.js.org) | Word (.docx) export | MIT | Copyright (c) 2016 Dolan Miu |
| [PptxGenJS](https://gitbrent.github.io/PptxGenJS/) | PowerPoint (.pptx) export | MIT | Copyright (c) 2015-2022 Brent Ely |
| [H5P](https://h5p.org) | export to the H5P open content format (quizzes, flashcards, glossaries); the destination H5P installation provides the official H5P libraries — AlloFlow writes the `.h5p` archive but does not bundle or redistribute H5P's runtime | open content format (H5P core & content-type libraries are MIT) | Copyright (c) Joubel AS and the H5P community |
| [JSZip](https://stuk.github.io/jszip/) | packaging multi-file exports | MIT / GPLv3 (AlloFlow uses MIT) | Copyright (c) 2009-2016 Stuart Knightley, David Duponchel, Franz Buchinger, António Afonso |
| [pako](https://github.com/nodeca/pako) | zlib compression | MIT | Copyright (C) 2014-2017 by Vitaly Puzrin and Andrey Tupitsin |

| [Apache Arrow](https://arrow.apache.org) | columnar data protocol bundled with DuckDB-Wasm | Apache-2.0 | Copyright (c) Apache Software Foundation |

### Math, science & simulations
| Library | Used for | License | Copyright |
|---|---|---|---|
| [math.js](https://mathjs.org) | math engine | Apache-2.0 | Copyright (C) 2013-present Jos de Jong |
| [jStat](https://github.com/jstat/jstat) | statistics library | MIT | Copyright (c) 2013 jStat |
| [DuckDB-Wasm](https://duckdb.org/docs/stable/clients/wasm/overview) | local analytical SQL over Data Studio tables (duckdb-assets/) | MIT | Copyright (c) DuckDB Foundation and contributors |
| [Acorn](https://github.com/acornjs/acorn) | JavaScript parser (code sandbox) | MIT | Copyright (C) 2012-2022 by various contributors (see AUTHORS) |
| [CircuitJS1](https://github.com/pfalstad/circuitjs1) | circuit simulator (Circuit Shelf; iframe) | GPLv2 | Copyright (c) Paul Falstad and Iain Sharp |
| [Mol*](https://molstar.org) | 3D molecular-structure viewer | MIT | Copyright (c) 2017-present Mol* contributors |
| [CODAP](https://codap.concord.org) | data-science workspace (Data Lab; iframe) | MIT | Copyright (c) 2010-present Concord Consortium |
| [PhET Interactive Simulations](https://phet.colorado.edu) | science & math sims (iframe) | GPLv3 (code) / CC-BY (content) | © University of Colorado Boulder |
| [Human Reference Atlas kidney v1.3](https://cdn.humanatlas.io/digital-objects/ref-organ/kidney-female-left/v1.3/) | bundled female-left 3D reference organ and ontology crosswalk (Anatomy Clinical Atlas; see [`ATTRIBUTION.md`](./stem_lab/assets/anatomy/clinical-atlas/ATTRIBUTION.md)) | CC BY 4.0 | Copyright 2024 Kristen Browne and Heidi Schlehlein; Human Reference Atlas / HuBMAP; derived from the NLM Visible Human Dataset |
| [Human Reference Atlas heart v1.3](https://lod.humanatlas.io/ref-organ/heart-female/v1.3/) | bundled female-heart 3D reference organ, ontology crosswalk, and pinned metadata (Anatomy Clinical Atlas; see [`ATTRIBUTION.md`](./stem_lab/assets/anatomy/clinical-atlas/ATTRIBUTION.md)) | CC BY 4.0 | Copyright 2024 Kristen Browne and Heidi Schlehlein; Human Reference Atlas / HuBMAP; derived from the NLM Visible Human Dataset |
| [Human Reference Atlas renal corpuscle FTU v1.4](https://lod.humanatlas.io/2d-ftu/kidney-renal-corpuscle/v1.4/) | bundled 2D renal-corpuscle reference illustration, metadata, and Cell Ontology crosswalk for the Anatomy kidney Scale Bridge (see [`ATTRIBUTION.md`](./stem_lab/assets/anatomy/clinical-atlas/ATTRIBUTION.md)) | CC BY 4.0 | Copyright 2026 Rachel Bajema; Human Reference Atlas / HuBMAP |
| [Human Reference Atlas brain (NIH 3D 3DPX-020960)](https://3d.nih.gov/entries/3DPX-020960) | bundled 141-structure 3D brain for Brain Atlas (`stem_lab/assets/brainatlas/`; re-encoded with meshopt compression, geometry unchanged; 2D plates and slices are derived from it, and left/right sides and eight structure names are corrected when it loads — see [`ATTRIBUTION.md`](./stem_lab/assets/brainatlas/ATTRIBUTION.md)) | CC BY 4.0 | Human Reference Atlas (HRA), published by NIH 3D (2025); derived from the Allen human brain reference atlas (Ding et al., 2016) |
| [UniProt](https://www.uniprot.org) | ten cytochrome c protein sequences (P99999, P00002, P00004, P67881, P00022, P00024, P00025, P84029, P00044, P00068) in the Taxonomy Explorer Evidence Lab (`stem_lab/stem_tool_organismid.js`); each is cut to the 103 aligned positions | CC BY 4.0 ([`licenses/CC-BY-4.0.txt`](./licenses/CC-BY-4.0.txt)) | © UniProt Consortium |
| [HYG Database](https://codeberg.org/astronexus/hyg) | naked-eye star catalog (v4.1 subset) for the 3D Observatory (`stem_lab/assets/astronomy/hyg-v41-naked-eye.json`; see [`ATTRIBUTION.md`](./stem_lab/assets/astronomy/ATTRIBUTION.md)) | CC BY-SA 4.0 (the derived subset is shared under the same licence) | HYG Database by David Nash (astronexus), combining the Hipparcos, Yale Bright Star and Gliese catalogs |
| [NASA Scientific Visualization Studio & Earth Observatory imagery](https://svs.gsfc.nasa.gov) | bundled Blue Marble, Black Marble, Moon (LROC/LOLA) and Hubble Jupiter maps for Scale Explorer, Moon Mission and the Observatory (`stem_lab/assets/astronomy/`; per-image credits in [`ATTRIBUTION.md`](./stem_lab/assets/astronomy/ATTRIBUTION.md)) | Public domain (NASA media guidelines); no NASA endorsement implied | Courtesy NASA/Goddard Space Flight Center Scientific Visualization Studio, NASA Earth Observatory, NASA/ESA/STScI (per-image credits in ATTRIBUTION.md) |
| [iframe-phone](https://github.com/concord-consortium/iframe-phone) | bridge to the CODAP window | MIT | Copyright (c) 2014 Concord Consortium |
| [OpenSeadragon](https://openseadragon.github.io) | deep-zoom image viewer (Zoom Gallery) | BSD-3-Clause | Copyright (C) 2009 CodePlex Foundation; (C) 2010-present OpenSeadragon contributors |
| [Smithsonian Open Access](https://www.si.edu/openaccess) | museum images (Zoom Gallery) | CC0 1.0 | Public domain (CC0) — Smithsonian Institution |
| [NASA Image and Video Library](https://images.nasa.gov) | space photographs (Zoom Gallery) | Public domain (NASA guidelines) | Courtesy NASA (public domain; some third-party content excepted) |
| [StoryWeaver](https://storyweaver.org.in) | openly licensed picture books (Reading Library) | CC BY 4.0 | © Pratham Books and per-book authors/illustrators (credited per book) |
| [African Storybook](https://www.africanstorybook.org/) | ASb-approved multilingual picture books (Reading Library) | Per-edition CC BY / CC BY-SA / CC BY-NC / CC BY-NC-SA | Per-book authors, illustrators, translators, and copyright holders are credited in each catalog record |

### 3D, graphics, maps & media
| Library | Used for | License | Copyright |
|---|---|---|---|
| [three.js](https://threejs.org) | 3D graphics (Memory Palace, STEM tools) | MIT | Copyright (c) 2010-present three.js authors |
| [moon-rover (REGOLITH — The Silence at Anaxagoras)](https://github.com/winchxyz/moon-rover) | technical inspiration for selected lunar-rover simulation techniques independently adapted for Moon Mission and Solar System Drone Mode; reviewed at pinned upstream commit [`8a72604`](https://github.com/winchxyz/moon-rover/tree/8a72604adf2ca465c8a8529effd12803129c3531) | MIT — [upstream notice bundled voluntarily for provenance](./licenses/moon-rover-MIT.txt) | Copyright (c) 2026 winch; AlloFlow's independent implementation is modified and unaffiliated; no endorsement by the original author |
| [Excalidraw](https://excalidraw.com) | the Whiteboard | MIT | Copyright (c) 2020 Excalidraw |
| [KayKit Dungeon Remastered](https://kaylousberg.itch.io/kaykit-dungeon-remastered) | 3D decoration models (Memory Palace) | CC0 (credit appreciated) | © Kay Lousberg — see [`assets/glb/KAYKIT_LICENSE.txt`](./assets/glb/KAYKIT_LICENSE.txt) |
| [globe.gl](https://github.com/vasturiano/globe.gl) | interactive 3D globe | MIT | Copyright (c) 2019 Vasco Asturiano |
| [three-globe example textures](https://github.com/vasturiano/three-globe/tree/master/example/img) | Earth day/night, topology, cloud and star-background images on the Geo tool's globe, loaded at runtime from `three-globe@2.45.6` on unpkg | MIT (three-globe repository); the Earth images are NASA-derived (public domain) — upstream gives no per-image source | three-globe Copyright (c) 2019 Vasco Asturiano; Earth imagery courtesy NASA (origin of the cloud and star images not stated upstream) |
| [Leaflet](https://leafletjs.com) | interactive maps | BSD-2-Clause | Copyright (c) 2010-present Volodymyr Agafonkin |
| [MapLibre GL JS](https://maplibre.org) | 3D geographic map in Weather Systems; v5.24.0 loaded at runtime from unpkg/jsDelivr, unmodified | BSD-3-Clause (bundled glfx.js MIT; d3-color portion BSD-3-Clause) | Copyright (c) 2023, MapLibre contributors; Copyright (c) 2020, Mapbox; glfx.js Copyright (C) 2011 by Evan Wallace; d3-color Copyright 2010-2016 Mike Bostock |
| [OpenStreetMap](https://www.openstreetmap.org/copyright) | building footprints and roads: the bundled SkySchool Portland pack (`vendor/skyschool-cities/`, with its LICENSE.md and ODbL text) and OpenFreeMap vector tiles loaded at runtime in SkySchool and Weather Systems (attribution shown on the map) | ODbL 1.0 ([`vendor/skyschool-cities/ODbL-1.0.txt`](./vendor/skyschool-cities/ODbL-1.0.txt)) | © OpenStreetMap contributors |
| [meshoptimizer](https://github.com/zeux/meshoptimizer) | decoding the compressed Brain Atlas model; decoder v1.2.0 vendored unmodified in `vendor/meshoptimizer/` with its LICENSE.txt | MIT | Copyright (c) 2016-2026 Arseny Kapoulkine |
| [TimelineJS](https://timeline.knightlab.com) | the Timeline Studio viewer (`timeline_studio/timeline_studio.html`); v3.9.2 loaded at runtime from jsDelivr, unmodified | MPL-2.0 ([`licenses/MPL-2.0.txt`](./licenses/MPL-2.0.txt)) | Copyright Northwestern University Knight Lab |
| [world-atlas](https://github.com/topojson/world-atlas) | country-boundary map data (Natural Earth, public domain) | ISC | Copyright 2013-2019 Michael Bostock |
| [Natural Earth populated places](https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-populated-places/) | 99 selected city coordinates from version 5.1.2, 110m populated places (SCALERANK ≤ 2), rounded to four decimal degrees for Moon Mission; light brightness and spread are illustrative, not satellite radiance or 1969 illumination | Public domain — [bundled provenance notice](./licenses/natural-earth-city-lights-PUBLIC-DOMAIN.txt) | Made with Natural Earth; public-domain data |
| [A-Frame](https://aframe.io) | WebXR / virtual reality | MIT | Copyright (c) 2015-present A-Frame authors |
| [html2canvas](https://html2canvas.hertzen.com) | exporting on-screen charts as images | MIT | Copyright (c) 2012 Niklas von Hertzen |
| [ffmpeg.wasm](https://ffmpegwasm.netlify.app) | in-browser video/audio export | MIT wrapper; FFmpeg LGPL-2.1/GPL | @ffmpeg/ffmpeg © Jerome Wu (MIT); @ffmpeg/core = FFmpeg © the FFmpeg developers (GPL-2.0-or-later) |

### On-device speech & AI
| Library | Used for | License | Copyright |
|---|---|---|---|
| [Kokoro](https://github.com/hexgrad/kokoro) | neural text-to-speech (primary) | Apache-2.0 | Copyright (c) hexgrad |
| [mesm-tts](https://huggingface.co/mesmertech/mesm-tts) | 10 fast distilled on-device English ONNX voices (`runtime_assets/tts/*.onnx`, 2.3–6.5 MB each) and pure-JS PLX2 / misaki-lite English G2P | Apache-2.0 | Copyright (c) 2026 mesmer.tools |
| [Paradee-8M](https://github.com/sahilmahendrakar/paradee) | distilled Kokoro-82M `af_heart` architecture and lineage for Heart Fast | Apache-2.0 | Copyright (c) Sahil Mahendrakar |
| [Gradium Phonon](https://huggingface.co/gradium/phonon-31m-en) | `phonon-31m-en` teacher voices for the 9 fast US/UK on-device English voices | Apache-2.0 | Copyright (c) Gradium |
| [Kyutai Pocket TTS](https://github.com/kyutai-labs/pocket-tts) | upstream architecture for the Gradium Phonon teacher voices | Apache-2.0 | Copyright (c) Kyutai |
| [misaki](https://github.com/hexgrad/misaki) | English grapheme-to-phoneme lexicon and rules for fast on-device English voices | Apache-2.0 | Copyright (c) hexgrad |
| [Piper](https://github.com/rhasspy/piper) | neural text-to-speech (40+ languages). What loads: [`@mintplex-labs/piper-tts-web`](https://github.com/Mintplex-Labs/piper-tts-web) 1.0.4 (MIT) and the [`@diffusionstudio/piper-wasm`](https://github.com/diffusion-studio/piper-wasm) 1.0.0 `piper_phonemize` build (MIT; a WebAssembly build of rhasspy/piper's phonemizer), on ONNX Runtime Web 1.18.0, self-hosted in `app/runtime_assets/engine/`. Voices are downloaded on demand from the diffusionstudio/piper-voices mirror, each under its own model-card licence. AlloFlow does **not** use the GPLv3 `OHF-Voice/piper1-gpl` engine | MIT (piper-tts-web, piper-wasm, original rhasspy/piper); the phonemizer's bundled eSpeak NG code and `espeak-ng-data` are GPL-3.0-or-later ([`licenses/GPL-3.0.txt`](./licenses/GPL-3.0.txt)) | piper-tts-web © Mintplex Labs; piper-wasm © Konstantin Paulus (Diffusion Studio); Piper © Michael Hansen (rhasspy); eSpeak NG © eSpeak NG contributors |
| [eSpeak NG](https://github.com/espeak-ng/espeak-ng) | offline grapheme→phoneme (phonics) | GPLv3 | Copyright (c) eSpeak NG contributors |
| [Transformers.js](https://github.com/huggingface/transformers.js) | in-browser ML (Whisper, translation, image gen) | Apache-2.0 | Copyright (c) Hugging Face |
| [Helsinki-NLP OPUS-MT](https://github.com/Helsinki-NLP/OPUS-MT) | on-device translation models (Bridge private mode) | CC BY-4.0 | © University of Helsinki / OPUS |
| [whisper.cpp](https://github.com/ggml-org/whisper.cpp) | on-device speech-to-text (School Box) | MIT | Copyright (c) 2023-present The ggml authors |
| [ONNX Runtime Web](https://onnxruntime.ai) | machine-learning inference | MIT | Copyright (c) Microsoft Corporation |
| [Pyodide](https://pyodide.org) | Python in the browser | MPL-2.0 | Copyright (c) Pyodide contributors and Mozilla |

### Utilities
| Library | Used for | License | Copyright |
|---|---|---|---|
| [QR Code Generator](https://github.com/kazuhikoarase/qrcode-generator) | class-join & resource-share QR codes | MIT | Copyright (c) 2009 Kazuhiko Arase |
| [lz-string](https://github.com/pieroxy/lz-string) | compressing saved work | MIT | Copyright (c) 2013 pieroxy |
| [jsQR](https://github.com/cozmo/jsQR) | reading student QR codes on the Packets "Collect by sealed QR" page (vendor/jsqr-1.4.0.js, unmodified) | Apache-2.0 | Copyright the jsQR authors (the package names no single holder; Apache-2.0 text in licenses/Apache-2.0.txt) |
| [idb-keyval](https://github.com/jakearchibald/idb-keyval) | offline browser storage | Apache-2.0 | Copyright (c) Jake Archibald |
| [jsdiff](https://github.com/kpdecker/jsdiff) | comparing text revisions | BSD-3-Clause | Copyright (c) 2009-2015 Kevin Decker |
| [CMU Pronouncing Dictionary](https://github.com/cmusphinx/cmudict) | syllable counts and stress for Word Sounds and syllable checking | BSD-2-Clause | Copyright (C) 1993-2015 Carnegie Mellon University |
| [Moby Hyphenator (Grady Ward)](https://www.gutenberg.org/ebooks/3204) | English syllable divisions | Public domain | Public domain by grant of the author, January 2001 |
| [CYP-LEX (Children and Young People's Books Lexicon)](https://osf.io/squ49/) | how common a word is in children's books (ages 7-9 band) for Word Sounds word choice and the Packets vocabulary bank; 3 of 27 columns of `main_cyplex79.csv` kept, filtered to Word Sounds words, Zipf rounded (`data/vendor/cyplex/`) | CC BY 4.0 ([`licenses/CC-BY-4.0.txt`](./licenses/CC-BY-4.0.txt)) | Korochkina, M., Marelli, M., Brysbaert, M., & Rastle, K. (2024), Quarterly Journal of Experimental Psychology 77(12), 2418-2438, doi:10.1177/17470218241229694 |
| [Open English WordNet](https://en-word.net) | word senses, glosses and word families in the Packets vocabulary bank; offline word-to-picture matching in the glossary (`word_picture_semantic_en.js`); 2025 edition, filtered | CC BY 4.0, with the Princeton WordNet License for the underlying data ([`licenses/Princeton-WordNet-3.1-LICENSE.txt`](./licenses/Princeton-WordNet-3.1-LICENSE.txt)) | Copyright (c) 2019-present The Open English WordNet Team; WordNet 3.1 Copyright 2011 by Princeton University. All rights reserved. |
| [Wiktionary (kaikki.org wiktextract extracts)](https://kaikki.org) | definitions, word forms and usage examples in the Packets vocabulary bank (English and Simple English Wiktionary, filtered and corrected; changes recorded in `data/vendor/vocab/README.md`) | CC BY-SA 4.0 ([`licenses/CC-BY-SA-4.0.txt`](./licenses/CC-BY-SA-4.0.txt)); Wikimedia text also GFDL | © Wiktionary contributors; extracted with Tatu Ylonen's wiktextract (kaikki.org) |
| [New Academic Word List (NAWL) 1.2](https://www.newgeneralservicelist.com) | academic headwords in the Packets vocabulary bank | CC BY-SA 4.0 ([`licenses/CC-BY-SA-4.0.txt`](./licenses/CC-BY-SA-4.0.txt)) | Charles Browne, Brent Culligan & Joseph Phillips (2013) |
| [compromise](https://github.com/spencermountain/compromise) | sentence splitting in Text Inquiry (`text_inquiry/text_inquiry.html`); v14.15.1 vendored unmodified in `vendor/compromise/` with its LICENSE | MIT | Copyright (c) 2019 Spencer Kelly |
| [Chart.js](https://www.chartjs.org) | quiz, flag and trend charts in Student Analytics; v4.4.7 loaded at runtime from jsDelivr (SRI-pinned) | MIT | Copyright (c) 2014-2024 Chart.js Contributors |
| [jsonrepair](https://github.com/josdejong/jsonrepair) | repairing AI-generated JSON | ISC | Copyright (c) 2020-present Jos de Jong |
| [lamejs](https://github.com/zhuker/lamejs) | MP3 audio encoding | LGPL-3.0 | Copyright (c) 2013 Zhuker; based on LAME © the LAME developers |
| [DragDropTouch](https://github.com/Bernardo-Castilho/dragdroptouch) | touch drag-and-drop on tablets | MIT | Copyright (c) 2016-present Bernardo Castilho |

### Music & singing
The sheet-music display is vendored in [`vendor/opensheetmusicdisplay-2.2.1/`](./vendor/opensheetmusicdisplay-2.2.1/): its own
[`LICENSE`](./vendor/opensheetmusicdisplay-2.2.1/LICENSE) and the verbatim notices of every library it bundles
([`opensheetmusicdisplay.min.js.LICENSE.txt`](./vendor/opensheetmusicdisplay-2.2.1/opensheetmusicdisplay.min.js.LICENSE.txt),
the file the bundle's header points at) ship beside it. The Song Library's scores are served as packs from `song_library/`.
| Library | Used for | License | Copyright |
|---|---|---|---|
| [OpenSheetMusicDisplay](https://opensheetmusicdisplay.org) | draws the sheet music in the Singing Lab and Song Library | BSD-3-Clause | Copyright 2019 PhonicScore |
| [VexFlow](https://www.vexflow.com) | music-notation engine inside OpenSheetMusicDisplay | MIT | Copyright (c) 2010 Mohit Muthanna Cheppudira |
| [loglevel](https://github.com/pimterry/loglevel) | logging inside OpenSheetMusicDisplay | MIT | Copyright (c) 2013 Tim Perry |
| [typescript-collections](https://github.com/basarat/typescript-collections) | data structures inside OpenSheetMusicDisplay | MIT | Copyright (c) 2010-2017 Tomasz Ciborski |
| [OpenScore Lieder Corpus](https://github.com/OpenScore/Lieder) | art-song scores in the Song Library | CC0 1.0 | Public domain (CC0): transcribed by OpenScore volunteers; the songs are public-domain works |
| [PDMX](https://zenodo.org/records/15571083) | folk songs, spirituals and choir pieces in the Song Library | CC BY 4.0 | © Phillip Long, Zachary Novack, Taylor Berg-Kirkpatrick and Julian McAuley (2024), PDMX: A Large-Scale Public Domain MusicXML Dataset for Symbolic Music Processing. Each score is marked public domain or CC0 by its uploader; its own notice is shown on its song page |

(JSZip and pako, which OpenSheetMusicDisplay also bundles, are listed under Documents above.)

### Fonts
The fonts below are loaded at runtime from Google Fonts or the vendor's site (not
redistributed from this repository); the OFL text is bundled for reference. Two are
the exception: Lexend and Atkinson Hyperlegible (Latin, regular weight) are
redistributed inside every Packets student file, for Reading tools > Letters. Those
copies are the SIL OFL-1.1 builds from Fontsource, kept with their licence texts in
`data/vendor/fonts/` (see `data/vendor/fonts/source.json`).
| Font | Used for | License | Copyright |
|---|---|---|---|
| [OpenDyslexic](https://opendyslexic.org) | dyslexia-friendly reading font | SIL OFL-1.1 | Copyright (c) Abelardo Gonzalez |
| [Atkinson Hyperlegible](https://brailleinstitute.org/freefont) | low-vision font | Atkinson Hyperlegible Font License (the copy inside Packets files: SIL OFL-1.1, from Fontsource) | Copyright (c) Braille Institute of America, Inc. |
| [Inter & Lexend](https://fonts.google.com) | interface fonts | SIL OFL-1.1 | Inter: Copyright (c) The Inter Project Authors (Rasmus Andersson) · Lexend: Copyright (c) The Lexend Project Authors |
| [Outfit](https://fonts.google.com/specimen/Outfit) | display / heading font | SIL OFL-1.1 | Copyright (c) The Outfit Project Authors (Rodrigo Fuenzalida) |
| [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) | interface font | SIL OFL-1.1 | Copyright (c) Tokotype |
| [Noto](https://fonts.google.com/noto) | Unicode & CJK text in PDFs | SIL OFL-1.1 | Copyright (c) The Noto Project Authors (Google) |
| [DejaVu](https://dejavu-fonts.github.io) | PDF fallback font | Bitstream Vera / public domain | © Bitstream, Inc.; DejaVu changes public domain |
| [Tinos](https://github.com/googlefonts/tinos) | Times New Roman-compatible font embedded into remediated PDFs (loaded from `@expo-google-fonts/tinos@0.4.2` on jsDelivr/unpkg, or a first-party copy) | SIL OFL-1.1 ([`licenses/OFL-1.1.txt`](./licenses/OFL-1.1.txt)) | Copyright The Tinos Project Authors (https://github.com/googlefonts/tinos) |

### Desktop app & local tools
| Library | Used for | License | Copyright |
|---|---|---|---|
| [Electron](https://electronjs.org) | offline desktop app | MIT | Copyright (c) Electron contributors; Copyright (c) 2013-2020 GitHub Inc. |
| [electron-log & electron-updater](https://github.com/electron-userland/electron-builder) | desktop logging & updates | MIT | Copyright (c) electron-userland contributors |
| [Grist Desktop](https://github.com/gristlabs/grist-desktop) | verified local spreadsheet process for AlloSheet (v0.3.13) | Apache-2.0 | Copyright 2014-2023 Grist Labs Inc. |
| [Grist Core](https://github.com/gristlabs/grist-core) | relational spreadsheet engine included in Grist Desktop and used by the optional district/server deployment | Apache-2.0 | Copyright 2014-2022 Grist Labs Inc. |

---

## Reproduced NOTICE files (Apache-2.0 §4 & GPL)

Apache-2.0 §4(d) requires that the attribution notices in a component's `NOTICE`
file be reproduced. Of the Apache-2.0 dependencies above, **Apache PDFBox** and
**Grist Core** ship a `NOTICE` file; both are reproduced verbatim here. (The other
Apache-2.0 components in this project — Firebase JS SDK, pdf.js, Tesseract.js,
Transformers.js, Harper, IBM Equal Access, idb-keyval, Kokoro, math.js, and Grist
Desktop — do not ship a separate NOTICE file; their copyright notices are in the
table above.)

### Apache PDFBox — NOTICE

```
Apache PDFBox
Copyright 2014 The Apache Software Foundation

This product includes software developed at
The Apache Software Foundation (http://www.apache.org/).

Based on source code originally developed in the PDFBox and
FontBox projects.

Copyright (c) 2002-2007, www.pdfbox.org

Based on source code originally developed in the PaDaF project.
Copyright (c) 2010 Atos Worldline SAS

Includes the Adobe Glyph List
Copyright 1997, 1998, 2002, 2007, 2010 Adobe Systems Incorporated.

Includes the Zapf Dingbats Glyph List
Copyright 2002, 2010 Adobe Systems Incorporated.

Includes OSXAdapter
Copyright (C) 2003-2007 Apple, Inc., All Rights Reserved
```

### Grist Core — NOTICE

```
Grist Software
Copyright 2014-2022 Grist Labs Inc.

This product includes software developed at
Grist Labs Inc. (https://www.getgrist.com/).
```

Grist Desktop v0.3.13 is authored by Grist Labs Inc., includes Grist Core, and
is licensed under Apache-2.0. Official sources:
https://github.com/gristlabs/grist-desktop and
https://github.com/gristlabs/grist-core.

### FFmpeg (Video Studio, GPL-2.0-or-later)

The vendored `ffmpeg-core.wasm` is unmodified upstream `@ffmpeg/core` 0.12.x, GPL-2.0-or-later.
Version, source project, and notices are in
[`video_studio/vendor/ffmpeg/THIRD_PARTY_NOTICES.md`](./video_studio/vendor/ffmpeg/THIRD_PARTY_NOTICES.md).
Complete corresponding source: https://github.com/ffmpegwasm/ffmpeg.wasm and
https://ffmpeg.org.

---

## License texts (short permissive licenses)

The full standard texts of the short permissive licenses used above are reproduced
here; each library's specific copyright line is in its row in the inventory. The
longer licenses are bundled in [`licenses/`](./licenses) (see the table at the top).

### MIT License

```
Copyright (c) <as stated in each MIT row above>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### ISC License

```
Copyright (c) <as stated in each ISC row above>

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
PERFORMANCE OF THIS SOFTWARE.
```

### BSD 2-Clause License

```
Copyright (c) <as stated in each BSD-2-Clause row above>
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this
   list of conditions and the following disclaimer.
2. Redistributions in binary form must reproduce the above copyright notice,
   this list of conditions and the following disclaimer in the documentation
   and/or other materials provided with the distribution.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```

### BSD 3-Clause License

Same as BSD 2-Clause, plus a third clause:

```
3. Neither the name of the copyright holder nor the names of its contributors
   may be used to endorse or promote products derived from this software
   without specific prior written permission.
```

---

_Last reviewed: 2026-11-23. This NOTICES file mirrors `OSS_CREDITS` in
`view_info_modal_source.jsx`; `dev-tools/check_oss_credits.cjs` fails the build if
they drift or if a credited library is missing its entry here._
