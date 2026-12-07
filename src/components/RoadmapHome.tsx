import React from 'react';
import { ArrowRight, Check, Circle, FolderOpen } from 'lucide-react';
import { CORE_85_KP_IDS, CORE_85_STAGES, CoreStage } from '../data/core85Curriculum';
import { KP_BY_ID } from '../data/contentStore';
import { ALL_FIELD_CASES } from '../data/caseStudies';
import { AppView } from '../types';
import type { ViewTarget } from '../App';

interface RoadmapHomeProps {
  readKps: Set<string>;
  solvedCases: Set<string>;
  onNavigateView: (target: AppView | ViewTarget) => void;
  onOpenKp: (kpId: string) => void;
  onOpenCase: (caseId: string) => void;
}

const STAGE_TARGET: Record<number, ViewTarget> = {
  3: { view: 'thermo-lab', thermo: 'gauges' },
  4: { view: 'thermo-lab', thermo: 'triage' },
  5: { view: 'triage-drills', triage: 'drills' },
};

const casesForStage = (st: CoreStage) =>
  ALL_FIELD_CASES.filter((c) => c.linkedKps.some((k) => st.kpIds.includes(k)));

const shortTag = (tag: string) => tag.replace(/^阶段 \d+ · /, '');

export const RoadmapHome: React.FC<RoadmapHomeProps> = ({
  readKps,
  solvedCases,
  onNavigateView,
  onOpenKp,
  onOpenCase,
}) => {
  const coreDone = [...CORE_85_KP_IDS].filter((id) => readKps.has(id)).length;
  const solved = ALL_FIELD_CASES.filter((c) => solvedCases.has(c.id)).length;
  const currentStage = CORE_85_STAGES.find((st) => st.kpIds.some((id) => !readKps.has(id))) ?? null;
  const nextKpId = currentStage?.kpIds.find((id) => !readKps.has(id)) ?? null;
  const nextKp = nextKpId ? KP_BY_ID[nextKpId] : null;
  const nextCase =
    (currentStage && casesForStage(currentStage).find((c) => !solvedCases.has(c.id))) ??
    ALL_FIELD_CASES.find((c) => !solvedCases.has(c.id)) ??
    null;

  const scrollToStage = (n: number) =>
    document.getElementById(`stage-${n}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="route">
      <header className="route-head">
        <h1 className="display">通关路线</h1>
        <p className="lead">
          在新西兰拿 NZ$32/h、独立干商业暖通 / 制冷的 85 分主线：先保命，再吃透机房，再练热力直觉与硬工艺，最后开口讲清楚。
          已掌握 <span className="num">{coreDone}</span> / {CORE_85_KP_IDS.size} 张核心卡，攻克{' '}
          <span className="num">{solved}</span> / {ALL_FIELD_CASES.length} 宗案例。
        </p>
      </header>

      <ol className="route-line" aria-label="5 站路线">
        {CORE_85_STAGES.map((st) => {
          const done = st.kpIds.filter((id) => readKps.has(id)).length;
          const isDone = done === st.kpIds.length;
          const isCurrent = currentStage?.stage === st.stage;
          return (
            <li
              key={st.stage}
              className={`station ${isDone ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''}`}
              style={{ ['--fill' as string]: `${(done / st.kpIds.length) * 100}%` }}
            >
              <button type="button" className="station-btn" onClick={() => scrollToStage(st.stage)}>
                <span className="station-node num" aria-hidden="true">
                  {isDone ? <Check size={15} strokeWidth={2.5} /> : st.stage}
                </span>
                <span className="station-name">{shortTag(st.tag)}</span>
                <span className="station-count num">
                  {done}/{st.kpIds.length}
                  {isCurrent && <em>当前</em>}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <section className="next-up" aria-label="下一步">
        {nextKp && currentStage ? (
          <>
            <div className="next-up-main">
              <h2 className="next-up-title">
                <span className="next-up-mark">下一步</span>
                {nextKp.title}
              </h2>
              <p className="next-up-sub">
                第 {currentStage.stage} 站 · {shortTag(currentStage.tag)}。{nextKp.summary}
              </p>
            </div>
            <div className="next-up-actions">
              <button type="button" className="btn btn-primary btn-lg" onClick={() => onOpenKp(nextKp.id)}>
                读这张卡 <ArrowRight size={16} />
              </button>
              {nextCase && (
                <button type="button" className="text-btn" onClick={() => onOpenCase(nextCase.id)}>
                  <FolderOpen size={14} /> 或先破一宗 {nextCase.caseNo}
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="next-up-main">
            <h2 className="next-up-title">全部 5 站已通关：把剩下的案例卷宗逐宗破掉，口述闪卡刷到 15 秒脱口</h2>
            <button type="button" className="btn btn-primary btn-lg" onClick={() => onNavigateView('casebook')}>
              打开案例卷宗 <ArrowRight size={16} />
            </button>
          </div>
        )}
      </section>

      <div className="stages">
        {CORE_85_STAGES.map((st) => {
          const done = st.kpIds.filter((id) => readKps.has(id)).length;
          const related = casesForStage(st);
          const target = STAGE_TARGET[st.stage] ?? { view: st.launchView };
          return (
            <section key={st.stage} id={`stage-${st.stage}`} className="stage" aria-labelledby={`stage-${st.stage}-t`}>
              <div className="stage-side">
                <div className="stage-num num" aria-hidden="true">
                  {st.stage}
                </div>
                <div className="stage-tag">
                  {shortTag(st.tag)}
                  <span className="num">
                    {done}/{st.kpIds.length} 卡
                  </span>
                </div>
              </div>
              <div className="stage-main">
                <h3 className="stage-title" id={`stage-${st.stage}-t`}>
                  {st.title}
                </h3>
                <p className="stage-why">{st.why85}</p>
                <p className="stage-gate">
                  <span>过关标准</span>
                  {st.targetScore}
                </p>

                <ul className="kp-checklist">
                  {st.kpIds.map((kid) => {
                    const kp = KP_BY_ID[kid];
                    if (!kp) return null;
                    const isRead = readKps.has(kid);
                    return (
                      <li key={kid}>
                        <button type="button" className={`kp-check ${isRead ? 'is-done' : ''}`} onClick={() => onOpenKp(kid)}>
                          {isRead ? <Check size={15} className="kp-check-ico" /> : <Circle size={15} className="kp-check-ico" />}
                          <span>{kp.title}</span>
                          <ArrowRight size={14} className="kp-check-go" />
                        </button>
                      </li>
                    );
                  })}
                </ul>

                <div className="stage-foot">
                  <button type="button" className="btn" onClick={() => onNavigateView(target)}>
                    {st.launchLabel} <ArrowRight size={14} />
                  </button>
                  {related.length > 0 && (
                    <div className="stage-cases">
                      <span className="stage-cases-lbl">练这一站的案例</span>
                      {related.slice(0, 5).map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          className={`case-chip ${solvedCases.has(c.id) ? 'is-done' : ''}`}
                          title={c.title}
                          onClick={() => onOpenCase(c.id)}
                        >
                          <span className="num">{c.caseNo.replace('CASE-', '')}</span>
                          <span className={`region region-${c.region.toLowerCase()}`}>{c.region}</span>
                        </button>
                      ))}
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
        案例与现场照片同步在 Obsidian 仓库 <code>H:\Project\HVAC-Field-Vault</code>。在工地测到新数据，就按卷宗格式写进
        <code>03_NZ作品集与现场日志</code>，那里就是你的面试作品集。
      </footer>
    </div>
  );
};
