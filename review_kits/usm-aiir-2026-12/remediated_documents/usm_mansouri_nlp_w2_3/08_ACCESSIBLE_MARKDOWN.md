# Natural Language Processing: Session 8 - Vector Semantics

## 1. Lexical Semantics: Senses, Similarity, and Relatedness (Slides 1-11)

Treating words as arbitrary string indices or logic predicates such as for all x DOG x right arrow MAMMAL x fails to capture nuanced meaning needed for question answering, summarization, and paraphrase detection. **Lexical semantics** studies lemmas and their polysemous **word senses** (e.g., *mouse* as a rodent or a cursor device), **synonyms** (couch/sofa), **antonyms** (hot/cold, rise/fall), **word similarity** (cat/dog), **word relatedness** (coffee/cup, scalpel/surgeon), **semantic fields**, and **semantic frames** with roles such as Buyer, Seller, and Goods.

| Word 1 | Word 2 | Human Similarity Score |
| --- | --- | --- |
| vanish | disappear | 9.80 |
| behave | obey | 7.30 |
| belief | impression | 5.95 |
| muscle | bone | 3.65 |
| modest | flexible | 0.98 |
| hole | agreement | 0.30 |

## 2. Distributional Hypothesis and Embeddings (Slides 12-18)

Following Zellig Harris’s **Distributional Hypothesis (1954)**, words occurring in similar neighboring contexts tend to have similar meanings (for example, seeing an unfamiliar word *ongchoi* next to *delicious, sauteed, garlic, rice* reveals its similarity to *spinach*). **Vector semantics** represents each word as a point (**embedding**) in a multidimensional semantic space, allowing downstream classifiers to generalize to similar unseen words automatically without manual labeling.

***Figure 1.** Summary of the 2D t-SNE word embedding visualization (Slide 17).*

## 3. Term-Document and Word-Word Matrices (Slides 19-24)

In a **term-document matrix** (Salton, 1971), rows represent vocabulary terms and columns represent documents (e.g., Shakespeare plays where comedies have more *fool* and *wit* while histories have more *battle*). Columns serve as document vectors and rows serve as word vectors. In a **word-word (term-context) matrix** of size the absolute value of V times the absolute value of V, each cell counts how often a target word and a context word co-occur within a window such as plus or minus 4 words.

## 4. Euclidean Distance vs. Cosine Similarity (Slides 25-33)

**Euclidean distance** measures straight-line distance between vectors:

d

(

𝐚

,

𝐛

)

=

∑

i

=

1

N

(

a

i

−

b

i

)

2

However, Euclidean distance is sensitive to document length: concatenating a document `d` to itself yields `d'` with identical semantic content but a large Euclidean distance. Instead, **Cosine Similarity** normalizes the dot product bold v times bold w equals the sum from i equals 1 to N of v sub i w sub i by the L2 vector lengths the metric of bold v equals the square root of the sum from i equals 1 to N of v sub i squared so that documents with identical term proportions have angle 0 and cosine 1:

cos

⁡

(

𝐯

,

𝐰

)

=

𝐯

⋅

𝐰

‖

𝐯

‖

‖

𝐰

‖

=

∑

i

=

1

N

v

i

w

i

∑

i

=

1

N

v

i

2

∑

i

=

1

N

w

i

2

| Target Word | pie | data | computer |
| --- | --- | --- | --- |
| cherry | 442 | 8 | 2 |
| digital | 5 | 1,683 | 1,670 |
| information | 5 | 3,982 | 3,325 |

## 5. TF-IDF and Pointwise Mutual Information (Slides 34-45)

Raw co-occurrence frequency overweights ubiquitous words like *the*. **TF-IDF** balances log-scaled term frequency tf sub t comma d equals the log base 10 of open paren the count of open paren t comma d close paren plus 1 close paren with inverse document frequency idf sub t equals the log base 10 of open paren the fraction with numerator N and denominator df sub t close paren:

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

| Document | TF("the") | TF("cat") | TF-IDF("the") | TF-IDF("cat") | Total Score |
| --- | --- | --- | --- | --- | --- |
| D1: The cat is on the mat. | 2/6 = 0.33 | 1/6 = 0.17 | 0.0000 | 0.0306 | 0.0306 |
| D2: My dog and cat are the best. | 1/7 = 0.14 | 1/7 = 0.14 | 0.0000 | 0.0252 | 0.0252 |
| D3: The locals are playing. | 1/4 = 0.25 | 0/4 = 0.00 | 0.0000 | 0.0000 | 0.0000 |

**Pointwise Mutual Information (PMI)** measures whether two words co-occur more often than expected by chance, computed from joint matrix probabilities p sub i j equals the fraction with numerator f sub i j and denominator the sum from i equals 1 to W of the sum from j equals 1 to C of f sub i j. Because negative PMI values are noisy, **Positive PMI (PPMI)** floors negative values at zero:

PMI

(

w

,

c

)

=

log

2

⁡

P

(

w

,

c

)

P

(

w

)

P

(

c

)

PPMI

(

w

,

c

)

=

max

⁡

(

log

2

⁡

P

(

w

,

c

)

P

(

w

)

P

(

c

)

,

0

)

To reduce PMI’s bias toward very rare words, we either apply add-one smoothing or raise context probabilities to alpha equals 0.75:

P

α

(

c

)

=

count

(

c

)

α

∑

c

′

count

(

c

′

)

α

,

PPMI

α

(

w

,

c

)

=

max

⁡

(

log

2

⁡

P

(

w

,

c

)

P

(

w

)

P

α

(

c

)

,

0

)

## 6. Summary and Next Session (Slides 46-49)

**Key Takeaways:** Lexical Semantics, Distributional Vector Semantics, Term-Document & Word-Word Matrices, Cosine Similarity, TF-IDF, and PPMI.

**Next Session:** Neural Networks (Neurons, XOR Problem, Feedforward Neural Networks, Training). Reading: Chapter 6 of Jurafsky & Martin (excluding 6.8), Assignment 2, and Quiz 2.
