import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';

const url=`${(process.env.KB_URL??'http://127.0.0.1:5291').replace(/\/$/,'')}/#/field/fluid`;
const browser=await chromium.launch({channel:'chrome'});
const errors=[];
try {
 for(const [width,lang] of [[1360,'zh-CN'],[375,'en-NZ']]){
  const page=await browser.newPage({viewport:{width,height:950},reducedMotion:'reduce'});
  page.setDefaultTimeout(5000);
  await page.addInitScript(l=>localStorage.setItem('field-master.language',l),lang);
  const requests=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(r.url().includes('/field-study/')) requests.push(r.url());});
  await page.goto(url);
  const tool=page.locator('.water-duty');
  const inputs=tool.locator('.water-inputs input');
  const values=tool.locator('.heat-focus b');
  const sides=tool.locator('.heat-options button');
  const load=tool.locator('[data-load-water]');
  const act=tool.locator('.fp-line button');
  const meta=tool.locator('.water-origin');
  await tool.waitFor();
  await page.waitForLoadState('networkidle');
  assert.equal(requests.filter(x=>x.includes('course.json')||x.includes('study.json')).length,0);
  assert.equal(await values.last().innerText(),'167.20 kW');
  await load.click();
  await tool.locator('[data-source="field"]').waitFor();
  assert.deepEqual(await values.allInnerTexts(),['1.50 K','— kg/s','— kW']);
  assert.match(await meta.innerText(),/09/);
  await inputs.nth(2).fill('10');
  assert.equal(await meta.getAttribute('data-source'),'practice');
  assert.equal(await values.last().innerText(),'62.70 kW');
  await sides.last().click();
  assert.equal(await inputs.last().inputValue(),'');
  assert.deepEqual(await values.allInnerTexts(),['-3.80 K','— kg/s','— kW']);
  assert.equal(await meta.getAttribute('data-source'),'field');
  await act.first().click();
  assert.equal(await meta.getAttribute('data-source'),'practice');
  await load.click();
  assert.equal(await values.first().innerText(),'-3.80 K');
  await act.nth(1).click();
  assert.equal(await meta.count(),0);
  assert.equal(await values.last().innerText(),'209.00 kW');
  const keys=['ECW','LCW','ECDW','LCDW'];
  for(const [i,key] of keys.entries()){
   const id=`p02-0${i+1}`;
   await page.goto(`${url}/${id}`);
   await tool.locator(`[data-source="field"] [aria-current="true"][data-point="${id}"]`).waitFor();
   assert.equal(await inputs.nth(0).inputValue(),i<2?'39.3':'29.5');
   assert.equal(await inputs.nth(1).inputValue(),i<2?'37.8':'25.7');
   assert.equal(await inputs.nth(2).inputValue(),'');
   assert.equal(await values.first().innerText(),i<2?'1.50 K':'-3.80 K');
   const links=meta.locator(`[data-point="${id}"] a`);
   assert.equal(await links.first().getAttribute('href'),`#/field/models/centrifugal/${id}`);
   assert.equal(await links.last().getAttribute('href'),`#/field/models/centrifugal/${key}`);
   assert.equal(await tool.evaluate(el=>el.scrollWidth-el.clientWidth),0);
   if(width<400&&i===3){
    const instrument=tool.locator('.water-instrument');
    await instrument.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    const warning=instrument.locator('[data-hold=true]');
    const visible=await warning.evaluate(el=>{
     const rect=el.getBoundingClientRect();
     return el.contains(document.elementFromPoint(rect.left+12,rect.bottom-5));
    });
    assert.ok(visible,'The mobile instrument hint should clear the navigation bar');
    if(process.env.WATER_SHOTS)await page.screenshot({path:resolve(process.env.WATER_SHOTS,'water-instrument.png')});
   }
   if(process.env.WATER_SHOTS && i===3) await tool.screenshot({path:resolve(process.env.WATER_SHOTS,`water-duty-${width}.png`)});
   await inputs.first().fill('22.2');
   assert.equal(await meta.getAttribute('data-source'),'practice');
  }
  const count=requests.length;
  await page.goto(`${url}/p09-01`);
  await load.waitFor();
  assert.equal(await meta.count(),0);
  assert.equal(requests.length,count);
  assert.ok(requests.every(x=>!x.includes('photos/')));
  // A modified course and a re-hashed course with mixed photo IDs both fail closed.
  const file='**/field-study/lesson/course.json';
  await page.route(file,r=>r.fulfill({body:'{}',contentType:'application/json'}));
  await page.goto(`${url}/p02-01`);
  await tool.locator('[role=alert]').waitFor();
  assert.equal(await values.last().innerText(),'— kW');
  assert.equal(await meta.count(),0);
  await page.unroute(file);
  const real=await (await page.request.get(`${new URL(url).origin}/field-study/lesson/course.json`)).json();
  real.points.find(q=>q.id==='p02-02').photo=9;
  const body=JSON.stringify(real);
  await page.route(file,r=>r.fulfill({body,contentType:'application/json'}));
  await page.route('**/field-study/study.json',async r=>{
   const index=await (await r.fetch()).json();
   index.files['lesson/course.json']=createHash('sha256').update(body).digest('hex');
   await r.fulfill({json:index});
  });
  await page.goto(`${url}/p02-03`);
  await tool.locator('[role=alert]').waitFor();
  assert.equal(await meta.count(),0);
  assert.equal(await values.last().innerText(),'— kW');
  await page.close();
 }
 assert.deepEqual(errors,[]);
 console.log('PASS · water duty · manual + four deep links · signs, flow, resets, provenance, no mixed screens, hash rejection, 2 widths');
}finally{await browser.close();}
