import type React from 'react';
import './TroubleshootingSim.css';
import { useMemo, useState } from 'react';
import {
  Background,
  Controls,
  type Edge,
  MarkerType,
  type Node,
  ReactFlow,
} from '@xyflow/react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  GitBranch,
  RotateCcw,
  ShieldAlert,
  Shuffle,
  Undo2,
  Wrench,
} from 'lucide-react';
import { articles, KP_BY_ID, treeEditions, TS_TREES } from '../data/contentStore';
import { useEdition, useLanguage } from '../language';
import type { TroubleshootingTree } from '../types';
import { EASE_OUT_EXPO, LiveNum, SlidingSegmented } from './MotionPrimitives';
import { playAlarm, playDetent, playStamp } from '../utils/tactileAudio';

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
const INSTRUMENT_LABELS_EN: Record<string, string> = {
  multimeter: 'Digital Multimeter',
  clamp: 'Clamp Ammeter',
  megger: '500V Megger IR',
  gauge: 'Manifold Gauges',
  visual: 'Visual Check',
  listen: 'Acoustic Check',
  touch: 'Off-Power Probe/Temp',
  other: 'Service Tool',
};

interface TroubleshootingSimProps {
  activeTreeId: string;
  onChangeTreeId: (id: string) => void;
  onOpenKp: (kpId: string) => void;
}

function shorten(txt: string, max = 26): string {
  return txt.length > max ? `${txt.slice(0, max - 1)}…` : txt;
}

export const TroubleshootingSim: React.FC<TroubleshootingSimProps> = ({
  activeTreeId,
  onChangeTreeId,
  onOpenKp,
}) => {
  const {value:tree,control}=useEdition(treeEditions[Object.hasOwn(treeEditions,activeTreeId)?activeTreeId:TS_TREES[0].id]);

  const reduced = useReducedMotion();
  const [simMode, setSimMode] = useState<'guided' | 'blind'>('guided');
  return <>{control}<TreeSession key={tree.id} tree={tree} simMode={simMode} setSimMode={setSimMode}
    onChangeTreeId={onChangeTreeId} onOpenKp={onOpenKp} reduced={reduced} /></>;
};

function TreeSession({ tree, simMode, setSimMode, onChangeTreeId, onOpenKp, reduced }:
  Omit<TroubleshootingSimProps, 'activeTreeId'> & {
    tree: TroubleshootingTree;
    simMode: 'guided' | 'blind';
    setSimMode: (mode: 'guided' | 'blind') => void;
    reduced: boolean | null;
  }) {

  // Guided Decision Tree State
  const {zh, pick}=useLanguage();
  const instLabels = zh ? INSTRUMENT_LABELS : INSTRUMENT_LABELS_EN;
  const [history, setHistory] = useState<{ nodeId: string; nextId: string; branch: number }[]>([]);
  const [currentTarget, setCurrentTarget] = useState<string>(tree.tree.start);

  // Blind Simulation State
  const [blindFaultIdx, setBlindFaultIdx] = useState(() => Math.floor(Math.random() * tree.faults.length));
  const [performedTests, setPerformedTests] = useState<string[]>([]);
  const [submittedFaultId, setSubmittedFaultId] = useState<string | null>(null);

  const pickRandomFaultIdx = (len: number, exclude?: number) => {
    if (len <= 1) return 0;
    let next = Math.floor(Math.random() * len);
    if (exclude !== undefined && next === exclude) {
      next = (exclude + 1 + Math.floor(Math.random() * (len - 1))) % len;
    }
    return next;
  };

  const resetForTree = (nextTree: TroubleshootingTree, nextMode = simMode) => {
    setHistory([]);
    setCurrentTarget(nextTree.tree.start);
    setPerformedTests([]);
    setSubmittedFaultId(null);
    if (nextMode === 'blind') {
      setBlindFaultIdx(pickRandomFaultIdx(nextTree.faults.length));
    }
  };

  const handleSelectTree = (id: string) => {
    playDetent();
    onChangeTreeId(id);
    if (id === tree.id) resetForTree(tree);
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
  // Equivalent observations determine the evidence score, regardless of how they are worded in translation.
  const source = treeEditions[tree.id].source;
  const evidence = source.tests.filter(test => performedTests.includes(test.id));
  const consistent = source.faults.filter(f => evidence.every(({outcomes, normal}) =>
    (outcomes[f.id] ?? normal) === (outcomes[hiddenFault.id] ?? normal)));
  const [focusNode, setFocusNode] = useState(false);
  const totalCost = performedTests.reduce((acc, tid) => acc + (testMap[tid]?.cost ?? 1), 0);

  // Build Live @xyflow/react Decision Tree Topology via BFS Layering
  const { flowNodes, flowEdges } = useMemo(() => {
    const visitedIds = new Set<string>([tree.tree.start, ...history.map((h) => h.nodeId), currentTarget]);
    const visitedEdgeKeys = new Set<string>(history.map((h) => `${h.nodeId}->${h.nextId}`));

    const depthMap = new Map<string, number>();
    const queue: string[] = [tree.tree.start];
    depthMap.set(tree.tree.start, 0);

    while (queue.length > 0) {
      const id = queue.shift();
      if (id === undefined) break;
      const d = depthMap.get(id) ?? 0;
      if (id.startsWith('f:')) continue;
      const n = tree.tree.nodes[id];
      if (!n) continue;
      for (const br of n.branches) {
        if (!depthMap.has(br.next)) {
          depthMap.set(br.next, d + 1);
          queue.push(br.next);
        }
      }
    }

    const byDepth = new Map<number, string[]>();
    for (const [id, d] of depthMap.entries()) {
      const list = byDepth.get(d) ?? [];
      list.push(id);
      byDepth.set(d, list);
    }

    const rfNodes: Node[] = [];
    const rfEdges: Edge[] = [];

    const NODE_W = 205;
    const COL_GAP = 248;
    const ROW_GAP = 132;

    for (const [depth, ids] of [...byDepth.entries()].sort((a, b) => a[0] - b[0])) {
      const rowOffset = -((ids.length - 1) * COL_GAP) / 2;
      ids.forEach((id, colIdx) => {
        const isFault = id.startsWith('f:');
        const isCurr = id === currentTarget;
        const isVis = visitedIds.has(id);
        const nodeObj = !isFault ? tree.tree.nodes[id] : null;
        const testObj = nodeObj ? testMap[nodeObj.test] : null;
        const faultObj = isFault ? faultMap[id.slice(2)] : null;

        const title = isFault
          ? faultObj?.title ?? id
          : testObj?.title ?? id;
        const labelsForFlow = zh ? INSTRUMENT_LABELS : INSTRUMENT_LABELS_EN;
        const badge = isFault
          ? 'ROOT CAUSE'
          : labelsForFlow[testObj?.instrument ?? 'other'];

        rfNodes.push({
          id,
          position: { x: 240 + rowOffset + colIdx * COL_GAP, y: 20 + depth * ROW_GAP },
          data: {
            label: (
              <div className="ts-rf-node">
                <div className="ts-rf-node-top mono">
                  <span
                    style={{
                      color: isCurr
                        ? 'var(--accent-ink)'
                        : isFault && isVis
                          ? 'var(--emerald)'
                          : isVis
                            ? 'var(--emerald)'
                            : 'var(--ink-3)',
                    }}
                  >
                    {isCurr ? (zh ? '● 当前' : '● Active') : isVis ? (zh ? '✓ 已走' : '✓ Done') : badge}
                  </span>
                  <span style={{ color: 'var(--ink-3)' }}>{isFault ? (zh ? '根因' : 'Root') : `L${depth + 1}`}</span>
                </div>
                <div className="ts-rf-node-title">{shorten(title, 26)}</div>
              </div>
            ),
          },
          style: {
            width: NODE_W,
            padding: '8px 10px',
            borderRadius: 4,
            border: isCurr
              ? '2px solid var(--accent)'
              : isFault && isVis
                ? '2px solid var(--emerald)'
                : isVis
                  ? '1.5px solid var(--emerald)'
                  : '1px solid var(--rule-strong)',
            background: isCurr
              ? 'var(--accent-soft)'
              : isFault && isVis
                ? 'var(--emerald-soft)'
                : isVis
                  ? 'var(--sheet)'
                  : 'var(--paper)',
            opacity: isCurr || isVis ? 1 : 0.62,
            color: 'var(--ink)',
            cursor: isVis && !isFault ? 'pointer' : 'default',
          },
        });

        if (nodeObj) {
          nodeObj.branches.forEach((br, bi) => {
            const eKey = `${id}->${br.next}`;
            const isTaken = visitedEdgeKeys.has(eKey);
            const isFromCurr = id === currentTarget;
            rfEdges.push({
              id: `${eKey}-${bi}`,
              source: id,
              target: br.next,
              label: shorten(br.when, 14),
              labelStyle: {
                fontSize: 10,
                fontWeight: isTaken || isFromCurr ? 700 : 500,
                fill: isTaken ? 'var(--emerald)' : isFromCurr ? 'var(--accent-ink)' : 'var(--ink-3)',
              },
              labelBgStyle: {
                fill: 'var(--sheet)',
                fillOpacity: 0.9,
              },
              animated: isTaken || isFromCurr,
              markerEnd: {
                type: MarkerType.ArrowClosed,
                width: 13,
                height: 13,
                color: isTaken ? 'var(--emerald)' : isFromCurr ? 'var(--accent)' : 'var(--rule-strong)',
              },
              style: {
                stroke: isTaken ? 'var(--emerald)' : isFromCurr ? 'var(--accent)' : 'var(--rule-strong)',
                strokeWidth: isTaken ? 2.4 : isFromCurr ? 1.8 : 1.1,
                opacity: isTaken || isFromCurr ? 1 : 0.55,
              },
            });
          });
        }
      });
    }

    return { flowNodes: rfNodes, flowEdges: rfEdges };
  }, [tree, history, currentTarget, testMap, faultMap, zh]);

  const treeChoices = TS_TREES.map(t => zh ? t : treeEditions[t.id].english ?? t);
  return (
    <div className="ts-shell">
      {/* Top Tree Selector + Mode Switcher */}
      <div className="ts-toolbar">
        <div className="ts-head-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <GitBranch size={16} className="icon-accent" />
            <span className="mono" style={{ fontSize: 12, color: 'var(--ink-2)', fontWeight: 700 }}>
              {tree.id} · {tree.appliesTo} · {pick(`${tree.faults.length} causes / ${tree.tests.length} tests`, `${tree.faults.length} 类根因 / ${tree.tests.length} 项检测`)}
            </span>
          </div>
          <SlidingSegmented
            layoutGroupId="ts-mode-seg"
            className="seg-sm"
            ariaLabel={pick('Troubleshooting mode', '排故模拟模式')}
            value={simMode}
            options={[
              { value: 'guided', label: pick('Mode A · Guided tree + live map', '模式 A · 引导决策 + 实时拓扑图') },
              { value: 'blind', label: pick('Mode B · Blind diagnostic test', '模式 B · 随机盲测考场') },
            ]}
            onChange={switchMode}
          />
        </div>

        <label className="ts-tree-picker">
          {pick('Choose a symptom', '选择排故症状')} · {treeChoices.length}
          <select value={tree.id} onChange={event => handleSelectTree(event.currentTarget.value)}>
            {treeChoices.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
          </select>
        </label>
        <div className="ts-tree-pills pill-row">
          {treeChoices.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`chip ${t.id === tree.id ? 'is-on' : ''}`}
              aria-pressed={t.id === tree.id}
              onClick={() => handleSelectTree(t.id)}
            >
              {t.title}
            </button>
          ))}
        </div>
      </div>

      {/* Symptom & Safety Header */}
      <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--rule)' }}>
        <h2 style={{ fontSize: 22, fontWeight: 720, margin: '0 0 6px', letterSpacing: '-0.012em' }}>
          {pick('Symptom: ', '症状：')}{tree.title}
        </h2>
        <p style={{ margin: '0 0 12px', color: 'var(--ink-2)', maxWidth: '76ch' }}>{tree.symptoms}</p>

        <div className="loto" style={{ margin: 0 }}>
          <div className="loto-tag">
            <ShieldAlert size={14} /> {pick('Safety red lines', '安全铁律')}
          </div>
          <div>
            {tree.safety.map((s, idx) => (
              <p key={s} style={{ margin: idx === tree.safety.length - 1 ? 0 : '0 0 4px' }}>
                {idx + 1}. {s}
              </p>
            ))}
          </div>
        </div>
      </div>

      {/* MODE A: Guided Decision Tree + Live React Flow Decision Topology */}
      {simMode === 'guided' && (
        <div className="ts-workspace-grid">
          <div className="ts-step-pane">
            {history.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: 'var(--ink-3)', fontWeight: 600 }}>{pick('Path taken:', '已走路径：')}</span>
                {history.map((h, idx) => (
                  <span key={h.nodeId} className="tag">
                    {idx + 1}. {shorten(tree.tree.nodes[h.nodeId].branches[h.branch].when, 18)}
                  </span>
                ))}
                <button
                  type="button"
                  className="btn btn-sm btn-quiet"
                  onClick={() => {
                    playDetent();
                    const prev = history[history.length - 1];
                    setHistory((h) => h.slice(0, -1));
                    setCurrentTarget(prev.nodeId);
                  }}
                >
                  <Undo2 size={13} /> {pick('Back', '上一步')}
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-quiet"
                  onClick={() => {
                    playDetent();
                    resetForTree(tree, 'guided');
                  }}
                >
                  <RotateCcw size={13} /> {pick('Reset', '重置')}
                </button>
              </div>
            )}

            <AnimatePresence mode="wait">
              {!isLeafFault && activeNode && activeGuidedTest && (
                <motion.div
                  key={currentTarget}
                  className="q-plate"
                  style={{ margin: 0, borderRadius: 4 }}
                  initial={reduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                >
                  <div className="q-plate-hdr">
                    <span className="mono" style={{ color: 'var(--cobalt)', fontWeight: 700, fontSize: 12.5 }}>
                      STEP {String(history.length + 1).padStart(2, '0')} · {instLabels[activeGuidedTest.instrument]}
                      {activeGuidedTest.mode ? ` (${activeGuidedTest.mode})` : ''}
                    </span>
                    <span className={`tag ${activeGuidedTest.live ? 'tag-alarm' : ''}`}>
                      {activeGuidedTest.live ? pick('LIVE MEASURE', '带电测量 LIVE') : pick('LOTO OFF-LINE', '断电离线 LOTO')}
                    </span>
                  </div>

                  <h3 style={{ fontSize: 19, fontWeight: 720, margin: '4px 0 8px' }}>{activeGuidedTest.title}</h3>
                  <p style={{ fontSize: 14, color: 'var(--ink-2)', margin: '0 0 12px' }}>
                    <strong>{pick('Why check this first: ', '为什么先测这一步：')}</strong>
                    {activeNode.why}
                  </p>
                  <div
                    style={{
                      padding: '10px 12px',
                      background: 'var(--sunken)',
                      border: '1px solid var(--rule)',
                      borderRadius: 4,
                      fontSize: 13.5,
                      marginBottom: 14,
                    }}
                  >
                    <div>
                      <strong>{pick('How to test: ', '标准测法：')}</strong>
                      {activeGuidedTest.how}
                    </div>
                    <div style={{ marginTop: 4, color: 'var(--emerald)' }}>
                      <strong>{pick('Normal baseline: ', '正常基准读数：')}</strong>
                      {activeGuidedTest.normal}
                    </div>
                    {activeGuidedTest.safety && (
                      <div style={{ marginTop: 4, color: 'var(--vermilion)' }}>
                        <strong>{pick('Safety precaution: ', '带电防护：')}</strong>
                        {activeGuidedTest.safety}
                      </div>
                    )}
                  </div>

                  <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink-3)', marginBottom: 8 }}>
                    {pick('Pick the branch matching your site reading:', '根据现场实测结果选择分支：')}
                  </div>
                  <div className="opt-list">
                    {activeNode.branches.map((br,branch) => (
                      <button
                        key={`${currentTarget}:${branch}:${br.next}`}
                        type="button"
                        className="opt-row ts-branch-btn"
                        style={{ justifyContent: 'space-between', borderRadius: 4 }}
                        onClick={() => {
                          if (br.next.startsWith('f:')) playStamp();
                          else playDetent();
                          setHistory((h) => [...h, { nodeId: currentTarget, nextId: br.next, branch }]);
                          setCurrentTarget(br.next);
                        }}
                      >
                        <span>{br.when}</span>
                        <span className="mono" style={{ fontSize: 12, color: 'var(--accent-ink)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          {br.next.startsWith('f:') ? pick('Lock cause', '锁定根因') : pick('Next', '下一步')} <ArrowRight size={13} />
                        </span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {isLeafFault && leafFault && (
                <motion.div
                  key={currentTarget}
                  className="q-plate"
                  style={{ margin: 0, borderColor: 'var(--emerald)', borderWidth: 1.5, borderRadius: 4 }}
                  initial={reduced ? false : { opacity: 0, scale: 0.985 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduced ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                >
                  <div className="q-plate-hdr">
                    <span className="mono" style={{ color: 'var(--emerald)', fontWeight: 700, fontSize: 12.5, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <CheckCircle2 size={14} /> {pick(`Root cause locked · Likelihood ${leafFault.likelihood.toUpperCase()}`, `根因已锁定 · 概率 ${leafFault.likelihood.toUpperCase()}`)}
                    </span>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => {
                        playDetent();
                        resetForTree(tree, 'guided');
                      }}
                    >
                      <RotateCcw size={13} /> {pick('Restart tree', '重新推演')}
                    </button>
                  </div>
                  <h3 style={{ fontSize: 21, fontWeight: 740, margin: '6px 0 10px' }}>{leafFault.title}</h3>
                  <p style={{ margin: '0 0 12px', color: 'var(--ink-2)' }}>
                    <strong>{pick('How it happens: ', '机理剖析：')}</strong>
                    {leafFault.explanation}
                  </p>
                  <div className="verdict-box is-ok" style={{ marginBottom: 14 }}>
                    <div className="verdict-title">
                      <Wrench size={14} /> {pick('Site repair & return-to-service standard', '现场处置与根治规范')}
                    </div>
                    <p className="verdict-sub">{leafFault.fix}</p>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                    <span style={{ fontSize: 12.5, color: 'var(--ink-3)' }}>{pick('Linked topics:', '关联精读卡：')}</span>
                    {leafFault.kps.map((kid) => (
                      <button key={kid} type="button" className="inline-ref" onClick={() => onOpenKp(kid)}>
                        {(zh ? KP_BY_ID[kid]?.title : articles[kid]?.english?.title ?? KP_BY_ID[kid]?.title) || kid}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Pane: Live @xyflow/react Decision Topology */}
          <div className="ts-graph-pane">
            <div className="ts-graph-hdr">
              <button type="button" className="btn btn-sm" aria-pressed={focusNode}
                onClick={() => setFocusNode(!focusNode)}>{focusNode ? pick('Full tree', '查看全树') : pick('Zoom active node', '放大当前节点')}</button>
              <div className="ts-graph-legend">
                <span><i className="ts-graph-dot" style={{ background: 'var(--accent)' }} /> {pick('Current', '当前')}</span>
                <span><i className="ts-graph-dot" style={{ background: 'var(--emerald)' }} /> {pick('Visited', '已走路径')}</span>
                <span><i className="ts-graph-dot" style={{ background: 'var(--rule-strong)' }} /> {pick('Branch', '待测分支')}</span>
              </div>
            </div>
            <div className="ts-graph-canvas">
              <ReactFlow
                key={focusNode ? currentTarget : tree.id}
                nodes={flowNodes}
                edges={flowEdges}
                fitView
                fitViewOptions={{ padding: 0.22, nodes: focusNode ? [{ id: currentTarget }] : undefined }}
                minZoom={0.1}
                maxZoom={1.5}
                nodesDraggable={false}
                nodesConnectable={false}
                onNodeClick={(_, node) => {
                  const histIdx = history.findIndex((h) => h.nodeId === node.id);
                  if (histIdx >= 0) {
                    playDetent();
                    setHistory((h) => h.slice(0, histIdx));
                    setCurrentTarget(node.id);
                  }
                }}
              >
                <Background gap={20} size={1} color="var(--rule)" />
                <Controls showInteractive={false} />
              </ReactFlow>
            </div>
          </div>
        </div>
      )}

      {/* MODE B: Blind Troubleshooting Simulator */}
      {simMode === 'blind' && (
        <div className="lab-split" style={{ minHeight: 460 }}>
          <div className="lab-canvas-pane">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
              <h3 style={{ margin: 0, fontSize: 17 }}>
                {pick('Choose test steps (', '自选测量步骤（已执行 ')}<span className="mono"><LiveNum value={performedTests.length} /></span>{pick(' logged · effort cost ', ' 步 · 工时成本 ')}
                <span className="mono"><LiveNum value={totalCost} /></span> pt{pick(')', '）')}
              </h3>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  playDetent();
                  setPerformedTests([]);
                  setSubmittedFaultId(null);
                  setBlindFaultIdx((prev) => pickRandomFaultIdx(tree.faults.length, prev));
                }}
              >
                <Shuffle size={13} /> {pick('Draw next hidden fault', '随机抽取下一例故障')}
              </button>
            </div>

            <div style={{ display: 'grid', gap: 8 }}>
              {tree.tests.map((t, index) => {
                const done = performedTests.includes(t.id);
                const original = source.tests[index];
                const result = t.outcomes[hiddenFault.id] ?? t.normal;
                const hasAbnormality = (original.outcomes[hiddenFault.id] ?? original.normal) !== original.normal;
                const reading = hasAbnormality ? result : pick(`Normal (${t.normal})`, `正常（${t.normal}）`);
                return (
                  <div
                    key={t.id}
                    style={{
                      border: '1px solid var(--rule-strong)',
                      borderRadius: 4,
                      background: done ? 'var(--sheet)' : 'var(--paper)',
                      padding: '10px 14px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                      <div>
                        <span className="mono" style={{ fontSize: 11.5, color: 'var(--cobalt)', marginRight: 8 }}>
                          [{instLabels[t.instrument]}]
                        </span>
                        <strong>{t.title}</strong>
                      </div>
                      <button
                        type="button"
                        className={`btn btn-sm mono ${done ? 'btn-on' : ''}`}
                        disabled={done || submittedFaultId !== null}
                        onClick={() => {
                          if (hasAbnormality) playAlarm();
                          else playDetent();
                          setPerformedTests((prev) => [...prev, t.id]);
                        }}
                      >
                        {done ? pick('Tested', '已测量') : pick(`Test (+${t.cost}pt)`, `测量 (+${t.cost}pt)`)}
                      </button>
                    </div>
                    {done && (
                      <div
                        className="mono"
                        style={{
                          marginTop: 8,
                          padding: '8px 10px',
                          borderRadius: 3,
                          background: hasAbnormality ? 'var(--amber-soft)' : 'var(--emerald-soft)',
                          color: hasAbnormality ? 'var(--amber)' : 'var(--emerald)',
                          fontSize: 12.5,
                        }}
                      >
                        {pick('Observed:', '实测反馈：')}{reading}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <aside className="lab-dmm-pane">
            <h3 style={{ margin: 0, fontSize: 17 }}>{pick('Submit your final root cause', '提交你的最终故障诊断判决')}</h3>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-3)' }}>
              {pick(`Candidates matching logged tests: ${consistent.length} / ${tree.faults.length}. Test to eliminate candidates rather than guessing.`, `与已测记录相符的候选：${consistent.length} / ${tree.faults.length}。先找能区分候选的测点，不按故障名猜测。`)}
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
                    disabled={submittedFaultId !== null || !performedTests.length}
                    className={`opt-row ${isRight ? 'correct' : isWrongPick ? 'wrong' : ''}`}
                    style={{ borderRadius: 4 }}
                    onClick={() => {
                      if (f.id === hiddenFault.id) playStamp();
                      else playAlarm();
                      setSubmittedFaultId(f.id);
                    }}
                  >
                    <span>{f.title}</span>
                  </button>
                );
              })}
            </div>

            {submittedFaultId && (
              <div className={`verdict-box ${submittedFaultId === hiddenFault.id ? 'is-ok' : 'is-alarm'}`}>
                <div className="verdict-title">
                  {submittedFaultId === hiddenFault.id
                    ? pick(`Spot on! Total test cost ${totalCost} pt`, `诊断精准命中！耗时成本 ${totalCost} pt`)
                    : pick(`Misdiagnosed! Actual fault: ${hiddenFault.title}`, `误判换件！本例真实故障是：${hiddenFault.title}`)}
                </div>
                <p className="verdict-sub">{hiddenFault.explanation}</p>
                <p>{pick(`Evidence score ${Math.round((submittedFaultId === hiddenFault.id ? 60 : 0) + 40 / consistent.length)} / 100 · 60 pts cause + 40 / consistent candidates.`, `证据得分 ${Math.round((submittedFaultId === hiddenFault.id ? 60 : 0) + 40 / consistent.length)} / 100 · 根因 60 分，排除证据 40 分按剩余候选数折算。`)}</p>
                <ol>{performedTests.map(id => <li key={id}>{testMap[id]?.title}: {testMap[id]?.outcomes[hiddenFault.id] ?? testMap[id]?.normal}</li>)}</ol>
                <p className="verdict-sub">
                  <strong>{pick('Standard fix: ', '标准修复：')}</strong>
                  {hiddenFault.fix}
                </p>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  style={{ marginTop: 10 }}
                  onClick={() => {
                    playDetent();
                    setPerformedTests([]);
                    setSubmittedFaultId(null);
                    setBlindFaultIdx((prev) => pickRandomFaultIdx(tree.faults.length, prev));
                  }}
                >
                  <Shuffle size={13} /> {pick('Next blind fault', '再抽一例盲测')}
                </button>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
};
