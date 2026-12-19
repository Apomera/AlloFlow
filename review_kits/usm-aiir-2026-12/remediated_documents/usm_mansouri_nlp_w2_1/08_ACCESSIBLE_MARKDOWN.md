# Natural Language Processing: Session 5 - N-gram and Language Models

## 1. Language Models and the Chain Rule (Slides 1-13)

Building on Session 4 (document encoding, tokenization, stopword removal, normalization, stemming, and lemmatization), a **Language Model (LM)** places a probability distribution over strings of text drawn from a finite vocabulary `V` across the infinite set of sequences V raised to the asterisk power. Given candidate English strings such as `S1 = "Portland Museum of Art"`, `S2 = "Art of Portland Museum"`, `S3 = "of Museum Art Portland"`, and `S4 = "Portland [Persian] of Art"`, an English language model assigns p sub 1 is greater than p sub 2 is greater than p sub 3 is greater than p sub 4.

Language models power core NLP tasks including machine translation (`P(high winds tonight) > P(large winds tonight)`), spelling correction (`P(about 15 minutes) > P(about 15 minuets)`), and speech recognition (`P(I saw a van) >> P(eyes awe of an)`). Formally, an LM computes either the joint probability of a word sequence:

P

(

W

)

=

P

(

w

1

,

w

2

,

w

3

,

w

4

,

w

5

,

…

,

w

n

)

or the conditional probability of an upcoming word given prior context, such as P of open paren w sub 5 divides w sub 1 comma w sub 2 comma w sub 3 comma w sub 4 close paren or in general P of open paren w sub n divides w sub 1 comma w sub 2 comma dot dot dot comma w sub n minus 1 close paren. Using the definition of conditional probability and the **Chain Rule of Probability**:

P

(

B

|

A

)

=

P

(

A

,

B

)

P

(

A

)

,

P

(

A

,

B

)

=

P

(

A

)

P

(

B

|

A

)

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

)

=

P

(

x

1

)

P

(

x

2

|

x

1

)

P

(

x

3

|

x

1

,

x

2

)

⋯

P

(

x

n

|

x

1

,

…

,

x

n

−

1

)

For example, `P("its water is so transparent") = P(its) * P(water|its) * P(is|its water) * P(so|its water is) * P(transparent|its water is so)`. Estimating these exact counts directly from a corpus fails because there are too many possible sentences and we will never observe enough data for long histories.

## 2. Markov Assumption and N-gram Models (Slides 14-18)

Under the **Markov Assumption** (Andrey Markov), we approximate the probability of a word given its entire history by conditioning only on the last few words:

P

(

w

i

|

w

1

,

w

2

,

…

,

w

i

−

1

)

≈

P

(

w

i

|

w

i

−

1

)

- **Unigram model (1-gram):** Assumes word independence: P of open paren w sub 1 comma w sub 2 comma dot dot dot comma w sub n close paren almost equals the product from i equals 1 to n of P of open paren w sub i close paren
- **Bigram model (2-gram):** Conditions on the immediately preceding word: P of open paren w sub 1 comma w sub 2 comma dot dot dot comma w sub n close paren almost equals the product from i equals 1 to n of P of open paren w sub i divides w sub i minus 1 close paren
- **Higher-order N-grams:** Trigrams, 4-grams, and 5-grams capture richer local context, though N-gram models remain insufficient for long-distance dependencies such as *“The computer which I had just put into the machine room on the fifth floor crashed.”*

## 3. Estimating N-grams via Maximum Likelihood (Slides 19-27)

**Maximum Likelihood Estimation (MLE)** estimates model parameters directly from observed corpus counts. For a bigram model:

P

(

w

i

|

w

i

−

1

)

=

C

(

w

i

−

1

,

w

i

)

C

(

w

i

−

1

)

| Bigram Conditional Probability | Fraction | Decimal Value |
| --- | --- | --- |
| `P(I \| <s>)` | 2 / 3 | 0.67 |
| `P(Sam \| <s>)` | 1 / 3 | 0.33 |
| `P(am \| I)` | 2 / 3 | 0.67 |
| `P(</s> \| Sam)` | 1 / 2 | 0.50 |
| `P(Sam \| am)` | 1 / 2 | 0.50 |
| `P(do \| I)` | 1 / 3 | 0.33 |

***Figure 1.** Summary of the Berkeley Restaurant Project bigram counts and normalized probability matrix (Slides 23-26).*

**Practical Implementation (Log Probabilities, Slide 27):** Language model probabilities are always represented and computed in log space to avoid floating-point underflow and replace multiplication with faster addition:

log

⁡

(

p

1

×

p

2

×

p

3

×

p

4

)

=

log

⁡

p

1

+

log

⁡

p

2

+

log

⁡

p

3

+

log

⁡

p

4

## 4. Evaluation and Perplexity (Slides 28-32)

Parameters are trained on a training set and evaluated on a completely unseen test set. **Extrinsic evaluation** embeds the LM inside an end-to-end application (spelling correction, speech recognition, or machine translation) and compares task accuracy, which is accurate but slow (days or weeks). **Intrinsic evaluation** measures quality independently using **Perplexity (PP)**, defined as the inverse probability of the test set normalized by word count (lower perplexity indicates a better model):

PP

(

W

)

=

P

(

w

1

w

2

…

w

N

)

−

1

/

N

=

1

P

(

w

1

w

2

…

w

N

)

N

Expanded with the Chain Rule for a bigram language model:

PP

(

W

)

=

∏

i

=

1

N

1

P

(

w

i

|

w

i

−

1

)

N

## 5. Generalization, Zeros, and Smoothing (Slides 33-40)

If a test bigram never appeared in training (for example, training contains *“denied the allegations/reports/claims/request”* while test contains *“denied the offer”*), MLE assigns zero probability and perplexity becomes undefined due to division by zero. **Smoothing** reallocates probability mass from observed events to unseen events.

- **Laplace (Add-One) Smoothing (Slide 37):** Adds 1 to every count; simple, though it does not work well in practice for large vocabularies: P sub Laplace of open paren w sub i divides w sub i minus 1 close paren equals the fraction with numerator C of open paren w sub i minus 1 comma w sub i close paren plus 1 and denominator C of open paren w sub i minus 1 close paren plus V
- **Backoff and Interpolation (Slide 38):** Backoff uses trigrams when evidence is sufficient, falling back to bigrams and unigrams otherwise. **Linear Interpolation** mixes all orders with weights the sum over i of lamda sub i equals 1 and generally outperforms backoff: P ˆ of open paren w sub n divides w sub n minus 2 w sub n minus 1 close paren equals lamda sub 1 P of open paren w sub n close paren plus lamda sub 2 P of open paren w sub n divides w sub n minus 1 close paren plus lamda sub 3 P of open paren w sub n divides w sub n minus 2 w sub n minus 1 close paren
- **Setting Lambdas on Held-Out Data (Slide 39):** Fix N-gram probabilities on training data and choose weights to maximize held-out log-likelihood: the log of P of open paren w sub 1 dot dot dot w sub n divides M of open paren lamda sub 1 comma dot dot dot comma lamda sub k close paren close paren equals the sum over i of the log of P sub M of open paren lamda sub 1 comma dot dot dot comma lamda sub k close paren of open paren w sub i divides w sub i minus 1 close paren
- **Out-of-Vocabulary Words (Slide 40):** Define a fixed lexicon `L` of size `V`, replace training words outside `L` with `<UNK>`, train `<UNK>` probabilities normally, and map unseen test words to `<UNK>` at decoding time.

## 6. Summary and Next Session (Slides 41-44)

**Key Takeaways:** Language Models and Evaluation (extrinsic vs. intrinsic perplexity), the Markov Assumption, and N-gram Estimation with Smoothing (Laplace, Backoff, Linear Interpolation, and `<UNK>` handling).

**Next Session:** Naive Bayes and Sentiment Classification (Text Classification, Naive Bayes Classifier, Evaluation and Significance Testing). Action items: Submit Assignment 1 and read Chapter 3 of Jurafsky & Martin’s *Speech and Language Processing*.
