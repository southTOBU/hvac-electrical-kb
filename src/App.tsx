import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Brain,
  Briefcase,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Gauge,
  GitBranch,
  Layers,
  Menu,
  Moon,
  Search,
  Sparkles,
  Sun,
  Target,
  Wrench,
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

export const App: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadSavedTheme());
  const [trackFilter, setTrackFilter] = useState<TrackFilter>(() => loadTrackFilter());
  const [view, setView] = useState<AppView>('roadmap');
  const [selectedKpId, setSelectedKpId] = useState<string>('draw.vfd-pump-clone-law');
  const [activeTsId, setActiveTsId] = useState<string>('ts.txv-vs-charge');
  const [thermoSubTab, setThermoSubTab] = useState<'gauges' | 'triage'>('gauges');
  const [triageSubTab, setTriageSubTab] = useState<'sim' | 'drills' | 'nz'>('sim');
  const [showFullArchive, setShowFullArchive] = useState<boolean>(false);
  const [benchOverride, setBenchOverride] = useState<BenchMode | null>(null);
  const [readKps, setReadKps] = useState<Set<string>>(() => loadReadKps());
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);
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
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const filteredKps = useMemo(() => {
    const base = filterKpsByTrack(KP_LIST, trackFilter);
    return showFullArchive ? base : base.filter((k) => CORE_85_KP_IDS.has(k.id));
  }, [trackFilter, showFullArchive]);

  const currentKp = KP_BY_ID[selectedKpId] ?? filteredKps[0] ?? KP_LIST[0];
  const autoBench = getBenchForDomain(currentKp.domain);
  const activeBench = benchOverride ?? autoBench;
  const coreDoneCount = [...CORE_85_KP_IDS].filter((id) => readKps.has(id)).length;

  const openKpStudio = (kpId: string) => {
    const kp = KP_BY_ID[kpId];
    if (!kp) return;
    setSelectedKpId(kpId);
    setBenchOverride(null);
    if (!CORE_85_KP_IDS.has(kpId)) setShowFullArchive(true);
    setExpandedDomains((prev) => ({ ...prev, [kp.domain]: true }));
    setView('studio');
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openTroubleshooting = (tsId: string) => {
    if (!TS_BY_ID[tsId]) return;
    setActiveTsId(tsId);
    setTriageSubTab('sim');
    setView('triage-drills');
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

  const handleCopyAiContext = () => {
    const prompt = buildExternalAiPrompt(currentKp);
    navigator.clipboard?.writeText(prompt);
    setAiCopied(true);
    window.setTimeout(() => setAiCopied(false), 1800);
  };

  const handleSearchHit = (hit: SearchHit) => {
    if (hit.kind === 'kp') {
      openKpStudio(hit.id);
    } else if (hit.kind === 'ts') {
      openTroubleshooting(hit.id);
    } else if (hit.kind === 'alarm') {
      setThermoSubTab('triage');
      setView('thermo-lab');
    } else if (hit.kind === 'drill') {
      setTriageSubTab('drills');
      setView('triage-drills');
    }
  };

  const kpIdx = filteredKps.findIndex((k) => k.id === currentKp.id);
  const prevKp = kpIdx > 0 ? filteredKps[kpIdx - 1] : null;
  const nextKp = kpIdx >= 0 && kpIdx < filteredKps.length - 1 ? filteredKps[kpIdx + 1] : null;

  return (
    <div className="bp-frame">
      {/* Top Industrial Header */}
      <header className="bp-titleblock">
        <div className="tb-brand-zone">
          {view === 'studio' && (
            <button
              type="button"
              className="bp-btn mobile-only"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label="切换目录"
            >
              <Menu size={16} />
            </button>
          )}
          <div className="tb-heading">
            <h1 className="tb-h1">FIELD MASTER WORKBENCH v5</h1>
            <span className="tb-sub">
              85 分实战主线 · {CORE_85_KP_IDS.size} 核心必会 + 4 座真物理交互舱 · 零教材废话
            </span>
          </div>
        </div>

        {/* Track Filter Switcher */}
        <div className="tb-track-zone" role="group" aria-label="双轨学习模式">
          {(
            [
              ['all', '全栈实战'],
              ['cn-2027', '2027 宁波春招'],
              ['nz-2028', '2028 新西兰 342111'],
            ] as [TrackFilter, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`track-btn ${trackFilter === id ? 'active' : ''}`}
              onClick={() => setTrackFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="tb-actions">
          <span className="mono progress-pill" title="85分核心必会卡进度">
            <CheckCircle2 size={13} /> 核心 {coreDoneCount}/{CORE_85_KP_IDS.size}
          </span>
          <button
            type="button"
            className="bp-btn"
            onClick={() => setSearchOpen(true)}
            aria-label="打开全库检索"
          >
            <Search size={14} />
            <span className="hide-sm">全库搜 / 故障码</span>
            <kbd className="mono kbd-chip">Ctrl K</kbd>
          </button>
          <button
            type="button"
            className="bp-btn"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            aria-label="切换浅色深色模式"
            title="切换浅色 / 夜间机房深色"
          >
            {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
          </button>
        </div>
      </header>

      {/* Streamlined 6-Workstation Navigation Strip (Zero Overlap) */}
      <nav className="bp-navstrip" aria-label="主实训模式">
        {(
          [
            ['roadmap', '85 分通关路线', <Target size={14} />],
            ['casebook', '25 宗实战案例库', <Briefcase size={14} />],
            ['real-plant', '实景机房体验舱 (11 图)', <Camera size={14} />],
            ['hardware-lab', '物理直觉拆解舱', <Layers size={14} />],
            ['thermo-lab', '双表热力与排故心法', <Gauge size={14} />],
            ['triage-drills', '盲测 · 40 题口述 · NZ', <GitBranch size={14} />],
            ['studio', `精读库 (${CORE_85_KP_IDS.size}核心)`, <BookOpen size={14} />],
          ] as [AppView, string, React.ReactNode][]
        ).map(([id, label, icon]) => (
          <button
            key={id}
            type="button"
            className={`navstrip-tab ${view === id ? 'active' : ''}`}
            onClick={() => setView(id)}
          >
            {icon}
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {/* VIEW 0: NEW DEFAULT HOME — 85-POINT PRACTICAL ROADMAP */}
      {view === 'roadmap' && (
        <div className="full-view-pad">
          <RoadmapHome
            readKps={readKps}
            onNavigateView={(v) => {
              setView(v);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenKp={openKpStudio}
          />
        </div>
      )}

      {/* VIEW 0B: 25 FIELD CASE STUDIES PORTFOLIO & DETECTIVE SIM */}
      {view === 'casebook' && (
        <div className="full-view-pad">
          <FieldCasebook onOpenKp={openKpStudio} />
        </div>
      )}

      {/* VIEW 1: REAL CHILLER PLANT INTERACTIVE VISUAL TWIN (11 USER PHOTOS + 4 QUESTS) */}
      {view === 'real-plant' && (
        <div className="full-view-pad">
          <RealPlantTour onOpenKp={openKpStudio} />
        </div>
      )}

      {/* VIEW 2: REBUILT REAL-PHYSICS ANATOMY + MULTIMETER + FIELD ELECTRICAL LAB */}
      {view === 'hardware-lab' && (
        <div className="full-view-pad">
          <ObjectAnatomyDeck onOpenKp={openKpStudio} />
        </div>
      )}

      {/* VIEW 3: UNIFIED THERMO DUAL-GAUGE + MASTER TRIAGE (HALF-SPLIT / VISUAL PIPE TOUCH / ALARMS) */}
      {view === 'thermo-lab' && (
        <div className="full-view-pad">
          <div className="subview-bar">
            <button
              type="button"
              className={`bp-btn ${thermoSubTab === 'gauges' ? 'primary' : ''}`}
              onClick={() => setThermoSubTab('gauges')}
            >
              <Gauge size={14} /> 数显歧管双表 · SH/SC · 500μm 真空衰减
            </button>
            <button
              type="button"
              className={`bp-btn ${thermoSubTab === 'triage' ? 'primary' : ''}`}
              onClick={() => setThermoSubTab('triage')}
            >
              <Brain size={14} /> 老师傅心法：8 开关二分法 · 可视化摸管 · 原厂报警解码
            </button>
          </div>
          {thermoSubTab === 'gauges' && <ThermoCycleBench onOpenKp={openKpStudio} />}
          {thermoSubTab === 'triage' && <MasterTriageBench onOpenKp={openKpStudio} />}
        </div>
      )}

      {/* VIEW 4: TRIAGE SIMULATOR (17 TREES) + 40 SPOKEN DRILLS + NZ FIELD HUB */}
      {view === 'triage-drills' && (
        <div className="full-view-pad">
          <div className="subview-bar">
            <button
              type="button"
              className={`bp-btn ${triageSubTab === 'sim' ? 'primary' : ''}`}
              onClick={() => setTriageSubTab('sim')}
            >
              <GitBranch size={14} /> 现场盲测排故考场 ({TS_TREES.length} 棵树)
            </button>
            <button
              type="button"
              className={`bp-btn ${triageSubTab === 'drills' ? 'primary' : ''}`}
              onClick={() => setTriageSubTab('drills')}
            >
              <Copy size={14} /> 无选项 15 秒现场口述闪卡 ({SPOKEN_DRILLS.length} 情景)
            </button>
            <button
              type="button"
              className={`bp-btn ${triageSubTab === 'nz' ? 'primary' : ''}`}
              onClick={() => setTriageSubTab('nz')}
            >
              NZ 双国标保命对照 & EWRB EST 工单生成器
            </button>
          </div>

          {triageSubTab === 'sim' && (
            <TroubleshootingSim
              activeTreeId={activeTsId}
              onChangeTreeId={setActiveTsId}
              onOpenKp={openKpStudio}
            />
          )}
          {triageSubTab === 'drills' && (
            <SpokenDrillDeck
              trackFilter={trackFilter}
              onOpenKp={openKpStudio}
              onOpenTs={openTroubleshooting}
            />
          )}
          {triageSubTab === 'nz' && <NzFieldHub />}
        </div>
      )}

      {/* VIEW 5: CLEAN SPLIT-SCREEN READING ROOM (DEFAULTS TO 28 CORE 85-PT KPs, OPTIONAL 114 ARCHIVE) */}
      {view === 'studio' && (
        <div className="studio-grid">
          <aside className={`studio-rail ${mobileNavOpen ? 'open' : ''}`} aria-label="精读目录">
            <div style={{ padding: '10px 10px 6px', borderBottom: '1px solid var(--rule)' }}>
              <button
                type="button"
                className={`bp-btn ${!showFullArchive ? 'primary' : ''}`}
                style={{ width: '100%', justifyContent: 'center', fontSize: 12 }}
                onClick={() => setShowFullArchive((v) => !v)}
              >
                {showFullArchive
                  ? `切换回 85 分精华 (${CORE_85_KP_IDS.size} 篇)`
                  : `展开全部扩展字典 (${KP_LIST.length} 篇)`}
              </button>
            </div>

            {!showFullArchive
              ? CORE_85_STAGES.map((st) => (
                  <div key={st.stage} className="rail-domain">
                    <div className="rail-domain-hdr" style={{ cursor: 'default' }}>
                      <span className="rail-domain-title">{st.tag}</span>
                      <span className="mono rail-count">
                        {st.kpIds.filter((id) => readKps.has(id)).length}/{st.kpIds.length}
                      </span>
                    </div>
                    <div className="rail-items">
                      {st.kpIds.map((kid) => {
                        const kp = KP_BY_ID[kid];
                        if (!kp) return null;
                        const isSel = kp.id === currentKp.id;
                        const isDone = readKps.has(kp.id);
                        return (
                          <button
                            key={kp.id}
                            type="button"
                            className={`rail-item ${isSel ? 'active' : ''}`}
                            onClick={() => openKpStudio(kp.id)}
                          >
                            <span className="rail-item-txt">{kp.title}</span>
                            <span className="mono rail-badges">
                              {isDone && <Check size={12} style={{ color: 'var(--emerald)' }} />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              : DOMAINS.map((dom) => {
                  const allInDom = KPS_BY_DOMAIN[dom.id] ?? [];
                  const kps = filterKpsByTrack(allInDom, trackFilter);
                  if (kps.length === 0) return null;
                  const isOpen = expandedDomains[dom.id] ?? false;
                  const doneInDom = kps.filter((k) => readKps.has(k.id)).length;
                  return (
                    <div key={dom.id} className="rail-domain">
                      <button
                        type="button"
                        className="rail-domain-hdr"
                        onClick={() =>
                          setExpandedDomains((prev) => ({ ...prev, [dom.id]: !isOpen }))
                        }
                      >
                        <span className="rail-domain-title">
                          {isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                          {dom.title}
                        </span>
                        <span className="mono rail-count">
                          {doneInDom}/{kps.length}
                        </span>
                      </button>
                      {isOpen && (
                        <div className="rail-items">
                          {kps.map((kp) => {
                            const isSel = kp.id === currentKp.id;
                            const isDone = readKps.has(kp.id);
                            return (
                              <button
                                key={kp.id}
                                type="button"
                                className={`rail-item ${isSel ? 'active' : ''}`}
                                onClick={() => openKpStudio(kp.id)}
                              >
                                <span className="rail-item-txt">{kp.title}</span>
                                <span className="mono rail-badges">
                                  {CORE_85_KP_IDS.has(kp.id) && <span className="badge-s">85</span>}
                                  {isDone && <Check size={12} style={{ color: 'var(--emerald)' }} />}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
          </aside>

          <main className="studio-reader">
            <div className="article-meta-bar">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span className="mono article-id">{currentKp.id}</span>
                <span className="article-domain-chip">{currentKp.domainTitle}</span>
                {CORE_85_KP_IDS.has(currentKp.id) && <span className="badge-s">85分必会</span>}
                {currentKp.safety === 'high' && <span className="badge-high">高危带电/高压</span>}
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="bp-btn"
                  onClick={handleCopyAiContext}
                  title="复制当前工况上下文喂给外部强多模态 AI 深度追问"
                >
                  {aiCopied ? <Check size={13} /> : <Sparkles size={13} />}
                  {aiCopied ? '已复制追问包' : '复制 AI 追问包'}
                </button>
                <button
                  type="button"
                  className={`bp-btn ${readKps.has(currentKp.id) ? 'primary' : ''}`}
                  onClick={() => toggleReadDone(currentKp.id)}
                >
                  <CheckCircle2 size={13} />
                  {readKps.has(currentKp.id) ? '已掌握' : '标为已掌握'}
                </button>
              </div>
            </div>

            <h2 className="article-h1">{currentKp.title}</h2>
            <p className="article-lead">{currentKp.summary}</p>

            {currentKp.bilingualTerms.length > 0 && (
              <div className="bilingual-strip">
                <div className="bilingual-strip-hdr">
                  <span className="mono">NZ / 工地核心双语术语</span>
                  <button
                    type="button"
                    className="inline-ref"
                    onClick={() => setHideCnTerms((v) => !v)}
                  >
                    {hideCnTerms ? '显示中文释义' : '遮住中文自测英文'}
                  </button>
                </div>
                <div className="term-chip-row">
                  {currentKp.bilingualTerms.map((term) => {
                    const parts = term.split(/\s+(?=[\u4e00-\u9fff])/);
                    const enPart = parts[0] || term;
                    const zhPart = parts.slice(1).join(' ');
                    return (
                      <span key={term} className="term-chip mono">
                        <strong>{enPart}</strong>
                        {zhPart && !hideCnTerms ? ` · ${zhPart}` : ''}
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
                  <button
                    key={tsId}
                    type="button"
                    className="inline-ref ts-ref"
                    onClick={() => openTroubleshooting(tsId)}
                  >
                    实战排故树：{TS_BY_ID[tsId]?.title || tsId}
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

            <div className="article-pager">
              {prevKp ? (
                <button type="button" className="bp-btn" onClick={() => openKpStudio(prevKp.id)}>
                  <ChevronLeft size={14} /> {prevKp.title}
                </button>
              ) : (
                <span />
              )}
              {nextKp && (
                <button type="button" className="bp-btn primary" onClick={() => openKpStudio(nextKp.id)}>
                  下一篇：{nextKp.title} <ChevronRight size={14} />
                </button>
              )}
            </div>
          </main>

          <aside className="studio-bench-dock" aria-label="右侧联动实训实验坞">
            <div className="dock-switcher">
              <span className="mono dock-lbl">
                <Wrench size={12} /> 同屏联动实训台
              </span>
              <div className="dock-btn-group">
                {(
                  [
                    ['half-split', '心法/摸管'],
                    ['thermo', '双表压焓'],
                    ['electrical', '万用表'],
                    ['anatomy', '物理拆解'],
                  ] as [BenchMode, string][]
                ).map(([m, lbl]) => (
                  <button
                    key={m}
                    type="button"
                    className={`dock-tab ${activeBench === m ? 'active' : ''}`}
                    onClick={() => setBenchOverride(m)}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="dock-body">
              {activeBench === 'thermo' && <ThermoCycleBench compact onOpenKp={openKpStudio} />}
              {activeBench === 'half-split' && <MasterTriageBench compact onOpenKp={openKpStudio} />}
              {activeBench === 'anatomy' && <ObjectAnatomyDeck compact onOpenKp={openKpStudio} />}
              {activeBench === 'electrical' && <CircuitMultimeterLab onOpenKp={openKpStudio} />}
            </div>
          </aside>
        </div>
      )}

      <BlueprintSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectHit={handleSearchHit}
      />
    </div>
  );
};
export default App;
