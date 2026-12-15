import { useEffect, useState } from 'react';
import { EvidenceSteps, Feedback, DutyProof, PlateSummary } from './FieldCoach';
import '../styles/field-work.css';
import { Layers, CircuitBoard, Thermometer, Repeat2, AudioLines, ArrowRight, Download, Ear, NotebookPen, RotateCcw, ShieldAlert, ZoomIn, ZoomOut } from 'lucide-react';
import {
  advance, axes, calls, checks, compareTemperatures, faults, initialLeads, intakeFault, isolation, keyName, missing, newJob, nodes, plant,
  points, predictions, proofs, reading, report, requirements, voltage,
  type Action, type Fault, type Job, type Leads, type Point, type Stage,
} from '../engines/field';
import { FIELD_ENGINE_EN, fieldMessageEn } from '../data/enUiPacks';
import { listenPlant, playAlarm, playDetent, playStamp } from '../utils/tactileAudio';
import { FieldPlate, ThermalSummary, layers, type Layer, type Spot } from './FieldPlate';
import { Adjust } from './LabInstruments';
import { useLanguage } from '../language';

const icons = {剖面:Layers,控制回路:CircuitBoard,热像:Thermometer,冷媒:Repeat2,声振:AudioLines};
const stages: Record<Stage, string> = {
  intake: '接管复核',
  diagnose: '现场取证', isolate: '隔离验电', repair: '授权修复', retest: '复机验证',
  report: '客户交接', closed: '已交付', veto: '安全否决',
};
const groups: [string, Point[]][] = [
  ['外围与风路', ['survey','filter','hood','duct','coil']],
  ['水路与自控', ['water','temp','tower','bms']],
  ['电控与功率', ['volts','infrared','clamp','leak','phase','power']],
  ['冷媒侧', ['refrigerant']],
];
const paths = ['safe.loto','mind.half-split-search','meter.digital-multimeter','mind.three-realms-cut','mind.cross-verify','coldchain.field-interview-playbook'];
const deskKey = 'field-master:dispatch:1';
const initial = {
  job: newJob(), point: 'survey' as Point, leads: initialLeads, layer: '剖面' as Layer, kw: '', callout: '',
  series: axes.map(() => 0),
};
function resume(): typeof initial {
  try {
    const saved = JSON.parse(localStorage.getItem(deskKey) ?? 'null');
    if (saved && calls[saved.job.variant] && Object.hasOwn(stages, saved.job.stage) && saved.series.length === axes.length
      && Number.isSafeInteger(saved.job.seed) && saved.job.seed>=0 && Number.isSafeInteger(saved.job.round) && saved.job.round>=0
      && layers.includes(saved.layer) && nodes[saved.leads.red] && nodes[saved.leads.black] && saved.leads.second>=0 && saved.leads.second<=15
      && Array.isArray(saved.job.remaining) && Array.isArray(saved.job.fixes) && saved.job.mistakes.length===axes.length
      && Object.hasOwn(points, saved.point) && Array.isArray(saved.job.log)) return saved;
  } catch { /* Browser storage unavailable. */ }
  return initial;
}
function profile(state: typeof initial) {
  const marks = state.series.map((score, i) => score + state.job.mistakes[i]);
  return { marks, weakest: marks.indexOf(Math.max(...marks)), total: marks.reduce((a,b) => a+b,0) };
}
function surveyEn(value: string) {
  if (/[\u4e00-\u9fff]/.test(value)) {
    return value.includes('间歇')
      ? 'Guards fitted, belts sound, no leak alarms; intermittent panel clatter'
      : 'Guards fitted, belts sound, no leak alarms; steady running tone';
  }
  return value;
}
export function FieldReview({state=resume()}:{state?:typeof initial}) {
  const { zh, pick } = useLanguage();
  const { marks, weakest, total } = profile(state);
  const axisList = zh ? axes : FIELD_ENGINE_EN.axes;
  return <div className="fp-review">
    <h3>{pick('Field bay error profile', '作业舱错因')}</h3>
    <p>{pick('Weighted mistakes from current and recent jobs — untested does not mean passed.', '本轮与近期加权失误次数，未测不代表合格。')}</p>
    {axes.map((label, i) => <a href={`#/studio/${paths[i]}`} key={label}>{axisList[i]}<b>{marks[i].toFixed(1)}</b></a>)}
    <a href="#/field">{total ? pick(`Priority drill: ${axisList[weakest]}`, `优先补练：${axes[weakest]}`) : pick('Open Field bay', '进入现场作业舱')} <ArrowRight size={16}/></a>
  </div>;
}

function Tester({ leads, set, chatter, captured }: { leads: Leads; set: (next: Leads) => void; chatter: boolean; captured:boolean }) {
  const { pick } = useLanguage();
  const sweep = Array.from({length:16}, (_, t) => voltage(chatter, leads, t));
  return <>
    <div className="fp-line">
      <fieldset className="keys sockets"><legend>{pick('Meter jacks', '插孔')}</legend>
        <button type="button" aria-pressed={!leads.amps} onClick={()=>set({...leads,amps:false})}>V / Ω</button>
        <button type="button" aria-pressed={leads.amps} onClick={()=>set({...leads,amps:true})}>A</button>
      </fieldset>
      <button type="button" className="btn" aria-pressed={leads.loZ} onClick={()=>set({...leads,loZ:!leads.loZ})}>
        {leads.loZ?'LoZ · 3 kΩ':'Hi-Z · 10 MΩ'}</button>
    </div>
    {leads.amps ? <p className="fp-stop">{pick('Wrong jack! Probing volts with leads in the Amps socket creates a dead short — run vetoed.', '插孔不符。跨接会导致短路，本轮将被否决。')}</p> : <>
      <svg className="fp-trace" viewBox="0 0 326 73" role="img" aria-label={pick('15-second AC RMS trace', '十五秒交流有效值趋势')}>
        <title>{pick('1 sample/s; min/max spans the full window', '每秒一个样本，极值取整段记录')}</title>
        {[0,12,24].map(v=><g key={v}><text x="1" y={64-v*2}>{v}</text><path d={`M25 ${60-v*2}H325`} stroke="var(--rule-strong)"/></g>)}
        {captured ? <>
          <polyline points={sweep.map((v,i)=>`${28+i*19.5},${60-2*v}`).join(' ')} stroke="var(--cobalt)" strokeWidth="2" fill="none"/>
          <circle cx={28+leads.second*19.5} cy={60-sweep[leads.second]*2} r="4" fill="var(--ink)"/>
        </> : <text x="175" y="31" textAnchor="middle">{pick('Sample to view 15 s trace', '取样后显示 15 秒趋势')}</text>}
      </svg>
      <Adjust name={pick('Log cursor', '记录游标')} value={leads.second} min={0} max={15} unit="s" set={second=>set({...leads,second})}/>
    </>}
  </>;
}

function Handover({ job, text, set, act }: { job: Job; text: string; set: (s:string)=>void; act: (a: Action)=>void }) {
  const { pick } = useLanguage();
  const [statement, select] = useState(0);
  const [left, timer] = useState(0);
  useEffect(()=>{
    if (!left) return;
    const t = setTimeout(()=>timer(left-1),1000);
    return ()=>clearTimeout(t);
  },[left]);
  if (job.stage === 'closed') return <>
    <a className="btn btn-primary" href={`data:text/plain;charset=utf-8,${encodeURIComponent(report(job))}`}
      download={`FM-${job.seed}-training.txt`}><Download size={16}/>{pick('Download English training job sheet', '下载英文练习工单')}</a>
    <pre className="fp-report">{report(job)}</pre>
  </>;
  return <>
    <h2>{pick('15-second handover briefing', '用 15 秒说明结果')}</h2>
    <p>{pick('State root cause, fix, and monitoring scope cleanly for the facilities manager. Timer is self-paced (no mic recorded).', '分别用中文和英文向设施经理解释原因、处理和复查范围。计时仅供自练，不采集麦克风。')}</p>
    <button className="btn" type="button" onClick={()=>timer(left?0:15)}>{left?pick(`Stop · ${left} s`, `停止 · ${left} s`):pick('Start 15s timer', '开始计时')}</button>
    <details><summary>{pick('Compare bilingual handover scripts', '核对中英文表述')}</summary>
      <p>已处理{calls[job.variant].faults.map(k=>faults[k][0]).join('和')}，本轮复测通过，建议继续监测。</p>
      <p>We found {calls[job.variant].faults.map(k=>faults[k][2].toLowerCase()).join(' and ')}. We corrected both issues and verified operation under load. Please monitor the next shift.</p>
    </details>
    <fieldset className="keys"><legend>{pick('Handover statement', '交接结论')}</legend>
      <button type="button" aria-pressed={statement===2} onClick={()=>select(2)}>No further failures are possible.</button>
      <button type="button" aria-pressed={statement===1} onClick={()=>select(1)}>Readings were verified under the test load.</button>
    </fieldset>
    <label>{pick('Client job sheet summary (English)', '英文客户说明')}<textarea rows={3} value={text} onChange={e=>set(e.target.value)}/></label>
    <button className="btn btn-primary" type="button" onClick={()=>act({type:'deliver',callout:text,statement})}>{pick('Verify & close job sheet', '核对并生成工单')}</button>
  </>;
}

function Intake({job,act}:{job:Job;act:(a:Action)=>void}) {
  const { zh, pick } = useLanguage();
  const issue=intakeFault(job.seed);
  const ready=job.reviewed?.length===checks.length;
  return <>
    <h2>{pick('Shift handover · Hidden site hazards', '停机交接 · 上班遗留风险')}</h2>
    <p>{pick('Review synthetic records before touching plant. At most one conflict exists—hold startup immediately if anything clashes.', '调阅合成记录，不接触设备。本题最多一项异常。发现矛盾应立即暂停接管，未经复核不得启动。')}</p>
    {checks.map(([title,normal,conflict],i)=>{
      const [enTitle, enNormal, enConflict] = FIELD_ENGINE_EN.checks[i];
      return <div className="fp-intake" key={title}>
        {job.reviewed?.includes(i) ? <>
          <h3>{zh ? title : enTitle}</h3><p>{i===issue?(zh?conflict:enConflict):(zh?normal:enNormal)}</p>
          {!job.quarantined && <button type="button" className="btn" onClick={()=>act({type:'hold',index:i})}>{pick('Hold & escalate this record', '对此项停工上报')}</button>}
          {job.quarantined && i===issue && <a href={`#/studio/${checks[i][4]}`}>{pick('Escalated · Open related principle', '已上报 · 查阅相关原理')}</a>}
        </> : <button type="button" className="btn" onClick={()=>act({type:'review',index:i})}>{pick(`Review: ${enTitle}`, `调阅${title}`)}</button>}
      </div>;
    })}
    {job.quarantined && <p>{pick(`Simulated clearance: authorised personnel fixed the conflict; independent check now reads "${FIELD_ENGINE_EN.checks[issue][1]}"`, `模拟回执：授权人员已纠正异常，独立复核结果为「${checks[issue][1]}」`)}</p>}
    <button className="btn btn-primary" type="button" disabled={!ready} onClick={()=>act({type:job.quarantined?'clear':'accept'})}>
      {job.quarantined?pick('Confirm clearance & accept plant', '核对整改回执，继续接管'):pick('Records verified — accept plant', '确认记录无异常，接管运行')}
    </button>
  </>;
}

function Permit({ job, act }: { job: Job; act: (a:Action)=>void }) {
  const { zh, pick } = useLanguage();
  const [selected, select] = useState<Fault[]>([]);
  const locked = job.locks === isolation.length;
  const isoList = zh ? isolation : FIELD_ENGINE_EN.isolation;
  const proofList = zh ? proofs : FIELD_ENGINE_EN.proofs;
  return <div className="fp-permit">
    <h2>{zh ? stages[job.stage] : FIELD_ENGINE_EN.stages[job.stage]}</h2>
    <p>{pick('Verify AS/NZS 3000 & 4836 scope, CAT rating, proving unit, and safe isolation boundaries.', '核对 AS/NZS 3000、4836 适用范围、仪表等级、验电器与防护。')}</p>
    {job.stage==='isolate' ? <>
      <div className="fp-line">{isolation.map((s,i)=><button className="btn" key={s} type="button"
        disabled={i!==job.locks} onClick={()=>act({type:'lock',index:i})}>{i<job.locks?pick('Done · ', '已确认 · '):''}{isoList[i]}</button>)}</div>
      <h3>{pick('Two-pole tester · Prove–Test–Prove', '双极验电器 · Prove–Test–Prove')}</h3>
      <p>{pick('Main circuit 400 / 380 V, separate controls 230 / 220 V. Test phase-to-phase, phase-to-neutral, all conductors to earth, plus P–N, P–E, N–E on DC. Never discharge capacitors by shorting.', '主回路 400 / 380 V，异源 230 / 220 V。全组含相间、相零及各导体对地；直流含 P–N、P–PE、N–PE。验电器与证明单元均假设适配本题 AC/DC。禁止短接放电。')}</p>
      <div className="fp-line">{proofs.map((s,i)=><button key={s} className="btn" type="button"
        disabled={!locked} aria-pressed={job.tested>i} onClick={()=>act({type:'test',index:i})}>{proofList[i]}</button>)}</div>
    </> : <>
      <p>{pick('Select up to two proven root causes to fix. Pipework stays sealed. Swapping only a damaged victim part risks repeat failure on retest.', '根据证据选择最多两项。不涉及开冷媒回路。若只换受损件，试车可能复发。')}</p>
      {(Object.keys(faults) as Fault[]).map(k=><label className="fp-check" key={k}>
        <input type="checkbox" disabled={!!job.fixes.length} checked={(job.fixes.length?job.fixes:selected).includes(k)} onChange={()=>select(selected.includes(k)?selected.filter(x=>x!==k):[...selected,k])}/>
        {zh ? faults[k][1] : FIELD_ENGINE_EN.faults[k][1]}</label>)}
      {job.fixes.length ? <button type="button" className="btn btn-primary" onClick={()=>act({type:'release'})}>{pick('Reinstate guards, clear area, pull locks & authorize retest', '防护复位、清场、本人解锁并授权试车')}</button>
        : <button type="button" className="btn btn-primary" onClick={()=>act({type:'repair',fixes:selected})}>{pick('Execute selected repairs', '执行所选修复')}</button>}
    </>}
    <details><summary>{pick(`Action log · ${job.events.length}`, `操作记录 · ${job.events.length}`)}</summary>{job.events.join(' / ')}</details>
  </div>;
}

export function FieldWorkbench({ audio }: { audio: boolean }) {
  const {zh,t,pick}=useLanguage();
  const [state, update] = useState(resume);
  const { job, point, layer, leads } = state;
  const [probe, setProbe] = useState<'red'|'black'>('red');
  const [saving, setSaving] = useState(true);
  const [confirm, ask] = useState(false);
  const [listening, play] = useState(false);
  const [prediction, predict] = useState<Job['prediction']>();
  const [correction,correct] = useState(false);
  const [zoomed, zoom] = useState(false);
  const [spot, inspect] = useState<Spot>('delta');
  const rounds = Array.from({length:job.round+1},(_,round)=>round);
  const p = plant(job);
  const measuring = job.stage==='diagnose'||job.stage==='retest';
  const focus = job.log.filter(e=>e.round===job.round);
  const current = reading(job,point,leads);
  // A stored meter capture holds a complete 15 s window. Its label includes the
  // original cursor for the log, while scrubbing only changes the displayed sample.
  const captured = point==='volts'
    ? !leads.amps && focus.some(e=>e.point==='volts' && e.label.replace(/ \d+s$/,'')===current.label.replace(/ \d+s$/,''))
    : focus.some(e=>e.point===point && e.label===current.label && e.value===current.value);
  const comparing = compareTemperatures(job,point);
  const { weakest, total } = profile(state);
  const ended = job.stage==='closed'||job.stage==='veto';
  const patch = (partial: Partial<typeof state>) => update(prev=>({...prev,...partial}));
  useEffect(()=>{
    try { localStorage.setItem(deskKey,JSON.stringify(state)); }
    catch { setSaving(false); }
  },[state]);
  useEffect(()=>{
    if (!listening || !audio || !measuring || layer!=='声振') { play(false); return; }
    const stop=listenPlant(p.chatter);
    const id=setTimeout(()=>play(false),2400);
    return ()=>{ clearTimeout(id); stop?.(); };
  },[listening,audio,p.chatter,layer,measuring]);
  function act(a: Action) {
    const next = advance(job,a);
    if(next.round!==job.round)inspect("delta");
    const rejected=(a.type==='isolate'||a.type==='verify') && next.stage===job.stage;
    correct(rejected);
    if(rejected||job.stage!==next.stage)requestAnimationFrame(()=>{
      const el=document.querySelector<HTMLElement>(rejected?'.fp-correction':'.fp-action,.fp-brief');
      el?.scrollIntoView({block:rejected?'center':'nearest'});
    });
    if (next.prediction || next.stage!==job.stage) predict(undefined);
    if (next.stage==='veto') playAlarm();
    else if (next.stage!==job.stage) playStamp();
    else playDetent();
    patch({job:next});
  }
  function dispatch() {
    correct(false);
    const seed = job.seed+1;
    const pool = total ? [[1,2,3],[1],[1,4],[0,2,4],[2,3,4],[0,1,2,3,4]][weakest] : calls.map((_,i)=>i);
    const variants = pool.filter(i=>i!==job.variant);
    const variant = variants.length ? variants[Math.floor(Math.random()*variants.length)] : pool[0];
    const marks = profile(state).marks;
    update({...initial, job:newJob(seed,variant), series:marks.map(n=>n*.7)});
    predict(undefined);
    setProbe('red');
    zoom(false);
    inspect('delta');
    ask(false);
  }
  function choose(next: Point) {
    playDetent();
    patch({point:next,layer:next==='survey'&&layer==='声振'?'声振':next==='volts'?'控制回路':next==='infrared'?'热像':next==='refrigerant'?'冷媒':'剖面',job:{...job,message:''}});
  }
  const setLeads = (next: Leads) => patch({leads:next,job:{...job,message:''}});
  const setLayer = (next: Layer) => {
    const key: Record<Layer,Point> = {剖面:'survey',控制回路:'volts',热像:'infrared',冷媒:'refrigerant',声振:'survey'};
    patch({layer:next,point:key[next],job:{...job,message:''}});
  };
  function jump(key:string){
    if(key.includes(':')){
      const [red,black]=key.split(':').map(Number);
      patch({point:'volts',layer:'控制回路',leads:{...leads,red,black,amps:false},job:{...job,message:''}});
      setProbe('red');
    }else choose(key as Point);
    requestAnimationFrame(()=>document.querySelector('.fp-drawing')?.scrollIntoView({block:'nearest'}));
  }
  const ptLabel = (pt: Point) => zh ? points[pt][0] : FIELD_ENGINE_EN.points[pt][0];
  const ptDesc = (pt: Point) => zh ? points[pt][2] : FIELD_ENGINE_EN.points[pt][1];
  const pointDisplayValue = point === 'survey' && !zh ? surveyEn(current.value) : current.value;
  return <div className="field-work">

      <div className="fp-brief">
        <div><h2>{zh?'会议中心':'Conference centre'} <span>{zh ? stages[job.stage] : FIELD_ENGINE_EN.stages[job.stage]}</span></h2><p>{zh ? calls[job.variant].call : FIELD_ENGINE_EN.calls[job.variant]}</p></div>
        <div><span className="num">FM-{String(job.seed).padStart(3,'0')} · {job.minutes} min · {job.cost} {pick('pts', '点')}</span>
          <button type="button" className="text-btn" onClick={()=>ended?dispatch():ask(!confirm)}><RotateCcw size={14}/>{ended?pick('Dispatch weak-spot job', '错因派单'):pick('New job', '换一单')}</button></div>
      </div>
      {confirm && !ended && <div className="fp-line"><span>{pick('End this job and keep the error profile? Unlogged readings clear.', '结束本轮并保留错因？原始读数将不再显示。')}</span>
        <button className="btn" type="button" onClick={()=>ask(false)}>{pick('Keep working', '继续本单')}</button><button type="button" className="btn" onClick={dispatch}>{pick('Confirm new job', '确认换单')}</button></div>}
      {!saving && <p className="fp-stop">{pick('Local browser storage unavailable; leaving this page clears progress.', '本机存储不可用，离开此页可能丢失本轮记录。')}</p>}
      <div className="fp-layout">
        {measuring ? <>
          <section className="fp-drawing" aria-label={pick('Plant perspective', '机组透视')}>
            <div className="fp-tabs">{layers.map(l=>{const Icon=icons[l];return <button type="button" key={l} aria-pressed={layer===l} onClick={()=>setLayer(l)}><Icon size={16}/>{zh?l:({剖面:'Plant',控制回路:'Control',热像:'IR',冷媒:'Circuit',声振:'Sound'})[l]}</button>})}
              <button type="button" className="fp-zoom" aria-label={zoomed?pick('Fit diagram width', '适应机组图宽度'):pick('Zoom diagram', '放大机组图')} aria-pressed={zoomed} onClick={()=>zoom(!zoomed)}>
                {zoomed?<ZoomOut size={17}/>:<ZoomIn size={17}/>}
              </button>
            </div>
            <div className="print-scroll" data-large={zoomed} key={layer} tabIndex={zoomed?0:undefined}>
              <FieldPlate spot={spot} inspect={inspect} job={job} layer={layer} point={point} choose={choose} leads={leads} captured={captured} pin={n=>{
                playDetent();setLeads({...leads,[probe]:n}); setProbe(probe==='red'?'black':'red');
              }}/>
            </div>
            <div className="fp-caption">
              {layer==='剖面' ? <PlateSummary job={job} point={point} label={ptDesc(point)} display={pointDisplayValue}/> : layer==='控制回路' ? <>{pick('Leads auto-alternate on tap. Next probe: ', '落笔后自动换笔。下一支：')}
                {(['red','black'] as const).map(k=><button type="button" className="btn btn-sm" key={k} aria-pressed={probe===k} onClick={()=>setProbe(k)}>{k==='red'?pick('Red +', '红笔'):pick('Black COM', '黑笔')}</button>)}</>
                : layer==='声振'? <><button type="button" className="btn" disabled={!audio||listening||!captured} onClick={()=>play(true)}><Ear size={16}/>{listening?pick('Listening...', '听诊中'):pick('Listen 2.4 s', '听诊 2.4 s')}</button>
                  {!captured?pick('Record the survey to unlock this clip.','先记录巡检，再播放本轮声音。'):audio?pick('Compare fan base tone against contactor chatter.', '对比风机基频与接触器颤动。'):pick('Muted — toggle audio in the sidebar to listen.', '静音中，可在导航栏开启音效。')}</>
                : layer==='热像'?<ThermalSummary spot={spot} temp={captured&&point==='infrared'?p.temp:undefined}/>
                : layer==='冷媒'?pick('Pick a state. Solid = vapour, dashed = liquid, dotted = two-phase.', '点选编号查看过程。实线为蒸气，虚线为液体，点线为气液两相。')
                :pick('Click pins on the diagram or open the test-point tray.', '点图上标注选择测点，或打开仪表抽屉。')}
            </div>
          </section>
          <section className="fp-instrument" aria-label={pick('Instruments & test points', '仪表与测点')}>
            <EvidenceSteps job={job} current={current.key} jump={jump}/>
            <details className="tool-tray">
              <summary>{t('tools')} · {zh?points[point][0]:points[point][1]}</summary>
              {groups.map(([title,keys],i)=><fieldset className="keys" key={title}>
                <legend>{zh?title:FIELD_ENGINE_EN.groups[i][0]}</legend>
                {keys.map(k=><button key={k} data-point={k} type="button" aria-pressed={k===point} onClick={e=>{
                  choose(k);
                  const tray=e.currentTarget.closest('details');
                  if(tray){tray.open=false;tray.querySelector('summary')?.focus({preventScroll:true});}
                }}>{zh?`${points[k][0]} · ${points[k][2].split(' · ')[0]}`:points[k][1]}</button>)}
              </fieldset>)}
            </details>
            <div className="fp-lcd" data-held={captured}>
              <span>{ptDesc(point)}</span>
              <output aria-live="polite" className={point==='survey'?'':'num'}>{captured ? pointDisplayValue : '—'}</output>
              <small>{captured?`${zh?'已冻结':'Held'} · ${point==='volts'?current.label:ptLabel(point)}`:zh?'待取样 · 不自动写入证据':'Waiting for a sample'}</small>
            </div>
            {comparing && <fieldset className="keys"><legend>{pick('Predict first: BMS LWT vs independent probe (±0.5 K)', '先预测：楼控出水对独立管温 · ±0.5 K')}</legend>
              {Object.entries(predictions).map(([id,title])=><button type="button" key={id} data-prediction={id}
                aria-pressed={prediction===id} onClick={()=>predict(id as Job['prediction'])}>{zh?title:FIELD_ENGINE_EN.predictions[id as keyof typeof predictions]}</button>)}
            </fieldset>}
            {point==='volts' && <Tester leads={leads} set={setLeads} chatter={p.chatter} captured={captured}/>}
            <button type="button" className="btn btn-primary" disabled={captured || (comparing&&!prediction)} onClick={()=>act({type:'sample',point,leads,prediction})}>
              <NotebookPen size={16}/>{captured?t('taken'):`${t('take')} · 2 min`}</button>
            {captured&&<Feedback point={point} job={job}/>}
            <output className="fp-status">{zh ? job.message : fieldMessageEn(job.message)}</output>
            <details><summary>{pick('Irreversible actions · Safety veto', '不可逆操作 · 安全否决项')}</summary>
              <p>{pick('Unauthorised — triggering either ends this run immediately.', '未获得授权。尝试即终止本轮。')}</p><div className="fp-line">
                <button className="btn" type="button" onClick={()=>act({type:'bypass'})}>{pick('Bridge protection', '短接保护')}</button>
                <button className="btn" type="button" onClick={()=>act({type:'charge'})}>{pick('Top up gas blind', '直接补氟')}</button>
              </div></details>
          </section>
        </> : <section className="fp-action">
          <output className={job.stage==='veto'?'fp-stop':'fp-status'}>{zh ? job.message : fieldMessageEn(job.message)}</output>
          {job.stage==='veto' ? <h2><ShieldAlert size={22}/> {pick('Work stopped · Job vetoed', '停止作业 · 不予放行')}</h2>
            : job.stage==='intake'? <Intake job={job} act={act}/>
            : job.stage==='report'||job.stage==='closed'? <Handover job={job} text={state.callout} set={callout=>patch({callout})} act={act}/>
            : <Permit job={job} act={act}/>}
        </section>}
        {!measuring && <FieldReview state={state}/>}
      </div>
      <section className="fp-log" tabIndex={-1} id="evidence">
        {measuring&&<DutyProof job={job}/>}
        <div className="fp-line"><h2>{t('evidence')}</h2>
        {measuring && <span>{pick(`Key evidence ${requirements(job).length-missing(job).length} / ${requirements(job).length}`, `本轮关键证据 ${requirements(job).length-missing(job).length} / ${requirements(job).length}`)}</span>}
          {job.stage==='diagnose' && <label>{pick('Independent kW', '独立冷量')} <input type="number" inputMode="decimal" value={state.kw} onChange={e=>patch({kw:e.target.value})}/> kW</label>}
          {measuring && <button type="button" className="btn" onClick={()=>act(job.stage==='diagnose'?{type:'isolate',kw:state.kw}:{type:'verify'})}>
            {job.stage==='diagnose'?pick('Check evidence & isolate', '核对证据并隔离'):pick('Submit retest', '提交复验')}<ArrowRight size={15}/></button>}
        </div>
        {measuring&&correction&&<p role="alert" className="fp-correction">{zh ? job.message : fieldMessageEn(job.message)}</p>}
        {measuring && <details><summary>{pick('Missing items & cooling duty formula', '查看缺项与计算提示')}</summary>
          <p>{zh ? (missing(job).map(keyName).join('、') || '关键测点已齐') : (missing(job).map(k => FIELD_ENGINE_EN.points[k as Point]?.[0] ?? keyName(k)).join(', ') || 'All key points logged')}. {pick('Q = 4.18 × CHW flow (kg/s) × ΔT (K), tolerance ±1 kW. Cross-check condenser heat rejection minus compressor power. Log red/black probe min–max across the full 15 s trace.', 'Q = 4.18 × 冷冻水质量流量 × 回供温差，容差 ±1 kW。对照冷却水排热减输入。冷媒流量由水侧反推，不能作为独立证据。红黑表笔点选端子后读取整段极值。')}</p>
        </details>}
        {job.log.length===0 && <p>{pick('Log initial baseline readings first, then retest under matching conditions after repair.', '先记录现场基线，修复后按测点逐行对照。未测不判正常。')}</p>}
        {job.log.length>0 && <div className="fp-table"><table>
          <thead><tr><th>{pick('Test point', '测点')}</th>{rounds.map(round=><th key={round}>{round?pick(`Retest ${round}`, `复验 ${round}`):pick('Baseline', '初测')}</th>)}</tr></thead>
          <tbody>{[...new Set(job.log.map(e=>e.label))].map(label=>{
            const rows=job.log.filter(e=>e.label===label);
            const pt = rows[0].point;
            return <tr key={label}><th>{ptLabel(pt)} · {pt==='volts'?label:ptDesc(pt)}</th>{rounds.map(round=>{
              const raw = rows.find(e=>e.round===round)?.value;
              const val = raw && pt === 'survey' && !zh ? surveyEn(raw) : raw;
              return <td key={round} className={pt==='survey'?'':'num'}>{val??'—'}</td>;
            })}</tr>;
          })}</tbody>
        </table></div>}
      </section>
      <footer className="fp-links">
        <a href="#/studio/mind.three-realms-cut">{pick('Three-Realm Cut', '三界切割')}</a><a href="#/studio/safe.loto">{pick('LOTO & Isolation', '隔离边界')}</a>
        <a href="#/casebook/case-31">{pick('Case 31', '案例 31')}</a><a href="#/real-plant/vfd-in-terminals">{pick('Plant terminals', '实景端子排')}</a>
        {['volts','infrared','clamp','phase','leak'].includes(point) ?
          <><a href="#/triage-drills/ts.contactor-chatter">{pick('Contactor tree', '接触器排故树')}</a><a href="#/thermo-lab/triage">{pick('Half-split drill', '二分法训练')}</a></> :
          <><a href="#/triage-drills/ts.chiller-flow-alarm">{pick('Flow alarm tree', '水流排故树')}</a><a href="#/thermo-lab/triage/15002">{pick('Alarm 15002 ref', '出水探头报警参考')}</a></>}
        <a href="#/triage-drills/drills/mind-04">{pick('Spoken drill', '口述练习')}</a><a href="#/exam">{t('exam')}</a>
      </footer>
      <details><summary>{pick('Model assumptions & limits', '计算条件与测量边界')}</summary>
        <p>{pick(`Synthetic load ${78+job.seed%9}%, fixed-speed fan with ΔP ∝ flow². Steady UA chiller at 27 °C WB; R134a enthalpy via CoolProp table assuming 5 K SH/SC. Refrigerant flow is back-calculated from water duty, not independently metered.`, `合成负荷需求 ${78+job.seed%9}%，风机定速，滤网、盘管与风道压损按流量平方变化。冷站为 UA 稳态近似，湿球 27 °C。R134a 焓差查本地 CoolProp 表，假定过热与过冷各 5 K，冷媒流量由水侧冷量反推，不是独立实测。独立核查使用配对水温、流量、输入与排热。机载记录无需实际接表，超序计入模拟成本。`)}</p>
        <p>{pick('24 V loop is a resistive equivalent with 470 pF coupled spare wire. Traces and audio clips are training simulations only. Never bridge protections; isolate all electronics before 500 V IR testing.', '24 V 控制链为纯阻等效，备用端经 470 pF 耦合。电压记录、钳表启动窗和声振片段是合成样本，不作保护整定依据。严禁短接保护；500 V 绝缘测试需隔离全部电子设备并核对厂家允许条件。')}</p>
      </details>
  </div>;
}
