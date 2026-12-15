import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const course=JSON.parse(readFileSync('public/field-study/lesson/course.json'));
const browser=await chromium.launch({channel:'chrome'});
const errors=[];
const base=process.env.KB_URL??'http://127.0.0.1:5732';
try {
 for(const [width,lang,theme] of [[1100,'zh-CN','light'],[350,'en-NZ','dark'],[750,'dual','reading']]){
  const page=await browser.newPage({viewport:{width,height:940},reducedMotion:'reduce'});
  page.setDefaultTimeout(3000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  await page.addInitScript(([language,style])=>{
    localStorage.setItem('field-master.language',language);
    document.addEventListener('DOMContentLoaded',()=>{document.documentElement.dataset.theme=style});
  },[lang,theme]);
  await page.goto(`${base}/scripts/check-site-readings.html`);
  const selected=page.locator('.sr-row[aria-pressed="true"]');
  await page.waitForSelector('.sr-row');
  assert.equal(await selected.getAttribute('data-id'),'p02-01');
  assert.equal(await page.locator('.sr-row').count(),75);
  const shot=async name=>{
    await page.evaluate(async()=>{await document.querySelector('.sr-frame img').decode();await document.fonts.ready});
    if(process.env.SITE_CAPTURE)await page.screenshot({path:`${process.env.SITE_CAPTURE}/${width}-${name}.jpg`,fullPage:true});
  };
  await shot('initial');
  let ports=0;
  for(const photo of course.photos){
   await page.locator(`[data-photo="${photo.id}"]`).click();
   const entries=course.points.filter(p=>p.photo===photo.id);
   assert.equal(await page.locator('.sr-frame button').count(),entries.length);
   assert.equal(await page.locator('.sr-frame img').getAttribute('src'),`/field-study/lesson/${photo.file}`);
   for(const p of entries){
     const hit=page.locator(`[data-hit="${p.id}"]`);
     await hit.click();
     assert.equal(await selected.getAttribute('data-id'),p.id);
     assert.equal(await page.locator('.sr-detail a[href*="teaching.html"]').getAttribute('href'),`/field-study/teaching.html#point/${p.id}`);
     assert((await page.locator('.sr-detail').textContent()).includes(p.note));
     assert((await page.locator('.sr-detail').textContent()).includes(p.caution));
     assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
     const calc=page.locator('.sr-detail a.sr-calc');
     if(p.port&&photo.id===2) assert.equal(await calc.getAttribute('href'),`#/field/fluid/${p.id}`);
     else assert.equal(await calc.count(),0);
     if(p.port){
       await page.locator('.sr-port').click();
       assert.equal(await page.evaluate(()=>window.lastPort),p.port);
       ports++;
     }else assert.equal(await page.locator('.sr-port').count(),0);
   }
  }
  assert.equal(ports,8);
  const search=page.locator('.sr-find input');
  await search.fill('ecw');
  assert.equal(await page.locator('.sr-row').count(),2);
  await page.locator('[data-id="p09-10"]').click();
  assert.equal(await page.locator('.sr-frame [aria-pressed=true]').getAttribute('data-hit'),'p09-10');
  await shot('overview');
  await page.locator('.sr-zoom').click();
  await page.waitForFunction(()=>{
    const frame=document.querySelector('.sr-window');
    const hit=document.querySelector('.sr-frame [aria-pressed=true]').getBoundingClientRect();
    const box=frame.getBoundingClientRect();
    return frame.scrollWidth>=frame.clientWidth*1.8 && hit.left>box.left && hit.right<box.right && hit.top>box.top && hit.bottom<box.bottom;
  });
  await page.locator('[data-hit="p09-09"]').click();
  assert.equal(await selected.getAttribute('data-id'),'p09-09');
  await shot('zoom');
  await page.locator('.sr-zoom').click();
  await search.fill('no-such-field');
  assert.equal(await page.locator('.sr-row').count(),0);
  await search.fill('供油压力');
  assert.equal(await page.locator('.sr-row').count(),1);
  await search.fill('-44433.0');
  assert.equal(await page.locator('.sr-row').count(),1);
  await page.evaluate(()=>window.show('p07-06'));
  await page.waitForSelector('.sr-row[data-id="p07-06"][aria-pressed=true]');
  await page.close();
  console.log(width,lang,'PASS 9 photos, 75 hit tests, 8 port links, search, selection');
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
