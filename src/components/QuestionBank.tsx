import React, { useState, useMemo, useEffect, useRef } from 'react';
import { ALL_QUESTIONS, AXIOM_BY_QID, QUESTION_BY_ID } from '../data/questions';
import { AXIOM_CLUSTERS } from '../data/derivationChains';
import { FsrsMap, saveFsrsState } from '../utils/fsrs';
import { ExamQuestion, FsrsCardState, StarTier } from '../types';

interface QuestionBankProps {
  fsrsMap: FsrsMap;
  examFocusMode?: boolean;
  onUpdateFsrsMap: (next: FsrsMap) => void;
  onGradeQuestion: (qid: string, grade: 'again' | 'hard' | 'good' | 'easy') => void;
  onOpenQuestion: (qid: string) => void;
  onJumpSection: (sectionCode: string) => void;
}

const EXACT_BANK_DUPLICATE_IDS = new Set(['A24', 'C39', 'C46', 'C52']);

type ScopeFilter =
  | { kind: 'all' }
  | { kind: 'due' }
  | { kind: 'unseen' }
  | { kind: 'weak' }
  | { kind: 'mastered' }
  | { kind: 'part'; prefix: '1.' | '2.' | '3.' | '4.' | '5.'; title: string }
  | { kind: 'axiom'; axiomId: string };

const DOMAIN_PARTS: Array<{ prefix: '1.' | '2.' | '3.' | '4.' | '5.'; code: string; title: string }> = [
  { prefix: '1.', code: '第一篇', title: '电磁、RLC与三相电网' },
  { prefix: '2.', code: '第二篇', title: '异步电机与降压启动' },
  { prefix: '3.', code: '第三篇', title: '配电保护与二次控制' },
  { prefix: '4.', code: '第四篇', title: '电子基础与四大神表' },
  { prefix: '5.', code: '第五篇', title: '接地漏保与安全规程' },
];

export const QuestionBank: React.FC<QuestionBankProps> = ({
  fsrsMap,
  examFocusMode = true,
  onUpdateFsrsMap,
  onGradeQuestion,
  onOpenQuestion,
  onJumpSection,
}) => {
  const [mode, setMode] = useState<'list' | 'flashcard'>('list');
  const [scope, setScope] = useState<ScopeFilter>({ kind: 'all' });
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'choice' | 'judge'>('ALL');
  const [tierFilter, setTierFilter] = useState<0 | StarTier>(0);
  const [tagFilter, setTagFilter] = useState<string>('全部');
  const [showTags, setShowTags] = useState<boolean>(false);
  const [dedupTwins, setDedupTwins] = useState<boolean>(false);
  const [importToast, setImportToast] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Flashcard state
  const [cardIdx, setCardIdx] = useState(0);
  const [cardPicked, setCardPicked] = useState<'A' | 'B' | 'C' | null>(null);

  const allTags = useMemo(() => {
    const s = new Set<string>();
    ALL_QUESTIONS.forEach((q) => q.tags.forEach((t) => s.add(t)));
    return ['全部', ...Array.from(s)];
  }, []);

  // Build Axiom -> Set<QID> index for fast category filtering
  const axiomQidSetMap = useMemo(() => {
    const m: Record<string, Set<string>> = {};
    AXIOM_CLUSTERS.forEach((ax) => {
      m[ax.id] = new Set([
        ...ax.choiceFoundationIds,
        ...ax.judgeVariantIds,
        ...ax.steps.flatMap((s) => s.questionIds),
      ]);
    });
    return m;
  }, []);

  const now = Date.now();

  // Live Queue Telemetry (preserving 100% of user's clicked records in fsrsMap!)
  const queueStats = useMemo(() => {
    let seen = 0;
    let mastered = 0;
    let weak = 0;
    let due = 0;
    ALL_QUESTIONS.forEach((q) => {
      const st = fsrsMap[q.id];
      if (!st) {
        due += 1;
      } else {
        seen += 1;
        if (st.stability >= 3) mastered += 1;
        if (st.lastGrade === 'again' || st.lastGrade === 'hard' || st.stability < 1.5) weak += 1;
        if (st.dueAt <= now) due += 1;
      }
    });
    return {
      seen,
      unseen: ALL_QUESTIONS.length - seen,
      mastered,
      weak,
      due,
    };
  }, [fsrsMap, now]);

  const matchesScope = (q: ExamQuestion, sc: ScopeFilter): boolean => {
    const st = fsrsMap[q.id];
    switch (sc.kind) {
      case 'all':
        return true;
      case 'due':
        return !st || st.dueAt <= now;
      case 'unseen':
        return !st;
      case 'weak':
        return Boolean(st && (st.lastGrade === 'again' || st.lastGrade === 'hard' || st.stability < 1.5));
      case 'mastered':
        return Boolean(st && st.stability >= 3);
      case 'part':
        return q.sectionCode.startsWith(sc.prefix);
      case 'axiom':
        return Boolean(axiomQidSetMap[sc.axiomId]?.has(q.id));
    }
  };

  const filtered: ExamQuestion[] = useMemo(() => {
    return ALL_QUESTIONS.filter((q) => {
      if (dedupTwins && (EXACT_BANK_DUPLICATE_IDS.has(q.id) || q.isDuplicateConcept)) return false;
      if (!matchesScope(q, scope)) return false;
      const qType = q.questionType || 'choice';
      if (typeFilter !== 'ALL' && qType !== qTypeFilterValue(typeFilter)) return false;
      if (tierFilter !== 0 && q.starTier !== tierFilter) return false;
      if (tagFilter !== '全部' && !q.tags.includes(tagFilter)) return false;
      if (query.trim()) {
        const kw = query.trim().toLowerCase();
        const hay = `${q.id} ${q.sourceRef} ${q.sectionCode} ${q.stem} ${q.options.A} ${q.options.B} ${q.options.C || ''} ${q.mnemonic} ${q.examTrap || ''} ${q.hvacApplication}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });
  }, [dedupTwins, scope, typeFilter, tierFilter, tagFilter, query, fsrsMap, now, axiomQidSetMap]);

  function qTypeFilterValue(tf: 'choice' | 'judge') {
    return tf;
  }

  const activeAxiomBanner =
    scope.kind === 'axiom' ? AXIOM_CLUSTERS.find((a) => a.id === scope.axiomId) : undefined;

  const activeCard = filtered.length > 0 ? filtered[cardIdx % filtered.length] : null;

  useEffect(() => {
    setCardIdx(0);
    setCardPicked(null);
  }, [scope, typeFilter, tierFilter, tagFilter, dedupTwins, query]);

  useEffect(() => {
    if (mode !== 'flashcard' || !activeCard) return;
    const isJ = activeCard.questionType === 'judge';
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key.toLowerCase();
      if (k === '1' || k === 'a') setCardPicked('A');
      else if (k === '2' || k === 'b') setCardPicked('B');
      else if (!isJ && (k === '3' || k === 'c') && activeCard.options.C) setCardPicked('C');
      else if (e.key === 'ArrowRight') {
        setCardPicked(null);
        setCardIdx((i) => i + 1);
      } else if (e.key === 'ArrowLeft') {
        setCardPicked(null);
        setCardIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, activeCard]);

  const handleExportProgress = () => {
    const blob = new Blob([JSON.stringify(fsrsMap, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `electro-hvac-fsrs-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Lossless additive merge import — NEVER overwrites or erases existing clicked records!
  const handleImportProgress = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}')) as Record<string, FsrsCardState>;
        if (!parsed || typeof parsed !== 'object') throw new Error('Invalid JSON');
        const merged: FsrsMap = { ...fsrsMap };
        let importedCount = 0;
        Object.entries(parsed).forEach(([qid, incoming]) => {
          if (!QUESTION_BY_ID[qid] || !incoming || typeof incoming.stability !== 'number') return;
          const existing = merged[qid];
          if (
            !existing ||
            (incoming.lastReviewedAt || 0) > (existing.lastReviewedAt || 0) ||
            incoming.reps > existing.reps
          ) {
            merged[qid] = incoming;
            importedCount += 1;
          }
        });
        onUpdateFsrsMap(merged);
        saveFsrsState(merged);
        setImportToast(`已无损合并 ${importedCount} 条记录（本地原有进度 100% 保留）`);
        setTimeout(() => setImportToast(null), 4000);
      } catch {
        setImportToast('存档文件格式不匹配，本地原有刷题记录完好未动');
        setTimeout(() => setImportToast(null), 4000);
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  };

  const isScopeActive = (target: ScopeFilter): boolean => {
    if (scope.kind !== target.kind) return false;
    if (scope.kind === 'part' && target.kind === 'part') return scope.prefix === target.prefix;
    if (scope.kind === 'axiom' && target.kind === 'axiom') return scope.axiomId === target.axiomId;
    return true;
  };

  return (
    <div className="page-pad">
      <div className="qbank-workbench-grid">
        {/* ====================================================================
           LEFT TAXONOMY SIDEBAR: QUEUES · 5 KNOWLEDGE VOLUMES · 12 MOTHER AXIOMS
           ==================================================================== */}
        <aside className="panel-frame qbank-sidebar" aria-label="知识域与母体分类导航">
          {/* Personal Progress Safe Vault */}
          <div
            style={{
              padding: '10px 11px',
              background: 'var(--bg-surface-inset)',
              border: '1px solid var(--line-strong)',
              borderRadius: 'var(--r-sm)',
              marginBottom: 10,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <span className="mono-num" style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--accent-copper)' }}>
                LOCAL PROGRESS · 自动实时存档
              </span>
              <span className="mono-num" style={{ fontSize: 10.5, color: 'var(--signal-safe)', fontWeight: 700 }}>
                已刷 {queueStats.seen}/{ALL_QUESTIONS.length}
              </span>
            </div>
            <div className="meter-track" style={{ marginBottom: 8 }}>
              <div
                className="meter-fill"
                style={{
                  width: `${Math.max(3, Math.round((queueStats.seen / ALL_QUESTIONS.length) * 100))}%`,
                  background: 'var(--signal-safe)',
                }}
              />
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className="tool-btn"
                style={{ flex: 1, justifyContent: 'center', fontSize: 11, padding: '4px 6px' }}
                onClick={handleExportProgress}
              >
                备份导出
              </button>
              <button
                type="button"
                className="tool-btn"
                style={{ flex: 1, justifyContent: 'center', fontSize: 11, padding: '4px 6px' }}
                onClick={() => fileInputRef.current?.click()}
                title="无损合并导入备份，绝不覆盖擦除当前已刷记录"
              >
                合并导入
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                style={{ display: 'none' }}
                onChange={handleImportProgress}
              />
            </div>
            {importToast && (
              <div className="mono-num" style={{ marginTop: 6, fontSize: 10.8, color: 'var(--signal-safe)' }}>
                {importToast}
              </div>
            )}
          </div>

          {/* 1. Smart FSRS Queues */}
          <div className="qbank-group-label">STUDY QUEUES · 智能刷题队列</div>
          {(
            [
              { sc: { kind: 'all' } as ScopeFilter, label: '全部题库总览', count: ALL_QUESTIONS.length },
              { sc: { kind: 'unseen' } as ScopeFilter, label: '未刷盲区新题', count: queueStats.unseen },
              { sc: { kind: 'due' } as ScopeFilter, label: '今日到期复习', count: queueStats.due },
              { sc: { kind: 'weak' } as ScopeFilter, label: '重点攻坚错题本', count: queueStats.weak },
              { sc: { kind: 'mastered' } as ScopeFilter, label: '已稳固掌握 (S≥3d)', count: queueStats.mastered },
            ]
          ).map((item, i) => (
            <button
              key={i}
              type="button"
              className={`qbank-nav-btn ${isScopeActive(item.sc) ? 'is-active' : ''}`}
              onClick={() => setScope(item.sc)}
            >
              <span>{item.label}</span>
              <span className="qbank-count-pill">{item.count}</span>
            </button>
          ))}

          {/* 2. Five Domain Knowledge Volumes */}
          <div className="qbank-group-label">KNOWLEDGE DOMAINS · 按五大知识域归类</div>
          {DOMAIN_PARTS.map((dp) => {
            const count = ALL_QUESTIONS.filter((q) => q.sectionCode.startsWith(dp.prefix)).length;
            const sc: ScopeFilter = { kind: 'part', prefix: dp.prefix, title: `${dp.code} · ${dp.title}` };
            return (
              <button
                key={dp.prefix}
                type="button"
                className={`qbank-nav-btn ${isScopeActive(sc) ? 'is-active' : ''}`}
                onClick={() => setScope(sc)}
              >
                <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  <strong className="mono-num" style={{ fontSize: 11, color: 'var(--accent-copper)', marginRight: 5 }}>
                    {dp.code}
                  </strong>
                  {dp.title}
                </span>
                <span className="qbank-count-pill">{count}</span>
              </button>
            );
          })}

          {/* 3. Twelve First-Principles Mother Axioms */}
          <div className="qbank-group-label">12 MOTHER AXIOMS · 按同源母体簇刷题</div>
          {AXIOM_CLUSTERS.map((ax) => {
            const count = axiomQidSetMap[ax.id]?.size || 0;
            const sc: ScopeFilter = { kind: 'axiom', axiomId: ax.id };
            return (
              <button
                key={ax.id}
                type="button"
                className={`qbank-nav-btn ${isScopeActive(sc) ? 'is-active' : ''}`}
                onClick={() => setScope(sc)}
                title={ax.title}
              >
                <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  <span className="mono-num" style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--signal-blueprint)', marginRight: 5 }}>
                    {ax.code.replace('AXIOM-', 'AX-')}
                  </span>
                  {ax.title}
                </span>
                <span className="qbank-count-pill">{count}</span>
              </button>
            );
          })}
        </aside>

        {/* ====================================================================
           RIGHT CLEAN WORKSPACE: TOOLBAR + AXIOM BANNER + CARDS / FLASHCARDS
           ==================================================================== */}
        <div>
          <div className="panel-frame" style={{ padding: '16px 20px', marginBottom: 16 }}>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                marginBottom: 12,
              }}
            >
              <div>
                <h1 style={{ fontSize: 19.5, margin: '0 0 2px' }}>
                  {scope.kind === 'all' && '全体系分类归宗题舱（单选筑基 + 判断拆弹）'}
                  {scope.kind === 'unseen' && '未刷盲区新题队列（优先扫除未点阅考点）'}
                  {scope.kind === 'due' && 'FSRS 今日待复习队列'}
                  {scope.kind === 'weak' && '重点攻坚错题与吃力本'}
                  {scope.kind === 'mastered' && '已稳固掌握题库（记忆稳定度 ≥ 3 天）'}
                  {scope.kind === 'part' && scope.title}
                  {scope.kind === 'axiom' && `${activeAxiomBanner?.code} · ${activeAxiomBanner?.title}`}
                </h1>
                <div style={{ fontSize: 12.8, color: 'var(--ink-secondary)' }}>
                  当前筛选命中 <strong className="mono-num">{filtered.length}</strong> 题 ｜ 所有点击作答与 FSRS 打卡自动保存在本机浏览器中
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <div className="seg-switch">
                  <button
                    type="button"
                    className={`seg-btn ${mode === 'list' ? 'is-active' : ''}`}
                    onClick={() => setMode('list')}
                  >
                    卡片矩阵
                  </button>
                  <button
                    type="button"
                    className={`seg-btn ${mode === 'flashcard' ? 'is-active' : ''}`}
                    onClick={() => {
                      setMode('flashcard');
                      setCardIdx(0);
                      setCardPicked(null);
                    }}
                  >
                    FSRS 闪卡特训
                  </button>
                </div>

                <button
                  type="button"
                  className="tool-btn"
                  style={
                    dedupTwins
                      ? {
                          borderColor: 'var(--signal-safe)',
                          background: 'var(--signal-safe-soft)',
                          color: 'var(--signal-safe)',
                          fontWeight: 700,
                        }
                      : undefined
                  }
                  onClick={() => setDedupTwins((v) => !v)}
                  title="隐藏与核心母题共享同一物理考点的变体/复刻题，只看独立母题"
                >
                  {dedupTwins ? '✓ 仅看独立母题' : '隐藏同源重题'}
                </button>
              </div>
            </div>

            {/* Single Clean Filter Row: Search + Question Type + Star Tier + Optional Tag Toggle */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
              <input
                type="search"
                spellCheck={false}
                placeholder="搜题库原号(447 / 694)、关键词(失压 / 频敏 / 三相五线 / 摇表)..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                style={{
                  flex: '1 1 230px',
                  padding: '7px 11px',
                  border: '1px solid var(--line-strong)',
                  borderRadius: 'var(--r-sm)',
                  background: 'var(--bg-surface-inset)',
                  color: 'var(--ink-primary)',
                  fontSize: 13.2,
                }}
              />

              <div className="seg-switch">
                {(
                  [
                    { k: 'ALL', label: '全题型' },
                    { k: 'choice', label: '单选' },
                    { k: 'judge', label: '判断' },
                  ] as const
                ).map((tp) => (
                  <button
                    key={tp.k}
                    type="button"
                    className={`seg-btn ${typeFilter === tp.k ? 'is-active' : ''}`}
                    style={{ padding: '5px 10px', fontSize: 12 }}
                    onClick={() => setTypeFilter(tp.k)}
                  >
                    {tp.label}
                  </button>
                ))}
              </div>

              <div className="seg-switch">
                {(
                  [
                    { k: 0, label: '全星级' },
                    { k: 3, label: '★★★必精' },
                    { k: 2, label: '★★悟道' },
                    { k: 1, label: '★速记' },
                  ] as const
                ).map((it) => (
                  <button
                    key={it.k}
                    type="button"
                    className={`seg-btn ${tierFilter === it.k ? 'is-active' : ''}`}
                    style={{ padding: '5px 9px', fontSize: 12 }}
                    onClick={() => setTierFilter(it.k)}
                  >
                    {it.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="tool-btn"
                style={
                  tagFilter !== '全部'
                    ? { borderColor: 'var(--accent-copper)', color: 'var(--accent-copper)' }
                    : undefined
                }
                onClick={() => setShowTags((v) => !v)}
              >
                {tagFilter !== '全部' ? `#${tagFilter} ×` : `细分标签 ${showTags ? '▴' : '▾'}`}
              </button>
              {tagFilter !== '全部' && (
                <button
                  type="button"
                  className="tool-btn"
                  onClick={() => setTagFilter('全部')}
                >
                  重置标签
                </button>
              )}
            </div>

            {showTags && (
              <div
                style={{
                  display: 'flex',
                  gap: 5,
                  flexWrap: 'wrap',
                  marginTop: 10,
                  paddingTop: 10,
                  borderTop: '1px dashed var(--line-subtle)',
                }}
              >
                {allTags.map((tg) => (
                  <button
                    key={tg}
                    type="button"
                    onClick={() => setTagFilter(tg)}
                    className="mono-num"
                    style={{
                      appearance: 'none',
                      fontSize: 11.2,
                      padding: '2.5px 8px',
                      borderRadius: 'var(--r-xs)',
                      border:
                        tagFilter === tg
                          ? '1px solid var(--accent-copper)'
                          : '1px solid var(--line-subtle)',
                      background:
                        tagFilter === tg ? 'var(--accent-copper-soft)' : 'var(--bg-surface-inset)',
                      color: tagFilter === tg ? 'var(--accent-copper)' : 'var(--ink-secondary)',
                      fontWeight: tagFilter === tg ? 700 : 500,
                      cursor: 'pointer',
                    }}
                  >
                    {tg}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Mother Axiom Context Banner when browsing an Axiom Cluster */}
          {activeAxiomBanner && (
            <div className="callout-box is-exam" style={{ margin: '0 0 16px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 8,
                  marginBottom: 6,
                }}
              >
                <span className="mono-num" style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent-amber)' }}>
                  {activeAxiomBanner.code} · 本源关系式：{activeAxiomBanner.rootFormula}
                </span>
                <button
                  type="button"
                  className="tool-btn"
                  style={{ padding: '2px 8px', fontSize: 11.2 }}
                  onClick={() => onJumpSection(activeAxiomBanner.sectionCodes[0])}
                >
                  精读讲义 §{activeAxiomBanner.sectionCodes[0]} →
                </button>
              </div>
              <div style={{ fontSize: 13.8, fontWeight: 600 }}>
                考场秒杀心法：{activeAxiomBanner.examHeuristic}
              </div>
            </div>
          )}

          {filtered.length === 0 && (
            <div className="panel-frame" style={{ padding: '36px 24px', textAlign: 'center', color: 'var(--ink-muted)' }}>
              当前分类与筛选条件下暂无题目，可点击左侧「全部题库总览」或清空搜索框。
            </div>
          )}

          {/* FLASHCARD IMMERSIVE MODE */}
          {mode === 'flashcard' && activeCard && (() => {
            const isJudge = activeCard.questionType === 'judge';
            const optKeys: Array<'A' | 'B' | 'C'> = isJudge ? ['A', 'B'] : ['A', 'B', 'C'];
            return (
              <div className="panel-frame" style={{ maxWidth: 820, margin: '0 auto', padding: '26px 30px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 16,
                    flexWrap: 'wrap',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <span className="brand-plate">{activeCard.id}</span>
                    <span className={`type-chip ${isJudge ? 'is-judge' : 'is-choice'}`}>
                      {isJudge ? '判断题' : '单选题'}
                    </span>
                    <span className="mono-num" style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                      §{activeCard.sectionCode} · {activeCard.sourceRef} · {(cardIdx % filtered.length) + 1}/{filtered.length}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <button
                      type="button"
                      className="tool-btn"
                      style={{ padding: '3px 8px' }}
                      onClick={() => {
                        setCardPicked(null);
                        setCardIdx((i) => Math.max(0, i - 1));
                      }}
                    >
                      ← 上一卡
                    </button>
                    <button
                      type="button"
                      className="tool-btn"
                      style={{ padding: '3px 8px' }}
                      onClick={() => {
                        setCardPicked(null);
                        setCardIdx((i) => i + 1);
                      }}
                    >
                      下一卡 →
                    </button>
                    <span className={`status-pill tier-${activeCard.starTier}`}>
                      {'★'.repeat(activeCard.starTier)}
                    </span>
                  </div>
                </div>

                <h2 style={{ fontSize: 19.5, lineHeight: 1.5, margin: '0 0 20px' }}>
                  {activeCard.stem}
                </h2>

                <div className={isJudge ? 'judge-opt-grid' : undefined}>
                  {optKeys.map((opt, idx) => {
                    const label = activeCard.options[opt];
                    if (!label) return null;
                    let cls = 'opt-btn';
                    if (cardPicked !== null) {
                      if (opt === activeCard.answer) cls += ' is-correct';
                      else if (opt === cardPicked) cls += ' is-wrong';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        className={cls}
                        style={isJudge ? { marginBottom: 0, justifyContent: 'center', padding: '14px 12px' } : undefined}
                        onClick={() => setCardPicked(opt)}
                      >
                        <span style={{ display: 'flex', gap: 9 }}>
                          <span className="mono-num" style={{ fontWeight: 700 }}>{opt}.</span>
                          <span>{label}</span>
                        </span>
                        <span className="kbd-cap">{idx + 1}</span>
                      </button>
                    );
                  })}
                </div>

                {cardPicked !== null && (
                  <div style={{ marginTop: 18 }}>
                    <div className="callout-box is-exam" style={{ margin: '0 0 12px' }}>
                      <div className="callout-cap">FIRST-PRINCIPLES DERIVATION · 物理源头推演</div>
                      <div
                        className="mono-num"
                        style={{ fontSize: 12.8, fontWeight: 700, marginBottom: 4, color: 'var(--accent-copper)' }}
                      >
                        口诀：{activeCard.mnemonic}
                      </div>
                      <p style={{ margin: 0, fontSize: 14.4 }}>{activeCard.derivation}</p>
                    </div>

                    {activeCard.examTrap && (
                      <div className="callout-box is-danger" style={{ margin: '0 0 12px' }}>
                        <div className="callout-cap">EXAM TRAP SURGERY · 审题防坑手术刀</div>
                        <p style={{ margin: 0, fontSize: 14 }}>{activeCard.examTrap}</p>
                      </div>
                    )}

                    {activeCard.relatedIds && activeCard.relatedIds.length > 0 && (
                      <div style={{ marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <span className="mono-num" style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                          同源互推：
                        </span>
                        {activeCard.relatedIds.map((rid) => {
                          const rq = QUESTION_BY_ID[rid];
                          if (!rq) return null;
                          return (
                            <button
                              key={rid}
                              type="button"
                              className={`q-badge-btn ${rq.questionType === 'judge' ? 'is-judge' : ''}`}
                              onClick={() => onOpenQuestion(rid)}
                            >
                              <span className="q-badge-dot" />
                              <span>{rid}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {examFocusMode ? (
                      <details className="ext-disclosure">
                        <summary>
                          <span>▸ 展开商业暖通 & 新西兰实战延伸（考后进阶）</span>
                          <span className="mono-num" style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>
                            OPTIONAL
                          </span>
                        </summary>
                        <div className="ext-disclosure-body">{activeCard.hvacApplication}</div>
                      </details>
                    ) : (
                      <div className="callout-box is-nz" style={{ margin: '0 0 18px' }}>
                        <div className="callout-cap">COMMERCIAL HVAC & NZ EST BRIDGE</div>
                        <p style={{ margin: 0, fontSize: 14 }}>{activeCard.hvacApplication}</p>
                      </div>
                    )}

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
                      {(
                        [
                          { g: 'again', label: '重来 (10m)' },
                          { g: 'hard', label: '吃力 (1d)' },
                          { g: 'good', label: '掌握 (3d+)' },
                          { g: 'easy', label: '秒杀 (7d+)' },
                        ] as const
                      ).map((btn) => (
                        <button
                          key={btn.g}
                          type="button"
                          className={btn.g === 'easy' ? 'btn-primary' : 'btn-outline'}
                          style={{ justifyContent: 'center' }}
                          onClick={() => {
                            onGradeQuestion(activeCard.id, btn.g);
                            setCardPicked(null);
                            setCardIdx((i) => i + 1);
                          }}
                        >
                          {btn.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* LIST GRID MODE */}
          {mode === 'list' && filtered.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 13 }}>
              {filtered.map((q) => {
                const st = fsrsMap[q.id];
                const isMastered = Boolean(st && st.stability >= 3);
                const isJ = q.questionType === 'judge';
                const ax = AXIOM_BY_QID[q.id];
                return (
                  <div
                    key={q.id}
                    className="panel-frame"
                    style={{
                      padding: '15px 17px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      borderColor: isMastered ? 'var(--signal-safe)' : undefined,
                    }}
                    onClick={() => onOpenQuestion(q.id)}
                  >
                    <div>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: 8,
                          gap: 6,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <span className="brand-plate">{q.id}</span>
                          <span className={`type-chip ${isJ ? 'is-judge' : 'is-choice'}`}>
                            {isJ ? '判断' : '单选'}
                          </span>
                          <span className="mono-num" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                            §{q.sectionCode} · {q.sourceRef}
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                          {st && (
                            <span
                              className="mono-num"
                              style={{
                                fontSize: 10.8,
                                color: isMastered ? 'var(--signal-safe)' : 'var(--accent-copper)',
                                fontWeight: 700,
                              }}
                            >
                              {isMastered ? `● 稳固 ${st.stability}d` : `◐ 已练(${st.reps})`}
                            </span>
                          )}
                          <span className={`status-pill tier-${q.starTier}`}>
                            {'★'.repeat(q.starTier)}
                          </span>
                        </div>
                      </div>

                      <div style={{ fontSize: 14.5, fontWeight: 600, lineHeight: 1.48, marginBottom: 10 }}>
                        {q.stem}
                      </div>
                    </div>

                    <div
                      style={{
                        borderTop: '1px solid var(--line-subtle)',
                        paddingTop: 8,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: 11.8,
                        gap: 8,
                      }}
                    >
                      <span
                        className="mono-num"
                        style={{
                          color: 'var(--ink-secondary)',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {ax ? `${ax.code} · ${ax.title}` : `归属讲义 §${q.sectionCode}`}
                      </span>
                      <button
                        type="button"
                        className="tool-btn"
                        style={{ padding: '2px 8px', fontSize: 11, flexShrink: 0 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          onJumpSection(q.sectionCode);
                        }}
                      >
                        §{q.sectionCode}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
