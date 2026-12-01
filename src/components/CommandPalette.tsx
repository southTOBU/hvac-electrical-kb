import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ALL_QUESTIONS } from '../data/questions';
import { AXIOM_CLUSTERS } from '../data/derivationChains';
import { HVAC_APPLIANCES } from '../data/topology';
import { LabId, ParsedVolume } from '../types';
import { IconSearch } from './Icons';

interface CommandPaletteProps {
  open: boolean;
  volumes: ParsedVolume[];
  onClose: () => void;
  onJumpSection: (secCode: string) => void;
  onOpenQuestion: (qid: string) => void;
  onJumpAxiom: (axiomId: string) => void;
  onJumpAppliance: (appId: string) => void;
  onJumpLab: (labId: LabId) => void;
}

interface SearchHit {
  key: string;
  kind: '母体推演' | '精读讲义' | '考证真题' | '暖通电器' | '电控实验';
  badge: string;
  title: string;
  sub: string;
  onSelect: () => void;
}

const LAB_ITEMS: { id: LabId; code: string; title: string; sub: string }[] = [
  { id: 'ac-phasor', code: 'LAB-01', title: '正弦波、三相30°相量与变频转速台', sub: '220/230V · 310/540V母线 · 同步转速 n0' },
  { id: 'rlc-pfc', code: 'LAB-02', title: 'RLC阻抗拔河与三角形并联电容无功补偿柜', sub: 'XL vs XC · cosφ ≥ 0.90 · 残压 ≤ 10%' },
  { id: 'star-delta', code: 'LAB-03', title: '星-三角(Y-Δ)三接触器动态降压启动柜', sub: 'KM1/KM2/KM3 · 启动电流与转矩双 1/3' },
  { id: 'self-latch', code: 'LAB-04', title: '水泵“启停自锁与失压保护”二次控制排故台', sub: 'KM(13-14)自锁 · 防来电自启 · FR/HP联锁' },
  { id: 'megger-est', code: 'LAB-05', title: '500V兆欧表(L线-E壳)、前后双放电与20m接地台', sub: 'Prove-Test-Prove · 碰壳指0 · E0-P20-C40m' },
];

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  volumes,
  onClose,
  onJumpSection,
  onOpenQuestion,
  onJumpAxiom,
  onJumpAppliance,
  onJumpLab,
}) => {
  const [query, setQuery] = useState('');
  const [selIdx, setSelIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelIdx(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const allEntries: SearchHit[] = useMemo(() => {
    const hits: SearchHit[] = [];

    AXIOM_CLUSTERS.forEach((ax) => {
      hits.push({
        key: `ax-${ax.id}`,
        kind: '母体推演',
        badge: ax.code,
        title: ax.title,
        sub: `${ax.rootFormula} · 串联 ${ax.choiceFoundationIds.length + ax.judgeVariantIds.length} 题`,
        onSelect: () => {
          onJumpAxiom(ax.id);
          onClose();
        },
      });
    });

    volumes.forEach((vol) => {
      vol.sections.forEach((sec) => {
        hits.push({
          key: `sec-${sec.id}`,
          kind: '精读讲义',
          badge: `§${sec.code}`,
          title: sec.title.replace(/（攻克.+?）$/, ''),
          sub: `${vol.shortLabel} · 挂载 ${sec.questionIds.length} 题`,
          onSelect: () => {
            onJumpSection(sec.id);
            onClose();
          },
        });
      });
    });

    HVAC_APPLIANCES.forEach((app) => {
      hits.push({
        key: `app-${app.id}`,
        kind: '暖通电器',
        badge: app.symbolCode,
        title: app.nameZh,
        sub: `${app.nameEn} · ${app.voltageDomain}`,
        onSelect: () => {
          onJumpAppliance(app.id);
          onClose();
        },
      });
    });

    LAB_ITEMS.forEach((lb) => {
      hits.push({
        key: `lab-${lb.id}`,
        kind: '电控实验',
        badge: lb.code,
        title: lb.title,
        sub: lb.sub,
        onSelect: () => {
          onJumpLab(lb.id);
          onClose();
        },
      });
    });

    ALL_QUESTIONS.forEach((q) => {
      const isJ = q.questionType === 'judge';
      hits.push({
        key: `q-${q.id}`,
        kind: '考证真题',
        badge: `${q.id}·${isJ ? '判断' : '单选'}`,
        title: q.stem,
        sub: `${q.sourceRef} · 口诀：${q.mnemonic}`,
        onSelect: () => {
          onOpenQuestion(q.id);
          onClose();
        },
      });
    });

    return hits;
  }, [volumes, onJumpAxiom, onJumpSection, onJumpAppliance, onJumpLab, onOpenQuestion, onClose]);

  const filtered = useMemo(() => {
    const kw = query.trim().toLowerCase();
    if (!kw) {
      return [
        ...allEntries.filter((e) => e.kind === '母体推演').slice(0, 6),
        ...allEntries.filter((e) => e.kind === '精读讲义').slice(1, 6),
        ...allEntries.filter((e) => e.kind === '电控实验').slice(0, 4),
      ];
    }
    return allEntries
      .filter((e) => `${e.badge} ${e.title} ${e.sub} ${e.kind}`.toLowerCase().includes(kw))
      .slice(0, 28);
  }, [query, allEntries]);

  useEffect(() => {
    setSelIdx(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelIdx((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === 'Enter' && filtered[selIdx]) {
        e.preventDefault();
        filtered[selIdx].onSelect();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, filtered, selIdx, onClose]);

  if (!open) return null;

  return (
    <div className="cmdk-backdrop" onClick={onClose}>
      <div className="cmdk-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="全局精密检索台">
        <div className="cmdk-input-row">
          <IconSearch size={17} />
          <input
            ref={inputRef}
            className="cmdk-input"
            type="text"
            spellCheck={false}
            autoComplete="off"
            placeholder="秒搜母体推演、题库原号(如 511 / 612 / 694)、章节(1.6)、器件(MOSFET / KA / 摇表)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <span className="kbd-cap">ESC</span>
        </div>

        <div className="cmdk-list">
          {filtered.length === 0 ? (
            <div style={{ padding: '28px 16px', textAlign: 'center', color: 'var(--ink-muted)', fontSize: 13.5 }}>
              未检索到匹配词条，可尝试输入题号（如 447、584、C35）、物理公式（√3、BIL）或元器件名称。
            </div>
          ) : (
            filtered.map((item, idx) => {
              const isSel = idx === selIdx;
              return (
                <button
                  key={item.key}
                  type="button"
                  className={`cmdk-row ${isSel ? 'is-selected' : ''}`}
                  onMouseEnter={() => setSelIdx(idx)}
                  onClick={item.onSelect}
                >
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                      <span
                        className="mono-num"
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          color: 'var(--accent-copper)',
                          padding: '1px 6px',
                          borderRadius: 'var(--r-xs)',
                          background: 'var(--bg-surface-subtle)',
                        }}
                      >
                        {item.badge}
                      </span>
                      <span
                        style={{
                          fontSize: 13.8,
                          fontWeight: 600,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {item.title}
                      </span>
                    </div>
                    <div
                      className="mono-num"
                      style={{
                        fontSize: 11.5,
                        color: 'var(--ink-muted)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {item.sub}
                    </div>
                  </div>
                  <span
                    className="mono-num"
                    style={{
                      fontSize: 10.5,
                      color: 'var(--ink-muted)',
                      flexShrink: 0,
                    }}
                  >
                    {item.kind} ↵
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="cmdk-footer">
          <span>
            <span className="kbd-cap">↑</span> <span className="kbd-cap">↓</span> 移动光标 ·{' '}
            <span className="kbd-cap">↵</span> 直达目标
          </span>
          <span>12 母体链 · {ALL_QUESTIONS.length} 真题 · {HVAC_APPLIANCES.length} 暖通器件</span>
        </div>
      </div>
    </div>
  );
};
