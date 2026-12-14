#!/usr/bin/env node
// Field Master Workbench v3 内容质量门禁校验：
// node scripts/validate-content.mjs [--only id1,id2,domain.] [--quiet]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const C = (...p) => path.join(ROOT, 'content', ...p);
const args = process.argv.slice(2);
const onlyArg = args.includes('--only') ? args[args.indexOf('--only') + 1] || '' : null;
const only = onlyArg === null ? null : onlyArg.split(',').map((s) => s.trim()).filter(Boolean);
const quiet = args.includes('--quiet');
const inScope = (id) => !only || only.some((o) => (o.endsWith('.') ? id.startsWith(o) : id === o));

const report = new Map();
const rel = (f) => path.relative(ROOT, f).replace(/\\/g, '/');
const bucket = (f) => {
  const k = rel(f);
  if (!report.has(k)) report.set(k, { errors: [], warns: [], info: [] });
  return report.get(k);
};
const err = (f, m) => bucket(f).errors.push(m);
const warn = (f, m) => bucket(f).warns.push(m);
const info = (f, m) => bucket(f).info.push(m);

const CALLOUTS = new Set(['DANGER', 'WARNING', 'TIP', 'NOTE', 'NZ', 'INTERVIEW']);
const H2_ORDER = ['一句话', '原理', '关键参数', '现场怎么测', '常见故障', '记忆口诀', '国标与新西兰对照', '参考依据'];
const H2_REQUIRED = H2_ORDER.filter(h => h !== '国标与新西兰对照');
const FM_REQUIRED = ['id', 'title', 'summary', 'level', 'prereqs', 'related', 'tags', 'safety'];
const FM_ALLOWED = new Set([...FM_REQUIRED, 'tracks', 'priority', 'bilingualTerms', 'questions']);
const INSTRUMENTS = new Set(['multimeter', 'clamp', 'megger', 'visual', 'listen', 'touch', 'gauge', 'other']);

// ---------- taxonomy ----------
const taxFile = C('taxonomy.json');
const tax = JSON.parse(fs.readFileSync(taxFile, 'utf8'));
const KP = new Map();
const TREES = new Map();
for (const d of tax.domains) {
  for (const k of d.kps) {
    if (KP.has(k.id)) err(taxFile, `知识点 id 重复：${k.id}`);
    if (!k.id.startsWith(`${d.id}.`)) err(taxFile, `知识点 ${k.id} 不属于领域 ${d.id}`);
    KP.set(k.id, { kp: k, domain: d.id });
  }
  for (const t of d.trees || []) {
    if (TREES.has(t.id)) err(taxFile, `排故树 id 重复：${t.id}`);
    TREES.set(t.id, t);
  }
}

const kbDir = C('kb');
const folders=tax.volumes.flatMap(v=>v.folders);
if(new Set(folders).size!==folders.length) err(taxFile,'书架目录重复');
for(const [topic,folder] of Object.entries(tax.folderOverrides)) {
  if(!KP.has(topic)||!folders.includes(folder)) err(taxFile,`无效归档 ${topic} → ${folder}`);
}
const extraKp = [];
if (fs.existsSync(kbDir)) {
  for (const dom of fs.readdirSync(kbDir)) {
    const dd = path.join(kbDir, dom);
    if (!fs.statSync(dd).isDirectory()) continue;
    for (const f of fs.readdirSync(dd).filter((x) => x.endsWith('.md'))) {
      if(f.endsWith('.en.md')) {
        const source=path.join(dd,f.replace(/\.en\.md$/,'.md'));
        const translation=path.join(dd,f);
        if(!fs.existsSync(source)) err(translation,'英文版缺少对应原文');
        else {
          const text=fs.readFileSync(translation,'utf8');
          if (!/^title:\s*\S/m.test(text)||!/^summary:\s*\S/m.test(text)) err(translation,'英文版缺少标题或摘要');
          if (/^safety: high/m.test(fs.readFileSync(source,'utf8')) && !/>\s*\[!(DANGER|WARNING)\]/i.test(text)) err(translation,'英文版缺少安全警示');
          const enNoCode=text.replace(/^---[\s\S]*?---\r?\n/,'').replace(/```[\s\S]*?```/g,'').replace(/`[^`\n]*`/g,'');
          for(const [,id] of enNoCode.matchAll(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g)) {
            if(!KP.has(id)&&!TREES.has(id)) err(translation,`未知引用 ${id}`);
          }
          const enRefs=new Set([...enNoCode.matchAll(/\[\^([^\]]+)\](?!:)/g)].map(m=>m[1]));
          const enDefs=new Set([...enNoCode.matchAll(/^\[\^([^\]]+)\]:/gm)].map(m=>m[1]));
          for(const r of enRefs) if(!enDefs.has(r)) err(translation,`英文版脚注 [^${r}] 没有定义`);
          for(const d of enDefs) if(!enRefs.has(d)) warn(translation,`英文版脚注 [^${d}] 定义了但没引用`);
          for(const m of enNoCode.matchAll(/^\[\^([^\]]+)\]:[ \t]*(.*)$/gm)) {
            const t=m[2].trim();
            if(!t||t.length<6||/^(TODO|TBD)/i.test(t)) err(translation,`英文版脚注 [^${m[1]}] 缺少出处`);
          }
        }
        continue;
      }
      const id = `${dom}.${f.slice(0, -3)}`;
      if (!tax.domains.some(d => d.id === dom)) err(taxFile, `知识点 ${id} 所属领域未注册`);
      if (!KP.has(id)) {
        extraKp.push(id);
        KP.set(id, { kp: { id, title: null }, domain: dom, extra: true });
      }
    }
  }
}
for(const [id,meta] of KP) {
  if(!folders.includes(tax.folderOverrides[id]??meta.domain)) err(taxFile,`未上架 ${id}`);
}
const ALL_LINK_IDS = new Set([...KP.keys(), ...TREES.keys()]);
for (const file of fs.readdirSync(C('troubleshooting')).filter(f => f.endsWith('.json'))) {
  if (!TREES.has(file.slice(0, -5))) err(taxFile, `排故树 ${file} 未注册`);
}
const src = path.join(ROOT, 'src');
const staticLinks = /\b(linkedKp:|linkedTs:|kp:|onOpenKp\(|onOpenTs\()\s*['"]([^'"]+)['"]/g;
for (const name of fs.readdirSync(src, { recursive: true })) {
  if (!/\.tsx?$/.test(name)) continue;
  const file = path.join(src, name);
  for (const [, field, id] of fs.readFileSync(file, 'utf8').matchAll(staticLinks)) {
    const targets = field.includes('Ts') ? TREES : KP;
    if (!targets.has(id)) err(file, `${field} 链接目标不存在：${id}`);
  }
}

function parseFrontmatter(src) {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!m) return null;
  const fm = {};
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const i = line.indexOf(':');
    const key = i < 0 ? line.trim() : line.slice(0, i).trim();
    let v = i < 0 ? '' : line.slice(i + 1).trim();
    if (v.startsWith('[')) {
      if (!v.endsWith(']')) return { __error: `字段 ${key} 的数组必须写在一行里` };
      v = v.slice(1, -1).split(',').map((s) => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
    } else if (/^-?\d+$/.test(v)) v = Number(v);
    else v = v.replace(/^["']|["']$/g, '');
    fm[key] = v;
  }
  return { fm, body: src.slice(m[0].length) };
}

function stripCode(body) {
  return body.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
}

// ---------- knowledge points ----------
const prereqGraph = new Map();
for (const [id, meta] of KP) {
  const file = C('kb', meta.domain, `${id.slice(meta.domain.length + 1)}.md`);
  if (!fs.existsSync(file)) {
    if (!only || inScope(id)) err(file, '文件不存在');
    continue;
  }
  const src = fs.readFileSync(file, 'utf8');
  const parsed = parseFrontmatter(src);
  const scoped = inScope(id);
  if (!parsed) {
    if (scoped) err(file, '缺少 frontmatter');
    continue;
  }
  if (parsed.__error) {
    if (scoped) err(file, parsed.__error);
    continue;
  }
  const { fm, body } = parsed;
  prereqGraph.set(id, Array.isArray(fm.prereqs) ? fm.prereqs : []);
  if (!scoped) continue;
  if (meta.extra && !tax.domains.some(d => d.id === meta.domain)) err(file, '未注册的知识域');

  for (const k of FM_REQUIRED) if (!(k in fm)) err(file, `frontmatter 缺少 ${k}`);
  for (const k of Object.keys(fm)) if (!FM_ALLOWED.has(k)) warn(file, `frontmatter 有未定义字段 ${k}`);
  if (fm.id !== id) err(file, `frontmatter id "${fm.id}" 应为 "${id}"`);
  if (meta.kp.title && fm.title !== meta.kp.title) err(file, `title "${fm.title}" 应和 taxonomy 一致："${meta.kp.title}"`);
  if (![1, 2, 3].includes(fm.level)) err(file, 'level 必须是 1、2、3');
  if (!['none', 'low', 'high'].includes(fm.safety)) err(file, 'safety 必须是 none、low、high');
  for (const k of ['prereqs', 'related', 'tags']) if (k in fm && !Array.isArray(fm[k])) err(file, `${k} 必须是数组`);
  const arr = (k) => (Array.isArray(fm[k]) ? fm[k] : []);
  for (const p of arr('prereqs')) {
    if (!KP.has(p)) err(file, `prereqs 里的 ${p} 不存在`);
    if (p === id) err(file, 'prereqs 不能包含自己');
  }
  for (const r of arr('related')) if (!ALL_LINK_IDS.has(r)) err(file, `related 里的 ${r} 不存在`);

  const clean = body.replace(/```[\s\S]*?```/g, '');
  const h2 = [...clean.matchAll(/^## (.+?)\s*$/gm)].map((m) => m[1]);
  for (const h of H2_REQUIRED) if (!h2.includes(h)) err(file, `缺少二级标题 "## ${h}"`);
  for (const h of h2) if (!H2_ORDER.includes(h)) err(file, `二级标题 "## ${h}" 不在规定列表里`);
  const order = h2.filter((h) => H2_ORDER.includes(h)).map((h) => H2_ORDER.indexOf(h));
  if (order.some((v, i) => i > 0 && v <= order[i - 1])) err(file, `二级标题顺序不对或重复：${h2.join(' → ')}`);

  const noCode = stripCode(body);
  for (const m of noCode.matchAll(/\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g)) {
    const t = m[1].trim();
    if (t.startsWith('Q:')) err(file, `已废除旧考题引用 [[${t}]]，请清除`);
    else if (!ALL_LINK_IDS.has(t)) err(file, `[[${t}]] 指向不存在的条目`);
  }

  const refs = new Set([...noCode.matchAll(/\[\^([^\]]+)\](?!:)/g)].map((m) => m[1]));
  const defs = new Set([...noCode.matchAll(/^\[\^([^\]]+)\]:/gm)].map((m) => m[1]));
  for (const r of refs) if (!defs.has(r)) err(file, `脚注 [^${r}] 没有定义`);
  for (const d of defs) if (!refs.has(d)) warn(file, `脚注 [^${d}] 定义了但没引用`);
  for (const m of noCode.matchAll(/^\[\^([^\]]+)\]:[ \t]*(.*)$/gm)) {
    const t = m[2].trim();
    if (!t || [...t].length < 6 || /^(待补|待查|TODO|TBD)/i.test(t))
      err(file, `脚注 [^${m[1]}] 缺少出处`);
  }
  const refSec = clean.split(/^## 参考依据\s*$/m)[1] || '';
  if (!refSec.trim()) err(file, '"## 参考依据" 不能为空');

  for (const m of noCode.matchAll(/^>\s*\[!([A-Za-z]+)\]/gm)) {
    if (!CALLOUTS.has(m[1].toUpperCase())) err(file, `提示块类型 [!${m[1]}] 不支持`);
  }
  if (fm.safety === 'high' && !/>\s*\[!(DANGER|WARNING)\]/i.test(noCode)) {
    warn(file, 'safety: high 但正文缺少 DANGER 或 WARNING 提示块');
  }

  const chars = (noCode.match(/[\u4e00-\u9fff]/g) || []).length;
  if (chars < 700) warn(file, `正文仅 ${chars} 汉字，略偏短`);
  info(file, `汉字 ${chars}，脚注 ${defs.size}`);
}

// prereq cycles
{
  const state = new Map();
  const stack = [];
  const visit = (n) => {
    state.set(n, 1);
    stack.push(n);
    for (const m of prereqGraph.get(n) || []) {
      if (!prereqGraph.has(m)) continue;
      if (state.get(m) === 1) {
        const cyc = stack.slice(stack.indexOf(m)).concat(m);
        if (cyc.some(inScope)) err(taxFile, `prereqs 成环：${cyc.join(' → ')}`);
      } else if (!state.get(m)) visit(m);
    }
    stack.pop();
    state.set(n, 2);
  };
  for (const n of prereqGraph.keys()) if (!state.get(n)) visit(n);
}

// ---------- troubleshooting ----------
for (const [tid] of TREES) {
  const file = C('troubleshooting', `${tid}.json`);
  if (!inScope(tid)) continue;
  if (!fs.existsSync(file)) {
    err(file, '排故树文件不存在');
    continue;
  }
  let t;
  try {
    t = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    err(file, `JSON 解析失败：${e.message}`);
    continue;
  }
  for (const k of ['id', 'title', 'summary', 'appliesTo', 'level', 'kps', 'symptoms', 'safety', 'faults', 'tests', 'tree', 'sources'])
    if (!(k in t)) err(file, `缺少字段 ${k}`);
  if (t.id !== tid) err(file, `id "${t.id}" 应为 "${tid}"`);
  for (const k of t.kps || []) if (!KP.has(k)) err(file, `kps 里的 ${k} 不存在`);
  const faults = new Map((t.faults || []).map((f) => [f.id, f]));
  const tests = new Map((t.tests || []).map((x) => [x.id, x]));
  if (faults.size !== (t.faults || []).length) err(file, '故障 id 有重复');
  if (tests.size !== (t.tests || []).length) err(file, '测试 id 有重复');
  for (const f of faults.values()) {
    for (const k of ['id', 'title', 'likelihood', 'explanation', 'fix', 'kps']) if (!(k in f)) err(file, `故障 ${f.id} 缺少 ${k}`);
    for (const k of f.kps || []) if (!KP.has(k)) err(file, `故障 ${f.id} 的 kps 里 ${k} 不存在`);
  }
  for (const x of tests.values()) {
    for (const k of ['id', 'title', 'instrument', 'live', 'how', 'safety', 'cost', 'normal', 'outcomes']) if (!(k in x)) err(file, `测试 ${x.id} 缺少 ${k}`);
    if (!INSTRUMENTS.has(x.instrument)) err(file, `测试 ${x.id} 的 instrument "${x.instrument}" 不支持`);
    if (x.live === true && !String(x.safety || '').trim()) err(file, `测试 ${x.id} 是带电测量，safety 必填`);
    for (const k of Object.keys(x.outcomes || {})) if (!faults.has(k)) err(file, `测试 ${x.id} 的 outcomes 里 ${k} 不是故障 id`);
  }
  const fids = [...faults.keys()];
  const outcome = (x, f) => (x.outcomes && x.outcomes[f] !== undefined ? x.outcomes[f] : x.normal);
  for (let i = 0; i < fids.length; i++)
    for (let j = i + 1; j < fids.length; j++)
      if (![...tests.values()].some((x) => outcome(x, fids[i]) !== outcome(x, fids[j])))
        err(file, `故障 ${fids[i]} 和 ${fids[j]} 无法通过测试区分`);
  for (const f of fids) if (![...tests.values()].some((x) => outcome(x, f) !== x.normal)) err(file, `故障 ${f} 在所有测试中均正常`);

  const tree = t.tree || {};
  const nodes = tree.nodes || {};
  if (!nodes[tree.start]) err(file, `tree.start "${tree.start}" 不存在`);
  const reachedF = new Set();
  const reachedN = new Set();
  const colour = new Map();
  const walk = (n) => {
    if (colour.get(n) === 1) return err(file, `tree 成环：${n}`);
    if (colour.get(n) === 2) return;
    colour.set(n, 1);
    reachedN.add(n);
    const node = nodes[n];
    if (!tests.has(node.test)) err(file, `节点 ${n} 的 test "${node.test}" 不存在`);
    if (!Array.isArray(node.branches) || node.branches.length < 2) err(file, `节点 ${n} 至少两个分支`);
    for (const b of node.branches || []) {
      if (typeof b.next !== 'string') err(file, `节点 ${n} 缺 next`);
      else if (b.next.startsWith('f:')) {
        if (!faults.has(b.next.slice(2))) err(file, `节点 ${n} 指向不存在的故障 ${b.next}`);
        reachedF.add(b.next.slice(2));
      } else if (!nodes[b.next]) err(file, `节点 ${n} 指向不存在的节点 ${b.next}`);
      else walk(b.next);
    }
    colour.set(n, 2);
  };
  if (nodes[tree.start]) walk(tree.start);
  for (const f of fids) if (!reachedF.has(f)) err(file, `故障 ${f} 不可达`);
  info(file, `故障 ${faults.size}，测试 ${tests.size}，节点 ${Object.keys(nodes).length}`);
}

// ---------- field case library (src/data/caseStudies/*Cases.ts, loaded via Node type stripping) ----------
const CASE_DIR = path.join(ROOT, 'src', 'data', 'caseStudies');
const engine = await import(pathToFileURL(path.join(ROOT, 'src', 'engines', 'thermoEngine.ts')).href);
const FLUIDS = [['R744', 'R744'], ['CO₂', 'R744'], ['R410A', 'R410A'], ['R32', 'R32'], ['R22', 'R22'], ['R134a', 'R134a'], ['R404A', 'R404A']];
const PT_TOL = { R22: 1.0, R134a: 1.0, R410A: 1.0, R32: 1.0, R744: 1.0, R404A: 1.5 };
const NUM = String.raw`(?<![\d.])([-+]?(?:\d{1,3}(?:,\d{3})+|\d+))(?:\.(\d+))?`;
const PT_RE = new RegExp(
  NUM +
    String.raw`\s*(barG|barg|kPa\(g\))(?:(?:(?!bar|kPa)[^°\n]){0,32}?(?:SST|SCT|饱和|对应|Tsat|sat)(?:(?!bar|kPa)[^°\n]){0,14}?|\s*[/（(]\s*)([-+]?\d+(?:\.\d+)?)\s*°C`,
  'g'
);
const caseIds = new Set();
const casesById = new Map();
const caseNos = new Set();
let caseCount = 0;
const strings = (o, out = []) => {
  if (typeof o === 'string') out.push(o);
  else if (o && typeof o === 'object') {
    for (const value of Object.values(o)) strings(value, out);
  }
  return out;
};
for (const fn of fs.readdirSync(CASE_DIR).filter((f) => /Cases\.ts$/.test(f)).sort()) {
  const file = path.join(CASE_DIR, fn);
  const mod = await import(pathToFileURL(file).href);
  for (const list of Object.values(mod)) {
    if (!Array.isArray(list)) continue;
    for (const c of list) {
      caseCount++;
      const tag = c.caseNo || c.id;
      if (!c.provenance?.includes('合成') || c.provenance.includes('实录')) {
        err(file, `${tag}: 来源须明确为合成教学案例，不得宣称实录`);
      }
      if (caseIds.has(c.id)) err(file, `${tag}: id 重复 ${c.id}`);
      caseIds.add(c.id);
      casesById.set(c.id, c);
      if (!/^CASE-\d{2,}$/.test(c.caseNo || '')) err(file, `${tag}: caseNo 须为 CASE-NN`);
      if (caseNos.has(c.caseNo)) err(file, `${tag}: caseNo 重复`);
      caseNos.add(c.caseNo);
      for (const k of c.linkedKps || []) if (!KP.has(k)) err(file, `${tag}: linkedKps 指向不存在的知识点 ${k}`);
      const best = (c.stage3Hypothesis?.options || []).filter((o) => o.isBestFirstMove).length;
      if (best !== 1) err(file, `${tag}: 盲推选项须恰好 1 个最佳第一刀（当前 ${best}）`);
      if ((c.stage2SiteSurvey?.telemetry || []).length < 3) warn(file, `${tag}: 现场遥测少于 3 项`);
      for (const t of c.stage2SiteSurvey?.telemetry || []) {
        if (!['normal', 'warn', 'alarm'].includes(t.status)) err(file, `${tag}: 遥测 status 非法 ${t.status}`);
      }
      if ((c.stage4Verification || []).length < 2) warn(file, `${tag}: 实测验证步骤少于 2 步`);
      const fluid = FLUIDS.find(([k]) => (c.equipment || '').includes(k))?.[1];
      if (!fluid) continue;
      for (const text of strings(c)) {
        for (const m of text.matchAll(PT_RE)) {
          const val = Number(m[1].replace(/,/g, '') + (m[2] ? `.${m[2]}` : ''));
          const barG = m[3].startsWith('kPa') ? val / 100 : val;
          const claimed = Number(m[4]);
          if (barG + 1.01325 <= 0 || (fluid === 'R744' && barG + 1.01325 < 5.18)) {
            err(file, `${tag}: ${fluid} 压力不在液汽饱和换算范围内`);
            continue;
          }
          if (barG + 1.01325 >= engine.REFRIGERANTS[fluid].criticalPressureBarA) {
            err(file, `${tag}: ${fluid} 达到或超过临界压力，不应标注常规饱和温度`);
            continue;
          }
          const real = engine.satTempFromBarG(fluid, barG);
          if (!Number.isFinite(real)) {
            err(file, `${tag}: ${fluid} ${barG} barG 超出 CoolProp 饱和表，不能外推`);
            continue;
          }
          if (Math.abs(real - claimed) > PT_TOL[fluid]) {
            err(file, `${tag}: PT 不自洽 ${m[0].slice(0, 48)} → ${fluid} 饱和应为 ${real.toFixed(1)}°C`);
          }
        }
      }
    }
  }
}
info(path.join(CASE_DIR, 'index.ts'), `实战案例 ${caseCount} 宗`);

const localeFile=C('en-NZ.json');
const locale=JSON.parse(fs.readFileSync(localeFile,'utf8'));
const {questions}=await import(pathToFileURL(path.join(src,'data','questions','field.ts')).href);
for(const id of Object.keys(locale.trees)) if(!TREES.has(id)) err(localeFile,`未注册排故树 ${id}`);
for(const id of Object.keys(locale.cases)) {
  if(!caseIds.has(id)) {err(localeFile,`未注册工单 ${id}`);continue;}
  const sourceCase=casesById.get(id);
  const fluid=FLUIDS.find(([k])=>(sourceCase?.equipment||'').includes(k))?.[1];
  if(!fluid) continue;
  for(const text of strings(locale.cases[id])) {
    for(const m of text.matchAll(PT_RE)) {
      const val=Number(m[1].replace(/,/g,'')+(m[2]?`.${m[2]}`:''));
      const barG=m[3].startsWith('kPa')?val/100:val;
      const claimed=Number(m[4]);
      if(barG+1.01325<=0||(fluid==='R744'&&barG+1.01325<5.18)){err(localeFile,`${id} EN: ${fluid} 压力不在液汽饱和换算范围内`);continue;}
      if(barG+1.01325>=engine.REFRIGERANTS[fluid].criticalPressureBarA){err(localeFile,`${id} EN: ${fluid} 达到或超过临界压力，不应标注常规饱和温度`);continue;}
      const real=engine.satTempFromBarG(fluid,barG);
      if(!Number.isFinite(real)){err(localeFile,`${id} EN: ${fluid} ${barG} barG 超出 CoolProp 饱和表`);continue;}
      if(Math.abs(real-claimed)>PT_TOL[fluid]) err(localeFile,`${id} EN: PT 不自洽 ${m[0].slice(0,48)} → ${fluid} 饱和应为 ${real.toFixed(1)}°C`);
    }
  }
}
for(const [id,translation] of Object.entries(locale.questions)) {
  const source=questions.find(q=>q.id===id);
  if(!source) {err(localeFile,`未注册考题 ${id}`);continue;}
  const {options,complete}=translation;
  if(options || (complete && source.options.length)) {
    if(!Array.isArray(options) || options.length!==source.options.length ||
      new Set(options).size!==options.length || options.some(v=>typeof v!=='string'||!v.trim())) {
      err(localeFile,`考题 ${id} 的译文必须与原选项逐项对应且互不重复`);
    }
  }
  if (complete && ['stem','derivation','trap','field'].some(k=>!translation[k]?.trim())) err(localeFile,`考题 ${id} 缺少译文`);
}

let E = 0;
let Wn = 0;
for (const [f, r] of [...report].sort()) {
  E += r.errors.length;
  Wn += r.warns.length;
  if (!r.errors.length && !r.warns.length && quiet) continue;
  console.log(`\n${f}`);
  for (const m of r.errors) console.log(`  ✗ ${m}`);
  for (const m of r.warns) console.log(`  ! ${m}`);
  if (!quiet) for (const m of r.info) console.log(`  · ${m}`);
}
if (extraKp.length && !quiet) console.log(`\n自动收录知识点：${extraKp.join('、')}`);
console.log(`\n总计：${KP.size} 知识点，${TREES.size} 排故树，${caseCount} 宗实战案例 | ${E} 个错误，${Wn} 个警告`);
process.exit(E ? 1 : 0);
