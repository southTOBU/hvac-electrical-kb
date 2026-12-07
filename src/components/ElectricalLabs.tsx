import React, { useEffect, useState } from 'react';
import { LabId } from '../types';

interface ElectricalLabsProps {
  initialLab?: LabId;
}

const LAB_META: {
  id: 'star-delta' | 'self-latch' | 'megger-est';
  code: string;
  shortTitle: string;
  title: string;
  formulaTag: string;
}[] = [
  {
    id: 'star-delta',
    code: 'LAB-01',
    shortTitle: '星-三角降压启动柜',
    title: '星-三角 (Y-Δ) 三接触器时序互锁与 6 桩头接线台',
    formulaTag: '星接电流与转矩均为直启的 1/3 · KM2 ⇄ KM3 严防同时吸合相间短路',
  },
  {
    id: 'self-latch',
    code: 'LAB-02',
    shortTitle: '二次自锁与失压保护台',
    title: '水泵“启保停自锁 + 失压防自启”二次控制排故台',
    formulaTag: 'KM(13-14) ∥ SB2 · 突然停电再恢复来电绝不自启伤人',
  },
  {
    id: 'megger-est',
    code: 'LAB-03',
    shortTitle: '500V 摇表 & LOTO 绝缘台',
    title: '压缩机 LOTO + Prove-Test-Prove + 500V DC 兆欧表实操台',
    formulaTag: 'NZ AS/NZS 3000 底线 ≥ 1.0 MΩ · 必须先脱开变频主板再摇测',
  },
];

export const ElectricalLabs: React.FC<ElectricalLabsProps> = ({
  initialLab = 'star-delta',
}) => {
  const safeInit =
    initialLab === 'self-latch' || initialLab === 'megger-est' ? initialLab : 'star-delta';
  const [activeLab, setActiveLab] = useState<'star-delta' | 'self-latch' | 'megger-est'>(safeInit);

  useEffect(() => {
    if (initialLab === 'star-delta' || initialLab === 'self-latch' || initialLab === 'megger-est') {
      setActiveLab(initialLab);
    }
  }, [initialLab]);

  // LAB-01: Star-Delta 3-Contactor Sequencer
  const [sdState, setSdState] = useState<'STOP' | 'STAR' | 'TRANSITION' | 'DELTA'>('STOP');
  const [sdTimer, setSdTimer] = useState<number>(0);

  useEffect(() => {
    if (sdState === 'STAR') {
      if (sdTimer > 0) {
        const id = setTimeout(() => setSdTimer((t) => t - 1), 850);
        return () => clearTimeout(id);
      }
      setSdState('TRANSITION');
    } else if (sdState === 'TRANSITION') {
      const id = setTimeout(() => setSdState('DELTA'), 480);
      return () => clearTimeout(id);
    }
  }, [sdState, sdTimer]);

  // LAB-02: Self-Latching & Loss-of-Voltage Protection Ladder
  const [mainsOn, setMainsOn] = useState(true);
  const [sb1Pressed, setSb1Pressed] = useState(false);
  const [sb2Pressed, setSb2Pressed] = useState(false);
  const [frTripped, setFrTripped] = useState(false);
  const [hpTripped, setHpTripped] = useState(false);
  const [latchWireBroken, setLatchWireBroken] = useState(false);
  const [kmEnergized, setKmEnergized] = useState(false);

  useEffect(() => {
    const upstreamClosed = mainsOn && !frTripped && !hpTripped && !sb1Pressed;
    if (!upstreamClosed) {
      setKmEnergized(false);
    } else if (sb2Pressed) {
      setKmEnergized(true);
    } else if (latchWireBroken) {
      setKmEnergized(false);
    }
  }, [mainsOn, sb1Pressed, sb2Pressed, frTripped, hpTripped, latchWireBroken]);

  const potL = mainsOn;
  const potAfterFr = potL && !frTripped;
  const potAfterHp = potAfterFr && !hpTripped;
  const potBeforeSplit = potAfterHp && !sb1Pressed;
  const potTopOut = potBeforeSplit && sb2Pressed;
  const potBotIn = potBeforeSplit && !latchWireBroken;
  const potBotOut = potBotIn && kmEnergized;

  // LAB-03: 500V Megger & LOTO
  const [lotoLocked, setLotoLocked] = useState(false);
  const [ptpStep, setPtpStep] = useState<0 | 1 | 2 | 3>(0);
  const [pcbDisconnected, setPcbDisconnected] = useState(true);
  const [leadsReversed, setLeadsReversed] = useState(false);
  const [compScenario, setCompScenario] = useState<'healthy' | 'damp' | 'grounded'>('grounded');
  const [meggerTesting, setMeggerTesting] = useState(false);
  const [postDischarged, setPostDischarged] = useState(false);

  const curMeta = LAB_META.find((m) => m.id === activeLab)!;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Clean 3-Lab Selector */}
      <div className="pill-row">
        {LAB_META.map((lm) => (
          <button
            key={lm.id}
            type="button"
            className={`filter-pill ${activeLab === lm.id ? 'active' : ''}`}
            onClick={() => setActiveLab(lm.id)}
          >
            <span className="mono">{lm.code}</span> · {lm.shortTitle}
          </button>
        ))}
      </div>

      <div className="panel-frame" style={{ padding: '16px 18px' }}>
        <div style={{ borderBottom: '1px solid var(--rule)', paddingBottom: 10, marginBottom: 16 }}>
          <h4 style={{ fontSize: 16.5, margin: 0 }}>{curMeta.title}</h4>
          <div className="mono" style={{ fontSize: 11.5, color: 'var(--cobalt)', marginTop: 4 }}>
            {curMeta.formulaTag}
          </div>
        </div>

        {/* LAB-01: STAR-DELTA */}
        {activeLab === 'star-delta' && (
          <div className="lab-bench-grid">
            <div>
              <p style={{ marginTop: 0, fontSize: 13.5, color: 'var(--ink-2)' }}>
                对象：<strong>22 kW 冷冻水泵电机</strong>（额定满载电流 <code className="inline-code">44A</code>；直接全压启动冲击高达 <code className="inline-code">264A</code>，用星-三角可将起动电流压至 <code className="inline-code">88A</code>）。
              </p>

              <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="bp-btn primary"
                  onClick={() => {
                    setSdTimer(5);
                    setSdState('STAR');
                  }}
                >
                  按下启动（先星 Y → 延时切角 Δ）
                </button>
                <button
                  type="button"
                  className="bp-btn"
                  onClick={() => {
                    setSdTimer(0);
                    setSdState('STOP');
                  }}
                >
                  停机分闸
                </button>
              </div>

              <div className="rp-panel" style={{ fontSize: 12.6, lineHeight: 1.85 }}>
                <div className="mono">
                  当前时序：
                  <strong style={{ color: 'var(--cobalt)' }}>
                    {sdState === 'STOP'
                      ? '待机分闸 [OFF]'
                      : sdState === 'STAR'
                        ? `第 1 步：星形 (Y) 降压起动 (${sdTimer}s)`
                        : sdState === 'TRANSITION'
                          ? 'KT 到时：KM3 先断灭弧 → 50ms 互锁死区 → KM2 吸合'
                          : '第 2 步：三角形 (Δ) 全压满速运行'}
                  </strong>
                </div>
                <div className="mono">主接触器 KM1：<strong>{sdState === 'STOP' ? '断开' : '● 吸合导通'}</strong></div>
                <div className="mono">星接触器 KM3：<strong>{sdState === 'STAR' ? '● 吸合（横短 W2-U2-V2）' : '断开（互锁防短路）'}</strong></div>
                <div className="mono">角接触器 KM2：<strong>{sdState === 'DELTA' ? '● 吸合（竖连 380V）' : '断开'}</strong></div>
                <div className="mono">绕组电压 UP：<strong>{sdState === 'STAR' ? '220 V (1/√3)' : sdState === 'DELTA' ? '380 V (全压)' : '0 V'}</strong></div>
                <div className="mono">
                  起动线电流 IL：
                  <strong>
                    {sdState === 'STAR'
                      ? '88 A（直启 264A 的 1/3！）'
                      : sdState === 'DELTA'
                        ? '44 A（额定运行）'
                        : '0 A'}
                  </strong>
                </div>
                <div className="mono">
                  输出转矩：
                  <strong>
                    {sdState === 'STAR'
                      ? '1/3 转矩（仅限轻载水泵/空载螺杆机起步）'
                      : sdState === 'DELTA'
                        ? '100% 额定运行转矩'
                        : '0%'}
                  </strong>
                </div>
              </div>
            </div>

            <div className="osc-chassis">
              <div className="osc-bezel">
                <span>6-POST MOTOR TERMINAL BLOCK · KM1 / KM2 / KM3</span>
                <span>KM2 ⇄ KM3 电气+机械双互锁</span>
              </div>
              <svg viewBox="0 0 580 250" style={{ width: '100%', height: 'auto', display: 'block' }}>
                <path d="M 150 158 L 290 86" stroke="#64748b" strokeWidth="2.2" strokeDasharray="5 3" />
                <path d="M 290 158 L 430 86" stroke="#64748b" strokeWidth="2.2" strokeDasharray="5 3" />
                <path d="M 430 158 C 340 132, 230 115, 150 86" fill="none" stroke="#64748b" strokeWidth="1.8" strokeDasharray="4 3" />
                <rect x="188" y="128" width="52" height="16" rx="2" fill="#0b0f14" />
                <text x="214" y="139" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="var(--font-mono)">U相绕组</text>
                <rect x="334" y="128" width="52" height="16" rx="2" fill="#0b0f14" />
                <text x="360" y="139" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="var(--font-mono)">V相绕组</text>
                <rect x="264" y="102" width="52" height="16" rx="2" fill="#0b0f14" />
                <text x="290" y="113" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="var(--font-mono)">W相绕组</text>

                {sdState === 'STAR' && (
                  <g>
                    <rect x={136} y={66} width={308} height={12} rx={3} fill="#22c55e" opacity="0.9" />
                    <text x={290} y={32} textAnchor="middle" fill="#4ade80" fontSize={12} fontWeight="bold" fontFamily="var(--font-mono)">
                      KM3 吸合：尾端 W2-U2-V2 横向短接成星形中性点 (Y)，电流降为 1/3！
                    </text>
                  </g>
                )}

                {sdState === 'DELTA' && (
                  <g>
                    {[150, 290, 430].map((x) => (
                      <rect key={x} x={x - 6} y={72} width={12} height={100} rx={3} fill="#f59e0b" opacity="0.92" />
                    ))}
                    <text x={290} y={32} textAnchor="middle" fill="#fbbf24" fontSize={12} fontWeight="bold" fontFamily="var(--font-mono)">
                      KM2 吸合：上下桩头竖连成三角形 (Δ)，每相绕组吃满 380V 全速运转！
                    </text>
                  </g>
                )}

                {sdState === 'TRANSITION' && (
                  <text x={290} y={32} textAnchor="middle" fill="#38bdf8" fontSize={12} fontWeight="bold" fontFamily="var(--font-mono)">
                    KT 延时到：KM3 已先断开灭弧 → 互锁死区后再吸合 KM2（防相间短路！）
                  </text>
                )}

                {[
                  { label: 'W2', x: 150 },
                  { label: 'U2', x: 290 },
                  { label: 'V2', x: 430 },
                ].map((st) => (
                  <g key={st.label}>
                    <circle cx={st.x} cy={72} r={15} fill="#111827" stroke={sdState === 'STAR' ? '#4ade80' : sdState === 'DELTA' ? '#f59e0b' : '#94a3b8'} strokeWidth={2.4} />
                    <text x={st.x} y={76} textAnchor="middle" fill="#fff" fontSize={11} fontWeight="bold" fontFamily="var(--font-mono)">{st.label}</text>
                  </g>
                ))}

                {[
                  { label: 'U1', line: 'L1(黄)', x: 150, c: '#eab308' },
                  { label: 'V1', line: 'L2(绿)', x: 290, c: '#22c55e' },
                  { label: 'W1', line: 'L3(红)', x: 430, c: '#ef4444' },
                ].map((st) => (
                  <g key={st.label}>
                    <line x1={st.x} y1={187} x2={st.x} y2={222} stroke={sdState !== 'STOP' ? st.c : '#475569'} strokeWidth={3} />
                    <circle cx={st.x} cy={172} r={15} fill="#111827" stroke={sdState !== 'STOP' ? '#f59e0b' : '#94a3b8'} strokeWidth={2.4} />
                    <text x={st.x} y={176} textAnchor="middle" fill="#fff" fontSize={11} fontWeight="bold" fontFamily="var(--font-mono)">{st.label}</text>
                    <text x={st.x} y={238} textAnchor="middle" fill={sdState !== 'STOP' ? st.c : '#94a3b8'} fontSize={11} fontFamily="var(--font-mono)">
                      KM1 · {st.line}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>
        )}

        {/* LAB-02: SELF-LATCHING & LOSS-OF-VOLTAGE */}
        {activeLab === 'self-latch' && (
          <div className="lab-bench-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button
                type="button"
                className="bp-btn primary"
                onMouseDown={() => setSb2Pressed(true)}
                onMouseUp={() => setSb2Pressed(false)}
                onMouseLeave={() => setSb2Pressed(false)}
                onClick={() => {
                  if (mainsOn && !latchWireBroken && !frTripped && !hpTripped && !sb1Pressed) {
                    setKmEnergized(true);
                  }
                }}
              >
                点按绿色启动按钮 SB2（松手靠 13-14 自锁保持）
              </button>

              <button
                type="button"
                className="bp-btn"
                onMouseDown={() => setSb1Pressed(true)}
                onMouseUp={() => setSb1Pressed(false)}
                onMouseLeave={() => setSb1Pressed(false)}
                onClick={() => setKmEnergized(false)}
              >
                按下红色停止按钮 SB1（切断线圈解锁）
              </button>

              <button
                type="button"
                className={`bp-btn ${!mainsOn ? 'primary' : ''}`}
                onClick={() => setMainsOn((v) => !v)}
              >
                {mainsOn
                  ? '模拟全厂突然停电（验证失压防自启）'
                  : '已停电 (KM 弹开解锁) → 点击恢复来电看是否自启！'}
              </button>

              <button
                type="button"
                className={`bp-btn ${frTripped ? 'primary' : ''}`}
                onClick={() => setFrTripped((v) => !v)}
              >
                {frTripped ? '✓ 热继 FR(95-96) 已跳脱 [点击复位]' : '故障注入 1：过载顶开热继 FR(95-96)'}
              </button>

              <button
                type="button"
                className={`bp-btn ${hpTripped ? 'primary' : ''}`}
                onClick={() => setHpTripped((v) => !v)}
              >
                {hpTripped ? '✓ 高压微动 HP 已跳开 [点击恢复]' : '故障注入 2：超高压顶开 HP 常闭'}
              </button>

              <button
                type="button"
                className={`bp-btn ${latchWireBroken ? 'primary' : ''}`}
                onClick={() => setLatchWireBroken((v) => !v)}
              >
                {latchWireBroken ? '✓ 故障中：13-14 自锁线断开（按住转松手停）' : '故障注入 3：断开 KM(13-14) 自锁线'}
              </button>
            </div>

            <div className="osc-chassis">
              <div className="osc-bezel">
                <span>220V / 230V SECONDARY CONTROL LADDER</span>
                <span style={{ color: kmEnergized ? '#4ade80' : '#f87171' }}>
                  KM 线圈：{kmEnergized ? '吸合运转' : '失电停机'}
                </span>
              </div>
              <svg viewBox="0 0 680 235" style={{ width: '100%', height: 'auto', display: 'block' }}>
                <line x1="20" y1="100" x2="68" y2="100" stroke={potL ? '#22c55e' : '#475569'} strokeWidth="3" />
                <text x="16" y="80" fill={potL ? '#4ade80' : '#ef4444'} fontSize="11" fontWeight="bold" fontFamily="var(--font-mono)">
                  {potL ? 'L(220V)' : 'L(停电!)'}
                </text>

                <rect x="68" y="82" width="76" height="36" rx="4" fill="#111827" stroke={frTripped ? '#ef4444' : potL ? '#22c55e' : '#64748b'} strokeWidth="2" />
                <text x="106" y="104" textAnchor="middle" fill="#fff" fontSize="10.5" fontFamily="var(--font-mono)">
                  FR {frTripped ? '断开!' : '95-96'}
                </text>

                <line x1="144" y1="100" x2="174" y2="100" stroke={potAfterFr ? '#22c55e' : '#475569'} strokeWidth="3" />
                <rect x="174" y="82" width="70" height="36" rx="4" fill="#111827" stroke={hpTripped ? '#ef4444' : potAfterFr ? '#22c55e' : '#64748b'} strokeWidth="2" />
                <text x="209" y="104" textAnchor="middle" fill="#fff" fontSize="10.5" fontFamily="var(--font-mono)">
                  HP {hpTripped ? '跳开!' : '常闭'}
                </text>

                <line x1="244" y1="100" x2="274" y2="100" stroke={potAfterHp ? '#22c55e' : '#475569'} strokeWidth="3" />
                <rect x="274" y="82" width="74" height="36" rx="4" fill="#111827" stroke={sb1Pressed ? '#ef4444' : potAfterHp ? '#f87171' : '#64748b'} strokeWidth="2" />
                <text x="311" y="104" textAnchor="middle" fill="#fecaca" fontSize="10.5" fontFamily="var(--font-mono)">
                  SB1 {sb1Pressed ? '按下断' : '停止NC'}
                </text>

                <line x1="348" y1="100" x2="380" y2="100" stroke={potBeforeSplit ? '#22c55e' : '#475569'} strokeWidth="3" />
                <line x1="380" y1="56" x2="380" y2="148" stroke={potBeforeSplit ? '#22c55e' : '#475569'} strokeWidth="3" />

                <line x1="380" y1="56" x2="410" y2="56" stroke={potBeforeSplit ? '#22c55e' : '#475569'} strokeWidth="3" />
                <rect x="410" y="38" width="96" height="36" rx="4" fill="#111827" stroke={sb2Pressed ? '#22c55e' : '#94a3b8'} strokeWidth="2" />
                <text x="458" y="60" textAnchor="middle" fill="#fff" fontSize="10.5" fontFamily="var(--font-mono)">
                  SB2 {sb2Pressed ? '闭合导通' : '启动(NO)'}
                </text>
                <line x1="506" y1="56" x2="536" y2="56" stroke={potTopOut ? '#22c55e' : '#475569'} strokeWidth="3" />

                <line
                  x1="380"
                  y1="148"
                  x2="410"
                  y2="148"
                  stroke={latchWireBroken ? '#ef4444' : potBotIn ? '#22c55e' : '#475569'}
                  strokeWidth="3"
                  strokeDasharray={latchWireBroken ? '4 3' : undefined}
                />
                <rect
                  x="410"
                  y="130"
                  width="96"
                  height="36"
                  rx="4"
                  fill="#111827"
                  stroke={latchWireBroken ? '#ef4444' : kmEnergized ? '#22c55e' : '#94a3b8'}
                  strokeWidth="2"
                />
                <text x="458" y="152" textAnchor="middle" fill="#fff" fontSize="10.2" fontFamily="var(--font-mono)">
                  {latchWireBroken ? '13-14断线!' : kmEnergized ? 'KM自锁闭合' : 'KM(13-14)'}
                </text>
                <line x1="506" y1="148" x2="536" y2="148" stroke={potBotOut ? '#22c55e' : '#475569'} strokeWidth="3" />

                <line x1="536" y1="56" x2="536" y2="148" stroke={kmEnergized ? '#22c55e' : '#475569'} strokeWidth="3" />
                <line x1="536" y1="100" x2="562" y2="100" stroke={kmEnergized ? '#22c55e' : '#475569'} strokeWidth="3" />
                <rect x="562" y="76" width="72" height="48" rx="4" fill={kmEnergized ? '#15803d' : '#1e293b'} stroke="#e2e8f0" strokeWidth="2" />
                <text x="598" y="104" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold" fontFamily="var(--font-mono)">
                  KM线圈
                </text>
                <line x1="634" y1="100" x2="664" y2="100" stroke="#38bdf8" strokeWidth="3" />
                <text x="650" y="82" fill="#38bdf8" fontSize="11" fontFamily="var(--font-mono)">N</text>

                <text x="340" y="216" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="var(--font-mono)">
                  失压保护实测：运转中点[停电] → KM 释放解锁；再点[恢复来电] → 电机绝不自动重启伤人
                </text>
              </svg>
            </div>
          </div>
        )}

        {/* LAB-03: 500V MEGGER & LOTO (NZ EST ESSENTIAL) */}
        {activeLab === 'megger-est' && (
          <div className="lab-bench-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div className="pill-row">
                {[
                  { id: 'grounded', label: 'A：绕组碰壳 (0 MΩ)' },
                  { id: 'damp', label: 'B：受潮 (0.35 MΩ)' },
                  { id: 'healthy', label: 'C：健康 (>200 MΩ)' },
                ].map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    className={`filter-pill ${compScenario === sc.id ? 'active' : ''}`}
                    onClick={() => {
                      setCompScenario(sc.id as 'grounded' | 'damp' | 'healthy');
                      setMeggerTesting(false);
                      setPostDischarged(false);
                    }}
                  >
                    {sc.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className={`bp-btn ${lotoLocked ? 'primary' : ''}`}
                onClick={() => {
                  const next = !lotoLocked;
                  setLotoLocked(next);
                  if (!next) {
                    setPtpStep(0);
                    setMeggerTesting(false);
                  }
                }}
              >
                1. 室外隔离开关：{lotoLocked ? '✓ 已拉闸并挂个人锁 LOTO' : '点击断电上锁挂牌'}
              </button>
              <button
                type="button"
                className={`bp-btn ${ptpStep === 3 ? 'primary' : ''}`}
                disabled={!lotoLocked}
                onClick={() => setPtpStep((s) => (s < 3 ? ((s + 1) as 0 | 1 | 2 | 3) : 3))}
              >
                2. Prove-Test-Prove 三步验电：{['未开始', '1/3 已证表好', '2/3 已测 0V', '✓ 3/3 复证表好'][ptpStep]}
              </button>
              <button type="button" className="bp-btn" onClick={() => setPcbDisconnected((v) => !v)}>
                3. 变频板 UVW 线：{pcbDisconnected ? '✓ 已脱开保护 IPM 主板' : '✗ 危险：仍连在主板上!'}
              </button>
              <button type="button" className="bp-btn" onClick={() => setLeadsReversed((v) => !v)}>
                4. 摇表接线极性：{leadsReversed ? '✗ 接反 (E接端子/L接壳)' : '✓ L 接绕组端子 · E 接金属壳'}
              </button>
              <button
                type="button"
                className="bp-btn primary"
                onClick={() => {
                  setMeggerTesting(true);
                  setPostDischarged(false);
                }}
              >
                5. 按下 500V DC 绝缘测试键 [TEST]
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="osc-chassis">
                <div className="osc-bezel">
                  <span>500V DC INSULATION TESTER (MEGGER)</span>
                  <span>L = 绕组端子 · E = 金属外壳</span>
                </div>
                <svg viewBox="0 0 580 140" style={{ width: '100%', height: 'auto', display: 'block' }}>
                  <rect x="22" y="20" width="180" height="96" rx="5" fill="#111827" stroke="#f59e0b" strokeWidth="2" />
                  <text x="34" y="42" fill="#fbbf24" fontSize="10.5" fontWeight="bold" fontFamily="var(--font-mono)">500V DC MEGGER</text>
                  <text
                    x="34"
                    y="76"
                    fill={!meggerTesting ? '#94a3b8' : !lotoLocked || ptpStep < 3 || !pcbDisconnected || leadsReversed ? '#f87171' : compScenario === 'healthy' ? '#4ade80' : '#f87171'}
                    fontSize="16"
                    fontWeight="bold"
                    fontFamily="var(--font-mono)"
                  >
                    {!meggerTesting
                      ? 'STANDBY ---'
                      : !lotoLocked || ptpStep < 3
                        ? 'ERR: LIVE!'
                        : !pcbDisconnected
                          ? 'ERR: PCB BLOWN'
                          : leadsReversed
                            ? 'ERR: L/E反接'
                            : compScenario === 'grounded'
                              ? '0.00 MΩ [碰壳]'
                              : compScenario === 'damp'
                                ? '0.35 MΩ [受潮]'
                                : '>200 MΩ [合格]'}
                  </text>
                  <circle cx="182" cy="48" r="6" fill="#ef4444" />
                  <circle cx="182" cy="92" r="6" fill="#22c55e" />

                  <path
                    d={leadsReversed ? 'M 188 48 C 240 48, 250 96, 315 96' : 'M 188 48 L 315 48'}
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="2.4"
                  />
                  <path
                    d={leadsReversed ? 'M 188 92 C 240 92, 250 48, 315 48' : 'M 188 92 L 315 96'}
                    fill="none"
                    stroke="#22c55e"
                    strokeWidth="2.4"
                  />

                  <rect x="315" y="18" width="132" height="98" rx="10" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
                  <circle cx="325" cy="48" r="5" fill="#fbbf24" />
                  <text x="336" y="52" fill="#fff" fontSize="10.5" fontFamily="var(--font-mono)">绕组端子 U1</text>
                  <circle cx="325" cy="96" r="5" fill="#4ade80" />
                  <text x="336" y="100" fill="#86efac" fontSize="10.5" fontFamily="var(--font-mono)">裸铜管/壳 PE</text>

                  <line x1="447" y1="48" x2={pcbDisconnected ? '480' : '505'} y2={pcbDisconnected ? '34' : '48'} stroke="#f59e0b" strokeWidth="2.2" />
                  <rect x="505" y="28" width="60" height="44" rx="3" fill="#0f172a" stroke={pcbDisconnected ? '#475569' : '#ef4444'} strokeWidth="1.6" />
                  <text x="535" y="54" textAnchor="middle" fill="#cbd5e1" fontSize="9.5" fontFamily="var(--font-mono)">IPM主板</text>
                </svg>
              </div>

              <div className="verdict-box is-warn">
                <div style={{ fontSize: 13.2, lineHeight: 1.55, marginBottom: 8 }}>
                  {!meggerTesting ? (
                    <span>按顺序完成 LOTO 挂锁 → 三步验电 → 脱开变频主板 → 确认 L/E 极性，再按 <strong>[TEST]</strong> 摇测绝缘。</span>
                  ) : !lotoLocked || ptpStep < 3 ? (
                    <strong style={{ color: 'var(--vermilion)' }}>
                      违规拒止：未完成 LOTO 上锁或 Prove-Test-Prove 第三步复证，严禁带电接入 500V 兆欧表！
                    </strong>
                  ) : !pcbDisconnected ? (
                    <strong style={{ color: 'var(--vermilion)' }}>
                      烧板事故：未拔压缩机线，500V DC 测试高压已倒灌击穿变频主板 IPM 模块！
                    </strong>
                  ) : leadsReversed ? (
                    <strong style={{ color: 'var(--vermilion)' }}>
                      接线极性错误：必须 L (Line) 接绕组端子、E (Earth) 接金属外壳/裸铜管！
                    </strong>
                  ) : (
                    <span>
                      <strong>实测结论：</strong>
                      {compScenario === 'grounded'
                        ? '0.00 MΩ 绕组碰壳报废！这就是开机秒跳 30mA 漏保的真凶。'
                        : compScenario === 'damp'
                          ? '0.35 MΩ 低于新西兰 AS/NZS 3000 强制红线（≥ 1.0 MΩ），绕组受潮严禁送电！'
                          : '> 200 MΩ 压缩机绝缘极佳！RCD 跳闸请改查外线电缆或化霜电热管。'}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  className={`bp-btn ${postDischarged ? 'primary' : ''}`}
                  onClick={() => setPostDischarged(true)}
                >
                  {postDischarged ? '✓ 已执行测后残压放电' : '测完执行绕组/电缆对地放电'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
