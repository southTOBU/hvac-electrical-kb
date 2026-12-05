#!/usr/bin/env node
// Field Master Workbench v3 内容质量门禁校验：
// node scripts/validate-content.mjs [--only id1,id2,domain.] [--quiet]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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
const H2_REQUIRED = ['一句话', '原理', '参考依据'];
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
    if (!k.id.startsWith(d.id + '.')) err(taxFile, `知识点 ${k.id} 不属于领域 ${d.id}`);
    KP.set(k.id, { kp: k, domain: d.id });
  }
  for (const t of d.trees || []) TREES.set(t.id, t);
}

const kbDir = C('kb');
const extraKp = [];
if (fs.existsSync(kbDir)) {
  for (const dom of fs.readdirSync(kbDir)) {
    const dd = path.join(kbDir, dom);
    if (!fs.statSync(dd).isDirectory()) continue;
    for (const f of fs.readdirSync(dd).filter((x) => x.endsWith('.md'))) {
      const id = `${dom}.${f.slice(0, -3)}`;
      if (!KP.has(id)) {
        extraKp.push(id);
        KP.set(id, { kp: { id, title: null }, domain: dom, extra: true });
      }
    }
  }
}
const ALL_LINK_IDS = new Set([...KP.keys(), ...TREES.keys()]);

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
  if (meta.extra) warn(file, '此文件未在 taxonomy.json 注册');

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
if (extraKp.length) console.log(`\n未注册知识点：${extraKp.join('、')}`);
console.log(`\n总计：${KP.size} 知识点，${TREES.size} 排故树 | ${E} 个错误，${Wn} 个警告`);
process.exit(E ? 1 : 0);
