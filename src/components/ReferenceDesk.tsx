import { apprenticeQuizIds } from '../data/apprenticeQuiz';
import { ChapterCheck } from './ChapterCheck';
import { FieldCover, FieldLink } from './FieldCover';
import { lazy, useState } from 'react';
import { ArrowRight, Check, ChevronLeft, ChevronRight, Copy, PanelLeft } from 'lucide-react';
import { articles, buildExternalAiPrompt, contents, fieldLinks, filterKpsByTrack, folders, KP_BY_ID, treeEditions, TS_BY_ID, volumes } from '../data/contentStore';
import { CORE_85_KP_IDS } from '../data/core85Curriculum';
import { topicStation } from '../data/labCatalog';
import { PRIMERS_EN } from '../data/enUiPacks';
import { fieldPrimers } from '../data/fieldPrimers';
import { useEdition, useLanguage } from '../language';
import { MarkdownSheet } from './MarkdownSheet';
import { BlueprintGraph } from './BlueprintGraph';
import { SourceDesk } from './ExamFigures';
import { MasterTriageBench } from './MasterTriageBench';

interface DeskProps {
  section:string; token:string; read:Set<string>; toggle:(id:string)=>void;
  open:(id:string)=>void; tree:(id:string)=>void;
}
const names:Record<string,[string,string]>={
  safe:['Safe isolation & MEN','安全隔离与接地'],meter:['Test instruments','仪表规范'],mind:['Diagnostic reasoning','排故心法'],ts:['Fault finding','排故方法'],
  fund:['Electrical principles','电工基础'],prot:['Distribution & protection','配电保护'],motor:['Motors','电机'],comp:['Compressor electrics','压缩机电气'],
  ctrl:['Control gear','控制元件'],draw:['Reading schematics','识图'],inv:['Variable speed drives','变频驱动'],sens:['Sensors & signals','传感与通信'],
  bas:['Building controls','楼宇控制'],ref:['Refrigerant circuit','制冷循环与阀件'],craft:['Pipework & commissioning','管路与调试'],
  chiller:['Chillers & hydronics','冷机与水力'],air:['Air handling','风系统与末端'],vrf:['VRF systems','多联机'],coldchain:['Retail refrigeration','商超与冷库'],
};
const folderOf=(id:string)=>folders.find(f=>f.id===id || f.topics.some(k=>k.id===id))??folders[0];
function Shelf({section,read}:DeskProps) {
  const {zh,t}=useLanguage();
  const folder=folderOf(section);
  const [archive,filter]=useState(false);
  const title=(id:string)=>names[id][zh?1:0];
  const topics=archive?filterKpsByTrack(folder.topics,'cn-2027'):folder.topics;
  return <div className="library">
    <header className="shelf-head"><h1>{t('library')}</h1>
      <span>{zh?`${volumes.length} 卷 · ${folders.length} 章 · ${contents.length} 节`:`${volumes.length} volumes · ${folders.length} chapters · ${contents.length} topics`}</span>
    </header>
    <nav className="index-links" aria-label={zh?'索引':'Indexes'}>
      <a href="#/roadmap">{t('path')}</a><a href="#/library/map">{t('map')}</a>
      <a href="#/triage-drills">{t('trees')}</a><a href="#/library/alarms">{t('alarms')}</a><a href="#/library/sources">{t('sources')}</a>
    </nav>
    {!section && <FieldCover/>}
    <div className="shelf-layout">
      <nav className="volumes" aria-label={zh?'分卷':'Volumes'}>
        <label className="chapter-jump">{zh?'切换章节':'Chapter'}
          <select value={folder.id} onChange={event=>{ location.hash=`#/library/${event.target.value}`; }}>
            {volumes.map(v=><optgroup key={v.id} label={zh?v.zh:v.en}>
              {folders.filter(f=>f.volume===v).map(f=><option key={f.id} value={f.id}>{f.code} · {title(f.id)}</option>)}
            </optgroup>)}
          </select>
        </label>
        {volumes.map(v=>{
          const chapters=folders.filter(f=>f.volume===v);
          const active=folder.volume===v;
          return <section key={v.id}>
            <a className="volume" href={`#/library/${v.folders[0]}`} aria-current={active?'true':undefined}>
              <span className="num">{v.id}</span><strong>{zh?v.zh:v.en}</strong><span className="num">{chapters.reduce((sum,c)=>sum+c.topics.length,0)}</span>
            </a>
            {active && <div className="chapters">{chapters.map(c=><a key={c.id} href={`#/library/${c.id}`} aria-current={c===folder?'page':undefined}>{title(c.id)}</a>)}</div>}
          </section>;
        })}
      </nav>
      <section className="folder" aria-label={title(folder.id)}>
        <h2><span className="num">{folder.code}</span> {title(folder.id)}</h2>
        <div className="folder-meta"><span>{topics.filter(k=>read.has(k.id)).length} / {topics.length} {zh?'已读':'read'}</span>
          <button className="text-btn" type="button" aria-pressed={archive} onClick={()=>filter(!archive)}>{archive?(zh?'恢复全部':'Show all'):(zh?'筛选 CN 归档':'CN archive filter')}</button></div>
        {topics.map(k=>{
          const entry=articles[k.id];
          const item=zh?k:entry.english??k;
          return <a key={k.id} className="topic-row" href={`#/studio/${k.id}`}>
            <span className="num">{String(folder.topics.indexOf(k)+1).padStart(2,'0')}</span>
            <span className="topic-line"><strong lang={item===k?'zh-CN':'en-NZ'}>{item.title}</strong>
              <small>{CORE_85_KP_IDS.has(k.id)?t('core'):t('extended')}{!zh && entry.pending?' · ZH':''}</small></span>
            {read.has(k.id)?<Check size={17} aria-label={t('done')}/>:<ChevronRight size={17}/>}
          </a>;
        })}
        {!topics.length && <p>{zh?'本章没有归档条目。':'No archive entries in this chapter.'}</p>}
        <a className="next-folder" href={`#/library/${folders[(folders.indexOf(folder)+1)%folders.length].id}`}>{zh?'下一章':'Next chapter'} <ArrowRight size={15}/></a>
      </section>
    </div>
  </div>;
}
const Lesson=lazy(async()=>{
  const {fullArticles}=await import('../data/fullArticles');
  return {default:(props:DeskProps)=><Topic {...props} entry={fullArticles[props.section]}/>};
});
function Topic({section,open,tree,read,toggle,entry}:DeskProps & {entry:(typeof articles)[string]}) {
  const {zh,t,mode}=useLanguage();
  const {value:kp,control,lang}=useEdition(entry);
  const folder=folderOf(section);
  const index=contents.findIndex(k=>k.id===section);
  const station=topicStation(section);
  const related=fieldLinks(section,zh);
  const primerZh=fieldPrimers[kp.domain];
  const primerEn=PRIMERS_EN[kp.domain];
  const [copied,setCopied]=useState(false);
  const [expanded]=useState(()=>window.matchMedia('(min-width:761px)').matches);
  const [terms,showTerms]=useState(false);
  const label=(id:string)=>zh?KP_BY_ID[id]?.title:articles[id]?.english?.title??KP_BY_ID[id]?.title;
  return <div className="folio">
    <article className="reader" lang={lang}>
      <div className="reader-meta"><a className="back-link" href={`#/library/${folder.id}`}><ChevronLeft size={14}/>{folder.code} {names[folder.id][zh?1:0]}</a>
        <span className="num reader-id">{kp.id}</span>
        <button type="button" className="reader-jump" onClick={()=>{
          const links=document.getElementById('topic-links');
          links?.focus({preventScroll:true});
          links?.scrollIntoView({block:'start'});
        }}>{zh?'本节索引':'Topic links'} <PanelLeft size={15}/></button>{control}
      </div>
      <h1 className="reader-title">{kp.title}</h1>
      <p className="reader-lead">{kp.summary}</p>
      <nav className="topic-tools" aria-label={zh?'本节实训':'Topic tools'}>
        <a href={station.href}>{t('station')} · {zh?station.title:station.en} <ArrowRight size={14}/></a>
        {apprenticeQuizIds.includes(section)&&<button className="lesson-skip" type="button" onClick={()=>{
          const card=document.querySelector<HTMLFormElement>('.chapter-check');
          card?.querySelector<HTMLElement>('input:enabled,button:enabled')?.focus({preventScroll:true});
          card?.scrollIntoView({block:'center'});
        }}>{zh?'课末练习':'Chapter check'} ↓</button>}
        <a href={`#/exam/${kp.id}`}>{t('quiz')}</a>
        <button type="button" aria-pressed={read.has(section)} onClick={()=>toggle(section)}><Check size={14}/>{read.has(section)?t('done'):t('mark')}</button>
        <button type="button" onClick={async()=>{try {await navigator.clipboard.writeText(buildExternalAiPrompt(kp,zh));setCopied(true);} catch {setCopied(false);}}} aria-label={zh?'复制研读上下文':'Copy study context'}>{copied?<Check size={15}/>:<Copy size={15}/>}</button>
      </nav>
      {section==='safe.first-aid' && <p className="stop-rule">{zh?'新西兰拨 111。危险未解除前保持距离，切勿接触伤者或电线。':'Call 111 in New Zealand. Keep clear of the person and any wiring until the area is safe.'}</p>}
      {kp.safety==='high' && section!=='safe.first-aid' && <p className="stop-rule">{zh?'先确认能源边界与残余能量。禁止短接保护，不用手试温、试电或嗅闻检漏。':'Confirm all supplies and stored energy. Never bridge an interlock, probe by touch or rely on smell to detect a leak.'}</p>}
      <FieldLink topic={section}/>
      {kp.bilingualTerms.length>0 && <details className="term-strip" key={kp.id}>
        <summary>{zh?'本节术语':'Key terms'} · {kp.bilingualTerms.length}</summary>
        {mode==='dual' && <button type="button" className="text-btn" onClick={()=>showTerms(!terms)} aria-pressed={terms}>中文术语</button>}
        <div className="term-chip-row">{kp.bilingualTerms.map(s=><span className="term-chip" key={s}>{zh||mode==='dual'&&terms?s:s.split(/[（(]|[\u4e00-\u9fff]/)[0]||s}</span>)}</div>
      </details>}
      {(zh ? primerZh : primerEn) && <details className="primer" lang={zh?'zh-CN':'en-NZ'}>
        <summary>{zh?`${kp.domainTitle} · 入门算例`:`${kp.domainTitle} · Field Intuition & Worked Example`}</summary>
        {(zh?primerZh:primerEn)?.map(s=><p key={s}>{s}</p>)}
        {mode==='dual' && primerZh && <div lang="zh-CN" style={{marginTop:8,paddingTop:8,borderTop:'1px solid var(--rule)'}}>
          {primerZh.map(s=><p key={s}>{s}</p>)}
        </div>}
      </details>}
      <MarkdownSheet kpId={section} markdown={kp.body} footnotes={kp.footnotes} onSelectKp={open} onSelectTs={tree}/>
      <ChapterCheck section={section}/>
      <nav className="reader-pager" aria-label={t('library')}>{[contents[index-1],contents[index+1]].map((k,i)=>k&&<a key={k.id} className="pager-link" href={`#/studio/${k.id}`}>{i===0?'← ':''}{label(k.id)}{i===1?' →':''}</a>)}</nav>
    </article>
    <aside className="topic-index" id="topic-links" tabIndex={-1}>
      <h2><PanelLeft size={16}/>{zh?'本节索引':'In this topic'}</h2>
      <details className="reader-links" open={expanded}><summary>{t('map')} · {kp.prereqs.filter(id=>read.has(id)).length} / {kp.prereqs.length}</summary>
        {kp.prereqs.map(id=><a key={id} href={`#/studio/${id}`}>{read.has(id)?'✓ ':'○ '}{label(id)}</a>)}
        {!kp.prereqs.length && <a href={`#/library/map/${section}`}>{zh?'查看全图':'View full map'}</a>}
      </details>
      <details className="reader-links" open={expanded}><summary>{t('trees')} · {kp.troubleshootingIds.length}</summary>
        {kp.troubleshootingIds.map(id=><a key={id} href={`#/triage-drills/${id}`}>{zh?TS_BY_ID[id].title:treeEditions[id].english?.title??TS_BY_ID[id].title}</a>)}
        {!kp.troubleshootingIds.length && <a href="#/triage-drills">{zh?'浏览排故树':'Browse fault trees'}</a>}
      </details>
      {related.length>0 && <details className="reader-links" open={expanded}><summary>{zh?'现场关联':'Field links'} · {related.length}</summary>
        {related.map(link=><a key={link.href} href={link.href}>{link.label}</a>)}
      </details>}
    </aside>
  </div>;
}
export function ReferenceDesk(props:DeskProps) {
  const {section,token,open,read}=props;
  const {t}=useLanguage();
  const [focus,setFocus]=useState(Object.hasOwn(KP_BY_ID,token)?token:'safe.loto');
  if (Object.hasOwn(articles,section)) return <Lesson key={section} {...props}/>;
  if (section!=='map' && section!=='sources' && section!=='alarms') return <Shelf {...props}/>;
  return <div className="view-body">
    <a className="back-link" href="#/library"><ChevronLeft size={15}/>{t('library')}</a><h1>{t(section)}</h1>
    {section==='map'?<BlueprintGraph trackFilter="all" selectedKpId={focus} readKps={read} onFocusKp={setFocus} onOpenKpArticle={open}/>:
      section==='sources'?<SourceDesk/>:<MasterTriageBench key={token} section="alarms" alarm={token} onOpenKp={open}/>}
  </div>;
}
