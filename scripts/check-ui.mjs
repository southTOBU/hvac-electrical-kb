import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { chromium } from 'playwright';

const base = process.env.KB_URL ?? 'http://127.0.0.1:5188';
const caseDir = new URL('../src/data/caseStudies/', import.meta.url);
const workOrders = [];
for (const file of readdirSync(caseDir).filter(f => f.endsWith('Cases.ts'))) {
  workOrders.push(...Object.values(await import(new URL(file, caseDir))).flat());
}
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] });
const failures = new Set();
const routes = {
  roadmap: '.next-up', reference: '.volumes', 'instruments/contact': '.assembly canvas',
  'hardware-lab': '.phy-stage', 'thermo-lab/gauges': '.ph-svg', 'thermo-lab/triage': '.chain-track',
  'real-plant': '.quest-hud', 'triage-drills': '.ts-shell', casebook: '.jobcard-title', studio: '.volumes',
};
const tick = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))));
async function audit(width, height) {
  const p = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
  await p.addInitScript(()=>localStorage.setItem('field-master.language','zh-CN'));
  p.setDefaultTimeout(6000);
  p.on('pageerror', e => failures.add(`${p.url()} ${e.message}`));
  p.on('console', m => { if (m.type() === 'error') failures.add(`${p.url()} ${m.text().slice(0, 130)}`); });
  p.on('response', r => { if (r.status() >= 400) failures.add(`${r.status()} ${r.url()}`); });
  const find = selector => p.locator(selector).first();
  const button = name => p.getByRole('button', { name }).first();
  const demo = async steps => {
    await p.getByRole('button',{name:'分步演示',exact:true}).filter({visible:true}).last().click();
    const guide = p.getByRole('region', { name: '实训步骤' });
    for (let i = 0; i < steps; i++) await guide.getByText('下一步', { exact: true }).click();
    await guide.getByText('演示完成', { exact: false }).first().waitFor();
    await guide.getByText('自由探索').click();
  };
  const endpoints = async slider => {
    await slider.press('Home');
    await slider.press('End');
  };
  const check = async label => {
    await p.evaluate(tick);
    const issues = await p.evaluate(() => {
      const bad = [];
      if (document.documentElement.scrollWidth > innerWidth + 1) bad.push(`body ${document.documentElement.scrollWidth}`);
      if (/NaN|Infinity/.test(document.body.innerText)) bad.push('nonfinite');
      for (const el of document.querySelectorAll('svg path,svg polyline,svg polygon')) {
        if (/NaN|Infinity/.test(el.getAttribute('d') ?? el.getAttribute('points'))) bad.push('geometry');
      }
      for (const el of document.querySelectorAll('button,select,input,textarea')) {
        if (!el.offsetWidth || el.closest('[hidden]')) continue;
        const { left, right } = el.getBoundingClientRect();
        if (left >= -1 && right <= innerWidth + 1) continue;
        let parent = el.parentElement;
        while (parent && !['auto', 'scroll'].includes(getComputedStyle(parent).overflowX)) parent = parent.parentElement;
        if (!parent) bad.push(el.className || el.tagName);
      }
      return [...new Set(bad)];
    });
    if (issues.length) failures.add(`${width} ${label} ${issues.join(', ')}`);
  };
  const go = async (route, selector) => {
    await p.goto(`${base}/#/${route}`);
    await find(selector).waitFor();
    await check(route);
  };
  const clickAll = async (selector, label) => {
    const buttons = p.locator(selector);
    const count = await buttons.count();
    assert.ok(count, selector);
    for (let i = 0; i < count; i++) {
      await buttons.nth(i).click();
      await check(`${label}-${i}`);
    }
  };
  for (const [route, selector] of Object.entries(routes)) {
    await go(route, selector);
    if (process.env.KB_CAPTURE) await p.screenshot({ path: `dist/${width}-${route.replace('/', '-')}.png` });
    if (route === 'reference') {
      await find('[href="#/library/sources"]').click();
      await check('sources');
      await go('library/map','.back-link');
      await find('[data-map-current]').waitFor();
      await find('.skill-all').click();
      assert.equal(await p.locator('[data-course]').count(),116);
    }
    if (route === 'instruments/contact') {
      await find('.assembly canvas').waitFor();
      await find('.assembly canvas').click();
      await demo(3);
      await clickAll('.phy-stage .pill-row button', 'contactor');
      const rigFiles = readdirSync('src/labs').filter(name => name.endsWith('.lab.ts'));
      for (const file of rigFiles) {
        const { default: { id, faults } } = await import(new URL(`../src/labs/${file}`, import.meta.url));
        await go(`instruments/${id}`,'.instrument');
        await p.locator('.instrument > .desk-tabs').getByRole('button',{name:'测量演示',exact:true}).click();
        assert.equal(new URL(p.url()).hash, `#/instruments/${id}`);
        await find('.rig-guide button').click();
        await find('.rig-guide button').click();
        await find('.rig-guide button').click();
        await find('.rig-guide button').click();
        await clickAll('.rig-probes button', id);
        for (const i of [0, 1]) {
          await p.locator('.rig-probes button').nth(i).click();
          await find('.rig-scope button').click();
        }
        await find('.instrument .pill-row button').click();
        await find('.instrument .primer').waitFor();
        await p.getByRole('button', { name: '自由探索', exact: true }).click();
        const selector = p.getByRole('group',{name:'指定故障'});
        for (let i = faults.length - 1; i >= 0; i--) {
          await selector.getByRole('button').nth(i).click();
          assert.ok((await find('.instrument .primer').innerText()).includes(faults[i][0]));
          await check(`${id}-fault-${i}`);
        }
        await selector.evaluate(el => {
          const keys=el.querySelectorAll('button');
          for (let i = 0; i < 100; i++) keys[i%keys.length].click();
        });
        assert.ok((await find('.instrument .primer').innerText()).includes(faults[99 % faults.length][0]));
        await selector.getByRole('button').nth(1).click();
        for (const slider of await p.locator('.rig-probes input').all()) {
          await slider.press('Home');
          await check(`${id}-min`);
          await slider.press('End');
          await check(`${id}-max`);
        }
      }
    }
    if (route === 'hardware-lab') {
      const plant=find('.lab-drawing');
      assert.ok((await plant.boundingBox()).y<height/2);
      await button(/冻结基线/).click();
      await button(/^冷凝结垢$/).click();
      assert.match(await find('.lab-strip').innerText(),/Δ \+6\.1/);
      await button(/^冷却水偏热$/).click();
      assert.match(await find('.lab-strip').innerText(),/Δ \+0\.1/);
      await button(/^冷冻水失流$/).click();
      assert.match(await find('.lab-state').innerText(),/停机/);
      await button(/^设计点$/).click();
      await find('[aria-label="检查螺杆压缩机"]').press('Enter');
      assert.match(await find('.lab-inspection').innerText(),/螺杆压缩机/);
      await button(/放大图纸/).click();
      await button(/图纸全貌/).click();
      await clickAll('.phy-stage .pill-row button', 'chiller');
      await demo(3);
      await go('hardware-lab/pumpdown','[aria-label="抽空回放时间"]');
      await clickAll('.phy-stage .pill-row button', 'pumpdown');
      await button(/^内漏循环$/).click();
      await find('[aria-label="抽空回放时间"]').press('End');
      assert.match(await find('.lab-state').innerText(),/回启 [2-9] 次/);
      await demo(3);
      await go('hardware-lab/txv','.phy-stage [role=slider]');
      await endpoints(find('.phy-stage [role=slider]'));
      await button(/感温包失充/).click();
      await button(/恢复感温包压力/).click();
      await demo(3);
      await go('hardware-lab/meter','.lab-canvas-pane');
      const diagram=find('.lab-canvas-pane svg[viewBox="0 0 640 220"]');
      await diagram.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      const pos=await diagram.boundingBox();
      const loc=(x,y)=>[pos.x+x*pos.width/640,pos.y+y*pos.height/220];
      await p.mouse.move(...loc(245,148));
      await p.mouse.down();
      await p.mouse.move(...loc(345,148),{steps:8});
      await p.mouse.up();
      assert.match(await find('.lab-canvas-pane .chip.is-on').innerText(),/副绕组/);
      const scenes=await p.locator('[aria-label="电路实测场景"] button').all();
      assert.equal(scenes.length,3);
      for (const scene of [...scenes,null]) {
        if (scene) await scene.click();
        else await go('hardware-lab/latch-meter','.lab-canvas-pane');
        await demo(3);
        await clickAll('.dmm-dial-grid button', 'meter');
        await button(/随机盲测/).click();
        const record = button(/记录本次测量/);
        const initialMode = await find('.dmm-dial-grid button[aria-pressed=true]').innerText();
        await p.locator('.dmm-dial-grid button').filter({ hasText: '500V' }).click();
        assert.ok(await record.isDisabled(), 'invalid insulation test must not earn evidence');
        await p.locator('.dmm-dial-grid').getByRole('button',{name:initialMode,exact:true}).click();
        for (const probe of await p.locator('.lab-split .chip').all()) {
          await probe.click();
          if (await record.isEnabled()) await record.click();
          if (await p.locator('.lab-dmm-pane .rig-log').count() === 2) break;
        }
        await find('.lab-split .pill-row button:disabled').waitFor({ state: 'hidden' });
        await find('.lab-split .pill-row .btn-sm').click();
        await find('.lab-dmm-pane .verdict-box').waitFor();
      }
      await go('hardware-lab/star-delta','.lab-cabinet');
      await button(/按下启动/).click();
      await find('.manifold-cluster').getByText('STAR', { exact: true }).waitFor();
      await find('.manifold-cluster').getByText('DELTA', { exact: true }).waitFor({ timeout: 12000 });
      await button(/停机分闸/).click();
      await go('hardware-lab/self-latch','.lab-bench-grid');
      await demo(3);
      await clickAll('.lab-bench-grid button', 'latch');
      await go('hardware-lab/megger-est','.lab-cabinet');
      const test = button(/按下 500V DC/);
      assert.ok(await test.isDisabled());
      await button(/室外隔离开关/).click();
      assert.ok(await button(/三步验电/).isDisabled());
      await button(/异源控制电/).click();
      assert.ok(await button(/三步验电/).isDisabled());
      await button(/母线残压 ·/).click();
      for (let i = 0; i < 3; i++) await button(/三步验电/).click();
      await button(/变频板 UVW/).click();
      await button(/摇表接线极性/).click();
      assert.ok(await test.isDisabled());
      await button(/摇表接线极性/).click();
      await test.click();
      assert.ok(await button(/变频板 UVW/).isDisabled());
      await button(/测完执行/).click();
      assert.ok(await button(/变频板 UVW/).isEnabled());
      await check('insulation');
    }
    if (route === 'thermo-lab/gauges') {
      const dials=find('.lab-dials');
      assert.ok((await dials.boundingBox()).y<height/2);
      await button(/切换表压单位/).click();
      assert.match(await find('.lab-dial').getAttribute('aria-label'),/821 kPaG/);
      await button(/切换表压单位/).click();
      await find('.high-side').click();
      assert.match(await find('.lab-ph p').innerText(),/排温/);
      await demo(4);
      await clickAll('.bench-body > .pill-row .chip', 'fluid');
      await button(/R744/).click();
      assert.match(await find('.high-clamp').innerText(), /SC 不适用/);
      await clickAll('.preset-btn', 'preset');
      await p.locator('.preset-btn').evaluateAll(nodes => {
        for (let i = 0; i < 100; i++) nodes[i % nodes.length].click();
      });
      await clickAll('.ph-state-chip', 'phase');
      for (const slider of await p.locator('.slider-stack [role=slider]').all()) {
        await slider.press('Home');
        await slider.press('End');
      }
      await go('thermo-lab/gauges/vacuum','[aria-label="真空保压时间轴"]');
      await clickAll('.bench-body > .pill-row button', 'vacuum');
      await demo(3);
      await button(/真空曲线盲测/).click();
      await button(/记录此刻/).click();
      const answer = button(/^低回升$/);
      assert.ok(await answer.isDisabled());
      await find('[aria-label="真空保压时间轴"]').press('End');
      await button(/记录此刻/).click();
      await answer.click();
      await find('[aria-label="曲线辨识"] output').waitFor();
      await check('vacuum blind');
    }
    if (route === 'thermo-lab/triage') {
      const switches = p.locator('.sw-block');
      assert.ok(await switches.first().isDisabled());
      await p.locator('.tp-node').nth(4).click();
      await p.locator('.tp-node').nth(3).click();
      await switches.nth(3).click();
      await find('.verdict-box').waitFor();
      await button(/换一道随机断路/).click();
      await go('hardware-lab/pipe','[aria-label="A 探头偏差"]');
      await find('[aria-label="A 探头偏差"]').press('End');
      assert.match(await find('.lab-plate').textContent(),/4\.2 K/);
      await button(/互换两支探头/).click();
      assert.match(await find('.lab-plate').textContent(),/-3\.8 K/);
      await go('library/alarms','.alarm-search-input');
    }
    if (route === 'real-plant') {
      await endpoints(find('[aria-label="频率调速滑块"]'));
      await button(/注入 ABB 故障/).click();
      assert.match(await find('.schem-shell').innerText(), /无运行反馈/);
      await button(/ABB RESET/).click();
      const plantTabs = p.locator('.rp-tablist [role=tab]');
      await plantTabs.nth(2).click();
      assert.match(await find('.quest-current-line').innerText(), /300s\/360s/);
      await plantTabs.nth(1).click();
      assert.match(await find('.quest-current-line').innerText(), /NOKE/);
      await clickAll('.rp-tablist [role=tab]', 'plant');
      assert.equal(await p.locator('.quest-current-line').isVisible(), false);
      const photos = p.locator('[aria-label^="放大查看"]');
      assert.equal(await photos.count(), 11);
      for (const photo of await photos.all()) {
        await photo.click();
        await find('[role=dialog] img').evaluate(img => img.decode());
        await button(/关闭放大图/).click();
      }
    }
    if (route === 'triage-drills') {
      await button(/放大当前节点/).click();
      await find('.ts-graph-pane .react-flow__node').waitFor();
      await button(/查看全树/).click();
      const picker = p.locator('.ts-tree-picker select');
      const narrow = await picker.isVisible();
      assert.equal(narrow, width === 390);
      const options = p.locator(narrow ? '.ts-tree-picker option' : '.ts-tree-pills button');
      assert.ok((await options.count()) > 0);
      for (const [index, tree] of (await options.all()).entries()) {
        const title = await tree.textContent();
        if (narrow) await picker.selectOption({index});
        else await tree.click();
        await p.locator('.ts-shell h2').filter({hasText:title}).first().waitFor();
        if (narrow) assert.equal(await picker.inputValue(), await tree.getAttribute('value'));
        else assert.equal(await tree.getAttribute('aria-pressed'), 'true');
        await button(/模式 A/).click();
        await find('.ts-branch-btn').click();
        await button(/模式 B/).click();
        await find('.ts-shell .lab-canvas-pane .btn.mono').click();
        await find('.ts-shell .lab-dmm-pane .opt-row').click();
        await find('.ts-shell .lab-dmm-pane .verdict-box').waitFor();
        await check(`tree ${title}`);
      }
      await go('triage-drills/drills','.drill-id-tag');
      await go('triage-drills/nz','.back-link');
    }
    if (route === 'casebook') {
      assert.equal(await p.locator('.case-list > li').count(), workOrders.length);
      for (const { id, caseNo, stage4Verification } of workOrders) {
        await p.goto(`${base}/#/casebook/${id}`);
        await p.locator('.jobcard-title', { hasText: caseNo }).waitFor();
        assert.equal(await p.locator('.panel-row').count(), 0);
        await p.locator('.evidence-plan textarea').first().fill('比较相邻区域，先核对负荷与时间');
        await p.locator('.evidence-plan textarea').last().fill('用独立仪表核对反馈，读数不符先查测量链');
        await find('.evidence-plan button').click();
        await find('.option-btn').click();
        await find('.decision-bar button').click();
        await find('.timeline').waitFor();
        for (const _step of stage4Verification) await find('.reveal').click();
        await find('#cs-4 .btn-primary').click();
        await find('#cs-5 .btn-primary').click();
        await find('#cs-6').waitFor();
        await check(id);
      }
    }
    if (route === 'studio') {
      assert.equal(await p.evaluate(() => window.scrollY), 0, 'article opened below its title');
      const articles = readdirSync('content/kb', { recursive: true }).filter(f => f.endsWith('.md')&&!f.endsWith('.en.md'));
      for (const file of articles) {
        const id = file.replaceAll(/[\\/]/g, '.').slice(0, -3);
        await p.goto(`${base}/#/studio/${id}`);
        await p.locator('.reader-id', { hasText: id }).waitFor();
        await check(id);
      }
      await p.keyboard.press('Control+k');
      await find('.cmdk-input').fill('冷媒盲诊');
      await p.locator('.cmdk-item', { hasText: '冷媒盲诊' }).first().click();
      await find('.lab-dials').waitFor();
      for (const theme of ['dark', 'reading', 'light']) {
        await find('button[aria-label^="切换到"]:visible').click();
        await p.waitForSelector(`html[data-theme=${theme}]`);
        await check(theme);
      }
    }
  }
  console.log(`${width}x${height} routes, articles, cases, labs checked`);
  await p.close();
}
try {
  const results = await Promise.allSettled([[1600, 960], [1280, 720], [390, 844]].map(([w, h]) => audit(w, h)));
  for (const result of results) if (result.status === 'rejected') failures.add(String(result.reason.stack));
  if (failures.size) {
    console.error([...failures].slice(0, 25).join('\n'));
    process.exitCode = 1;
  }
} finally {
  await browser.close();
}
