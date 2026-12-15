import React, { useEffect, useMemo, useState } from 'react';
import { practiceHref, type UnitId } from '../data/study';
import { Citations } from './ExamFigures';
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
  type CaseMachineFamily,
  type CaseRegion,
  type FieldCaseStudy,
  JOB_TYPE_LABEL,
  jobTypeOf,
} from '../data/caseStudies';
import { articles, caseEditions, KP_BY_ID } from '../data/contentStore';
import { CASE_INDEX_EN } from '../data/enUiPacks';
import { useEdition, useLanguage } from '../language';
import { getVacuumDecaySeries, type RefrigerantId, satTempFromBarG, REFRIGERANTS } from '../engines/thermoEngine';
import type { AppView } from '../types';
import type { ViewTarget } from '../App';
import { EASE_OUT_EXPO, SlidingSegmented } from './MotionPrimitives';
import { playAlarm, playDetent, playStamp } from '../utils/tactileAudio';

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
    nz: '核对作业授权、检漏、真空终值与隔离回升记录，按机型复核称重和冷媒台账。涉及气瓶充装时另核对 Approved Filler 要求。',
    cn: '充氮焊、保压抽空、大金按管长算追加量、开利 / 约克换油后预热 8–12 h',
  },
  {
    step: '验收签收',
    nz: '按许可与适用标准核对电气测试、保护恢复及带载记录。测试项目和判据取决于工作范围，客户签收不代替法定文件。',
    cn: '带载试运行 30–60 分钟，出具《维修报告》（含前后数据对比与质保期）签字闭环',
  },
];

const TRACK_BENCH: Record<string, { label: string; target: ViewTarget }> = {
  'loto-safety': { label: '验电、隔离与放电', target: { view: 'hardware-lab',item:'megger-est' } },
  'sh-sc-thermo': { label: '数显双表：SH / SC 判诊', target: { view: 'thermo-lab', thermo: 'gauges' } },
  'brazing-vacuum': { label: '真空衰减曲线台', target: { view: 'thermo-lab', thermo: 'gauges', item: 'gauges/vacuum' } },
  'air-water-first': { label: '冷水机水路物理模型', target: { view: 'hardware-lab' } },
  'power-contactor': { label: '接触器压降与线圈', target: { view: 'instruments',item:'contact' } },
  'vfd-megger-rcd': { label: '兆欧表与电子设备隔离', target: { view: 'hardware-lab',item:'megger-est' } },
  'coldchain-co2': { label: '冷库抽空与化霜模型', target: { view: 'hardware-lab',item:'pumpdown' } },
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
  ['R22', 'R22'],
  ['R134a', 'R134a'],
  ['R404A', 'R404A'],
];

const caseFluid = (c: FieldCaseStudy): RefrigerantId | null =>
  FLUID_KEYS.find(([k]) => c.equipment.includes(k))?.[1] ?? null;

const PRESSURE_RE = /([-+]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?)\s*(barG|barg|kPa\(g\))/g;

/** Live PT conversion from the same engine that drives the dual-gauge bench. */
const ptReadouts = (text: string, fluid: RefrigerantId | null, zh: boolean) => {
  if (!fluid) return [];
  const seen = new Set<string>();
  const out: { raw: string; tsat: string }[] = [];
  for (const m of text.matchAll(PRESSURE_RE)) {
    const v = Number(m[1].replace(/,/g, ''));
    const barG = m[2].startsWith('kPa') ? v / 100 : v;
    if (seen.has(m[0]) || barG <= -0.9) continue;
    seen.add(m[0]);
    const spec = REFRIGERANTS[fluid];
    const absolute = barG + 1.01325;
    if (fluid === 'R744' && absolute < 5.18) continue;
    const bubble = satTempFromBarG(fluid, barG);
    out.push({
      raw: m[0],
      tsat: absolute >= spec.criticalPressureBarA
        ? (zh ? '达到或超过临界压力，常规饱和换算不适用' : 'At or above critical pressure — saturation N/A')
        : !Number.isFinite(bubble)
          ? (zh ? '超出物性表，不外推' : 'Outside table bounds')
          : spec.glideK
            ? (zh ? `泡点 ${bubble.toFixed(1)} / 露点 ${satTempFromBarG(fluid, barG, 'dew').toFixed(1)} °C`
              : `Bubble ${bubble.toFixed(1)} / Dew ${satTempFromBarG(fluid, barG, 'dew').toFixed(1)} °C`)
            : (zh ? `饱和参考 ${bubble.toFixed(1)} °C` : `Sat. ref ${bubble.toFixed(1)} °C`),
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

const SENSE_HINTS: [RegExp, string, string][] = [
  [/闻|嗅|气味|焦糊|异味|smell|odour|burnt/i, '闻', 'Smell'],
  [/耳听|听到|听见|声音|嗡|嘶鸣|异响|hear|listen|hiss|hum|chatter|buzz/i, '听', 'Hear'],
  [/测温|探头|管温|冰凉|temp|probe|frost|ice|cold|warm|hot/i, '温', 'Temp'],
  [/看|扫一眼|目视|可见|观察|视液镜|取样杯|抬头|look|see|sight|glass|visible|gauge/i, '视', 'See'],
];

const splitSenses = (text: string, zh: boolean) => {
  const bracketed = text.includes('【')
    ? text.split(/【([^】]+)】/)
    : /\[(?:See|Hear|Smell|Temp|Check|Look|Touch)\]/i.test(text)
      ? text.split(/\[(See|Hear|Smell|Temp|Check|Look|Touch)\]/i)
      : [];
  const rows: { label: string; text: string }[] = [];
  for (let i = 1; i < bracketed.length; i += 2) {
    const label = bracketed[i].trim();
    const body = (bracketed[i + 1] || '').trim().replace(/[；;。.]$/, '');
    if (!body) continue;
    rows.push({ label: label.length <= 6 ? label : '', text: body });
  }
  if (rows.length > 1 || rows.some((r) => r.label)) return rows;
  return text
    .split(/[；;]/)
    .map((t) => t.trim().replace(/^但/, ''))
    .filter(Boolean)
    .map((t) => {
      const hit = SENSE_HINTS.find(([re]) => re.test(t));
      return { label: hit ? (zh ? hit[1] : hit[2]) : '', text: t };
    });
};

const Stamp: React.FC<{ ok: boolean; reduce: boolean; zh: boolean }> = ({ ok, reduce, zh }) => (
  <motion.span
    className={`stamp ${ok ? 'is-ok' : 'is-bad'}`}
    initial={reduce ? false : { scale: 1.35, opacity: 0, rotate: -8 }}
    animate={{ scale: 1, opacity: 1, rotate: -4 }}
    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
  >
    {zh ? (ok ? '最佳第一刀' : '踩坑') : (ok ? 'BEST FIRST MOVE' : 'TRAP')}
  </motion.span>
);

const VacuumReference: React.FC<{ zh: boolean }> = ({ zh }) => {
  const [minute, setMinute] = useState(15);
  const curves = [
    { id: 'tight', label: zh ? '密封干燥' : 'Tight & dry', cls: 'is-ok' },
    { id: 'moisture', label: zh ? '含水（先升后平台）' : 'Moisture (plateaus)', cls: 'is-warn' },
    { id: 'leak', label: zh ? '泄漏（线性上升）' : 'Leak (linear climb)', cls: 'is-bad' },
  ] as const;
  const W = 320;
  const H = 150;
  const x = (m: number) => 34 + (m / 15) * (W - 46);
  const y = (u: number) => H - 22 - (u / 3500) * (H - 36);
  return (
    <figure className="vac-ref">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={zh ? '15 分钟关阀真空衰减参考曲线' : '15-minute isolation vacuum decay reference'}>
        <title>{zh ? '15 分钟关阀真空衰减参考曲线' : '15-minute isolation vacuum decay reference'}</title>
        {[0, 1000, 2000, 3000].map((u) => (
          <g key={u}>
            <line x1={34} x2={W - 12} y1={y(u)} y2={y(u)} className="vac-grid" />
            <text x={28} y={y(u) + 3} className="vac-axis" textAnchor="end">
              {u}
            </text>
          </g>
        ))}
        <line x1={34} x2={W - 12} y1={y(500)} y2={y(500)} className="vac-limit" />
        <line x1={x(minute)} x2={x(minute)} y1={14} y2={H - 22} stroke="currentColor" />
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
      <label className="rig-input">{zh ? `比较隔离后第 ${minute} 分钟` : `Compare at ${minute} min post-isolation`}
        <input type="range" min={0} max={15} value={minute} onChange={e => setMinute(Number(e.target.value))} />
      </label>
      <figcaption>
        {curves.map((c) => (
          <span key={c.id} className={`vac-key ${c.cls}`}>
            {c.label} · {getVacuumDecaySeries(c.id)[minute].microns} microns
          </span>
        ))}
        <span className="vac-src">{zh ? '放气与漏入的简化模型，不替代独立检漏。' : 'Simplified outgassing vs leak model — does not replace independent leak testing.'}</span>
      </figcaption>
    </figure>
  );
};

// In-session scratch work is distinct from the persistent "solved" mark.
// Parallel examples only. The case figures and the camera readings come from different jobs.
const observations: Record<string, readonly [UnitId,string,string,string]> = {
  'CASE-01':['centrifugal','area-p03-02','Find the condenser. Can a single approach value prove scaling?','找到冷凝器。只看一次换热温差，能否判定结垢？'],
  'CASE-02':['screw','endcap','Trace the waterbox cover. What flow evidence is missing?','沿端盖辨认水室。要确认水流，还缺什么证据？'],
  'CASE-03':['centrifugal','cabinet','Find the chiller display. What would independently confirm pump operation?','找到主机屏。哪项独立证据能确认水泵确实在运行？'],
  'CASE-04':['screw','shell','Locate the housing. Can you see either oil pressure tapping?','找到机头。仅凭外观能确认油压差的两个取压点吗？'],
  'CASE-05':['centrifugal','ECDW','Follow the inlet from the tower. What would you need to calculate tower approach?','从冷却水进水口追到塔侧。计算冷却塔逼近度还缺哪个空气参数？'],
};

const drafts = new Map<string,{
  picked:string|null; plan:string; counter:string; submitted:boolean; locked:boolean;
  revealed:Set<number>; stage:number; packed:Set<number>;
}>();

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
  const {zh,t,pick}=useLanguage();
  const statusLabel = zh ? STATUS_LABEL : { normal: 'Normal', warn: 'Drift', alarm: 'Alarm' } as const;
  const stageLabels = zh ? STAGES : ['Client call', 'Site survey', 'First move', 'Verification', 'Repair & test', 'Debrief'];
  const firstCase=ALL_FIELD_CASES.find(x=>x.region==='NZ')??ALL_FIELD_CASES[0];
  const [selectedCaseId, setSelectedCaseId] = useState<string>(focusCaseId ?? firstCase.id);
  const [mode, setMode] = useState<'detective' | 'full'>('detective');
  const [picked, setPicked] = useState<string | null>(null);
  const [locked, setLocked] = useState<boolean>(false);
  const [plan, setPlan] = useState('');
  const [counter, setCounter] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [stage, setStage] = useState<number>(3);
  const [packed, setPacked] = useState<Set<number>>(new Set());
  const [copied, setCopied] = useState<boolean>(false);

  const changeCase = React.useCallback((id: string, fresh=false) => {
    const draft = fresh ? undefined : drafts.get(id);
    setSelectedCaseId(id);
    setPicked(draft?.picked??null);
    setPlan(draft?.plan??'');
    setCounter(draft?.counter??'');
    setSubmitted(draft?.submitted??false);
    setLocked(draft?.locked??false);
    setRevealed(draft?.revealed??new Set());
    setStage(draft?.stage??3);
    setPacked(draft?.packed??new Set());
    setCopied(false);
  }, []);

  useEffect(() => {
    changeCase(focusCaseId??firstCase.id);
  }, [focusCaseId, firstCase.id, changeCase]);

  useEffect(() => {
    if (plan || counter || picked || submitted || packed.size || revealed.size || stage!==3)
      drafts.set(selectedCaseId,{picked,plan,counter,submitted,locked,revealed,stage,packed});
  },[selectedCaseId,picked,plan,counter,submitted,locked,revealed,stage,packed]);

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
      return [c.caseNo, c.title, c.equipment, ...c.skillTags,caseEditions[c.id].english?.title??''].some((s) => s.toLowerCase().includes(q));
    }).sort((a,b)=>Number(b.region==='NZ')-Number(a.region==='NZ'));
  }, [familyFilter, regionFilter, skillFilter, query]);

  const source = ALL_FIELD_CASES.find((x) => x.id === selectedCaseId) ?? firstCase;
  const {value:c,control}=useEdition(caseEditions[source.id]);
  const fluid = caseFluid(source);
  const full = mode === 'full';
  const survey = full || submitted;
  const isSolved = solvedCases.has(c.id);
  const show4 = full || stage >= 4;
  const show5 = full || stage >= 5;
  const observation = observations[source.caseNo];
  const show6 = full || stage >= 6;
  const isLocked = full || locked;
  const steps = c.stage4Verification;
  const allRevealed = full || steps.every((s) => revealed.has(s.stepNo));
  const benches = CANONICAL_SKILL_TRACKS.filter((t) => t.match(source) && TRACK_BENCH[t.id]).map((t) => TRACK_BENCH[t.id])
    .filter((entry,i,list)=>list.findIndex(b=>b.target.view===entry.target.view && b.target.item===entry.target.item && b.target.thermo===entry.target.thermo)===i);
  const hasVacuum = steps.some((s) => /microns/.test(s.observedReading + s.action));
  const idx = filtered.findIndex((x) => x.id === c.id);
  const nextCase = filtered[idx + 1] ?? filtered[0] ?? firstCase;

  const selectCase = (id: string) => {
    changeCase(id);
    window.history.replaceState(null, '', `#/casebook/${id}`);
    setFinderOpen(false);
    document.getElementById('dossier')?.scrollIntoView({ behavior: reduce ? 'instant' : 'smooth', block: 'start' });
  };

  const jumpTo = (n: number) => document.getElementById(`cs-${n}`)?.scrollIntoView({ behavior: reduce ? 'instant' : 'smooth', block: 'start' });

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
          placeholder={pick('Plant, alarm code, keyword', '机型、故障码、关键词')}
          aria-label={pick('Search cases', '搜索案例')}
        />
      </label>
      <fieldset className="finder-chips" aria-label={pick('Plant / Job type', '机型 / 工作类型')}>
        {CASE_FAMILY_META.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={familyFilter === f.id}
            className={`chip ${familyFilter === f.id ? 'is-on' : ''}`}
            onClick={() => setFamilyFilter(f.id)}
          >
            {zh ? f.short : CASE_INDEX_EN.families[f.id]?.short ?? f.short} <span className="num">{f.count}</span>
          </button>
        ))}
      </fieldset>
      <div className="finder-row">
        <SlidingSegmented
          layoutGroupId="casebook-region-seg"
          className="seg-sm"
          role="group"
          ariaLabel={pick('Region', '地区')}
          value={regionFilter}
          options={[
            { value: 'all', label: pick('All', '中外') },
            { value: 'NZ', label: 'NZ' },
            { value: 'CN', label: 'CN' },
          ]}
          onChange={(v) => setRegionFilter(v as 'all' | CaseRegion)}
        />
        <label className="select">
          <SlidersHorizontal size={14} />
          <select value={skillFilter} onChange={(e) => setSkillFilter(e.target.value)} aria-label={pick('Filter by skill track', '按核心技能筛选')}>
            <option value="all">{pick('All skill tracks', '全部技能主线')}</option>
            {trackCounts.map((t) => (
              <option key={t.id} value={t.id}>
                {zh ? t.label : CASE_INDEX_EN.tracks[t.id] ?? t.label} ({t.count})
              </option>
            ))}
          </select>
          <ChevronDown size={14} />
        </label>
      </div>
      <div className="finder-count">
        <span className="num">{filtered.length}</span> {pick('cases', '宗')}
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
            {pick('Clear filters', '清空筛选')}
          </button>
        )}
      </div>
      <ol className="case-list">
        {filtered.map(x=>zh?x:caseEditions[x.id].english??x).map((x) => (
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
                {jobTypeOf(x) !== 'breakdown' && <span className="tag">{zh ? JOB_TYPE_LABEL[jobTypeOf(x)] : CASE_INDEX_EN.jobTypes[jobTypeOf(x)]}</span>}
                {solvedCases.has(x.id) && <Check size={14} className="case-row-done" aria-label={pick('Solved', '已攻克')} />}
              </span>
              <span className="case-row-title">{full ? x.title : x.stage1ClientCall.rawComplaint.slice(0, 56)}</span>
              <span className="case-row-eq">{zh ? x.familyLabel : CASE_INDEX_EN.families[x.family]?.label ?? x.familyLabel}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );

  const senses = splitSenses(c.stage2SiteSurvey.fiveSenses30s, zh);

  return (
    <div className="casebook">
      <header className="cb-head">
        <div className="cb-head-main">
          <h1 className="display">{t('casebook')}</h1>
          <p className="lead">
            {zh?'先写初判和反证，再调取现场记录。':'Record a working diagnosis and what would rule it out before opening the readings.'}
          </p>
        </div>
        <div className="cb-head-side">
          <span className="cb-head-stat">
            {pick('Solved', '已攻克')} <span className="num">{ALL_FIELD_CASES.filter((x) => solvedCases.has(x.id)).length}</span> /{' '}
            {ALL_FIELD_CASES.length}
          </span>
          <button type="button" className="btn btn-quiet" aria-expanded={showSop} onClick={() => setShowSop((v) => !v)}>
            {pick('NZ vs CN Workflow', '中外维保流程对照')} <ChevronDown size={14} className={showSop ? 'rot' : ''} />
          </button>
        </div>
      </header>

      <AnimatePresence initial={false}>
        {showSop && (
          <motion.section
            className="sop"
            aria-label={pick('NZ vs China maintenance workflow', '中国 vs 新西兰维保流程')}
            initial={reduce ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={reduce ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            <table className="sop-table">
              <thead>
                <tr>
                  <th scope="col">{pick('Stage', '环节')}</th>
                  <th scope="col">{pick('NZ Tier 1–3', '新西兰 Tier 1–3')}</th>
                  <th scope="col">{pick('China Tier 1–2', '中国 Tier 1–2')}</th>
                </tr>
              </thead>
              <tbody>
                {(zh ? WORKFLOW_COMPARE : CASE_INDEX_EN.workflowCompare).map((w, i) => (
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
        <aside className="cb-finder-col" aria-label={pick('Case directory', '案例目录')}>
          {finder}
        </aside>

        <article className="dossier" id="dossier" aria-labelledby="dossier-title">
          <button type="button" className="finder-trigger" onClick={() => setFinderOpen(true)}>
            <span className="num">{c.caseNo}</span>
            <span>{pick('Switch case', '切换案例')}</span>
            <ChevronDown size={15} />
          </button>

          <header className="jobcard">
            <h2 className="jobcard-title" id="dossier-title">
              {show5 ? c.title : `${zh ? c.familyLabel : CASE_INDEX_EN.families[c.family]?.label ?? c.familyLabel} · ${c.caseNo}`}
            </h2>
            {show5 && <p className="jobcard-sub">{c.subtitle}</p>}
            <dl className="jobcard-facts">
              <div>
                <dt>{pick('Plant', '设备')}</dt>
                <dd>{c.equipment}</dd>
              </div>
              <div>
                <dt>{pick('Site', '现场')}</dt>
                <dd>{c.siteContext}</dd>
              </div>
            </dl>
            <details className="job-summary" key={c.id}>
              <summary>{pick('Job details', '工单资料')} · {c.region} · {zh ? JOB_TYPE_LABEL[jobTypeOf(c)] : CASE_INDEX_EN.jobTypes[jobTypeOf(c)]}</summary>
            <dl className="jobcard-grid">
              <div>
                <dt>{pick('Job #', '工单')}</dt>
                <dd className="num">{c.caseNo}</dd>
              </div>
              <div>
                <dt>{pick('Region', '地区')}</dt>
                <dd>
                  <span className={`region region-${c.region.toLowerCase()}`}>{c.region}</span>
                </dd>
              </div>
              <div>
                <dt>{pick('Job type', '类型')}</dt>
                <dd>{zh ? JOB_TYPE_LABEL[jobTypeOf(c)] : CASE_INDEX_EN.jobTypes[jobTypeOf(c)]}</dd>
              </div>
              <div>
                <dt>{pick('Contractor', '公司层级')}</dt>
                <dd>{c.tier}</dd>
              </div>
              <div>
                <dt>{pick('Level', '难度')}</dt>
                <dd>{c.difficulty}</dd>
              </div>
            </dl>
            </details>
            {show5 && <div className="jobcard-kps">
              <span className="jobcard-kps-lbl">{pick('Linked topics', '底层原理卡')}</span>
              {c.linkedKps.map((k) => (
                <button key={k} type="button" className="inline-ref" onClick={() => onOpenKp(k)}>
                  <BookOpen size={12} /> {(zh ? KP_BY_ID[k]?.title : articles[k]?.english?.title ?? KP_BY_ID[k]?.title) || k}
                </button>
              ))}
            </div>}
            {show5 && observation && <div className="jobcard-measure">
              <span>{pick('Separate field example · keep readings apart','独立实拍对照 · 两组读数请分开使用')}</span>
              <a href={practiceHref(observation[0],observation[1])}>
                <b className="num">{observation[0]==='screw'?'CH-B1-04':'CH-B1-02'}</b>
                {pick(observation[2],observation[3])}<ArrowRight size={17} aria-hidden/>
              </a>
            </div>}
            <div className="jobcard-bar">
              <SlidingSegmented
                layoutGroupId="casebook-mode-seg"
                className="seg-sm"
                role="group"
                ariaLabel={pick('Reading mode', '阅读方式')}
                value={mode}
                options={[
                  { value: 'detective', label: pick('Detective mode', '破案模式') },
                  { value: 'full', label: pick('Full dossier', '全文精读') },
                ]}
                onChange={(v) => setMode(v as 'detective' | 'full')}
              />
              {submitted && <button type="button" className="btn btn-sm" onClick={()=>{
                drafts.delete(c.id); changeCase(c.id,true); setMode('detective');
              }}>{pick('Reset case', '重新破案')}</button>}
              <button
                type="button"
                className={`btn btn-sm ${isSolved ? 'btn-on' : 'btn-quiet'}`}
                aria-pressed={isSolved}
                onClick={() => onSetSolved(c.id, !isSolved)}
              >
                <Check size={14} /> {isSolved ? pick('Solved', '已攻克') : pick('Mark solved', '标为已攻克')}
              </button>
              {control}
              <details className="jobcard-prov"><summary>{zh?'案例来源':'Case provenance'}</summary>{c.provenance}</details>
            </div>
          </header>

          <nav className="stage-nav" aria-label={pick('Case stages', '破案阶段')}>
            {stageLabels.map((label, i) => {
              const n = i + 1;
              const open = n <= 2 || (n === 3 && survey) || (n === 4 && show4) || (n === 5 && show5) || (n === 6 && show6);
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
                  {!open && <Lock size={11} aria-label={pick('Locked', '未解锁')} />}
                </button>
              );
            })}
          </nav>

          {/* 1 · call */}
          <section className="cs" id="cs-1" aria-labelledby="cs-1-t">
            <h3 className="cs-title" id="cs-1-t">
              <span className="cs-n num">1</span> {stageLabels[0]}
            </h3>
            <div className="call">
              <div className="call-who">
                <PhoneIncoming size={15} /> {c.stage1ClientCall.callerRole}
              </div>
              <blockquote className="call-quote">{c.stage1ClientCall.rawComplaint.replace(/^[“"]+|[”"]+$/g, '')}</blockquote>
            </div>
            {isLocked && <div className="note note-warn">
              <strong>{pick('Red herrings in the call', '报修中的干扰信息')}</strong>
              <p>{c.stage1ClientCall.hiddenNoiseWarning}</p>
            </div>}
          </section>

          {/* 2 · survey */}
          <section className="cs" id="cs-2" aria-labelledby="cs-2-t">
            <h3 className="cs-title" id="cs-2-t">
              <span className="cs-n num">2</span> {stageLabels[1]}
            </h3>
            <div className="loto">
              <div className="loto-tag">
                <ShieldAlert size={15} /> {pick('Safety first', '先保命')}
              </div>
              <p>{c.stage2SiteSurvey.safetyFirst}</p>
            </div>

            {!full && <div className="evidence-plan">
              <label>{pick('Where do you check first? Note two likely causes and why you are not swapping parts yet.', '先查哪里？写下两个可能原因，以及为什么不先拆件。')}
                <textarea value={plan} readOnly={submitted} onChange={e => setPlan(e.target.value)} />
              </label>
              <label>{pick('Which instrument or log will you use, and what reading would disprove your top hypothesis?', '用什么仪表或记录？什么结果会推翻你的首选假设？')}
                <textarea value={counter} readOnly={submitted} onChange={e => setCounter(e.target.value)} />
              </label>
              {!submitted && <button type="button" className="btn btn-primary" disabled={!plan.trim() || !counter.trim()} onClick={() => setSubmitted(true)}>{pick('Lock initial hunch & open readings', '记录初判，查看测量')}</button>}
            </div>}
            {survey && <><div className="senses">
              <div className="senses-hdr">{pick('Site observations · Use meters for temp and gas, never probe by touch or smell', '现场观察 · 温度用仪表，气体靠检测，不以身体试探')}</div>
              {senses.map(s => (
                <div key={s.text} className={`sense ${s.label ? '' : 'is-plain'}`}>
                  {s.label && <span className="sense-k">{s.label}</span>}
                  <span className="sense-v">{s.text}</span>
                </div>
              ))}
            </div>

            <table className="panel" aria-label={pick('Site telemetry readings', '现场实测读数')}>
              <thead><tr className="panel-hdr">
                <th>{pick('Test point', '测点')}</th><th>{pick('Observed', '实测')}</th><th>{pick('Normal baseline', '正常基准')}</th>
              </tr></thead><tbody>
              {c.stage2SiteSurvey.telemetry.map((t) => {
                const r = splitReading(t.value);
                const pt = ptReadouts(`${t.label} ${t.value}`, fluid, zh);
                return (
                  <tr key={t.label} className={`panel-row is-${t.status}`}>
                    <td className="panel-k">
                      <span className={`lamp lamp-${t.status}`} aria-hidden="true" />
                      <span>
                        {t.label}
                        <em className="panel-status">{statusLabel[t.status]}</em>
                      </span>
                    </td>
                    <td className="panel-v">
                      <strong>{r.main}</strong>
                      {r.note && <small>{r.note}</small>}
                      {pt.map((p) => (
                        <small key={p.raw} className="pt-chip">
                          <Gauge size={11} /> {p.raw} → {fluid} {p.tsat}
                        </small>
                      ))}
                    </td>
                    <td className="panel-ref">
                      {t.normalRef}
                    </td>
                  </tr>
                );
              })}
            </tbody></table></>}
          </section>

          {/* 3 · first cut */}
          {survey && <section className="cs cs-decision" id="cs-3" aria-labelledby="cs-3-t">
            <h3 className="cs-title" id="cs-3-t">
              <span className="cs-n num">3</span> {stageLabels[2]}
            </h3>
            <p className="decision-q">{c.stage3Hypothesis.promptQuestion}</p>
            <fieldset className="options" aria-label={pick('Your first action', '你的第一个动作')}>
              {c.stage3Hypothesis.options.map((o) => {
                const isPicked = picked === o.id;
                return (
                  <div
                    key={o.id}
                    className={`option ${isPicked ? 'is-picked' : ''} ${isLocked ? (o.isBestFirstMove ? 'is-best' : 'is-trap') : ''}`}
                  >
                    <button
                      type="button"
                      aria-pressed={isPicked}
                      disabled={isLocked}
                      className="option-btn"
                      onClick={() => {
                        playDetent();
                        setPicked(o.id);
                      }}
                    >
                      <span className="option-key num">{o.id}</span>
                      <span className="option-txt">{o.text}</span>
                      {isLocked && (isPicked || o.isBestFirstMove) && <Stamp ok={o.isBestFirstMove} reduce={reduce} zh={zh} />}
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
            </fieldset>
            {!isLocked && (
              <div className="decision-bar">
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  disabled={!picked}
                  onClick={() => {
                    const chosen = c.stage3Hypothesis.options.find((o) => o.id === picked);
                    if (chosen?.isBestFirstMove) playStamp();
                    else playAlarm();
                    setLocked(true);
                    setStage((s) => Math.max(s, 4));
                  }}
                >
                  {pick('Lock first move', '锁定这一刀')}
                </button>
                <span className="decision-hint">{picked ? pick(`Selected ${picked} — locked once confirmed`, `已选 ${picked}，锁定后不能改`) : pick('Pick the first move you would actually make on site', '先选一个你在现场会做的动作')}</span>
              </div>
            )}
            {isLocked && (
              <div className="logic">
                <div className="logic-hdr">{pick('Senior tech reasoning', '老师傅怎么想')}</div>
                <p>
                  <Figures text={c.stage3Hypothesis.bossMasterLogic} />
                </p>
              </div>
            )}
          </section>}

          {/* 4 · verification */}
          {show4 ? (
            <motion.section className="cs" id="cs-4" aria-labelledby="cs-4-t" initial={enter} animate={shown}>
              <h3 className="cs-title" id="cs-4-t">
                <span className="cs-n num">4</span> {stageLabels[3]}
                <span className="cs-aside">{pick('Predict what the reading should tell you before revealing it', '每一步先想：读数会告诉你什么？再揭晓')}</span>
              </h3>
              {hasVacuum && <VacuumReference zh={zh} />}
              <ol className="timeline">
                {steps.map((s, index) => {
                  if (!full && index && !revealed.has(steps[index - 1].stepNo)) return null;
                  const open = full || revealed.has(s.stepNo);
                  const pt = ptReadouts(s.observedReading, fluid, zh);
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
                              <span className="readout-lbl">{pick('Reading', '实测')}</span>
                              <span className="readout-v">
                                <Figures text={s.observedReading} />
                              </span>
                            </div>
                            {pt.length > 0 && (
                              <div className="pt-row">
                                {pt.map((p) => (
                                  <span key={p.raw} className="pt-chip">
                                    <Gauge size={11} /> {p.raw} → {fluid} {p.tsat}
                                  </span>
                                ))}
                              </div>
                            )}
                            <p className="tl-deduce">
                              <ArrowRight size={15} />
                              <span>
                                <Figures text={s.deduction} />
                              </span>
                            </p>
                          </motion.div>
                        ) : (
                          <button
                            type="button"
                            className="reveal"
                            onClick={() => {
                              playDetent();
                              setRevealed((prev) => new Set(prev).add(s.stepNo));
                            }}
                          >
                            <Eye size={15} /> {pick('Ready — reveal reading', '想好了，揭晓读数')}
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
                    {pick('Root cause proven — open repair', '真凶坐实，看维修手法')} <ArrowRight size={15} />
                  </button>
                  {!allRevealed && (
                    <button
                      type="button"
                      className="text-btn"
                      onClick={() => setRevealed(new Set(steps.map((s) => s.stepNo)))}
                    >
                      {pick('Reveal all', '全部揭晓')}
                    </button>
                  )}
                </div>
              )}
            </motion.section>
          ) : (
            <p className="cs-locked">
              <Lock size={14} /> {pick('Lock your first move in Stage 3 to unlock verification, repair, and debrief—or switch to Full dossier.', '先在第 3 步锁定你的第一刀，后面的验证、维修和复盘才会打开。想直接通读，切到「全文精读」。')}
            </p>
          )}

          {/* 5 · repair */}
          {show5 && (
            <motion.section className="cs" id="cs-5" aria-labelledby="cs-5-t" initial={enter} animate={shown}>
              <h3 className="cs-title" id="cs-5-t">
                <span className="cs-n num">5</span> {stageLabels[4]}
              </h3>
              <div className="verdict">
                <span className="verdict-lbl">{pick('Confirmed root cause', '根因定案')}</span>
                {submitted && <p>{pick(`Revisit initial hunch: ${plan} / Disproof: ${counter}. Which measurement settled it?`, `回看初判：${plan} / 反证：${counter}。哪项实测让你改变了判断？`)}</p>}
                <p>
                  <Figures text={c.stage5RepairAndSignOff.rootCauseFinal} />
                </p>
              </div>

              <div className="repair-grid">
                <div className="kit">
                  <div className="sub-hdr">
                    {pick('Van kit & parts', '装车清单')} <span className="num">{packed.size}/{c.stage5RepairAndSignOff.partsAndTools.length}</span>
                  </div>
                  <ul>
                    {c.stage5RepairAndSignOff.partsAndTools.map((pt, i) => (
                      <li key={pt}>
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
                  <div className="sub-hdr">{pick('Commissioning numbers', '验收读数')}</div>
                  <ul>
                    {c.stage5RepairAndSignOff.acceptanceData.map(a => (
                      <li key={a}>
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
                <div className="sub-hdr">{pick('Repair steps', '施工步骤')}</div>
                <ol>
                  {c.stage5RepairAndSignOff.repairSteps.map((r, i) => (
                    <li key={r}>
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
                  <span>{pick('Simpro / ServiceM8 Job Sheet', '英文工单 · Simpro 格式')}</span>
                  <button
                    type="button"
                    className="btn btn-sm btn-quiet"
                    onClick={() => {
                      navigator.clipboard?.writeText(c.stage5RepairAndSignOff.nzJobSheetEn);
                      setCopied(true);
                      window.setTimeout(() => setCopied(false), 1800);
                    }}
                  >
                    {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? pick('Copied', '已复制') : pick('Copy', '复制')}
                  </button>
                </div>
                <pre className="jobsheet-doc">{c.stage5RepairAndSignOff.nzJobSheetEn}</pre>
              </div>

              {!full && stage < 6 && (
                <div className="decision-bar">
                  <button type="button" className="btn btn-primary" onClick={() => unlockStage(6)}>
                    {pick('Sign-off passed — open debrief', '验收通过，进入复盘')} <ArrowRight size={15} />
                  </button>
                </div>
              )}
            </motion.section>
          )}

          {/* 6 · post-mortem */}
          {show6 && (
            <motion.section className="cs cs-last" id="cs-6" aria-labelledby="cs-6-t" initial={enter} animate={shown}>
              <h3 className="cs-title" id="cs-6-t">
                <span className="cs-n num">6</span> {stageLabels[5]}
              </h3>
              <blockquote className="rule-quote">{c.stage6PostMortem.gameRuleTakeaway.replace(/^[“"]|[”"]$/g, '')}</blockquote>
              {c.sources && <Citations ids={c.sources}/>}
              <ol className="lessons">
                {c.stage6PostMortem.whatYouLearn.map(l => (
                  <li key={l}>
                    <span>
                      <Figures text={l} />
                    </span>
                  </li>
                ))}
              </ol>
              <div className="note note-alarm">
                <strong>{pick('#1 Rookie trap', '新手头号坑')}</strong>
                <p>{c.stage6PostMortem.rookieTrapToAvoid}</p>
              </div>

              <div className="train">
                  <div className="sub-hdr">{pick('Drill this into muscle memory', '把这一刀练成肌肉记忆')}</div>
                  <div className="train-links">
                    <button type="button" className="train-link" onClick={()=>onOpenView('field')}>
                      <span>{pick('Field bay · Next live job', '现场作业舱 · 继续独立工单')}</span><ArrowRight size={15}/>
                    </button>
                  {benches.map((b) => {
                    const trackId = CANONICAL_SKILL_TRACKS.find(tr => TRACK_BENCH[tr.id] === b)?.id ?? '';
                    return (
                      <button key={b.label} type="button" className="train-link" onClick={() => onOpenView(b.target)}>
                        <span>{zh ? b.label : CASE_INDEX_EN.trackBench[trackId] ?? b.label}</span>
                        <ArrowRight size={15} />
                      </button>
                    );
                  })}
                  {c.linkedKps.slice(0, 3).map((k) => (
                    <button key={k} type="button" className="train-link is-kp" onClick={() => onOpenKp(k)}>
                      <span>
                        <BookOpen size={13} /> {(zh ? KP_BY_ID[k]?.title : articles[k]?.english?.title ?? KP_BY_ID[k]?.title) || k}
                      </span>
                      <ArrowRight size={15} />
                    </button>
                  ))}
                </div>
              </div>

              {(() => {
                const nextEn = zh ? nextCase : caseEditions[nextCase.id]?.english ?? nextCase;
                return (
                  <button type="button" className="next-case" onClick={() => selectCase(nextCase.id)}>
                    <small>{pick('Next case', '下一宗')}</small>
                    <span>
                      <span className="num">{nextCase.caseNo}</span> {full ? nextEn.title : (zh ? nextEn.familyLabel : CASE_INDEX_EN.families[nextEn.family]?.label ?? nextEn.familyLabel)}
                    </span>
                    <ArrowRight size={18} />
                  </button>
                );
              })()}
            </motion.section>
          )}
        </article>
      </div>

      <AnimatePresence>
        {finderOpen && (
          <motion.div
            className="drawer-scrim"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setFinderOpen(false)}
          >
            <motion.div
              className="drawer"
              role="dialog"
              aria-modal="true"
              aria-label={pick('Case directory', '案例目录')}
              initial={reduce ? false : { x: '100%' }}
              animate={{ x: 0 }}
              exit={reduce ? undefined : { x: '100%' }}
              transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="drawer-head">
                <strong>{pick('Case directory', '案例目录')}</strong>
                <button type="button" className="icon-btn" onClick={() => setFinderOpen(false)} aria-label={pick('Close directory', '关闭目录')}>
                  <X size={17} />
                </button>
              </div>
              <div className="drawer-body">{finder}</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
