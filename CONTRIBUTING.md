# Contributing to Papel Quiz

A useful report can be as simple as a sentence about what went wrong while preparing a real quiz.

## Teachers and testers

Open an issue describing the task, browser, device and steps. Include what you expected and what happened. For print problems, mention the paper size, scale and whether the two-copy option was on. For a question correction, include the starter set, question, proposed change and reasoning. Share only content you have permission to share.

Use fictional examples. Omit student names, grades, contact details, private assessments and identifying screenshots.

## Making a change

1. Reproduce the problem using the smallest example you can.
2. Keep the change focused. Preserve the ability to open the project offline without installing any packages.
3. For question edits, use the item function in quiz.js. Supply four choices and the correct letter. Explain the science without referring to a particular letter, since options can move.
4. Update the expected key in quiz.test.js if a reviewed question change alters it. Run the tests described in the README and the checks below.
5. In your pull request, explain what changed, why it matters and which checks you ran.

## Quick checks before a release

- [ ] Extract a fresh copy and open index.html with the internet disconnected.
- [ ] Confirm that the default student copy has four questions. The matching key before shuffling should read B, D, A, C.
- [ ] Choose Shuffle choices. Confirm that the cyclist question still marks 5 m/s as correct.
- [ ] Edit an item, add a new one, then remove it. Confirm that numbers and totals update.
- [ ] Save a quiz, load another starter and open the saved file. Check that the edits and answer letters are restored.
- [ ] Preview the student printout on A4. Confirm there are no correct-answer marks, explanations, edit controls or extra blank pages.
- [ ] Preview the teacher key separately. Verify each answer against the printed student copy.
- [ ] Try two short copies on one sheet. Check for clipping or overlapping material at the cut line.
- [ ] Try a long quiz and check page breaks. Record the device and browser if you see a problem.
