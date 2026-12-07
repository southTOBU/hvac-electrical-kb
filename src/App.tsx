import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Briefcase,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Gauge,
  GitBranch,
  Layers,
  ListTree,
  Moon,
  PanelRightClose,
  PanelRightOpen,
  Search,
  Sparkles,
  Sun,
  Target,
  Wrench,
  X,
} from 'lucide-react';
import {
  buildExternalAiPrompt,
  DOMAINS,
  filterKpsByTrack,
  getBenchForDomain,
  KP_BY_ID,
  KP_LIST,
  KPS_BY_DOMAIN,
  loadReadKps,
  loadSavedTheme,
  loadTrackFilter,
  saveReadKps,
  saveTheme,
  saveTrackFilter,
  TS_BY_ID,
  TS_TREES,
} from './data/contentStore';
import { CORE_85_KP_IDS, CORE_85_STAGES } from './data/core85Curriculum';
import { SPOKEN_DRILLS } from './data/spokenDrills';
import { ALL_FIELD_CASES } from './data/caseStudies';
import { AppView, BenchMode, SearchHit, TrackFilter } from './types';
import { RoadmapHome } from './components/RoadmapHome';
import { FieldCasebook } from './components/FieldCasebook';
import { RealPlantTour } from './components/RealPlantTour';
import { ObjectAnatomyDeck } from './components/ObjectAnatomyDeck';
import { ThermoCycleBench } from './components/ThermoCycleBench';
import { MasterTriageBench } from './components/MasterTriageBench';
import { CircuitMultimeterLab } from './components/CircuitMultimeterLab';
import { TroubleshootingSim } from './components/TroubleshootingSim';
import { SpokenDrillDeck } from './components/SpokenDrillDeck';
import { NzFieldHub } from './components/NzFieldHub';
import { MarkdownSheet } from './components/MarkdownSheet';
import { BlueprintSearchModal } from './components/BlueprintSearchModal';

export type ThermoSub = 'gauges' | 'triage';
export type TriageSub = 'sim' | 'drills' | 'nz';
export type ViewTarget = { view: AppView; thermo?: ThermoSub; triage?: TriageSub };

const STORAGE_SOLVED_CASES = 'hvac_field_master_v5_cases_solved';
const VIEWS: AppView[] = ['roadmap', 'casebook', 'real-plant', 'hardware-lab', 'thermo-lab', 'triage-drills', 'studio'];
const BENCH_VIEWS: AppView[] = ['hardware-lab', 'thermo-lab', 'triage-drills'];

interface NavItem {
  id: AppView;
  label: string;
  hint?: string;
  icon: React.ReactNode;
}

const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  { title: '主线', items: [{ id: 'roadmap', label: '通关路线', hint: '5 站', icon: <Target size={16} /> }] },
  {
    title: '现场',
    items: [
      { id: 'casebook', label: '案例卷宗', hint: `${ALL_FIELD_CASES.length} 宗`, icon: <Briefcase size={16} /> },
      { id: 'real-plant', label: '实景机房', hint: '11 图', icon: <Camera size={16} /> },
    ],
  },
  {
    title: '实训台',
    items: [
      { id: 'hardware-lab', label: '物理直觉', hint: '4 模型', icon: <Layers size={16} /> },
      { id: 'thermo-lab', label: '双表热力 · 心法', icon: <Gauge size={16} /> },
      { id: 'triage-drills', label: '盲测 · 口述 · NZ', hint: `${TS_TREES.length} 树`, icon: <GitBranch size={16} /> },
    ],
  },
  {
    title: '参考',
    items: [{ id: 'studio', label: '精读库', hint: `${CORE_85_KP_IDS.size} 核心`, icon: <BookOpen size={16} /> }],
  },
];

const VIEW_LABEL: Record<AppView, string> = {
  roadmap: '通关路线',
  casebook: '案例卷宗',
  'real-plant': '实景机房',
  'hardware-lab': '物理直觉',
  'thermo-lab': '双表热力 · 心法',
  'triage-drills': '盲测 · 口述 · NZ',
  studio: '精读库',
};

const TRACK_OPTIONS: [TrackFilter, string][] = [
  ['nz-2028', 'NZ 342111'],
  ['all', '全部'],
  ['cn-2027', 'CN 春招'],
];

const readHashView = (): AppView | null => {
  const h = window.location.hash.replace(/^#\/?/, '') as AppView;
  return VIEWS.includes(h) ? h : null;
};

const loadSolved = (): Set<string> => {
  try {
    const raw = localStorage.getItem(STORAGE_SOLVED_CASES);
    return raw ? new Set<string>(JSON.parse(raw)) : new Set<string>();
  } catch {
    return new Set<string>();
  }
};

/** A row of ticks, one per item: reads like a segment meter, not a progress ring. */
const TickMeter: React.FC<{ done: number; total: number; label: string }> = ({ done, total, label }) => (
  <div className="tick-meter">
    <div className="tick-meter-top">
      <span>{label}</span>
      <span className="num">
        <strong>{done}</strong> / {total}
      </span>
    </div>
    <div className="tick-row" role="meter" aria-valuenow={done} aria-valuemin={0} aria-valuemax={total} aria-label={label}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={i < done ? 'on' : ''} />
      ))}
    </div>
  </div>
);

export const App: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadSavedTheme());
  const [trackFilter, setTrackFilter] = useState<TrackFilter>(() => loadTrackFilter());
  const [view, setViewState] = useState<AppView>(() => readHashView() ?? 'roadmap');
  const [lastBench, setLastBench] = useState<AppView>('hardware-lab');
  const [selectedKpId, setSelectedKpId] = useState<string>('draw.vfd-pump-clone-law');
  const [activeTsId, setActiveTsId] = useState<string>('ts.txv-vs-charge');
  const [thermoSubTab, setThermoSubTab] = useState<ThermoSub>('gauges');
  const [triageSubTab, setTriageSubTab] = useState<TriageSub>('sim');
  const [showFullArchive, setShowFullArchive] = useState<boolean>(false);
  const [benchOverride, setBenchOverride] = useState<BenchMode | null>(null);
  const [readKps, setReadKps] = useState<Set<string>>(() => loadReadKps());
  const [solvedCases, setSolvedCases] = useState<Set<string>>(() => loadSolved());
  const [focusCaseId, setFocusCaseId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [kpDrawerOpen, setKpDrawerOpen] = useState<boolean>(false);
  const [dockOpen, setDockOpen] = useState<boolean>(() => window.innerWidth >= 1560);
  const [aiCopied, setAiCopied] = useState<boolean>(false);
  const [hideCnTerms, setHideCnTerms] = useState<boolean>(false);
  const [expandedDomains, setExpandedDomains] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(DOMAINS.map((d, idx) => [d.id, idx < 4]))
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveTrackFilter(trackFilter);
  }, [trackFilter]);

  useEffect(() => {
    const onHash = () => {
      const v = readHashView();
      if (v) setViewState(v);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (BENCH_VIEWS.includes(view)) setLastBench(view);
    document.title = `${VIEW_LABEL[view]} · FIELD MASTER 商用暖通与制冷实战工作台`;
  }, [view]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const go = useCallback((target: AppView | ViewTarget) => {
    const t = typeof target === 'string' ? { view: target } : target;
    if (t.thermo) setThermoSubTab(t.thermo);
    if (t.triage) setTriageSubTab(t.triage);
    setViewState(t.view);
    setKpDrawerOpen(false);
    if (window.location.hash !== `#/${t.view}`) window.history.pushState(null, '', `#/${t.view}`);
    window.scrollTo({ top: 0 });
  }, []);

  const filteredKps = useMemo(() => {
    const base = filterKpsByTrack(KP_LIST, trackFilter);
    return showFullArchive ? base : base.filter((k) => CORE_85_KP_IDS.has(k.id));
  }, [trackFilter, showFullArchive]);

  const currentKp = KP_BY_ID[selectedKpId] ?? filteredKps[0] ?? KP_LIST[0];
  const activeBench = benchOverride ?? getBenchForDomain(currentKp.domain);
  const coreDoneCount = [...CORE_85_KP_IDS].filter((id) => readKps.has(id)).length;

  const openKpStudio = (kpId: string) => {
    const kp = KP_BY_ID[kpId];
    if (!kp) return;
    setSelectedKpId(kpId);
    setBenchOverride(null);
    if (!CORE_85_KP_IDS.has(kpId)) setShowFullArchive(true);
    setExpandedDomains((prev) => ({ ...prev, [kp.domain]: true }));
    go('studio');
  };

  const openTroubleshooting = (tsId: string) => {
    if (!TS_BY_ID[tsId]) return;
    setActiveTsId(tsId);
    go({ view: 'triage-drills', triage: 'sim' });
  };

  const openCase = (caseId: string) => {
    setFocusCaseId(caseId);
    go('casebook');
  };

  const toggleReadDone = (kpId: string) => {
    setReadKps((prev) => {
      const next = new Set(prev);
      if (next.has(kpId)) next.delete(kpId);
      else next.add(kpId);
      saveReadKps(next);
      return next;
    });
  };

  const setCaseSolved = (caseId: string, solved: boolean) => {
    setSolvedCases((prev) => {
      const next = new Set(prev);
      if (solved) next.add(caseId);
      else next.delete(caseId);
      try {
        localStorage.setItem(STORAGE_SOLVED_CASES, JSON.stringify([...next]));
      } catch {
        // storage unavailable: progress stays in memory for this session
      }
      return next;
    });
  };

  const handleCopyAiContext = () => {
    navigator.clipboard?.writeText(buildExternalAiPrompt(currentKp));
    setAiCopied(true);
    window.setTimeout(() => setAiCopied(false), 1800);
  };

  const handleSearchHit = (hit: SearchHit) => {
    if (hit.kind === 'kp') openKpStudio(hit.id);
    else if (hit.kind === 'ts') openTroubleshooting(hit.id);
    else if (hit.kind === 'alarm') go({ view: 'thermo-lab', thermo: 'triage' });
    else if (hit.kind === 'drill') go({ view: 'triage-drills', triage: 'drills' });
  };

  const kpIdx = filteredKps.findIndex((k) => k.id === currentKp.id);
  const prevKp = kpIdx > 0 ? filteredKps[kpIdx - 1] : null;
  const nextKp = kpIdx >= 0 && kpIdx < filteredKps.length - 1 ? filteredKps[kpIdx + 1] : null;
  const solvedCount = ALL_FIELD_CASES.filter((c) => solvedCases.has(c.id)).length;

  const themeToggle = (
    <button
      type="button"
      className="icon-btn"
      onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
      aria-label={theme === 'light' ? '切换到夜间机房深色' : '切换到浅色制图纸'}
      title={theme === 'light' ? '夜间机房深色' : '浅色制图纸'}
    >
      {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
    </button>
  );

  const benchSwitch = (
    <div className="seg bench-switch" role="tablist" aria-label="切换实训台">
      {NAV_GROUPS[2].items.map((it) => (
        <button
          key={it.id}
          type="button"
          role="tab"
          aria-selected={view === it.id}
          className={`seg-btn ${view === it.id ? 'is-on' : ''}`}
          onClick={() => go(it.id)}
        >
          {it.label}
        </button>
      ))}
    </div>
  );

  const kpIndex = (
    <>
      <div className="kp-index-head">
        <button type="button" className="text-btn" onClick={() => setShowFullArchive((v) => !v)}>
          {showFullArchive ? `只看 85 分核心（${CORE_85_KP_IDS.size} 篇）` : `展开全部字典（${KP_LIST.length} 篇）`}
        </button>
      </div>
      {!showFullArchive
        ? CORE_85_STAGES.map((st) => (
            <div key={st.stage} className="kp-group">
              <div className="kp-group-hdr">
                <span>{st.tag.replace(/^阶段 \d+ · /, '')}</span>
                <span className="num">
                  {st.kpIds.filter((id) => readKps.has(id)).length}/{st.kpIds.length}
                </span>
              </div>
              {st.kpIds.map((kid) => {
                const kp = KP_BY_ID[kid];
                if (!kp) return null;
                return (
                  <button
                    key={kp.id}
                    type="button"
                    className={`kp-row ${kp.id === currentKp.id ? 'is-on' : ''}`}
                    aria-current={kp.id === currentKp.id ? 'page' : undefined}
                    onClick={() => openKpStudio(kp.id)}
                  >
                    <span className="kp-row-txt">{kp.title}</span>
                    {readKps.has(kp.id) && <Check size={13} className="kp-row-done" aria-label="已掌握" />}
                  </button>
                );
              })}
            </div>
          ))
        : DOMAINS.map((dom) => {
            const kps = filterKpsByTrack(KPS_BY_DOMAIN[dom.id] ?? [], trackFilter);
            if (kps.length === 0) return null;
            const isOpen = expandedDomains[dom.id] ?? false;
            return (
              <div key={dom.id} className="kp-group">
                <button
                  type="button"
                  className="kp-group-hdr is-toggle"
                  aria-expanded={isOpen}
                  onClick={() => setExpandedDomains((prev) => ({ ...prev, [dom.id]: !isOpen }))}
                >
                  <span>
                    {isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />} {dom.title}
                  </span>
                  <span className="num">
                    {kps.filter((k) => readKps.has(k.id)).length}/{kps.length}
                  </span>
                </button>
                {isOpen &&
                  kps.map((kp) => (
                    <button
                      key={kp.id}
                      type="button"
                      className={`kp-row ${kp.id === currentKp.id ? 'is-on' : ''}`}
                      aria-current={kp.id === currentKp.id ? 'page' : undefined}
                      onClick={() => openKpStudio(kp.id)}
                    >
                      <span className="kp-row-txt">{kp.title}</span>
                      {CORE_85_KP_IDS.has(kp.id) && <span className="tag tag-accent">85</span>}
                      {readKps.has(kp.id) && <Check size={13} className="kp-row-done" aria-label="已掌握" />}
                    </button>
                  ))}
              </div>
            );
          })}
    </>
  );

  return (
    <div className="app">
      <aside className="rail" aria-label="工作台导航">
        <a className="wordmark" href="#/roadmap" onClick={(e) => { e.preventDefault(); go('roadmap'); }}>
          <svg className="wordmark-glyph" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="1" y="1" width="22" height="22" rx="4" />
            <circle cx="12" cy="12" r="5.2" />
          </svg>
          <span className="wordmark-text">
            <strong>FIELD MASTER</strong>
            <span>商用暖通 · 制冷工作台</span>
          </span>
        </a>

        <button type="button" className="rail-search" onClick={() => setSearchOpen(true)}>
          <Search size={15} />
          <span>搜知识 / 故障码</span>
          <kbd>Ctrl K</kbd>
        </button>

        <nav className="rail-nav">
          {NAV_GROUPS.map((g) => (
            <div key={g.title} className="rail-group">
              <div className="rail-group-title">{g.title}</div>
              {g.items.map((it) => (
                <a
                  key={it.id}
                  href={`#/${it.id}`}
                  className={`rail-link ${view === it.id ? 'is-on' : ''}`}
                  aria-current={view === it.id ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    go(it.id);
                  }}
                >
                  {it.icon}
                  <span className="rail-link-label">{it.label}</span>
                  {it.hint && <span className="rail-link-hint num">{it.hint}</span>}
                </a>
              ))}
            </div>
          ))}
        </nav>

        <div className="rail-foot">
          <TickMeter done={coreDoneCount} total={CORE_85_KP_IDS.size} label="核心卡掌握" />
          <TickMeter done={solvedCount} total={ALL_FIELD_CASES.length} label="案例已攻克" />
          <div className="rail-lens">
            <span className="rail-lens-lbl">视角</span>
            <div className="seg seg-sm" role="radiogroup" aria-label="学习视角">
              {TRACK_OPTIONS.map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={trackFilter === id}
                  className={`seg-btn ${trackFilter === id ? 'is-on' : ''}`}
                  onClick={() => setTrackFilter(id)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="rail-foot-row">
            <span className="rail-foot-note">{SPOKEN_DRILLS.length} 口述 · {KP_LIST.length} 篇资料</span>
            {themeToggle}
          </div>
        </div>
      </aside>

      <header className="topbar">
        <a className="wordmark is-compact" href="#/roadmap" onClick={(e) => { e.preventDefault(); go('roadmap'); }}>
          <svg className="wordmark-glyph" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="1" y="1" width="22" height="22" rx="4" />
            <circle cx="12" cy="12" r="5.2" />
          </svg>
        </a>
        <span className="topbar-title">{VIEW_LABEL[view]}</span>
        {view === 'studio' && (
          <button type="button" className="icon-btn" onClick={() => setKpDrawerOpen(true)} aria-label="打开精读目录">
            <ListTree size={17} />
          </button>
        )}
        <button type="button" className="icon-btn" onClick={() => setSearchOpen(true)} aria-label="搜索">
          <Search size={17} />
        </button>
        {themeToggle}
      </header>

      <main className={`view view-${view}`} id="main">
        {view === 'roadmap' && (
          <RoadmapHome
            readKps={readKps}
            solvedCases={solvedCases}
            onNavigateView={go}
            onOpenKp={openKpStudio}
            onOpenCase={openCase}
          />
        )}

        {view === 'casebook' && (
          <FieldCasebook
            focusCaseId={focusCaseId}
            solvedCases={solvedCases}
            onSetSolved={setCaseSolved}
            onOpenKp={openKpStudio}
            onOpenView={go}
          />
        )}

        {view === 'real-plant' && (
          <div className="view-body">
            <div className="view-head">
              <div>
                <h1 className="view-title">实景机房</h1>
                <p className="view-lead">
                  你亲手拍的 11 张冷站照片：点热区认器件，看电流在柜里怎么走，4 关任务带你吃透一控四水泵柜与软启旁路。
                </p>
              </div>
            </div>
            <RealPlantTour onOpenKp={openKpStudio} />
          </div>
        )}

        {view === 'hardware-lab' && (
          <div className="view-body">
            {benchSwitch}
            <div className="view-head">
              <div>
                <h1 className="view-title">物理直觉</h1>
                <p className="view-lead">4 个真因果模型加万用表实测台：注入一个故障，看整条因果链怎么跟着变。</p>
              </div>
            </div>
            <ObjectAnatomyDeck onOpenKp={openKpStudio} />
          </div>
        )}

        {view === 'thermo-lab' && (
          <div className="view-body">
            {benchSwitch}
            <div className="view-head">
              <h1 className="view-title">双表热力 · 排故心法</h1>
              <div className="seg" role="tablist" aria-label="双表热力子页">
                <button
                  type="button"
                  role="tab"
                  aria-selected={thermoSubTab === 'gauges'}
                  className={`seg-btn ${thermoSubTab === 'gauges' ? 'is-on' : ''}`}
                  onClick={() => setThermoSubTab('gauges')}
                >
                  <Gauge size={14} /> 数显双表 · SH/SC · 真空衰减
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={thermoSubTab === 'triage'}
                  className={`seg-btn ${thermoSubTab === 'triage' ? 'is-on' : ''}`}
                  onClick={() => setThermoSubTab('triage')}
                >
                  <Wrench size={14} /> 二分法 · 摸管 · 原厂报警
                </button>
              </div>
            </div>
            {thermoSubTab === 'gauges' ? (
              <ThermoCycleBench onOpenKp={openKpStudio} />
            ) : (
              <MasterTriageBench onOpenKp={openKpStudio} />
            )}
          </div>
        )}

        {view === 'triage-drills' && (
          <div className="view-body">
            {benchSwitch}
            <div className="view-head">
              <h1 className="view-title">盲测 · 口述 · NZ</h1>
              <div className="seg" role="tablist" aria-label="盲测子页">
                {(
                  [
                    ['sim', `盲测排故（${TS_TREES.length} 棵树）`],
                    ['drills', `15 秒口述（${SPOKEN_DRILLS.length}）`],
                    ['nz', 'NZ 合规 · 英文工单'],
                  ] as [TriageSub, string][]
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={triageSubTab === id}
                    className={`seg-btn ${triageSubTab === id ? 'is-on' : ''}`}
                    onClick={() => setTriageSubTab(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            {triageSubTab === 'sim' && (
              <TroubleshootingSim activeTreeId={activeTsId} onChangeTreeId={setActiveTsId} onOpenKp={openKpStudio} />
            )}
            {triageSubTab === 'drills' && (
              <SpokenDrillDeck trackFilter={trackFilter} onOpenKp={openKpStudio} onOpenTs={openTroubleshooting} />
            )}
            {triageSubTab === 'nz' && <NzFieldHub />}
          </div>
        )}

        {view === 'studio' && (
          <div className={`studio ${dockOpen ? 'dock-open' : ''}`}>
            <aside className="kp-index" aria-label="精读目录">
              {kpIndex}
            </aside>

            <article className="reader">
              <div className="reader-meta">
                <span className="num reader-id">{currentKp.id}</span>
                <span className="reader-domain">{currentKp.domainTitle}</span>
                {CORE_85_KP_IDS.has(currentKp.id) && <span className="tag tag-accent">85 分必会</span>}
                {currentKp.safety === 'high' && <span className="tag tag-alarm">高危带电 / 高压</span>}
                <span className="reader-meta-actions">
                  <button type="button" className="btn btn-quiet" onClick={handleCopyAiContext}>
                    {aiCopied ? <Check size={14} /> : <Sparkles size={14} />}
                    {aiCopied ? '已复制' : 'AI 追问包'}
                  </button>
                  <button
                    type="button"
                    className={`btn ${readKps.has(currentKp.id) ? 'btn-on' : ''}`}
                    aria-pressed={readKps.has(currentKp.id)}
                    onClick={() => toggleReadDone(currentKp.id)}
                  >
                    <CheckCircle2 size={14} />
                    {readKps.has(currentKp.id) ? '已掌握' : '标为已掌握'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-quiet dock-toggle"
                    aria-pressed={dockOpen}
                    onClick={() => setDockOpen((v) => !v)}
                  >
                    {dockOpen ? <PanelRightClose size={14} /> : <PanelRightOpen size={14} />}
                    同屏实训台
                  </button>
                </span>
              </div>

              <h1 className="reader-title">{currentKp.title}</h1>
              <p className="reader-lead">{currentKp.summary}</p>

              {currentKp.bilingualTerms.length > 0 && (
                <div className="term-strip">
                  <div className="term-strip-hdr">
                    <span>工地双语术语</span>
                    <button type="button" className="text-btn" onClick={() => setHideCnTerms((v) => !v)}>
                      {hideCnTerms ? '显示中文' : '遮住中文自测'}
                    </button>
                  </div>
                  <div className="term-chip-row">
                    {currentKp.bilingualTerms.map((term) => {
                      const parts = term.split(/\s+(?=[\u4e00-\u9fff])/);
                      const zh = parts.slice(1).join(' ');
                      return (
                        <span key={term} className="term-chip">
                          <strong>{parts[0] || term}</strong>
                          {zh && !hideCnTerms ? <span> {zh}</span> : null}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              {(currentKp.prereqs.length > 0 || currentKp.troubleshootingIds.length > 0) && (
                <div className="link-ribbon">
                  {currentKp.prereqs.map((pre) => (
                    <button key={pre} type="button" className="inline-ref" onClick={() => openKpStudio(pre)}>
                      前置：{KP_BY_ID[pre]?.title || pre}
                    </button>
                  ))}
                  {currentKp.troubleshootingIds.map((tsId) => (
                    <button key={tsId} type="button" className="inline-ref ts-ref" onClick={() => openTroubleshooting(tsId)}>
                      排故树：{TS_BY_ID[tsId]?.title || tsId}
                    </button>
                  ))}
                </div>
              )}

              <MarkdownSheet
                markdown={currentKp.body}
                footnotes={currentKp.footnotes}
                onSelectKp={openKpStudio}
                onSelectTs={openTroubleshooting}
              />

              <nav className="reader-pager" aria-label="上一篇 / 下一篇">
                {prevKp ? (
                  <button type="button" className="pager-link" onClick={() => openKpStudio(prevKp.id)}>
                    <ChevronLeft size={16} />
                    <span>
                      <small>上一篇</small>
                      {prevKp.title}
                    </span>
                  </button>
                ) : (
                  <span />
                )}
                {nextKp && (
                  <button type="button" className="pager-link is-next" onClick={() => openKpStudio(nextKp.id)}>
                    <span>
                      <small>下一篇</small>
                      {nextKp.title}
                    </span>
                    <ChevronRight size={16} />
                  </button>
                )}
              </nav>
            </article>

            {dockOpen && (
              <aside className="dock" aria-label="同屏实训台">
                <div className="dock-head">
                  <div className="seg seg-sm" role="tablist" aria-label="实训台种类">
                    {(
                      [
                        ['half-split', '心法 / 摸管'],
                        ['thermo', '双表'],
                        ['electrical', '万用表'],
                        ['anatomy', '物理'],
                      ] as [BenchMode, string][]
                    ).map(([m, lbl]) => (
                      <button
                        key={m}
                        type="button"
                        role="tab"
                        aria-selected={activeBench === m}
                        className={`seg-btn ${activeBench === m ? 'is-on' : ''}`}
                        onClick={() => setBenchOverride(m)}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                  <button type="button" className="icon-btn" onClick={() => setDockOpen(false)} aria-label="收起实训台">
                    <X size={16} />
                  </button>
                </div>
                <div className="dock-body">
                  {activeBench === 'thermo' && <ThermoCycleBench compact onOpenKp={openKpStudio} />}
                  {activeBench === 'half-split' && <MasterTriageBench compact onOpenKp={openKpStudio} />}
                  {activeBench === 'anatomy' && <ObjectAnatomyDeck compact onOpenKp={openKpStudio} />}
                  {activeBench === 'electrical' && <CircuitMultimeterLab onOpenKp={openKpStudio} />}
                </div>
              </aside>
            )}

            {kpDrawerOpen && (
              <div className="drawer-scrim" onClick={() => setKpDrawerOpen(false)}>
                <div
                  className="drawer"
                  role="dialog"
                  aria-modal="true"
                  aria-label="精读目录"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="drawer-head">
                    <strong>精读目录</strong>
                    <button type="button" className="icon-btn" onClick={() => setKpDrawerOpen(false)} aria-label="关闭目录">
                      <X size={17} />
                    </button>
                  </div>
                  <div className="drawer-body">{kpIndex}</div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <nav className="tabbar" aria-label="主导航">
        {(
          [
            ['roadmap', '路线', <Target size={19} key="t" />],
            ['casebook', '案例', <Briefcase size={19} key="b" />],
            ['real-plant', '实景', <Camera size={19} key="c" />],
            [lastBench, '实训', <Gauge size={19} key="g" />],
            ['studio', '精读', <BookOpen size={19} key="o" />],
          ] as [AppView, string, React.ReactNode][]
        ).map(([id, label, icon]) => {
          const on = label === '实训' ? BENCH_VIEWS.includes(view) : view === id;
          return (
            <a
              key={label}
              href={`#/${id}`}
              className={`tab ${on ? 'is-on' : ''}`}
              aria-current={on ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                go(id);
              }}
            >
              {icon}
              <span>{label}</span>
            </a>
          );
        })}
      </nav>

      <BlueprintSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} onSelectHit={handleSearchHit} />
    </div>
  );
};
export default App;
