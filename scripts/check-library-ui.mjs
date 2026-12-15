import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const base=process.env.KB_URL??'http://127.0.0.1:5188';
const taxonomy=JSON.parse(readFileSync('content/taxonomy.json','utf8'));
const expected=taxonomy.domains.flatMap(d=>d.kps.map(k=>`#/studio/${k.id}`));
const browser=await chromium.launch({channel:'chrome'});
async function check(width) {
  const p=await browser.newPage({viewport:{width,height:width===390?844:900}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(6500);
  const button=name=>p.getByRole('button',{name,exact:true});
  const go=async route=>p.goto(`${base}/#/${route}`);
  const fits=async()=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,p.url());
  async function language(code) {
    if(width===390) await p.locator('.topbar .text-btn').click();
    await p.locator('.language-keys:visible').last().getByRole('button',{name:code,exact:true}).click();
    if(width===390) await p.keyboard.press('Escape');
  }
  await go('library');
  await p.locator('.folder').waitFor();
  assert.equal(await p.locator('html').getAttribute('lang'),'en-NZ');
  assert.equal(await p.locator('.rail-nav:visible a,.tabbar:visible a').count(),4);
  assert.equal(await p.locator('.volume').count(),6);
  const linked=[];
  const folders=taxonomy.volumes.flatMap(v=>v.folders);
  const jump=p.locator('.chapter-jump select');
  if(width===390) {
    assert.equal(await jump.locator('optgroup').count(),taxonomy.volumes.length);
    assert.deepEqual(await jump.locator('option').evaluateAll(es=>es.map(e=>e.value)),folders);
    await jump.selectOption(folders.at(-1));
  }
  for(const id of folders) {
    if(width===390) {
      await jump.selectOption(id);
      await p.waitForURL(`${base}/#/library/${id}`);
      assert.equal(await jump.inputValue(),id);
    } else await go(`library/${id}`);
    await p.locator(`.chapters a[href="#/library/${id}"][aria-current]`).waitFor({state:width===390?'attached':'visible'});
    await fits();
    linked.push(...await p.locator('.topic-row').evaluateAll(es=>es.map(e=>e.hash)));
  }
  assert.deepEqual(linked.sort(),expected.sort());
  await go('studio/ctrl.contactor');
  await p.locator('.reader-title',{hasText:'AC Contactors'}).waitFor();
  assert.equal(await p.locator('.reader .edition').getByText(/translation pending/).count(),0);
  await button('Mark as read').click();
  await p.locator('.topic-tools a[href="#/instruments/contact"]').click();
  await button('Latch logic').click();
  await p.locator('.lab-bench-grid').waitFor();
  await button('Probe circuit').click();
  await p.locator('.dmm-dial-grid').waitFor();
  await button('All stations').click();
  assert.equal(await p.locator('.station-map section').count(),3);
  await p.getByRole('link',{name:'Interlocks'}).click();
  await p.locator('.fp-split summary').click();
  assert.equal(await p.locator('.bay select').count(),0);
  await p.locator('.fp-split .sockets button').nth(3).press('Space');
  await p.locator('.fp-split').getByText('Sample',{exact:true}).click();
  await p.locator('.fp-split .fp-history').waitFor();
  await fits();
  await go('studio/safe.first-aid');
  await p.getByText('Electric shock response',{exact:true}).first().waitFor();
  await language('EN+ZH');
  await button('中文对照').click();
  await p.locator('.reader-title',{hasText:'触电急救'}).waitFor();
  await button('Show English').click();
  await p.reload();
  await button('中文对照').waitFor();
  await go('casebook/case-29');
  await p.locator('.call-quote',{hasText:'BMS'}).waitFor();
  await p.locator('.evidence-plan textarea').first().fill('Verify the span');
  await button('中文对照').click();
  assert.match(await p.locator('.call-quote').innerText(),/西翼/);
  assert.equal(await p.locator('.evidence-plan textarea').first().inputValue(),'Verify the span');
  await go('triage-drills/sim/ts.contactor-chatter');
  await p.locator('.ts-shell h2').filter({hasText:/Contactor Won’t Pull In/}).first().waitFor();
  if(width === 390) assert.equal(await p.locator('.ts-tree-picker select').inputValue(), 'ts.contactor-chatter');
  else await p.locator('.ts-tree-pills [aria-pressed=true]').filter({hasText:/Contactor Won’t Pull In/}).waitFor();
  await p.locator('.ts-branch-btn',{hasText:'Rapid machine-gun'}).click();
  const path=p.locator('.ts-shell .tag').filter({hasText:/^1\./}).first();
  assert.match(await path.innerText(),/Rapid machine-gun/);
  await button('中文对照').click();
  assert.match(await path.innerText(),/连发/);
  await button('Show English').click();
  await p.getByRole('button',{name:/Mode B/}).click();
  await p.locator('.ts-shell .lab-canvas-pane .btn.mono').first().click();
  await p.locator('.ts-shell .lab-dmm-pane .opt-row').first().click();
  const verdict=p.locator('.ts-shell .verdict-box').getByText(/Evidence score/);
  const score=await verdict.innerText();
  await button('中文对照').click();
  assert.equal(await verdict.innerText(),score);
  await go('exam/safe.first-aid');
  await button('Start paper').click();
  await p.locator('.fm-choice',{hasText:'Call 111'}).click();
  await language('ZH');
  const chosen=p.locator('.fm-choice[aria-pressed=true]');
  assert.match(await chosen.innerText(),/111/);
  await language('EN-NZ');
  assert.match(await chosen.innerText(),/call 111/i);
  await button('Submit').click();
  await button('Confirm submission').click();
  await p.locator('.fm-grade').waitFor();
  assert.match(await p.locator('.fm-grade').innerText(),/100 \/ 100/);
  await fits();
  assert.deepEqual(errors,[]);
  await p.close();
  console.log(`${width}: ${linked.length} unique topic links, station switch, probe, bilingual fallback, case draft and stable marking passed`);
}
try {
  await Promise.all([390,1440].map(check));
} finally {
  await browser.close();
}
