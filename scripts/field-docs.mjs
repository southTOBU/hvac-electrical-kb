import fs from 'node:fs';
import { chromium } from 'playwright';
import { sources } from '../src/data/fieldSources.ts';
import { questions } from '../src/data/questions/field.ts';

const cases = [];
for (const f of fs.readdirSync('src/data/caseStudies').filter(f => f.endsWith('Cases.ts'))) {
  cases.push(...Object.values(await import(`../src/data/caseStudies/${f}`)).flat());
}
cases.sort((a,b) => a.caseNo.localeCompare(b.caseNo));
const skills = [
  '换热基线','流路定位','指令与实流','油温时序','阀位反证','抽空回升','化霜漏电','高侧控制','液路压降','回油分配',
  '共源故障','母线隔离','换向验证','驱动分离','不凝气体','风侧排除','绕组鉴别','化霜联锁','新风反馈','排水复验',
  '漏流路径','切换时序','通信干扰','相间偏差','二分定位','保养授权','真空反证','合规升级','量程斜率','交接拒启',
  '热量归一','比率换算','回差记忆','不平衡效率','报警撤离','温度互证',
];
const docs = fs.readdirSync('content/kb',{recursive:true}).filter(f => f.endsWith('.md')&&!f.endsWith('.en.md')).sort();
const rows = docs.map(file => {
  const text = fs.readFileSync(`content/kb/${file}`,'utf8');
  const id = text.match(/^id: (.*)$/m)[1].trim();
  const linked = cases.filter(c => c.linkedKps.includes(id));
  return `|[${id}](../content/kb/${file.replaceAll('\\','/')})|${linked.filter(c=>Number(c.caseNo.slice(5))<=30).length}|${linked.map(c=>`${c.caseNo.slice(5)} ${skills[Number(c.caseNo.slice(5))-1] ?? c.skillTags[0]}`).join('、') || '未直接关联'}|${questions.filter(q=>q.sectionId===id).map(q=>q.id).join('、')||'—'}|`;
});
fs.writeFileSync('docs/coverage.md',`# 知识点 × 进阶任务 × 案例\n\n共 ${cases.length} 宗，直接关联 ${new Set(cases.flatMap(c=>c.linkedKps)).size}/${docs.length} 篇。每格按工单主任务归类，并非每个关联点都单独考试。\n\n![领域矩阵](diagram/coverage.light.svg)\n\n|知识点|原 30 宗关联数|现有工单与主任务|独立题号|\n|---|---:|---|---|\n${rows.join('\n')}\n`);
fs.writeFileSync('docs/field-sources.md',`# 权威实战参考与参数溯源清单\n\n检索批次：2026-12-12，Firecrawl 检索与原文核对。PDF 页码按文件计。型号、版次与条件须同时匹配；标准题录不作条文依据。现场调查与合成考题分开。MIT 数据另对照 [Belimo 原文](https://www.belimo.com/mam/americas/technical_documents/Support%20material/energy_valve_white_paper.pdf)；该站及 Trane 经 Firecrawl 返回 200，本机部分请求返回 403。\n\n|编号与出处|定位|采用数据与边界|\n|---|---|---|\n${Object.entries(sources).map(([id,[title,ref,note,url]])=>`|[${id} · ${title}](${url})|${ref}|${note}|`).join('\n')}\n`);
const {domains}=JSON.parse(fs.readFileSync('content/taxonomy.json','utf8'));
const labels=['01–05','06–10','11–15','16–20','21–25','26–30','31–36','独立题'];
const browser=await chromium.launch({channel:'chrome'});
try {
  const page=await browser.newPage({viewport:{width:850,height:720},deviceScaleFactor:2});
  for(const light of [false,true]) {
    const cells=domains.map(({id,title},i)=>{
      const matches=kp=>kp.startsWith(`${id}.`);
      const values=labels.map((_,j)=>j===7?questions.filter(q=>matches(q.sectionId)).length:
        cases.slice(5*j,j===6?36:5*j+5).filter(c=>c.linkedKps.some(matches)).length);
      return `<g transform="translate(0,${113+31*i})"><text x="34" y="18">${title}</text>${values.map((n,j)=>
        `<g transform="translate(${222+j*75},0)"><rect width="70" height="26" rx="2" fill="var(${j===7?'--exam':'--case'})" opacity="${n?0.12+Math.min(6,n)*0.055:0.025}"/><text x="35" y="18" text-anchor="middle">${n||'·'}</text></g>`).join('')}</g>`;
    }).join('\n');
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 850 720" role="img" aria-label="知识域与案例交叉矩阵">
<style>:root{${light?'--bg:#f5f4ef;--ink:#1a1c1f;--exam:#c85a17;--case:#3b82cf':'--bg:#101317;--ink:#eceae3;--exam:#f5a524;--case:#4285db'}}text{font:14px 'JetBrains Mono','Noto Sans SC','Microsoft YaHei',sans-serif;fill:var(--ink)}.title{font-weight:700;font-size:20px}</style>
<rect width="850" height="720" fill="var(--bg)"/><text class="title" x="34" y="46">现场训练覆盖矩阵　/　17 个知识域</text>
<text x="34" y="94">知识域　/　工单编号</text>${labels.map((s,i)=>`<text x="${257+i*75}" y="94" text-anchor="middle">${s}</text>`).join('')}
${cells}
<text x="34" y="670">蓝：与该域直接关联的工单数（同一工单可跨域）　　铜：独立笔试题数　　·：未关联</text>
<text x="34" y="691">统计口径为内容索引，不代表学员已掌握。逐篇知识点、目标技能和题号见 coverage.md。</text></svg>`;
    const base=`docs/diagram/coverage${light?'.light':''}`;
    fs.writeFileSync(`${base}.svg`,svg);
    await page.setContent(`<body style="margin:0">${svg}</body>`);
    await page.screenshot({path:`${base}@2x.png`});
  }
} finally {await browser.close();}
