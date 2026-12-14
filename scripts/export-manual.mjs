import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const base=process.env.KB_URL??'http://127.0.0.1:5188';
const topics=['bas.ahu','bas.overview','bas.fcu','bas.vrf','comp.start-devices','draw.hvac-schematic',
  'draw.typical-circuits','inv.architecture','mind.cross-verify','mind.half-split-search','safe.earthing-systems'];
const browser=await chromium.launch({channel:'chrome'});
try {
  const page=await browser.newPage({deviceScaleFactor:2});
  const figures=[];
  for(const id of topics) {
    await page.goto(`${base}/#/studio/${id}`);
    await page.locator('.reader-id',{hasText:id}).waitFor();
    figures.push(...await page.locator('.manual-drawing .manual-svg').evaluateAll(svgs=>svgs.map(svg=>({
      title:svg.getAttribute('aria-label'),art:svg.innerHTML,
    }))));
  }
  const height=Math.ceil(figures.length/2)*332;
  await page.setViewportSize({width:1400,height});
  const art=figures.map(({title,art},i)=>`<g transform="translate(${20+i%2*700} ${Math.floor(i/2)*332})">
    <text class="heading" x="0" y="36">${String(i+1).padStart(2,'0')}   ${title}</text>
    <path d="M0 53H660"/><g transform="translate(0 58)">${art}</g></g>`).join('\n');
  for(const light of [false,true]) {
    const file=`docs/diagram/functional-plates${light?'.light':''}`;
    const palette=light?'--paper:#F5F4EF;--sheet:#fff;--ink:#1A1C1F;--ink-2:#44474D;--cobalt:#1D4ED8':
      '--paper:#101317;--sheet:#171B21;--ink:#ECEAE3;--ink-2:#BCC1C7;--cobalt:#84B9FF';
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 ${height}" role="img">
    <title>FIELD MASTER / 功能图册 · 教学原理与逻辑关系</title>
    <style>:root{${palette}}g{stroke-width:2;stroke-linejoin:round}text{fill:var(--ink);stroke:none;font:550 16px "Microsoft YaHei",sans-serif;text-anchor:middle}.heading{font-weight:700;text-anchor:start}</style>
    <rect width="1400" height="${height}" fill="var(--paper)"/><g stroke="var(--ink)" fill="none">${art}</g></svg>`;
    writeFileSync(`${file}.svg`,svg);
    await page.setContent(`<body style="margin:0">${svg}</body>`);
    await page.screenshot({path:`${file}@2x.png`});
  }
  console.log(`Exported ${figures.length} functional drawings in both themes`);
} finally {
  await browser.close();
}
