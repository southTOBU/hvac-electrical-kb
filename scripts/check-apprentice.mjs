// Run from the project root with Node 24. The default run never writes.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { overlay } from '../src/data/editions.ts';
import { questions } from '../src/data/questions/field.ts';
import { sources } from '../src/data/fieldSources.ts';
import { SPOKEN_DRILLS as drills } from '../src/data/spokenDrills.ts';
const read = path => readFileSync(path,'utf8').replaceAll('\r','');
const json = path => JSON.parse(read(path));
const errors = [];
const expect = (ok,message) => { if(!ok) errors.push(message) };
const counts = rows => Object.fromEntries(Object.entries(Object.groupBy(rows, String)).map(([k,v])=>[k,v.length]));
const cases=[];
for(const file of readdirSync('src/data/caseStudies').filter(f=>f.endsWith('Cases.ts')).sort()){
  cases.push(...Object.values(await import('../src/data/caseStudies/'+file)).flat());
}
const trees = readdirSync('content/troubleshooting').filter(f=>f.endsWith('.json')).sort().map(f=>json('content/troubleshooting/'+f));
const en = json('content/en-NZ.json');
const topics = new Map();
const pairs=[];
const linked = new Set(cases.flatMap(c=>c.linkedKps)), direct = new Set(questions.map(q=>q.sectionId));
const footnotes = body=>[...body.matchAll(/^\[\^[^\]]+\]:/gm)].length;
const warnings = body=>/>\s*\[!(WARNING|DANGER)\]/.test(body);
const nzLink = body=>/https:\/\/(?:www\.)?(?:worksafe\.govt\.nz|ewrb\.govt\.nz|anzcor\.org|legislation\.govt\.nz)\//.test(body);
for (const { kps } of json('content/taxonomy.json').domains) {
  for (const { id } of kps) {
    const stem='content/kb/'+id.replace('.','/');
    const zh=read(stem+'.md'), english=read(stem+'.en.md');
    const safety=zh.match(/^safety: (.+)$/m)?.[1];
    const prereqs=zh.match(/^prereqs:\s*\[([^\]]*)\]/m)?.[1].split(',').map(s=>s.trim()).filter(Boolean);
    expect(prereqs && safety && /^summary: .+/m.test(english),id+' incomplete');
    if(safety==='high') expect(warnings(zh)&&warnings(english),id+' warning');
    const pair={id,safety,level:Number(zh.match(/^level: (\d)/m)?.[1]),prereqs,
      footnotes:[footnotes(zh),footnotes(english)],officialLinks:[nzLink(zh),nzLink(english)],
      direct:direct.has(id),case:linked.has(id)};
    expect(pair.direct||pair.case,id+' no practice link');
    topics.set(id,pair);
    pairs.push(pair);
  }
}
// Read the source goal lists. The Vite-only contentStore is intentionally not executed.
const stages=[],seen = new Set();
function visit(id,list) {
  if(seen.has(id))return;
  seen.add(id);
  for(const pre of topics.get(id).prereqs)visit(pre,list);
  list.push(id);
}
for(const m of read('src/data/core85Curriculum.ts').matchAll(/kpIds:\s*\[([^\]]*)\]/g)){
  const goals=[...m[1].matchAll(/['"]([^'"]+)['"]/g)].map(x=>x[1]);
  const expanded=[];
  for(const goal of goals)visit(goal,expanded);
  stages.push({stage:stages.length+1,goals,expanded});
}
expect(stages.length===5,'roadmap structure changed');
const fallback=[],numericReview=[];
function checkFields(value,path){
  if(typeof value==='string' && /\p{Script=Han}/u.test(value)) fallback.push(path);
  if(value && typeof value==='object')for(const [k,v] of Object.entries(value))checkFields(v,path+'.'+k);
}
// Candidate discrepancies only. A translated instrument label can include additional numbers.
const nums=s=>(String(s).replaceAll('−','-').replace(/(\d),(?=\d{3}\b)/g,'$1').match(/[-+]?\d+(?:\.\d+)?/g)||[]).map(Number);
function compare(path,zh,english) {
  if(JSON.stringify(nums(zh))!==JSON.stringify(nums(english)))numericReview.push({path,zh,english});
}
for (const [group,rows] of Object.entries({cases,trees,questions})) {
  expect(new Set(rows.map(x=>x.id)).size===rows.length,group+' duplicate id');
  expect(Object.keys(en[group]).length===rows.length,group+' edition count');
  for (const row of rows) {
    const key=group+'.'+row.id, patch=en[group][row.id];
    expect(patch?.complete===true,key+' incomplete');
    const english=overlay(row,patch);
    const {answer:_answer, ...visible}=english;
    checkFields(visible,key);
    if(group==='questions'){
      expect(sources[row.source]?.[3]?.startsWith('https://'),key+' source');
      expect(new Set(english.options).size===row.options.length,key+' duplicate options');
      compare(key+'.stem',row.stem,english.stem);
    } else if(group==='cases'){
      expect(english.stage3Hypothesis.options.filter(o=>o.isBestFirstMove).length===1,key+' decisions');
      expect(english.stage2SiteSurvey.safetyFirst && english.stage5RepairAndSignOff.nzJobSheetEn,key+' handover');
      row.stage2SiteSurvey.telemetry.forEach((item,i)=>{compare(key+'.telemetry.'+i,item.value,english.stage2SiteSurvey.telemetry[i].value)});
      for(const id of row.sources||[])expect(sources[id],key+' source '+id);
    } else {
      expect(row.safety.length && english.safety.length,key+' safety');
      expect(JSON.stringify(Object.values(row.tree.nodes).map(n=>n.branches.map(b=>b.next)))===JSON.stringify(Object.values(english.tree.nodes).map(n=>n.branches.map(b=>b.next))),key+' branches');
    }
  }
}
for(const d of drills)expect(d.enTitle&&d.enScenario&&d.enClues?.length&&d.enMasterSteps?.length&&d.enFieldPhrase&&topics.has(d.linkedKp),d.id+' bilingual drill');
for(const lang of ['', '.en']){
  const article=name=>read('content/kb/safe/'+name+lang+'.md');
  const aid=article('first-aid'), isolation=article('loto'), rc=article('capacitor-discharge');
  expect(aid.slice(0,400).includes('111')&&!/剪断带电|干木可挑线|木柄斧/.test(aid)&&nzLink(aid),'first-aid'+lang+' safety');
  expect(/3\.64/.test(rc)&&/145\.8/.test(rc)&&!/1–10 kΩ|< 5 V/.test(rc),'capacitor'+lang+' offline RC example');
  expect(isolation.includes('ewrb.govt.nz')&&!/exact sequence in every|< 5 V/.test(isolation),'loto'+lang+' supervision');
}
const stats={topics:pairs.length,levels:counts(pairs.map(p=>p.level)),safety:counts(pairs.map(p=>p.safety)),
  withFootnotes:[0,1].map(i=>pairs.filter(p=>p.footnotes[i]).length),withOfficialLinks:[0,1].map(i=>pairs.filter(p=>p.officialLinks[i]).length),
  cases:cases.length,regions:counts(cases.map(c=>c.region)),withSourceIds:cases.filter(c=>c.sources?.length).length,
  trees:trees.length,tests:trees.reduce((s,t)=>s+t.tests.length,0),questions:questions.length,tier:counts(questions.map(q=>q.tier)),safetyQuestions:questions.filter(q=>q.axis===4).length,
  spoken:drills.length,direct:direct.size,caseOnly:pairs.filter(p=>p.case&&!p.direct).length,
  stageCounts:stages.map(s=>s.expanded.length),inRoadmap:seen.size,fallback:fallback.length,numericReview:numericReview.length};
const report={stats,errors,stages,fallback,numericReview,pairs};
if(process.argv.includes('--write'))writeFileSync('docs/apprentice-evidence.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(stats,null,2),errors);
if(errors.length)process.exitCode=1;
