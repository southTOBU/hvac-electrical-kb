import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {apprenticeQuizIds,quizFor} from '../src/data/apprenticeQuiz.ts';
const base=process.env.KB_URL??'http://127.0.0.1:5291';
const browser=await chromium.launch({channel:'chrome'});
try{
 const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 const errs=[];p.on('pageerror',e=>errs.push(e.message));
 p.setDefaultTimeout(4000);
 const q=quizFor(apprenticeQuizIds.find(id=>quizFor(id,true).safety),true);
 const home=base+'/#/roadmap';
 const dest=base+'/#/studio/'+q.sectionId;
 await p.goto(dest);
 await p.locator('.chapter-check').waitFor();
 const check=async i=>{
  await p.locator('.chapter-check input').nth(i).check();
  await p.locator('.chapter-check [type=submit]').click();
  await p.locator('.chapter-reason').first().waitFor();
 };
 await check((q.correctIndex+1)%3);
 await p.goto(home);await p.locator('.next-up').waitFor();
 assert.equal(await p.locator('.next-up').getAttribute('data-topic'),q.sectionId);
 await p.locator('.next-up .retry-chapter').click();
 await p.locator('.chapter-check').waitFor();
 await p.waitForFunction(()=>document.activeElement===document.querySelector('.chapter-check input'));
 await check(q.correctIndex);
 await p.goto(home);await p.locator('.next-up').waitFor();
 assert.equal(await p.locator('.next-up .retry-chapter').count(),0);
 assert.equal(await p.evaluate(()=>localStorage.getItem('field-master.exam.v2')),null);
 assert.deepEqual(errs,[]);
 console.log('PASS incorrect chapter → route → correction → dismissed, original exam untouched');
}finally{await browser.close()}
