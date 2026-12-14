import { useState } from 'react';
import { solveThermoCycle, THERMO_FAULT_PRESETS } from '../engines/thermoEngine';
import { useLanguage } from '../language';
import { Drawing, Adjust } from './LabInstruments';
import { SchematicTarget } from './SchematicTarget';

export function PipeProbes({active,select}:{active:string;select:(name:string)=>void}) {
  const { zh, pick } = useLanguage();
  const [fault,inject]=useState(0);
  const [swap,reverse]=useState(false);
  const [bias,offset]=useState(0);
  const oil=active==='crankcase';
  const sim=solveThermoCycle({...THERMO_FAULT_PRESETS[fault],fluid:'R410A',ambientTempC:32});
  const a=sim.liquidPipeTempC+(swap?0:bias);
  const b=sim.liquidPipeTempC-sim.drierDeltaTK+(swap?bias:0);
  const red='var(--lamp-alarm)',gold='var(--lcd)',blue='var(--gauge-low)';
  const readings:[string,string,string,number,number,string][]=[
    ['discharge',pick('Discharge', '排气管'),`${sim.dischargePipeTempC.toFixed(1)} °C`,220,51,red],
    ['drier',pick('Filter drier', '过滤器'),`Δ ${(a-b).toFixed(1)} K`,535,143,gold],
    ['suction',pick('Suction', '吸气管'),`${sim.suctionPipeTempC.toFixed(1)} °C`,220,235,blue],
    ['crankcase',pick('Crankcase', '油底壳'),pick('Off-cycle check', '待机核查'),83,143,'var(--slate-ink)'],
  ];
  return <div className="lab-grid">
    <Drawing title={pick('Pipe clamps · Pick a test point', '温度夹 · 选择测点')} status={oil?pick('Off-cycle check', '停机检查'):'R410A · 32 °C'}>
      <svg viewBox="0 0 620 288" className="lab-plate" aria-label={pick('Refrigeration circuit pipe temps & dual drier probes', '制冷回路管温与过滤器双探头')}>
        <title>{pick('Select discharge, suction, crankcase, or filter drier', '选择排气、吸气、油底壳或过滤器')}</title>
        {([['M83 126V51H428',red],['M428 51H535V201',gold],['M535 201V235H83V176',blue]] as const).map(([d,c])=>
          <g key={d}>
            <path d={d} stroke={c} strokeWidth="10" opacity={oil?.24:.85} fill="none" strokeLinejoin="round"/>
            {!oil && <path d={d} stroke="var(--slate-ink)" fill="none" strokeWidth="2" strokeDasharray="6 26" className="lab-flow"/>}
          </g>)}
        {[51,235].map((y,i)=><g key={y} transform={`translate(316 ${y-30})`}>
          <rect width="131" height="60" rx="4" fill="var(--slate-2)" stroke="var(--diag-wire)"/>
          {Array.from({length:12},(_,k)=>16+k*9).map(x=><path key={x} d={`M${x} 6v48`} stroke="var(--diag-wire)" strokeWidth="4" opacity=".35"/>)}
          <path d="M4 12H120Q130 12 130 20T120 28H12Q2 28 2 38T12 48H126" fill="none" stroke={i?blue:red} strokeWidth="4"/>
          <text x="66" y={i?-11:83} fontSize="16" textAnchor="middle">{i?pick('Evaporator', '蒸发吸热'):pick('Condenser', '冷凝放热')}</text>
        </g>)}
        <path d="M521 187h28l-28 28h28Z" fill={blue} stroke="var(--slate-ink)"/>
        <text x="510" y="206" textAnchor="end" fontSize="14">{pick('TXV', '节流')}</text>
        {readings.map(([id,name,reading,x,y,c])=>
          <SchematicTarget key={id} className="lab-tag" onClick={()=>select(id)} aria-label={pick(`Probe: ${name}`, `测温：${name}`)}
            aria-pressed={active===id} transform={`translate(${x} ${y})`}>
            <rect x="-65" y="-32" width="130" height="64" rx="5" stroke={c} strokeWidth={active===id?3:1}
              fill={active===id?c:'var(--slate-2)'}/>
            <g textAnchor="middle" fill={active===id?'var(--slate)':c}>
              <text y="-5" fontSize="15">{name}</text>
              <text y="19" fontSize="18" fontWeight="700">{oil&&id!=='crankcase'?'—':reading}</text>
            </g>
          </SchematicTarget>)}
      </svg>
    </Drawing>
    <aside className="lab-controls">
      <h3>{oil?pick('Off-cycle check', '待机检查'):pick('Running condition', '运行工况')}</h3>
      {oil?<p>{pick('No live oil-sump temp modelled here. Never guess off-cycle crankcase temperature from running suction/discharge readings.', '当前模型没有油温遥测。不可从运行时吸排气温度反推停机油温。选择其他测点返回运行模拟。')}</p>:<>
        <div className="lab-presets">{[['正常工况','Healthy'],['缺冷媒','Undercharge'],['供液堵塞','Restriction'],['散热不良','Fouled cond']].map(([lblZh, lblEn],i)=>
          <button key={lblZh} type="button" aria-pressed={fault===i} onClick={()=>inject(i)}>{zh ? lblZh : lblEn}</button>)}</div>
        {active==='drier'?<>
          <div className="lab-relays">
            <div>{pick('Inlet', '入口')} · {swap?'B':'A'}<strong>{a.toFixed(1)} °C</strong></div>
            <div>{pick('Outlet', '出口')} · {swap?'A':'B'}<strong>{b.toFixed(1)} °C</strong></div>
          </div>
          <Adjust name={pick('Probe A bias', 'A 探头偏差')} value={bias} min={-4} max={4} step={.5} set={offset} unit="K"/>
          <button type="button" className="btn" aria-pressed={swap} onClick={()=>reverse(!swap)}>{pick('Swap both probes', '互换两支探头')}</button>
          <p>{pick('Dial up probe bias then swap probes. Whatever flips sign is probe error; averaging (A−B) across both positions cancels fixed probe bias.', '调大偏差再互换。跟着探头变号的是偏差项；两次入口减出口的平均值抵消固定偏差。')}</p>
        </>:<p>{pick(`Suction dew ${sim.sstC} °C · SH ${sim.superheatK} K. Switch faults and compare suction vs discharge trends.`, `吸气露点 ${sim.sstC} °C · 过热度 ${sim.superheatK} K。对照吸气与排气，切换工况比较温度变化。示例为计算读数。`)}</p>}
      </>}
    </aside>
  </div>;
}
