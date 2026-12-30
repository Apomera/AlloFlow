# Introduction to Information Retrieval: Session 10 - Probabilistic Models

## 1. Probabilistic Retrieval & Probability Ranking Principle (Slides 1-13)

Probability theory provides a principled framework for reasoning under uncertainty in IR by estimating P of open paren R equals 1 divides d comma q close paren, the probability that document d is relevant to query q. From historical query-document relevance logs (Slides 5-6), empirical estimates take the form:

Score

⁡

(

d

,

q

)

=

P

(

R

=

1

|

d

,

q

)

=

count

⁡

(

q

,

d

,

R

=

1

)

count

⁡

(

q

,

d

)

For example, P of open paren R equals 1 divides q sub 1 comma d sub 1 close paren equals 1 divided by 2, P of open paren R equals 1 divides q sub 1 comma d sub 2 close paren equals 0 divided by 2, and P of open paren R equals 1 divides q sub 1 comma d sub 3 close paren equals 1 divided by 1.

**Probability Ranking Principle (PRP, Robertson & Sparck Jones):** Ranking documents in decreasing order of their estimated probability of relevance P of open paren R equals 1 divides d comma q close paren yields the best achievable overall retrieval effectiveness given the available data (assuming document relevance is independent across documents).

## 2. Binary Independence Model (BIM) & RSV (Slides 14-29)

BIM represents each document d as a binary term-incidence vector x equals open paren x sub 1 comma dot dot dot comma x sub M close paren where x sub t equals 1 if term t occurs in d and 0 otherwise, assuming conditional independence of terms given relevance (Naive Bayes). Using Bayes' rule on odds O of open paren R divides q comma x close paren equals the fraction with numerator P of open paren R equals 1 divides q comma x close paren and denominator P of open paren R equals 0 divides q comma x close paren:

O

(

R

|

q

,

x

)

=

O

(

R

|

q

)

∏

t

=

1

M

P

(

x

t

|

R

=

1

,

q

)

P

(

x

t

|

R

=

0

,

q

)

Let p sub t equals P of open paren x sub t equals 1 divides R equals 1 comma q close paren and r sub t equals P of open paren x sub t equals 1 divides R equals 0 comma q close paren. Assuming non-query terms have equal odds in relevant and non-relevant documents, taking logs yields the **Retrieval Status Value (RSV)**:

RSV

d

=

∑

x

t

=

q

t

=

1

c

t

,

c

t

=

log

⁡

p

t

(

1

−

r

t

)

r

t

(

1

−

p

t

)

Each term weight c sub t is a log odds ratio (c sub t equals 0 for equal odds; positive for higher odds in relevant documents). To avoid division by zero in count estimates, add 0.5 to each count (for example, S minus s plus 0.5). Approximating non-relevant documents by the collection gives r sub t almost equals df sub t divided by N; setting constant p sub t equals 0.5 (Croft and Harper) reduces c sub t to IDF weighting. With **Pseudo-Relevance Feedback** (Slide 29), we iteratively select the top-the absolute value of V documents and update p sub i equals the absolute value of V sub i divided by the absolute value of V and r sub i equals open paren n sub i minus the absolute value of V sub i close paren divided by open paren N minus the absolute value of V close paren.

## 3. Okapi BM25 Model & Worked Example (Slides 30-36)

Because BIM ignores term frequency and document length, Okapi BM25 adds term-frequency saturation (k sub 1, typically 1.2 to 2.0) and length normalization (b, typically 0.75; b equals 0 disables length scaling, b equals 1 applies full scaling):

RSV

d

=

∑

t

∈

q

log

⁡

(

N

df

t

)

⋅

(

k

1

+

1

)

tf

t

,

d

k

1

(

(

1

−

b

)

+

b

L

d

L

ave

)

+

tf

t

,

d

**Worked BM25 Example (Slides 34-35):** Query "die hard", N equals 500,000, df sub die equals 40,000, df sub hard equals 300, document D has tf sub die comma D equals 15, tf sub hard comma D equals 25, L sub D divided by L sub ave equals 0.90, k sub 1 equals 1.2, b equals 0.75:

- For "die" (IDF equals 1.1): 1.1 times 33 over 16.11 equals 1.1 times 2.05 equals 2.25.
- For "hard" (IDF equals 3.2): 3.2 times 55 over 26.11 equals 3.2 times 2.11 equals 6.75.
- Total BM25 score: 2.25 plus 6.75 equals 9.00.

Note: Kamphuis et al. (ECIR 2020) document multiple scoring variants of BM25 in practice.

## 4. PageRank & Random Surfer Model (Slides 37-47)

PageRank estimates web page importance as the stationary probability that a random surfer visits page u. Without random jumps, page u receives PageRank from linking pages v is a member of B sub u divided by each page's outgoing link count L sub v:

PR

(

u

)

=

∑

v

∈

B

u

PR

(

v

)

L

v

With random page jump probability lamda (typically lamda equals 0.15) across N pages (to handle dead ends and link loops):

PR

(

u

)

=

λ

N

+

(

1

−

λ

)

∑

v

∈

B

u

PR

(

v

)

L

v

| Iteration | PR(A) | PR(B) | PR(C) |
| --- | --- | --- | --- |
| Initial (0) | 0.33 | 0.33 | 0.33 |
| Iteration 1 | 0.33 | 0.17 | 0.50 |
| Iteration 2 | 0.50 | 0.17 | 0.33 |
| Iteration 3 | 0.33 | 0.25 | 0.42 |
| Converged | **0.40** | **0.20** | **0.40** |

**Next Session (Slide 47):** Language Models for IR. Reading: Chapter 11 of Manning's book; Assignment 3 released.
