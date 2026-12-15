import assert from 'node:assert/strict'
import {chromium} from 'playwright'

const base=process.env.KB_URL??'http://127.0.0.1:5188'
const browser=await chromium.launch({channel:'chrome'})
const failures=[]
try {
  for(const loaded of [false,true]) for(const [width,height,language] of [[390,844,'zh-CN'],[390,844,'en-NZ'],[1280,850,'zh-CN'],[1280,850,'en-NZ']]) {
    const page=await browser.newPage({viewport:{width,height},hasTouch:width<500})
    await page.addInitScript(()=>{window.__skillMapExpectedScroll=0})
    page.setDefaultTimeout(4000)
    await page.addInitScript(value=>localStorage.setItem('field-master.language',value),language)
    await page.goto(base+'/#/library/map/fund.ohm')
    await page.locator('[data-map-current="fund.ohm"]').waitFor()

    const search=page.locator('.skill-controls input')
    await search.fill('fund.ohm')
    await search.press('Enter')
    assert.equal(await page.locator('[data-map-current]').getAttribute('data-map-current'),'fund.ohm',width+'/'+language+': exact search')
    await search.fill('')
    await search.press('Enter')
    try {
      assert.equal(await page.locator('[data-map-current]').getAttribute('data-map-current'),'fund.ohm',width+'/'+language+': empty Enter preserves lesson')
    } catch(error) { failures.push(String(error)) }
    await page.goto(base+'/')
    await page.goto(base+'/#/library/map/fund.ohm')
    await page.locator('[data-map-current="fund.ohm"]').waitFor()

    const target=page.locator('[data-lesson="fund.potential"]')
    await page.locator('.skill-plan summary').click()
    await target.scrollIntoViewIfNeeded()
    await target.focus()
    await target.evaluate(el=>el.addEventListener('pointerdown',()=>{window.__skillMapExpectedScroll=window.scrollY},{once:true}))
    await target.click()
    await page.waitForURL('**/#/studio/fund.potential')
    if(loaded) await page.locator('.reader-title').waitFor()
    await page.goBack()
    await page.locator('[data-map-current="fund.ohm"]').waitFor()
    // Wait for the browser to commit the back traversal, including a pending lazy article.
    await page.waitForURL('**/#/library/map/fund.ohm')
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
    const returned=await page.evaluate(()=>({
      planOpen:document.querySelector('.skill-plan')?.open,
      focusLesson:document.activeElement?.getAttribute('data-lesson'),
      scroll:scrollY,
      expected:window.__skillMapExpectedScroll,
    }))
    try {
      assert.equal(returned.planOpen,true,width+'/'+language+': study order remains open')
      assert.equal(returned.focusLesson,'fund.potential',width+'/'+language+': focus returns to opened prerequisite')
      assert(Math.abs(returned.scroll-(returned.expected??0))<24,width+'/'+language+': scroll '+returned.scroll+', expected '+returned.expected)
    } catch(error) { failures.push(String(error)) }
    await page.close()
    console.log('CHECKED',loaded?'article':'immediate',width,language,JSON.stringify(returned))
  }
} finally { await browser.close() }
assert.deepEqual(failures,[])
console.log('PASS empty Enter and study-order return across mobile/desktop and both languages')
