import type React from 'react';
import { BenchLesson } from './BenchLesson';
import { BenchTransfer } from './ExamFigures';
import { useEffect, useState } from 'react';
import { line } from 'd3-shape';
import { useLanguage } from '../language';
import type { LabId } from '../types';
import { LiveNum } from './MotionPrimitives';
import { playAlarm, playContinuityBeep, playDetent, playStamp } from '../utils/tactileAudio';

interface ElectricalLabsProps {
  initialLab?: LabId;
}

const LAB_META: {
  id: 'star-delta' | 'self-latch' | 'megger-est';
  code: string;
  shortTitle: string;
  title: string;
  enTitle: string;
  formulaTag: string;
  enFormulaTag: string;
}[] = [
  {
    id: 'star-delta',
    code: 'LAB-01',
    shortTitle: '星三角',
    title: '星三角启动 · 六端子与互锁',
    enTitle: 'Star–Delta Starting · 6 Terminals & Interlocks',
    formulaTag: '星接电流与转矩均为直启的 1/3 · KM2 ⇄ KM3 严防同时吸合相间短路',
    enFormulaTag: 'Star current & torque = 1/3 of DOL · KM2 ⇄ KM3 must never close together (phase-to-phase dead short)',
  },
  {
    id: 'self-latch',
    code: 'LAB-02',
    shortTitle: '自锁与失压',
    title: '水泵“启保停自锁 + 失压防自启”二次控制排故台',
    enTitle: '3-Wire Start/Stop Latch & Loss-of-Voltage Protection',
    formulaTag: 'KM(13-14) ∥ SB2 · 本题为瞬动启动，保持型远程命令需另行核对',
    enFormulaTag: 'KM(13–14) ∥ SB2 · Momentary start circuit; check maintained BMS start feeds separately',
  },
  {
    id: 'megger-est',
    code: 'LAB-03',
    shortTitle: '绝缘与隔离',
    title: '压缩机 LOTO + Prove-Test-Prove + 500V DC 兆欧表实操台',
    enTitle: 'LOTO + Prove-Test-Prove + 500 V DC Insulation Tester (NZ EST)',
    formulaTag: '500 V 仅适用于本题已核准的绕组；断开电子设备，按厂规核对测试电压与判据',
    enFormulaTag: '500 V DC applies to isolated motor windings only — unplug all VSD/PCB electronics first',
  },
];

export const ElectricalLabs: React.FC<ElectricalLabsProps> = ({
  initialLab = 'star-delta',
}) => {
  const { zh, pick } = useLanguage();
  const activeLab=initialLab==='self-latch'||initialLab==='megger-est'?initialLab:'star-delta';

  // LAB-01: Star-Delta 3-Contactor Sequencer
  const [sdState, setSdState] = useState<'STOP' | 'STAR' | 'TRANSITION' | 'DELTA'>('STOP');
  const [sdTimer, setSdTimer] = useState<number>(0);
  const [slow,setSlow] = useState(false);

  useEffect(() => {
    if (sdState === 'STAR') {
      if (sdTimer > 0) {
        const id = setTimeout(() => setSdTimer((t) => t - 1), 1000);
        return () => clearTimeout(id);
      }
      playDetent();
      setSdState('TRANSITION');
    } else if (sdState === 'TRANSITION') {
      const id = setTimeout(() => {
        playStamp();
        setSdState('DELTA');
      }, slow?1500:50);
      return () => clearTimeout(id);
    }
  }, [sdState, sdTimer, slow]);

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
  const [auxLocked, lockAux] = useState(false);
  const [busWaited, waitBus] = useState(false);
  const [ptpStep, setPtpStep] = useState<0 | 1 | 2 | 3>(0);
  const [pcbDisconnected, setPcbDisconnected] = useState(false);
  const [leadsReversed, setLeadsReversed] = useState(false);
  const [compScenario, setCompScenario] = useState<'healthy' | 'damp' | 'grounded'>('grounded');
  const [meggerTesting, setMeggerTesting] = useState(false);
  const [postDischarged, setPostDischarged] = useState(false);

  const curMeta = LAB_META.find((m) => m.id === activeLab) ?? LAB_META[0];

  const [load, setLoad] = useState(100);
  const running = 44 * load / 100;
  const star = (t: number) => running / Math.sqrt(3) + (88 - running / Math.sqrt(3)) * Math.exp(-t / 1.6);
  const liveAmps = sdState === 'STAR' ? Math.round(star(5 - sdTimer)) : sdState === 'DELTA' ? running : 0;
  const liveVolts = sdState === 'STAR' ? Math.round(400 / Math.sqrt(3)) : sdState === 'DELTA' ? 400 : 0;
  const trace = line<[number, number]>().x(([x]) => x).y(([, amps]) => 70 - 56 * amps / 264);
  const samples: [number, number][] = [[36, 0], [72, 0]];
  if (sdState !== 'STOP') {
    for (let i = 0; i <= 10 * (5 - sdTimer); i++) samples.push([72 + 4.8 * i, star(i / 10)]);
    if (sdState !== 'STAR') samples.push([312, 0], [348, 0]);
    if (sdState === 'DELTA') samples.push([348, running], [548, running]);
  }
  const oscTracePath = trace(samples) ?? '';
  const needsDischarge = meggerTesting && !postDischarged;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="lab-cabinet">
        <div style={{ borderBottom: '1px solid var(--rule)', paddingBottom: 10, marginBottom: 12 }}>
          <h4 style={{ fontSize: 16.5, margin: 0 }}>{zh ? curMeta.title : curMeta.enTitle}</h4>
          <div className="mono" style={{ fontSize: 11.5, color: 'var(--cobalt)', marginTop: 4 }}>
            {zh ? curMeta.formulaTag : curMeta.enFormulaTag}
          </div>
        </div>

        <BenchLesson key={activeLab} steps={{
          'star-delta': [
            { goal: pick('Keep stopped and set 75% steady load.', '先停机，设定 75% 稳态负载。'), hint: pick('Nameplate 44 A → 33 A expected in Delta.', '本例额定 44 A，预期稳态为 33 A。'), ready: sdState === 'STOP' && load === 75, show: () => { setSdState('STOP'); setSdTimer(0); setLoad(75); } },
            { goal: pick('Start at 75% load and wait for Delta changeover.', '在 75% 负载下启动，等待切换完成。'), hint: pick('Watch Star start, arc dead-time, and Delta run (~5 s).', '观察星形起动、断开间隔和三角运行三个阶段，约 5 秒。'), ready: load === 75 && sdState === 'DELTA', show: () => { setLoad(75); setSdTimer(5); setSdState('STAR'); } },
            { goal: pick('Stop and confirm amps drop to zero.', '停机，确认模拟运行电流回零。'), hint: pick('The 1/3 ratio compares starting inrush under matching conditions, not steady amps.', '起动电流的三分之一关系限于同条件比较，不是稳态电流比。'), ready: sdState === 'STOP', show: () => { setSdTimer(0); setSdState('STOP'); } },
          ],
          'self-latch': [
            { goal: pick('Start with all permits healthy; confirm hold after release.', '在全部许可满足时启动，松手后保持吸合。'), hint: pick('Restore power and clear all three faults, then press SB2.', '恢复供电和三项模拟故障，点按 SB2。'), ready: kmEnergized && !sb2Pressed, show: () => { setMainsOn(true); setFrTripped(false); setHpTripped(false); setLatchWireBroken(false); setKmEnergized(true); } },
            { goal: pick('Cut mains supply and verify coil drops out.', '模拟电源中断，确认线圈释放。'), hint: pick('Watch main feed and 13–14 latch lose voltage together.', '观察主电源和自锁支路同时失电。'), ready: !mainsOn && !kmEnergized, show: () => setMainsOn(false) },
            { goal: pick('Restore mains WITHOUT pressing Start again.', '只恢复供电，不重新按启动。'), hint: pick('3-wire latch stays off on power recovery (maintained remote feeds differ).', '三线自锁在本题不会自行恢复，保持型远程命令则可能不同。'), ready: mainsOn && !kmEnergized && !frTripped && !hpTripped && !latchWireBroken, show: () => setMainsOn(true) },
          ],
          'megger-est': [
            { goal: pick('Complete LOTO isolation and all 3 Prove-Test-Prove steps.', '手动完成隔离和三步验电。'), hint: pick('Lock mains + control feed, wait DC discharge, then Prove → Test → Re-Prove.', '先锁定，再依次证表、验电、复证。安全步骤不能自动跳过。'), ready: lotoLocked && ptpStep === 3 },
            { goal: pick('Unplug VSD/PCB electronics and verify test polarity.', '分离电子设备并确认测试边界。'), hint: pick('Verify chassis test point and terminals; 500 V permitted on isolated winding only.', '核对指定机壳测试点及端子。仅本题假设允许 500 V。'), ready: pcbDisconnected && !leadsReversed },
            { goal: pick('Run the 500 V DC IR test and discharge afterwards.', '完成模拟测试及测后放电。'), hint: pick('Insulation testing leaves capacitance charged—discharge before reconnection.', '测试会重新积累电荷。放电复验和复机许可是两件事。'), ready: meggerTesting && postDischarged },
          ],
        }[activeLab]} />
        {/* LAB-01: STAR-DELTA */}
        {activeLab === 'star-delta' && (
          <div className="lab-bench-grid motor-clock">
            <div>
              <p style={{ marginTop: 0, fontSize: 13.5, color: 'var(--ink-2)' }}>
                <strong>{pick('22 kW CHW Pump Motor', '22 kW 冷冻水泵电机')}</strong> · {pick('Rated 44 A; DOL peak 264 A, Star start 88 A.', '额定 44 A，本例直启 264 A，星接起动 88 A。')}
              </p>

              <label className="rig-input">{pick('Steady load % of FLC', '稳态电流占额定比例')}<output>{load}%</output>
                <input type="range" min="50" max="100" step="5" value={load} onChange={e => setLoad(Number(e.target.value))} />
              </label>
              <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={sdState!=='STOP'}
                  onClick={() => {
                    playDetent();
                    setSdTimer(5);
                    setSdState('STAR');
                  }}
                >
                  {pick('Press Start', '按下启动')}
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    playDetent();
                    setSdTimer(0);
                    setSdState('STOP');
                  }}
                >
                  {pick('Stop & open', '停机分闸')}
                </button>
                <button type="button" className={`btn ${slow?'btn-on':''}`} disabled={sdState!=='STOP'} aria-pressed={slow}
                  onClick={()=>setSlow(!slow)}>{pick('Slow dead-time ×30', '慢放死区 ×30')}</button>
              </div>

              <div className="manifold-cluster" style={{ marginBottom: 12 }}>
                <div className="gauge-cell low-side">
                  <div className="gauge-head">
                    <span>{pick('Line current IL', '线电流 IL')}</span>
                    <span className="mono" style={{ color: sdState === 'STOP' ? 'var(--slate-ink-2)' : 'var(--lamp-ok)' }}>
                      {sdState}
                    </span>
                  </div>
                  <div className="gauge-main-num">
                    <LiveNum value={liveAmps} />
                    <span className="gauge-unit">A</span>
                  </div>
                  <div className="gauge-sub-row mono">
                    <span>{pick('DOL ref 264 A', '直启基准 264A')}</span>
                    <span>{sdState === 'STAR' ? pick(`KT timer ${sdTimer}s`, `KT 倒计时 ${sdTimer}s`) : sdState === 'DELTA' ? pick(`Steady ${load}%`, `稳态 ${load}%`) : pick('Off', '未供电流')}</span>
                  </div>
                </div>
                <div className="gauge-cell high-side">
                  <div className="gauge-head">
                    <span>{pick('Winding phase volts UP', '每相绕组电压 UP')}</span>
                    <span className="mono">{sdState === 'STAR' ? '1/√3' : sdState === 'DELTA' ? 'FULL' : 'OFF'}</span>
                  </div>
                  <div className="gauge-main-num">
                    <LiveNum value={liveVolts} />
                    <span className="gauge-unit">V AC</span>
                  </div>
                  <div className="gauge-sub-row mono">
                    <span>{pick('Torque ratio', '同转速转矩比')} {sdState === 'STAR' ? '33%' : sdState === 'DELTA' ? '100%' : '0%'}</span>
                    <span>{pick('KM2 ⇄ KM3 Interlock', 'KM2 ⇄ KM3 互锁')}</span>
                  </div>
                </div>
              </div>

              <div className="rp-panel" style={{ fontSize: 12.6, lineHeight: 1.85 }}>
                <div className="mono">
                  {pick('Sequence: ', '当前时序：')}
                  <strong style={{ color: 'var(--cobalt)' }}>
                    {sdState === 'STOP'
                      ? pick('Standby [OFF]', '待机分闸 [OFF]')
                      : sdState === 'STAR'
                        ? pick(`Step 1: Star (Y) reduced start (${sdTimer}s)`, `第 1 步：星形 (Y) 降压起动 (${sdTimer}s)`)
                        : sdState === 'TRANSITION'
                          ? pick(`KM3 dropped, KM2 waiting · 50 ms dead-time${slow?' (slow 1.5 s)':''}`, `KM3 已断，KM2 未合 · 50 ms 死区${slow?'（慢放 1.5 秒）':''}`)
                          : pick('Step 2: Delta (Δ) full voltage run', '第 2 步：三角形 (Δ) 全压满速运行')}
                  </strong>
                </div>
                <div className="mono">{pick('Main KM1:', '主接触器 KM1：')}<strong>{sdState === 'STOP' ? pick('Open', '断开') : pick('● Pulled in', '● 吸合导通')}</strong></div>
                <div className="mono">{pick('Star KM3:', '星接触器 KM3：')}<strong>{sdState === 'STAR' ? pick('● Closed (shorting W2-U2-V2)', '● 吸合（横短 W2-U2-V2）') : pick('Open (interlocked)', '断开（互锁防短路）')}</strong></div>
                <div className="mono">{pick('Delta KM2:', '角接触器 KM2：')}<strong>{sdState === 'DELTA' ? pick('● Closed (400 V across windings)', '● 吸合（竖连 400 V）') : pick('Open', '断开')}</strong></div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {/* Recessed Slate Motor Terminal Block */}
              <div className="osc-chassis">
                <div className="osc-bezel">
                  <span>6-POST MOTOR TERMINAL BLOCK · KM1 / KM2 / KM3</span>
                  <span style={{ color: 'var(--lcd)' }}>{pick('KM2 ⇄ KM3 Elec + Mech Interlock', 'KM2 ⇄ KM3 电气+机械双互锁')}</span>
                </div>
                <svg viewBox="0 0 580 245" style={{ width: '100%', height: 'auto', display: 'block' }}>
                  <title>{pick('Star-Delta terminal connections', '启动接线')}</title>
                  <path d="M 150 158 L 290 86" stroke="var(--diag-wire-dim)" strokeWidth="2.2" strokeDasharray="5 3" />
                  <path d="M 290 158 L 430 86" stroke="var(--diag-wire-dim)" strokeWidth="2.2" strokeDasharray="5 3" />
                  <path d="M 430 158 C 340 132, 230 115, 150 86" fill="none" stroke="var(--diag-wire-dim)" strokeWidth="1.8" strokeDasharray="4 3" />
                  <rect x="188" y="128" width="52" height="16" rx="2" fill="var(--slate)" />
                  <text x="214" y="139" textAnchor="middle" fill="var(--slate-ink-2)" fontSize="9.5" fontFamily="var(--font-mono)">{pick('U Ph', 'U相绕组')}</text>
                  <rect x="334" y="128" width="52" height="16" rx="2" fill="var(--slate)" />
                  <text x="360" y="139" textAnchor="middle" fill="var(--slate-ink-2)" fontSize="9.5" fontFamily="var(--font-mono)">{pick('V Ph', 'V相绕组')}</text>
                  <rect x="264" y="102" width="52" height="16" rx="2" fill="var(--slate)" />
                  <text x="290" y="113" textAnchor="middle" fill="var(--slate-ink-2)" fontSize="9.5" fontFamily="var(--font-mono)">{pick('W Ph', 'W相绕组')}</text>

                  {sdState === 'STAR' && (
                    <g>
                      <rect x={136} y={66} width={308} height={12} rx={3} fill="var(--lamp-ok)" opacity="0.92" />
                      <text x={290} y={32} textAnchor="middle" fill="var(--lamp-ok)" fontSize={12} fontWeight="bold" fontFamily="var(--font-mono)">
                        {pick('KM3 ON: W2-U2-V2 bridged into Star point (Y) — 1/3 current!', 'KM3 吸合：尾端 W2-U2-V2 横向短接成星形中性点 (Y)，电流降为 1/3！')}
                      </text>
                    </g>
                  )}

                  {sdState === 'DELTA' && (
                    <g>
                      {[150, 290, 430].map((x) => (
                        <rect key={x} x={x - 6} y={72} width={12} height={100} rx={3} fill="var(--lcd)" opacity="0.92" />
                      ))}
                      <text x={290} y={32} textAnchor="middle" fill="var(--lcd)" fontSize={12} fontWeight="bold" fontFamily="var(--font-mono)">
                        {pick('KM2 ON: Windings bridged into Delta (Δ) — full 400 V per phase!', 'KM2 吸合：上下桩头竖连成三角形 (Δ)，每相绕组吃满 400 V 全速运转！')}
                      </text>
                    </g>
                  )}

                  {sdState === 'TRANSITION' && (
                    <text x={290} y={32} textAnchor="middle" fill="var(--gauge-low)" fontSize={12} fontWeight="bold" fontFamily="var(--font-mono)">
                      {pick('Timer done: KM3 drops & clears arc before KM2 closes!', 'KT 延时到：KM3 已先断开灭弧 → 互锁死区后再吸合 KM2（防相间短路！）')}
                    </text>
                  )}

                  {[
                    { label: 'W2', x: 150 },
                    { label: 'U2', x: 290 },
                    { label: 'V2', x: 430 },
                  ].map((st) => (
                    <g key={st.label}>
                      <circle
                        cx={st.x}
                        cy={72}
                        r={15}
                        fill="var(--slate-2)"
                        stroke={sdState === 'STAR' ? 'var(--lamp-ok)' : sdState === 'DELTA' ? 'var(--lcd)' : 'var(--diag-wire)'}
                        strokeWidth={2.4}
                      />
                      <text x={st.x} y={76} textAnchor="middle" fill="var(--slate-ink)" fontSize={11} fontWeight="bold" fontFamily="var(--font-mono)">
                        {st.label}
                      </text>
                    </g>
                  ))}

                  {[
                    { label: 'U1', line: pick('L1', 'L1(黄)'), x: 150, c: 'var(--lamp-warn)' },
                    { label: 'V1', line: pick('L2', 'L2(绿)'), x: 290, c: 'var(--lamp-ok)' },
                    { label: 'W1', line: pick('L3', 'L3(红)'), x: 430, c: 'var(--lamp-alarm)' },
                  ].map((st) => (
                    <g key={st.label}>
                      <line
                        x1={st.x}
                        y1={187}
                        x2={st.x}
                        y2={220}
                        stroke={sdState !== 'STOP' ? st.c : 'var(--diag-wire-dim)'}
                        strokeWidth={3}
                        strokeDasharray={sdState !== 'STOP' ? '6 4' : undefined}
                        className={sdState !== 'STOP' ? 'wire-flow-anim-px' : undefined}
                      />
                      <circle
                        cx={st.x}
                        cy={172}
                        r={15}
                        fill="var(--slate-2)"
                        stroke={sdState !== 'STOP' ? 'var(--lcd)' : 'var(--diag-wire)'}
                        strokeWidth={2.4}
                      />
                      <text x={st.x} y={176} textAnchor="middle" fill="var(--slate-ink)" fontSize={11} fontWeight="bold" fontFamily="var(--font-mono)">
                        {st.label}
                      </text>
                      <text x={st.x} y={236} textAnchor="middle" fill={sdState !== 'STOP' ? st.c : 'var(--slate-ink-2)'} fontSize={11} fontFamily="var(--font-mono)">
                        KM1 · {st.line}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>

              {/* Live Current Waveform Oscilloscope Strip */}
              <div className="osc-chassis">
                <div className="osc-bezel">
                  <span>{pick('Starting current envelope · Dead-time zoomed', '起动包络示意 · 死区横轴已放大')}</span>
                  <span style={{ color: sdState === 'DELTA' ? 'var(--lamp-ok)' : 'var(--lcd)' }}>
                    {pick('Live', '实时')} {liveAmps} A
                  </span>
                </div>
                <svg viewBox="0 0 580 92" style={{ width: '100%', height: 'auto', display: 'block' }} aria-label={pick('Star-Delta starting current trace', '星三角启动电流波形示波器')}>
                  <title>{pick('Current trend', '电流趋势')}</title>
                  {/* Oscilloscope Graticule */}
                  {[22, 46, 70].map((y) => (
                    <line key={y} x1="36" y1={y} x2="554" y2={y} stroke="var(--slate-line)" strokeWidth="1" />
                  ))}
                  {/* DOL 264A dashed reference peak */}
                  <path
                    d={trace([[36, 0], [72, 0], [72, 264], [548, running]]) ?? ''}
                    fill="none"
                    stroke="var(--lamp-alarm)"
                    strokeWidth="1.3"
                    strokeDasharray="4 4"
                    opacity="0.65"
                  />
                  <text x="88" y="18" fill="var(--lamp-alarm)" fontSize="9.5" fontFamily="var(--font-mono)">
                    {pick('DOL peak 264 A (dashed reference)', 'DOL 全压直启峰值 264A (基准虚线)')}
                  </text>
                  {/* Live Y-Δ Trace */}
                  <path
                    d={oscTracePath}
                    fill="none"
                    stroke={sdState === 'DELTA' ? 'var(--lamp-ok)' : 'var(--lcd)'}
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <text x="38" y="84" fill="var(--slate-ink-2)" fontSize="9" fontFamily="var(--font-mono)">
                    t=0s · STOP
                  </text>
                  <text x="165" y="84" fill="var(--lamp-ok)" fontSize="9" fontFamily="var(--font-mono)">
                    {pick('Y Star 88 A (5s)', 'Y 星接 88A (5s)')}
                  </text>
                  <text x="305" y="84" fill="var(--gauge-low)" fontSize="9" fontFamily="var(--font-mono)">
                    {pick('50 ms gap', '50ms 死区')}
                  </text>
                  <text x="435" y="84" fill="var(--lcd)" fontSize="9" fontFamily="var(--font-mono)">
                    {pick(`Δ Steady ${running.toFixed(1)} A`, `Δ 稳态 ${running.toFixed(1)} A`)}
                  </text>
                </svg>
              </div>
            </div>
          </div>
        )}

        {/* LAB-02: SELF-LATCHING & LOSS-OF-VOLTAGE */}
        {activeLab === 'self-latch' && (
          <div className="lab-bench-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button
                type="button"
                className="btn btn-primary"
                onPointerDown={() => {
                  playDetent();
                  setSb2Pressed(true);
                }}
                onPointerUp={() => setSb2Pressed(false)}
                onPointerCancel={() => setSb2Pressed(false)}
                onPointerLeave={() => setSb2Pressed(false)}
                onClick={() => {
                  if (mainsOn && !latchWireBroken && !frTripped && !hpTripped && !sb1Pressed) {
                    setKmEnergized(true);
                  }
                }}
              >
                {pick('Press Start SB2 (holds via KM 13–14 latch)', '点按绿色启动按钮 SB2（松手靠 13-14 自锁保持）')}
              </button>

              <button
                type="button"
                className="btn"
                onPointerDown={() => {
                  playDetent();
                  setSb1Pressed(true);
                }}
                onPointerUp={() => setSb1Pressed(false)}
                onPointerCancel={() => setSb1Pressed(false)}
                onPointerLeave={() => setSb1Pressed(false)}
                onClick={() => setKmEnergized(false)}
              >
                {pick('Press Stop SB1 (unlatches coil)', '按下红色停止按钮 SB1（切断线圈解锁）')}
              </button>

              <button
                type="button"
                className={`btn ${!mainsOn ? 'danger' : ''}`}
                onClick={() => {
                  playAlarm();
                  setMainsOn((v) => !v);
                }}
              >
                {mainsOn
                  ? pick('Simulate sudden power outage (no-volt release)', '模拟全厂突然停电（验证失压防自启）')
                  : pick('Power lost (KM dropped) → Click to restore power!', '已停电 (KM 弹开解锁) → 点击恢复来电看是否自启！')}
              </button>

              <button
                type="button"
                className={`btn ${frTripped ? 'danger' : ''}`}
                onClick={() => {
                  playAlarm();
                  setFrTripped((v) => !v);
                }}
              >
                {frTripped ? pick('✓ Overload FR(95–96) tripped [Click to reset]', '✓ 热继 FR(95-96) 已跳脱 [点击复位]') : pick('Fault 1: Trip overload FR(95–96)', '故障注入 1：过载顶开热继 FR(95-96)')}
              </button>

              <button
                type="button"
                className={`btn ${hpTripped ? 'danger' : ''}`}
                onClick={() => {
                  playAlarm();
                  setHpTripped((v) => !v);
                }}
              >
                {hpTripped ? pick('✓ HP cutout open [Click to clear]', '✓ 高压微动 HP 已跳开 [点击恢复]') : pick('Fault 2: Trip HP switch NC', '故障注入 2：超高压顶开 HP 常闭')}
              </button>

              <button
                type="button"
                className={`btn ${latchWireBroken ? 'danger' : ''}`}
                onClick={() => {
                  playAlarm();
                  setLatchWireBroken((v) => !v);
                }}
              >
                {latchWireBroken ? pick('✓ Fault active: 13–14 open (jog only)', '✓ 故障中：13-14 自锁线断开（按住转松手停）') : pick('Fault 3: Open KM(13–14) latch wire', '故障注入 3：断开 KM(13-14) 自锁线')}
              </button>
            </div>

            <div className="osc-chassis">
              <div className="osc-bezel">
                <span>230 V SECONDARY CONTROL LADDER</span>
                <span style={{ color: kmEnergized ? 'var(--lamp-ok)' : 'var(--lamp-alarm)' }}>
                  ● {pick('KM Coil:', 'KM 线圈：')}{kmEnergized ? pick('Energized', '吸合运转') : pick('De-energized', '失电停机')}
                </span>
              </div>
              <div className="lab-relays ladder-sense">
                {([['L',potL],[pick('Post-FR', 'FR 后'),potAfterFr],[pick('Post-HP', 'HP 后'),potAfterHp],[pick('Post-SB1', 'SB1 后'),potBeforeSplit],['KM',kmEnergized]] as const).map(([key,live])=>
                  <div key={key} data-on={live}>{key}<strong>{live?pick('Live', '有源'):pick('Dead', '未馈电')}</strong></div>)}
              </div>
              <svg viewBox="0 0 680 235" style={{ width: '100%', height: 'auto', display: 'block' }}>
                <title>{pick('Start/Stop Latch Ladder', '启保停回路')}</title>
                <line
                  x1="20"
                  y1="100"
                  x2="68"
                  y2="100"
                  stroke={potL ? 'var(--lamp-ok)' : 'var(--diag-wire-dim)'}
                  strokeWidth="3"
                  strokeDasharray={potL ? '6 4' : undefined}
                  className={potL ? 'wire-flow-anim-px' : undefined}
                />
                <text x="16" y="80" fill={potL ? 'var(--lamp-ok)' : 'var(--lamp-alarm)'} fontSize="11" fontWeight="bold" fontFamily="var(--font-mono)">
                  {potL ? 'L(230 V)' : pick('L(OFF!)', 'L(停电!)')}
                </text>

                <rect x="68" y="82" width="76" height="36" rx="4" fill="var(--slate-2)" stroke={frTripped ? 'var(--lamp-alarm)' : potL ? 'var(--lamp-ok)' : 'var(--diag-wire)'} strokeWidth="2" />
                <text x="106" y="104" textAnchor="middle" fill="var(--slate-ink)" fontSize="10.5" fontFamily="var(--font-mono)">
                  FR {frTripped ? pick('OPEN!', '断开!') : '95-96'}
                </text>

                <line x1="144" y1="100" x2="174" y2="100" stroke={potAfterFr ? 'var(--lamp-ok)' : 'var(--diag-wire-dim)'} strokeWidth="3" />
                <rect x="174" y="82" width="70" height="36" rx="4" fill="var(--slate-2)" stroke={hpTripped ? 'var(--lamp-alarm)' : potAfterFr ? 'var(--lamp-ok)' : 'var(--diag-wire)'} strokeWidth="2" />
                <text x="209" y="104" textAnchor="middle" fill="var(--slate-ink)" fontSize="10.5" fontFamily="var(--font-mono)">
                  HP {hpTripped ? pick('OPEN!', '跳开!') : 'NC'}
                </text>

                <line x1="244" y1="100" x2="274" y2="100" stroke={potAfterHp ? 'var(--lamp-ok)' : 'var(--diag-wire-dim)'} strokeWidth="3" />
                <rect x="274" y="82" width="74" height="36" rx="4" fill="var(--slate-2)" stroke={sb1Pressed ? 'var(--lamp-alarm)' : potAfterHp ? 'var(--lamp-warn)' : 'var(--diag-wire)'} strokeWidth="2" />
                <text x="311" y="104" textAnchor="middle" fill="var(--slate-ink)" fontSize="10.5" fontFamily="var(--font-mono)">
                  SB1 {sb1Pressed ? pick('OPEN', '按下断') : 'NC'}
                </text>

                <line x1="348" y1="100" x2="380" y2="100" stroke={potBeforeSplit ? 'var(--lamp-ok)' : 'var(--diag-wire-dim)'} strokeWidth="3" />
                <line x1="380" y1="56" x2="380" y2="148" stroke={potBeforeSplit ? 'var(--lamp-ok)' : 'var(--diag-wire-dim)'} strokeWidth="3" />

                <line x1="380" y1="56" x2="410" y2="56" stroke={potBeforeSplit ? 'var(--lamp-ok)' : 'var(--diag-wire-dim)'} strokeWidth="3" />
                <rect x="410" y="38" width="96" height="36" rx="4" fill="var(--slate-2)" stroke={sb2Pressed ? 'var(--lamp-ok)' : 'var(--diag-wire)'} strokeWidth="2" />
                <text x="458" y="60" textAnchor="middle" fill="var(--slate-ink)" fontSize="10.5" fontFamily="var(--font-mono)">
                  SB2 {sb2Pressed ? pick('CLOSED', '闭合导通') : 'NO'}
                </text>
                <line
                  x1="506"
                  y1="56"
                  x2="536"
                  y2="56"
                  stroke={potTopOut ? 'var(--lamp-ok)' : 'var(--diag-wire-dim)'}
                  strokeWidth="3"
                  strokeDasharray={potTopOut ? '5 3' : undefined}
                  className={potTopOut ? 'wire-flow-anim-px' : undefined}
                />

                <line
                  x1="380"
                  y1="148"
                  x2="410"
                  y2="148"
                  stroke={latchWireBroken ? 'var(--lamp-alarm)' : potBotIn ? 'var(--lamp-ok)' : 'var(--diag-wire-dim)'}
                  strokeWidth="3"
                  strokeDasharray={latchWireBroken ? '4 3' : undefined}
                />
                <rect
                  x="410"
                  y="130"
                  width="96"
                  height="36"
                  rx="4"
                  fill="var(--slate-2)"
                  stroke={latchWireBroken ? 'var(--lamp-alarm)' : kmEnergized ? 'var(--lamp-ok)' : 'var(--diag-wire)'}
                  strokeWidth="2"
                />
                <text x="458" y="152" textAnchor="middle" fill="var(--slate-ink)" fontSize="10.2" fontFamily="var(--font-mono)">
                  {latchWireBroken ? pick('13–14 OPEN!', '13-14断线!') : kmEnergized ? pick('KM LATCHED', 'KM自锁闭合') : 'KM(13-14)'}
                </text>
                <line
                  x1="506"
                  y1="148"
                  x2="536"
                  y2="148"
                  stroke={potBotOut ? 'var(--lamp-ok)' : 'var(--diag-wire-dim)'}
                  strokeWidth="3"
                  strokeDasharray={potBotOut ? '5 3' : undefined}
                  className={potBotOut ? 'wire-flow-anim-px' : undefined}
                />

                <line x1="536" y1="56" x2="536" y2="148" stroke={kmEnergized ? 'var(--lamp-ok)' : 'var(--diag-wire-dim)'} strokeWidth="3" />
                <line x1="536" y1="100" x2="562" y2="100" stroke={kmEnergized ? 'var(--lamp-ok)' : 'var(--diag-wire-dim)'} strokeWidth="3" />
                <rect x="562" y="76" width="72" height="48" rx="4" fill={kmEnergized ? 'var(--emerald)' : 'var(--slate-2)'} stroke="var(--slate-ink)" strokeWidth="1.8" />
                <text x="598" y="104" textAnchor="middle" fill="var(--slate-ink)" fontSize="11" fontWeight="bold" fontFamily="var(--font-mono)">
                  {pick('KM Coil', 'KM线圈')}
                </text>
                <line x1="634" y1="100" x2="664" y2="100" stroke="var(--gauge-low)" strokeWidth="3" />
                <text x="650" y="82" fill="var(--gauge-low)" fontSize="11" fontFamily="var(--font-mono)">N</text>

                <text x="340" y="216" textAnchor="middle" fill="var(--slate-ink-2)" fontSize="10" fontFamily="var(--font-mono)">
                  {pick('No-volt test: trip power while running → KM drops out; restore power → motor stays safely OFF', '失压保护实测：运转中点[停电] → KM 释放解锁；再点[恢复来电] → 电机绝不自动重启伤人')}
                </text>
              </svg>
            </div>
          </div>
        )}

        {/* LAB-03: 500V MEGGER & LOTO (NZ EST ESSENTIAL) */}
        {activeLab === 'megger-est' && (
          <div className="lab-bench-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              <div className="pill-row">
                {[
                  { id: 'grounded', label: pick('A: Dead short to earth (0 MΩ)', 'A：绕组碰壳 (0 MΩ)') },
                  { id: 'damp', label: pick('B: Damp / weak (0.35 MΩ)', 'B：受潮 (0.35 MΩ)') },
                  { id: 'healthy', label: pick('C: Clean (>200 MΩ)', 'C：高阻 (>200 MΩ)') },
                ].map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    className={`chip ${compScenario === sc.id ? 'is-on' : ''}`}
                    disabled={needsDischarge}
                    onClick={() => {
                      playDetent();
                      setCompScenario(sc.id as 'grounded' | 'damp' | 'healthy');
                      setMeggerTesting(false);
                      setPostDischarged(false);
                      setLotoLocked(false);
                      lockAux(false);
                      waitBus(false);
                      setPtpStep(0);
                      setPcbDisconnected(false);
                      setLeadsReversed(false);
                    }}
                  >
                    {sc.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className={`btn ${lotoLocked ? 'btn-on' : ''}`}
                disabled={needsDischarge || pcbDisconnected}
                onClick={() => {
                  playDetent();
                  const next = !lotoLocked;
                  setLotoLocked(next);
                  if (!next) {
                    lockAux(false);
                    waitBus(false);
                    setPtpStep(0);
                    setMeggerTesting(false);
                  }
                }}
              >
                {pick('1. Outdoor Isolator: ', '1. 室外隔离开关：')}{lotoLocked ? pick('✓ Off & personal padlock LOTO fitted', '✓ 已拉闸并挂个人锁 LOTO') : pick('Switch off & apply LOTO', '点击断电上锁挂牌')}
              </button>
              <button type="button" className="btn" disabled={!lotoLocked || auxLocked}
                onClick={()=>lockAux(true)}>{pick('Separate 230 V Ctrl · ', '异源控制电 230 V · ')}{auxLocked?pick('Locked separately', '已独立上锁'):pick('Lock out separate feed', '隔离上锁挂牌')}</button>
              <button type="button" className="btn" disabled={!auxLocked || busWaited}
                onClick={()=>waitBus(true)}>{pick('DC Bus Discharge · ', '母线残压 · ')}{busWaited?pick('Wait complete (still prove dead)', '等待完成，仍须实测'):pick('Wait OEM discharge time', '按厂家要求等待放电')}</button>
              <button
                type="button"
                className={`btn ${ptpStep === 3 ? 'btn-on' : ''}`}
                disabled={!lotoLocked || !auxLocked || !busWaited || ptpStep === 3}
                onClick={() => {
                  playDetent();
                  setPtpStep((s) => (s < 3 ? ((s + 1) as 0 | 1 | 2 | 3) : 3));
                }}
              >
                {pick('2. Prove–Test–Prove: ', '2. 三步验电：')}{(zh ? ['在适配证明单元证表', '已证表 · 测动力、控制各导体间与对地、母线极间及对地', '各组 0 V · 回证明单元复证', '3/3 复证正常'] : ['Prove tester on live proving unit', 'Proved · Test L–L, L–N, L–E, N–E & DC bus', '0 V confirmed · Re-prove on unit', '3/3 Tester re-proved OK'])[ptpStep]}
              </button>
              <button
                type="button"
                className={`btn ${pcbDisconnected ? 'btn-on' : 'danger'}`}
                disabled={ptpStep !== 3 || needsDischarge}
                onClick={() => {
                  playDetent();
                  setPcbDisconnected((v) => !v);
                  setMeggerTesting(false);
                  setPostDischarged(false);
                }}
              >
                {pick('3. VSD U/V/W leads: ', '3. 变频板 UVW 线：')}{pcbDisconnected ? pick('✓ Unplugged — IPM isolated', '✓ 已脱开保护 IPM 主板') : pick('✗ DANGER: Still tied to VSD!', '✗ 危险：仍连在主板上!')}
              </button>
              <button
                type="button"
                className={`btn ${!leadsReversed ? 'btn-on' : 'danger'}`}
                disabled={!pcbDisconnected || needsDischarge}
                onClick={() => {
                  playDetent();
                  setLeadsReversed((v) => !v);
                  setMeggerTesting(false);
                  setPostDischarged(false);
                }}
              >
                {pick('4. Tester polarity: ', '4. 摇表接线极性：')}{leadsReversed ? pick('✗ Swapped (E on pin / L on frame)', '✗ 接反 (E接端子/L接壳)') : pick('✓ Line to winding · Earth to frame', '✓ L 接绕组端子 · E 接金属壳')}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!lotoLocked || !auxLocked || !busWaited || ptpStep !== 3 || !pcbDisconnected || leadsReversed || needsDischarge}
                onClick={() => {
                  const err = !lotoLocked || ptpStep < 3 || !pcbDisconnected || leadsReversed || compScenario !== 'healthy';
                  if (err) playAlarm();
                  else playContinuityBeep();
                  setMeggerTesting(true);
                  setPostDischarged(false);
                }}
              >
                {pick('5. Press 500 V DC Insulation [TEST]', '5. 按下 500V DC 绝缘测试键 [TEST]')}
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="osc-chassis">
                <div className="osc-bezel">
                  <span>500V DC INSULATION TESTER (MEGGER)</span>
                  <span>{pick('L = Winding pin · E = Chassis earth', 'L = 绕组端子 · E = 金属外壳')}</span>
                </div>
                <div className="lab-relays ladder-sense">
                  {([[pick('LOTO', '隔离'),lotoLocked],[pick('Proved', '验电'),ptpStep===3],[pick('Isolated', '分离'),pcbDisconnected],[pick('Tested', '测试'),meggerTesting],[pick('Disch', '放电'),postDischarged]] as const).map(([label,ok])=>
                    <div key={label} data-on={ok}>{label}<strong>{ok?pick('Done', '完成'):pick('Pending', '待办')}</strong></div>)}
                </div>
                <svg viewBox="0 0 580 144" style={{ width: '100%', height: 'auto', display: 'block' }}>
                  <title>{pick('500 V DC Insulation Tester', '绝缘表')}</title>
                  <rect x="22" y="20" width="184" height="98" rx="5" fill="var(--slate-2)" stroke="var(--lcd)" strokeWidth="2" />
                  <text x="34" y="42" fill="var(--lcd)" fontSize="10.5" fontWeight="bold" fontFamily="var(--font-mono)">500V DC MEGGER</text>
                  <text
                    x="34"
                    y="76"
                    fill={
                      !meggerTesting
                        ? 'var(--slate-ink-2)'
                        : !lotoLocked || ptpStep < 3 || !pcbDisconnected || leadsReversed
                          ? 'var(--lamp-alarm)'
                          : compScenario === 'healthy'
                            ? 'var(--lamp-ok)'
                            : 'var(--lamp-alarm)'
                    }
                    fontSize="15.5"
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
                            ? 'ERR: L/E SWAP'
                            : compScenario === 'grounded'
                              ? pick('0.00 MΩ [EARTH]', '0.00 MΩ [碰壳]')
                              : compScenario === 'damp'
                                ? pick('0.35 MΩ [DAMP]', '0.35 MΩ [受潮]')
                                : pick('>200 MΩ [PASS]', '>200 MΩ [高阻]')}
                  </text>
                  <circle cx="184" cy="48" r="6" fill="var(--lamp-alarm)" />
                  <circle cx="184" cy="92" r="6" fill="var(--lamp-ok)" />

                  <path
                    d={leadsReversed ? 'M 190 48 C 240 48, 250 96, 315 96' : 'M 190 48 L 315 48'}
                    fill="none"
                    stroke="var(--lamp-alarm)"
                    strokeWidth="2.4"
                    strokeDasharray={meggerTesting ? '6 4' : undefined}
                    className={meggerTesting ? 'wire-flow-anim-px' : undefined}
                  />
                  <path
                    d={leadsReversed ? 'M 190 92 C 240 92, 250 48, 315 48' : 'M 190 92 L 315 96'}
                    fill="none"
                    stroke="var(--lamp-ok)"
                    strokeWidth="2.4"
                  />

                  <rect x="315" y="18" width="132" height="98" rx="8" fill="var(--slate-2)" stroke="var(--diag-wire)" strokeWidth="1.8" />
                  <circle cx="325" cy="48" r="5" fill="var(--lcd)" />
                  <text x="336" y="52" fill="var(--slate-ink)" fontSize="10.5" fontFamily="var(--font-mono)">{pick('Winding U1', '绕组端子 U1')}</text>
                  <circle cx="325" cy="96" r="5" fill="var(--lamp-ok)" />
                  <text x="336" y="100" fill="var(--lamp-ok)" fontSize="10.5" fontFamily="var(--font-mono)">{pick('Chassis Earth', '机壳测试点')}</text>

                  <line x1="447" y1="48" x2={pcbDisconnected ? '480' : '505'} y2={pcbDisconnected ? '34' : '48'} stroke="var(--lcd)" strokeWidth="2.2" />
                  <rect x="505" y="28" width="60" height="44" rx="3" fill="var(--slate)" stroke={pcbDisconnected ? 'var(--diag-wire-dim)' : 'var(--lamp-alarm)'} strokeWidth="1.8" />
                  <text x="535" y="54" textAnchor="middle" fill="var(--slate-ink-2)" fontSize="9.5" fontFamily="var(--font-mono)">{pick('IPM PCB', 'IPM主板')}</text>
                </svg>
              </div>

              <div className={`verdict-box ${!meggerTesting ? 'is-warn' : !lotoLocked || ptpStep < 3 || !pcbDisconnected || leadsReversed || compScenario !== 'healthy' ? 'is-alarm' : 'is-ok'}`}>
                <div style={{ fontSize: 13.2, lineHeight: 1.55, marginBottom: 8 }}>
                  {!meggerTesting ? (
                    <span>{pick('Complete LOTO → Prove–Test–Prove → Unplug VSD → Confirm L/E polarity, then press [TEST].', '按顺序完成 LOTO 挂锁 → 三步验电 → 脱开变频主板 → 确认 L/E 极性，再按 [TEST] 摇测绝缘。')}</span>
                  ) : !lotoLocked || ptpStep < 3 ? (
                    <strong style={{ color: 'var(--vermilion)' }}>
                      {pick('SAFETY BLOCK: Never Megger before completing LOTO and the final Re-Prove check!', '违规拒止：未完成 LOTO 上锁或 Prove-Test-Prove 第三步复证，严禁带电接入 500V 兆欧表！')}
                    </strong>
                  ) : !pcbDisconnected ? (
                    <strong style={{ color: 'var(--vermilion)' }}>
                      {pick('BOARD BLOWN: 500 V DC back-fed straight into connected VSD IPM electronics!', '烧板事故：未拔压缩机线，500V DC 测试高压已倒灌击穿变频主板 IPM 模块！')}
                    </strong>
                  ) : leadsReversed ? (
                    <strong style={{ color: 'var(--vermilion)' }}>
                      {pick('POLARITY MISMATCH: Put L on the winding and E on verified chassis earth (never use refrigerant pipe as PE).', '本题接线不符：L 对应绕组，E 对应指定机壳测试点。不得默认冷媒管等同 PE。')}
                    </strong>
                  ) : (
                    <span>
                      <strong>{pick('Result: ', '实测结论：')}</strong>
                      {compScenario === 'grounded'
                        ? pick('0.00 MΩ — Keep isolated and trace winding/cable fault to earth.', '0.00 MΩ：保持隔离，核对表线、分离边界及对壳故障，不能凭这一笔直接判废。')
                        : compScenario === 'damp'
                          ? pick('0.35 MΩ sits below the 1.0 MΩ NZ statutory floor — keep isolated and inspect for moisture/acid.', '0.35 MΩ 低于本题 1 MΩ 判据。保持隔离，排查受潮、污染及绝缘损伤。')
                          : pick('>200 MΩ — Strong cold IR reading; still rule out hot intermittent faults or other circuits.', '> 200 MΩ：本次对壳读数较高，不能排除热态间歇故障或其他支路漏电。')}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  className={`btn btn-sm ${postDischarged ? 'btn-on' : ''}`}
                  disabled={!needsDischarge}
                  onClick={() => {
                    playStamp();
                    setPostDischarged(true);
                  }}
                >
                  {postDischarged ? pick('✓ Post-test discharge complete', '✓ 已执行测后残压放电') : pick('Discharge winding & cable to earth', '测完执行绕组/电缆对地放电')}
                </button>
              </div>
            </div>
          </div>
        )}
        <BenchTransfer rig={activeLab==='star-delta'?'motor':'contact'} refs={activeLab==='star-delta'?['MOTOR','NZ']:['NZ','CN']}/>
      </div>
    </div>
  );
};
