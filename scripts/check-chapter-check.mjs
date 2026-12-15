// The probe bundles the live language provider and question bank entirely in memory.
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { build } from 'vite';
import { quizFor } from '../src/data/apprenticeQuiz.ts';

const bundle=await build({
  configFile:false,logLevel:'error',publicDir:false,esbuild:{jsx:'automatic'},
  build:{write:false,cssCodeSplit:false,rollupOptions:{input:'chapter-fixture',output:{inlineDynamicImports:true}}},
  plugins:[{
    name:'chapter-fixture',
    resolveId(id) {
      if(id==='chapter-fixture') return resolve('chapter-fixture.tsx');
    },
    load(id) {
      if(!id.endsWith('chapter-fixture.tsx')) return;
      return `
        import { useState } from 'react';
        import { createRoot } from 'react-dom/client';
        import { LanguageProvider,useLanguage } from './src/language.tsx';
        import './src/styles/blueprint.css';
        import { ChapterCheck } from './src/components/ChapterCheck.tsx';
        function Probe() {
          const {zh,set}=useLanguage();
          const [id,pick]=useState('mind.five-senses-30s');
          return <>
            <button id="language" onClick={()=>set(zh?'en-NZ':'zh-CN')}>switch</button>
            <button id="other" onClick={()=>pick('ref.txv-eev')}>second</button>
            <button id="missing" onClick={()=>pick('none')}>none</button>
            <article className="reader"><ChapterCheck section={id}/></article>
          </>;
        }
        createRoot(document.getElementById('root')).render(<LanguageProvider><Probe/></LanguageProvider>);
      `;
    },
  }],
});
const code=bundle.output.find(file=>file.type==='chunk').code;
const css=bundle.output.find(file=>file.fileName.endsWith('.css')).source;
const browser=await chromium.launch({channel:'chrome'});
const errors=[];
const primary='mind.five-senses-30s';
try {
  for(const [width,lang,theme] of [[1200,'zh-CN','light'],[786,'en-NZ','dark'],[390,'zh-CN','dark'],[320,'en-NZ','reading']]) {
    const zh=lang==='zh-CN';
    const q=quizFor(primary,zh);
    const wrong=(q.correctIndex+1)%q.options.length;
    const page=await browser.newPage({viewport:{width,height:940}});
    page.setDefaultTimeout(4000);
    page.on('pageerror',err=>errors.push(err.message));
    page.on('console',msg=>{if(msg.type()==='error') errors.push(msg.text());});
    await page.addInitScript(language=>{
      localStorage.setItem('field-master.language',language);
    },lang);
    await page.route('http://chapter.local/**',route=>route.fulfill({
      contentType:'text/html',
      body:`<!doctype html><html data-theme="${theme}"><head><meta charset="utf-8"><style>${css}</style></head><body>
        <main id="root"></main><script type="module">${code}</script></body></html>`,
    }));
    await page.goto('http://chapter.local/');
    const check=page.locator('.chapter-check');
    const choice=check.getByRole('radio');
    const submit=check.locator('button[type=submit]');
    const retry=check.locator('button[type=button]');
    const feedback=check.locator('.chapter-reason');
    const record=check.locator('.chapter-record');
    await check.waitFor();
    assert.equal(await choice.count(),q.options.length);
    assert.equal(await check.locator('legend').innerText(),q.stem);
    assert.ok(await submit.isDisabled());
    assert.equal(await feedback.count(),0);
    assert.equal(await check.getByText(q.field,{exact:true}).count(),0);
    await choice.nth(wrong).press('Space');
    await page.locator('#language').click();
    assert.equal(await check.locator('legend').innerText(),quizFor(primary,!zh).stem);
    assert.ok(await choice.nth(wrong).isChecked());
    assert.equal(await feedback.count(),0);
    await page.locator('#language').click();
    await submit.press('Enter');
    await retry.waitFor();
    assert.ok(await retry.evaluate(el=>el===document.activeElement));
    assert.ok(await choice.first().isDisabled());
    assert.equal(await check.locator('[data-mark=correct] input').inputValue(),String(q.correctIndex));
    assert.equal(await check.locator('[data-mark=incorrect] input').inputValue(),String(wrong));
    assert.deepEqual(await feedback.allInnerTexts(),q.explanations);
    assert.ok(await check.getByText(q.field,{exact:true}).isVisible());
    assert.match(await record.innerText(),/0\s*\/\s*1/);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    if(process.env.CHAPTER_SHOTS) {
      await check.screenshot({path:resolve(process.env.CHAPTER_SHOTS,`chapter-${width}.png`)});
    }
    await page.locator('#language').click();
    assert.deepEqual(await feedback.allInnerTexts(),quizFor(primary,!zh).explanations);
    await retry.click();
    assert.equal(await feedback.count(),0);
    assert.equal(await check.locator(':checked').count(),0);
    assert.ok(await choice.first().evaluate(el=>el===document.activeElement));
    await choice.nth(q.correctIndex).check();
    await submit.click();
    assert.equal(await check.locator('[data-mark=incorrect]').count(),0);
    assert.match(await record.innerText(),/1\s*\/\s*2/);
    await page.locator('#other').click();
    assert.equal(await feedback.count(),0);
    assert.equal(await check.locator(':checked').count(),0);
    assert.ok(await submit.isDisabled());
    assert.equal(await record.count(),0);
    await choice.first().press('Space');
    await choice.first().press('ArrowDown');
    assert.ok(await choice.nth(1).isChecked());
    await submit.click();
    assert.deepEqual(await feedback.allInnerTexts(),quizFor('ref.txv-eev',!zh).explanations);
    await page.locator('#missing').click();
    assert.equal(await check.count(),0);
    await page.reload();
    await check.waitFor();
    assert.match(await record.innerText(),/1\s*\/\s*2/);
    assert.equal(await feedback.count(),0);
    assert.ok(await submit.isDisabled());
    await page.evaluate(()=>{
      const id=Object.keys(localStorage).find(k=>k.includes('mind.five-senses-30s'));
      localStorage.setItem(id,'{broken');
    });
    await page.reload();
    await check.waitFor();
    assert.equal(await record.count(),0);
    await page.evaluate(()=>{
      Storage.prototype.setItem=()=>{throw Error('storage full');};
    });
    await choice.nth(q.correctIndex).check();
    await submit.click();
    assert.match(await record.innerText(),/1\s*\/\s*1/);
    assert.ok(await check.locator('.chapter-volatile').isVisible());
    await page.close();
  }
  assert.deepEqual(errors,[]);
  console.log('PASS · chapter check · 4 widths · keyboard, locale, explanations, retry, persistence, invalid data, storage quota and missing sections');
} finally {
  await browser.close();
}
