import {chromium} from 'playwright';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const dir=process.env.FM_SHOTS,base=process.env.KB_URL||'http://127.0.0.1:5188';
if(dir)fs.mkdirSync(dir,{recursive:true});
const b=await chromium.launch({channel:'chrome'}),fail=[],report=[];
try{
 for(const [width,lang,theme] of [[320,'en-NZ','dark'],[390,'zh-CN','light'],[768,'en-NZ','reading'],[1024,'zh-CN','dark'],[1280,'en-NZ','light'],[1440,'zh-CN','light']]){
 const p=await b.newPage({viewport:{width,height:width>500?930:844},reducedMotion:'reduce',hasTouch:width<800});
 await p.addInitScript(([a,t])=>{localStorage.setItem('field-master.language',a);localStorage.setItem('hvac_field_master_v3_theme',t)},[lang,theme]);
 p.on('pageerror',e=>fail.push(String(e)));p.on('console',m=>{if(m.type()==='error')fail.push(m.text())});p.on('response',res=>{if(res.status()>=400)fail.push(res.url())});
 p.setDefaultTimeout(4600);
 async function shot(n){
 await p.evaluate(()=>document.fonts.ready.then(()=>true));
 const x=await p.evaluate(()=>{
 const boxes=Array.from(document.querySelectorAll('.skill-link,.skill-map article,.skill-legend button,.skill-band button,.fp-tabs button,.fp-progress button,.bay-heading .btn,.bay-shortcut,.fp-instrument .btn-primary,.fp-ticks')).map(el=>[el,el.getBoundingClientRect()]).filter(([,r])=>r.width>0);
 return {overflow:document.documentElement.scrollWidth-innerWidth,clipped:boxes.filter(([e,r])=>{
 // Include actual text and child controls, exclude the decorative connectors in the gutter.
 const range=document.createRange();range.selectNodeContents(e);
 return [...range.getClientRects()].some(rect=>rect.left<r.left-2||rect.right>r.right+2);
 }).map(([e])=>e.innerText),overlap:boxes.filter(([,a],i)=>boxes.slice(i+1).some(([,b])=>a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1)).map(([e])=>e.innerText)}
 });
 if(x.overflow>0||x.clipped.length||x.overlap.length)fail.push([width,n,x]);report.push({width,lang,theme,n,...x});
 if(dir)await p.screenshot({path:dir+'/'+width+'-'+n+'.jpg',quality:88});
 }
 await p.goto(base+'/#/library/map/fund.ohm');
 const find=s=>p.locator(s).first();
 await find('.skill-more').waitFor();await shot('ohm');await find('.skill-all').click();await shot('all');
 const volumeLines=await p.locator('.skill-band>button>span').evaluateAll(nodes=>nodes.map(node=>{
   const range=document.createRange();
   range.selectNodeContents(node);
   return new Set([...range.getClientRects()].map(r=>Math.round(r.top))).size;
 }));
 assert.deepEqual(volumeLines,[1,1,1,1,1,1],'Volume numbers should stay on a single line at '+width+' '+lang);
 if(width<500){
   const rows=await p.locator('.skill-controls').evaluate(el=>new Set([...el.children].map(e=>Math.round(e.getBoundingClientRect().top))).size);
   assert.equal(rows,2,'Map controls should stay in two rows at '+width);
 }
 await find('[data-rel-filter=post]').click();assert.equal(await p.locator('[data-course]').count(),14);await shot('next');
 await find('.skill-controls input').fill('fund.ohm');await find('.skill-controls input').press('Enter');await find('.skill-open').waitFor();
 await p.goto(base+'/#/field');await find('.fp-plate').waitFor();await shot('plant');
 await find('.fp-instrument .btn-primary').click();await shot('held');
 for(const n of [1,2,3,4]){await p.locator('.fp-tabs button').nth(n).click();await shot('layer'+n);if(n===2){await find('.fp-instrument .btn-primary').click();await shot('thermal')}}
 await p.close();
 }
 if(dir)fs.writeFileSync(dir+'/viewports.json',JSON.stringify({fail,report},null,2));
 console.log(report.length,'checks',JSON.stringify(fail.slice(0,10)));assert.equal(fail.length,0);
}finally{await b.close()}
