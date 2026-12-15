import { useEffect, useState } from 'react';
import { ArrowRight, Clock3 } from 'lucide-react';
import texts from '../../content/en-NZ.json';
import { articles, caseEditions, KP_BY_ID } from '../data/contentStore';
import { EXAM_AXES_EN, RIGS_EN } from '../data/enUiPacks';
import { edition, type Edition } from '../data/editions';
import { useEdition, useLanguage } from '../language';
import { ALL_FIELD_CASES } from '../data/caseStudies';
import { rigs } from '../data/labCatalog';
import { axes, caseQuestion, questions, tiers, type ExamQuestion } from '../data/questions/field';
import {
  ability, briefs, correct, dispatch, markPaper, markWork, paper, saveMarks, shuffle, summary,
  stepLimit, type Attempt, type RecordBook, type Result,
} from '../engines/assessment';
import { Citations, Figure, Radar, SourceDesk } from './ExamFigures';
import { Practical, WorkDebrief } from './FieldPractical';
import { FieldReview } from './FieldWorkbench';

const tabs=['paper','practical','review','sources'] as const;
const storageKey='field-master.exam.v2';
interface State {book:RecordBook; attempt?:Attempt}
const bank=[...questions,...ALL_FIELD_CASES.map(caseQuestion)];
const byId=Object.fromEntries(bank.map(q=>[q.id,q]));
const translations:Record<string,unknown>=texts.questions;
function displayEdition(q:ExamQuestion):Edition<ExamQuestion> {
  if (!q.order) return edition(q,translations[q.id]);
  const translated=caseEditions[q.order.id];
  return {source:q,pending:translated.pending,english:translated.english?caseQuestion(translated.english):undefined};
}
const entries=Object.fromEntries(bank.map(q=>[q.id,displayEdition(q)]));

// Attempt values are canonical even when shuffled or shown in English.
function labelFor(source:ExamQuestion, shown:ExamQuestion, text:string) {
  const label=(v:string)=>shown.options[source.options.indexOf(v)]??v;
  return source.axis===3 && !source.order ? text.split(' → ').map(label).join(' → ') : label(text);
}
const findRig=(id?:string)=>rigs.find(r=>r.id===id);
const sections=(q:ExamQuestion)=>q.order?.linkedKps??[q.sectionId];
const chapters=new Set(bank.flatMap(sections));
const complete=(q:ExamQuestion,value:string|undefined)=>Boolean(value?.trim()) &&
  (q.axis!==3 || q.order || value?.split(' → ').length===q.options.length);
function restore():State {
  try {
    const data:State=JSON.parse(localStorage.getItem(storageKey)??'null');
    if(data?.book?.recent) {
      const a=data.attempt;
      if(a && (!a.ids.every(id=>byId[id]) || (a.work && !findRig(a.work.rigId)?.faults[a.work.fault]))) return {book:data.book};
      return data;
    }
  } catch { /* Storage may be disabled in private mode. */ }
  return {book:{recent:{},attempts:0}};
}
function score(a:Attempt) {
  const rig=findRig(a.work?.rigId);
  return a.work && rig ? [markWork(rig,a.work)] : markPaper(a,bank);
}
function finish(state:State,now:number):State {
  const a=state.attempt;
  if(!a || a.end) return state;
  return {attempt:{...a,end:Math.min(a.deadline,now)},book:saveMarks(state.book,score(a))};
}

function Question({item:source,answer,options,change}:{item:ExamQuestion;answer:string;options:string[];change:(s:string)=>void}) {
  const { pick } = useLanguage();
  const {value:item,control}=useEdition(entries[source.id]);
  const display=(value:string)=>labelFor(source,item,value);
  const sequence=answer?answer.split(' → '):[];
  return <section className="fm-sheet">
    {control}
    {item.order && <>
      <strong>{item.order.caseNo} · {pick('Synthetic job · Pick the best first move', '合成工单 · 选出最佳第一步')}</strong>
      <p>{item.order.stage1ClientCall.rawComplaint}</p>
      <p className="fm-bad">{pick('Options include unsafe or misleading actions for contrast only — never apply blindly on site.', '备选项包含错误或危险做法，仅供辨析。不得在现场照做。')}</p>
      <details className="fm-review"><summary>{pick('Show site readings & safety bounds', '展开现场读数与作业边界')}</summary>
        <p>{item.order.stage2SiteSurvey.safetyFirst}</p>
        {item.order.stage2SiteSurvey.telemetry.map(t=><p key={t.label}>{t.label}: {t.value}</p>)}
      </details>
    </>}
    <h2>{item.stem}</h2>
    {item.diagram && <Figure kind={item.diagram}/>}
    {item.unit?<label>{pick(`Enter number · ${item.unit} (±${item.tolerance})`, `输入数值 · ${item.unit}（允许 ±${item.tolerance}）`)}
      <input type="text" inputMode="decimal" value={answer} onChange={e=>change(e.target.value)} placeholder={pick('Numbers only', '只填数字')}/>
    </label>:item.axis===3 && !item.order?<>
      <p>{pick('Tap in sequence. Click a chosen step again to undo.', '依次选择。再次点击已选步骤可撤回该项。')}</p>
      {options.map(s=><button type="button" className="fm-choice" key={s} aria-pressed={sequence.includes(s)}
        onClick={()=>change((sequence.includes(s)?sequence.filter(v=>v!==s):[...sequence,s]).join(' → '))}>
        <b>{sequence.includes(s)?sequence.indexOf(s)+1:'–'}</b>{display(s)}</button>)}
      <p>{display(answer)||pick('Not ordered yet', '尚未排序')}</p>
    </>:options.map((s,i)=><button type="button" className="fm-choice" key={s} aria-pressed={answer===s}
      onClick={()=>change(s)}><b>{'ABCD'[i]}</b>{display(s)}</button>)}
  </section>;
}

function Corrections({a,retry}:{a:Attempt;retry:(key:string)=>void}) {
  const {zh, pick}=useLanguage();
  const results=score(a);
  const {score:total,passed,veto}=summary(results);
  const rig=findRig(a.work?.rigId);
  const kpTitle=(id:string)=>(zh?KP_BY_ID[id]?.title:articles[id]?.english?.title??KP_BY_ID[id]?.title)??id;
  const links=(kp:string,row:Result)=><div className="fm-line">
    <a href={`#/studio/${kp}`}>{kpTitle(kp)} ↗</a>
    {rig && <a href={`#/instruments/${rig.id}`}>{pick('Open lab bench', '打开测量台')}</a>}
    <button type="button" className="btn" onClick={()=>retry(row.key)}>{rig?pick('Retry same fault', '同故障重练'):pick('Retry question', '重做本题')}</button>
  </div>;
  return <>
    <div className="fm-line fm-grade">
      <h2 className={passed?'fm-ok':'fm-bad'}>{veto?pick('Safety Veto', '安全否决'):passed?pick('Pass', '通过'):pick('Not Passed', '未通过')} · {total} / 100</h2>
      {a.end===a.deadline && <strong>{pick('Time up — auto-submitted', '已到时自动交卷')}</strong>}
      <button type="button" className="btn" onClick={()=>retry('all')}>{pick('Retry full paper', '整卷重练')}</button>
    </div>
    {veto && <p className="fm-bad">{pick('Missed or failed a safety red-line check. Marks remain for debrief only and cannot override a safety veto.', '安全判断错误或未作答。成绩保留供复盘，不能抵消安全否决。')}</p>}
    {rig && a.work ? <>
      <p>{(zh ? ['定位','反证','测点','复验与效率','安全'] : ['Diagnosis','Disproof','Evidence','Verification & Eff.','Safety']).map((s,i)=>`${s} ${results[0].points[i]}/20`).join('  ')}</p>
      {results[0].incomplete && <p>{pick('Missing root cause, key evidence, two rival disproofs, or verification plan — failed even if score hits 80%.', '根因、关键测点、两项反证或复验未满足要求。达到分数线也不能通过。')}</p>}
      <WorkDebrief rig={rig} w={a.work}/>{links(briefs[rig.id].kp,results[0])}
    </>:a.ids.map((id,i)=>{
      const source=byId[id];
      const item=zh?source:entries[id].english??source;
      const ok=correct(source,a.answers[id]);
      const answer=labelFor(source,item,a.answers[id]??'');
      return <details className="fm-review" key={id} open={!ok}>
        <summary><strong className={ok?'fm-ok':'fm-bad'}>{i+1} · {ok?pick('Correct', '正确'):results[i].veto?pick('Veto', '否决'):pick('Review', '待补')}</strong>　{item.stem}</summary>
        {item.diagram && <Figure kind={item.diagram}/>}
        <p>{pick('Your answer: ', '你的答案：')}{answer||pick('Blank', '未答')}　{pick('Reference: ', '参考：')}{labelFor(source,item,source.answer)} {item.unit}</p>
        {a.notes[id] && <p>{pick('Notes: ', '草稿：')}{a.notes[id]}</p>}
        <p><strong>{pick('Principle  ', '原理　')}</strong>{item.derivation}</p><p><strong>{pick('Trap  ', '误区　')}</strong>{item.trap}</p>
        {item.order && <>
          <p><strong>{pick('Your call  ', '本次决策　')}</strong>{item.order.stage3Hypothesis.options[source.options.indexOf(a.answers[id])]?.bossFeedback??pick('Not answered', '未作答')}</p>
          <a href={`#/casebook/${item.order.id}`}>{pick('Walk the 6-stage dossier', '重走六阶段工单')}</a>
        </>}
        <p><strong>{pick('Site check  ', '现场核查　')}</strong>{item.field}</p>
        {item.order && !item.order.sources?<p>{pick('Composite training job sheet — verify figures against OEM manual.', '原合成工单，案例参数未经逐项原厂核证。')}</p>:<Citations ids={item.order?.sources??[item.source]}/>}
        {links(item.sectionId,results[i])}
      </details>;
    })}
    {a.work && a.notes.job && <p>{pick('Site notes: ', '现场记录：')}{a.notes.job}</p>}
  </>;
}

export function AssessmentCenter() {
  const {zh,t,pick}=useLanguage();
  const requestedId=location.hash.split('/')[2];
  const requested=findRig(requestedId);
  const chapter=chapters.has(requestedId)?requestedId:'';
  const [state,setState]=useState(()=>{
    const saved=restore();
    return saved.attempt?.end && (chapter || requested) ? {book:saved.book,attempt:undefined} : saved;
  });
  const [failed,setFailed]=useState(false);
  const [tab,setTab]=useState(requested?1:0);
  const [tier,setTier]=useState(chapter?-1:0);
  const [section,setSection]=useState(chapter);
  const [target,setTarget]=useState(requested?.id??'');
  const [confirm,setConfirm]=useState(false);
  const [now,setNow]=useState(Date.now);
  const {book,attempt:a}=state;
  const active=a && !a.end;
  const rows=Object.values(book.recent);
  const errors=rows.filter(r=>summary([r]).score<100 || r.veto || r.incomplete).sort((a,b)=>Number(b.veto)-Number(a.veto));
  const recalls=Object.entries(book.recall??{}).filter(([,s])=>s.step>0).sort((a,b)=>a[1].due-b[1].due);
  const due=recalls.filter(([,s])=>s.due<=Date.now());
  const current=a?.ids[a.index]??'job';
  const rig=findRig(a?.work?.rigId);
  const item=byId[current];
  const group=bank.filter(q=>tier===-1 || q.tier===tier);
  const pool=group.filter(q=>section?sections(q).includes(section):tier!==-1 || !q.order);
  const remaining=Math.max(0,Math.ceil(((a?.deadline??0)-now)/1000));
  useEffect(()=>{
    try {localStorage.setItem(storageKey,JSON.stringify(state));}
    catch {setFailed(true);}
  },[state]);
  useEffect(()=>{
    if(!active) return;
    function tick() {
      const t=Date.now();
      setNow(t);
      setState(old=>old.attempt && t>=old.attempt.deadline?finish(old,t):old);
    }
    tick();
    const id=window.setInterval(tick,500);
    document.addEventListener('visibilitychange',tick);
    return ()=>{clearInterval(id);document.removeEventListener('visibilitychange',tick);};
  },[active]);
  function top() {window.scrollTo({top:0,behavior:'instant'});setConfirm(false);}
  function start(attempt?:Attempt) {
    setNow(Date.now());setState({book,attempt});top();
  }
  function retry(key:string) {
    if(key==='all' && a) {
      start(a.work && rig?dispatch(rig,a.work.fault):paper(a.ids.map(id=>byId[id])));
    } else if(byId[key]) start(paper([byId[key]]));
    else {
      const [id,fault]=key.split(':');
      const selected=findRig(id);
      if(selected?.faults[Number(fault)]) start(dispatch(selected,Number(fault)));
    }
  }
  function commit(patch:Partial<Attempt>,submit=false) {
    const t=Date.now();
    setState(old=>{
      if(!old.attempt || old.attempt.end) return old;
      if(t>=old.attempt.deadline) return finish(old,t);
      const next={...old,attempt:{...old.attempt,...patch}};
      return submit || patch.work?.permit===2 ? finish(next,t):next;
    });
    if(submit||patch.work?.permit===2||patch.index!==undefined) top();
  }
  return <div className="route fm-exam">
    <header className="fm-line"><h1 className="display">{a?.end?pick('Paper Review', '交卷复盘'):active?(rig?pick('Practical Dispatch', '现场排障'):pick('Written Exam', '综合笔试')):t('exam')}</h1>
      {active && <output className="fm-clock"><Clock3 size={17}/>{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,'0')}</output>}
      {a?.end && <button type="button" className="btn" onClick={()=>start()}>{pick('Back to exams', '返回考场')}</button>}
    </header>
    {failed && <p role="alert">{pick('Browser storage disabled — progress remains in this tab only.', '浏览器无法写入记录，当前练习只保留在此页面。')}</p>}
    {!a ? <>
      <nav className="desk-tabs" aria-label={pick('Exam modes', '考场模式')}>{tabs.map((s,i)=><button type="button" key={s}
        aria-pressed={i===tab} onClick={()=>setTab(i)}>{t(s)}{i===2?` ${errors.length+due.length}`:''}</button>)}
        <a href="#/triage-drills/drills">{t('spoken')}</a><a href="#/triage-drills/nz">{t('nz')}</a></nav>
      {tab===3?<SourceDesk/>:<div className="fm-split">
        <div>
          {tab===0 && <>
            <h2 className="paper-heading">{zh?'选择试卷':'Choose a paper'}
              <span aria-live="polite">{zh?`${pool.length} 题 · ${pool.length*2} 分钟`:`${pool.length} questions · ${pool.length*2} min`}</span>
            </h2>
            {[...tiers,'工单决策','跨级专项'].map((s,i)=>{
              const level=i===4?-1:i;
              return <button type="button" className="fm-choice" key={s} aria-pressed={tier===level} onClick={()=>{setTier(level);setSection('');}}>
                <b>{i===4?'Σ':`0${i+1}`}</b><span>{zh?s:['Fundamentals','Applied diagnostics','Site scenarios','Service calls','Topic practice'][i]}<small>{(zh?['触点压降、回差、仪表误差与隔离','水量归一、电压不平衡与真空判读','双重偏差、能量平衡与交接决策','从六阶段案例中抽取第一步，按关联章节练习','跨三档组卷，或只练一个章节']:['Voltage drop, hysteresis, meter error and isolation','Water flow, phase imbalance and vacuum rise','Compound faults, energy balance and handover','Choose the first action on a service call','Mix levels or practise one topic'])[i]}</small></span>
              </button>;
            })}
            <label>{zh?'限定章节':'Topic'}<select value={section} onChange={e=>setSection(e.target.value)}>
              <option value="">{zh?'全部已命题章节':'All assessed topics'}</option>
              {[...new Set(group.flatMap(sections))].map(id=>
                <option key={id} value={id}>{zh?KP_BY_ID[id].title:articles[id].english?.title??KP_BY_ID[id].title}</option>)}
            </select></label>
            {tier===-1 && <p>{zh?'指定章节后同时纳入关联工单。':'Select a topic to include related service calls.'}</p>}
            <p className="paper-rules">{zh?'80 分通过。安全题答错或未答，一票否决。':
              '80% pass mark. A missed or incorrect safety answer fails the paper.'}</p>
            <button type="button" className="btn btn-primary" onClick={()=>start(paper(shuffle(pool)))}>{zh?'开始笔试':'Start paper'} <ArrowRight size={16}/></button>
          </>}
          {tab===1 && <>
            <h2>{pick('Dispatch brief', '接单前确认')}</h2>
            <p>{pick(`10 minutes, ${stepLimit} readings included, 100-pt resource budget. Extra steps or healthy reference lookups cost efficiency marks. Faults may combine—no hints before submission.`, `10 分钟，起始 ${stepLimit} 次调阅，100 点预算。可追加调阅或预订良品对照。故障可能并发，交卷前不显示推荐测点或诊断结果。`)}</p>
            <label>{pick('Target rig', '调度范围')}<select value={target} onChange={e=>setTarget(e.target.value)}>
              <option value="">{pick('Random across all 8 rigs', '全台随机')}</option>{rigs.map(r=><option key={r.id} value={r.id}>{zh ? r.title : RIGS_EN[r.id]?.title ?? r.title}</option>)}</select></label>
            <p>{pick('Submit your root cause, tick the key readings, disprove two rival hypotheses (predicting Higher or Lower), and pick a retest plan. All gates must pass plus ≥80%.', '提交根因，勾选关键读数。为两个不同的竞争假设分别指出反证，预测若该假设成立，数值会比实测高还是低。最后选择复验方案。每一项都要成立，且成绩不低于 80 分。')}</p>
            <p>{pick('Judged to displayed instrument precision. Full efficiency marks require ≤2 extra steps, zero junk evidence, and zero spent budget.', '以显示精度判别。关键测点外最多多用两步、不勾选无关读数且无支出可得满效率分。')}</p>
            <button type="button" className="btn btn-primary" onClick={()=>start(dispatch(findRig(target)??shuffle(rigs)[0]))}>{pick('Take random dispatch', '随机接单')} <ArrowRight size={16}/></button>
          </>}
          {tab===2 && <>
            <h2>{pick('Mastery retry queue', '重练至满分')}</h2>
            {!errors.length && <p>{rows.length?pick('All attempted items are currently at 100%.', '已考项目暂无未满分项。'):pick('No submitted attempts yet.', '还没有交卷记录。')}</p>}
            {errors.map(r=>{
              const rigId = r.key.split(':')[0];
              const qItem = byId[r.key];
              const stem = qItem ? (zh ? qItem.stem : entries[qItem.id]?.english?.stem ?? qItem.stem) : pick(`${RIGS_EN[rigId]?.title ?? findRig(rigId)?.title} · Retry same fault`, `${findRig(rigId)?.title} · 同工况重练`);
              return <button className="fm-choice" type="button" key={r.key} onClick={()=>retry(r.key)}>
                <b>{summary([r]).score}</b>{stem}</button>;
            })}
            <h2>{pick('Spaced recall', '间隔复测')}</h2>
            <p>{pick('Corrected items re-surface at 1, 3, 7, and 21 days. Early retries do not advance intervals; re-misses return to the retry list.', '订正后按 1、3、7、21 天间隔复测。提前重做不推进间隔，再错回到错题本。')}</p>
            {recalls.length>0 && <p>{pick(`Scheduled ${recalls.length} items · Next due ${new Date(recalls[0][1].due).toLocaleDateString()}`, `已排 ${recalls.length} 项 · 最早 ${new Date(recalls[0][1].due).toLocaleDateString()}`)}</p>}
            {due.map(([key,s])=>{
              const rigId = key.split(':')[0];
              const qItem = byId[key];
              const stem = qItem ? (zh ? qItem.stem : entries[qItem.id]?.english?.stem ?? qItem.stem) : pick(`${RIGS_EN[rigId]?.title ?? findRig(rigId)?.title} · Recall`, `${findRig(rigId)?.title} · 复测`);
              return <button className="fm-choice" type="button" key={key} onClick={()=>retry(key)}>
                <b>{s.step}/4</b>{stem}</button>;
            })}
          </>}
        </div>
        <aside className="fm-report">
          <h2>{zh?'能力记录':'Progress'}</h2>
          <Radar scores={ability(rows)}/>
          <FieldReview/>
          <p>{zh?`交卷 ${book.attempts} 次 · 已练 ${rows.length} 项 · 待补 ${errors.length} 项`:`${book.attempts} attempts · ${rows.length} practised · ${errors.length} to review`}</p>
          <p>{zh?'离开页面仍计时。作答保存在本机浏览器。':'The clock keeps running if you leave. Answers are saved in this browser.'}</p>
        </aside>
      </div>}
    </>:a.end?<Corrections a={a} retry={retry}/>:<>
      {a.work && rig?<Practical w={a.work} rig={rig} plans={a.options.plan} update={work=>commit({work})}/>:<>
        <details className="fm-review" key={current}>
          <summary>{pick('Answer sheet', '答题卡')} · {pick(`Answered ${a.ids.filter(id=>complete(byId[id],a.answers[id])).length} / ${a.ids.length}`, `已答 ${a.ids.filter(id=>complete(byId[id],a.answers[id])).length} / ${a.ids.length}`)}</summary>
          <div className="fm-line fm-index">{a.ids.map((id,i)=><button type="button" className="btn"
            key={id} aria-pressed={a.index===i} onClick={()=>commit({index:i})}>{i+1}{complete(byId[id],a.answers[id])?' ✓':''}</button>)}</div>
        </details>
        <p>{(zh ? axes : EXAM_AXES_EN)[item.axis]} · {pick(`Q ${a.index+1} / ${a.ids.length}`, `第 ${a.index+1} / ${a.ids.length} 题`)}{item.axis===4?pick(' · Safety veto', ' · 安全否决项'):''}</p>
        <Question item={item} options={a.options[current]} answer={a.answers[current]??''}
          change={answer=>commit({answers:{...a.answers,[current]:answer}})}/>
      </>}
      <label>{pick('Working & site notes (ungraded)', '推导与现场记录 · 不计分')}<textarea rows={3} maxLength={2000} value={a.notes[current]??''}
        onChange={e=>commit({notes:{...a.notes,[current]:e.target.value}})} placeholder={pick('What test point would read differently if your hypothesis were false?', '若我的判断不成立，哪个测点应出现不同读数？')}/></label>
      <div className="fm-line">
        {!a.work && <><button type="button" className="btn" disabled={!a.index} onClick={()=>commit({index:a.index-1})}>{pick('Previous', '上一题')}</button>
          <button type="button" className="btn" disabled={a.index===a.ids.length-1} onClick={()=>commit({index:a.index+1})}>{pick('Next', '下一题')}</button></>}
        {confirm?<><span>{a.work?pick('Submit logged evidence now?', '确认提交当前证据？'):pick(`${a.ids.filter(id=>!complete(byId[id],a.answers[id])).length} unanswered`, `未完成 ${a.ids.filter(id=>!complete(byId[id],a.answers[id])).length} 题`)}</span>
          <button type="button" className="btn" onClick={()=>setConfirm(false)}>{pick('Keep checking', '继续检查')}</button>
          <button type="button" className="btn btn-primary" onClick={()=>commit({},true)}>{zh?'确认交卷':'Confirm submission'}</button></>:
          <button type="button" className="btn btn-primary" onClick={()=>setConfirm(true)}>{zh?'交卷':'Submit'}</button>}
      </div>
    </>}
  </div>;
}
