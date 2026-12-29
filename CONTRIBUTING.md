# Contributing to Papel Quiz

Teachers, students and developers can help by reporting a confusing question, checking a graph, improving a translation or fixing a bug. A short, reproducible observation is useful on its own.

## Try a classroom task

Ask a fellow teacher to use the app with the fictional example. Have them adapt an item, print a student PDF, locate the matching key, and identify the most missed item. Ask which step slowed them down and what would make it clearer.

Use [Issues](https://github.com/spritedekup-dot/papel-quiz/issues) to record a specific problem. Remove identifying details. Never upload actual response sheets, names, grades, student work or school records.

```text
Short title
Browser and device
App version and starter topic
Steps using fictional data
What I expected
What happened
Suggested improvement
```

## Add a question

1. Write an original prompt with one defensible answer, three plausible distractors and a short explanation. Check units, vocabulary, graph labels and numerical precision.
2. Match the intended skill to the classroom task. Explain the proposed Bloom level in the pull request. Cite an appropriate educational reference for any disputed content.
3. In `science.js` append an item to a topic after its six starter items. The first code digit is the zero-based objective index. The second is the zero-based level in `levels`. Three-digit codes without text refer to legacy questions by the third digit.
4. Follow the pipe-separated order below. Do not use pipes inside the fields. Avoid choice letters in the question, as answer positions can move.

```text
02|A walker travels 30 m in 10 s. What is the average speed?|1 m/s|2 m/s|3 m/s|4 m/s|C|Divide distance by elapsed time.
```

Keep at least one additional practice question for each starter objective. Update the bank counts in tests and documentation after adding items. Changes to a starter may require updating the example responses and expected keys.

## Verify a change

Run `node --test quiz.test.js assessment.test.js`. Check for clear feedback when a response is malformed. Open the editor with the keyboard, switch both forms, print to A4 PDF and confirm that the student copy does not reveal the key. Save and reopen a quiz offline. Confirm that the imported file keeps the same form keys.

Keep the app usable with no remote fonts, dependencies, tracking or backend. Describe the change and checks in your pull request. Submissions must be yours to share under the MIT License.
