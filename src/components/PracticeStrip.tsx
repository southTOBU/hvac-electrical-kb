import {useState} from 'react';
import {useLanguage} from '../language';
import {tasks,learned,workKey} from './FieldCover';
import {practiceHref} from '../data/study';

export function PracticeStrip({step,go}:{step:number;go:(id:string)=>void}){
 const {pick:p}=useLanguage();
 const [result,answer]=useState(-1);
 const [memory,save]=useState(learned);
 const [temporary,flag]=useState(false);
 const [id,en,cn,kp]=tasks[step];
 const title=p(en,cn);
 const [question,options,correct,feedback,tag,cta]=([
   [p('The display says STOP. What does it prove?','总览显示“机组停机”，能确认什么？'),
    p(['Safe to open','Status at capture','Every source is off'],['可以开柜','拍照时显示停机','所有电源均已断开']),1,
    p('STOP is a control state. A separate supply or stored energy may remain. Keep the cabinet closed and refer isolation to an authorised worker.','停机只说明控制状态。另路供电和储能仍可能存在。保持柜门关闭，交由获授权人员按现场程序核实隔离。'),'p09-15',p('See panel','查总览屏')],
   [p('Discharge 39.2 °C, condensing saturation 34.0 °C. What is the superheat?','同屏排气 39.2 °C，饱和冷凝 34.0 °C。排气过热度是多少？'),
    ['73.2 K','39.2 K','5.2 K'],2,p('Subtract saturation at the discharge-side pressure. A positive difference alone does not establish normal operation.','用排气温度减同一高压侧对应的饱和温度。39.2 − 34.0 = 5.2 K。仅凭这个差值还不能判定机组正常。'),'p03-04',p('See temperatures','查温度页')],
   [p('Water returning from the load enters which connection?','冷冻水从末端回到机组，先进哪个口？'),
    ['ECW','LCDW','LCW'],0,p('ECW returns to the evaporator. LCW leaves for the load. LCDW belongs to the condenser loop. Confirm direction on the pipe label before comparing temperatures.','ECW 是蒸发器进水，LCW 去末端。LCDW 在冷却水回路。先核对管签，再比较两端温度。'),'ECW',p('See pipe sign','看管签')],
   [p('Why does the trapped vapour rise in pressure?','螺杆机封闭气腔内的蒸气为何升压？'),
    p(['Diffuser slows the jet','Trapped volume shrinks','Water pressure rises'],['扩压器减速','封闭容积缩小','冷却水升压']),1,p('The rotors reduce the trapped volume. In a centrifugal machine the impeller adds energy and a diffuser recovers static pressure.','螺杆转动使封闭气腔缩小。离心机则由叶轮向蒸气做功，扩压器让气流减速并回收静压。'),'principle',p('Trace the vapour','跟随工质')]
 ] as const)[step];
 const next=(step+1)%tasks.length;
 function submit(i:number){
  answer(i);
  if(i===correct&&!memory.includes(id)){
   const sorted=[...new Set([...learned(),...memory,id])];
   save(sorted);
   try{localStorage.setItem(workKey,JSON.stringify(sorted))}catch{flag(true)}
  }
 }
 return <div className="fm-practice">
  <nav aria-label={p('Practice steps','切换练习')}>{tasks.map(([key,name,nameCN],n)=><a key={key} aria-current={step===n?'step':undefined} href={practiceHref(n===3?'screw':'centrifugal',key)}><span className="num">{memory.includes(key)?'✓':'0'+(n+1)}</span> {p(name,nameCN)}</a>)}</nav>
  <div className="fm-task">
   <div><h3>{question}</h3><div className="fm-options">{options.map((v,i)=><button key={v} type="button" aria-pressed={i===result} data-ok={i===result?result===correct:undefined} onClick={()=>submit(i)}>{v}</button>)}</div>
   <output>{result>=0&&<p><b>{result===correct?p('Correct. ','答对了。'):p('Try again. ','再想一步。')}</b>{feedback}{temporary&&p(' Saved for this visit only.',' 本次进度仅在当前会话有效。')}</p>}</output></div>
   <div><button type="button" onClick={()=>go(tag)}>{cta} →</button><a href={'#/studio/'+kp}>{title} · {p('Read','读课文')}</a>
    {result===correct&&<a href={step===3?'#/roadmap':practiceHref(next===3?'screw':'centrifugal',tasks[next][0])}>{step===3?p('Study plan','学习路线'):p('Next exercise','下一题')} →</a>}</div>
  </div>
 </div>
}
