import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { questions } from '../src/data/questions/field.ts';

const base = process.env.KB_URL ?? 'http://127.0.0.1:5732';
const browser = await chromium.launch({channel:'chrome'});
const errors=[];
try {
 for (const [width,language,theme] of [[1392,'zh-CN','light'],[390,'en-NZ','dark'],[768,'dual','reading']]) {
  const page=await browser.newPage({viewport:{width,height:924},reducedMotion:'reduce'});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  await page.addInitScript(([mode,color])=>{
   localStorage.setItem('field-master.language',mode);
   localStorage.setItem('hvac_field_master_v3_theme',color);
  },[language,theme]);
  await page.goto(`${base}/#/roadmap`);
  const wait=()=>page.waitForSelector('.next-up');
  await wait();
  assert.equal(await page.locator('.stage').count(),5);
  const topics=await page.locator('.kp-check').evaluateAll(rows=>rows.map(b=>[b.dataset.topic,b.dataset.requires?.split(' ').filter(Boolean)]));
  const seen=new Set();
  for(const [id,deps] of topics){
   assert(id && !seen.has(id));
   for(const d of deps)assert(seen.has(d),`${id} missing prerequisite ${d}`);
   seen.add(id);
  }
  console.log(width,topics.length,'real topics in prerequisite order');
  const shot=async name=>{
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   if(process.env.ROADMAP_CAPTURE)await page.screenshot({path:`${process.env.ROADMAP_CAPTURE}/${width}${name}.jpg`});
  };
  await shot('home');
  for(const machine of ['centrifugal','screw']){
   const href=`#/field/models/${machine}`;
   await page.locator(`.route a[href="${href}"]`).first().click();
   await page.waitForURL(`**/${href}`);
   await page.getByText(machine==='centrifugal'?'CH-B1-02':'CH-B1-04',{exact:false}).first().waitFor({timeout:5000});
   await page.goBack(); await wait();
  }
  await page.locator('.route-practice button').first().click();
  await page.waitForURL('**/#/hardware-lab');
  await page.waitForSelector('.phy-stage');
  await page.goBack(); await wait();
  const work=page.locator('.route-practice [data-job]');
  const job=await work.getAttribute('data-job');
  await work.click();
  await page.waitForURL(`**/#/casebook/${job}`);
  await page.waitForSelector('.jobcard-title');
  await page.goBack(); await wait();
  const q=questions.find(q=>seen.has(q.sectionId)&&q.axis===4);
  await page.evaluate(({q,ids})=>{
   localStorage.setItem('hvac_field_master_v3_read_kps',JSON.stringify(ids));
   localStorage.setItem('field-master.exam.v2',JSON.stringify({book:{recent:{[q.id]:{key:q.id,points:[-1,-1,-1,-1,0],veto:true}},attempts:1}}));
  },{q,ids:[...seen]});
  await page.reload();await wait();
  const lesson=page.locator('.next-up');
  assert.equal(await lesson.getAttribute('data-topic'),q.sectionId);
  assert.equal(await lesson.locator(`a[href="#/exam/${q.sectionId}"]`).count(),1);
  await shot('review');
  await lesson.locator('a[href^="#/exam/"]').click();
  await page.waitForURL(`**/#/exam/${q.sectionId}`);
  await page.waitForSelector('select');
  assert.equal(await page.locator('select').first().inputValue(),q.sectionId);
  await page.goBack(); await wait();
  await page.locator('[data-path="read"]').click();
  await page.locator('.route-filter-bar button').last().click();
  assert.equal(await page.locator('.kp-check').count(),0);
  await page.close();
 }
 assert.deepEqual(errors,[]);
 console.log('PASS roadmap');
} finally {await browser.close()}
