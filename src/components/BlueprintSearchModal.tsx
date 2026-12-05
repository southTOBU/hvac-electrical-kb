import React, { useEffect, useMemo, useState } from 'react';
import { Command } from 'cmdk';
import { AlertTriangle, BookOpen, GitBranch, Mic, Search, X } from 'lucide-react';
import { searchKnowledge } from '../data/contentStore';
import { SearchHit } from '../types';

interface BlueprintSearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectHit: (hit: SearchHit) => void;
}

const KIND_META: Record<SearchHit['kind'], { label: string; icon: React.ReactNode }> = {
  kp: { label: '实战知识卡', icon: <BookOpen size={14} /> },
  ts: { label: '盲测排故树', icon: <GitBranch size={14} /> },
  alarm: { label: '原厂故障码', icon: <AlertTriangle size={14} /> },
  drill: { label: '15秒口述卡', icon: <Mic size={14} /> },
};

const HOT_QUERIES = ['过热度', '10067', '二分法', '抽空停机', '500 microns', '趋近温差', 'U4', '星三角'];

export const BlueprintSearchModal: React.FC<BlueprintSearchModalProps> = ({
  open,
  onClose,
  onSelectHit,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const hits = useMemo(() => searchKnowledge(query, 24), [query]);

  if (!open) return null;

  return (
    <div className="cmdk-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="全局快速检索">
      <div className="cmdk-panel" onClick={(e) => e.stopPropagation()}>
        <Command shouldFilter={false}>
          <div className="cmdk-input-row">
            <Search size={16} style={{ color: 'var(--ink-3)', flexShrink: 0 }} />
            <Command.Input
              autoFocus
              value={query}
              onValueChange={setQuery}
              placeholder="秒搜知识点、开利/大金故障码（如 10001 / U4）、英文词、口述卡…"
              className="cmdk-input"
            />
            <button type="button" className="bp-btn" onClick={onClose} aria-label="关闭搜索">
              <X size={14} />
            </button>
          </div>

          <Command.List className="cmdk-list">
            {!query.trim() ? (
              <div className="cmdk-empty-guide">
                <div style={{ fontSize: 12.5, color: 'var(--ink-3)', marginBottom: 8 }}>
                  高频现场热搜（点击直达）：
                </div>
                <div className="pill-row">
                  {HOT_QUERIES.map((hq) => (
                    <button
                      key={hq}
                      type="button"
                      className="filter-pill"
                      onClick={() => setQuery(hq)}
                    >
                      {hq}
                    </button>
                  ))}
                </div>
              </div>
            ) : hits.length === 0 ? (
              <Command.Empty className="cmdk-empty-guide">
                未找到与 “{query}” 匹配的内容，试试搜英文词（如 Superheat / Pump-down）或故障码（10008 / E3）。
              </Command.Empty>
            ) : (
              hits.map((h) => {
                const km = KIND_META[h.kind];
                return (
                  <Command.Item
                    key={`${h.kind}:${h.id}`}
                    value={`${h.kind}:${h.id}:${h.title}`}
                    onSelect={() => {
                      onSelectHit(h);
                      onClose();
                    }}
                    className="cmdk-item"
                  >
                    <div className="cmdk-item-top">
                      <span className="cmdk-kind-pill">
                        {km.icon} {km.label}
                      </span>
                      <strong>{h.title}</strong>
                    </div>
                    <div className="cmdk-item-sub">{h.subtitle}</div>
                  </Command.Item>
                );
              })
            )}
          </Command.List>
        </Command>
      </div>
    </div>
  );
};
