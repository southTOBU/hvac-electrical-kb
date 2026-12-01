import React, { useState, useMemo, useEffect } from 'react';
import masterMarkdown from '../../新西兰计划_智能暖通低压电工与电控大师全解讲义.md?raw';
import { parseMasterMarkdown } from './utils/markdownParser';
import { ALL_QUESTIONS, QUESTION_BY_ID } from './data/questions';
import { FsrsMap, loadFsrsState, saveFsrsState, scheduleFsrsReview } from './utils/fsrs';
import { LabId, NavTab } from './types';
import { AtlasLens, TopologyAtlas } from './components/TopologyAtlas';
import { TextbookReader } from './components/TextbookReader';
import { ElectricalLabs } from './components/ElectricalLabs';
import { QuestionBank } from './components/QuestionBank';
import { ApplianceVault } from './components/ApplianceVault';
import { NzFieldHub } from './components/NzFieldHub';
import { QuestionDrawer } from './components/QuestionDrawer';
import { CommandPalette } from './components/CommandPalette';
import {
  IconBook,
  IconCpu,
  IconGrid,
  IconSearch,
  IconShield,
  IconSunMoon,
  IconTarget,
  IconWave,
} from './components/Icons';

export const App: React.FC = () => {
  const volumes = useMemo(() => parseMasterMarkdown(masterMarkdown), []);
  const totalSections = useMemo(
    () => volumes.reduce((acc, v) => acc + v.sections.length, 0),
    [volumes]
  );

  const initParams = useMemo(() => new URLSearchParams(window.location.search), []);

  const [tab, setTab] = useState<NavTab>(
    (initParams.get('tab') as NavTab) || 'atlas'
  );
  const [atlasLens, setAtlasLens] = useState<AtlasLens>(
    (initParams.get('lens') as AtlasLens) || 'topology'
  );
  const [focusedAxiomId, setFocusedAxiomId] = useState<string | undefined>(
    initParams.get('axiom') || undefined
  );
  const [focusedApplianceId, setFocusedApplianceId] = useState<string | null>(
    initParams.get('app') || null
  );
  const [activeSectionId, setActiveSectionId] = useState<string>(
    initParams.get('sec') || '1.1'
  );
  const [activeLab, setActiveLab] = useState<LabId>(
    (initParams.get('lab') as LabId) || 'ac-phasor'
  );
  const [drawerQid, setDrawerQid] = useState<string | null>(
    initParams.get('q') || null
  );
  const [cmdkOpen, setCmdkOpen] = useState<boolean>(initParams.get('cmdk') === '1');
  const [examFocusMode, setExamFocusMode] = useState<boolean>(
    initParams.get('focus') !== '0'
  );
  const [darkTheme, setDarkTheme] = useState<boolean>(
    initParams.get('theme') === 'dark'
  );
  const [fsrsMap, setFsrsMap] = useState<FsrsMap>(() => loadFsrsState());

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkTheme ? 'dark' : 'light');
  }, [darkTheme]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdkOpen((v) => !v);
        return;
      }
      if (e.key === 'Escape' && drawerQid && !cmdkOpen) {
        setDrawerQid(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerQid, cmdkOpen]);

  const handleGrade = (qid: string, grade: 'again' | 'hard' | 'good' | 'easy') => {
    const nextCard = scheduleFsrsReview(fsrsMap[qid], qid, grade);
    const nextMap = { ...fsrsMap, [qid]: nextCard };
    setFsrsMap(nextMap);
    saveFsrsState(nextMap);
  };

  const handleJumpSection = (secCode: string) => {
    setActiveSectionId(secCode);
    setTab('reader');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpLab = (labId: LabId) => {
    setActiveLab(labId);
    setTab('labs');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpAxiom = (axiomId: string) => {
    setFocusedAxiomId(axiomId);
    setAtlasLens('axioms');
    setTab('atlas');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpAppliance = (appId: string) => {
    setFocusedApplianceId(appId);
    setTab('appliances');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStepQuestion = (delta: -1 | 1) => {
    if (!drawerQid) return;
    const idx = ALL_QUESTIONS.findIndex((q) => q.id === drawerQid);
    if (idx < 0) return;
    const nextIdx = (idx + delta + ALL_QUESTIONS.length) % ALL_QUESTIONS.length;
    setDrawerQid(ALL_QUESTIONS[nextIdx].id);
  };

  const activeQuestion = drawerQid ? QUESTION_BY_ID[drawerQid] || null : null;
  const practicedCount = Object.keys(fsrsMap).length;
  const masteredCount = Object.values(fsrsMap).filter((s) => s.stability >= 3).length;

  return (
    <div className="atlas-shell">
      {/* Precision Instrument Header — Disciplined 4-Step Learning Spine + Reference Vaults */}
      <header className="atlas-topbar">
        <div className="brand-cluster">
          <span className="brand-plate">
            <span className="brand-dot" />
            ELECTRO-HVAC
          </span>
          <span className="brand-title">商业智能暖通与低压电控体系</span>
        </div>

        <nav className="nav-strip" aria-label="主工作台学习动线">
          <button
            type="button"
            className={`nav-tab ${tab === 'atlas' ? 'is-active' : ''}`}
            onClick={() => setTab('atlas')}
            title="第一步：俯瞰五级物理拓扑、12大母体互推链与考纲拆弹全景"
          >
            <span className="nav-step-idx">01</span>
            <IconGrid size={13.5} />
            <span>拓扑与母体</span>
          </button>

          <button
            type="button"
            className={`nav-tab ${tab === 'reader' ? 'is-active' : ''}`}
            onClick={() => setTab('reader')}
            title="第二步：按五大篇章体系精读底层推演，点击任意题号随堂自测"
          >
            <span className="nav-step-idx">02</span>
            <IconBook size={13.5} />
            <span>五篇精读</span>
            <span className="nav-count">{totalSections}</span>
          </button>

          <button
            type="button"
            className={`nav-tab ${tab === 'labs' ? 'is-active' : ''}`}
            onClick={() => setTab('labs')}
            title="第三步：亲手拨动五座电控动态仿真台建立直觉"
          >
            <span className="nav-step-idx">03</span>
            <IconWave size={13.5} />
            <span>电控实验</span>
            <span className="nav-count">5</span>
          </button>

          <button
            type="button"
            className={`nav-tab ${tab === 'qbank' ? 'is-active' : ''}`}
            onClick={() => setTab('qbank')}
            title="第四步：按五大知识域与12母体分类刷题，FSRS科学抗遗忘"
          >
            <span className="nav-step-idx">04</span>
            <IconTarget size={13.5} />
            <span>分类题舱</span>
            <span className="nav-count">{ALL_QUESTIONS.length}</span>
          </button>

          <span className="topbar-spine-sep" aria-hidden="true" />

          <button
            type="button"
            className={`nav-tab ${tab === 'appliances' ? 'is-active' : ''}`}
            onClick={() => setTab('appliances')}
            title="扩展库：商用暖通电控与主板元器件实物排故图鉴"
          >
            <IconCpu size={13.5} />
            <span>器件图鉴</span>
          </button>

          <button
            type="button"
            className={`nav-tab ${tab === 'nz-hub' ? 'is-active' : ''}`}
            onClick={() => setTab('nz-hub')}
            title="扩展库：中新国标对照与新西兰 EWRB EST 排故台账生成器"
          >
            <IconShield size={13.5} />
            <span>新西兰台账</span>
          </button>
        </nav>

        <div className="topbar-tools">
          <button
            type="button"
            className="tool-btn"
            style={{
              borderColor: practicedCount > 0 ? 'var(--signal-safe)' : undefined,
              color: practicedCount > 0 ? 'var(--signal-safe)' : undefined,
            }}
            onClick={() => setTab('qbank')}
            title="你的本机刷题记录已实时自动保存（点击前往题舱查看）"
          >
            <span className="mono-num">
              已练 {practicedCount} · 稳固 {masteredCount}
            </span>
          </button>
          <button
            type="button"
            className="tool-btn"
            style={
              examFocusMode
                ? {
                    borderColor: 'var(--accent-copper)',
                    background: 'var(--accent-copper-soft)',
                    color: 'var(--accent-copper)',
                    fontWeight: 600,
                  }
                : undefined
            }
            onClick={() => setExamFocusMode((v) => !v)}
            title="切换「考证净背防干扰模式（默认折叠跨国延伸）」与「全景工程模式」"
          >
            <span>{examFocusMode ? '● 考证净背' : '○ 全景工程'}</span>
          </button>
          <button
            type="button"
            className="tool-btn spotlight-trigger"
            onClick={() => setCmdkOpen(true)}
            title="打开全局精密检索台 (Ctrl+K)"
          >
            <IconSearch size={13.5} />
            <span>秒搜</span>
            <span className="kbd-cap">Ctrl K</span>
          </button>
          <button
            type="button"
            className="tool-btn"
            onClick={() => setDarkTheme((d) => !d)}
            title="切换图纸白昼 / 示波器暗夜模式"
          >
            <IconSunMoon dark={darkTheme} size={14} />
            <span>{darkTheme ? '白昼' : '暗夜'}</span>
          </button>
        </div>
      </header>

      {/* Main Active View */}
      <div className="workspace-body">
        {tab === 'atlas' && (
          <TopologyAtlas
            fsrsMap={fsrsMap}
            lens={atlasLens}
            onChangeLens={setAtlasLens}
            focusedAxiomId={focusedAxiomId}
            onJumpSection={handleJumpSection}
            onJumpLab={handleJumpLab}
            onOpenQuestion={setDrawerQid}
            onGoQBank={() => setTab('qbank')}
          />
        )}

        {tab === 'reader' && (
          <TextbookReader
            volumes={volumes}
            activeSectionId={activeSectionId}
            fsrsMap={fsrsMap}
            onSelectSection={setActiveSectionId}
            onOpenQuestion={setDrawerQid}
            onJumpLab={handleJumpLab}
            onJumpAxiom={handleJumpAxiom}
            onJumpAppliance={handleJumpAppliance}
          />
        )}

        {tab === 'labs' && (
          <ElectricalLabs initialLab={activeLab} onOpenQuestion={setDrawerQid} />
        )}

        {tab === 'qbank' && (
          <QuestionBank
            fsrsMap={fsrsMap}
            examFocusMode={examFocusMode}
            onUpdateFsrsMap={setFsrsMap}
            onGradeQuestion={handleGrade}
            onOpenQuestion={setDrawerQid}
            onJumpSection={handleJumpSection}
          />
        )}

        {tab === 'appliances' && (
          <ApplianceVault
            focusedApplianceId={focusedApplianceId}
            onOpenQuestion={setDrawerQid}
            onJumpSection={handleJumpSection}
            onJumpLab={handleJumpLab}
          />
        )}

        {tab === 'nz-hub' && <NzFieldHub />}
      </div>

      {/* Contextual Slide-Over Question Inspector */}
      <QuestionDrawer
        question={activeQuestion}
        fsrsState={drawerQid ? fsrsMap[drawerQid] : undefined}
        examFocusMode={examFocusMode}
        onClose={() => setDrawerQid(null)}
        onSelectQuestion={setDrawerQid}
        onStepQuestion={handleStepQuestion}
        onGrade={handleGrade}
        onJumpSection={handleJumpSection}
        onJumpAxiom={handleJumpAxiom}
      />

      {/* Global Spotlight Command Palette */}
      <CommandPalette
        open={cmdkOpen}
        volumes={volumes}
        onClose={() => setCmdkOpen(false)}
        onJumpSection={handleJumpSection}
        onOpenQuestion={setDrawerQid}
        onJumpAxiom={handleJumpAxiom}
        onJumpAppliance={handleJumpAppliance}
        onJumpLab={handleJumpLab}
      />
    </div>
  );
};
