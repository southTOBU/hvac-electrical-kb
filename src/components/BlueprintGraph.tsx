import React, { useMemo, useRef, useState } from 'react';
import { DOMAINS, KP_BY_ID, KP_LIST } from '../data/contentStore';
import { KnowledgePoint } from '../types';

interface BlueprintGraphProps {
  selectedKpId: string;
  readKps: Set<string>;
  onFocusKp: (kpId: string) => void;
  onOpenKpArticle: (kpId: string) => void;
}

export const BlueprintGraph: React.FC<BlueprintGraphProps> = ({
  selectedKpId,
  readKps,
  onFocusKp,
  onOpenKpArticle,
}) => {
  const [domainFilter, setDomainFilter] = useState<string>('all');
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  const visibleKps = useMemo(() => {
    if (domainFilter === 'all') return KP_LIST;
    const inDom = new Set(KP_LIST.filter((k) => k.domain === domainFilter).map((k) => k.id));
    // Also include immediate prereqs & dependents so cross-domain bridges remain visible!
    const expanded = new Set(inDom);
    for (const id of inDom) {
      const k = KP_BY_ID[id];
      if (!k) continue;
      k.prereqs.forEach((p) => expanded.add(p));
      k.dependents.forEach((d) => expanded.add(d));
    }
    return KP_LIST.filter((k) => expanded.has(k.id));
  }, [domainFilter]);

  const layout = useMemo(() => {
    const cols: Record<number, KnowledgePoint[]> = {};
    for (const kp of visibleKps) {
      const l = kp.dagLayer;
      if (!cols[l]) cols[l] = [];
      cols[l].push(kp);
    }
    const colKeys = Object.keys(cols)
      .map(Number)
      .sort((a, b) => a - b);

    const NODE_W = 166;
    const NODE_H = 44;
    const COL_GAP = 224;
    const ROW_GAP = 56;

    let maxRows = 1;
    for (const c of colKeys) {
      maxRows = Math.max(maxRows, cols[c].length);
    }

    const posMap: Record<string, { x: number; y: number; kp: KnowledgePoint }> = {};
    colKeys.forEach((colIdx, ci) => {
      const list = cols[colIdx];
      list.forEach((kp, ri) => {
        posMap[kp.id] = {
          x: 28 + ci * COL_GAP,
          y: 26 + ri * ROW_GAP,
          kp,
        };
      });
    });

    const width = Math.max(920, 60 + colKeys.length * COL_GAP);
    const height = Math.max(440, 56 + maxRows * ROW_GAP);

    const edges: { from: string; to: string }[] = [];
    for (const kp of visibleKps) {
      for (const pre of kp.prereqs) {
        if (posMap[pre] && posMap[kp.id]) {
          edges.push({ from: pre, to: kp.id });
        }
      }
    }

    return { posMap, edges, width, height, NODE_W, NODE_H };
  }, [visibleKps]);

  const selectedKp = KP_BY_ID[selectedKpId] ?? KP_LIST[0];
  const upstreamSet = useMemo(() => new Set(selectedKp?.prereqs ?? []), [selectedKp]);
  const downstreamSet = useMemo(() => new Set(selectedKp?.dependents ?? []), [selectedKp]);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 1.12 : 0.89;
    setZoom((z) => Math.min(2.2, Math.max(0.45, Number((z * delta).toFixed(2)))));
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('.kg-node-g')) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setPan({ x: dragRef.current.origX + dx, y: dragRef.current.origY + dy });
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  return (
    <section className="atlas-split" aria-label="交互式知识体系工程图谱">
      <div className="atlas-main">
        <div className="atlas-bar">
          <div className="pill-row" role="tablist" aria-label="按知识领域筛选图谱">
            <button
              type="button"
              className={`filter-pill ${domainFilter === 'all' ? 'active' : ''}`}
              onClick={() => {
                setDomainFilter('all');
                resetView();
              }}
            >
              全库 91 节点总图
            </button>
            {DOMAINS.map((d) => (
              <button
                key={d.id}
                type="button"
                className={`filter-pill ${domainFilter === d.id ? 'active' : ''}`}
                onClick={() => {
                  setDomainFilter(d.id);
                  resetView();
                }}
              >
                {d.title}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
            <span className="mono" style={{ fontSize: 11.5, color: 'var(--ink-3)', marginRight: 4 }}>
              滚轮缩放 · 拖拽平移 ({Math.round(zoom * 100)}%)
            </span>
            <button
              type="button"
              className="bp-btn"
              style={{ minHeight: 30, padding: '0 9px' }}
              onClick={() => setZoom((z) => Math.min(2.2, Number((z * 1.18).toFixed(2))))}
              aria-label="放大图谱"
            >
              +
            </button>
            <button
              type="button"
              className="bp-btn"
              style={{ minHeight: 30, padding: '0 9px' }}
              onClick={() => setZoom((z) => Math.max(0.45, Number((z * 0.84).toFixed(2))))}
              aria-label="缩小图谱"
            >
              -
            </button>
            <button
              type="button"
              className="bp-btn"
              style={{ minHeight: 30, padding: '0 9px' }}
              onClick={resetView}
            >
              复位
            </button>
          </div>
        </div>

        <div
          className="graph-viewport"
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          <svg width="100%" height="100%" viewBox="0 0 1000 460">
            <defs>
              <marker
                id="dagArrow"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="5.5"
                markerHeight="5.5"
                orient="auto"
              >
                <path d="M0 1L10 5L0 9z" fill="currentColor" opacity="0.45" />
              </marker>
              <marker
                id="dagArrowHi"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path d="M0 1L10 5L0 9z" fill="var(--cobalt)" />
              </marker>
            </defs>

            <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
              {/* Orthogonal Blueprint Edges */}
              {layout.edges.map((e) => {
                const p1 = layout.posMap[e.from];
                const p2 = layout.posMap[e.to];
                if (!p1 || !p2) return null;
                const x1 = p1.x + layout.NODE_W;
                const y1 = p1.y + layout.NODE_H / 2;
                const x2 = p2.x;
                const y2 = p2.y + layout.NODE_H / 2;
                const midX = x1 + (x2 - x1) * 0.52;
                const isHi = e.from === selectedKpId || e.to === selectedKpId;
                return (
                  <path
                    key={`${e.from}->${e.to}`}
                    d={`M ${x1} ${y1} H ${midX} V ${y2} H ${x2}`}
                    fill="none"
                    stroke={isHi ? 'var(--cobalt)' : 'currentColor'}
                    strokeOpacity={isHi ? 0.95 : 0.22}
                    strokeWidth={isHi ? 1.8 : 1.1}
                    markerEnd={isHi ? 'url(#dagArrowHi)' : 'url(#dagArrow)'}
                  />
                );
              })}

              {/* DAG Knowledge Nodes */}
              {Object.values(layout.posMap).map(({ x, y, kp }) => {
                const isSelected = kp.id === selectedKpId;
                const isUp = upstreamSet.has(kp.id);
                const isDown = downstreamSet.has(kp.id);
                const isRead = readKps.has(kp.id);

                let fill = 'var(--sheet)';
                let stroke = 'var(--rule-strong)';
                let sw = 1;
                if (isSelected) {
                  fill = 'var(--cobalt-soft)';
                  stroke = 'var(--cobalt)';
                  sw = 2.2;
                } else if (isUp) {
                  stroke = 'var(--amber)';
                  sw = 1.6;
                } else if (isDown) {
                  stroke = 'var(--emerald)';
                  sw = 1.6;
                }

                return (
                  <g
                    key={kp.id}
                    className="kg-node-g"
                    transform={`translate(${x}, ${y})`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => onFocusKp(kp.id)}
                    onDoubleClick={() => onOpenKpArticle(kp.id)}
                  >
                    <rect
                      width={layout.NODE_W}
                      height={layout.NODE_H}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={sw}
                    />
                    <text
                      x={8}
                      y={15}
                      fontSize={9.5}
                      fontFamily="var(--font-mono)"
                      fill={isSelected ? 'var(--cobalt)' : 'var(--ink-3)'}
                    >
                      {kp.id}
                      {kp.questions.length > 0 ? ` · ${kp.questions.length}题` : ''}
                      {isRead ? ' ✓' : ''}
                    </text>
                    <text
                      x={8}
                      y={33}
                      fontSize={12}
                      fontWeight={isSelected ? 700 : 600}
                      fill="currentColor"
                    >
                      {kp.title.length > 11 ? kp.title.slice(0, 11) + '…' : kp.title}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
        </div>
      </div>

      {/* Right Selected Node Blueprint Inspector */}
      <aside className="atlas-inspector">
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <span className="mono" style={{ fontSize: 12, color: 'var(--cobalt)', fontWeight: 700 }}>
              {selectedKp.id} · L{selectedKp.level}
            </span>
            {selectedKp.safety === 'high' && (
              <span
                className="mono"
                style={{
                  fontSize: 11,
                  padding: '1px 6px',
                  background: 'var(--vermilion-soft)',
                  color: 'var(--vermilion)',
                  border: '1px solid var(--vermilion)',
                }}
              >
                高危安全提示
              </span>
            )}
          </div>

          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, margin: '4px 0 10px', lineHeight: 1.3 }}>
            {selectedKp.title}
          </h2>
          <p style={{ fontSize: 14, color: 'var(--ink-2)', margin: '0 0 14px' }}>{selectedKp.summary}</p>

          <div style={{ borderTop: '1px solid var(--rule)', paddingTop: 12, fontSize: 12.5 }}>
            <div style={{ marginBottom: 8 }}>
              <strong style={{ color: 'var(--amber)' }}>上游前置知识 ({selectedKp.prereqs.length})：</strong>
              {selectedKp.prereqs.length === 0 ? (
                <span style={{ color: 'var(--ink-3)' }}>零基础起点模块</span>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
                  {selectedKp.prereqs.map((pid) => (
                    <button key={pid} type="button" className="kp-mini-btn" onClick={() => onFocusKp(pid)}>
                      {KP_BY_ID[pid]?.title || pid}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div style={{ marginBottom: 8 }}>
              <strong style={{ color: 'var(--emerald)' }}>下游延伸知识 ({selectedKp.dependents.length})：</strong>
              {selectedKp.dependents.length === 0 ? (
                <span style={{ color: 'var(--ink-3)' }}>终端综合应用节点</span>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
                  {selectedKp.dependents.slice(0, 6).map((did) => (
                    <button key={did} type="button" className="kp-mini-btn" onClick={() => onFocusKp(did)}>
                      {KP_BY_ID[did]?.title || did}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div style={{ color: 'var(--ink-3)', marginTop: 8 }}>
              挂载真题：<strong className="mono">{selectedKp.questions.length}</strong> 道 · 关联排故树：
              <strong className="mono">{selectedKp.troubleshootingIds.length}</strong> 棵
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="bp-btn primary"
            style={{ flex: 1 }}
            onClick={() => onOpenKpArticle(selectedKp.id)}
          >
            打开图典精读与随堂题
          </button>
        </div>
      </aside>
    </section>
  );
};
