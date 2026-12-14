#!/usr/bin/env node
// Regenerates the Obsidian case-file portfolio from src/data/caseStudies (single source of truth).
// node scripts/export-vault.mjs [--vault <dir>] [--dry] [--new-only]
// Existing files are matched by their "CASE-NN_" prefix and overwritten in place, so note links stay stable.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const vaultArg = args.includes('--vault') ? args[args.indexOf('--vault') + 1] : null;
const dry = args.includes('--dry');
const newOnly = args.includes('--new-only');
const VAULT = vaultArg || 'H:\\Project\\HVAC-Field-Vault';
const DIR = path.join(VAULT, '04_25宗中外实战案例作品集');
const INDEX = '00_25宗实战案例作品集总目录';

const CASE_DIR = path.join(ROOT, 'src', 'data', 'caseStudies');
const FILES = fs.readdirSync(CASE_DIR).filter(f => f.endsWith('Cases.ts')).sort();
const cases = [];
for (const f of FILES) {
  const mod = await import(pathToFileURL(path.join(CASE_DIR, f)).href);
  for (const v of Object.values(mod)) if (Array.isArray(v)) cases.push(...v);
}

const FAMILY_ORDER = [
  ['chiller', '水冷离心/螺杆冷机 & 冷冻站'],
  ['coldchain', '商超冷链与跨临界 CO₂'],
  ['vrf', '多联机与变频系统 (VRF / Inverter)'],
  ['rtu-ahu', '屋顶机 / 热泵 / AHU'],
  ['elec-bms', '强电 / VFD / BMS 控制'],
  ['nz-ops', 'NZ 日常工作：计划保养 PPM · 安装调试 · 合规检测'],
];

const sanitize = (s) => s.replace(/[\\/:*?"<>|]/g, '_').slice(0, 40);
const existing = fs.existsSync(DIR) ? fs.readdirSync(DIR) : [];
const fileFor = (c) => {
  const hit = existing.find((f) => f.startsWith(`${c.caseNo}_`) && f.endsWith('.md'));
  return hit ? hit.replace(/\.md$/, '') : `${c.caseNo}_${c.region}_${sanitize(c.title)}`;
};

const render = (c) => {
  const s2 = c.stage2SiteSurvey;
  const s3 = c.stage3Hypothesis;
  const s5 = c.stage5RepairAndSignOff;
  const s6 = c.stage6PostMortem;
  const L = [];
  L.push(`# ${c.caseNo}｜${c.title}`, '');
  L.push(`> **地区/层级**：\`${c.region}\` · ${c.tier} · ${c.difficulty}`);
  L.push(`> **机型**：${c.familyLabel} — ${c.equipment}`);
  L.push(`> **现场背景**：${c.siteContext}`);
  L.push(`> **来源声明**：${c.provenance}`);
  L.push(`> **核心标签**：${c.skillTags.map((t) => `#${t.replace(/\s+/g, '')}`).join(' ')}`, '');
  L.push('---', '');
  L.push(`## 阶段 1 · 甲方报修原话（${c.stage1ClientCall.callerRole}）`);
  L.push(`> “${c.stage1ClientCall.rawComplaint}”`, '');
  L.push(`- **老大防误导提醒**：${c.stage1ClientCall.hiddenNoiseWarning}`, '');
  L.push('## 阶段 2 · 到场勘察与实测基线数据');
  L.push(`- **进场安全第一动**：${s2.safetyFirst}`);
  L.push(`- **30 秒五感勘察**：${s2.fiveSenses30s}`, '');
  L.push('| 测点 | 现场实测值 | 正常基准 | 状态 |', '| :--- | :--- | :--- | :--- |');
  for (const t of s2.telemetry) L.push(`| ${t.label} | **${t.value}** | ${t.normalRef} | \`${t.status}\` |`);
  L.push('');
  L.push('## 阶段 3 · 老大鬼脑推理与真凶/替罪羊切割');
  L.push(`- **核心决策问题**：${s3.promptQuestion}`);
  for (const o of s3.options) {
    L.push(`- **选项 ${o.id}** ${o.isBestFirstMove ? '✅ [最佳第一刀]' : '❌ [新手坑]'}：${o.text}`);
    L.push(`  - *老大点评*：${o.bossFeedback}`);
  }
  L.push('', `**总推理逻辑**：${s3.bossMasterLogic}`, '');
  L.push('## 阶段 4 · 步步实测验证');
  for (const v of c.stage4Verification) {
    L.push(`${v.stepNo}. **[${v.instrument}] ${v.action}**`);
    L.push(`   - 实测读数：\`${v.observedReading}\``);
    L.push(`   - 推导判定：${v.deduction}`);
  }
  L.push('');
  L.push('## 阶段 5 · 落地实操维修、工艺手法与验收');
  L.push(`- **最终确诊根因**：${s5.rootCauseFinal}`, '');
  L.push('### 备件与工具', ...s5.partsAndTools.map((x) => `- ${x}`), '');
  L.push('### 施工步骤', ...s5.repairSteps.map((x, i) => `${i + 1}. ${x}`), '');
  L.push('### 完工验收数据', ...s5.acceptanceData.map((x) => `- ${x}`), '');
  L.push('### 新西兰 Simpro / EWRB 英文工单示范', '```text', s5.nzJobSheetEn, '```', '');
  L.push('## 阶段 6 · 深度复盘与小白避坑反思');
  L.push('### 你从这单能学到什么', ...s6.whatYouLearn.map((x) => `- ${x}`), '');
  L.push(`- **没干过的新手头号血泪坑**：${s6.rookieTrapToAvoid}`);
  L.push(`- **像打游戏一样记住的底层规则**：${s6.gameRuleTakeaway}`, '');
  L.push('---', `返回总目录：[[${INDEX}]]`);
  return L.join('\n');
};

const renderIndex = () => {
  const L = [];
  L.push(`# ${cases.length} 宗中外 Tier 1–3 商业暖通/制冷实战案例作品集（总目录）`, '');
  L.push('> 返回总知识目录：[[00_商用冷水机房全栈知识目录]] ｜ 查看中外公司 SOP 核实：[[00_中外Tier1-3维保SOP核实与总表]]');
  L.push('> 推荐配合交互破案版食用：[FIELD MASTER](http://127.0.0.1:5188/#/casebook) → 「案例卷宗」');
  L.push('> 本目录由 `hvac-electrical-kb/scripts/export-vault.mjs` 从工作台案例数据自动生成，改案例请改源数据后重新导出。', '');
  L.push('## 按机型与工作类型浏览', '');
  for (const [fam, label] of FAMILY_ORDER) {
    const list = cases.filter((c) => c.family === fam);
    if (!list.length) continue;
    L.push(`### ${label}`);
    for (const c of list) L.push(`- [[${fileFor(c)}]] — \`${c.region}\` · ${c.tier} · ${c.equipment}`);
    L.push('');
  }
  return L.join('\n');
};

if (!fs.existsSync(DIR)) {
  console.error(`找不到 Obsidian 案例目录：${DIR}`);
  process.exit(1);
}
let written = 0;
for (const c of cases) {
  const file = path.join(DIR, `${fileFor(c)}.md`);
  if (newOnly && fs.existsSync(file)) continue;
  const next = render(c);
  const prev = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  if (prev === next) continue;
  written++;
  console.log(`${prev === null ? '新增' : '更新'}  ${path.basename(file)}`);
  if (!dry) fs.writeFileSync(file, next, {encoding:'utf8',flag:newOnly?'wx':'w'});
}
const indexFile = path.join(DIR, `${INDEX}.md`);
const idx = renderIndex();
if (!newOnly && (!fs.existsSync(indexFile) || fs.readFileSync(indexFile, 'utf8') !== idx)) {
  written++;
  console.log(`更新  ${INDEX}.md`);
  if (!dry) fs.writeFileSync(indexFile, idx, 'utf8');
}
console.log(`\n${cases.length} 宗案例，${written} 个文件${dry ? '将被' : '已'}写入 ${DIR}`);
