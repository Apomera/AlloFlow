# AlloPedia K–3

Open [the one-file reader](../allopedia-k3.html) directly, or choose **AlloPedia K–3** in Reading Library. The bookmark file contains its own script, 104 original diagrams, text across 7 topics, and styles. A local copy opens without an internet connection. Reading Library requests its version of the same reader when first opened.

## Classroom use

- Choose a language, then a picture and article, or toggle **Picture & voice mode** for K–1 pre-readers to tap any picture once to hear it (or pace words silently when muted/without a local voice) and tap again to open, or use **Hear all choices**. **Show English too** keeps the same section in both languages. Each reading panel has its own voice and sentence controls. The five sections, picture labels, definitions and activity are available in English, Spanish, French, Brazilian Portuguese, Arabic and Somali.
- **Read aloud** uses an installed voice that the browser identifies as local and whose language matches the text. Some voices report word boundaries, while others support only sentence highlighting. **Follow words** works silently at the selected speed. The sentence arrows and repeat control let a reader go at their own pace. With no matching voice, audio stays off and the silent controls remain available.
- **Save fact sheet** generates a script-free document. When English is shown alongside another language, it starts on a second page. The reading bands describe the source articles. The translated editions are adaptations for emerging readers, with no independent language or reading-level certification. A fluent educator should review local terminology before formal use.

## Source and delivery

`index.json` links stable article IDs to categories and tab sets. Each language file contains five sections, three glossary entries, one activity and two labels per diagram. Keep section and glossary order aligned across languages. `interface.json` holds the control text, category names and section headings. The two numbered callouts in each original scene in `diagrams.js` follow the order of the labels. The interface and styles are in `reader.js` and `reader.css`.

Run the following at the repository root.

```sh
node dev-tools/build_allopedia_k3.cjs
node dev-tools/build_allopedia_k3.cjs --check
npx vitest run tests/allopedia_k3_explorer.test.js --maxWorkers=1
```

The builder produces `allopedia_k3_articles.js` for the lazy module loader and `allopedia-k3.html` for the bookmark, including content security hashes. Refresh release pins for changed modules and mirror these files through the project’s safe deliverable helper. The library entry point is in `reading_library_module.js`. A direct local library build can resolve the script beside it.

## Editorial notes

The English articles came from the earlier AlloFlow explorer. Selected facts were adjusted in all editions. The Moon’s phase cycle follows [NASA’s explanation](https://science.nasa.gov/moon/moon-phases/), and the snowflake article uses [NOAA’s description of crystal growth](https://www.nesdis.noaa.gov/about/k-12-education/ice-snow/how-do-snowflakes-form).

Local history follows the [Portland Head Light museum](https://portlandheadlight.com/about-us/). The arithmetic and mission story reflects [NASA’s Katherine Johnson biography](https://www.nasa.gov/history/katherine-johnson-biography/). The farm classroom is described by the [National Park Service at Tuskegee](https://www.nps.gov/tuin/learn/historyculture/george-washington-carver.htm).

The marine science article distinguishes [humpback tails](https://www.fisheries.noaa.gov/species/humpback-whale) from [right whale head markings](https://www.fisheries.noaa.gov/species/north-atlantic-right-whale). The handwashing and classroom fire-drill material draws on [CDC guidance](https://www.cdc.gov/clean-hands/faq/) and the [US Fire Administration educator guide](https://www.usfa.fema.gov/downloads/pdf/publications/ss_educators_guide.pdf). These editorial references are only in this note. The reader does not contact them.
