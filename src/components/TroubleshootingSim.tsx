import React, { useMemo, useState } from 'react';
import { KP_BY_ID, TS_TREES } from '../data/contentStore';
import { TroubleshootingTree } from '../types';

const INSTRUMENT_LABELS: Record<string, string> = {
  multimeter: '数字万用表',
  clamp: '钳形电流表',
  megger: '500V 兆欧表',
  gauge: '冷媒高低压表',
  visual: '目视点检',
  listen: '听诊辨音',
  touch: '断电手感/点温',
  other: '专用工具',
};

interface TroubleshootingSimProps {
  activeTreeId: string;
  onChangeTreeId: (id: string) => void;
  onOpenKp: (kpId: string) => void;
}

export const TroubleshootingSim: React.FC<TroubleshootingSimProps> = ({
  activeTreeId,
  onChangeTreeId,
  onOpenKp,
}) => {
  const tree: TroubleshootingTree = useMemo(
    () => TS_TREES.find((t) => t.id === activeTreeId) ?? TS_TREES[0],
    [activeTreeId]
  );

  const [simMode, setSimMode] = useState<'guided' | 'blind'>('guided');

  // Guided Decision Tree State
  const [history, setHistory] = useState<{ nodeId: string; choiceLabel: string }[]>([]);
  const [currentTarget, setCurrentTarget] = useState<string>(tree.tree.start);

  // Blind Simulation State
  const [blindFaultIdx, setBlindFaultIdx] = useState<number>(0);
  const [performedTests, setPerformedTests] = useState<string[]>([]);
  const [submittedFaultId, setSubmittedFaultId] = useState<string | null>(null);

  const resetForTree = (nextTree: TroubleshootingTree, nextMode = simMode) => {
    setHistory([]);
    setCurrentTarget(nextTree.tree.start);
    setPerformedTests([]);
    setSubmittedFaultId(null);
    if (nextMode === 'blind') {
      setBlindFaultIdx(Math.floor(Math.random() * nextTree.faults.length));
    }
  };

  const handleSelectTree = (id: string) => {
    onChangeTreeId(id);
    const found = TS_TREES.find((t) => t.id === id) ?? TS_TREES[0];
    resetForTree(found);
  };

  const switchMode = (m: 'guided' | 'blind') => {
    setSimMode(m);
    resetForTree(tree, m);
  };

  const testMap = useMemo(
    () => Object.fromEntries(tree.tests.map((t) => [t.id, t])),
    [tree]
  );
  const faultMap = useMemo(
    () => Object.fromEntries(tree.faults.map((f) => [f.id, f])),
    [tree]
  );

  const isLeafFault = currentTarget.startsWith('f:');
  const leafFault = isLeafFault ? faultMap[currentTarget.slice(2)] : null;
  const activeNode = !isLeafFault ? tree.tree.nodes[currentTarget] : null;
  const activeGuidedTest = activeNode ? testMap[activeNode.test] : null;

  const hiddenFault = tree.faults[blindFaultIdx % tree.faults.length];
  const totalCost = performedTests.reduce((acc, tid) => acc + (testMap[tid]?.cost ?? 1), 0);

  return (
    <div>
      {/* Top Tree Selector + Mode Switcher */}
      <div
        style={{
          padding: '14px 20px',
          borderBottom: '1.5px solid var(--rule-heavy)',
          background: 'var(--paper)',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 10,
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div className="ts-tree-pills" style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {TS_TREES.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`filter-pill ${t.id === tree.id ? 'active' : ''}`}
              onClick={() => handleSelectTree(t.id)}
            >
              {t.title}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          <button
            type="button"
            className={`bp-btn ${simMode === 'guided' ? 'primary' : ''}`}
            onClick={() => switchMode('guided')}
          >
            模式 A · 现场引导决策树
          </button>
          <button
            type="button"
            className={`bp-btn ${simMode === 'blind' ? 'primary' : ''}`}
            onClick={() => switchMode('blind')}
          >
            模式 B · 随机盲测模拟考场
          </button>
        </div>
      </div>

      {/* Symptom & Safety Header */}
      <div style={{ padding: '20px 26px', borderBottom: '1px solid var(--rule)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <span className="mono" style={{ fontSize: 12, color: 'var(--cobalt)', fontWeight: 700 }}>
            {tree.id} · 适用机型：{tree.appliesTo}
          </span>
          <span className="mono" style={{ fontSize: 12, color: 'var(--ink-3)' }}>
            覆盖 {tree.faults.length} 类故障根因 · {tree.tests.length} 项标准检测动作
          </span>
        </div>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 25, margin: '6px 0 8px' }}>
          症状：{tree.title}
        </h2>
        <p style={{ margin: '0 0 12px', color: 'var(--ink-2)' }}>{tree.symptoms}</p>

        <div className="bp-callout danger" style={{ margin: 0 }}>
          <div className="bp-callout-hdr">SAFETY LOCKOUT · 本症状排故安全铁律</div>
          {tree.safety.map((s, idx) => (
            <p key={idx} style={{ fontSize: 13.5, marginBottom: idx === tree.safety.length - 1 ? 0 : 6 }}>
              {idx + 1}. {s}
            </p>
          ))}
        </div>
      </div>

      {/* MODE A: Guided Decision Tree */}
      {simMode === 'guided' && (
        <div style={{ padding: '24px 26px' }}>
          {history.length > 0 && (
            <div style={{ marginBottom: 16, display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              <span style={{ fontSize: 12.5, color: 'var(--ink-3)' }}>已走路径：</span>
              {history.map((h, idx) => (
                <span key={idx} className="inline-ref">
                  步骤 {idx + 1}: {h.choiceLabel}
                </span>
              ))}
              <button
                type="button"
                className="bp-btn"
                style={{ minHeight: 28, padding: '0 8px', fontSize: 12 }}
                onClick={() => {
                  const prev = history[history.length - 1];
                  setHistory((h) => h.slice(0, -1));
                  setCurrentTarget(prev.nodeId);
                }}
              >
                返回上一步
              </button>
              <button
                type="button"
                className="bp-btn"
                style={{ minHeight: 28, padding: '0 8px', fontSize: 12 }}
                onClick={() => resetForTree(tree, 'guided')}
              >
                从头重测
              </button>
            </div>
          )}

          {!isLeafFault && activeNode && activeGuidedTest && (
            <div className="q-plate" style={{ maxWidth: 860 }}>
              <div className="q-plate-hdr">
                <span className="mono" style={{ color: 'var(--cobalt)', fontWeight: 700 }}>
                  STEP {history.length + 1} · 使用仪表：{INSTRUMENT_LABELS[activeGuidedTest.instrument]}
                  {activeGuidedTest.mode ? `（${activeGuidedTest.mode}）` : ''}
                </span>
                <span
                  className="mono"
                  style={{
                    fontSize: 11.5,
                    padding: '2px 7px',
                    background: activeGuidedTest.live ? 'var(--vermilion-soft)' : 'var(--emerald-soft)',
                    color: activeGuidedTest.live ? 'var(--vermilion)' : 'var(--emerald)',
                  }}
                >
                  {activeGuidedTest.live ? '⚡ 带电测量' : '🔒 断电离线测量'}
                </span>
              </div>

              <h3 style={{ fontSize: 19, margin: '4px 0 8px' }}>{activeGuidedTest.title}</h3>
              <p style={{ fontSize: 14, color: 'var(--ink-2)', margin: '0 0 10px' }}>
                <strong>为什么先测这一步：</strong>
                {activeNode.why}
              </p>
              <div
                style={{
                  padding: '10px 12px',
                  background: 'var(--sunken)',
                  border: '1px solid var(--rule)',
                  fontSize: 13.5,
                  marginBottom: 14,
                }}
              >
                <div>
                  <strong>标准测法：</strong>
                  {activeGuidedTest.how}
                </div>
                <div style={{ marginTop: 4, color: 'var(--emerald)' }}>
                  <strong>正常基准读数：</strong>
                  {activeGuidedTest.normal}
                </div>
                {activeGuidedTest.safety && (
                  <div style={{ marginTop: 4, color: 'var(--vermilion)' }}>
                    <strong>带电防护：</strong>
                    {activeGuidedTest.safety}
                  </div>
                )}
              </div>

              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>
                根据现场实测结果选择分支：
              </div>
              <div className="opt-list">
                {activeNode.branches.map((br, bi) => (
                  <button
                    key={bi}
                    type="button"
                    className="opt-row ts-branch-btn"
                    style={{ justifyContent: 'space-between' }}
                    onClick={() => {
                      setHistory((h) => [...h, { nodeId: currentTarget, choiceLabel: br.when }]);
                      setCurrentTarget(br.next);
                    }}
                  >
                    <span>{br.when}</span>
                    <span className="mono" style={{ fontSize: 12, color: 'var(--cobalt)' }}>
                      {br.next.startsWith('f:') ? '定位根因' : '下一步测量'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {isLeafFault && leafFault && (
            <div className="q-plate" style={{ maxWidth: 860, borderColor: 'var(--emerald)', borderWidth: 2 }}>
              <div className="q-plate-hdr">
                <span className="mono" style={{ color: 'var(--emerald)', fontWeight: 700 }}>
                  ROOT CAUSE LOCATED · 故障根因已锁定（常见概率：{leafFault.likelihood.toUpperCase()}）
                </span>
                <button type="button" className="bp-btn" onClick={() => resetForTree(tree, 'guided')}>
                  重新排故
                </button>
              </div>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 23, margin: '6px 0 10px' }}>
                {leafFault.title}
              </h3>
              <p style={{ margin: '0 0 12px', color: 'var(--ink-2)' }}>
                <strong>机理剖析：</strong>
                {leafFault.explanation}
              </p>
              <div className="bp-callout tip" style={{ margin: '0 0 14px' }}>
                <div className="bp-callout-hdr">FIELD REMEDIATION · 现场处置与根治规范</div>
                <p style={{ margin: 0 }}>{leafFault.fix}</p>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                <span style={{ fontSize: 12.5, color: 'var(--ink-3)' }}>深入关联知识点：</span>
                {leafFault.kps.map((kid) => (
                  <button key={kid} type="button" className="inline-ref" onClick={() => onOpenKp(kid)}>
                    {KP_BY_ID[kid]?.title || kid}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE B: Blind Troubleshooting Simulator */}
      {simMode === 'blind' && (
        <div className="lab-split" style={{ minHeight: 460 }}>
          <div className="lab-canvas-pane">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 17 }}>
                自选测量步骤（已执行 <span className="mono">{performedTests.length}</span> 步 · 累计工时成本{' '}
                <span className="mono">{totalCost}</span> pt）
              </h3>
              <button
                type="button"
                className="bp-btn"
                onClick={() => {
                  setPerformedTests([]);
                  setSubmittedFaultId(null);
                  setBlindFaultIdx((i) => i + 1);
                }}
              >
                随机抽取下一例故障
              </button>
            </div>

            <div style={{ display: 'grid', gap: 8 }}>
              {tree.tests.map((t) => {
                const done = performedTests.includes(t.id);
                const reading = t.outcomes[hiddenFault.id] ?? `正常（${t.normal}）`;
                return (
                  <div
                    key={t.id}
                    style={{
                      border: '1px solid var(--rule-strong)',
                      background: done ? 'var(--sheet)' : 'var(--paper)',
                      padding: '10px 14px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                      <div>
                        <span className="mono" style={{ fontSize: 11.5, color: 'var(--cobalt)', marginRight: 8 }}>
                          [{INSTRUMENT_LABELS[t.instrument]}]
                        </span>
                        <strong>{t.title}</strong>
                      </div>
                      <button
                        type="button"
                        className={`bp-btn mono ${done ? 'active' : ''}`}
                        style={{ minHeight: 32 }}
                        disabled={done}
                        onClick={() => setPerformedTests((prev) => [...prev, t.id])}
                      >
                        {done ? '已测量' : `测量 (+${t.cost}pt)`}
                      </button>
                    </div>
                    {done && (
                      <div
                        className="mono"
                        style={{
                          marginTop: 8,
                          padding: '8px 10px',
                          background: t.outcomes[hiddenFault.id] ? 'var(--amber-soft)' : 'var(--emerald-soft)',
                          color: t.outcomes[hiddenFault.id] ? 'var(--amber)' : 'var(--emerald)',
                          fontSize: 12.5,
                        }}
                      >
                        实测反馈：{reading}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <aside className="lab-dmm-pane">
            <h3 style={{ margin: 0, fontSize: 17 }}>提交你的最终故障诊断判决</h3>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-3)' }}>
              用最少的必要测量步骤揪出唯一真凶（切忌未测先猜盲目换件）：
            </p>
            <div style={{ display: 'grid', gap: 7 }}>
              {tree.faults.map((f) => {
                const isPicked = submittedFaultId === f.id;
                const isRight = submittedFaultId !== null && f.id === hiddenFault.id;
                const isWrongPick = isPicked && f.id !== hiddenFault.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    className={`opt-row ${isRight ? 'correct' : isWrongPick ? 'wrong' : ''}`}
                    onClick={() => setSubmittedFaultId(f.id)}
                  >
                    <span>{f.title}</span>
                  </button>
                );
              })}
            </div>

            {submittedFaultId && (
              <div
                className={`bp-callout ${submittedFaultId === hiddenFault.id ? 'tip' : 'danger'}`}
                style={{ margin: 0 }}
              >
                <div className="bp-callout-hdr">
                  {submittedFaultId === hiddenFault.id
                    ? `诊断精准命中！耗时成本 ${totalCost} pt`
                    : `误判换件！本例真实故障是：${hiddenFault.title}`}
                </div>
                <p style={{ fontSize: 13, margin: '0 0 6px' }}>{hiddenFault.explanation}</p>
                <p style={{ fontSize: 13, margin: 0 }}>
                  <strong>标准修复：</strong>
                  {hiddenFault.fix}
                </p>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
};
