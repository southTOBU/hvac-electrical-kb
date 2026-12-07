import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Camera,
  CheckCircle2,
  Compass,
  Gauge,
  GitBranch,
  Layers,
  Target,
} from 'lucide-react';
import { CORE_85_KP_IDS, CORE_85_STAGES } from '../data/core85Curriculum';
import { KP_BY_ID } from '../data/contentStore';
import { SPOKEN_DRILLS } from '../data/spokenDrills';
import { AppView } from '../types';

interface RoadmapHomeProps {
  readKps: Set<string>;
  onNavigateView: (view: AppView) => void;
  onOpenKp: (kpId: string) => void;
}

export const RoadmapHome: React.FC<RoadmapHomeProps> = ({
  readKps,
  onNavigateView,
  onOpenKp,
}) => {
  const coreDone = [...CORE_85_KP_IDS].filter((id) => readKps.has(id)).length;
  const coreTotal = CORE_85_KP_IDS.size;
  const pct = Math.round((coreDone / Math.max(1, coreTotal)) * 100);

  return (
    <div className="roadmap-page">
      {/* Clean Action-First Mission Header (No decorative slop, clear 85-point focus) */}
      <section className="rm-hero">
        <div className="rm-hero-main">
          <h2 className="rm-h1">85 分商用暖通 / 制冷实战通关路线</h2>
          <p className="rm-lead">
            彻底砍掉传统电工/暖通教材的纯理论公式与考证废话——只保留你在 <strong>2027 宁波春招</strong> 与 <strong>2028 新西兰 342111 面试/试工</strong> 真正用得上的 <strong>{coreTotal} 张核心干货卡</strong> + <strong>4 座真物理交互舱</strong>。
          </p>
        </div>

        <div className="rm-progress-panel">
          <div className="rm-prog-top">
            <span className="rm-prog-lbl">
              <Target size={14} /> 85 分核心通关进度
            </span>
            <strong className="mono rm-prog-num">
              {coreDone} / {coreTotal} ({pct}%)
            </strong>
          </div>
          <div className="rm-prog-bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <div className="rm-prog-fill" style={{ width: `${pct}%` }} />
          </div>
          <div className="rm-quick-row">
            <button type="button" className="bp-btn primary" onClick={() => onNavigateView('casebook')}>
              <Briefcase size={14} /> 25 宗实战破案实录
            </button>
            <button type="button" className="bp-btn primary" onClick={() => onNavigateView('real-plant')}>
              <Camera size={14} /> 实景机房体验舱（你的 11 图）
            </button>
            <button type="button" className="bp-btn" onClick={() => onNavigateView('hardware-lab')}>
              <Layers size={14} /> 物理直觉拆解舱
            </button>
            <button type="button" className="bp-btn" onClick={() => onNavigateView('thermo-lab')}>
              <Gauge size={14} /> 双表热力与心法
            </button>
            <button type="button" className="bp-btn" onClick={() => onNavigateView('triage-drills')}>
              <GitBranch size={14} /> 盲测 & {SPOKEN_DRILLS.length} 题口述
            </button>
          </div>
        </div>
      </section>

      {/* 5-Stage Linear Action Roadmap */}
      <section className="rm-stage-list" aria-label="5 阶 85 分实战主线">
        {CORE_85_STAGES.map((st) => {
          const stDone = st.kpIds.filter((id) => readKps.has(id)).length;
          const allDone = stDone === st.kpIds.length;
          return (
            <article key={st.stage} className={`rm-stage-row ${allDone ? 'is-complete' : ''}`}>
              <div className="rm-stage-head">
                <div className="rm-stage-meta">
                  <span className="mono rm-stage-badge">{st.tag}</span>
                  <span className="mono rm-stage-score">验收标准：{st.targetScore}</span>
                </div>
                <div className="rm-stage-actions">
                  <span className="mono rm-stage-cnt">
                    {stDone}/{st.kpIds.length} 卡掌握
                  </span>
                  <button
                    type="button"
                    className="bp-btn primary"
                    onClick={() => onNavigateView(st.launchView)}
                  >
                    {st.launchLabel} <ArrowRight size={13} />
                  </button>
                </div>
              </div>

              <h3 className="rm-stage-title">{st.title}</h3>
              <p className="rm-stage-why">{st.why85}</p>

              <div className="rm-kp-chips">
                {st.kpIds.map((kid) => {
                  const kp = KP_BY_ID[kid];
                  if (!kp) return null;
                  const done = readKps.has(kid);
                  return (
                    <button
                      key={kid}
                      type="button"
                      className={`rm-kp-btn ${done ? 'is-done' : ''}`}
                      onClick={() => onOpenKp(kid)}
                    >
                      {done ? <CheckCircle2 size={13} style={{ color: 'var(--emerald)' }} /> : <BookOpen size={12} />}
                      <span>{kp.title}</span>
                    </button>
                  );
                })}
              </div>
            </article>
          );
        })}
      </section>

      {/* Dual-Engine Note: Workbench + Obsidian */}
      <footer className="rm-vault-bar">
        <Compass size={15} style={{ color: 'var(--cobalt)', flexShrink: 0 }} />
        <span>
          <strong>双核工作流</strong>：平时在本工作台做 <strong>交互拆解、实景模拟、15 秒口述与盲测</strong>；每次去工地拍到新照片或测出真实数据，顺手丢进 <strong>Obsidian 仓库（<code>H:\Project\HVAC-Field-Vault</code>）</strong> 沉淀为你的个人作品集。需要查偏门参考词条时，可点右上角 <code>Ctrl K</code> 全库秒搜全部 114 篇资料。
        </span>
      </footer>
    </div>
  );
};
