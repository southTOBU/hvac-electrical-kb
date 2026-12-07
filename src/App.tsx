import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Brain,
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
  Network,
  Search,
  Sparkles,
  Sun,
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
import { AppView, BenchMode, SearchHit, TrackFilter } from './types';
import { MarkdownSheet } from './components/MarkdownSheet';
import { ThermoCycleBench } from './components/ThermoCycleBench';
import { MasterTriageBench } from './components/MasterTriageBench';
import { ObjectAnatomyDeck } from './components/ObjectAnatomyDeck';
import { CircuitMultimeterLab } from './components/CircuitMultimeterLab';
import { TroubleshootingSim } from './components/TroubleshootingSim';
import { SpokenDrillDeck } from './components/SpokenDrillDeck';
import { NzFieldHub } from './components/NzFieldHub';
import { BlueprintGraph } from './components/BlueprintGraph';
import { BlueprintSearchModal } from './components/BlueprintSearchModal';
import { RealPlantTour } from './components/RealPlantTour';
import { SPOKEN_DRILLS } from './data/spokenDrills';

export const App: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadSavedTheme());
  const [trackFilter, setTrackFilter] = useState<TrackFilter>(() => loadTrackFilter());
  const [view, setView] = useState<AppView>('studio');
  const [selectedKpId, setSelectedKpId] = useState<string>('mind.five-senses-30s');
  const [activeTsId, setActiveTsId] = useState<string>('ts.txv-vs-charge');
  const [triageSubTab, setTriageSubTab] = useState<'sim' | 'drills' | 'nz'>('sim');
  const [benchOverride, setBenchOverride] = useState<BenchMode | null>(null);
  const [readKps, setReadKps] = useState<Set<string>>(() => loadReadKps());
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);
  const [aiCopied, setAiCopied] = useState<boolean>(false);
  const [hideCnTerms, setHideCnTerms] = useState<boolean>(false);
  const [expandedDomains, setExpandedDomains] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(DOMAINS.map((d, idx) => [d.id, idx < 5]))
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

  const filteredKps = useMemo(() => filterKpsByTrack(KP_LIST, trackFilter), [trackFilter]);
  const currentKp = KP_BY_ID[selectedKpId] ?? filteredKps[0] ?? KP_LIST[0];
  const autoBench = getBenchForDomain(currentKp.domain);
  const activeBench = benchOverride ?? autoBench;

  const openKpStudio = (kpId: string) => {
    const kp = KP_BY_ID[kpId];
    if (!kp) return;
    setSelectedKpId(kpId);
    setBenchOverride(null);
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
      setView('master-os');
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
      {/* Top Industrial Instrument Header */}
      <header className="bp-titleblock">
        <div className="tb-brand-zone">
          <button
            type="button"
            className="bp-btn mobile-only"
            onClick={() => setMobileNavOpen((v) => !v)}
            aria-label="切换目录"
          >
            <Menu size={16} />
          </button>
          <div className="tb-heading">
            <h1 className="tb-h1">FIELD MASTER WORKBENCH v3</h1>
            <span className="tb-sub">
              {DOMAINS.length} 实战域 · {KP_LIST.length} 高熵卡 · {TS_TREES.length} 盲测排故树 · 零考证废话
            </span>
          </div>
        </div>

        {/* Track Filter Switcher */}
        <div className="tb-track-zone" role="group" aria-label="双轨学习模式">
          {(
            [
              ['all', `全栈实战 (${KP_LIST.length})`],
              ['cn-2027', '2027 春招核心'],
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
          <span className="mono progress-pill" title="已掌握实战卡进度">
            <CheckCircle2 size={13} /> {readKps.size}/{KP_LIST.length}
          </span>
          <button
            type="button"
            className="bp-btn"
            onClick={() => setSearchOpen(true)}
            aria-label="打开全局检索"
          >
            <Search size={14} />
            <span className="hide-sm">搜索 / 故障码</span>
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

      {/* Primary Workbench Mode Strip */}
      <nav className="bp-navstrip" aria-label="主实训模式">
        {(
          [
            ['studio', '同屏精读实验台', <BookOpen size={14} />],
            ['real-plant', '实景交互体验舱 (游戏引导)', <Camera size={14} />],
            ['master-os', '老师傅心法舱 (二分法/报警)', <Brain size={14} />],
            ['thermo-lab', '热力压焓与双表台', <Gauge size={14} />],
            ['hardware-lab', '物件解剖与电控舱', <Layers size={14} />],
            ['triage-drills', '盲测排故 · 15秒口述 · NZ台账', <GitBranch size={14} />],
            ['atlas', '交互依赖图谱', <Network size={14} />],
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

      {/* VIEW 1: SPLIT-SCREEN STUDIO (Left Rail + Center High-Entropy Monograph + Right Sticky Interactive Bench) */}
      {view === 'studio' && (
        <div className="studio-grid">
          <aside className={`studio-rail ${mobileNavOpen ? 'open' : ''}`} aria-label="领域目录">
            {DOMAINS.map((dom) => {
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
                              {kp.priority === 'S' && <span className="badge-s">S</span>}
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

          {/* Center Article Sheet */}
          <main className="studio-reader">
            <div className="article-meta-bar">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span className="mono article-id">{currentKp.id}</span>
                <span className="article-domain-chip">{currentKp.domainTitle}</span>
                {currentKp.priority === 'S' && <span className="badge-s">S 级必杀</span>}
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
                  {aiCopied ? '已复制强 AI 上下文' : '复制 AI 追问包'}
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

            {/* Bilingual Field Term Recall Strip */}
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

            {/* Linked Prereqs & Troubleshooting Trees */}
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

          {/* Right Sticky Context-Aware Interactive Workbench Dock */}
          <aside className="studio-bench-dock" aria-label="右侧联动实训实验坞">
            <div className="dock-switcher">
              <span className="mono dock-lbl">
                <Wrench size={12} /> 同屏联动实训台
              </span>
              <div className="dock-btn-group">
                {(
                  [
                    ['half-split', '心法/二分法'],
                    ['thermo', '双表压焓'],
                    ['electrical', '万用表'],
                    ['anatomy', '实物拆解'],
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

      {/* VIEW 1B: REAL CHILLER PLANT FORENSIC TOUR (11 USER PHOTOS) */}
      {view === 'real-plant' && (
        <div className="full-view-pad">
          <RealPlantTour onOpenKp={openKpStudio} />
        </div>
      )}

      {/* VIEW 2: FULL MASTER OS */}
      {view === 'master-os' && (
        <div className="full-view-pad">
          <MasterTriageBench onOpenKp={openKpStudio} />
        </div>
      )}

      {/* VIEW 3: FULL THERMO & GAUGES LAB */}
      {view === 'thermo-lab' && (
        <div className="full-view-pad">
          <ThermoCycleBench onOpenKp={openKpStudio} />
        </div>
      )}

      {/* VIEW 4: FULL HARDWARE & CIRCUIT ANATOMY LAB */}
      {view === 'hardware-lab' && (
        <div className="full-view-pad">
          <ObjectAnatomyDeck onOpenKp={openKpStudio} />
        </div>
      )}

      {/* VIEW 5: TRIAGE SIMULATOR (17 TREES) + 36 SPOKEN DRILLS + NZ FIELD HUB */}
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

      {/* VIEW 6: REACT FLOW DEPENDENCY ATLAS */}
      {view === 'atlas' && (
        <BlueprintGraph
          selectedKpId={currentKp.id}
          readKps={readKps}
          trackFilter={trackFilter}
          onFocusKp={(id) => setSelectedKpId(id)}
          onOpenKpArticle={openKpStudio}
        />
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
