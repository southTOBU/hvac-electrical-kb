import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, Crosshair, Search } from 'lucide-react';
import { type Course, type Point, areaNames, portNames, root } from '../data/study';
import { useLanguage } from '../language';
import './SiteReadings.css';

const terms: Record<string,string> = {
 ST_CNT12:'Starts in 12 hours',C_STARTS:'Compressor starts',COMP_HRS:'Compressor hours',SRV_HRS:'Hours since service',
 spst_tim:'Stop to start timer',stst_tim:'Start to start timer',oilb_dur:'Accumulated lubrication time',oils_dur:'Accumulated oil storage time',
 ECW:'Entering chilled water',LCW:'Leaving chilled water',ECDW:'Entering condenser water',LCDW:'Leaving condenser water',
 HR_EWT:'Heat recovery inlet',HR_LWT:'Heat recovery outlet',EVAP_SAT:'Saturated evaporating temperature',EVAP_T:'Evaporator liquid temperature',
 evap_app:'Evaporator approach',cond_app:'Condenser approach',COND_SAT:'Saturated condensing temperature',DGT:'Discharge temperature',
 DSH:'Discharge superheat',MTRB_OIL:'Thrust bearing oil outlet',MTRB:'Thrust bearing',MTRB1:'Low-speed motor bearing',
 MTRB2:'Low-speed compressor bearing',MTRB3:'High-speed motor bearing',MTRB4:'High-speed compressor bearing',
 MTRW1:'Motor winding 1',MTRW2:'Motor winding 2',MTRW3:'Motor winding 3',OILT_SMP:'Oil sump temperature',OILT_DIS:'Oil supply temperature',
 LIFT_A:'Actual lift',LIFT_1:'Diffuser high surge line ΔT',LIFT_2:'Diffuser low surge line ΔT',R_RESET:'Remote reset',
 PGC_SUCT:'Purge compressor suction',CBH1_T:'Stage 1 bearing',CBH2_T:'Stage 2 bearing',CHWS_T:'Header supply',CHWR_T:'Header return',
 BRGI_SAT:'Bearing feed saturation',PGINTMP:'Purge inlet',EVAP_P:'Evaporator pressure',COND_P:'Condenser pressure',ECON_P:'Economiser pressure',
 OILP_DIS:'Oil supply pressure',OILP_SMP:'Oil sump pressure',OIL_PD:'Oil differential pressure',pd_off:'Oil/refrigerant differential offset',
 DIFF_P:'Variable diffuser pressure',HEAD_P:'Head reference',BRGI_P:'Bearing inlet pressure',BRGO_P:'Bearing outlet pressure',
 REF_PD:'Bearing differential pressure',PUMPO_P:'Refrigerant pump outlet',PUMPI_P:'Refrigerant pump inlet',PUMP_PD:'Refrigerant pump differential',
 AMPS_P:'Motor load current',GV1_ACT:'Guide vane position',setpoint:'Temperature setpoint',
 'p09-14':'Mode and status','p09-15':'Unit status','p09-16':'Controller date','p09-17':'Controller time',
};
const english = (q:Point)=>terms[q.ref.tag??'']??terms[q.id]??q.label;
const num = (i:number)=>String(i).padStart(2,'0');
const labelled = (q:Point)=>q.ref.tag && q.ref.tag!=='—'?q.ref.tag:'';
const includes = (q:Point,query:string)=>[q.id,q.label,q.raw,q.unit,labelled(q),english(q)].join(' ').toLowerCase().includes(query);

function revealPhoto(pane:HTMLDivElement|null){
 if(!pane)return;
 const inset=Number.parseFloat(getComputedStyle(pane).scrollMarginTop)||0;
 const photo=pane.querySelector('.sr-window')?.getBoundingClientRect();
 if(pane.getBoundingClientRect().top<inset || (photo && photo.bottom>innerHeight-inset)){
  pane.scrollIntoView({block:'start'});
 }
}

type SiteProps={course:Course;initial:string;selectPort:(tag:string)=>void;onReading?:(id:string)=>void};
export function SiteReadings({course,initial,selectPort,onReading}:SiteProps){
 const {pick:p,zh,mode}=useLanguage();
 const [chosen,choose]=useState(initial);
 const [query,search]=useState('');
 const [failed,setFailed]=useState('');
 const [zoomed,zoom]=useState(false);
 const viewport=useRef<HTMLDivElement>(null);
 const list=useRef<HTMLDivElement>(null);
 const pane=useRef<HTMLDivElement>(null);
 const input=useRef<HTMLInputElement>(null);
 const {points,photos}=course;
 const filter=query.trim().toLowerCase();
 const rows=filter?points.filter(q=>includes(q,filter)):points;
 const point=rows.find(q=>q.id===chosen)??rows[0];
 const photo=photos.find(f=>f.id===point?.photo);
 const tag=point && labelled(point);
 const port=tag && Object.hasOwn(course.ports,tag)?tag:'';
 const area=point && course.areas[point.zone];
 const title=(q:Point)=>p(q.photo===9 && labelled(q)==='OILT_SMP'?'Oil temperature':english(q),q.label);
 const screen=(id:number)=>id===9?p('Overview','机组总览'):id===1?p('Run time','运行时间'):
  id<7?p(`Temperature ${id-1}/5`,`温度 ${id-1}/5`):p(`Pressure ${id-6}/2`,`压力 ${id-6}/2`);
 const peer=tag && points.find(q=>q.id!==point.id && labelled(q)===tag && q.photo!==point.photo);
 useLayoutEffect(()=>{
   choose(initial);
   search('');
   revealPhoto(pane.current);
 },[initial]);
 useEffect(()=>{
   const el=list.current;
   const current=el?.querySelector<HTMLElement>('[aria-pressed=true]');
   if(!el || !current || !point?.id)return;
   if(filter && !includes(point,filter))return;
   const y=current.offsetTop-el.scrollTop;
   if(y<0 || y+current.offsetHeight>el.clientHeight)
    el.scrollTop=current.offsetTop-(el.clientHeight-current.offsetHeight)/2;
 },[point,filter]);
 useEffect(()=>{
   const el=viewport.current;
   if(!el || !zoomed || !point)return;
   function centre(){
     if(!el)return;
     const [x,y,w,h]=point.box;
     el.scrollLeft=(x+w/2)*el.scrollWidth-el.clientWidth/2;
     el.scrollTop=(y+h/2)*el.scrollHeight-el.clientHeight/2;
   }
   const sizing=new ResizeObserver(centre);
   sizing.observe(el);
   centre();
   return ()=>sizing.disconnect();
 },[zoomed,point]);
 function locate(q:Point,showPhoto=false){
   choose(q.id);
   onReading?.(q.id);
   if(!rows.includes(q))search('');
   if(showPhoto)revealPhoto(pane.current);
 }
 return <section className="site-readings" aria-label={p('Controller records','面板读数')}>
  <div className="sr-layout">
   <header className="sr-find">
    <label><Search size={17} aria-hidden="true"/>
     <input ref={input} type="search" value={query} onChange={e=>search(e.target.value)}
      placeholder={p('Name, tag or value','查找名称、代号或读数')} aria-label={p('Search readings','搜索面板读数')}/>
     <output className="num">{rows.length}/{points.length}</output>
    </label>
   </header>
   <div ref={list} className="sr-index">
    {rows.map(q=><button key={q.id} type="button" className="sr-row" data-id={q.id} aria-pressed={point.id===q.id} onClick={()=>locate(q,true)}>
     <span className="sr-code num">{num(q.photo)}</span>
     <span>{title(q)}<small>{labelled(q)}{mode==='dual'&&<span lang="zh-CN"> {q.label}</span>}</small></span>
     <span className="sr-value num">{q.raw} <small>{q.unit}</small></span>
    </button>)}
   </div>
   {point && photo ? <div className="sr-pane" ref={pane}>
    <div className="sr-tabs">
     {photos.map(f=><button key={f.id} type="button" className="num" data-photo={f.id}
      title={screen(f.id)} aria-label={`${num(f.id)} · ${screen(f.id)}`} aria-pressed={f.id===photo.id}
      onClick={()=>{
       const first=rows.find(q=>q.photo===f.id)??points.find(q=>q.photo===f.id);
       if(first)locate(first);
      }}>{num(f.id)}</button>)}
    </div>
    <div className="sr-window" ref={viewport} data-zoomed={zoomed}><div className="sr-frame">
     {failed===photo.file?<p role="alert">{p('Photo unavailable. The readings are still listed.','照片暂时无法显示，可继续核对读数。')}</p>:<>
      <img key={photo.id} width="1800" height="1350" src={`${root}lesson/${photo.file}`} alt={screen(photo.id)} onError={()=>setFailed(photo.file)}/>
      {points.filter(q=>q.photo===photo.id).map(q=>{
       const [x,y,w,h]=q.box;
       return <button key={q.id} type="button" data-hit={q.id} title={title(q)} aria-label={`${title(q)} · ${q.raw} ${q.unit}`}
        aria-pressed={q.id===point.id} onClick={()=>locate(q)}
        style={{left:`${x*100}%`,top:`${y*100}%`,width:`${w*100}%`,height:`${h*100}%`}}/>;
      })}
     </>}
    </div></div>
    <div className="sr-caption"><span>{num(photo.id)} · {screen(photo.id)}</span>
     <button type="button" className="sr-zoom" aria-pressed={zoomed} onClick={()=>zoom(!zoomed)}>
       {zoomed?p('Show full photo','查看整张照片'):p('Enlarge selected reading','放大选中读数')}
     </button></div>
    <div className="sr-detail" aria-live="polite">
     <div className="sr-title">
      <div><h3>{title(point)}</h3>
       <span className="num">{tag || point.id}</span> {!zh && <span lang="zh-CN">{point.label}</span>}</div>
      <strong className="num">{point.raw} <small>{point.unit}</small></strong>
     </div>
     {photo.id===9 && tag && <p>{p('Field inferred from the manufacturer’s legend.','字段名称按厂家图例推读。')}</p>}
     <p><b>{p('Meaning','读数含义')}</b> <span lang="zh-CN">{point.note}</span></p>
     <p><b>{p('Limits','判断边界')}</b> <span lang="zh-CN">{point.caution}</span></p>
     {peer && <p className="sr-peer">
      <button type="button" onClick={()=>locate(peer,true)}>{p('Same tag in photo','同代号见图')} {num(peer.photo)} ↗</button>
      {p('Different snapshots. Keep calculations on one screen.','两张照片拍摄时刻未对齐，计算时限用同一画面。')}
     </p>}
     {port && <p>{p(portNames[port],course.ports[port].note)} {p('Pipe connection only. Probe position unverified.','仅定位接管。探头安装位置待证实。')}</p>}
     {!port&&!area&&<p className="sr-no-site">{p('System or optional field. No verified surface for this record.','系统或选配字段。缺少可核实的位置，暂不在机身标点。')}</p>}
     <div className="sr-actions">
      {area&&!port&&<button type="button" className="sr-area" onClick={()=>selectPort('area-'+point.id)}>
       <Crosshair size={17}/>{p('View in 3D','看实拍区域')} · {p(areaNames[point.zone],area.label)}</button>}
      {port&&photo.id===2&&<a className="sr-calc" href={'#/field/fluid/'+point.id}>{p('Calculate ΔT from photo 02','用第 02 屏算温差')} →</a>}
      {port && <button type="button" className="sr-port" onClick={()=>selectPort(port)}>
       <Crosshair size={17}/>{p('Locate port in 3D','在实拍模型看水口')}</button>}
      <a href={`${root}teaching.html#point/${point.id}`} target="_blank" rel="noreferrer">{p('Full lesson','查看完整讲解')} <ArrowUpRight size={16}/></a>
      <button type="button" className="sr-back" onClick={()=>{input.current?.focus();input.current?.scrollIntoView({block:'center'})}}>
       {p('Back to search','返回查找')}</button>
     </div>
    </div>
   </div> : <div className="sr-empty"><output>{p('No matching field. Try ECW or oil.','没有匹配的字段。试试 ECW 或油压。')}</output>
    <button className="btn" type="button" onClick={()=>{search('');input.current?.focus()}}>{p('Show all','显示全部')}</button></div>}
  </div>
 </section>;
}
