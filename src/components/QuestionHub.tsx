import React, { useMemo, useState } from 'react';
import { DOMAINS, KP_BY_ID, QUESTIONS, WrongBookMap } from '../data/contentStore';
import { FsrsMap, scheduleFsrsReview } from '../utils/fsrs';
import { KbQuestion } from '../types';

interface QuestionCardProps {
  question: KbQuestion;
  fsrsMap: FsrsMap;
  wrongBook: WrongBookMap;
  showKpLink?: boolean;
  onAttempt: (questionId: string, chosen: string, isCorrect: boolean) => void;
  onRateFsrs: (questionId: string, grade: 'again' | 'hard' | 'good' | 'easy') => void;
  onOpenKp: (kpId: string) => void;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  fsrsMap,
  wrongBook,
  showKpLink = true,
  onAttempt,
  onRateFsrs,
  onOpenKp,
}) => {
  const [picked, setPicked] = useState<string | null>(null);
  const [ratedLabel, setRatedLabel] = useState<string | null>(null);

  const fsrsState = fsrsMap[question.id];
  const wbEntry = wrongBook[question.id];
  const parentKp = KP_BY_ID[question.kp];

  const handleChoose = (optKey: string) => {
    if (picked !== null) return;
    const ok = optKey === question.answer;
    setPicked(optKey);
    onAttempt(question.id, optKey, ok);
  };

  const handleGrade = (g: 'again' | 'hard' | 'good' | 'easy', label: string) => {
    onRateFsrs(question.id, g);
    setRatedLabel(label);
  };

  return (
    <article className="q-plate" id={`q-${question.id}`}>
      <div className="q-plate-hdr">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span className="mono" style={{ fontWeight: 700, color: 'var(--cobalt)' }}>
            [{question.id}]
          </span>
          <span style={{ fontSize: 12, color: 'var(--ink-3)' }}>
            {question.type === 'judge' ? '判断题' : '单选题'} · {question.source}
          </span>
          {wbEntry && !wbEntry.mastered && (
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
              错题本 · 曾错 {wbEntry.wrongCount} 次
            </span>
          )}
        </div>

        {showKpLink && parentKp && (
          <button type="button" className="inline-ref" onClick={() => onOpenKp(parentKp.id)}>
            所属知识点：{parentKp.title}
          </button>
        )}
      </div>

      <div style={{ fontWeight: 600, fontSize: 15.5, color: 'var(--ink)' }}>{question.stem}</div>

      <div className="opt-list">
        {Object.entries(question.options).map(([optKey, optText]) => {
          let cls = 'opt-row';
          if (picked !== null) {
            if (optKey === question.answer) cls += ' correct';
            else if (optKey === picked) cls += ' wrong';
          }
          return (
            <button
              key={optKey}
              type="button"
              className={cls}
              onClick={() => handleChoose(optKey)}
            >
              <span className="mono" style={{ fontWeight: 700 }}>
                {optKey}.
              </span>
              <span>{optText}</span>
            </button>
          );
        })}
      </div>

      {picked !== null && (
        <div className="fsrs-strip">
          <div style={{ fontSize: 13.5, color: 'var(--ink-2)', display: 'grid', gap: 6 }}>
            <div>
              <strong style={{ color: picked === question.answer ? 'var(--emerald)' : 'var(--vermilion)' }}>
                {picked === question.answer ? '回答正确！' : `回答错误（标准答案：${question.answer}）`}
              </strong>{' '}
              {question.explanation}
            </div>
            {question.trap && (
              <div style={{ color: 'var(--amber)' }}>
                <strong>防坑拆解：</strong>
                {question.trap}
              </div>
            )}
            {question.mnemonic && (
              <div>
                <strong>记忆口诀：</strong>
                {question.mnemonic}
              </div>
            )}
            {question.fieldUse && (
              <div>
                <strong>暖通现场应用：</strong>
                {question.fieldUse}
              </div>
            )}
            {question.standardNote && (
              <div style={{ color: 'var(--cobalt)' }}>
                <strong>现行标准对照说明：</strong>
                {question.standardNote}
              </div>
            )}
          </div>

          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 12, color: 'var(--ink-3)' }}>
              {ratedLabel ? (
                <span style={{ color: 'var(--emerald)', fontWeight: 700 }}>
                  ✓ 已安排下次 FSRS 间隔复习（{ratedLabel}）
                </span>
              ) : (
                <span>
                  FSRS 记忆调度评分
                  {fsrsState ? `（已复习 ${fsrsState.reps} 次 · 稳定度 ${fsrsState.stability} 天）` : ''}：
                </span>
              )}
            </div>
            <div className="fsrs-grid">
              <button
                type="button"
                className="bp-btn danger"
                onClick={() => handleGrade('again', '10 分钟后重测')}
              >
                忘记重来 · 10m
              </button>
              <button
                type="button"
                className="bp-btn"
                onClick={() => handleGrade('hard', '困难 · 1～2天')}
              >
                犹豫困难 · 1d+
              </button>
              <button
                type="button"
                className="bp-btn active"
                onClick={() => handleGrade('good', '良好掌握 · 3d+')}
              >
                良好掌握 · 3d+
              </button>
              <button
                type="button"
                className="bp-btn primary"
                onClick={() => handleGrade('easy', '秒杀简单 · 7d+')}
              >
                秒杀简单 · 7d+
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
};

interface QuestionHubProps {
  fsrsMap: FsrsMap;
  wrongBook: WrongBookMap;
  initialSubTab?: 'all' | 'wrong' | 'due';
  onAttempt: (questionId: string, chosen: string, isCorrect: boolean) => void;
  onRateFsrs: (questionId: string, grade: 'again' | 'hard' | 'good' | 'easy') => void;
  onOpenKp: (kpId: string) => void;
}

export const QuestionHub: React.FC<QuestionHubProps> = ({
  fsrsMap,
  wrongBook,
  initialSubTab = 'all',
  onAttempt,
  onRateFsrs,
  onOpenKp,
}) => {
  const [subTab, setSubTab] = useState<'all' | 'wrong' | 'due'>(initialSubTab);
  const [domainFilter, setDomainFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'choice' | 'judge'>('all');

  const now = Date.now();
  const wrongActiveList = useMemo(
    () => QUESTIONS.filter((q) => wrongBook[q.id] && !wrongBook[q.id].mastered),
    [wrongBook]
  );
  const dueList = useMemo(
    () =>
      QUESTIONS.filter((q) => {
        const st = fsrsMap[q.id];
        return !st || st.dueAt <= now;
      }),
    [fsrsMap, now]
  );

  const filtered = useMemo(() => {
    const base =
      subTab === 'wrong' ? wrongActiveList : subTab === 'due' ? dueList : QUESTIONS;
    return base.filter((q) => {
      if (domainFilter !== 'all' && q.domain !== domainFilter) return false;
      if (typeFilter !== 'all' && q.type !== typeFilter) return false;
      return true;
    });
  }, [subTab, wrongActiveList, dueList, domainFilter, typeFilter]);

  return (
    <div style={{ padding: '22px 28px 48px' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          paddingBottom: 16,
          marginBottom: 18,
          borderBottom: '1.5px solid var(--rule-heavy)',
        }}
      >
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`bp-btn ${subTab === 'all' ? 'primary' : ''}`}
            onClick={() => setSubTab('all')}
          >
            按知识体系刷题 ({QUESTIONS.length})
          </button>
          <button
            type="button"
            className={`bp-btn ${subTab === 'wrong' ? 'danger' : ''}`}
            onClick={() => setSubTab('wrong')}
          >
            错题本攻坚 ({wrongActiveList.length})
          </button>
          <button
            type="button"
            className={`bp-btn ${subTab === 'due' ? 'primary' : ''}`}
            onClick={() => setSubTab('due')}
          >
            FSRS 今日到期复习 ({dueList.length})
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <select
            aria-label="按知识领域筛选考题"
            value={domainFilter}
            onChange={(e) => setDomainFilter(e.target.value)}
            className="bp-btn"
          >
            <option value="all">全部知识领域</option>
            {DOMAINS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title}
              </option>
            ))}
          </select>

          <select
            aria-label="按题型筛选"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'all' | 'choice' | 'judge')}
            className="bp-btn"
          >
            <option value="all">全部题型（单选+判断）</option>
            <option value="choice">仅单选题</option>
            <option value="judge">仅判断题</option>
          </select>
        </div>
      </div>

      {subTab === 'wrong' && wrongActiveList.length === 0 ? (
        <div className="bp-callout tip">
          <div className="bp-callout-hdr">WRONG-BOOK CLEAR · 错题本当前已清空</div>
          <p style={{ margin: 0 }}>
            答错任意题目会自动收录进错题本；在错题本中连续两次答对即可自动销号毕业！所有考题均已挂载至对应知识点下方。
          </p>
        </div>
      ) : (
        <div style={{ maxWidth: 900 }}>
          <div style={{ fontSize: 13, color: 'var(--ink-3)', marginBottom: 12 }}>
            当前筛选共 <strong className="mono">{filtered.length}</strong> 道题（点击题卡右上角标签可直接跳回所属知识点精读原理）：
          </div>
          {filtered.slice(0, 40).map((q) => (
            <QuestionCard
              key={`${subTab}-${q.id}`}
              question={q}
              fsrsMap={fsrsMap}
              wrongBook={wrongBook}
              onAttempt={onAttempt}
              onRateFsrs={onRateFsrs}
              onOpenKp={onOpenKp}
            />
          ))}
          {filtered.length > 40 && (
            <div style={{ fontSize: 13, color: 'var(--ink-3)', textAlign: 'center', padding: 12 }}>
              已显示前 40 题，请选择上方知识领域细分筛选或进入具体知识点页面按节练习。
            </div>
          )}
        </div>
      )}
    </div>
  );
};
