import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {chromium} from 'playwright'

const root = new URL('/field-study/', process.env.KB_URL || 'http://127.0.0.1:5188')
const {files} = JSON.parse(readFileSync(new URL('../public/field-study/study.json', import.meta.url)))
const index = await fetch(new URL('study.json', root))
assert.equal(index.status, 200, index.url)
assert.equal(Object.keys(files).length, 86)
assert.deepEqual((await index.json()).files, files, 'Served study pack differs from current import')
const assets = new Set()
for (const [path, hash] of Object.entries(files)) {
  const url = new URL(path, root)
  assert(url.href.startsWith(root.href), path)
  const res = await fetch(url, {redirect: 'error'})
  assert.equal(res.status, 200, path)
  const bytes = Buffer.from(await res.arrayBuffer())
  if (path.endsWith('.glb')) {
    assert.equal(bytes.toString('ascii', 0, 4), 'glTF', path)
    assert.equal(bytes.readUInt32LE(4), 2, path)
    assert.equal(bytes.readUInt32LE(8), bytes.length, path)
  }
  assert.equal(createHash('sha256').update(bytes).digest('hex'), hash, path)
  assets.add(url.href)
}
console.log(root.href, assets.size, 'SHA-256 checks passed')

const browser = await chromium.launch({channel: 'chrome'})
const errors = new Set()
async function check(route, expected, links) {
  const page = await browser.newPage()
  const seen = new Set()
  page.on('pageerror', e => errors.add(e.message))
  page.on('requestfailed', r => errors.add(r.url()))
  page.on('console', m => { if (m.type() === 'error') errors.add(m.text()) })
  page.on('response', r => {
    const url = new URL(r.url())
    if (['blob:', 'data:'].includes(url.protocol)) return
    url.search = ''
    if (!assets.has(url.href) || !r.ok()) errors.add(`${r.status()} ${r.url()}`)
    seen.add(url.href)
  })
  await page.goto(new URL(route, root).href, {waitUntil:'networkidle'})
  if (route.startsWith('mesh.html')) {
    await page.waitForFunction(() => ['ready','error'].includes(document.body.dataset.state))
    assert.equal(await page.locator('body').getAttribute('data-state'), 'ready', await page.locator('#progress').textContent())
    assert(await page.locator('#compare').isEnabled(), route)
  }
  if (route.startsWith('teaching.html')) await page.locator('[data-ready="1"] canvas,canvas[data-ready="1"]').first().waitFor()
  for (const path of expected) assert(seen.has(new URL(path, root).href), `${route} did not load ${path}`)
  const hrefs = await page.locator('a[href]').evaluateAll(nodes => nodes.map(a => a.href))
  for (const link of links) {
    const target = new URL(link, root)
    assert(hrefs.includes(target.href), `${route} missing ${link}`)
    target.hash = ''
    assert(assets.has(target.href), `${link} absent from verified files`)
  }
  if (route.startsWith('mesh.html')) {
    const slug = route.split('#')[1].split('/')[0]
    const enhanced = page.locator('a#enhanced-glb[download]')
    assert(await enhanced.isVisible())
    const download = await enhanced.evaluate(a => a.href)
    assert.equal(download, new URL(`${slug}/${slug}_enhanced.glb`, root).href)
    assert(assets.has(download), download)
  }
  if (!route.startsWith('atlas.html')) assert(await page.locator('canvas').first().isVisible(), route)
  await page.close()
  assert.deepEqual([...errors], [])
  console.log('PASS', route, seen.size, 'local assets')
}
try {
  await check('teaching.html#lesson/2/p02-01',
    ['lesson/photos/02.jpg', 'lesson/stage.js', 'centrifugal/centrifugal.glb'],
    ['atlas.html#centrifugal', 'mesh.html#centrifugal/front', 'centrifugal/centrifugal_observed.html'])
  for (const slug of ['centrifugal', 'screw']) {
    const scan = `${slug}/${slug}.glb`
    const models = [scan, `${slug}/${slug}_observed.html`, `${slug}/${slug}_viewer.html`]
    await check(`atlas.html#${slug}`, ['atlas.html'], [...models, `mesh.html#${slug}`, 'teaching.html'])
    const patch = `${slug}/completion.glb`
    await check(`mesh.html#${slug}/shell`, ['catalog.json', scan, patch], [...models, patch, `atlas.html#${slug}`])
  }
} finally { await browser.close() }
