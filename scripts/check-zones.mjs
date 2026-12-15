import {chromium} from 'playwright';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const base=process.env.KB_URL??'http://127.0.0.1:5291';
const course=JSON.parse(readFileSync('public/field-study/lesson/course.json'));
const browser=await chromium.launch({channel:'chrome'});
const errors=[];
try{
 const page=await browser.newPage({viewport:{width:1366,height:925}});
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 const view=page.locator('.sr-row[aria-pressed=true]');
 await page.addInitScript(()=>localStorage.setItem('field-master.language','zh-CN'));
 await page.goto(base+'/#/field/models/centrifugal/p07-06');
 await view.waitFor();
 let connections=0,zones=0,unknown=0;
 for(const pt of course.points){
  await page.locator('.sr-row[data-id="'+pt.id+'"]').click();
  assert.equal(await view.getAttribute('data-id'),pt.id);
  assert.equal(new URL(page.url()).hash.split('/').at(-1),pt.id);
  assert.equal(await page.locator('.sr-calc').count(),Number(!!pt.port&&pt.photo===2));
  if(pt.port){
    assert.equal(await page.locator('.sr-port').count(),1);connections++;
  }else if(course.areas[pt.zone]){
    assert.equal(await page.locator('.sr-area').count(),1);zones++;
  }else{
    assert.equal(await page.locator('.sr-no-site').count(),1);unknown++;
  }
 }
 assert.deepEqual([connections,zones,unknown],[8,56,11]);
 for(const [id,area] of Object.entries(course.areas)){
  if(id.endsWith('Water'))continue;
  const pt=course.points.find(p=>p.zone===id);
  await page.locator('.sr-row[data-id="'+pt.id+'"]').click();
  await page.locator('.sr-area').click();
  await page.locator('.fm-stage[data-loaded="1"]').waitFor();
  const region=page.locator('.fm-region');
  assert.equal(await region.getAttribute('data-zone'),id);
  assert((await region.innerText()).includes(area.note));
  if(process.env.CHILLER_CAPTURE)await page.screenshot({path:process.env.CHILLER_CAPTURE+'/area-'+id+'.jpg',quality:90});
  await region.locator('button').click();
  await view.waitFor();
  assert.equal(await view.getAttribute('data-id'),pt.id);
 }
 await page.reload();await view.waitFor();
 assert.equal(await view.getAttribute('data-id'),new URL(page.url()).hash.split('/').at(-1));
 assert.deepEqual(errors,[]);
 console.log('PASS 75 records, 8 port readings, 56 context fields, 11 unlocated, 7 area round trips and deep link reload');
}finally{await browser.close()}
