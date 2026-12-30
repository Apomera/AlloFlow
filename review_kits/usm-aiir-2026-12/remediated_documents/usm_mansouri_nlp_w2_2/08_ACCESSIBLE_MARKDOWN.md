# Natural Language Processing: Session 6 - Naive Bayes and Sentiment Classification

## 1. Text Classification and Sentiment Analysis (Slides 1-11)

**Text Classification** assigns a discrete category label to an entire text document. Common applications include sentiment analysis, spam detection, authorship identification, demographic attribution, and language identification. Formally, given a document `d` and a fixed set of classes C equals the set c sub 1 comma c sub 2 comma dot dot dot comma c sub n, a supervised machine learning classifier learns a mapping gamma colon d right arrow c (with c is a member of C) from `m` hand-labeled training pairs `(d1, c1), ..., (dm, cm)`.

**Generative vs. Discriminative Classifiers:** Generative models such as **Naive Bayes** model how each class generates input data and return the class most likely to have generated the observation. Discriminative models such as **Logistic Regression** directly learn which input features best discriminate between classes.

| Review Excerpt | Sentiment Label |
| --- | --- |
| ...zany characters and richly applied satire, and some great plot twists | Positive (+) |
| It was pathetic. The worst part about it was the boxing scenes... | Negative (-) |
| ...awesome caramel sauce and sweet toasty almonds. I love this place! | Positive (+) |
| ...awful pizza and ridiculously overpriced... | Negative (-) |

## 2. Multinomial Naive Bayes Classifier (Slides 12-20)

Naive Bayes represents a document as a **Bag of Words** (ignoring word order and keeping word frequencies) and applies **Bayes’ Rule** to select the Maximum A Posteriori (MAP) class:

P

(

c

|

d

)

=

P

(

d

|

c

)

P

(

c

)

P

(

d

)

c

MAP

=

arg

⁡

max

c

∈

C

⁡

P

(

c

|

d

)

=

arg

⁡

max

c

∈

C

⁡

P

(

d

|

c

)

P

(

c

)

Assuming conditional independence of word features given the class (the Naive Bayes assumption):

P

(

x

1

,

x

2

,

…

,

x

n

|

c

)

=

∏

i

=

1

n

P

(

x

i

|

c

)

c

NB

=

arg

⁡

max

c

∈

C

⁡

P

(

c

)

∏

i

∈

positions

P

(

w

i

|

c

)

To prevent floating-point underflow, probabilities are summed in log space, showing that Naive Bayes is a **linear classifier**:

c

NB

=

arg

⁡

max

c

∈

C

⁡

(

log

⁡

P

(

c

)

+

∑

i

∈

positions

log

⁡

P

(

w

i

|

c

)

)

## 3. Training, Laplace Smoothing, and Stop Words (Slides 21-33)

Maximum Likelihood Estimation computes class priors as P ˆ of c equals the fraction with numerator N sub c and denominator N sub doc and word likelihoods by concatenating all documents in class `c` into a mega-document:

P

ˆ

(

w

i

|

c

)

=

count

(

w

i

,

c

)

∑

w

∈

V

count

(

w

,

c

)

Because a single zero count (such as an unseen word *“fantastic”* in the positive class) wipes out the entire product, **Laplace (add-1) smoothing** adds 1 to every vocabulary word count:

P

ˆ

(

w

i

|

c

)

=

count

(

w

i

,

c

)

+

1

(

∑

w

∈

V

count

(

w

,

c

)

)

+

|

V

|

Words appearing in test data that never occurred in any training class are simply removed from the test document. In practice, most Naive Bayes implementations keep all words rather than removing stop words, since stopword removal rarely improves accuracy. When using the full vocabulary, each class acts as a **unigram language model** assigning P of open paren s divides c close paren equals the product over i of P of open paren w sub i divides c close paren.

## 4. Evaluation Metrics and Cross-Validation (Slides 34-42)

Classifier predictions are compared against human gold labels using a **confusion matrix** (contingency table):

| System Output | Gold Positive | Gold Negative |
| --- | --- | --- |
| Predicted Positive | True Positive (TP) | False Positive (FP) |
| Predicted Negative | False Negative (FN) | True Negative (TN) |

From the confusion matrix, we compute Precision equals the fraction with numerator T P and denominator T P plus F of P, Recall equals the fraction with numerator T P and denominator T P plus F of N, and the combined **F-measure** (typically balanced with beta = 1):

F

β

=

(

β

2

+

1

)

P

R

β

2

P

+

R

F

1

=

2

P

R

P

+

R

For multi-class problems, **macro-averaging** computes metrics per class and averages them equally, whereas **micro-averaging** pools all decisions into a single confusion matrix. To tune parameters without peeking at the unseen test set, **k-fold cross-validation** partitions the training data into `k` disjoint folds (e.g., 10-fold CV), iteratively training on `k - 1` folds and evaluating on the held-out fold.

## 5. Statistical Significance Testing (Slides 43-47)

Significance tests evaluate whether an observed improvement of System B over baseline System A is meaningful or due to chance, testing the null hypothesis (no difference) against the alternative hypothesis. A **Type I error** falsely rejects a true null hypothesis (false positive, controlled by significance level such as alpha equals 0.05), while a **Type II error** falsely accepts a false null hypothesis (false negative). The **Paired Student’s t-Test** computes:

t

=

d

‾

s

d

/

N

where `d-bar` is the mean of paired performance differences across `N` instances and `s_d` is their standard deviation. In the worked example (Slide 47), a one-tailed t-test yields a p-value of 0.02 (significant at alpha equals 0.05, see the [SJSU StatPrimer Student t-distribution reference table](https://www.sjsu.edu/faculty/gerstman/StatPrimer/t-table.pdf)), confirming that ranking algorithm B outperforms A.

## 6. Summary and Next Session (Slides 48-51)

**Key Takeaways:** Text Classification, Multinomial Naive Bayes with Laplace smoothing, Confusion Matrix / F1 / Cross-Validation, and Paired Student’s t-Test significance testing.

**Next Session:** Logistic Regression, Stochastic Gradient Descent, and Overfitting & Regularization. Reading: Chapter 4 of Jurafsky & Martin’s *Speech and Language Processing*.
