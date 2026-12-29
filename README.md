# Papel Quiz

Make a paper science quiz and a separate teacher key, even without an internet connection. Choose a starter set, adapt it for your class, and print either view. Short quizzes can fit twice on one A4 sheet.

## Try it in two minutes

1. Download the source ZIP and extract it. Open **index.html** in a recent desktop browser. Keep the extracted files together.
2. Start with **Forces and motion** or choose another set under **Start from**. A blank quiz is also available.
3. Click the pencil beside a question. Edit the question and its choices, select the correct answer and click **Apply**. Use **Add question** to write your own.
4. Select **Student copy** and **Print quiz**. Choose A4 portrait and review the print preview. You can also save the printout as a PDF.
5. Switch to **Answer key** and choose **Print key**. If you shuffle the choices, print both versions again so the key matches.
6. Use **Save quiz** to download an editable JSON file. **Open** loads a saved quiz. The browser does not keep a copy of your edits after the page closes.

**Keep the JSON file with the teacher.** It includes correct answers and explanations. Share only the student printout with learners.

## What is included

| Starter set | Main ideas |
| --- | --- |
| Forces and motion | Speed, net force, direction and velocity |
| Mixtures and solutions | Solutes, filtration, evaporation and uniform mixtures |
| Food chains | Producers, energy flow, predation and decomposition |
| The water cycle | Evaporation, condensation, precipitation and runoff |

Each starter contains four original practice items. Review them against your own lesson objectives. These are independent examples and carry no official curriculum endorsement.

## Classroom notes

- Each question has four different choices and one correct answer. A quiz can hold up to 50 questions, worth one point each.
- For a quick exit ticket, remove extra items and choose **Two copies per A4 sheet**. If the compact version is too long, the tool disables that option. Check the final preview on your device. Use A4 portrait, default margins and no browser headers or footers.
- You can type your own directions, such as “Bilugan ang titik ng tamang sagot sa bawat tanong.”
- The tool has no account system, remote storage or analytics. Use a general class label and leave personal student data out of quiz files and public reports.

## How to help

Teachers can suggest a clearer question, report a printing problem or describe a feature they would use. See [CONTRIBUTING.md](CONTRIBUTING.md) for ways to help and a print checklist.

## Project files

| File | Purpose |
| --- | --- |
| index.html | Main page and question editor |
| style.css | Screen and A4 print layouts |
| quiz.js | Starter questions, validation and shuffling |
| app.js | Editing, print views, file saving and loading |
| quiz.test.js | Automated tests for quiz data and answer keys |

No build step or packages are required. If you have Node.js 20 or newer, run the checks in this folder.

```sh
node --test quiz.test.js
```

The initial code and exercise drafts were prepared with AI assistance. Review questions and answer keys before classroom use.

## License

[MIT](LICENSE)
