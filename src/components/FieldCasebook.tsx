import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Copy,
  Eye,
  Gauge,
  Lock,
  PhoneIncoming,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  ALL_FIELD_CASES,
  CANONICAL_SKILL_TRACKS,
  CASE_FAMILY_META,
  CaseMachineFamily,
  CaseRegion,
  FieldCaseStudy,
  JOB_TYPE_LABEL,
  jobTypeOf,
} from '../data/caseStudies';
import { KP_BY_ID } from '../data/contentStore';
import { getVacuumDecaySeries, RefrigerantId, satTempFromBarG, REFRIGERANTS } from '../engines/thermoEngine';
import { AppView } from '../types';
import type { ViewTarget } from '../App';

interface FieldCasebookProps {
  focusCaseId: string | null;
  solvedCases: Set<string>;
  onSetSolved: (caseId: string, solved: boolean) => void;
  onOpenKp: (kpId: string) => void;
  onOpenView: (target: AppView | ViewTarget) => void;
}

const WORKFLOW_COMPARE = [
  {
    step: '接单建档',
    nz: 'Simpro / ServiceM8 手机派单，自动带出该设备历史维保档案（Asset History）与冷媒台账',
    cn: 'Tier 1 原厂 / 优质工程商通过 CRM 派单，先向物业拿报警代码与开机记录',
  },
  {
    step: '进场安全',
    nz: '先在手机填完 JSA / SWMS → 挂个人锁 LOTO → Prove-Test-Prove 三步验电',
    cn: '甲级楼宇须办动火证 / 感烟隔离、穿工服挂牌，断主电与异源 220V 后验电',
  },
  {
    step: '勘察留痕',
    nz: '30 秒五感 + 记录 kPa(g) / SH / SC / Amps / Approach / 500V Megger 实测基线',
    cn: '望闻问切 + 读屏历史报警 + 记录水 / 电 / 氟数据，填写《现场勘察与诊断表》',
  },
  {
    step: '验证与报价',
    nz: 'Do-and-Charge 授权额度内即修；大修出 Root Cause + Quote，FM 批准、拿到 PO 后开工',
    cn: '排除假性故障，大修出书面《维修报价单》+ 原厂件清单，甲方签字盖章开工',
  },
  {
    step: '规范施工',
    nz: 'OFN 充氮焊 + 氮气保压 + < 500 microns 衰减测试 + 电子秤定量充注并登记冷媒克重（Approved Filler）',
    cn: '充氮焊、保压抽空、大金按管长算追加量、开利 / 约克换油后预热 8–12 h',
  },
  {
    step: '验收签收',
    nz: '带载验证 + AS/NZS 3000 电气复测（绝缘 ≥ 1.0 MΩ、RCD 测试）+ 甲方手机电子签收',
    cn: '带载试运行 30–60 分钟，出具《维修报告》（含前后数据对比与质保期）签字闭环',
  },
];

const TRACK_BENCH: Record<string, { label: string; target: ViewTarget }> = {
  'loto-safety': { label: '万用表实测台：验电与放电', target: { view: 'hardware-lab' } },
  'sh-sc-thermo': { label: '数显双表：SH / SC 判诊', target: { view: 'thermo-lab', thermo: 'gauges' } },
  'brazing-vacuum': { label: '真空衰减曲线台', target: { view: 'thermo-lab', thermo: 'gauges' } },
  'air-water-first': { label: '冷水机水路物理模型', target: { view: 'hardware-lab' } },
  'power-contactor': { label: '接触器 / 电容物理模型', target: { view: 'hardware-lab' } },
  'vfd-megger-rcd': { label: '摇表绝缘与 RCD 实测', target: { view: 'hardware-lab' } },
  'coldchain-co2': { label: '冷库抽空与化霜模型', target: { view: 'hardware-lab' } },
  'bms-sensors': { label: '实景机房：WebCTRL 与蝶阀', target: { view: 'real-plant' } },
  'master-mind': { label: '8 开关二分法训练', target: { view: 'thermo-lab', thermo: 'triage' } },
  'nz-workflow': { label: 'NZ 合规与英文工单生成器', target: { view: 'triage-drills', triage: 'nz' } },
};

const STATUS_LABEL = { normal: '正常', warn: '偏离', alarm: '报警' } as const;
const STAGES = ['甲方报修', '到场勘察', '盲推第一刀', '步步验证', '维修验收', '复盘'];

const FLUID_KEYS: [string, RefrigerantId][] = [
  ['R744', 'R744'],
  ['CO₂', 'R744'],
  ['R410A', 'R410A'],
  ['R32', 'R32'],
  ['R134a', 'R134a'],
  ['R404A', 'R404A'],
];

const caseFluid = (c: FieldCaseStudy): RefrigerantId | null =>
  FLUID_KEYS.find(([k]) => c.equipment.includes(k))?.[1] ?? null;

const PRESSURE_RE = /(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)\s*(barG|barg|kPa\(g\))/g;

/** Live PT conversion from the same engine that drives the dual-gauge bench. */
const ptReadouts = (text: string, fluid: RefrigerantId | null) => {
  if (!fluid) return [];
  const seen = new Set<string>();
  const out: { raw: string; tsat: string }[] = [];
  for (const m of text.matchAll(PRESSURE_RE)) {
    const v = Number(m[1].replace(/,/g, ''));
    const barG = m[2].startsWith('kPa') ? v / 100 : v;
    if (seen.has(m[0]) || barG <= -0.9) continue;
    seen.add(m[0]);
    const spec = REFRIGERANTS[fluid];
    const supercritical = barG + 1.01325 >= spec.criticalPressureBarA;
    out.push({
      raw: m[0],
      tsat: supercritical ? '超临界（无饱和温度）' : `${satTempFromBarG(fluid, barG).toFixed(1)} °C`,
    });
  }
  return out.slice(0, 3);
};

const UNIT_RE =
  /([-+]?\d{1,3}(?:,\d{3})+(?:\.\d+)?|[-+]?\d+(?:\.\d+)?)(\s*(?:°C|K|kPa\(g\)|kPa|barG|barg|bar|MPa|mA|A|VAC|VDC|V|MΩ|kΩ|Ω|Hz|%|ppm|microns|μm|µS\/cm|mg\/L|cfu\/mL|m\/s|N·m|kW|mm|m³\/h|L\/s|g))(?![A-Za-z])/g;

/** Wrap measured values so numbers read as instrument figures inside prose. */
const Figures: React.FC<{ text: string }> = ({ text }) => {
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(UNIT_RE)) {
    const i = m.index ?? 0;
    if (i > last) parts.push(text.slice(last, i));
    parts.push(
      <span key={i} className="fig">
        {m[0]}
      </span>
    );
    last = i + m[0].length;
  }
  parts.push(text.slice(last));
  return <>{parts}</>;
};

const splitReading = (value: string) => {
  const idx = value.search(/[（(]/);
  if (idx <= 0) return { main: value, note: '' };
  return { main: value.slice(0, idx).trim(), note: value.slice(idx).replace(/^[（(]|[）)]$/g, '') };
};

const SENSE_HINTS: [RegExp, string][] = [
  [/闻|嗅|气味|焦糊|异味/, '闻'],
  [/耳听|听到|听见|声音|嗡|嘶鸣|异响/, '听'],
  [/手背|手摸|摸|触|烫手|手靠近|冰凉/, '摸'],
  [/看|扫一眼|目视|可见|观察|视液镜|取样杯|抬头/, '视'],
];

const splitSenses = (text: string) => {
  const parts = text.split(/【([^】]+)】/);
  const rows: { label: string; text: string }[] = [];
  for (let i = 1; i < parts.length; i += 2) {
    const label = parts[i].trim();
    const body = (parts[i + 1] || '').trim().replace(/[；;。]$/, '');
    if (!body) continue;
    rows.push({ label: label.length <= 3 ? label : '', text: body });
  }
  if (rows.length > 1 || rows.some((r) => r.label)) return rows;
  // Unlabelled paragraph: split clauses and tag each with the sense it uses
  const body = rows[0]?.text ?? text;
  return body
    .split(/[；;]/)
    .map((t) => t.trim().replace(/^但/, ''))
    .filter(Boolean)
    .map((t) => ({ label: SENSE_HINTS.find(([re]) => re.test(t))?.[1] ?? '', text: t }));
};

const Stamp: React.FC<{ ok: boolean; reduce: boolean }> = ({ ok, reduce }) => (
  <motion.span
    className={`stamp ${ok ? 'is-ok' : 'is-bad'}`}
    initial={reduce ? false : { scale: 1.35, opacity: 0, rotate: -8 }}
    animate={{ scale: 1, opacity: 1, rotate: -4 }}
    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
  >
    {ok ? '最佳第一刀' : '踩坑'}
  </motion.span>
);

const VacuumReference: React.FC = () => {
  const curves = [
    { id: 'tight', label: '密封干燥', cls: 'is-ok' },
    { id: 'moisture', label: '含水（先升后平台）', cls: 'is-warn' },
    { id: 'leak', label: '泄漏（线性上升）', cls: 'is-bad' },
  ] as const;
  const W = 320;
  const H = 150;
  const x = (m: number) => 34 + (m / 15) * (W - 46);
  const y = (u: number) => H - 22 - (u / 3500) * (H - 36);
  return (
    <figure className="vac-ref">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="15 分钟关阀真空衰减参考曲线">
        {[0, 1000, 2000, 3000].map((u) => (
          <g key={u}>
            <line x1={34} x2={W - 12} y1={y(u)} y2={y(u)} className="vac-grid" />
            <text x={28} y={y(u) + 3} className="vac-axis" textAnchor="end">
              {u}
            </text>
          </g>
        ))}
        <line x1={34} x2={W - 12} y1={y(500)} y2={y(500)} className="vac-limit" />
        <text x={W - 14} y={y(500) - 4} className="vac-axis" textAnchor="end">
          500 microns
        </text>
        {curves.map((c) => (
          <polyline
            key={c.id}
            className={`vac-line ${c.cls}`}
            points={getVacuumDecaySeries(c.id)
              .map((p) => `${x(p.min)},${y(p.microns)}`)
              .join(' ')}
          />
        ))}
        {[0, 5, 10, 15].map((m) => (
          <text key={m} x={x(m)} y={H - 6} className="vac-axis" textAnchor="middle">
            {m} min
          </text>
        ))}
      </svg>
      <figcaption>
        {curves.map((c) => (
          <span key={c.id} className={`vac-key ${c.cls}`}>
            {c.label}
          </span>
        ))}
        <span className="vac-src">曲线来自双表实训台同一引擎</span>
      </figcaption>
    </figure>
  );
};

export const FieldCasebook: React.FC<FieldCasebookProps> = ({
  focusCaseId,
  solvedCases,
  onSetSolved,
  onOpenKp,
  onOpenView,
}) => {
  const reduce = useReducedMotion() ?? false;
  const [familyFilter, setFamilyFilter] = useState<'all' | CaseMachineFamily>('all');
  const [regionFilter, setRegionFilter] = useState<'all' | CaseRegion>('all');
  const [skillFilter, setSkillFilter] = useState<string>('all');
  const [query, setQuery] = useState<string>('');
  const [showSop, setShowSop] = useState<boolean>(false);
  const [finderOpen, setFinderOpen] = useState<boolean>(false);
  const [selectedCaseId, setSelectedCaseId] = useState<string>(focusCaseId ?? ALL_FIELD_CASES[0].id);
  const [mode, setMode] = useState<'detective' | 'full'>('detective');
  const [picked, setPicked] = useState<string | null>(null);
  const [locked, setLocked] = useState<boolean>(false);
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [stage, setStage] = useState<number>(3);
  const [packed, setPacked] = useState<Set<number>>(new Set());
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (focusCaseId) setSelectedCaseId(focusCaseId);
  }, [focusCaseId]);

  useEffect(() => {
    setPicked(null);
    setLocked(false);
    setRevealed(new Set());
    setStage(3);
    setPacked(new Set());
    setCopied(false);
  }, [selectedCaseId]);

  const trackCounts = useMemo(
    () => CANONICAL_SKILL_TRACKS.map((t) => ({ ...t, count: ALL_FIELD_CASES.filter((c) => t.match(c)).length })),
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const track = CANONICAL_SKILL_TRACKS.find((t) => t.id === skillFilter);
    return ALL_FIELD_CASES.filter((c) => {
      if (familyFilter !== 'all' && c.family !== familyFilter) return false;
      if (regionFilter !== 'all' && c.region !== regionFilter) return false;
      if (track && !track.match(c)) return false;
      if (!q) return true;
      return [c.caseNo, c.title, c.equipment, ...c.skillTags].some((s) => s.toLowerCase().includes(q));
    });
  }, [familyFilter, regionFilter, skillFilter, query]);

  const c = ALL_FIELD_CASES.find((x) => x.id === selectedCaseId) ?? ALL_FIELD_CASES[0];
  const fluid = caseFluid(c);
  const full = mode === 'full';
  const isSolved = solvedCases.has(c.id);
  const show4 = full || stage >= 4;
  const show5 = full || stage >= 5;
  const show6 = full || stage >= 6;
  const isLocked = full || locked;
  const steps = c.stage4Verification;
  const allRevealed = full || steps.every((s) => revealed.has(s.stepNo));
  const benches = CANONICAL_SKILL_TRACKS.filter((t) => t.match(c) && TRACK_BENCH[t.id]).map((t) => TRACK_BENCH[t.id]);
  const hasVacuum = steps.some((s) => /microns/.test(s.observedReading + s.action));
  const idx = filtered.findIndex((x) => x.id === c.id);
  const nextCase = filtered[idx + 1] ?? ALL_FIELD_CASES[(ALL_FIELD_CASES.indexOf(c) + 1) % ALL_FIELD_CASES.length];

  const selectCase = (id: string) => {
    setSelectedCaseId(id);
    setFinderOpen(false);
    document.getElementById('dossier')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const jumpTo = (n: number) => document.getElementById(`cs-${n}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const unlockStage = (n: number) => {
    setStage(n);
    if (n === 6 && !isSolved) onSetSolved(c.id, true);
    window.setTimeout(() => jumpTo(n), 60);
  };

  const enter = reduce ? false : { opacity: 0.35, y: 10 };
  const shown = { opacity: 1, y: 0, transition: { duration: 0.22, ease: [0.16, 1, 0.3, 1] as const } };

  const finder = (
    <div className="finder">
      <label className="finder-search">
        <Search size={15} />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="机型、故障码、关键词"
          aria-label="搜索案例"
        />
      </label>
      <div className="finder-chips" role="radiogroup" aria-label="机型 / 工作类型">
        {CASE_FAMILY_META.map((f) => (
          <button
            key={f.id}
            type="button"
            role="radio"
            aria-checked={familyFilter === f.id}
            className={`chip ${familyFilter === f.id ? 'is-on' : ''}`}
            onClick={() => setFamilyFilter(f.id)}
          >
            {f.short} <span className="num">{f.count}</span>
          </button>
        ))}
      </div>
      <div className="finder-row">
        <div className="seg seg-sm" role="radiogroup" aria-label="地区">
          {(
            [
              ['all', '中外'],
              ['NZ', 'NZ'],
              ['CN', 'CN'],
            ] as ['all' | CaseRegion, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={regionFilter === id}
              className={`seg-btn ${regionFilter === id ? 'is-on' : ''}`}
              onClick={() => setRegionFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="select">
          <SlidersHorizontal size={14} />
          <select value={skillFilter} onChange={(e) => setSkillFilter(e.target.value)} aria-label="按核心技能筛选">
            <option value="all">全部技能主线</option>
            {trackCounts.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}（{t.count}）
              </option>
            ))}
          </select>
          <ChevronDown size={14} />
        </label>
      </div>
      <div className="finder-count">
        <span className="num">{filtered.length}</span> 宗
        {filtered.length === 0 && (
          <button
            type="button"
            className="text-btn"
            onClick={() => {
              setFamilyFilter('all');
              setRegionFilter('all');
              setSkillFilter('all');
              setQuery('');
            }}
          >
            清空筛选
          </button>
        )}
      </div>
      <ol className="case-list">
        {filtered.map((x) => (
          <li key={x.id}>
            <button
              type="button"
              className={`case-row ${x.id === c.id ? 'is-on' : ''}`}
              aria-current={x.id === c.id ? 'true' : undefined}
              onClick={() => selectCase(x.id)}
            >
              <span className="case-row-top">
                <span className="num case-no">{x.caseNo}</span>
                <span className={`region region-${x.region.toLowerCase()}`}>{x.region}</span>
                {jobTypeOf(x) !== 'breakdown' && <span className="tag">{JOB_TYPE_LABEL[jobTypeOf(x)]}</span>}
                {solvedCases.has(x.id) && <Check size={14} className="case-row-done" aria-label="已攻克" />}
              </span>
              <span className="case-row-title">{x.title}</span>
              <span className="case-row-eq">{x.familyLabel}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );

  const senses = splitSenses(c.stage2SiteSurvey.fiveSenses30s);

  return (
    <div className="casebook">
      <header className="cb-head">
        <div className="cb-head-main">
          <h1 className="display">案例卷宗</h1>
          <p className="lead">
            {ALL_FIELD_CASES.length} 宗中外 Tier 1–3 现场实录，覆盖故障抢修、计划保养、安装调试与合规检测。先读甲方原话和现场读数，锁定你的第一刀，再看仪表一步步说话。
          </p>
        </div>
        <div className="cb-head-side">
          <span className="cb-head-stat">
            已攻克 <span className="num">{ALL_FIELD_CASES.filter((x) => solvedCases.has(x.id)).length}</span> /{' '}
            {ALL_FIELD_CASES.length}
          </span>
          <button type="button" className="btn btn-quiet" aria-expanded={showSop} onClick={() => setShowSop((v) => !v)}>
            中外维保流程对照 <ChevronDown size={14} className={showSop ? 'rot' : ''} />
          </button>
        </div>
      </header>

      <AnimatePresence initial={false}>
        {showSop && (
          <motion.section
            className="sop"
            aria-label="中国 vs 新西兰维保流程"
            initial={reduce ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={reduce ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            <table className="sop-table">
              <thead>
                <tr>
                  <th scope="col">环节</th>
                  <th scope="col">新西兰 Tier 1–3</th>
                  <th scope="col">中国 Tier 1–2</th>
                </tr>
              </thead>
              <tbody>
                {WORKFLOW_COMPARE.map((w, i) => (
                  <tr key={w.step}>
                    <th scope="row">
                      <span className="num">{i + 1}</span> {w.step}
                    </th>
                    <td>{w.nz}</td>
                    <td>{w.cn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.section>
        )}
      </AnimatePresence>

      <div className="cb-work">
        <aside className="cb-finder-col" aria-label="案例目录">
          {finder}
        </aside>

        <article className="dossier" id="dossier" aria-labelledby="dossier-title">
          <button type="button" className="finder-trigger" onClick={() => setFinderOpen(true)}>
            <span className="num">{c.caseNo}</span>
            <span>切换案例</span>
            <ChevronDown size={15} />
          </button>

          <header className="jobcard">
            <dl className="jobcard-grid">
              <div>
                <dt>工单</dt>
                <dd className="num">{c.caseNo}</dd>
              </div>
              <div>
                <dt>地区</dt>
                <dd>
                  <span className={`region region-${c.region.toLowerCase()}`}>{c.region}</span>
                </dd>
              </div>
              <div>
                <dt>类型</dt>
                <dd>{JOB_TYPE_LABEL[jobTypeOf(c)]}</dd>
              </div>
              <div>
                <dt>公司层级</dt>
                <dd>{c.tier}</dd>
              </div>
              <div>
                <dt>难度</dt>
                <dd>{c.difficulty}</dd>
              </div>
            </dl>
            <h2 className="jobcard-title" id="dossier-title">
              {c.title}
            </h2>
            <p className="jobcard-sub">{c.subtitle}</p>
            <dl className="jobcard-facts">
              <div>
                <dt>设备</dt>
                <dd>{c.equipment}</dd>
              </div>
              <div>
                <dt>现场</dt>
                <dd>{c.siteContext}</dd>
              </div>
            </dl>
            <div className="jobcard-kps">
              <span className="jobcard-kps-lbl">底层原理卡</span>
              {c.linkedKps.map((k) => (
                <button key={k} type="button" className="inline-ref" onClick={() => onOpenKp(k)}>
                  <BookOpen size={12} /> {KP_BY_ID[k]?.title || k}
                </button>
              ))}
            </div>
            <div className="jobcard-bar">
              <div className="seg seg-sm" role="radiogroup" aria-label="阅读方式">
                <button
                  type="button"
                  role="radio"
                  aria-checked={!full}
                  className={`seg-btn ${!full ? 'is-on' : ''}`}
                  onClick={() => setMode('detective')}
                >
                  破案模式
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={full}
                  className={`seg-btn ${full ? 'is-on' : ''}`}
                  onClick={() => setMode('full')}
                >
                  全文精读
                </button>
              </div>
              <button
                type="button"
                className={`btn btn-sm ${isSolved ? 'btn-on' : 'btn-quiet'}`}
                aria-pressed={isSolved}
                onClick={() => onSetSolved(c.id, !isSolved)}
              >
                <Check size={14} /> {isSolved ? '已攻克' : '标为已攻克'}
              </button>
              <span className="jobcard-prov">{c.provenance}</span>
            </div>
          </header>

          <nav className="stage-nav" aria-label="破案阶段">
            {STAGES.map((label, i) => {
              const n = i + 1;
              const open = n <= 3 || (n === 4 && show4) || (n === 5 && show5) || (n === 6 && show6);
              return (
                <button
                  key={label}
                  type="button"
                  className={`stage-nav-btn ${open ? '' : 'is-locked'}`}
                  disabled={!open}
                  onClick={() => jumpTo(n)}
                >
                  <span className="num">{n}</span>
                  <span className="stage-nav-lbl">{label}</span>
                  {!open && <Lock size={11} aria-label="未解锁" />}
                </button>
              );
            })}
          </nav>

          {/* 1 · call */}
          <section className="cs" id="cs-1" aria-labelledby="cs-1-t">
            <h3 className="cs-title" id="cs-1-t">
              <span className="cs-n num">1</span> 甲方报修
            </h3>
            <div className="call">
              <div className="call-who">
                <PhoneIncoming size={15} /> {c.stage1ClientCall.callerRole}
              </div>
              <blockquote className="call-quote">{c.stage1ClientCall.rawComplaint.replace(/^[“"]+|[”"]+$/g, '')}</blockquote>
            </div>
            <div className="note note-warn">
              <strong>噪音在哪里</strong>
              <p>{c.stage1ClientCall.hiddenNoiseWarning}</p>
            </div>
          </section>

          {/* 2 · survey */}
          <section className="cs" id="cs-2" aria-labelledby="cs-2-t">
            <h3 className="cs-title" id="cs-2-t">
              <span className="cs-n num">2</span> 到场勘察
            </h3>
            <div className="loto">
              <div className="loto-tag">
                <ShieldAlert size={15} /> 先保命
              </div>
              <p>{c.stage2SiteSurvey.safetyFirst}</p>
            </div>

            <div className="senses">
              <div className="senses-hdr">30 秒五感，不掏仪表先判半壁江山</div>
              {senses.map((s, i) => (
                <div key={i} className={`sense ${s.label ? '' : 'is-plain'}`}>
                  {s.label && <span className="sense-k">{s.label}</span>}
                  <span className="sense-v">{s.text}</span>
                </div>
              ))}
            </div>

            <div className="panel" role="table" aria-label="现场实测读数">
              <div className="panel-hdr" role="row">
                <span role="columnheader">测点</span>
                <span role="columnheader">实测</span>
                <span role="columnheader">正常基准</span>
              </div>
              {c.stage2SiteSurvey.telemetry.map((t) => {
                const r = splitReading(t.value);
                const pt = ptReadouts(t.label + ' ' + t.value, fluid);
                return (
                  <div key={t.label} className={`panel-row is-${t.status}`} role="row">
                    <span className="panel-k" role="cell">
                      <span className={`lamp lamp-${t.status}`} aria-hidden="true" />
                      <span>
                        {t.label}
                        <em className="panel-status">{STATUS_LABEL[t.status]}</em>
                      </span>
                    </span>
                    <span className="panel-v" role="cell">
                      <strong>{r.main}</strong>
                      {r.note && <small>{r.note}</small>}
                      {pt.map((p) => (
                        <small key={p.raw} className="pt-chip">
                          <Gauge size={11} /> {p.raw} → {fluid} 饱和 {p.tsat}
                        </small>
                      ))}
                    </span>
                    <span className="panel-ref" role="cell">
                      {t.normalRef}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 3 · first cut */}
          <section className="cs cs-decision" id="cs-3" aria-labelledby="cs-3-t">
            <h3 className="cs-title" id="cs-3-t">
              <span className="cs-n num">3</span> 盲推第一刀
            </h3>
            <p className="decision-q">{c.stage3Hypothesis.promptQuestion}</p>
            <div className="options" role="radiogroup" aria-label="你的第一个动作">
              {c.stage3Hypothesis.options.map((o) => {
                const isPicked = picked === o.id;
                return (
                  <div
                    key={o.id}
                    className={`option ${isPicked ? 'is-picked' : ''} ${isLocked ? (o.isBestFirstMove ? 'is-best' : 'is-trap') : ''}`}
                  >
                    <button
                      type="button"
                      role="radio"
                      aria-checked={isPicked}
                      disabled={isLocked}
                      className="option-btn"
                      onClick={() => setPicked(o.id)}
                    >
                      <span className="option-key num">{o.id}</span>
                      <span className="option-txt">{o.text}</span>
                      {isLocked && (isPicked || o.isBestFirstMove) && <Stamp ok={o.isBestFirstMove} reduce={reduce} />}
                    </button>
                    <AnimatePresence initial={false}>
                      {isLocked && (
                        <motion.p
                          className="option-why"
                          initial={reduce ? false : { opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                        >
                          {o.bossFeedback}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
            {!isLocked && (
              <div className="decision-bar">
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  disabled={!picked}
                  onClick={() => {
                    setLocked(true);
                    setStage((s) => Math.max(s, 4));
                  }}
                >
                  锁定这一刀
                </button>
                <span className="decision-hint">{picked ? `已选 ${picked}，锁定后不能改` : '先选一个你在现场会做的动作'}</span>
              </div>
            )}
            {isLocked && (
              <div className="logic">
                <div className="logic-hdr">老师傅怎么想</div>
                <p>
                  <Figures text={c.stage3Hypothesis.bossMasterLogic} />
                </p>
              </div>
            )}
          </section>

          {/* 4 · verification */}
          {show4 ? (
            <motion.section className="cs" id="cs-4" aria-labelledby="cs-4-t" initial={enter} animate={shown}>
              <h3 className="cs-title" id="cs-4-t">
                <span className="cs-n num">4</span> 步步验证
                <span className="cs-aside">每一步先想：读数会告诉你什么？再揭晓</span>
              </h3>
              {hasVacuum && <VacuumReference />}
              <ol className="timeline">
                {steps.map((s) => {
                  const open = full || revealed.has(s.stepNo);
                  const pt = ptReadouts(s.observedReading, fluid);
                  return (
                    <li key={s.stepNo} className={`tl-step ${open ? 'is-open' : ''}`}>
                      <span className="tl-node num" aria-hidden="true">
                        {s.stepNo}
                      </span>
                      <div className="tl-body">
                        <div className="tl-tool">{s.instrument}</div>
                        <p className="tl-action">{s.action}</p>
                        {open ? (
                          <motion.div className="tl-result" initial={enter} animate={shown}>
                            <div className="readout">
                              <span className="readout-lbl">实测</span>
                              <span className="readout-v">
                                <Figures text={s.observedReading} />
                              </span>
                            </div>
                            {pt.length > 0 && (
                              <div className="pt-row">
                                {pt.map((p) => (
                                  <span key={p.raw} className="pt-chip">
                                    <Gauge size={11} /> {p.raw} → {fluid} 饱和 {p.tsat}
                                  </span>
                                ))}
                              </div>
                            )}
                            <p className="tl-deduce">
                              <ArrowRight size={15} />
                              <span>{s.deduction}</span>
                            </p>
                          </motion.div>
                        ) : (
                          <button
                            type="button"
                            className="reveal"
                            onClick={() => setRevealed((prev) => new Set(prev).add(s.stepNo))}
                          >
                            <Eye size={15} /> 想好了，揭晓读数
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
              {!full && stage < 5 && (
                <div className="decision-bar">
                  <button type="button" className="btn btn-primary" disabled={!allRevealed} onClick={() => unlockStage(5)}>
                    真凶坐实，看维修手法 <ArrowRight size={15} />
                  </button>
                  {!allRevealed && (
                    <button
                      type="button"
                      className="text-btn"
                      onClick={() => setRevealed(new Set(steps.map((s) => s.stepNo)))}
                    >
                      全部揭晓
                    </button>
                  )}
                </div>
              )}
            </motion.section>
          ) : (
            <p className="cs-locked">
              <Lock size={14} /> 先在第 3 步锁定你的第一刀，后面的验证、维修和复盘才会打开。想直接通读，切到「全文精读」。
            </p>
          )}

          {/* 5 · repair */}
          {show5 && (
            <motion.section className="cs" id="cs-5" aria-labelledby="cs-5-t" initial={enter} animate={shown}>
              <h3 className="cs-title" id="cs-5-t">
                <span className="cs-n num">5</span> 维修与验收
              </h3>
              <div className="verdict">
                <span className="verdict-lbl">根因定案</span>
                <p>{c.stage5RepairAndSignOff.rootCauseFinal}</p>
              </div>

              <div className="repair-grid">
                <div className="kit">
                  <div className="sub-hdr">
                    装车清单 <span className="num">{packed.size}/{c.stage5RepairAndSignOff.partsAndTools.length}</span>
                  </div>
                  <ul>
                    {c.stage5RepairAndSignOff.partsAndTools.map((pt, i) => (
                      <li key={i}>
                        <label className={`kit-item ${packed.has(i) ? 'is-on' : ''}`}>
                          <input
                            type="checkbox"
                            checked={packed.has(i)}
                            onChange={() =>
                              setPacked((prev) => {
                                const next = new Set(prev);
                                if (next.has(i)) next.delete(i);
                                else next.add(i);
                                return next;
                              })
                            }
                          />
                          <span>{pt}</span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="accept">
                  <div className="sub-hdr">验收读数</div>
                  <ul>
                    {c.stage5RepairAndSignOff.acceptanceData.map((a, i) => (
                      <li key={i}>
                        <Check size={14} />
                        <span>
                          <Figures text={a} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="procedure">
                <div className="sub-hdr">施工步骤</div>
                <ol>
                  {c.stage5RepairAndSignOff.repairSteps.map((r, i) => (
                    <li key={i}>
                      <span className="proc-n num">{String(i + 1).padStart(2, '0')}</span>
                      <span>
                        <Figures text={r} />
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="jobsheet">
                <div className="jobsheet-bar">
                  <span>英文工单 · Simpro 格式</span>
                  <button
                    type="button"
                    className="btn btn-sm btn-quiet"
                    onClick={() => {
                      navigator.clipboard?.writeText(c.stage5RepairAndSignOff.nzJobSheetEn);
                      setCopied(true);
                      window.setTimeout(() => setCopied(false), 1800);
                    }}
                  >
                    {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? '已复制' : '复制'}
                  </button>
                </div>
                <pre className="jobsheet-doc">{c.stage5RepairAndSignOff.nzJobSheetEn}</pre>
              </div>

              {!full && stage < 6 && (
                <div className="decision-bar">
                  <button type="button" className="btn btn-primary" onClick={() => unlockStage(6)}>
                    验收通过，进入复盘 <ArrowRight size={15} />
                  </button>
                </div>
              )}
            </motion.section>
          )}

          {/* 6 · post-mortem */}
          {show6 && (
            <motion.section className="cs cs-last" id="cs-6" aria-labelledby="cs-6-t" initial={enter} animate={shown}>
              <h3 className="cs-title" id="cs-6-t">
                <span className="cs-n num">6</span> 复盘
              </h3>
              <blockquote className="rule-quote">{c.stage6PostMortem.gameRuleTakeaway.replace(/^[“"]|[”"]$/g, '')}</blockquote>
              <ol className="lessons">
                {c.stage6PostMortem.whatYouLearn.map((l, i) => (
                  <li key={i}>
                    <span>
                      <Figures text={l} />
                    </span>
                  </li>
                ))}
              </ol>
              <div className="note note-alarm">
                <strong>新手头号坑</strong>
                <p>{c.stage6PostMortem.rookieTrapToAvoid}</p>
              </div>

              <div className="train">
                <div className="sub-hdr">把这一刀练成肌肉记忆</div>
                <div className="train-links">
                  {benches.map((b) => (
                    <button key={b.label} type="button" className="train-link" onClick={() => onOpenView(b.target)}>
                      <span>{b.label}</span>
                      <ArrowRight size={15} />
                    </button>
                  ))}
                  {c.linkedKps.slice(0, 3).map((k) => (
                    <button key={k} type="button" className="train-link is-kp" onClick={() => onOpenKp(k)}>
                      <span>
                        <BookOpen size={13} /> {KP_BY_ID[k]?.title || k}
                      </span>
                      <ArrowRight size={15} />
                    </button>
                  ))}
                </div>
              </div>

              <button type="button" className="next-case" onClick={() => selectCase(nextCase.id)}>
                <small>下一宗</small>
                <span>
                  <span className="num">{nextCase.caseNo}</span> {nextCase.title}
                </span>
                <ArrowRight size={18} />
              </button>
            </motion.section>
          )}
        </article>
      </div>

      {finderOpen && (
        <div className="drawer-scrim" onClick={() => setFinderOpen(false)}>
          <div className="drawer" role="dialog" aria-modal="true" aria-label="案例目录" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <strong>案例目录</strong>
              <button type="button" className="icon-btn" onClick={() => setFinderOpen(false)} aria-label="关闭目录">
                <X size={17} />
              </button>
            </div>
            <div className="drawer-body">{finder}</div>
          </div>
        </div>
      )}
    </div>
  );
};
