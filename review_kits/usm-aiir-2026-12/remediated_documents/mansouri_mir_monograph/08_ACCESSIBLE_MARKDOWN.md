# Mathematical Information Retrieval: Search and Question Answering (Selected-Chapters Accessible Rebuild)

## Abstract

Mathematical information is essential for technical work, but its creation, interpretation, and search are challenging. To help address these challenges, researchers have developed multimodal search engines and mathematical question answering systems. This book begins with a simple framework characterizing the information tasks that people and systems perform as we work to answer math-related questions. The framework is used to organize and relate the other core topics of the book, including interactions between people and systems, representing math formulas in sources, and evaluation. We close by addressing some key questions and presenting directions for future work. This book is intended for students, instructors, and researchers interested in systems that help us find and use mathematical information.

## Acknowledgements

**From Richard.** Thanks to our colleagues from the MathSeer project (Douglas W. Oard, C. Lee Giles, Jian Wu, and Shaurya Rohatgi), and the MathSeer advisory board (Marti Hearst, Michael Kohlhase, and Frank Tompa) for providing helpful insights over many years. We also wish to thank the Alfred P. Sloan Foundation and National Science Foundation (USA) for supporting the MathSeer project (2017-2022).

Many students and staff have completed MIR-related research in the Document and Pattern Recognition Lab (dprl) at RIT. The approach taken in this book has been heavily influenced by their good work and good humour, and by their comments at over a decade of lab meetings. Before RIT, I had two excellent doctoral advisors at Queen’s University in Canada, Dorothea Blostein and James R. Cordy. Their support and guidance were critical early in my career when I worked on recognizing mathematical notation, and then again when I began doing math retrieval work after I had arrived at RIT. The SLT and OPT formula representations used in this book were originally developed in collaboration with Dorothea and Jim.

Also, the influence of George Nagy can be seen in both the subject matter and form of this book: his mentorship profoundly impacted my career and approach to research, and without his utterly unique style of intervention this book would not exist.[1] George, I hope that something in this book interests you, and ideally, also makes you laugh.

Another instructive experience was an invited talk that I gave at RMIT in Melbourne, at the invitation of Justin Zobel. Justin, thank you for the helpful discussions and support over the years, even when that talk turned out to be a sleep-deprived ramble. Thanks also for providing comments on the book draft despite being tremendously busy.

In terms of bringing the topics of this book into better focus, we thank Jimmy Lin, who suggested adapting Broder’s taxonomy to characterize mathematical information needs more concretely, and Susan Dumais, who helpfully reminded me that variable names carry little information without additional context. Her comment made us ask ourselves, ‘exactly what information does a *formula* carry?’ which led to the approach taken in Chapter 2.

The anonymous reviewers had numerous helpful comments, and their observations led to an improved organization of the book. Other students and colleagues offered helpful comments on drafts including Harold Mouchère, Bryan Amador, Patrick Philippy, Wei Zhong, and Nickvash Kani. Bryan in particular was instrumental in helping prioritize topics and improve the organization of the early chapters.

I am deeply grateful to Aikiko Aizawa and Yiqun Liu for providing the opportunity to write this book, and particularly to Yiqun for his tremendous patience as I struggled to finish it. Thanks also to the good people at Now Publishers, including Alet Heezemans, Mike Casey, Mark de Jongh, and Anahita Gupta, who were also helpful and patient despite repeated delays.

Behrooz and Anurag: thank you both for your many contributions to this book; the content is much more current, better illustrated, and better grounded mathematically as a result. Thanks also for hanging in there as what was supposed to be a 1 year project exceeded 3 years.

Most of all, I need to thank my wife and partner Katey, without whose reminders and support neither the time nor courage to finish this book would have ever been found. Thanks also to my father whose influence motivated me to write a monograph in the first place, and my mother and daughters Alix and Evalyn for their love and patience as I worked...a lot...on this book.

**From Behrooz.** I am grateful to Richard and Anurag for providing this wonderful opportunity and for their collaboration. I extend my thanks to my Ph.D. advisors, Richard Zanibbi and Douglas W. Oard, whose support and guidance have been instrumental in shaping my career. Their mentorship enabled me to contribute to this book. Lastly, I would like to thank my students at the Artificial Intelligence and Information Retrieval (AIIR) Lab at the University of Southern Maine for their valuable feedback.

**From Anurag.** The support and encouragement of many wonderful individuals has been instrumental in this journey. My deepest gratitude is to God for giving me an opportunity to learn mathematics and to my parents for instilling a love of knowledge in me. Nothing would have been the same had it not been for their infinite love and support in everything I did.

I would like to extend special thanks to Richard (the first author) who introduced me to the world of MIR. His support has been a constant source of strength. He offered invaluable advice, and was a constant source of inspiration throughout the writing process.

To Behrooz (the second author) and all the students who worked with us over the years on related projects, I am deeply grateful for your time, honesty, and thoughtful suggestions. You helped me see this story from perspectives I hadn’t considered.

## Preface

This book provides an introduction to the foundations and current developments in *mathematical information retrieval* research, or *math IR*. In this area we focus on systems designed to assist with finding, collecting, and using mathematical information.

With the advent of Large Language Models (LLMs), mathematical question answering is of particularly keen interest at the moment. Systems that combine LLMs with logic-based systems have been making news by solving problems from the International Mathematical Olympiad, for example.

The authors have spent more than a decade working on systems and interfaces for math-aware search engines in web pages, PDF documents, and even videos. We have more recently worked with interactive *conversational* systems for math IR, and looked into applications of LLMs. In this book we try to summarize what we have learned about systems for searching existing sources, and briefly introduce emerging math question answering systems that automatically generate responses based on usage patterns for text *and* formulas.

Our intended audience includes students, instructors, and researchers of information science, computer science, and mathematics.[2] Because the goal of this series is to introduce a topic from its fundamentals and then build up to the state-of-the-art, we needed to prioritize making the presentation as clearly and concretely as we could manage. This means that we also had to make difficult decisions about what material to include. We have focused on covering what we understand to be core topics and concerns, rather than provide an exhaustive survey of techniques. For those interested in learning more than we could cover here, we refer you to other math IR surveys that are available (Zanibbi and Blostein, 2012; Guidi and Sacerdoti Coen, 2016; Dadure et al., 2024).

Our approach in this book is searcher-centered, *i.e.,* focused on models and systems used directly by people. We acknowledge that there are *vast* bodies of literature concerned with searching and discovering mathematical information with little or no human interaction. Important examples include automated theorem proving, one of the oldest and most influential corners of artificial intelligence research, and work with mathematical knowledge databases in the Mathematical Knowledge Management community (*e.g.,* at the CICM[3] conferences), from which much of the early influential work in math IR also originates from.

In Appendix B we present related work from the theorem proving space, but this is only a brief overview, and just the tip of the iceberg.

Structured representations for formulas and computations precede the electronic computer. The tree-based representations for formula structure presented in Chapter 2 were designed to be simple and capture key structural properties, *i.e.,* writing lines of symbols for formula appearance, and operation hierarchies for mathematical expressions represented by formulas. However, we make no assertion of their novelty; many analagous representations have been used in papers and systems. We’ve found that Symbol Layout Trees (SLTs) and Operator Trees (OPTs) generalize the graph types used for recognition and retrieval of formulas well.

**Figure P.1.** Visual summary of this book’s contents (Original visual diagram preserved in `01_ORIGINAL_arxiv-2408.11646.pdf`.)

We’ll close here with a brief summary of the contents of this book. The chapters of the book are summarized visually in Figure P.1, and in more detail below.

Chapter 1

introduces math IR, and presents a framework that unifies information seeking activities performed by people *and* systems in (1) the real world, with (2) ‘traditional’ retrieval systems, and (3) question answering systems. The framework is organized around information needs, sources, and tasks, with an informal ‘source jar’ model for human information seeking, and a structured task graph for systems. The systems-oriented model is used to organize material in Chs. 2-6.

Chapter 2

considers the types of mathematical information present (and missing) in sources, and provides an overview of formula representations. The larger focus is annotating sources with additional information (*e.g.,* formula representations) and representing text and formulas in indexes for ‘sparse’ (*i.e.,* discrete pattern-based lookup) and ‘dense’ (*i.e.,* continuous vector space-based lookup) retrieval.

Chapter 3

presents the math IR tasks addressed in Chs. 4-6, along with procedures for creating *test collections* for evaluation, and evaluation metrics used in benchmarks. These are presented together to emphasize similarities and differences between retrieval and question answering tasks.

Chapters 4-6

present past and current systems for formula search, text + formula search (‘math-aware’ search), and question answering. These systems depend upon indexing and evaluation techniques covered in Chs. 2 and 3. Each chapter begins with a summary of test collections for evaluation, followed by a presentation and comparison of methods.

Chapter 7

provides a closing summary, a discussion of what math IR *cannot* provide, and directions for future work organized around the information task framework from Ch. 1.

Richard Zanibbi, Rochester, NY, USA
 Behrooz Mansouri, Portland, ME, USA
 Anurag Agarwal, Rochester, NY, USA
 December 2024

## Chapter 1: Sources and Information Tasks

We often pause to search when something that we read, watch, or hear prompts questions that we want answers to. We then go about finding answers using additional sources of information: some already exist, some are created in response to requests (*e.g.,* emails or search results), and some are created to record and organize what we find.

In this way, information sources are the backbone of our information ecosystems. The sources available to us place a hard limit upon which questions we can answer. In addition to the information content in a source, its terminology, notation, writing style, and other factors determine the amount of information one can recover from a source, and how accurately and completely. This is a key reason why math instructors that communicate well are so highly regarded: they help us more easily understand topics by *how* they speak, write, and present exercises. Through course materials, lectures, and conversations, these instructors provide multiple sources tailored to their students’ level of understanding and communication style.

Outside the classroom, we still often find ourselves in need of mathematical information. It might be as simple as finding a formula to convert temperatures in Fahrenheit to Celsius, or the formula associated with a name (*e.g.,* inverse document frequency). Or the goal may be more complex, such as understanding a proof of the *sensitivity conjecture*.

As we look for answers, we will in some way annotate and organize the sources we find in order to identify and apply pertinent information, *e.g.,* to find other sources, choose different search terms, execute suggested exercises, and make notes about partial answers to our questions. The effort needed for these tasks depends largely on the content and presentation in the sources that we access.

To save time, we often create additional sources of our own (*e.g.,* bookmarking a web page, placing notes in a file, or highlighting a PDF document).

In this book, when we speak about **sources**, we are usually referring to individual documents, recordings (*e.g.,* videos) or other artifacts that contain information. Libraries and other people are of course also information sources, in the sense that they can provide information, but here we use ‘sources’ to refer to records of specific information.

To help organize our study of mathematical information retrieval, in this chapter we introduce a framework for information tasks based on sources.

The framework is built upon two main ideas:

1. Search begins, progresses, and ends with sources.
2. Tasks other than search are often needed to find information.

The key components of the framework are:

- **information needs** that individuals have,
- **sources of information** that we search, consult, and create,
- information **tasks** performed to address information needs, and
- their roles in **search algorithms and user-interfaces**.

In the next section, we consider how these components interact when we have a mathematical question that we wish to answer.

### 1.1 When and where do we search?

Some short answers to this question are (1) when we have a question, and (2) wherever is easiest. While not very satisfying, these answers are basically correct. Search is generally performed as part of some larger information task, and not for its own sake.[4] This motivates finding quick paths to answers.

However, technical subjects such as mathematics can be complex. Finding and understanding information on math may require multiple activities, such as web search, reading sources (*e.g.,* Wikipedia pages and textbooks), taking notes, talking to instructors or colleagues, and doing exercises. As a result, when retrieving technical material on math and other specialized topics (*e.g.,* law, chemistry, music history), it is helpful to understand how search interacts with other information tasks.

To illustrate, consider the more general problem of *sensemaking*, which learning about detailed mathematical topics is closely related to.[5] In sensemaking, we construct a conceptual understanding of a topic with many sources, usually along with communicating this understanding. Common examples include writing a school term paper on an unfamiliar topic (*e.g.,* applications of category theory), or summarizing a complex historical event from multiple news reports.

Sensemaking tasks are challenging because information must be found in multiple sources, but also because this information must be analyzed, compared, and integrated. These thinking activities often require most of the effort for sensemaking. To manage these thinking tasks, we record plans, notes, and outlines to organize our work. These working documents may be checked repeatedly as we work, and as we write our final summary. They are themselves important information sources that provide the scaffolding needed to focus and ultimately complete work on a sensemaking task.

To further illustrate information tasks that complement search, imagine taking handwritten notes on eigenvectors as described in a linear algebra textbook. The notes allow us to annotate this source with our own observations, and record them for reference at a later time. The analysis and insights in the notes come from applying information that we know and find. These notes communicate a new information source to a specialized audience: ourselves.

For our notes to be useful, we organize them. Perhaps this is a purple sticky note that we attach to a monitor to check later in the evening. Or, perhaps we use a paper notebook with separate sections for different subjects, along with other organizational devices (*e.g.,* sticky notes acting as bookmarks). We might instead be using a tablet computer, which also provides handwriting recognition to convert the notes to computer-searchable data (*e.g.,* using `Ctrl-f`).

The information tasks above are distinct from a basic search task where we submit a query, post a question, or send an email to obtain new information sources.

However, it turns out that search engines implement variations of the same information tasks described above: they need to *index*, *communicate*, *annotate*, and *apply* information in sources to be effective. For example, we organize sources when we arrange sticky notes by topic and color on a wall, or construct an *inverted index* mapping words or formulas to their document locations: these are both forms of *indexing*. As another example, search engines produce Search Engine Result Pages (SERPs) summarizing documents matching a query, and question answering systems or AI ‘bots’ produce answers. These retrieval system outputs and our notes are *communications* creating new information sources.

Making notes on a passage requires us to *apply* information to create an *annotation*: additional information associated with the passage. In turn, if those notes were handwritten on a tablet computer, a system converting these to text and LaTeX for math applies information captured in an algorithm, annotating the notes themselves. We end up with a hierarchy of annotations: the notes annotate a passage, while a recognition algorithm annotates the notes.

In our framework we will distinguish different source types, based largely on what information tasks they are primarily used for. More specifically, we distinguish:

1. available sources on a topic including search queries and results,
2. information added to sources (*annotation*), and
3. structures and organizations created for search (*indexing*)

Getting back to our motivating question, when we have identified a mathematical *information need*, we generally start with questions, and hope to end with one or more information sources that we feel address or ideally answer those questions (*i.e.,* *relevant* sources for the information need). Where we search is motivated by the types of sources we expect to find from places online and/or the physical world (*e.g.,* conversations and post-its). Unless we are casually browsing resources on a topic, the places and order in which these sources are found will generally reflect attempts to reduce our time and effort.[6] Relevant sources are often of different types: perhaps a passage in a web page along with a SERP page, an answer from an online AI system, an email from a friend, and a green sticky note on your monitor.

From this perspective, math-aware search engines and question answering systems are important tools, but only one among many resources for finding math information, and only a small part of what happens when we search for mathematical information.

### 1.2 Information task framework

While we focus in this book on information retrieval using computers, we wish to address sources in their broadest sense here. Not all sources are text documents, and not all sources are recorded in documents. Consider an informal conversation about Bayesian decision theory in the hallway, or observing that there are no clouds in the sky: often, your only record of important information is your own memory.

In addition to textbooks, technical papers, and web pages, in recent years the types of resources used to locate mathematical information has grown to include substantial amounts of video (Davila et al., 2021) and audio, *e.g.,* for course lectures, tutorials, and technical talks. Community Question Answering sites, and direct question answering is provided by resources such as Math Stack Exchange,[7] Wolfram Alpha, and large language models such as the Generative Pre-trained Transformer (GPT).

It is worth noting that when we have found or produced information we want to share or reuse, we usually produce a source of information ourselves. For example, when we have an answer to a math homework question, we create a physical or digital document, so that this can be checked by ourselves and graded by our instructor. If we found a helpful video while doing the homework, we might share it in a text message, which is itself a form of ‘micro-source.’

**Differences in Information Sources..** Especially when we include information obtained directly from our environment along with modern computing and communication devices, information sources may come in many forms. Sources vary in the dimensions listed below, among others.

- immediacy, *e.g.,* having a conversation vs. reading a transcription
- authorship, *e.g.,* human, machine generated, environment
- interactivity, *e.g.,* a human/chatbot conversation vs. a document
- audience, *e.g.,* grade school students vs. math professors
- modality, *e.g.,* text, video, audio, or a web page combining these
- purpose, *e.g.,* textbook, search results, or a search index
- structure, *e.g.,* free text in a sticky note, vs. a book with chapters
- length
- formality, *e.g.,* proof vs. text message
- style, *e.g.,* how concepts and examples are communicated
- correctness, *e.g.,* correct vs. incorrect definition or proof
- completeness, *e.g.,* partial vs. full search index
- type of information, *e.g.,* technical, notes, communications

For the *immediacy* of a source, we are referring to whether the source comes directly from observing a person’s environment (*e.g.,* through conversation, experimentation, travel, etc.) or is recorded, as in a document or audiovisual recording. Particularly with the advent of large language models, authorship and correctness are important concerns. In many cases LLMs and other sources may appear credible but are incorrect. Knowing how a source is created can help us determine how trusting we should be of it when we are uncertain about validity (*e.g.,* from the perceived expertise of an author or system).

The intended audience and style of a source are also critical concerns. They determine the prerequisite knowledge needed to decide whether a source is relevant and to interpret and use information in the source.

**Information task types..**

The primary task types we will use for people and systems come from common descriptions of sensemaking and simpler information tasks: retrieving, analyzing, and synthesizing. For this framework, these **tasks are considered at the source level**. For example, *analyzing* a source refers to analysis that produces additional recorded information for a source (*e.g.,* in a note) rather than reading and interpreting a source without producing an observable artifact.

**Figure 2.** Information Task Taxonomy (Original visual diagram preserved in `01_ORIGINAL_arxiv-2408.11646.pdf`.)

We subdivide each of these into two subtasks based on how sources are created and used, producing six tasks in total, as shown in Figure 2. The *apply* task is critical, and used for all other tasks (*e.g.,* creating queries, consulting or creating information sources, or generating annotations and/or indexes). It is distinct because people often apply information without producing observable sources. For example, recognizing what a variable represents does not involve creating an annotation, index, or source outside of our own minds. The *apply* task also identifies an important commonality between thought and computation (*e.g.,* algorithms): both apply information but using differing levels of formality, flexibility, and automation.

Not all information needs require queries. If we have a helpful document describing the inverse document frequency on our laptop, we may simply consult it to review previously highlighted passages. This locating of items in an available source or across available sources through references and links is known as *navigation*, which is distinct from submitting a *query* to a system or person to find new sources. As another example of using navigation to satisfy an information need, in some case we me may simply use the contents of available sources directly (*e.g.,* copying-and-pasting into an online form).

**Figure 3.** Excerpt from the index to “Introduction to Information Retrieval” by Manning, Raghavan, and Schütze. (Original visual diagram preserved in `01_ORIGINAL_arxiv-2408.11646.pdf`.)

The process of analyzing a source and recording a map for use in retrieval is known as *indexing*. Consider Figure 3, where a book index provides a map for the book, so that a reader can quickly *navigate* to parts of the book discussing ‘Terms,’ for example. Contrast this *subject index* with the index used in a traditional term-based search engine, which provide a much simpler map known as a *concordance* recording where specific terms appear in documents (Duncan, 2021). While these different indices are both used for retrieval, they differ in their scales (one document vs. a collection) and intended audiences (human reader vs. search algorithm). Other forms of indexing are less formal, such as collecting and organizing notes on different sticky notes for easier use.

As discussed earlier, we distinguish tasks for analyzing sources in terms of organizing them for use and retrieval (*indexing*), and adding information to sources (*annotation)*. Annotations are often used in indexing sources, such as adding formula locations for PDF documents.

**Figure 4.** Information Task Framework: The Source Jar. The jar contains source ‘marbles.’ As we work we add, create, annotate and organize the sources in the jar, and record completed information tasks on the jar labels. (Original visual diagram preserved in `01_ORIGINAL_arxiv-2408.11646.pdf`.)

**Source Jar Framework..** To put sources and the tasks used to create them in a more intuitive relationship, Figure 4 visualizes our task framework as a jar of sources with a lid. The jar contains immediately available sources as marbles in the jar. Each marble has an identifying color and shape. The source marbles contain information of different types, and may refer to other sources inside and outside of the jar. Sources that are directly available are either with us, or inside the jar.

The jar lid is labeled with the background of the searcher, and the need that information is being retrieved, analyzed, and synthesized for. Stickers on the outside of the jar record information tasks that we perform to address this need. When we find or create a new information source, we add a marble to the jar.

If a new source *annotates* another source, we place it in a container with the source it describes inside the jar (*e.g.,* using a small plastic box). *indexing* produces a marble containing a description of which sources it organizes, and how. We take source marbles and containers out of the jar to use them, and return them to the jar when they are no longer useful. It is also possible to lose sources when the jar is accidentally left open and ‘spilled.’[8] When we stop working to find and create sources for our information need, we select any sources we might wish to use, and then close the lid.

We can imagine having a shelf of these jars for different information needs. For a new information need we create a jar, adding any potentially useful initial sources to the jar (possibly from other jars). To reuse or get additional information for a need we worked on previously, we open a jar from our shelf.[9] Just as in the real world, not replacing sources in a jar runs the risk that we lose track of it, and have to pick up an old jar and work to *refind* that source, or find a replacement for the information in the lost source.

This informal jar model is intended to roughly capture how people experience working with information in a simple way. It captures observable sources and observable task actions. We tend to move from source to source, performing tasks of specific types with a goal in mind. We are often unaware of why we performed tasks in a particular order, and so this is not represented explicitly, other than as marbles moving in and out of the jar and notes for which information tasks were executed being written on the outside of the jar.

### 1.3 Information needs and information task strategies

When searching for mathematical information, what we need to find will vary from finding definitions for terminology, math symbols, formulas, operational knowledge such as proof techniques, applications of mathematics (*e.g.,* information retrieval models), resources for instructors, and detailed information on mathematical spaces, theorems, etc.

### Example 0.1: Differing Information Needs

**Query:** What does a squared plus b squared equals c squared represent and how is it useful?

Students

might use this query to learn the Pythagoras theorem, and perhaps find an example demonstrating the theorem, and a possible proof.

Educators

may have similar interests to students, but may seek additional resources on how to teach this result.

Researchers

can have very different interests than the other audiences. They may be interested in one of more of the following:

- For a mathematician: Is this true in a general metric space and/or a Hilbert space?
- For a physicist: How is it linked to the probability assignments in quantum mechanics?
- For an IR expert: How is it related to probability assignments in a Hilbert space used in describing interaction for information retrieval?

Example 0.1 illustrates information needs that different audiences may be seeking to address using the same query, along with a list of sources that might be used to address their needs. These needs vary from finding definitions to exploring sophisticated relationships between the generalization of the theorem in different mathematical structures (Hilbert spaces) and applications in other fields (quantum mechanics).

As a result, the types of sources needed by each audience differ dramatically, but the initial (admittedly vague) query is identical: the *query intent* differs for these audiences. For math information needs, we have found it important to consider information needs both in terms of the desired information, as well as who Some places where relevant information might be found for these information needs include web-pages (MSE, Brilliant.org etc.), YouTube videos, online lecture slides, text documents and digital books (*e.g.,* OpenStax, LibreTexts), articles, and online notes (*e.g.,* MIT OpenCourseWare).

For a broader sense of the types of mathematical information needs users have online, Table 0.1 illustrates information needs for math organized by Broder’s taxonomy of needs/intents behind web search queries (Broder, 2002). While some question the usefulness of the transactional class in Broder’s model, for math, the transactional class is a useful distinction. For example, a user may be looking to *refind* a web page they used to enter formulas in LaTeX (i.e., a navigational intent). Or, they may instead be looking to find such a web page for the first time, thereby looking to interact/transact with as-yet unknown websites (i.e., a transactional intent).

| Category | Description & Representative Examples |
| --- | --- |
| Navigational | **Find a specific source (‘known item’ retrieval):**  Web page (*e.g.,* for formula entry) Document (*e.g.,* Book, Technical Paper) YouTube or Khan Academy Video Podcast |
| Transactional | **Find online resources for use/interaction:**  Formula entry Evaluating and plotting a formula Simplification of a formula Interactive theorem proving |
| Informational | **Find information for a topic or question** (*Sub-categories:* computation, concepts, and proofs):  How to compute an expression (*e.g.,* integral) Symbol and operation definitions (*e.g.,* zeta, the 2 by 1 column matrix n k) Concept name(s) associated with a formula When is a function not differentiable? Who was Gauss? Proof drafts for P = NP |

Within the *informational* needs class, a distinct subclass of *computational* information needs exist. These include needs to evaluate or simplify a formula, or to produce a proof for a statement using logical operations.

It was useful to distinguish questions that were seeking *concepts,* *proofs,* and *computation* for the ARQMath shared tasks (Mansouri et al., 2022) that we discuss in Chapter (c-eval).

In our work we have found it useful to consider math information needs in two dimensions, based on the type of information need as shown in Table 0.1, and the user’s mathematical background. More formally, we have a space/set of mathematical information needs N defined by a Cartesian product of possible information needs (T)ypes and user/audience (B)ackgrounds (N is a member of T times B). How these types and backgrounds interact is illustrated in Example 0.1.

**Information task strategies..** For a given information need, it helps to think about *strategies* that might be used to satisfy it. We can sketch these in strategy ‘jar’ diagrams as seen in the panel labeled Strategy 1. The diagrams identify an information need, initial queries, expected tasks, readily available sources, and a list of where other relevant sources might be found. We can imagine beginning a new search by writing the information need on the lid, putting already available source ‘marbles’ in the jar, and then writing planned tasks on the jar labels. For readability, we use informal descriptions for the three main task types along with initial queries.

### Strategy 1: (Student) Completing the Square

Retrieve:

**Query:** how to complete the square
 *OR* a x squared plus b x plus c equals open paren star close paren squared plus constant?

Search using the text query or possibly the symbolic query; open paren star close paren is a wildcard for any subexpression. Identify where the general method can be found, and examine the proof of the result.

Analyze:

Mark-up/bookmark sources to identify useful information. Use a notebook to summarize key details found in sources. Save examples for different cases, *e.g.,* a comma b is greater than 0 and c is less than or equal to 0.

Synthesize:

Solve an integration problem on paper, such as the integral of the fraction with numerator 1 and denominator x squared plus 4 x plus 3 d x.

Initial Sources:

Textbook

Possible Sources:

ChatGPT, YouTube, Prof. X?

Let us first consider search strategies that might be used by undergraduate students, for learning how to complete a square, and to change the base of a logarithm (Strategy 1 and Strategy 2).

In both examples, two queries that might be used are given, and the *Synthesis* tasks clarify the specific information need: the source they want to produce. In the first example, this involves completing an exercise on paper, and in the second example, obtaining a value from a calculator. Note that for the queries containing formulas, students might find it difficult or be unable to express the formulas in queries using a standard text query box, particularly if they are unfamiliar with LaTeX.

### Strategy 2: (Student) Log Base Change

Retrieve:

**Query:** log base change *OR* how to convert the log base b of x to the log base c of x?

The student may use the text or symbolic query. Find sources giving the conversion rule with general bases.

Analyze:

Markup sources and note down where relevant sources are located in a list (*e.g.,* in a text file). Save some special cases like converting the log base 10 of x to l n x.

Synthesize:

They use this to compute the log base 4 of 13 on a calculator as the log button on most calculators only represents the log base 10 of open paren times close paren.

Initial Sources:

Web page on log conversion (hard to read)

Possible Sources:

Somewhere online?

### Strategy 3: (Researcher) Sensitivity Conjecture

Retrieve:

**Query:** What is **Sensitivity Conjecture**? Has it been proven?

Find papers/books defining the conjecture and providing proofs.

Analyze:

Since the conjecture is very technical, retrieved material is annotated with sources where terminology in the conjecture can be comprehended. An index (graph) is made capturing the chronological account of progress on the proof.

Synthesize:

Results and the methods for proving this conjecture are used for similar problems, and new articles/material are created to disseminate the findings.

Initial Sources:

Email from colleague suggesting this might be relevant for my work.

Possible Sources:

online encyclopedias (Wikipedia, Wolfram MathWorld), online Q&A sites (MathOverflow.net, AoPS, sciencedirect.com), YouTube videos, online lecture notes, text documents (*e.g.,* digital books, research articles), online science & math magazines (Quanta Magazine), online math databases (Cornell’s mathematics library, zbMATH Open, AMS: Math Reviews)

Now let’s consider more advanced information needs for researchers. The researchers may be interested in following progress on an old conjecture (*e.g.,* Riemann Hypothesis). Or, they may be interested in learning about a new possible proof of the problem, or perhaps they were unfamiliar with the problem but are curious to know more about it. Strategy 3 seeks information and a proof for a problem that was posed in 1994. It became a major unresolved question in mathematical computer science until 2019, when Hao Huang solved it. Notice that our researcher is aware of *many* places where relevant sources for their information need may be found in comparison with the undergraduate examples.

As another example, imagine that another researcher encounters a technical statement for the sensitivity conjecture, but which does not name it. They want to know the status of the statement, and if there are associated results they can use in their own work. Here the searcher only wants to learn the conjecture’s name, properties, and proofs for later reference. The strategy from Strategy 3 needs to be altered, as reflected in Strategy 4. In this second case, the researcher has a document summarizing the key findings and where sources may be found.

### Strategy 4: (Researcher) Unknown Conjecture

Retrieve:

**Query:** Any set H of 2 raised to the n minus 1 power plus 1 vertices of the n minuscube contains a vertex with at least the square root of n neighbors in H.

The search is done using a textual query with LaTeX for the formulas. Related papers/books are collected and consulted for theorem definitions and proofs.

Analyze:

Retrieved sources are annotated with links to other sources where terminology used can be comprehended. Highlight the name of the statement when it is found.

Synthesize:

Create document summarizing the theorem name and key details, with cites/links to key sources found. Include link to a file directory on a laptop where additional notes in text and LaTeX files can be found, if any.

Initial Sources

: Research paper with technical statement of interest

Possible Sources:

online math databases (Cornell’s mathematics library, zbMATH Open, AMS: Math Reviews), …

A related challenge is that the interpretation of most mathematical expressions is *context-dependent*, i.e., the same formula may refer to different concepts in different contexts. For example a student looking to understand the formula pi times open paren m plus n close paren using search will likely end up with multiple interpretations, which might represent:

- the distributive law: pi times open paren m plus n close paren equals pi m plus pi n, or
- the value of the *prime-counting function* that counts the number of primes less than or equal to m plus n.

This property of a single object signifying multiple entities is known as *polysemy*, such as the word ‘apple’ being used to represent both a food and a company, and often poses challenges for both information retrieval and natural language processing.

**User studies and use cases..** There are a small number of papers examining math retrieval online. We know of just two studies looking at user behaviors in text-based search engines for math. The first was for the DLMF system (Miller, 2013), which supported text and formula search in a standard text box using queries in a LaTeX-based formula syntax. Few users at the time visited the site intending to search using formulas, most likely because of its novelty, and because this capability wasn’t prominently featured on the site. What math queries were used were often short, or even single symbols. There also tended to be fewer click-throughs to pages from search results, and more query reformulation for formula queries; whether users were browsing formula search results for interest, had challenges satisfying information needs, or some combination of these is unclear.

The second log study was for a standard text-based search engine (Mansouri et al., 2019). Query logs from a Persian general-purpose search engine were used. Compared to the general case, search sessions for math topics were typically longer with more query refinements (*i.e.,* changing queries to try and improve results) and were less successful. In contrast to the DLMF study, queries were also longer and more varied more than queries overall. This was partly because many math queries appeared to be questions copy-and-pasted from exercises or homework assignments.

In another interesting study, posts to threads in an online math Community Question Answering (CQA) site were studied (MathOverflow[10]). The authors identified patterns in the collaborative actions they exhibit (*e.g.,* providing information, clarifying a question, revising an answer) and their impact on the final solution quality (Tausczik et al., 2014).

Earlier work considered use cases for math-aware search in a study of mathematics graduate students and faculty (Zhao et al., 2008). Surprisingly the participants did not find formula search was useful overall, perhaps because they generally knew the names of entities they wanted to search on. The study also points out that the type of a source is an important relevance factor (*e.g.,* exercises vs. code). Another analysis of expert use cases is also available (Kohlhase and Kohlhase, 2007), in which formula search was studied using the MathWebSearch tool.

### 1.4 Retrieval systems

Figure 5 provides an overview of retrieval system interactions with people, and the specific sub-tasks from the ‘jar’ framework that they perform. Unlike the freely interacting tasks of the ‘jar’ model, retrieval systems generally perform information tasks in a fixed order, shown by arrows in Figure 5.

The figure has two main information flows for the collection of sources that a retrieval system uses.

1. **Index construction (offline).** Information passes from the sources at top and flows to the bottom-right, as sources are annotated with additional information, and then used to compile a searchable index of patterns. The collection index is precomputed before the system is used for retrieval.
2. **Retrieval (online).** Submitted queries are annotated and then matched against patterns in the index, returning one or more matching sources. The collection is generally consulted for passages, bibliographic data, and other contents when generating the result returned to the user.

Figure 4 other than Apply are shown.">

**Figure 5.** Information Tasks in Retrieval Systems (Backend). Arrows show the flow of information. All tasks in Figure 4 other than *Apply* are shown. (Original visual diagram preserved in `01_ORIGINAL_arxiv-2408.11646.pdf`.)

**Consulting sources..** Search engines that match queries to contents in sources are a type of filter. A standard search result is useful precisely because it contains sources with patterns of information shared with the query, omitting all other sources.

The implementation of *consult* tasks that access sources is important for both index construction and retrieval, and is another way that sources are filtered in a retrieval system. Source contents shown in search results directly impact our impression of which returned sources are promising. Source contents used for index construction define the available patterns for matching queries to sources.

For example, omitting high frequency terms from queries and sources that do not signify a topic (*i.e.,* skipping *stop words* such as ‘the’) can greatly reduce index sizes and increase retrieval speed, but at the risk of performing poorly on queries using these terms; a classic example is the phrase ‘to be or not to be’ from Shakespeare’s play Hamlet, which is instantly recognizable but composed entirely of stop words.

For math-aware search, a similar decision would be omitting tokens and strings representing formulas (*e.g.,* in LaTeX source files). Limitations on what can be consulted includes formulas in PDF documents, which are usually not represented explicitly (Shah et al., 2021). This and other missing information can be addressed by annotating sources.

**Annotation and indexing..** In addition to selecting source contents in the *consult* step, we will also *annotate* sources with additional information. This extra information can be used to add patterns for matching sources in the index, or to add information to retrieval results.

For example, some neural net-based techniques such as SPLADE automatically add words that do not appear in a source to the inverted index (Formal et al., 2021).[11] These additional terms are synonyms and other words appearing in similar contexts within a training collection. For math, a simple example is adding additional representations for formulas in sources, such as generating Content MathML for operator trees corresponding to formulas represented in LaTeX or Presentation MathML, allowing formulas to be searched using both formula appearance and operation structure.

From the information obtained through *consulting* and *annotating* documents, an index of patterns for matching queries is produced. This can take different forms, but is generally one or a combination of:

1. *inverted indexes* that map patterns to sources and source locations (*e.g.,* tokens or paths in graphs for math formulas), and
2. *embedding spaces* mapping patterns to points in a vector space, where entities with more similar contexts across a collection are closer (*e.g.,* words, sentences, and formulas).

Embedding vectors have their own dictionary mapping vectors to specific sources or source locations (*e.g.,* when search is done on text *passages* or individual math formulas). This allows sources matched in vectors to be consulted when communicating results to users.

**Retrieval: Querying sources and communicating system results..** We query a collection using the collection index and an annotated query containing additional terms and/or an embedding vector. Search using inverted indexes is referred to as *sparse* retrieval, while search using embedding spaces is referred to as *dense retrieval*, based on the underlying vector representations for each. In particular, term vectors representing the presence of words or formula structures in a document are mostly zeros. In general, sparse retrieval models such as BM25 that use tokens or other source contents directly for lookup are faster (Robertson and Zaragoza, 2009), but dense retrieval models such as ColBERT (Khattab and Zaharia, 2020) are more effective (Wang et al., 2023; Giacalone et al., 2024). Some retrieval models use dense models to improve sparse models *e.g.,* SPLADE, mentioned earlier.

The improved effectiveness of dense retrieval models is partly from additional context used in defining patterns, *e.g.,* using the words referring to and surrounding a formula to represent a formula in a pattern vs. the formula alone. The use of a vector space also provides more holistic and flexible pattern matching, *e.g.,* finding source vectors with the most similar angles to a query vector, rather than matching query formula tokens individually to vocabulary entries in an inverted index. These help bridge the *vocabulary problem* discussed in the next subsection.

How the final result of a query is *communicated* (generated) can vary substantially, and often makes use of query and source annotations. In a traditional search engine, specific sources are matched in the index for the *query* task, with the index comprised of some combination of inverted indexes and embedding spaces. Source contents are then used to generate a result in the *communicate* task, using sources and source locations matched in the index.

However, for a generative question answering or retrieval system, the result of the *query* task may be a single vector capturing the similarity of patterns in the query to patterns within sources of a very large collection produced using a neural network. This vector is then used in the *communicate* task as a starting point for generating the response, for example using a second recurrent neural network trained on the collection, possibly along with additional information from the original collection of sources (*e.g.,* with references to specific sources). Some are used to generate a list of ranked sources directly (Zeng et al., 2024), ultimately producing an *extractive* search result summary based on source contents.

Other recent systems such as Google’s AI search assistant produce *abstractive* summaries of retrieved sources, which summarize matching sources but without limiting the summary to contents found in the matched sources or their annotations.

**System design..** System designers and IR researchers are interested in the efficiency and effectiveness of a retrieval system. As seen in Figure 5, these are observed in live systems through query and user interaction logs. For experiments, system results are computed using simulated user interactions for a fixed set of queries, and relevance scores for sources, along with a description of the information needs associated with each query. Designers and researchers also make use of additional tools for evaluation, some of which we discuss in Chapter c-eval.

### 1.5 User interfaces and system interactions

User interfaces play a very important role in mathematical information retrieval. In addition to executing queries and returning results, how queries are entered, how results are returned, and how other information tasks in Figure 4 are supported can help speed up or even limit a person’s efforts to find and use information.

We next present a user-centered view of retrieval systems in math information tasks. We then share some key challenges for retrieval system interaction, along with interface designs aiming to address them.

**Interfaces-in-the-task-loop..**

Figure 6 illustrates a student working to change the base of a logarithm (*i.e.,* Strategy 2) using multiple retrieval systems. At bottom-left of Figure 6 is a jar holding sources the student had on hand when they started searching, new sources they find or create, along with other linked sources, *e.g.,* by web link, citation, or mention. In addition to these sources, their queries, results from queries, and handwritten notes (*e.g.,* from converting bases by hand) are also found in the jar. Of these available sources, the ones currently being used are at bottom-right of Figure 6.

Figure 5). Sources currently used to address the information need are shown in a separate container at bottom right.">

**Figure 6.** Interacting with Multiple Retrieval Systems (Frontend). Each dotted arrow represents a retrieval system backend (see Figure 5). Sources currently used to address the information need are shown in a separate container at bottom right. (Original visual diagram preserved in `01_ORIGINAL_arxiv-2408.11646.pdf`.)

Some selected sources being worked with partially or fully answer the student’s needs, but others do not, such as sources later deemed not relevant.

Other selected sources might exercise knowledge such as shown for the *Apply* task in Figure 6, or come from other tasks such as annotating and indexing sources of interest. Some selected sources may be added even after finding answers, perhaps because they provide a different perspective, or have a presentation that is easier to understand.

For more complex tasks, we often see the focus of our selected sources drift. In the *berry picking* model of retrieval (Bates, 1989), people see their queries and information needs change as they search and learn. Particularly for unfamiliar topics, our needs and queries may change dramatically as our understanding does (Belkin, 1980). For example, this is likely to happen when a person explores unfamiliar concepts associated with unfamiliar notation. In our jar model, information need changes involve changing the jar lid label, perhaps using an orange sticky note placed over the original description.[12]

What we have in Figure 6 is a person generating, selecting. and using sources for needs that may change as they work. Retrieval systems are a part of this process, but not the focus.

**Interaction challenges..** All systems embody design decisions and biases. Naturally, no one retrieval system will be ideal for all queries or subjects. However, users often have challenges in search that are more cognitive than system-related. These are important considerations in creating usable systems, particularly for search interfaces (Hearst, 2009; White, 2016; Holmes et al., 2019).

Norman identifies two ‘gulfs’ that limit human task performance (Norman, 1988). Broadly speaking, for retrieval systems the two main categories of interaction challenges are with expressing queries (a *gulf of execution*) and interpreting search results (a *gulf of evaluation*).

In both cases, for unfamiliar topics, the user may be unable to formulate an effective query or interpret results reliably precisely because of what they don’t know, or because their understanding is incorrect (*i.e.,* their *Anomalous State of Knowledge* (Belkin, 1980)).

A common cause of a gulf of execution in query formulation is the *vocabulary problem*, where the terms/patterns a person uses for search differ from those used to index sources.

For example, in one study undergraduate students were challenged while trying to define the binomial coefficient ‘the 2 by 1 column matrix n k’ (Wangari et al., 2014). Because of this notation-based vocabulary problem, the students’ were unable to find a definition using standard text search. When allowed to enter the expression by hand with automatic translation to LaTeX, they found definitions using the same text search engines.

People sometimes also encounter a *gulf of evaluation* when trying to identify relevant information in search results. Aside from missing relevant items in results due to the vocabulary problem, an important factor here is how retrieval results are presented to a user. For example, (Reichenbach et al., 2014) report statistically significant differences in the ability of participants to identify relevant sources in SERPs when excerpts present formulas as raw LaTeX vs. rendered formulas. Additional gulfs occur when selected excerpts are not relevant for a need, or a person lacks the math background to understand a result.[13]

Learning new terminology and notation while searching allows a user to extend their patterns used to express queries and identify relevant results, bridging these gulfs of execution and evaluation. Some of these new patterns might be recorded explicitly in a source, *e.g.,* recording an unfamiliar notation for eigenvectors on a blue sticky note.

**Query input: math-aware search bars..**

For the most part, math-aware search bars differ in how they include formulas. Perhaps the simplest design is for users to enter *both* text terms and formulas as text. An early example is the Digital Library of Mathematical Functions[14] which accepts LaTeX commands for formulas along with text terms in queries (Miller and Youssef, 2003). The more recent Approach Zero system[15] system uses MathQuill[16] to render LaTeX formulas as they are typed in the search bar, and allows writing lines and argument positions to be reached with arrow keys rather than LaTeX commands (*e.g.,* for superscripts and fraction denominators).

To avoid remembering many names for operations and symbols, or to avoid unfamiliar LaTeX or other syntax for creating formulas, usually a palette of buttons with images for symbols and operations accompanies the search bar. Buttons add formula elements including operation structures (*e.g.,* fractions, integrals, and radicals) and symbols not found on a keyboard (*e.g.,* greek letters such as zeta (*zeta*)). Query bars with palettes often display formulas in a structured editor like those in document editors (*e.g.,* Word). Early examples of prototypes with symbol/operation palettes include MathWebSearch (Kohlhase and Prodescu, 2013) and MIAS (Sojka et al., 2018).

As another way to reduce the effort and expertise required for formula entry, some search bars also support *multimodal* formula entry. Multimodal query editors allow formulas to be uploaded from images or entered using handwriting in addition to standard keyboard and mouse-based entry. There are also multimodal tools such as Detexify[17], which looks up LaTeX commands for symbols drawn using a tablet or mouse (Kirsch, 2010). In addition to search, recognizing math in handwriting and images has been used for interactive computer algebra systems and other applications, and is an active area of research dating back to the 1960’s (Zanibbi and Blostein, 2012; Truong et al., 2024).

**Figure 7.** MathDeck query entry, formula chips, and cards (Diaz et al., 2021). Chips can be dragged, edited, and combined. Editing may be done using raw LaTeX, or a combination of operations, chips, handwriting, and LaTeX using the canvas at center. Formula cards (bottom left) contain chips, titles and descriptions. New cards can be created by users, and searched by formula & title (video: [youtube.com (watch)](https://www.youtube.com/watch?v=XfXQhwIQlbc)). (Original visual diagram preserved in `01_ORIGINAL_arxiv-2408.11646.pdf`.)

An example of a search bar with multimodal formula entry is the MathDeck system[18] (Diaz et al., 2021). As seen at top-left in Figure 7, a text search box can be used to enter words and LaTeX for formulas. Formulas can also be added from a visual formula editor shown at center-left in Figure 7, and using formula ‘chips’ with embedded LaTeX (*e.g.,* blue oval at right of the query text box). Like MathQuill and structured formula editors, MathDeck renders a formula as it is entered, but with more flexible subexpression selection and entry. MathDeck’s query and formula entry interface is designed to:

1. support text entry; natural for text, and one can easily type ‘x + 2’, or copy-and-paste LaTeX with small changes (*e.g.,* a right arrow x)
2. provide symbol palettes to help enter symbols and structures
3. provide handwriting input for those who prefer it, and to avoid searching palettes for symbols & structures
4. support formula reuse in chips; chips can be used in editing, and can be exported/shared as images with LaTeX metadata
5. construct formulas interactively using a structured editor, with larger formulas easily built up from smaller pieces.

Other multimodal query entry interfaces have similar design goals, most commonly to support image and keyboard/mouse input.

Other familiar ways to reduce query and formula entry effort are query suggestions and query autocompletion. Their helpfulness is related to the principle of *recognition over recall*: it is usually easier to recognize something we see than recreate the same thing from memory (Hearst, 2009). As a simple example, a query autocompletion might include a concept whose name but not formula we can remember, and allow us to quickly select a query containing both.

To illustrate the communication of retrieval results, we’ll use a system for visual search that uses an inverted index.

Figure 8 shows handwriting in math lecture videos being queried with a LaTeX-generated formula image. The inverted index uses pairs of symbols (*e.g.,* open paren I comma n close paren, open paren equals comma A close paren) as the vocabulary for lookup. Before searching, the query image is annotated with a graph containing nodes for symbols and edges with angles between adjacent symbols.

The inverted index is queried by looking up *all* adjacent query symbol pairs, to find their occurrences in the video collection. Each entry in the *posting list* for a queried symbol pair (*e.g.,* open paren I comma n close paren) refers to an edge connecting the same symbols drawn in a video. Before indexing, videos are annotated with keyframes of drawn symbols that overlap in time along with an adjacency graph for each keyframe. Each edge in a keyframe graph is added to the posting list for its pair of symbols, as a *posting* containing a unique identifier for the edge, its keyframe graph, and video. In Figure 8, zoomed-in video keyframe graphs are shown in results at left, and keyframe thumbnails are shown at far right.

**Query response: communicating results..**

It is actually the drawn symbol keyframes annotated on videos that are searched. Keyframes are scored by the similarity of matched adjacency subgraphs to the query graph, based on the similarity of matched symbols (nodes) and their angles (edges). In the results shown in Figure 8, symbols matched in a query/keyframe have the same color, and matched graph edges are red. To avoid missing symbols due to recognition errors, symbol pairs are indexed using all combinations of possible labels for each symbol. This is how n matches M in the second match shown.[19]

**Figure 8.** Tangent-V Formula Search Results (left) and Video Player Supporting Navigation (right)(Davila and Zanibbi, 2018). A rendered LaTeX formula is used to search handwritten math symbols recognized in a video (Davila and Zanibbi, 2017). Here the user has clicked on the ‘=’ of a matched formula on the whiteboard, and this advances the video to where it is first drawn (video: [youtube.com (watch)](https://www.youtube.com/watch?v=gn24qo1MLN0)). (Original visual diagram preserved in `01_ORIGINAL_arxiv-2408.11646.pdf`.)

Let’s consider the results in Figure 8 more closely, with associated system tasks in Figure 5. The query result shows the top-2 matching videos, and not keyframes. To generate this view, the keyframe ranking from *querying* the index is restructured as a video ranking, with videos ranked by best keyframe match. Also, the annotated query and videos have been *consulted* to produce the graph matches shown for each video. The videos are consulted again for annotations not used for indexing: clicking the mouse on a symbol in a result keyframe makes the video player jump to where the symbol starts to be drawn.

How the search results filter and present the videos is motivated by tasks users carry out (see Figure 6). For example, having symbols linked to frames can help people *consult* videos by quickly navigating to where a formula is drawn and discussed. Results rank videos rather than keyframes to make the search results more concise and easier to consult. The *communication*, *annotation*, *indexing*, and *querying* tasks can also be supported from search results. In MathDeck formulas in results can be used directly for search, selected for editing or export, or annotated in a card with a title and description. Cards are also automatically indexed in a ‘deck’ searchable by formula or title.

Showing matching graphs in results is more helpful for designers than users; simple bolding or highlighting is more common. In contrast, MathDeck’s search results highlight matched query words and formulas located in PDF documents (*e.g.,* for papers from the ACL Anthology (Amador et al., 2023)).[20]

We’ve used just two systems here to illustrate search results that rank sources, and how they interact with human information tasks. However, results from other systems have different types. Some systems plot, simplify, and/or perform requested operations on formulas, or provide solutions for math problems posed in text and/or formulas directly (*e.g.,* using Wolfram Alpha or a math-aware chatbot). In these cases the response is an answer to a (possibly inferred) question, rather than a ranked list of sources. These are designated as *question answering* systems, and interactions with chatbots addressing math queries are a type of *conversational search* where clarifying questions and additional information may be provided or received in multiple rounds of query/result interactions.

Chatbots using Large Language Models (*LLMs*) have proven intriguing and useful in some instances, but there is an increasing awareness of issues related to the validity of responses and other substantive concerns (Bender et al., 2021). However, any retrieval result is only an information source – understanding and verifying any source requires additional work. Related to this, in Community Question Answering platforms (CQAs), many posts request clarification of a question, or clarify/correct posted answers and comments.[21] This illustrates how human responses to math queries also often contain misunderstandings, ambiguities and errors.

Regardless of the result type, how information is chosen and presented in results is important. It has a real impact on the usefulness of the result as a source of information, and on how tasks other than consulting the result itself are supported. In many cases usability testing can be used to check the effectiveness of result presentations and other interface design elements, and to discover refinements and alternatives.[22]

**Supporting tasks for individual sources..** Programs used to view/consult sources can also help with the user tasks illustrated in Figure 6.

**Figure 9.** ScholarPhi system showing definition for math symbols found within the same PDF paper (Head et al., 2021). To assist skimming for details, text other than for definitions of a selected formula is greyed out (video: [youtube.com (watch)](https://www.youtube.com/watch?v=yYcQf-Yq8B0)). (Original visual diagram preserved in `01_ORIGINAL_arxiv-2408.11646.pdf`.)

A nice example is the ScholarPhi system shown in Figure 9 (Head et al., 2021). Reading formulas can be challenging, as symbols may be defined throughout a paper. ScholarPhi provides annotations decorating a selected formula/subexpression, providing symbol definitions in-place. Definitions are linked to where they appear, and text not associated with a selection is greyed out.

To produce the definition views in ScholarPhi, sources need to be annotated with formulas, symbols, and definition locations, and then definitions need to be linked with associated entities where they appear in the paper (*i.e.,* symbols or subexpressions). Definition segmentation and linking entities are performed with natural language processing techniques. The original prototype identified math symbols with LaTeX source files used to generate PDFs, simplifying formula detection.

A second example is the keyframe list at right in Figure 8. When viewing a video, all keyframes for handwritten content are available in a thumbnail list. Keyframes can be selected, and individual symbols clicked on to jump to where it is first drawn in the video (similar to the search results). This requires annotating video sources with generated keyframes produced using computer vision techniques.

Both ScholarPhi and Tangent-v require generating additional information using automated inference (*i.e.,* AI), and their usefulness is limited by the accuracy and scalability of the methods employed. However, we believe that this is an important future direction for mathematical information retrieval, because the content and organization of mathematical sources can be complex. Particularly for non-expert users, mature versions of these techniques may be very helpful.

A number of well-known formats were devised or augmented to support detailed annotation with links and tags, including TIFF, PDF, and XML. Unfortunately detailed ‘semantic’ annotation has proven difficult at scale despite significant efforts. Some possible reasons include the time required to create sources before annotations, the diversity of information needs (*e.g.,* which information do we annotate?), attaching large annotations makes files large and unwieldy, and overall progress in scalable AI has been slower than many anticipated.

As AI continues to improve, creating source annotations to support examining and navigating math sources and other user information tasks within UIs seems likely to be beneficial. Perhaps application-specific annotations such as used in ScholarPhi, Tangent-v, and MathDeck are a good starting point.

## Chapter 2: Annotating and Indexing Sources

In this chapter we focus on indexing formulas and text in sources, as illustrated in Figure 5. This requires consulting sources, annotating formulas and text with additional information, and then constructing ‘sparse’ inverted indexes for looking up discrete patterns directly (*e.g.,* words or paths in formula trees), and/or ‘dense’ indexes representing the same patterns in embedding vectors, which are searched based on the similarity of an embedded query pattern with items in the index (*e.g.,* using vector angles). With this data, a variety of sparse and dense retrieval frameworks can be used for a variety of search, question answering, machine learning, and evaluation tasks.

We will consider each of the three main tasks needed for indexing in turn, starting with the types of information and representations used in mathematical information sources.

Figure 5 for Representing Formulas and Text in an Index. For context, query annotation and querying the index are shown greyed-out. Content in sources is consulted, annotated to add information for text and formulas, and then indexed for later use in retrieval systems and system evaluation.">

**Figure 1.1.** Tasks from Figure 5 for Representing Formulas and Text in an Index. For context, query annotation and querying the index are shown greyed-out. Content in sources is consulted, annotated to add information for text and formulas, and then indexed for later use in retrieval systems and system evaluation. (Original visual diagram preserved in `01_ORIGINAL_arxiv-2408.11646.pdf`.)

### 2.1 Consulting sources for mathematical information

Let’s first consider how we consult sources for mathematical information using some examples. The examples come from technical documents and search queries, but much of what will be said applies equally well to videos, audio, conversations, text messages, and other source types.

We will start with a definition of the *Inverse Document Frequency (IDF)* shown in Example 1.1. IDF is used in a number of influential sparse retrieval models including variants of TF-IDF (*Term Frequency*-Inverse Document Frequency) and BM25 (Robertson and Walker, 1994; Robertson and Zaragoza, 2009).

Its utility comes from a simple but profound insight: query terms appearing in fewer documents are rarer and thus *more specific*, and so should be given higher weight when ranking documents using matched query terms (Jones, 1972).

For example, the term ‘BM25’ is predominantly found in sources on information retrieval, while the term ‘weight’ is used for many topics and in multiple senses, including the heaviness of an object and scaling numeric values. When scoring documents against the query ‘BM25 weight’, matches for ‘BM25’ will have higher IDF scores than ‘weight,’ reflecting the narrower usage of ‘BM25.’

### Example 1.1: Inverse Document Frequency (*IDF*)

**Excerpt from (Robertson, 2004)**

...Assume there are N documents in the collection, and that term t sub i occurs in n sub i of them …

the measure proposed by Sparck Jones, as a weight to be applied to term t sub i, is essentially

i

d

f

(

t

i

)

=

log

⁡

N

n

i

(1)

**Variable and function definitions**

[Diagram: `annotatedIDF.pdf` - see original PDF for visual figure.]

Despite its brevity, the excerpt in Example 1.1 contains a fair amount of directly represented and implied information. Recovering some of this information requires pattern matching and inference, *i.e.,* applying information known, found in the passage, or found in other sources. To illustrate this, we annotated the definition at bottom of Example 1.1. Colored highlighting is used to associate variables and function names with their definitions in the text. ‘them’ is placed in a box with a thin blue outline to represent the *anaphoric* (backward) reference from ‘them’ to ‘N documents.’ Knowing that ‘them’ refers to documents, we can infer that n sub i is the number of documents containing term t sub i.

In this way, gathering information from a source involves a combination of *consulting* the source to identify stated information, and *analyzing* the source to reveal additional information from explicit and implied linguistic patterns and relationships. Both activities are informed by available knowledge, *i.e.,* readily available and actionable information that we have previously seen or inferred, or find by *navigating* to other sources or *querying* for new sources (*e.g.,* following hyperlinks, or asking a person).

### Example 1.2: Information extracted from definition in Example 1.1

**Variables:** placeholders for a set of values, similar to common nouns

- The text identifies N as the number of documents in a collection. N is like a common noun, because the collection is not specified.
- The text defines t sub i as any term appearing n sub i times in a collection, with shared identifier i, *e.g.,* open paren t sub 3 comma n sub 3 close paren could be `(‘weight’, 11)`.

**Functions & Operators:** create new from given values, like verbs

- log: log function with unspecified base.
- i d f of open paren t sub i close paren: aside from the unspecified log base, a concrete function in Equation (1). The text says this gives a weight for term t sub i.
- Division (the fraction with numerator times and denominator times), application (i d f of open paren times close paren, log times), and equivalence (equals) appearing in Equation (1) that are not defined in the excerpt.

**Additional context:**

- The text indicates Spärck Jones introduced the i d f formula in a different, unspecified form (Jones, 1972).

Following this process, we gathered the information shown in Example 1.2. Note that the underlined missing details are *deliberate* omissions:

- By not specifying a collection, N is defined for any collection.
- t sub i and n sub i give any term and a count for documents containing it.
- Omitting the logarithm base emphasizes that logarithms increase with input size (*i.e.,* they are *monotonic*) and so any base suffices.
- Function application and the operators used are common, and their definitions are assumed to save space and reader effort.

These omissions are helpful, provided the reader can infer the missing details they need: the definition would be longer and harder to read otherwise. More generally, what an author chooses to omit is informed by (1) the context and focus of discussion, *i.e.,* items discussed earlier and the current topic, and (2) the assumed background knowledge of the audience. These determine what can and *should* be left out.

Note also that Equation (1) on its own conveys only partial information. A formula presents a hierarchy of operations, but its symbol definitions and its *purpose* generally come from surrounding text, other formulas, and assumed knowledge. In this example, the text defines all variables and the term weighting role of the i d f formula, but not the operations shown in the formula.

Let’s next consider an alternative definition for the i d f function from Equation (1) that uses no mathematical symbols:

> A term’s *inverse document frequency* is the percentage of documents containing the term, inverted and then log-scaled.

This seems simple enough – we invert the numerator and denominator in the percentage of documents containing the term (*i.e.,* ‘flip’ the fraction) and convert this value to a logarithm.[24] But we lose some useful patterns and information when we do not use math notation:

Visibility:

Formulas are italicized and use distinct symbols, making them easier to find in sentences (*inline*). Also, they may be offset from the main text and indented (*displayed* like Equation (1)).

Compact Reference:

Referring to symbol names is more efficient than reusing descriptions, *e.g.,* N vs. ‘the number of documents.’

Compact Structure:

Text describes relationships, while formulas *show* relationships spatially, *e.g.,* Equation (1) vs. the textual definition above.

A good example is the *distributive property* from algebra, which is easily expressed using: x times open paren y plus z close paren equals x y plus x z.

Abstraction:

Formulas often define properties and patterns applicable in multiple contexts.

For example i d f can be applied to formulas if t sub i is redefined to refer to a unique formula, and n sub i the number of documents where the formula appears. We can also redefine N sub 0 and lamda in the decay function N of t equals N sub 0 of e raised to the negative lamda t power to estimate decreases in (1) a retirement fund balance, (2) the rate of a chemical reaction, or (3) the potential contained in a capacitor.

Judicious use of formulas in technical writing makes mathematical information easier to find, analyze, and reuse/adapt. Which things are beneficial to formalize in notation again depends upon a document’s focus and intended audience.

**Another i d f definition and visual formula representations..**

The following is an alternative definition for IDF taken from the Wikipedia page for the *tf-idf* retrieval model.

> The **inverse document frequency** is a measure of how much information the word provides, i.e., how common or rate it is across all documents. It is the logarithmically scaled inverse fraction of the documents that contain the word (obtained by dividing the total number of documents by the number of documents containing the term, and then taking the logarithm of that quotient):
> 
> i
> 
> d
> 
> f
> 
> (
> 
> t
> 
> ,
> 
> D
> 
> )
> 
> =
> 
> log
> 
> ⁡
> 
> N
> 
> |
> 
> {
> 
> d
> 
> :
> 
> d
> 
> ∈
> 
> D
> 
> and
> 
> t
> 
> ∈
> 
> d
> 
> }
> 
> |

This definition for the i d f formula is essentially equivalent to that in Example 1.1. However, the formula used to represent i d f has changed. The document collection is given explicitly as a parameter D, and

the number of documents containing a term, previously n sub i, is now the set size for documents containing the term. The term itself is noted as simply t, and not t sub i. Also, the wiki page includes a link to the *Logarithmic scale* article that we can follow to review that concept.

### Example 1.3: Presentation MathML from Wikipedia *tf-idf* article

```
<math xmlns="http://www.w3.org/1998/Math/MathML"  
    alttext="{\displaystyle \mathrm {idf}...">
  <semantics>
    <mrow class="MJX-TeXAtom-ORD">
      <mstyle displaystyle="true" scriptlevel="0">
        <mrow class="MJX-TeXAtom-ORD">
          <mi>i</mi>
          <mi>d</mi>
          <mi>f</mi>
        </mrow>
        <mo>(</mo>
        <mi>t</mi>
        <mo>,</mo>
        <mi>D</mi>
        <mo>)</mo>
    ...
    </mrow>
    <annotation encoding="application/x-tex">
      {\displaystyle \mathrm {idf} (t,D)=
        \log {\frac {N}{|\{d:d\in D{\text{and}}t\in d\}|}}}
    </annotation>
  </semantics>
</math>
```

Source: [en.wikipedia.org (Tf-idf)](https://en.wikipedia.org/wiki/Tf-idf?oldid=1236851603)

Example 1.3 provides an excerpt for the embedded formula in the *tf-idf* article HTML page. The formula appearance is represented using Presentation MathML, which is an XML encoding for the placement of symbols on writing lines along with their types (*e.g.,* `<mrow>` for writing lines and token groupings of characters (i d f), operators in `<mo>`, variable and function identifiers in `<mi>`). The LaTeX string used to generate the MathML using MathJax[25] is included in the outermost `<math>` tag, and in the `<annotation>` tag near the bottom of of the excerpt.[26] Many web browsers can render Presentation MathML directly, or can use javascript-based LaTeX rendering tools, *e.g.,* applying MathJax to the `alttext` attribute of the `<math>` tag.

The vast majority of documents represent formulas by their appearance, whether as raster images (*e.g.,* pixel-based PNGs), vector images (*e.g.,* SVGs with drawing instructions) images, LaTeX, or Presentation MathML.

This is because it is easier to create the appearance of a formula than to formally define and represent its operations consistently and correctly. We instead use a formula’s appearance to *suggest* operations and leave it to the reader to go through the process of consulting and analyzing the formula and its context to infer its meaning.

This preference for visual representations is equally true for text. We write prose using a sequence of characters – we almost never provide a fully annotated parse tree or other semantic representation for passages (*e.g.,* using first-order logic).

In general, for human readers semantic annotations have complex structure and are often verbose. For example, imagine reading an enhanced version of our list-based summary of the information in Example 1.1 above, rather than the original passage. How to select and *ground* primitives and relationships in semantic representations is a slippery question, and using visual representations avoids this for authors.

**Semantic representations for text and formulas..** Despite their verbosity and complexity, semantic representations are useful when they capture information reliably enough for a task of interest (*e.g.,* search or question answering).

Creating semantic representations manually is difficult, however we can use automated tools for this purpose. Example 1.4(c) illustrates such a representation for the query:

> *Find x to the n-th power plus y to the n-th power plus z to the n-th power general solution*

### Example 1.4: Augmenting AMR Trees with Operator Trees

Abstract Meaning Representation (AMR) tree, with inserted operator tree for formula in the query “Find x to the n-th power plus y to the n-th power plus z to the n-th power general solution."

[Diagram: `AMR-CIKM2022-crop1` - see original PDF for visual figure.]

~\\~\\

[Diagram: `AMR-CIKM2022-crop2` - see original PDF for visual figure.]

As seen in Example 1.4(a), an Abstract Meaning Representation (AMR) graph represents text semantics using a hierarchy of subjects, objects, actions, and attributes (Langkilde and Knight, 1998). Example 1.4(b) shows an *Operator Tree* (OPT) giving the hierarchy of operations in the query formula (*i.e.,* adding the exponentiated variables). Both have node and edge annotations capturing types and argument orderings.

Interestingly, the AMR graph and OPT have similar purposes and structure. Both capture a hierarchy of events in a sentence or formula. For example, the root of the AMR tree is a verb (`find`) with a mode modifier (`imperative`) used to indicate that the statement is a command rather than a request. The verb has two arguments for who receives the command (`you`) and what is requested: a `thing` that is the general solution to the provided equation. The root of the OPT is an unordered addition operator (`U!Plus`) applied to subexpressions from exponentiation operators with ordered arguments (`O!SUP`).

To produce the combined MathAMR tree in Example 1.4(c), an AMR tree was produced using a neural network after replacing the formula with identifier `EQ:ID` (see Example 1.4(a)).

In Example 1.4(c) the identifier node is replaced by the formula OPT with annotation changes to match the AMR syntax. MathAMR was used to re-rank answers to Math Stack Exchange questions

that had been converted to this representation (Mansouri et al., 2022).

MathAMR inserts formulas at leaf nodes, but for longer passages one can imagine adding additional information such as links between variables and their definitions.

**Consulting sources in MathIR systems..** As shown in Figure 1.1, mathematical information retrieval systems require consulting sources for directly observable information, analyze and annotate their contents to generate additional information, and then organizing this information in an index for lookup, search, generating training data, and use in evaluation.

Unlike people, where we rapidly alternate between consulting and analyzing/annotating sources when trying to recover information, for large-scale systems we break processing up into steps to support batch processing. The design decisions made for each step are critically important. For example, word/sub-word and symbol vocabularies chosen to represent source contents impact the reliability of visual or semantic annotations and retrieval. We also cannot lookup or search using anything that we omit from these vocabularies, *e.g.,* if we remove frequent words and symbols such as ‘the’ and x to save space.

In the next section, we focus on annotating formulas and associated text with visual and semantic representations to enrich collections, and for later use in indexing.[27]

### 2.2 Annotating formulas: Representations and canonicalization

In terms of visual structure, the excerpt in Example 1.1 can be represented by a sequential graph of word and formula tokens shown in Example 1.5. Each of the blue formula nodes/tokens contain a visual structure representable using a Symbol Layout Tree (SLT) as shown for the i d f formula in Equation (1). The blue nodes for variable names in excerpt text each contain an SLT that can be found in the subtrees of the i d f SLT.

SLTs represent the placement of symbols on writing lines using spatial relationships between symbols and nested writing lines. An SLT is a directed, rooted tree with a parent and child in every relationship – the i d f node is the root node in our example. The *idf* and *log* functions are single nodes with their characters grouped into tokens as seen earlier in Example 1.3. For easier reading, we have shown adjacent symbols on a writing line using undirected edges.

The eight spatial relationships used in STLs are: adjacent-at-right, sub/superscript, prefix sub/superscripts on the left side (*e.g.,* sub 2 to the n-th power C and to the 235th power U), inside (*e.g.,* the square root of x), and above/below (*e.g.,* the fraction with numerator N and denominator N sub i).

### Example 1.5: Text tokens, formula tokens, and visual formula structure

**Sequence of text (black) and formula (blue) tokens**

[Diagram: `TopLevelIDF` - see original PDF for visual figure.]

**Symbol Layout Tree (SLT) for Equation (1)**

[Diagram: `SLT-only` - see original PDF for visual figure.]

### Example 1.6: Translating a Symbol Layout Tree to an Operator Tree

[Diagram: `SLT-to-OPT` - see original PDF for visual figure.]

Grey nodes in the SLT indicate parentheses removed in the OPT, where they are redundant. SLT subscript edges and fraction line are replaced by `sub` and `divide` nodes in the OPT.

In Example 1.1, one piece of missing information that we did not annotate is the hierarchy of operations in the i d f formula. While a reader is unlikely to think about this consciously, interpreting the formula essentially involves converting the SLT to an Operator Tree (OPT). We saw previously that OPTs are (partial) semantic representation giving an operation hierarchy. Example 1.6 illustrates this conversion for the i d f formula. In OPTs variables and other arguments appear at the leaves, with operations above the leaves in internal nodes. While SLTs are oriented left-right to reflect reading order, OPTs are oriented vertically to reflect operation order. The order of operations is bottom-up in the OPT with precedence decreasing away from the leaves, *e.g.,* the ‘=’ used to represent a definition is applied last for our i d f formula.

Operations appear directly above their arguments in an operator tree. If arguments have different roles (*e.g.,* N and n sub i in the fraction with numerator N and denominator n sub i) this is captured by their left-right order below the operator. When argument order is unimportant, arguments are normally arranged in reading order (*e.g.,* per the SLT). In our OPT directed edges indicate ordered arguments, and undirected edges indicate unordered arguments for ‘=.’

There are some subtleties with mapping formula appearance in an SLT to the operations in an OPT. For example, we use a `sub` operator to represent subscripted variable names. If we assume the intended semantic, these could be replaced by exponent nodes. However, this is not true general, and so we map to a `sub` operator instead (*e.g.,* X squared may be a Cartesian set product).

Also, some operations without symbols in SLTs are explicit in OPTs, *e.g.,* x y represents the operation x times y.

In general, we work with fixed operation sets and SLT mappings when producing OPTs automatically using tools. In some cases this leads to ambiguities or incorrect mappings. This is unfortunately unavoidable, because the meanings of symbols are community and context-dependent, and symbols are frequently redefined by authors for their own purposes. Despite these challenges with conversion, we should note that some state-of-the-art formula search engines use OPTs rather than SLTs for search, because SLTs do not fully capture the operation hierarchy.

There has been recent progress in this space. For example, In one approach to translating SLT representations as shown earlier for Wikipedia (Greiner-Petter et al., 2023), noun phrases associated with SLTs are identified and then used in translating the SLTs to OPTs with additional information that allows computable functions to be recovered. An augmented LaTeX syntax represents this annotated OPT, which is then translated to computable representations for Computer Algebra Systems (Maple and Mathematica). Such semantically enriched formula encodings for use in CAS and theorem provers have long been a long-term goal in the Mathematical Knowledge Management community (MKM), and we anticipate that there will be strong renewed interest in this problem moving forward.

**SLTs and OPTs in code..**

Example 1.7 provides code representing the i d f formula SLT in LaTeX, and two versions of the OPT in Python. The LaTeX is shorter because it represents only formula appearance. Commands such as `<span class="eq-inline" role="math" aria-label="backslash" data-allo-latex="\backslash" data-allo-spoken="backslash"><math alttext="backslash" xmlns="http://www.w3.org/1998/Math/MathML" aria-label="backslash"><mi>\</mi></math></span>frac` helpfully suggest operations, but define only the placement of symbols (*e.g.,* above and below a fraction line).

We also see the LaTeX subscript operator in this example (`_`).

For the OPT implementations, all implicitly defined or unspecified operators and values from Example 1.1 must be provided to compute values. For example, *e.g.,* `math.log()` uses the base e, and the equals operator becomes Python’s end-of-function-signature symbol (`:`). We also add variables and data structures to hold input values for terms, term counts, and the number of documents in our collection. The function signatures require additional arguments missing in the left-hand side of our OPT, because all values must be defined (*e.g.,* for `N` and term counts `n`).

### Example 1.7: i d f formula in LaTeX and Python code

**LaTeX: Symbol Layout Tree representation**

```
idf(t_i) = \log \frac{ N }{ n_i }
```

**Python: Two Operator Tree representations**

```
import math
t_all = [ "inverse", "document", "frequency" ]
n_all = [ 2, 100, 20 ]
D = 100
def idf(i, t, n, N):
   idf_weight = math.log( N / n[i] )
   return( t[i], idf_weight )

def divide(a, b): return a / b
def sub(a, b): return a[b]
def idf_prefix(i, t, n, N):
    idf_weight = math.log( divide( N, sub(n, i)) )
    return( sub(t, i), idf_weight )

for i in range(len(t_all)): 
   print(i, idf(i, t_all, n_all, D))

OUTPUT:  0 ('inverse', 3.912023005428146)
         1 ('document', 0.0)
         2 ('frequency', 1.6094379124341003)
```

The function is defined twice, first using built-in infix operators for division (`/`) and lookup (*e.g.,* `n[i]`) and a second time using functions (`idf_prefix`). While both produce the same output, note that the first version looks closer to the SLT, while the second matches the operation hierarchy in the right-hand side of the OPT.[28] idf values are assigned to the intermediate variable `idf_weight`, and annotated with their associated value of `i` and text term in the output.

In the output `"document"` has an idf value of the log of 100 divided by 100 equals 0. This is valid, as the term appears in *all* documents, and so doesn’t provide any distinguishing information. `"frequency"` appears in 20/100 of the documents, and has an idf less than half the value for `"inverse"`, which appears in only 2/100 documents. Note that without the log scaling, `"inverse"` would have ten times the idf score of `"frequency"`.

**MathML: Presentation (SLT) and Content (OPT)..**

For MathIR systems and evaluation benchmarks, MathML is a file format commonly used to represent SLTs and OPTs.[29] In MathML, OPTs are normally defined without the additional context needed to compute values that we saw for the Python in Example 1.7.[30] SLTs are given in *Presentation MathML*, and OPTs in *Content MathML*. Presentation and MathML generated from the LaTeX for our i d f formula are seen in Example 1.8

### Example 1.8: MathML generated from LaTeX using LaTeX ML

i d f is undefined in LaTeXML[23] and so i, d, and f are treated as variables.

[Diagram: `MML-top` - see original PDF for visual figure.]

[Diagram: `MML-bottom` - see original PDF for visual figure.]

Being XML-based, the syntax is similar to the prefix representation seen for `idf_prefix` in Example 1.7. Generally speaking, MathML commands begin with a start and matching end tag for the command, with a list of tags for arguments nested inside. All tags may also contain a list of attributes, *e.g.,* `xmlns` (XML namespace) or `stretchy` (controlling the rendering of brackets).

An example is the `` command in Content MathML, where the first nested tag is an operator, and the remaining nested tags are the operator’s arguments. MathML provides types for arguments, including `<mi>` and `` for variable identifiers, `<mn>` and `` for numbers. In Content MathML, defined operations have predefined tags, and so `log` appears as `` in Content MathML but as the identifier `<mi>log</mi>` in Presentation MathML.

The LaTeX ML tool used to produce Example 1.8 knows `<span class="eq-inline" role="math" aria-label="backslash" data-allo-latex="\backslash" data-allo-spoken="backslash"><math alttext="backslash" xmlns="http://www.w3.org/1998/Math/MathML" aria-label="backslash"><mi>\</mi></math></span>log` is an operator, and inserts an *invisible* node in the Presentation MathML to capture its application to the fraction using hexadecimal Unicode value `x2061`. This symbol does not appear when this formula is rendered.

In contrast, i d f is not a defined operation or function, and is broken up into three variables in the SLT

and Content MathML. In the Content MathML, these variables are multiplied with each other and t sub i.

As discussed earlier, a fixed set of definitions muse be used to convert formulas in LaTeX or Presentation MathML to Content MathML. This means that in large collections inconsistencies such as those seen in Example 1.7 are common along with the `` tag for unrecognized symbols and structures. If these interpretations not intended by their authors are consistent in their representation, they still provide patterns useful for retrieval and other information tasks.

**Visual and spatial region-based formula representations..**

Let us now consider some other visual approaches to representing formulas.

For raster (pixel-based) images symbol locations are unknown. However, we can represent formulas directly as images, and compare formulas based on image similarity (we will return to this in the next section).

We can also capture symbol layout in raster images using an *XY-cut tree*, as shown in Example 1.9. XY-cut trees partition touching pixel groups (connected components) by cutting at horizontal and vertical whitespace gaps. The standard method strictly alternates the cutting direction, while the recursive version cuts the largest gap in either direction (Ha et al., 1995; Nagy and Seth, 1984).

Symbols can be recognized or features computed from sub-images at nodes for use in recognition and retrieval applications (Baker et al., 2010; Zanibbi and Yu, 2011). A variant of XY-trees was used in one of the earliest systems for parsing math formulas from images (Okamoto and Miao, 1991).[31]

XY-trees can also be produced from known symbols, *e.g.,* by cutting around symbol bounding boxes. They are also used to segment document pages into regions, which was the original purpose.

### Example 1.9: Region-based spatial representations for formulas

**XY-Cut Trees (left: Recursive, right: Standard)**

[Diagram: `XY-cut-crop` - see original PDF for visual figure.]

**Pyramidal Histogram of Characters (XY-PHOC)**

[Diagram: `PHOC-mod-crop` - see original PDF for visual figure.]

For images where symbol locations are known such as in SVG or PDF, or using symbol locations from OCR results, we can produce additional spatial representations.

For example, in the previous chapter, we saw an example of this where line-of-sight graphs over symbols were used to search handwritten and typeset math in video keyframes. An alternative region-based spatial representation is the Pyramidal Histogram of Characters (PHOC), which identifies which symbols appear in a fixed set of recursively partitioned regions. PHOC was originally created for retrieving words in handwritten text (Almazán et al., 2014) but can be generalized in a straight-forward way for representing two-dimensional structures like formulas (Langsenkamp et al., 2022; Avenoso et al., 2021; Amador et al., 2023).

As shown in Example 1.9, for the XY-PHOC representation the first region contains all symbols in a formula. Other regions split the formula into 2, 3, or more equal-size regions horizontally or vertically. Later versions also used concentric ellipses or rectangles to better capture symmetry (*e.g.,* for x plus y and y plus x). The encoding is compact, using one bit vectors per unique symbol to record occupied regions.

**Canonicalizing formulas and formula representation tables..**

Example 1.10 visualizes common ways to generalize variables and operations in an OPT, which can also be applied to SLTs. Applying these transformations reduces the number of unique formulas in a collection, making additional formulas identical, and others more similar after these transformations are applied.

The process of reducing variation in representations is known as *canonicalization*.

At middle in Example 1.10 we number each unique variable from left-to-right in the OPT, starting from 1. This type of numbering for entities is known as an *enumeration*. ‘2’ for i is repeated because it appears twice in the expression. We can use enumerations to capture formula structure while ignoring variable names. For example, using variable enumeration the *pythagorean theorem* expressed as either

x

2

+

y

2

=

z

2

(2)

or

a

2

+

b

2

=

c

2

(3)

has the same form:

1

2

+

2

2

=

3

2

.

(4)

We can apply this change for both the SLT and OPT representations.

For formulas, canonicalization often involves *normalizing* symbols and structures as well, *e.g.,* replacing different names for the same operation with a single name, or always ordering subscripts before superscripts in SLTs (*e.g.,* in LaTeX or Presentation MathML). Another normalization re-orders variable and constant names lexicographically for operators with unordered arguments, *e.g.,* to have both x plus y and y plus x represented by x plus y.

For MathML we often ‘flatten’ nested tags, such as repeated `<mrow>` tags belonging to a single writing line and sequences of unordered operations. Both of these transformations for `<mrow>` and `` are applied in Example 1.8, flattening a chain of `` nodes into one node in the Content MathML and removing `<mrow>` tags entirely from the Presentation MathML.

### Example 1.10: OPT Variable Enumeration and Symbol Types

[Diagram: `OPT-Types-Eval-mod` - see original PDF for visual figure.]

At right in Example 1.10 we have an OPT with nodes replaced by an assigned *type* for each symbol. *I* indicates identifiers (*i.e.,* names) for variables and operations/functions like the `idf` function identifier. Note that identifier `idf` must represent an operation, because it is an internal node in the OPT. Other predefined mathematical operations are labeled to indicate whether their arguments are (O)rdered or (U)nordered.

Among other uses, types can be used to permit or constrain matches between constants, variables, and operations in two formulas. More sophisticated typing schemes have been used, *e.g.,* to distinguish numbers from alphanumeric identifiers and greek letters, and relational operations from set operations and arithmetic operations.

Canonicalization can remove unhelpful distinctions,

however, too much canonicalization can also remove meaningful differences. A common compromise is to annotate all formulas with *multiple* representations stored in tables, including one table for the original encodings (usually LaTeX and/or Presentation MathML).

To annotate sources with different formula representations, each formula encountered in a source is assigned a unique integer identifier. Tables used to hold each formula representation are sorted by these formula instance ids, so that one integer can be used to retrieve any representation that we have produced.

To save space, often the representation tables define only the unique formulas in each representation, and we add a second lookup table. The lookup table is used to map formula instance ids to unique ids, and the representation tables map unique ids to detailed representations (*e.g.,* canonicalized OPTs).

This prevents detailed representations for x or an isolated canonicalized enumerated variable ( 1 ) from being stored millions of times.

**Textual formula annotations: Math entity linking..** We can also use markup available in sources along with analysis tools to capture formula-text relationships such as shown in Example 1.1 and Example 1.4. Textual formula annotations can be used for a variety of information tasks. For example, using formula symbol identifier descriptions as features for automatically generating Mathematics Subject Classification (MSC) subject codes (Schubotz et al., 2016). MSC is a collaboratively-produced hierarchical classification scheme used

to identify subject codes for papers in math journals.

Recent math-aware search engines have also explored using annotated formulas as their collection, including the math entity cards in MathDeck (Dmello, 2019) that connect formulas to titles and descriptions from Wikipedia. Another retrieval system, MathMex (Durgin et al., 2024) indexes formulas that appear with their textual descriptions in a document.

When text annotations for formulas are not provided directly in sources, Math Entity Linking (MEL) systems can be used to connect formulas with their surrounding context.

Context may include descriptions for formulas and their symbols, other formulas defining symbols in a formula, and external sources (*e.g.,* linking formulas to Wikipedia pages).

We note that symbols like x and lamda are frequently re-defined within a single paper, leading to multiple definitions (Asakura et al., 2022). This complicates the task of *coreference resolution*, where multiple references to the same mathematical symbol or entity need to be identified and disambiguated when symbols are redefined (Ito et al., 2017).[32]

Most early methods for MEL were rule-based due to the limited data available for training machine learning models. One of the earliest textual formula annotations linked math expressions to their corresponding Wikipedia page (Kristianto et al., 2016); unfortunately not all math expressions have Wikipedia pages, and context provided in the document where a formula appears is likely more relevant and/or accurate for the formula. Another early system annotated formulas with descriptions and relationships to other formulas in dependency graphs (Kristianto et al., 2017). Textual descriptions are extracted using an SVM-based model to link description nodes to formulas and symbols (Kristianto et al., 2014).

References between formula nodes are captured through structural matching of formula sub-expressions.

Later systems including MathAlign (Alexeeva et al., 2020) focused on textual annotations within the documents where formulas appear. There has also been work on automated variable typing, where pre-defined mathematical types (*e.g.,* integer, real) are assigned to variables in mathematical formulas using sentences containing descriptions where a symbol appears (Stathopoulos et al., 2018).

The *SymLink* shared task at SemEval 2022 (Lai et al., 2022) required extracting math symbols with their textual descriptions from LaTeX source files collected from the arXiv. The main task requires this to be performed within a LaTeX paragraph. First, all text spans (contiguous excerpts) containing math symbols and descriptions are identified, and then symbols are matched with their descriptions. The SymLink dataset provides more than 31,000 entities and 20,000 relation pairs, which allowed modern machine learning models (*e.g.,* BERT-based) to be proposed.

Math entity linking and other forms of annotating text-formula relationships are important directions for future research. They are challenging because incorrect detections can corrupt intended meanings, and because mis-detections can lead to cascading errors. This fragility and the computational cost of constructing explicit semantic annotations are partly responsible for the popularity of dense embedding models, which use language statistics to capture associations and usage patterns for tokens/formulas/passages etc. However, information-wise embeddings capture associations rather than discrete entities and relationships, and we expect that combining embeddings with constructing graph-based representations will prove beneficial in the future.[33]

### 2.3 Indexing formulas and text

Indexing is a critical component for both the implementation and evaluation of mathematical information retrieval systems discussed in the later chapters of this book.

One might consider indexing to be mostly a brute-force compilation and reorganization of source data in a collection. In fact, there are quite a number of important encoding details (*e.g.,* character encodings, file formats, and their myriad variations), organizational and retrieval unit design decisions, and resource constraints such as speed and storage requirements that must be carefully addressed if downstream model and evaluation implementation efforts are to be reasonable and effective. This is especially true for multimodal indexes used for math IR systems, where we may have multiple data representations for text, formulas, and their combination.[34]

Figure 1.1 illustrates the main tasks for indexing sources. When we talk about indexing, we’re actually referring to a process that consults and annotates sources with additional information, and then creates a collection index. We discussed annotating formulas in the previous section, but annotations are needed for text as well. For example, if we plan to use dense retrieval with sentences, we first need to record where sentences are found in sources, *e.g.,* in a table containing pairs of start and end character positions. We often also create tables to hold metadata such as authors and logical regions such as titles, so that these may be quickly accessed or searched separately.

The collection index contains data structures for organizing both sources and their contents, along with search indexes that organize source contents by *patterns* generated from sources and their annotations. More concretely, indexing involves:

1. consulting source text and formulas to generate dictionaries for fast lookup and analysis of their contents,
2. adding information to sources through additional dictionaries (*e.g.,* formula locations and representations), and
3. generating inverted index and/or dense vector index files from source contents and annotations.

**Locating and extracting formulas from sources..** We often start by identifying formulas in our sources. Videos and PDF documents generally do not identify formula locations, and so we create a table mapping integer formula identifiers to their locations. An example is the Page-Region-Object tables used for ACL anthology PDFs in the MathDeck system (Amador et al., 2023). Each detected formula has an entry with integer source and page ids, and two x-y coordinates for the top-left and bottom-right corners of a *bounding box* containing the formula. Formula representation tables are then created from the detected formulas.

For text documents with demarcated formulas (*e.g.,* LaTeX and HTML with MathML), we extract encodings for formulas and construct the formulas representation tables needed. For some applications such as generating MathAMR trees or training transformer models such as BERT, it can be helpful to replace formulas by an identifier, *e.g.,* `<math [...] </math>` becomes `EQ::42`.

**Vocabularies for text and formulas..** A simple but critical annotation are *vocabularies*. A vocabulary defines a set of unique objects/symbols seen in our collection including words, XML tag types, LaTeX commands, and other math symbols (*e.g.,* in unicode). Vocabularies for text and formulas may be stored separately, together, or both. Different formula representations will generally have their own separate vocabularies. In general we compile all unique ‘words’ for each vocabulary, prune some of them (*e.g.,* removing rare ‘words’), and then enumerate vocabulary items for use in table lookups.

### Example 1.11: SLT and OPT paths for the i d f formula

**Symbol Layout Tree Paths (directed)**

[Diagram: `SLT-Paths-mod` - see original PDF for visual figure.]

**Operator Tree Paths (leaf-root)**

[Diagram: `OPT-Paths-BottomUp-revised` - see original PDF for visual figure.]

For formulas, in addition to individual symbols, we often need subexpressions or substructures in our formula vocabulary, *e.g.,* for formula search. Example 1.11 shows two common techniques for this, using unrooted and rooted paths. The example at top shows directed paths in an SLT. Shown are all unrooted paths of length 1, and four paths of length 2. In the example at bottom, *leaf-root* paths that start from leaves of an OPT are shown, and we show all such paths for the left-hand side of the i d f formula. Note that each OPT leaf-root path is a valid subexpression with one argument and one or more missing arguments and operations, while a number of the SLT paths capture visual patterns, but are not valid subexpressions (*e.g.,* ‘( right arrow t’). Both types of paths can be extracted from SLTs and OPTs.[35] One constraint is that indexing too many paths for a formula representation increases index size, and can lead to slow retrieval times. So our choice of substructure vocabularies such as path types requires careful consideration.

For example, we can construct a text token vocabulary for use with BM25, and a variety of path vocabularies to search OPTs, SLTs, and additional canonicalized versions described in the previous section.

**Inverted indexes for sparse retrieval..** Among other things, vocabularies define the patterns that can be used to retrieve information directly from index tables. This type of pattern lookup in an index is often called ‘sparse’ retrieval, because a standard query can be represented by a largely empty vector with bits or counts representing the vocabulary terms in the query (Zobel and Moffat, 2006). BM25 is a sparse retrieval model, as are formula search models that retrieve formulas from tables using paths. A table that maps vocabulary terms to lists of documents, formulas or other object identifiers is called an *inverted index.*

As an alternative to inverted indexes, people have also used substitution indexing trees, originally developed for unification and matching of predicates in automated theorem proving (Graf, 1995). These trees group OPTs or SLTs with shared structure using a hierarchy of symbol and operation replacements and enumerated variables (Kohlhase and Sucan, 2006; Schellenberg et al., 2012). Substitution trees represent the complete set of possible operation sequences that produce concrete formulas in a collection at their leaves. Retrieval finds the most similar formulas in the substitution tree through transformations of the query.

**Vector embeddings for dense retrieval..** For dense retrieval patterns used for search are transformed into embedding vectors, and retrieval involves finding some k most similar items based on the geometry of the embedding space (*e.g.,* using the cosine of the angles between the vectors). This may be for tokens, sentences, formulas, paths, or other objects. A common approach for generating embedding vectors is having a neural network play an imitation game where we hide tokens (*i.e.,* mask them) in a text sequence or node/edge labels in an input graph (*e.g.,* an OPT or SLT), and have the network produce likelihoods for every alternative in a vocabulary.

During training, this game is played repeatedly using a training data set, with network weights updated to improve estimates.

Masking and other *self-supervised* learning tasks capture a *language model* reflecting the likelihood of objects appearing in similar contexts. The often large amounts of computation required is somewhat confusingly referred to as *pre-training* because network weights are not optimized for retrieval or other tasks aside from the learned probability estimates.[36]

To further improve dense retrieval performance, additional *learning to rank* tasks are run, which require generating ranks for individual sources (*point-wise*), comparing two items at a time (*pair-wise*) or revising entire rankings (*list-wise*).

This training directly for retrieval or other ‘downstream’ tasks after learning a language model is know as *fine-tuning* of network weights for a specific task.

Learning to rank requires test collections where sources *relevant* to specific queries have been identified, as described in the next chapter; normally relevance labeling is at most partially automated (Faggioli et al., 2024). As a result, data available for learning-to-rank is often much smaller than for language model learning. In contrast, large amounts of pre-training data can be created by randomly hiding labels or other random manipulations without human involvement.

After the embedding network has been trained, items to be indexed are converted to embedding vectors and stored in one or more tensors. Normally we also produce a companion dictionary mapping the tensor rows to integer identifiers for the objects that have been embedded, so that we can recover the passage, word, formula or other object they come from.

## Notes

1. A research visit that opened with a promise to shop for a replacement house fan if the first author’s ideas were uninteresting. We later went shopping, and then discussed other research directions, of which math-aware search became the focus. ↑
2. With this said, we have often been ‘unintended’ readers of books, and warmly welcome anyone with even the slightest interest in what we have to say here. ↑
3. https://cicm-conference.org/cicm.php ↑
4. A fact that is both important and humbling for IR researchers. ↑
5. See (Hearst, 2009) for an overview of early research on sensemaking. ↑
6. Information foraging theory (Pirolli and Card, 1999) suggests we evolved to gather and consume information similar to food, governed by cost-benefit analyses. ↑
7. [math.stackexchange.com](https://math.stackexchange.com) ↑
8. *e.g.,* ‘the dog ate it,’ ‘my internet is down,‘ or ‘I know it’s here...somewhere.’ ↑
9. *e.g.,* ‘Wait; I forgot one of the types of category theory applications I wanted to discuss in my paper from my notes...’ ↑
10. [mathoverflow.net](https://mathoverflow.net) ↑
11. This augmentation is also applied to queries. Query annotations are called a *query expansion* when they add tokens or other patterns for matching additional sources in the collection. ↑
12. sticky notes: a versatile information tool in this chapter and in life. ↑
13. impatience, inattention, mental strain, and tiredness are also factors here. ↑
14. [dlmf.nist.gov](https://dlmf.nist.gov) ↑
15. [approach0.xyz](https://approach0.xyz) ↑
16. [mathquill.com](http://mathquill.com) ↑
17. [detexify.kirelabs.org (classify.html)](http://detexify.kirelabs.org/classify.html) ↑
18. [mathdeck.org](https://mathdeck.org) ↑
19. A variation of adding tokens to queries and documents to increase possible matches in an inverted index. Symbol similarity is computed from all label probabilities assigned to each symbol. Tangent-v has also been used to search formula collections using unique symbol labels in PDF (Davila et al., 2019). ↑
20. ACL Anthology search demonstration: [drive.google.com (view)](https://drive.google.com/file/d/1fbiMyHtlfEYUJvmrbZsWzhfL0X_zo9-t/view) ↑
21. Including the classic, ‘my correction to @your correction.’ ↑
22. *e.g.,* parts of the MathDeck were usability tested (Dmello, 2019; Nishizawa, 2020; Diaz, 2021), which led to substantial improvements. ↑
23. [math.nist.gov (LaTeXML)](https://math.nist.gov/&nbsp;BMiller/LaTeXML) ↑
24. The log scale reduces the rate at which i d f increases, which avoids having rare terms completely dominate rank scores. ↑
25. [mathjax.org](https://www.mathjax.org) ↑
26. The `<semantics>` tag can be misleading: math operations are not represented. ↑
27. Diagrams and other graphics are frequently used in math, but outside of our discussion here; *e.g.,* commutative diagrams can be expressed as a matrix-like SLT container, but are really directed graphs with nodes/edges labeled by formulas: is less than d i v c l a s s equals quotation mark p a p e r minus f of i g quotation mark r o l e equals quotation mark r e g of i o n quotation mark a r i a minus l a b e l equals quotation mark C o m m u t a t i v e d i a g of r a m o f of f of u n c t i o n c o m p o s i t i o n colon f of m a p s A t o B comma g of m a p s B t o C comma a n d g of c o m p o s e d w i t h of f of m a p s A t o C period quotation mark is greater than is less than p is greater than is less than s t r o n g is greater than C o m m u t a t i v e D i a g of r a m colon is less than slash s t r o n g is greater than F of u n c t i o n c o m p o s i t i o n s h of o w i n g of m o r p h of i s m s at at M A T H sub 3 of 7 at at comma at at M A T H sub 3 of 8 at at comma a n d t h of e c o m p o s i t e d i a g of o n a l m o r p h of i s m at at M A T H sub 3 of 9 at at period is less than slash p is greater than is less than slash d i v is greater than ↑
28. Infix operators provide argument layouts more similar to typeset formulas. This may partly explain the popularity of languages with infix math operators vs. purely prefix-structured operations (*e.g.,* in `idf_prefix()` and Lisp). ↑
29. [w3.org (Math)](https://www.w3.org/Math) ↑
30. Some tools such as Maple and Mathematica provide MathML annotations and need to compute values from Content MathML. ↑
31. Cutting thresholds and rules avoid splitting symbols with multiple components (*e.g.,* ‘i’) and remove subexpressions from inside radicals (*e.g.,* the square root of x). ↑
32. The Math Identifier-oriented Grounding Annotation Tool (MioGatto) (Asakura et al., EasyChair, 2021) provides a tool for annotating different roles for formulas and symbol, linking identifiers to pre-defined math concepts extracted from the document. ↑
33. There is related research in knowledge graph construction (Zhong et al., 2024). ↑
34. In our experience, implementing new indexing tools is a substantially larger effort than implementing retrieval and machine learning models using indexed data. ↑
35. Anchoring paths only at the root of an SLT or OPT is generally ineffective; many helpful patterns are missed. Leaf-root paths on SLTs are an interesting opportunity. ↑
36. ‘Pre-trained’ language models often produce surprisingly strong retrieval baselines. For example, symbols or sub-expressions that look quite different may have similar vectors if they are often used in similar contexts, because when masking these, one or the other will be more likely than other vocabulary items. ↑

## References (74)

1. Alexeeva, Maria and Sharp, Rebecca and Valenzuela-Escárcega, Marco A. and Kadowaki, Jennifer and Pyarelal, Adarsh and Morrison, Clayton (2020). MathAlign: Linking Formula Identifiers to their Contextual Natural Language Descriptions. Proceedings of the Twelfth Language Resources and Evaluation Conference.
2. André Greiner-Petter and Moritz Schubotz and Corinna Breitinger and Philipp Scharpf and Akiko Aizawa and Bela Gipp (2023). Do the Math: Making Mathematics in Wikipedia Computable. IEEE Trans. Pattern Anal. Mach. Intell..
3. Andrea Kohlhase and Michael Kohlhase (2007). Reexamining the MKM Value Proposition: From Math Web Search to Math Web ReSearch. Towards Mechanized Mathematical Assistants, 14th Symposium, Calculemus 2007, 6th International Conference, MKM 2007, Hagenberg, Austria, June 27-30, 2007, Proceedings.
4. Andrei Z. Broder (2002). A Taxonomy of Web Search. SIGIR Forum.
5. Asakura, Takuto and Miyao, Yusuke and Aizawa, Akiko (2022). Building Dataset for Grounding of Formulae - Annotating Coreference Relations Among Math Identifiers. Proceedings of the Thirteenth Language Resources and Evaluation Conference.
6. Ayush Kumar Shah and Abhisek Dey and Richard Zanibbi (2021). A Math Formula Extraction and Evaluation Framework for PDF Documents. 16th International Conference on Document Analysis and Recognition, ICDAR 2021, Lausanne, Switzerland, September 5-10, 2021, Proceedings, Part II.
7. Bates, Marcia J (1989). The Design of Browsing and Berrypicking Techniques for the Online Search Interface. Online review.
8. Behrooz Mansouri and Douglas W. Oard and Richard Zanibbi (2022). Contextualized Formula Search Using Math Abstract Meaning Representation. Proceedings of the 31st ACM International Conference on Information & Knowledge Management, Atlanta, GA, USA, October 17-21, 2022.
9. Behrooz Mansouri and V\’\it Novotný and Anurag Agarwal and Douglas W. Oard and Richard Zanibbi (2022). Overview of ARQMath-3 (2022): Third CLEF Lab on Answer Retrieval for Questions on Math (Working Notes Version). Proceedings of the Working Notes of CLEF 2022 - Conference and Labs of the Evaluation Forum, Bologna, Italy, September 5th - to - 8th, 2022.
10. Ben Giacalone and Greg Paiement and Quinn Tucker and Richard Zanibbi (2024). Beneath the [MASK]: An Analysis of Structural Query Tokens in ColBERT. Advances in Information Retrieval - 46th European Conference on Information Retrieval, ECIR 2024, Glasgow, UK, March 24-28, 2024, Proceedings, Part III.
11. Bryan Amador and Matt Langsenkamp and Abhisek Dey and Ayush Kumar Shah and Richard Zanibbi (2023). Searching the ACL Anthology with Math Formulas and Text. Proceedings of the 46th International ACM SIGIR Conference on Research and Development in Information Retrieval, SIGIR 2023, Taipei, Taiwan, July 23-27, 2023.
12. Dadure, Pankaj and Pakray, Partha and Bandyopadhyay, Sivaji (2024). Mathematical Information Retrieval: A Review. ACM Comput. Surv..
13. Daniel Kirsch (2010). Detexify: Recognition of Hand-drawn LaTeX Symbols. University of Münster (in German).
14. Davila, Kenny and Joshi, Ritvik and Setlur, Srirangaraj and Govindaraju, Venu and Zanibbi, Richard (2019). Tangent-V: Math Formula Image Search Using Line-of-Sight Graphs. Advances in Information Retrieval.
15. Dennis Duncan (2021). Index, a History of the. Norton.
16. Diaz, Yancarlos and Nishizawa, Gavin and Mansouri, Behrooz and Davila, Kenny and Zanibbi, Richard (2021). The MathDeck Formula Editor: Interactive Formula Entry Combining LaTeX , Structure Editing, and Search. Extended Abstracts of the 2021 CHI Conference on Human Factors in Computing Systems.
17. Dmello, Abishai (2019). Representing Mathematical Concepts Associated With Formulas Using Math Entity Cards. Rochester Institute of Technology.
18. Emily M. Bender and Timnit Gebru and Angelina McMillan-Major and Shmargaret Shmitchell (2021). On the Dangers of Stochastic Parrots: Can Language Models Be Too Big?. FAccT ’21: 2021 ACM Conference on Fairness, Accountability, and Transparency, Virtual Event / Toronto, Canada, March 3-10, 2021.
19. Gavin Nishizawa (2020). Visual Structure Editing of Math Formulas. Rochester Institute of Technology.
20. George Nagy and Sharad Seth (1984). Hierarchical Representation of Optically Scanned Documents. Proc. International Conference on Pattern Recognition.
21. Giovanni Yoko Kristianto and Goran Topic and Akiko Aizawa (2017). Utilizing dependency relationships between math expressions in math IR. Inf. Retr. J..
22. Graf, Peter (1995). Substitution Tree Indexing. Rewriting Techniques and Applications.
23. Guglielmo Faggioli and Laura Dietz and Charles L. A. Clarke and Gianluca Demartini and Matthias Hagen and Claudia Hauff and Noriko Kando and Evangelos Kanoulas and Martin Potthast and Benno Stein and Henning Wachsmuth (2024). Who Determines What Is Relevant? Humans or AI? Why Not Both?. Commun. ACM.
24. Guidi, Ferruccio and Sacerdoti Coen, Claudio (2016). A Survey on Retrieval of Mathematical Knowledge. Mathematics in Computer Science.
25. Hansi Zeng and Chen Luo and Bowen Jin and Sheikh Muhammad Sarwar and Tianxin Wei and Hamed Zamani (2024). Scalable and Effective Generative Information Retrieval. Proceedings of the ACM on Web Conference 2024, WWW 2024, Singapore, May 13-17, 2024.
26. Head, Andrew and Lo, Kyle and Kang, Dongyeop and Fok, Raymond and Skjonsberg, Sam and Weld, Daniel S. and Hearst, Marti A. (2021). Augmenting Scientific Papers with Just-in-Time, Position-Sensitive Definitions of Terms and Symbols. Proceedings of the 2021 CHI Conference on Human Factors in Computing Systems.
27. Hearst, Marti (2009). Search User Interfaces. Cambridge university press.
28. Holmes, Samuel and Moorhead, Anne and Bond, Raymond and Zheng, Huiru and Coates, Vivien and McTear, Michael (2019). Usability Testing of a Healthcare Chatbot: Can we use Conventional Methods to Assess Conversational user Interfaces?. Proc. 31st European Conference on Cognitive Ergonomics.
29. Irene Langkilde and Kevin Knight (1998). Generation that Exploits Corpus-Based Statistical Knowledge. 36th Annual Meeting of the Association for Computational Linguistics and 17th International Conference on Computational Linguistics, COLING-ACL ’98, August 10-14, 1998, Université de Montréal, Montréal, Quebec, Canada. Proceedings of the Conference.
30. Ito, Takumi and Matsuzaki, Takuya and Sato, Satoshi (2017). Coreference Resolution on Math Problem Text in Japanese. Proceedings of the Eighth International Joint Conference on Natural Language Processing (Volume 2: Short Papers).
31. Jaekyu Ha and Haralick, R.M. and Phillips, I.T. (1995). Recursive XY Cut using Bounding Boxes of Connected Components. Proceedings of 3rd International Conference on Document Analysis and Recognition.
32. Jon Almazán and Albert Gordo and Alicia Fornés and Ernest Valveny (2014). Word Spotting and Recognition with Embedded Attributes. IEEE Trans. Pattern Anal. Mach. Intell..
33. Josef B. Baker and Alan P. Sexton and Volker Sorge (2010). Faithful mathematical formula recognition from PDF documents. The Ninth IAPR International Workshop on Document Analysis Systems, DAS 2010, June 9-11, 2010, Boston, Massachusetts, USA.
34. Karen Spärck Jones (1972). A Statistical Interpretation of Term Specificity and its Application in Retrieval. J. Documentation.
35. Keita Del Valle Wangari and Richard Zanibbi and Anurag Agarwal (2014). Discovering real-world use cases for a multimodal math search interface. Proceedings of the 37th international ACM SIGIR conference on Research & development in information retrieval.
36. Kenny Davila and Fei Xu and Srirangaraj Setlur and Venu Govindaraju (2021). FCN-LectureNet: Extractive Summarization of Whiteboard and Chalkboard Lecture Videos. IEEE Access.
37. Kenny Davila and Richard Zanibbi (2017). Whiteboard Video Summarization via Spatio-Temporal Conflict Minimization. 14th IAPR International Conference on Document Analysis and Recognition, ICDAR 2017, Kyoto, Japan, November 9-15, 2017.
38. Kenny Davila and Richard Zanibbi (2018). Visual Search Engine for Handwritten and Typeset Math in Lecture Videos and LATEX Notes. 16th International Conference on Frontiers in Handwriting Recognition, ICFHR 2018, Niagara Falls, NY, USA, August 5-8, 2018.
39. Khattab, Omar and Zaharia, Matei (2020). ColBERT: Efficient and Effective Passage Search via Contextualized Late Interaction over BERT. Proceedings of the 43rd International ACM SIGIR Conference on Research and Development in Information Retrieval.
40. Kohlhase, Michael and Prodescu, Corneliu (2013). MathWebSearch at NTCIR-10.
41. Kohlhase, Michael and Sucan, Ioan (2006). A Search Engine for Mathematical Formulae. Artificial Intelligence and Symbolic Computation.
42. Kristianto, Giovanni Yoko and Aizawa, Akiko and others (2014). Extracting Textual Descriptions of Mathematical Expressions in Scientific Papers. D-Lib Magazine.
43. Kristianto, Giovanni Yoko and Topi\’c, Goran and Aizawa, Akiko (2016). Entity Linking for Mathematical Expressions in Scientific Documents. Digital Libraries: Knowledge, Information, and Data in an Open Access Society.
44. Lai, Viet and Pouran Ben Veyseh, Amir and Dernoncourt, Franck and Nguyen, Thien (2022). SemEval 2022 Task 12: Symlink - Linking Mathematical Symbols to their Descriptions. Proceedings of the 16th International Workshop on Semantic Evaluation (SemEval-2022).
45. Lingfeng Zhong and Jia Wu and Qian Li and Hao Peng and Xindong Wu (2024). A Comprehensive Survey on Automatic Knowledge Graph Construction. ACM Comput. Surv..
46. M. Okamoto and B. Miao (1991). Recognition of Mathematical Expressions by Using the Layout Structures of Symbols. Prof. International Conference on Document Analysis and Recognition.
47. Mansouri, Behrooz and Zanibbi, Richard and Oard, Douglas W. (2019). Characterizing Searches for Mathematical Concepts. 2019 ACM/IEEE Joint Conference on Digital Libraries (JCDL).
48. Matt Langsenkamp and Behrooz Mansouri and Richard Zanibbi (2022). Expanding Spatial Regions and Incorporating IDF for PHOC-Based Math Formula Retrieval at ARQMath-3. Proceedings of the Working Notes of CLEF 2022 - Conference and Labs of the Evaluation Forum, Bologna, Italy, September 5th - to - 8th, 2022.
49. Miller, Bruce R and Youssef, Abdou (2003). Technical Aspects of the Digital Library of Mathematical Functions.
50. Miller, Bruce R. (2013). Three Years of DLMF: Web, Math and Search. Intelligent Computer Mathematics.
51. Nicholas J. Belkin (1980). Anomalous States of Knowledge as a Basis for Information Retrieval. Canadian journal of information science.
52. Norman, Donald A (1988). The Psychology of Everyday Things.. Basic books.
53. Peter Pirolli and Stuart Card (1999). Information Foraging. Psychological Review.
54. Reichenbach, Matthias S and Agarwal, Anurag and Zanibbi, Richard (2014). Rendering expressions to improve accuracy of relevance assessment for math search. Proceedings of the 37th international ACM SIGIR conference on Research & development in information retrieval.
55. Richard Zanibbi and Li Yu (2011). Math Spotting: Retrieving Math in Technical Documents Using Handwritten Query Images. 2011 International Conference on Document Analysis and Recognition, ICDAR 2011, Beijing, China, September 18-21, 2011.
56. Robin Avenoso and Behrooz Mansouri and Richard Zanibbi (2021). XY-PHOC Symbol Location Embeddings for Math Formula Retrieval and Autocompletion. Proceedings of the Working Notes of CLEF 2021 - Conference and Labs of the Evaluation Forum, Bucharest, Romania, September 21st - to - 24th, 2021.
57. Schubotz, Moritz and Grigorev, Alexey and Leich, Marcus and Cohl, Howard S. and Meuschke, Norman and Gipp, Bela and Youssef, Abdou S. and Markl, Volker (2016). Semantification of Identifiers in Mathematics for Better Math Information Retrieval. Proceedings of the 39th International ACM SIGIR Conference on Research and Development in Information Retrieval.
58. Shea Durgin and James Gore and Behrooz Mansouri (2024). MathMex: Search Engine for Math Definitions. Advances in Information Retrieval - 46th European Conference on Information Retrieval, ECIR 2024, Glasgow, UK, March 24-28, 2024, Proceedings, Part V.
59. Sojka, Petr and R\r u\v zi\v cka, Michal and Novotný, V\’\it (2018). MIaS: Math-Aware Retrieval in Digital Mathematical Libraries. Proceedings of the 27th ACM International Conference on Information and Knowledge Management.
60. Stathopoulos, Yiannos and Baker, Simon and Rei, Marek and Teufel, Simone (2018). Variable Typing: Assigning Meaning to Variables in Mathematical Text. Proceedings of the 2018 Conference of the North American Chapter of the Association for Computational Linguistics: Human Language Technologies, Volume 1 (Long Papers).
61. Stephen E. Robertson and Hugo Zaragoza (2009). The Probabilistic Relevance Framework: BM25 and Beyond. Found. Trends Inf. Retr..
62. Stephen E. Robertson and Steve Walker (1994). Some Simple Effective Approximations to the 2-Poisson Model for Probabilistic Weighted Retrieval. Proceedings of the 17th Annual International ACM-SIGIR Conference on Research and Development in Information Retrieval. Dublin, Ireland, 3-6 July 1994 (Special Issue of the SIGIR Forum).
63. Stephen Robertson (2004). Understanding Inverse Document Frequency: On theoretical arguments for IDF. J. Documentation.
64. Takuto Asakura and Yusuke Miyao and Akiko Aizawa and Michael Kohlhase (EasyChair, 2021). MioGatto: A Math Identifier-Oriented Grounding Annotation Tool.
65. Thibault Formal and Benjamin Piwowarski and Stéphane Clinchant (2021). SPLADE: Sparse Lexical and Expansion Model for First Stage Ranking. SIGIR ’21: The 44th International ACM SIGIR Conference on Research and Development in Information Retrieval, Virtual Event, Canada, July 11-15, 2021.
66. Thomas Schellenberg and Bo Yuan and Richard Zanibbi (2012). Layout-Based Substitution Tree Indexing and Retrieval for Mathematical Expressions. Document Recognition and Retrieval XIX, part of the IS&T-SPIE Electronic Imaging Symposium, Burlingame, California, USA, January 25-26, 2012, Proceedings.
67. Truong, T.-N. and Nguyen, C.T. and Zanibbi, R. and Mouchére, H. and Nakagawa, M. (2024). A Survey on Handwritten Mathematical Expression Recognition: The Rise of Encoder-Decoder and GNN Models. Pattern Recognition.
68. White, Ryen W (2016). Interactions with Search Systems. Cambridge University Press.
69. Xiao Wang and Craig Macdonald and Nicola Tonellotto and Iadh Ounis (2023). Reproducibility, Replicability, and Insights into Dense Multi-Representation Retrieval Models: from ColBERT to Col. Proceedings of the 46th International ACM SIGIR Conference on Research and Development in Information Retrieval, SIGIR 2023, Taipei, Taiwan, July 23-27, 2023.
70. Yancarlos Diaz (2021). Introducing Handwriting into a Multimodal LaTeX Formula Editor. Rochester Institute of Technology.
71. Yla R. Tausczik and Aniket Kittur and Robert E. Kraut (2014). Collaborative problem solving: a study of MathOverflow. Computer Supported Cooperative Work, CSCW ’14, Baltimore, MD, USA, February 15-19, 2014.
72. Zanibbi, Richard and Blostein, Dorothea (2012). Recognition and Retrieval of Mathematical Expressions. International Journal on Document Analysis and Recognition (IJDAR).
73. Zhao, Jin and Kan, Min-Yen and Theng, Yin Leng (2008). Math information retrieval: user requirements and prototype implementation. Proceedings of the 8th ACM/IEEE-CS joint conference on Digital libraries - JCDL ’08.
74. Zobel, Justin and Moffat, Alistair (2006). Inverted Files for Text Search Engines. ACM Comput. Surv..
