# Introduction to Information Retrieval: Session 1 - Introduction

## 1. Course Overview, Grading, and Resources (Slides 1-11)

### Motivation: Finding Answers to Information Needs (Slides 2-3)

Lost in a corridor looking for Payson Smith 41: our information need is finding the classroom, and we search by asking people, searching online, or reading wall signs. The main goal of this course is to help people find the answer to their information needs.

> "The only thing that you absolutely have to know, is the location of the library."

### Course Description & Learning Outcomes (Slides 4-6)

An introduction to the theories and implementation techniques used in modern search engines. Students develop their own search engines in Python using available information retrieval (IR) toolkits, covering Boolean, vector space, probabilistic, and neural IR models, search result evaluation, and text processing (NLP).

- Describe the different information retrieval models.
- Analyze the performance of an information retrieval system.
- Design and implement real applications using information retrieval.
- Apply clustering and classification techniques to a corpus of texts.
- Understand and apply neural information retrieval models.

**Email Policy:** Email Dr. Mansouri ([behrooz.mansouri@maine.edu](mailto:behrooz.mansouri@maine.edu)) to join the class email list. Use the subject prefix `IRCourse-Main Message` (for example, `IRCourse-Assignment1, Question 2 is not clear`).

### Course Organization, Grading, Mud Cards, and Schedule (Slides 7-9)

This is a project-based course with no final exam. All 5 assignments and the 3-part project are coded in Python. Office hours are Tuesdays and Thursdays, 10:00 to 11:00 AM. Course schedule and materials are posted on the [Fall 2022 IR Course Schedule Page](https://cs.usm.maine.edu/~behrooz.mansouri/courses/IR2022.html).

| Component | Weight | Details |
| --- | --- | --- |
| 5 Assignments | 40% | 8% per assignment; coded in Python. |
| Project Part 1 | 10% | First milestone of the semester search engine project. |
| Project Part 2 | 25% | Second milestone of the semester search engine project. |
| Project Part 3 | 25% | Final milestone of the semester search engine project. |
| Mud Cards (Extra Credit) | +5% | After each session, submit a summary paragraph, most interesting point, confusing items to revisit, and any other questions. |

**Course Policies:** Late submissions are accepted up to 48 hours past the deadline with a 20% penalty. Grade disputes must be raised within one week. Academic dishonesty carries harsh penalties. Ask assignment or project questions at least 24 hours before the deadline, and provide specific diagnostic details rather than generic messages such as "My code is not working, I don't know why."

### Course Textbooks and Toolkits (Slide 10)

- *Introduction to Information Retrieval* by Manning, Raghavan, and Schuetze (2008): [Stanford IR Book Online](https://nlp.stanford.edu/IR-book/information-retrieval-book.html).
- *Search Engines: Information Retrieval in Practice* by Croft, Metzler, and Strohman (2009): [UMass CIIR Search Engines Book](http://ciir.cs.umass.edu/irbook/).
- [PyTerrier ECIR 2021 Tutorial on GitHub](https://github.com/terrier-org/ecir2021tutorial).
- [Hugging Face NLP Course (Chapter 1)](https://huggingface.co/course/chapter1/1).
- Additional research papers announced via the USM course portal.

## 2. What Is Information Retrieval? (Slides 12-24)

### Foundational Definitions (Slides 12-16)

- **Gerard Salton (1968):** "Information retrieval is a field concerned with the structure, analysis, organization, storage, searching, and retrieval of information."
- **Christopher Manning (2009):** "Information retrieval (IR) is finding material (usually documents) of an unstructured nature (usually text) that satisfies an information need from within large collections (usually stored on computers)."
- **Behrooz Mansouri:** "Retrieving information for the user so that by using the information, the user can answer the information need they have in mind."

IR systems combine **Information** (distinguished from raw data and knowledge), **Retrieval** (distinguished from creation), and **Systems** (an automated part of a human process).

### The DIKW Pyramid and Information Types (Slides 17-20)

- **Data:** Raw representation, symbols, or signs (example: 100%, 85%, 70%).
- **Information:** Processed data useful to answer questions in context (example: course grades 100%, 85%, 70%).
- **Knowledge:** Organized information that can be acted upon (example: a grade above 93% earns an A).
- **Wisdom:** Applied knowledge (example: spend enough time on the course to earn an A).

**Information Types:** Text, Image, People, Table, Video, Geographic, and Audio. **Retrieval Tasks:** Known-item search (find Walmart in Portland), answer seeking (is Portland the largest city in Maine?), learning about something (planning a vacation in Portland), and learning where to do something (where to rent a boat in Portland).

### Comparing Databases (Data Retrieval) vs. Information Retrieval (Slides 21-24)

| Dimension | Database (Data Retrieval) | Information Retrieval (IR) |
| --- | --- | --- |
| Data Structure | Structured data with well-defined schema | Mostly unstructured natural language text (also XML, HTML) |
| Query | Unambiguous formal query | Imprecise natural language query |
| Result | Exact and correct (a single erroneous object means total failure) | Relevant or not relevant (small inaccuracies may go unnoticed) |
| Interaction | Single query | Sequence of iterative interactions and sense-making |

**Iterative Search & Sense-Making (Brenda Dervin, 1980s):** Users translate an information need into a query, retrieve results, browse, and refine their understanding through sense-making, because searchers often do not initially know the exact problem, what information is needed, or how to ask for it.

## 3. IR Systems, Terminology, Precision, and Recall (Slides 25-35)

### Core IR Architecture & Terminology (Slides 25-29)

Users with information needs formulate queries submitted to a retrieval system over a document collection to obtain ranked search results. Evaluation protocols pair ranked results with assessor relevance judgments to compute effectiveness measures.

- **Information Need:** The subject the user desires to know more about.
- **Query:** What the user conveys to the computer to communicate the information need.
- **Document:** The retrieval unit (web page, email, paper, or text message).
- **Collection:** The group of documents searched over.
- **Efficiency:** How fast a search system responds (response time, speed).
- **Effectiveness:** How well a system returns relevant search results (quality), measured via Precision and Recall.

### Precision, Recall, and Worked Comparison (Slides 30-35)

**Precision** is the fraction of returned results that are relevant. **Recall** is the fraction of relevant documents in the collection that are returned. Perfect recall is trivial by retrieving everything, while high precision is easy by retrieving only one very likely relevant document. For the example query "Portland Housing" (4 relevant documents in the collection, top 5 returned):

- IR System 1: Recall sub 1 equals two fourths and Precision sub 1 equals two fifths.
- IR System 2: Recall sub 2 equals one fourth and Precision sub 2 equals one fifth.

| Rank | System 1 Recall | System 1 Precision | System 2 Recall | System 2 Precision |
| --- | --- | --- | --- | --- |
| 1 | 0.00 | 0.00 | 0.25 | 1.00 |
| 2 | 0.00 | 0.00 | 0.25 | 0.50 |
| 3 | 0.00 | 0.00 | 0.25 | 0.33 |
| 4 | 0.25 | 0.25 | 0.50 | 0.50 |
| 5 | 0.50 | 0.40 | 0.50 | 0.40 |
| 6 | 0.50 | 0.33 | 0.75 | 0.50 |
| 7 | 0.50 | 0.29 | 0.75 | 0.43 |
| 8 | 0.75 | 0.38 | 0.75 | 0.38 |
| 9 | 0.75 | 0.33 | 1.00 | 0.44 |
| 10 | 1.00 | 0.40 | 1.00 | 0.40 |

**Task Orientation (Slide 35):** *Recall-oriented* tasks seek as many relevant documents as possible; *precision-oriented* tasks seek a few high-quality relevant documents at the top of the ranking.

## 4. History of Information Retrieval and Big Issues (Slides 36-46)

### From Memex (1945) to Neural IR (Slides 36-40)

In 1945, Vannevar Bush described the hypothetical **Memex** ("memory extender") in *The Atlantic Monthly* ("As We May Think"), envisioning mechanized microfilm storage with associative trail codes that inspired hypertext and the World Wide Web. Reference videos: [Memex Animation Part 1 (YouTube)](https://www.youtube.com/watch?v=c539cK58ees) and [Memex Animation Part 2 (YouTube)](https://www.youtube.com/watch?v=pW4SS_9nXyo).

| Era | Key Milestones and Systems |
| --- | --- |
| 1945 | Vannevar Bush proposes Memex. |
| 1950s | Calvin Mooers coins "information retrieval"; Cranfield experiments by Cyril W. Cleverdon (1956). |
| 1960s | Boolean IR; Gerard Salton develops the SMART system (Vector Space Model, relevance feedback, Rocchio classification). |
| 1970s-1980s | Vector Space Model (VSM) for automatic indexing (1971); TF-IDF term weighting. |
| 1990s | [TREC (NIST)](https://trec.nist.gov/), FIRE, Yahoo!, Okapi BM25, PageRank, and Google. |
| 2000s | Google News; [CLEF Multilingual Evaluation Initiative](https://www.clef-initiative.eu/). |
| 2010s-2020s | Word2Vec, Neural IR, BERT, and ColBERT; web growth tracked by [Statista](https://www.statista.com/). |

### Big Issues in IR, Search Engines, and Next Session (Slides 41-46)

- **Relevance & Vocabulary Mismatch:** Exact matching (databases or `grep`) fails when users and authors name the same concept differently. Topical relevance also differs from user-oriented relevance.
- **Evaluation & Information Needs:** Designing sound evaluation measures and interactive interfaces so users can express evolving needs.
- **Search Engines:** Practical application of IR techniques at scale; open-source search engines include Lucene, Lemur, Galago, and Terrier (PyTerrier).
- **Next Session (Python Refresher):** Review the [Official Python 3 Tutorial](https://docs.python.org/3/tutorial/) and Google Colab Notebooks Getting Started guide.
