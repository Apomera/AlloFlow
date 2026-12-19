# Introduction to Information Retrieval: Session 11 - Language Models

## 1. Language Models & Unigram Generation (Slides 1-13)

A language model places a probability distribution over sequences of words, supporting machine translation, spelling correction, speech recognition, and generative IR. By the chain rule:

P

(

t

1

t

2

t

3

t

4

)

=

P

(

t

1

)

P

(

t

2

|

t

1

)

P

(

t

3

|

t

1

t

2

)

P

(

t

4

|

t

1

t

2

t

3

)

A **unigram language model** discards conditioning context and generates each term independently:

P

uni

(

t

1

t

2

t

3

t

4

)

=

P

(

t

1

)

P

(

t

2

)

P

(

t

3

)

P

(

t

4

)

**Worked Unigram Example (Slides 11-13):** Under Model M sub 1 (`information: 0.4, retrieval: 0.3, class: 0.5, is: 0.2, great: 0.8, boring: 0.05`):

- P sub uni of open paren quotation mark information retrieval class is great quotation mark divides M sub 1 close paren equals 0.4 times 0.3 times 0.5 times 0.2 times 0.8 equals 0.0096.
- P sub uni of open paren quotation mark information retrieval class is boring quotation mark divides M sub 1 close paren equals 0.4 times 0.3 times 0.5 times 0.2 times 0.05 equals 0.0006.

Thus P sub uni of open paren S sub 1 divides M sub 1 close paren is greater than P sub uni of open paren S sub 2 divides M sub 1 close paren, whereas under Model M sub 2 (`great: 0.1, boring: 0.9`), P sub uni of open paren S sub 2 divides M sub 2 close paren is greater than P sub uni of open paren S sub 1 divides M sub 2 close paren.

## 2. Query Likelihood Retrieval & MLE Zero Problem (Slides 14-20)

Three ways to apply language models to IR are: (1) Query likelihood (estimate P of open paren q divides M sub d close paren), (2) Document likelihood (estimate P of open paren d divides M sub q close paren), and (3) Model divergence (compare M sub q and M sub d). In the **Query Likelihood** model, documents are ranked by the probability that their document model M sub d generates the query q:

P

(

q

|

M

d

)

=

∏

t

∈

q

P

(

t

|

M

d

)

Using Maximum Likelihood Estimation (MLE), P ˆ sub mle of open paren t divides M sub d close paren equals the fraction with numerator tf sub t comma d and denominator L sub d. However, if any single query term is absent from document d, its MLE probability is 0, forcing the entire product P of open paren q divides M sub d close paren equals 0 (treating a document missing 1 of 4 query terms identically to one missing 3 of 4).

## 3. Smoothing: Jelinek-Mercer & Dirichlet Prior (Slides 21-30)

Smoothing discounts probability mass from observed terms in d and redistributes it to unobserved collection terms using the collection language model M sub c:

- **Jelinek-Mercer (Linear) Smoothing (Slides 26-27):** Interpolates document MLE and collection MLE with fixed weight lamda is a member of open paren 0 comma 1 close paren: P of open paren t divides M sub d close paren equals lamda P ˆ sub mle of open paren t divides M sub d close paren plus open paren 1 minus lamda close paren times P ˆ sub mle of open paren t divides M sub c close paren High lamda produces more conjunctive search; low lamda produces more disjunctive search (better for long queries).
- **Dirichlet Prior Smoothing (Slide 28):** Dynamically adjusts smoothing based on document length L sub d and prior parameter mu: P of open paren t divides M sub d close paren equals the fraction with numerator tf sub t comma d plus mu P of open paren t divides M sub c close paren and denominator L sub d plus mu

**Experimental Comparison (Zhai & Lafferty, ACM TOIS 2004, Slide 29):** Dirichlet smoothing generally outperforms Jelinek-Mercer on short queries, while Jelinek-Mercer performs better on long queries.

## 4. KL-Divergence Retrieval, Pseudo-Relevance Feedback & Summary (Slides 31-39)

**Divergence-Based Retrieval (Slides 32-33):** Build query model p of open paren w divides q close paren and document model p of open paren w divides d close paren, and rank documents by negative Kullback-Leibler divergence (higher divergence means worse match):

−

D

KL

(

p

(

w

|

q

)

∥

p

(

w

|

d

)

)

=

−

∑

w

p

(

w

|

q

)

log

⁡

p

(

w

|

q

)

p

(

w

|

d

)

**Pseudo-Relevance Feedback (Slides 34-35):** Generate query model p of open paren w divides q close paren, select the top k ranked documents as feedback set F, smooth the query model with the feedback model to form p of open paren w divides q comma F close paren, and re-rank documents.

**Next Session (Slide 39):** Course project presentations over Zoom after fall break (15 minutes per team: 12 minutes presentation, 3 minutes Q&A). Reading: Chapter 12 of Manning's book.
