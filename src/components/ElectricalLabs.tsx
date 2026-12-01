import React, { useState, useEffect } from 'react';
import { QUESTION_BY_ID } from '../data/questions';
import { LabId } from '../types';

interface ElectricalLabsProps {
  initialLab?: LabId;
  onOpenQuestion: (qid: string) => void;
}

const LAB_META: {
  id: LabId;
  code: string;
  shortTitle: string;
  title: string;
  formulaTag: string;
  questions: string[];
}[] = [
  {
    id: 'ac-phasor',
    code: 'LAB-01',
    shortTitle: '正弦与三相相量台',
    title: '正弦三要素、星接 30°/√3 相量与变频同步转速台',
    formulaTag: 'u(t)=Um·sin(ωt+φ0) ｜ UL=√3·UP (+30°) ｜ n0=60f/p',
    questions: ['A05', 'B37', 'C40', 'A10', 'C42', 'C43', 'A21', 'C51'],
  },
  {
    id: 'rlc-pfc',
    code: 'LAB-02',
    shortTitle: 'RLC阻抗与电容补偿台',
    title: 'RLC 串联相量拔河与机房三角形(Δ)并联电容补偿柜',
    formulaTag: 'Z=√[R²+(XL-XC)²] ｜ cosφ=P/S ｜ I=S/(√3·UL)',
    questions: ['A06', 'A07', 'A12', 'C44', 'A15', 'C16', 'B60', 'B72', 'B73'],
  },
  {
    id: 'star-delta',
    code: 'LAB-03',
    shortTitle: '星-三角降压启动柜',
    title: '星-三角(Y-Δ)三接触器时序互锁与六桩头接线台',
    formulaTag: 'UP(Y)=UL/√3 ｜ I启(Y)=1/3·I启(Δ) ｜ T启(Y)=1/3·T启(Δ)',
    questions: ['A25', 'C27', 'C52', 'B54', 'B35', 'C29', 'C35', 'C36'],
  },
  {
    id: 'self-latch',
    code: 'LAB-04',
    shortTitle: '二次自锁与失压保护台',
    title: '水泵“启保停自锁 + 失压防自启”二次控制排故台',
    formulaTag: 'KM(13-14) ∥ SB2 ｜ 断电自动解锁 = 失压保护(防来电自启)',
    questions: ['A02', 'C37', 'C28', 'C46', 'C47', 'C38', 'C08', 'A22'],
  },
  {
    id: 'megger-est',
    code: 'LAB-05',
    shortTitle: '500V摇表与20m接地台',
    title: '500V 兆欧表(L线-E壳)、前后双放电与 ZC-8 接地实训台',
    formulaTag: 'Rins ≥ 1.0MΩ ｜ R地(≤4Ω) ∥ R人(1500Ω) ｜ E0-P20m-C40m',
    questions: ['C14', 'A14', 'B66', 'C13', 'C01', 'C15', 'C12', 'C48'],
  },
];

export const ElectricalLabs: React.FC<ElectricalLabsProps> = ({
  initialLab = 'ac-phasor',
  onOpenQuestion,
}) => {
  const [activeLab, setActiveLab] = useState<LabId>(initialLab);

  useEffect(() => {
    setActiveLab(initialLab);
  }, [initialLab]);

  // ==================== LAB 1: AC SINE, 3-PHASE PHASOR & MOTOR RPM ====================
  const [gridStd, setGridStd] = useState<'CN' | 'NZ'>('CN');
  const [freq, setFreq] = useState<number>(50);
  const [poles, setPoles] = useState<number>(4);
  const [phaseDeg, setPhaseDeg] = useState<number>(0);
  const [showLineWave, setShowLineWave] = useState<boolean>(true);

  const uPhase = gridStd === 'CN' ? 220 : 230;
  const uLineNominal = gridStd === 'CN' ? 380 : 400; // Nominal standard line voltage
  const uLineExact = (uPhase * Math.sqrt(3)).toFixed(1); // 381.1V / 398.4V
  const dcBus1Ph = Math.round(uPhase * Math.SQRT2); // 311V / 325V DC
  const dcBus3Ph = Math.round(uLineNominal * Math.SQRT2); // 537V / 566V DC
  const periodMs = (1000 / freq).toFixed(1);
  const omega = (2 * Math.PI * freq).toFixed(1);
  const polePairs = poles / 2;
  const syncRpm = Math.round((60 * freq) / polePairs);
  const rotorRpm = Math.round(syncRpm * (1 - 0.033)); // Typical 3.3% full-load slip

  // Phasor rotation helper: 0 deg mathematical angle = 12 o'clock (-90 deg screen), positive angle = counter-clockwise!
  const phasorPt = (cx: number, cy: number, r: number, mathDeg: number) => {
    // Screen angle where 12 o'clock is -90 deg and +mathDeg rotates counter-clockwise (-deg in screen Y-down)
    const screenRad = ((-90 - mathDeg) * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(screenRad),
      y: cy + r * Math.sin(screenRad),
    };
  };

  // ==================== LAB 2: SERIES R-L-C & 3-PHASE DELTA CAPACITOR BANK ====================
  const [resR, setResR] = useState<number>(15);
  const [indMh, setIndMh] = useState<number>(80);
  const [capUf, setCapUf] = useState<number>(180);
  const [dcMode, setDcMode] = useState<boolean>(false);

  const fLab2 = dcMode ? 0 : 50;
  const xL = dcMode ? 0 : 2 * Math.PI * fLab2 * (indMh / 1000);
  const xC = dcMode ? Infinity : 1 / (2 * Math.PI * fLab2 * (capUf / 1_000_000));
  const netX = dcMode ? -Infinity : xL - xC;
  const totalZ = dcMode ? Infinity : Math.hypot(resR, netX);
  const rlcCurrentA = dcMode ? 0 : 220 / totalZ;
  const rlcPhiDeg = dcMode ? -90 : (Math.atan2(netX, resR) * 180) / Math.PI;

  const circuitNature = dcMode
    ? '直流稳态 (f=0Hz)：容抗 XC=∞ 隔直断路 (I=0A)，感抗 XL=0Ω 通直'
    : Math.abs(netX) < 0.6
    ? '串联谐振 (XL ≈ XC)：电抗抵消呈纯阻性，阻抗最小、电流达峰值！'
    : netX > 0
    ? `感抗性质 (XL > XC)：总电压超前电流 +${rlcPhiDeg.toFixed(1)}°`
    : `容抗性质 (XC > XL)：电流超前总电压 ${Math.abs(rlcPhiDeg).toFixed(1)}°`;

  // 3-Phase 380V Chiller Plant Parallel Capacitor Compensation Model
  const [chillerP, setChillerP] = useState<number>(320); // Active Power kW
  const [capBankQ, setCapBankQ] = useState<number>(185); // Parallel Delta Capacitor kvar (0, 185, 260)
  const rawLoadQ = Math.round(chillerP * 0.75); // Uncompensated natural cosφ0 = 0.80 => tanφ0 = 0.75
  const netGridQ = rawLoadQ - capBankQ; // Positive = lagging inductive; Negative = leading over-compensated!
  const finalS = Math.hypot(chillerP, netGridQ);
  const cosPhi = finalS > 0 ? chillerP / finalS : 1;
  const lineCurrentA = (finalS * 1000) / (Math.sqrt(3) * 380);
  const uncompS = Math.hypot(chillerP, rawLoadQ);
  const uncompCurrentA = (uncompS * 1000) / (Math.sqrt(3) * 380);
  const isOverComp = netGridQ < -5;

  // ==================== LAB 3: STAR-DELTA 3-CONTACTOR SEQUENCER ====================
  // Exact 22kW, 380V Δ-rated 4-pole motor: IN = 44A, I_start_Δ = 264A (6×IN), I_start_Y = 88A (264/3 = exact 1/3!)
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

  // ==================== LAB 4: SELF-LATCHING & LOSS-OF-VOLTAGE PROTECTION ====================
  const [mainsOn, setMainsOn] = useState(true);
  const [sb1Pressed, setSb1Pressed] = useState(false);
  const [sb2Pressed, setSb2Pressed] = useState(false);
  const [frTripped, setFrTripped] = useState(false);
  const [hpTripped, setHpTripped] = useState(false);
  const [latchWireBroken, setLatchWireBroken] = useState(false);
  const [kmEnergized, setKmEnergized] = useState(false);

  // Exact series-parallel ladder boolean solver:
  // KM_next = Mains && !FR && !HP && !SB1 && (SB2 || (KM_prev && !latchWireBroken))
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

  // Node-by-node live potential flags for truthful schematic wire coloring
  const potL = mainsOn;
  const potAfterFr = potL && !frTripped;
  const potAfterHp = potAfterFr && !hpTripped;
  const potBeforeSplit = potAfterHp && !sb1Pressed;
  const potTopOut = potBeforeSplit && sb2Pressed;
  const potBotIn = potBeforeSplit && !latchWireBroken;
  const potBotOut = potBotIn && kmEnergized;

  // ==================== LAB 5: 500V MEGGER (L-E) & ZC-8 20m PROBE ====================
  const [lotoLocked, setLotoLocked] = useState(false);
  const [ptpStep, setPtpStep] = useState<0 | 1 | 2 | 3>(0);
  const [pcbDisconnected, setPcbDisconnected] = useState(true);
  const [leadsReversed, setLeadsReversed] = useState(false);
  const [compScenario, setCompScenario] = useState<'healthy' | 'damp' | 'grounded'>('grounded');
  const [meggerTesting, setMeggerTesting] = useState(false);
  const [postDischarged, setPostDischarged] = useState(false);
  const [probeDistM, setProbeDistM] = useState<5 | 20 | 40>(20);

  const curMeta = LAB_META.find((m) => m.id === activeLab)!;

  return (
    <div className="page-pad">
      {/* Top Instrument Selector Strip */}
      <div className="panel-frame" style={{ padding: '12px 16px', marginBottom: 18 }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <div className="seg-switch" role="tablist" aria-label="电控实验台切换">
            {LAB_META.map((lm) => (
              <button
                key={lm.id}
                type="button"
                role="tab"
                aria-selected={activeLab === lm.id}
                className={`seg-btn ${activeLab === lm.id ? 'is-active' : ''}`}
                onClick={() => setActiveLab(lm.id)}
              >
                <span className="seg-index">{lm.code}</span>
                <span>{lm.shortTitle}</span>
              </button>
            ))}
          </div>
          <code className="inline-code" style={{ fontSize: 11.5 }}>
            {curMeta.formulaTag}
          </code>
        </div>
      </div>

      {/* Active Lab Chassis */}
      <div className="panel-frame" style={{ padding: '22px 26px' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 12,
            borderBottom: '2px solid var(--line-heavy)',
            paddingBottom: 14,
            marginBottom: 22,
          }}
        >
          <div>
            <div className="mono-num" style={{ fontSize: 11.5, color: 'var(--accent-copper)', fontWeight: 700, letterSpacing: '0.04em' }}>
              CALIBRATED HARDWARE SIMULATOR · {curMeta.code}
            </div>
            <h2 style={{ fontSize: 20.5, margin: '4px 0 0' }}>{curMeta.title}</h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
            <span className="mono-num" style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>验证真题：</span>
            {curMeta.questions.map((qid) => {
              const q = QUESTION_BY_ID[qid];
              const isJ = q?.questionType === 'judge';
              return (
                <button
                  key={qid}
                  type="button"
                  className={`q-badge-btn ${isJ ? 'is-judge' : ''}`}
                  onClick={() => onOpenQuestion(qid)}
                >
                  <span className="q-badge-dot" />
                  <span>{qid}</span>
                  <span className="q-badge-kind">{isJ ? '判' : '选'}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ====================================================================
           LAB 01: SINE WAVE, 3-PHASE 30° PHASOR & MOTOR RPM
           ==================================================================== */}
        {activeLab === 'ac-phasor' && (() => {
          const cx = 135;
          const cy = 126;
          const rPh = 48;
          const rLn = Math.round(rPh * Math.sqrt(3)); // 83px = exact √3 ratio!
          const pUA = phasorPt(cx, cy, rPh, phaseDeg);
          const pUB = phasorPt(cx, cy, rPh, phaseDeg - 120);
          const pUC = phasorPt(cx, cy, rPh, phaseDeg + 120);
          const pNegUB = phasorPt(cx, cy, rPh, phaseDeg + 60);
          const pUAB = phasorPt(cx, cy, rLn, phaseDeg + 30); // Exact +30 deg ahead of UA!

          return (
            <div className="lab-bench-grid">
              <div>
                <div style={{ marginBottom: 14 }}>
                  <div className="mono-num" style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--ink-muted)', marginBottom: 6 }}>
                    01 · 国家电网电压标准
                  </div>
                  <div className="seg-switch" style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
                    <button
                      type="button"
                      className={`seg-btn ${gridStd === 'CN' ? 'is-active' : ''}`}
                      style={{ justifyContent: 'center' }}
                      onClick={() => setGridStd('CN')}
                    >
                      中国 GB (220/380V)
                    </button>
                    <button
                      type="button"
                      className={`seg-btn ${gridStd === 'NZ' ? 'is-active' : ''}`}
                      style={{ justifyContent: 'center' }}
                      onClick={() => setGridStd('NZ')}
                    >
                      新西兰 NZ (230/400V)
                    </button>
                  </div>
                </div>

                <div className="lab-slider-row">
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.8 }}>
                    <strong>输出频率 f (T = {periodMs}ms)</strong>
                    <span className="mono-num">{freq} Hz ｜ ω = {omega} rad/s</span>
                  </div>
                  <input type="range" min={20} max={100} value={freq} onChange={(e) => setFreq(Number(e.target.value))} />
                </div>

                <div className="lab-slider-row">
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.8 }}>
                    <strong>初相角 φ0 (同步旋转相量)</strong>
                    <span className="mono-num">{phaseDeg > 0 ? `+${phaseDeg}°` : `${phaseDeg}°`}</span>
                  </div>
                  <input type="range" min={-90} max={90} step={15} value={phaseDeg} onChange={(e) => setPhaseDeg(Number(e.target.value))} />
                </div>

                <div style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 700, marginBottom: 6 }}>
                    <span>电机定子极数 2p (极对数 p = {polePairs})</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                    {[2, 4, 6, 8].map((p) => (
                      <button
                        key={p}
                        type="button"
                        className={poles === p ? 'btn-primary' : 'btn-outline'}
                        style={{ justifyContent: 'center', padding: '6px 4px' }}
                        onClick={() => setPoles(p)}
                      >
                        {p}极
                      </button>
                    ))}
                  </div>
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, cursor: 'pointer', marginBottom: 14 }}>
                  <input type="checkbox" checked={showLineWave} onChange={(e) => setShowLineWave(e.target.checked)} />
                  <span>在示波器叠加显示线电压 uAB(t)（超前 30°、幅值 √3 倍）</span>
                </label>

                <div className="telemetry-well" style={{ gap: 4, lineHeight: 1.75, fontSize: 12.4 }}>
                  <div className="mono-num">相电压 UP = <strong>{uPhase} V</strong> ｜ 标称线电压 UL = <strong>{uLineNominal} V</strong> (理论 √3·UP={uLineExact}V)</div>
                  <div className="mono-num">单相母线峰值 = <strong>{dcBus1Ph} V DC</strong> ｜ 三相变频母线 = <strong>{dcBus3Ph} V DC</strong></div>
                  <div className="mono-num">磁场同步转速 n0 = <strong>{syncRpm} r/min</strong> ｜ 满载转子 n ≈ <strong>{rotorRpm} r/min</strong></div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.3fr) minmax(250px, 1fr)', gap: 14 }}>
                {/* Oscilloscope Screen */}
                <div className="osc-chassis">
                  <div className="osc-bezel">
                    <span>DUAL-TRACE OSCILLOSCOPE</span>
                    <span>ω·T = 2π (非互为倒数 C40)</span>
                  </div>
                  <svg viewBox="0 0 440 245" style={{ width: '100%', height: 'auto', display: 'block' }}>
                    {/* Graticule grid */}
                    {[50, 90, 130, 170, 210].map((gy) => (
                      <line key={gy} x1="36" y1={gy} x2="420" y2={gy} stroke="#1e293b" strokeWidth="1" />
                    ))}
                    {[100, 164, 228, 292, 356].map((gx) => (
                      <line key={gx} x1={gx} y1="24" x2={gx} y2="224" stroke="#1e293b" strokeWidth="1" />
                    ))}
                    {/* Zero & t=0 axes */}
                    <line x1="36" y1="130" x2="420" y2="130" stroke="#475569" strokeWidth="1.3" />
                    <line x1="36" y1="22" x2="36" y2="226" stroke="#475569" strokeWidth="1.3" />

                    {/* Peak DC Bus reference line */}
                    <line x1="36" y1="74" x2="420" y2="74" stroke="#f59e0b" strokeDasharray="3 3" strokeOpacity="0.55" />
                    <text x="416" y="69" textAnchor="end" fill="#fbbf24" fontSize="9.8" fontFamily="var(--font-mono)">
                      uA峰值 +{dcBus1Ph}V
                    </text>

                    {/* Line voltage uAB(t) = √3 amplitude, +30° leading */}
                    {showLineWave && (
                      <>
                        <line x1="36" y1="33" x2="420" y2="33" stroke="#38bdf8" strokeDasharray="3 3" strokeOpacity="0.5" />
                        <text x="416" y="28" textAnchor="end" fill="#38bdf8" fontSize="9.8" fontFamily="var(--font-mono)">
                          uAB峰值 +{dcBus3Ph}V (超前30°)
                        </text>
                        <path
                          d={Array.from({ length: 192 }, (_, idx) => {
                            const x = 36 + idx * 2;
                            const rad =
                              (idx / 192) * (freq / 25) * Math.PI * 2 +
                              ((phaseDeg + 30) * Math.PI) / 180;
                            const y = 130 - Math.sin(rad) * 97;
                            return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                          }).join(' ')}
                          fill="none"
                          stroke="#38bdf8"
                          strokeWidth="1.9"
                          strokeDasharray="5 3"
                        />
                      </>
                    )}

                    {/* Phase voltage uA(t) */}
                    <path
                      d={Array.from({ length: 192 }, (_, idx) => {
                        const x = 36 + idx * 2;
                        const rad =
                          (idx / 192) * (freq / 25) * Math.PI * 2 +
                          (phaseDeg * Math.PI) / 180;
                        const y = 130 - Math.sin(rad) * 56;
                        return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                      }).join(' ')}
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="2.5"
                    />

                    <text x="42" y="238" fill="#94a3b8" fontSize="10" fontFamily="var(--font-mono)">
                      t=0 (φ0={phaseDeg}°) ｜ 实线:相压uA({uPhase}V) · 虚线:线压uAB({uLineNominal}V, 左移超前30°)
                    </text>
                  </svg>
                </div>

                {/* Live Rotating Star Phasor Vector Diagram */}
                <div className="osc-chassis">
                  <div className="osc-bezel">
                    <span>STAR PHASOR (Y)</span>
                    <span>逆时针 ω 旋转</span>
                  </div>
                  <svg viewBox="0 0 270 245" style={{ width: '100%', height: 'auto', display: 'block' }}>
                    <circle cx={cx} cy={cy} r={rPh} fill="none" stroke="#1e293b" strokeDasharray="3 3" />
                    <circle cx={cx} cy={cy} r={rLn} fill="none" stroke="#1e293b" />
                    <line x1={cx - 95} y1={cy} x2={cx + 95} y2={cy} stroke="#1e293b" />
                    <line x1={cx} y1={cy - 95} x2={cx} y2={cy + 95} stroke="#1e293b" />

                    {/* Parallelogram construction lines UA + (-UB) = UAB */}
                    <line x1={cx} y1={cy} x2={pNegUB.x} y2={pNegUB.y} stroke="#4ade80" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.7" />
                    <line x1={pUA.x} y1={pUA.y} x2={pUAB.x} y2={pUAB.y} stroke="#64748b" strokeWidth="1" strokeDasharray="2 2" />
                    <line x1={pNegUB.x} y1={pNegUB.y} x2={pUAB.x} y2={pUAB.y} stroke="#64748b" strokeWidth="1" strokeDasharray="2 2" />

                    {/* UA, UB, UC */}
                    <line x1={cx} y1={cy} x2={pUA.x} y2={pUA.y} stroke="#eab308" strokeWidth="2.6" />
                    <circle cx={pUA.x} cy={pUA.y} r="3" fill="#eab308" />
                    <text x={pUA.x + 5} y={pUA.y - 4} fill="#fde047" fontSize="10" fontFamily="var(--font-mono)">UA</text>

                    <line x1={cx} y1={cy} x2={pUB.x} y2={pUB.y} stroke="#22c55e" strokeWidth="2.4" />
                    <circle cx={pUB.x} cy={pUB.y} r="3" fill="#22c55e" />
                    <text x={pUB.x + 5} y={pUB.y + 10} fill="#4ade80" fontSize="10" fontFamily="var(--font-mono)">UB</text>

                    <line x1={cx} y1={cy} x2={pUC.x} y2={pUC.y} stroke="#ef4444" strokeWidth="2.4" />
                    <circle cx={pUC.x} cy={pUC.y} r="3" fill="#ef4444" />
                    <text x={pUC.x - 20} y={pUC.y + 10} fill="#f87171" fontSize="10" fontFamily="var(--font-mono)">UC</text>

                    {/* Resultant UAB = UA - UB */}
                    <line x1={cx} y1={cy} x2={pUAB.x} y2={pUAB.y} stroke="#38bdf8" strokeWidth="3" />
                    <circle cx={pUAB.x} cy={pUAB.y} r="3.6" fill="#38bdf8" />
                    <text x={pUAB.x - 16} y={pUAB.y - 7} fill="#38bdf8" fontSize="10.5" fontWeight="bold" fontFamily="var(--font-mono)">
                      UAB(+30°)
                    </text>

                    <text x="135" y="237" textAnchor="middle" fill="#94a3b8" fontSize="9.8" fontFamily="var(--font-mono)">
                      P总 = √3·UL·IL·cosφ (绝非3倍 C43!)
                    </text>
                  </svg>
                </div>
              </div>
            </div>
          );
        })()}

        {/* ====================================================================
           LAB 02: SERIES R-L-C PHASOR & 3-PHASE DELTA CAPACITOR BANK
           ==================================================================== */}
        {activeLab === 'rlc-pfc' && (() => {
          // Scale RLC impedance vectors into SVG (origin 46, 112)
          const ox = 48;
          const oy = 115;
          const scale = dcMode ? 2.5 : Math.min(2.8, 78 / Math.max(resR, xL, xC, 18));
          const rPx = resR * scale;
          const xlPx = dcMode ? 0 : xL * scale;
          const xcPx = dcMode ? 82 : xC * scale;
          const netYPx = oy - (xlPx - xcPx);

          // Scale Chiller Power Triangle into SVG (origin 44, 165)
          const pScale = 0.52;
          const pPx = chillerP * pScale;
          const rawQPx = rawLoadQ * pScale;
          const netQPx = netGridQ * pScale;

          return (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(430px, 1fr))', gap: 20 }}>
              {/* Left Bench: Series R-L-C Impedance Vector */}
              <div className="panel-frame" style={{ padding: '16px 18px', background: 'var(--bg-surface-inset)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 8 }}>
                  <div>
                    <div className="mono-num" style={{ fontSize: 11, color: 'var(--accent-copper)', fontWeight: 700 }}>
                      BENCH 02A · R-L-C SERIES IMPEDANCE (供电 U = 220V)
                    </div>
                    <strong style={{ fontSize: 15 }}>阻容感串联阻抗相量拔河台</strong>
                  </div>
                  <div className="seg-switch">
                    <button type="button" className={`seg-btn ${!dcMode ? 'is-active' : ''}`} style={{ padding: '4px 9px', fontSize: 12 }} onClick={() => setDcMode(false)}>
                      50Hz 交流
                    </button>
                    <button type="button" className={`seg-btn ${dcMode ? 'is-active' : ''}`} style={{ padding: '4px 9px', fontSize: 12 }} onClick={() => setDcMode(true)}>
                      f=0 直流
                    </button>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.05fr', gap: 14, alignItems: 'center' }}>
                  <div>
                    <div className="lab-slider-row">
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.2 }}>
                        <span>耗能电阻 R</span>
                        <span className="mono-num">{resR} Ω</span>
                      </div>
                      <input type="range" min={4} max={45} value={resR} onChange={(e) => setResR(Number(e.target.value))} />
                    </div>
                    <div className="lab-slider-row">
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.2 }}>
                        <span>储能电感 L → XL</span>
                        <span className="mono-num">{indMh}mH → {dcMode ? '0.0' : xL.toFixed(1)}Ω</span>
                      </div>
                      <input type="range" min={10} max={160} value={indMh} onChange={(e) => setIndMh(Number(e.target.value))} />
                    </div>
                    <div className="lab-slider-row" style={{ marginBottom: 8 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.2 }}>
                        <span>储能电容 C → XC</span>
                        <span className="mono-num">{capUf}μF → {dcMode ? '∞' : xC.toFixed(1)}Ω</span>
                      </div>
                      <input type="range" min={35} max={320} value={capUf} onChange={(e) => setCapUf(Number(e.target.value))} />
                    </div>

                    <div className="mono-num" style={{ fontSize: 11.8, padding: '8px 10px', background: 'var(--bg-surface)', border: '1px solid var(--line-subtle)', borderRadius: 4 }}>
                      <div>总阻抗 |Z| = <strong>{dcMode ? '∞ Ω' : `${totalZ.toFixed(1)} Ω`}</strong></div>
                      <div>回路电流 I = <strong>{rlcCurrentA.toFixed(2)} A</strong></div>
                    </div>
                  </div>

                  {/* Impedance Phasor SVG */}
                  <div className="osc-chassis">
                    <div className="osc-bezel">
                      <span>IMPEDANCE TRIANGLE</span>
                      <span>+jXL vs -jXC</span>
                    </div>
                    <svg viewBox="0 0 235 215" style={{ width: '100%', height: 'auto', display: 'block' }}>
                      <line x1="20" y1={oy} x2="218" y2={oy} stroke="#334155" strokeWidth="1" />
                      <line x1={ox} y1="18" x2={ox} y2="200" stroke="#334155" strokeWidth="1" />

                      {/* +jXL upward */}
                      {!dcMode && (
                        <>
                          <line x1={ox} y1={oy} x2={ox} y2={oy - xlPx} stroke="#f59e0b" strokeWidth="2.4" />
                          <text x={ox + 5} y={Math.max(26, oy - xlPx + 4)} fill="#fbbf24" fontSize="9.5" fontFamily="var(--font-mono)">
                            +XL({xL.toFixed(0)}Ω)
                          </text>
                        </>
                      )}

                      {/* -jXC downward */}
                      <line x1={ox} y1={oy} x2={ox} y2={oy + xcPx} stroke="#38bdf8" strokeWidth="2.4" strokeDasharray={dcMode ? '4 2' : undefined} />
                      <text x={ox + 5} y={Math.min(198, oy + xcPx)} fill="#38bdf8" fontSize="9.5" fontFamily="var(--font-mono)">
                        -XC({dcMode ? '∞隔直' : `${xC.toFixed(0)}Ω`})
                      </text>

                      {/* R horizontal & Resultant Z */}
                      <line x1={ox} y1={oy} x2={ox + rPx} y2={oy} stroke="#4ade80" strokeWidth="2.6" />
                      <text x={ox + rPx + 4} y={oy + 12} fill="#4ade80" fontSize="9.5" fontFamily="var(--font-mono)">
                        R({resR}Ω)
                      </text>

                      {!dcMode && (
                        <>
                          <line x1={ox + rPx} y1={oy} x2={ox + rPx} y2={netYPx} stroke="#94a3b8" strokeDasharray="3 2" />
                          <line x1={ox} y1={oy} x2={ox + rPx} y2={netYPx} stroke="#f43f5e" strokeWidth="2.8" />
                          <circle cx={ox + rPx} cy={netYPx} r="3.2" fill="#f43f5e" />
                          <text x={ox + rPx + 5} y={netYPx} fill="#fda4af" fontSize="10" fontWeight="bold" fontFamily="var(--font-mono)">
                            Z({rlcPhiDeg > 0 ? `+${rlcPhiDeg.toFixed(0)}°` : `${rlcPhiDeg.toFixed(0)}°`})
                          </text>
                        </>
                      )}
                    </svg>
                  </div>
                </div>

                <div style={{ marginTop: 10, fontSize: 12.6, fontWeight: 600, color: 'var(--accent-copper)' }}>
                  实时判定：{circuitNature}（纯L/纯C只储能不耗能 C44）
                </div>
              </div>

              {/* Right Bench: 380V Chiller Plant Delta Shunt Capacitor Bank */}
              <div className="panel-frame" style={{ padding: '16px 18px', background: 'var(--bg-surface-inset)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 8, flexWrap: 'wrap' }}>
                  <div>
                    <div className="mono-num" style={{ fontSize: 11, color: 'var(--signal-safe)', fontWeight: 700 }}>
                      BENCH 02B · 380V Δ-CONNECTED PFC BANK (考核线 cosφ ≥ 0.90)
                    </div>
                    <strong style={{ fontSize: 15 }}>冷冻站三角形并联电容补偿与“防过补”仿真</strong>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1.05fr 1fr', gap: 14, alignItems: 'center' }}>
                  <div>
                    <div className="lab-slider-row">
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.2 }}>
                        <span>开机冷机有功负荷 P</span>
                        <span className="mono-num">{chillerP} kW (原始Q={rawLoadQ}kvar)</span>
                      </div>
                      <input type="range" min={80} max={360} step={20} value={chillerP} onChange={(e) => setChillerP(Number(e.target.value))} />
                    </div>

                    <div className="lab-slider-row" style={{ marginBottom: 10 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.2 }}>
                        <span>投入三角形电容柜容量 QC</span>
                        <span className="mono-num">{capBankQ} kvar (Δ接出力3倍 C16)</span>
                      </div>
                      <input type="range" min={0} max={260} step={5} value={capBankQ} onChange={(e) => setCapBankQ(Number(e.target.value))} />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                      <div className="telemetry-well" style={{ padding: '7px 9px', background: 'var(--bg-surface)' }}>
                        <span className="telemetry-label">功率因数 cosφ</span>
                        <span
                          className="mono-num"
                          style={{
                            fontSize: 16.5,
                            fontWeight: 700,
                            color: isOverComp
                              ? 'var(--signal-live)'
                              : cosPhi >= 0.9
                              ? 'var(--signal-safe)'
                              : 'var(--accent-amber)',
                          }}
                        >
                          {cosPhi.toFixed(2)} {isOverComp ? '过补容升!' : cosPhi >= 0.9 ? '≥0.90达标' : '<0.90受罚'}
                        </span>
                      </div>
                      <div className="telemetry-well" style={{ padding: '7px 9px', background: 'var(--bg-surface)' }}>
                        <span className="telemetry-label">380V 干线总电流</span>
                        <span className="mono-num" style={{ fontSize: 16.5, fontWeight: 700 }}>
                          {Math.round(lineCurrentA)} A
                          <span style={{ fontSize: 10.5, color: 'var(--ink-muted)', fontWeight: 500 }}>
                            {' '}(原{Math.round(uncompCurrentA)}A)
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Power Triangle P-Q-S SVG */}
                  <div className="osc-chassis">
                    <div className="osc-bezel">
                      <span>POWER TRIANGLE (P-Q-S)</span>
                      <span>Q净 = {netGridQ} kvar</span>
                    </div>
                    <svg viewBox="0 0 250 215" style={{ width: '100%', height: 'auto', display: 'block' }}>
                      <line x1="28" y1="158" x2="232" y2="158" stroke="#334155" strokeWidth="1" />
                      {/* Original uncompensated S & Q dashed */}
                      <line x1={34 + pPx} y1="158" x2={34 + pPx} y2={158 - rawQPx} stroke="#ef4444" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.65" />
                      <line x1="34" y1="158" x2={34 + pPx} y2={158 - rawQPx} stroke="#ef4444" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.55" />

                      {/* Active P horizontal */}
                      <line x1="34" y1="158" x2={34 + pPx} y2="158" stroke="#f59e0b" strokeWidth="3" />
                      <text x={34 + pPx / 2} y="174" textAnchor="middle" fill="#fbbf24" fontSize="9.8" fontFamily="var(--font-mono)">
                        有功 P={chillerP}kW
                      </text>

                      {/* Net Q & compensated S */}
                      <line x1={34 + pPx} y1="158" x2={34 + pPx} y2={158 - netQPx} stroke="#38bdf8" strokeWidth="2.8" />
                      <line x1="34" y1="158" x2={34 + pPx} y2={158 - netQPx} stroke="#22c55e" strokeWidth="2.8" />
                      <circle cx={34 + pPx} cy={158 - netQPx} r="3.4" fill="#22c55e" />

                      <text x="34" y="26" fill="#94a3b8" fontSize="9.5" fontFamily="var(--font-mono)">
                        视在 S = {Math.round(finalS)} kVA (原 {Math.round(uncompS)} kVA)
                      </text>
                      {isOverComp && (
                        <text x="34" y="202" fill="#f87171" fontSize="9.5" fontWeight="bold" fontFamily="var(--font-mono)">
                          警告：负荷切小未先拉电容→过补抬压(印证B72!)
                        </text>
                      )}
                    </svg>
                  </div>
                </div>

                <div className="mono-num" style={{ marginTop: 10, fontSize: 11.5, color: 'var(--ink-secondary)' }}>
                  防炸柜铁律：禁带电荷合闸(B73) · 再投残压≤10%(B65) · <strong>全所停电先拉电容后拉负荷(B72，可把P拖到80kW观察过补！)</strong>
                </div>
              </div>
            </div>
          );
        })()}

        {/* ====================================================================
           LAB 03: STAR-DELTA 3-CONTACTOR SEQUENCER & 6-STUD BLOCK
           ==================================================================== */}
        {activeLab === 'star-delta' && (
          <div className="lab-bench-grid">
            <div>
              <p style={{ marginTop: 0, fontSize: 13.8, color: 'var(--ink-secondary)' }}>
                对象：<strong>22kW 冷冻水泵鼠笼电机</strong>（国标 ≥4kW 额定三角形接法，额定满载电流 <code className="inline-code">44A</code>；若直接三角形全压启动冲击高达 <code className="inline-code">264A</code>）。
              </p>

              <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    setSdTimer(5);
                    setSdState('STAR');
                  }}
                >
                  按下启动按钮 (先星Y → 后角Δ)
                </button>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => {
                    setSdTimer(0);
                    setSdState('STOP');
                  }}
                >
                  停机分闸
                </button>
              </div>

              <div className="telemetry-well" style={{ gap: 5, fontSize: 12.6, lineHeight: 1.8 }}>
                <div className="mono-num">
                  柜体时序：
                  <strong style={{ color: 'var(--accent-copper)' }}>
                    {sdState === 'STOP'
                      ? '待机分闸 [OFF]'
                      : sdState === 'STAR'
                      ? `第1步：星形(Y)降压启动 (${sdTimer}s)`
                      : sdState === 'TRANSITION'
                      ? 'KT到时：KM3先断→50ms互锁死区→KM2合'
                      : '第2步：三角形(Δ)全压满速运行'}
                  </strong>
                </div>
                <div className="mono-num">主接触器 KM1：<strong>{sdState === 'STOP' ? '断开' : '● 吸合导通'}</strong></div>
                <div className="mono-num">星接触器 KM3：<strong>{sdState === 'STAR' ? '● 吸合 (横连 W2-U2-V2)' : '断开 (互锁防短路)'}</strong></div>
                <div className="mono-num">角接触器 KM2：<strong>{sdState === 'DELTA' ? '● 吸合 (竖连 380V)' : '断开'}</strong></div>
                <div className="mono-num">绕组相电压 UP：<strong>{sdState === 'STAR' ? '220 V (1/√3)' : sdState === 'DELTA' ? '380 V (全压)' : '0 V'}</strong></div>
                <div className="mono-num">
                  电网线电流 IL：
                  <strong>
                    {sdState === 'STAR'
                      ? '88 A (直启264A的 1/3!)'
                      : sdState === 'DELTA'
                      ? '44 A (额定满载)'
                      : '0 A'}
                  </strong>
                </div>
                <div className="mono-num">
                  输出启动转矩：
                  <strong>
                    {sdState === 'STAR'
                      ? '直启转矩的 1/3 (C27/C52 必轻载!)'
                      : sdState === 'DELTA'
                      ? '100% 额定运行转矩'
                      : '0%'}
                  </strong>
                </div>
              </div>
            </div>

            <div className="osc-chassis">
              <div className="osc-bezel">
                <span>IEC 6-POST MOTOR TERMINAL BLOCK & KM1/KM2/KM3</span>
                <span>KM2 ⇄ KM3 电气机械双互锁</span>
              </div>
              <svg viewBox="0 0 580 250" style={{ width: '100%', height: 'auto', display: 'block' }}>
                {/* Internal Stator Windings: U1(150,172)->U2(290,72), V1(290,172)->V2(430,72), W1(430,172)->W2(150,72) */}
                <path d="M 150 158 L 290 86" stroke="#64748b" strokeWidth="2.2" strokeDasharray="5 3" />
                <path d="M 290 158 L 430 86" stroke="#64748b" strokeWidth="2.2" strokeDasharray="5 3" />
                <path d="M 430 158 C 340 132, 230 115, 150 86" fill="none" stroke="#64748b" strokeWidth="1.8" strokeDasharray="4 3" />
                <rect x="188" y="128" width="52" height="16" rx="2" fill="#0b0f14" />
                <text x="214" y="139" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="var(--font-mono)">U相绕组</text>
                <rect x="334" y="128" width="52" height="16" rx="2" fill="#0b0f14" />
                <text x="360" y="139" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="var(--font-mono)">V相绕组</text>
                <rect x="264" y="102" width="52" height="16" rx="2" fill="#0b0f14" />
                <text x="290" y="113" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="var(--font-mono)">W相绕组</text>

                {/* STAR Horizontal Copper Shorting Busbar (physically bolted directly across W2-U2-V2 at y=72!) */}
                {sdState === 'STAR' && (
                  <g>
                    <rect x={136} y={66} width={308} height={12} rx={3} fill="#22c55e" opacity="0.9" />
                    <text x={290} y={32} textAnchor="middle" fill="#4ade80" fontSize={12} fontWeight="bold" fontFamily="var(--font-mono)">
                      KM3 吸合：尾端 W2-U2-V2 横向短接成中性点(Y)，电流与转矩双降为 1/3！
                    </text>
                  </g>
                )}

                {/* DELTA Vertical Copper Links (physically bridging W2-U1, U2-V1, V2-W1!) */}
                {sdState === 'DELTA' && (
                  <g>
                    {[150, 290, 430].map((x) => (
                      <rect key={x} x={x - 6} y={72} width={12} height={100} rx={3} fill="#f59e0b" opacity="0.92" />
                    ))}
                    <text x={290} y={32} textAnchor="middle" fill="#fbbf24" fontSize={12} fontWeight="bold" fontFamily="var(--font-mono)">
                      KM2 吸合：上下桩头竖连成三角形(Δ)，每相绕组吃满 380V 全速运转！
                    </text>
                  </g>
                )}

                {sdState === 'TRANSITION' && (
                  <text x={290} y={32} textAnchor="middle" fill="#38bdf8" fontSize={12} fontWeight="bold" fontFamily="var(--font-mono)">
                    KT 延时到：KM3 已先断开灭弧 → 互锁死区后再吸合 KM2（严防相间短路！）
                  </text>
                )}

                {/* Upper Row Studs: W2, U2, V2 */}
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

                {/* Lower Row Studs: U1, V1, W1 + L1/L2/L3 supply via KM1 */}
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

        {/* ====================================================================
           LAB 04: SELF-LATCHING & LOSS-OF-VOLTAGE PROTECTION LADDER
           ==================================================================== */}
        {activeLab === 'self-latch' && (
          <div className="lab-bench-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button
                type="button"
                className="btn-primary"
                style={{ justifyContent: 'center', padding: '10px 14px' }}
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
                className="btn-outline"
                style={{ justifyContent: 'center', borderColor: 'var(--signal-live)', color: 'var(--signal-live)' }}
                onMouseDown={() => setSb1Pressed(true)}
                onMouseUp={() => setSb1Pressed(false)}
                onMouseLeave={() => setSb1Pressed(false)}
                onClick={() => setKmEnergized(false)}
              >
                按下红色常闭停止按钮 SB1（切断线圈解锁）
              </button>

              <button
                type="button"
                className={!mainsOn ? 'btn-primary' : 'tool-btn'}
                style={{ justifyContent: 'center', padding: '8px 12px' }}
                onClick={() => setMainsOn((v) => !v)}
              >
                {mainsOn
                  ? '模拟全厂突然停电断电 [验证 C28/C46 失压保护]'
                  : '⚡ 电网已停电 (KM已解锁) → 点击恢复来电观察是否自启!'}
              </button>

              <hr style={{ border: 'none', borderTop: '1px solid var(--line-subtle)', width: '100%', margin: '4px 0' }} />

              <button
                type="button"
                className={frTripped ? 'btn-primary' : 'tool-btn'}
                onClick={() => setFrTripped((v) => !v)}
              >
                {frTripped ? '✓ 热继 FR(95-96) 已过载跳开 [点击复位]' : '故障注入1：模拟压缩机过载顶开热继 FR(95-96)'}
              </button>

              <button
                type="button"
                className={hpTripped ? 'btn-primary' : 'tool-btn'}
                onClick={() => setHpTripped((v) => !v)}
              >
                {hpTripped ? '✓ 高压微动 HP 已跳开 [点击恢复]' : '故障注入2：模拟冷凝脏堵超高压顶开 HP 常闭'}
              </button>

              <button
                type="button"
                className={latchWireBroken ? 'btn-primary' : 'tool-btn'}
                onClick={() => setLatchWireBroken((v) => !v)}
              >
                {latchWireBroken ? '✓ 故障中：KM(13-14)氧化断线(按住转松手停)' : '故障注入3：模拟 KM(13-14) 自锁辅助触点断线'}
              </button>
            </div>

            <div className="osc-chassis">
              <div className="osc-bezel">
                <span>220V/230V SECONDARY CONTROL LADDER (含 SB1 停止与 KM 自锁)</span>
                <span style={{ color: kmEnergized ? '#4ade80' : '#f87171' }}>
                  KM线圈：{kmEnergized ? 'ENERGIZED 吸合运转' : 'DE-ENERGIZED 失电停机'}
                </span>
              </div>
              <svg viewBox="0 0 680 235" style={{ width: '100%', height: 'auto', display: 'block' }}>
                {/* L1 Supply */}
                <line x1="20" y1="100" x2="68" y2="100" stroke={potL ? '#22c55e' : '#475569'} strokeWidth="3" />
                <text x="16" y="80" fill={potL ? '#4ade80' : '#ef4444'} fontSize="11" fontWeight="bold" fontFamily="var(--font-mono)">
                  {potL ? 'L(220V活电)' : 'L(0V停电!)'}
                </text>

                {/* FR 95-96 NC */}
                <rect x="68" y="82" width="76" height="36" rx="4" fill="#111827" stroke={frTripped ? '#ef4444' : potL ? '#22c55e' : '#64748b'} strokeWidth="2" />
                <text x="106" y="104" textAnchor="middle" fill="#fff" fontSize="10.5" fontFamily="var(--font-mono)">
                  FR {frTripped ? '断开!' : '95-96'}
                </text>

                {/* HP Switch NC */}
                <line x1="144" y1="100" x2="174" y2="100" stroke={potAfterFr ? '#22c55e' : '#475569'} strokeWidth="3" />
                <rect x="174" y="82" width="70" height="36" rx="4" fill="#111827" stroke={hpTripped ? '#ef4444' : potAfterFr ? '#22c55e' : '#64748b'} strokeWidth="2" />
                <text x="209" y="104" textAnchor="middle" fill="#fff" fontSize="10.5" fontFamily="var(--font-mono)">
                  HP {hpTripped ? '跳开!' : '常闭'}
                </text>

                {/* SB1 Stop Button NC (Newly restored to exact schematic!) */}
                <line x1="244" y1="100" x2="274" y2="100" stroke={potAfterHp ? '#22c55e' : '#475569'} strokeWidth="3" />
                <rect x="274" y="82" width="74" height="36" rx="4" fill="#111827" stroke={sb1Pressed ? '#ef4444' : potAfterHp ? '#f87171' : '#64748b'} strokeWidth="2" />
                <text x="311" y="104" textAnchor="middle" fill="#fecaca" fontSize="10.5" fontFamily="var(--font-mono)">
                  SB1 {sb1Pressed ? '按下断' : '停止NC'}
                </text>

                {/* Parallel Junction Split */}
                <line x1="348" y1="100" x2="380" y2="100" stroke={potBeforeSplit ? '#22c55e' : '#475569'} strokeWidth="3" />
                <line x1="380" y1="56" x2="380" y2="148" stroke={potBeforeSplit ? '#22c55e' : '#475569'} strokeWidth="3" />

                {/* Top Branch: SB2 Start NO */}
                <line x1="380" y1="56" x2="410" y2="56" stroke={potBeforeSplit ? '#22c55e' : '#475569'} strokeWidth="3" />
                <rect x="410" y="38" width="96" height="36" rx="4" fill="#111827" stroke={sb2Pressed ? '#22c55e' : '#94a3b8'} strokeWidth="2" />
                <text x="458" y="60" textAnchor="middle" fill="#fff" fontSize="10.5" fontFamily="var(--font-mono)">
                  SB2 {sb2Pressed ? '闭合导通' : '启动(NO)'}
                </text>
                <line x1="506" y1="56" x2="536" y2="56" stroke={potTopOut ? '#22c55e' : '#475569'} strokeWidth="3" />

                {/* Bottom Branch: KM 13-14 Self-Latch NO */}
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

                {/* Rejoin to KM Coil A1-A2 */}
                <line x1="536" y1="56" x2="536" y2="148" stroke={kmEnergized ? '#22c55e' : '#475569'} strokeWidth="3" />
                <line x1="536" y1="100" x2="562" y2="100" stroke={kmEnergized ? '#22c55e' : '#475569'} strokeWidth="3" />
                <rect x="562" y="76" width="72" height="48" rx="4" fill={kmEnergized ? '#15803d' : '#1e293b'} stroke="#e2e8f0" strokeWidth="2" />
                <text x="598" y="104" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold" fontFamily="var(--font-mono)">
                  KM线圈
                </text>
                <line x1="634" y1="100" x2="664" y2="100" stroke="#38bdf8" strokeWidth="3" />
                <text x="650" y="82" fill="#38bdf8" fontSize="11" fontFamily="var(--font-mono)">N</text>

                <text x="340" y="216" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="var(--font-mono)">
                  失压保护验证：运转中点[停电]→KM释放解锁；再点[恢复来电]→电机绝不自启伤人 (破C28/C46!)
                </text>
              </svg>
            </div>
          </div>
        )}

        {/* ====================================================================
           LAB 05: 500V MEGGER (L-E), DUAL DISCHARGE & ZC-8 20m EARTH PROBE
           ==================================================================== */}
        {activeLab === 'megger-est' && (
          <div className="lab-bench-grid">
            <div>
              <div className="mono-num" style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--ink-muted)', marginBottom: 6 }}>
                01 · 待测压缩机绝缘剧本
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginBottom: 14 }}>
                {[
                  { id: 'grounded', label: '剧本 A：U相漆包线烧穿碰壳 (0 MΩ 跳漏保)' },
                  { id: 'damp', label: '剧本 B：停用受潮绝缘偏低 (0.35 MΩ < 1MΩ)' },
                  { id: 'healthy', label: '剧本 C：完好压缩机 (冷态 > 200 MΩ)' },
                ].map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    className={compScenario === sc.id ? 'btn-primary' : 'tool-btn'}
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

              <div className="mono-num" style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--ink-muted)', marginBottom: 6 }}>
                02 · 安全隔离与摇表接线规程
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <button
                  type="button"
                  className="tool-btn"
                  onClick={() => {
                    const next = !lotoLocked;
                    setLotoLocked(next);
                    if (!next) {
                      setPtpStep(0);
                      setMeggerTesting(false);
                    }
                  }}
                >
                  1. 外机隔离开关: {lotoLocked ? '✓ 已 OFF 并挂锁 LOTO' : '点击断电上锁挂牌'}
                </button>
                <button
                  type="button"
                  className="tool-btn"
                  disabled={!lotoLocked}
                  onClick={() => setPtpStep((s) => (s < 3 ? ((s + 1) as 0 | 1 | 2 | 3) : 3))}
                >
                  2. Prove-Test-Prove: {['未开始', '1/3 已证表好', '2/3 已测0V', '✓ 3/3 复证表好'][ptpStep]}
                </button>
                <button type="button" className="tool-btn" onClick={() => setPcbDisconnected((v) => !v)}>
                  3. 变频板 UVW 线: {pcbDisconnected ? '✓ 已脱开保护主板' : '✗ 危险：仍连在主板上!'}
                </button>
                <button type="button" className="tool-btn" onClick={() => setLeadsReversed((v) => !v)}>
                  4. 摇表接线柱(C14): {leadsReversed ? '✗ 接反(E接端子/L接壳)' : '✓ L接端子 · E接外壳'}
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ justifyContent: 'center', marginTop: 4 }}
                  onClick={() => {
                    setMeggerTesting(true);
                    setPostDischarged(false);
                  }}
                >
                  5. 按下 500V DC 绝缘测试键 [TEST]
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Visual Megger + Compressor Schematic SVG */}
              <div className="osc-chassis">
                <div className="osc-bezel">
                  <span>FLUKE 1507 · 500V DC MEGGER & ZC-8 EARTH PROBE</span>
                  <span>L=Line(端子) · E=Earth(机壳)</span>
                </div>
                <svg viewBox="0 0 580 188" style={{ width: '100%', height: 'auto', display: 'block' }}>
                  {/* Megger Instrument Box */}
                  <rect x="22" y="22" width="175" height="92" rx="5" fill="#111827" stroke="#f59e0b" strokeWidth="2" />
                  <text x="34" y="42" fill="#fbbf24" fontSize="10" fontWeight="bold" fontFamily="var(--font-mono)">500V MEGGER</text>
                  <text
                    x="34"
                    y="72"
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
                  <circle cx="176" cy="48" r="6" fill="#ef4444" />
                  <text x="163" y="52" textAnchor="end" fill="#fca5a5" fontSize="10" fontFamily="var(--font-mono)">L端</text>
                  <circle cx="176" cy="90" r="6" fill="#22c55e" />
                  <text x="163" y="94" textAnchor="end" fill="#86efac" fontSize="10" fontFamily="var(--font-mono)">E端</text>

                  {/* Test Leads to Compressor */}
                  <path
                    d={leadsReversed ? 'M 182 48 C 240 48, 250 96, 315 96' : 'M 182 48 L 315 48'}
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="2.4"
                  />
                  <path
                    d={leadsReversed ? 'M 182 90 C 240 90, 250 48, 315 48' : 'M 182 90 L 315 96'}
                    fill="none"
                    stroke="#22c55e"
                    strokeWidth="2.4"
                  />

                  {/* Scroll Compressor Body */}
                  <rect x="315" y="20" width="130" height="96" rx="10" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
                  <circle cx="325" cy="48" r="5" fill="#fbbf24" />
                  <text x="336" y="52" fill="#fff" fontSize="10.5" fontFamily="var(--font-mono)">绕组端子 U1</text>
                  <circle cx="325" cy="96" r="5" fill="#4ade80" />
                  <text x="336" y="100" fill="#86efac" fontSize="10.5" fontFamily="var(--font-mono)">金属外壳 PE</text>

                  {/* Inverter PCB Disconnect Gap */}
                  <line x1="445" y1="48" x2={pcbDisconnected ? '480' : '505'} y2={pcbDisconnected ? '34' : '48'} stroke="#f59e0b" strokeWidth="2.2" />
                  <rect x="505" y="28" width="60" height="44" rx="3" fill="#0f172a" stroke={pcbDisconnected ? '#475569' : '#ef4444'} strokeWidth="1.6" />
                  <text x="535" y="54" textAnchor="middle" fill="#cbd5e1" fontSize="9.5" fontFamily="var(--font-mono)">IPM主板</text>

                  {/* Bottom Yardstick: ZC-8 Earth Tester 0m - 20m - 40m + Parallel R_earth || R_human */}
                  <line x1="22" y1="152" x2="555" y2="152" stroke="#475569" strokeWidth="2" />
                  <line x1="50" y1="138" x2="50" y2="172" stroke="#4ade80" strokeWidth="3" />
                  <text x="50" y="183" textAnchor="middle" fill="#4ade80" fontSize="9.8" fontFamily="var(--font-mono)">E接地极(0m)</text>

                  {/* Movable P Probe */}
                  {(() => {
                    const px = probeDistM === 5 ? 115 : probeDistM === 20 ? 300 : 510;
                    return (
                      <g>
                        <line x1={px} y1="136" x2={px} y2="170" stroke={probeDistM === 20 ? '#38bdf8' : '#ef4444'} strokeWidth="3" />
                        <text x={px} y="132" textAnchor="middle" fill={probeDistM === 20 ? '#38bdf8' : '#f87171'} fontSize="10" fontWeight="bold" fontFamily="var(--font-mono)">
                          P电位针({probeDistM}m {probeDistM === 20 ? '标准!' : '失真!'})
                        </text>
                      </g>
                    );
                  })()}

                  <line x1="530" y1="138" x2="530" y2="172" stroke="#f59e0b" strokeWidth="3" />
                  <text x="530" y="183" textAnchor="middle" fill="#fbbf24" fontSize="9.8" fontFamily="var(--font-mono)">C电流针(40m)</text>
                </svg>
              </div>

              {/* Diagnostic Readout + C13 Post-Discharge + C12 Probe Selector */}
              <div className="callout-box" style={{ margin: 0 }}>
                <div style={{ fontSize: 13.4, lineHeight: 1.58, marginBottom: 10 }}>
                  {!meggerTesting ? (
                    <span>请确认左侧 LOTO 挂锁、三步验电、拆离变频板与 L/E 极性后，点击 <strong>[TEST]</strong> 摇测绝缘。</span>
                  ) : !lotoLocked || ptpStep < 3 ? (
                    <strong style={{ color: 'var(--signal-live)' }}>
                      [违规拒止] 未完成 LOTO 上锁或漏做 Prove-Test-Prove 第三步复证，严禁带电接入兆欧表！
                    </strong>
                  ) : !pcbDisconnected ? (
                    <strong style={{ color: 'var(--signal-live)' }}>
                      [烧板事故] 未断开压缩机与变频主板连线，500V DC 测试高压已倒灌击穿 IPM 模块！
                    </strong>
                  ) : leadsReversed ? (
                    <strong style={{ color: 'var(--signal-live)' }}>
                      [真题 C14 接线错误] 你把 L 和 E 接反了！必须“L(Line)接绕组端子，E(Earth)接电机外壳”！
                    </strong>
                  ) : (
                    <span>
                      <strong>实测判据：</strong>
                      {compScenario === 'grounded'
                        ? '0.00 MΩ 指针指零 = 定子绕组【碰壳】(真题 A14)！需更换压缩机。'
                        : compScenario === 'damp'
                        ? '0.35 MΩ 低于“每千伏 ≥ 1MΩ”(真题 B66) 红线，绕组受潮严禁送电！'
                        : '> 200 MΩ 对地绝缘极佳！RCD 跳闸请改查外线电缆（摇测电缆/电容前后均须放电 C13！）。'}
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, paddingTop: 10, borderTop: '1px solid var(--line-subtle)' }}>
                  <div style={{ display: 'flex', gap: 5, alignItems: 'center', flexWrap: 'wrap' }}>
                    <span className="mono-num" style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>ZC-8 电位探针 P 距离(C12)：</span>
                    {([5, 20, 40] as const).map((d) => (
                      <button
                        key={d}
                        type="button"
                        className={probeDistM === d ? 'btn-primary' : 'tool-btn'}
                        style={{ padding: '3px 8px', fontSize: 11.5 }}
                        onClick={() => setProbeDistM(d)}
                      >
                        {d}m {d === 20 ? '(标准)' : ''}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    className={postDischarged ? 'tool-btn' : 'btn-outline'}
                    style={{ padding: '4px 10px', fontSize: 11.8 }}
                    onClick={() => setPostDischarged(true)}
                  >
                    {postDischarged ? '✓ 已完成测前/测后双放电 (C13)' : '执行测后残压放电 [真题 C13]'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
