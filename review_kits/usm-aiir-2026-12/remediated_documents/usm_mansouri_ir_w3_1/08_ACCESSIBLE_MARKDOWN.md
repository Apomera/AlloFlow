# Introduction to Information Retrieval: Session 13 - PyTerrier Tutorial (Fall 2022)

## 1. Open-Source Search Engines & Why PyTerrier

In the previous session, students presented Project Part 1. This session introduces **PyTerrier**, a Python framework for expressing and evaluating Information Retrieval (IR) experiments.

### Open-Source Search Engines

- A key tenet of empirical IR science is reproducibility.
- IR platforms and toolkits provide a shared foundation for the research community, including: SMART, INQUERY/Lemur/Indri, MG4J, Terrier, and Lucene/Anserini.

### From Java to Python

Most neural network implementations are accessed in Python because Python is easy to write, offers dynamic typing, supports interactive REPL tools such as Jupyter notebooks, and integrates easily with native C/C++ libraries (such as NumPy and PyTorch) for speed when needed.

**What is PyTerrier?** PyTerrier is a Python layer above Terrier (and other IR platforms) that provides a declarative Python framework for expressing and evaluating IR experiments.

## 2. Getting Started & Useful Resources

### Useful Links to Learn PyTerrier

- [PyTerrier GitHub Repository](https://github.com/terrier-org/pyterrier)
- [PyTerrier Documentation (v0.8.1 Web Guide)](https://pyterrier.readthedocs.io/en/latest/) and [PyTerrier Documentation PDF](https://pyterrier.readthedocs.io/_/downloads/en/latest/pdf/)
- [ECIR 2021 PyTerrier Tutorial](https://github.com/terrier-org/ecir2021tutorial) and [CIKM 2021 PyTerrier Tutorial](https://github.com/terrier-org/cikm2021tutorial)

### Installation and Initialization

Install PyTerrier locally or in Google Colab, optionally upgrade to the latest GitHub commit, and initialize the JVM bridge via `pt.init()`:

```
# Local installation:
pip install python-terrier

# In Google Colab:
!pip install python-terrier

# Upgrade to latest development version:
!pip install --upgrade git+https://github.com/terrier-org/pyterrier.git

# Initialize PyTerrier:
import pyterrier as pt
if not pt.started():
    pt.init()
```

## 3. Indexing DataFrames & Stack Exchange Collections

### Preparing and Indexing a Pandas DataFrame

When documents are held in memory, PyTerrier can index standard Pandas DataFrames via `pt.DFIndexer`. The first argument to `index()` is always a `pandas.Series` of document body strings, followed by metadata columns. On Google Colab, save your index directory so files are not lost between sessions.

```
import pandas as pd
!rm -rf ./pd_index
pd_indexer = pt.DFIndexer("./pd_index")

df = pd.DataFrame({
    'docno': ['1', '2', '3'],
    'url': ['url1', 'url2', 'url3'],
    'text': [
        'He ran out of money, so he had to stop playing',
        'The waves were crashing on the shore; it was a',
        'The body may perhaps compensates for the loss'
    ]
})

indexref = pd_indexer.index(df["text"], df)
```

### Accessing Index Data Structures

Explore collection statistics via `data.properties` or load an index with `pt.IndexFactory.of()`:

```
index = pt.IndexFactory.of(indexref)
print(index.getCollectionStatistics().toString())
for kv in index.getLexicon():
    print(kv.getKey() + "\t" + kv.getValue().toString())
index.getLexicon()["monei"].toString()
```

- N sub t is the number of unique documents in which term t occurs (used for calculating Inverse Document Frequency, IDF).
- \text{TF ParseError: Unexpected end of input in a macro argument, expected '}' at end of input: \text{TF} is the total number of occurrences across the collection (used by some weighting models instead of N sub t).
- The numbers inside `@{}` are byte-offset pointers telling Terrier where the postings list for that term resides in the inverted index.

### Specifying Tokenizers and Term Pipelines

The default tokenizer is `EnglishTokeniser`. You can switch to `UTFTokeniser` or configure stemming and stopword pipelines (see the [Terrier Tokenisation Javadoc](http://terrier.org/docs/current/javadoc/org/terrier/indexing/tokenisation/package-summary.html) and [PyTerrier Indexing Documentation](https://github.com/terrier-org/pyterrier/blob/master/docs/terrier-indexing.rst)):

```
indexer.setProperty("tokeniser", "UTFTokeniser")
pd_indexer.setProperty("termpipelines", "Stopwords,PorterStemmer")
```

### Indexing a Stack Exchange Collection with IterDictIndexer

Pass a list of Python dictionaries to `pt.IterDictIndexer`, reserving byte lengths for metadata fields in `meta` (default `{"docno": 20}`) and specifying reverse-lookup keys in `meta_reverse` (default `["docno"]`):

```
questions = []
for question_id in post_reader.map_questions:
    question = post_reader.map_questions[question_id]
    questions.append({
        'docno': str(question_id),
        'title': question.title,
        'body': question.body
    })

iter_indexer = pt.IterDictIndexer(
    "./index",
    meta={'docno': 20, 'title': 10000, 'body': 20000},
    overwrite=True
)
RETRIEVAL_FIELDS = ['body', 'title']
indexref1 = iter_indexer.index(questions, fields=RETRIEVAL_FIELDS)
```

## 4. Retrieval, Top-k Selection & Reranking Pipelines

### Single Query and Batch Retrieval

Use `pt.BatchRetrieve` with any supported Terrier weighting model (see the [Terrier Matching Models Javadoc](http://terrier.org/docs/current/javadoc/org/terrier/matching/models/package-summary.html)) and write TREC-formatted result files:

```
bm25 = pt.BatchRetrieve(indexref1, wmodel="BM25")
result = bm25.search("How is instant coffee made")
pt.io.write_results(result, "res_bm25.txt", format='trec')

# Multiple queries at once:
queries = pd.DataFrame([["1", "coffee"], ["2", "Turkish"]], columns=['qid', 'query'])
result = pt.BatchRetrieve(indexref1, wmodel="TF_IDF").transform(queries)
```

### Returning Top-k Results

```
result = pt.BatchRetrieve(indexref1, num_results=10, wmodel="TF_IDF").transform(queries)
pl2 = pt.BatchRetrieve("/path/to/data.properties", wmodel="PL2")
```

### Two-Stage Reranking Pipeline

Select 2,000 candidates with BM25, truncate to the top 200 with the `%` cutoff operator, and rerank them with TF-IDF using the `>>` pipeline operator:

```
tf_idf = pt.BatchRetrieve(index, wmodel="TF_IDF")
bm25 = pt.BatchRetrieve(index, num_results=2000, wmodel="BM25")
pipeline = (bm25 % 200) >> tf_idf
result = pipeline.transform(queries)
pt.io.write_results(result, "res_reranked.txt", format='trec')
```

## 5. Project Part II & Next Session Preview

| Component | Requirement |
| --- | --- |
| Queries | Same 20 queries from Project Part I |
| Retrieval Systems | TF-IDF, BM25, and a third model of your choice (reranking BM25 results) |
| Relevance Assessment | Evaluate top-5 results per system (worst-case 5 times 20 times 3 equals 300 answers) |
| Evaluation Metrics | cap P at 5 (with `-l1` and `-l2` relevance thresholds) and nDCG at 5 |

**Next Session:** Query Expansion (Query Refinement, Query Expansion, Relevance Feedback, and Personalization / Local Geographic Search).
