# Introduction to Information Retrieval: Session 14 - Query Expansion (Fall 2022)

## 1. Information Needs, Queries & Interaction

An **information need** (sometimes called an information problem) is the underlying cause of the query submitted to a search engine. A short keyword query can be a poor representation of that need: web queries average roughly 2.3 words compared to roughly 30 words in Community Question Answering (CQA) queries. Interaction during query formulation, reformulation, and result browsing helps refine the description of the user’s information need.

Historical intermediary query languages supported explicit operators such as wildcards (`!`), proximity windows (`/5` for 5-word windows, quotation marks for adjacent words, `P` for same paragraph), and Boolean logic. Modern users rely on simple keyword queries, where query refinement techniques are essential.

## 2. Query Refinement: Stemming & Spell Checking

### Query-Based Stemming & Stem Classes

The initial stages of query processing must mirror document processing so query terms match indexed terms. In **query-based stemming**, documents are stored unstemmed and the query is expanded at search time using word variants (for example, expanding “rock climbing” with “climb”).

A **stem class** is the group of words mapped to the same stem by a stemmer (e.g., Porter stemmer on TREC News). Because raw stem classes can be overly broad, they are refined via co-occurrence analysis using **Dice’s Coefficient** and graph connected components:

\text{Dice}(a, b) = \frac{2 n_{ab ParseError: Unexpected end of input in a macro argument, expected '}' at end of input: …= \frac{2 n_{ab

{n_a + n_b}}}

where n sub a and n sub b are the numbers of text windows containing terms a and b, and n_{ab ParseError: Expected '}', got 'EOF' at end of input: n_{ab} is the number of windows containing both.

### Spell Checking, Edit Distance & Soundex

- 10–15% of all web queries contain spelling errors.
- **Damerau-Levenshtein distance** counts the minimum number of single-character insertions, deletions, substitutions, or adjacent transpositions needed to transform one word into another (about 80% of errors have edit distance 1).
- Candidate lookup is accelerated by restricting to words starting with the same character, similar length, or matching phonetic code (such as **Soundex**).
- Ranking “Did you mean...” suggestions requires **context** (e.g., “trial lawers” resolves to “trial lawyers” rather than “lowers” or “layers”) and handling **run-on errors** where spaces are omitted (e.g., “mainscourcebank”).

## 3. Noisy Channel Model for Spelling Correction

In the noisy channel model, a user intends to write word w according to language model probability P of w (or contextual bigram P of open paren w sub 1 divides w sub 2 close paren), while a noisy channel introduces error e with error-model probability P of open paren e divides w close paren. By Bayes’ rule, candidate corrections are ranked by:

P

(

w

|

e

)

∝

P

(

e

|

w

)

P

(

w

)

To incorporate previous-word context w sub p and handle run-on or ambiguous corrections, the language model interpolates unigram and bigram probabilities:

P_{\text{ctx ParseError: Unexpected end of input in a macro argument, expected '}' at end of input: P_{\text{ctx

(w) = \lambda P(w) + (1 - \lambda) P(w | w_p)}}

For example, given the query “Portland Moine”, both “Mine” and “Maine” have high prior probability P of w, but P of open paren Maine divides Portland close paren is greater than P of open paren Mine divides Portland close paren.

## 4. Query Expansion & Term Association Measures

Automatic and semi-automatic query expansion improves recall by adding related terms identified through term co-occurrence across the entire collection, query logs, or top-ranked documents. General thesauri without context are typically ineffective.

| Measure | Formula | Properties |
| --- | --- | --- |
| Dice’s Coefficient | \frac{2 n_{ab ParseError: Unexpected end of input in a macro argument, expected '}' at end of input: \frac{2 n_{ab{n_a + n_b}}} | Symmetric overlap normalized by average term frequency |
| Mutual Information (MI) | \log \frac{n_{ab} \cdot N}{n_a n_b ParseError: Unexpected end of input in a macro argument, expected '}' at end of input: …cdot N}{n_a n_b} | Favors low-frequency terms; rank equivalent to \frac{n_{ab ParseError: Unexpected end of input in a macro argument, expected '}' at end of input: \frac{n_{ab{n_a n_b}}} |
| Expected Mutual Information (EMIM) | \frac{n_{ab ParseError: Unexpected end of input in a macro argument, expected '}' at end of input: \frac{n_{ab{N} \log \frac{n_{ab} \cdot N}{n_a n_b}}} | Weights MI by joint probability to dampen rare-term bias |
| Pearson’s Chi-Squared (chi squared) | \frac{(n_{ab} - n_a n_b / N)^2}{n_a n_b / N ParseError: Unexpected end of input in a macro argument, expected '}' at end of input: …^2}{n_a n_b / N} | Compares observed co-occurrence against independence expectation n sub a n sub b divided by N |

Expanding on the whole query captures context: using Dice with “tropical fish” yields *goldfish, reptile, aquarium, coral, frog, exotic, stripe, regent, pet, wet*. Query logs with click data are an even stronger source (e.g., MSN log co-occurring query words for “tropical fish”: *stores, pictures, live, sale, types, clipart, blue, freshwater, aquarium, supplies*). Context vectors represent words by their co-occurring words so candidate expansion terms can be ranked against a query.

## 5. Relevance Feedback & Pseudo-Relevance Feedback

In **relevance feedback**, a user marks relevant (and optionally non-relevant) documents in the initial result list, and the system reweights and expands the query. In **pseudo-relevance feedback (PRF)** (such as RM3), the system assumes the top-ranked documents are relevant without user input.

- **Full HTML Trap (“tropical fish” top-10):** Raw top-10 documents are dominated by stopwords and HTML markup (*a: 926, td: 535, href: 495, http: 357, width: 345, com: 343*).
- **Snippets without Stopwords:** Filtering to hit summaries and removing stopwords surfaces domain terms: *fish (28), tropical (26), aquarium (8), freshwater (5), breeding (4), information (3), species (3), tank (2)*.
- **Explicit Feedback (Document 7: “Breeding tropical fish”):** Most frequent terms focus tightly on the user’s intent: *breeding (4), fish (4), tropical (4), marine (2), pond (2), coldwater (2), keeping (1), interested (1)*.

While effective in laboratory benchmarks, PRF can fail when the initial top-ranked list contains few relevant documents; interactive query suggestion is more common in commercial search engines.

## 6. Personalization & Local Geographic Search

Identical keyword queries can represent different information needs depending on who submitted the query, why, where, and what prior queries appeared in the session. Desktop/profile-based personalization raises privacy concerns and suffers from shifting user needs, whereas session query logs and cookies provide stronger short-term context.

**Local (Geographic) Search** (relevant to 10–15% of queries) follows three steps: (1) identify the geographic region associated with web pages via metadata or place names in text, (2) identify the geographic region of the query or originating device, and (3) combine geographic signals with text and link-based features during ranking.

**Next Session:** Learning to Rank models and Fusion methods for IR (reading: Chapter 6 of Croft et al.; consider RM3 for Assignment 3).
