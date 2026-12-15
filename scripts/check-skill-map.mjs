import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {readdirSync,readFileSync} from 'node:fs';
const base=process.env.KB_URL??'http://127.0.0.1:5188';
const root=new URL('../content/kb/',import.meta.url);
const deps=new Map();
for(const f of readdirSync(root,{recursive:true})){
  if(!f.endsWith('.md')||f.endsWith('.en.md'))continue;
  const src=readFileSync(new URL(f.replaceAll('\\','/'),root),'utf8');
  deps.set(/^id: (.+)/m.exec(src)[1].trim(),(/^prereqs: \[(.*)\]/m.exec(src)?.[1]||'').split(',').map(k=>k.trim()).filter(Boolean));
}
const b=await chromium.launch({channel:'chrome'});
try{
 const p=await b.newPage({viewport:{width:1440,height:930}}),errors=[];
 p.setDefaultTimeout(4200);
 p.on('pageerror',e=>errors.push(String(e)));
 await p.goto(base+'/#/library/map');
 await p.locator('[data-map-current]').waitFor();
 await p.locator('.skill-all').click();
 const ids=await p.locator('[data-course]').evaluateAll(ns=>ns.map(n=>n.dataset.course));
 assert.deepEqual(ids.sort(),[...deps.keys()].sort());
 assert.equal(await p.locator('[data-branch]').count(),19);
 assert.equal(await p.locator('[data-tick]').count(),116);
 await p.locator('[data-branch=fund]').click();
 assert.equal(await p.locator('[data-course]').count(),ids.filter(k=>k.startsWith('fund.')).length);
 await p.locator('.skill-all').click();
 await p.locator('[data-rel-filter=post]').click();
 const direct=await p.locator('[data-course]').evaluateAll(ns=>ns.map(n=>n.dataset.course));
 assert.deepEqual(direct.sort(),ids.filter(k=>deps.get(k).includes('safe.loto')).sort());
 await p.locator('[data-rel-filter=post]').click();
 const wrapped=await p.locator('[data-course]>span:first-child').evaluateAll(ns=>ns.filter(n=>n.offsetHeight>21).length);
 assert.equal(wrapped,0,'lesson numbers must fit a single row');
 let num=0;
 for(const [id,prereqs] of deps){
   if(!await p.locator('[data-course]').count())await p.locator('.skill-all').click();
   const tick=await p.evaluate(()=>{const read=rel=>[...document.querySelectorAll('[data-tick][data-related="'+rel+'"]')].map(n=>n.dataset.tick).sort();return {id:read('here')[0],pri:read('pre'),post:read('post')}});
   assert.deepEqual(tick.pri,[...deps.get(tick.id)].sort());
   assert.deepEqual(tick.post,ids.filter(k=>deps.get(k).includes(tick.id)).sort());
   await p.locator('[data-course="'+id+'"]').click();
   await p.locator('[data-map-current="'+id+'"]').waitFor();
   const snap=await p.evaluate(()=>{
     const data=key=>Array.from(document.querySelectorAll('[data-'+key+']'),n=>n.getAttribute('data-'+key));
     const boxes=[...document.querySelectorAll('.skill-link,[data-map-current]')].map(e=>e.getBoundingClientRect());
     return {pre:data('pre'),post:data('post'),overlap:boxes.some((a,i)=>boxes.slice(i+1).some(b=>b.left<a.right&&b.right>a.left&&b.top<a.bottom&&a.top<b.bottom)),font:Math.min(...[...document.querySelectorAll('.skill-link strong')].map(n=>parseFloat(getComputedStyle(n).fontSize))),overflow:document.documentElement.scrollWidth>innerWidth};
   });
   assert.deepEqual(snap.pre.sort(),prereqs.slice().sort(),id);
   const more=p.locator('.skill-more');
   if(await more.count()){
     const pages=Number((await more.innerText()).split('/')[1].trim());
     for(let i=1;i<pages;i++){
       await more.click();
       snap.post.push(...await p.locator('[data-post]').evaluateAll(ns=>ns.map(n=>n.dataset.post)));
     }
   }
   assert.deepEqual(snap.post.sort(),[...deps.keys()].filter(k=>deps.get(k).includes(id)).sort(),id);
   assert(!snap.overlap&&!snap.overflow&&snap.font>=13,id+' '+JSON.stringify(snap));
   num+=snap.pre.length;
 }
 await p.locator('.skill-all').click();
 await p.locator('[data-course="fund.ohm"]').click();
 await p.locator('[data-post]').first().click();
 const now=await p.locator('[data-map-current]').getAttribute('data-map-current');
 await p.reload(); await p.locator('[data-map-current="'+now+'"]').waitFor();
 await p.locator('.skill-plan summary').click();
 const route=await p.locator('[data-lesson]').evaluateAll(ns=>ns.map(n=>n.dataset.lesson));
 assert(route.includes(now));
 for(const k of route)for(const pre of deps.get(k))assert(route.includes(pre)&&route.indexOf(pre)<route.indexOf(k));
 await p.setViewportSize({width:390,height:844});
 await p.locator('.skill-open').click(); await p.locator('.reader-title').waitFor();
 await p.goBack();await p.locator('[data-map-current="'+now+'"]').waitFor();
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 assert.deepEqual(errors,[]);
 console.log('PASS',deps.size,'topics',num,'edges both directions, readable size, overlap, queue, deep link and read/return');
}finally{await b.close()}
