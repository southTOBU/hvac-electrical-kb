import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const base = process.env.KB_URL ?? 'http://127.0.0.1:5188';
const browser = await chromium.launch({channel:'chrome'});
const errors = [];
async function exercise(width) {
  const page = await browser.newPage({viewport:{width,height:width===390?844:900},reducedMotion:'reduce'});
  await page.addInitScript(()=>localStorage.setItem('field-master.language','zh-CN'));
  page.setDefaultTimeout(6500);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{ if(m.type()==='error') errors.push(m.text().slice(0,200)); });
  const find = selector => page.locator(selector).first();
  const button = name => page.getByRole('button',{name,exact:typeof name==='string'}).first();
  async function check() {
    const bad = await page.evaluate(()=>{
      const problems = [];
      if(document.documentElement.scrollWidth>innerWidth+1) problems.push('document overflow');
      if(/NaN|Infinity/.test(document.body.innerText)) problems.push('non-finite reading');
      for(const el of document.querySelectorAll('.field-work :is(button,select,input),.manual-svg,.reader-plot')) {
        const r = el.getBoundingClientRect();
        if(r.width && !el.closest('.print-scroll') && (r.left< -1 || r.right>innerWidth+1)) problems.push(el.outerHTML.slice(0,90));
      }
      return problems;
    });
    assert.deepEqual(bad,[],`${width} ${page.url()} ${bad.join(';')}`);
  }
  const take = async (key,prediction='higher')=>{
    await find('.tool-tray summary').click();
    await find(`[data-point="${key}"]`).click();
    if(key==='bms') {
      assert.ok(await button(/测量并记录/).isDisabled());
      await find(`[data-prediction="${prediction}"]`).click();
    }
    if(key==='refrigerant') assert.doesNotMatch(await find('.fp-plate').textContent(),/barG/);
    await button(/测量并记录/).click();
  };
  const core = ['filter','hood','water','temp','bms','power','volts','refrigerant'];
  await page.goto(`${base}/#/field`);
  await find('.fp-plate').waitFor();
  await check();
  await take('survey');
  await button('放大机组图').click();
  const scroll = find('.fp-drawing .print-scroll');
  await page.waitForFunction(()=>{
    const box = document.querySelector('.fp-drawing .print-scroll[data-large=true]');
    return box && box.scrollWidth >= Math.max(819,box.clientWidth*1.34);
  });
  assert.ok(await scroll.evaluate(el=>{el.scrollLeft=el.scrollWidth; return el.scrollLeft>0 && el.scrollLeft+el.clientWidth>=el.scrollWidth-1}));
  await page.getByRole('button',{name:/送风口/}).first().waitFor();
  await button('适应机组图宽度').click();
  await page.waitForFunction(()=>{
    const box = document.querySelector('.fp-drawing .print-scroll[data-large=false]');
    return box && box.scrollWidth===box.clientWidth && box.scrollLeft===0;
  });
  await button('控制回路').click();
  assert.equal(await page.locator('.fp-trace polyline').count(),0);
  await button('端子 X9').press('Enter');
  await button(/测量并记录/).click();
  assert.equal(await page.locator('.fp-trace polyline').count(),1);
  await button(/Hi-Z/).click();
  await button(/测量并记录/).click();
  assert.match(await find('.fp-lcd').innerText(),/0\.01 V/);
  await button(/LoZ/).click();
  await button('红笔').click();
  await button('端子 A1').press('Space');
  for (const key of core) await take(key);
  await page.getByRole('link',{name:'三界切割',exact:true}).click();
  await find('.reader-title').waitFor();
  await page.goBack();
  await find('.fp-table').waitFor();
  await page.reload();
  await find('.fp-table').waitFor();
  await find('.fp-log input').fill('123.2');
  await button('核对证据并隔离').click();
  for (const btn of await page.locator('.fp-permit .fp-line button').all()) await btn.click();
  await page.getByLabel('更换滤网，核对密封').check();
  await page.getByLabel('校准出水探头').check();
  await button('执行所选修复').click();
  await button(/防护复位/).click();
  assert.equal(await page.locator('[data-on-plate]').count(),0);
  await button('提交复验').click();
  assert.match(await find('.fp-status').innerText(),/缺项/);
  for(const key of ['survey',...core]) await take(key,'match');
  await button('提交复验').click();
  await find('.fp-action textarea').fill('Readings verified under load.');
  await button(/Readings were verified/).click();
  await button('核对并生成工单').click();
  const sheet = await find('.fp-report').innerText();
  assert.match(sheet,/Retest 1/);
  assert.doesNotMatch(sheet,/[\u4e00-\u9fff]/);
  await check();
  await button('错因派单').click();
  assert.ok(await button(/确认记录无异常/).isDisabled());
  for(const title of await page.getByRole('button',{name:/^调阅/}).allTextContents()) await button(title).click();
  await page.locator('.fp-intake',{hasText:'来源未确认'}).getByRole('button').click();
  await button(/核对整改回执/).click();
  await button('控制回路').click();
  await button('A').click();
  await button(/测量并记录/).click();
  await page.getByText(/停止作业 · 不予放行/).waitFor();
  assert.equal(await page.locator('.fp-report').count(),0);
  const station=async name=>{
    await button('全部台位').click();
    await page.getByRole('link',{name,exact:true}).click();
  };
  await station('信号总线');
  await find('.fp-scope').waitFor();
  for(const name of ['RS-485','EEV','VFD']) {
    await button(name).click();
    for(const slider of await page.locator('.fp-service [role=slider]').all()) await slider.press('End');
    await check();
  }
  await station('水油快检');
  // The previous station can still show its three signal buttons during the route change.
  const water = page.locator('.fp-service');
  const readings = water.locator('.fp-history .num');
  for (const name of ['入口','出口','回减供','探头互换后回减供']) {
    await water.getByRole('button',{name,exact:true}).click();
  }
  assert.deepEqual(await readings.allTextContents(),['217.6 kPa','192.0 kPa','6.5 K','3.5 K']);
  assert.equal(await water.locator('.water-pair output').innerText(),'217.4 → 167.2 kW');
  await water.getByRole('slider',{name:'模拟水量',exact:true}).press('End');
  assert.deepEqual(await readings.allTextContents(),['— kPa','— kPa','— K','— K']);
  assert.equal(await page.locator('.fp-service .fp-lcd output').filter({hasText:'kW'}).count(),0);
  await check();
  await station('回收气密');
  const next = button('校验并进入下一步');
  await find('.fp-service input').check();
  await next.click();
  await next.click();
  assert.match(await find('.fp-service .fp-stop').textContent(),/禁止回收/);
  await find('.fp-service [role=slider]').press('Home');
  await next.click();
  await next.click();
  await next.click();
  assert.match(await find('.fp-service .fp-stop').textContent(),/压降/);
  await button(/卸压、重新检漏/).click();
  await next.click();
  await next.click();
  await next.click();
  assert.match(await find('.fp-service .fp-stop').textContent(),/系统端/);
  for (const input of await page.locator('.fp-service input').all()) await input.click();
  await find('.fp-service [role=slider]').press('End');
  await next.click();
  for (const input of await page.locator('.fp-service input').all()) await input.check();
  await next.click();
  await page.getByText(/模拟工艺验收完成/).waitFor();
  await check();
  const search=async(query,kind)=>{
    await page.keyboard.press('Control+k');
    await find('.cmdk-input').fill(query);
    await page.locator('.cmdk-item').filter({hasText:kind}).first().click();
  };
  await search('15001','原厂故障码');
  assert.equal(await find('.alarm-search-input').inputValue(),'15001');
  await search('mind-04','15秒口述');
  await page.locator('.drill-id-tag',{hasText:'mind-04'}).waitFor();
  await search('soft-in-fr1','照片点位');
  await find('[data-hotspot="soft-in-fr1"][aria-pressed=true]').waitFor();
  await page.locator('.ips-hud a[href="#/studio/motor.soft-starter-bypass"]').first().click();
  const links=page.locator('.reader-links').filter({hasText:'现场关联'});
  if(!await links.evaluate(el=>el.open)) await links.locator('summary').click();
  await find('.reader-links a[href="#/real-plant/soft-in-fr1"]').click();
  await find('[data-hotspot="soft-in-fr1"][aria-pressed=true]').waitFor();
  await find('button[aria-label^="切换到"]:visible').click();
  let drawings=0;
  for(const file of readdirSync('content/kb',{recursive:true}).filter(f=>f.endsWith('.md')&&!f.endsWith('.en.md'))) {
    const article=readFileSync(`content/kb/${file}`,'utf8');
    const count=[...article.matchAll(/^```[^\n]*\n([\s\S]*?)^```/gm)].filter(m=>/[─│┬┌═►←↑╭]/.test(m[1])).length;
    if (!count) continue;
    const id=file.replaceAll(/[\\/]/g,'.').slice(0,-3);
    await page.goto(`${base}/#/studio/${id}`);
    await page.locator('.reader-id',{hasText:id}).waitFor();
    assert.equal(await page.locator('.manual-drawing').count(),count,id);
    drawings+=count;
    await check();
  }
  for(const id of ['fund.three-phase','fund.ohm','ctrl.pressure-switch','motor.soft-starter-bypass','chiller.approach-temp','chiller.centrifugal-maglev','coldchain.defrost-sequence','ref.compressor-mech','ref.sh-sc-matrix']){
    await page.goto(`${base}/#/studio/${id}`);
    await page.locator('.reader-id',{hasText:id}).waitFor();
    const slider=find('.reader-lab [role=slider]');
    await slider.press('Home');
    const start=await find('.reader-lab > output').innerText();
    await slider.press(id==='fund.three-phase'?'ArrowRight':'End');
    assert.notEqual(await find('.reader-lab > output').innerText(),start,id);
    await check();
  }
  await page.getByRole('link',{name:'带工况到双表台'}).click();
  await find('.lab-dials').waitFor();
  assert.match(page.url(),/gauges\/R410A,32,120,0,100,0,0/);
  await page.reload();
  await find('.lab-dials').waitFor();
  assert.equal(await page.getByRole('slider',{name:'冷媒充注量'}).getAttribute('aria-valuenow'),'120');
  console.log(`${width}: dispatch, retest, handover, veto, process, search, ${drawings} drawings and 9 interactive models passed`);
  await page.close();
}
try {
  await Promise.all([1440,390].map(exercise));
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
}
