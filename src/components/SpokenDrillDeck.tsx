import type React from 'react';
import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Languages,
  Mic,
  Shuffle,
} from 'lucide-react';
import { SPOKEN_DRILLS, type SpokenDrill } from '../data/spokenDrills';
import type { TrackFilter } from '../types';
import { useLanguage } from '../language';
import { EASE_OUT_EXPO, LiveNum } from './MotionPrimitives';
import { playAlarm, playDetent, playStamp } from '../utils/tactileAudio';

interface SpokenDrillDeckProps {
  focus?: string;
  trackFilter: TrackFilter;
  onOpenKp: (kpId: string) => void;
  onOpenTs: (tsId: string) => void;
}

const CAT_LABELS: Record<string, string> = {
  all: '全部情景',
  mind: '老师傅心法',
  chiller: '商业大冷机',
  coldchain: '商超冷链',
  craft: '焊枪与工艺',
  electrical: '强电与变频',
  'nz-english': 'NZ 英文面试',
};
const CAT_LABELS_EN: Record<string, string> = {
  all: 'All',
  mind: 'Triage Logic',
  chiller: 'Chillers & Water',
  coldchain: 'Cold Chain & CO₂',
  craft: 'Brazing & Vacuum',
  electrical: 'Electrical & VSD',
  'nz-english': 'NZ Site English',
};

const STORAGE_DRILL_DONE = 'hvac_field_master_v3_drills_done';

export const SpokenDrillDeck: React.FC<SpokenDrillDeckProps> = ({
  focus,
  trackFilter,
  onOpenKp,
  onOpenTs,
}) => {
  const [cat, setCat] = useState<string>('all');
  const {mode,zh,pick}=useLanguage();
  const [idx, setIdx] = useState<number>(0);
  const [revealed, setRevealed] = useState<boolean>(false);
  const [timerSec, setTimerSec] = useState<number | null>(null);
  const reduced = useReducedMotion();
  const [mastered, setMastered] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_DRILL_DONE);
      return raw ? new Set<string>(JSON.parse(raw)) : new Set<string>();
    } catch {
      return new Set<string>();
    }
  });

  const available = useMemo(() => {
    return SPOKEN_DRILLS.filter((d: SpokenDrill) => {
      if (d.id === focus) return true;
      if (trackFilter === 'cn-2027' && d.track === 'nz-2028') return false;
      if (trackFilter === 'nz-2028' && d.track === 'cn-2027') return false;
      return true;
    });
  }, [trackFilter, focus]);
  const filtered = useMemo(()=>available.filter(d=>cat==='all'||d.category===cat),[available,cat]);

  useEffect(() => {
    if (focus && cat === 'all') setIdx(Math.max(0, filtered.findIndex(d=>d.id===focus)));
  }, [focus, filtered, cat]);

  const current = filtered[idx % Math.max(1, filtered.length)];

  useEffect(() => {
    if (timerSec === null || timerSec <= 0) return;
    const t = window.setTimeout(() => {
      const next = timerSec - 1;
      if (next === 0) playAlarm();
      setTimerSec(next);
    }, 1000);
    return () => window.clearTimeout(t);
  }, [timerSec]);

  const toggleMastered = (id: string) => {
    playStamp();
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
    playDetent();
    const next = (nextIndex + filtered.length) % Math.max(1, filtered.length);
    setIdx(next);
    if (filtered[next]) window.history.replaceState(null,'',`#/triage-drills/drills/${filtered[next].id}`);
    setRevealed(false);
    setTimerSec(null);
  };

  if (!current) {
    return (
      <div className="bench-shell" style={{ padding: 24 }}>
        <p>{pick('No spoken drills match this filter.', '当前筛选条件下暂无口述演练卡。')}</p>
        <button type="button" className="btn" onClick={()=>{setCat('all');setIdx(0);}}>
          {pick('Show all', '全部情景')} · {available.length}
        </button>
      </div>
    );
  }

  const isDone = mastered.has(current.id);
  const isUrgent = timerSec !== null && timerSec <= 5;
  const ringCircumference = 2 * Math.PI * 8.5;
  const ringOffset =
    timerSec === null ? 0 : ringCircumference * (1 - Math.max(0, timerSec) / 15);
  const cats = zh ? CAT_LABELS : CAT_LABELS_EN;
  const titleText = zh ? current.title : current.enTitle ?? current.title;
  const scenarioText = zh ? current.scenario : current.enScenario ?? current.scenario;
  const cluesList = zh ? current.clues : current.enClues ?? current.clues;
  const stepsList = zh ? current.masterSteps : current.enMasterSteps ?? current.masterSteps;

  return (
    <div className="drill-container">
      <header className="spoken-title">
        <h1>{pick('Spoken drills','口述训练')}</h1>
        <span>{pick('Mastered','已过关')} {available.filter(d=>mastered.has(d.id)).length} / {available.length}</span>
      </header>
      <div className="drill-toolbar">
        <div className="pill-row" style={{ margin: 0 }}>
          {Object.entries(cats).filter(([k])=>k==='all'||available.some(d=>d.category===k)).map(([k, lbl]) => (
            <button
              key={k}
              aria-pressed={cat===k}
              type="button"
              className={`chip ${cat === k ? 'is-on' : ''}`}
              onClick={() => {
                playDetent();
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
          {pick('Card ', '第 ')}<LiveNum value={(idx % filtered.length) + 1} />/{filtered.length}{zh?' 张':''}
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          className="drill-stage"
          initial={reduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
        >
          <div className="drill-head">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span className="mono drill-id-tag">{current.id}</span>
              <span className="mono drill-prio-tag">{pick(`Tier ${current.priority}`, `${current.priority} 级必会`)}</span>
              <h2>{titleText}</h2>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              {timerSec !== null ? (
                <button
                  type="button"
                  className={`drill-timer-pill ${isUrgent ? 'is-urgent' : ''}`}
                  aria-label={pick(`${timerSec} seconds left — tap to restart`, `剩余 ${timerSec} 秒，重新计时`)}
                  onClick={() => {
                    playDetent();
                    setTimerSec(15);
                  }}
                >
                  <svg className="drill-timer-ring" viewBox="0 0 22 22" aria-hidden="true">
                    <circle cx="11" cy="11" r="8.5" fill="none" stroke="var(--rule-strong)" strokeWidth="2.2" />
                    <circle
                      cx="11"
                      cy="11"
                      r="8.5"
                      fill="none"
                      stroke={isUrgent ? 'var(--vermilion)' : 'var(--accent)'}
                      strokeWidth="2.4"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                      strokeLinecap="round"
                      style={{ transition: 'stroke-dashoffset 950ms linear' }}
                    />
                  </svg>
                  <span className="mono" style={{ fontSize: 13, fontWeight: 700 }}>
                    {timerSec > 0 ? `${timerSec}s` : pick("Time's up · Reset", '时间到 · 点重计')}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    playDetent();
                    setRevealed(false);
                    setTimerSec(15);
                  }}
                >
                  <Clock size={14} /> {pick('15s spoken timer', '15 秒脱口计时')}
                </button>
              )}
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => goCard(Math.floor(Math.random() * filtered.length))}
              >
                <Shuffle size={14} /> {pick('Random card', '随机抽题')}
              </button>
            </div>
          </div>

          <div className="drill-scenario-box">
            <p>{scenarioText}</p>
            <div className="drill-clues">
              {cluesList.map((c, i) => (
                <span key={c} className="clue-chip">
                  <b>{pick(`Clue ${i + 1}`, `线索 ${i + 1}`)}</b><span>{c}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="drill-actions-bar">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                playDetent();
                setRevealed((r) => !r);
              }}
            >
              {revealed ? <EyeOff size={14} /> : <Eye size={14} />}
              {revealed ? pick('Hide & practise cold', '收起答案重新盲答') : pick('Show model answer', '查看示范回答')}
            </button>

            <button
              type="button"
              className={`btn ${isDone ? 'btn-on' : ''}`}
              aria-pressed={isDone}
              onClick={() => toggleMastered(current.id)}
            >
              <CheckCircle2 size={14} />
              {isDone ? pick('Mastered', '已掌握') : pick('Fluent → Mark mastered', '脱口流畅 → 标为已过关')}
            </button>

            <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
              <button type="button" className="btn btn-sm" onClick={() => goCard(idx - 1)}>
                {pick('Prev', '上一张')}
              </button>
              <button type="button" className="btn btn-sm" onClick={() => goCard(idx + 1)}>
                {pick('Next', '下一张')}
              </button>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {revealed && (
              <motion.div
                className="drill-answer-grid"
                initial={reduced ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={reduced ? undefined : { opacity: 0, height: 0 }}
                transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                style={{ overflow: 'hidden' }}
              >
                <div className="drill-ans-block">
                  <h4>{pick('Senior tech first 3 moves', '老师傅前 3 步铁律')}</h4>
                  <ol style={{ margin: 0, paddingLeft: 18 }}>
                    {stepsList.map(st => (
                      <li key={st} style={{ marginBottom: 6, fontSize: 14 }}>
                        {st}
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="drill-ans-block is-nz">
                  <h4>
                    <Languages size={14} /> {zh?'新西兰现场交接':'NZ Site Phrase (Read Aloud)'}
                  </h4>
                  <p className="drill-en-phrase" lang="en-NZ">{current.enFieldPhrase}</p>
                </div>
                {mode!=='en-NZ' && <details className="drill-ans-block" open={zh} lang="zh-CN">
                  <summary><Mic size={14}/> 中文思路</summary>
                  <p>{current.cnSpoken20s}</p>
                </details>}

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button type="button" className="inline-ref" onClick={() => onOpenKp(current.linkedKp)}>
                    {pick(`Open topic: ${current.linkedKp}`, `回到对应知识点：${current.linkedKp}`)}
                  </button>
                  {current.linkedTs && (
                    <button type="button" className="inline-ref ts-ref" onClick={() => current.linkedTs && onOpenTs(current.linkedTs)}>
                      {pick(`Open fault tree: ${current.linkedTs}`, `进入实操盲测树：${current.linkedTs}`)}
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
