import type React from 'react';
import { useMemo, useState } from 'react';
import {
  Background,
  Controls,
  type Edge,
  MarkerType,
  MiniMap,
  type Node,
  ReactFlow,
} from '@xyflow/react';
import { ArrowRight, CheckCircle2, Network } from 'lucide-react';
import { articles, DOMAINS, filterKpsByTrack, KP_BY_ID, KP_LIST } from '../data/contentStore';
import { useLanguage } from '../language';
import type { KnowledgePoint, TrackFilter } from '../types';

interface BlueprintGraphProps {
  selectedKpId: string;
  readKps: Set<string>;
  trackFilter: TrackFilter;
  onFocusKp: (kpId: string) => void;
  onOpenKpArticle: (kpId: string) => void;
}

export const BlueprintGraph: React.FC<BlueprintGraphProps> = ({
  selectedKpId,
  readKps,
  trackFilter,
  onFocusKp,
  onOpenKpArticle,
}) => {
  const { zh, pick } = useLanguage();
  const [domainFilter, setDomainFilter] = useState<string>('mind');
  const titleOf = (kp: KnowledgePoint) => (zh ? kp.title : articles[kp.id]?.english?.title ?? kp.title);
  const summaryOf = (kp: KnowledgePoint) => (zh ? kp.summary : articles[kp.id]?.english?.summary ?? kp.summary);
  const domainOf = (kp: KnowledgePoint) => (zh ? kp.domainTitle : articles[kp.id]?.english?.domainTitle ?? kp.domainTitle);

  const visibleKps = useMemo(() => {
    const base = filterKpsByTrack(KP_LIST, trackFilter);
    if (domainFilter === 'all') return base;
    const inDom = new Set(base.filter((k) => k.domain === domainFilter).map((k) => k.id));
    const expanded = new Set(inDom);
    for (const id of inDom) {
      const k = KP_BY_ID[id];
      if (!k) continue;
      for (const p of k.prereqs) expanded.add(p);
      for (const d of k.dependents) expanded.add(d);
    }
    return KP_LIST.filter((k) => expanded.has(k.id));
  }, [domainFilter, trackFilter]);

  const { nodes, edges } = useMemo(() => {
    const cols: Record<number, KnowledgePoint[]> = {};
    for (const kp of visibleKps) {
      const l = kp.dagLayer;
      if (!cols[l]) cols[l] = [];
      cols[l].push(kp);
    }
    const colKeys = Object.keys(cols)
      .map(Number)
      .sort((a, b) => a - b);

    const visibleIds = new Set(visibleKps.map((k) => k.id));
    const rfNodes: Node[] = [];

    colKeys.forEach((colIdx, ci) => {
      cols[colIdx].forEach((kp, ri) => {
        const isSel = kp.id === selectedKpId;
        const isDone = readKps.has(kp.id);
        const isS = kp.priority === 'S';
        rfNodes.push({
          id: kp.id,
          position: { x: 24 + ci * 248, y: 24 + ri * 78 },
          data: {
            label: (
              <div className="rf-kp-node">
                <div className="rf-kp-top">
                  <span className="mono">{kp.id}</span>
                  <span>
                    {isDone ? '✓' : isS ? 'S' : ''}
                  </span>
                </div>
                <div className="rf-kp-title">{zh ? kp.title : articles[kp.id]?.english?.title ?? kp.title}</div>
              </div>
            ),
          },
          style: {
            width: 204,
            padding: '8px 10px',
            borderRadius: 4,
            border: isSel
              ? '2px solid var(--cobalt)'
              : isDone
                ? '1.5px solid var(--emerald)'
                : isS
                  ? '1.5px solid var(--amber)'
                  : '1px solid var(--rule-strong)',
            background: isSel
              ? 'var(--cobalt-soft)'
              : isDone
                ? 'var(--emerald-soft)'
                : 'var(--sheet)',
            color: 'var(--ink)',
            fontSize: 12,
            cursor: 'pointer',
          },
        });
      });
    });

    const rfEdges: Edge[] = [];
    for (const kp of visibleKps) {
      for (const pre of kp.prereqs) {
        if (visibleIds.has(pre)) {
          const isHot = pre === selectedKpId || kp.id === selectedKpId;
          rfEdges.push({
            id: `${pre}->${kp.id}`,
            source: pre,
            target: kp.id,
            animated: isHot,
            markerEnd: {
              type: MarkerType.ArrowClosed,
              width: 14,
              height: 14,
              color: isHot ? 'var(--cobalt)' : 'var(--rule-strong)',
            },
            style: {
              stroke: isHot ? 'var(--cobalt)' : 'var(--rule-strong)',
              strokeWidth: isHot ? 2 : 1.2,
            },
          });
        }
      }
    }

    return { nodes: rfNodes, edges: rfEdges };
  }, [visibleKps, selectedKpId, readKps, zh]);

  const activeKp = visibleKps.find(k => k.id === selectedKpId) ?? visibleKps[0];
  const DOMAIN_SHORT_EN: Record<string, string> = {
    safe: 'Safe & MEN', meter: 'Instruments', mind: 'Triage Mindset', ts: 'Fault Trees',
    fund: 'Fundamentals', prot: 'Protection', motor: 'Motors', comp: 'Compressors',
    ctrl: 'Control Gear', draw: 'Schematics', inv: 'VSDs', sens: 'Sensors & Bus',
    bas: 'BMS Controls', ref: 'Refrigeration', craft: 'Pipework', chiller: 'Chillers & Water',
    coldchain: 'Cold Chain',
  };

  return (
    <div className="atlas-page">
      <div className="atlas-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Network size={16} className="icon-accent" />
          <strong>{pick('Select any topic to inspect prerequisites and downstream unlocks', '选择知识点，查看先修和后续课程')}</strong>
        </div>
        <div className="pill-row" style={{ margin: 0 }}>
          <button
            type="button"
            className={`filter-pill ${domainFilter === 'all' ? 'active' : ''}`}
            onClick={() => setDomainFilter('all')}
          >
            {pick(`All (${KP_LIST.length})`, `全库 (${KP_LIST.length})`)}
          </button>
          {DOMAINS.map((d) => (
            <button
              key={d.id}
              type="button"
              className={`filter-pill ${domainFilter === d.id ? 'active' : ''}`}
              onClick={() => setDomainFilter(d.id)}
            >
              {zh ? d.title : DOMAIN_SHORT_EN[d.id] ?? d.title}
            </button>
          ))}
        </div>
      </div>

      <div className="atlas-split">
        <div className="atlas-canvas-host">
          <ReactFlow
            key={domainFilter}
            nodes={nodes}
            edges={edges}
            fitView
            minZoom={0.3}
            maxZoom={1.6}
            onNodeClick={(_, node) => onFocusKp(node.id)}
            onNodeDoubleClick={(_, node) => onOpenKpArticle(node.id)}
          >
            <Background gap={22} size={1} color="var(--rule)" />
            <Controls showInteractive={false} />
            <MiniMap
              nodeColor={(n) =>
                n.id === selectedKpId
                  ? '#004EC2'
                  : readKps.has(n.id)
                    ? '#0D724E'
                    : '#94A3B8'
              }
              maskColor="rgba(11, 31, 53, 0.12)"
            />
          </ReactFlow>
        </div>

        {activeKp && (
          <aside className="atlas-inspector">
            <div className="mono" style={{ fontSize: 12, color: 'var(--cobalt)', fontWeight: 700 }}>
              {activeKp.id} · {domainOf(activeKp)}
            </div>
            <h3 style={{ margin: '6px 0 8px', fontSize: 18 }}>{titleOf(activeKp)}</h3>
            <p style={{ margin: '0 0 12px', fontSize: 13.5, color: 'var(--ink-2)' }}>
              {summaryOf(activeKp)}
            </p>
            {activeKp.bilingualTerms.length > 0 && (
              <div className="term-chip-row" style={{ marginBottom: 12 }}>
                {activeKp.bilingualTerms.map((t) => (
                  <span key={t} className="term-chip mono">
                    {zh ? t : t.split(/[（(]|[\u4e00-\u9fff]/)[0]?.trim() || t}
                  </span>
                ))}
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 14, fontSize: 13 }}>
              <div>
                <strong>{pick('Prerequisites:', '前置依赖：')}</strong>
                {activeKp.prereqs.length
                  ? activeKp.prereqs.map((p) => KP_BY_ID[p] ? titleOf(KP_BY_ID[p]) : p).join(zh ? '、' : ', ')
                  : pick('Entry foundation', '起点基础节点')}
              </div>
              <div>
                <strong>{pick('Unlocks:', '后续解锁：')}</strong>
                {activeKp.dependents.length
                  ? activeKp.dependents.slice(0, 5).map((d) => KP_BY_ID[d] ? titleOf(KP_BY_ID[d]) : d).join(zh ? '、' : ', ')
                  : pick('Terminal site application', '终端实战应用')}
              </div>
              {readKps.has(activeKp.id) && (
                <div style={{ color: 'var(--emerald)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <CheckCircle2 size={14} /> {pick('Marked read', '已标记掌握')}
                </div>
              )}
            </div>
            <button
              type="button"
              className="bp-btn primary"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={() => onOpenKpArticle(activeKp.id)}
            >
              {pick('Open full topic & lab station', '进入同屏精读与联动实验台')} <ArrowRight size={14} />
            </button>
          </aside>
        )}
      </div>
    </div>
  );
};
