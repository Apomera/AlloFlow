# Introduction to Information Retrieval: Session 8 - Term Weighting and Vector Space

## 1. Course Context & Ranked Retrieval (Slides 1-7)

### Previous Session Recap (Slide 2)

In the previous session, we covered Course Project Part 1 and heard a guest talk from Daniel Lawrence on library usage and how librarians conduct search.

### Why Ranked Retrieval? (Slides 3-5)

In Boolean retrieval models, documents either match or do not match. While this works well for expert users with a precise understanding of their needs and the collection, it is not ideal for most users: most users cannot easily write Boolean queries, and they do not want to wade through thousands of unranked results, especially in web search.

Ranked retrieval ranks more relevant documents higher by assigning a score to each query-document pair, such as in open bracket 0 comma 1 close bracket, measuring how well a document and query match.

### Jaccard Coefficient (Slides 6-7)

The Jaccard coefficient is a commonly used measure of overlap between two sets A and B:

Jaccard

⁡

(

A

,

B

)

=

|

A

∩

B

|

|

A

∪

B

|

- Jaccard of open paren A comma A close paren equals 1.
- Jaccard of open paren A comma B close paren equals 0 if A intersection B equals empty set.
- A and B do not have to be the same size, and the score always lies between 0 and 1.

**Limitations of Jaccard:** It does not consider term frequency (how many times a term occurs in a document), and it does not capture that rare terms are more informative than frequent terms.

## 2. Term Frequency, IDF, and TF-IDF Weighting (Slides 8-17)

### Term Frequency & Log-Frequency Weighting (Slides 8-9)

The term frequency tf sub t comma d of term t in document d is the number of times t occurs in d. It can be normalized by document length. Relevance does not increase linearly with term frequency (a document with 10 occurrences is more relevant than one with 1 occurrence, but not 10 times more relevant). Therefore, log-frequency weighting is often used:

w

t

,

d

=

{

1

+

log

10

⁡

(

tf

t

,

d

)

if

tf

t

,

d

>

0

0

otherwise

The score for a document-query pair sums over terms t appearing in both query q and document d:

Score

⁡

(

q

,

d

)

=

∑

t

∈

q

∩

d

(

1

+

log

10

⁡

(

tf

t

,

d

)

)

### Document Frequency & Inverse Document Frequency (Slides 10-12)

Rare terms (such as "serendipity") are more informative than frequent terms (such as "high", "increase", "line", or "film"). Let df sub t denote the document frequency (number of documents containing term t) and N denote the total number of documents in the collection. The inverse document frequency measures a term's discrimination power:

idf

t

=

log

2

⁡

(

N

df

t

)

### Combined TF-IDF Weighting (Slides 13-14)

Combining term frequency (a property of a document and term) with inverse document frequency (a property of a term across the collection) produces the TF-IDF weight:

w

t

,

d

=

tf

t

,

d

×

idf

t

=

(

1

+

log

⁡

(

tf

t

,

d

)

)

×

log

2

⁡

(

N

df

t

)

TF-IDF increases with the number of occurrences within a document and with the rarity of the term in the collection.

### Worked TF-IDF Ranking Example (Slides 15-17)

Given query **Q:** "The cat." and three documents: **D1:** "The cat is on the mat." (6 terms), **D2:** "My dog and cat are the best." (7 terms), and **D3:** "The locals are playing." (4 terms), using normalized TF and base-10 IDF (idf of open paren the close paren equals the log base 10 of open paren 3 divided by 3 close paren equals 0, idf of open paren cat close paren equals the log base 10 of open paren 3 divided by 2 close paren almost equals 0.18):

| Document | TF("the") | TF("cat") | TF-IDF("the") | TF-IDF("cat") | Total Score |
| --- | --- | --- | --- | --- | --- |
| D1 | 2/6 = 0.33 | 1/6 = 0.17 | 0 | 0.0306 | **0.0306** |
| D2 | 1/7 = 0.14 | 1/7 = 0.14 | 0 | 0.0252 | **0.0252** |
| D3 | 1/4 = 0.25 | 0/4 = 0 | 0 | 0 | **0** |

Final ranking by TF-IDF score: D1 (0.0306), followed by D2 (0.0252), followed by D3 (0).

## 3. Vector Space Model, Euclidean Distance, and Cosine Similarity (Slides 18-32)

### Documents and Queries as Vectors (Slides 18-21)

Each document is represented as a real-valued vector of TF-IDF weights in r-the absolute value of V, where the absolute value of V is the vocabulary size. Terms form the axes of this very high-dimensional, sparse vector space (hundreds of millions of dimensions for web search, with most entries zero). Queries are represented as vectors in the same space, and documents are ranked by their proximity (similarity) to the query vector.

### Why Euclidean Distance Fails for Variable-Length Documents (Slides 22-25)

Euclidean distance between two vectors q right arrow and d right arrow is large when vectors have different lengths. For example, consider the query "Information Information" (coordinates (2, 0)), document D1 "Retrieval Retrieval" (0, 2), and document D2 repeating "Information" 200 times (200, 0): the Euclidean distance to D1 is the square root of 2 squared plus 2 squared almost equals 2.82, whereas the distance to D2 is 198, even though D2 matches the query term exclusively. Likewise, concatenating a document d to itself to form d prime preserves semantic content but creates a large Euclidean distance.

### Cosine Similarity and L2 Length Normalization (Slides 26-31)

Instead of Euclidean distance, the Vector Space Model ranks documents by the angle between query and document term-weight vectors: the angle between d and d prime is 0. Ranking in decreasing order of cosine similarity is equivalent to ranking in increasing order of the angle between vectors.

Long documents have an unfair advantage because they contain more terms and higher term frequencies. To normalize vector length, we divide each vector component by its L sub 2 norm (Euclidean length), producing a unit vector without changing direction:

‖

x

→

‖

2

=

∑

i

=

1

|

V

|

x

i

2

The cosine similarity between query vector q right arrow and document vector d right arrow is:

sim

⁡

(

q

,

d

)

=

cos

⁡

(

q

→

,

d

→

)

=

q

→

⋅

d

→

‖

q

→

‖

2

‖

d

→

‖

2

=

∑

i

=

1

|

V

|

q

i

d

i

∑

i

=

1

|

V

|

q

i

2

∑

i

=

1

|

V

|

d

i

2

For length-normalized unit vectors q right arrow prime and d right arrow prime, cosine similarity simplifies to their dot product (scalar product):

cos

⁡

(

q

→

′

,

d

→

′

)

=

q

→

′

⋅

d

→

′

=

∑

i

=

1

|

V

|

q

i

′

d

i

′

### Vector Space Model Retrieval Algorithm (Slide 32)

1. Represent the query as a weighted TF-IDF vector.
2. Represent each document as a weighted TF-IDF vector.
3. Compute the cosine similarity score between the query vector and each document vector.
4. Rank documents with respect to the query by similarity score.
5. Return the top K documents (for example, K equals 10) to the user.

## 4. SMART Weighting Notation & Worked lnc.ltc Example (Slides 33-35)

Different term-weighting schemes can be applied to documents and queries using SMART notation (`ddd.qqq`, from the System for the Mechanical Analysis and Retrieval of Text), specifying term frequency, document frequency, and normalization for documents (`ddd`) and queries (`qqq`).

**Worked `lnc.ltc` Example (Slide 34):** Query = "good news", Document = "good news bad news", assuming N equals 10,000,000. Here `log tf` is log-frequency weighting, q and d are unnormalized vectors, and q prime and d prime are L sub 2-normalized unit vectors.

| Term | df | idf | Query tf | Query log tf | q | q' (norm) | Doc tf | Doc log tf | d | d' (norm) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| bad | 10,000 | 3 | 0 | 0 | 0 | 0 | 1 | 1 | 1 | 0.52 |
| good | 100,000 | 2 | 1 | 1 | 2 | 0.45 | 1 | 1 | 1 | 0.52 |
| news | 1,000 | 4 | 1 | 1 | 4 | 0.89 | 2 | 1.3 | 1.3 | 0.68 |

The cosine similarity between q and d is the dot product of q prime and d prime:

0

×

0.52

+

0.45

×

0.52

+

0.89

×

0.68

=

0.84

In the companion `lnc.ltn` example (Slide 35, without query length normalization), the unnormalized dot product score sums term contributions as 0 plus 0 plus 1.04 plus 2.04 equals 3.08.

## 5. Python Implementation (Assignment 3), Summary & Next Session (Slides 36-42)

### Assignment 3 Implementation Plan (Slides 36-38)

- Implement `TF(doc)` returning a dictionary mapping each term to its document TF and updating the main index as `Term: (Doc: TF)`.
- Implement `IDF(docList)` returning a dictionary mapping `Term: IDF`.
- Implement a query scoring function that computes TF-IDF weights and represents each document and query as an n-dimensional NumPy vector (where n is the number of unique terms), following `lnc.ltc`.

***Code Example 1.** Computing cosine similarity between NumPy vectors `a` and `b` (Slide 38).*

### Session Summary & Next Session (Slides 39-42)

- **Summary:** Covered the TF-IDF model, Vector Space Model (VSM) ranking, and implementing TF-IDF and VSM in Python.
- **Next Session:** Building Test Collections for IR. Reading: Chapter 6 of Manning, Raghavan, and Schutze (skip Section 6.4.4). Submit Assignment 2.
- **Guest Speaker (September 29):** Dr. Michael Ekstrand ([Dr. Michael Ekstrand's faculty website](https://md.ekstrandom.net/)) on the [TREC 2021 Fair Ranking Track](https://fair-trec.github.io/2021/).
