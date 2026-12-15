import {chromium} from 'playwright';
import assert from 'node:assert/strict';

const base=process.env.KB_URL??'http://127.0.0.1:5188';
const browser=await chromium.launch({channel:'chrome'});
const errors=[];
try{
 const page=await browser.newPage({viewport:{width:1366,height:888}});
 await page.addInitScript(()=>localStorage.setItem('field-master.language','zh-CN'));
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 await page.goto(base+'/#/library',{waitUntil:'networkidle'});
 await page.locator('.fm-enter').waitFor();
 const reads=await page.evaluate(()=>performance.getEntriesByType('resource').map(({name,encodedBodySize,decodedBodySize})=>[new URL(name).pathname,encodedBodySize,decodedBodySize]));
 const scripts=reads.filter(([name])=>name.endsWith('.js'));
 const sum=i=>scripts.reduce((n,r)=>n+r[i],0);
 console.log(JSON.stringify({scripts,encoded:sum(1),decoded:sum(2)}));
 assert(sum(2)>0 && sum(2)<3350000,'Shelf is still loading unrelated workbench code');
 assert(!reads.some(([name])=>/\.glb$|\/assets\/(ObjectAnatomyDeck|FieldCasebook|AssessmentCenter|ScanStage|ModelDesk)-/.test(name)));
 assert.equal(await page.locator('canvas').count(),0);
 await page.goto(base+'/#/casebook/case-02');
 await page.locator('.jobcard-title',{hasText:'CASE-02'}).waitFor();
 await page.goto(base+'/#/field/models/centrifugal/p02-01');
 await page.locator('.sr-row[data-id="p02-01"][aria-pressed=true]').waitFor();
 await page.locator('.fm-nav a[href$=screw]').click();
 await page.locator('.fm-stage[data-loaded="1"]').waitFor();
 assert.equal(await page.locator('[data-view="readings"]').count(),0);
 assert.equal(await page.locator('.fm-practice nav [aria-current=step]').getAttribute('href'),'#/field/models/screw/rotors');
 assert.deepEqual(errors,[]);
 console.log('PASS cold library → exact job number → controller → screw without a stale reading');
}finally{await browser.close()}
