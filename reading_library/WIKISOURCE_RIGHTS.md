# Wikisource promotion audit

Audited and imported: 2026-12-08 (local time; book files record the UTC
date, 2026-12-09), by `import_wikisource_full_texts.js`.

Ten Wikisource source cards for public-domain historical documents were
promoted to full in-app texts. Each keeps its card's slug and file, so reading
sets and links keep working, and each stays in the core `index.json`.

## Work, edition, and source

Each text comes from one Wikisource page, pinned to its revision. Every reader
page links to that exact revision. Three card links pointed to lists of
versions, and one to a page that does not exist, so the importer uses the
page that holds the text:

- Emancipation Proclamation: the final proclamation of January 1, 1863
  (Proclamation 95), original manuscript edition.
- Monroe Doctrine: James Monroe's full Annual Message of December 2, 1823. The
  doctrine is two passages in it; page 1 gives their page numbers.
- Magna Carta: the English translation by Ernest F. Henderson (1892). Chosen
  over the McKechnie translation in Source Problems in English History
  (1915), whose longest-living author died in 1969.
- Four Freedoms Speech: Franklin D. Roosevelt's Annual Message of January 6,
  1941. Page 1 gives the page with the four freedoms passage.

- Gettysburg Address: the Bliss copy, the last of the five surviving copies
  Lincoln wrote out, and the one usually reprinted (the Wikisource card page
  lists all five).
- Declaration of Sentiments: the declaration and its grievances only. The
  convention's resolutions and the signers are not on the Wikisource page;
  page 1 says so.

Ain't I a Woman? is Frances Dana Gage's 1863 version with the dialect
removed, as Wikisource labels it. Page 1 carries a teacher note that Marius
Robinson's 1851 report is closer to what Sojourner Truth said.

## License check (fails closed)

For each page the importer requires all of:

- a Wikisource license box that says "public domain";
- at least one `PD-*` license template on the page;
- no Creative Commons, GFDL, fair-use, or other license named in the box or
  in the page's templates.

A subpage with no license box of its own (one Federalist essay, one document
in a collection) is checked against the root page of its work, and the book
records which page and revision passed (`mirror.licenseCheckedOn`). If any
check fails, no book file is written.

| Title | Wikisource page | Public-domain templates | Pages / words |
| --- | --- | --- | --- |
| Federalist No. 10 | The Federalist (Dawson)/10 (revision 14634124) | Pd-old, PD-old on The Federalist (Dawson) | 6 / 3,102 |
| Ain't I a Woman? | Ain't I a Woman? (revision 10478871) | PD-old | 2 / 490 |
| Emancipation Proclamation | Proclamation 95 (1863) (revision 16045546) | PD-USGov | 2 / 801 |
| Four Freedoms Speech | Franklin Delano Roosevelt's Eighth State of the Union Address (revision 14807463) | PD-USGov | 6 / 3,395 |
| Monroe Doctrine | James Monroe's Seventh State of the Union Address (revision 9099955) | PD-USGov | 11 / 6,489 |
| Washington's Farewell Address | George Washington's Farewell Address (revision 14909868) | Pd-old, PD-old | 10 / 6,177 |
| Lincoln's Second Inaugural Address | Abraham Lincoln's Second Inaugural Address (revision 14253755) | PD-USGov | 2 / 791 |
| Rights of Man | Rights of Man (revision 15009930) | PD-old | 141 / 91,510 |
| Magna Carta | Select Historical Documents of the Middle Ages/Book I/Magna Carta (revision 6391248) | PD-old, PD-US on Select Historical Documents of the Middle Ages | 9 / 5,110 |
| Mayflower Compact | Mayflower Compact (revision 12851411) | PD-old | 2 / 366 |
| Gettysburg Address | Gettysburg Address (Bliss copy) (revision 11920247) | Pd-old, PD-old | 2 / 378 |
| Declaration of Sentiments | Declaration of Sentiments (revision 16075893) | PD-old | 3 / 1,101 |
| What to the Slave Is the Fourth of July? | What to the Slave Is the Fourth of July? (revision 16296474) | Pd-old, PD-old | 16 / 10,471 |

## Conditions and credit

- Public domain: no noncommercial, no-derivatives, or share-alike condition.
  `usagePolicy` allows mirroring, adaptation, and AI tools.
- No credit is legally required. AlloFlow still credits Wikisource on page 1
  and in the reader footer, with a link to the pinned page
  (`usagePolicy.attributionRequired: true`).
- Policy: https://en.wikisource.org/wiki/Wikisource:Copyright_policy

## What was copied and what was left out

- Copied: the document text only.
- Left out: Wikisource's header box and notes, license box, page-scan
  numbers, images, and editor footnotes. Paine's own numbered notes in Rights
  of Man are part of his text and are kept.

## Duplicate cards removed (2026-12-09)

The Common Sense, Civil Disobedience, and The Souls of Black Folk cards were
removed (card files, `open_catalog.json`, and `index.json`), because the
library already has Project Gutenberg full texts of these works: #147 Common
Sense, #205 Walden, and On The Duty Of Civil Disobedience, and #408 The Souls
of Black Folk. The Civil Disobedience entry was also taken out of
`import_open_source_cards.js` so a re-run does not bring it back; the other
two cards had no generator.

The three curated excerpts (Declaration of Sentiments, Gettysburg Address, and
What to the Slave Is the Fourth of July?) were promoted to full texts later
the same day. The Douglass "excerpt" was a summary, not his words.
`import_curated_articles.js` now skips any file a full-text importer has
replaced (it records itself in `mirror.importer`), so a re-run cannot turn
them back into excerpts.

## Approved operations

Display, read aloud, translation, leveling, and AI tools, the same as other
public-domain full texts.
