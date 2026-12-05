import React, { useEffect, useMemo, useRef, useState } from 'react';
import { searchKnowledgeBase } from '../data/contentStore';
import { SearchHit } from '../types';

interface BlueprintSearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectHit: (hit: SearchHit) => void;
}

export const BlueprintSearchModal: React.FC<BlueprintSearchModalProps> = ({
  open,
  onClose,
  onSelectHit,
}) => {
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setCursor(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const hits = useMemo(() => searchKnowledgeBase(query || '压缩机 三相 漏电 IPM BACnet'), [query]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setCursor((c) => Math.min(hits.length - 1, c + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setCursor((c) => Math.max(0, c - 1));
    } else if (e.key === 'Enter' && hits[cursor]) {
      e.preventDefault();
      onSelectHit(hits[cursor]);
      onClose();
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="全局全文检索"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="search-dialog" onKeyDown={handleKeyDown}>
        <div className="search-input-row">
          <span className="mono" style={{ color: 'var(--cobalt)', fontWeight: 700 }}>
            SEARCH
          </span>
          <input
            ref={inputRef}
            type="text"
            className="search-input"
            placeholder="输入任意关键词：C/S/R、星三角、IPM、四通阀、AS/NZS 3000、BACnet、题号 B40…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setCursor(0);
            }}
          />
          <button type="button" className="bp-btn" style={{ minHeight: 30 }} onClick={onClose}>
            ESC
          </button>
        </div>

        <div className="search-results">
          {hits.length === 0 ? (
            <div style={{ padding: 24, textAlign: 'center', color: 'var(--ink-3)' }}>
              未找到匹配条目，请尝试输入元件名、标准号或故障现象。
            </div>
          ) : (
            hits.map((h, idx) => (
              <button
                key={`${h.kind}-${h.id}`}
                type="button"
                className={`search-hit-btn ${idx === cursor ? 'selected' : ''}`}
                onClick={() => {
                  onSelectHit(h);
                  onClose();
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <strong>{h.title}</strong>
                  <span className="mono" style={{ fontSize: 11, color: 'var(--cobalt)' }}>
                    {h.kind === 'kp' ? '知识点' : h.kind === 'ts' ? '排故树' : '挂载真题'}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--ink-3)', margin: '2px 0' }}>{h.subtitle}</div>
                <div style={{ fontSize: 12.5, color: 'var(--ink-2)' }}>{h.snippet}</div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
