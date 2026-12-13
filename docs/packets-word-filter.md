# Spelling word filter in Phonics & Sounds packets

Sight & Spell, Word Scramble and Spelling Bee can show the start of a word as a student builds the answer. The first few letters of an ordinary word such as “analysis” or “assistant” may briefly form a vulgar word.

## Teacher controls

- In step 2, automatic picks skip these words by default. When you choose several activities, they draw from the same filtered pool if any of them uses this spelling behavior. The picker filters before filling the list so it can choose a replacement.
- To teach a specific word, type it or select it under **Choose the words yourself**. Check the warning near **Next**. Select **Keep the listed words in this packet** or change the list. Adding a new flagged word prompts a fresh review.
- To allow automatic picks too, clear the **Spelling word filter** checkbox for this packet. You still see a warning for the listed words. Starting over, reloading or reopening a file restores the default.
- Students receive the practice words. The teacher warning and review controls stay in the maker.

The filter checks a limited list of English word beginnings. It cannot predict every combination a student might type or arrange. Choosing to keep a word leaves the existing blocked-word rules intact. Separate checks screen generated starting tiles and wrong answers, including in Missing Letter. Use the preview to check whether the activity suits your students.

## Measured impact on December 12, 2026

These counts use the English maker's recordings and each level selected separately, with no extra sound or pattern requirements. The first visit starts at early kindergarten. “Any level” is the standard vocabulary pool. Levels overlap, so the last row counts each spelling once.

| Level | Available before | Skipped in automatic spelling picks | Available after |
| --- | ---: | ---: | ---: |
| Early kindergarten | 194 | 0 | 194 |
| Late kindergarten | 206 | 0 | 206 |
| Early grade 1 | 845 | 0 | 845 |
| Late grade 1 | 2,573 | 1 | 2,572 |
| Grade 2 | 4,962 | 3 | 4,959 |
| Grade 3+ | 6,715 | 10 | 6,705 |
| Reception | 660 | 0 | 660 |
| Year 1 | 4,266 | 4 | 4,262 |
| Year 2 | 5,639 | 7 | 5,632 |
| Any level | 6,869 | 10 | 6,859 |
| More challenging words | 6,555 | 22 | 6,533 |
| Advanced words | 13,556 | 56 | 13,500 |
| **Distinct words across these pools** | **27,000** | **88** | **26,912** |

The filter removed no activities. The maker offered the same 15 activities before and after the change. A separate recording check already held back Word Families. In a comparison of 504 generated questions across 12 seeds, the new checks changed 24 starting tile orders and 24 sets of wrong letter choices. Every question in that sample remained available.

## Implementation checks

The builder accepts `activities` in `pickWords`. To reproduce the table, pass the maker's recording exclusions (rows with a clip but neither Kokoro nor shard audio), request the entire pool with and without `filterWordStarts: false`, and compare the unique spellings. Use the same level, seed and spelling activities in both runs. The command-line maker accepts `--keep-word-starts` for an explicitly reviewed `--words` list.

Run `npx vitest run tests/packets_word_start_review.test.js tests/packets_rude_strings_2026_12_11.test.js --maxWorkers=1` for the picker, teacher workflow and generated choices.
