import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, Check, ChevronDown, CircleCheck, ListTree, Search, X } from 'lucide-react';
import { articles, contents, DOMAIN_EN, filterKpsByTrack, folders, KP_BY_ID, volumes } from '../data/contentStore';
import { useLanguage } from '../language';
import type { KnowledgePoint, TrackFilter } from '../types';
import '../styles/learning-map.css';

interface BlueprintGraphProps {
  selectedKpId: string;
  readKps: Set<string>;
  trackFilter: TrackFilter;
  onFocusKp: (kpId:string)=>void;
  onOpenKpArticle: (kpId:string)=>void;
}
const chapter = Object.fromEntries(folders.flatMap(f=>f.topics.map(k=>[k.id,f] as const)));
const code = Object.fromEntries(folders.flatMap(f=>f.topics.map((k,i)=>[k.id,f.code+'.'+String(i+1).padStart(2,'0')])));
const labels:Record<string,string>={safe:'安全隔离与接地',meter:'仪表规范',mind:'排故心法',ts:'排故方法',fund:'电工基础',prot:'配电保护',motor:'电机',comp:'压缩机电气',ctrl:'控制元件',draw:'识图',inv:'变频驱动',sens:'传感与通信',bas:'楼宇控制',ref:'制冷循环与阀件',craft:'管路与调试',chiller:'冷机与水力',air:'风系统与末端',vrf:'多联机',coldchain:'商超与冷库'};
interface MapReturn { mapId:string; lessonId:string; scrollY:number }
function pendingMapReturn(mapId:string):MapReturn|null {
  const value=window.history.state?.studyOrder as MapReturn|undefined;
  return value?.mapId===mapId&&typeof value.lessonId==='string'&&Number.isFinite(value.scrollY)?value:null;
}
function sequence(id:string){
  const seen=new Set<string>(), order:string[]=[];
  function put(k:string){
    if(seen.has(k))return;
    seen.add(k);
    KP_BY_ID[k].prereqs.forEach(put);
    order.push(k);
  }
  put(id);
  return order;
}
export function BlueprintGraph({selectedKpId,readKps:read,trackFilter,onFocusKp,onOpenKpArticle:open}:BlueprintGraphProps){
  const {zh,pick}=useLanguage();
  const [returning]=useState(()=>pendingMapReturn(selectedKpId));
  const [query,setQuery]=useState('');
  const [scope,filter]=useState('all');
  const [expanded,toggle]=useState(false);
  const [branchPage,setBranchPage]=useState(0);
  const [trail,history]=useState<string[]>([]);
  const [planOpen,setPlanOpen]=useState(()=>Boolean(returning));
  const lessonEntryScroll=useRef<number|null>(null);
  const title=(id:string)=>zh?KP_BY_ID[id].title:articles[id].english?.title??KP_BY_ID[id].title;
  const folderName=(id:string)=>zh?labels[id]:DOMAIN_EN[id];
  const current=KP_BY_ID[selectedKpId]??contents[0];
  const focus=useRef<HTMLElement>(null);

  useLayoutEffect(()=>{
    if(!returning)return;
    const lesson=Array.from(document.querySelectorAll<HTMLButtonElement>('[data-lesson]')).find(node=>node.dataset.lesson===returning.lessonId);
    if(!lesson)return;
    lesson.focus({preventScroll:true});
    window.scrollTo({top:returning.scrollY,behavior:'instant'});
  },[returning]);

  const courseList=filterKpsByTrack(contents,trackFilter);
  const matches=(k:KnowledgePoint)=>!query.trim()||[k.id,code[k.id],k.title,articles[k.id].english?.title,...k.tags,...k.bilingualTerms].join(' ').toLowerCase().includes(query.trim().toLowerCase());
  const relation=(id:string)=>id===current.id?'here':current.prereqs.includes(id)?'pre':current.dependents.includes(id)?'post':undefined;
  const [links,showLinks]=useState<''|'pre'|'post'>('');
  const sections=folders.filter(f=>scope==='all'||f.id===scope||f.volume.id===scope).map(f=>({...f,items:f.topics.filter(k=>courseList.includes(k)&&matches(k)&&(!links||relation(k.id)===links))})).filter(f=>f.items.length);
  const results=sections.flatMap(f=>f.items);
  const route=sequence(current.id);
  const todo=route.filter(k=>!read.has(k));
  const info=chapter[current.id];
  const above=current.prereqs;
  const below=current.dependents;
  const isShown=expanded||!!query||scope!=='all';
  function clear(){setQuery('');filter('all');toggle(false);showLinks('')}
  function narrow(group:string){showLinks('');filter(group);toggle(true)}
  function see(direction:'pre'|'post'){showLinks(links===direction?'':direction);toggle(true);filter('all');setQuery('')}
  function select(id:string,back=false){
    if(id!==current.id)history(back?trail.slice(0,-1):[...trail.slice(-29),current.id]);
    window.history.replaceState(null,'','#/library/map/'+id);
    setBranchPage(0);setPlanOpen(false);onFocusKp(id);clear();

    requestAnimationFrame(()=>{
      focus.current?.focus({preventScroll:true});
      const rect=focus.current?.getBoundingClientRect();
      if(rect&&(rect.top<16||rect.bottom>window.innerHeight-16))focus.current?.scrollIntoView({block:'center'});
    });
  }
  function openLesson(id:string){
    const scrollY=lessonEntryScroll.current??window.scrollY;
    lessonEntryScroll.current=null;
    // Keep return information on this specific browser entry, including repeated visits to the same topic.
    const studyOrder:MapReturn={mapId:current.id,lessonId:id,scrollY};
    window.history.replaceState({...window.history.state,studyOrder},'');
    open(id);
  }
  function group(ids:string[],prior:boolean){
    const caption=prior?pick('Learn first','先修课程'):pick('Next topics','后续课程');
    const chunk=4;
    const pages=prior?1:Math.ceil(ids.length/chunk);
    const offset=prior?0:branchPage*chunk;
    return <section className={prior?'skill-prior':'skill-next'} aria-label={caption}>
      <h3>{caption}<span>{ids.length}</span>
        {pages>1?<button type="button" className="skill-more" aria-label={pick('Next group of topics','换一组后续课程')} onClick={()=>setBranchPage((branchPage+1)%pages)}>{branchPage+1} / {pages} <ArrowRight size={14}/></button>:null}
      </h3>
      {ids.length===0?<p>{prior?pick('Start here. No prerequisite.','基础起点，可直接学习。'):pick('No further dependencies.','本分支到此结束。')}</p>:
        <div className="skill-fork">{ids.slice(offset,prior?undefined:offset+chunk).map(id=><button className="skill-link" type="button" key={id} data-pre={prior?id:undefined} data-post={prior?undefined:id} onClick={()=>select(id)}>
          <span>{read.has(id)?<CircleCheck size={14}/>:null}{code[id]} · {folderName(chapter[id].id)}</span>
          <strong>{title(id)}</strong>
        </button>)}</div>}
    </section>;
  }
  return <div className="skill-map">
    <div className="skill-controls">
      <button className="skill-all" type="button" aria-expanded={isShown} onClick={()=>{clear();toggle(!expanded||!!query||scope!=='all'||!!links)}}><ListTree size={17}/>{pick('All topics','全库')} · {courseList.length} <ChevronDown size={15}/></button>
      <select aria-label={pick('Browse by chapter','按章节浏览')} value={scope} onChange={e=>narrow(e.target.value)}>
        <option value="all">{pick('All chapters','全部章节')}</option>
        {volumes.map(v=><optgroup label={zh?v.zh:v.en} key={v.id}>
          <option value={v.id}>{v.id} · {zh?v.zh:v.en}</option>
          {folders.filter(f=>f.volume===v).map(f=><option key={f.id} value={f.id}>{f.code} · {folderName(f.id)}</option>)}
        </optgroup>)}
      </select>
      <label><Search size={16}/><input type="search" placeholder={pick('Topic, term or code','搜索课程、术语或编号')} aria-label={pick('Search the map','检索图谱')} value={query} onChange={e=>{showLinks('');setQuery(e.target.value);toggle(true);}} onKeyDown={e=>{
        if(e.key==='Escape')clear();
        if(e.key==='Enter'&&!e.nativeEvent.isComposing&&query.trim()&&results[0])select(results[0].id);
      }}/></label>
      {isShown?<button type="button" onClick={clear}><X size={16}/>{pick('Close','收起')}</button>:<span>{pick('Read','已读')} {courseList.filter(k=>read.has(k.id)).length} / {courseList.length}</span>}
    </div>
    {isShown?<section className="skill-index">
      {!query&&scope==='all'?<>
        <div className="skill-legend">
          <strong><i data-related="here"/>{title(current.id)}</strong>
          <button type="button" data-rel-filter="pre" disabled={!above.length} aria-pressed={links==='pre'} onClick={()=>see('pre')}><i data-related="pre"/>{pick('Prerequisites','先修')} {above.length}</button>
          <button type="button" data-rel-filter="post" disabled={!below.length} aria-pressed={links==='post'} onClick={()=>see('post')}><i data-related="post"/>{pick('Next topics','后续')} {below.length}</button>
        </div>
        {!links?<nav className="skill-atlas" aria-label={pick('All chapters. Each mark is a lesson.','分卷查看，每一格代表一节课。')}>{volumes.map(v=>
          <div key={v.id} className="skill-band">
            <button type="button" onClick={()=>narrow(v.id)}><span>{v.id}</span>{zh?v.zh:v.en}</button>
            <div>{sections.filter(s=>s.volume===v).map(s=>{
              const prior=s.items.filter(k=>relation(k.id)==='pre').length;
              const later=s.items.filter(k=>relation(k.id)==='post').length;
              return <button type="button" key={s.id} data-branch={s.id} aria-label={`${folderName(s.id)} · ${s.items.length} ${pick('topics','节')} · ${pick('Prerequisites','先修')} ${prior} · ${pick('Next','后续')} ${later}`} onClick={()=>narrow(s.id)}>
                <span>{folderName(s.id)}</span>
                <span className="skill-marks" aria-hidden="true">{s.items.map(k=><i key={k.id} data-tick={k.id} data-related={relation(k.id)} title={title(k.id)}/>)}</span>
              </button>;
            })}</div>
          </div>
        )}</nav>:null}
      </>:null}
      <header><strong>{links==='pre'?pick('Prerequisite topics','先修课程'):links==='post'?pick('All next topics','全部后续课程'):pick('Pick a lesson to explore its connections','选一节查看前后关系')}</strong><span aria-live="polite">{results.length} {pick('results','节')}</span></header>
      {results.length===0?<p>{pick('Try a shorter term or clear the chapter filter.','可缩短关键词或清除章节筛选。')} <button type="button" onClick={()=>{clear();toggle(true)}}>{pick('Reset','清除筛选')}</button></p>:null}
      <div className="skill-index-list">
        {sections.map(f=><section key={f.id}><h3>{f.code} · {folderName(f.id)} <span>{f.items.length}</span></h3>
          {f.items.map(k=><button key={k.id} type="button" data-course={k.id} aria-current={k.id===current.id?'true':undefined} onClick={()=>select(k.id)}>
           <span data-related={relation(k.id)}>{read.has(k.id)?<Check size={14}/>:code[k.id].slice(-2)}</span>{title(k.id)}</button>)}
        </section>)}
      </div>
    </section>:<>
      <nav aria-label={pick('Volume progress','分卷进度')} className="skill-volumes">{volumes.map(v=>{
        const list=courseList.filter(k=>chapter[k.id].volume.id===v.id);
        const count=list.filter(k=>read.has(k.id)).length;
        return <button type="button" key={v.id} aria-current={info.volume===v?'true':undefined} onClick={()=>filter(v.id)}>
          <span><b>{v.id}</b>{count}/{list.length}</span>
          <strong>{zh?v.zh:v.en}</strong>
          <i aria-hidden="true">{list.map(k=><i key={k.id} className={k.id===current.id?'current':read.has(k.id)?'read':''}/>)}</i>
        </button>;
      })}</nav>
      <div className="skill-stage">
        <div className="skill-strip">
          <span>{pick('Pick a branch to follow its connections','点选分支，沿课程关系前后探索')}</span>
          {trail.length>0?<button type="button" onClick={()=>select(trail[trail.length-1],true)}>{pick('Previous topic','返回上一节')}</button>:null}
        </div>
        <div className="skill-tree">
          {group(above,true)}
          <article tabIndex={-1} ref={focus} data-map-current={current.id} aria-live="polite">
            <span>{code[current.id]} · {folderName(info.id)} {read.has(current.id)?<CircleCheck size={17}/>:null}</span>
            <h2>{title(current.id)}</h2>
            <p>{zh?current.summary:articles[current.id].english?.summary??current.summary}</p>
            <button type="button" className="skill-open" onClick={()=>open(current.id)}>{pick('Open lesson','进入本节')}<ArrowRight size={16}/></button>
          </article>
          {group(below,false)}
        </div>
      </div>
      <details className="skill-plan" open={planOpen} onToggle={event=>setPlanOpen(event.currentTarget.open)}>
        <summary><strong>{pick('Study order','完整学习顺序')}</strong><span>{pick('Read','已读')} {route.length-todo.length} / {route.length}</span> <ChevronDown size={16}/></summary>
        <ol>{route.map(k=><li key={k}><button type="button" data-lesson={k}
          onPointerDown={()=>{lessonEntryScroll.current=window.scrollY;}}
          onKeyDown={event=>{if(event.key==='Enter'||event.key===' ')lessonEntryScroll.current=window.scrollY;}}
          onClick={()=>openLesson(k)}><span>{code[k]}</span>{title(k)}{read.has(k)?<Check size={15}/>:k===todo[0]?<b>{pick('Start here','建议从这里开始')}</b>:null}</button></li>)}</ol>
      </details>

    </>}
  </div>;
}
