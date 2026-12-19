# Natural Language Processing: Session 1, Introduction

## 1. Course Overview, Organization, and Schedule (Slides 1–12)

This course introduces computational linguistics, also known as Natural Language Processing (NLP), providing theoretical foundations and hands-on lab practice in computational approaches to human language text using Python. Core topics include machine learning for NLP, language modeling, part-of-speech tagging, parsing, information extraction, machine translation, text generation, and automatic summarization.

### Learning Outcomes and Course Policies

- Describe fundamental concepts and techniques of NLP, analyze system performance with appropriate evaluation measures, design real-world NLP applications, and analyze large-volume text data.
- **Project-Based Format:** No final exam. Course work consists of 5 Python assignments plus a team project (proposal after Spring break, report and presentation on the final exam date).
- **Student Hours and Communication:** Mondays 15:30–16:30 and Tuesdays 11:00–12:00. Emails must use the subject prefix `NLP-Main Message`. Questions on assignments/projects should be asked at least 24 hours before the deadline.
- **Late Policy:** Late submissions are accepted up to 48 hours after the deadline with a 20 percent sign penalty. Grade disputes must be raised within one week. See the [USM NLP Spring 2023 Course Page](https://cs.usm.maine.edu/~behrooz.mansouri/courses/NLP2023.html).

| Session | Topic | Session | Topic |
| --- | --- | --- | --- |
| 1 | Introduction | 8 | Vector Semantics |
| 2 | Python Refresher | 9 | Neural Networks |
| 3 | Regular Expressions | 10 | Invited Speaker |
| 4 | Tokenization and Stemming | 11 | Backpropagation and PyTorch |
| 5 | N-gram and Language Models | 12 | Word Embeddings |
| 6 | Naive Bayes and Sentiment Classification | 13 | Sequence Labeling |
| 7 | Logistic Regression | 14 | Invited Speaker |

### Course Textbooks and Resources (Slide 12)

- Daniel Jurafsky and James H. Martin, [Speech and Language Processing (Third Edition Draft)](https://web.stanford.edu/~jurafsky/slp3/ed3book.pdf).
- Jacob Eisenstein (2018), [Natural Language Processing](https://cseweb.ucsd.edu/~nnakashole/teaching/eisenstein-nov18.pdf).
- Steven Bird, Ewan Klein, and Edward Loper, [Natural Language Processing with Python (NLTK Book)](https://www.nltk.org/book/).
- [Hugging Face NLP Course Tutorial](https://huggingface.co/course/chapter1/1).

## 2. What Is Natural Language Processing? (Slides 14–21)

NLP is the set of methods for making human language accessible to computers (Jacob Eisenstein), at the intersection of Computer Science (Artificial Intelligence) and linguistics (Christopher Manning), enabling computers to perform human language tasks such as machine translation, summarization, and question answering (Behrooz Mansouri).

- **Data Processing vs. Language Processing:** The Unix `wc` utility performs ordinary data processing when counting bytes or lines, but becomes a language processing system when counting words because it must define what constitutes a word.
- **NLP vs. Computational Linguistics:** Linguistics studies language itself using computational tools in a supporting role; NLP designs and analyzes computational algorithms and representations to deliver language capabilities.
- **Conversational Agents (HAL 9000 Example):** Integrate speech recognition, language analysis, dialogue processing, information retrieval, and text-to-speech.

## 3. Levels of Linguistic Knowledge and Disambiguation (Slides 22–37)

| Level | Scope | Course Example |
| --- | --- | --- |
| Phonetics and Phonology | Physical speech sounds and discrete sound systems | Syllable pronunciation of "disconnect" |
| Morphology | Meaningful sub-word components | Contractions ("I'm", "can't") and Turkish agglutination (`uygarlastiramadiklarimizdanmissinizcasina`) |
| Syntax | Structural relationships between words | "Colorless green ideas sleep furiously" (Chomsky, 1957): syntactically valid, semantically anomalous |
| Semantics | Literal meaning of utterances | ACTION = disconnect, ACTOR = you and Frank, OBJECT = me |
| Pragmatics | Meaning relative to speaker goals and intentions | "You have a green light" (bulb, traffic signal, or approval to proceed) |
| Discourse | Linguistic units larger than a single utterance | Turn-taking and threads of meaning across a conversation |

### Ambiguity and Disambiguation

The sentence *"I made her duck"* has at least five distinct interpretations due to part-of-speech ambiguity (`duck` as noun vs. verb; `her` as dative vs. possessive pronoun), lexical semantic ambiguity (`make` as cook vs. create vs. cause), and syntactic attachment ambiguity. NLP resolves these via **part-of-speech tagging**, **word sense disambiguation**, pronunciation disambiguation in text-to-speech (e.g., `lead` pipe vs. `lead` me on), and **probabilistic parsing**.

## 4. History of NLP (Slides 38–43)

- **1950 (Turing Test):** Alan Turing's *"Computing Machinery and Intelligence"* (Mind, Vol. 59, No. 236, pp. 433–460) introduced the imitation game to test machine intelligence through text conversation.
- **1960s (ELIZA and Early Rules):** Early rule-based conversational systems (ELIZA) and hand-coded machine translation efforts led to initial hype followed by a "dark era" (mid-1960s to mid-1970s) when hand-coded MT fell short.
- **1970s–1990s (Statistical Revolution):** Increased computing power enabled data-driven statistical models to outperform complex hand-coded rules.
- **2000s–2010s (Neural Embeddings and LLMs):** Richer linguistic insights combined with statistical learning, followed by deep neural representations including Word2Vec, GloVe, fastText, ELMo, BERT, ColBERT, and GPT-1 through GPT-3.5 (with GPT-4 anticipated in Spring 2023).

## 5. Core NLP Tasks, Venues, and Next Session (Slides 44–55)

Core NLP applications include spell checking, keyword search, part-of-speech tagging, knowledge graph and information extraction, sentiment analysis (positive, negative, neutral), machine translation across 6,800 living languages (only 600 with a written tradition, and 100 spoken by 95 percent sign of the world's population), complex question answering (e.g., IBM Watson on Jeopardy!), and spoken dialog systems.

| Venue | Full Name and Link |
| --- | --- |
| EMNLP | [Conference on Empirical Methods in Natural Language Processing (EMNLP 2022)](https://2022.emnlp.org/) |
| ACL | [Association for Computational Linguistics (ACL 2023)](https://2023.aclweb.org/) |
| NAACL | [North American Chapter of the ACL (NAACL 2022)](https://2022.naacl.org/) |
| CoNLL | [Conference on Computational Natural Language Learning (CoNLL 2022)](https://conll.org/2022) |
| COLING | [International Conference on Computational Linguistics (COLING 2022)](https://coling2022.org/) |
| CLEF | [Conference and Labs of the Evaluation Forum (CLEF 2022)](https://clef2022.clef-initiative.eu/index.php) |
| SemEval | [Workshop on Semantic Evaluation (SemEval 2023 Tasks)](https://semeval.github.io/SemEval2023/tasks.html) |

**Next Session (Python Refresher):** Review the [Official Python 3 Tutorial](https://docs.python.org/3/tutorial/), Google Colab Notebooks Getting Started, and Chapter 1 of Jurafsky and Martin. Bring a laptop to explore web crawling for Assignment 1.
