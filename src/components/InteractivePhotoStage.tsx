import { SchematicTarget } from './SchematicTarget';
import type React from 'react';
import { TransformComponent, TransformWrapper } from 'react-zoom-pan-pinch';
import { Eye, Maximize2, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import type { PhotoHotspot, PhotoSceneMeta } from '../data/realPlantHotspots';
import { useLanguage } from '../language';

export interface LivePhotoLampGlow {
  /** Center percentage [cx%, cy%] & radius % */
  cx: number;
  cy: number;
  r: number;
  color: string;
  label?: string;
}

export interface AnimatedWireOverlay {
  id: string;
  /** SVG path in 0..100 coordinate space */
  d: string;
  color: string;
  width?: number;
  label?: string;
  labelPos?: [number, number];
}

interface InteractivePhotoStageProps {
  scene: PhotoSceneMeta;
  hoveredId: string | null;
  selectedId: string | null;
  /** All IDs currently highlighted via cross-view linkage */
  linkedActiveIds: Set<string>;
  /** Current active Game Quest target hotspot ID (renders pulsing beacon '!') */
  questTargetId?: string | null;
  /** Completed hotspot IDs in current quest */
  completedHotspotIds?: Set<string>;
  /** Live glowing indicator dots directly ON the real photo (e.g. door green/red lamp, relay active) */
  liveGlows?: LivePhotoLampGlow[];
  /** Optional animated current path drawn right over real cabinet cables (X-Ray view) */
  wireOverlays?: AnimatedWireOverlay[];
  onHover: (id: string | null) => void;
  onSelect: (hotspot: PhotoHotspot) => void;
  onOpenLightbox?: () => void;
}

const TONE_COLOR: Record<NonNullable<PhotoHotspot['tone']>, string> = {
  cobalt: 'var(--diag-ctrl)',
  emerald: 'var(--diag-earth)',
  amber: 'var(--diag-amber)',
  vermilion: 'var(--diag-live)',
};

export const InteractivePhotoStage: React.FC<InteractivePhotoStageProps> = ({
  scene,
  hoveredId,
  selectedId,
  linkedActiveIds,
  questTargetId,
  completedHotspotIds,
  liveGlows = [],
  wireOverlays = [],
  onHover,
  onSelect,
  onOpenLightbox,
}) => {
  const { zh, pick } = useLanguage();
  const activeHotspot =
    scene.hotspots.find((h) => h.id === hoveredId) ??
    scene.hotspots.find((h) => h.id === selectedId) ??
    null;
  const sceneTitle = zh ? scene.title : scene.enTitle ?? scene.title;
  const sceneSubtitle = zh ? scene.subtitle : scene.enSubtitle ?? scene.subtitle;

  return (
    <div className="ips-card">
      <div className="ips-hdr">
        <div className="ips-hdr-txt">
          <strong className="ips-title">{sceneTitle}</strong>
          <span className="ips-sub">{sceneSubtitle} · {pick('Overlaid wires & lamps are simulated, not live energy proof.', '叠线与灯态为模拟，不代表现场带电状态。')}</span>
        </div>
        {onOpenLightbox && (
          <button
            type="button"
            className="btn btn-sm"
            onClick={onOpenLightbox}
            title={pick('Inspect full-res original photo', '全屏原图检查')}
          >
            <Maximize2 size={13} /> {pick('Full photo', '全屏原图')}
          </button>
        )}
      </div>

      <div className="ips-viewport">
        <TransformWrapper
          initialScale={1}
          minScale={1}
          maxScale={3.2}
          wheel={{ step: 0.14 }}
          doubleClick={{ mode: 'reset' }}
        >
          {({ zoomIn, zoomOut, resetTransform }) => (
            <>
              <div className="ips-zoom-bar">
                <button
                  type="button"
                  className="ips-zoom-btn"
                  onClick={() => zoomIn(0.4)}
                  aria-label={pick('Zoom in', '放大')}
                  title={pick('Scroll or click to inspect wire tags', '滚轮或点我放大看清线号')}
                >
                  <ZoomIn size={13} />
                </button>
                <button
                  type="button"
                  className="ips-zoom-btn"
                  onClick={() => zoomOut(0.4)}
                  aria-label={pick('Zoom out', '缩小')}
                >
                  <ZoomOut size={13} />
                </button>
                <button
                  type="button"
                  className="ips-zoom-btn"
                  onClick={() => resetTransform()}
                  aria-label={pick('Reset zoom', '重置视角')}
                  title={pick('Reset zoom', '重置缩放')}
                >
                  <RotateCcw size={13} />
                </button>
              </div>

              <TransformComponent
                wrapperStyle={{ width: '100%', cursor: 'grab' }}
                contentStyle={{ width: '100%' }}
              >
                <div className="ips-stage-inner">
                  <img
                    src={scene.src}
                    alt={sceneTitle}
                    className="ips-base-img"
                    draggable={false}
                  />

                  {/* Precision 0..100 SVG Hotspot + Live Glow + X-Ray Current Layer */}
                  <svg
                    className="ips-svg-overlay"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    aria-label={pick(`${sceneTitle} interactive hotspots`, `${scene.title} 交互热区层`)}
                  >
                    <title>{pick('Field component pins and simulated status', '现场部件定位与模拟状态')}</title>
                    {/* Animated Current X-Ray Wires (for Soft Starter Bypass 95A vs 270A!) */}
                    {wireOverlays.map((w) => (
                      <g key={w.id}>
                        <path
                          d={w.d}
                          fill="none"
                          stroke={w.color}
                          strokeOpacity={0.28}
                          strokeWidth={(w.width ?? 1.5) * 2.1}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d={w.d}
                          fill="none"
                          stroke={w.color}
                          strokeWidth={w.width ?? 1.5}
                          strokeDasharray="2.4 1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="wire-flow-anim"
                        />
                      </g>
                    ))}

                    {/* Live Physical Lamp / Relay Glow Dots Directly on Real Photo */}
                    {liveGlows.map(g => (
                      <g key={`${g.cx}:${g.cy}`} pointerEvents="none">
                        <circle cx={g.cx} cy={g.cy} r={g.r * 1.9} fill={g.color} fillOpacity={0.28} />
                        <circle
                          cx={g.cx}
                          cy={g.cy}
                          r={g.r}
                          fill={g.color}
                          fillOpacity={0.86}
                          stroke="#ffffff"
                          strokeWidth={0.4}
                        />
                      </g>
                    ))}

                    {/* Interactive Precision Hotspots */}
                    {scene.hotspots.map((hs) => {
                      const [x, y, w, h] = hs.box;
                      const isHovered = hoveredId === hs.id;
                      const isSelected = selectedId === hs.id;
                      const isLinked = linkedActiveIds.has(hs.id);
                      const isQuestTarget = questTargetId === hs.id;
                      const isDone = completedHotspotIds?.has(hs.id) ?? false;
                      const strokeCol = isQuestTarget
                        ? 'var(--diag-amber)'
                        : TONE_COLOR[hs.tone ?? 'cobalt'];
                      const active = isHovered || isSelected || isLinked || isQuestTarget;

                      const codeText = zh ? hs.code : hs.enCode ?? hs.code;
                      const nameText = zh ? hs.name : hs.enName ?? hs.name;

                      return (
                        <SchematicTarget
                          key={hs.id}
                          className="ips-hotspot-group"
                          data-hotspot={hs.id}
                          aria-pressed={isSelected}
                          aria-label={`${codeText} ${nameText}`}
                          onMouseEnter={() => onHover(hs.id)}
                          onMouseLeave={() => onHover(null)}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelect(hs);
                          }}
                        >
                          <rect
                            x={x}
                            y={y}
                            width={w}
                            height={h}
                            rx={0.9}
                            fill={strokeCol}
                            fillOpacity={
                              isHovered || isSelected
                                ? 0.28
                                : isQuestTarget
                                  ? 0.24
                                  : isLinked
                                    ? 0.22
                                    : 0.08
                            }
                            stroke={strokeCol}
                            strokeWidth={active ? 0.85 : 0.45}
                            strokeDasharray={isLinked && !isHovered && !isSelected ? '1.6 1' : undefined}
                            className={isQuestTarget ? 'ips-quest-rect' : undefined}
                          />

                          {/* Compact corner tag badge (top or bottom edge) */}
                          <rect
                            x={x}
                            y={
                              hs.labelPlacement === 'bottom'
                                ? Math.min(96.5, y + h + 0.3)
                                : Math.max(0.4, y - 3.1)
                            }
                            width={Math.min(34, Math.max(10, codeText.length * 1.9 + 2.8))}
                            height={3.0}
                            rx={0.6}
                            fill={active ? strokeCol : 'var(--scrim-deep)'}
                          />
                          <text
                            x={x + 1.0}
                            y={
                              hs.labelPlacement === 'bottom'
                                ? Math.min(98.7, y + h + 2.4)
                                : Math.max(2.5, y - 0.9)
                            }
                            fontSize={1.85}
                            fontWeight={700}
                            fill="var(--slate-ink)"
                            style={{ pointerEvents: 'none', userSelect: 'none' }}
                          >
                            {isDone ? '✓ ' : isQuestTarget ? '★ ' : ''}
                            {codeText}
                          </text>
                        </SchematicTarget>
                      );
                    })}
                  </svg>

                  {/* Crisp HTML Quest Beacon & X-Ray Callout Badges (no non-uniform SVG text distortion) */}
                  {scene.hotspots.map((hs) => {
                    if (questTargetId !== hs.id) return null;
                    const [x, y, w] = hs.box;
                    return (
                      <span
                        key={`beacon-${hs.id}`}
                        className="ips-quest-beacon"
                        style={{
                          left: `${Math.min(92, x + w / 2)}%`,
                          top: `${Math.max(4, y)}%`,
                        }}
                        aria-hidden="true"
                      >
                        !
                      </span>
                    );
                  })}

                  {wireOverlays.map(
                    (w) =>
                      w.label &&
                      w.labelPos && (
                        <span
                          key={`wlbl-${w.id}`}
                          className="ips-wire-pill mono"
                          style={{
                            left: `${w.labelPos[0]}%`,
                            top: `${w.labelPos[1]}%`,
                            borderColor: w.color,
                            color: '#fff',
                            background: w.color,
                          }}
                        >
                          {w.label}
                        </span>
                      )
                  )}
                </div>
              </TransformComponent>
            </>
          )}
        </TransformWrapper>
      </div>

      {/* Zero-Wall-of-Text Instant Contextual HUD Bar right beneath photo */}
      <div className={`ips-hud ${activeHotspot ? `tone-${activeHotspot.tone ?? 'cobalt'}` : ''}`}>
        {activeHotspot ? (
          <>
            <div className="ips-hud-top">
              <span className="mono ips-hud-code">{zh ? activeHotspot.code : activeHotspot.enCode ?? activeHotspot.code}</span>
              <strong className="ips-hud-name">{zh ? activeHotspot.name : activeHotspot.enName ?? activeHotspot.name}</strong>
              <span className="mono ips-hud-layer">{zh ? activeHotspot.layerTag : activeHotspot.enLayerTag ?? activeHotspot.layerTag}</span>
              {(zh ? activeHotspot.actionHint : activeHotspot.enActionHint) && (
                <span className="ips-hud-action">{zh ? activeHotspot.actionHint : activeHotspot.enActionHint}</span>
              )}
            </div>
            <p className="ips-hud-one">{zh ? activeHotspot.oneLiner : activeHotspot.enOneLiner ?? activeHotspot.oneLiner}</p>
            <p className="ips-hud-detail">{zh ? activeHotspot.detailLine : activeHotspot.enDetailLine ?? activeHotspot.detailLine}</p>
            <a className="inline-ref" href={`#/studio/${activeHotspot.linkedKp}`}>{pick('Read topic for this point', '精读该点位原理')}</a>
          </>
        ) : (
          <div className="ips-hud-empty">
            <Eye size={14} />
            <span>{pick('Hover or click any pin on the photo (scroll to zoom) to inspect it and highlight linked items across views.', '把鼠标移到照片上任意标框元件（或滚动缩放），这里立刻显示一句人话作用并点亮对侧联动部位。')}</span>
          </div>
        )}
      </div>
    </div>
  );
};
