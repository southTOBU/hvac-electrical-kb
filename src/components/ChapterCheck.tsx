import { useId,useLayoutEffect,useRef,useState } from 'react';
import { type ApprenticeQuiz,apprenticeQuizIds,quizFor } from '../data/apprenticeQuiz';
import { useLanguage } from '../language';
import '../styles/chapter-check.css';

type RecordCounts = { correct:number; total:number;lastRight?:boolean };

function readCounts(key:string):RecordCounts {
  try {
    const item=JSON.parse(localStorage.getItem(key)??'null');
    if (Number.isSafeInteger(item?.total) && Number.isSafeInteger(item?.correct)
      && item.total>=item.correct && item.correct>=0 && item.total<Number.MAX_SAFE_INTEGER) {
      return {correct:item.correct,total:item.total,lastRight:item.lastRight};
    }
  } catch { /* Empty or unavailable records start a fresh tally. */ }
  return {correct:0,total:0};
}

export function missedChapters() {
  return apprenticeQuizIds.filter(id=>{
    const row=readCounts('field-master.chapter.v1.lesson-'+id);
    return row.lastRight===false && row.total>row.correct;
  }).map(topic=>({ topic, key:'lesson-'+topic, priority:quizFor(topic,true)?.safety?0:1, time:0, chapter:true }));
}

function Attempt({quiz}:{quiz:ApprenticeQuiz}) {
  const {pick,zh}=useLanguage();
  const name=useId();
  const first=useRef<HTMLInputElement>(null);
  const again=useRef<HTMLButtonElement>(null);
  const key=`field-master.chapter.v1.${quiz.id}`;
  const [counts,setCounts]=useState(()=>readCounts(key));
  const [saved,setSaved]=useState(true);
  const [answer,choose]=useState<number|null>(null);
  const [review,show]=useState(false);
  const focusChange=useRef(false);
  useLayoutEffect(()=>{
    if (!focusChange.current) return;
    focusChange.current=false;
    if (review) again.current?.focus();
    else first.current?.focus();
  },[review]);
  useLayoutEffect(()=>{
    if(location.hash.split('/')[3]==='check') {
      first.current?.focus({preventScroll:true});
      first.current?.closest('form')?.scrollIntoView({block:'center',behavior:'instant'});
    }
  },[]);
  const right=answer===quiz.correctIndex;

  function check() {
    if(review || answer===null) return;
    const next={correct:counts.correct+Number(right),total:counts.total+1,lastRight:right};
    setCounts(next);
    try {
      localStorage.setItem(key,JSON.stringify(next));
      setSaved(true);
    } catch { setSaved(false); }
    focusChange.current=true;
    show(true);
  }
  function retry() {
    choose(null);
    focusChange.current=true;
    show(false);
  }
  return <form className="chapter-check" lang={zh?'zh-CN':'en-NZ'} aria-labelledby={name}
    onSubmit={event=>{event.preventDefault();check();}}>
    <div className="chapter-head">
      <div className="chapter-title">
        <h2 id={name}>{pick('Chapter check','课末练习')}</h2>
        {quiz.safety && <span className="chapter-safety">{pick('Safety decision','安全判断')}</span>}
      </div>
      {counts.total>0 && <span className="chapter-record">{pick('Correct on this question','本题答对')} <span className="num">{counts.correct} / {counts.total}</span></span>}
    </div>
    <fieldset disabled={review}>
      <legend>{quiz.stem}</legend>
      {quiz.options.map((option,i)=>{
        const mark=!review?undefined:i===quiz.correctIndex?'correct':i===answer?'incorrect':undefined;
        return <label className="chapter-row" key={`${quiz.id}-${i}`} data-mark={mark}>
          <input ref={i===0?first:undefined} name={name} value={i} type="radio"
            checked={answer===i} onChange={()=>choose(i)}/>
          <span>
            {mark==='correct' && <strong>{right?pick('Your answer · correct','你的选择 · 正确'):pick('Correct answer','正确选项')}</strong>}
            {mark==='incorrect' && <strong>{pick('Your answer · incorrect','你的选择 · 有误')}</strong>}
            {option}
            {review && <span className="chapter-reason">{quiz.explanations[i]}</span>}
          </span>
        </label>;
      })}
    </fieldset>
    <div className="chapter-actions">
      <output aria-live="polite" aria-atomic="true">
        {review?<><b>{right?pick('Correct','答对了'):pick('Review the reasoning','再看一遍判断依据')} · {pick('Field note','现场要点')}</b>
          <span>{quiz.field}</span></>:pick('Choose one answer to review all options.','选一项并提交，查看逐项解析。')}
      </output>
      {review?<button key="retry" ref={again} className="btn" type="button" onClick={retry}>{pick('Try again','再练一次')}</button>:
        <button key="check" className="btn" type="submit" disabled={answer===null}>{pick('Check answer','提交答案')}</button>}
    </div>
    {review&&saved&&<a className="chapter-route" href="#/roadmap">{right?pick('Continue on the study plan','继续学习路线'):pick('Added to your review list · Study plan','已加入复习 · 查看学习路线')} →</a>}
    {!saved && <span className="chapter-volatile">{pick('Storage unavailable. This attempt will be lost on leaving the page.','本机存储不可用，离开本页后会丢失本次记录。')}</span>}
  </form>;
}

export function ChapterCheck({section}:{section:string}) {
  const {zh}=useLanguage();
  const quiz=quizFor(section,zh);
  return quiz?<Attempt key={quiz.id} quiz={quiz}/>:null;
}
