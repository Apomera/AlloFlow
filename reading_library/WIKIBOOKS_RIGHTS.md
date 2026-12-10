# Wikibooks promotion audit

Audited and imported: 2026-12-08, by `import_wikibooks_full_texts.js`.

This is the per-title audit that `EXTENDED_SOURCES_RIGHTS.md` requires before
a link-only card moves to a local copy.

## Work, edition, and source

The 50 books in English Wikibooks' Category:Featured books. Each promoted book
records the main page revision and the revision of every chapter page it
copied (`mirror.chapterRevisions`). Every reader page links to the exact
revision it came from.

## License and attribution

- Wikibooks text is licensed CC BY-SA 4.0 (and GFDL). The importer reads the
  site's own `rightsinfo` from the MediaWiki API and stops unless it names
  CC BY-SA 4.0. The site's statement: https://en.wikibooks.org/wiki/Wikibooks:Copyrights
- Credit: "Wikibooks contributors", with a link to each book's page history,
  which lists every contributor. Page 1 of each book names the book, the
  contributors, the license, and the copy date.
- License: https://creativecommons.org/licenses/by-sa/4.0/

## Conditions

- Share-alike applies: adapted versions must credit Wikibooks contributors and
  be shared under CC BY-SA 4.0. Page 1 says so, and `usagePolicy.shareAlike`
  is true.
- No noncommercial or no-derivatives condition applies. Display, accessibility
  changes, text extraction, and AI use are allowed (`usagePolicy.ai: true`).
- Changes made: the copy is text only. Page 1 states what was left out.

## Third-party material left out

- Images, diagrams, audio, and video. Each media file has its own license and
  credits, so none are copied. Page 1 says images are at the original.
- Formulas appear as plain-text TeX notation (books where formulas carry the
  content stay as cards).
- Muggles' Guide to Harry Potter stays a card: it quotes the novels, and those
  excerpts are not under the Wikibooks license.

## Promoted (25)

| Book | Main page revision | Chapter pages | Words | Images left out | Level |
| --- | --- | --- | --- | --- | --- |
| Anatomy and Physiology of Animals | 4528378 | 29 | 62,169 | 185 | 6 |
| Applications of ICT in Libraries | 4628952 | 11 | 62,453 | 178 | 6 |
| Blended Learning in K-12 | 4492484 | 24 | 33,101 | 2 | 6 |
| Coaching Youth Middle Distance Runners | 4669579 | 6 | 12,289 | 6 | 6 |
| Cognitive Psychology and Cognitive Neuroscience | 4389789 | 13 | 87,320 | 77 | 6 |
| Communication Theory | 4614608 | 11 | 47,094 | 1 | 6 |
| Consciousness Studies | 4228877 | 26 | 98,225 | 103 | 6 |
| Elements of Political Communication | 4430144 | 17 | 12,829 | 14 | 6 |
| European History | 4662885 | 19 | 67,327 | 61 | 6 |
| First Aid | 4536706 | 57 | 40,747 | 93 | 6 |
| Historical Geology | 4485620 | 90 | 112,760 | 160 | 6 |
| Human Physiology | 4669592 | 22 | 178,564 | 190 | 6 |
| Introduction to Paleoanthropology | 4680023 | 22 | 36,497 | 26 | 6 |
| Introduction to Sociology | 4615211 | 38 | 174,115 | 171 | 6 |
| Latin | 4619585 | 58 | 40,692 | 2 | 6 |
| Learning Theories | 4327107 | 17 | 42,737 | 1 | 6 |
| Lucid Dreaming | 4634628 | 10 | 28,411 | 2 | 6 |
| Managing Groups and Teams | 4017281 | 34 | 113,549 | 35 | 6 |
| Miskito | 4460225 | 30 | 34,497 | 48 | 5 |
| New Zealand History | 4684677 | 24 | 12,505 | 20 | 6 |
| Wikijunior: Big Cats | 4681741 | 31 | 18,073 | 67 | 5 |
| Wikijunior: Biology | 4486405 | 29 | 6,689 | 86 | 5 |
| Wikijunior: Europe | 4624025 | 63 | 42,457 | 488 | 6 |
| Wikijunior: Kings and Queens of England | 4522160 | 14 | 50,804 | 64 | 6 |
| Wikijunior: Languages | 4661913 | 103 | 83,765 | 542 | 5 |

## Kept as link-only cards (25)

| Book | Reason |
| --- | --- |
| Acoustics | Acoustics: 473 formulas; the equations carry the content. |
| Ada Programming | Ada code: the reader collapses indentation, so code examples would be wrong. |
| Algorithms | Algorithms: 278 formulas and 21% code. |
| Arimaa | Arimaa: positions are taught through board diagrams, which are images. |
| Basic Physics of Nuclear Medicine | Basic Physics of Nuclear Medicine: 262 formulas and 319 figures. |
| Blender 3D: Noob to Pro | Blender 3D: 1,765 screenshots; the tutorials follow them step by step. |
| C programming | C code: the reader collapses indentation, so code examples would be wrong. |
| C Sharp Programming | C# code: the reader collapses indentation, so code examples would be wrong. |
| Chess | Chess: positions are taught through board diagrams, which are images. |
| Control Systems | Control Systems: 1,604 formulas. |
| Engineering Acoustics | Engineering Acoustics: 1,562 formulas. |
| Formal Logic | Formal Logic: 241 formulas in 1,765 words; the notation is the content. |
| Fundamentals of Transportation | Fundamentals of Transportation: 974 formulas. |
| Guitar | Guitar: 813 chord, tab, and notation images. |
| Haskell | Haskell code: indentation is part of the language and the reader collapses it. |
| High School Mathematics Extensions | High School Mathematics Extensions: 906 formulas. |
| How To Assemble A Desktop PC | How To Assemble A Desktop PC: photo-led steps and 38% command listings. |
| Knowing Knoppix | Knowing Knoppix: screenshot- and command-led; the reader collapses command indentation. |
| LaTeX | LaTeX markup and rendered output examples cannot be shown as plain text. |
| Linear Algebra | Linear Algebra: 10,867 formulas. |
| Muggles' Guide to Harry Potter | Quotes the Harry Potter novels throughout; those excerpts are not under the Wikibooks license. |
| Non-Programmer's Tutorial for Python 3 | Python code: indentation is part of the language and the reader collapses it. |
| Wikijunior:Alphabet | Wikijunior Alphabet: a picture book with a few words per letter. |
| Wikijunior:Animal Alphabet | Wikijunior Animal Alphabet: a picture book with a few words per letter. |
| Wikijunior:Food Alphabet | Wikijunior Food Alphabet: a picture book with a few words per letter. |

## Provider contact

None needed: these are public pages read through the public MediaWiki API,
one request at a time, with a User-Agent that gives contact details, as
Wikimedia's API rate-limit policy asks.
