const {test} = require('node:test');
const assert = require('node:assert/strict');
const Quiz = require('./quiz.js');
const starter = Quiz.samples[0];
const question = starter.questions[0];

test('the four example answer keys match the intended letters', () => {
  const keys = Quiz.samples.map(quiz =>
    quiz.questions.map(q => Quiz.letters[q.correct]).join(''));
  assert.deepEqual(keys, ['BDAC', 'CABD', 'ACBD', 'BADC', '']);
});

test('all example quizzes survive saving and reopening without sharing objects', () => {
  for (const sample of Quiz.samples) {
    const loaded = Quiz.validate(JSON.parse(JSON.stringify(sample)));
    assert.deepEqual(loaded, sample);
    assert.notEqual(loaded.questions, sample.questions);
    if (sample.questions.length) assert.notEqual(loaded.questions[0].choices, sample.questions[0].choices);
  }
});

test('every possible order keeps the correct answer for each sample question', () => {
  for (const original of Quiz.samples.flatMap(s => s.questions)) {
    const before = JSON.stringify(original);
    const seen = new Set();
    for (let a = 0; a < 4; a++)
      for (let b = 0; b < 3; b++)
        for (let c = 0; c < 2; c++) {
          const rolls = [(a + 0.5) / 4, (b + 0.5) / 3, (c + 0.5) / 2];
          const shuffled = Quiz.shuffleChoices(original, () => rolls.shift());
          assert.equal(shuffled.choices[shuffled.correct], original.choices[original.correct]);
          assert.equal(shuffled.why, original.why);
          seen.add(JSON.stringify(shuffled.choices));
        }
    assert.equal(seen.size, 24);
    assert.equal(JSON.stringify(original), before);
  }
});

test('choices must be distinct, complete and have a valid correct index', () => {
  for (const choices of [['1','2','3'],['1','2','3',' '],['X','x ','2','3']])
    assert.throws(() => Quiz.validateQuestion({...question, choices}));
  for (const correct of [0.5, -1, 4, null, 'B'])
    assert.throws(() => Quiz.validateQuestion({...question, correct}));
});

test('invalid quiz files are rejected and unrelated fields are ignored', () => {
  for (const bad of [null, [], {}, {...starter, title:' '}, {...starter, questions:[null]}])
    assert.throws(() => Quiz.validate(bad));
  assert.deepEqual(Quiz.validate({...starter, extra:'ignored'}),starter);
});

test('quiz size limit is enforced and blank drafts are allowed', () => {
  const draft = {...starter, questions:[]};
  assert.deepEqual(Quiz.validate(draft),draft);
  draft.questions = Array(50).fill(question);
  assert.equal(Quiz.validate(draft).questions.length,50);
  draft.questions.push(question);
  assert.throws(() => Quiz.validate(draft));
});
