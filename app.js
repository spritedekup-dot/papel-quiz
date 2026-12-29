'use strict';
(() => {
const $=id=>document.getElementById(id);
const A=Assessment, S=Science, L=Quiz.letters;
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const paths={
 open:'M3 18V5h7l2 3h9v3M3 19l3-8h16l-3 8Z',
 save:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 print:'M6 8V3h12v5M6 17H3V9h18v8h-3M6 14h12v7H6zM17 11h1',
 add:'M12 4v16M4 12h16', close:'m6 6 12 12M6 18 18 6',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 edit:'m4 16 12-12 4 4-12 12-5 1zM13 7l4 4',
 undo:'M4 10h11a5 5 0 0 1 0 10h-5M9 5l-5 5 5 5',
 plan:'M4 4h16v16H4zM4 10h16M4 15h16M10 4v16',
 report:'M4 4v16h16M9 15v-4M14 15V5M19 15V9',
 mix:'M3 6h3c6 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3c2 0 3-2 4-4m4-5c1-2 2-3 4-3h3l-3-3m3 3-3 3',
 tick:'M4 13l5 5L20 6', list:'M4 5h16M4 12h16M4 19h16',
 info:'M12 11v6M12 7v.1M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
};
const icon=k=>paths[k]?`<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`:'';
const btn=(action,text,k='',cls='',extra='')=>`<button type="button" class="${cls}" data-do="${action}" ${extra}>${icon(k)}${text}</button>`;
const ib=(action,name,k)=>btn(action,'',k,'icon',`title="${name}" aria-label="${name}"`);
const options=(values,v)=>values.map(t=>`<option ${v===t?'selected':''}>${esc(t)}</option>`).join('');
const pct=n=>Math.round(n)+'%';
const field=(name,title,v,max,required=true)=>`<label>${title}<input name="${name}" value="${esc(v)}" maxlength="${max}" ${required?'required':''}></label>`;
const dialog=$('dialog');
let quiz=A.normalize(S.sets[0]),view='editor',form='A',teacher=false,dirty=false,history=[],raw='',fiction=false,report=null,threshold=70,toastTimer,printReady=false;
function notify(message){
  clearTimeout(toastTimer);$('toast').textContent=message;$('toast').hidden=false;
  toastTimer=setTimeout(()=>$('toast').hidden=true,4300);
}
function modal(title,html,onSave,submit='Save changes'){
  dialog.innerHTML=`<div class="row between modalHead"><h2 id="dialogTitle">${esc(title)}</h2>${ib('close','Close','close')}</div>
    ${onSave?'<form id="dialogForm">':''}<div class="inside">${html}<div role="alert" id="error"></div></div>
    ${onSave?`<div class="row right modalFoot">${btn('close','Cancel')}<button class="primary">${submit}</button></div></form>`:''}`;
  if(onSave)$('dialogForm').onsubmit=e=>{
    e.preventDefault();
    try {if(onSave(Object.fromEntries(new FormData(e.target)))!==false)dialog.close()}
    catch(err){$('error').textContent=err.message;$('error').scrollIntoView({block:'nearest'})}
  };
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
function download(name,data,type){
  const url=URL.createObjectURL(new Blob([data],{type}));
  const a=document.createElement('a'); a.href=url;a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function save(q){
  const name=q.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,50);
  download(`papel-${name}-${A.revision(q)}.json`,JSON.stringify(q,null,2),'application/json');
}
const hasResponses=()=>raw&&(!fiction||raw!==A.demo(quiz));
function resetData(){raw='';report=null;fiction=false}
function change(next,opened=false){
  const q=A.normalize(next);
  const changed=A.revision(q)!==A.revision(quiz);
  if((changed||opened)&&hasResponses()&&!confirm('This clears the responses. Save a copy first if needed. Continue?'))return false;
  if(changed||opened)resetData();
  history.push(quiz);if(history.length>15)history.shift();
  quiz=q;dirty=!opened;
  if(opened){view='editor';form='A';teacher=false}
  if(report)report=A.analyze(q,raw);
  render();return true;
}
function graphSVG(g){
  const lo=Math.min(0,...g.points),hi=Math.max(1,...g.points);
  const tx=i=>52+i*289/(g.points.length-1),ty=v=>106-80*(v-lo)/(hi-lo);
  const ticks=[...new Set([lo,Math.round((lo+hi)/2),hi])];
  const description=g.points.map((v,i)=>i+' = '+v).join(', ');
  return `<svg class="graph" role="img" aria-label="${esc(g.y)} by ${esc(g.x)}. ${description}" viewBox="0 0 370 151">
  <text x="8" y="14" font-weight="bold">${esc(g.y)}</text>
  ${ticks.map(v=>`<text x="41" y="${ty(v)+4}" text-anchor="end">${v}</text><path d="M52 ${ty(v)}h289" stroke="#aabbb4" stroke-dasharray="4 4"/>`).join('')}
  <path d="M52 26v80h289" stroke="currentColor" fill="none"/>
  <polyline points="${g.points.map((v,i)=>tx(i)+','+ty(v)).join(' ')}" fill="none" stroke="currentColor" stroke-width="2.5"/>
  ${g.points.map((v,i)=>`<circle cx="${tx(i)}" cy="${ty(v)}" r="3.8" fill="currentColor"/><text x="${tx(i)}" y="123" text-anchor="middle">${i}</text>`).join('')}
  <text x="196" y="144" text-anchor="middle" font-weight="bold">${esc(g.x)}</text></svg>`;
}
function question(x,i,answers,editable){
  return `<section class="question">
    ${editable?ib('edit:'+i,'Edit question '+(i+1),'edit'):''}
    <b class="prompt">${i+1}. &nbsp;${esc(x.prompt)}</b>
    ${x.graph?graphSVG(x.graph):''}
    <div class="choices">${x.choices.map((c,j)=>`<div class="${answers&&j===x.correct?'correct':''}"><b>${L[j]}.</b> ${esc(c)}${answers&&j===x.correct?' ✓':''}</div>`).join('')}</div>
    ${answers?`<p class="rationale"><b>${L[x.correct]}.</b> ${esc(x.why||x.choices[x.correct])}</p>`:''}
    ${editable?`<div class="tags"><span>${esc(x.level)}</span>${esc(x.skill)}</div>`:''}</section>`;
}
function sheet(f,answers,editable=false){
  const items=A.form(quiz,f),n=items.length;
  return `<article class="sheet">
   <div class="row between kicker"><span>${answers?'Teacher key':'Science quiz'} &nbsp;·&nbsp; ${n} point${n===1?'':'s'}</span><span>Form ${f} &nbsp; / &nbsp; ${A.revision(quiz)}</span></div>
   <h1>${esc(quiz.title)}</h1>${quiz.group?`<b>${esc(quiz.group)}</b>`:''}
   ${answers?`<div class="answerStrip">Key &nbsp; ${A.key(quiz,f).match(n>10?/.{1,5}/g:/.{1,10}/g)?.join(' ')||'—'}</div>`:`<div class="nameRow"><span>Name</span><i></i><span>Date</span><i></i><span>Score &nbsp; ___ / ${n}</span></div>`}
   <p class="directions">${esc(quiz.directions)}</p>
   ${items.map((x,i)=>question(x,i,answers,editable)).join('')||'<p>Add your first question or choose one from the bank.</p>'}</article>`;
}
function editor(){
  const n=quiz.questions.length,counts=S.levels.map(l=>quiz.questions.filter(x=>x.level===l).length);
  return `<div class="layout">
    <aside><div class="row between sideHead"><h2>Quiz editor</h2>${ib('help','Teacher guide','info')}</div>
    <div class="panel tools"><label>Start from<select id="starter"><option value="">Choose a starter quiz…</option>${[...S.sets,Quiz.samples[4]].map((s,i)=>`<option value="${i}">${i===9?'Blank quiz':esc(s.title)}</option>`).join('')}</select></label>
    <div class="row between summary"><div><small>Current quiz</small><strong>${esc(quiz.title)}</strong></div>${ib('details','Edit quiz details','edit')}</div>
    ${btn('add','Add question','add','primary') }${btn('bank','Question bank <span class="count">'+S.bank.length+'</span>','book')}
    <div class="row">${btn('shuffle','Shuffle','mix','',n?'':'disabled') }${btn('undo','Undo','undo','',history.length?'':'disabled')}</div></div>
    <div class="panel mix"><div class="row between"><h3>Bloom’s levels</h3><small>${n} items</small></div>
    <div class="segments">${counts.map((c,i)=>`<span class="c${i}" style="flex:${c}"></span>`).join('')}</div>
    ${counts.map((c,i)=>c?`<div class="row"><i class="dot c${i}"></i>${S.levels[i]}<b>${c}</b></div>`:'').join('')}
    ${btn('plan','View blueprint','plan','clear')}</div>
    <p class="muted note">Save a quiz file before closing this tab. It includes your answer key.</p>
    </aside>
    <div><div class="row between selector"><div class="seg">${['Student copy','Answer key'].map((v,j)=>btn(j?'key':'student',v,'','',`aria-pressed="${teacher===!!j}"`)).join('')}</div>
    <div class="seg">${['A','B'].map(v=>btn('form:'+v,'Form '+v,'','',`aria-pressed="${form===v}"`)).join('')}</div></div>
    ${sheet(form,teacher,true)}</div></div>`;
}
function details(){
  modal('Quiz details',`${field('title','Quiz title',quiz.title,100)}${field('group','Class or section',quiz.group,70,false)}
    <label>Directions<textarea name="directions" maxlength="300" rows="3">${esc(quiz.directions)}</textarea></label>`,v=>change({...quiz,...v}));
}
function edit(i){
  if(i===-1&&quiz.questions.length===50)return notify('This quiz already has 50 questions.');
  const x=quiz.questions[i]||{choices:['','','',''],level:'Unassigned',skill:'General'};
  modal(i<0?'Add question':'Edit question '+(i+1),`${form==='B'?'<p class="muted">Edit the choices in Form A order. The Form B preview will rearrange them automatically.</p>':''}<label>Question<textarea name="prompt" rows="2" required maxlength="500">${esc(x.prompt)}</textarea></label>
    <div class="two">${x.choices.map((c,j)=>field('c'+j,'Choice '+L[j],c,180)).join('')}</div>
    <div class="two"><label>Correct answer<select name="correct" required><option value="">Choose…</option>${options([...L],L[x.correct])}</select></label>
    <label>Bloom’s level<select name="level">${options(S.levels,x.level)}</select></label></div>
    <label>Learning objective<input name="skill" required maxlength="80" value="${esc(x.skill)}" list="skills"></label>
    <datalist id="skills">${options([...new Set([...Object.keys(quiz.minutes),...S.bank.map(b=>b.skill)])])}</datalist>
    <label>Explanation for the teacher<textarea name="why" rows="2" maxlength="420">${esc(x.why)}</textarea></label>
    <label class="check"><input type="checkbox" name="chart" id="chart" ${x.graph?'checked':''}> Include a line graph</label>
    <div id="graphBox" ${x.graph?'':'hidden'}><div class="two">${field('x','Horizontal axis',x.graph?.x||'Time (s)',22,false)}${field('y','Vertical axis',x.graph?.y||'Distance (m)',22,false)}</div>
    ${field('points','Values from x = 0, separated by commas',x.graph?.points.join(', ')||'0, 2, 6, 6, 8',64,false)}
    <div id="graphPreview"></div></div>
    ${i>=0?`<div class="row between">${btn('remove:'+i,'Remove question','','danger')}<div class="row">${i>0?btn('earlier:'+i,'Move up'):''}${i<quiz.questions.length-1?btn('later:'+i,'Move down'):''}</div></div>`:''}`,
    v=>{
      const copy=quiz.questions.slice();
      const item={...x,prompt:v.prompt,choices:[0,1,2,3].map(j=>v['c'+j]),correct:L.indexOf(v.correct),level:v.level,skill:v.skill,why:v.why,graph:makeGraph(v)};
      copy[i<0?copy.length:i]=item;
      return change({...quiz,questions:copy});
    },i<0?'Add question':'Save question');
  function makeGraph(v){
    if(!v.chart)return undefined;
    const points=v.points.split(',').map(t=>t.trim()?Number(t):NaN);
    if(points.length<2||points.length>9||points.some(t=>!Number.isInteger(t)||Math.abs(t)>999))throw Error('Enter 2 to 9 whole numbers between −999 and 999.');
    return {x:v.x,y:v.y,points};
  }
  function preview(){
    $('graphBox').hidden=!$('chart').checked;
    try{const g=makeGraph(Object.fromEntries(new FormData($('dialogForm'))));$('graphPreview').innerHTML=g?graphSVG(g):''}
    catch(err){$('graphPreview').textContent=err.message}
  }
  $('dialogForm').oninput=preview;preview();
}

function bank(){
  modal('Science question bank',`<label>Search questions<input id="search" type="search" placeholder="Try rainfall, solutions or speed"></label>
    <div class="two"><label>Topic<select id="topic"><option value="">All topics</option>${options(S.sets.map(s=>s.title))}</select></label>
    <label>Bloom’s level<select id="level"><option value="">All levels</option>${options(S.levels.slice(0,-1))}</select></label></div>
    <div id="matches"></div>`);
  function filter(){
    const q=$('search').value.trim().toLowerCase(),t=$('topic').value,l=$('level').value;
    const hits=S.bank.map((x,i)=>({x,i})).filter(({x})=>(!t||x.topic===t)&&(!l||x.level===l)&&[x.prompt,x.topic,x.skill].join(' ').toLowerCase().includes(q));
    $('matches').innerHTML=`<small>${hits.length} result${hits.length===1?'':'s'} · ${quiz.questions.length} of 50 questions in quiz</small>`+hits.map(({x,i})=>{
      const used=quiz.questions.some(item=>item.prompt===x.prompt);
      return `<div class="bankrow"><div><small>${esc(x.topic)} · ${x.level}</small><p>${esc(x.prompt)}</p>${x.graph?graphSVG(x.graph):''}
        <details><summary>Choices and key</summary>${x.choices.map((c,j)=>`<div>${L[j]}. ${esc(c)} ${x.correct===j?'✓':''}</div>`).join('')}</details></div>
        ${btn('insert:'+i,used?'Added':'Add',used?'tick':'add','',used||quiz.questions.length===50?'disabled':'')}</div>`;
    }).join('');
  }
  for(const id of ['search','topic','level'])$(id).oninput=filter;
  filter();
}
const planHeader=['Learning objective','Minutes','Weight','Target','Actual',...S.levels];
function planRows(){
  const {rows,total}=A.blueprint(quiz);
  return rows.map(r=>[r.skill,r.minutes,total?pct(100*r.minutes/total):'—',total?r.target:'—',r.count,...r.groups.map(g=>g.join(', '))]);
}
function blueprint(print=false){
  const {total}=A.blueprint(quiz),rows=planRows(),n=quiz.questions.length;
  const goals=rows.filter(r=>r[3]!==r[4]).length;
  return `<div class="row between title"><div><div class="kicker">${esc(quiz.title)} · ${A.revision(quiz)}</div><h1>Table of Specifications</h1></div>
  ${print?'':btn('planCSV','Export CSV','save')}</div>
  <section class="panel reportBlock">
  <div class="row between"><h2>${n} questions &nbsp;·&nbsp; ${total} minutes</h2><b class="indicator">${!total?'Enter teaching time':goals?goals+' objectives to adjust':'Targets match'}</b></div>
  <p class="muted">Enter the teaching time for each objective. The target divides your current quiz by time taught. The numbers under each Bloom’s level are question numbers.</p>
  <div class="tableWrap"><table><thead><tr>${planHeader.map(h=>`<th>${h}</th>`).join('')}</tr></thead>
  <tbody>${rows.map((row,i)=>`<tr>${row.map((cell,j)=>`<td class="${j===4&&total&&cell!==row[3]?'warn':''}">${j===1&&!print?`<input type="number" aria-label="Minutes for ${esc(row[0])}" min="0" max="999" data-minutes="${i}" value="${cell}">`:esc(cell)||'·'}</td>`).join('')}</tr>`).join('')}</tbody>
  <tfoot><tr><td>Total</td><td>${total}</td><td>${total?'100%':'—'}</td><td>${total?n:'—'}</td><td>${n}</td>${S.levels.map(l=>`<td>${quiz.questions.filter(x=>x.level===l).length}</td>`).join('')}</tr></tfoot>
  </table></div></section>
  <section class="panel reportBlock"><h2>Check your coverage</h2>
  <p>${!n?'Add a question to start your blueprint.':!total?'Set at least one objective above zero minutes.':goals?rows.filter(r=>r[3]!==r[4]).map(r=>`${esc(r[0])} · ${r[3]} planned, ${r[4]} included`).join('<br>'):'Every listed objective has its planned number of questions.'}</p>
  <p class="muted">Only objectives in the current quiz appear here. Edit a question to change its objective or level. Assess creating with a separate performance task.</p>
  ${print?'':btn('editor','Return to editor','edit')}</section>`;
}
function responsePanel(){
  if(!quiz.questions.length)return `<h1>Item analysis</h1><p>Add questions to your quiz first.</p>${btn('editor','Quiz editor')}`;
  const n=quiz.questions.length;
  return `<div class="row between title"><div><div class="kicker">${esc(quiz.title)} · ${A.revision(quiz)}</div><h1>Item analysis</h1></div>
    ${report?btn('reportCSV','Export report','save'):''}</div>
    <div class="layout analysis"><aside class="panel tools">
    <h2>Class responses</h2><p class="muted">One paper per line. Start with A or B, then a colon and ${n} answers. Use a dash for blanks. Leave out names and IDs.</p>
    <label>Anonymous answers<textarea id="raw" rows="7" spellcheck="false" placeholder="A:${A.key(quiz,'A')}&#10;B:${A.key(quiz,'B')}">${esc(raw)}</textarea></label>
    <div class="row">${btn('import','Import CSV','open') }${btn('clear','Clear')}</div>
    <label>Review below (%)<input id="threshold" type="number" min="1" max="100" value="${threshold}"></label>
    ${btn('score','Analyze responses','report','primary') }${btn('demo','Try sample class','book')}
    <div id="responseError" role="alert"></div><small>Use the same revision as your printed forms. Saved quiz files exclude class responses.</small>
    <details><summary>CSV format</summary><p>Use one column for the form and one per answer. Include a dash for every blank.</p>${btn('template','Download template','save')}</details></aside>
    <div id="results">${resultHTML()}</div></div>`;
}
function resultHTML(print=false){
  if(!report)return `<div class="panel empty">${icon('report')}<h2>Which questions need another look?</h2><p>Enter responses to compare both forms, spot common wrong answers and prepare a short practice quiz.</p>${btn('demo','Explore 12 fictional responses','book','primary')}</div>`;
  const {rows,items,mean}=report,n=items.length,review=items.filter(x=>x.pct<threshold);
  const weakest=[...items].sort((a,b)=>a.pct-b.pct)[0];
  const topWrong=weakest.counts.slice(0,4).map((c,j)=>({j,c})).filter(x=>x.j!==weakest.item.correct).sort((a,b)=>b.c-a.c)[0];
  return `${print?`<h2>${esc(quiz.title)} · ${A.revision(quiz)} · Item analysis</h2>`:''}
  ${fiction?'<div class="sample">Sample class · Fictional responses for demonstration</div>':''}
  <div class="metrics">${[['Papers',rows.length],['Mean score',mean.toFixed(2)+' / '+n],['Mean percent',pct(100*mean/n)],['Below '+threshold+'%',review.length+' items']].map(([k,v])=>`<div class="panel"><small>${k}</small><strong>${v}</strong></div>`).join('')}</div>
  <div class="panel reportBlock"><h2>${review.length?'Review question '+(weakest.i+1):'All items reached the target'}</h2>
  ${review.length?`<p>${esc(weakest.item.prompt)}</p><p><b>${weakest.hits} of ${rows.length} correct.</b> ${topWrong.c?`${topWrong.c} chose “${esc(weakest.item.choices[topWrong.j])}”.`:''} ${esc(weakest.item.why)}</p>
  <p class="muted">Practice includes one question per flagged objective. The bank supplies a new question when available.</p>${print?'':btn('practice','Save practice quiz','save','primary')}`:'<p>Check the distributions below for unexpected patterns.</p>'}</div>
  <div class="panel reportBlock"><h2>Item breakdown</h2>
  <p class="muted">Choice counts use Form A order for both forms. A check marks the correct answer. Select a question to inspect it.</p>
  <div class="tableWrap"><table><thead><tr><th>Item</th><th>Correct</th><th>A</th><th>B</th><th>C</th><th>D</th><th>Blank</th><th>Item-rest r</th></tr></thead><tbody>
  ${items.map(({item,i,pct:p,counts,r})=>`<tr><td>${print?'Q'+(i+1):btn('inspect:'+i,'Q'+(i+1),'','clear')}</td><td class="${p<threshold?'warn':''}"><b>${pct(p)}</b><div class="track"><i style="width:${p}%"></i></div></td>${counts.map((c,j)=>`<td>${c}${item.correct===j?' ✓':''}</td>`).join('')}<td>${r===null?'—':r.toFixed(2)}</td></tr>`).join('')}
  </tbody></table></div>
  <p class="muted">Item-rest r compares each item with the remaining score. Negative values invite a check of the key or wording. A dash means too little variation or fewer than three papers. Small classes can give unstable results.</p>
  ${print?'':`<details><summary>Scores by response row</summary><div class="tableWrap"><table><thead><tr><th>Row</th><th>Form</th><th>Score</th><th>Percent</th></tr></thead><tbody>${rows.map((r,i)=>`<tr><td>${i+1}</td><td>${r.f}</td><td>${r.score} / ${n}</td><td>${pct(100*r.score/n)}</td></tr>`).join('')}</tbody></table></div></details>`}</div>`;
}
function render(){
  $('tabs').innerHTML=[['editor','Quiz editor','edit'],['plan','Blueprint','plan'],['report','Item analysis','report']].map(([v,t,k])=>btn(v,t,k,'',v===view?'aria-current="page"':'')).join('');
  $('actions').innerHTML=btn('open','Open','open')+btn('save','Save quiz','save')+btn('print',view==='editor'?'Print quiz':'Print','print','primary');
  $('main').innerHTML=view==='editor'?editor():view==='plan'?blueprint():responsePanel();
  if($('starter'))$('starter').onchange=e=>{
    if(e.target.value==='')return;const i=Number(e.target.value);e.target.value='';
    if(dirty&&!confirm('Switch quizzes? You can undo this change until you close this tab.'))return;
    change(S.sets[i]||Quiz.samples[4],true);
  };
  if($('raw'))$('raw').oninput=e=>{
    raw=e.target.value;if(!raw.trim())fiction=false;report=null;$('results').innerHTML=resultHTML();$('responseError').textContent='';
  };
  if($('threshold'))$('threshold').onchange=e=>{
    const value=Number(e.target.value);
    if(!Number.isInteger(value)||value<1||value>100){e.target.value=threshold;return notify('Use a whole percentage from 1 to 100.')}
    threshold=value;$('results').innerHTML=resultHTML();
  };
}

function preparePrint(f=form,answers=teacher,two=false){
  const paper=$('paper');
  if(view==='plan')paper.innerHTML=blueprint(true);
  if(view==='report')paper.innerHTML=resultHTML(true);
  if(view!=='editor')return;
  paper.className='measure';
  const html=sheet(f,answers);
  paper.innerHTML=two?`<div class="half">${html}</div><div class="half">${html}</div>`:html;
  if(two&&paper.querySelector('.sheet').getBoundingClientRect().height>paper.querySelector('.half').getBoundingClientRect().height-8){
    paper.className='';paper.innerHTML=html;
    throw Error('This quiz is too long for half a sheet. Uncheck two copies or shorten the quiz.');
  }
  paper.className='';
}
function printNow(){
  if(!quiz.questions.length)return notify('Add a question first.');
  if(view==='report'&&!report)return notify('Analyze some responses first.');
  if(view!=='editor'){preparePrint();sendToPrinter();return}
  modal('Print quiz',`<div class="two">
    <label>Form<select name="form">${options(['A','B'],form)}</select></label>
    <label>Copy<select name="copy">${options(['Student copy','Answer key'],teacher?'Answer key':'Student copy')}</select></label></div>
    <label class="check"><input type="checkbox" name="two"> Two short copies per A4 sheet</label>
    <p>Choose A4 portrait and turn off browser headers and footers. Check the page breaks in the print preview.</p>
    <small>Save this revision before giving the quiz · ${A.revision(quiz)}</small>`,
    v=>{preparePrint(v.form,v.copy==='Answer key',!!v.two);dialog.close();sendToPrinter()},'Print or save PDF');
}
function sendToPrinter(){printReady=true;window.print();printReady=false}
window.addEventListener('beforeprint',()=>{if(!printReady)preparePrint()});
function score(){
  try{report=A.analyze(quiz,raw);render();if(innerWidth<=800)$('results').scrollIntoView()}
  catch(err){report=null;$('responseError').textContent=err.message;$('results').innerHTML=resultHTML()}
}
function help(){
  modal('Teacher guide',`<div class="guide">
  <h3>Plan your lesson</h3><p>Pick one of nine starters or a blank quiz. Use the pencil to edit details or individual questions. The bank has ${S.bank.length} items. Check their wording, graphs and learning objectives against your own lesson.</p>
  <h3>Balance the quiz</h3><p>Blueprint groups questions by objective and Bloom’s level. Adjust the minutes taught to see how many items each objective would receive. The targets are suggestions.</p>
  <h3>Keep a matching key</h3><p>Save the quiz before printing. Form B rearranges the choices only. Match the six-character revision on your paper to the saved file. Shuffle or edit before printing your final copies.</p>
  <h3>Check understanding</h3><p>Try the sample class in Item analysis, then clear it. For your own class, enter one anonymous row per paper. A row like <b>A:AC-D</b> represents a four-item Form A with a blank third answer. Review the key before reteaching. Open a saved practice quiz with Open.</p>
  <h3>Work offline</h3><p>Open the downloaded offline HTML file, or extract the source package and open index.html. No account is required for these local copies. Save quiz JSON files privately as they include the answers. Responses stay in memory and are omitted from saved quizzes. Keep a separate local copy if needed.</p></div>`);
}
const csv=(name,rows)=>download('papel-'+name+'-'+A.revision(quiz)+'.csv','\ufeff'+A.csv(rows),'text/csv;charset=utf-8');
function action(k,i,el){
  if(['editor','plan','report'].includes(k)){view=k;render();window.scrollTo(0,0);return}
  if(['student','key','form'].includes(k)){
    if(k==='form')form=i;else teacher=k==='key';render();return;
  }
  if(['earlier','later','remove'].includes(k)){
    const copy=quiz.questions.slice(),[x]=copy.splice(i,1);
    if(k!=='remove')copy.splice(+i+(k==='earlier'?-1:1),0,x);
    if(change({...quiz,questions:copy}))dialog.close();
    return;
  }
  const operations={
    open:()=>$('file').click(),save:()=>{save(quiz);dirty=false;notify('Quiz download requested. Keep the answer key private.')},
    print:printNow,details,bank,help,close:()=>dialog.close(),add:()=>edit(-1),
    edit:()=>edit(+i),shuffle:()=>{if(change({...quiz,questions:quiz.questions.map(x=>Quiz.shuffleChoices(x))}))notify('Choices shuffled. Use the new revision for both forms.')},
    undo:()=>{
      const prev=history.at(-1);if(!prev)return;
      const old=history.slice(0,-1);
      if(change(prev))history=old;render();
    },
    insert:()=>{if(change({...quiz,questions:[...quiz.questions,S.bank[i]]})){
      el.textContent='Added ✓';el.disabled=true;
      $('matches').querySelector('small').textContent=quiz.questions.length+' of 50 questions in quiz';
      if(quiz.questions.length===50)$('matches').querySelectorAll('button').forEach(b=>b.disabled=true)
    }},
    planCSV:()=>csv('blueprint',[planHeader,...planRows()]),
    score,clear:()=>{if(hasResponses()&&!confirm('Clear the current responses?'))return;resetData();render()},
    demo:()=>{if(hasResponses()&&!confirm('Replace your responses with fictional examples?'))return;raw=A.demo(quiz);fiction=true;score()},
    import:()=>$('responses').click(),
    template:()=>csv('blank',[['Form',...quiz.questions.map((_,j)=>'Q'+(j+1))]]),
    practice:()=>{const q=A.review(quiz,report,threshold);save(q);notify('Open the downloaded file to review the practice quiz.')},
    inspect:()=>modal('Form A · Question '+(+i+1),question(quiz.questions[i],+i,true,false)),
    reportCSV:()=>{
      if(!report)return notify('Analyze responses first.');
      csv(fiction?'fictional-sample':'analysis',[
        ['Revision','Data','Review below (%)','Papers','Item','Objective','Level','Form A key','Form B key','Correct','Percent','A','B','C','D','Blank','Item-rest r','Question'],
        ...report.items.map(({item,i,hits,pct,counts,r})=>[A.revision(quiz),fiction?'Fictional':'Entered',threshold,report.rows.length,i+1,item.skill,item.level,L[item.correct],A.key(quiz,'B')[i],hits,+pct.toFixed(2),...counts,r===null?'':+r.toFixed(3),item.prompt])
      ]);
    }
  };
  operations[k]?.();
}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-do]');if(!el)return;
  const [k,i]=el.dataset.do.split(':');
  try{action(k,i,el)}catch(err){if(dialog.open)$('error').textContent=err.message;else notify(err.message)}
});
document.addEventListener('change',e=>{
  const el=e.target;
  if(el.dataset.minutes===undefined)return;
  const minutes=Number(el.value),skill=Object.keys(quiz.minutes)[el.dataset.minutes];
  if(!el.value||!Number.isInteger(minutes)||minutes<0||minutes>999){el.value=quiz.minutes[skill];return notify('Enter whole minutes between 0 and 999.')}
  const next={...quiz.minutes,[skill]:minutes};
  if(quiz.minutes[skill]===minutes)return;
  history.push(quiz);if(history.length>15)history.shift();
  quiz=A.normalize({...quiz,minutes:next});dirty=true;
  // Keep the other fields mounted so a click into the next row keeps focus.
  const fresh=document.createElement('div');fresh.innerHTML=blueprint();
  const live=$('main').querySelectorAll('.reportBlock');
  const planned=fresh.querySelectorAll('.reportBlock');
  live[0].querySelector('.row').innerHTML=planned[0].querySelector('.row').innerHTML;
  live[1].innerHTML=planned[1].innerHTML;
  live[0].querySelector('tfoot').innerHTML=planned[0].querySelector('tfoot').innerHTML;
  const cells=planned[0].querySelectorAll('tbody td');
  live[0].querySelectorAll('tbody td').forEach((td,i)=>{
    if(!td.querySelector('input')){td.className=cells[i].className;td.textContent=cells[i].textContent}
  });
});
for(const id of ['file','responses'])$(id).onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  try{
    if(file.size>1000000)throw Error('Use a file under 1 MB.');
    const data=await file.text();
    if(id==='file'){
      const q=A.normalize(JSON.parse(data));
      if(dirty&&!confirm('Open this quiz and replace your unsaved edits?'))return;
      if(change(q,true))notify('Opened revision '+A.revision(q));
    }else{
      if(file.name.toLowerCase()==='fictional-class.csv'&&A.revision(quiz)!=='3SNF3U')throw Error('Use the unchanged Forces and motion starter for this sample.');
      const result=A.analyze(quiz,data);
      if(hasResponses()&&!confirm('Replace your current responses?'))return;
      const lines=A.parse(data,quiz.questions.length).map(r=>r.f+':'+r.answers).join('\n');
      fiction=file.name.toLowerCase()==='fictional-class.csv'||lines===A.demo(quiz);
      raw=fiction?lines:data;report=result;render();
    }
  }catch(err){const message=err instanceof SyntaxError?'Choose a Papel Quiz JSON file.':err.message;if(id==='responses')$('responseError').textContent=message;else notify(message)}
};
window.addEventListener('beforeunload',e=>{if(dirty||hasResponses()){e.preventDefault();e.returnValue=true}});
render();
})();
