// Integration checks against the actual study pack on a local Vite or preview server.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const base=(process.env.KB_URL??'http://127.0.0.1:5291').replace(/\/$/,'');
const out=process.env.CHILLER_CAPTURE;
const file=path=>JSON.parse(readFileSync(new URL(`../public/field-study/${path}`,import.meta.url),'utf8'));
const study=file('study.json');
const course=file('lesson/course.json');
const browser=await chromium.launch({channel:'chrome'});
const failures=new Set();
async function exercise(width,height,language,theme){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'});
 page.setDefaultTimeout(10000);
 const seen=new Set();
 page.on('response',r=>{
   if(r.status()>=400)failures.add(`${r.status()} ${r.url()}`);
   seen.add(new URL(r.url()).pathname);
 });
 page.on('pageerror',e=>failures.add(e.message));
 page.on('console',m=>{if(m.type()==='error')failures.add(m.text())});
 await page.addInitScript(([lang,color])=>{
   localStorage.setItem('field-master.language',lang);
   localStorage.setItem('hvac_field_master_v3_theme',color);
 },[language,theme]);
 const loc=s=>page.locator(s);
 const shot=async name=>{
   if(out)await page.screenshot({path:`${out}/${width}-${name}.jpg`,quality:86});
 };
 const tab=async id=>{
   await loc(`.fm-nav [data-view="${id}"]`).click();
   await loc(`.fm-nav [data-view="${id}"][aria-pressed=true]`).waitFor();
 };
 const ready=async()=>{
   await loc('.fm-stage[data-loaded="1"] canvas').waitFor({timeout:30000});
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1)))));
 };
 const pin=async name=>{
   await ready();
   const png=await loc('.fm-viewport canvas').screenshot(out?{path:`${out}/${width}-pin-${name}.png`}:{});
   const amber=await page.evaluate(async image=>{
     const img=new Image();img.src=`data:image/png;base64,${image}`;
     await img.decode();
     const c=document.createElement('canvas'); c.width=img.width;c.height=img.height;
     const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
     const {data}=ctx.getImageData(0,0,c.width,c.height);
     let n=0;
     const cx=Math.floor(c.width/2),cy=Math.floor(c.height/2);
     for(let x=cx-24;x<=cx+24;x++)for(let y=cy-24;y<=cy+24;y++){
       const i=(x+c.width*y)*4;
       if(data[i]>=248&&data[i+1]>=173&&data[i+1]<=189&&data[i+2]>=35&&data[i+2]<=51)n++;
     }
     return n;
   },png.toString('base64'));
   console.log(width,name,'amber pixels',amber);
   if(amber<20)failures.add(`${width} ${name} missing marker (${amber} px)`);
 };
 const fit=async name=>{
   const bad=await page.evaluate(()=>{
     const bad=[];
     if(document.documentElement.scrollWidth>innerWidth+1)bad.push(document.documentElement.scrollWidth);
     for(const el of document.querySelectorAll('.fm-desk :is(h1,h2,h3,a,button,img,svg,dl,dd,canvas,input)')){
       if(el.closest('.sr-window,.sr-index,.section-cut,.fm-chart'))continue;
       const r=el.getBoundingClientRect();
       if(r.width>1 && (r.left < -1 || r.right>innerWidth+1))
         bad.push([el.tagName,el.className,el.textContent?.slice(0,40),r.x,r.width]);
     }
     return bad.slice(0,4);
   });
   if(bad.length)failures.add(`${width} ${name} overflow ${JSON.stringify(bad)}`);
 };
 const decoded=async s=>{
   const el=loc(s);await el.waitFor();
   await el.evaluate(img=>img.decode());
   return el.getAttribute('src');
 };
 const hash=async tail=>page.waitForURL(url=>url.hash.endsWith(`/${tail}`));
 const reset=async()=>{await page.evaluate(()=>window.scrollTo(0,0))};
 try {
  await page.goto(`${base}/#/field/models/centrifugal`);
  for(const slug of ['centrifugal','screw']){
   const unit=study.units.find(u=>u.slug===slug);
   const centrifugal=slug==='centrifugal';
   const shots=unit.annotations.filter(a=>a.evidence==='observed');
   const refs=unit.annotations.filter(a=>a.evidence==='reference');
   const nav=`.fm-nav a[href="#/field/models/${slug}"]`;
   if(!centrifugal)await loc(nav).click();
   await loc(`${nav}[aria-current=page]`).waitFor();
   await ready();
   assert((await loc(nav).textContent()).includes(unit.id));
   const canvas=loc('.fm-viewport canvas');
   const gpu=await canvas.evaluate(c=>{
     const gl=c.getContext('webgl2');
     const info=gl.getExtension('WEBGL_debug_renderer_info');
     return gl.getParameter(info?.UNMASKED_RENDERER_WEBGL??gl.RENDERER);
   });
   console.log(width,unit.id,gpu);
   await reset();await fit(`${slug}-observed`);await shot(`${slug}-observed`);
   const before=await canvas.screenshot();
   const box=await canvas.boundingBox();
   const x=box.x+box.width*.4,y=box.y+box.height*.5;
   await page.mouse.move(x,y);await page.mouse.down();
   await page.mouse.move(x+63,y+34,{steps:5});await page.mouse.up();
   assert(!before.equals(await canvas.screenshot()),'Orbit should change the rendered mesh');
   const poses=loc('.fm-tools > div:first-child button');
   const layers=loc('.fm-tools > div:last-child button');
   assert.equal(await poses.count(),5);
   for(let i=0;i<5;i++){
     await poses.nth(i).click();
     assert.equal(await poses.nth(i).getAttribute('aria-pressed'),'true');
   }
   const top=await canvas.screenshot();
   await layers.nth(1).click();await ready();
   const inferred=await canvas.screenshot();
   await layers.nth(2).click();await ready();
   const marked=await canvas.screenshot();
   assert(!top.equals(inferred) && !inferred.equals(marked),'Top, fill and marked fill must differ');
   assert(seen.has(`/field-study/${unit.assets3d.find(a=>a.id==='completion').path}`));
   await shot(`${slug}-inferred`);
   await layers.nth(0).click();await ready();
   assert.equal(await layers.nth(0).getAttribute('aria-pressed'),'true');
   const pins=loc('.fm-legend .fm-labels:not(.fm-ports) button');
   assert.equal(await pins.count(),6);
   for(const [i,entry] of shots.entries()){
    await pins.nth(i).click(); await hash(entry.id);
    assert.equal(await decoded('.fm-detail'),`/field-study/architecture/proof4k/${slug}-${entry.id}.png`);
    await fit(`${slug}-${entry.id}`);await pin(`${slug}-${entry.id}`);
   }
   assert.equal(await loc('.fm-ports button').count(),centrifugal?4:0);
   assert.equal(await loc('[data-view=readings]').count(),centrifugal?1:0);
   if(centrifugal){
    for(const [tag,port] of Object.entries(course.ports)){
      const button=loc('.fm-ports button').filter({hasText:new RegExp(`^${tag}\\b`)});
      await button.click();await hash(tag);await ready();
      assert.equal(await decoded('.fm-detail'),`/field-study/lesson/${course.fieldFrames[port.frames[0]].file}`);
      await fit(tag);await pin(tag);
      if(tag==='ECW'){await reset();await shot('ecw')}
      await loc('.fm-legend .fm-line').click();await hash(port.field);
      await loc(`.sr-row[data-id="${port.field}"][aria-pressed=true]`).waitFor();
      assert.equal(await loc('.sr-row').count(),75);
      assert.equal(await decoded('.sr-frame img'),'/field-study/lesson/photos/02.jpg');
      await fit(`reading-${tag}`);
      if(tag==='ECW'){await reset();await shot('panel')}
      await loc('.sr-port').click();await hash(tag);await ready();
      assert.equal(await button.getAttribute('aria-pressed'),'true');
      await loc('.fm-legend .fm-line').click();await hash(port.field);
      const other=course.points.find(pt=>pt.port===tag && pt.id!==port.field);
      await loc('.sr-peer button').click();
      assert.equal(await loc('.sr-frame [aria-pressed=true]').getAttribute('data-hit'),other.id);
      assert.equal(await decoded('.sr-frame img'),'/field-study/lesson/photos/09.jpg');
      await loc('.sr-port').click();await hash(tag);await ready();
      assert.equal(await button.getAttribute('aria-pressed'),'true');
    }
    console.log(width,'PASS four connection → detail → overview → connection loops');
   }
   await tab('drawing');
   assert.equal(await loc('.fm-legend .fm-labels button').count(),refs.length);
   for(const [i,ref] of refs.entries()){
    await loc('.fm-legend .fm-labels button').nth(i).click();
    const src=study.diagrams.find(d=>d.id===ref.assetId);
    assert.equal(await decoded('.fm-figure img'),`/field-study/${src.path}`);
    const xywh=await loc('.fm-figure i').evaluate(el=>['left','top','width','height'].map(k=>Number.parseFloat(el.style[k])/100));
    assert(xywh.every((v,j)=>Math.abs(v-ref.xywh[j])<0.00001));
    await fit(ref.id);
   }
   await reset();await shot(`${slug}-drawing`);
   await loc('.fm-legend .fm-line').click();await hash(refs.at(-1).presetId);await ready();
   await tab('principle');
   await loc(`.section-plate[data-plate="${slug}"]`).waitFor();
   const motion=loc('.section-motion');
   if(await motion.getAttribute('aria-pressed')==='false')await motion.click();
   await page.waitForFunction(()=>document.querySelector('.section-cut').getAnimations({subtree:true}).some(a=>a.playState==='running'));
   await motion.click();
   assert.equal(await motion.getAttribute('aria-pressed'),'false');
   for(const i of [0,1,2,3]){
     await loc('.section-steps button').nth(i).click();
     assert.equal(await loc('.section-plate').getAttribute('data-stage'),String(i));
     await fit(`${slug}-stage-${i}`);
   }
   await reset();await shot(`${slug}-section`);
   await tab('coverage');
   const s=unit.scan;
   const metrics=await loc('.fm-metrics dd').allTextContents();
   assert.deepEqual(metrics,[`${s.registered} / ${s.selected}`,`${s.mean.toFixed(4)} px`,s.common,`${s.above} / ${s.registered}`,unit.cameraPresets.length,`${shots.length} / ${refs.length}`,unit.faces,s.patch,s.total,s.visible,s.added,s.splats,centrifugal?'75 / 9':'—',centrifugal?4:0,0,0].map(v=>v.toLocaleString('en-NZ')));
   const bins=(await loc('.fm-chart span').allTextContents()).map(Number);
   assert.deepEqual(bins,s.azimuth);assert.equal(bins.reduce((a,b)=>a+b,0),s.registered);
   assert.equal(unit.faces+s.patch,s.total);assert.equal(s.visible+s.added,s.splats);
   await fit(`${slug}-coverage`);await reset();await shot(`${slug}-coverage`);
   console.log(width,slug,'PASS orbit, 5 poses, 3 fill states, 6 anchors,',refs.length,'drawings, animation, 4 stages, 16 metrics');
  }
 }catch(e){
   console.error(page.url(),[...failures]);await shot('failed');throw e;
 }finally{await page.close()}
}
async function practice(){
 const page=await browser.newPage({viewport:{width:390,height:850},reducedMotion:'reduce'});
 page.on('pageerror',e=>failures.add(e.message));
 page.on('response',r=>{if(r.status()>=400)failures.add(r.url())});
 await page.addInitScript(()=>{
   const getContext=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(kind,...args){
     if(kind==='webgl2')return null;
     return getContext.call(this,kind,...args);
   };
   localStorage.setItem('field-master.language','zh-CN');
 });
 page.setDefaultTimeout(10000);
 try{
  await page.goto(`${base}/#/field/models/centrifugal/isolation`);
  const still=page.locator('.fm-stage[data-loaded="-1"] .fm-still');
  await still.waitFor();
  await still.evaluate(img=>img.decode());
  if(out)await page.screenshot({path:`${out}/390-fallback.jpg`});
  const tasks=['isolation','reference','water','rotors'];
  const expected=['p09-15','p03-04','ECW','principle'];
  const correct=[1,2,0,1];
  for(const [i,key] of tasks.entries()){
   const link=page.locator(`.fm-practice nav a[href$="/${key}"]`);
   await link.click();
   await page.locator(`.fm-practice nav a[href$="/${key}"][aria-current=step]`).waitFor();
   const options=page.locator('.fm-options button');
   await options.nth((correct[i]+1)%3).click();
   assert.equal(await options.nth((correct[i]+1)%3).getAttribute('data-ok'),'false');
   await options.nth(correct[i]).click();
   assert.equal(await options.nth(correct[i]).getAttribute('data-ok'),'true');
   await page.locator('.fm-task > div:last-child button').click();
   await page.waitForURL(url=>url.hash.endsWith(`/${expected[i]}`));
   if(i<2)await page.locator(`.sr-row[aria-pressed=true][data-id="${expected[i]}"]`).waitFor();
   if(i===2)await still.waitFor();
   if(i===3)await page.locator('.section-plate[data-plate=screw]').waitFor();
  }
  await page.reload();await page.locator('.fm-practice').waitFor();
  const saved=await page.locator('.fm-practice nav a .num').allTextContents();
  assert.deepEqual(saved,['✓','✓','✓','✓']);
  console.log('PASS fallback image, four exercises with corrections, saved progress and links');
 }finally{await page.close()}
}
try {
 await practice();
 console.log('Chrome',browser.version(),base);
 for(const args of [[1500,1030,'zh-CN','light'],[375,850,'en-NZ','dark']])await exercise(...args);
 assert.deepEqual([...failures],[]);
 console.log('PASS complete chiller integration');
}finally{await browser.close()}
