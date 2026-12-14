import { PipeProbes } from './PipeProbes';
import { SplitChallenge } from './SplitChallenge';
import { BenchLesson } from './BenchLesson';
import { BenchTransfer } from './ExamFigures';
import type React from 'react';
import { useMemo, useState } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  Cpu,
  Search,
  Shuffle,
  Zap,
} from 'lucide-react';
import { OEM_ALARMS, type OemAlarmSpec } from '../data/oemAlarms';
import { useLanguage } from '../language';
import { LiveNum } from './MotionPrimitives';
import { playAlarm, playContinuityBeep, playDetent, playStamp } from '../utils/tactileAudio';

interface MasterTriageBenchProps {
  alarm?: string;
  section?: 'half-split' | 'senses' | 'alarms';
  onOpenKp?: (kpId: string) => void;
}

const SAFETY_CHAIN = [
  { id: 'sw0', code: 'SB1', label: '机房急停按钮 (NC)', enLabel: 'Plant E-Stop (NC)' },
  { id: 'sw1', code: 'PR', label: '相序缺相保护器', enLabel: 'Phase Failure Relay' },
  { id: 'sw2', code: 'FS-CHW', label: '冷冻水靶式水流开关', enLabel: 'CHW Paddle Flow Switch' },
  { id: 'sw3', code: 'FS-CW', label: '冷却水压差水流开关', enLabel: 'CW dP Flow Switch' },
  { id: 'sw4', code: 'HP', label: '机械高压开关 (NC)', enLabel: 'Mechanical HP Cutout (NC)' },
  { id: 'sw5', code: 'LP', label: '机械低压开关 (NC)', enLabel: 'Mechanical LP Cutout (NC)' },
  { id: 'sw6', code: 'FT', label: '蒸发器防冻开关 (≤3℃)', enLabel: 'Evap Freeze Stat (≤3 °C)' },
  { id: 'sw7', code: 'FR', label: '压缩机热继电器 95-96', enLabel: 'Thermal Overload 95-96' },
];

const FIVE_SENSE_PIPES = [
  {
    id: 'discharge',
    name: '排气管（压机出口 → 冷凝器）',
    enName: 'Discharge Line (Compressor → Condenser)',
    normal: '示例稳定排气管温 65–95°C。核对原厂排温测点和限值，不可触摸。',
    enNormal: 'Example steady discharge pipe 65–95 °C. Verify OEM probe limits—never touch hot discharge copper.',
    abnormal: '偏离同负荷基准时，先复核探头位置、压比、吸气过热度和散热条件。单次排温不能确定故障种类。',
    enAbnormal: 'When off baseline, check probe fit, compression ratio, suction SH, and heat rejection—one temp alone cannot pin down the fault.',
    kp: 'mind.five-senses-30s',
  },
  {
    id: 'drier',
    name: '干燥过滤器（两端配对探头）',
    enName: 'Liquid Filter Drier (Matched Probes)',
    normal: '稳态时进出口温差应接近基线。小于测量不确定度的差值不能用来判堵。',
    enNormal: 'Inlet vs outlet ΔT should match baseline—deltas inside probe error prove nothing.',
    abnormal: '出口明显降温时先交换探头，再核对压差、上游过冷度和负荷；单个温差不能决定换件。',
    enAbnormal: 'If outlet drops cooler, swap probes first, then cross-check ΔP, upstream SC, and load before cutting it out.',
    kp: 'ref.sh-sc-matrix',
  },
  {
    id: 'suction',
    name: '吸气回气管（蒸发器出口 → 压机）',
    enName: 'Suction Line (Evaporator → Compressor)',
    normal: '用同点管温减去对应露点温度。结露受空气湿度影响，不能直接推算过热度。',
    enNormal: 'Subtract matching dew point from pipe temp. Sweat line moves with ambient humidity—never read frost/sweat as superheat.',
    abnormal: '低温系统即使有过热度也可能结霜。对照管温、压力和负荷；若过热度持续偏低，应按程序防范回液并排查供液与风量。',
    enAbnormal: 'Low-temp suction frosts even with positive SH. Check pipe temp + SST + airflow; if SH drops too low, check EEV/airflow before floodback occurs.',
    kp: 'mind.three-realms-cut',
  },
  {
    id: 'crankcase',
    name: '压缩机油底壳（待机温升）',
    enName: 'Compressor Crankcase (Off-Cycle Heater)',
    normal: '对比停机时间、加热指令和环境温度，排除压缩机余热。',
    enNormal: 'Compare off-cycle duration, heater command, and ambient temp to rule out residual run heat.',
    abnormal: '未见预期温升：核对控制策略、加热功率和厂家预热条件，未满足启动要求不得启动。',
    enAbnormal: 'Cold sump before start: check heater relay/amps and OEM preheat hours before allowing start.',
    kp: 'comp.crankcase-heater',
  },
];

export const MasterTriageBench: React.FC<MasterTriageBenchProps> = ({ section:tab='half-split', onOpenKp, alarm }) => {
  const { zh, pick } = useLanguage();
  // Half-Split 8-Switch Series Interlock Simulator
  const [faultIdx, setFaultIdx] = useState<number>(3);
  const [probed, setProbed] = useState<Record<number, number>>({});
  const [guessIdx, setGuessIdx] = useState<number | null>(null);
  const [last,setLast] = useState<number | null>(null);

  const probeCount = Object.keys(probed).length;
  const resetHalfSplit = () => {
    playDetent();
    setFaultIdx((prev) => {
      let next = Math.floor(Math.random() * SAFETY_CHAIN.length);
      if (next === prev) next = (prev + 1) % SAFETY_CHAIN.length;
      return next;
    });
    setProbed({});
    setLast(null);
    setGuessIdx(null);
  };

  const probeTerminal = (tpIndex: number) => {
    setLast(tpIndex);
    const voltage = tpIndex <= faultIdx ? 230.0 : 0.0;
    if (voltage > 100) playContinuityBeep();
    else playDetent();
    setProbed((prev) => ({ ...prev, [tpIndex]: voltage }));
  };

  const isSolved = guessIdx !== null;
  const isCorrect = guessIdx === faultIdx;
  const candidates = SAFETY_CHAIN.filter((_, i) =>
    Object.entries(probed).every(([tp, volts]) => (Number(tp) <= i) === (volts > 0)));
  const confirmed = probed[faultIdx] > 0 && probed[faultIdx + 1] === 0;
  const splitPoints = new Set([4, faultIdx < 4 ? 2 : 6, faultIdx - faultIdx % 2 + 1, faultIdx, faultIdx + 1]);

  // Five-senses active pipe
  const [activePipeId, setActivePipeId] = useState<string>('drier');
  const activePipe = FIVE_SENSE_PIPES.find((p) => p.id === activePipeId) ?? FIVE_SENSE_PIPES[0];

  // OEM Alarm Decoder state
  const [alarmQuery, setAlarmQuery] = useState<string>(alarm??'');
  const [alarmBrand, setAlarmBrand] = useState<string>('ALL');

  const filteredAlarms = useMemo(() => {
    const q = alarmQuery.trim().toLowerCase();
    return OEM_ALARMS.filter((a: OemAlarmSpec) => {
      if (alarmBrand !== 'ALL' && a.brand !== alarmBrand) return false;
      if (!q) return true;
      return (
        a.code.toLowerCase().includes(q) ||
        a.nameZh.toLowerCase().includes(q) ||
        a.nameEn.toLowerCase().includes(q) ||
        a.firstCheck30s.toLowerCase().includes(q) ||
        (a.enFirstCheck30s ?? '').toLowerCase().includes(q)
      );
    });
  }, [alarmQuery, alarmBrand]);

  return (
    <div className="bench-shell precision-lab">
      {tab==='half-split' && <div className="bench-body">
          <div className="split-toolbar">
            <div>
              <div className="split-instr">
                <strong>{pick('Contactor KM will not pull in.', '接触器 KM 不吸合。')}</strong> {pick('Single open break simulated with black lead fixed on N. Probe TP terminals for evidence, then pick the open switch.', '仿真只设一个断点，黑表笔固定在 N。先选 TP 端子取证，再选开关提交。')}
              </div>
            </div>
            <div className="split-stats">
              <span className="mono stat-chip">
                {pick('Probes:', '已下笔')} <LiveNum value={probeCount} /> {pick('(optimal ≤ 4)', '次（最优 ≤ 4 次）')}
              </span>
              <button type="button" className="btn btn-sm" onClick={resetHalfSplit}>
                <Shuffle size={13} /> {pick('New random break', '换一道随机断路')}
              </button>
            </div>
          </div>

          {!isSolved && <BenchLesson key={faultIdx} steps={[...splitPoints].map(tp => ({
            goal: pick(`Probe TP-${tp} and watch remaining candidates.`, `读取 TP-${tp}，观察候选数。`),
            hint: pick('Single break with reliable N ref: if 230 V, move downstream; if 0 V, search upstream, then bracket both sides of the open break.', '本题单断点且参考端可靠。若有电压，向下游缩小范围；若为零，向上游回查，最后核对断口两侧。'),
            ready: probed[tp] !== undefined, show: () => probeTerminal(tp),
          }))} />}
          <p className="desk-meta">{pick(`Single-break model · ${candidates.length} candidates left. Bracket both sides for 40 pts; pick switch for 60 pts. Always verify mains and neutral reference on site.`, `单断点假设 · 剩余 ${candidates.length} 个候选。测量断口两侧可得 40 分，定位正确得 60 分。现场还要验证电源与参考点。`)}</p>
          <div className="lab-meter chain-meter">
            <span>{last===null?pick('Select a test point', '等待选择测点'):`TP-${last} → N`}</span>
            <output>{last===null?'—':probed[last].toFixed(1)} <small>V AC</small></output>
            <div>{SAFETY_CHAIN.map(sw=><span key={sw.id} data-candidate={candidates.includes(sw)}>{sw.code}</span>)}</div>
          </div>
          <div className="chain-track">
            {Array.from({length:9},(_,i)=>{
              const value=probed[i];
              const sw=SAFETY_CHAIN[i];
              return <div className="chain-link" key={sw?.id??'coil'}>
                <button type="button" aria-label={pick(`Probe TP-${i} to N`, `测量 TP-${i} 对 N`)} aria-pressed={last===i}
                  className={`tp-node ${value===undefined?'':value?'is-hot':'is-dead'}`} disabled={isSolved} onClick={()=>probeTerminal(i)}>
                  <span>TP-{i}</span><strong>{value===undefined?(i===4?pick('Mid', '中点'):pick('Test', '测量')):`${value} V`}</strong>
                </button>
                {sw?<button type="button" disabled={isSolved || probeCount<2} data-excluded={!candidates.includes(sw)}
                  className={`sw-block ${guessIdx===i?'is-picked':''} ${isSolved&&i===faultIdx?'is-fault-reveal':''}`}
                  onClick={()=>{if(i===faultIdx)playStamp();else playAlarm();setGuessIdx(i);}}>
                  <span className="sw-code">{sw.code}</span><span className="sw-lbl">{zh ? sw.label : sw.enLabel}</span>
                  <span className="mono">→ TP-{i+1}</span>
                </button>:<div className="km-coil-box mono"><Zap size={15}/> {pick('KM Coil → N', 'KM 线圈 → N')}</div>}
              </div>;
            })}
          </div>

          {isSolved ? (
            <div className={`verdict-box ${isCorrect ? 'is-ok' : 'is-alarm'}`}>
              <div className="verdict-title">
                {isCorrect ? <CheckCircle2 size={15} /> : <AlertOctagon size={15} />}
                <span>
                  {isCorrect
                    ? pick(`Spot on: ${SAFETY_CHAIN[faultIdx].code} (${SAFETY_CHAIN[faultIdx].enLabel}) in ${probeCount} probes. `, `定位正确：${SAFETY_CHAIN[faultIdx].code} ${SAFETY_CHAIN[faultIdx].label}，测了 ${probeCount} 个点。`)
                    : pick(`You picked ${SAFETY_CHAIN[guessIdx].code}; actual open break is ${SAFETY_CHAIN[faultIdx].code} (${SAFETY_CHAIN[faultIdx].enLabel}). `, `你选了 ${SAFETY_CHAIN[guessIdx].code}，实际断口在 ${SAFETY_CHAIN[faultIdx].code} ${SAFETY_CHAIN[faultIdx].label}。`)}
                  {pick(`Score ${(isCorrect ? 60 : 0) + (confirmed ? 40 : 0)} / 100 · ${confirmed ? 'Bracketed' : 'Missing bracket proof'}: TP-${faultIdx} = 230 V, TP-${faultIdx + 1} = 0 V.`, `得分 ${(isCorrect ? 60 : 0) + (confirmed ? 40 : 0)} / 100 · ${confirmed ? '已验证' : '缺少断口两侧证据'}：TP-${faultIdx} 有 230 V，TP-${faultIdx + 1} 为 0 V。`)}
                </span>
              </div>
              <p className="verdict-sub">
                <strong>{pick('Never bridge protections.', '不能旁路保护。')}</strong> {pick('An open flow or freeze switch is often doing its job—prove real flow, temperature, and strainer ΔP before resetting.', '水流或防冻保护断开可能是正常保护动作。先核实实际流量、温度和滤网压差，查明原因后按程序复验。')}
              </p>
            </div>
          ) : (
            <div className="hint-strip">
              <span>{pick('Highlighted = remaining candidates. Grey terminals mean 0 V to N here—not isolated. Log at least 2 probes before submitting.', '高亮为剩余候选。灰色端子仅表示本次测得对 N 为零，不能证明已隔离。至少测两个点才能提交。')}</span>
              {onOpenKp && (
                <button type="button" className="inline-ref" onClick={() => onOpenKp('mind.half-split-search')}>
                  {pick('Read half-split guide', '精读二分法心法')}
                </button>
              )}
            </div>
          )}
          <SplitChallenge contacts={SAFETY_CHAIN.map(sw=>sw.code)}/>
          <BenchTransfer rig="contact" refs={['DC','NZ']}/>
        </div>}
      {tab==='senses' && <div className="bench-body">
          <PipeProbes active={activePipeId} select={setActivePipeId}/>
          <div className="sense-detail-box">
            <h4 style={{ margin: '0 0 10px', fontSize: 15 }}>{zh ? activePipe.name : activePipe.enName}</h4>
            <div className="sense-pair">
              <div className="sense-ok">
                <strong>{pick('Matched baseline', '同工况基准')}</strong>
                <p>{zh ? activePipe.normal : activePipe.enNormal}</p>
              </div>
              <div className="sense-bad">
                <strong>{pick('How to verify when off', '异常后怎么反证')}</strong>
                <p>{zh ? activePipe.abnormal : activePipe.enAbnormal}</p>
              </div>
            </div>
            {onOpenKp && (
              <button
                type="button"
                className="inline-ref"
                style={{ marginTop: 10 }}
                onClick={() => onOpenKp(activePipe.kp)}
              >
                {pick(`Read 5-Sense survey: ${activePipe.kp}`, `打开完整五感前哨心法：${activePipe.kp}`)}
              </button>
            )}
          </div>
        </div>}
      {tab==='alarms' && <div className="bench-body">
          <div className="alarm-filter-bar">
            <div className="alarm-search-wrap">
              <Search size={14} />
              <input
                aria-label={pick('Search alarm code or keyword', '查询报警码或关键词')}
                value={alarmQuery}
                onChange={(e) => setAlarmQuery(e.target.value)}
                placeholder={pick('Code or keyword (e.g. 10001 / 10067 / U4 / E3 / oil)', '搜故障码或关键词（如 10001 / 10067 / U4 / E3 / 油压）')}
                className="alarm-search-input"
              />
            </div>
            <div className="pill-row" style={{ margin: 0 }}>
              {['ALL', 'Carrier TouchPilot (30XA/XW)', 'Daikin VRV', 'McQuay / Chiller', 'Coldroom Controller'].map(
                (b) => (
                  <button
                    key={b}
                    type="button"
                    className={`chip ${alarmBrand === b ? 'is-on' : ''}`}
                    onClick={() => {
                      playDetent();
                      setAlarmBrand(b);
                    }}
                  >
                    {b === 'ALL' ? pick('All brands', '全部品牌') : b.split(' ')[0]}
                  </button>
                )
              )}
            </div>
          </div>

          <p className="desk-meta">{filteredAlarms.length?pick(`${filteredAlarms.length} alarms matched · Verify exact model, controller, and manual rev. Reset type is index info only.`, `${filteredAlarms.length} 项匹配 · 先核对设备系列、控制器和手册版本。复位方式只作索引，不是复机许可。`):pick('No matches — verify brand, code, or try symptom keywords.', '无匹配，请检查品牌和代码，或改用故障现象搜索。')}</p>
          <div className="alarm-list">
            {filteredAlarms.map((al) => (
              <div key={`${al.brand}-${al.code}`} className="alarm-row">
                <div className="alarm-row-top">
                  <span className={`mono alarm-code sev-${al.severity}`}>{al.code}</span>
                  <strong>{zh ? al.nameZh : al.nameEn}</strong>
                  <span className="mono alarm-brand-tag">{al.brand}</span>
                  <span className="mono alarm-reset-tag">{pick(`Reset: ${al.resetPolicy}`, `复位: ${al.resetPolicy}`)}</span>
                </div>
                {zh && <div className="mono alarm-en">{al.nameEn}</div>}
                <p className="alarm-check">
                  <Cpu size={13} /> <strong>{pick('First 30s check:', '前 30 秒首查：')}</strong>
                  {zh ? al.firstCheck30s : al.enFirstCheck30s ?? al.firstCheck30s}
                </p>
                <p className="alarm-trap">
                  <AlertOctagon size={13} /> <strong>{pick('Red line:', '毁机红线：')}</strong>
                  {zh ? al.trapWarning : al.enTrapWarning ?? al.trapWarning}
                </p>
                {onOpenKp && (
                  <button type="button" className="inline-ref" onClick={() => onOpenKp(al.linkedKp)}>
                    {pick(`Open diagnostic guide (${al.linkedKp})`, `查看系统排故原理 (${al.linkedKp})`)}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>}
    </div>
  );
};
