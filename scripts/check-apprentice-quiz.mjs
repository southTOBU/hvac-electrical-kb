import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {questions} from '../src/data/questions/field.ts';
import {apprenticeQuizIds, quizFor} from '../src/data/apprenticeQuiz.ts';

const taxonomy = JSON.parse(readFileSync('content/taxonomy.json', 'utf8'));
const ids = taxonomy.domains.flatMap(d => d.kps.map(k => k.id));
const direct = new Set(questions.map(q => q.sectionId));
const uncovered = ids.filter(id=>!direct.has(id));
assert.deepEqual([...apprenticeQuizIds].sort(),uncovered.sort());
const answers=[0,0,0], quizIds=new Set(), texts=new Set();
const digits=s=>(s.match(/\d+([.]\d+)?/g)??[]).sort();
let safety=0;
for (const id of ids){
  const zh=quizFor(id,true), en=quizFor(id,false);
  if(direct.has(id)){ assert(!zh&&!en,id); continue }
  const source=readFileSync('content/kb/'+id.replace('.','/')+'.md','utf8');
  assert.equal(zh.safety,/^safety: high\s*$/m.test(source),id);
  safety+=Number(zh.safety);
  assert.equal(en.safety,zh.safety,id);
  assert.equal(zh.id,en.id,id);
  assert.equal(zh.correctIndex,en.correctIndex,id);
  quizIds.add(zh.id);
  answers[en.correctIndex]++;
  for(const q of [zh,en]){
    assert.equal(q.sectionId,id);
    assert.equal(q.options.length,3,id);
    assert.equal(new Set(q.options).size,3,id);
    assert.equal(new Set(q.explanations).size,3,id);
    assert.equal(q.explanations.length,3,id);
    assert(q.options[q.correctIndex],id);
    assert(!texts.has(q.stem),id);
    texts.add(q.stem);
  }
  const parts=q=>[q.stem,...q.options,...q.explanations,q.field];
  parts(zh).forEach((s,i)=>{
    const t=parts(en)[i];
    assert(s.trim() && t.trim() && !/\p{Script=Han}/u.test(t),id);
    assert.deepEqual(digits(s),digits(t),id+' translation mismatch in '+s);
  });
}
assert.equal(quizIds.size,uncovered.length);
assert.equal(new Set([...direct,...apprenticeQuizIds]).size,ids.length);
assert(answers.every(n=>n>uncovered.length/5));
for(const id of ['unknown','constructor','__proto__']) assert.equal(quizFor(id,true),undefined);
console.log({exam:questions.length,direct:direct.size,practice:quizIds.size,total:ids.length,safety,answers});
import {satPressureBarG} from '../src/engines/thermoEngine.ts';
for(const [temperature,reference] of [[20,4.703819],[23,5.252948]]) {
  assert(Math.abs(satPressureBarG('R134a',temperature)-reference)<0.005);
}
for(const suffix of ['','.en']){
  const text=readFileSync('content/kb/ref/non-condensables'+suffix+'.md','utf8');
  assert(!/铁证|100%|proves non-condensable/.test(text),'unsupported static proof '+suffix);
  for(const term of ['4.704','5.253','3 K','R134a'])assert(text.includes(term),term+suffix);
}
