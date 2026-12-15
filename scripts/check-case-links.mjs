import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
const errors=[];
try{
 for(const [width,language] of [[390,'zh-CN'],[1420,'en-NZ']]){
  const page=await browser.newPage({viewport:{width,height:890},reducedMotion:'reduce'});
  page.setDefaultTimeout(5500);
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(l=>localStorage.setItem('field-master.language',l),language);
  for(const [ix,anchor] of ['area-p03-02','endcap','cabinet','shell','ECDW'].entries()){
   await page.goto((process.env.KB_URL??'http://127.0.0.1:5291')+'/#/casebook/case-0'+(ix+1));
   const row=page.locator('.jobcard-measure');
   await page.locator('.jobcard-title').waitFor();
   await page.getByText(width===390?'全文精读':'Full dossier',{exact:true}).first().click();
   await row.locator('a').waitFor();
   assert((await row.locator('a').getAttribute('href')).endsWith('/'+anchor));
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await row.locator('a').click();
   await page.locator('.fm-stage[data-loaded="1"]').waitFor({timeout:15000});
   assert.equal(new URL(page.url()).hash.split('/').at(-1),anchor);
   if(ix===0)await page.locator('[data-zone=cond]').waitFor();
  }
  await page.close();
 }
 assert.deepEqual(errors,[]);
 console.log('PASS 5 chiller cases × 2 viewports → independent teaching evidence');
}finally{await browser.close()}
