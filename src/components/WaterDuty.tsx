import { type Course, type Point, type Study, checked, root, practiceHref } from '../data/study';
import '../styles/water-duty.css';
import { useState, useEffect } from 'react';
import { useLanguage } from '../language';
import { type Circuit, type FlowUnit, flowUnits, waterDuty } from '../engines/heatBalance';
import '../styles/heat-balance.css';

const examples={
  chilled:{entering:'12',leaving:'7',flow:'8'},
  cooling:{entering:'30',leaving:'35',flow:'10'},
};

const asNumber=(v:string)=>v.trim()===''?Number.NaN:Number(v);
const read=(v:number|null|undefined)=>v===null||v===undefined?'—':v.toFixed(2);

const empty={entering:'',leaving:'',flow:''};
const pairIds={chilled:['p02-01','p02-02'],cooling:['p02-03','p02-04']} as const;
type Pair=readonly [Point,Point];
type Snapshot=Record<Circuit,Pair>;
const fromPair=([a,b]:Pair)=>({entering:a.raw,leaving:b.raw,flow:''});
const deepLink=()=>/^#\/field\/fluid\/(p02-0[1-4])$/.exec(window.location.hash)?.[1]??'';

async function verifiedPairings(signal:AbortSignal):Promise<Snapshot> {
  const r=await fetch(`${root}study.json`,{signal,cache:'no-store'});
  if(!r.ok)throw Error('Missing teaching index');
  const index:Study=await r.json();
  const path='lesson/course.json';
  const unit=index.units.find(u=>u.slug==='centrifugal'&&u.id==='CH-B1-02');
  if(index.version!==1||!unit||!index.files[path])throw Error('Teaching pack mismatch');
  const data=await checked(path,index.files[path],signal);
  const course:Course=JSON.parse(new TextDecoder().decode(data));
  if(course.version!==index.course||!course.meshHash||course.meshHash!==unit.assets3d.find(v=>v.id==='glb')?.sha256)
    throw Error('Model mismatch');
  function readField(id:string,port:string){
    const rows=course.points.filter(q=>q.id===id);
    const q=rows[0];
    if(rows.length!==1||typeof q.raw!=='string'||q.photo!==2||q.port!==port||q.ref.tag!==port||q.unit!=='°C'||
      course.ports[port]?.field!==id||!/^\d+(\.\d+)?$/.test(q.raw)||+q.raw>60)
      throw Error('Screen 02 tag mismatch');
    return q;
  }
  const {chilled,cooling}=pairIds;
  return {
    chilled:[readField(chilled[0],'ECW'),readField(chilled[1],'LCW')],
    cooling:[readField(cooling[0],'ECDW'),readField(cooling[1],'LCDW')],
  };
}

export function WaterDuty(){
  const [target,select]=useState(deepLink);
  useEffect(()=>{
    const change=()=>select(deepLink());
    window.addEventListener('hashchange',change);
    return ()=>window.removeEventListener('hashchange',change);
  },[]);
  return <WaterCalculator key={target} target={target}/>;
}

function WaterCalculator({target}:{target:string}){
  const { pick }=useLanguage();
  const [side,sideTo]=useState<Circuit>(()=>pairIds.cooling.some(id=>id===target)?'cooling':'chilled');
  const [readings,update]=useState(target?empty:examples.chilled);
  const [unit,unitTo]=useState<FlowUnit>('L/s');
  const [screen,setScreen]=useState<Snapshot>();
  const [edited,markEdited]=useState(false);
  const [pending,load]=useState(!!target);
  const [error,fail]=useState(false);
  const pair=screen?.[side];

  useEffect(()=>{
    if(!pending)return;
    const controller=new AbortController();
    const {signal}=controller;
    verifiedPairings(signal).then(data=>{
      if(signal.aborted)return;
      setScreen(data);update(fromPair(data[side]));markEdited(false);
      unitTo('L/s');load(false);
    }).catch(()=>{
      if(!signal.aborted){fail(true);load(false);}
    });
    return ()=>controller.abort();
  },[pending,side]);

  function restore(next:Circuit){
    sideTo(next);
    if(screen){
      update(fromPair(screen[next]));markEdited(false);unitTo('L/s');
    }else{
      update(empty);fail(false);load(true);
    }
  }
  function switchSide(next:Circuit){
    if(side===next)return;
    if(screen)restore(next);
    else sideTo(next);
  }
  function change(next:typeof empty){
    if(screen)markEdited(true);
    update(next);
  }
  const chilled=side==='chilled';
  const inlet=asNumber(readings.entering);
  const outlet=asNumber(readings.leaving);
  const flow=readings.flow.trim()===''?null:asNumber(readings.flow);
  const valid=(v:number)=>v>=0 && v<=60;
  const flowValid=flow===null|| (Number.isFinite(flow)&&flow>=0&&flow<=1e6);
  const result=valid(inlet)&&valid(outlet)&&flowValid?waterDuty(side,inlet,outlet,flow,unit):null;
  const messages={
    noFlow:pick('Zero flow. Check pump status and the flow signal before assessing heat transfer.','流量为零。先确认水泵状态和流量信号，暂不估算稳态换热量。'),
    reverse:pick('ΔT runs opposite to steady cooling. Check port labels, flow direction, operating mode and timestamps. Keep the sign.','温差方向与稳定制冷预期相反。保留负号，核对进出口、流向、运行模式与采样时刻。'),
    flat:pick('No indicated temperature difference. Check probe resolution, mixing and actual load.','未测得温差。核对探头分辨率、旁通混水与实际负荷。'),
    missing:pick('Flow unknown. Report ΔT only.','缺少流量，只记录温差。'),
    positive:pick('Direction matches steady cooling. Check both readings were taken under the same load.','方向符合稳定制冷预期。确认温度和流量对应同一负荷、同一时刻。'),
  };
  const enter=pick('Entering','进水');
  const leave=pick('Leaving','出水');
  const setExample=(key:Circuit)=>{
    setScreen(undefined);fail(false);markEdited(false);
    sideTo(key);update(examples[key]);unitTo('L/s');
  };
  function convert(next:FlowUnit) {
    if(flow!==null && flowValid){
      const converted=flow/(unit==='m³/h'?3.6:1)*(next==='m³/h'?3.6:1);
      update({...readings,flow:String(+converted.toPrecision(10))});
    }
    unitTo(next);
  }
  const controls=[
    ['entering',`${enter} °C`,valid(inlet)],
    ['leaving',`${leave} °C`,valid(outlet)],
    ['flow',pick('Flow','流量'),flowValid],
  ] as const;
  return <section className="water-duty">
    <h2>{pick('Water duty from field readings','水侧换热量速算')}</h2>
    {pair?<div className="water-origin" data-source={edited?'practice':'field'}>
      <header>
        <strong>{edited?pick('CH-B1-02 · Practice · edited inputs','CH-B1-02 · 模拟练习 · 已修改输入'):pick('CH-B1-02 · Screen 02','CH-B1-02 · 第 02 屏实拍读数')}</strong>
        <button type="button" data-load-water className="btn" onClick={()=>restore(side)}>{pick('Restore screen 02','恢复第 02 屏')}</button>
      </header>
      <div className="water-original-pair">
        {pair.map(q=><div key={q.id} data-point={q.id} aria-current={q.id===target}>
          <span className="num">{q.port} {q.raw} °C</span>
          <a href={practiceHref('centrifugal',q.id)}>{pick('Reading','读数')} {q.id}</a>
          <a href={practiceHref('centrifugal',q.port??'')} aria-label={`${q.port} · ${pick('3D port','三维接管')}`}>3D ↗</a>
        </div>)}
      </div>
      <p>{pick('Screen 02 has no time or flow. Screen 09 shows a separate stop record. Switching circuits restores the original pair and clears flow.',
      '第 02 屏时刻待核，流量未知。第 09 屏为独立停机记录，请勿混算。切换水路会恢复对应原值并清空流量。')}</p>
    </div>:<div className="water-start">
      <span>{pick('Practice calculator · enter readings or open the local case.','通用练习 · 可手动填数，或带入本机实拍案例。')}</span>
      <button type="button" data-load-water className="btn" disabled={pending} onClick={()=>restore(side)}>
        {pending?pick('Checking data…','校验中…'):pick('Load CH-B1-02 · Screen 02','载入 CH-B1-02 第 02 屏')}
      </button>
      {error&&<span role="alert" className="water-load-error">{pick('Local readings unavailable or verification failed. Check the teaching pack or use manual entry.','本机读数缺失或校验未通过。请核对教学包，仍可手动练习。')}</span>}
    </div>}
    <div className="fp-layout">
      <div>
        <div className="heat-options">
          <button type="button" disabled={pending} aria-pressed={chilled} onClick={()=>switchSide('chilled')}>{pick('Evaporator · CHW','蒸发器 · 冷冻水')}</button>
          <button type="button" disabled={pending} aria-pressed={!chilled} onClick={()=>switchSide('cooling')}>{pick('Condenser · CW','冷凝器 · 冷却水')}</button>
        </div>
        <div className="water-inputs">
          {controls.map(([k,label,ok])=><label key={k}>{label}
            <input disabled={pending} type="number" inputMode="decimal" step="any" min="0" max={k==='flow'?1e6:60}
              placeholder={k==='flow'?pick('Unknown','未知'):'—'}
              value={readings[k]} aria-invalid={!ok}
              onChange={e=>change({...readings,[k]:e.target.value})}/>
          </label>)}
          <label>{pick('Unit','单位')}
            <select disabled={pending} value={unit} onChange={e=>convert(e.target.value as FlowUnit)}>
              {flowUnits.map(u=><option key={u}>{u}</option>)}
            </select>
          </label>
        </div>
        <div className="fp-line">
          <button className="btn" disabled={pending} type="button" onClick={()=>change({...readings,entering:readings.leaving,leaving:readings.entering})}>{pick('Swap temperatures','互换进出口')}</button>
          <button className="btn" disabled={pending} type="button" onClick={()=>setExample(side)}>{pick('Load example','载入本侧示例')}</button>
          <button className="btn" disabled={pending} type="button" onClick={()=>change({entering:'',leaving:'',flow:''})}>{pick('Clear','清空')}</button>
        </div>
        <p>{pick('Water only, 0–60 °C. Assumes 1 kg/L and 4.18 kJ/(kg·K). Leave flow blank if unknown.',
          '适用于 0 至 60 °C 的清水。近似取 1 kg/L、4.18 kJ/(kg·K)。流量未知可留空。')}</p>
      </div>
      <div className="fp-lcd water-instrument">
        {edited&&<b className="water-mode">{pick('Practice values only','模拟值 · 仅供练习')}</b>}
        <span>{chilled?pick('CHW · Entering − Leaving','冷冻水 · 进水减出水'):pick('CW · Leaving − Entering','冷却水 · 出水减进水')}</span>
        <svg viewBox="0 0 360 94" className="water-trace" aria-hidden="true">
          {[0,10,20,30,40,50,60].map(t=><g key={t}>
            <path d={`M${90+4*t} 13v55`} stroke="var(--slate-line)"/>
            <text x={90+4*t} y="86" textAnchor="middle" className="heat-num" fill="var(--slate-ink-2)">{t}</text>
          </g>)}
          <text x="0" y="86" fill="var(--slate-ink-2)">°C</text>
          {valid(inlet)&&valid(outlet)&&<path d={`M${90+4*inlet} 20L${90+4*outlet} 56`} stroke="var(--slate-ink)" strokeDasharray="3 3"/>}
          {([inlet,outlet]).map((t,i)=><g key={i===0?'in':'out'} transform={`translate(0 ${20+36*i})`}>
            <text y="5" fill="var(--slate-ink)">{i===0?enter:leave}</text>
            <path d="M90 0H330" stroke="var(--diag-wire-dim)"/>
            {valid(t)&&<circle cx={90+4*t} r="6" fill={chilled?'var(--gauge-low)':'var(--lamp-alarm)'}/>}
          </g>)}
        </svg>
        <div aria-live="polite" aria-atomic="true">
          <div className="heat-focus"><span>ΔT</span><b>{read(result?.delta)} K</b></div>
          <div className="heat-focus"><span>ṁ</span><b>{read(result?.massFlow)} kg/s</b></div>
          <div className="heat-focus"><span>Q̇ ≈ ṁ × 4.18 × ΔT</span><b>{read(result?.duty)} kW</b></div>
          {(!screen||edited)&&<p data-hold={result?.status!=='positive'}>{result?messages[result.status]:!flowValid?pick('Enter a flow from 0 to 1,000,000 or leave blank.','流量填 0 至 1,000,000 或留空。'):pick('Enter both water temperatures within 0–60 °C.','请填写两项水温，范围 0 至 60 °C。')}</p>}
          {screen&&!edited&&<p data-hold="true">{chilled?
            pick('Flow unknown. Positive ΔT alone cannot establish cooling duty. Check flow and operating state at the same time.',
              '流量未知，无法估算制冷量。正温差不能单独证明机组正在制冷，还需同期流量、开机状态和测温记录。'):
            pick('Flow unknown. Negative ΔT is unusual in steady cooling but cannot prove reversed flow. Keep its sign and check the pump, flow direction and probe mapping.',
              '流量未知，无法计算排热量。负温差与稳定制冷预期相反，无法单凭它判断水流反向。保留负号，核对水泵、实际流向与测温通道。')}</p>}
        </div>
      </div>
    </div>
  </section>;
}
