import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.KB_URL??'http://127.0.0.1:5188';
const b=await chromium.launch({channel:'chrome'});
try{
 for(const width of [390,1440]){
  const p=await b.newPage({viewport:{width,height:880}});
  p.setDefaultTimeout(2500);
  await p.addInitScript(()=>localStorage.setItem('field-master.language','zh-CN'));
  await p.goto(base+'/#/field');
  const by=s=>p.locator(s),shot=by('.fp-instrument .btn-primary');
  await by('.fp-plate').waitFor();
  assert.equal(await by('[data-evidence-step]').count(),9);
  assert.equal(await by('.duty-proof').count(),0);
  assert.match(await by('.fp-caption').innerText(),/防护.*皮带/);
  assert.ok((await by('.fp-caption').innerText()).length<=34);
  assert.doesNotMatch(await by('.fp-caption').innerText(),/Pa|°C/);
  for(const k of ['survey','filter','hood','water','temp','bms','power','4:5','refrigerant']){
    assert.equal(await by('.fp-next').getAttribute('data-jump'),k);
    if(k==='bms'){assert.equal(await shot.isDisabled(),true);await by('[data-prediction=higher]').click()}
    if(k==='filter')assert.doesNotMatch(await by('.fp-instrument').innerText(),/已记录，测点/);
    await shot.click();
    assert.equal(await by('[data-evidence-step="'+k+'"]').getAttribute('data-held'),'true');
    if(k==='survey'){
       const layer=i=>by('.fp-tabs button').nth(i).click();
       for(const i of [2,3,1]){
         await layer(i);
         assert.doesNotMatch(await by('.fp-instrument').innerText(),/已记录，测点/);
         assert.equal(await by('.fp-lcd output').innerText(),'—');
       }
       await layer(0);
       assert.match(await by('.fp-caption').innerText(),/运行声平稳/);
       assert.doesNotMatch(await by('.fp-caption').innerText(),/Survey/);
    }
    if(k==='filter'){
       assert.match(await by('.fp-feedback').innerText(),/80 Pa/);
       assert.match(await by('[data-on-plate="filter"]').textContent(),/388.57 Pa/);
    }
    if(k==='hood')assert.match(await by('.fp-feedback').innerText(),/68[01]\.\d Pa/);
    if(k==='temp')assert.match(await by('[data-on-plate="temp"]').textContent(),/12.00.*9.05/);
    if(k==='temp'){
       assert.equal(await by('.duty-proof').count(),1);
       assert.match(await by('.fp-caption').innerText(),/12.00.*9.05.*2.95 K/);
       await by('.fp-station').nth(0).click();
       assert.match(await by('.fp-caption').innerText(),/388.57 Pa.*10.58 m³\/s/);
       await by('.fp-station').nth(5).locator('.fp-key').click();
       assert.equal(await by('.fp-station').nth(5).getAttribute('aria-pressed'),'true');
    }
    if(k!=='refrigerant')await by('.fp-next').click();
  }
  assert.match(await by('.fp-brief').innerText(),/18 min/);
  assert.equal(await by('.fp-progress [data-held=true]').count(),9);
  assert.equal(await by('.fp-table tbody tr').count(),9);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await p.reload();await by('.fp-plate').waitFor();
  assert.equal(await by('.fp-progress [data-held=true]').count(),9);
  await by('.fp-complete').click();
  await by('.fp-log input').fill('34');
  await by('.fp-log .fp-line button').click();
  assert.match(await by('.fp-correction').innerText(),/冷量未闭合/);
  await by('.fp-log input').fill('123.3');
  await by('.fp-log .fp-line button').click();
  await by('.fp-permit').waitFor();
  assert.equal(await by('.fp-correction').count(),0);
  console.log('PASS guided 9 samples and independent duty at',width);
  await p.close();
 }
}finally{await b.close()}
