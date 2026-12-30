# Introduction to Information Retrieval: Session 3 - Boolean Retrieval

## 1. Boolean Retrieval Model and Bag of Words (Slides 1-9)

In Boolean (exact-match) retrieval, each document either matches the query (TRUE) or does not (FALSE), using Boolean operators `AND`, `OR`, and `NOT`. Results are unranked because every matched document is treated as equally relevant.

- **Advantages:** Predictable and explainable results; supports metadata operands (date, document type); typically faster to execute than ranked retrieval.
- **Disadvantages:** Simple queries perform poorly without ranking; exact matching can yield zero results; complex query syntax in older systems.
- **Bag of Words (Slide 9):** Word order is ignored ("man bites dog", "dog bites man", and "dog man bites" are identical). Boolean retrieval models each document as a set of words.

## 2. Shakespeare Example and Term-Document Incidence Matrix (Slides 10-19)

To find which of Shakespeare's plays contain `Brutus AND Caesar AND NOT Calpurnia`, linear `grep` scanning is slow on large corpora, requires exhaustive scanning for `NOT`, and is line-oriented rather than document-oriented.

| Term | Antony & Cleopatra | Julius Caesar | The Tempest | Hamlet | Othello | Macbeth |
| --- | --- | --- | --- | --- | --- | --- |
| ANTHONY | 1 | 1 | 0 | 0 | 0 | 1 |
| BRUTUS | 1 | 1 | 0 | 1 | 0 | 0 |
| CAESAR | 1 | 1 | 0 | 1 | 1 | 1 |
| CALPURNIA | 0 | 1 | 0 | 0 | 0 | 0 |
| CLEOPATRA | 1 | 0 | 0 | 0 | 0 | 0 |
| MERCY | 1 | 0 | 1 | 1 | 1 | 1 |
| WORSER | 1 | 0 | 1 | 1 | 1 | 0 |

### Bitwise Vector Evaluation & Sparsity Problem (Slides 15-19)

Taking the incidence vectors for BRUTUS (`110100`), CAESAR (`110111`), and the complement of CALPURNIA (`101111`) and performing bitwise AND yields `100100`: *Antony and Cleopatra* and *Hamlet*.

**Practice Exercise (Slide 18):** Find documents containing `MERCY AND WORSER AND NOT ANTHONY` (result vector `001110`: *The Tempest*, *Hamlet*, and *Othello*).

**Why Incidence Matrices Do Not Scale (Slide 19):** Consider N equals 10 to the sixth power documents of 1,000 words each (10 to the ninth power words, roughly 6 times 10 to the ninth power equals 6 GB at 6 bytes/word) with M equals 500,000 distinct terms. The matrix requires 10 to the sixth power times 500,000 equals 5 times 10 to the 11th power entries, almost all zeros (sparse). Recording only the 1s leads to the **inverted index**.

## 3. Inverted Index, Postings Intersection, and Query Optimization (Slides 20-42)

### Dictionary and Postings Lists (Slides 20-22)

For each term t, an inverted index stores a sorted postings list of document IDs (`docID`) containing t. The dictionary is typically kept in memory with pointers to postings lists stored on disk. The length of a postings list is the term's document frequency.

| Dictionary Term | Sorted Postings List (docIDs) |
| --- | --- |
| BRUTUS | 1, 2, 4, 11, 31, 45, 173, 174 |
| CAESAR | 1, 2, 4, 5, 45, 130, 140, 173 |
| CALPURNIA | 2, 31, 54, 101 |

Intersecting `BRUTUS AND CAESAR` walks both sorted postings lists simultaneously and produces the merged hit list: `[1, 2, 4, 45, 173]`.

### Postings Intersection Algorithm & Complexity (Slides 35-39)

```
INTERSECT(P1, P2):
  1  answer <- []
  2  while P1 is not empty and P2 is not empty:
  3      if docID(P1) = docID(P2):
  4          ADD(answer, docID(P1))
  5          P1 <- next(P1)
  6          P2 <- next(P2)
  7      else if docID(P1) < docID(P2):
  8          P1 <- next(P1)
  9      else:
 10          P2 <- next(P2)
 11  return answer
```

Worst-case time complexity is O of N where N is the number of documents in the collection (more tightly linear in the sum of the two postings lengths), far faster in practice than linear corpus scanning.

**Building an Inverted Index (Slide 37):** (1) Collect documents, (2) tokenize text into tokens, (3) apply linguistic preprocessing to produce normalized index terms, and (4) create the dictionary and sorted postings lists.

**Practice Exercise (Slide 39):** Compute `(Coffee AND NOT Colombia) OR Espresso` given Coffee = `[5, 11, 20, 25, 30, 40, 52, 58]`, Colombia = `[4, 20, 30, 37, 40]`, and Espresso = `[1, 5, 70, 79, 83, 94]`. (`Coffee AND NOT Colombia = [5, 11, 25, 52, 58]`; union with Espresso yields `[1, 5, 11, 25, 52, 58, 70, 79, 83, 94]`.)

### Conjunctive Query Optimization (Slides 40-42)

For a conjunctive query of n is greater than 2 terms left angle bracket t sub 1 comma dot dot dot comma t sub n right angle bracket, sort terms by increasing document frequency (shortest postings list first) so all intermediate results stay bounded by the smallest postings list. For `Brutus (8) AND Calpurnia (2) AND Caesar (4)`, intersect Calpurnia with Caesar first, then with Brutus.

```
INTERSECT(<t1, ..., tn>):
  1  terms <- SortByIncreasingFrequency(<t1, ..., tn>)
  2  result <- postings(first(terms))
  3  terms <- rest(terms)
  4  while terms is not empty and result is not empty:
  5      result <- INTERSECT(result, postings(first(terms)))
  6      terms <- rest(terms)
  7  return result
```

## 4. Boolean Retrieval in Practice and Summary (Slides 43-50)

- **[Westlaw Legal Search](http://www.westlaw.com) (Slide 44):** Commercial legal search service founded in 1975 covering 40,000+ legal databases. Supports proximity and wildcard Boolean queries such as `LIMIT! /3 STATUTE ACTION /S FEDERAL /2 TORT /3 CLAIM` (`/3` = within 3 words, `/S` = same sentence, `!` = wildcard).
- **[PubMed (MEDLINE)](https://pubmed.ncbi.nlm.nih.gov) (Slide 45):** Free biomedical search supporting capitalized Boolean operators `AND`, `OR`, and `NOT`.
- **Google Search (Slide 46):** Defaults to conjunctive interpretation w sub 1 and w sub 2 and dot dot dot and w sub n, but relaxes exact matching for morphological variants, misspellings, synonyms, long queries, sparse hits, or anchor text, and ranks results by estimated relevance.

**Next Session (Slides 47-50):** Tokenization, stemming, and lemmatization. Assignment 1 due September 15 (Python `set` operations are permitted for Question 2).
