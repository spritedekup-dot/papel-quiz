const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const Q=require('./quiz');
const S=require('./science');
const A=require('./assessment');
const q=A.normalize(S.sets[0]);

test('all 90 unique questions validate with answers and explanations',()=>{
  assert.equal(S.bank.length,90);
  assert.equal(new Set(S.bank.map(x=>x.prompt)).size,90);
  assert.equal(S.sets.length,9);
  assert.equal(S.bank.filter(x=>x.graph).length,7);
  for(const x of S.bank){
    assert.ok(x.why && x.skill && x.level!=='Unassigned');
    assert.deepEqual(A.normalize({...q,questions:[x]}).questions[0],x);
  }
  for(const s of S.sets)assert.equal(s.questions.length,6);
});
test('old saved files keep their question order and keys',()=>{
  for(const v1 of Q.samples) {
    const upgraded=A.normalize(v1);
    assert.deepEqual(Q.validate(upgraded),v1);
    assert.deepEqual(A.normalize(JSON.parse(JSON.stringify(upgraded))),upgraded);
  }
});
test('default keys and revision are reproducible',()=>{
  assert.equal(A.key(q,'A'),'BBDACC');
  assert.equal(A.key(q,'B'),'ADBCDA');
  assert.equal(A.revision(q),'3SNF3U');
  assert.equal(A.revision({...q,group:'Section 2'}),A.revision(q));
  const copy=structuredClone(q);copy.questions[1].graph.points[1]++;
  assert.notEqual(A.revision(copy),A.revision(q));
});
test('Form B moves every choice and correctly scores every letter in 50 positions',()=>{
  const large=A.normalize({...q,questions:S.bank.slice(0,50)});
  const b=A.form(large,'B');
  for(let j=0;j<4;j++){
    const equivalent=b.map((x,i)=>{
      const a=large.questions[i];
      assert.equal(x.choices[x.correct],a.choices[a.correct]);
      assert.notEqual(x.choices[j],a.choices[j]);
      return Q.letters[x.choices.indexOf(a.choices[j])];
    }).join('');
    const {rows,items}=A.analyze(large,'A:'+Q.letters[j].repeat(50)+'\nB:'+equivalent);
    assert.deepEqual(rows[0].marks,rows[1].marks);
    assert.ok(items.every(x=>x.counts[j]===2));
  }
});
test('time weighting gives whole targets, stable ties and complete coverage',()=>{
  const b=A.blueprint(q);
  assert.deepEqual(b.rows.map(r=>r.target),[2,2,2]);
  const copy=structuredClone(q);
  copy.minutes['Calculate speed']=60;
  const rows=A.blueprint(copy).rows;
  assert.deepEqual(rows.map(r=>r.target),[3,2,1]);
  assert.deepEqual(rows.flatMap(r=>r.groups.flat()).sort(),[1,2,3,4,5,6]);
  for(const skill in copy.minutes)copy.minutes[skill]=0;
  assert.equal(A.blueprint(copy).total,0);
});
test('edited questions, graphs and plans have bounded fields',()=>{
  for(const points of [[0],[0,1090],[0,null],['1',2],[0,2.5],Array(10).fill(2)]){
    const bad=structuredClone(q);
    bad.questions[1].graph.points=points;
    assert.throws(()=>A.normalize(bad));
  }
  assert.throws(()=>A.normalize({...q,minutes:{'Calculate speed':-5}}));
  assert.throws(()=>A.normalize({...q,questions:[{...q.questions[0],level:'Unknown'}]}));
});
test('mixed forms, blanks, case, quoted CSV and whitespace are scored consistently',()=>{
  const text='Form,Q1,Q2,Q3,Q4,Q5,Q6\na: bbd acc\r\n"B","A","D","B","C","D","A"\nA,-,-,-,-,-,-';
  const {rows,items,mean}=A.analyze(q,text);
  assert.equal(mean,4);
  assert.deepEqual(rows.map(r=>r.score),[6,6,0]);
  assert.ok(items.every(r=>r.counts[4]===1&&r.hits===2));
  assert.equal(A.parse('Form\tQ1\tQ2\nB\tA\tB',2)[0].answers,'AB');
});
test('bad rows and excess responses are rejected before analysis',()=>{
  for(const bad of ['','ABCD','A:ABC','A:ABCDEA','X:ABCDEF','A,B,C,,A,C,B','Ana:ABCDAB','A:ABCDEF','A:ABCDAB\n'.repeat(1001)])assert.throws(()=>A.analyze(q,bad));
  assert.throws(()=>A.analyze(A.normalize(Q.samples[4]),'A:'));
});
test('item-rest excludes the item and handles zero variance and small groups',()=>{
  const s={questions:[{correct:0},{correct:0}]};
  const r=text=>A.analyze(s,text).items[0].r;
  assert.equal(r('A:AA\nA:AA\nA:BB\nA:BB'),1);
  assert.equal(r('A:AB\nA:BA\nA:AB\nA:BA'),-1);
  assert.equal(r('A:AA\nA:AB\nA:AA'),null);
  assert.equal(r('A:AA\nA:BB'),null);
});
test('fictional responses produce the documented classroom example',()=>{
  const result=A.analyze(q,A.demo(q));
  assert.deepEqual(result,A.analyze(q,fs.readFileSync(__dirname+'/fictional-class.csv','utf8')));
  assert.equal(result.rows.length,12);
  assert.equal(result.mean,46/12);
  assert.deepEqual(result.items.map(x=>x.hits),[9,6,9,7,7,8]);
  assert.equal(result.items.filter(x=>x.pct<70).length,4);
  assert.equal(A.review(q,result,70).questions.length,3);
});
test('all starters have follow-up practice with fresh questions per objective',()=>{
  for(const s of S.sets.map(A.normalize)){
    const review=A.review(s,A.analyze(s,'A:------'),70);
    assert.deepEqual(new Set(review.questions.map(x=>x.skill)),new Set(Object.keys(s.minutes)));
    assert.ok(review.questions.every(x=>!s.questions.some(y=>x.prompt===y.prompt)));
  }
});
test('review reuses a custom question only if the bank lacks its objective',()=>{
  const custom=A.normalize({...q,questions:[{...q.questions[0],skill:'Custom'}]});
  assert.deepEqual(A.review(custom,A.analyze(custom,'A:-'),70).questions,custom.questions);
  assert.equal(A.review(custom,A.analyze(custom,'A:B'),70).questions.length,0);
});
test('CSV preserves quotes, protects formula-like text and retains signed numbers',()=>{
  assert.equal(A.csv([['alpha, beta','say "hi"','=2+2',-0.5]]),'"alpha, beta","say ""hi""","\'=2+2","-0.5"');
});

test('the offline build carries the complete app, license and no external assets',()=>{
  const html=require('./build-offline')();
  // The SVG data URI names the XML namespace without making a request.
  assert.doesNotMatch(html.replaceAll('http://www.w3.org/2000/svg',''),/<script[^>]* src=|<link rel="stylesheet"|https?:\/\//);
  const scripts=[...html.matchAll(/<script>\n([\s\S]*?)\n<\/script>/g)].map(m=>m[1]);
  assert.equal(scripts.length,4);
  ['quiz.js','science.js','assessment.js','app.js'].forEach((name,i)=>{
    assert.equal(scripts[i],fs.readFileSync(__dirname+'/'+name,'utf8'));
    new (require('node:vm').Script)(scripts[i]);
  });
  assert.match(html,/Copyright \(c\) 2026 Papel Quiz contributors/);
});
