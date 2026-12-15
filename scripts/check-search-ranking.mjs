import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {chromium} from 'playwright';

const url=process.env.KB_URL??'http://127.0.0.1:5188';
const kb='content/kb/';
const browser=await chromium.launch({channel:'chrome'});
const errors=[];

function passages(zh){
 const rows=[];
 for(const domain of readdirSync(kb,{withFileTypes:true}).filter(x=>x.isDirectory())){
  for(const file of readdirSync(kb+domain.name)){
   if(!file.endsWith('.md')||file.endsWith('.en.md')===zh)continue;
   const article=readFileSync(kb+domain.name+'/'+file,'utf8').replaceAll('\r','');
   const [,meta,...parts]=article.split(/^---$/m);
   const body=parts.join('\n').replace(/^\[\^(\w+)\]:\s*(.+)$/gm,'');
   const pattern=zh?/[\u4e00-\u9fff]{6,}/gu:/[A-Za-z][A-Za-z '-]{18,}/gu;
   const sample=(body.match(pattern)??[]).map(t=>t.trim().slice(0,32)).filter(v=>!meta.includes(v)).sort((a,b)=>b.length-a.length)[0];
   const id=domain.name+'.'+file.replace(/(?:\.en)?\.md$/,'');
   assert(sample,id);
   rows.push({id,sample});
  }
 }
 return rows;
}
async function check(lang,width) {
 const zh=lang==='zh-CN';
 const p=await browser.newPage({viewport:{width,height:920},reducedMotion:'reduce'});
 p.on('pageerror',err=>errors.push(err.message));
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 p.setDefaultTimeout(6000);
 await p.addInitScript(l=>localStorage.setItem('field-master.language',l),lang);
 await p.goto(url+'/#/library');
 await p.locator('.volumes').waitFor();
 await p.keyboard.press('Control+k');
 const input=p.locator('.cmdk-input');
 const rows=passages(zh);
 assert.equal(rows.length,116);
 const failed=[];
 for(const {id,sample} of rows){
   await input.fill(sample);
   await p.locator('.cmdk-item-sub').filter({hasText:new RegExp(' · '+id.replaceAll('.','[.]')+'$')}).first().waitFor();
   const first=await p.locator('.cmdk-item-sub').first().textContent();
   if(!first.endsWith(' · '+id))failed.push({id,sample,first});
 }
 console.log(lang,'first',rows.length-failed.length,'/',rows.length,failed.slice(0,3));
 await p.close();
 return failed.length;
}
try{
 const failed=await Promise.all([check('zh-CN',390),check('en-NZ',1440)]);
 assert.deepEqual(errors,[]);
 assert.deepEqual(failed,[0,0]);
}finally{await browser.close()}
