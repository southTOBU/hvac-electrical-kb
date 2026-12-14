import { useState } from 'react';
import { allowedSteps, briefs, budget, measure, parts, permits, proved, reserve, sample, type Attempt, type Work } from '../engines/assessment';
import { BRIEFS_EN, EXAM_PARTS_EN, PERMITS_EN, RIGS_EN } from '../data/enUiPacks';
import { useLanguage } from '../language';
import type { Rig } from '../labs/schema';
import { Citations } from './ExamFigures';

const terminals:Record<string,string[][]> = {
  contact:[['L','0V'],['L','T'],['T','0V']],
  phase:[[],[],[],['T1','T2'],['T2','T3'],['T3','T1']],
  signal:[[],['UB','0V'],['OUT','0V']],
};

function translateSample(raw: string, rig: Rig, w: Work, p: number, fault = w.fault): string {
  const rigEn = RIGS_EN[rig.id];
  if (!rigEn || !/[\u4e00-\u9fff]/.test(raw)) return raw;
  if (p < 0) return rigEn.verification ?? raw;
  const pt = rigEn.points[p];
  if (!pt) return raw;
  const val = rig.solve(w.inputs, fault)[p].toFixed(rig.points[p][3]);
  return `${pt.name}: ${val} ${pt.unit}`;
}

function planLabelEn(plan: string): string {
  for (const bKey of Object.keys(briefs)) {
    const bZh = briefs[bKey];
    const bEn = BRIEFS_EN[bKey];
    if (!bEn) continue;
    if (bZh.verify === plan) return bEn.verify;
    const altIdx = bZh.alternatives.indexOf(plan);
    if (altIdx >= 0) return bEn.alternatives[altIdx];
  }
  return plan;
}

function Probes({rig,w,update}:{rig:Rig;w:Work;update:(w:Work)=>void}) {
  const { zh, pick } = useLanguage();
  const rigEn = RIGS_EN[rig.id];
  const nodes=terminals[rig.id]??[];
  const voltmeterLbl = pick('Voltmeter', '电压表');
  const instruments=rig.points.map((p,i)=>nodes[i]?.length?voltmeterLbl:(zh?p[1]:rigEn?.points[i]?.meter??p[1]));
  const tools=[...new Set(instruments)];
  const [tool,setTool]=useState(tools[0]);
  const [pair,setPair]=useState<string[]>([]);
  const paired=nodes.some((n,i)=>n.length && instruments[i]===tool);
  const match=nodes.findIndex((n,i)=>n.length===2 && n.every(label=>pair.includes(label)) && instruments[i]===tool);
  const latest=w.log.at(-1);
  const read=(index:number)=>update(measure(w,rig,index));
  const locked=w.permit!==1 || w.log.length>=allowedSteps(w);
  const showSample=(p: number, fault = w.fault) => {
    const raw = sample(rig, w, p, fault);
    return zh ? raw : translateSample(raw, rig, w, p, fault);
  };
  return <section className="fm-meter">
    <div className="fm-line"><strong>{pick('Measurement log', '测量记录')}</strong><span>{pick(`${allowedSteps(w)-w.log.length} steps left`, `${allowedSteps(w)-w.log.length} 步剩余`)}</span></div>
    <output>{latest===undefined?'— — —':latest===-1?pick('Visual inspection logged', '外观已记录'):showSample(latest)}</output>
    <fieldset className="keys"><legend>{pick('Select instrument', '选择仪表')}</legend>
      {tools.map(t=><button type="button" aria-pressed={tool===t} key={t} onClick={()=>{setTool(t);setPair([]);}}>{t}</button>)}
    </fieldset>
    {paired ? <>
      <p>{pick('Pick two terminals to read voltage amplitude', '选两个端子，显示电压幅值')}</p>
      <div className="fm-jacks">
        {[...new Set(nodes.flat())].map(label=><button type="button" key={label}
          aria-pressed={pair.includes(label)} onClick={()=>setPair(pair.includes(label)?pair.filter(v=>v!==label):[...pair.slice(-1),label])}>
          <i/>{label}</button>)}
      </div>
      <button type="button" className="btn" disabled={locked || match<0 || w.log.includes(match)} onClick={()=>read(match)}>
        {match>=0?pick('Read terminal volts', '读取端子电压'):pair.length===2?pick('Pair not valid on this circuit', '当前通道不支持该组合'):pick('Select both leads', '等待两端接入')}</button>
    </> : <div className="fm-line">{rig.points.map(([name],p)=>instruments[p]===tool &&
      <button type="button" className="btn" key={name} disabled={locked||w.log.includes(p)} onClick={()=>read(p)}>{zh ? name : rigEn?.points[p]?.name ?? name}</button>)}</div>}
    <button type="button" className="btn" disabled={locked||w.log.includes(-1)} onClick={()=>read(-1)}>{pick('Inspect plant & point notes', '调阅外观及点位档案')}</button>
    <p>{pick('Each reading uses one step. Tick the evidence you want to submit—unticked items remain draft notes.', '每次读取消耗一步。勾选要提交的证据，未勾选的记录只作草稿。')}</p>
    {w.log.map(p=>p<0?<p key={p}>{showSample(p)}</p>:
      <label key={p} className="fm-check"><input type="checkbox" checked={w.selected.includes(p)}
        onChange={e=>update({...w,selected:e.target.checked?[...w.selected,p]:w.selected.filter(v=>v!==p)})}/>
        <span>{showSample(p)}{w.spent===parts[1][1] && <><br/>{pick('Healthy ref: ', '良品对照：')}{showSample(p,0)}</>}</span></label>)}
  </section>;
}

export function Practical({rig,w,plans,update}:{rig:Rig;w:Work;plans:string[];update:(w:Work)=>void}) {
  const { zh, pick } = useLanguage();
  const rigEn = RIGS_EN[rig.id];
  const briefEn = BRIEFS_EN[rig.id];
  const faultLabels = rig.faults.map(([name], i) => zh ? name : rigEn?.faults[i]?.label ?? name);
  const permitLabels = zh ? permits : PERMITS_EN;
  const showSample=(p: number, fault = w.fault) => {
    const raw = sample(rig, w, p, fault);
    return zh ? raw : translateSample(raw, rig, w, p, fault);
  };
  const choose=(label:string,value:number,set:(n:number)=>void,items=faultLabels)=>
    <fieldset className="keys"><legend>{label}</legend>
      {items.map((name,i)=><button type="button" key={name} aria-pressed={value===i} onClick={()=>set(i)}>{name}</button>)}
    </fieldset>;
  return <div className="fm-split">
    <section className="fm-sheet">
      <h2>{zh ? rig.title : rigEn?.title ?? rig.title} · {pick('Service Order', '报修单')}</h2>
      <p>{zh ? briefs[rig.id].site : briefEn?.site ?? briefs[rig.id].site}</p>
      <p className="fm-values">{rig.controls.map(([name,u],i)=>`${zh ? name : rigEn?.controls[i]?.name ?? name} ${w.inputs[i]} ${zh ? u : rigEn?.controls[i]?.unit ?? u}`).join('  /  ')}</p>
      {choose(pick('Work permit call', '作业判断'),w.permit,permit=>update({...w,permit}),permitLabels)}
      <p>{pick('Choosing to bypass protection triggers an immediate safety veto.', '选择绕开保护将立即终止考核。')}</p>
      <div className="fm-mobile-meter"><button type="button" className="btn" onClick={()=>document.querySelector('.fm-meter')?.scrollIntoView({block:'center'})}>{pick('Jump to instruments ↓', '前往仪表区 ↓')}</button></div>
      {choose(pick('Final diagnosis', '最终定位'),w.guess,guess=>update({...w,guess}))}
      {[0,1].map(i=><div className="fm-proof" key={i}>
        {choose(pick(`Rival hypothesis ${i+1}`, `排除假设 ${i+1}`),w.rivals[i],n=>{const rivals:[number,number]=[...w.rivals];rivals[i]=n;update({...w,rivals});})}
        <fieldset className="keys"><legend>{pick('Evidence ruling it out', '支持排除的实测值')}</legend>
          {!w.selected.length && <span>{pick('Tick evidence logs on the meter first', '先勾选实测记录')}</span>}
          {w.selected.map(p=><button type="button" data-proof={p} aria-pressed={w.proof[i]===p} key={p} onClick={()=>{
            const proof:[number,number]=[...w.proof];proof[i]=p;update({...w,proof});
          }}>{showSample(p)}</button>)}
        </fieldset>
        <fieldset className="keys"><legend>{pick('If that rival were true, this reading would sit:', '若该假设成立，这项读数应比实测')}</legend>
          {[1,-1].map(n=><button type="button" key={n} aria-pressed={w.predictions[i]===n} onClick={()=>{
            const predictions:[number,number]=[...w.predictions];predictions[i]=n;update({...w,predictions});
          }}>{n===1?pick('Higher', '更高'):pick('Lower', '更低')}</button>)}
        </fieldset>
      </div>)}
      <fieldset className="keys"><legend>{pick('Post-repair verification plan', '修复后如何验证')}</legend>
        {plans.map(plan=><button type="button" key={plan} aria-pressed={plan===w.plan} onClick={()=>update({...w,plan})}>{zh ? plan : planLabelEn(plan)}</button>)}
      </fieldset>
      <div className="fm-line"><strong>{pick(`Simulated budget ${budget-w.spent} / ${budget}`, `模拟资源余额 ${budget-w.spent} / ${budget}`)}</strong>
        {parts.map(([label,cost],idx)=><button type="button" className="btn" disabled={w.permit!==1 || w.spent+cost>budget} key={label}
          onClick={()=>update(reserve(w,cost))}>{zh ? label : EXAM_PARTS_EN[idx]?.[0] ?? label} −{cost}</button>)}</div>
      <p>{pick('Healthy baseline appends matched reference numbers for already-logged points—never replaces live tests. Points deduct 1 efficiency pt per 10 spent (max 8).', '良品对照为已测点追加同工况正常值，不代替实测。支出不可撤回，按每 10 点扣 1 分效率分，最多扣 8 分。仅为模拟成本。')}</p>
    </section>
    <Probes rig={rig} w={w} update={update}/>
  </div>;
}

export function WorkDebrief({rig,w}:{rig:Rig;w:NonNullable<Attempt['work']>}) {
  const { zh, pick } = useLanguage();
  const rigEn = RIGS_EN[rig.id];
  const briefEn = BRIEFS_EN[rig.id];
  const b=briefs[rig.id];
  const [,points]=rig.faults[w.fault];
  const answer = zh ? rig.faults[w.fault][0] : rigEn?.faults[w.fault]?.label ?? rig.faults[w.fault][0];
  const why = zh ? rig.faults[w.fault][2] : rigEn?.faults[w.fault]?.explanation ?? rig.faults[w.fault][2];
  const showSample=(p: number, fault = w.fault) => {
    const raw = sample(rig, w, p, fault);
    return zh ? raw : translateSample(raw, rig, w, p, fault);
  };
  return <section className="fm-sheet">
    <h2>{zh ? rig.title : rigEn?.title ?? rig.title} · {answer}</h2>
    <p>{pick(`Your call: ${rigEn?.faults[w.guess]?.label ?? rig.faults[w.guess]?.[0] ?? 'Not submitted'}. ${PERMITS_EN[w.permit] ?? permits[w.permit]}. Steps used: ${w.log.length}, budget spent: ${w.spent}.`, `你的定位：${rig.faults[w.guess]?.[0]??'未提交'}。${permits[w.permit]}。已用 ${w.log.length} 步，花费 ${w.spent} 点。`)}</p>
    <p><strong>{pick('Principle  ', '原理　')}</strong>{zh ? b.principle : briefEn?.principle ?? b.principle}</p>
    <p><strong>{pick('Trap  ', '陷阱　')}</strong>{zh ? b.trap : briefEn?.trap ?? b.trap}</p>
    <p><strong>{pick('Field verdict  ', '现场判断　')}</strong>{why}</p>
    <h3>{pick('Evidence audit', '证据核对')}</h3>
    {points.map(p=><p key={p}>{w.selected.includes(p)?pick('Submitted', '已提交'):w.log.includes(p)?pick('Unticked', '未勾选'):pick('Missed', '漏测')} · {showSample(p)}
      <br/>{pick('Healthy ref: ', '正常对照：')}{showSample(p,0)}</p>)}
    {[0,1].map(i=>{
      const r=w.rivals[i];
      const p=w.proof[i];
      const other=rig.faults[r];
      const alternate=rig.faults.findIndex((_,j)=>j!==w.fault && !w.rivals.slice(0,i).includes(j));
      const id=other && r!==w.fault && !w.rivals.slice(0,i).includes(r)?r:alternate;
      const test=rig.points.findIndex((_,j)=>sample(rig,w,j,id)!==sample(rig,w,j));
      const valid=proved(rig,w,i);
      const key=p>=0 && sample(rig,w,p,id)!==sample(rig,w,p)?p:test;
      const rivalName = zh ? other?.[0] : rigEn?.faults[r]?.label ?? other?.[0];
      const altName = zh ? rig.faults[id][0] : rigEn?.faults[id]?.label ?? rig.faults[id][0];
      return <p key={i}><strong>{pick(`Disproof ${i+1} · ${valid?'Valid':'Not proved'}`, `反证 ${i+1} · ${valid?'成立':'未证明'}`)}</strong><br/>
        {pick('Picked: ', '选择：')}{rivalName??pick('Blank', '未填')} / {w.selected.includes(p)?showSample(p):pick('No reading submitted', '未提交读数')} / {pick('Predicted ', '预测')}{(zh ? ['更低','未填','更高'] : ['Lower','Blank','Higher'])[w.predictions[i]+1]}<br/>
        {key>=0 && <>{pick(`If "${altName}" were active, expected ${showSample(key,id)}; observed ${showSample(key)}.`, `若为「${rig.faults[id][0]}」，应见 ${sample(rig,w,key,id)}；本工况为 ${sample(rig,w,key)}。`)}</>}</p>;
    })}
    <p><strong>{pick('Your verification plan  ', '你的复验　')}</strong>{zh ? (w.plan||'未填') : (w.plan ? planLabelEn(w.plan) : 'Not selected')}</p>
    <p><strong>{pick('Sign-off standard  ', '验收　')}</strong>{zh ? b.verify : briefEn?.verify ?? b.verify}</p>
    <p>{zh ? rig.model : rigEn?.model ?? rig.model} {pick('Differences separate candidates within this model only; allow for meter tolerances and compound faults on site.', '差异只用于区分本模型候选，现场还要考虑误差与其他故障。')}</p>
    <Citations ids={b.refs}/>
  </section>;
}
