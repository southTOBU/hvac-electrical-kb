import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Languages,
  Mic,
  Shuffle,
} from 'lucide-react';
import { SPOKEN_DRILLS, SpokenDrill } from '../data/spokenDrills';
import { TrackFilter } from '../types';

interface SpokenDrillDeckProps {
  trackFilter: TrackFilter;
  onOpenKp: (kpId: string) => void;
  onOpenTs: (tsId: string) => void;
}

const CAT_LABELS: Record<string, string> = {
  all: `全部情景 (${SPOKEN_DRILLS.length})`,
  mind: '老师傅心法',
  chiller: '商业大冷机',
  coldchain: '商超冷链',
  craft: '焊枪与工艺',
  electrical: '强电与变频',
  'nz-english': 'NZ 英文面试',
};

const STORAGE_DRILL_DONE = 'hvac_field_master_v3_drills_done';

export const SpokenDrillDeck: React.FC<SpokenDrillDeckProps> = ({
  trackFilter,
  onOpenKp,
  onOpenTs,
}) => {
  const [cat, setCat] = useState<string>('all');
  const [idx, setIdx] = useState<number>(0);
  const [revealed, setRevealed] = useState<boolean>(false);
  const [timerSec, setTimerSec] = useState<number | null>(null);
  const [mastered, setMastered] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_DRILL_DONE);
      return raw ? new Set<string>(JSON.parse(raw)) : new Set<string>();
    } catch {
      return new Set<string>();
    }
  });

  const filtered = useMemo(() => {
    return SPOKEN_DRILLS.filter((d: SpokenDrill) => {
      if (cat !== 'all' && d.category !== cat) return false;
      if (trackFilter === 'cn-2027' && d.track === 'nz-2028') return false;
      if (trackFilter === 'nz-2028' && d.track === 'cn-2027') return false;
      return true;
    });
  }, [cat, trackFilter]);

  const current = filtered[idx % Math.max(1, filtered.length)];

  useEffect(() => {
    if (timerSec === null || timerSec <= 0) return;
    const t = window.setTimeout(() => setTimerSec((s) => (s !== null ? s - 1 : null)), 1000);
    return () => window.clearTimeout(t);
  }, [timerSec]);

  const toggleMastered = (id: string) => {
    setMastered((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        localStorage.setItem(STORAGE_DRILL_DONE, JSON.stringify([...next]));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const goCard = (nextIndex: number) => {
    setIdx((nextIndex + filtered.length) % Math.max(1, filtered.length));
    setRevealed(false);
    setTimerSec(null);
  };

  if (!current) {
    return (
      <div className="bench-shell" style={{ padding: 24 }}>
        <p>当前筛选条件下暂无口述演练卡，请切换“全栈实战”查看全部 {SPOKEN_DRILLS.length} 张情景卡。</p>
      </div>
    );
  }

  const isDone = mastered.has(current.id);

  return (
    <div className="drill-container">
      <div className="drill-toolbar">
        <div className="pill-row" style={{ margin: 0 }}>
          {Object.entries(CAT_LABELS).map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              className={`filter-pill ${cat === k ? 'active' : ''}`}
              onClick={() => {
                setCat(k);
                setIdx(0);
                setRevealed(false);
                setTimerSec(null);
              }}
            >
              {lbl}
            </button>
          ))}
        </div>
        <span className="mono stat-chip">
          已过关 {mastered.size} / {SPOKEN_DRILLS.length} 张 · 当前第 {(idx % filtered.length) + 1}/{filtered.length} 张
        </span>
      </div>

      <div className="drill-stage">
        <div className="drill-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span className="mono drill-id-tag">{current.id}</span>
            <span className="mono drill-prio-tag">{current.priority} 级必会</span>
            <h3 style={{ margin: 0, fontSize: 19 }}>{current.title}</h3>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="bp-btn"
              onClick={() => {
                setRevealed(false);
                setTimerSec(15);
              }}
            >
              <Clock size={14} />
              {timerSec !== null ? (timerSec > 0 ? `倒计时 ${timerSec}s` : '时间到！请翻牌核对') : '15 秒脱口计时'}
            </button>
            <button
              type="button"
              className="bp-btn"
              onClick={() => goCard(Math.floor(Math.random() * filtered.length))}
            >
              <Shuffle size={14} /> 随机抽题
            </button>
          </div>
        </div>

        <div className="drill-scenario-box">
          <p style={{ margin: '0 0 10px', fontSize: 15.5, fontWeight: 600 }}>{current.scenario}</p>
          <div className="drill-clues">
            {current.clues.map((c, i) => (
              <span key={i} className="clue-chip">
                线索 {i + 1}：{c}
              </span>
            ))}
          </div>
        </div>

        <div className="drill-actions-bar">
          <button
            type="button"
            className="bp-btn primary"
            onClick={() => setRevealed((r) => !r)}
          >
            {revealed ? <EyeOff size={14} /> : <Eye size={14} />}
            {revealed ? '收起答案重新盲答' : '已开口讲完 → 翻开老师傅标准答案'}
          </button>

          <button
            type="button"
            className={`bp-btn ${isDone ? 'primary' : ''}`}
            onClick={() => toggleMastered(current.id)}
          >
            <CheckCircle2 size={14} />
            {isDone ? '已掌握（取消标记）' : '脱口流畅 → 标为已过关'}
          </button>

          <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
            <button type="button" className="bp-btn" onClick={() => goCard(idx - 1)}>
              上一张
            </button>
            <button type="button" className="bp-btn" onClick={() => goCard(idx + 1)}>
              下一张
            </button>
          </div>
        </div>

        {revealed && (
          <div className="drill-answer-grid">
            <div className="drill-ans-block">
              <h4>老师傅前 3 步铁律</h4>
              <ol style={{ margin: 0, paddingLeft: 18 }}>
                {current.masterSteps.map((st, i) => (
                  <li key={i} style={{ marginBottom: 6, fontSize: 14 }}>
                    {st}
                  </li>
                ))}
              </ol>
            </div>

            <div className="drill-ans-block">
              <h4>
                <Mic size={14} /> 2027 宁波春招 20 秒嘴替口述
              </h4>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7 }}>{current.cnSpoken20s}</p>
            </div>

            <div className="drill-ans-block is-nz">
              <h4>
                <Languages size={14} /> 2028 新西兰工地 / 雇主面试英文表达
              </h4>
              <p className="mono" style={{ margin: 0, fontSize: 13, lineHeight: 1.65 }}>
                {current.enFieldPhrase}
              </p>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="inline-ref" onClick={() => onOpenKp(current.linkedKp)}>
                回到对应知识点：{current.linkedKp}
              </button>
              {current.linkedTs && (
                <button type="button" className="inline-ref ts-ref" onClick={() => onOpenTs(current.linkedTs!)}>
                  进入实操盲测树：{current.linkedTs}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
