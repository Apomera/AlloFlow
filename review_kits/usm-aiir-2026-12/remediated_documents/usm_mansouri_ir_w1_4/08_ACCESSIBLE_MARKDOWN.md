# Introduction to Information Retrieval: Session 4 - Tokenization and Stemming

## 1. Character Encoding and Retrieval Units (Slides 1-11)

### Character Encodings (Slides 3-8)

Before indexing, raw bytes must be decoded into a linear character sequence:

| Encoding | Width / Structure | Key Characteristics |
| --- | --- | --- |
| ASCII | 7-bit (128 symbols) | 95 graphic symbols and 33 control characters (for example, `01000001` equals 65 sub 10 equals 101 sub 8 equals 41 sub 16 for 'A'; decimal 7 is bell). |
| East Asian Sets | 2-byte schemes (e.g., EUC) | Regional sets include GB (China), BIG5 (Taiwan), JIS (Japan), KS (Korea), TCVN (Vietnam), and unified CJK EACC. |
| UTF-8 (Unicode) | Variable 1 to 4 bytes | ASCII-compatible; preferred encoding for web pages, email, and disk file systems. |
| UTF-16 (Unicode) | Variable 2 or 4 bytes | Incompatible with ASCII; used internally by Windows, Java, and .NET. |

### Document / Retrieval Unit Granularity (Slides 9-11)

Choosing the indexing unit (book, chapter, section, paragraph, or sentence) involves a precision-recall tradeoff: units that are too large produce false matches (e.g., "Chinese" in Chapter 1 and "toys" in the last chapter matching "Chinese toys"), whereas units that are too small hurt recall when query terms span adjacent passages.

## 2. Tokenization and Byte-Pair Encoding (Slides 12-27)

### Tokens, Types, and Terms (Slides 12-15)

For "to sleep more to learn": **Tokens** = `to, sleep, more, to, learn`; **Types** = `to, sleep, more, learn`; **Terms** (after stopword removal) = `sleep, more, learn`. Practical issues include apostrophes (Maine's), hyphens (Dover-Foxcroft), multi-word names (San Francisco), dates and phone numbers such as [(686) 753-2910](tel:+16867532910), French elisions (`L'ensemble`), German compounds (`Kraftfahrzeughaftpflichtversicherung`), unsegmented Chinese/Japanese text, and right-to-left connected Persian/Arabic scripts.

### Word, Character, and Subword Tokenization (Slides 16-19)

| Strategy | Advantages | Disadvantages |
| --- | --- | --- |
| Word-based | Easy to implement. | Huge vocabulary; misses contractions/variants; fails on space-free languages (Chinese); misspellings create new tokens. |
| Character-based | No or very few out-of-vocabulary (OOV) tokens; tiny vocabulary. | Individual characters lack word semantics; much longer sequences to process. |
| Subword (BPE, WordPiece) | Solves OOV problem with manageable vocabulary size (e.g., `Token` + `##ization`). | Requires corpus training and careful merge configuration. |

### Byte-Pair Encoding (BPE) Worked Example (Slides 20-27)

Introduced for NMT by Sennrich, Haddow, and Birch (ACL 2016), BPE greedily merges the most frequent adjacent symbol pair iteratively using an end-of-word marker `__`. On the training corpus (`5 low__`, `2 lowest__`, `6 newer__`, `3 wider__`, `2 new__`), initial vocabulary `{__, d, e, i, l, n, o, r, s, t, w}` merges in order: `er` (9), `er__` (9), `ne` (8), `new` (8), followed by `lo`, `low`, `newer__`, `low__`. At inference, `newer__` becomes `[newer__]` and `lower__` becomes `[low, er__]`. Assignment: compare WordPiece against BPE on the same corpus.

## 3. Stopwords, Normalization, Stemming, and Lemmatization (Slides 28-42)

### Stopword Removal & Token Normalization (Slides 28-32)

Removing high-frequency function words (*the, of, and, to*; see the [Ranks NL Stopwords Reference](https://www.ranks.nl/stopwords)) shrinks index size, though phrase queries like "to be or not to be" or "flights to Portland Maine" can suffer. Normalization maps variants into equivalence classes: stripping periods (`U.S.A` to `USA`, mindful of `C.A.T` vs. `CAT`), removing hyphens (`anti-discriminatory`), handling British/American spelling (`color`/`colour`), and folding diacritics (`resume`).

### Stemming vs. Lemmatization (Slides 33-42)

Stemmers are evaluated by correctness, retrieval efficiency, and compression. Errors include **over-stemming** (false positives: *centennial, century, center* all mapped to `cent`) and **under-stemming** (false negatives: *acquire* to `acquir` vs. *acquisition* to `acquis`).

- **[Porter Stemmer (1980)](https://tartarus.org/martin/PorterStemmer/):** Rule-based English suffix stripper using word measure m is greater than 0 over vowel-consonant pattern open paren V C close paren to the m-th power (e.g., `connecting -> connect`, `caresses -> caress`, `agreed -> agree` while `feed -> feed`). Low error rate, though stems are not always valid dictionary words.
- **Krovetz Stemmer (1993):** Hybrid dictionary + suffix method producing real words; lower false positives (e.g., *Policy* vs. *Police*) with slightly higher false negatives (*noise/noisy*).
- **Lemmatization (Slides 41-42):** Context-aware reduction to dictionary headwords (lemmas) using lexical resources such as WordNet (e.g., *am, are, is* to *be*; *the boy's cars are different colors* to *the boy car be different color*).

## 4. Phrases, N-grams, Zipf's Law, and NLTK (Slides 43-56)

### Phrases and Google N-grams (Slides 43-46)

Multi-word phrases ("University of Southern Maine", "Red apple") reduce ambiguity. Word n-grams (unigrams, bigrams, trigrams) are generated with a sliding window of size n. See the [Google Research N-gram Announcement](https://ai.googleblog.com/2006/08/all-our-n-gram-are-belong-to-you.html), [Google Books Ngram Viewer](https://books.google.com/ngrams/), and [Google Ngram Info Guide](https://books.google.com/ngrams/info#).

### Zipf's Law (Slides 47-48)

Word frequency distributions are heavily skewed: the two most common words ("the", "of") account for about 10% of all word occurrences. Zipf's law states that the frequency f (or probability P sub r) of the r-th most common word is inversely proportional to its rank r:

r

×

f

≈

k

and

r

×

P

r

≈

c

For English text, r times P sub r almost equals 0.1. Video reference: [The Zipf Mystery (YouTube)](https://www.youtube.com/watch?v=fCn8zs912OE).

### Practical Caution, NLTK, and Next Session (Slides 49-56)

Use [NLTK (Natural Language Toolkit)](https://www.nltk.org/) for tokenization, stopword removal, stemming, and lemmatization, and always inspect actual tokenized output on small samples to verify HTML tag stripping, encoding, normalization, and stopword behavior. Next session covers Indexing, Compression, Index Construction, and Query Processing (Manning Ch. 2.1-2.2; Croft Ch. 4.2-4.3).
