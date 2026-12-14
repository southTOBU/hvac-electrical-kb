import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { caseQuestion, questions } from '../src/data/questions/field.ts';
import { briefs, prediction } from '../src/engines/assessment.ts';
import signal from '../src/labs/signal.lab.ts';

const base=process.env.KB_URL??'http://127.0.0.1:5188';
const browser=await chromium.launch({channel:'chrome'});
const failures=[];
const bank=[...questions];
for(const filename of readdirSync('src/data/caseStudies').filter(f=>f.endsWith('Cases.ts'))) {
  const orders=Object.values(await import(`../src/data/caseStudies/${filename}`)).flat();
  bank.push(...orders.map(caseQuestion));
}
async function run(width,height) {
  const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
  await p.addInitScript(()=>localStorage.setItem('field-master.language','zh-CN'));
  p.setDefaultTimeout(6000);
  p.on('pageerror',e=>failures.push(e.message));
  p.on('console',msg=>{if(msg.type()==='error') failures.push(msg.text());});
  p.on('response',r=>{if(r.status()>=400) failures.push(r.url());});
  const button=name=>p.getByRole('button',{name,exact:true});
  const choose=(group,index)=>p.getByRole('group',{name:group,exact:true}).getByRole('button').nth(index).click();
  const db=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('field-master.exam.v2')));
  const check=async name=>{
    await p.evaluate(()=>document.fonts.ready);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth ||
      /NaN|Infinity/.test(document.body.innerText) ||
      [...document.querySelectorAll('.fm-exam button,.fm-exam select,.fm-exam textarea')].some(el=>{
        const r=el.getBoundingClientRect();
        return r.x < -1 || r.right>innerWidth+1;
      })),false,`${width} ${name}`);
    if(process.env.KB_CAPTURE) await p.screenshot({path:`docs/diagram/${name}-${width}.png`});
  };
  const submit=async()=>{
    await button('交卷').click();
    await button('确认交卷').click();
    await p.locator('.fm-grade').waitFor();
  };
  const sit=async()=>{
    const {attempt}=await db();
    for(const [i,id] of attempt.ids.entries()){
      const q=bank.find(item=>item.id===id);
      if(q.unit) await p.locator('.fm-sheet input').fill(q.answer);
      else for(const text of q.axis===3&&!q.order?q.options:[q.answer]) await p.locator('.fm-choice').nth(attempt.options[id].indexOf(text)).click();
      if(i+1<attempt.ids.length) await button('下一题').click();
    }
    await submit();
    assert.match(await p.locator('.fm-grade').innerText(),/通过 · 100/);
  };
  await p.goto(`${base}/#/exam`);
  await p.locator('.fm-radar').waitFor();
  await check('exam');
  await button('资料溯源').click();
  await p.getByLabel('检索工程来源').fill('060G1037');
  assert.equal(await p.locator('.fm-citations details').count(),1);
  await p.locator('summary').click();
  await check('source');
  await button('笔试组卷').click();
  await p.locator('.fm-choice').last().click();
  await button('开始笔试').click();
  await p.locator('textarea').fill('先看压力基准');
  const original=(await db()).attempt;
  await p.reload();
  await p.locator('textarea').waitFor();
  assert.equal(await p.locator('textarea').inputValue(),'先看压力基准');
  assert.equal((await db()).attempt.deadline,original.deadline);
  await sit();
  await p.locator('.fm-review summary').first().click();
  await check('review');
  await button('返回考场').click();
  await p.locator('.fm-choice').filter({hasText:'工单决策'}).click();
  await button('开始笔试').click();
  await p.locator('.fm-sheet summary').click();
  await check('case-exam');
  await sit();
  await button('返回考场').click();
  await button('实操盲考').click();
  await p.getByLabel('调度范围').selectOption('signal');
  await button('随机接单').click();
  await choose('作业判断',2);
  await p.locator('.fm-grade').waitFor();
  assert.match(await p.locator('.fm-grade').innerText(),/安全否决/);
  const fault=(await db()).attempt.work.fault;
  await button('返回考场').click();
  await button('错题本 1').click();
  await p.locator('.fm-choice').click();
  assert.equal((await db()).attempt.work.fault,fault);
  await choose('作业判断',1);
  await button('标准口').click();
  const tool=p.getByRole('group',{name:'选择仪表'});
  await tool.getByRole('button',{name:'电压表'}).click();
  await button('UB').click();
  await button('0V').click();
  await button('读取端子电压').click();
  await button('OUT').click();
  await button('读取端子电压').click();
  await check('practical');
  for(const point of [3,5]) {
    if(!signal.faults[fault][1].includes(point)) continue;
    await tool.getByRole('button',{name:signal.points[point][1],exact:true}).click();
    await button(signal.points[point][0]).click();
  }
  for(const index of signal.faults[fault][1]) await p.locator('.fm-check').filter({hasText:signal.points[index][0]}).locator('input').check();
  await choose('最终定位',fault);
  const w=(await db()).attempt.work;
  let n=0;
  for(let id=0;id<signal.faults.length && n<2;id++){
    const point=w.selected.find(v=>prediction(signal,w,id,v));
    if(point===undefined) continue;
    const fields=p.locator('.fm-proof').nth(n++);
    await choose(`排除假设 ${n}`,id);
    await fields.locator(`[data-proof="${point}"]`).click();
    await fields.getByRole('button',{name:prediction(signal,w,id,point)===1?'更高':'更低'}).click();
  }
  await button(briefs.signal.verify).click();
  await submit();
  assert.match(await p.locator('.fm-grade').innerText(),/通过 · 100/);
  await button('返回考场').click();
  await button('错题本 0').click();
  await p.locator('button[aria-label^="切换到"]:visible').first().click();
  await check('radar-dark');
  await p.locator('button[aria-label^="切换到"]:visible').first().click();
  await button('笔试组卷').click();
  await check('exam-reading');
  await p.locator('.fm-choice').first().click();
  await p.getByLabel('限定章节').selectOption('safe.loto');
  await button('开始笔试').click();
  await p.evaluate(()=>{const key='field-master.exam.v2';const data=JSON.parse(localStorage.getItem(key));data.attempt.deadline=Date.now()-100;localStorage.setItem(key,JSON.stringify(data));});
  await p.reload();
  await p.getByText('已到时自动交卷').waitFor();
  assert.match(await p.locator('.fm-grade').innerText(),/安全否决/);
  await p.locator('.fm-review a[href^="#/studio/"]').first().click();
  await p.locator('.reader-id',{hasText:'safe.loto'}).waitFor();
  await p.getByRole('link',{name:'本节测验'}).click();
  assert.equal(await p.getByLabel('限定章节').inputValue(),'safe.loto');
  await p.goto(`${base}/#/instruments/water`);
  await p.getByText('进入实战考场 · 限时取证').click();
  assert.equal(await p.getByLabel('调度范围').inputValue(),'water');
  await button('随机接单').click();
  await choose('作业判断',1);
  await button('泵出口−入口').click();
  await button('预订良品对照 −80').click();
  assert.ok(await button('追加一次调阅 −30').isDisabled());
  assert.match(await p.locator('.fm-check').innerText(),/良品对照/);
  await p.close();
  console.log(`${width}x${height} exam, retry, sources, deadline, ${bank.length} answers and probe pairs passed`);
}
try {
  const results=await Promise.allSettled([[390,844],[1280,720],[1600,960]].map(d=>run(...d)));
  for(const r of results) if(r.status==='rejected') failures.push(r.reason.stack);
  assert.deepEqual(failures,[]);
} finally {await browser.close();}
