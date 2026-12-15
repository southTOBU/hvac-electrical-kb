import { useId, useMemo, useRef, useState } from 'react';
import { line } from 'd3-shape';
import { RotateCcw } from 'lucide-react';
import { properties } from '../engines/properties';
import { solveThermoCycle, THERMO_FAULT_PRESETS, type RefrigerantId, type ThermoFaultId, type ThermoSimOutput } from '../engines/thermoEngine';
import { THERMO_PRESETS_EN } from '../data/enUiPacks';
import { useLanguage } from '../language';
import { Adjust, Drawing, Readouts } from './LabInstruments';
import { SchematicTarget } from './SchematicTarget';
import { HeatBalance } from './HeatBalance';
import './CycleDisplay.css';

type PointId=1|2|3|4;
type Point=[number,number];
const ranges:Record<RefrigerantId,[number,number]>={
  R410A:[15,60],R22:[10,40],R32:[15,60],R134a:[5,30],R404A:[10,40],R744:[40,120],
};
const presetLabels:Record<ThermoFaultId,string>={
  normal:'正常工况',undercharge:'缺冷媒',restriction:'供液堵塞','condenser-fouled':'散热不良',
  'evap-starved-air':'风量偏低',overcharge:'过充','non-condensable':'不凝气体',
};
const presetLabelsEn:Record<ThermoFaultId,string>={
  normal:'Healthy',undercharge:'Undercharge',restriction:'Restriction','condenser-fouled':'Fouled cond',
  'evap-starved-air':'Low airflow',overcharge:'Overcharge','non-condensable':'Non-condensables',
};

function thermoHeadlineEn(headline: string): string {
  const m = headline.match(/按 (\d+(?:\.\d+)?) ℃/);
  if (m) return `High side exceeds table ceiling — capped at ${m[1]} °C boundary. Do not extrapolate or diagnose here.`;
  const pairs: [RegExp, string][] = [
    [/未触发偏差/, 'Within model bounds. Still verify manufacturer operating envelope and safety limits on site.'],
    [/过热度偏低/, 'Low superheat — liquid floodback risk. Verify probe placement and airflow/water flow before assuming slugging.'],
    [/过滤器两端温差/, 'Filter drier ΔT elevated. Cross-check ΔP, superheat, and probe bias before diagnosing a local restriction.'],
    [/不凝气分压/, 'Non-condensables present: high-side gauge total does not equal refrigerant bubble point. Displayed SC uses modelled partial pressure.'],
    [/冷凝趋近温差超过/, 'Condenser approach exceeds 5.5 K threshold. Inspect heat rejection and compare against matched load/flow baseline.'],
    [/高过热度、低过冷度/, 'High SH + collapsed SC supports starved liquid feed. Verify load and leak evidence before adding charge.'],
    [/过冷度偏高/, 'High subcooling. Split overcharge, liquid restriction, and probe offset before recovering gas.'],
    [/轻度偏离基线/, 'Mild drift from baseline: re-check along Air/Water → Power → Gas order.'],
    [/跨临界/, 'Transcritical: no condensing saturation or normal SC on the high side. Check Tgc outlet, optimal HP curve, and suction SH.'],
  ];
  return pairs.find(([re]) => re.test(headline))?.[1] ?? headline;
}

function Dial({side,pressure,max,reference,selected,select,unit}:{
  side:'low'|'high';pressure:number;max:number;reference:number;selected:boolean;select:()=>void;unit:string;
}) {
  const { pick } = useLanguage();
  const id=useId();
  const low=side==='low';
  const name=low?pick('Low · Suction', '低压 · 吸气'):pick('High · Discharge', '高压 · 排气');
  const color=low?'var(--gauge-low)':'var(--lamp-alarm)';
  const kpa=unit==='kPaG';
  const format=(v:number)=>kpa?String(Math.round(v*100)):v.toFixed(2);
  const angle=(v:number)=>230*v/max-115;
  const polar=(v:number,r:number):Point=>{
    const a=angle(v)*Math.PI/180;
    return [130+Math.sin(a)*r,124-Math.cos(a)*r];
  };
  const tick=(i:number)=>i*max/50;
  const arc=(v:number)=>`M${polar(0,98)}A98 98 0 ${v>max*180/230?1:0} 1 ${polar(v,98)}`;
  return <button type="button" className={`lab-dial ${side}-side`} onClick={select} aria-pressed={selected} aria-label={pick(`${name} ${format(pressure)} ${unit} — view state point`, `${name} ${format(pressure)} ${unit}，查看对应状态点`)}>
    <svg viewBox="0 0 260 232" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" x2=".35" y1="0" y2="1">
          <stop stopColor="var(--diag-wire)"/><stop offset=".3" stopColor="var(--slate-2)"/>
          <stop offset=".83" stopColor="var(--slate-edge)"/><stop offset="1" stopColor="var(--slate-ink-2)"/>
        </linearGradient>
      </defs>
      <path d="M22 174A119 119 0 1 1 238 174" stroke={`url(#${id})`} strokeWidth="7" fill="var(--slate-2)"/>
      <path d={arc(max)} stroke="var(--slate-line)" strokeWidth="6" fill="none"/>
      <path d={arc(pressure)} stroke={color} strokeWidth="5" fill="none"/>
      {Array.from({length:51},(_,i)=>{
        const v=tick(i);
        const [x,y]=polar(v,109);
        const [tx,ty]=polar(v,79);
        return <g key={v}>
          <path d={`M${x} ${y}L${polar(v,i%5?105:94)}`} stroke="var(--slate-ink)" strokeWidth={i%5?1:1.8} opacity={i%5?.6:1}/>
          {i%10===0 && <text x={tx} y={ty+4} fill="var(--slate-ink)" fontSize={kpa?11:14}>{Number((v*(kpa?100:1)).toFixed(1))}</text>}
        </g>;
      })}
      <path transform={`rotate(${angle(reference)} 130 124)`} d="M125 9H135L130 18Z" fill="var(--lamp-warn)"/>
      <g className="lab-pointer" style={{transform:`rotate(${angle(pressure)}deg)`}}>
        <path d="M130 18L124 123L130 145L136 123Z" fill={color} stroke="var(--slate)" strokeWidth="1.4"/>
      </g>
      <circle cx="130" cy="124" r="10" fill={`url(#${id})`} stroke="var(--slate-edge)" strokeWidth="2"/>
      <circle cx="130" cy="124" r="4" fill={color}/>
      <text x="130" y="202" fill={color} fontSize="36" fontWeight="700">{format(pressure)}</text>
      <text x="130" y="226" fontSize="15" fill="var(--slate-ink)">{unit}</text>
    </svg>
    <strong>{name}</strong>
  </button>;
}

export function PHGraph({fluid,sim,normal,focus,setFocus}:{
  fluid:RefrigerantId;sim:ThermoSimOutput;normal:ThermoSimOutput;focus:PointId;setFocus:(point:PointId)=>void;
}) {
  const { pick } = useLanguage();
  const table=properties[fluid];
  const actual=Object.values(sim.phPoints);
  const ref=Object.values(normal.phPoints);
  const left=Math.floor(Math.min(table[0][3],actual[2][0],ref[2][0])/50)*50;
  const right=Math.ceil(Math.max(actual[1][0]+25,ref[1][0]+25,...table.map(r=>r[4]))/50)*50;
  const top=Math.max(table[table.length-1][2],actual[1][1],ref[1][1])*1.25;
  const bottom=table[0][2]*.8;
  const x=(h:number)=>58+510*(h-left)/(right-left);
  const y=(p:number)=>236-Math.log(p/bottom)/Math.log(top/bottom)*205;
  const path=line<Point>().x(d=>x(d[0])).y(d=>y(d[1]));
  const liquid=table.map((r):Point=>[r[3],r[2]]);
  const vapour=table.map((r):Point=>[r[4],r[2]]);
  const selected=actual[focus-1];
  return <div className="lab-ph">
    <Drawing title={pick('P–h diagram', '压焓图')} status="log p · h" animated={false}>
      <svg viewBox="0 0 604 281" className="ph-svg lab-plate" aria-label={pick('Log p-h cycle diagram — click numbered state points', '对数压焓循环图，点选状态点')}>
        <title>{pick('Dashed loop = healthy baseline at matching ambient; solid = live condition', '虚线轮廓为相同环境下的正常循环，实线为当前工况')}</title>
        <g fill="var(--slate-ink-2)" fontSize="14">
          {Array.from({length:1+(right-left)/50},(_,i)=>left+i*50).map(h=><g key={h}>
            <path d={`M${x(h)} 30V236`} stroke="var(--slate-line)"/>
            <text x={x(h)} y="255" textAnchor="middle">{h}</text>
          </g>)}
          {[0.25,.5,1,2,5,10,20,50,100,150].filter(p=>p>=bottom&&p<top).map(p=><g key={p}>
            <path d={`M58 ${y(p)}H568`} stroke="var(--slate-line)"/>
            <text x="46" y={y(p)+5} textAnchor="end">{p}</text>
          </g>)}
          <text x="15" y="18">barA</text><text x="567" y="275" textAnchor="end">kJ/kg</text>
        </g>
        <path d={path([...liquid,...vapour.slice().reverse()])??''} fill="var(--slate-line)"/>
        {[liquid,vapour].map(series=><path key={series[0][0]} d={path(series)??''} stroke="var(--diag-wire)" strokeWidth="1.5" fill="none"/>)}
        <path d={`${path(ref)}Z`} fill="none" stroke="var(--lamp-warn)" strokeDasharray="7 5" strokeWidth="2"/>
        {actual.map((p,i)=>{
          const [a,b]=actual[(i+1)%4];
          const start=x(p[0]),end=x(a),sy=y(p[1]),ey=y(b);
          const color=i<2?'var(--lamp-alarm)':'var(--gauge-low)';
          return <g key={i===0?'compression':i===1?'rejection':i===2?'expansion':'evaporation'}>
            <path d={`M${start} ${sy}L${end} ${ey}`} stroke={color} strokeWidth="3"/>
            <path d="M-6-5 6 0-6 5Z" fill={color} transform={`translate(${(start+end)/2} ${(sy+ey)/2}) rotate(${Math.atan2(ey-sy,end-start)*180/Math.PI})`}/>
          </g>;
        })}
        {([1,2,3,4] as const).map(id=>{
          const [h,p]=actual[id-1];
          return <SchematicTarget key={id} aria-label={pick(`State point ${id}`, `压焓点 ${id}`)} aria-pressed={id===focus} className="lab-tag"
            onClick={()=>setFocus(id)} transform={`translate(${x(h)} ${y(p)})`}>
            <circle r="18" fill="transparent"/><circle r="11" fill={id===focus?'var(--lcd)':'var(--slate)'} stroke="var(--slate-ink)" strokeWidth="1.6"/>
            <text y="5" textAnchor="middle" fill={id===focus?'var(--slate)':'var(--slate-ink)'} fontSize="15">{id}</text>
          </SchematicTarget>;
        })}
      </svg>
    </Drawing>
    <div className="lab-point-list">
      {([pick('Suction', '吸气'),pick('Discharge', '排气'),sim.isTranscritical?pick('GC out', '气冷出口'):pick('Cond out', '冷凝出口'),pick('Post-TXV', '节流后')] as const).map((label,i)=>
        <button type="button" className="ph-state-chip" key={label} aria-pressed={focus===i+1} onClick={()=>setFocus(i+1 as PointId)}>{i+1} {label}</button>)}
    </div>
    <p><strong>{selected[0].toFixed(1)} kJ/kg · {selected[1].toFixed(2)} barA</strong>　{[
      pick(`SH = Pipe ${sim.suctionPipeTempC.toFixed(1)} − Dew ${sim.sstC.toFixed(1)} = ${sim.superheatK.toFixed(1)} K.`, `过热度 = 管温 ${sim.suctionPipeTempC.toFixed(1)} − 露点 ${sim.sstC.toFixed(1)} = ${sim.superheatK.toFixed(1)} K。`),
      pick(`Discharge ${sim.dischargePipeTempC.toFixed(1)} °C; compression work ${(actual[1][0]-actual[0][0]).toFixed(1)} kJ/kg.`, `排温 ${sim.dischargePipeTempC.toFixed(1)} °C；比压缩功 ${(actual[1][0]-actual[0][0]).toFixed(1)} kJ/kg。`),
      sim.isTranscritical?pick(`Gas cooler outlet ${sim.liquidPipeTempC.toFixed(1)} °C — conventional SC does not apply.`, `气冷器出口 ${sim.liquidPipeTempC.toFixed(1)} °C，不计算过冷度。`):
        pick(`SC = Bubble ${sim.sctC.toFixed(1)} − Liquid ${sim.liquidPipeTempC.toFixed(1)} = ${sim.subcoolingK?.toFixed(1)} K.`, `过冷度 = 泡点 ${sim.sctC.toFixed(1)} − 液管 ${sim.liquidPipeTempC.toFixed(1)} = ${sim.subcoolingK?.toFixed(1)} K。`),
      pick(`Isenthalpic expansion (h₄ = h₃). Net evaporator effect ${(actual[0][0]-actual[3][0]).toFixed(1)} kJ/kg.`, `节流近似等焓，h₄ = h₃。单位质量吸热 ${(actual[0][0]-actual[3][0]).toFixed(1)} kJ/kg。`),
    ][focus-1]}</p>
  </div>;
}

export function CycleDisplay({sim,fluid,ambient,active,apply,reset,focus,select,controls,contamination}:{
  sim:ThermoSimOutput;fluid:RefrigerantId;ambient:number;active?:ThermoFaultId;apply:(id:ThermoFaultId)=>void;reset:()=>void;
  focus:PointId;select:(id:PointId)=>void;controls:[string,number,number,number,(v:number)=>void][];contamination:number;
}) {
  const { zh, pick } = useLanguage();
  const [unit,units]=useState('barG');
  const normal=useMemo(()=>solveThermoCycle({...THERMO_FAULT_PRESETS[0],fluid,ambientTempC:ambient}),[fluid,ambient]);
  const kpa=unit==='kPaG';
  const high=sim.isTranscritical;
  const chart=useRef<HTMLDivElement>(null);
  const cue=useRef<HTMLDivElement>(null);
  function inspect(point:PointId) {
    select(point);
    cue.current?.scrollIntoView({block:'nearest'});
  }
  const {p1,p2,p4}=sim.phPoints;
  const [position,reading] = [
    [pick('Suction','吸气'), `${pick('Superheat','过热度')} ${sim.superheatK.toFixed(1)} K`],
    [pick('Discharge','排气'), `${pick('Pipe','排温')} ${sim.dischargePipeTempC.toFixed(1)} °C`],
    high
      ? [pick('GC outlet','气冷出口'), `${sim.liquidPipeTempC.toFixed(1)} °C`]
      : [pick('Cond out','冷凝出口'), `SC ${sim.subcoolingK?.toFixed(1)} K`],
    [pick('Post-TXV','节流后'), `h₄ = h₃ · ${p4[0].toFixed(1)} kJ/kg`],
  ][focus-1];
  const work=(p2[0]-p1[0]).toFixed(1);
  function locatePoint() {
    const selected=chart.current?.querySelector<HTMLButtonElement>('.ph-state-chip[aria-pressed=true]');
    selected?.focus({preventScroll:true});
    selected?.closest('.lab-ph')?.scrollIntoView({block:'center'});
  }
  const name=active?(zh?presetLabels[active]:presetLabelsEn[active]):pick('Custom', '自定义');
  const sightLabel = high ? pick('N/A', '不适用') : sim.sightGlass === 'clear' ? pick('Clear', '透明') : sim.sightGlass === 'flashing' ? pick('Flashing', '闪发') : pick('Bubbles', '多气泡');
  return <>
    <div className="lab-grid cycle-layout">
      <div>
        <div className="lab-manifold">
          <div className="lab-cap">
            <strong>{fluid} · {high?pick('Transcritical', '跨临界'):pick('Vapour cycle', '制冷循环')}</strong>
            <span>{pick('Matched ambient ref', '同环温基准')}</span>
            <button type="button" onClick={()=>units(kpa?'barG':'kPaG')} aria-label={pick('Toggle pressure units', '切换表压单位')}>{unit} ⇄</button>
          </div>
          <div className="lab-dials">
            <Dial side="low" selected={focus===1} pressure={sim.suctionBarG} reference={normal.suctionBarG} unit={unit} max={ranges[fluid][0]} select={()=>inspect(1)}/>
            <div className="lab-efficiency"><span>COP</span><strong>{sim.cop.toFixed(2)}</strong></div>
            <Dial side="high" selected={focus===2} pressure={sim.dischargeBarG} reference={normal.dischargeBarG} unit={unit} max={ranges[fluid][1]} select={()=>inspect(2)}/>
          </div>
          <div className="ph-cue" ref={cue} data-side={focus===1||focus===4?'low':'high'}>
            <output aria-live="polite" aria-atomic="true">
              <strong>{focus}</strong>
              <span>{position} · {reading}
                {focus===2 && <small>{pick('Specific work','比压缩功')} {work} kJ/kg</small>}
              </span>
            </output>
            <button type="button" onClick={locatePoint}>
              {pick('P–h chart','定位压焓图')} <span aria-hidden="true">↓</span>
            </button>
          </div>
          <div className="lab-clamps">
            <button type="button" aria-pressed={focus===1} onClick={()=>inspect(1)}>
              <strong>SH {sim.superheatK.toFixed(1)} K</strong>
              <span>{pick(`Pipe ${sim.suctionPipeTempC.toFixed(1)}° · Dew ${sim.sstC.toFixed(1)}°`, `管温 ${sim.suctionPipeTempC.toFixed(1)}° · 露点 ${sim.sstC.toFixed(1)}°`)}</span>
            </button>
            <button type="button" className="high-clamp" aria-pressed={focus===3} onClick={()=>inspect(3)}>
              <strong>SC {high?pick('N/A', '不适用'):`${sim.subcoolingK?.toFixed(1)} K`}</strong>
              <span>{high?pick(`GC out ${sim.liquidPipeTempC.toFixed(1)}°`, `气冷出口 ${sim.liquidPipeTempC.toFixed(1)}°`):pick(`Liq ${sim.liquidPipeTempC.toFixed(1)}° · Bub ${sim.sctC.toFixed(1)}°`, `液管 ${sim.liquidPipeTempC.toFixed(1)}° · 泡点 ${sim.sctC.toFixed(1)}°`)}</span>
            </button>
          </div>
        </div>
        <Readouts key={fluid} caption={`${name} / ${ambient} °C`} rows={[
          [pick('Superheat', '过热度'),sim.superheatK,'K'],[high?pick('GC approach', '气冷端差'):pick('Subcooling', '过冷度'),high?sim.condApproachK:sim.subcoolingK,'K'],
          [pick('Drier ΔT', '过滤器温差'),sim.drierDeltaTK,'K'],[pick('Run amps', '运行电流'),sim.ampsPctRla,'%RLA',0],
        ]}/>
      </div>
      <aside className="lab-controls">
        <output className="lab-follow">{pick('Low','低')} {kpa?sim.suctionKpaG:sim.suctionBarG.toFixed(2)} / {pick('High','高')} {kpa?sim.dischargeKpaG:sim.dischargeBarG.toFixed(2)} {unit}　COP {sim.cop.toFixed(2)}</output>
        <h3>{pick('Fault injection', '故障注入')} <button type="button" onClick={reset}><RotateCcw size={14}/>{pick('Reset baseline', '复位基准')}</button></h3>
        <div className="lab-presets lab-faults">
          {THERMO_FAULT_PRESETS.map(p=><button key={p.id} type="button" className="preset-btn" aria-pressed={active===p.id}
            onClick={()=>apply(p.id)}>{zh ? presetLabels[p.id] : presetLabelsEn[p.id]}</button>)}
        </div>
        <div className="slider-stack">{controls.map(([label,value,min,max,set])=>
          <Adjust key={label} name={label} value={value} unit={label==='环境温度'||label==='Ambient temp'?'°C':'%'} min={min} max={max} set={set}/>
        )}</div>
      </aside>
    </div>
    <div className="lab-grid" ref={chart}>
      <PHGraph fluid={fluid} sim={sim} normal={normal} focus={focus} setFocus={select}/>
      <aside className="lab-observe">
        <h3>{name} · {pick('Evidence', '取证')}</h3>
        <div className="lab-relays">
          <div>{high?pick('GC approach', '气冷端差'):pick('Cond approach', '冷凝趋近')}<strong>{sim.condApproachK.toFixed(1)} K</strong></div>
          <div>{pick('Sight glass', '视液镜')}<strong>{sightLabel}</strong></div>
        </div>
        <p className={`lab-state ${sim.statusLevel==='alarm'?'lab-trip':sim.statusLevel==='warn'?'heat-warn':''}`}>{zh ? sim.diagnosisHeadline : thermoHeadlineEn(sim.diagnosisHeadline)}</p>
        {active && !zh && !high && !sim.diagnosisHeadline.includes('超出训练表范围') && <p className="desk-meta">{THERMO_PRESETS_EN[active].masterVerdict}</p>}
        {contamination>0&&!high&&<p>{pick('High-side pressure includes partial air pressure; bubble point and P–h use refrigerant partial pressure only.', '高侧表压含不凝气分压；泡点与压焓图按冷媒分压计算。不能直接拿总压查泡点。')}</p>}
        <p>{pick('Gauge triangles and dashed P–h loops mark the healthy baseline at matching ambient. Click gauges or clamps to inspect state points.', '表盘三角和图中虚线是同冷媒、同环境的正常模型。点击压力表或温夹，查看对应压焓点。')}</p>
      </aside>
    </div>
    <HeatBalance sim={sim} focus={focus} select={select}/>
  </>;
}
