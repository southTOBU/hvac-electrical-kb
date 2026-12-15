import { searchKnowledge } from '../data/search';
import type React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Command } from 'cmdk';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AlertTriangle, BookOpen, Briefcase, Camera, GitBranch, Mic, Search, X } from 'lucide-react';
import { articles, caseEditions, treeEditions } from '../data/contentStore';
import { useLanguage } from '../language';
import type { SearchHit } from '../types';
import { EASE_OUT_EXPO } from './MotionPrimitives';
import { playDetent } from '../utils/tactileAudio';

interface BlueprintSearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectHit: (hit: SearchHit) => void;
}

type KindFilter = 'all' | SearchHit['kind'];
const enKinds:Record<KindFilter,string>={all:'All',lab:'Station',photo:'Site photo','kp':'Topic',case:'Case',ts:'Fault tree',alarm:'Alarm',drill:'Spoken drill'};

const KIND_META: Record<SearchHit['kind'], { label: string; icon: React.ReactNode }> = {
  photo: { label: '照片点位', icon: <Camera size={13}/> },
  lab: { label: '实验室', icon: <GitBranch size={13} /> },
  kp: { label: '知识卡', icon: <BookOpen size={13} /> },
  case: { label: '实战卷宗', icon: <Briefcase size={13} /> },
  ts: { label: '排故树', icon: <GitBranch size={13} /> },
  alarm: { label: '原厂故障码', icon: <AlertTriangle size={13} /> },
  drill: { label: '15秒口述', icon: <Mic size={13} /> },
};

const FILTER_OPTIONS: [KindFilter, string][] = [
  ['all', '全部'],
  ['lab', '实验室'],
  ['photo', '实景'],
  ['kp', '知识卡'],
  ['case', '案例卷宗'],
  ['ts', '排故树'],
  ['alarm', '故障码'],
  ['drill', '口述卡'],
];

const HOT_QUERIES = ['R22', '过热度', '10067', 'CASE-01', '二分法', '抽空停机', '500 microns', '趋近温差', 'U4', '星三角'];

export const BlueprintSearchModal: React.FC<BlueprintSearchModalProps> = ({
  open,
  onClose,
  onSelectHit,
}) => {
  const {zh,t}=useLanguage();
  const [query, setQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<KindFilter>('all');
  const reduced = useReducedMotion();
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setKindFilter('all');
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab' && panel.current) {
        const fields = panel.current.querySelectorAll<HTMLElement>('input, button:not(:disabled)');
        const first = fields[0], last = fields[fields.length-1];
        if (document.activeElement === (e.shiftKey?first:last)) {
          e.preventDefault();
          (e.shiftKey?last:first)?.focus();
        }
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const rawHits = useMemo(() => searchKnowledge(query, Infinity), [query]);
  const hits = useMemo(
    () => kindFilter === 'all' ? rawHits : rawHits.filter((h) => h.kind === kindFilter),
    [rawHits, kindFilter]
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="cmdk-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={t('search')}
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduced ? undefined : { opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
        >
          <motion.div
            className="cmdk-panel"
            ref={panel}
            initial={reduced ? false : { opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, y: -6, scale: 0.985 }}
            transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
            onClick={(e) => e.stopPropagation()}
          >
            <Command shouldFilter={false} label={t('search')}>
              <div className="cmdk-input-row">
                <Search size={16} />
                <Command.Input
                  autoFocus
                  value={query}
                  onValueChange={setQuery}
                  placeholder={zh?'搜知识点、仪表、照片点位、案例或故障码…':'Search topics, stations, cases or alarms…'}
                  className="cmdk-input"
                />
                <button type="button" className="icon-btn" onClick={onClose} aria-label={zh?'关闭搜索':'Close search'}>
                  <X size={16} />
                </button>
              </div>

              {query.trim() && (
                <div className="cmdk-filters">
                  <div className="pill-row">
                    {FILTER_OPTIONS.map(([k, lbl]) => {
                      const cnt = k === 'all' ? rawHits.length : rawHits.filter((h) => h.kind === k).length;
                      return (
                        <button
                          key={k}
                          type="button"
                          className={`chip ${kindFilter === k ? 'is-on' : ''}`}
                          aria-pressed={kindFilter===k}
                          onClick={() => {
                            playDetent();
                            setKindFilter(k);
                          }}
                        >
                          {zh?lbl:enKinds[k]} <span className="num">{cnt}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <Command.List className="cmdk-list">
                {!query.trim() ? (
                  <div className="cmdk-empty-guide">
                    <div className="cmdk-hint">
                      {zh?'常用检索 · 从测点、工况或编号开始':'Try a test point, condition or reference number'}
                    </div>
                    <div className="pill-row">
                      {(zh?HOT_QUERIES:['R22','Superheat','10067','CASE-01','LoZ','Pump-down','500 microns','Approach','U4','MEN']).map((hq) => (
                        <button
                          key={hq}
                          type="button"
                          className="chip"
                          onClick={() => {
                            playDetent();
                            setQuery(hq);
                          }}
                        >
                          {hq}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : hits.length === 0 ? (
                  <Command.Empty className="cmdk-empty-guide">
                    {zh?'未找到匹配项。试试案例号或故障码。':'No matches. Try a case number or alarm code.'}
                  </Command.Empty>
                ) : (
                  hits.map((h) => {
                    const km = KIND_META[h.kind];
                    const translated=articles[h.id]?.english??treeEditions[h.id]?.english??caseEditions[h.id]?.english;
                    return (
                      <Command.Item
                        key={`${h.kind}:${h.id}`}
                        value={`${h.kind}:${h.id}:${h.title}`}
                        onSelect={() => {
                          playDetent();
                          onSelectHit(h);
                          onClose();
                        }}
                        className="cmdk-item"
                      >
                        <div className="cmdk-item-top">
                          <span className="cmdk-kind-pill">
                            {km.icon} {zh?km.label:enKinds[h.kind]}
                          </span>
                          <strong>{zh?h.title:translated?.title??h.enTitle??h.title}</strong>
                        </div>
                        <div className="cmdk-item-sub">{zh?h.subtitle:h.enSubtitle??h.subtitle}</div>
                      </Command.Item>
                    );
                  })
                )}
              </Command.List>

              <div className="cmdk-footer">
                <span className="cmdk-footer-keys">
                  <span><kbd>↑</kbd> <kbd>↓</kbd> {zh?'选择':'Select'}</span>
                  <span><kbd>Enter</kbd> {zh?'直达':'Open'}</span>
                  <span><kbd>Esc</kbd> {zh?'关闭':'Close'}</span>
                </span>
                <span>
                  {query.trim() ? zh?`命中 ${hits.length} 条`:`${hits.length} results` : zh?'全库索引就绪':'Index ready'}
                </span>
              </div>
            </Command>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
