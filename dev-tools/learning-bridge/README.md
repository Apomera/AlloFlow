# Portland Learning Lab

This local prototype combines a student practice library, educator tools and a district walkthrough. Use fictional work for the pitch. Keep the full release on an educator device or behind school-managed access. **Switching views does not restrict access.** Share the separate student site or a student activity.

## Start the pitch

Choose **District preview → Tour** or open the educator site's `index.html#district-tour`. On narrow screens use the sliders button in the header. **Print pilot overview** makes a one-page proposal. At the end of the tour, **Print staff packet** includes that proposal, a blank classroom check-in and a hosting guide for IT. All pages use the school name and colors applied in Branding.

The suggested two-week trial is a proposal for discussion. Use one comparable routine each week. Keep usual supports available and count one outcome per learner for each step reached. The class check-in has no names or individual records. Use the counts to decide which step to change. Check academic learning separately.

1. **Plan a bus trip** opens a complete practice activity in a new tab. Choose a fictional code name. Ask which trip would arrive on time.
2. **Teach M15** opens the subtraction lesson. Project **Open class display** and model 32 − 5. Use **Try worksheet** to open the first guided problem, 31 − 8. **Try a fictional class for M15** and the tour’s **Review math work** open three fictional returns. Look at a saved model, use **Back to files**, then choose **Teach together**. Only show the fresh class view. Keep teacher controls private.
3. **Try Word Sounds** opens the recording preview. Select a language, switch between blending and rhyming and press Play. Try **Play slower**, **Larger text** or **Hide translation**. Open all 12 questions or choose **Send this practice home**. The practice words stay in English.
4. **Choose activities** takes you to the weekly selections. Choose **Send all three home** for a ZIP with an optional bilingual start page.

Use **Educators → Full tools** for the Packets makers, class tools and results. Students and families start with 47 full activities. The Edition 42 build also has 18 math lessons with matching worksheets and 23 additional interactive and printable sets. Short sample activities are in a separate section.

## Follow one math skill through the week

1. Open **Educators → Math Studio → Teach one skill**. Each of the 18 skills has a short label such as M15. The notes give a model, questions to ask, responses to look for, an independent problem and a question to try later. **See the five worksheet problems** shows the exact student questions with answers closed. Live practice and the worksheet use different numbers after the opening model. **Print teaching guide** creates a private one-page guide for that lesson with the first worksheet question and the exit check at the bottom. Print the full set under **Teacher files and worksheet options**.
2. **Open class display** launches the real Studio board at that skill. Use the arrow keys to move through the slides and Escape to blank the board. The **Small group** link is a private guide. Use **Teacher files and worksheet options** for an editable copy, the key and the original setup.
3. Give students the short label or use **Feature this lesson**. On a hosted student site, a relative link like `index.html#math/M15` opens the lesson directly. Only share the student site address. The educator site is private even in its Students view.
4. Choose **Math lessons** on the student site. Search also accepts the lesson number or a translated title. **Start the lesson**, **Compare two problems** and **Try a story problem** launch independent practice. None of these sends work. **Open worksheet** uses the same model, two guided problems, two independent problems and an exit check. There is a printable copy.
5. **Send lesson home** downloads a ZIP with a start page, the full guided lesson, the worksheet and its printable copy. Extract everything and open `Start-here.html`. Choose a home language before downloading or printing. The start page has its own larger text and translation switches. Optional directions and lesson names are drafts. The lesson content and worksheet stay in English.
6. On the worksheet, **Save my work** creates a My-math HTML that reopens with the work. **Save answers only** creates a smaller JSON. Reopen the original blank worksheet and choose **Open saved work** to continue from JSON. Both formats include any name, date, steps and requests the learner entered. Return just the latest copy through the school's approved channel.

For a multilingual class, select **Send lesson home → Download all 23 languages**. Send the same small ZIP to everyone. The opening page has a language menu, larger text and a translation switch. Each family opens the same three student files. This version includes English and 22 optional written translations. It contains no teacher setup or key and needs no remote voice or account. The language choice stays in the local page. A single-language ZIP is still available through **Download family ZIP**.

## Make a student site without a build

1. In the educator copy, choose **Educators → Full tools → Choose three activities for the week**. Set the three selections and optionally choose one featured math lesson. A preview stays in this tab. The weekly family ZIP covers the three activities. For the lesson ZIP, use **Send lesson home** in Math Studio.
2. Open **District preview → Branding**. Enter the school name, organization, optional location and palette. **Download student site** creates `Student-library.zip` locally with the whole practice library and your selections. **Export design** saves the smaller settings file for a future build.
3. Extract the ZIP. Open `index.html` to try the student copy offline. For hosting, give IT only the extracted student folder. Keep relative paths, including `practice/`, `math-studio/Students/` and `math-lessons/Students/`. Serve HTML, JavaScript, JSON, SVG and CSS as static files. Use a stable school-approved address and keep the last working ZIP for rollback.
4. To change the selection on the hosted site, choose **Update the school site → Download featured.json** under the weekly picker. Have the site manager replace that one file. The library checks its own site on open, including on return from browser page cache. Use three different activity IDs from the catalog. The optional `mathLesson` is a local skill ID such as `unbundle`. An invalid update leaves the current selection in place. Do not cache this file indefinitely. Extracted offline copies keep their packaged selection.

The student exporter uses a fixed set of public assets and the original activity files. It excludes the educator interface, private Studio files, teacher keys, setups and saved student responses. Practice files can include local feedback and answers for self-checking. Use them for practice only. Students choose **Save my work** and return the new file through a school-approved channel.

## Language and reading options

The library offers English and 22 optional home languages for titles, subject filters, key actions and home instructions. Search recognizes translated titles, including the 18 math lessons and 23 numbered worksheets. The worksheet picker shows the translated title while keeping the English name and number visible below it. **Larger text** enlarges the library and home instructions independently of the translation toggle. The student edition puts these controls in its header. The home guide can read directions aloud when a matching local browser voice is available.

Word Sounds includes recorded directions in all 22 home languages. The eight additions are Ukrainian, Russian, Hindi, Bengali, Urdu, Nepali, Korean and Tagalog. Each pack contains 48 cues. **Educators → Full tools → Word Sounds** opens the full maker. On the last step, choose a home language and check **Say the directions in** that language. The maker fetches the selected recording bank. A student practice file includes only the cues it needs. In the library, changing the audio language works independently of hiding the text. Other activities have their own controls. Students may need to select their language inside the activity. English remains the language of the questions, lessons and most teacher tools. Review draft text and audio with fluent speakers before classroom use.

For one Word Sounds class, choose **Educators → Full tools**, search for “rhyming” and select **Add family directions**. **Download all 23 languages** makes one class ZIP of about 73 MB. Use **Choose fewer languages for a smaller file** and select just the recordings the group needs. Extract the entire folder, then open `Start-here.html`. Families pick a language on their own device. The static menu opens the original activity with the matching directions. No roster or teacher material is included. The smaller **Download family ZIP** still sends just one activity.

## Build the educator copy

Run `node dev-tools/learning-bridge/build.cjs <new-output-folder>` from the project root. Use a fresh folder outside the checkout. The build reuses the Packets site builder and writes its own index, static assets and updated file hashes only inside that release. Edit brands.json to change names, organizations and colors. The first entry is the default.

For a local preview, run `python -m http.server 41874 --bind 127.0.0.1 --directory "<output-folder>"` and open http://127.0.0.1:41874/. Directly opening index.html works for the home demo. Tools that fetch files need HTTP. The Word Sounds builder uses FFmpeg when installed and falls back to existing WebM clips otherwise.

For a compressed student ZIP and an extracted copy, choose a fresh folder outside both the checkout and the educator folder.

```powershell
node dev-tools/learning-bridge/verify-release.cjs "<educator-folder>"
node dev-tools/learning-bridge/student-site.cjs "<educator-folder>" "<new-student-folder>" --zip
```

To prepare optional speaker review materials, run `node dev-tools/learning-bridge/listening-sheets.cjs "<educator-folder>" "<new-review-folder>"`. Keep this folder separate from both sites. Open `index.html` for a directory or share just one `Word-Sounds-xx.html` with a reviewer. It contains that language’s 48 actual recordings, the English prompts and the current draft text. Notes can be saved as a local text file and include the recording bank’s SHA-256 hash. No marks are submitted or applied automatically.

By default every file gets its own copy. On the same volume you can add `--reuse-media "<read-only-Lab-folder>"` to share disk space for identical, verified media from a previous immutable build. Keep the builds read-only. Editing the contents of a hard-linked file in place affects both folders. Leave this option off for mutable sources.

## Optional Math Intervention Studio

Open **Educators → Math Studio → Ready-made worksheets**. Choose the set by number and name. W01 Try first and W02 Teach and fade share a worksheet code but have different supports. The classroom number identifies a library choice. Never use it to validate saved work. Download student HTML saves the original blank worksheet. Open printable copy and Open answer key use separate files. Edit or review this set opens the matching sample in a new tab. If you changed the setup, restore your saved teacher setup before reviewing responses.

Try **Teach one skill → M15 → Choose follow-up practice**. If the trade changed the total, use W07 Trade a ten. If the student trades every time, use W14 to compare examples. Use W20 to explain a choice or W21 to try a trade across a zero. For W22, compare 617 − 108 with 607 − 108. Ask which place can supply a ten. On W23, follow the exchanges through two zeros in 5,002 − 1,267. Ask students to show why the amount stays 5,002 during each trade. Start with the student’s own explanation. The same numbers appear on the separate student site. A student can type `W07` into search. To link to a specific set on that site, append `#math/W07` to the student URL. For a full lesson, append `#math/M15`. Only share the student site address.

The ready-made catalog is read as JSON. For Editions 37, 40 and 42, the builder checks the SHA-256 hashes of Start.html and Worksheets.html, then uses the verified editor in an offline, isolated Chrome page under Playwright. It runs the native lesson planner and file writers with fixed example numbers. This avoids depending on another session's changing source. The original Studio files stay intact. The new worksheets and private keys live under `math-lessons/`. Other editions keep the established catalog workflow until the integration has been tested.

Use a completed, validated Studio output folder from the math team. Keep the original release intact. Build into a fresh folder and test both file and HTTP navigation before switching a launcher.

```powershell
node dev-tools/learning-bridge/build.cjs "<new-output-folder>" --math-studio "<validated-studio-folder>"
node dev-tools/learning-bridge/verify-release.cjs "<new-output-folder>" "<validated-studio-folder>"
node dev-tools/learning-bridge/studio-smoke.cjs "<new-output-folder>" "http://127.0.0.1:41874/"
```

Serve the same output folder on the indicated port for the last command. A custom design JSON may precede the flag. Without the flag the Lab build has no Studio links or dependencies. A new Studio release requires a fresh build and test. The import preserves the Studio hierarchy under math-studio/ and records each file in the Lab manifest. Avoid adding personal work, saved setups or student submissions to a distribution folder.

**Educators → Review work → Review Studio work** accepts up to 40 saved My-math HTML files at a time in the companion for Editions 18, 19, 37, 40 and 42. Editions 37, 40 and 42 also accept the answers JSON. Edition 42 writes teacher setups in `alloflow-math-worksheet/24`. Edition 40 uses version 22. Saved responses still use `math-work/1`. Studio reads the place-value cells, including rows with different numbers of cells. It reads inert text with Studio's return reader. The original files stay unchanged. Matching uses the worksheet code, version and support ID. Add the original private teacher setup JSON for a custom set. Other Studio releases open the native editor.

Counts refer to files. Remove older saves before interpreting a pattern. Identical files with the same name count once. The desk flags matching work across file formats and counts it once for group teaching unless you confirm different learners. **Work without an answer** includes written steps, partial responses or a saved model on a problem with no final answer. **See files** filters to a shared problem. These observations do not establish mastery. Show filenames only in private and clear the list when finished.

Native Studio Packets checks and practice files can use the Packets opener. For custom Studio digital worksheets, open the student HTML directly in a browser. Keep the teacher setup JSON private. In the Studio worksheet editor, load the matching setup and choose Review student work to read the returned My-math HTML. These files do not automatically feed Packets Results.

### Update only the math tools

Use this option if the current Lab and Packets already work together and the team has supplied a newer, supported Studio release. Use an untouched local educator build. The command verifies the old manifest, keeps the Packets snapshot, activity files, school design and weekly picks, then regenerates the math tools, teaching guides, review desk and student exporter in a new folder. If the Lab controls changed, run a full build to bring the new controls across together. The update does not publish anything.

```powershell
node dev-tools/learning-bridge/build.cjs "<new-educator-folder>" --from-lab "<old-educator-folder>" --math-studio "<new-Studio-release>"
node dev-tools/learning-bridge/verify-release.cjs "<new-educator-folder>" "<new-Studio-release>"
node dev-tools/learning-bridge/upgrade-smoke.cjs "<old-educator-folder>" "<new-educator-folder>"
node dev-tools/learning-bridge/student-site.cjs "<new-educator-folder>" "<new-student-folder>" --zip
```

For read-only local builds on the same drive, add `--reuse-media "<old-educator-folder>"` to the update command to share unchanged media and practice files. The student command can take `--reuse-practice "<old-student-folder>"` after `--zip` to reuse only byte-identical public activities. These optional hard links share file contents with the previous folder. Keep both folders read-only. Exported ZIPs always contain complete independent copies. Run the other release checks before switching the local launcher.

## Educator walkthrough

Try on your own starts a fresh problem without the picture. Show the model reveals a visual clue. Work through the steps uses the same numbers and returns to the question for another try. New problem draws from a shuffled set of 23 addition problems or 30 equations. Back to lesson restores the original examples. The sets last only while the page is open.

Students can open Math and choose Make ten or Balance an equation. For the first three steps in each example, enter a whole number and press Enter or Check. Show a clue highlights the relevant parts of the picture. The teacher can advance without entering an answer. Responses are temporary, ungraded and separate from downloadable practice files.

For Make ten to add or Solve two-step equations, choose Teach with a visual model. Pause at each prompt before advancing. Back revisits a step and Start over returns to the first example. Print model worksheet gives students both starting diagrams, with room to draw and explain their reasoning. Keep the independent exit ticket for afterward.

Each of the four goals offers Core practice, More support and New challenge. Choose a follow-up using the work you observe. Switching goals resets the selection to Core practice. Student files use activity titles without support labels.

Open Print practice sheets and answer keys to print the selected activity or all three for the current goal. Print student pages and teacher keys separately. Each teacher key gives the printed choice letters, answer text and a worked explanation. The digital player can reorder choices. Changing activities resets printing to the selected activity and leaves the lesson and exit ticket unchanged.

Choose **Educators → Lesson planner** and select a teaching goal. Model the first example, work through the second together, then print the student exit ticket. Print the teacher guide separately for the answer key and follow-up prompts. The tab remembers the selected goal when session storage is available. The planner collects no student responses.

Each goal has a ready-made HTML download generated by the Packets math facts or read-along builder. The full tools remain separate and retain their own settings. To demonstrate a return, select Solve two-step equations, download the practice file and open it offline with a fictional code name. Complete the ticket booth questions and choose Save my work. Import that CSV under Review returned files and choose One student. The read-along is ungraded. Use the separate paper ticket to assess reasoning.

## Suggested pitch credits

**Aaron Pomeranz, PsyD**
School Psychologist · Creator and Developer

**Michael Boyd**
Special Education Coordinator, Portland High School · Project Contributor

Suggested introduction for Aaron

> I created Portland Learning Lab to help students practice at school and at home. I’m grateful to Michael Boyd for bringing his perspective as Portland High’s Special Education Coordinator to the project. Together, we’d like to hear what would make it useful in your classrooms.

Confirm Michael’s preferred credit before publishing. His role is listed in the [Portland Public Schools high school directory](https://www.portlandschools.org/department/enrollment/transition-to-high-school).

## More ways to demonstrate a lesson

For **Math → Compare two plans**, ask students which bike rental they would choose for one hour. Have them predict when the cheaper option will change, then use the hour buttons to compare costs. A solid line represents A and a dashed line represents B. Both prices reach $10 at three hours. Ask students why the plan with the higher starting fee becomes cheaper on longer rides. The practice and exit ticket deliberately use different prices. All rental prices in these activities are fictional.

For **Math → Graph a linear relationship**, start with zero hours. Ask what the rental costs before the bike moves. Choose a different hour in the table and trace its point across to the cost axis. Predict what will change with a $2 starting fee and a $3 hourly rate, then use the two guided choices to plot the new points. The prices are fictional.

The graph and table are interactive in the live site. The offline HTML uses a text description with ordered pairs. The printed practice sheet includes the model graph. The exit ticket has two blank grids for independent plotting. Use the answers in the lesson guide to check the plotted points.

For high school algebra, choose **Math → Solve two-step equations**. Ask what each side of the ticket equation represents. Show how subtracting the same fee from both sides keeps them equal. During the guided example, ask why crossing out the fee on just one side changes the equation. Finish by substituting the solution into the original equation. This uses solved examples and equation structure from the [What Works Clearinghouse algebra guide](https://ies.ed.gov/ncee/wwc/PracticeGuide/20).

Open **Strategy in another language** for an optional reminder in one of 22 home languages. Its language and visibility follow the student through the live math stages. Lab number fields accept Arabic, Persian, Devanagari, Bengali and full-width digits, including the Arabic decimal separator where a decimal is allowed. This short draft reminder is distinct from the take-home directions. The full teaching sequence and exercises remain in English. Have a fluent speaker review the translated text before classroom use.

For literacy, choose **Words & sounds → Blend sounds**. Play the three sounds, then reveal the letters and replay a single sound. In *fish*, the final two letters represent one sound. **Find a rhyme** lets students listen for matching endings. **Hear translated directions** leads directly into blending. The English practice clips come from the project’s phoneme and Kokoro word banks.

In **Reading**, select **Make an inference**. Ask what might explain the change in attendance at the repair café. Choose **Show evidence** to highlight the relevant sentences. Ask why a single busy evening leaves some uncertainty. **Find the main idea** applies the same approach to a student council project.

Both lessons have **Take home** options. The offline reading player includes the text, three questions, optional translated directions and help after errors. The site offers more detailed explanations. Print the teacher key separately from the student copy. It identifies each answer by text because the offline player may reorder choices. The key is accessible to anyone with the site, so use it for practice only.

The activities draw on guidance about [connecting speech sounds to letters](https://ies.ed.gov/ncee/wwc/PracticeGuide/21) and [asking questions and identifying the gist](https://ies.ed.gov/ncee/wwc/PracticeGuide/29). They provide short practice opportunities and have not been validated as assessments.

For math, open **Educators → Lesson planner → Explore more math lessons** or **Students → Short lessons → Math**. Model the strategy one step at a time. Have students explain their choice during the two guided decisions. Use the next three problems for practice with corrective feedback. Then ask them to enter an answer without choices and explain how they checked it. The two application problems can also be printed under **Take home → Print exit ticket**. Print the lesson guide separately for the teaching prompts and solutions. The live lesson and these two pages are in English. The interactive lesson is untimed, and students can skip the demonstration.

From any math problem, choose **Take home**. The offline practice file uses the Read-Along player for worked examples, hints and three questions. The visual model is on the site and worksheet. Print the teacher key separately for correct amounts, equations and prompts. The key uses answer values because the offline choices can appear in a different order. The home-language selection translates the directions. Problems and hints stay in English.

The design draws on What Works Clearinghouse guidance on [worked examples and independent practice](https://ies.ed.gov/ncee/wwc/PracticeGuide/1), [representations and number lines in elementary intervention](https://ies.ed.gov/ncee/wwc/PracticeGuide/26) and [monitoring and reflecting on problem solving in grades 4–8](https://ies.ed.gov/ncee/wwc/PracticeGuide/16). These guides inform the teaching approach. The pilot activities have not been evaluated for effectiveness.

For a PHS audience, start with **Check the headline**. Ask whether the largest travel group must be a majority. Choose car first to see the hint. The four answers are bus, 21, under and misleading. Invite a student to rewrite the headline before comparing it with the editor’s version. The survey is fictional. Closing the lesson clears the draft. Use **Take home** beside this lesson for four offline questions or print a worksheet with a space to write. The graph, coaching and headline editor are part of the live activity.

1. Open **Words & sounds**. Play a direction, change the language and hide the text. Explain that the English learning target stays the same. The samples await fluent-speaker review.
2. Try **A day on Casco Bay**. Choose bus, then ferry. A learner gets another try without losing their place. The remaining answers are wings and dock.
3. Choose **Take home** beside the Casco Bay story. Pick a story and a home language. Save an offline file and open it through **Open a practice file**. Use **Print or save PDF** for paper. The words students practice stay in English. The translated directions are drafts. Each copy keeps the story and directions selected when it was made.
4. In **District preview** choose **Branding** and try Bulldog Learning Lab or enter your own school name. Apply it. Open **Updates**, apply the collection and try Eastern Promenade. Use **Restore original** to undo it.
5. Ask which school, activity and home languages would make the best starting point for a small pilot.

## Reusing a design and updating a story

Choose **Export design**. Pass the downloaded file as the second argument to `node dev-tools/learning-bridge/build.cjs <new-output-folder> <lab-design.json>`. The new build uses the exported name, organization, location, palette and featured activities. The preview controls change only your current tab.

The hosted preview checks its own reading.json on page load. Review mode offers a newer story. Automatic mode applies it. Manual mode waits for **Check now**. The last accepted story survives reloads in the tab when session storage is available. Restoring the original switches to manual. Opening index.html directly uses the bundled example.

To prepare a release, edit reading.json in the source, increment its integer revision, and rebuild in a fresh folder. Include a title and up to 12 rows. Each row has a sentence containing four underscores, the correct answer, then two distinct alternatives. Keep the hosting address stable across releases. Run `node dev-tools/learning-bridge/smoke.cjs` against a fresh default build on port 41874 to test with Chrome.

## Release checks

From the project root, point the first loopback server at the educator folder and a second one on port 41875 at the student folder. Run the browser checks one at a time. Each named suite opens the local files and the supplied server address. Leave out the Studio, review, class and math checks for a build without Studio. The class, math and handoff checks are for Editions 37, 40 and 42. The recording check uses the loopback site and 22 real Word Sounds downloads with fictional practice. It decodes all 1,056 recordings locally, checks which bank the maker fetched and starts each practice file offline. It checks playback of a direction from the selected bank with the translation switch available. Fluent speakers still need to assess wording and pronunciation.

```powershell
$lab = "<educator-folder>"
$students = "<student-folder>"
$base = "http://127.0.0.1:41874/"
node dev-tools/learning-bridge/smoke.cjs $base
foreach ($check in "pitch","workspace","library","featured","studio","review","language","recording","sound-class","class") {
  node "dev-tools/learning-bridge/$check-smoke.cjs" $lab $base
  if ($LASTEXITCODE) { throw "Check failed for $check" }
}
node dev-tools/learning-bridge/district-smoke.cjs $lab $students $base
node dev-tools/learning-bridge/math-smoke.cjs $lab $students $base
node dev-tools/learning-bridge/handoff-smoke.cjs $lab $students $base
node dev-tools/learning-bridge/student-smoke.cjs $lab $students "http://127.0.0.1:41875/"
```

When replacing an existing math build, first run `node dev-tools/learning-bridge/upgrade-smoke.cjs "<previous-educator-folder>" "<new-educator-folder>"` on your two local Lab builds. It creates fictional work from the older blank worksheets and checks the newer review desk offline. A changed assignment identity or support needs review before a switch. Keep the older educator copy available for its original worksheets. There are 35 sets from Edition 37 and 39 from Edition 40, including two that share a code.

The December 12, 2026 Portland build includes 47 activities across 69 practice files, 18 lessons with matching worksheets, 23 additional worksheet pairs and 232 original Edition 42 files. The separate student site has 221 files. The release checks compare hashes, the original Studio bytes, browser and CLI exports, student-only file paths, mobile layouts, printed pages, recorded prompts and fictional returns. These checks do not replace review by teachers, fluent speakers or district IT.

## Scope

This is an independent concept for discussion. The themes share Portland artwork and content. Some existing tools retain AlloFlow references. Hosted updates cover the featured selections and an optional story in the educator preview. There is no district deployment, automatic software distribution or student-data synchronization.
