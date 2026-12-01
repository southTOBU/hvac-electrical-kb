import React, { useState, useEffect } from 'react';
import { matchNodeQuestions, TOPOLOGY_EDGES, TOPOLOGY_NODES } from '../data/topology';
import { ALL_QUESTIONS, AXIOM_BY_QID, QUESTION_BY_ID } from '../data/questions';
import { AXIOM_CLUSTERS, JUDGE_TRAP_ARCHETYPES, SYLLABUS_PILLARS } from '../data/derivationChains';
import { FsrsMap } from '../utils/fsrs';
import { LabId, TopologyNode } from '../types';

export type AtlasLens = 'topology' | 'axioms' | 'radar';

interface TopologyAtlasProps {
  fsrsMap: FsrsMap;
  lens: AtlasLens;
  onChangeLens: (next: AtlasLens) => void;
  focusedAxiomId?: string;
  onJumpSection: (sectionCode: string) => void;
  onJumpLab: (labId: LabId) => void;
  onOpenQuestion: (qid: string) => void;
  onGoQBank: () => void;
}

const LAYER_HEADERS = [
  'L0 · 电网与电磁本源',
  'L1 · 阻容感与功率电子',
  'L2 · MCC 配电保护与控制',
  'L3 · 暖通电机与启动驱动',
  'L4 · 仪表排故与中新安全',
];

const ACCENT_COLORS: Record<TopologyNode['accentRole'], string> = {
  source: 'var(--accent-copper)',
  theory: 'var(--signal-blueprint)',
  switchgear: 'var(--accent-amber)',
  motor: 'var(--signal-safe)',
  safety: 'var(--signal-live)',
};

export const TopologyAtlas: React.FC<TopologyAtlasProps> = ({
  fsrsMap,
  lens,
  onChangeLens,
  focusedAxiomId,
  onJumpSection,
  onJumpLab,
  onOpenQuestion,
  onGoQBank,
}) => {
  const setLens = onChangeLens;
  const [selectedNodeId, setSelectedNodeId] = useState<string>('n-start');
  const [selectedAxiomId, setSelectedAxiomId] = useState<string>(focusedAxiomId || 'ax-08');

  useEffect(() => {
    if (focusedAxiomId) {
      setSelectedAxiomId(focusedAxiomId);
    }
  }, [focusedAxiomId]);

  const selectedNode = TOPOLOGY_NODES.find((n) => n.id === selectedNodeId) || TOPOLOGY_NODES[0];
  const nodeQuestions = matchNodeQuestions(selectedNode, ALL_QUESTIONS);
  const nodeChoiceCount = nodeQuestions.filter((q) => q.questionType !== 'judge').length;
  const nodeJudgeCount = nodeQuestions.filter((q) => q.questionType === 'judge').length;
  const nodeAxiom = nodeQuestions[0] ? AXIOM_BY_QID[nodeQuestions[0].id] : undefined;

  // Connected neighbors & active upstream/downstream signal links for causal path focus
  const neighborIds = new Set<string>([selectedNodeId]);
  const incomingEdges = TOPOLOGY_EDGES.filter((e) => e.to === selectedNodeId);
  const outgoingEdges = TOPOLOGY_EDGES.filter((e) => e.from === selectedNodeId);
  TOPOLOGY_EDGES.forEach((e) => {
    if (e.from === selectedNodeId) neighborIds.add(e.to);
    if (e.to === selectedNodeId) neighborIds.add(e.from);
  });

  const choiceTotal = ALL_QUESTIONS.filter((q) => q.questionType !== 'judge').length;
  const judgeTotal = ALL_QUESTIONS.filter((q) => q.questionType === 'judge').length;
  const masteredCount = Object.values(fsrsMap).filter((s) => s.stability >= 3).length;
  const reviewedCount = Object.keys(fsrsMap).length;
  const weightedCoverage = Math.round(
    SYLLABUS_PILLARS.reduce((acc, p) => acc + (p.examWeightPct * p.coveragePct) / 100, 0)
  );

  const activeAxiom = AXIOM_CLUSTERS.find((a) => a.id === selectedAxiomId) || AXIOM_CLUSTERS[0];

  // Sugiyama 5-column coordinates (1160 x 404)
  const colX = (layer: number) => 22 + layer * 228;
  const rowY = (slot: number) => 54 + slot * 114;
  const NODE_W = 194;
  const NODE_H = 88;

  return (
    <div className="page-pad">
      {/* Precision Instrument Telemetry Deck */}
      <div className="panel-frame" style={{ padding: '20px 24px', marginBottom: 18 }}>
        <div className="atlas-hero-grid">
          <div>
            <div className="mono-num" style={{ fontSize: 11, color: 'var(--accent-copper)', fontWeight: 700, letterSpacing: '0.05em', marginBottom: 4 }}>
              SYSTEM ARCHITECTURE · CN 应急〔2025〕59号 ⇄ NZ AS/NZS 3000 (EST)
            </div>
            <h1 style={{ fontSize: 'clamp(20px, 2vw, 24px)', margin: '0 0 8px', letterSpacing: '-0.02em', lineHeight: 1.3 }}>
              商业智能暖通与低压电控全景工程知识库
            </h1>
            <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-secondary)', lineHeight: 1.6 }}>
              将散乱刷题收束为<strong> 5 级物理拓扑 + 12 条第一性母体互推链 + 7 大判断题拆弹母模</strong>：凡同源概念自动双向挂接，凡新增基石一键贯通讲义、仿真台与元器件图鉴。
            </p>
          </div>

          <div className="telemetry-grid">
            <div className="telemetry-well">
              <div className="telemetry-label">
                <span>BANK</span>
                <span>1382总池</span>
              </div>
              <div className="telemetry-val" style={{ color: 'var(--accent-copper)' }}>
                {ALL_QUESTIONS.length}
                <span style={{ fontSize: 11.5, color: 'var(--ink-muted)', fontWeight: 500 }}> 题</span>
              </div>
              <div className="mono-num" style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>
                单选 {choiceTotal} · 判断 {judgeTotal}
              </div>
              <div className="meter-track">
                <div className="meter-fill" style={{ width: `${Math.min(100, (ALL_QUESTIONS.length / 1382) * 100 * 3)}%` }} />
              </div>
            </div>

            <div className="telemetry-well">
              <div className="telemetry-label">
                <span>COVERAGE</span>
                <span>考纲地基</span>
              </div>
              <div className="telemetry-val" style={{ color: 'var(--signal-safe)' }}>
                {weightedCoverage}%
              </div>
              <div className="mono-num" style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>
                568单选已筑牢骨架
              </div>
              <div className="meter-track">
                <div className="meter-fill" style={{ width: `${weightedCoverage}%`, background: 'var(--signal-safe)' }} />
              </div>
            </div>

            <div className="telemetry-well">
              <div className="telemetry-label">
                <span>AXIOMS</span>
                <span>同源互推</span>
              </div>
              <div className="telemetry-val">
                {AXIOM_CLUSTERS.length}
                <span style={{ fontSize: 11.5, color: 'var(--ink-muted)', fontWeight: 500 }}> 簇</span>
              </div>
              <div className="mono-num" style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>
                7大判断拆弹母模
              </div>
              <div className="meter-track">
                <div className="meter-fill" style={{ width: '100%', background: 'var(--signal-blueprint)' }} />
              </div>
            </div>

            <div className="telemetry-well">
              <div className="telemetry-label">
                <span>FSRS</span>
                <span>记忆稳固</span>
              </div>
              <div className="telemetry-val">
                {masteredCount}
                <span style={{ fontSize: 11.5, color: 'var(--ink-muted)', fontWeight: 500 }}> / {reviewedCount || 0}</span>
              </div>
              <div className="mono-num" style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>
                稳定度 ≥ 3天计入掌握
              </div>
              <div className="meter-track">
                <div
                  className="meter-fill"
                  style={{
                    width: `${reviewedCount ? Math.round((masteredCount / ALL_QUESTIONS.length) * 100) : 6}%`,
                    background: 'var(--accent-amber)',
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 3-Lens Tactile Segmented Switch Bar */}
        <div
          style={{
            marginTop: 18,
            paddingTop: 14,
            borderTop: '1px solid var(--line-subtle)',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <div className="seg-switch" role="tablist" aria-label="图谱透视镜头切换">
            <button
              type="button"
              role="tab"
              aria-selected={lens === 'topology'}
              className={`seg-btn ${lens === 'topology' ? 'is-active' : ''}`}
              onClick={() => setLens('topology')}
            >
              <span className="seg-index">01</span>
              <span>五级电控物理流拓扑</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={lens === 'axioms'}
              className={`seg-btn ${lens === 'axioms' ? 'is-active' : ''}`}
              onClick={() => setLens('axioms')}
            >
              <span className="seg-index">02</span>
              <span>十二大母体公理“衍射与互推”网</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={lens === 'radar'}
              className={`seg-btn ${lens === 'radar' ? 'is-active' : ''}`}
              onClick={() => setLens('radar')}
            >
              <span className="seg-index">03</span>
              <span>2025新考纲态势 & 判断题七大拆弹中心</span>
            </button>
          </div>

          <div className="mono-num" style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
            提示：按 <span className="kbd-cap">Ctrl</span> + <span className="kbd-cap">K</span> 可随时跨模块秒搜任一题号与原理
          </div>
        </div>
      </div>

      {/* ========================================================================
         LENS 01: SUGIYAMA 5-LAYER ORTHOGONAL POWER & SIGNAL TOPOLOGY
         ======================================================================== */}
      {lens === 'topology' && (
        <div className="atlas-main-grid">
          <div className="panel-frame" style={{ overflow: 'hidden' }}>
            <div className="panel-header">
              <div>
                <strong style={{ fontSize: 14.5 }}>
                  “电 → 磁与功率 → 配电控制柜 → 暖通电机 → 仪表与安全”正交信号流图谱
                </strong>
              </div>
              <span className="mono-num" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                CLICK NODE TO TRACE UPSTREAM / DOWNSTREAM CAUSALITY
              </span>
            </div>

            <div style={{ overflowX: 'auto', padding: '12px 10px 18px', background: 'var(--bg-surface-inset)' }}>
              <svg
                viewBox="0 0 1160 404"
                style={{ width: '100%', minWidth: 980, height: 'auto', display: 'block' }}
              >
                {/* Column Lane Headers */}
                {LAYER_HEADERS.map((lh, li) => (
                  <g key={lh}>
                    <rect
                      x={colX(li)}
                      y={10}
                      width={NODE_W}
                      height={28}
                      rx={3}
                      fill="var(--bg-surface-subtle)"
                    />
                    <text
                      x={colX(li) + 10}
                      y={28}
                      fontSize={11.2}
                      fontWeight={700}
                      fill="var(--ink-secondary)"
                      fontFamily="var(--font-mono)"
                    >
                      {lh}
                    </text>
                  </g>
                ))}

                {/* Orthogonal Signal Edges */}
                {TOPOLOGY_EDGES.map((edge, ei) => {
                  const src = TOPOLOGY_NODES.find((n) => n.id === edge.from)!;
                  const dst = TOPOLOGY_NODES.find((n) => n.id === edge.to)!;
                  const x1 = colX(src.layer) + NODE_W;
                  const y1 = rowY(src.slot) + NODE_H / 2;
                  const x2 = colX(dst.layer);
                  const y2 = rowY(dst.slot) + NODE_H / 2;
                  const midX = x1 + (x2 - x1) * 0.5;
                  const active = src.id === selectedNodeId || dst.id === selectedNodeId;

                  return (
                    <g key={ei} opacity={active ? 1 : 0.45}>
                      <path
                        d={`M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`}
                        fill="none"
                        stroke={active ? 'var(--accent-copper)' : 'var(--line-strong)'}
                        strokeWidth={active ? 2.2 : 1.2}
                        strokeDasharray={active ? undefined : '3 2'}
                      />
                      <circle
                        cx={x2 - 2}
                        cy={y2}
                        r={active ? 3.4 : 2.1}
                        fill={active ? 'var(--accent-copper)' : 'var(--ink-muted)'}
                      />
                    </g>
                  );
                })}

                {/* Topology Nodes */}
                {TOPOLOGY_NODES.map((node) => {
                  const x = colX(node.layer);
                  const y = rowY(node.slot);
                  const isSel = node.id === selectedNodeId;
                  const isNeighbor = neighborIds.has(node.id);
                  const roleColor = ACCENT_COLORS[node.accentRole];
                  const nQs = matchNodeQuestions(node, ALL_QUESTIONS);
                  const nMastered = nQs.filter((q) => (fsrsMap[q.id]?.stability || 0) >= 3).length;
                  const progW = nQs.length ? Math.round((nMastered / nQs.length) * (NODE_W - 20)) : 0;

                  return (
                    <g
                      key={node.id}
                      style={{ cursor: 'pointer', transition: 'opacity 140ms ease' }}
                      opacity={isNeighbor ? 1 : 0.42}
                      onClick={() => setSelectedNodeId(node.id)}
                    >
                      <rect
                        x={x}
                        y={y}
                        width={NODE_W}
                        height={NODE_H}
                        rx={5}
                        fill="var(--bg-surface)"
                        stroke={isSel ? roleColor : 'var(--line-strong)'}
                        strokeWidth={isSel ? 2.4 : 1}
                      />
                      {/* Top 4px precision busbar */}
                      <rect x={x} y={y} width={NODE_W} height={4} rx={2} fill={roleColor} />
                      <text
                        x={x + 10}
                        y={y + 21}
                        fontSize={10.5}
                        fontWeight={600}
                        fill={roleColor}
                        fontFamily="var(--font-mono)"
                      >
                        {node.code} · {node.questionCount}题
                      </text>
                      {node.labId && (
                        <text
                          x={x + NODE_W - 10}
                          y={y + 21}
                          textAnchor="end"
                          fontSize={9.8}
                          fontWeight={700}
                          fill="var(--signal-safe)"
                          fontFamily="var(--font-mono)"
                        >
                          [LAB]
                        </text>
                      )}
                      <text
                        x={x + 10}
                        y={y + 43}
                        fontSize={12.8}
                        fontWeight={700}
                        fill="var(--ink-primary)"
                        fontFamily="var(--font-sans)"
                      >
                        {node.title}
                      </text>
                      <text
                        x={x + 10}
                        y={y + 63}
                        fontSize={10.2}
                        fill="var(--ink-muted)"
                        fontFamily="var(--font-sans)"
                      >
                        {node.subtitle.length > 21 ? node.subtitle.slice(0, 21) + '…' : node.subtitle}
                      </text>
                      {/* Micro FSRS retention track */}
                      <rect
                        x={x + 10}
                        y={y + NODE_H - 10}
                        width={NODE_W - 20}
                        height={3}
                        rx={1}
                        fill="var(--bg-surface-subtle)"
                      />
                      {progW > 0 && (
                        <rect
                          x={x + 10}
                          y={y + NODE_H - 10}
                          width={progW}
                          height={3}
                          rx={1}
                          fill="var(--signal-safe)"
                        />
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* Clean Zero-Overlap Signal Path Bar underneath schematic */}
              <div
                className="mono-num"
                style={{
                  marginTop: 10,
                  padding: '8px 12px',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--line-subtle)',
                  borderRadius: 'var(--r-sm)',
                  fontSize: 11.5,
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 14,
                  alignItems: 'center',
                }}
              >
                <span style={{ color: 'var(--ink-muted)' }}>当前因果总线：</span>
                <span>
                  <strong>上游输入：</strong>
                  {incomingEdges.length === 0
                    ? '源头电网激励（无上游）'
                    : incomingEdges
                        .map((e) => {
                          const s = TOPOLOGY_NODES.find((n) => n.id === e.from);
                          return `${s?.title} [${e.label}]`;
                        })
                        .join(' ＋ ')}
                </span>
                <span style={{ color: 'var(--accent-copper)', fontWeight: 700 }}>──▶</span>
                <span>
                  <strong>下游传导：</strong>
                  {outgoingEdges.length === 0
                    ? '终端安全闭环节点'
                    : outgoingEdges
                        .map((e) => {
                          const d = TOPOLOGY_NODES.find((n) => n.id === e.to);
                          return `[${e.label}] → ${d?.title}`;
                        })
                        .join(' ； ')}
                </span>
              </div>
            </div>
          </div>

          {/* Right Selected Node Inspector */}
          <div className="panel-frame" style={{ padding: '18px 20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="mono-num" style={{ fontSize: 11.5, color: 'var(--accent-copper)', fontWeight: 700 }}>
                NODE INSPECTOR · {selectedNode.code}
              </span>
              <span className="mono-num" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                选 {nodeChoiceCount} / 判 {nodeJudgeCount}
              </span>
            </div>
            <h2 style={{ fontSize: 18.5, margin: '5px 0 6px' }}>{selectedNode.title}</h2>
            <p style={{ margin: '0 0 14px', fontSize: 13.2, color: 'var(--ink-secondary)' }}>
              {selectedNode.subtitle}
            </p>

            <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', marginBottom: 14 }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() => onJumpSection(selectedNode.sectionCode)}
              >
                章节精读 (§{selectedNode.sectionCode})
              </button>
              {nodeAxiom && (
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => {
                    setSelectedAxiomId(nodeAxiom.id);
                    setLens('axioms');
                  }}
                >
                  母体互推链 →
                </button>
              )}
              {selectedNode.labId && (
                <button
                  type="button"
                  className="tool-btn"
                  onClick={() => onJumpLab(selectedNode.labId!)}
                >
                  电控仿真台
                </button>
              )}
            </div>

            <div style={{ borderTop: '1px solid var(--line-subtle)', paddingTop: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 9 }}>
                <strong style={{ fontSize: 12.8 }}>本节点挂载真题 ({nodeQuestions.length} 题)</strong>
                <button type="button" className="tool-btn" onClick={onGoQBank} style={{ fontSize: 11, padding: '3px 8px' }}>
                  题舱筛选 →
                </button>
              </div>

              <div style={{ maxHeight: 310, overflowY: 'auto', paddingRight: 4, overscrollBehavior: 'contain' }}>
                {nodeQuestions.map((q) => {
                  const isJ = q.questionType === 'judge';
                  const mastered = (fsrsMap[q.id]?.stability || 0) >= 3;
                  return (
                    <div
                      key={q.id}
                      onClick={() => onOpenQuestion(q.id)}
                      style={{
                        padding: '8px 10px',
                        border: '1px solid var(--line-subtle)',
                        borderRadius: 'var(--r-sm)',
                        marginBottom: 6,
                        cursor: 'pointer',
                        background: 'var(--bg-surface-inset)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span className={`type-chip ${isJ ? 'is-judge' : 'is-choice'}`}>
                            {q.id} · {isJ ? '判断' : '单选'}
                          </span>
                          <span className="mono-num" style={{ fontSize: 10.8, color: 'var(--ink-muted)' }}>
                            {q.sourceRef}
                          </span>
                        </div>
                        <span className="mono-num" style={{ fontSize: 11, color: mastered ? 'var(--signal-safe)' : 'var(--ink-muted)' }}>
                          {mastered ? '● 已稳固' : '★'.repeat(q.starTier)}
                        </span>
                      </div>
                      <div style={{ fontSize: 12.6, lineHeight: 1.42 }}>{q.stem}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================
         LENS 02: 12 FIRST-PRINCIPLES MOTHER AXIOM DERIVATION & TWIN MATRIX
         ======================================================================== */}
      {lens === 'axioms' && (
        <div className="axiom-workbench-grid">
          {/* Left Rail: 12 Mother Axioms */}
          <div className="panel-frame" style={{ padding: 10 }}>
            <div
              className="mono-num"
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: 'var(--ink-muted)',
                padding: '6px 8px 10px',
                borderBottom: '1px solid var(--line-subtle)',
                marginBottom: 6,
              }}
            >
              12 ROOT AXIOM CLUSTERS · 第一性公理源头
            </div>
            <div style={{ maxHeight: '72vh', overflowY: 'auto', overscrollBehavior: 'contain', paddingRight: 3 }}>
              {AXIOM_CLUSTERS.map((ax) => {
                const isSel = ax.id === activeAxiom.id;
                const totalQ = new Set([
                  ...ax.choiceFoundationIds,
                  ...ax.judgeVariantIds,
                  ...ax.steps.flatMap((s) => s.questionIds),
                ]).size;
                return (
                  <button
                    key={ax.id}
                    type="button"
                    className={`axiom-rail-btn ${isSel ? 'is-active' : ''}`}
                    onClick={() => setSelectedAxiomId(ax.id)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                      <span className="mono-num" style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent-copper)' }}>
                        {ax.code}
                      </span>
                      <span className="mono-num" style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>
                        衍射 {totalQ} 题
                      </span>
                    </div>
                    <div style={{ fontSize: 13.2, fontWeight: 700, lineHeight: 1.38 }}>{ax.title}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Stage: Progressive Derivation Chain + Choice/Judge Twin Board */}
          <div className="panel-frame" style={{ padding: '24px 28px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, borderBottom: '2px solid var(--line-heavy)', paddingBottom: 14, marginBottom: 18 }}>
              <div>
                <div className="mono-num" style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--accent-copper)' }}>
                  {activeAxiom.code} · 对应讲义 {activeAxiom.sectionCodes.map((c) => `§${c}`).join(' / ')}
                </div>
                <h2 style={{ fontSize: 21, margin: '4px 0 6px' }}>{activeAxiom.title}</h2>
                <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-secondary)' }}>{activeAxiom.summary}</p>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => onJumpSection(activeAxiom.sectionCodes[0])}
                >
                  跳转精读 §{activeAxiom.sectionCodes[0]}
                </button>
                {activeAxiom.linkedLab && (
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onJumpLab(activeAxiom.linkedLab!)}
                  >
                    验证电控实验 →
                  </button>
                )}
              </div>
            </div>

            {/* Root Formula Spec Box */}
            <div className="blueprint-card" style={{ margin: '0 0 16px' }}>
              <div className="blueprint-card-bar">
                <span>MOTHER PHYSICAL LAW · 第一性本源公理</span>
                <span>DERIVATION SOURCE</span>
              </div>
              <pre className="blueprint-pre" style={{ fontSize: 13 }}>
                {`${activeAxiom.rootLaw}\n核心关系式：${activeAxiom.rootFormula}`}
              </pre>
            </div>

            {/* Exam Rapid Heuristic */}
            <div className="callout-box is-exam" style={{ margin: '0 0 20px' }}>
              <div className="callout-cap">EXAM THINKING HEURISTIC · 面向本次考场的秒杀审题心法</div>
              <div style={{ fontSize: 14.4, fontWeight: 600 }}>{activeAxiom.examHeuristic}</div>
            </div>

            {/* Step-by-step Mutual Deduction Bus */}
            <div className="mono-num" style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--ink-muted)' }}>
              PROGRESSIVE MUTUAL DEDUCTION · 链式互相推论与题目挂载
            </div>
            <div className="axiom-step-bus">
              {activeAxiom.steps.map((st, si) => (
                <div key={si} className="axiom-step-card">
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
                    <strong style={{ fontSize: 14 }}>{st.stage}</strong>
                    <code className="inline-code">{st.formulaOrRule}</code>
                  </div>
                  <p style={{ margin: '0 0 8px', fontSize: 13.8, color: 'var(--ink-secondary)' }}>{st.insight}</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
                    <span className="mono-num" style={{ fontSize: 11, color: 'var(--ink-muted)', marginRight: 4 }}>
                      衍射真题：
                    </span>
                    {st.questionIds.map((qid) => {
                      const q = QUESTION_BY_ID[qid];
                      if (!q) return null;
                      const isJ = q.questionType === 'judge';
                      const mastered = (fsrsMap[qid]?.stability || 0) >= 3;
                      return (
                        <button
                          key={qid}
                          type="button"
                          className={`q-badge-btn ${isJ ? 'is-judge' : ''} ${mastered ? 'is-mastered' : ''}`}
                          title={q.stem}
                          onClick={() => onOpenQuestion(qid)}
                        >
                          <span className="q-badge-dot" />
                          <span>{qid}</span>
                          <span className="q-badge-kind">{isJ ? '判' : '选'}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Choice Foundation vs Judge Trap Twin Comparison */}
            <div className="twin-compare-grid">
              <div className="callout-box" style={{ margin: 0 }}>
                <div className="callout-cap" style={{ color: 'var(--accent-copper)' }}>
                  CHOICE FOUNDATIONS · 单选题筑基母题 ({activeAxiom.choiceFoundationIds.length}题)
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {activeAxiom.choiceFoundationIds.map((qid) => {
                    const q = QUESTION_BY_ID[qid];
                    if (!q) return null;
                    return (
                      <button
                        key={qid}
                        type="button"
                        className="q-badge-btn"
                        title={q.stem}
                        onClick={() => onOpenQuestion(qid)}
                      >
                        <span className="q-badge-dot" />
                        <span>{qid}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="callout-box is-nz" style={{ margin: 0 }}>
                <div className="callout-cap">
                  TRUE/FALSE MUTATIONS · 判断题衍射变体 ({activeAxiom.judgeVariantIds.length}题)
                </div>
                {activeAxiom.judgeVariantIds.length === 0 ? (
                  <div style={{ fontSize: 12.8, color: 'var(--ink-muted)' }}>
                    本簇目前入库均为单选基石题，后半程刷到的同源判断题将直接落入此槽自动配对！
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {activeAxiom.judgeVariantIds.map((qid) => {
                      const q = QUESTION_BY_ID[qid];
                      if (!q) return null;
                      return (
                        <div
                          key={qid}
                          onClick={() => onOpenQuestion(qid)}
                          style={{
                            fontSize: 12.6,
                            padding: '6px 8px',
                            background: 'var(--bg-surface)',
                            border: '1px solid var(--line-subtle)',
                            borderRadius: 'var(--r-xs)',
                            cursor: 'pointer',
                            display: 'flex',
                            justifyContent: 'space-between',
                            gap: 8,
                          }}
                        >
                          <span>
                            <strong className="mono-num" style={{ color: 'var(--signal-blueprint)' }}>{qid}</strong> · {q.stem}
                          </span>
                          <span className="mono-num" style={{ fontSize: 11, flexShrink: 0, color: 'var(--ink-muted)' }}>
                            自测 →
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================
         LENS 03: 2025 SYLLABUS RADAR & 7 TRUE/FALSE TRAP ARCHETYPES
         ======================================================================== */}
      {lens === 'radar' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Top Split: Exam Structure Verdict + 8 Syllabus Pillars Coverage */}
          <div className="panel-frame" style={{ padding: '22px 26px' }}>
            <div style={{ borderBottom: '2px solid var(--line-heavy)', paddingBottom: 12, marginBottom: 18, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 }}>
              <div>
                <div className="mono-num" style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--accent-copper)' }}>
                  OFFICIAL EXAM DIAGNOSTIC · 应急〔2025〕59号《低压电工作业考核标准》
                </div>
                <h2 style={{ fontSize: 20, margin: '4px 0 0' }}>
                  机考 70/30 分值权重拆解与“568道单选刷完后”体系大楼覆盖度盘点
                </h2>
              </div>
              <div className="mono-num" style={{ fontSize: 12, padding: '6px 12px', background: 'var(--bg-surface-inset)', border: '1px solid var(--line-strong)', borderRadius: 'var(--r-sm)' }}>
                满分 100分 = <strong>判断题 70题(70分)</strong> + <strong>单选题 30题(30分)</strong> ｜ <strong>80分及格</strong> (容错 ≤ 20题)
              </div>
            </div>

            <div className="twin-compare-grid" style={{ marginBottom: 20 }}>
              <div className="callout-box is-exam" style={{ margin: 0 }}>
                <div className="callout-cap">QUESTION 01 VERDICT · 判断题真的比单选题简单吗？</div>
                <div style={{ fontSize: 14, lineHeight: 1.62 }}>
                  <strong>结论：知识门槛更低（约 65% 是直白送分题），但“审题阴险度”反而更高，且手握整张卷子 70% 的生杀大权！</strong>
                  <br />
                  单选题 3 个选项摆在台面上互相提醒（如看到“10Ω / 4Ω”能唤醒记忆）；而判断题没有参照物，命题人专门把单选题错误项拿过来<strong>改 1 个数字（五线改四线、√3改3）或漏 1 个“不”字（失压保护能自启）</strong>——扫读快一秒就会掉坑！
                </div>
              </div>

              <div className="callout-box is-nz" style={{ margin: 0 }}>
                <div className="callout-cap">QUESTION 02 VERDICT · 刷完单选题是否已涵盖整座知识大楼基础？</div>
                <div style={{ fontSize: 14, lineHeight: 1.62 }}>
                  <strong>结论：是的！题库前 ~568 道单选题 + 本次补充，已把整座低压电工理论大楼约 {weightedCoverage}% 的承重柱彻底封顶！</strong>
                  <br />
                  后面 700 多道判断题绝大部分都是这套地基的“正话反说镜像”（如 `B08` 单选直接变 `576/C26` 判断）。仅剩约 <strong>6%–8% 的边角料细则</strong>（带电灭火器种类、心肺复苏 CPR 30:2 按压深度、复审年限、接触器短路环）需在后半程顺手捡漏。
                </div>
              </div>
            </div>

            {/* 8 Official Modules Coverage Table */}
            <div className="table-wrap" style={{ margin: 0 }}>
              <table className="tech-table">
                <thead>
                  <tr>
                    <th>考纲支柱</th>
                    <th>大纲模块名称</th>
                    <th>考卷权重</th>
                    <th>当前地基覆盖度</th>
                    <th>单选题已筑牢的核心骨架</th>
                    <th>后半程判断题唯一需留意的 6% 边角点</th>
                  </tr>
                </thead>
                <tbody>
                  {SYLLABUS_PILLARS.map((sp) => (
                    <tr key={sp.id}>
                      <td className="mono-num" style={{ fontWeight: 700, color: 'var(--accent-copper)' }}>{sp.code}</td>
                      <td>
                        <strong>{sp.name}</strong>
                        <div style={{ marginTop: 3, display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                          {sp.sectionCodes.map((sc) => (
                            <button
                              key={sc}
                              type="button"
                              className="tool-btn"
                              style={{ fontSize: 10.5, padding: '1px 5px' }}
                              onClick={() => onJumpSection(sc)}
                            >
                              §{sc}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td className="mono-num">{sp.examWeightPct}%</td>
                      <td style={{ minWidth: 120 }}>
                        <div className="mono-num" style={{ fontSize: 12, fontWeight: 700, marginBottom: 3, color: sp.coveragePct >= 90 ? 'var(--signal-safe)' : 'var(--accent-amber)' }}>
                          {sp.coveragePct}%
                        </div>
                        <div className="meter-track">
                          <div
                            className="meter-fill"
                            style={{
                              width: `${sp.coveragePct}%`,
                              background: sp.coveragePct >= 90 ? 'var(--signal-safe)' : 'var(--accent-amber)',
                            }}
                          />
                        </div>
                      </td>
                      <td style={{ fontSize: 13 }}>{sp.choiceCovered}</td>
                      <td style={{ fontSize: 12.8, color: 'var(--ink-secondary)' }}>{sp.remainingWatchout}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Bottom Matrix: 7 True/False Trap Archetypes */}
          <div className="panel-frame" style={{ padding: '22px 26px' }}>
            <div style={{ marginBottom: 16 }}>
              <div className="mono-num" style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--signal-live)' }}>
                7 TRUE/FALSE TRAP ARCHETYPES · 国家低压电工机考“七大判断题设坑拆弹手术刀”
              </div>
              <h2 style={{ fontSize: 19.5, margin: '4px 0 0' }}>
                后半程刷剩余 670 道判断题时，带着这 7 把照妖镜审题，正确率直接飙上 95%+
              </h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(440px, 1fr))', gap: 14 }}>
              {JUDGE_TRAP_ARCHETYPES.map((jt) => (
                <div
                  key={jt.id}
                  style={{
                    padding: '15px 17px',
                    background: 'var(--bg-surface-inset)',
                    border: '1px solid var(--line-strong)',
                    borderRadius: 'var(--r-sm)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                      <span className="mono-num" style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent-copper)' }}>
                        {jt.code}
                      </span>
                    </div>
                    <h3 style={{ fontSize: 15.5, margin: '0 0 6px' }}>{jt.patternName}</h3>
                    <p style={{ margin: '0 0 8px', fontSize: 13.2, color: 'var(--ink-secondary)' }}>
                      <strong>设坑手法：</strong>{jt.mechanism}
                    </p>
                    <div style={{ fontSize: 13.2, padding: '7px 10px', background: 'var(--bg-surface)', border: '1px solid var(--line-subtle)', borderRadius: 'var(--r-xs)', marginBottom: 8 }}>
                      <strong>反制铁律：</strong>{jt.counterRule}
                    </div>
                  </div>

                  <div>
                    {jt.examplePairs.map((ep, ei) => (
                      <div key={ei} style={{ fontSize: 12.5, borderTop: '1px dashed var(--line-subtle)', paddingTop: 8, marginTop: ei > 0 ? 8 : 0 }}>
                        <div style={{ color: 'var(--signal-live)', marginBottom: 3 }}>✗ 陷阱：{ep.wrongTrap}</div>
                        <div style={{ color: 'var(--signal-safe)', marginBottom: 6 }}>✓ 锚点：{ep.truthAnchor}</div>
                        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                          {ep.questionIds.map((qid) => {
                            const q = QUESTION_BY_ID[qid];
                            if (!q) return null;
                            const isJ = q.questionType === 'judge';
                            return (
                              <button
                                key={qid}
                                type="button"
                                className={`q-badge-btn ${isJ ? 'is-judge' : ''}`}
                                onClick={() => onOpenQuestion(qid)}
                              >
                                <span className="q-badge-dot" />
                                <span>{qid}</span>
                                <span className="q-badge-kind">{isJ ? '判' : '选'}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
