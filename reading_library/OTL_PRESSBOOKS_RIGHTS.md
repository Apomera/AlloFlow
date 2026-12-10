# Open Textbook Library (Pressbooks) pilot: promotion audit

Audited and imported: 2026-12-08 (14 books, then 6 more the same evening), and
2026-12-09 (7 more of 18 surveyed, then 9 more of 20, 5 more of 20, 10 more of 20,
11 more of 20, 17 more of 20, and 11 more of 20), by `import_pressbooks_full_texts.js`.

Three Ryerson University books were surveyed at the university's new Pressbooks
address (pressbooks.library.torontomu.ca), because the old ryerson.ca host no
longer resolves.

## Rule

An Open Textbook Library card becomes a text-only in-app book only when all of
these hold. Anything unclear stays a link card (fails closed).

- The book's own Pressbooks site names CC BY, CC BY-SA or CC0 as the book
  license. The catalog card's ShareAlike status must agree with the site.
- Every chapter copied names one of those licenses on its own page (the page's
  JSON-LD record, or its license block as a fallback).
- A chapter whose text names any other terms is left out whole. This covers
  NonCommercial, NoDerivatives, "All Rights Reserved" and "used with
  permission". A bare "non-commercial" or "no derivatives" counts only when
  the same paragraph reads like a license or permission note (it names a
  license, Creative Commons, attribution, permission, reprinting or ©), so
  prose about fair use does not count. The check is still broad: a chapter
  that explains Creative Commons licenses can be left out.
- If more than 10% of chapters are left out for other terms, the whole book
  stays a card (counted in whole chapters: exactly 10% is allowed). Chapters left out because they had no readable text (most are
  interactive quizzes) do not count toward the 10%.
- Images, figures, video, audio, embeds, H5P activities and media credits are
  never copied, because each can carry its own license. Readers use "Open
  original" to see them. This includes credit lines typed into the chapter
  text for an image, video or audio clip: a short license or permission note
  that links to a media host (Wikimedia Commons file, Pixabay, Flickr,
  YouTube and similar) or starts with "Image", "Photo", "Figure N" or
  "Video". Credits for adapted text are kept, because CC BY requires them.
  The checks for other terms and for ShareAlike still read the media credits,
  so a chapter with an NC or "used with permission" figure is still left out.
  `mirror.mediaCreditsLeftOut` counts the credit lines left out.
- If a kept chapter mentions CC BY-SA material, the book is marked ShareAlike,
  and its source note says adaptations of those parts must be shared under
  CC BY-SA.

Chapter lines use the book's own numbers when at least half its chapters are
numbered ("1.1 Rocks" becomes "Section 1.1: Rocks", "§97. Greek" becomes
"Section 97: Greek"); other books are numbered in order. Numbered case studies
count as the book's own numbers ("Case 3.1: Pineville Hearing" becomes
"Section 3.1: Case: Pineville Hearing"). A book's config can
name a part to skip (`skipParts`) when it only repeats the chapters, such as an
audio companion, or pages to skip by title (`skipChapters`) when they hold only
an interactive quiz (Statistics for Research Students: nine "Chapter N
Self-Test" pages that keep one sentence introducing the quiz), or other pages
with little to read: Open Music Theory's cross-links ("Go to chapter"), lists of
pieces, worksheets, notation exercises and a second draft of one chapter. The skipped
pages are listed in `mirror.skippedParts` and the source note says so.

Sections that a book's own site lists out of their numbering, in its menu and
its next and previous links ("2.3, 2.1, 2.4, 2.2" in Forest Measurements), are
copied in number order. This applies only to a run of sections in one part
under one chapter number, with no number used twice. Since 2026-12-09 it also
moves a "Resources" section that the site listed before the chapter's last
section (Information Strategies for Communicators, 2.5 to 2.8; Introduction to
Environmental Sciences and Sustainability, 9.5).

The reader's chapter menu shortens a chapter line over 90 characters itself
when a title in capitals follows the label ("Chapter 5: Laboratory Experiments:
The Rationality of …"), so those lines stay whole (until 2026-12-09 they were
split at a colon, which left menu entries such as two identical "Chapter 5:
Laboratory Experiments:" lines). Any other long line is split at a colon or dash
onto two heading lines.
A long book whose pages sit in the book's own parts (3 or more parts, 25 or
more pages, at least 3 pages per part) gets one menu entry per part instead
of one per page: the part's first page opens with a part line ("Part 2:
Types of Sources") and page titles follow as plain headings. A part over
15,000 words keeps an entry for each page too, so the reader's "current
chapter" (read-aloud, AI tools) stays a manageable size.

Besides the license rules, a book stays a card when the text alone does not
work as a book: formulas that vanish as plain text, activities that are mostly
video, audio or drag-and-drop, or one institution's own course material.

Formulas written in LaTeX are copied as readable text: `[latex]` shortcodes,
`\( \)` inline math, and formula images whose alt text holds the LaTeX source
(QuickLaTeX). For example, `\frac{1}{5}` becomes "1/5", `\sqrt{gd}` becomes
"√(gd)", Greek letters, primes, accents ("ū") and operators become their
symbols, a fraction's numerator or denominator of more than one term is
bracketed, and aligned rows become "A = B; = C". Equation environments lose
their wrappers, a grid in brackets reads as a matrix ("(a, b; c, d)"), an
equation number follows the formula ("(6.5)"), and a label over a term follows
it ("0, (zero)"), a binomial reads "(n choose x)", and stacked figures in music
read "6/4". MathML (`<math>`, used by Aerodynamics and Aircraft
Performance) goes through the same rules, so "P+12ρV2=P0" in the page's raw
text is copied as "P + 1/2ρV^2 = P_0".

Tables (`plain_blocks.js`): a data table keeps its columns as "a | b | c" rows,
with its caption on the line before. A merged cell is repeated on each row it
covers ("(same)" when it is long), an empty cell that other columns depend on
reads "(blank)", and a long table is split with its headings repeated. When most
rows hold long cells, the row reads as labelled paragraphs instead
("Milestone: smiles at people"). A media credit inside a table is still left out
and still checked. Before 2026-12-09 a table with any paragraph or list in its
cells was copied one cell per line, and captions were dropped.

Text that sits beside a list or paragraph in the same box, a panel's label
("Solution"), nested glossaries and short bold terms are copied too. Until
2026-12-09 they were lost: about 20,000 words over the books, most of them in
Clinical Procedures for Safer Patient Care. All books were rebuilt from the cache.

Dots printed to lead the eye across a line ("Makes spores ……… Fern") are copied
as one ellipsis.

Raised and lowered text (`<sup>`, `<sub>`) keeps its meaning: digits and signs
become superscript or subscript characters ("10⁻¹⁰ m", "C₆H₁₂O₆", "m/sec²"),
an en dash after a charge is a minus ("SO₄²⁻"), one raised small letter in a
phonetic spelling or after a number becomes a modifier letter ("[pʰ]", "2ⁿ"),
and lowered labels, raised terms with a digit or sign, and short raised
indexes are written as in formulas ("T_alt", "e^(-kt)", "K^B", "k^br"). An
index with no term before it stays plain. A raised "o" (or omicron) before a
temperature scale is a degree sign ("288 °K"). Footnote marks, ordinals ("19th", "150ieme"), ™, and
raised words, notes or marks (a name raised to show pitch, "Notes:", "<w>")
stay plain text. Before 2026-12-09 all of these were flattened
("10-10 m" for an angstrom, "km3"), in every Pressbooks book; all books were
rebuilt from the cache. A book with formulas still gets the note "Formulas may not
display correctly as plain text." Before 2026-12-09 these formulas were copied
as raw `[latex]` markup (Logic, Early Childhood Math) or left out (Oceanography);
those three books were rebuilt from the cache. The source note's copy date is the day the pages were fetched, so a
re-run from the cache keeps it.

Each book keeps its Open Textbook Library record (`source.catalogUrl`), the
original card (`mirror.catalogCard`), the license of every copied chapter
(`mirror.chapters`) and every chapter left out, with the reason
(`mirror.leftOut`). Page 1 of each book is a source note that credits the
authors and publisher, names the license and says what was left out.

## How the sites were read

Only the book home page (its table of contents) and the chapter pages were
fetched, about 3 seconds apart, with each host's robots.txt checked first.
Pressbooks robots.txt disallows `/wp-json/`, `/open/` (exports) and
`/format/`, so none of those were used.

Links to sections inside a chapter (`#...`) are treated as the chapter page
itself, so a chapter is never copied twice.

One slip: before robots.txt was read, 2 requests went to a Pressbooks
`wp-json` API during development. The importer was then changed to read
robots.txt first and to stop using the API.

## Promoted (90)

| OTL id | Book | License | Chapters copied | Left out |
| --- | --- | --- | --- | --- |
| 269 | Physical Geology | CC BY 4.0 (some BY-SA parts) | 128 | 1, other terms |
| 333 | Choosing & Using Sources | CC BY 4.0 | 63 | 0 |
| 359 | About Writing: A Guide | CC BY 4.0 | 49 | 1, a CC BY-NC-ND adaptation |
| 389 | Media Studies 101 | CC BY 4.0 | 50 | 1, other terms |
| 413 | How to Learn Like a Pro! | CC BY 4.0 | 31 | 0 |
| 569 | Keys to Understanding the Middle East | CC BY-SA 4.0 | 26 | 0 |
| 687 | Environmental Biology | CC BY 4.0 | 55 | 3, CC BY-NC material |
| 732 | Introduction to Oceanography | CC BY 4.0 (some BY-SA parts) | 88 | 14 review-question pages with no text |
| 787 | Psychology: The Science of Human Potential | CC BY 4.0 (some BY-SA parts) | 37 | 12 review pages with no text; 1 CC BY-NC-SA chapter |
| 976 | Mt Hood CC Biology 101 | CC BY 4.0 (some BY-SA parts) | 55 | 1 quiz page with no text |
| 1190 | Critical Thinking in Academic Research | CC BY-SA 4.0 | 89 | 0 |
| 1343 | Music Appreciation | CC BY 4.0 (some BY-SA parts) | 18 | 1, "used with permission" text |
| 1406 | The Exciting Dynamics of State and Local Government | CC BY 4.0 | 24 | 0 |
| 1683 | Introduction to Environmental Sciences and Sustainability | CC BY 4.0 | 70 | 3, CC BY-NC material |
| 491 | Fundamental Methods of Logic | CC BY 4.0 | 7 | 0 |
| 888 | Oregon's History: People of the Northwest in the Land of Eden | CC BY 4.0 | 10 | 0 |
| 977 | Mt Hood CC Biology 102 | CC BY 4.0 | 79 | 0 |
| 999 | A Christmas Carol (Dickens, adapted for English learners by Timothy Krause) | CC BY 4.0 | 14 | 0 |
| 1307 | #TheatreAppreciation | CC BY 4.0 | 16 | 0 |
| 1404 | Public Speaking and Democratic Participation | CC BY 4.0 | 32 | 3: two adapt CC BY-NC-SA material; one explains Creative Commons licenses |
| 547 | BC Reads: Adult Literacy Fundamental English, Course Pack 6 | CC BY 4.0 (some BY-SA parts) | 9 | 0 |
| 548 | BC Reads: Adult Literacy Fundamental English, Course Pack 5 | CC BY 4.0 (some BY-SA parts) | 9 | 0 |
| 671 | Canadian History: Post-Confederation (2nd ed.) | CC BY 4.0 (some BY-SA parts) | 165 | 0 |
| 905 | Doing Research | CC BY 4.0 (some BY-SA parts) | 31 | 2: one credits a CC BY-NC video; one adapts CC BY-NC-ND text |
| 1316 | Knowledge For Humans | CC BY-SA 4.0 | 59 | 0 |
| 1804 | Communication in Practice | CC BY 4.0 | 113 | 0 |
| 1808 | Messages that Matter: Public Speaking in the Information Age (3rd ed.) | CC BY 4.0 | 122 | 0 |
| 414 | Supporting Individuals with Intellectual Disabilities & Mental Illness | CC BY 4.0 | 8 | 0 (7 "Audio Compendium" pages skipped: they repeat the chapters for listening) |
| 492 | Greek and Latin Roots: Part II, Greek | CC BY 4.0 | 47 | 0 |
| 692 | Learning to Learn Online | CC BY-SA 4.0 | 33 | 0 |
| 867 | Understanding Document Accessibility | CC BY-SA 4.0 | 27 | 0 |
| 903 | University 101: Study, Strategize and Succeed | CC BY-SA 4.0 | 31 | 1, adapts text "used with permission" |
| 1142 | Mathematics Methods for Early Childhood | CC BY 4.0 | 13 | 1: quotes the Common Core standards ("All rights reserved") |
| 1210 | Methods of Teaching Early Literacy | CC BY 4.0 | 10 | 1, adapts material under other terms |
| 1220 | Microbiomes: Health and the Environment | CC BY 4.0 (some BY-SA parts) | 20 | 2 case studies, other terms |
| 1722 | Teaching Pronunciation with Confidence | CC BY 4.0 | 11 | 0 |
| 950 | Ethical Use of Technology in Digital Learning Environments | CC BY 4.0 | 10 | 0 |
| 1327 | Introduction to Criminology (2nd ed.) | CC BY 4.0 | 192 | 0 |
| 1508 | Language Encounters on the French Colonial Mississippi | CC BY 4.0 | 10 | 0 |
| 1839 | ReStorying Education | CC BY 4.0 | 9 | 1: a map credit under CC BY-NC-SA (exactly 10%, allowed) |
| 1881 | Oral/Interpersonal Communication | CC BY 4.0 | 101 | 4 reference and figure-credit pages under other terms |
| 238 | Information Strategies for Communicators | CC BY 4.0 | 203 | 0 |
| 433 | Ethics in Law Enforcement | CC BY 4.0 | 51 | 1: a "© Province of British Columbia. All rights reserved" note |
| 438 | Introduction to Tourism and Hospitality in BC (2nd ed.) | CC BY 4.0 | 73 | 4: NC image credits and rights-reserved video transcripts |
| 615 | Message Processing: The Science of Creating Understanding | CC BY 4.0 | 5 | 0 |
| 667 | Introduction to Design Equity | CC BY 4.0 | 7 | 0 |
| 685 | Principles of Microeconomics: Scarcity and Social Provisioning | CC BY 4.0 | 135 | 0 (103 formulas copied as text; one table row lost its "<" on the book site itself) |
| 1288 | Writing for Digital Media | CC BY 4.0 | 17 | 1: the copyright chapter (fair use prose; the check fails closed) |
| 1799 | CALL Principles and Practices | CC BY 4.0 | 70 | 0 |
| 1958 | Introductory Animal Physiology | CC BY 4.0 | 28 | 0 (51 formulas copied as text, most from formula-image alt text) |
| 2019 | Management: Financial, Social, and Ecological Well-Being | CC BY-SA 4.0 | 18 | 0 |
| 123 | Electronic Commerce: The Strategic Perspective | CC BY 4.0 | 9 | 1: a chapter naming other terms (exactly 10%, allowed) |
| 344 | Graphic Design and Print Production Fundamentals | CC BY 4.0 | 54 | 1: a CC BY-NC-ND quotation |
| 496 | Financial Strategy for Public Managers | CC BY 4.0 | 21 | 0 |
| 505 | Health Case Studies | CC BY-SA 4.0 | 49 | 0 |
| 652 | OER: A Field Guide for Academic Librarians | CC BY 4.0 | 19 | 2 that discuss licenses (the check fails closed) |
| 892 | Introduction to Industrial Engineering | CC BY 4.0 | 12 | 0 |
| 989 | Principles of Biology | CC BY 4.0 | 162 | 1 practice-question page with no text |
| 1019 | The Bible and Music | CC BY 4.0 | 37 | 0 (its listening examples are linked videos: "Open original") |
| 1348 | A Practicum in Behavioral Economics | CC BY 4.0 | 10 | 0 (894 formulas copied as text) |
| 1408 | Comparative Vertebrate and Human Anatomy | CC BY 4.0 | 22 | 0 |
| 1793 | Community and Public Health Nursing: A Call to Action | CC BY 4.0 | 13 | 0 |
| 354 | Database Design - 2nd Edition | CC BY 4.0 | 16 | 1: a chapter adapted from another source names other terms (fails closed) |
| 367 | Clinical Procedures for Safer Patient Care | CC BY 4.0 | 80 | 0 |
| 460 | Forest Measurements | CC BY 4.0 | 40 | 0 (sections put in number order) |
| 612 | Building Maintenance & Construction: Tools and Maintenance Tasks (Interactive) | CC BY 4.0 | 36 | 0 (225 formulas copied as text; sections put in number order) |
| 775 | Quantitative Problem Solving in Natural Resources | CC BY-SA 4.0 | 15 | 0 (282 formulas copied as text) |
| 847 | Vaccine Practice for Health Professionals: 1st Canadian Edition | CC BY-SA 4.0 | 70 | 9: 7 self-assessment quiz pages with no text, 2 pages crediting NC videos |
| 848 | The Complete Subjective Health Assessment | CC BY-SA 4.0 | 24 | 0 |
| 974 | Fundamentals of Anatomy and Physiology | CC BY-SA 4.0 | 141 | 0 |
| 1017 | An Open Guide to Data Structures and Algorithms | CC BY 4.0 | 12 | 0 |
| 1035 | Aerodynamics and Aircraft Performance, 3rd edition | CC BY 4.0 | 11 | 0 (330 MathML formulas copied as text) |
| 1147 | Medical Terminology for Healthcare Professions | CC BY 4.0 | 19 | 0 |
| 1167 | Patterns for Beginning Programmers | CC BY 4.0 | 29 | 0 |
| 1191 | Statistics for Research Students | CC BY 4.0 | 40 | 0 (9 self-test quiz pages skipped by title) |
| 1289 | Ultrasound Physics and its Application in Medicine | CC BY 4.0 | 12 | 0 |
| 1403 | Leading Change in Health Systems: Strategies for RN-BSN Students | CC BY 4.0 | 28 | 3: reference pages that credit "used with permission" or "all rights reserved" media |
| 1409 | Leveraging Data Visualization to Communicate Effectively | CC BY 4.0 | 8 | 0 |
| 1441 | Introducing Mathematical Biology | CC BY 4.0 | 24 | 0 (1,319 formulas copied as text) |
| 432 | Introductory Business Statistics with Interactive Spreadsheets - 1st Canadian Edition | CC BY 4.0 | 9 | 0 |
| 851 | Applied Fluid Mechanics Lab Manual | CC BY 4.0 | 10 | 0 |
| 904 | Red Seal Landscape Horticulturist Identify Plants and Plant Requirements (F2 - 1&2) | CC BY 4.0 | 22 | 0 (1 quiz page skipped by title) |
| 961 | A Mixed Course-Based Research Approach to Human Physiology | CC BY-SA 4.0 | 18 | 1: the RNA vaccines chapter is CC BY-NC-SA |
| 1254 | Open Music Theory | CC BY-SA 4.0 | 116 | 5: 2 chapters under other licenses, 3 crediting "used with permission" or "all rights reserved" media; 20 pages skipped by title |
| 1421 | Anatomy and Physiology Laboratory Manual for Nursing and Allied Health | CC BY 4.0 | 30 | 0 |
| 1446 | Foundations of Aural Skills | CC BY-SA 4.0 | 122 | 1: a chapter crediting an "all rights reserved" figure |
| 1679 | Gateway to Business Analytics with Microsoft Excel® | CC BY 4.0 | 11 | 0 |
| 1696 | The DEI Metadata Handbook | CC BY 4.0 | 7 | 0 |
| 1777 | Significant Statistics: An Introduction to Statistics | CC BY-SA 4.0 | 51 | 1: a chapter crediting an NC figure |
| 1778 | Microbiology, Pharmacology, and Immunology for Pre-Clinical Students | CC BY 4.0 | 9 | 1: a chapter crediting a figure under other terms |

## Surveyed and not promoted (stay cards)

| OTL id | Book | Reason |
| --- | --- | --- |
| 622 | Human Nutrition | 115 of 132 chapters are CC BY-NC-SA on the book site. |
| 648 | American Environmental History | The site says CC BY-NC-SA; the catalog says CC BY-SA. |
| 966 | Fish, Fishing, and Conservation | 14 of 16 chapters mark other terms, such as "used with permission" figure credits. |
| 979 | American Literature I | 144 chapters are only marked Public Domain by the editor (not accepted on that alone); 9 are CC BY-NC-SA. |
| 1344 | Exploring the Arts | 4 of 22 chapters mark other terms (over the 10% limit). |
| 1924 | Sociology in Everyday Life | 42 of 89 chapters include All Rights Reserved or NC material. |
| 1925 | Understanding Human Development | 17 of 119 chapters include NC or All Rights Reserved material. |
| 2112 | Politics, Power, and Purpose | No card for it in the catalog snapshot. |
| 429 | Canadian History: Pre-Confederation | 32 of 135 chapters mark other terms (over the 10% limit). |
| 436 | Introduction to Sociology (2nd Canadian ed.) | 9 of 23 chapters mark other terms (over the 10% limit). |
| 565 | Modern Blueprint for College and Career Success | The site refused the request (HTTP 403); not retried. |
| 774 | English Composition | 7 of 21 chapters mark other terms (over the 10% limit). |
| 1026 | Writing for Change | The site says CC BY-NC-SA; the catalog says CC BY. |
| 1231 | Where Does Art Come From? | 16 of 23 chapters mark other terms (over the 10% limit). |
| 1419 | Reading and Writing Successfully in College | 11 of 47 chapters mark other terms (over the 10% limit). |
| 1688 | Green Tea Intermediate English Communication OER | Passes the license rules, but it is built around video and audio; without them the text is mostly instructions such as "Watch the video and take notes". |
| 1757 | Huma 207: Exploring the Arts and Culture of the World | 19 of 50 chapters mark other terms (over the 10% limit). |
| 1760 | Beyond Cook | 3 of 19 chapters mark other terms (over the 10% limit). |
| 1859 | Inequality and Interdependence | 61 of 94 chapters mark other terms (over the 10% limit). |
| 503 | In the Community | Interactive English-learner workbook; most activities are drag-and-drop scales, tables and listening tasks. |
| 570 | Mathematics for Elementary Teachers | Its formulas are math markup that does not survive as text ("Jenny was asked to compute . She wrote:"). |
| 678 | Web Accessibility for Developers | The site says CC BY-SA; the catalog says CC BY. |
| 681 | Write Here, Right Now | Built from 220 short activity pages ("Your Turn!", "Watch This!") that depend on video and do not read as a book. |
| 682 | No Limits | Written for one university's first-year seminar (its history, offices and policies). |
| 936 | Trauma Informed Behaviour Support | 6 of 31 chapters mark other terms (over the 10% limit). |
| 1105 | A Possession Forever | 1 of 8 chapters marks other terms (over the 10% limit). |
| 1487 | Lost Without It (GPS) | A university surveying course; several chapters depend on formulas that do not survive as text. |
| 1640 | Introduction to Health | The site refused a chapter request (HTTP 403); not retried. |
| 1735 | Environmental Justice | 8 of 17 chapters mark other terms (over the 10% limit). |
| 1964 | Chemistry and the Environment | Marked "Revisions in Progress", and 1,350 formulas would not survive as text. |
| 1245 | American Literatures Prior to 1865 | 60 of 127 chapters are under other terms (NC licenses or rights-reserved works). |
| 1334 | American Literatures After 1865 | 37 of 95 chapters are under other terms. |
| 688 | Introduction to the American Criminal Justice System | Chapters are licensed CC BY-NC-SA on the book site (63 of 113); the catalog says CC BY. |
| 930 | Contemporary Families | An Equity Lens: 64 of 104 chapters are under other terms. |
| 1860 | Sociology of Gender | An Equity Lens: 19 of 34 chapters are under other terms. |
| 1923 | Changing Society | 53 of 88 chapters are under other terms. |
| 1185 | Dress, Appearance, and Diversity in U.S. Society | Built as one university's course (learning-outcome codes, Canvas assignments, 52 embedded videos in 13 chapters). |
| 1079 | Advanced Public Speaking | The book site says CC BY-NC 4.0. |
| 1345 | Writing Rhetorically | 9 of 39 chapters are under other terms. |
| 1894 | Economics for the Greater Good | The site refused the request (HTTP 403); not retried. |
| 526 | The Meaning of Love | The book's web address no longer resolves (checked 2026-12-09). |
| 1633 | Making Open Educational Resources with and for PreK12 | 5 of 18 chapters are under other terms. |
| 1857 | Introduction to Human Services | An Equity Lens: 22 of 67 chapters are under other terms. |
| 1956 | Research and the Information Landscape | Written as one university's weekly course (week overviews, its instructors, libraries and consortium). |
| 1062 | Library 160 | Written for one university's library tools (its search system, Net-ID and Get it@ISU links). |
| 267 | The Changing Story | Its copyright page excludes all poetry, art, photography, video and music in the book from the CC license (used with permission), and the chapters quote poems and song lyrics. |
| 437 | British Columbia in a Global Context | 9 of 73 chapters are under other terms (over the 10% limit). |
| 450 | A Different Road To College | 2 of 14 chapters are under other terms (over the 10% limit). |
| 456 | Project Management | 12 of 21 chapters are under other terms. |
| 696 | Oregon Writes Open Writing Text | 22 of 23 chapters are under other terms. |
| 763 | Tools for Podcasting | The site refused the request (HTTP 403); not retried. |
| 991 | Technical Writing for Technicians | Written for one college's courses (LBCC WD4 and IN4), following the course's weekly to-do list on Moodle. |
| 1207 | Individual and Family Development, Health, and Well-being | 31 of 67 chapters are under other terms. |
| 1519 | Peer Review: A Critical Primer and Practical Course | A short self-paced course built from activities ("Do: Free Write", "Watch: ..."). |
| 2033 | Technical Writing Essentials | 5 of 44 chapters are under other terms (over the 10% limit). |
| 679 | Digital Accessibility as a Business Practice | 12 of 72 chapters are under other terms (over the 10% limit). |
| 680 | Professional Web Accessibility Auditing Made Easy | 10 of 82 chapters are under other terms (over the 10% limit). |
| 877 | Fundamentals of Business Law | The book's web address no longer resolves (checked twice on 2026-12-09). |
| 988 | Radiation Safety | One college's industrial radiography course (flash cards to show the instructor for credit, unit quizzes, lists of video links). |
| 1274 | The Path to Funding | The site refused a chapter request (HTTP 403); not retried. |
| 1481 | Technology Tools for Leaders | 1 of 8 chapters is under other terms (over the 10% limit). |
| 1627 | Unlocking the Digital Age: The Musician's Guide to Research | The site refused the request (HTTP 403); not retried. |
| 1950 | Race, Crime and Injustice | 29 of 68 chapters are under other terms. |
| 2002 | Becoming a Change Facilitator | The book's contents page lists no chapters (only downloads, which robots.txt does not allow). |
| 1221 | Introduction to Financial Analysis | The book's web address does not resolve (checked twice on 2026-12-09). |
| 1861 | Introduction to Criminology: An Equity Lens | 20 of 63 chapters are under other terms (over the 10% limit). |
| 1865 | Open Education Down UndOER: Australasian Case Studies | 6 of 30 chapters are under other terms (over the 10% limit). |
| 827 | Informal Calculus with Applications to Biological and Environmental Sciences | The book's web address is gone (HTTP 410 on 2026-12-09). |
| 1016 | Linear Transformations on Vector Spaces | Each page only links to a chapter file to download. |
| 1201 | Anatomy and Physiology 2 Lab Manual | About half its pages are lists of structures to find on pictures and models; 1421 covers the same subject in full. |
| 1250 | Building Information Modeling using Revit | Click-by-click steps that depend on 681 screenshots. |
| 1311 | Plan para el éxito en la universidad | The book is in Spanish (this importer copies English books). |
| 1410 | Curriculum Development for Christian Ministry | 1 of 9 chapters is under other terms (over the 10% limit). |
| 1480 | General Inpatient Management of Pediatric Diabetes Mellitus | One hospital's own inpatient protocol, for its staff. |
| 1646 | Dublin Core quick start | The site's robots.txt blocks one of its chapter addresses. |
| 1750 | Music Composition & Theory | The lessons walk through scores that are pictures (222 of them). |

## Re-running

`node reading_library/import_pressbooks_full_texts.js --survey --cache-dir <dir>`
checks every book without writing. Fetched pages are cached in that folder, so
later runs do not fetch them again. `--fetch` rewrites the books and their index entries.
A re-run reads the saved catalog card, so it is safe to repeat. Add
`--skip-failed` to write the books that pass when one fails.
