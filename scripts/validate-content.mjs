#!/usr/bin/env node
// 内容校验：node scripts/validate-content.mjs [--only id1,id2,domain.] [--quiet]
// --only 只报告这些知识点或排查树的问题；以 "." 结尾的项按前缀匹配，例如 "fund."。
// 不传 --only 时校验全部内容，并把缺失的文件也算作错误。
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

const report = new Map(); // file -> {errors:[], warns:[], info:[]}
const rel = (f) => path.relative(ROOT, f).replace(/\\/g, '/');
const bucket = (f) => {
  const k = rel(f);
  if (!report.has(k)) report.set(k, { errors: [], warns: [], info: [] });
  return report.get(k);
};
const err = (f, m) => bucket(f).errors.push(m);
const warn = (f, m) => bucket(f).warns.push(m);
const info = (f, m) => bucket(f).info.push(m);

const BLACKLIST = /移民|签证|居留|雇主|时薪|薪资|工时台账|新西兰计划|你的计划|求职|简历/g;
const CALLOUTS = new Set(['DANGER', 'WARNING', 'TIP', 'NOTE', 'NZ']);
const H2_ORDER = ['一句话', '原理', '关键参数', '现场怎么测', '常见故障', '考点与易错', '记忆口诀', '国标与新西兰对照', '参考依据'];
const H2_REQUIRED = ['一句话', '原理', '参考依据'];
const FM_KEYS = ['id', 'title', 'summary', 'level', 'prereqs', 'related', 'questions', 'tags', 'safety'];
const INSTRUMENTS = new Set(['multimeter', 'clamp', 'megger', 'visual', 'listen', 'touch', 'gauge', 'other']);

// ---------- taxonomy ----------
const taxFile = C('taxonomy.json');
const tax = JSON.parse(fs.readFileSync(taxFile, 'utf8'));
const KP = new Map(); // id -> {kp, domain}
const TREES = new Map();
for (const d of tax.domains) {
  for (const k of d.kps) {
    if (KP.has(k.id)) err(taxFile, `知识点 id 重复：${k.id}`);
    if (!k.id.startsWith(d.id + '.')) err(taxFile, `知识点 ${k.id} 不属于领域 ${d.id}`);
    KP.set(k.id, { kp: k, domain: d.id });
  }
  for (const t of d.trees || []) TREES.set(t.id, t);
}
// 本领域新增的知识点文件：taxonomy 里没有，但 kb/<domain>/ 下有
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
        KP.set(id, { kp: { id, title: null, questions: [] }, domain: dom, extra: true });
      }
    }
  }
}
const ALL_LINK_IDS = new Set([...KP.keys(), ...TREES.keys()]);

// ---------- questions ----------
const lock = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'v1-question-lock.json'), 'utf8'));
const Q = new Map(); // id -> {q, file}
const qDir = C('questions');
for (const f of fs.existsSync(qDir) ? fs.readdirSync(qDir).filter((x) => x.endsWith('.json')) : []) {
  const file = path.join(qDir, f);
  let arr;
  try {
    arr = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    // 限定范围运行时，别的写作者可能正在写这个文件，只提示不报错
    (only ? warn : err)(file, `JSON 解析失败：${e.message}`);
    continue;
  }
  if (!Array.isArray(arr)) {
    err(file, '顶层必须是数组');
    continue;
  }
  for (const q of arr) {
    if (Q.has(q.id)) err(file, `题号重复：${q.id}（另见 ${rel(Q.get(q.id).file)}）`);
    Q.set(q.id, { q, file });
  }
}
for (const [id, { q, file }] of Q) {
  if (!inScope(q.kp)) continue;
  const p = `${id}：`;
  for (const k of ['id', 'kp', 'type', 'source', 'tier', 'stem', 'options', 'answer', 'explanation', 'mnemonic', 'fieldUse', 'trap', 'standardNote', 'related'])
    if (!(k in q)) err(file, p + `缺少字段 ${k}`);
  if (!KP.has(q.kp)) err(file, p + `kp "${q.kp}" 不存在`);
  if (![1, 2, 3].includes(q.tier)) err(file, p + 'tier 必须是 1、2、3');
  const L = lock[id];
  if (!L) warn(file, p + '不在 v1 题库锁定清单里（新增题需要说明来源）');
  else
    for (const k of ['type', 'source', 'stem', 'answer'])
      if (JSON.stringify(q[k]) !== JSON.stringify(L[k])) err(file, p + `${k} 和原版不一致，题库原文不许改`);
  if (L && JSON.stringify(q.options) !== JSON.stringify(L.options)) err(file, p + 'options 和原版不一致，题库原文不许改');
  if (q.options && !(q.answer in q.options)) err(file, p + '答案不在选项里');
  for (const r of q.related || []) if (!lock[r] && !Q.has(r)) err(file, p + `related 里的 ${r} 不存在`);
  const txt = [q.explanation, q.mnemonic, q.fieldUse, q.trap, q.standardNote].join('\n');
  const bad = txt.match(BLACKLIST);
  if (bad) err(file, p + `含个人规划内容：${[...new Set(bad)].join('、')}`);
  for (const m of txt.matchAll(/\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g)) {
    const t = m[1];
    if (t.startsWith('Q:') ? !Q.has(t.slice(2)) : !ALL_LINK_IDS.has(t)) err(file, p + `链接 [[${t}]] 指向不存在的条目`);
  }
}

// ---------- frontmatter ----------
function parseFrontmatter(src) {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!m) return null;
  const fm = {};
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const i = line.indexOf(': ');
    const key = i < 0 ? line.replace(/:$/, '').trim() : line.slice(0, i).trim();
    let v = i < 0 ? '' : line.slice(i + 2).trim();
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
    if (scoped) err(file, '缺少 frontmatter（文件开头的 --- ... ---）');
    continue;
  }
  if (parsed.__error) {
    if (scoped) err(file, parsed.__error);
    continue;
  }
  const { fm, body } = parsed;
  prereqGraph.set(id, Array.isArray(fm.prereqs) ? fm.prereqs : []);
  if (!scoped) continue;
  if (meta.extra) info(file, '这是 taxonomy.json 里没有的新增知识点，第 2 轮结束时会并入 taxonomy');

  for (const k of FM_KEYS) if (!(k in fm)) err(file, `frontmatter 缺少 ${k}`);
  for (const k of Object.keys(fm)) if (!FM_KEYS.includes(k)) warn(file, `frontmatter 有未定义的字段 ${k}`);
  if (fm.id !== id) err(file, `frontmatter id "${fm.id}" 应为 "${id}"`);
  if (meta.kp.title && fm.title !== meta.kp.title) err(file, `title "${fm.title}" 应和 taxonomy 一致："${meta.kp.title}"`);
  if (typeof fm.summary === 'string' && [...fm.summary].length > 60) warn(file, `summary 有 ${[...fm.summary].length} 字，超过 60 字`);
  if (![1, 2, 3].includes(fm.level)) err(file, 'level 必须是 1、2、3');
  if (!['none', 'low', 'high'].includes(fm.safety)) err(file, 'safety 必须是 none、low、high');
  for (const k of ['prereqs', 'related', 'questions', 'tags']) if (k in fm && !Array.isArray(fm[k])) err(file, `${k} 必须是数组`);
  const arr = (k) => (Array.isArray(fm[k]) ? fm[k] : []);
  if (arr('prereqs').length > 4) warn(file, 'prereqs 超过 4 个');
  if (arr('related').length > 6) warn(file, 'related 超过 6 个');
  for (const p of arr('prereqs')) if (!KP.has(p)) err(file, `prereqs 里的 ${p} 不存在`);
  for (const p of arr('prereqs')) if (p === id) err(file, 'prereqs 不能包含自己');
  for (const r of arr('related')) if (!ALL_LINK_IDS.has(r)) err(file, `related 里的 ${r} 不存在`);

  const fmQ = new Set(arr('questions'));
  const actualQ = new Set([...Q.values()].filter((x) => x.q.kp === id).map((x) => x.q.id));
  for (const q of fmQ) if (!actualQ.has(q)) err(file, `frontmatter 列了 ${q}，但题目文件里它的 kp 不是 ${id}`);
  for (const q of actualQ) if (!fmQ.has(q)) err(file, `题目 ${q} 的 kp 指向这里，但 frontmatter questions 没列它`);

  // headings
  const clean = body.replace(/```[\s\S]*?```/g, '');
  const h2 = [...clean.matchAll(/^## (.+?)\s*$/gm)].map((m) => m[1]);
  for (const h of H2_REQUIRED) if (!h2.includes(h)) err(file, `缺少二级标题 "## ${h}"`);
  if (fmQ.size && !h2.includes('考点与易错')) err(file, '有挂题，缺少 "## 考点与易错"');
  for (const h of h2) if (!H2_ORDER.includes(h)) err(file, `二级标题 "## ${h}" 不在规定列表里`);
  const order = h2.filter((h) => H2_ORDER.includes(h)).map((h) => H2_ORDER.indexOf(h));
  if (order.some((v, i) => i > 0 && v <= order[i - 1])) err(file, `二级标题顺序不对或有重复：${h2.join(' → ')}`);
  if (/^# /m.test(clean)) warn(file, '正文里有一级标题，页面标题由 frontmatter 生成，正文从二级标题开始');

  // links and question refs
  const noCode = stripCode(body);
  for (const m of noCode.matchAll(/\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g)) {
    const t = m[1].trim();
    if (t.startsWith('Q:')) {
      if (!Q.has(t.slice(2))) err(file, `[[${t}]] 题号不存在`);
    } else if (!ALL_LINK_IDS.has(t)) err(file, `[[${t}]] 指向不存在的知识点`);
  }
  for (const q of fmQ) if (!noCode.includes(`[[Q:${q}]]`)) warn(file, `挂题 ${q} 在正文里没有用 [[Q:${q}]] 引用`);

  // footnotes
  const refs = new Set([...noCode.matchAll(/\[\^([^\]]+)\](?!:)/g)].map((m) => m[1]));
  const defs = new Set([...noCode.matchAll(/^\[\^([^\]]+)\]:/gm)].map((m) => m[1]));
  for (const r of refs) if (!defs.has(r)) err(file, `脚注 [^${r}] 没有定义`);
  for (const d of defs) if (!refs.has(d)) warn(file, `脚注 [^${d}] 定义了但没被引用`);
  for (const m of noCode.matchAll(/^\[\^([^\]]+)\]:[ \t]*(.*)$/gm)) {
    const t = m[2].trim();
    if (!t || [...t].length < 6 || /^(待补|待查|待填|待定|待核实|TODO|TBD|FIXME|xxx)/i.test(t))
      err(file, `脚注 [^${m[1]}] 没有写出处（"${t}"），找不到依据就删掉这条脚注，并在正文标〔待核实〕`);
  }
  const refSec = clean.split(/^## 参考依据\s*$/m)[1] || '';
  if (!refSec.trim()) err(file, '"## 参考依据" 是空的');

  // callouts
  for (const m of noCode.matchAll(/^>\s*\[!([A-Za-z]+)\]/gm)) if (!CALLOUTS.has(m[1].toUpperCase())) err(file, `提示块类型 [!${m[1]}] 不支持`);
  if (fm.safety === 'high' && !/>\s*\[!(DANGER|WARNING)\]/i.test(noCode)) warn(file, 'safety: high 但正文没有 DANGER 或 WARNING 提示块');

  // personal content
  const bad = noCode.match(BLACKLIST);
  if (bad) err(file, `含个人规划内容：${[...new Set(bad)].join('、')}`);

  // length
  const chars = (noCode.match(/[一-鿿]/g) || []).length;
  if (chars < 1000) warn(file, `正文约 ${chars} 个汉字，少于 1000`);
  if (chars > 6000) warn(file, `正文约 ${chars} 个汉字，超过 6000`);
  const tbc = (noCode.match(/〔待核实/g) || []).length;
  info(file, `汉字 ${chars}，脚注 ${defs.size}，待核实 ${tbc}`);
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
    err(file, '文件不存在');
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
  if (faults.size < 5 || faults.size > 10) warn(file, `故障有 ${faults.size} 个，建议 5～10 个`);
  if (tests.size < 6 || tests.size > 14) warn(file, `测试有 ${tests.size} 个，建议 6～14 个`);
  for (const f of faults.values()) {
    for (const k of ['id', 'title', 'likelihood', 'explanation', 'fix', 'kps']) if (!(k in f)) err(file, `故障 ${f.id} 缺少 ${k}`);
    if (!['high', 'medium', 'low'].includes(f.likelihood)) err(file, `故障 ${f.id} 的 likelihood 必须是 high、medium、low`);
    for (const k of f.kps || []) if (!KP.has(k)) err(file, `故障 ${f.id} 的 kps 里 ${k} 不存在`);
  }
  for (const x of tests.values()) {
    for (const k of ['id', 'title', 'instrument', 'live', 'how', 'safety', 'cost', 'normal', 'outcomes']) if (!(k in x)) err(file, `测试 ${x.id} 缺少 ${k}`);
    if (!INSTRUMENTS.has(x.instrument)) err(file, `测试 ${x.id} 的 instrument "${x.instrument}" 不在允许列表里`);
    if (typeof x.live !== 'boolean') err(file, `测试 ${x.id} 的 live 必须是 true 或 false`);
    if (x.live === true && !String(x.safety || '').trim()) err(file, `测试 ${x.id} 是带电测量，safety 必填`);
    if (![1, 2, 3].includes(x.cost)) err(file, `测试 ${x.id} 的 cost 必须是 1、2、3`);
    for (const k of Object.keys(x.outcomes || {})) if (!faults.has(k)) err(file, `测试 ${x.id} 的 outcomes 里 ${k} 不是故障 id`);
  }
  // distinguishability
  const fids = [...faults.keys()];
  const outcome = (x, f) => (x.outcomes && x.outcomes[f] !== undefined ? x.outcomes[f] : x.normal);
  for (let i = 0; i < fids.length; i++)
    for (let j = i + 1; j < fids.length; j++)
      if (![...tests.values()].some((x) => outcome(x, fids[i]) !== outcome(x, fids[j])))
        err(file, `故障 ${fids[i]} 和 ${fids[j]} 在所有测试里结果都一样，模拟模式无法区分`);
  for (const f of fids) if (![...tests.values()].some((x) => outcome(x, f) !== x.normal)) err(file, `故障 ${f} 在所有测试里都显示正常结果，无法被发现`);
  // tree
  const tree = t.tree || {};
  const nodes = tree.nodes || {};
  if (!nodes[tree.start]) err(file, `tree.start "${tree.start}" 不存在`);
  const reachedF = new Set();
  const reachedN = new Set();
  const colour = new Map();
  const walk = (n) => {
    if (colour.get(n) === 1) return err(file, `tree 有环，经过节点 ${n}`);
    if (colour.get(n) === 2) return;
    colour.set(n, 1);
    reachedN.add(n);
    const node = nodes[n];
    if (!tests.has(node.test)) err(file, `节点 ${n} 的 test "${node.test}" 不存在`);
    if (!node.why) warn(file, `节点 ${n} 没写 why`);
    if (!Array.isArray(node.branches) || node.branches.length < 2) err(file, `节点 ${n} 至少要有两个分支`);
    for (const b of node.branches || []) {
      if (!b.when) err(file, `节点 ${n} 有分支没写 when`);
      if (typeof b.next !== 'string') err(file, `节点 ${n} 有分支没写 next`);
      else if (b.next.startsWith('f:')) {
        if (!faults.has(b.next.slice(2))) err(file, `节点 ${n} 指向不存在的故障 ${b.next}`);
        reachedF.add(b.next.slice(2));
      } else if (!nodes[b.next]) err(file, `节点 ${n} 指向不存在的节点 ${b.next}`);
      else walk(b.next);
    }
    colour.set(n, 2);
  };
  if (nodes[tree.start]) walk(tree.start);
  for (const f of fids) if (!reachedF.has(f)) err(file, `故障 ${f} 在 tree 里没有路径能到达`);
  for (const n of Object.keys(nodes)) if (!reachedN.has(n)) warn(file, `节点 ${n} 从 start 到不了`);
  const bad = JSON.stringify(t).match(BLACKLIST);
  if (bad) err(file, `含个人规划内容：${[...new Set(bad)].join('、')}`);
  info(file, `故障 ${faults.size}，测试 ${tests.size}，节点 ${Object.keys(nodes).length}`);
}

// ---------- output ----------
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
if (extraKp.length) console.log(`\n新增知识点：${extraKp.join('、')}`);
console.log(`\n${E} 个错误，${Wn} 个警告${only ? `（范围：${only.join(',')}）` : ''}`);
process.exit(E ? 1 : 0);
