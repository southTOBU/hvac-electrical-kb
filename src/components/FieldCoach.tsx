import { ArrowRight, Check } from 'lucide-react';
import { keyName, missing, requirements, type Job, type Point } from '../engines/field';
import { useLanguage } from '../language';

const names:Record<string,[string,string]>={
  survey:['巡检','Survey'],filter:['滤网压差','Filter Δp'],hood:['送风量','Airflow'],water:['冷冻水流量','CHW flow'],
  temp:['回供水温','CHW temperatures'],bms:['楼控显示','BMS'],tower:['冷却塔','Cooling tower'],power:['输入与排热','Power & heat'],
  '4:5':['A1–A2','A1–A2'],'2:3':['103–105','103–105'],infrared:['主极温差','Pole temperature'],clamp:['风机电流','Fan current'],refrigerant:['冷媒记录','Refrigerant log'],
};
const route=Object.keys(names);
export function ordered(job:Job){
  return requirements(job).sort((a,b)=>route.indexOf(a)-route.indexOf(b));
}
export function EvidenceSteps({job,current,jump}:{job:Job;current:string;jump:(key:string)=>void}){
  const {zh,pick}=useLanguage();
  const keys=ordered(job),remain=missing(job);
  const next=keys.find(k=>remain.includes(k));
  function label(k:string){return names[k]?.[zh?0:1]??keyName(k)}
  return <div className="fp-progress">
    <div>{pick('Evidence','本轮取证')} <b>{keys.length-remain.length} / {keys.length}</b>
      <div className="fp-ticks" aria-hidden="true">{keys.map(key=><i key={key} data-evidence-step={key} data-held={!remain.includes(key)} data-current={current===key}/>)}</div>
    </div>
    {next?<button type="button" className="fp-next" data-jump={next} onClick={()=>jump(next)} disabled={next===current}>
      {next===current?pick('Now','当前'):pick('Next','下一项')} · {label(next)} {next!==current?<ArrowRight size={15}/>:null}
    </button>:<button type="button" className="fp-complete" onClick={()=>{const target=document.getElementById('evidence');target?.focus({preventScroll:true});target?.scrollIntoView({block:'start'})}}><Check size={15}/>{pick('Check log','核对记录')}</button>}
  </div>;
}

export function Feedback({point,job}:{point:Point;job:Job}){
  const {pick}=useLanguage();
  const before=(pt:Point)=>job.log.find(e=>e.round===job.round&&e.point===pt)?.value;
  const dp=Number.parseFloat(before('filter')||'');
  const flow=Number.parseFloat(before('hood')||'');
  const cross=Number.isFinite(dp)&&flow>0;
  function hint(){
    switch(point){
      case 'survey':return pick('Check guarding and alarms first. Keep unusual noise as a clue until you have a second reading.','先确认防护和报警。听到异响也先记下，等第二项证据来印证。');
      case 'filter':case 'hood':return cross
        ? pick(`At 14 m³/s, equivalent filter drop is ${(dp*(14/flow)**2).toFixed(1)} Pa. Compare to 80 Pa using Δp ∝ flow².`,`按压差与风量平方成正比，折算到 14 m³/s 后为 ${(dp*(14/flow)**2).toFixed(1)} Pa，再与 80 Pa 基准比较。`)
        :pick('80 Pa applies at 14 m³/s. Pair the filter drop with measured airflow.','80 Pa 是 14 m³/s 下的基准。把滤网压差和实测送风量配对，才能公平比较。');
      case 'water':return pick('Mass flow alone cannot establish cooling duty. Pair it with return and supply temperatures.','只有流量还算不出冷量。再取同一工况的回水和供水温度。');
      case 'temp':return pick('For cooling, subtract supply from return. Use the independent pair in your duty calculation.','制冷时用回水减供水。用这组独立管温计算冷量，再核对楼控。');
      case 'bms':return pick('Compare sensor display to the independent supply reading. Check valve command against feedback separately.','出水显示对独立管温，阀位指令对位置反馈。两个偏差要分别判断。');
      case 'power':return pick('Heat rejected minus compressor input should approach the water-side duty in this model.','用排热减去压缩机输入，和水侧冷量交叉核对。');
      case 'volts':return pick('Scrub the 15 s window. A normal value at one instant can hide a dip.','拖动游标回看 15 秒。某一秒电压正常，也可能漏掉瞬时跌落。');
      case 'infrared':return pick('Compare equivalent surfaces under the same load. A hot spot alone cannot locate the cause.','同负载下比同类表面。热斑只能提示异常，还要对照电流和电压。');
      case 'refrigerant':return pick('Mass flow here is derived from water duty. It cannot independently verify that duty.','这里的冷媒流量由水侧冷量反推，不能用它独立验证冷量。');
      case 'clamp':return pick('Separate inrush from steady current before comparing the thermal readings.','分清启动峰值和稳态电流，再回看主极温差。');
      case 'tower':return pick('Compare leaving tower water to outdoor wet bulb under similar load.','把塔出水与室外湿球温度配对，再对比类似负荷下的记录。');
      case 'coil':return pick('Coil pressure drop changes with airflow. Compare at like flow.','盘管压降随风量变化。先把风量条件对齐。');
      case 'phase':return pick('Phase sequence alone cannot confirm actual airflow.','相序记录还需要实际风向或风量来印证。');
      case 'leak':return pick('Residual current and load current answer different questions.','剩余电流与单相负载电流的含义不同，分别记录。');
      case 'duct':return pick('Velocity pressure depends on air density and the square of air speed.','动压与空气密度和流速的平方有关。');
    }
  }
  return <p className="fp-feedback">{hint()}</p>;
}

export function PlateSummary({job,point,label,display}:{job:Job;point:Point;label:string;display:string}){
  const {zh,pick}=useLanguage();
  const held=(pt:Point)=>job.log.find(e=>e.round===job.round&&e.point===pt);
  const entry=held(point);
  const number=(pt:Point)=>held(pt)?.value.match(/-?\d+(?:\.\d+)?/)?.[0];
  let text:string;
  if(!entry) text=point==='survey'
    ? pick('Check guards, belts and unusual sounds from outside.','从外围看防护和皮带，听有无异响。')
    : label+pick(' · Measure to add this reading.',' · 测量后读数会显示在这里。');
  else if(point==='survey') text=display;
  else if(point==='filter') text=zh?'滤网压差 '+entry.value+(number('hood')?' · 配对风量 '+number('hood')+' m³/s':''):'Filter drop '+entry.value+(number('hood')?' · paired airflow '+number('hood')+' m³/s':'');
  else if(point==='coil') text=zh?'盘管压差 '+entry.value+(number('hood')?' · 配对风量 '+number('hood')+' m³/s':''):'Coil drop '+entry.value+(number('hood')?' · paired airflow '+number('hood')+' m³/s':'');
  else if(point==='hood') text=zh?'送风量 '+entry.value+' · 请与同工况压差配对':'Airflow '+entry.value+' · pair with pressure drop at like conditions';
  else if(point==='water') text=zh?'冷冻水流量 '+entry.value+' · 与回供温差合并计算冷量':'Chilled-water flow '+entry.value+' · combine with ΔT for duty';
  else if(point==='temp'){
    const v=entry.value.match(/-?\d+(?:\.\d+)?/g)||[];
    const dt=v.length>=2?(Number(v[0])-Number(v[1])).toFixed(2):'';
    text=v.length>=2?(zh?'回水 '+v[0]+' °C · 供水 '+v[1]+' °C · 温差 '+dt+' K':'Return '+v[0]+' °C · supply '+v[1]+' °C · ΔT '+dt+' K'):entry.value;
  }else text=label+' · '+entry.value;
  return <div className="fp-evidence-callout" aria-live="polite" data-plate-reading={entry?'held':'empty'}>
    <strong>{pick('Simulation','模拟工单')}</strong>
    <span>{text}</span>
  </div>;
}

export function DutyProof({job}:{job:Job}){
  const {pick}=useLanguage();
  const held=(pt:Point)=>job.log.find(e=>e.round===job.round&&e.point===pt);
  const flow=held('water')?.value.split(' ')[0];
  const pair=held('temp')?.value.match(/-?\d+(?:\.\d+)?/g);
  if(!flow||pair?.length!==2)return null;
  return <div className="duty-proof"><strong>{pick('From this round','用本轮记录计算')}</strong>
    <span>Q = 4.18 × {flow} × ({pair[0]} − {pair[1]}) kW</span>
    <small>{pick('Flow in kg/s · Return minus supply in K · ±1 kW','流量 kg/s · 回供温差 K · 容差 ±1 kW')}</small>
  </div>;
}
