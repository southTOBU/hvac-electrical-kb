import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Copy,
  Eye,
  Gamepad2,
  Globe,
  Lightbulb,
  Lock,
  PhoneCall,
  Search,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import {
  ALL_FIELD_CASES,
  CANONICAL_SKILL_TRACKS,
  CASE_FAMILY_META,
  CaseMachineFamily,
  CaseRegion,
  FieldCaseStudy,
} from '../data/caseStudies';
import { KP_BY_ID } from '../data/contentStore';

interface FieldCasebookProps {
  onOpenKp: (kpId: string) => void;
}

const STORAGE_SOLVED_CASES = 'hvac_field_master_v5_cases_solved';

const WORKFLOW_COMPARE = [
  {
    step: '1. 接单建档',
    nz: 'Simpro / ServiceM8 手机派单，自动带出该设备历史维保档案（Asset History）与冷媒台账',
    cn: 'Tier 1 原厂/优质工程商通过 CRM 派单，先向物业拿报警代码与开机记录',
  },
  {
    step: '2. 进场安全',
    nz: '法定硬红线：先在手机填完 JSA / SWMS → 挂个人锁 LOTO → Prove-Test-Prove 三步验电',
    cn: '甲级楼宇须办动火证/感烟隔离、穿工服挂牌，断主电与异源 220V 后验电',
  },
  {
    step: '3. 勘察留痕',
    nz: '30 秒五感 + 现场记录 barG / SH / SC / Amps / Approach / 500V Megger 实测基线',
    cn: '望闻问切 + 读屏历史报警 + 记录水/电/氟数据，填写《现场勘察与诊断表》',
  },
  {
    step: '4. 验证与报价',
    nz: '小修授权额度内即修；大修出 Root Cause + Quote 经 Facilities Manager 批准开工',
    cn: '排除假性故障，大修出书面《维修报价单》+ 原厂件清单，甲方签字盖章开工',
  },
  {
    step: '5. 规范施工',
    nz: 'OFN 充氮焊 + 氮气保压 + 双级 <500μm 衰减测试 + 电子秤液充并登记冷媒克重',
    cn: '充氮焊、保压抽空、大金按管长算追加量、开利/约克换油后预热 8–12h',
  },
  {
    step: '6. 验收签收',
    nz: '带载拉温验证 + AS/NZS 3000 电气复测（绝缘 ≥1.0MΩ、RCD 测试）+ 甲方手机电子签收',
    cn: '带载试运行 30–60 分钟，出具《维修报告》（含前后数据对比与质保期）签字闭环',
  },
];

export const FieldCasebook: React.FC<FieldCasebookProps> = ({ onOpenKp }) => {
  const [familyFilter, setFamilyFilter] = useState<'all' | CaseMachineFamily>('all');
  const [regionFilter, setRegionFilter] = useState<'all' | CaseRegion>('all');
  const [skillFilter, setSkillFilter] = useState<string>('all');
  const [query, setQuery] = useState<string>('');
  const [showSopCompare, setShowSopCompare] = useState<boolean>(false);

  const [selectedCaseId, setSelectedCaseId] = useState<string>(
    ALL_FIELD_CASES[0]?.id ?? 'case-01'
  );
  const [playMode, setPlayMode] = useState<'detective' | 'full'>('detective');
  const [pickedOptionId, setPickedOptionId] = useState<string | null>(null);
  const [revealedStage, setRevealedStage] = useState<number>(3); // 3=up to hypothesis, 4=verify, 5=repair, 6=postmortem
  const [copiedJobSheet, setCopiedJobSheet] = useState<boolean>(false);

  const [solvedCases, setSolvedCases] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SOLVED_CASES);
      return raw ? new Set<string>(JSON.parse(raw)) : new Set<string>();
    } catch {
      return new Set<string>();
    }
  });

  // Canonical cross-machine skill tracks (each reinforced across 4-15 cases!)
  const canonicalTrackCounts = useMemo(() => {
    return CANONICAL_SKILL_TRACKS.map((tr) => ({
      ...tr,
      count: ALL_FIELD_CASES.filter((c) => tr.match(c)).length,
    }));
  }, []);

  const filteredCases = useMemo(() => {
    const q = query.trim().toLowerCase();
    const activeTrack = CANONICAL_SKILL_TRACKS.find((t) => t.id === skillFilter);
    return ALL_FIELD_CASES.filter((c) => {
      if (familyFilter !== 'all' && c.family !== familyFilter) return false;
      if (regionFilter !== 'all' && c.region !== regionFilter) return false;
      if (activeTrack && !activeTrack.match(c)) return false;
      if (!q) return true;
      return (
        c.caseNo.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.equipment.toLowerCase().includes(q) ||
        c.skillTags.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [familyFilter, regionFilter, skillFilter, query]);

  const activeCase: FieldCaseStudy | undefined =
    ALL_FIELD_CASES.find((c) => c.id === selectedCaseId) ?? filteredCases[0] ?? ALL_FIELD_CASES[0];

  const selectCase = (id: string) => {
    setSelectedCaseId(id);
    setPickedOptionId(null);
    setRevealedStage(3);
    setCopiedJobSheet(false);
  };

  const toggleSolved = (id: string) => {
    setSolvedCases((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        localStorage.setItem(STORAGE_SOLVED_CASES, JSON.stringify([...next]));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handlePickHypothesis = (optId: string) => {
    setPickedOptionId(optId);
    if (revealedStage < 4) setRevealedStage(4);
  };

  if (!activeCase) {
    return (
      <div className="bench-shell" style={{ padding: 24 }}>
        <p>案例库正在加载中…</p>
      </div>
    );
  }

  const pickedOption = activeCase.stage3Hypothesis.options.find((o) => o.id === pickedOptionId) ?? null;
  const isSolved = solvedCases.has(activeCase.id);
  const showStage4 = playMode === 'full' || revealedStage >= 4;
  const showStage5 = playMode === 'full' || revealedStage >= 5;
  const showStage6 = playMode === 'full' || revealedStage >= 6;

  return (
    <div className="cb-root">
      {/* Top Banner + CN vs NZ Tier 1-3 SOP Drawer Toggle */}
      <section className="cb-header-bar">
        <div className="cb-hdr-main">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Briefcase size={17} style={{ color: 'var(--cobalt)' }} />
            <h2 className="cb-h2">中外 Tier 1–3 商业暖通/制冷「25 宗实战破案实录」</h2>
            <span className="mono stat-chip">
              已攻克 {solvedCases.size} / {ALL_FIELD_CASES.length} 宗
            </span>
          </div>
          <p className="cb-sub">
            5 大主力商业机型 × 每机型 5 宗实战大中修 · 完整还原「甲方报修 → 现场勘察 → 盲推假设 → 实测验证 → 维修验收 + NZ 英文工单 → 深度反思」（已同步至 Obsidian 作品集仓库）。
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            className={`bp-btn ${showSopCompare ? 'primary' : ''}`}
            onClick={() => setShowSopCompare((v) => !v)}
          >
            <Globe size={14} /> {showSopCompare ? '收起中外 Tier 1–3 流程核实' : '看中国 vs 新西兰 Tier 1–3 真实维保 SOP'}
          </button>
        </div>
      </section>

      {/* Collapsible Verified CN vs NZ Tier 1-3 Service SOP Table */}
      {showSopCompare && (
        <section className="cb-sop-drawer">
          <div className="cb-sop-lead">
            <CheckCircle2 size={15} style={{ color: 'var(--emerald)', flexShrink: 0 }} />
            <span>
              <strong>核实结论：</strong>中国 Tier 1–2 原厂/优质工程商（开利/约克/大金售后）与新西兰 Tier 1–3 公司（Simpro + HSWA JSA/SWMS + AS/NZS 3000 复测）<strong>全都在严格跑下面这套 6 步闭环</strong>——掌握这套思维，你在面试与试工里立刻脱颖而出。
            </span>
          </div>
          <div className="bp-table-wrap" style={{ margin: 0 }}>
            <table className="bp-table">
              <thead>
                <tr>
                  <th style={{ width: '14%' }}>实战环节</th>
                  <th style={{ width: '43%' }}>新西兰 Tier 1–3 公司真实做法（NZ）</th>
                  <th style={{ width: '43%' }}>中国 Tier 1–2 原厂/优质公司真实做法（CN）</th>
                </tr>
              </thead>
              <tbody>
                {WORKFLOW_COMPARE.map((r) => (
                  <tr key={r.step}>
                    <td><strong>{r.step}</strong></td>
                    <td>{r.nz}</td>
                    <td>{r.cn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Filter Bar: Machine Family + Region + Recurring Skill Reinforcement + Search */}
      <section className="cb-filter-panel">
        <div className="cb-filter-row">
          <div className="pill-row" style={{ margin: 0 }}>
            {CASE_FAMILY_META.map((fm) => (
              <button
                key={fm.id}
                type="button"
                className={`filter-pill ${familyFilter === fm.id ? 'active' : ''}`}
                onClick={() => setFamilyFilter(fm.id)}
              >
                {fm.short}
              </button>
            ))}
          </div>

          <div className="cb-right-filters">
            <div className="pill-row" style={{ margin: 0 }}>
              {(
                [
                  ['all', '中外全看'],
                  ['NZ', '新西兰 NZ'],
                  ['CN', '中国 CN'],
                ] as const
              ).map(([r, lbl]) => (
                <button
                  key={r}
                  type="button"
                  className={`filter-pill ${regionFilter === r ? 'active' : ''}`}
                  onClick={() => setRegionFilter(r)}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <div className="cb-search-box">
              <Search size={13} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜机型/故障码/关键词…"
                className="cb-search-input"
              />
            </div>
          </div>
        </div>

        {/* Cross-Machine Skill Repetition Filter (4-15 cases per core skill!) */}
        <div className="cb-skill-strip">
          <span className="mono cb-skill-lbl">按核心知识点反复刷案（跨机型交叉强化）：</span>
          <button
            type="button"
            className={`cb-skill-chip ${skillFilter === 'all' ? 'active' : ''}`}
            onClick={() => setSkillFilter('all')}
          >
            不限技能
          </button>
          {canonicalTrackCounts.map((tr) => (
            <button
              key={tr.id}
              type="button"
              className={`cb-skill-chip ${skillFilter === tr.id ? 'active' : ''}`}
              onClick={() => setSkillFilter((prev) => (prev === tr.id ? 'all' : tr.id))}
            >
              {tr.label} <span className="mono">({tr.count})</span>
            </button>
          ))}
        </div>
      </section>

      {/* Main Split Workspace: Case Roster Sidebar + Vivid 6-Stage Case Investigation Stage */}
      <div className="cb-workspace">
        {/* Left: Compact Case Roster */}
        <aside className="cb-roster" aria-label="实战案例目录">
          <div className="cb-roster-meta mono">
            匹配 {filteredCases.length} / {ALL_FIELD_CASES.length} 宗实战实录
          </div>
          <div className="cb-roster-list">
            {filteredCases.map((c) => {
              const active = c.id === activeCase.id;
              const done = solvedCases.has(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  className={`cb-roster-item ${active ? 'active' : ''}`}
                  onClick={() => selectCase(c.id)}
                >
                  <div className="cb-ri-top">
                    <span className="mono cb-ri-no">{c.caseNo}</span>
                    <span className={`mono cb-ri-region is-${c.region.toLowerCase()}`}>
                      {c.region}
                    </span>
                    <span className="cb-ri-fam">{c.familyLabel}</span>
                    {done && <CheckCircle2 size={13} style={{ color: 'var(--emerald)', marginLeft: 'auto' }} />}
                  </div>
                  <div className="cb-ri-title">{c.title}</div>
                  <div className="cb-ri-equip">{c.equipment}</div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right: Active Case 6-Stage Interactive Dossier */}
        <main className="cb-dossier">
          {/* Case Title Header + Mode Switcher */}
          <div className="cb-case-head">
            <div>
              <div className="cb-case-badges mono">
                <span className="drill-id-tag">{activeCase.caseNo}</span>
                <span className={`cb-ri-region is-${activeCase.region.toLowerCase()}`}>
                  {activeCase.region === 'NZ' ? '新西兰实战' : '中国实战'}
                </span>
                <span className="cb-tier-tag">{activeCase.tier}</span>
                <span className="cb-diff-tag">{activeCase.difficulty}</span>
              </div>
              <h3 className="cb-case-title">{activeCase.title}</h3>
              <p className="cb-case-sub">{activeCase.subtitle}</p>
              <div className="cb-meta-line">
                <span><strong>设备：</strong>{activeCase.equipment}</span>
                <span><strong>现场背景：</strong>{activeCase.siteContext}</span>
              </div>
              <div className="cb-provenance mono">{activeCase.provenance}</div>
            </div>

            <div className="cb-mode-actions">
              <div className="pill-row" style={{ margin: 0 }}>
                <button
                  type="button"
                  className={`bp-btn ${playMode === 'detective' ? 'primary' : ''}`}
                  onClick={() => {
                    setPlayMode('detective');
                    setRevealedStage(pickedOptionId ? 4 : 3);
                  }}
                >
                  <Gamepad2 size={14} /> 破案闯关模式
                </button>
                <button
                  type="button"
                  className={`bp-btn ${playMode === 'full' ? 'primary' : ''}`}
                  onClick={() => setPlayMode('full')}
                >
                  <Eye size={14} /> 一屏精读全文
                </button>
              </div>
              <button
                type="button"
                className={`bp-btn ${isSolved ? 'primary' : ''}`}
                onClick={() => toggleSolved(activeCase.id)}
              >
                <Award size={14} /> {isSolved ? '已攻克复盘 ✓' : '标为已攻克'}
              </button>
            </div>
          </div>

          {/* 6-Stage Progress Ribbon */}
          <div className="cb-stage-ribbon mono" aria-label="6 阶段破案进度">
            {[
              [1, '① 甲方报修', true],
              [2, '② 到场勘察', true],
              [3, '③ 盲推分析', true],
              [4, '④ 步步验证', showStage4],
              [5, '⑤ 维修验收', showStage5],
              [6, '⑥ 复盘反思', showStage6],
            ].map(([n, lbl, unlocked]) => (
              <span
                key={n as number}
                className={`cb-ribbon-step ${unlocked ? 'unlocked' : 'locked'}`}
              >
                {unlocked ? lbl : <><Lock size={10} /> {lbl}</>}
              </span>
            ))}
          </div>

          {/* ==================== STAGE 1: CLIENT CALL-OUT ==================== */}
          <section className="cb-stage-card">
            <div className="cb-stage-hdr">
              <PhoneCall size={15} style={{ color: 'var(--amber)' }} />
              <h4>阶段 1 · 甲方报修原话（{activeCase.stage1ClientCall.callerRole}）</h4>
            </div>
            <blockquote className="cb-client-quote">
              “{activeCase.stage1ClientCall.rawComplaint}”
            </blockquote>
            <div className="cb-noise-warn">
              <AlertTriangle size={14} style={{ flexShrink: 0 }} />
              <span><strong>老大防误导提醒：</strong>{activeCase.stage1ClientCall.hiddenNoiseWarning}</span>
            </div>
          </section>

          {/* ==================== STAGE 2: ON-SITE SURVEY & TELEMETRY ==================== */}
          <section className="cb-stage-card">
            <div className="cb-stage-hdr">
              <ShieldAlert size={15} style={{ color: 'var(--cobalt)' }} />
              <h4>阶段 2 · 到场安全动作、30 秒五感与实测基线数据</h4>
            </div>
            <p className="cb-safety-line">
              <strong>进场安全第一动：</strong>{activeCase.stage2SiteSurvey.safetyFirst}
            </p>
            <p className="cb-senses-line">
              <strong>30 秒五感勘察：</strong>{activeCase.stage2SiteSurvey.fiveSenses30s}
            </p>

            {/* Dark Industrial Telemetry Readout Strip */}
            <div className="cb-telemetry-strip">
              {activeCase.stage2SiteSurvey.telemetry.map((t) => (
                <div key={t.label} className={`cb-tele-cell status-${t.status}`}>
                  <span className="cb-tele-lbl">{t.label}</span>
                  <strong className="mono cb-tele-val">{t.value}</strong>
                  <span className="mono cb-tele-ref">基准：{t.normalRef}</span>
                </div>
              ))}
            </div>
          </section>

          {/* ==================== STAGE 3: INTERACTIVE HYPOTHESIS (GAME PLAY) ==================== */}
          <section className="cb-stage-card">
            <div className="cb-stage-hdr">
              <Gamepad2 size={15} style={{ color: 'var(--cobalt)' }} />
              <h4>阶段 3 · 先别看答案！如果是你站在现场，第一动作先查什么？</h4>
            </div>
            <p className="cb-hyp-q">{activeCase.stage3Hypothesis.promptQuestion}</p>

            <div className="cb-opt-grid">
              {activeCase.stage3Hypothesis.options.map((opt) => {
                const isPicked = pickedOptionId === opt.id;
                const revealState =
                  pickedOptionId !== null || playMode === 'full'
                    ? opt.isBestFirstMove
                      ? 'is-right'
                      : isPicked
                        ? 'is-wrong'
                        : ''
                    : '';
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`cb-opt-btn ${revealState} ${isPicked ? 'is-picked' : ''}`}
                    onClick={() => handlePickHypothesis(opt.id)}
                  >
                    <span className="mono cb-opt-id">{opt.id}</span>
                    <span className="cb-opt-txt">{opt.text}</span>
                  </button>
                );
              })}
            </div>

            {pickedOption && (
              <div className={`verdict-box ${pickedOption.isBestFirstMove ? 'is-ok' : 'is-alarm'}`} style={{ marginTop: 10 }}>
                <div className="verdict-title">
                  {pickedOption.isBestFirstMove ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />}
                  <span>
                    {pickedOption.isBestFirstMove ? '正中靶心！老师傅第一刀就切这里：' : '踩坑预警！老大当场喊停：'}
                  </span>
                </div>
                <p className="verdict-sub">{pickedOption.bossFeedback}</p>
              </div>
            )}

            {(pickedOptionId !== null || playMode === 'full') && (
              <div className="cb-boss-logic">
                <strong>20 年维保老大鬼脑推理链：</strong>
                {activeCase.stage3Hypothesis.bossMasterLogic}
              </div>
            )}
          </section>

          {/* ==================== STAGE 4: STEP-BY-STEP VERIFICATION ==================== */}
          {showStage4 ? (
            <section className="cb-stage-card">
              <div className="cb-stage-hdr">
                <ClipboardCheck size={15} style={{ color: 'var(--emerald)' }} />
                <h4>阶段 4 · 步步实测验证（拿仪表数据排除替罪羊、锁死唯一真凶）</h4>
              </div>

              <div className="cb-verify-list">
                {activeCase.stage4Verification.map((vs) => (
                  <div key={vs.stepNo} className="cb-verify-row">
                    <div className="cb-vr-head">
                      <span className="mono cb-vr-step">STEP {vs.stepNo}</span>
                      <span className="mono cb-vr-inst">{vs.instrument}</span>
                      <strong className="cb-vr-act">{vs.action}</strong>
                    </div>
                    <div className="cb-vr-body">
                      <div className="mono cb-vr-read">实测读数：{vs.observedReading}</div>
                      <div className="cb-vr-ded">推导判定：{vs.deduction}</div>
                    </div>
                  </div>
                ))}
              </div>

              {playMode === 'detective' && revealedStage < 5 && (
                <button
                  type="button"
                  className="bp-btn primary"
                  style={{ marginTop: 12 }}
                  onClick={() => setRevealedStage(5)}
                >
                  真凶已实测坐实 → 解锁阶段 5：落地维修手法与验收 <ChevronRight size={14} />
                </button>
              )}
            </section>
          ) : (
            <div className="cb-locked-hint">
              <Lock size={14} /> 先在上方「阶段 3」选出你的第一排查动作，即可解锁实测验证数据与维修过程（或点右上角切“一屏精读全文”）。
            </div>
          )}

          {/* ==================== STAGE 5: REPAIR CRAFT & NZ JOB SHEET ==================== */}
          {showStage5 && (
            <section className="cb-stage-card">
              <div className="cb-stage-hdr">
                <Wrench size={15} style={{ color: 'var(--cobalt)' }} />
                <h4>阶段 5 · 落地实操维修、工艺手法与试运行验收</h4>
              </div>

              <div className="verdict-box is-ok" style={{ marginBottom: 12 }}>
                <div className="verdict-title">
                  <CheckCircle2 size={15} />
                  <span>最终确诊根因：{activeCase.stage5RepairAndSignOff.rootCauseFinal}</span>
                </div>
              </div>

              <div className="cb-repair-grid">
                <div className="cb-subpanel">
                  <strong>所需备件与专用工具</strong>
                  <ul>
                    {activeCase.stage5RepairAndSignOff.partsAndTools.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </div>

                <div className="cb-subpanel">
                  <strong>完工带载验收数据（签字放行红线）</strong>
                  <ul>
                    {activeCase.stage5RepairAndSignOff.acceptanceData.map((ad, i) => (
                      <li key={i}>{ad}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="cb-subpanel" style={{ marginTop: 10 }}>
                <strong>标准落地施工步骤（从拆件到复投）</strong>
                <ol>
                  {activeCase.stage5RepairAndSignOff.repairSteps.map((rs, i) => (
                    <li key={i}>{rs}</li>
                  ))}
                </ol>
              </div>

              {/* Copyable English NZ Simpro Job Sheet */}
              <div className="nz-output-box" style={{ marginTop: 12 }}>
                <div className="nz-output-bar mono">
                  <span>NZ SIMPRO / EWRB 英文工单示范（面试与试工直接套用）</span>
                  <button
                    type="button"
                    className="bp-btn"
                    onClick={() => {
                      navigator.clipboard?.writeText(activeCase.stage5RepairAndSignOff.nzJobSheetEn);
                      setCopiedJobSheet(true);
                      window.setTimeout(() => setCopiedJobSheet(false), 1800);
                    }}
                  >
                    {copiedJobSheet ? <Check size={13} /> : <Copy size={13} />}
                    {copiedJobSheet ? '已复制英文工单' : '复制英文工单'}
                  </button>
                </div>
                <pre className="bp-code-plate" style={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: 12 }}>
                  {activeCase.stage5RepairAndSignOff.nzJobSheetEn}
                </pre>
              </div>

              {playMode === 'detective' && revealedStage < 6 && (
                <button
                  type="button"
                  className="bp-btn primary"
                  style={{ marginTop: 12 }}
                  onClick={() => {
                    setRevealedStage(6);
                    if (!solvedCases.has(activeCase.id)) toggleSolved(activeCase.id);
                  }}
                >
                  维修验收通过 → 解锁阶段 6：深度复盘与小白避坑反思 <ChevronRight size={14} />
                </button>
              )}
            </section>
          )}

          {/* ==================== STAGE 6: POST-MORTEM & ROOKIE REFLECTION ==================== */}
          {showStage6 && (
            <section className="cb-stage-card is-reflection">
              <div className="cb-stage-hdr">
                <Lightbulb size={15} style={{ color: 'var(--amber)' }} />
                <h4>阶段 6 · 深度复盘：没经历过的新手从这单能学到什么？</h4>
              </div>

              <ul className="cb-learn-list">
                {activeCase.stage6PostMortem.whatYouLearn.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>

              <div className="verdict-box is-alarm" style={{ marginTop: 10 }}>
                <div className="verdict-title">
                  <AlertTriangle size={15} />
                  <span>没干过的新手头号血泪坑：</span>
                </div>
                <p className="verdict-sub">{activeCase.stage6PostMortem.rookieTrapToAvoid}</p>
              </div>

              <div className="cb-game-rule">
                <strong>像打游戏一样记住这条底层规则：</strong>
                {activeCase.stage6PostMortem.gameRuleTakeaway}
              </div>

              {/* Linked Core Knowledge Cards */}
              <div className="cb-kp-footer">
                <span className="mono" style={{ fontSize: 11.5, color: 'var(--ink-3)' }}>
                  本案关联底层原理卡：
                </span>
                {activeCase.linkedKps.map((kid) => (
                  <button key={kid} type="button" className="inline-ref" onClick={() => onOpenKp(kid)}>
                    <BookOpen size={11} style={{ marginRight: 4, verticalAlign: '-1px' }} />
                    {KP_BY_ID[kid]?.title || kid}
                  </button>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
};
