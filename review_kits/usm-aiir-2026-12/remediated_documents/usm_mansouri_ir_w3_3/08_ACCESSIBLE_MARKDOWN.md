# Introduction to Information Retrieval: Session 15 - Learning to Rank (Fall 2022)

## 1. Machine Learning for Information Retrieval

Traditional IR models relied on a handful of hand-tunable features (term frequency, inverse document frequency, document length). Modern search engines combine over 200 signals (anchor text frequency, PageRank, URL length, page recency, loading speed, and for Stack Exchange projects: question/answer score, comment count, poster reputation, TF-IDF, and BM25). Machine learning automates parameter tuning, combines heterogeneous evidence, and controls overfitting via regularization.

## 2. Generative vs. Discriminative Models & Problem Formulation

- **Generative models** (Query Likelihood, Binary Independence Model, BM25) estimate relevance via Bayes’ Rule from assumed document-generation distributions; they perform well with small training sets.
- **Discriminative models** estimate relevance directly from feature vectors in Euclidean space r-n for n features, excelling when large training sets and complex features are available.

### Ranking as Linear Classification

Given triples open paren q comma d comma r close paren with feature vector x equals open paren alpha comma omega close paren (where alpha is cosine similarity and omega is minimum query window size), a linear scoring function and threshold classifier are:

\theta" data-allo-spoken="the Score of open paren d comma q close paren equals the Score of open paren alpha comma omega close paren equals a alpha plus b omega plus c comma decide relevant if Score open paren d comma q close paren is greater than theta">

Score

(

d

,

q

)

=

Score

(

α

,

ω

)

=

a

α

+

b

ω

+

c

,

decide relevant if

Score

(

d

,

q

)

>

θ

| Instance | Doc ID | Query | Cosine Sim (alpha) | Min Window (omega) | Label |
| --- | --- | --- | --- | --- | --- |
| 1 | 27 | Southern maine | 0.300 | 4 | relevant |
| 2 | 27 | tf-idf model in Python | 0.150 | 10 | non-relevant |
| 3 | 28 | Southern maine | 0.004 | 2 | non-relevant |

### Formal Learning-to-Rank Problem Definition

Ad hoc IR is better modeled as **ordinal regression (ranking)** over ordered relevance categories c sub 1 is less than c sub 2 is less than dot dot dot is less than c sub J:

- **Input:** Query-document feature instances X = \{x_1, x_2, \dots, x_n\ ParseError: Unexpected character: '\' at position 27: …x_2, \dots, x_n\̲} (or feature vectors psi sub i with labels c sub i).
- **Output:** Ranked list Y' = \{x_{r_1}, x_{r_2}, \dots, x_{r_n}\ ParseError: Unexpected character: '\' at position 40: … \dots, x_{r_n}\̲} ordered by a learned scoring function.
- **Ground Truth:** Target ranking Y = \{x_{y_1}, x_{y_2}, \dots, x_{y_n}\ ParseError: Unexpected character: '\' at position 39: … \dots, x_{y_n}\̲}, evaluated with NDCG, MAP, or MRR.

| Split | Relevance | Doc ID | Query ID | Query Len | Doc Len | Title SIM | Body SIM |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Train | 1 | 1023 | q1 | 2 | 103 | 0.50 | 0.45 |
| Train | 2 | 27 | q1 | 2 | 20 | 0.75 | 0.69 |
| Train | 0 | 1023 | q2 | 5 | 103 | 0.03 | 0.05 |
| Train | 3 | 1532 | q2 | 5 | 89 | 0.90 | 0.88 |
| Train | 0 | 5 | q3 | 1 | 1077 | 0.10 | 0.06 |
| Test | ? | 104 | q1 | 2 | 105 | 0.80 | 0.72 |

## 3. Categorization of Learning-to-Rank Models

| Dimension | Pointwise | Pairwise | Listwise |
| --- | --- | --- | --- |
| Input | Single candidate document x | Pair of candidates open paren d sub i comma d sub j close paren | Entire candidate list for a query |
| Objective | Predict relevance score or class label | Predict relative order; minimize inversions | Directly optimize list permutation / IR metric |
| Example Models | Linear/Logistic Regression, Classification, Ordinal Regression | SVMRank, RankNet, LambdaRank | ListNet, AdaRank, LambdaMART |

## 4. Pointwise, Pairwise & Listwise Approaches

### Pointwise Ranking

Pointwise models map each feature vector x to a real score y equals f of x, class y equals sign f of x, or ordinal label y equals thresh f of x, sorting documents so that if  \text{score}(q, d_2)" data-allo-spoken="the score of open paren q comma d sub 1 close paren is greater than the score of open paren q comma d sub 2 close paren">the score of open paren q comma d sub 1 close paren is greater than the score of open paren q comma d sub 2 close paren then d sub 1 ranks above d sub 2. Drawbacks: ignores query grouping, lets queries with many documents dominate, and treats errors at rank 1 and rank 100 equally.

### Pairwise Ranking: SVMRank, RankNet & LambdaRank

**SVMRank** (Joachims, 2002; see the [SVMRank Homepage](https://www.cs.cornell.edu/people/tj/svm_light/svm_rank.html)) learns a weight vector w that maximizes the separation margin in r-n (using the kernel trick for non-linear boundaries). For each preference pair where d sub i should rank above d sub j, we form the feature difference psi sub i minus psi sub j equals psi of open paren d sub i comma q close paren minus psi of open paren d sub j comma q close paren and solve:

min

w

,

ξ

⁡

1

2

‖

w

‖

2

+

C

∑

i

,

j

ξ

i

,

j

subject to

w

⋅

(

ψ

i

−

ψ

j

)

≥

1

−

ξ

i

,

j

,

ξ

i

,

j

≥

0

Here \xi_{i,j ParseError: Expected '}', got 'EOF' at end of input: \xi_{i,j} are non-negative hinge-loss slack variables and C controls regularization (commonly tuned by grid search, e.g., C equals 1.0).

**RankNet** minimizes pairwise inversions using cross-entropy loss and gradient descent over neural networks. **LambdaRank** (Burges et al., 2006, 2010) observed that training only requires the gradients lamda pushing documents up or down the ranked list. Pairwise methods remain rank-ignorant (treating a swap between ranks 1 and 2 identically to a swap between ranks 99 and 1000).

### Listwise Ranking

Listwise algorithms treat all documents for a query as one learning instance so rank position is visible to the loss function. **AdaRank** iteratively updates query weights using IR metrics; **LambdaMART** combines LambdaRank gradients with Multiple Additive Regression Trees (gradient boosted decision trees). Empirical studies on **LETOR** show listwise methods outperform pairwise, which in turn outperform pointwise.

## 5. Unsupervised Fusion Preview

When labeled training data is scarce, unsupervised reranking methods combine multiple ranked lists by score, rank, or both (implemented in [ranx on GitHub](https://github.com/AmenRa/ranx) and [PyRanker on GitHub](https://github.com/diegoches/PyRanker)), including CombSUM, CombMNZ, and Reciprocal Rank Fusion (covered in detail in Session 16).
