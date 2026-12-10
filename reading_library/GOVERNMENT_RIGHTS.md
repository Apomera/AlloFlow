# U.S. government source cards: promotion audit

Audited and imported: 2026-12-08 (local time; book files record the UTC
date, 2026-12-09), by `import_government_full_texts.js`.

## Rule

A government card becomes a full in-app text only when the publishing site
itself states that its text may be copied. "U.S. government work" alone is not
enough: 17 U.S.C. 105 covers works by federal employees, and many agency pages
are written by contractors or partners. The importer fetches each site's
statement and stops if the sentence is no longer there (fails closed). A page
whose text carries a copyright notice also stops the import.

## Statements relied on

- USGS, https://www.usgs.gov/information-policies-and-instructions/copyrights-and-credits:
  "USGS-authored or produced data and information are considered to be in the
  U.S. Public Domain." Credit is requested ("Credit: U.S. Geological Survey").
- NOAA National Ocean Service, https://oceanservice.noaa.gov/disclaimer.html:
  "Information presented on this website is considered public information and
  may be distributed or copied, unless specifically noted otherwise."

## Promoted (4)

| Card | Source | Pages copied |
| --- | --- | --- |
| Groundwater: What Is Groundwater? | USGS Water Science School | 1 web page |
| Estuaries Tutorial | NOAA National Ocean Service | 12 chapter pages |
| Tides and Water Levels Tutorial | NOAA National Ocean Service | 12 chapter pages |
| What Is Marine Debris? | NOAA National Ocean Service | 1 web page |
| The Science of Earthquakes (was a curated excerpt) | USGS Earthquake Hazards Program; written by Lisa Wald, USGS | 1 web page |
| The Water Cycle (was a curated excerpt) | USGS Water Science School | 1 web page |
| Volcanoes Can Affect Climate (was a curated excerpt) | USGS Volcano Hazards Program | 1 web page |
| This Dynamic Earth (was the "USGS Plate Tectonics" card) | USGS General Interest Publication (1996), by W. Jacquelyne Kious and Robert I. Tilling, on pubs.usgs.gov | 8 chapters and 11 sidebar essays (19 web pages) |

The last three were added later on 2026-12-08. They replace short excerpts
written by `import_curated_articles.js`, which now skips any file a
full-text importer has replaced. Simple data tables (the CO2 table in
Volcanoes Can Affect Climate) are kept as tables.

This Dynamic Earth is a USGS publication from the USGS Publications Warehouse
(pubs.usgs.gov), which the USGS statement covers. Its 1990s pages put the text
straight in the page body; the importer's `legacyHtml` mode reads them and
leaves out figure links and captions (the captions are italic paragraphs, and
several credit other owners, such as NASA or the University of California).
The 28 figure pages (about 100 words each, mostly a caption) were not copied.
Page 1 says the book dates from 1996, so some facts are out of date.

Each rights statement lists the sites it covers (`hosts`); the importer stops
if a page is on any other site.

Copied: the article text only. Left out: images, diagrams, captions, media
credits, sidebars, navigation, and quiz links (some images are credited to
other owners). Each book records the pages it copied, a hash of each page,
and the rights statement (`mirror`). Credit is on page 1 and in the footer.

## Kept as link-only cards

- NASA (21 cards). Space Place is "produced ... by the NASA Space Place team at
  NASA's Jet Propulsion Laboratory", which Caltech manages; Climate Kids also
  came from JPL; and no NASA page states a license for its text (the NASA
  media guidelines cover images, audio, video, and media files). Ask NASA
  before copying any of this text.
- www.noaa.gov education resource collections (ocean acidification, El Nino,
  ocean currents, coral reefs, and others). No statement on www.noaa.gov covers
  their text; the site's disclaimer covers external links only.
- Library of Congress primary source sets, portals, and program pages: link
  collections, not single texts.

## Repaired links (2026-12-08)

Three cards pointed at pages that now return 404. They now point at:

- NOAA Severe Weather: https://www.nssl.noaa.gov/education/svrwx101/
- NOAA Satellites: https://www.nesdis.noaa.gov/about/k-12-education
- USGS Plate Tectonics: https://pubs.usgs.gov/gip/dynamic/dynamic.html
  (This Dynamic Earth, a USGS publication; now a full text, see above).
