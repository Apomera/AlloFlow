# Natural Language Processing: Session 3, Regular Expressions

## 1. Regular Expressions, Closure Operators, and Automata (Slides 1–13)

A **regular expression (RE)** is a formal language for specifying text search strings across corpora, web pages, or files (e.g., Linux `grep 'nlp' /path/file`). Regular expressions are case-sensitive: `/s/` differs from `/S/`. Square brackets specify character disjunctions (`/[lL]anguage/`), ranges (`/[A-Z]/`), and negations using a leading caret (`[^A-Z]`, `[^Ss]`). If E sub 1 and E sub 2 are regular expressions, then their disjunction E sub 1 divides E sub 2 is also a regular expression.

| Regular Expression | Matched Strings |
| --- | --- |
| `ba*` | `b`, `ba`, `baa`, `baaa`, ... |
| `ba+` | `ba`, `baa`, `baaa`, ... |
| `(ba)*` | empty set, `ba`, `baba`, `bababa`, ... |
| `(ba)+` | `ba`, `baba`, `bababa`, ... |
| `(b\|a)+` | `b`, `a`, `bb`, `ba`, `aa`, `ab`, ... |

- **Wildcard, Optionality, and Counters:** Dot `.` matches any single non-newline character (`beg.n`); `?` marks optionality (`colou?r`); `{m,n}` matches from m to n repetitions (`(ba){2,3}`).
- **Operator Precedence (highest to lowest):** (1) Parentheses `()`, (2) Counters `* + ? {}`, (3) Sequences and anchors `^ $`, (4) Disjunction `|`. Thus `the*` matches `theeeee` whereas `(the)*` matches `thethe`.
- **Finite State Automata (FSA):** Every regular expression corresponds to a regular language realized by either a Deterministic Finite Automaton (DFA) or Non-deterministic Finite Automaton (NFA); any NFA can be converted into an equivalent DFA.

## 2. Python Regular Expressions and Class Activity (Slides 14–17)

Python's built-in `re` library provides `search()`, `findall()`, `finditer()`, `sub()`, `split()`, and `compile()`. Reference: [W3Schools Python RegEx Tutorial](https://www.w3schools.com/python/python_regex.asp).

```
import re
text = "There are 12 monkeys in the zoo"
print(re.findall(r'\d+', text))          # ['12']

sentence = "The quick brown fox jumps over the lazy dog"
print(re.findall(r'\b[Tt]\w+', sentence)) # ['The', 'the']
```

**Class Activity:** Write Python regular expressions using `\w` (Unicode word characters), `\s` (whitespace), and character classes `[-.\s]` to extract (1) email addresses (e.g., `be-mansouri@maine` and `behrooz.mansouri@cs.maine.edu`) and (2) North American phone numbers formatted with hyphens, parentheses, spaces, or extensions (e.g., area code `207` with 7-digit local numbers and optional `x0000` suffix).

## 3. Words, Corpora, and Text Normalization (Slides 18–28)

- **Corpus and Utterance:** A corpus (plural corpora, such as the 1-million-word Brown Corpus of 1963–64) is a computer-readable text or speech collection. Spoken utterances include disfluencies such as fragments (`main-`) and fillers (`uh`, `um`).
- **Word Types vs. Word Tokens:** Word Type is the vocabulary size the absolute value of V of distinct words; Word Token is the total count N of running words. In *"They picnicked by the pool, then lay back on the grass and looked at the stars"*, there are the absolute value of V equals 14 types and N equals 16 tokens.
- **Text Normalization:** Includes (a) word tokenization (challenging in German compound nouns and unspaced Chinese/Japanese text), (b) format normalization and case folding (`USA`/`US`; caution with `US` vs. `us`), (c) lemmatization (mapping `am, are, is` to `be`) versus cruder suffix-stripping stemming, and (d) sentence segmentation (disambiguating periods in abbreviations like `Dr.` or decimals like `4.3`).

## 4. Minimum Edit Distance and Dynamic Programming (Slides 29–39)

**String Edit Distance** measures the minimum number of single-character edit operations (insertion, deletion, substitution) needed to transform one string into another (for example, transforming `Natural` to `Nature` requires 1 substitution `a` to `e` and 1 deletion of `l`, giving distance 2). **Damerau-Levenshtein distance** adds adjacent character transpositions (roughly 80 percent sign of spelling errors are edit distance 1).

Let D of open paren i comma j close paren denote the minimum edit distance between prefixes s sub 1 dot dot dot s sub i and t sub 1 dot dot dot t sub j, with character substitution cost d of open paren s sub i comma t sub j close paren:

D

(

i

,

j

)

=

min

⁡

(

D

(

i

−

1

,

j

)

+

1

,

D

(

i

,

j

−

1

)

+

1

,

D

(

i

−

1

,

j

−

1

)

+

d

(

s

i

,

t

j

)

)

| Prefix | epsilon | P | A | R | K |
| --- | --- | --- | --- | --- | --- |
| epsilon | 0 | 1 | 2 | 3 | 4 |
| S | 1 | 1 | 2 | 3 | 4 |
| P | 2 | 1 | 2 | 3 | 4 |
| A | 3 | 2 | 1 | 2 | 3 |
| K | 4 | 3 | 2 | 2 | 2 |
| E | 5 | 4 | 3 | 3 | 3 |

Cell C sub 3 comma 2 equals 1 records the minimum number of edit operations (1 insertion of `S`) needed to align `PA` with `SPA`. **Next Session:** Tokenization and Stemming (Chapter 2 of Jurafsky, Assignment 1, and Quiz 1).
