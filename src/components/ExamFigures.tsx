import { useState } from 'react';
import { axes, type Diagram } from '../data/questions/field';
import { EXAM_AXES_EN, SOURCES_EN } from '../data/enUiPacks';
import { sources, type SourceId } from '../data/fieldSources';
import { useLanguage } from '../language';
import { sampleEfficiency } from '../labs/motor.lab';

export function Citations({ids}:{ids:SourceId[]}) {
  const { zh, pick } = useLanguage();
  return <div className="fm-citations">{ids.map(id=>{
    const [, , , url] = sources[id];
    const [name, location, note] = zh ? sources[id] : SOURCES_EN[id] ?? sources[id];
    return <details key={id}><summary>{id} · {name}</summary>
      <p>{location}</p><p>{note}</p><a href={url} target="_blank" rel="noreferrer">{pick('View source ↗', '查阅原文 ↗')}</a>
    </details>;
  })}</div>;
}

export function BenchTransfer({rig,refs}:{rig:string;refs:SourceId[]}) {
  const { pick } = useLanguage();
  return <details className="fm-transfer">
    <summary>{pick('References & practical exam', '查依据与关联考核')}</summary>
    <Citations ids={refs}/>
    <a href={`#/exam/${rig}`}>{pick('Open timed practical exam for this rig', '转入相关测量台 · 独立限时工单')}</a>
  </details>;
}

export function SourceDesk() {
  const { pick } = useLanguage();
  const [query,setQuery]=useState('');
  const ids=(Object.keys(sources) as SourceId[]).filter(id=>{
    const en = SOURCES_EN[id] ?? [];
    return [id, ...sources[id], ...en].join(' ').toLowerCase().includes(query.trim().toLowerCase());
  });
  return <section>
    <h2>{pick('Technical References & Parameter Provenance', '权威实战参考与参数溯源')}</h2>
    <p>{pick('Search primary sources by model, body, or parameter. Reference index only; example points are not field protection limits.', '按型号、机构或参数查原文。标准题录只供检索；示例工况不作保护设定。部分境外站点可能限制访问。')}</p>
    <div className="desk-tools"><input type="search" placeholder={pick('e.g. 060G1037, approach, interlock', '例如 060G1037、温差、联锁')} aria-label={pick('Search technical sources', '检索工程来源')}
      value={query} onChange={e=>setQuery(e.target.value)} /><output>{ids.length} {pick('items', '项')}</output></div>
    <Citations ids={ids}/>
  </section>;
}

export function Radar({scores}:{scores:(number|null)[]}) {
  const { zh, pick } = useLanguage();
  const axisList = zh ? axes : EXAM_AXES_EN;
  const xy=(i:number,r:number)=>{
    const angle=2*Math.PI*i/5;
    return [170+Math.sin(angle)*r,130-Math.cos(angle)*r];
  };
  const ring=(r:number)=>axisList.map((_,i)=>xy(i,r).join(',')).join(' ');
  return <figure className="fm-radar">
    <svg viewBox="0 0 340 260" role="img" aria-label={pick('Skill radar', '能力雷达')}>
      <title>{axisList.map((a,i)=>`${a} ${scores[i]??pick('Untested', '未测')}`).join(', ')}</title>
      {[22,44,66,88].map(r=><polygon key={r} fill="none" stroke="var(--rule-strong)" points={ring(r)}/>)}
      {axisList.map((a,i)=><g key={a}>
        <path d={`M170 130 L${xy(i,88)}`} stroke="var(--rule-strong)"/>
        <text x={xy(i,129)[0]} y={xy(i,114)[1]} textAnchor="middle">{a}
          <tspan x={xy(i,129)[0]} dy="17" fontWeight="700">{scores[i]??pick('Untested', '未测')}</tspan></text>
      </g>)}
      <polygon points={scores.map((s,i)=>xy(i,(s??0)*0.88).join(',')).join(' ')}
        fill="var(--cobalt-mid)" stroke="var(--cobalt)" strokeWidth="2"/>
      {scores.map((s,i)=>s!==null && <circle key={axisList[i]} cx={xy(i,s*0.88)[0]} cy={xy(i,s*0.88)[1]} r="3" fill="var(--cobalt)"/>)}
    </svg>
    <figcaption>{pick('Mean of your latest score per axis. Untested topics carry zero score.', '每项取最近一次答卷，再按维度求均值。未测不计分。')}</figcaption>
  </figure>;
}

const plots = {
  loop:{label:'压力 / barG · 按采样顺序',enLabel:'Pressure / barG · Sample sequence',x:['A','B','C','D','E'],y:[3.5,2.5,1.5,2.5,3.5]},
  vacuum:{label:'隔离后 / min · 压力 / microns',enLabel:'Minutes isolated · Pressure / microns',x:['0','3','6','9','12'],y:[340,650,735,760,770]},
  pressure:{label:'横轴：标准表 · 纵轴：DDC / kPa',enLabel:'X: Reference gauge · Y: DDC / kPa',x:['50','100'],y:[75,150]},
};
export function Figure({kind}:{kind:Diagram}) {
  const { zh, pick } = useLanguage();
  if(kind==='water'||kind==='motor') {
    const rows=kind==='water'
      ? (zh ? [['时段','流量 L/s','温差 K'],['甲','10','6'],['乙','20','3']] : [['Period','Flow L/s','ΔT K'],['A','10','6'],['B','20','3']])
      : [(zh ? ['轴负载','名义','1%','2.5%'] : ['Shaft load','0%','1%','2.5%']),...[50,75,100].map(l=>[`${l}%`,...[0,1,2.5].map(u=>sampleEfficiency(l,u).toFixed(1))])];
    return <table className="fm-table"><caption>{kind==='water'?pick('Clean water · Density 1 kg/L', '清水 · 密度取 1 kg/L'):pick('DOE motor efficiency % by % voltage unbalance', 'DOE 样机效率 % · 各列为电压不平衡率')}</caption>
      <tbody>{rows.map(row=><tr key={row[0]}>{row.map((v,j)=><td key={`${row[0]}-${rows[0][j]}`}>{v}</td>)}</tr>)}</tbody></table>;
  }
  if(kind==='circuit') return <svg className="fm-plot" viewBox="0 0 340 150" role="img" aria-label={pick('DC equivalent circuit', '直流等效电路')}>
    <title>{pick('24 V supply through closed KM to 18 V node, across 6 Ω load to 0 V', '源正 24 V 经闭合 KM 到 18 V 节点，再经 6 Ω 负载回到 0 V')}</title>
    <path d="M30 54H92M98 54L148 54H235V70M235 108V125H30M221 70H249V108H221Z" fill="none" stroke="currentColor" strokeWidth="2"/>
    {[30,94,148,235].map(x=><circle key={x} cx={x} cy="54" r="4" fill="currentColor"/>)}
    <text x="14" y="34">24 V</text><text x="87" y="34">{pick('KM closed', 'KM 闭合')}</text><text x="215" y="34">18 V</text>
    <text x="260" y="94">6 Ω</text><text x="15" y="114">0 V</text>
  </svg>;
  const {label,enLabel,x,y}=plots[kind];
  const caption = zh ? label : enLabel;
  const points=y.map((v,i)=>[38+i*264/(x.length-1),135-85*v/Math.max(...y)]);
  return <svg className="fm-plot" viewBox="0 0 340 172" role="img" aria-label={caption}>
    <title>{x.map((v,i)=>`${v}: ${y[i]}`).join(', ')}</title><text x="10" y="18">{caption}</text>
    <path d="M20 36V135H322" fill="none" stroke="currentColor"/>
    <polyline points={points.map(p=>p.join(',')).join(' ')} stroke="var(--gauge-low)" strokeWidth="2" fill="none"/>
    {points.map(([px,py],i)=><g key={x[i]} textAnchor="middle">
      <circle cx={px} cy={py} r="4" fill="var(--lcd)"/><text x={px} y={py-9}>{y[i]}</text><text x={px} y="156">{x[i]}</text>
    </g>)}
  </svg>;
}
