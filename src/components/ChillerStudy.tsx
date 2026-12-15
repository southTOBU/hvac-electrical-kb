import {lazy,Suspense,useEffect,useState} from 'react';
import {useLanguage} from '../language';
import {type Course,type FieldUnit,type Study,areaFor,observed,practiceHref,root} from '../data/study';
import {tasks} from './FieldCover';
import {PracticeStrip} from './PracticeStrip';
import {Legend,Metrics,ReferenceSheet} from './StudyPanels';
import {SectionPlate} from './SectionPlate';
import {SiteReadings} from './SiteReadings';
import '../styles/model-desk.css';

const ScanStage=lazy(()=>import('./ScanStage'));
const key=()=>location.hash.split('/')[4]??'';
export function ChillerStudy({unit,index,course}:{unit:FieldUnit;index:Study;course:Course|null}){
 const {pick:p}=useLanguage();
 const [item,show]=useState(key);
 const [locationId,remember]=useState('overview');
 const [reading,retain]=useState(()=>course?.points.find(v=>v.id===key())?.id??areaFor(course,key())?.q.id??'p03-04');
 const isC=unit.slug==='centrifugal';
 const [step,practice]=useState(()=>{const i=tasks.findIndex(t=>t[0]===item);return i<0?(isC?0:3):i});
 const tabs=[['scan',p('Explore','实拍模型')],['principle',p('How it works','动态剖面')],['drawing',p('Drawings','原厂图例')],...(course?[['readings',p('Panel log','屏显读数')]]:[]),['coverage',p('Coverage','模型与覆盖')]];
 const tab=tabs.find(t=>t[0]===item)?.[0]??(course?.points.some(pt=>pt.id===item)?'readings':item==='rotors'?'principle':'scan');
 const isAnchor=(id:string)=>observed(unit).some(pt=>pt.id===id)||!!(course&&Object.hasOwn(course.ports,id))||!!areaFor(course,id);
 const focus=isAnchor(item)?item:item==='water'?'ECW':item==='reference'?'cabinet':locationId;
 const linked=course && Object.hasOwn(course.ports,focus)?course.ports[focus].field:areaFor(course,focus)?.q.id;
 const current=tab==='scan'?linked??reading:reading;
 useEffect(()=>{
   const change=()=>{
     show(key());
     if(course?.points.some(v=>v.id===key()))retain(key());
     const i=tasks.findIndex(t=>t[0]===key());
     if(i>=0)practice(i);
   };
   window.addEventListener('hashchange',change);
   return ()=>window.removeEventListener('hashchange',change);
 },[course]);
 function choose(id:string){
   remember(isAnchor(id)?id:focus);
   retain(course?.points.find(pt=>pt.id===id)?.id??areaFor(course,id)?.q.id??current);
   const next=id==='readings'?current:id==='scan'?focus:id;
   history.replaceState(null,'',practiceHref(unit.slug,next));show(next);
 }
 return <section className="fm-desk">
  <div className="fm-nav">
    <nav aria-label={p('Machine','切换机组')}>{index.units.map(u=><a key={u.id} aria-current={unit===u?'page':undefined} href={'#/field/models/'+u.slug}>{u.slug==='screw'?p('Screw','螺杆式'):p('Centrifugal','离心式')} <span className="num">{u.id}</span></a>)}</nav>
    <nav aria-label={p('Study view','学习视图')}>{tabs.map(([v,name])=><button type="button" key={v} data-view={v} aria-pressed={tab===v} onClick={()=>choose(v)}>{name}</button>)}</nav>
  </div>
  {tab==='scan'&&<div className="fm-grid">
   <Suspense fallback={<output>{p('Loading renderer…','正在加载渲染器…')}</output>}><ScanStage unit={unit} course={course} focus={focus} choose={choose}/></Suspense>
   <Legend unit={unit} course={course} focus={focus} choose={choose}/>
  </div>}
  {tab==='coverage'&&<Metrics unit={unit} course={course}/>}
  {tab==='principle'&&<SectionPlate slug={unit.slug}/>}
  {tab==='drawing'&&<ReferenceSheet index={index} unit={unit} focus={focus} choose={choose}/>}
  {tab==='readings'&&course&&<SiteReadings course={course} initial={course.points.find(v=>v.id===item)?.id??current}
   onReading={id=>{retain(id);history.replaceState(null,'',practiceHref(unit.slug,id))}}
   selectPort={id=>{choose(id);window.scrollTo({top:0})}}/>}
  <div className="fm-links">
    {course&&<a href={root+'teaching.html#lesson/1/p03-04'} target="_blank" rel="noreferrer">{p('9 lessons · ZH','九节实拍课')} ↗</a>}
    {['observed','viewer'].map((key,i)=><a key={key} href={root+unit.assets3d.find(x=>x.id===key)?.path} target="_blank" rel="noreferrer">{i?p('3DGS + fill','增强 3DGS'):p('Original 3DGS','实拍 3DGS')} ↗</a>)}
    <a href={root+'mesh.html#'+unit.slug} target="_blank" rel="noreferrer">{p('Inspect & export · ZH','拾取与导出标注')} ↗</a>
    <a href="#/field/fluid">{p('Water circuit','水路仪表台')} →</a>
    <a href="#/thermo-lab/gauges">{p('Pressure–enthalpy','压焓图')} →</a>
  </div>
  <PracticeStrip step={step} key={step} go={v=>{choose(v);window.scrollTo({top:0})}}/>
 </section>
}
