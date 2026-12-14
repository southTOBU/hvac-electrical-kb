import type React from 'react';
import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Check, Circle, FolderOpen } from 'lucide-react';
import { CORE_85_KP_IDS, CORE_85_STAGES, type CoreStage } from '../data/core85Curriculum';
import { CURRICULUM_EN } from '../data/enUiPacks';
import { articles, caseEditions, KP_BY_ID } from '../data/contentStore';
import { ALL_FIELD_CASES } from '../data/caseStudies';
import { useLanguage } from '../language';
import type { AppView } from '../types';
import type { ViewTarget } from '../App';
import { EASE_OUT_EXPO, InstrumentTooltip, LiveNum, SlidingSegmented } from './MotionPrimitives';
import { playDetent } from '../utils/tactileAudio';

interface RoadmapHomeProps {
  readKps: Set<string>;
  solvedCases: Set<string>;
  onNavigateView: (target: AppView | ViewTarget) => void;
  onOpenKp: (kpId: string) => void;
  onOpenCase: (caseId: string) => void;
}

const STAGE_TARGET: Record<number, ViewTarget> = {
  2: { view: 'thermo-lab', thermo: 'gauges' },
  4: { view: 'thermo-lab', thermo: 'triage' },
  5: { view: 'triage-drills', triage: 'drills' },
};

const casesForStage = (st: CoreStage) =>
  ALL_FIELD_CASES.filter((c) => c.linkedKps.some((k) => st.kpIds.includes(k)));

const shortTag = (tag: string) => tag.replace(/^阶段 \d+ · /, '').replace(/^Stage \d+ · /, '');

export const RoadmapHome: React.FC<RoadmapHomeProps> = ({
  readKps,
  solvedCases,
  onNavigateView,
  onOpenKp,
  onOpenCase,
}) => {
  const { zh, pick } = useLanguage();
  const [filterMode, setFilterMode] = useState<'all' | 'todo'>('all');
  const reduced = useReducedMotion();

  const stageText = (st: CoreStage) => {
    const e = CURRICULUM_EN[st.stage];
    return zh || !e ? st : { ...st, ...e };
  };
  const kpTitle = (id: string) => (zh ? KP_BY_ID[id]?.title : articles[id]?.english?.title ?? KP_BY_ID[id]?.title) ?? id;
  const kpSummary = (id: string) => (zh ? KP_BY_ID[id]?.summary : articles[id]?.english?.summary ?? KP_BY_ID[id]?.summary) ?? '';

  const coreDone = [...CORE_85_KP_IDS].filter((id) => readKps.has(id)).length;
  const solved = ALL_FIELD_CASES.filter((c) => solvedCases.has(c.id)).length;
  const currentStage = CORE_85_STAGES.find((st) => st.kpIds.some((id) => !readKps.has(id))) ?? null;
  const nextKpId = currentStage?.kpIds.find((id) => !readKps.has(id)) ?? null;
  const nextKp = nextKpId ? KP_BY_ID[nextKpId] : null;
  const nextCase =
    (currentStage && casesForStage(currentStage).find((c) => !solvedCases.has(c.id))) ??
    ALL_FIELD_CASES.find((c) => !solvedCases.has(c.id)) ??
    null;

  const scrollToStage = (n: number) => {
    playDetent();
    document.getElementById(`stage-${n}`)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <div className="route">
      <header className="route-head">
        <div className="desk-title"><h1 className="display">{pick('Commercial HVAC/R Study Plan', '商用暖通与制冷')}</h1>
          <button type="button" className="btn" onClick={() => onNavigateView('field')}>{pick('Field bay', '现场作业舱')} <ArrowRight size={16} /></button>
          <button type="button" className="btn" onClick={() => onNavigateView('exam')}>{pick('Drills & exams', '实战考场')} <ArrowRight size={16} /></button>
          <button type="button" className="btn" onClick={() => onNavigateView('library')}>{pick('Library', '知识书架')} <ArrowRight size={16} /></button>
        </div>
        <p className="lead">
          {pick(
            <>Study plan · Read <span className="num"><LiveNum value={coreDone} /></span> / {CORE_85_KP_IDS.size} topics, solved <span className="num"><LiveNum value={solved} /></span> / {ALL_FIELD_CASES.length} cases.</>,
            <>学习路径 · 已读 <span className="num"><LiveNum value={coreDone} /></span> / {CORE_85_KP_IDS.size} 篇，完成 <span className="num"><LiveNum value={solved} /></span> / {ALL_FIELD_CASES.length} 宗案例。</>
          )}
        </p>
      </header>

      <ol className="route-line" aria-label={pick('5-stage roadmap', '5 站路线')}>
        {CORE_85_STAGES.map((stRaw) => {
          const st = stageText(stRaw);
          const done = stRaw.kpIds.filter((id) => readKps.has(id)).length;
          const isDone = done === stRaw.kpIds.length;
          const isCurrent = currentStage?.stage === stRaw.stage;
          return (
            <li
              key={stRaw.stage}
              className={`station ${isDone ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''}`}
              style={{ ['--fill' as string]: `${(done / stRaw.kpIds.length) * 100}%` }}
            >
              <button type="button" className="station-btn" onClick={() => scrollToStage(stRaw.stage)}>
                <span className="station-node num" aria-hidden="true">
                  {isDone ? <Check size={15} strokeWidth={2.5} /> : stRaw.stage}
                </span>
                <span className="station-name">{shortTag(st.tag)}</span>
                <span className="station-count num">
                  <LiveNum value={done} />/{stRaw.kpIds.length}
                  {isCurrent && <em>{pick('Current', '当前')}</em>}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <motion.section
        className="next-up"
        aria-label={pick('Next up', '下一步')}
        initial={reduced ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
      >
        {nextKp && currentStage ? (
          <>
            <div className="next-up-main">
              <h2 className="next-up-title">
                <span className="next-up-mark">{pick('Next up', '下一步')}</span>
                {kpTitle(nextKp.id)}
              </h2>
              <p className="next-up-sub">
                {pick(`Stage ${currentStage.stage} · ${shortTag(stageText(currentStage).tag)}. ${kpSummary(nextKp.id)}`,
                  `第 ${currentStage.stage} 站 · ${shortTag(currentStage.tag)}。${nextKp.summary}`)}
              </p>
            </div>
            <div className="next-up-actions">
              <button type="button" className="btn btn-primary btn-lg" onClick={() => onOpenKp(nextKp.id)}>
                {pick('Read this topic', '读这张卡')} <ArrowRight size={16} />
              </button>
              {nextCase && (
                <button type="button" className="text-btn" onClick={() => onOpenCase(nextCase.id)}>
                  <FolderOpen size={14} /> {pick(`Try case ${nextCase.caseNo}`, `试读工单 ${nextCase.caseNo}`)}
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="next-up-main">
            <h2 className="next-up-title">{pick('All 5 stages read: clear the remaining case files and hit 15-second fluency on spoken drills', '全部 5 站已通关：把剩下的案例卷宗逐宗破掉，口述闪卡刷到 15 秒脱口')}</h2>
            <button type="button" className="btn btn-primary btn-lg" onClick={() => onNavigateView('casebook')}>
              {pick('Open Casebook', '打开案例卷宗')} <ArrowRight size={16} />
            </button>
          </div>
        )}
      </motion.section>

      <div className="route-filter-bar">
        <span style={{ fontSize: 13, color: 'var(--ink-3)', fontWeight: 600 }}>
          {pick('5-Stage Core Checklist (click to jump straight into a topic)', '5 站核心清单（点击直达精读卡）')}
        </span>
        <SlidingSegmented
          layoutGroupId="roadmap-filter-seg"
          className="seg-sm"
          role="group"
          ariaLabel={pick('Filter study checklist', '筛选路线清单')}
          value={filterMode}
          options={[
            { value: 'all', label: pick('All topics', '全部卡片'), badge: `${CORE_85_KP_IDS.size}` },
            { value: 'todo', label: pick('Unread only', '只看未掌握'), badge: `${CORE_85_KP_IDS.size - coreDone}` },
          ]}
          onChange={setFilterMode}
        />
      </div>

      <div className="stages">
        {CORE_85_STAGES.map((stRaw) => {
          const st = stageText(stRaw);
          const done = stRaw.kpIds.filter((id) => readKps.has(id)).length;
          const visibleKpIds = filterMode === 'todo' ? stRaw.kpIds.filter((id) => !readKps.has(id)) : stRaw.kpIds;
          const related = casesForStage(stRaw);
          const target = STAGE_TARGET[stRaw.stage] ?? { view: stRaw.launchView };
          return (
            <section key={stRaw.stage} id={`stage-${stRaw.stage}`} className="stage" aria-labelledby={`stage-${stRaw.stage}-t`}>
              <div className="stage-side">
                <div className="stage-num num" aria-hidden="true">
                  {stRaw.stage}
                </div>
                <div className="stage-tag">
                  {shortTag(st.tag)}
                  <span className="num">
                    <LiveNum value={done} />/{stRaw.kpIds.length} {pick('topics', '卡')}
                  </span>
                </div>
              </div>
              <div className="stage-main">
                <h3 className="stage-title" id={`stage-${stRaw.stage}-t`}>
                  {st.title}
                </h3>
                <p className="stage-why">{st.why85}</p>
                <p className="stage-gate">
                  <span>{pick('Pass bar', '过关标准')}</span>
                  {st.targetScore}
                </p>

                {visibleKpIds.length === 0 ? (
                  <p style={{ fontSize: 13.5, color: 'var(--emerald)', fontWeight: 600, margin: '8px 0 18px' }}>
                    {pick('All core topics in this stage are marked read—head straight to the Casebook to test yourself cold.', '这一站的全部核心卡均已掌握，可直接切换下方案例卷宗进行盲判检验。')}
                  </p>
                ) : (
                  <ul className="kp-checklist">
                    {visibleKpIds.map((kid) => {
                      const kp = KP_BY_ID[kid];
                      if (!kp) return null;
                      const isRead = readKps.has(kid);
                      return (
                        <li key={kid}>
                          <button type="button" className={`kp-check ${isRead ? 'is-done' : ''}`} onClick={() => onOpenKp(kid)}>
                            {isRead ? <Check size={15} className="kp-check-ico" /> : <Circle size={15} className="kp-check-ico" />}
                            <span>{kpTitle(kid)}<small className="desk-meta">L{kp.level} · {kp.prereqs.length ? pick(`${kp.prereqs.length} prereqs`, `前置 ${kp.prereqs.length} 项`) : pick('No prereqs', '可直接读')}{kp.safety === 'high' ? pick(' · High hazard', ' · 高风险') : ''}</small></span>
                            <ArrowRight size={14} className="kp-check-go" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}

                <div className="stage-foot">
                  <button type="button" className="btn" onClick={() => onNavigateView(target)}>
                    {st.launchLabel} <ArrowRight size={14} />
                  </button>
                  {related.length > 0 && (
                    <div className="stage-cases">
                      <span className="stage-cases-lbl">{pick('Cases for this stage', '练这一站的案例')}</span>
                      {related.slice(0, 5).map((c) => {
                        const ce = zh ? c : caseEditions[c.id]?.english ?? c;
                        return (
                          <InstrumentTooltip
                            key={c.id}
                            content={
                              <div>
                                <strong>{c.caseNo} · {ce.title}</strong>
                                <div style={{ opacity: 0.78, marginTop: 2 }}>{ce.equipment} · {ce.familyLabel}</div>
                              </div>
                            }
                          >
                            <button
                              type="button"
                              className={`case-chip ${solvedCases.has(c.id) ? 'is-done' : ''}`}
                              onClick={() => onOpenCase(c.id)}
                            >
                              <span className="num">{c.caseNo.replace('CASE-', '')}</span>
                              <span className={`region region-${c.region.toLowerCase()}`}>{c.region}</span>
                            </button>
                          </InstrumentTooltip>
                        );
                      })}
                      {related.length > 5 && <span className="stage-cases-more num">+{related.length - 5}</span>}
                    </div>
                  )}
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <footer className="route-foot">
        {pick(
          <>Cases and site photos sync to your local Obsidian vault at <code>H:\Project\HVAC-Field-Vault</code>. When you log real measurements on site, write them up in job-sheet format inside the NZ field portfolio folder.</>,
          <>案例与现场照片同步在 Obsidian 仓库 <code>H:\Project\HVAC-Field-Vault</code>。在工地测到新数据，就按卷宗格式写进 <code>03_NZ作品集与现场日志</code>，那里就是你的面试作品集。</>
        )}
      </footer>
    </div>
  );
};
