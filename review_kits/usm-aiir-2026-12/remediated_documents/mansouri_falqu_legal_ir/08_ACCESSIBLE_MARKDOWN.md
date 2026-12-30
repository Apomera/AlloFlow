# FALQU: Finding Answers to Legal Questions

## Abstract

This paper presents a new test collection for Legal IR, FALQU: **F**inding **A**nswers to **L**egal **Q**uestions, where questions and answers were obtained from Law Stack Exchange (LawSE), a Q&A website for legal professionals, and others with experience in law. Much in line with Stack Overflow, Law Stack Exchange has a variety of questions on different topics such as copyright, intellectual property, and criminal laws, making it an interesting source for dataset construction. Questions are also not limited to one country. Often, users of different nationalities may ask questions about laws in different countries and expertise. Therefore, questions in FALQU represent real-world users’ information needs thus helping to avoid lab-generated questions. Answers on the other side are given by experts in the field. FALQU is the first test collection, to the best of our knowledge, to use LawSE, considering more diverse questions than the questions from the standard legal bar and judicial exams. It contains 9,880 questions and 34,145 answers to legal questions. Alongside our new test collection, we provide different baseline systems that include traditional information retrieval models such as TF-IDF and BM25, and deep neural network search models. The results obtained from the BM25 model achieved the highest effectiveness.

## 1. FALQU Test Collection

Despite being a recent research area, legal information retrieval has been at the forefront of research efforts with the surge of a few question-answering legal datasets. The most notable are COLIEE-2015 [1], which uses Japanese Legal Bar exams, and JEC-QA [2], which uses questions from the National Judicial Examination of China. Notwithstanding the emergence of these initiatives, datasets still lack diversity in terms of the questions posed and the domains addressed. Platforms such as Stack Exchange have proved to be a good solution to this problem by providing community question-answering networks for different domains. Such networks have been used over the years within the context of Code Summarization [3] and Math Information Retrieval [4] tasks. However, despite their usefulness, community question-answering websites have never been used for legal information retrieval purposes.

In this work, Law Stack Exchange[Footnote 1] (LawSE) is used to build a new test collection for legal information retrieval, a task that is generally understood as the process of finding answers to legal questions or a single answer as is the case in LawSE. This differs from common IR tasks, where the user is usually interested in retrieving the most relevant documents and not a particular one. Such a task can be formally defined as follows: given a legal question, represented by the question’s title and body, an IR model should be able to find (search for) and retrieve the relevant answer (qualified as such by the asker) among all the answers (posts) available in the reference dataset. To build our test collection, we used the 08-Oct-2022 snapshot of LawSE obtained from the Internet Archive.[Footnote 2] Such snapshot contains 24,187 law questions, with 10,129 having an accepted answer (qualified by the asker as a relevant one). As a means to eliminate duplicate questions from the dataset, we resorted to the available duplicate links feature. Duplicate links refer to links that point to the same (or almost similar) question that has already been posted. After this curated process, we end up with a collection made of 9,880 questions with an accepted answer.

To select the questions for the training and test set, we first split the total set of 9,880 questions into 10 bins based on the questions’ scores.[Footnote 3] Binning by score can guarantee that questions of training and test set contain questions of similar quality. After binning, from each bin, we randomly (with a fixed seed to guarantee reproducibility) split 90% of questions for the training set (8,892 questions) and the remaining 10% for the test set (988 questions). Each set has a TREC-formatted QREL file in a Tab Separated Value (TSV) file with four columns: `query-number 0 document-id relevance-score`; where `query-number` is the question id, `document-id` is the answer id, and `relevance-score` is always 1. In our setting, there is only one answer in the QREL for each question. Such answer is considered the relevant one (with a relevance score of 1) as it is the accepted answer qualified as such by the asker. Any other answer not found in the QREL file can be considered non-relevant.

After generating the training and test questions, we then compiled all the answers (among all the posts obtained for the 9,880 questions), resulting in 34,145 answers. The compiled answers are provided in TREC format, with tags `<DOC>`, `<DOCNO>` which is the actual LawSE answer (post) id, and `<TEXT>`. Questions are provided in XML format with each question having the `<ID>` tag that is the actual post id on LawSE, plus the `<TITLE>` and `<BODY>` tags having the actual LawSE title and body of the question with its corresponding text. Figure 1 shows a sample question and a sample answer in the FALQU test collection. Both the FALQU test collection and the code to generate it have been made publicly available on GitHub for research purposes.[Footnote 4] For ease of use, we have separated the training and test topics files along with their related QRELs.

```
<Question>
  <ID>17243</ID>
  <TITLE>Should a lease letter ...</TITLE>
  <BODY>I am signing a lease ...</BODY>
</Question>

<DOC>
  <DOCNO> 12 </DOCNO>
  <TEXT> Internationally, according to... </TEXT>
</DOC>
```

**Figure 1.** Example question and answer in FALQU test collection files.

A brief analysis of the dataset shows that FALQU questions have a variety of subjects, from simple questions such as “If a malicious website steals my credit card info, what happens?” to more complex ones involving reasoning and historical knowledge, such as “How would the actions of Hänsel and Gretel in the Grimm tale be interpreted in modern law?” There are also questions specific to the law of a specific country, such as “As an Iranian, can I sign an Independent contractor agreement, and work remotely for a EU company from Iran?” Note that all the questions and answers are in English.

## 2. Baseline Models

We provide several baseline systems, including traditional IR models such as BM25 and TF-IDF and two BERT-based models, using Sentence-BERT [5]. For traditional retrieval models, we consider 2 types of queries: (1) Question titles as the query, and (2) Keywords extracted from the question body as a bag of words plus the question title.

To extract keywords, we used the YAKE [6] keyword extraction algorithm. Top-5 keywords were extracted per question. Then, to compute the similarity between questions and answers, we resort to TF-IDF and BM25 PyTerrier [7] implementation models. For Sentence-BERT, we considered two pre-trained models, `all-distilroberta-v1` and `all-MiniLM-L12-v2`. We fine-tuned both models using all the questions in the training set. For each question, the positive pair is the question and its accepted answer, and the negative pair is the question and a random answer (any other answer than the accepted answer) in the collection. We used 100 epochs and split the training data into 90-10 percent training and validation sets. The best parameters minimize the combination of two loss functions, contrastive [8] and multiple negatives ranking [9] loss.

| Model | MRR@1000 | P@1 |
| --- | --- | --- |
| TF-IDF | 0.352 | 0.274 |
| BM25 | 0.349 | 0.270 |
| TF-IDF (YAKE) | 0.407 | 0.313 |
| BM25 (YAKE) | **0.414** | **0.323** |
| distilroberta | 0.337 | 0.243 |
| all-MiniLM-L12-v2 | 0.372 | 0.293 |
| distilroberta (Fine-tuned) | 0.368 | 0.283 |
| all-MiniLM-L12-v2 (Fine-tuned) | 0.363 | 0.276 |

The systems’ effectiveness is compared using two measures: Mean Reciprocal Rank (MRR@1000) and P@1. We choose top-1000 per TREC run criteria of retrieving top-1000. These two measures fit the purposes of this task as there is only one relevant answer per question. The final results are shown in Table 1 using macro-average values. As shown, the highest MRR@1000 (per TREC tasks standard) and P@1 are achieved using the BM25 model with YAKE, significantly better than all the other baselines, except for TF-IDF with YAKE, using the student t-test with p-value p is less than 0.05. Looking at BERT-based models, fine-tuning the models could provide a slight improvement for the `distilroberta` model. Still, both fine-tuned and pre-trained BERT-based models are less effective when compared to the traditional IR models. Table 2 shows two questions for which BM25+YAKE retrieved relevant and non-relevant answers. When looking at the instances where cap P at 1 equals 0, one can observe that baseline models were able to retrieve answers that might be relevant, but they are not considered as the accepted answer or were answers given to other similar questions. This yields the importance of manual annotation of candidate answers, which will be left for future work.

| Field | Excerpt |
| --- | --- |
| Question 1 | Child Arrangements Order non-biological relative living arrangements |
| + Answer (Relevant) | This means that you have the right to make arrangements to do things like arrange for the child to travel... |
| Question 2 | Notice period after tenancy agreement runs out |
| - Answer (Non-Relevant) | With respect to disciplining its students and employees, a private school can basically do whatever it wants... |

## 3. Conclusion & Acknowledgments

In this paper, we introduced and made available FALQU (Finding Answers to Legal Questions), a new test collection which contains 8,892 training and 988 test questions along with a relevant answer for each question. Further to this, we have conducted an experiment with different baselines including TF-IDF, BM25, and Sentence-BERT models for this task. To measure effectiveness, we considered two measures: Precision@1 and Mean Reciprocal Rank@1000. BM25 model with question title and keywords from the question body achieved the highest effectiveness, considering both measures. We hope FALQU can be used in the future by researchers in the legal information retrieval field and extend this test collection for further usage than retrieval, such as legal question answering where an answer is generated rather than being retrieved.

**Acknowledgments:** Ricardo Campos was financed by National Funds through the FCT - Fundação para a Ciência e a Tecnologia, I.P. (Portuguese Foundation for Science and Technology) within the project StorySense, with reference 2022.09312.PTDC.

## Footnotes

1. Law Stack Exchange: [law.stackexchange.com](https://law.stackexchange.com/) ↑
2. Internet Archive ([archive.org](https://archive.org)): The referred collection is, due to Internet Archive policies, granted for scholarship and research purposes. ↑
3. This score, which is a feature of LawSE, is computed as the difference between all positive and negative votes given by all users (not specifically the asker), ranging from -9 to 226 in this snapshot. ↑
4. FALQU GitHub repository: [GitHub: AIIRLab/FALQU](https://github.com/AIIRLab/FALQU) ↑

## References

1. Mi-Young Kim, Randy Goebel, and S. Ken. COLIEE-2015: Evaluation of Legal Question Answering. In *Ninth International Workshop on Juris-informatics (JURISIN 2015)*, 2015.
2. Haoxi Zhong, Chaojun Xiao, Cunchao Tu, Tianyang Zhang, Zhiyuan Liu, and Maosong Sun. JEC-QA: a Legal-domain Question Answering Dataset. In *Proceedings of the AAAI Conference on Artificial Intelligence*, 2020.
3. Srinivasan Iyer, Ioannis Konstas, Alvin Cheung, and Luke Zettlemoyer. Summarizing Source Code Using a Neural Attention Model. In *Proceedings of the 54th Annual Meeting of the Association for Computational Linguistics*, 2016.
4. Behrooz Mansouri, Vít Novotný, Anurag Agarwal, Douglas W. Oard, and Richard Zanibbi. Overview of ARQMath-3 (2022): Third CLEF Lab on Answer Retrieval for Questions on Math. In *CLEF*. Springer, 2022.
5. Nils Reimers and Iryna Gurevych. Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks. In *EMNLP-IJCNLP*, 2019.
6. Ricardo Campos, Vítor Mangaravite, Arian Pasquali, Alípio Jorge, Célia Nunes, and Adam Jatowt. YAKE! Keyword Extraction from Single Documents using Multiple Local Features. *Information Sciences*, 2020.
7. Craig Macdonald and Nicola Tonellotto. Declarative Experimentation in Information Retrieval using PyTerrier. In *Proceedings of ICTIR 2020*, 2020.
8. Xuxing Liu, Xiaoqin Tang, and Shanxiong Chen. Learning a Similarity Metric Discriminatively with Application to Ancient Character Recognition. In *KSEM*. Springer, 2021.
9. Matthew Henderson et al. Efficient Natural Language Response Suggestion for Smart Reply. *arXiv preprint arXiv:1705.00652*, 2017.
