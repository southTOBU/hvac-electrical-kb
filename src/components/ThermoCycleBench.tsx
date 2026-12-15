import { BenchLesson } from './BenchLesson';
import { BenchTransfer } from './ExamFigures';
import type React from 'react';
import { useEffect, useMemo, useState } from 'react';
import { Gauge } from 'lucide-react';
import { THERMO_PRESETS_EN } from '../data/enUiPacks';
import { useLanguage } from '../language';
import { Timeline } from './LabInstruments';
import { CycleDisplay } from './CycleDisplay';
import {
  getVacuumDecaySeries,
  REFRIGERANTS,
  type RefrigerantId,
  solveThermoCycle,
  THERMO_FAULT_PRESETS,
  type ThermoFaultId,
  type VacuumDecayCase,
} from '../engines/thermoEngine';
import { playAlarm, playDetent } from '../utils/tactileAudio';

interface ThermoCycleBenchProps {
  snapshot?: string;
  compact?: boolean;
  onOpenKp?: (kpId: string) => void;
}

const FLUID_IDS: RefrigerantId[] = ['R22', 'R134a', 'R410A', 'R404A', 'R32', 'R744'];

const VACUUM_CASES: {
  id: VacuumDecayCase;
  label: string;
  enLabel: string;
  shortLabel: string;
  enShortLabel: string;
  verdict: string;
  enVerdict: string;
  action: string;
  enAction: string;
  color: string;
  lamp: string;
}[] = [
  {
    id: 'tight',
    label: '示例：低回升',
    enLabel: 'Example: Low rise',
    shortLabel: '低回升',
    enShortLabel: 'Low rise',
    verdict: '15 分钟回升约 115 microns，仅说明本次读数较稳定，不能证明无漏或完全干燥。',
    enVerdict: '15-min rise of ~115 microns shows a stable isolated hold—still does not waive independent leak testing or dryness checks.',
    action: '核对原厂终值、保压时间、仪表位置及独立检漏记录。仅凭这条曲线不能批准充注。',
    enAction: 'Check OEM target microns, hold period, far-port placement, and OFN pressure logs before breaking vacuum.',
    color: 'var(--emerald)',
    lamp: '低回升',
  },
  {
    id: 'moisture',
    label: '示例：先升后平',
    enLabel: 'Example: Plateaus',
    shortLabel: '先升后平',
    enShortLabel: 'Plateaus',
    verdict: '前段陡升后趋平，与有限放气源相符。残留水分、软管和油中逸气都可能造成这种走势。',
    enVerdict: 'Steep initial climb that flattens matches finite outgassing—residual moisture, hoses, or oil vapour release.',
    action: '暂停充注，复核仪表和连接件，按原厂脱水程序处理后在相近温度下复测。',
    enAction: 'Hold charging. Check gauge hoses/O-rings, pull deeper vacuum or break with OFN, and re-test at matching ambient.',
    color: 'var(--amber)',
    lamp: '趋于平缓',
  },
  {
    id: 'leak',
    label: '示例：持续攀升',
    enLabel: 'Example: Linear leak',
    shortLabel: '持续攀升',
    enShortLabel: 'Linear leak',
    verdict: '持续上升符合稳定气体流入的简化模型。测量组件漏气也会产生类似读数。',
    enVerdict: 'Continuous straight-line climb matches steady air ingress—or a leaking valve-core tool / manifold rig.',
    action: '不得放行。先核对测试组件，再由授权人员依据最弱部件限值与原厂程序独立检漏。',
    enAction: 'Hold work. Isolate and check vacuum hoses/rig first, then pressure-test safely with OFN against lowest PS limits.',
    color: 'var(--vermilion)',
    lamp: '持续攀升',
  },
];

export const ThermoCycleBench: React.FC<ThermoCycleBenchProps> = ({ compact = false, onOpenKp, snapshot='' }) => {
  const { zh, pick } = useLanguage();
  const parts = snapshot.split(',');
  const valid = FLUID_IDS.includes(parts[0] as RefrigerantId) && parts.length===8 &&
    [[18,45],[50,140],[0,100],[30,120],[0,100],[0,100],[1,4]].every(([min,max],i)=>
      /^\d+$/.test(parts[i+1]) && +parts[i+1]>=min && +parts[i+1]<=max);
  const subTab = snapshot==='vacuum'?'vacuum':'cycle';
  const [fluid, setFluid] = useState<RefrigerantId>(valid?parts[0] as RefrigerantId:'R410A');
  const [ambientTempC, setAmbientTempC] = useState(valid?+parts[1]:32);
  const [chargePct, setChargePct] = useState(valid?+parts[2]:100);
  const [condFoulingPct, setCondFoulingPct] = useState(valid?+parts[3]:8);
  const [evapFlowPct, setEvapFlowPct] = useState(valid?+parts[4]:100);
  const [restrictionPct, setRestrictionPct] = useState(valid?+parts[5]:0);
  const [airContamPct, setAirContamPct] = useState(valid?+parts[6]:0);
  const [vacCase, setVacCase] = useState<VacuumDecayCase>('tight');
  const [vacScrubMin, setVacScrubMin] = useState<number>(15);
  const [vacBlind, setVacBlind] = useState(false);
  const [vacAnswer, setVacAnswer] = useState<VacuumDecayCase | null>(null);
  const [samples, setSamples] = useState<number[]>([]);
  const hiding = vacBlind && !vacAnswer;
  const [focusPt, setFocusPt] = useState<1 | 2 | 3 | 4>(valid?Number(parts[7]) as 1|2|3|4:1);
  const [running, play]=useState(false);
  useEffect(()=>{
    if (compact || !location.hash.startsWith('#/thermo-lab/gauges')) return;
    const values = [fluid,ambientTempC,chargePct,condFoulingPct,evapFlowPct,restrictionPct,airContamPct,focusPt];
    history.replaceState(null,'',`#/thermo-lab/gauges/${subTab==='vacuum'?'vacuum':values.join(',')}`);
  },[compact,subTab,fluid,ambientTempC,chargePct,condFoulingPct,evapFlowPct,restrictionPct,airContamPct,focusPt]);

  const applyPreset = (id: ThermoFaultId) => {
    const p = THERMO_FAULT_PRESETS.find((x) => x.id === id) ?? THERMO_FAULT_PRESETS[0];
    if (id === 'normal') playDetent();
    else playAlarm();
    setChargePct(p.chargePct);
    setCondFoulingPct(p.condFoulingPct);
    setEvapFlowPct(p.evapFlowPct);
    setRestrictionPct(p.restrictionPct);
    setAirContamPct(p.airContamPct);
  };

  const sim = useMemo(
    () =>
      solveThermoCycle({
        fluid,
        ambientTempC,
        chargePct,
        condFoulingPct,
        evapFlowPct,
        restrictionPct,
        airContamPct,
      }),
    [fluid, ambientTempC, chargePct, condFoulingPct, evapFlowPct, restrictionPct, airContamPct]
  );

  const presetMeta = THERMO_FAULT_PRESETS.find(p => p.chargePct === chargePct && p.condFoulingPct === condFoulingPct &&
    p.evapFlowPct === evapFlowPct && p.restrictionPct === restrictionPct && p.airContamPct === airContamPct);
  const activePreset = presetMeta?.id;
  const fluidSpec = REFRIGERANTS[fluid];
  const vacSeries = useMemo(() => getVacuumDecaySeries(vacCase), [vacCase]);
  const vacMeta = VACUUM_CASES.find((v) => v.id === vacCase) ?? VACUUM_CASES[0];

  const scrubbedMicrons=vacSeries[vacScrubMin].microns;
  const vacDeltaMicrons=scrubbedMicrons-vacSeries[0].microns;

  return (
    <div className={`bench-shell precision-lab ${compact ? 'is-compact' : ''}`}>
      {subTab==='cycle'?<div className="bench-body">
          <div className="pill-row lab-models lab-fluids">
            {FLUID_IDS.map(fid=><button key={fid} type="button" className={`chip ${fluid===fid?'is-on':''}`} aria-pressed={fluid===fid}
              onClick={()=>{playDetent();setFluid(fid);}}>{fid}</button>)}
          </div>
          <BenchLesson steps={[
            { goal: pick('R410A at 32 °C — return to healthy baseline.', 'R410A、32 ℃，恢复正常预设。'), hint: pick('Compare suction dew point against pipe temp and log SH.', '对比吸气露点与管温，记录过热度。'), ready: fluid === 'R410A' && ambientTempC === 32 && activePreset === 'normal', show: () => { setFluid('R410A'); setAmbientTempC(32); applyPreset('normal'); setFocusPt(1); } },
            { goal: pick('Keep conditions and inject undercharge.', '保持条件，注入缺冷媒。'), hint: pick('Compare SH and SC together with the suction gauge.', '比较过热度和过冷度，不能只看低压。'), ready: fluid === 'R410A' && ambientTempC === 32 && activePreset === 'undercharge', show: () => { setFluid('R410A'); setAmbientTempC(32); applyPreset('undercharge'); setFocusPt(3); } },
            { goal: pick('Switch to drier restriction and spot what splits it from undercharge.', '改为过滤器堵塞，找出与缺冷媒不同的证据。'), hint: pick('Both raise SH, yet restriction shows elevated upstream SC plus drier ΔT.', '两者都可能过热度高。本例堵塞时上游过冷度较高、过滤器温差增大。'), ready: fluid === 'R410A' && ambientTempC === 32 && activePreset === 'restriction', show: () => { setFluid('R410A'); setAmbientTempC(32); applyPreset('restriction'); setFocusPt(3); } },
            { goal: pick('Reset healthy preset and switch to R744 CO₂ at 32 °C.', '恢复正常预设，在 32 ℃ 切换 R744。'), hint: pick('Transcritical gas coolers have no subcooling. Watch outlet temperature, pressure target and approach.', '跨临界气冷器没有常规过冷度。改看出口温度、压力目标和端差。'), ready: activePreset === 'normal' && ambientTempC === 32 && sim.isTranscritical, show: () => { setFluid('R744'); setAmbientTempC(32); applyPreset('normal'); setFocusPt(3); } },
          ]} />

          <CycleDisplay fluid={fluid} ambient={ambientTempC} active={activePreset} apply={applyPreset} sim={sim}
            reset={()=>{setAmbientTempC(32);applyPreset('normal');setFocusPt(1);}} focus={focusPt} select={setFocusPt}
            contamination={airContamPct} controls={[
              [pick('Ambient temp', '环境温度'),ambientTempC,18,45,setAmbientTempC],[pick('Refrigerant charge', '冷媒充注量'),chargePct,50,140,setChargePct],
              [pick('Condenser fouling', '冷凝器污堵'),condFoulingPct,0,100,setCondFoulingPct],[pick('Evaporator flow', '蒸发侧流量'),evapFlowPct,30,120,setEvapFlowPct],
              [pick('Liquid restriction', '供液阻塞'),restrictionPct,0,100,setRestrictionPct],[pick('Non-condensables', '不凝气影响'),airContamPct,0,100,setAirContamPct],
            ]}/>
          {presetMeta && !sim.isTranscritical && <p className="lab-advice">{zh ? presetMeta.firstAction : THERMO_PRESETS_EN[presetMeta.id]?.firstAction ?? presetMeta.firstAction}</p>}
          {fluid==='R32' && <p className="lab-state lab-trip">{pick('R32 · A2L mildly flammable. Stop if leak risk exists, eliminate ignition sources, check ventilation, and use A2L-rated recovery gear.', 'R32 · A2L 微燃。泄漏风险未排除时停工，控制点火源，核对通风、检漏和适用防爆要求；不得用普通工艺设备替代适配设备。')}</p>}
          {fluid==='R744' && <p className="lab-state lab-trip">{pick('CO₂ · High pressure & asphyxiation hazard. Evacuate on leak alarm—never enter unventilated spaces without authorised clearance.', 'CO₂ · 高压与窒息风险。泄漏报警即撤离，禁止无防护进入；通风、浓度与应急边界由授权人员核实。')}</p>}
          <details className="lab-method"><summary>{fluid} · {fluidSpec.safetyClass} · {pick('Properties & model bounds', '物性与模型边界')}</summary>
            <p>{pick(`Critical ${fluidSpec.criticalTempC} °C / ${fluidSpec.criticalPressureBarA} barA. Gauge differs from absolute by standard atm. Pipe clamps read °C; ΔT uses K.`, `临界 ${fluidSpec.criticalTempC} °C / ${fluidSpec.criticalPressureBarA} barA。表压与绝压相差标准大气压。温夹读数单位 °C，温差单位 K。`)}</p>
            <p>{pick('CoolProp 8.1 table interpolation. Shaded dome = two-phase region up to table ceiling. 72% isentropic eff assumed (excludes auxiliaries). Fouling/air sliders show trend severity only, not exact mass fractions.', 'CoolProp 8.1 表内插值。阴影表示两相区，边界只画到表格上限。等熵效率假设 72%，COP 不含辅机。污堵与不凝气百分比表示影响强度，不是取样浓度。故障响应为经验趋势，不用于充注或选型。')}</p>
          </details>
          {onOpenKp && <button type="button" className="inline-ref" onClick={()=>onOpenKp(presetMeta?.linkedKp??'ref.sh-sc-matrix')}>{pick('Read diagnostic guide ↗', '精读诊断依据 ↗')}</button>}
          <BenchTransfer rig="refrigerant" refs={fluid==='R744'?['CO2','PT']:['PT','REF','COLD']}/>
        </div>:<div className="bench-body">
          {!vacBlind && <BenchLesson steps={[
            { goal: pick('Low-rise curve: read the isolation starting microns.', '低回升曲线，读取隔离起点。'), hint: pick('At 0 min it starts at 280 microns absolute—never gauge pressure.', '0 分钟时是 280 microns，记录绝压而不是表压。'), ready: vacCase === 'tight' && vacScrubMin === 0, show: () => { setVacCase('tight'); setVacScrubMin(0); } },
            { goal: pick('Compare total rise at 15 minutes.', '对比 15 分钟时的累计回升。'), hint: pick('Low rise does not prove zero leaks on its own; 500 µm is a reference threshold.', '低回升不代表绝对无漏。500 microns 只作参考。'), ready: vacCase === 'tight' && vacScrubMin === 15, show: () => setVacScrubMin(15) },
            { goal: pick('Switch to linear climb and compare endpoint.', '切换持续攀升曲线，对比终点。'), hint: pick('Rises 196 microns/min here—clear hose/tool leaks before OFN testing.', '本例每分钟增加 196 microns。先排除测试组件的影响，再独立检漏。'), ready: vacCase === 'leak' && vacScrubMin === 15, show: () => { setVacCase('leak'); setVacScrubMin(15); } },
          ]} />}
          <div className="lesson-actions">
            <button type="button" className="btn btn-sm" onClick={() => {
              play(false);
              setVacCase(VACUUM_CASES[Math.floor(Math.random() * VACUUM_CASES.length)].id);
              setVacScrubMin(0);
              setSamples([]);
              setVacAnswer(null);
              setVacBlind(true);
            }}>{vacBlind ? pick('Draw next blind curve', '重新抽取曲线') : pick('Blind vacuum decay test', '真空曲线盲测')}</button>
            {vacBlind && <button type="button" className="btn btn-sm" onClick={() => setVacBlind(false)}>{pick('Free explore', '自由探索')}</button>}
          </div>
          {vacBlind && <section aria-label={pick('Curve identification', '曲线辨识')}>
            <p>{pick('Scrub the timeline and log at least two timestamps. Identify trend only—decay alone cannot certify leak-free.', '移动时间轴，至少记录两个不同时间的读数。只判断趋势，不凭曲线判漏。')}</p>
            <button type="button" className="btn" disabled={!hiding || samples.includes(vacScrubMin)}
              onClick={() => setSamples([...samples, vacScrubMin])}>{pick('Log reading now', '记录此刻')}</button>
            <p className="rig-log">{samples.map(t => `${t} min: ${vacSeries[t].microns} microns`).join(' / ')}</p>
            <div className="pill-row">{VACUUM_CASES.map(vc => <button key={vc.id} type="button" className="btn"
              disabled={!hiding || samples.length < 2} onClick={() => setVacAnswer(vc.id)}>{zh ? vc.shortLabel : vc.enShortLabel}</button>)}</div>
            {vacAnswer && <output>{pick(`Diagnosis ${vacAnswer === vacCase ? 'correct' : 'incorrect'} · Actual: ${vacMeta.enShortLabel}.`, `辨识${vacAnswer === vacCase ? '正确' : '有误'} · 实际为${vacMeta.shortLabel}。`)}</output>}
          </section>}
          {!vacBlind && (
          <div className="pill-row">
            {VACUUM_CASES.map((vc) => (
              <button
                key={vc.id}
                type="button"
                className={`chip ${vacCase === vc.id ? 'is-on' : ''}`}
                onClick={() => {
                  if (vc.id === 'tight') playDetent();
                  else playAlarm();
                  play(false);
                  setVacCase(vc.id);
                }}
              >
                {zh ? vc.label : vc.enLabel}
              </button>
            ))}
          </div>)}

          <div className="lab-grid">
            <Timeline title={pick('Vacuum decay', '真空回升')} unit="microns" values={vacSeries.map(s=>s.microns)} ceiling={hiding?3500:Math.max(600,Math.ceil(vacSeries[15].microns/500)*500)} marks={[500]}
              cursor={vacScrubMin} seek={setVacScrubMin} period={650} playing={running} play={play} timeUnit="min" label={pick('Vacuum decay timeline', '真空保压时间轴')} blind={hiding}/>
            <aside className="lab-controls">
              <h3>{pick(`Isolated · ${vacScrubMin} min`, `隔离后 · ${vacScrubMin} min`)}</h3>
              <div className="lab-meter"><span>{pick('Absolute · microns Hg', '绝对压力 · microns Hg')}</span><output>{scrubbedMicrons}</output></div>
              <div className="lab-relays"><div>{pick('Total rise', '累计回升')}<strong>+{vacDeltaMicrons}</strong></div>
                <div>{pick('Last 1 min', '最近一分钟')}<strong>{vacScrubMin?`+${scrubbedMicrons-vacSeries[vacScrubMin-1].microns}`:'—'}</strong></div></div>
              <p>{pick('Watch both the rise per minute AND whether the rate flattens out. 500 µm is a guide, not the sole acceptance proof.', '先看每分钟升了多少，再看增量有没有变小。500 microns 是比较线，不是验收线。回放每格代表一分钟。')}</p>
            </aside>
          </div>
          {!hiding && <div className={`verdict-box ${vacCase === 'tight' ? 'is-ok' : vacCase === 'moisture' ? 'is-warn' : 'is-alarm'}`}>
            <div className="verdict-title">
              <Gauge size={15} />
              <span>{zh ? vacMeta.verdict : vacMeta.enVerdict}</span>
            </div>
            <p className="verdict-sub">
              <strong>{pick('Field rule:', '现场铁律：')}</strong>
              {zh ? vacMeta.action : vacMeta.enAction}
            </p>
            {onOpenKp && (
              <button
                type="button"
                className="inline-ref"
                style={{ marginTop: 6 }}
                onClick={() => onOpenKp('craft.deep-vacuum')}
              >
                {pick('Open craft guide: craft.deep-vacuum', '打开工艺精读：craft.deep-vacuum')}
              </button>
            )}
          </div>}
          {!vacBlind && <BenchTransfer rig="refrigerant" refs={['VAC','GB']}/>}
        </div>}
    </div>
  );
};
