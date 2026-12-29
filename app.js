'use strict';
const $ = id => document.getElementById(id);
function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

let quiz;
let dirty = false;
let teacher = false;
let editing = -1;
let statusTimeout;
function notify(message) {
  clearTimeout(statusTimeout);
  $('status').textContent = message;
  statusTimeout = setTimeout(() => { $('status').textContent = ''; }, 4300);
}
function loadQuiz(data) {
  quiz = Quiz.validate(data);
  for (const key of ['title','group','directions']) $(key).value = quiz[key];
  teacher = false;
  dirty = false;
  $('twice').checked = false;
  render();
}

function itemBlock(q, index) {
  const block = element('div', 'item');
  block.append(element('p', 'stem', (index + 1) + '.  ' + q.prompt));
  const edit = element('button', 'edit');
  edit.setAttribute('aria-label', 'Edit question ' + (index + 1));
  edit.title = 'Edit or remove';
  edit.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-edit"/></svg>';
  edit.onclick = () => editQuestion(index);
  block.append(edit);
  if (teacher) {
    const solution = Quiz.letters[q.correct] + '. ' + q.choices[q.correct];
    block.append(element('p', 'answer', solution));
    if (q.why) block.append(element('p', 'reason', q.why));
  } else {
    const choices = element('div', 'choices');
    q.choices.forEach((text, i) => {
      const line = element('div');
      line.append(element('span', 'letter', Quiz.letters[i] + '.'), text);
      choices.append(line);
    });
    block.append(choices);
  }
  return block;
}

function render() {
  const count = quiz.questions.length;
  $('key').setAttribute('aria-pressed', String(teacher));
  $('student').setAttribute('aria-pressed', String(!teacher));
  $('print').querySelector('span').textContent = teacher ? 'Print key' : 'Print quiz';
  $('add').disabled = count >= Quiz.maxItems;
  $('shuffle').disabled = $('print').disabled = !count;
  const sheet = $('sheet');
  sheet.classList.toggle('teacher', teacher);
  const header = element('div', 'sheetHead');
  const label = teacher ? 'Teacher answer key' : 'Science quiz';
  const points = count === 1 ? '1 point' : count + ' points';
  header.append(element('p', 'kicker', label + '   ·   ' + points),
    element('h2', '', quiz.title.trim() || 'Untitled quiz'));
  if (quiz.group.trim()) header.append(element('p', 'group', quiz.group));
  if (!teacher && count) {
    const line = element('div', 'nameLine');
    for (const field of ['Name','Date','Score  _____ / ' + count]) line.append(element('span','',field));
    header.append(line);
    if (quiz.directions.trim()) header.append(element('p','instructions',quiz.directions));
  }
  sheet.replaceChildren(header, ...quiz.questions.map(itemBlock));
  if (!count) sheet.append(element('p','empty','Choose Add question to write your first item.'));
  preparePrint();
}

// Check the actual height of a compact copy before allowing two on one sheet.
function preparePrint() {
  const root = $('printroot');
  const copy = $('sheet').cloneNode(true);
  copy.removeAttribute('id');
  copy.querySelectorAll('button').forEach(el => el.remove());
  root.replaceChildren(copy);
  root.className = 'two';
  // Temporarily override the fixed height used to place the cut line.
  copy.style.height = 'auto';
  const fits = copy.getBoundingClientRect().height <= 131 * 96 / 25.4;
  copy.style.height = '';
  const allowed = fits && quiz.questions.length > 0;
  $('twice').disabled = !allowed;
  if (!allowed) $('twice').checked = false;
  $('sizeHelp').hidden = fits || !quiz.questions.length;
  $('sizeHelp').textContent = 'This version is too long for two copies. It will print at full size.';
  if ($('twice').checked) root.append(copy.cloneNode(true));
  else root.className = '';
}

$('key').onclick = () => { teacher = true; render(); };
$('student').onclick = () => { teacher = false; render(); };
$('twice').onchange = preparePrint;
window.addEventListener('beforeprint', preparePrint);
$('print').onclick = () => {
  if (!quiz.title.trim()) return $('title').focus();
  preparePrint();
  window.print();
};

const picker = $('sample');
picker.add(new Option('Choose a starter quiz…', ''));
picker.options[0].disabled = true;
Quiz.samples.forEach((example, i) => {
  picker.add(new Option(example.questions.length ? example.title : 'Blank quiz', i));
});
const canReplace = () => !dirty || confirm('Replace this quiz and discard unsaved changes?');
picker.onchange = () => {
  if (picker.value !== '' && canReplace()) loadQuiz(Quiz.samples[Number(picker.value)]);
  picker.value = '';
};
for (const key of ['title','group','directions']) {
  $(key).oninput = event => {
    quiz[key] = event.target.value;
    dirty = true;
    render();
  };
}
$('shuffle').onclick = () => {
  quiz.questions = quiz.questions.map(q => Quiz.shuffleChoices(q));
  dirty = true;
  render();
  notify('Choices shuffled. The answer key has been updated.');
};

// The selected radio button records the correct choice in the question editor.
for (const [index, letter] of Array.from(Quiz.letters).entries()) {
  const row = element('div','option');
  const label = element('label');
  const radio = element('input');
  Object.assign(radio, {type:'radio', name:'correct', value:String(index), required:true, id:'radio'+index});
  radio.setAttribute('aria-label', 'Mark ' + letter + ' as correct');
  label.append(radio,letter);
  const input = element('input');
  Object.assign(input, {type:'text', id:'choice'+index, maxLength:180, required:true});
  input.setAttribute('aria-label','Choice ' + letter);
  row.append(label,input);
  $('options').append(row);
}

function editQuestion(index) {
  editing = index;
  const q = quiz.questions[index] || {prompt:'', choices:['','','',''], correct:-1, why:''};
  $('editorTitle').textContent = index === -1 ? 'Add question' : 'Edit question ' + (index + 1);
  $('remove').hidden = index === -1;
  $('prompt').value = q.prompt;
  $('why').value = q.why;
  q.choices.forEach((text, i) => {
    $('radio'+i).checked = i === q.correct;
    $('choice'+i).value = text;
  });
  $('questionError').textContent = '';
  $('editor').showModal();
}
$('add').onclick = () => editQuestion(-1);
$('cancel').onclick = () => $('editor').close();
$('remove').onclick = () => {
  if (editing < 0 || !confirm('Remove this question from the quiz?')) return;
  quiz.questions.splice(editing, 1);
  dirty = true;
  $('editor').close();
  render();
};
$('questionForm').onsubmit = event => {
  event.preventDefault();
  try {
    const q = Quiz.validateQuestion({
      prompt:$('prompt').value,
      choices:[0,1,2,3].map(i => $('choice'+i).value),
      correct:Number($('questionForm').elements.correct.value),
      why:$('why').value
    });
    if (editing === -1) quiz.questions.push(q);
    else quiz.questions[editing] = q;
    dirty = true;
    $('editor').close();
    render();
  } catch (err) {
    $('questionError').textContent = err.message;
  }
};

$('save').onclick = () => {
  if (!quiz.title.trim()) { $('title').focus(); return notify('Give your quiz a title first.'); }
  const data = JSON.stringify(Quiz.validate(quiz), null, 2);
  const url = URL.createObjectURL(new Blob([data], {type:'application/json'}));
  const link = element('a');
  const slug = quiz.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  link.href = url;
  link.download = (slug || 'papel-quiz') + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 15000);
  dirty = false;
  notify('Check your downloads for the editable quiz file. It includes answers.');
};
$('open').onclick = () => $('file').click();
$('file').onchange = async event => {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  try {
    if (file.size > 1000000) throw new Error('File exceeds 1 MB.');
    const data = Quiz.validate(JSON.parse(await file.text()));
    if (canReplace()) loadQuiz(data);
  } catch {
    notify('Could not open that file. Choose a valid Papel Quiz JSON file under 1 MB.');
  }
};
window.addEventListener('beforeunload', event => {
  if (!dirty) return;
  event.preventDefault();
  event.returnValue = true;
});
picker.value = "";
loadQuiz(Quiz.samples[0]);
