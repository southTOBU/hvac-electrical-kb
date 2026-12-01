import React, { useState, useEffect } from 'react';
import { AXIOM_BY_QID, QUESTION_BY_ID } from '../data/questions';
import { ExamQuestion, FsrsCardState } from '../types';

interface QuestionDrawerProps {
  question: ExamQuestion | null;
  fsrsState?: FsrsCardState;
  examFocusMode?: boolean;
  onClose: () => void;
  onSelectQuestion: (qid: string) => void;
  onStepQuestion?: (delta: -1 | 1) => void;
  onGrade: (qid: string, grade: 'again' | 'hard' | 'good' | 'easy') => void;
  onJumpSection: (sectionCode: string) => void;
  onJumpAxiom?: (axiomId: string) => void;
}

const TIER_LABELS: Record<number, string> = {
  3: '★★★ 看家真功夫',
  2: '★★ 借壳悟道题',
  1: '★ 应试速记题',
};

export const QuestionDrawer: React.FC<QuestionDrawerProps> = ({
  question,
  fsrsState,
  examFocusMode = true,
  onClose,
  onSelectQuestion,
  onStepQuestion,
  onGrade,
  onJumpSection,
  onJumpAxiom,
}) => {
  const [picked, setPicked] = useState<'A' | 'B' | 'C' | null>(null);

  useEffect(() => {
    setPicked(null);
  }, [question?.id]);

  useEffect(() => {
    if (!question) return;
    const isJudge = question.questionType === 'judge';
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key.toLowerCase();
      if (k === '1' || k === 'a') {
        setPicked('A');
      } else if (k === '2' || k === 'b') {
        setPicked('B');
      } else if (!isJudge && (k === '3' || k === 'c') && question.options.C) {
        setPicked('C');
      } else if (e.key === ' ') {
        e.preventDefault();
        setPicked(question.answer);
      } else if (e.key === 'ArrowLeft' && onStepQuestion) {
        e.preventDefault();
        onStepQuestion(-1);
      } else if (e.key === 'ArrowRight' && onStepQuestion) {
        e.preventDefault();
        onStepQuestion(1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [question, onStepQuestion]);

  if (!question) return null;

  const isJudge = question.questionType === 'judge';
  const revealed = picked !== null;
  const motherAxiom = AXIOM_BY_QID[question.id];
  const optionKeys: Array<'A' | 'B' | 'C'> = isJudge ? ['A', 'B'] : ['A', 'B', 'C'];

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="drawer-sheet" onClick={(e) => e.stopPropagation()} aria-label="真题深度推演抽屉">
        {/* Sticky Instrument Topbar */}
        <div
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 5,
            background: 'var(--bg-surface)',
            padding: '13px 18px',
            borderBottom: '1px solid var(--line-strong)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
            <span className="brand-plate">{question.id}</span>
            <span className={`type-chip ${isJudge ? 'is-judge' : 'is-choice'}`}>
              {isJudge ? '判断题' : '单选题'}
            </span>
            <span className="mono-num" style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
              {question.sourceRef}
            </span>
            <span className={`status-pill tier-${question.starTier}`}>
              {TIER_LABELS[question.starTier]}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            {onStepQuestion && (
              <>
                <button type="button" className="tool-btn" style={{ padding: '4px 7px' }} onClick={() => onStepQuestion(-1)} title="上一题 (←)">
                  ←
                </button>
                <button type="button" className="tool-btn" style={{ padding: '4px 7px' }} onClick={() => onStepQuestion(1)} title="下一题 (→)">
                  →
                </button>
              </>
            )}
            <button type="button" className="tool-btn" onClick={onClose}>
              关闭 <span className="kbd-cap">ESC</span>
            </button>
          </div>
        </div>

        <div style={{ padding: '20px 22px 44px', flex: 1 }}>
          {/* Domain Breadcrumb + Mother Axiom + Variant Role Pills */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14, alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => {
                onJumpSection(question.sectionCode);
                onClose();
              }}
              className="mono-num"
              style={{
                appearance: 'none',
                cursor: 'pointer',
                fontSize: 10.8,
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 'var(--r-xs)',
                background: 'var(--accent-copper-soft)',
                color: 'var(--accent-copper)',
                border: '1px solid var(--accent-copper)',
              }}
            >
              精读章节 §{question.sectionCode} ↗
            </button>
            {motherAxiom && (
              <button
                type="button"
                onClick={() => {
                  if (onJumpAxiom) {
                    onJumpAxiom(motherAxiom.id);
                    onClose();
                  }
                }}
                className="mono-num"
                style={{
                  appearance: 'none',
                  cursor: onJumpAxiom ? 'pointer' : 'default',
                  fontSize: 10.8,
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: 'var(--r-xs)',
                  background: 'var(--signal-blueprint-soft)',
                  color: 'var(--signal-blueprint)',
                  border: '1px solid var(--signal-blueprint)',
                }}
              >
                {motherAxiom.code} 同源簇
              </button>
            )}
            <span
              className="mono-num"
              style={{
                fontSize: 10.5,
                fontWeight: 600,
                padding: '2px 7px',
                borderRadius: 'var(--r-xs)',
                background: question.isDuplicateConcept ? 'var(--bg-surface-subtle)' : 'var(--signal-safe-soft)',
                color: question.isDuplicateConcept ? 'var(--ink-secondary)' : 'var(--signal-safe)',
                border: '1px solid var(--line-subtle)',
              }}
            >
              {question.isDuplicateConcept ? '↔ 同源变体演练' : '● 核心独立母题'}
            </span>
            {question.tags.map((tg) => (
              <span
                key={tg}
                className="mono-num"
                style={{
                  fontSize: 11,
                  padding: '2px 7px',
                  background: 'var(--bg-surface-subtle)',
                  borderRadius: 'var(--r-xs)',
                  color: 'var(--ink-secondary)',
                }}
              >
                #{tg}
              </span>
            ))}
          </div>

          <h3 style={{ fontSize: 18, lineHeight: 1.52, margin: '0 0 18px' }}>{question.stem}</h3>

          {/* Options: 2-column switch for True/False, stacked rows for Choice */}
          <div className={isJudge ? 'judge-opt-grid' : undefined}>
            {optionKeys.map((optKey, idx) => {
              const label = question.options[optKey];
              if (!label) return null;
              let cls = 'opt-btn';
              if (revealed) {
                if (optKey === question.answer) cls += ' is-correct';
                else if (optKey === picked) cls += ' is-wrong';
              }
              return (
                <button
                  key={optKey}
                  type="button"
                  className={cls}
                  style={isJudge ? { marginBottom: 0, justifyContent: 'center', padding: '14px 12px' } : undefined}
                  onClick={() => setPicked(optKey)}
                >
                  <span style={{ display: 'flex', alignItems: 'flex-start', gap: 9 }}>
                    <span className="mono-num" style={{ fontWeight: 700, minWidth: 18 }}>
                      {optKey}.
                    </span>
                    <span>{label}</span>
                  </span>
                  <span className="kbd-cap">{idx + 1}</span>
                </button>
              );
            })}
          </div>

          {!revealed && (
            <div style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <span className="mono-num" style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                快捷键：<span className="kbd-cap">1</span>/<span className="kbd-cap">2</span>{!isJudge && <>/<span className="kbd-cap">3</span></>} 作答 · <span className="kbd-cap">Space</span> 揭晓解析
              </span>
              <button
                type="button"
                className="tool-btn"
                onClick={() => setPicked(question.answer)}
              >
                直接看推演
              </button>
            </div>
          )}

            {revealed && (
            <div style={{ marginTop: 18 }}>
              {question.starTier === 1 && (
                <div className="fossil-banner">
                  ★ 应试速记活化石：本题属国内旧型号或行政条文，用下方口诀 5 秒锁死这 1 分即可，考完直接忘掉，切勿耗费脑力深究！
                </div>
              )}

              {/* 1. First-Principles Derivation */}
              <div className="callout-box is-exam" style={{ margin: '0 0 12px' }}>
                <div className="callout-cap">
                  STANDARD ANSWER: {question.answer} ({question.options[question.answer]}) · {question.starTier === 1 ? '5秒速记判据' : '第一性物理源头推演'}
                </div>
                <div className="mono-num" style={{ fontSize: 13, fontWeight: 700, marginBottom: 6, color: 'var(--accent-copper)' }}>
                  口诀：{question.mnemonic}
                </div>
                <p style={{ margin: 0, fontSize: 14.3, lineHeight: 1.62 }}>{question.derivation}</p>
              </div>

              {/* 2. Exam-Oriented Trap Decoder (when available) */}
              {question.examTrap && (
                <div className="callout-box is-danger" style={{ margin: '0 0 12px' }}>
                  <div className="callout-cap">EXAM TRAP SURGERY · 面向应试的审题防坑手术刀</div>
                  <p style={{ margin: 0, fontSize: 13.8, lineHeight: 1.58 }}>{question.examTrap}</p>
                </div>
              )}

              {/* 3. Mutual Derivation Sibling Graph (Evergreen Backlinks) */}
              {((question.relatedIds && question.relatedIds.length > 0) || motherAxiom) && (
                <div
                  style={{
                    padding: '12px 14px',
                    border: '1px solid var(--line-strong)',
                    borderRadius: 'var(--r-sm)',
                    background: 'var(--bg-surface-inset)',
                    marginBottom: 12,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <span className="mono-num" style={{ fontSize: 11, fontWeight: 700, color: 'var(--ink-muted)' }}>
                      MUTUAL DERIVATION GRAPH · 同源衍射与互推题链
                    </span>
                    {motherAxiom && onJumpAxiom && (
                      <button
                        type="button"
                        className="tool-btn"
                        style={{ fontSize: 11, padding: '2px 7px' }}
                        onClick={() => {
                          onJumpAxiom(motherAxiom.id);
                          onClose();
                        }}
                      >
                        {motherAxiom.code} 母体全景 →
                      </button>
                    )}
                  </div>

                  {question.relatedIds && question.relatedIds.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      {question.relatedIds.map((rid) => {
                        const rq = QUESTION_BY_ID[rid];
                        if (!rq) return null;
                        const rIsJ = rq.questionType === 'judge';
                        return (
                          <button
                            key={rid}
                            type="button"
                            onClick={() => onSelectQuestion(rid)}
                            style={{
                              width: '100%',
                              textAlign: 'left',
                              appearance: 'none',
                              padding: '6px 9px',
                              border: '1px solid var(--line-subtle)',
                              borderRadius: 'var(--r-xs)',
                              background: 'var(--bg-surface)',
                              color: 'var(--ink-primary)',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 8,
                              fontSize: 12.4,
                            }}
                          >
                            <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              <strong className="mono-num" style={{ color: rIsJ ? 'var(--signal-blueprint)' : 'var(--accent-copper)' }}>
                                {rid}[{rIsJ ? '判' : '选'}]
                              </strong>{' '}
                              {rq.stem}
                            </span>
                            <span className="mono-num" style={{ fontSize: 10.5, color: 'var(--ink-muted)', flexShrink: 0 }}>
                              联动 →
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* 4. Commercial HVAC & NZ EST Application (Cleanly folded in Exam Focus Mode to prevent distraction!) */}
              {examFocusMode ? (
                <details className="ext-disclosure">
                  <summary>
                    <span>▸ 展开商业智能暖通 & 新西兰 EST 实战延伸（考后进阶，不干扰近期背题）</span>
                    <span className="mono-num" style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>OPTIONAL</span>
                  </summary>
                  <div className="ext-disclosure-body">{question.hvacApplication}</div>
                </details>
              ) : (
                <div className="callout-box is-nz" style={{ margin: '0 0 14px' }}>
                  <div className="callout-cap">COMMERCIAL HVAC & NZ EST FIELD MAPPING</div>
                  <p style={{ margin: 0, fontSize: 14, lineHeight: 1.58 }}>{question.hvacApplication}</p>
                </div>
              )}

              {/* 5. FSRS Scheduler */}
              <div
                style={{
                  padding: '13px 14px',
                  border: '1px solid var(--line-subtle)',
                  borderRadius: 'var(--r-sm)',
                  background: 'var(--bg-surface-inset)',
                  marginBottom: 14,
                }}
              >
                <div style={{ fontSize: 12.2, fontWeight: 700, marginBottom: 8 }}>
                  FSRS 间隔记忆打卡（{fsrsState ? `已复习 ${fsrsState.reps} 次 · 稳定度 ${fsrsState.stability} 天` : '首次学习'}）
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 7 }}>
                  <button type="button" className="tool-btn" style={{ justifyContent: 'center' }} onClick={() => onGrade(question.id, 'again')}>
                    重来 10m
                  </button>
                  <button type="button" className="tool-btn" style={{ justifyContent: 'center' }} onClick={() => onGrade(question.id, 'hard')}>
                    吃力 1d
                  </button>
                  <button type="button" className="tool-btn" style={{ justifyContent: 'center' }} onClick={() => onGrade(question.id, 'good')}>
                    掌握 3d+
                  </button>
                  <button type="button" className="btn-primary" style={{ justifyContent: 'center', padding: '5px 8px', fontSize: 12 }} onClick={() => onGrade(question.id, 'easy')}>
                    秒杀 7d+
                  </button>
                </div>
              </div>

              <button
                type="button"
                className="btn-outline"
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={() => {
                  onJumpSection(question.sectionCode);
                  onClose();
                }}
              >
                跳转至精读讲义 §{question.sectionCode} 上下文串联学习 →
              </button>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
