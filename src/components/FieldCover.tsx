import { useState } from 'react';
import { ArrowRight, Box, Check, Compass } from 'lucide-react';
import { useLanguage } from '../language';
import '../styles/field-cover.css';

export const workKey='field-master.apprentice.v1';
export const tasks=[
  ['isolation','Know when to stop','先判断能否开工','safe.loto'],
  ['reference','Read the panel','读懂控制面板','ref.discharge-temp'],
  ['water','Trace the water','沿水路找测点','chiller.hydronics-flow'],
  ['rotors','Compare compressors','对照两类压缩机','chiller.screw-capacity-oil']
];
export function learned():string[]{
  try {
    const ids:unknown=JSON.parse(localStorage.getItem(workKey)??'[]');
    return tasks.map(t=>t[0]).filter(id=>Array.isArray(ids)&&ids.includes(id));
  } catch{return []}
}
export function FieldCover(){
  const {pick:p,zh}=useLanguage();
  const [done]=useState(learned);
  const [active,select]=useState(()=>Math.max(0,tasks.findIndex(t=>!done.includes(t[0]))));
  const screw=active===3;
  const slug=screw?'screw':'centrifugal';
  const [absent,hide]=useState(false);
  const href=absent?'#/roadmap':'#/field/models/'+slug+'/'+tasks[active][0];
  const prompts=[
    p('The controller says STOP. Is the cabinet safe to open?','面板显示“停机”，能打开控制柜了吗？'),
    p('The discharge reads 39.2 °C. Which number should you subtract?','排气温度 39.2 °C，该减去哪一个温度？'),
    p('Find the chilled water return on the lower waterbox.','从管签追到水室，找出冷冻水回水口。'),
    p('How does a rotor pair raise pressure inside the casing?','壳体内的一对转子怎样把压力升高？')
  ];
  return <section className="fm-cover" aria-label={p('Apprentice practice','入门实训')}>
    <div className="fm-drawing">
      {!absent&&<a href={href} className="fm-render" aria-label={p('Open machine','打开设备')}>
        <img src={'/field-study/'+slug+'/thumb.webp'} alt="" onError={()=>hide(true)}/>
        <span className="num">{screw?'CH-B1-04':'CH-B1-02'}</span>
      </a>}
      <div className="fm-copy">
        <h2>{p('Inside a chiller','跟着实机学冷机')}</h2>
        <p aria-live="polite">{absent?p('Learn from the principles and the training instruments.','从基础原理和仪表模拟开始。'):prompts[active]}</p>
        <a href={href} className="fm-enter"><Box size={18}/>{absent?p('Study plan','学习路径'):done.length===4?p('Practise again','再练一遍'):p('Start exercise','进入实训')}<ArrowRight size={17}/></a>
      </div>
    </div>
    <div className="fm-sequence">
      <span><Compass size={18}/>{zh?'入门练习':'Practice'} <b className="num">{done.length}/4</b></span>
      {tasks.map(([id,en,cn],i)=><button type="button" key={id} aria-pressed={active===i} onClick={()=>select(i)}>
        {done.includes(id)?<Check size={17} aria-label={p('Passed','答对')}/>:<span className="num">0{i+1}</span>}{p(en,cn)}</button>)}
    </div>
  </section>;
}
export function FieldLink({topic}:{topic:string}){
  const {pick:p}=useLanguage();
  const focus=tasks.find(t=>t[3]===topic)?.[0]??(
    /screw|compressor-mech/.test(topic)?'rotors':
    /approach-temp|hydronics|tower|bas.chiller/.test(topic)?'water':
    /^(ref|chiller|sens)\./.test(topic)?'reference':'');
  if(!focus||/vrf|air-modular|refrigerants-co2/.test(topic))return null;
  return <a href={'#/field/models/'+(focus==='rotors'?'screw':'centrifugal')+'/'+focus} className="bay-shortcut"><Box size={16}/>{p('On the machine','实机练习')} · {tasks.find(t=>t[0]===focus)?.[p(1,2)]} <ArrowRight size={16}/></a>;
}
