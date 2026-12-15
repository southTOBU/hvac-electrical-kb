import { useState } from 'react';
import { compareTrial, cycleBalance, trials, type Trend } from '../engines/heatBalance';
import type { ThermoSimOutput } from '../engines/thermoEngine';
import { useLanguage } from '../language';
import { Adjust, Drawing } from './LabInstruments';
import { SchematicTarget } from './SchematicTarget';
import '../styles/heat-balance.css';

type Point = 1|2|3|4;
const nodes = [
  {id:1,x:388,y:206},{id:2,x:388,y:54},
  {id:3,x:92,y:54},{id:4,x:92,y:206},
] as const;

function Prediction() {
  const { pick }=useLanguage();
  const [step,advance]=useState(0);
  const [answer,choose]=useState<Trend|null>(null);
  const [score,record]=useState(0);
  const trial=trials[step];
  const {fluid,before,after,result}=compareTrial(trial);
  const questions={
    ambient:pick('Healthy system. Ambient rises from 22 to 32 °C. What happens to COP?',
      '正常预设下，环境温度从 22 升到 32 °C。循环 COP 怎么变？'),
    restriction:pick('At 32 °C, compare the undercharge preset with a blocked drier. How does drier ΔT change?',
      '环境维持 32 °C，从缺冷媒预设切换到过滤器堵塞。过滤器两端温差怎么变？'),
    transcritical:pick('Healthy system. Ambient rises from 22 to 32 °C. How does high-side subcooling change?',
      '正常预设下，环境温度从 22 升到 32 °C。高侧过冷度怎么变？'),
  };
  const why={
    ambient:pick('The compressor works against a higher discharge pressure. Each kJ of work buys less cooling.',
      '排气压力升高，每投入 1 kJ 压缩功，能从低温侧带走的热量减少。'),
    restriction:pick('Both can raise superheat. Check the local temperature drop with paired probes and confirm the pressure drop before blaming the drier.',
      '两种工况都可能有高过热。先用配对探头复测局部温降，再核对压降，避免只凭温差换件。'),
    transcritical:pick('The second case crosses the critical pressure. Read gas cooler outlet temperature, approach and high-side pressure instead.',
      '第二个工况进入跨临界区，高侧没有冷凝泡点。改看气冷器出口温度、端差及高侧压力。'),
  };
  const names={lower:pick('Lower','降低'),higher:pick('Higher','升高'),unavailable:pick('Not applicable','不适用')};
  const value=(v:number|null)=>v===null?names.unavailable:trial==='ambient'?v.toFixed(2):`${v.toFixed(1)} K`;
  const final=step+1===trials.length;
  return <aside className="heat-test">
    <h3>{pick('Predict the change','先预测再验证')} <span>{step+1} / {trials.length}</span></h3>
    <p>{pick('Independent model trial','独立模拟题')} · <b>{fluid}</b></p>
    <p>{questions[trial]}</p>
    <div className="heat-options">
      {(['higher','lower','unavailable'] as const).map(id=><button type="button" key={id}
        aria-pressed={answer===id} disabled={!!answer}
        onClick={()=>{choose(id);if(id===result) record(score+1);}}>{names[id]}</button>)}
    </div>
    <div aria-live="polite" aria-atomic="true">
      {answer && <>
        <div className="heat-outcome" data-success={answer===result}>
          <strong>{answer===result?pick('Correct','判断正确'):pick('Recheck','重新核对')} · {names[result]}</strong>
          <span>{value(before)} → {value(after)}</span>
        </div>
        <p>{why[trial]}</p>
        {final && <p>{pick('Correct this round','本轮答对')} {score} / {trials.length}</p>}
      </>}
    </div>
    {answer && <button type="button" className="btn btn-primary" onClick={()=>{
      advance(final?0:step+1); choose(null); if(final)record(0);
    }}>{final?pick('Try again','重新练习'):pick('Next prediction','下一题')}</button>}
  </aside>;
}

export function HeatBalance({sim,focus,select}:{sim:ThermoSimOutput;focus:Point;select:(id:Point)=>void}) {
  const { pick }=useLanguage();
  const [flow,setFlow]=useState(100);
  const result=cycleBalance(sim,flow);
  if (!result) return null;
  const {cooling,work,rejected,pressureRatio}=result;
  const hot='var(--lamp-alarm)',cold='var(--gauge-low)';
  const highSide=sim.isTranscritical?pick('Gas cooler','气冷器'):pick('Condenser','冷凝器');
  const stages=[pick('Suction','吸气'),pick('Discharge','排气'),highSide+pick(' outlet','出口'),pick('After valve','节流后')];
  const states=Object.values(sim.phPoints);
  const [h,p]=states[focus-1];
  const workFraction=work/rejected;
  return <section className="lab-grid heat-section">
    <div>
      <Drawing title={pick('Heat balance','热量平衡')} status={pick('Model · kW','模型 · kW')}>
        <svg viewBox="0 0 480 258" className="heat-loop" aria-label={pick('Cycle state points match the P–h diagram','制冷循环状态点与压焓图联动')}>
          <title>{pick('Select a point to locate it on the P–h diagram. Arrows follow refrigerant flow.','选择状态点可同步定位压焓图。箭头表示冷媒流向。')}</title>
          <g fill="none" strokeWidth="4" strokeLinejoin="round">
            <path stroke={hot} d="M412 108V65Q412 54 401 54H307 M173 54H79Q68 54 68 65V114"/>
            <path stroke={cold} d="M68 146V195Q68 206 79 206H173 M307 206H401Q412 206 412 195V152"/>
            <path className="lab-flow" stroke="var(--slate)" strokeWidth="1.6" strokeDasharray="6 26" d="M412 108V65Q412 54 401 54H307 M173 54H79Q68 54 68 65V114 M68 146V195Q68 206 79 206H173 M307 206H401Q412 206 412 195V152"/>
          </g>
          <path fill={hot} d="M348 47l-12 7 12 7zM75 86l-7 12-7-12z"/>
          <path fill={cold} d="M132 199l12 7-12 7zM405 176l7-12 7 12z"/>
          <g stroke="var(--slate-ink)" fill="var(--slate-2)" strokeWidth="2">
            <path d="M49 114H87L49 146H87Z"/>
            <circle cx="412" cy="130" r="23"/>
            <path d="M402 109L393 143 M422 109L431 143" fill="none"/>
          </g>
          {[54,206].map(y=><g key={y} transform={`translate(240 ${y})`}>
            <rect x="-67" y="-15" width="134" height="30" rx="4" stroke="var(--diag-wire)" fill="var(--slate-2)"/>
            <path d="M-67 0h12l6-9 12 18 12-18 12 18 12-18 12 18 12-18 12 18 12-18 6 9h14" fill="none" stroke={y===54?hot:cold} strokeWidth="2.5"/>
          </g>)}
          <g textAnchor="middle" fontSize="17" fill="var(--slate-ink)">
            <text x="240" y="26">{highSide} · <tspan className="heat-num" fill={hot}>{rejected.toFixed(2)} kW</tspan></text>
            <text x="240" y="244">{pick('Evaporator','蒸发器')} · <tspan className="heat-num" fill={cold}>{cooling.toFixed(2)} kW</tspan></text>
            <text x="80" y="179" textAnchor="start">{pick('Valve','节流阀')}</text>
            <text x="400" y="92" textAnchor="end">{pick('Compressor','压缩机')}</text>
            <text x="240" y="107">{pick('Cooling','吸热')} + {pick('Work','压缩功')} ≈ {pick('Rejection','排热')}</text>
            <text x="240" y="134" className="heat-num" fontSize="18">
              <tspan fill={cold}>{cooling.toFixed(2)}</tspan> + <tspan fill="var(--lcd)">{work.toFixed(2)}</tspan> ≈ <tspan fill={hot}>{rejected.toFixed(2)}</tspan>
            </text>
          </g>
          <path d="M135 152h210" stroke="var(--lcd)" strokeWidth="9"/>
          <path d={`M135 152h${210*(1-workFraction)}`} stroke={cold} strokeWidth="9"/>
          <path d={`M${345-210*workFraction} 144v16`} stroke="var(--slate)" strokeWidth="3"/>
          {nodes.map(({id,x,y})=><SchematicTarget key={id} transform={`translate(${x} ${y})`} className="heat-node"
            aria-label={`${id} · ${stages[id-1]}`} aria-pressed={focus===id} onClick={()=>select(id)}>
            <circle r="25" fill="transparent"/>
            <circle r="16" fill={focus===id?'var(--slate-ink)':'var(--slate)'} stroke="var(--slate-ink)" strokeWidth="2"/>
            <text x="0" y="6" className="heat-num" fontSize="18" textAnchor="middle" fill={focus===id?'var(--slate)':'var(--slate-ink)'}>{id}</text>
          </SchematicTarget>)}
        </svg>
      </Drawing>
      <div className="heat-focus" aria-live="polite">
        <b>{focus} · {stages[focus-1]}</b>
        <span>{h.toFixed(1)} kJ/kg · {p.toFixed(2)} barA</span>
      </div>
      <Adjust name={pick('Assumed refrigerant flow','假设冷媒质量流量')} value={flow} min={20} max={300} step={10} set={setFlow} unit="g/s"/>
      <p>{pick('Follow points 1–4 on both drawings. Hold enthalpies fixed and double flow. Heat rates and work double while COP stays constant.',
        '按 1 至 4 对照两张图。保持各点比焓不变，把流量加倍。吸热、排热和压缩功率都加倍，循环 COP 保持不变。')}</p>
      <p>{pick('Model pressure ratio','模型压比')} <b className="heat-num">p₂ / p₁ = {pressureRatio.toFixed(2)}</b> · {pick('Use absolute refrigerant pressures. Compressor work excludes motor and auxiliary losses.',
        '按冷媒绝压计算。功率取冷媒焓升，不含电机损耗与辅机。')}</p>
    </div>
    <Prediction/>
  </section>;
}
