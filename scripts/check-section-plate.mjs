// Standalone browser regression. Build the fixture in memory and leave dist untouched.
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { build } from 'vite';

const bundle=await build({
  configFile:false,logLevel:'error',publicDir:false,esbuild:{jsx:'automatic'},
  build:{write:false,cssCodeSplit:false,rollupOptions:{input:'section-fixture',output:{inlineDynamicImports:true}}},
  plugins:[{
    name:'section-fixture',
    resolveId(id) {
      if(id==='section-fixture') return resolve('section-fixture.tsx');
    },
    load(id) {
      if(!id.endsWith('section-fixture.tsx')) return;
      return `
        import { createRoot } from 'react-dom/client';
        import { LanguageProvider } from './src/language.tsx';
        import { SectionPlate } from './src/components/SectionPlate.tsx';
        import './src/styles/blueprint.css';
        localStorage.setItem('field-master.language',location.search.slice(1));
        createRoot(document.getElementById('root')).render(<LanguageProvider>
          <SectionPlate slug="centrifugal"/><SectionPlate slug="screw"/>
        </LanguageProvider>);
      `;
    },
  }],
});
const code=bundle.output.find(file=>file.type==='chunk').code;
const css=bundle.output.find(file=>file.fileName.endsWith('.css')).source;
const browser=await chromium.launch({channel:'chrome'});
const errors=[];
let inspections=0;
try {
  for(const [width,language,theme] of [[1320,'zh-CN','light'],[820,'en-NZ','dark'],[390,'zh-CN','dark'],[350,'en-NZ','light']]) {
    const page=await browser.newPage({viewport:{width,height:920},reducedMotion:width<400?'reduce':'no-preference'});
    page.setDefaultTimeout(4500);
    page.on('pageerror',err=>errors.push(err.message));
    page.on('console',msg=>{if(msg.type()==='error') errors.push(msg.text());});
    await page.route('http://section.local/**',route=>route.fulfill({
      contentType:'text/html',
      body:`<!doctype html><html data-theme="${theme}"><head><meta charset="utf-8"><style>${css}</style></head><body>
        <main id="root" style="padding:10px"></main><script type="module">${code}</script></body></html>`,
    }));
    await page.goto(`http://section.local/?${language}`);
    await page.locator('[data-plate=screw]').waitFor();
    for(const slug of ['centrifugal','screw']) {
      const plate=page.locator(`[data-plate=${slug}]`);
      const keys=plate.locator('.section-steps button');
      const targets=plate.locator('.section-target');
      assert.equal(await targets.count(),4);
      for (const i of [0,1,2,3]) {
        await targets.nth(i).click();
        assert.equal(await keys.nth(i).getAttribute('aria-pressed'),'true');
        assert.equal(await plate.getAttribute('data-stage'),String(i));
        inspections++;
      }
      await targets.nth(2).focus();
      await page.keyboard.press('Enter');
      assert.equal(await plate.getAttribute('data-stage'),'2');
      await keys.nth(1).click();
      assert.equal(await targets.nth(1).getAttribute('aria-pressed'),'true');
      const slider=plate.locator('input[type=range]');
      const value=plate.locator('.section-calc output b');
      const centrifugal=slug==='centrifugal';
      await slider.press('End');
      assert.equal(await value.innerText(),centrifugal?'0.00 kJ/kg':'240.0 kPa(a)');
      await slider.press('Home');
      assert.equal(await value.innerText(),centrifugal?'10.45 kJ/kg':`${(240*4**1.15).toFixed(1)} kPa(a)`);
      await plate.locator('.section-next').click();
      assert.equal(await plate.getAttribute('data-stage'),'2');
      const motion=plate.locator('.section-motion');
      if(width<400) assert.ok(await motion.isHidden());
      else {
        await motion.click();
        assert.equal(await motion.getAttribute('aria-pressed'),'false');
        await motion.click();
        assert.equal(await motion.getAttribute('aria-pressed'),'true');
      }
      const quiz=plate.locator('.section-quiz');
      await quiz.locator('summary').click();
      assert.equal(await quiz.locator('output').count(),0);
      const options=quiz.locator('button[data-choice]');
      await options.first().click();
      await quiz.locator('output').waitFor();
      assert.ok(await options.last().isDisabled());
      await quiz.locator('button[data-reset]').click();
      assert.equal(await quiz.locator('output').count(),0);
      if(process.env.PLATE_SHOTS) {
        await plate.screenshot({path:resolve(process.env.PLATE_SHOTS,`plate-${slug}-${width}.png`)});
      }
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    }
    const ids=await page.locator('svg [id]').evaluateAll(els=>els.map(el=>el.id));
    assert.equal(new Set(ids).size,ids.length);
    await page.close();
  }
  assert.deepEqual(errors,[]);
  console.log(`PASS · ${inspections} sectional targets · 2 mechanisms · 4 widths · keyboard, motion, answer lock and reset`);
} finally {
  await browser.close();
}
