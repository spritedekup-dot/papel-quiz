/* Pure assessment logic, shared by browser and tests. */
const Assessment = (() => {
  const Q = typeof module==='undefined'?Quiz:require('./quiz');
  const S = typeof module==='undefined'?Science:require('./science');
  const letters = Q.letters;
  const orders = ['BCDA','DCAB','CDAB','BDAC','BADC','CADB','DCBA','CDBA','DABC'];
  const order = (i,f) => f==='B'?orders[i%orders.length]:letters;
  const label = (s,n=80) => {
    if(typeof s!=='string'||!s.trim()||s.length>n) throw Error('Check your labels and their lengths.');
    return s.trim();
  };
  function normalize(raw) {
    const q=Q.validate(raw);
    q.questions.forEach((item,i)=>{
      const src=raw.questions[i];
      const old=S.bank.find(b=>b.prompt===item.prompt);
      item.skill=label(src.skill||old?.skill||'General');
      item.topic=label(src.topic||old?.topic||'My questions');
      item.level=src.level||old?.level||'Unassigned';
      if(!S.levels.includes(item.level)) throw Error('Choose a listed Bloom level.');
      if(src.graph) {
        const {x,y,points}=src.graph;
        if(!Array.isArray(points)||points.length<2||points.length>9||
          points.some(p=>!Number.isInteger(p)||Math.abs(p)>999))
          throw Error('Use 2 to 9 whole numbers from −999 to 999 for the graph.');
        item.graph={x:label(x,22),y:label(y,22),points:[...points]};
      }
    });
    q.minutes={};
    for(const s of new Set(q.questions.map(a=>a.skill))){
      const m=Object.hasOwn(raw.minutes||{},s)?raw.minutes[s]:30;
      if(!Number.isInteger(m)||m<0||m>999) throw Error('Use whole minutes between 0 and 999.');
      Object.defineProperty(q.minutes,s,{value:m,enumerable:true,writable:true});
    }
    return q;
  }
  function form(q,f) {
    return q.questions.map((x,i)=>{
      const o=order(i,f);
      return {...x,choices:[...o].map(c=>x.choices[letters.indexOf(c)]),correct:o.indexOf(letters[x.correct])};
    });
  }
  const key=(q,f)=>form(q,f).map(x=>letters[x.correct]).join('');
  function revision(q) {
    const payload=JSON.stringify([orders,q.questions.map(x=>[x.prompt,x.choices,x.correct,x.graph])]);
    let n=1;
    for(const c of payload) n=(n*31+c.codePointAt(0))%2176782336;
    return n.toString(36).toUpperCase().padStart(6,'0');
  }
  function blueprint(q){
    const total=Object.values(q.minutes).reduce((a,b)=>a+b,0);
    const rows=Object.entries(q.minutes).map(([skill,minutes])=>{
      const groups=S.levels.map(level=>q.questions.flatMap((x,i)=>x.skill===skill&&x.level===level?[i+1]:[]));
      const exact=total?minutes*q.questions.length/total:0;
      return {skill,minutes,groups,count:groups.flat().length,exact,target:Math.floor(exact)};
    });
    let remaining=q.questions.length-rows.reduce((a,r)=>a+r.target,0);
    if(total) for(const r of [...rows].sort((a,b)=>(b.exact-b.target)-(a.exact-a.target)).slice(0,remaining)) r.target++;
    return {rows,total};
  }
  function parse(text,n){
    if(!n) throw Error('Add a question before scoring.');
    const rows=[];
    if(text.length>500000) throw Error('Choose a smaller response file.');
    for(const [i,line] of text.split(/\r?\n/).entries()){
      let raw=line.trim().toUpperCase();
      if(!raw) continue;
      if(!rows.length && raw.replaceAll('\t',',').replace(/\s/g,'').replaceAll('"','')===['FORM',...Array.from({length:n},(_,j)=>'Q'+(j+1))].join(',')) continue;
      const error=()=>{throw Error(`Row ${i+1} needs a form A or B and ${n} answers. Use A–D or a dash for a blank.`)};
      let f,answers;
      if(/[,\t]/.test(raw)){
        const fields=raw.split(/[,\t]/).map(s=>s.trim().replace(/^"(.*)"$/,'$1'));
        f=fields.shift();
        if(fields.length!==n||fields.some(a=>!/^[ABCD-]$/.test(a)))error();
        answers=fields.join('');
      }else{
        const m=raw.match(/^([AB])\s*:\s*([ABCD -]+)$/);
        if(!m)error();
        f=m[1];answers=m[2].replaceAll(' ','');
      }
      if(!/^[AB]$/.test(f)||answers.length!==n)error();
      rows.push({f,answers});
      if(rows.length>1000)throw Error('Use at most 1,000 responses.');
    }
    if(!rows.length)throw Error('Enter at least one response.');
    return rows;
  }
  function correlation(x,y){
    const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
    const mx=mean(x),my=mean(y);
    let xy=0,xx=0,yy=0;
    x.forEach((a,i)=>{const dx=a-mx,dy=y[i]-my;xy+=dx*dy;xx+=dx*dx;yy+=dy*dy});
    return x.length<3||xx===0||yy===0?null:xy/Math.sqrt(xx*yy);
  }
  function analyze(q,text) {
    const rows=parse(text,q.questions.length).map(({f,answers})=>{
      const picks=[...answers].map((c,i)=>c==='-'?4:letters.indexOf(order(i,f)[letters.indexOf(c)]));
      const marks=picks.map((p,i)=>+(p===q.questions[i].correct));
      return {f,picks,marks,score:marks.reduce((a,b)=>a+b,0)};
    });
    const items=q.questions.map((item,i)=>{
      const counts=[0,0,0,0,0];
      rows.forEach(r=>counts[r.picks[i]]++);
      const hits=counts[item.correct], pct=hits*100/rows.length;
      const r=correlation(rows.map(row=>row.marks[i]),rows.map(row=>row.score-row.marks[i]));
      return {item,i,hits,pct,counts,r};
    });
    const mean=rows.reduce((s,r)=>s+r.score,0)/rows.length;
    return {rows,items,mean};
  }
  function demo(q){
    const patterns=['111111','101111','111101','101011','101101','111010','101101','110110','011010','101010','000101','010001'];
    return patterns.map((p,j)=>{
      const f=j%2?'B':'A';
      return f+':'+q.questions.map((x,i)=>{
        const pick=p[i%6]==='1'?x.correct:(x.correct+1+(j%4===2?1:0))%4;
        return letters[order(i,f).indexOf(letters[pick])];
      }).join('');
    }).join('\n');
  }
  function review(q,result,threshold){
    const used=new Set(q.questions.map(x=>x.prompt)),chosen=new Map();
    for(const {item,pct} of [...result.items].sort((a,b)=>a.pct-b.pct)){
      if(pct>=threshold||chosen.has(item.skill))continue;
      const fresh=S.bank.find(b=>b.skill===item.skill&&!used.has(b.prompt));
      chosen.set(item.skill,fresh||item);
    }
    return normalize({...q,title:('Practice · '+q.title).slice(0,100),questions:[...chosen.values()]});
  }
  function csv(rows){
    return rows.map(row=>row.map(v=>{
      const s=String(v??'');
      const safe=typeof v==='string'&&/^\s*[=+@\-\t\r]/.test(s) && s!=='-'?"'"+s:s;
      return '"'+safe.replaceAll('"','""')+'"';
    }).join(',')).join('\r\n');
  }
  return {normalize,form,key,revision,blueprint,parse,analyze,demo,review,csv};
})();
if(typeof module!=='undefined')module.exports=Assessment;
