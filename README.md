# Papel Quiz

**Plan a science quiz, print two forms and decide what to reteach.** Papel Quiz is a free, MIT-licensed assessment tool for teachers and student teachers working with paper tests, shared devices or unreliable internet.

[Open the GitHub Pages site](https://spritedekup-dot.github.io/papel-quiz/) · [Download a release](https://github.com/spritedekup-dot/papel-quiz/releases) · [Report a problem](https://github.com/spritedekup-dot/papel-quiz/issues) · [Help improve the project](CONTRIBUTING.md)

## Run it offline

Extract the source ZIP, keep the files together and open **index.html** in a recent desktop browser. An optional standalone **Papel-Quiz-Offline.html** works on its own. No account, server, build step, third-party packages or internet connection is required for either local copy.

## Try a complete lesson in three minutes

1. Open the default **Forces and motion** quiz. It includes a distance graph. Use the pencil to edit an item or its learning objective. Keep the defaults for this walkthrough.
2. Open **Blueprint**. Three objectives have 30 minutes each. The Table of Specifications assigns two items per objective. Try 60 minutes for *Calculate speed* to see the targets change.
3. Return to **Quiz editor**. Switch between **Student copy** and **Answer key**, then compare forms A and B. The choices move while question numbers stay fixed.
4. Under **Item analysis**, select **Try sample class**. The 12 fictional papers have a mean score of 3.83 out of 6. Six papers answer the graph question correctly. Inspect Q2 and see which alternatives were chosen.
5. With the illustrative 70% review threshold, four items fall below the target. **Save practice quiz** creates a three-question file, one for each affected objective. Choose **Open** to review it. The example contains no real class data.

## Before giving a quiz

- Choose a six-item starter, a blank quiz, or a mix from the searchable bank of **90 questions**. A quiz supports up to 50 multiple-choice items. Each has four choices and a single correct answer.
- The nine topics are forces and motion, mixtures and solutions, food chains, the water cycle, heat and temperature, cells and systems, Earth and rocks, light and sound, and scientific investigations.
- Adapt the vocabulary, Bloom labels and objectives to your own lesson. These examples are general science practice material. They have no official curriculum endorsement or field validation. Review every key and graph before classroom use.
- Edit a line graph with 2–9 integer y-values. The horizontal axis starts at 0 and advances one unit at a time. Use a table or another resource for uneven intervals.
- **Save quiz** downloads editable JSON, including correct answers, explanations and teaching minutes. Keep it private. The app opens original v0.1.0 files. It does not autosave or include class responses in a quiz file.
- Select **Print quiz** and choose a form and copy. Print each required form separately. Choose A4 portrait, turn off browser headers and footers, and inspect the PDF preview. Two copies per sheet are available for short quizzes that fit.
- Both forms display the same six-character revision. This helps identify a set of questions and keys. Save the matching quiz before printing and keep it with the teacher key. Editing the wording, choices, graph or key can change the revision. Shuffle before printing. Avoid choices such as “all of the above” or references to letters that move. The editor uses Form A order.

## Score the papers

Open the exact saved quiz used for printing. In **Item analysis**, enter one row per paper. For the unchanged default quiz, these two rows each score 6/6.

```text
A:BBDACC
B:ADBCDA
```

Use a dash for each skipped answer. For example, `A:B-DACC` scores 5/6. You can also import a CSV with one form column followed by one answer column per question. Use the downloadable template or [fictional-class.csv](fictional-class.csv) for the unchanged **Forces and motion** quiz. The file contains invented answers solely for practice. Clear the sample before entering your own data.

```csv
Form,Q1,Q2,Q3,Q4,Q5,Q6
A,B,B,D,A,C,C
B,A,D,B,C,D,A
```

Use anonymous answers only. Keep names, identifying codes, school records and individual scores out of public issues and commits. Scoring runs in the browser. Opening another quiz or closing the tab can clear the responses. Keep your original paper or local input file if you need to score again. Exported analysis contains aggregate results and answer keys. Store it privately.

## Reading the results

| Measure | Calculation and use |
| --- | --- |
| Planned items | Minutes spent on one listed objective divided by total minutes, multiplied by quiz length. Whole items are assigned by largest remainders. Ties follow row order. Only objectives already represented appear. |
| Actual items | The count for that objective. Cells under a Bloom level list item numbers. Remember through Evaluate are suggestions. Use a performance task to assess creation. |
| Correct percentage | Correct answers divided by all papers, including blanks. Each item has one point. The review threshold uses unrounded percentages and can be changed. |
| Choice counts | Form B answers are matched to the original options before counting. Look for common wrong answers and check wording before interpreting a misconception. |
| Item-rest correlation | Pearson correlation between a 0/1 item score and the score on the remaining items. A dash appears with fewer than three papers or no variation in either score. Small samples are unstable. A negative value is a reason to check the item, key and response entry. |
| Follow-up practice | One item per objective with any question below the chosen threshold. An unused bank item with the same objective is preferred. A custom objective without alternatives can reuse an existing item. |

The tool supports classroom reflection. A single percentage or correlation should never decide a learner’s grade or placement. Neither form is a separately calibrated test.

## Development

Use Node.js 20 or newer for local tests and the optional single-file export.

```sh
node --test quiz.test.js assessment.test.js
node build-offline.js
```

- `quiz.js` contains the original questions, validation and shuffle logic.
- `science.js` contains the extended bank, objectives and graph data.
- `assessment.js` handles file normalization, forms, scoring, blueprint targets and practice selection.
- `app.js`, `style.css` and `index.html` provide the interface and print views.

GitHub Pages can serve the repository root directly. To contribute, see [CONTRIBUTING.md](CONTRIBUTING.md). Changes are recorded in [CHANGELOG.md](CHANGELOG.md). Code and included questions are available under the [MIT License](LICENSE).
