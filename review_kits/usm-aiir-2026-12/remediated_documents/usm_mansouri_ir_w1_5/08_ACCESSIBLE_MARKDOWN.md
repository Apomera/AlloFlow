# Introduction to Information Retrieval: Session 5 - Indexing and Ranking

## 1. Abstract Model of Ranking and Enhanced Inverted Indexes (Slides 1-20)

### Abstract and Concrete Ranking Model (Slides 3-9)

Search engines return documents sorted by a relevance score computed from document features (topicality, inbound link counts, recency) and the query. In a concrete feature-based ranking model, let f sub i extract a numeric feature from document D and g sub i extract a query-specific weight for feature i (such as how important recency is for the query), combining them as:

R

(

Q

,

D

)

=

∑

i

g

i

(

Q

)

f

i

(

D

)

### Inverted Indexes with Counts, Positions, Fields, and Extents (Slides 10-20)

- **Basic Inverted Index (Slides 11-13):** Stores document IDs only; cannot distinguish a document mentioning "tropical fish" once from one mentioning it repeatedly.
- **Inverted Index with Counts (Slides 14-16):** Postings have form `a:b` (document ID `a`, frequency `b`). Word counts predict relevance, but still miss proximity (e.g., "tropical fruits" in one section and "saltwater fish" in another).
- **Inverted Index with Positions (Slides 17-18):** Postings store `a:b` where `b` is the word position in document `a`, enabling phrase and proximity queries.
- **Fields and Extents (Slides 19-20):** Document structure (title, headings, tags, date, author) can be indexed via separate field indexes, field flags in postings (0 for title, 1 for body), or **extent lists** recording contiguous word-position intervals (for example, document 1 title spanning positions 1 to 3).

## 2. Index Compression, Delta Encoding, and Elias Codes (Slides 21-36)

### Memory Hierarchy and Prefix-Free Codes (Slides 21-27)

Inverted lists are very large (especially with n-grams). Lossless, unambiguous compression manages the memory hierarchy (fast small cache vs. huge slow disk) by assigning short codes to frequent symbols and longer codes to rare symbols while keeping decompression fast.

Encoding `0, 1, 0, 3, 0, 2, 0` as `0 01 0 10 0 11 0` (10 bits) is *ambiguous* because `0` is a prefix of `01`. **Prefix-free codes** ensure no codeword is a prefix of another: mapping `0 -> 0`, `1 -> 101`, `2 -> 110`, `3 -> 111` encodes the sequence unambiguously in 13 bits (`0101011101100`) vs. 14 bits uncompressed.

### Delta Encoding (d-gaps) and Unary Coding (Slides 28-30)

Delta encoding stores differences (d-gaps) between adjacent sorted docIDs instead of raw docIDs. For `1, 5, 9, 18, 23, 24, 30, 44, 45, 48`, the d-gaps are `1, 4, 4, 9, 5, 1, 6, 14, 1, 3`. High-frequency words ("who") have tiny d-gaps; rare words ("entropy") have large d-gaps.

**Unary Code:** Encodes k as k ones followed by a terminating zero. Efficient for small values (0, 1), but 1023 requires 1,024 bits in unary vs. 10 bits in binary.

### Elias-Gamma (gamma) and Elias-Delta (delta) Codes (Slides 31-36)

Peter Elias's gamma-code combines unary length coding with binary offset coding for positive integer k:

k

d

=

⌊

log

2

⁡

k

⌋

,

k

r

=

k

−

2

⌊

log

2

⁡

k

⌋

Encode k sub d in unary and k sub r in k sub d-bit binary, taking 2 times the log base 2 of k plus 1 bits total (1023 takes 19 bits instead of 1,024). To decode: if the first bit is 0, value is 1; otherwise count P leading ones before 0, read the next P binary bits as R, and compute 2 to the P power plus R.

**Elias-delta Code:** Improves compression for large integers by encoding k sub d plus 1 with Elias-gamma (splitting into k sub d d and k sub d r) and keeping k sub r in binary, taking approximately 2 the log base 2 of the log base 2 of k plus the log base 2 of k bits.

| Code | Input | Decomposition | Encoded Bits |
| --- | --- | --- | --- |
| Elias-gamma | k equals 13 | k sub d equals 3 (unary `1110`), k sub r equals 5 (binary `101`) | `1110 101` |
| Elias-delta | k equals 15 | k sub d equals 3, k sub r equals 7 (`111`); k sub d plus 1 equals 4: k sub d d equals 2 (`110`), k sub d r equals 0 (`00`) | `110 00 111` |

## 3. Skip Pointers and Distributed Index Construction (Slides 37-48)

### Skip Pointers (Slides 37-42)

When intersecting postings lists of very different lengths (for example, BRUTUS = `[1, 20, 43, 56, 75, 89, 125, 174]` with CALPURNIA = `[75, 78, 125]`, intersection `[75, 125]`), skip pointers allow jumping ahead past postings that cannot match instead of scanning every entry linearly.

### Index Construction and MapReduce (Slides 43-48)

- **Simple In-Memory Construction (Slide 44):** Sequential and requires all inverted lists to fit in RAM.
- **Merging Partial Index Files (Slide 45):** Build inverted lists until memory fills, flush sorted partial indexes to disk, and merge postings in numerical docID order.
- **Distributed Indexing with MapReduce (Slides 46-48):** *Map* parses documents in parallel into `(term, (docID, count/positions))` pairs; *Shuffle* routes all pairs for the same term to one reducer; *Reduce* builds each term's final postings list in parallel with fault tolerance.

## 4. Query Processing, Threshold Methods, and MaxScore (Slides 49-59)

### Document-at-a-Time vs. Term-at-a-Time (Slides 49-51)

| Strategy | Evaluation Order (Query: "salt water tropical") | Threshold Estimate (tau prime) |
| --- | --- | --- |
| Document-at-a-Time (DAAT) | Processes all term lists simultaneously, computing one complete document score at a time (Doc 1, ..., Doc 4). | Score of the lowest-ranked document in the top-k heap so far. |
| Term-at-a-Time (TAAT) | Processes one postings list completely at a time (salt, then water, then tropical), accumulating partial scores. Produces identical final scores to DAAT. | k-th largest score currently in the accumulator table. |

### Threshold Methods and MaxScore Optimization (Slides 52-59)

Because users typically view only the top k results (for example, k equals 10 or 20), a document must exceed the threshold tau (score of the k-th highest-scoring document) to enter the final ranking. Optimization methods maintain a lower-bound estimate tau prime.

**MaxScore (Slides 54-55):** At index time, precompute the maximum score mu sub w that any document achieves for term w. For the query "Portland Maine" with k equals 3, once tau prime is greater than mu sub Portland, any document matching only "Portland" cannot enter the top 3, so postings for "Portland" that do not also match "Maine" can be safely skipped.

**Next Session (Slides 56-59):** IR Evaluation Measures (beyond Precision and Recall, plus unjudged assessment). Submit Assignment 1, upload code to GitHub after the late window, read Chapter 5 of Croft et al., and begin Assignment 2.
