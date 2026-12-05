import React, { useEffect, useMemo, useState } from 'react';
import {
  DOMAINS,
  KP_BY_ID,
  KP_LIST,
  KPS_BY_DOMAIN,
  loadReadKps,
  loadSavedTheme,
  loadWrongBook,
  QUESTION_BY_ID,
  QUESTIONS,
  QUESTIONS_BY_KP,
  recordQuestionAttempt,
  saveReadKps,
  saveTheme,
  saveWrongBook,
  TS_BY_ID,
  TS_TREES,
  WrongBookMap,
} from './data/contentStore';
import { AppView, SearchHit } from './types';
import { FsrsMap, loadFsrsState, saveFsrsState, scheduleFsrsReview } from './utils/fsrs';
import { BlueprintGraph } from './components/BlueprintGraph';
import { MarkdownSheet } from './components/MarkdownSheet';
import { CircuitMultimeterLab } from './components/CircuitMultimeterLab';
import { TroubleshootingSim } from './components/TroubleshootingSim';
import { QuestionCard, QuestionHub } from './components/QuestionHub';
import { BlueprintSearchModal } from './components/BlueprintSearchModal';

export const App: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadSavedTheme());
  const [view, setView] = useState<AppView>('atlas');
  const [selectedKpId, setSelectedKpId] = useState<string>('draw.control-circuit');
  const [activeTsId, setActiveTsId] = useState<string>('ts.compressor-hum');
  const [qbankInitTab, setQbankInitTab] = useState<'all' | 'wrong' | 'due'>('all');
  const [readKps, setReadKps] = useState<Set<string>>(() => loadReadKps());
  const [fsrsMap, setFsrsMap] = useState<FsrsMap>(() => loadFsrsState());
  const [wrongBook, setWrongBook] = useState<WrongBookMap>(() => loadWrongBook());
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);
  const [expandedDomains, setExpandedDomains] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(DOMAINS.map((d) => [d.id, true]))
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    saveTheme(theme);
  }, [theme]);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const currentKp = KP_BY_ID[selectedKpId] ?? KP_LIST[0];
  const kpQuestions = useMemo(() => QUESTIONS_BY_KP[currentKp.id] ?? [], [currentKp.id]);

  const wrongActiveCount = useMemo(
    () => Object.values(wrongBook).filter((w) => !w.mastered).length,
    [wrongBook]
  );

  const dueCount = useMemo(() => {
    const now = Date.now();
    return QUESTIONS.filter((q) => {
      const st = fsrsMap[q.id];
      return !st || st.dueAt <= now;
    }).length;
  }, [fsrsMap]);

  const openKpReader = (kpId: string) => {
    if (!KP_BY_ID[kpId]) return;
    setSelectedKpId(kpId);
    setView('reader');
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openTroubleshooting = (tsId: string) => {
    if (!TS_BY_ID[tsId]) return;
    setActiveTsId(tsId);
    setView('ts-sim');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToOrOpenQuestion = (qId: string) => {
    const el = document.getElementById(`q-${qId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const q = QUESTION_BY_ID[qId];
    if (q && KP_BY_ID[q.kp]) {
      setSelectedKpId(q.kp);
      setView('reader');
      setTimeout(() => {
        document.getElementById(`q-${qId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 80);
    }
  };

  const toggleReadDone = (kpId: string) => {
    setReadKps((prev) => {
      const next = new Set(prev);
      if (next.has(kpId)) next.delete(kpId);
      else next.add(kpId);
      saveReadKps(next);
      return next;
    });
  };

  const handleQuestionAttempt = (questionId: string, chosen: string, isCorrect: boolean) => {
    setWrongBook((prev) => {
      const next = recordQuestionAttempt(prev, questionId, chosen, isCorrect);
      saveWrongBook(next);
      return next;
    });
    if (!isCorrect) {
      setFsrsMap((prev) => {
        const next = { ...prev, [questionId]: scheduleFsrsReview(prev[questionId], questionId, 'again') };
        saveFsrsState(next);
        return next;
      });
    }
  };

  const handleRateFsrs = (questionId: string, grade: 'again' | 'hard' | 'good' | 'easy') => {
    setFsrsMap((prev) => {
      const next = { ...prev, [questionId]: scheduleFsrsReview(prev[questionId], questionId, grade) };
      saveFsrsState(next);
      return next;
    });
  };

  const handleSearchHit = (hit: SearchHit) => {
    if (hit.kind === 'kp') {
      openKpReader(hit.id);
    } else if (hit.kind === 'ts') {
      openTroubleshooting(hit.id);
    } else {
      const q = QUESTION_BY_ID[hit.id];
      if (q) {
        openKpReader(q.kp);
        setTimeout(() => {
          document.getElementById(`q-${q.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      }
    }
  };

  // Prev / Next KP navigation
  const kpIdx = KP_LIST.findIndex((k) => k.id === currentKp.id);
  const prevKp = kpIdx > 0 ? KP_LIST[kpIdx - 1] : null;
  const nextKp = kpIdx >= 0 && kpIdx < KP_LIST.length - 1 ? KP_LIST[kpIdx + 1] : null;

  return (
    <div className="bp-frame">
      {/* IEC Architectural Title Block Header */}
      <header className="bp-titleblock">
        <div className="tb-brand-zone">
          <div className="tb-heading">
            <h1 className="tb-h1">暖通空调与低压电控工程图典</h1>
            <span className="tb-sub">
              12 大领域 · {KP_LIST.length} 篇知识体系 · {TS_TREES.length} 棵排故树 · {QUESTIONS.length} 挂载真题
            </span>
          </div>
        </div>

        <div className="tb-meta-cells">
          <div className="tb-cell">
            <span className="tb-lbl">标准依据</span>
            <span className="tb-val">应急〔2025〕59号 / GB / AS-NZS</span>
          </div>
          <div className="tb-cell">
            <span className="tb-lbl">体系掌握进度</span>
            <span className="tb-val" style={{ color: 'var(--emerald)' }}>
              {readKps.size} / {KP_LIST.length} 篇
            </span>
          </div>
          <div className="tb-cell">
            <span className="tb-lbl">错题本 / 待复习</span>
            <span className="tb-val" style={{ color: wrongActiveCount > 0 ? 'var(--vermilion)' : 'var(--cobalt)' }}>
              {wrongActiveCount} 错 · {dueCount} 待审
            </span>
          </div>
        </div>

        <div className="tb-actions">
          <button
            type="button"
            className="bp-btn"
            onClick={() => setSearchOpen(true)}
            aria-label="打开全文搜索"
          >
            <span>全文检索</span>
            <span className="mono" style={{ fontSize: 11, color: 'var(--ink-3)' }}>
              Ctrl+K
            </span>
          </button>
          <button
            type="button"
            className="bp-btn primary"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
          >
            {theme === 'light' ? '深色蓝图' : '浅色图纸'}
          </button>
        </div>
      </header>

      {/* Primary Blueprint Mode Navigation + Coordinate Ruler */}
      <nav className="bp-navbar" aria-label="主工作区切换">
        <div className="bp-nav-tabs">
          <button
            type="button"
            className={`bp-nav-tab ${view === 'atlas' ? 'active' : ''}`}
            onClick={() => setView('atlas')}
          >
            <span>知识图谱与总目录</span>
            <span className="nav-count">{KP_LIST.length}</span>
          </button>
          <button
            type="button"
            className={`bp-nav-tab ${view === 'reader' ? 'active' : ''}`}
            onClick={() => setView('reader')}
          >
            <span>知识体系精读</span>
            <span className="nav-count">{currentKp.id}</span>
          </button>
          <button
            type="button"
            className={`bp-nav-tab ${view === 'circuit-lab' ? 'active' : ''}`}
            onClick={() => setView('circuit-lab')}
          >
            <span>可交互故障电路 &amp; 万用表</span>
            <span className="nav-count">4 台</span>
          </button>
          <button
            type="button"
            className={`bp-nav-tab ${view === 'ts-sim' ? 'active' : ''}`}
            onClick={() => setView('ts-sim')}
          >
            <span>故障排查模拟器</span>
            <span className="nav-count">{TS_TREES.length} 树</span>
          </button>
          <button
            type="button"
            className={`bp-nav-tab ${view === 'qbank' ? 'active' : ''}`}
            onClick={() => {
              setQbankInitTab('all');
              setView('qbank');
            }}
          >
            <span>题库 · 错题本 · 间隔复习</span>
            <span className="nav-count">{QUESTIONS.length}</span>
          </button>
        </div>

        <div className="coord-ruler" aria-hidden="true">
          <span>A1 电工与电机</span>
          <span>B1 压缩与变频</span>
          <span>C1 读图与仪表</span>
          <span>D1 安全与楼控 BAS</span>
        </div>
      </nav>

      {/* VIEW 1: Panoramic Knowledge Graph + 12-Domain Blueprint Index */}
      {view === 'atlas' && (
        <main>
          <BlueprintGraph
            selectedKpId={selectedKpId}
            readKps={readKps}
            onFocusKp={(id) => setSelectedKpId(id)}
            onOpenKpArticle={openKpReader}
          />

          <div
            style={{
              padding: '14px 22px',
              borderBottom: '1px solid var(--rule)',
              background: 'var(--paper)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <strong style={{ fontFamily: 'var(--font-serif)', fontSize: 18 }}>
              十二大知识领域工程分册总览（点击任意知识点直接进入精读与随堂题）
            </strong>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="bp-btn" onClick={() => setView('circuit-lab')}>
                进入故障电路与万用表台
              </button>
              <button type="button" className="bp-btn" onClick={() => setView('ts-sim')}>
                进入 9 棵症状排故模拟树
              </button>
            </div>
          </div>

          <section className="domain-grid" aria-label="12大知识领域卡片矩阵">
            {DOMAINS.map((dom, idx) => {
              const items = KPS_BY_DOMAIN[dom.id] ?? [];
              const qTotal = items.reduce((sum, k) => sum + k.questions.length, 0);
              const doneCount = items.filter((k) => readKps.has(k.id)).length;
              return (
                <div key={dom.id} className="domain-card">
                  <div>
                    <div className="dom-hdr">
                      <h2 className="dom-title">
                        {String(idx + 1).padStart(2, '0')}. {dom.title}
                      </h2>
                      <span className="dom-code">
                        {dom.id.toUpperCase()} · {doneCount}/{items.length}篇
                        {qTotal > 0 ? ` · ${qTotal}题` : ''}
                      </span>
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--ink-3)', margin: '6px 0 12px' }}>
                      {dom.summary}
                    </p>
                    <div className="dom-kp-tags">
                      {items.map((kp) => (
                        <button
                          key={kp.id}
                          type="button"
                          className={`kp-mini-btn ${readKps.has(kp.id) ? 'read-done' : ''}`}
                          onClick={() => openKpReader(kp.id)}
                        >
                          {kp.title}
                          {kp.questions.length > 0 ? ` (${kp.questions.length})` : ''}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </section>
        </main>
      )}

      {/* VIEW 2: Knowledge Point Monograph Reader + Subordinate Questions */}
      {view === 'reader' && (
        <div className="reader-layout">
          <aside className={`reader-sidebar ${mobileNavOpen ? 'open' : ''}`} aria-label="知识体系树目录">
            <div
              className="mobile-only"
              style={{ justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: 12 }}
            >
              <strong>知识体系总目录</strong>
              <button type="button" className="bp-btn" onClick={() => setMobileNavOpen(false)}>
                关闭目录
              </button>
            </div>

            {DOMAINS.map((dom) => {
              const items = KPS_BY_DOMAIN[dom.id] ?? [];
              const isExp = expandedDomains[dom.id] ?? true;
              return (
                <div key={dom.id}>
                  <button
                    type="button"
                    className="dom-acc-btn"
                    onClick={() =>
                      setExpandedDomains((p) => ({ ...p, [dom.id]: !isExp }))
                    }
                  >
                    <span>{dom.title}</span>
                    <span className="mono" style={{ fontSize: 11, color: 'var(--ink-3)' }}>
                      {items.length} {isExp ? '▾' : '▸'}
                    </span>
                  </button>
                  {isExp && (
                    <ul className="kp-nav-list">
                      {items.map((kp) => (
                        <li key={kp.id}>
                          <button
                            type="button"
                            className={`kp-nav-btn ${kp.id === currentKp.id ? 'active' : ''}`}
                            onClick={() => openKpReader(kp.id)}
                          >
                            <span>
                              {readKps.has(kp.id) ? '✓ ' : ''}
                              {kp.title}
                            </span>
                            {kp.questions.length > 0 && (
                              <span className="mono" style={{ fontSize: 10.5, color: 'var(--ink-3)' }}>
                                {kp.questions.length}题
                              </span>
                            )}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </aside>

          <main className="reader-article">
            <div style={{ marginBottom: 12 }} className="mobile-only">
              <button type="button" className="bp-btn" onClick={() => setMobileNavOpen(true)}>
                展开 12 领域目录 ({currentKp.domainTitle})
              </button>
            </div>

            <div className="kp-header-plate">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <span className="mono" style={{ fontSize: 12.5, color: 'var(--cobalt)', fontWeight: 700 }}>
                  {currentKp.domainTitle} / {currentKp.id} · Level {currentKp.level}
                </span>
                <div style={{ display: 'flex', gap: 8 }}>
                  {currentKp.safety === 'high' && (
                    <span
                      className="mono"
                      style={{
                        fontSize: 11.5,
                        padding: '2px 8px',
                        background: 'var(--vermilion-soft)',
                        color: 'var(--vermilion)',
                        border: '1px solid var(--vermilion)',
                        fontWeight: 700,
                      }}
                    >
                      ⚡ 涉及高危强电安全
                    </span>
                  )}
                  <button
                    type="button"
                    className={`bp-btn ${readKps.has(currentKp.id) ? 'active' : ''}`}
                    style={{ minHeight: 30, fontSize: 12 }}
                    onClick={() => toggleReadDone(currentKp.id)}
                  >
                    {readKps.has(currentKp.id) ? '✓ 已标记掌握' : '标记本节已掌握'}
                  </button>
                </div>
              </div>

              <h1 className="kp-title">{currentKp.title}</h1>
              <p className="kp-summary-lead">{currentKp.summary}</p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {currentKp.tags.map((tg) => (
                  <span
                    key={tg}
                    style={{
                      fontSize: 11.5,
                      padding: '2px 7px',
                      background: 'var(--sunken)',
                      border: '1px solid var(--rule)',
                      color: 'var(--ink-3)',
                    }}
                  >
                    #{tg}
                  </span>
                ))}
              </div>
            </div>

            {/* Rendered Markdown Body */}
            <MarkdownSheet
              markdown={currentKp.body}
              footnotes={currentKp.footnotes}
              onSelectKp={openKpReader}
              onSelectTs={openTroubleshooting}
              onSelectQuestion={scrollToOrOpenQuestion}
            />

            {/* Subordinate Questions Mounted Directly Under This Knowledge Point */}
            <section
              style={{
                marginTop: 40,
                paddingTop: 22,
                borderTop: '2px solid var(--rule-heavy)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 }}>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, margin: 0 }}>
                  本节挂载考题与 FSRS 巩固练习（{kpQuestions.length} 题）
                </h2>
                <button
                  type="button"
                  className="bp-btn"
                  style={{ minHeight: 30, fontSize: 12 }}
                  onClick={() => {
                    setQbankInitTab('wrong');
                    setView('qbank');
                  }}
                >
                  打开错题本 ({wrongActiveCount})
                </button>
              </div>

              {kpQuestions.length === 0 ? (
                <div className="bp-callout note" style={{ margin: 0 }}>
                  <p style={{ margin: 0, fontSize: 13.5 }}>
                    本节属于暖通空调现场实操与楼宇自控拓展核心模块（原低压电工考卷未直接设题），建议结合上方“现场怎么测”及右侧关联排故模拟树开展实战训练。
                  </p>
                </div>
              ) : (
                kpQuestions.map((q) => (
                  <QuestionCard
                    key={q.id}
                    question={q}
                    fsrsMap={fsrsMap}
                    wrongBook={wrongBook}
                    showKpLink={false}
                    onAttempt={handleQuestionAttempt}
                    onRateFsrs={handleRateFsrs}
                    onOpenKp={openKpReader}
                  />
                ))
              )}
            </section>

            {/* Prev / Next Monograph Navigation */}
            <div
              style={{
                marginTop: 32,
                paddingTop: 18,
                borderTop: '1px solid var(--rule)',
                display: 'flex',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              {prevKp ? (
                <button type="button" className="bp-btn" onClick={() => openKpReader(prevKp.id)}>
                  上一节：{prevKp.title}
                </button>
              ) : (
                <span />
              )}
              {nextKp && (
                <button type="button" className="bp-btn primary" onClick={() => openKpReader(nextKp.id)}>
                  下一节：{nextKp.title}
                </button>
              )}
            </div>
          </main>

          {/* Right Knowledge Relationship & Lab Rail */}
          <aside className="reader-context" aria-label="知识拓扑关联面板">
            <div>
              <div className="mono" style={{ fontSize: 11.5, color: 'var(--cobalt)', fontWeight: 700, marginBottom: 8 }}>
                TOPOLOGY LINKS · 知识上下游
              </div>

              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 5 }}>前置基础 ({currentKp.prereqs.length})</div>
                {currentKp.prereqs.length === 0 ? (
                  <span style={{ fontSize: 12.5, color: 'var(--ink-3)' }}>无前置依赖，可直接学习</span>
                ) : (
                  <div style={{ display: 'grid', gap: 5 }}>
                    {currentKp.prereqs.map((pid) => (
                      <button key={pid} type="button" className="kp-mini-btn" onClick={() => openKpReader(pid)}>
                        ↖ {KP_BY_ID[pid]?.title || pid}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 5 }}>后续进阶 ({currentKp.dependents.length})</div>
                {currentKp.dependents.length === 0 ? (
                  <span style={{ fontSize: 12.5, color: 'var(--ink-3)' }}>综合应用终端模块</span>
                ) : (
                  <div style={{ display: 'grid', gap: 5 }}>
                    {currentKp.dependents.map((did) => (
                      <button key={did} type="button" className="kp-mini-btn" onClick={() => openKpReader(did)}>
                        ↘ {KP_BY_ID[did]?.title || did}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {currentKp.related.length > 0 && (
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 5 }}>横向互参</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                    {currentKp.related.map((rid) =>
                      TS_BY_ID[rid] ? (
                        <button
                          key={rid}
                          type="button"
                          className="inline-ref ts-ref"
                          onClick={() => openTroubleshooting(rid)}
                        >
                          排故：{TS_BY_ID[rid].title}
                        </button>
                      ) : (
                        <button key={rid} type="button" className="kp-mini-btn" onClick={() => openKpReader(rid)}>
                          {KP_BY_ID[rid]?.title || rid}
                        </button>
                      )
                    )}
                  </div>
                </div>
              )}
            </div>

            {currentKp.troubleshootingIds.length > 0 && (
              <div style={{ borderTop: '1px solid var(--rule)', paddingTop: 14 }}>
                <div className="mono" style={{ fontSize: 11.5, color: 'var(--emerald)', fontWeight: 700, marginBottom: 8 }}>
                  FIELD SIMULATOR · 关联排故树
                </div>
                <div style={{ display: 'grid', gap: 6 }}>
                  {currentKp.troubleshootingIds.map((tid) => (
                    <button
                      key={tid}
                      type="button"
                      className="bp-btn"
                      style={{ justifyContent: 'flex-start' }}
                      onClick={() => openTroubleshooting(tid)}
                    >
                      实战排故：{TS_BY_ID[tid]?.title}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div style={{ borderTop: '1px solid var(--rule)', paddingTop: 14 }}>
              <div className="mono" style={{ fontSize: 11.5, color: 'var(--amber)', fontWeight: 700, marginBottom: 8 }}>
                VIRTUAL LAB · 动手实验台
              </div>
              <button
                type="button"
                className="bp-btn primary"
                style={{ width: '100%' }}
                onClick={() => setView('circuit-lab')}
              >
                打开故障电路与虚拟万用表
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* VIEW 3: Interactive Fault-Injection Circuits & Virtual Multimeter */}
      {view === 'circuit-lab' && <CircuitMultimeterLab onOpenKp={openKpReader} />}

      {/* VIEW 4: Dual-Mode Troubleshooting Simulator */}
      {view === 'ts-sim' && (
        <TroubleshootingSim
          activeTreeId={activeTsId}
          onChangeTreeId={setActiveTsId}
          onOpenKp={openKpReader}
        />
      )}

      {/* VIEW 5: Question Bank, Wrong-Question Notebook & FSRS Spaced Repetition */}
      {view === 'qbank' && (
        <QuestionHub
          fsrsMap={fsrsMap}
          wrongBook={wrongBook}
          initialSubTab={qbankInitTab}
          onAttempt={handleQuestionAttempt}
          onRateFsrs={handleRateFsrs}
          onOpenKp={openKpReader}
        />
      )}

      {/* Global Ctrl+K Search Modal */}
      <BlueprintSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectHit={handleSearchHit}
      />
    </div>
  );
};

export default App;
