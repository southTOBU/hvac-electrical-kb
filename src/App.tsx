import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import './styles/reading-desk.css';
import { MotionConfig } from 'motion/react';
import { BookOpen, Briefcase, ClipboardCheck, Gauge, Info, Moon, Search, Sun, Volume2, VolumeX, X } from 'lucide-react';
import { KP_BY_ID, KP_LIST, TS_BY_ID, loadReadKps, loadSavedTheme, saveReadKps, saveTheme } from './data/contentStore';
import { ALL_FIELD_CASES } from './data/caseStudies';
import { labs } from './data/labCatalog';
import { LanguageProvider, modes, useLanguage } from './language';
import type { AppView, SearchHit } from './types';
import { ReferenceDesk } from './components/ReferenceDesk';
import { TooltipGlobalProvider } from './components/MotionPrimitives';
import { isAudioEnabled, playStamp, setAudioEnabled, subscribeAudioEnabled } from './utils/tactileAudio';

const FieldCasebook=lazy(()=>import('./components/FieldCasebook').then(m=>({default:m.FieldCasebook})));
const RoadmapHome=lazy(()=>import('./components/RoadmapHome').then(m=>({default:m.RoadmapHome})));
const ObjectAnatomyDeck=lazy(()=>import('./components/ObjectAnatomyDeck').then(m=>({default:m.ObjectAnatomyDeck})));
const AssessmentCenter=lazy(()=>import('./components/AssessmentCenter').then(m=>({default:m.AssessmentCenter})));
const BlueprintSearchModal=lazy(()=>import('./components/BlueprintSearchModal').then(m=>({default:m.BlueprintSearchModal})));
const TroubleshootingSim=lazy(()=>import('./components/TroubleshootingSim').then(m=>({default:m.TroubleshootingSim})));
const SpokenDrillDeck=lazy(()=>import('./components/SpokenDrillDeck').then(m=>({default:m.SpokenDrillDeck})));
const NzFieldHub=lazy(()=>import('./components/NzFieldHub').then(m=>({default:m.NzFieldHub})));

export type ThermoSub = 'gauges' | 'triage';
export type TriageSub = 'sim' | 'drills' | 'nz';
export type ViewTarget = { view: AppView; thermo?: ThermoSub; triage?: TriageSub; item?: string };
const solvedKey='hvac_field_master_v5_cases_solved';
const primary=[['library',BookOpen],['field',Gauge],['casebook',Briefcase],['exam',ClipboardCheck]] as const;
const fieldViews=['field','hardware-lab','instruments','thermo-lab','real-plant'];
function route() {
  const [view,id='',token='']=location.hash.replace(/^#\/?/,'').split('/').map(part=>{
    try { return decodeURIComponent(part); } catch { return ''; }
  });
  const drill=view==='triage-drills';
  const alarm=view==='thermo-lab' && id==='triage' && !!token;
  const area=view==='casebook'?'casebook':view==='exam'||(drill && ['drills','nz'].includes(id))?'exam':
    fieldViews.includes(view)&&!alarm?'field':'library';
  return {view,id,token,area,drill,alarm} as const;
}
function go(target:AppView|ViewTarget) {
  const to=typeof target==='string'?{view:target}:target;
  const tail=to.item??to.thermo??to.triage;
  location.hash=`#/${to.view}${tail?`/${tail}`:''}`;
}
function open(id:string) { if(Object.hasOwn(KP_BY_ID,id)) go({view:'studio',item:id}); }
function tree(id:string) { if(Object.hasOwn(TS_BY_ID,id)) go({view:'triage-drills',item:id}); }
function openCase(id:string) { go({view:'casebook',item:id}); }
function onHit({kind,id}:SearchHit) {
  switch(kind) {
    case 'kp':return open(id);
    case 'case':return openCase(id);
    case 'ts':return tree(id);
    case 'alarm':return go({view:'library',item:`alarms/${encodeURIComponent(id)}`});
    case 'photo':return go({view:'real-plant',item:id});
    case 'drill':return go({view:'triage-drills',item:`drills/${id}`});
    case 'lab':return go(labs.find(l=>l.id===id)?.target??'field');
  }
}
function loadSolved() {
  try { return new Set<string>(JSON.parse(localStorage.getItem(solvedKey)??'[]')); }
  catch { return new Set<string>(); }
}
function Languages() {
  const {mode,set,t}=useLanguage();
  return <fieldset className="language-keys" aria-label={t('language')}>
    {modes.map((m,i)=><button type="button" key={m} lang={m==='zh-CN'?m:'en-NZ'} aria-pressed={m===mode}
      onClick={()=>set(m)}>{['EN-NZ','EN+ZH','ZH'][i]}</button>)}
  </fieldset>;
}
function Shell() {
  const [{view,id,token,area,drill,alarm},navigate]=useState(route);
  const {t,zh,mode}=useLanguage();
  const [theme,setTheme]=useState(loadSavedTheme);
  const [audio,audioChanged]=useState(isAudioEnabled);
  const [read,setRead]=useState(loadReadKps);
  const [solved,setSolved]=useState(loadSolved);
  const [search,showSearch]=useState(false);
  const info=useRef<HTMLDialogElement>(null);
  useEffect(()=>subscribeAudioEnabled(audioChanged),[]);
  useEffect(()=>{
    const previous=window.history.scrollRestoration;
    window.history.scrollRestoration='manual';
    return ()=>{window.history.scrollRestoration=previous;};
  },[]);
  useEffect(()=>{ document.documentElement.dataset.theme=theme;saveTheme(theme); },[theme]);
  const title=t(area);
  useEffect(()=>{document.title=`${title} · FIELD MASTER`;},[title]);
  useEffect(()=>{
    const update=()=>{
      const next=route();
      navigate(next);
      info.current?.close();
      // A quick back traversal can coalesce both hash changes before the article mounts.
      // The map already has focus in this case. Do not reset the saved scroll position.
      if(next.view!=='library'||next.id!=='map'||!window.history.state?.studyOrder) {
        window.scrollTo({top:0,behavior:'instant'});
      }
    };
    const key=(e:KeyboardEvent)=>{
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k') {
        e.preventDefault();
        if(!document.querySelector('dialog[open]')) showSearch(v=>!v);
      }
    };
    window.addEventListener('hashchange',update);
    window.addEventListener('keydown',key);
    return ()=>{window.removeEventListener('hashchange',update);window.removeEventListener('keydown',key);};
  },[]);
  function toggle(topic:string) {
    const next=new Set(read);
    if (next.has(topic)) next.delete(topic); else next.add(topic);
    setRead(next);saveReadKps(next);playStamp();
  }
  function mark(order:string,done:boolean) {
    const next=new Set(solved);
    if (done) next.add(order);else next.delete(order);
    setSolved(next);
    try {localStorage.setItem(solvedKey,JSON.stringify([...next]));}catch { /* Session only. */ }
  }
  const actions=<>
    <button type="button" className="icon-btn" aria-label={t('sound')} aria-pressed={audio} onClick={()=>setAudioEnabled(!audio)}>{audio?<Volume2 size={16}/>:<VolumeX size={16}/>}</button>
    <button type="button" className="icon-btn" aria-label={t('theme')} onClick={()=>setTheme(theme==='light'?'dark':theme==='dark'?'reading':'light')}>
      {theme==='light'?<Moon size={16}/>:theme==='dark'?<BookOpen size={16}/>:<Sun size={16}/>}
    </button>
  </>;
  const glyph=<svg className="wordmark-glyph" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="4"/><circle cx="12" cy="12" r="5.2"/></svg>;
  function navigation(mobile:boolean) {
    return primary.map(([key,Icon])=><a href={`#/${key}`} key={key} aria-current={area===key?'page':undefined}
      className={`${mobile?'tab':'rail-link'}${area===key?' is-on':''}`}>
      <Icon size={mobile?19:17}/><span>{t(key)}</span>
    </a>);
  }
  function workspace() {
    if(view==='roadmap') return <><a className="index-return" href="#/library">{t('library')}</a><RoadmapHome readKps={read} solvedCases={solved} onNavigateView={go} onOpenKp={open} onOpenCase={openCase}/></>;
    if(view==='casebook') return <FieldCasebook focusCaseId={ALL_FIELD_CASES.find(c=>c.id===id||c.caseNo===id.toUpperCase())?.id??null} solvedCases={solved} onSetSolved={mark} onOpenKp={open} onOpenView={go}/>;
    if(view==='exam') return <AssessmentCenter key={id}/>;
    if(drill) return <div className="view-body">
      <a className="back-link" href={`#/${area}`}>← {title}</a>
      {id==='nz'?<NzFieldHub/>:id==='drills'?<SpokenDrillDeck key={token} focus={token} trackFilter="nz-2028" onOpenKp={open} onOpenTs={tree}/>:
        <TroubleshootingSim activeTreeId={id==='sim'?token:id} onChangeTreeId={tree} onOpenKp={open}/>}
    </div>;
    if(area==='field') return <div className="view-body"><ObjectAnatomyDeck view={view} id={id} token={token} audio={audio} open={open}/></div>;
    return <ReferenceDesk key={token} section={alarm?'alarms':id} token={token} read={read} open={open} tree={tree} toggle={toggle}/>;
  }
  return <div className="app">
    <aside className="rail">
      <a className="wordmark" href="#/library">{glyph}<span className="wordmark-text"><strong>FIELD MASTER</strong><span>{zh?'新西兰商用暖通与制冷':'Commercial HVAC/R · NZ'}</span></span></a>
      <button type="button" className="rail-search" onClick={()=>showSearch(true)}><Search size={15}/>{t('search')}<kbd>Ctrl K</kbd></button>
      <nav className="rail-nav" aria-label={zh?'主导航':'Main'}>{navigation(false)}</nav>
      <div className="rail-foot">
        <a className="rig-quick" href="#/field/models/centrifugal"><span>{zh?'冷机三维实训':'3D chiller lab'}</span><span aria-hidden="true">↗</span></a>
        <div className="shelf-progress"><span>{t('library')}</span><span className="num">{KP_LIST.filter(k=>read.has(k.id)).length} / {KP_LIST.length}</span></div>
        <div className="shelf-progress"><span>{t('casebook')}</span><span className="num">{ALL_FIELD_CASES.filter(c=>solved.has(c.id)).length} / {ALL_FIELD_CASES.length}</span></div>
        <Languages/>
        <div className="rail-foot-row"><button type="button" className="text-btn" onClick={()=>info.current?.showModal()}><Info size={15}/>{t('notes')}</button><div className="rail-foot-actions">{actions}</div></div>
      </div>
    </aside>
    <header className="topbar">
      <a className="wordmark" href="#/library" aria-label="FIELD MASTER">{glyph}</a><strong className="topbar-title">{title}</strong>
      <button type="button" className="text-btn" onClick={()=>info.current?.showModal()} aria-label={`${t('language')} · ${t('notes')}`}>{mode==='dual'?'EN+ZH':zh?'ZH':'EN-NZ'} <Info size={14}/></button>
      <button type="button" className="icon-btn" aria-label={t('search')} onClick={()=>showSearch(true)}><Search size={16}/></button>{actions}
    </header>
    <main className={`view view-${view}`} id="main"><Suspense key={view==='library'&&id==='map'?'map':'workspace'} fallback={<output>{zh?'正在读取本地资料…':'Opening local material…'}</output>}>{workspace()}</Suspense></main>
    <nav className="tabbar" aria-label={zh?'主导航':'Main'}>{navigation(true)}</nav>
    <dialog className="notes-dialog" ref={info} aria-label={t('notes')}>
      <header className="bay-heading"><h2>{t('notes')}</h2><button className="icon-btn" type="button" aria-label={zh?'关闭':'Close'} onClick={()=>info.current?.close()}><X size={17}/></button></header>
      <Languages/>
      <p>{zh?'默认采用新西兰现场语境。':'New Zealand site context.'} 230 / 400 V · MEN · AS/NZS 3000, 4836 & 5149.</p>
      <p>{zh?'三维实训使用现场照片与模型，读数来自不同页面，时间待核。其余案例与仪表为综合模拟。原厂报警须核对机型、手册版本与现场程序。练习成绩不能作为作业授权或合格证书。':'The 3D lab contains site photos and separate controller snapshots. Other readings and case files are training simulations. Check the asset, manual revision and local procedures.'}</p>
      <p>{zh?'归档资料保留原始地区、电压与标准，不能直接套用。':'ZH marks original Chinese material awaiting translation. Archived supply voltages and regional requirements stay as published. In New Zealand call 111 in an emergency.'}</p>
      <a href="#/library/sources">{t('sources')}</a>
    </dialog>
    {search&&<Suspense fallback={null}><BlueprintSearchModal open={search} onClose={()=>showSearch(false)} onSelectHit={onHit}/></Suspense>}
  </div>;
}
export function App() {
  return <MotionConfig reducedMotion="user"><TooltipGlobalProvider><LanguageProvider><Shell/></LanguageProvider></TooltipGlobalProvider></MotionConfig>;
}
export default App;
