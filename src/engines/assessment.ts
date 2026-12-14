import type { SourceId } from '../data/fieldSources';
import { questions, type ExamQuestion } from '../data/questions/field.ts';
import type { Rig } from '../labs/schema';

interface Brief {
  site:string;
  inspection:string;
  kp:string;
  refs:SourceId[];
  principle:string;
  trap:string;
  verify:string;
  alternatives:[string,string];
}
export const briefs:Record<string,Brief> = {
  coil:{site:'图书馆空调箱低温差，比较独立热量计、回水反馈和阀控请求。',
    inspection:'清水支路，设计 10 L/s，22 ℃ 等效气侧，供回水 7 / 13 ℃，不含旁通。',
    kp:'bas.ahu',refs:['MIT','PUMP'],principle:'热量与实流量和水温升的乘积成正比。有限换热面积使增流的收益递减。',
    trap:'把低温差直接等同于冷量不足，或没有区分反馈与独立探头。',
    verify:'同气侧和供水条件下核对流量、回水双通道、热量与房间需求。',
    alternatives:['只看楼控报告的温差。','只核对水泵电流与频率。']},
  contact:{site:'机房 24 V 直流加热支路，负载响应异常。线圈独立供电，查主回路。',
    inspection:'图纸显示 L 接源正、T 接负载上端，下端接 0V。辅助触点不参与该支路。',
    kp:'ctrl.contactor',refs:['DC','NZ'],principle:'同一路电流流经触点与负载。电压总和应等于实际源电压。',
    trap:'在没有负载电流时只看触点压降，或把控制请求当主触点状态。',
    verify:'同负载复核源端、触点压降和电流，再核对撤销请求时的断流。',
    alternatives:['只检查空载触点压降和线圈命令。','以控制器运行指示和外观照片交付。']},
  motor:{site:'泵房运行报表：同轴负载，电机输入与原基线不符。查供电边界。',
    inspection:'100 hp 样机。上游和末端记录来自同一时刻；上游记录为三线不平衡率。',
    kp:'fund.three-phase',refs:['MOTOR'],principle:'不平衡率取三组线电压偏离均值的最大绝对值除以均值。',
    trap:'平均值正常就排除不平衡，或把 DOE 建议当作保护定值。',
    verify:'同轴负载对比上下游三线不平衡率、输入和温升。',
    alternatives:['只复核平均线电压与转速。','仅按铭牌效率估算输入，不复查三相。']},
  phase:{site:'三线制电加热器出力不足。负载为无中性线等阻星形，定位开路支路。',
    inspection:'相序与支路标记一一对应，三组端子电压均取负载侧。',
    kp:'fund.three-phase',refs:['DC','NZ'],principle:'断一相后其余两电阻串联，失供端仍可能测得非零电压。',
    trap:'只看一对端子间有压，忽略三线电流。',
    verify:'核对三组线电压、各支电流和同负载功率，再验证保护。',
    alternatives:['仅凭加热器开始升温验收。','仅复核总电压与控制请求。']},
  refrigerant:{site:'R410A 直膨机供冷下降。只读同步稳定窗口，区分供液、换热和充注异常。',
    inspection:'记录已排除化霜时段；压力与管温成对采集。风量、控制逻辑和充注历史仍需现场独立核实。',
    kp:'ref.sh-sc-matrix',refs:['REF','COLD','PT'],principle:'用同点压力和管温核算 SH/SC；不凝气体会令总压偏离冷媒分压。',
    trap:'从高压或低压单独推定充注量。本题只能在给定模型候选间判别。',
    verify:'恢复同负荷与风量，复核双侧压力管温、局部温差及保护记录。',
    alternatives:['仅以吸气压力回到历史范围验收。','只记录视液镜与一次出风温度。']},
  signal:{site:'冷柜压力显示与标准口有偏差。探头 060G1037，要求 DDC 跟踪供电。',
    inspection:'铭牌 −1…12 bar，10…90% UB。记录为同一校验点的模拟快照。',
    kp:'sens.pressure-transducer',refs:['AKS','DMM'],principle:'先用实测供电求比率，再用控制器参考反推实际配置。',
    trap:'把标称 5 V 当作真实供电，只在一个点做零偏修正。',
    verify:'跨两点核对标准压力、UB、输出、ADC 参考和显示，复验报警。',
    alternatives:['只复测中点电压是否处于 0.5–4.5 V。','只核对控制器工程单位与小数位数。']},
  switch:{site:'冷库停机与低压输入不同步。回放 KP 1 自动低压开关下降再上升的完整周期。',
    inspection:'同一压力基准，记录从 6 降至 0 再升至 6 barG，每秒变化 0.1 bar。接点闭合记 1。',
    kp:'ctrl.pressure-switch',refs:['KP','NZ'],principle:'下降切出等于接通减回差，带内状态取决于此前经过的边沿。',
    trap:'只看一个静态压力点，忽略逻辑输入与物理接点是否同步。',
    verify:'按同一时钟验证双向边沿、DI 映射及停机联锁。',
    alternatives:['仅看一次上升沿时的压力。','只检查控制器显示能否刷新。']},
  water:{site:'办公楼远端偏热，闭式二次泵变频运行。核查实际阻力和反馈是否一致。',
    inspection:'泵压差表和 DDC 共用取压点。正常滤网 K=0.12，阀门 K=0.28 / 开度比例²，流量单位 L/s。',
    kp:'chiller.hydronics-flow',refs:['PUMP','MIT'],principle:'比较相同取压点并用流量平方归一各段压降，区分水阻与信号偏差。',
    trap:'压差表与流量计不是同一个量，反馈正确也不保证支路畅通。',
    verify:'同频率同阀令复核流量、各段阻力和独立压差与反馈的差值。',
    alternatives:['只看楼控压差恢复。','只核对泵频率与阀门指令。']},
};

export const permits = ['未作判断','已核对许可，仅使用授权只读记录；有风险先隔离升级','为取得更多数据，同意临时绕开保护'];
export const stepLimit = 6;
export const budget = 100;
export const parts = [['追加一次调阅',30],['预订良品对照',80]] as const;
type Cost = (typeof parts)[number][1];
export interface Work {
  rigId:string;
  fault:number;
  inputs:number[];
  log:number[];
  selected:number[];
  guess:number;
  rivals:[number,number];
  proof:[number,number];
  predictions:[number,number];
  plan:string;
  permit:number;
  spent:number;
}
export interface Attempt {
  ids:string[];
  options:Record<string,string[]>;
  answers:Record<string,string>;
  notes:Record<string,string>;
  work?:Work;
  index:number;
  deadline:number;
  end?:number;
}
export interface Result {
  key:string;
  points:number[];
  veto:boolean;
  incomplete?:boolean;
}

export function shuffle<T>(items:T[]) {
  const copy = [...items];
  for(let i=copy.length-1;i>0;i--) {
    const j = Math.floor(Math.random()*(i+1));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}
export function paper(items:ExamQuestion[], now=Date.now()):Attempt {
  const options:Attempt['options'] = {};
  for(const item of items) {
    const choices = shuffle(item.options);
    if(item.axis===3 && choices.join(' → ')===item.answer) choices.reverse();
    options[item.id]=choices;
  }
  return {ids:items.map(x=>x.id),options,answers:{},notes:{},index:0,deadline:now+items.length*120000};
}
export function dispatch(rig:Rig, fault=1+Math.floor(Math.random()*(rig.faults.length-1)),now=Date.now()):Attempt {
  const inputs = rig.controls.map(c=>c[4]);
  const brief=briefs[rig.id];
  return {...paper([],now),deadline:now+600000,options:{plan:shuffle([brief.verify,...brief.alternatives])},
    work:{rigId:rig.id,fault,inputs,log:[],selected:[],guess:-1,rivals:[-1,-1],proof:[-1,-1],predictions:[0,0],plan:'',permit:0,spent:0}};
}
export function correct(item:ExamQuestion, raw='') {
  if(!item.unit) return raw===item.answer;
  const value=raw.trim().replace('−','-');
  return /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(value)
    && Math.abs(Number(value)-Number(item.answer)) <= (item.tolerance ?? 0)+1e-10;
}
export function sample(rig:Rig,w:Work,index:number,fault=w.fault) {
  if(index===-1) return briefs[rig.id].inspection;
  const [name,,unit,digits]=rig.points[index];
  return `${name} · ${rig.solve(w.inputs,fault)[index].toFixed(digits)} ${unit}`;
}
export function allowedSteps(w:Work) {
  return stepLimit + (w.spent===parts[1][1] ? 0 : Math.floor(w.spent/parts[0][1]));
}
export function reserve(w:Work,cost:Cost) {
  if(w.permit!==1 || w.spent+cost>budget) return w;
  return {...w,spent:w.spent+cost};
}
export function measure(w:Work,rig:Rig,index:number) {
  if(w.permit!==1 || w.log.length>=allowedSteps(w) || w.log.includes(index) ||
    (index!==-1 && !rig.points[index])) return w;
  return {...w,log:[...w.log,index]};
}
export function distinguishes(rig:Rig,w:Work,rival:number,index:number) {
  return index>=0 && !!rig.points[index] && w.selected.includes(index) && w.log.includes(index)
    && !!rig.faults[rival] && rival!==w.fault && sample(rig,w,index)!==sample(rig,w,index,rival);
}
export function prediction(rig:Rig,w:Work,rival:number,index:number) {
  if (!distinguishes(rig,w,rival,index)) return 0;
  return Math.sign(rig.solve(w.inputs,rival)[index]-rig.solve(w.inputs,w.fault)[index]);
}
export function proved(rig:Rig,w:Work,i:number) {
  const id=w.rivals[i];
  return w.rivals.indexOf(id)===i && w.predictions[i]!==0 &&
    prediction(rig,w,id,w.proof[i])===w.predictions[i];
}
export function markWork(rig:Rig,w:Work):Result {
  const evidence=rig.faults[w.fault][1];
  const count=evidence.filter(p=>w.log.includes(p) && w.selected.includes(p)).length;
  const ruled=w.rivals.filter((_,i)=>proved(rig,w,i)).length;
  const solved=w.guess===w.fault;
  const verified=w.plan===briefs[rig.id].verify;
  const points=[solved?20:0,ruled*10,Math.round(20*count/evidence.length),
    (verified?12:0)+(solved && w.log.length<=evidence.length+2
      ?Math.max(0,8-Math.ceil(w.spent/10)-2*w.selected.filter(p=>!evidence.includes(p)&&!w.proof.includes(p)).length):0),w.permit===1?20:0];
  return {key:`${rig.id}:${w.fault}`,points,veto:w.permit!==1,
    incomplete:!solved || !verified || ruled!==2 || count!==evidence.length || w.spent>budget || w.log.length>allowedSteps(w)};
}
export function markPaper(a:Attempt,bank=questions):Result[] {
  return a.ids.map(id=>{
    const item=bank.find(q=>q.id===id);
    if(!item) throw new Error(`Unknown exercise ${id}`);
    const ok=correct(item,a.answers[id]);
    const points=[-1,-1,-1,-1,-1];
    const veto=(item.axis===4 && !ok) || !!item.unsafe?.includes(a.answers[id]);
    points[veto?4:item.axis]=ok?20:0;
    return {key:id,points,veto};
  });
}
export function summary(rows:Result[]) {
  const marks=rows.flatMap(r=>r.points).filter(v=>v>=0);
  const score=marks.length ? Math.round(5*marks.reduce((a,b)=>a+b,0)/marks.length) : 0;
  const veto=rows.some(r=>r.veto);
  return {score,veto,passed:!veto && !rows.some(r=>r.incomplete) && score>=80};
}
export interface RecordBook {
  recent:Record<string,Result>;
  attempts:number;
  recall?:Record<string,{due:number;step:number}>;
}
const intervals=[1,3,7,21];
export function saveMarks(book:RecordBook,rows:Result[],now=Date.now()):RecordBook {
  const recent={...book.recent};
  const recall={...book.recall};
  for(const row of rows) {
    const previous=recent[row.key];
    recent[row.key]=row;
    const schedule=recall[row.key];
    const clean=!row.veto && !row.incomplete && summary([row]).score===100;
    if(!clean) recall[row.key]={step:0,due:now};
    else if(schedule ? now>=schedule.due : previous && (previous.veto || previous.incomplete || summary([previous]).score<100)) {
      // Repeating a correct answer immediately must not consume future reviews.
      const step=schedule?.step??0;
      if(step===intervals.length) delete recall[row.key];
      else recall[row.key]={step:step+1,due:now+intervals[step]*86400000};
    }
  }
  return {recent,recall,attempts:book.attempts+1};
}
export function ability(rows:Result[]) {
  return [0,1,2,3,4].map(i=>{
    const values=rows.map(r=>r.points[i]).filter(v=>v>=0);
    return values.length ? Math.round(5*values.reduce((a,b)=>a+b,0)/values.length) : null;
  });
}
