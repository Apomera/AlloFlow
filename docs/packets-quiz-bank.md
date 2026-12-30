# Build a standards-tagged exit ticket

Open [Offline Quiz & Paper Exit-Ticket Builder](../packets-quiz-export.html) and expand **Browse the K–12 item bank**. Choose a subject and grade, then select a standard. For example, Grade 3 Math → `3.NF.A.3` opens five fraction questions.

- Open **Choices and answer** to check the key and teaching note. Select **Add to Quiz** for one item or use the button above the list for the visible questions.
- Additions keep existing questions and skip repeated prompts. **Undo addition** reverses the last addition until the question text changes. **Clear filters** only resets the search.
- Select **Review quiz** to edit the lines. A star marks each correct answer. Keep the optional tags with the prompt, as in `[STD:CCSS.MATH.3.NF.A.3] [DOK:1] Which fraction equals 1/2? | 1/4 | 2/6 | 3/8 | *2/4`.
- Save a draft to retain your editable work. The limit is 60 questions per quiz. Select **Teacher scoring** to omit answer keys from student files. The default self-grading file contains its keys.

## Coverage

The [local bank](../packets_quiz_bank.js) contains 290 original English-language questions across 58 standards. Each standard has a five-question set. There are 100 math, 110 language arts and 80 science questions. The picker needs no network or model. It displays a suggested depth of knowledge (DOK) for each question. Choose a level to narrow the list.

| Grade or course | CCSS Math | CCSS ELA | NGSS Science |
| --- | --- | --- | --- |
| K | K.CC.B.5, K.OA.A.2 | RL.K.1, RI.K.1 | K-LS1-1, K-ESS2-1 |
| 1 | 1.OA.A.1, 1.NBT.B.2 | RL.1.3, RI.1.2 | 1-PS4-1, 1-LS3-1 |
| 2 | 2.NBT.B.5, 2.MD.C.8 | RL.2.2, RI.2.3 | 2-PS1-1, 2-LS2-1 |
| 3 | 3.OA.A.3, 3.NF.A.3 | RL.3.3, RI.3.4 | 3-LS4-3, 3-PS2-2 |
| 4 | 4.NBT.B.5, 4.MD.A.3 | RL.4.2, RI.4.5 | 4-PS3-2, 4-ESS2-1 |
| 5 | 5.NF.A.2, 5.MD.C.5 | RL.5.6, RI.5.8 | 5-PS1-2, 5-LS1-1 |
| 6 | 6.RP.A.3, 6.EE.B.7 | RL.6.4, RI.6.2 | MS-LS2-1, MS-PS1-2 |
| 7 | 7.RP.A.2, 7.NS.A.1 | RL.7.3, RI.7.8 | Same 6–8 set |
| 8 | 8.EE.C.7, 8.F.B.4 | RL.8.6, RI.8.5 | Same 6–8 set |
| 9–10 | Algebra 1 | RL.9-10.3, RI.9-10.8 | HS-ESS3-4, HS-LS4-3 |
| 11–12 | Algebra 1 | RL.11-12.5, RI.11-12.6 | Same 9–12 set |
| Algebra 1 | HSA.REI.B.4, HSF.LE.A.1 | — | — |

The codes use compact `CCSS.MATH.`, `CCSS.ELA.` and `NGSS.` prefixes. Compare the selected skills with the original [math standards](https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf), [ELA standards](https://corestandards.org/wp-content/uploads/2023/09/ELA_Standards1.pdf) and [science performance expectations](https://www.nextgenscience.org/sites/default/files/AllTopic.pdf).

## Using the results

These are formative samples of skills. Review local alignment and reading level before use. A short selected-response quiz alone cannot establish mastery of a full standard. Read aloud to beginning readers as appropriate. Pair science items with observations, investigations and explanations.

Depth of knowledge describes the thinking an item calls for. The estimated levels follow [Webb’s framework](https://www.dpi.nc.gov/appendix-2-c-guide-using-webbs-dok-common-core-state-standards-0/download) and [math examples](https://education.ohio.gov/getattachment/Topics/Learning-in-Ohio/Mathematics/Resources-for-Mathematics/Curriculum-and-Instruction-Resources-for-Mathemati/DOKmath_descriptors_by_level.pdf.aspx). The bank has no independent psychometric rating.

| Level | What to listen for in a grade 3 fraction check |
|---|---|
| 1 · Recall or procedure | The learner recognizes two fourths as one half. |
| 2 · Applying a concept | The learner explains why five eighths is more than three eighths when the wholes are equal. |
| 3 · Evaluating reasoning | The learner spots missing evidence in a comparison of two different melons. Ask them to draw a case where the amounts would be equal and one where they would differ. |

Ask for a reason, a drawing or a counterexample before interpreting a correct choice as evidence of the learner’s reasoning.

- Drafts, question-bank CSV, Aiken and saved quiz HTML retain question metadata. Aiken includes tags in the question text, which other tools may display. Printable student pages omit the tags. Teacher HTML and Word keys include them.
- Student Results CSV retains the original 24 columns. The `supports` field carries `std:CODE` and `dok:N`. Sealed QR carries the same metadata where it fits. If compaction would lose the tags, save Results CSV instead.
- When read-aloud is enabled, the quiz uses only a voice the browser identifies as local. The CSV tag `read_aloud` means the option was enabled. Per-question `quiz_audio_started:1` records that the browser reported playback starting. It cannot establish whether a learner listened through the item or benefited. No audio or voice identity is saved.
- [Regression tests](../tests/packets_quiz_bank.test.js) exercise every item through shuffled HTML and returned CSV, independently check numerical answers, and test tagged bank files, teacher scoring, QR, local speech, filters and the offline delivery plan.
