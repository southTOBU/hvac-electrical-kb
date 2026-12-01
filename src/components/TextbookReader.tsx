import React, { useState, useMemo, useEffect } from 'react';
import { LabId, ParsedSection, ParsedVolume } from '../types';
import { RichMarkdown } from './RichMarkdown';
import { QUESTION_BY_ID } from '../data/questions';
import { AXIOM_CLUSTERS } from '../data/derivationChains';
import { HVAC_APPLIANCES } from '../data/topology';
import { FsrsMap } from '../utils/fsrs';

interface TextbookReaderProps {
  volumes: ParsedVolume[];
  activeSectionId: string;
  fsrsMap: FsrsMap;
  onSelectSection: (secId: string) => void;
  onOpenQuestion: (qid: string) => void;
  onJumpLab: (labId: LabId) => void;
  onJumpAxiom: (axiomId: string) => void;
  onJumpAppliance: (appId: string) => void;
}

export const TextbookReader: React.FC<TextbookReaderProps> = ({
  volumes,
  activeSectionId,
  fsrsMap,
  onSelectSection,
  onOpenQuestion,
  onJumpLab,
  onJumpAxiom,
  onJumpAppliance,
}) => {
  const [secFilter, setSecFilter] = useState('');
  const [collapsedVols, setCollapsedVols] = useState<Record<string, boolean>>({});

  const flatSections: ParsedSection[] = useMemo(
    () => volumes.flatMap((v) => v.sections),
    [volumes]
  );

  const masteredIds = useMemo(() => {
    const s = new Set<string>();
    Object.entries(fsrsMap).forEach(([qid, st]) => {
      if (st.stability >= 3) s.add(qid);
    });
    return s;
  }, [fsrsMap]);

  // Exact ID lookup first so zero collision can ever occur; code match only as clean fallback
  const currentIdx = useMemo(() => {
    const exact = flatSections.findIndex((s) => s.id === activeSectionId);
    if (exact >= 0) return exact;
    const byCode = flatSections.findIndex((s) => s.code === activeSectionId);
    if (byCode >= 0) return byCode;
    const default11 = flatSections.findIndex((s) => s.id === '1.1');
    return default11 >= 0 ? default11 : 0;
  }, [flatSections, activeSectionId]);

  const current = flatSections[currentIdx] || flatSections[0];
  const prevSec = currentIdx > 0 ? flatSections[currentIdx - 1] : null;
  const nextSec = currentIdx < flatSections.length - 1 ? flatSections[currentIdx + 1] : null;

  // Ensure the volume containing the active section is always auto-expanded when jumped into
  useEffect(() => {
    if (current?.volumeId && collapsedVols[current.volumeId]) {
      setCollapsedVols((prev) => ({ ...prev, [current.volumeId]: false }));
    }
  }, [current?.volumeId]);

  // Extract in-page #### subheadings for anti-disorientation quick outline
  const subHeadings = useMemo(() => {
    if (!current) return [];
    const list: string[] = [];
    for (const ln of current.rawMarkdown.split(/\r?\n/)) {
      const m = ln.match(/^####\s+(.+)$/);
      if (m) {
        list.push(
          m[1]
            .replace(/`([^`]+)`/g, '$1')
            .replace(/\*\*([^*]+)\*\*/g, '$1')
            .trim()
        );
      }
    }
    return list;
  }, [current]);

  const scrollToSubHeading = (headingIdx: number) => {
    const nodes = document.querySelectorAll('.reader-sheet .reader-h3');
    const target = nodes[headingIdx];
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const mountedQuestions = current.questionIds
    .map((qid) => QUESTION_BY_ID[qid])
    .filter(Boolean);

  const sectionAxioms = AXIOM_CLUSTERS.filter((ax) => ax.sectionCodes.includes(current.code));
  const sectionAppliances = HVAC_APPLIANCES.filter((ap) => ap.linkedSection === current.code);

  const readPct = Math.round(((currentIdx + 1) / Math.max(1, flatSections.length)) * 100);

  const handleVolumeHeaderClick = (vol: ParsedVolume) => {
    if (vol.sections.length === 0) return;
    const isCurrentVol = current.volumeId === vol.id;

    if (!isCurrentVol) {
      // Intuitive primary expectation: clicking another Volume title immediately opens its first lesson!
      setCollapsedVols((prev) => ({ ...prev, [vol.id]: false }));
      onSelectSection(vol.sections[0].id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (vol.sections.length > 1) {
      // Clicking the already-active Volume header toggles fold/expand
      setCollapsedVols((prev) => ({ ...prev, [vol.id]: !prev[vol.id] }));
    }
  };

  return (
    <div className="reader-grid">
      {/* Left Navigation Tree */}
      <nav className="reader-left-rail" aria-label="章节目录">
        <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <input
            type="search"
            spellCheck={false}
            placeholder="过滤目录 (如 1.6 / 星三角 / 接地)..."
            value={secFilter}
            onChange={(e) => setSecFilter(e.target.value)}
            style={{
              width: '100%',
              padding: '6px 9px',
              border: '1px solid var(--line-strong)',
              borderRadius: 'var(--r-sm)',
              background: 'var(--bg-surface)',
              color: 'var(--ink-primary)',
              fontSize: 12.2,
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 2px' }}>
            <span className="mono-num" style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>
              点击篇名直达该篇首讲
            </span>
            <button
              type="button"
              onClick={() => {
                const anyOpenOther = volumes.some(
                  (v) => v.id !== current.volumeId && !collapsedVols[v.id] && v.sections.length > 1
                );
                if (anyOpenOther) {
                  const next: Record<string, boolean> = {};
                  volumes.forEach((v) => {
                    next[v.id] = v.id !== current.volumeId;
                  });
                  setCollapsedVols(next);
                } else {
                  setCollapsedVols({});
                }
              }}
              className="mono-num"
              style={{
                appearance: 'none',
                border: 'none',
                background: 'transparent',
                color: 'var(--accent-copper)',
                fontSize: 10.8,
                fontWeight: 600,
                cursor: 'pointer',
                padding: '2px 4px',
              }}
            >
              {volumes.some((v) => v.id !== current.volumeId && !collapsedVols[v.id] && v.sections.length > 1)
                ? '聚焦当前篇'
                : '展开全书'}
            </button>
          </div>
        </div>

        {volumes.map((vol) => {
          const isSearching = Boolean(secFilter.trim());
          const secs = isSearching
            ? vol.sections.filter((s) =>
                `${s.code} ${s.title} ${vol.shortLabel}`
                  .toLowerCase()
                  .includes(secFilter.trim().toLowerCase())
              )
            : vol.sections;
          if (secs.length === 0) return null;

          const isCurrentVol = current.volumeId === vol.id;
          const isCollapsed = !isSearching && Boolean(collapsedVols[vol.id]);
          const volQids = Array.from(new Set(vol.sections.flatMap((s) => s.questionIds)));
          const volMastered = volQids.filter((id) => masteredIds.has(id)).length;

          return (
            <div key={vol.id} className="rail-group">
              <button
                type="button"
                className={`rail-vol-btn ${isCurrentVol ? 'is-current-vol' : ''}`}
                onClick={() => handleVolumeHeaderClick(vol)}
                title={
                  isCurrentVol
                    ? '点击折叠/展开本篇小节'
                    : `点击立即跳转至「${vol.shortLabel}」首讲 (${vol.sections[0]?.code})`
                }
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 5, minWidth: 0 }}>
                  <span className="mono-num" style={{ fontSize: 10, opacity: 0.75, width: 10 }}>
                    {vol.sections.length > 1 ? (isCollapsed ? '▸' : '▾') : '·'}
                  </span>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {vol.shortLabel}
                  </span>
                </span>
                <span className="mono-num" style={{ fontSize: 10.2, color: 'var(--ink-muted)', flexShrink: 0 }}>
                  {volQids.length > 0 ? `${volMastered}/${volQids.length}题` : `${secs.length}讲`}
                </span>
              </button>

              {!isCollapsed &&
                secs.map((sec) => {
                  const isAct = sec.id === current.id;
                  const qLen = sec.questionIds.length;
                  const secMastered = sec.questionIds.filter((id) => masteredIds.has(id)).length;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      className={`rail-sec-btn ${isAct ? 'is-active' : ''}`}
                      onClick={() => {
                        onSelectSection(sec.id);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'flex-start', gap: 7, minWidth: 0 }}>
                        <span className="rail-sec-code">{sec.code}</span>
                        <span>{sec.title}</span>
                      </span>
                      {qLen > 0 && (
                        <span
                          className="mono-num"
                          style={{
                            fontSize: 10,
                            color: secMastered === qLen ? 'var(--signal-safe)' : 'var(--ink-muted)',
                            flexShrink: 0,
                            marginTop: 2,
                          }}
                        >
                          {secMastered > 0 ? `${secMastered}/${qLen}` : qLen}
                        </span>
                      )}
                    </button>
                  );
                })}
            </div>
          );
        })}
      </nav>

      {/* Center Disciplined 750px Technical Sheet */}
      <main className="reader-main">
        {/* Hairline Section Progress Bar */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 3,
            background: 'var(--bg-surface-subtle)',
          }}
        >
          <div
            style={{
              width: `${readPct}%`,
              height: '100%',
              background: 'var(--accent-copper)',
              transition: 'width 180ms ease',
            }}
          />
        </div>

        <article className="reader-sheet">
          <div className="section-meta-bar">
            <span className="section-breadcrumb">
              {current.volumeTitle} / {current.code} ({currentIdx + 1}/{flatSections.length})
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              {mountedQuestions.length > 0 && (
                <span className="mono-num" style={{ fontSize: 11.8, color: 'var(--ink-muted)' }}>
                  本讲串联：{mountedQuestions.length} 题
                </span>
              )}
              {sectionAxioms[0] && (
                <button
                  type="button"
                  className="tool-btn"
                  style={{ padding: '4px 9px', fontSize: 11.5 }}
                  onClick={() => onJumpAxiom(sectionAxioms[0].id)}
                >
                  {sectionAxioms[0].code} 互推链
                </button>
              )}
              {current.linkedLab && (
                <button
                  type="button"
                  className="btn-primary"
                  style={{ padding: '4px 10px', fontSize: 12 }}
                  onClick={() => onJumpLab(current.linkedLab!)}
                >
                  启动动态电控仿真台 →
                </button>
              )}
            </div>
          </div>

          <h1 className="reader-h1">
            {/^\d+\.\d+$/.test(current.code) ? `${current.code} ` : ''}
            {current.title}
          </h1>

          {/* Anti-Confusion Sub-Outline Strip for Multi-Part Lessons */}
          {subHeadings.length > 1 && (
            <div className="sub-toc-strip" aria-label="本讲小节导览">
              <span className="mono-num" style={{ fontSize: 10.8, fontWeight: 700, color: 'var(--accent-copper)', marginRight: 2 }}>
                本讲脉络：
              </span>
              {subHeadings.map((sh, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="sub-toc-chip"
                  onClick={() => scrollToSubHeading(idx)}
                >
                  {sh.replace(/^[（(]\d+[)）]\s*/, `${idx + 1}. `).replace(/（攻克.+?）$/, '')}
                </button>
              ))}
            </div>
          )}

          <RichMarkdown
            markdown={current.rawMarkdown}
            onOpenQuestion={onOpenQuestion}
            masteredIds={masteredIds}
          />

          {/* Prev / Next Page-Oriented Navigation */}
          <div className="reader-pager">
            {prevSec ? (
              <button
                type="button"
                className="pager-btn"
                onClick={() => {
                  onSelectSection(prevSec.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <span className="mono-num" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                  ← 上一讲 ({prevSec.code})
                </span>
                <strong style={{ fontSize: 13.8 }}>{prevSec.title}</strong>
              </button>
            ) : (
              <div />
            )}

            {nextSec ? (
              <button
                type="button"
                className="pager-btn is-next"
                onClick={() => {
                  onSelectSection(nextSec.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <span className="mono-num" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                  下一讲 ({nextSec.code}) →
                </span>
                <strong style={{ fontSize: 13.8 }}>{nextSec.title}</strong>
              </button>
            ) : (
              <div />
            )}
          </div>
        </article>
      </main>

      {/* Right Multi-Faceted Evergreen Inspector Rail */}
      <aside className="reader-right-rail">
        {/* 1. Linked Mother Axiom */}
        {sectionAxioms.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <div
              className="mono-num"
              style={{ fontSize: 10.8, fontWeight: 700, color: 'var(--ink-muted)', marginBottom: 6 }}
            >
              ROOT AXIOM · 所属第一性母体链
            </div>
            {sectionAxioms.map((ax) => (
              <button
                key={ax.id}
                type="button"
                onClick={() => onJumpAxiom(ax.id)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '9px 11px',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--accent-copper)',
                  borderRadius: 'var(--r-sm)',
                  cursor: 'pointer',
                  marginBottom: 6,
                  color: 'var(--ink-primary)',
                }}
              >
                <div className="mono-num" style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent-copper)' }}>
                  {ax.code} →
                </div>
                <div style={{ fontSize: 12.6, fontWeight: 700, marginTop: 2 }}>{ax.title}</div>
              </button>
            ))}
          </div>
        )}

        {/* 2. Linked HVAC Appliances */}
        {sectionAppliances.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <div
              className="mono-num"
              style={{ fontSize: 10.8, fontWeight: 700, color: 'var(--ink-muted)', marginBottom: 6 }}
            >
              HARDWARE VAULT · 本讲对应暖通元器件
            </div>
            {sectionAppliances.map((ap) => (
              <button
                key={ap.id}
                type="button"
                onClick={() => onJumpAppliance(ap.id)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '8px 10px',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--line-subtle)',
                  borderRadius: 'var(--r-sm)',
                  cursor: 'pointer',
                  marginBottom: 6,
                  color: 'var(--ink-primary)',
                }}
              >
                <div className="mono-num" style={{ fontSize: 11, fontWeight: 700, color: 'var(--signal-blueprint)' }}>
                  [{ap.symbolCode}]
                </div>
                <div style={{ fontSize: 12.5, fontWeight: 600 }}>{ap.nameZh}</div>
              </button>
            ))}
          </div>
        )}

        {/* 3. Mounted Exam Questions (Active Recall, No Answer Spoiler!) */}
        <div
          style={{
            fontSize: 12,
            fontWeight: 700,
            marginBottom: 8,
            paddingBottom: 7,
            borderBottom: '1px solid var(--line-subtle)',
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <span>本讲随堂自测真题</span>
          <span className="mono-num" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
            {mountedQuestions.length}题
          </span>
        </div>

        {mountedQuestions.length === 0 ? (
          <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
            本节为全局方法论综述，具体真题已按物理源头归入五大主干篇章各讲中。
          </div>
        ) : (
          mountedQuestions.slice(0, 45).map((q) => {
            const isJ = q.questionType === 'judge';
            const st = fsrsMap[q.id];
            const mastered = masteredIds.has(q.id);
            return (
              <div
                key={q.id}
                onClick={() => onOpenQuestion(q.id)}
                style={{
                  padding: '9px 10px',
                  background: 'var(--bg-surface)',
                  border: mastered ? '1px solid var(--signal-safe)' : '1px solid var(--line-subtle)',
                  borderRadius: 'var(--r-sm)',
                  marginBottom: 7,
                  cursor: 'pointer',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 4,
                  }}
                >
                  <span className={`type-chip ${isJ ? 'is-judge' : 'is-choice'}`}>
                    {q.id} · {isJ ? '判断' : '单选'}
                  </span>
                  <span
                    className="mono-num"
                    style={{
                      fontSize: 10.8,
                      color: mastered
                        ? 'var(--signal-safe)'
                        : st
                        ? 'var(--accent-copper)'
                        : 'var(--ink-muted)',
                    }}
                  >
                    {mastered ? '● 已稳固' : st ? '◐ 已练' : '★'.repeat(q.starTier)}
                  </span>
                </div>
                <div style={{ fontSize: 12.4, lineHeight: 1.44, color: 'var(--ink-primary)' }}>
                  {q.stem}
                </div>
              </div>
            );
          })
        )}
      </aside>
    </div>
  );
};
