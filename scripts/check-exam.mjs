import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { sources } from '../src/data/fieldSources.ts';
import { caseQuestion, questions } from '../src/data/questions/field.ts';
import { ability, allowedSteps, briefs, correct, dispatch, markPaper, markWork, measure, paper, prediction, reserve, saveMarks, stepLimit, summary } from '../src/engines/assessment.ts';
import { meterBound, pressure } from '../src/labs/signal.lab.ts';
import { lowContact } from '../src/labs/switch.lab.ts';
import { sampleEfficiency, unbalance } from '../src/labs/motor.lab.ts';
import coil from '../src/labs/coil.lab.ts';

const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-8,`${x} != ${y}`);
const kp=id=>assert.ok(existsSync(`content/kb/${id.replace('.','/')}.md`),id);
const reference=id=>assert.equal(new URL(sources[id][3]).protocol,'https:');
for (const id in sources) reference(id);
const decisions=[];
for(const f of readdirSync('src/data/caseStudies').filter(f=>f.endsWith('Cases.ts'))){
  for(const order of Object.values(await import(`../src/data/caseStudies/${f}`)).flat()){
    order.sources?.forEach(reference);
    const item=caseQuestion(order);
    assert.equal(item.options.filter(text=>correct(item,text)).length,1,item.id);
    decisions.push(item);
  }
}
const indexed=new Set([...questions.map(q=>q.sectionId),...decisions.flatMap(q=>q.order.linkedKps)]);
const mixed=paper(decisions);
for(const q of decisions) mixed.answers[q.id]=q.answer;
const unsafe=decisions.find(q=>q.order.caseNo==='CASE-12');
mixed.answers[unsafe.id]=unsafe.order.stage3Hypothesis.options.find(o=>o.id==='opt-b').text;
const mixedGrade=summary(markPaper(mixed,decisions));
assert.ok(mixedGrade.score>95 && mixedGrade.veto && !mixedGrade.passed);
const chapters=readdirSync('content/kb',{recursive:true}).filter(f=>f.endsWith('.md')&&!f.endsWith('.en.md'));
for(const file of chapters) assert.ok(indexed.has(file.replaceAll(/[\\/]/g,'.').slice(0,-3)),`no practice: ${file}`);
near(pressure(2.35,4.7),5.5);
near(pressure(2.35,5,35),15.1875);
near(meterBound(2.35),0.002175);
near(unbalance(462,463,455),500/460);
near(sampleEfficiency(50,0),96.1);
near(sampleEfficiency(75,2.5),93.9);
near(sampleEfficiency(100,1),94.4);
near(coil.solve([10,7,22],0)[4],250.8);
near(coil.solve([10,7,22],0)[2],13);
near(coil.solve([0,7,22],4)[4],0);
assert.ok(coil.solve([10,7,22],1)[4]<501.6);
assert.equal(lowContact(2.5,false,3,1),false);
assert.equal(lowContact(2.5,true,3,1),true);
assert.equal(lowContact(2,true,3,1),false);
assert.equal(lowContact(3,false,3,1),true);
const fixtures={103:18,105:2.175,106:5.5,115:4,122:5.4,211:5,214:4,217:200/3,315:230*Math.SQRT2,205:500/460,206:(1-6.15/12.14)*100,
  305:55.95/0.939-55.95/0.952,306:15.1875};
assert.equal(new Set(questions.map(q=>q.id)).size,questions.length);
for (const q of questions) {
  reference(q.source);
  kp(q.sectionId);
  assert.ok(!correct(q,''));
  if(q.unit) {
    assert.ok(correct(q,String(fixtures[q.id])),q.id);
    for(const raw of ['NaN','Infinity',' ','0x12','1e309',String(Number(q.answer)+2*q.tolerance)]) assert.ok(!correct(q,raw));
  } else {
    assert.equal(new Set(q.options).size,q.options.length);
    if(q.axis===3)assert.ok(!correct(q,[...q.options].reverse().join(' → ')));
    else assert.equal(q.options.filter(s=>correct(q,s)).length,1);
  }
}
for(const level of [0,1,2]){
  const list=questions.filter(q=>q.tier===level);
  assert.equal(new Set(list.map(q=>q.axis)).size,5);
  const a=paper(list);
  for(const item of list)a.answers[item.id]=item.answer;
  assert.equal(summary(markPaper(a)).score,100);
  const gate=list.find(q=>q.axis===4);
  a.answers[gate.id]=gate.options[1];
  const failed=markPaper(a);
  assert.ok(summary(failed).score>=80 && !summary(failed).passed);
  const book=saveMarks({recent:{},attempts:0},failed);
  const retry=paper([gate]);
  retry.answers[gate.id]=gate.answer;
  assert.deepEqual(ability(Object.values(saveMarks(book,markPaper(retry)).recent)),[100,100,100,100,100]);
  const missed=saveMarks({recent:{},attempts:0},failed,0);
  const fixed=saveMarks(missed,markPaper(retry),0);
  assert.equal(fixed.recall[gate.id].due,86400000);
  assert.equal(saveMarks(fixed,markPaper(retry),1000).recall[gate.id].step,1);
  assert.equal(saveMarks(fixed,markPaper(retry),86400000).recall[gate.id].due,4*86400000);
  assert.equal(saveMarks(fixed,failed,86400000).recall[gate.id].step,0);
}
let orders=0;
for(const f of readdirSync('src/labs').filter(f=>f.endsWith('.lab.ts'))){
  const {default:r}=await import(`../src/labs/${f}`);
  kp(briefs[r.id].kp);
  briefs[r.id].refs.forEach(reference);
  for(let fault=1;fault<r.faults.length;fault++){
    const tag=`${r.id}:${fault}`;
    let w=dispatch(r,fault).work;
    assert.deepEqual(w.inputs,dispatch(r,1).work.inputs,`initial settings reveal ${tag}`);
    assert.equal(reserve(w,30).spent,0);
    assert.equal(measure(w,r,0).log.length,0);
    w.permit=1;
    assert.ok(!summary([markWork(r,w)]).passed);
    for(const p of r.faults[fault][1]) w=measure(w,r,p);
    w.selected=[...w.log];
    assert.equal(measure(w,r,w.log[0]).log.length,w.log.length);
    w.guess=fault;
    w.plan=briefs[r.id].verify;
    let found=0;
    for(let i=0;i<r.faults.length && found<2;i++){
      const p=w.selected.find(point=>prediction(r,w,i,point)!==0);
      if(p===undefined) continue;
      w.rivals[found]=i;
      w.proof[found]=p;
      w.predictions[found]=prediction(r,w,i,p);
      found++;
    }
    assert.equal(found,2,tag);
    assert.equal(summary([markWork(r,w)]).score,100,tag);
    assert.ok(summary([markWork(r,w)]).passed,tag);
    const comparison=reserve(w,80);
    assert.equal(summary([markWork(r,comparison)]).score,92);
    assert.equal(allowedSteps(comparison),stepLimit);
    assert.equal(reserve(comparison,30).spent,80);
    assert.equal(allowedSteps(reserve(w,30)),stepLimit+1);
    for(const patch of [{permit:2},{spent:101},{plan:''},{guess:0},{proof:[-1,-1]},
      {selected:w.selected.slice(1)},{predictions:w.predictions.map(n=>-n)},{rivals:[w.rivals[0],w.rivals[0]]}]) {
      assert.ok(!summary([markWork(r,{...w,...patch})]).passed,tag);
    }
    for(let i=-1;i<r.points.length;i++)w=measure(w,r,i);
    assert.ok(w.log.length<=stepLimit);
    if(r.points.length>stepLimit){
      const extra=r.points.findIndex((_,i)=>!w.log.includes(i));
      assert.equal(measure(reserve(w,30),r,extra).log.length,stepLimit+1);
    }
    orders++;
  }
}
console.log({questions:questions.length,decisions:decisions.length,chapters:indexed.size,orders,sources:Object.keys(sources).length});
