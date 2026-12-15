import type { ViewTarget } from '../App';
import type { Rig } from '../labs/schema';

export interface LabEntry {
  id: string;
  title: string;
  enTitle: string;
  task: string;
  target: ViewTarget;
}

const modules = import.meta.glob<Rig>('../labs/*.lab.ts', { eager: true, import: 'default' });
export const rigs = Object.values(modules);
export const groups = ['team','electrical','process'] as const;
type Group = typeof groups[number];
function station(group:Group,en:string,title:string,view:ViewTarget['view'],item='',task='') {
  return {group,en,title,task,target:{view,item},href:`#/${view}${item?`/${item}`:''}`};
}
export const stations = {
  dispatch:station('team','AHU-03 + CH-01','综合工单','field','','LoZ 双极验电 热像 复机 交付'),
  models:station('team','3D chiller lab','冷机三维实训','field','models','离心式 Carrier CH-B1-02 水口 ECW LCW ECDW LCDW 3DGS 传感器 测点 过热度 centrifugal'),
  plant:station('team','Plant photos','实景机房','real-plant','','WebCTRL ABB NOKE'),
  meter:station('electrical','Multimeter','万用表','hardware-lab','meter','DMM 万用表 电容 绕组'),
  contact:station('electrical','Contactor & latch','接触器与自锁','instruments','contact','启保停 失压 自锁 热继 95-96'),
  split:station('electrical','Interlocks','二分断点','thermo-lab','triage','LoZ 虚电 双断点'),
  insulation:station('electrical','Insulation','绝缘验电','hardware-lab','megger-est','LOTO 兆欧表 摇表'),
  star:station('electrical','Star–delta','星三角','hardware-lab','star-delta'),
  motor:station('electrical','Motor losses','电机损耗','instruments','motor'),
  phase:station('electrical','Phase loss','三相缺相','instruments','phase'),
  signal:station('electrical','Signals & bus','信号总线','field','signal','4–20 mA 0–10 V 比率 RS-485 Modbus EEV PWM'),
  refrigerant:station('process','Gauges & P–h','双表压焓','thermo-lab','gauges','六工质 SH SC 过热 过冷'),
  txv:station('process','TXV','膨胀阀','hardware-lab','txv'),
  pipe:station('process','Pipe probes','管温互证','hardware-lab','pipe'),
  process:station('process','Recovery & vacuum','回收气密','field','process','OFN 氮气 保压 真空衰减 充注'),
  fluid:station('process','Water & oil','水油快检','field','fluid','丙二醇 冰点 油样'),
  water:station('process','Chiller & pumps','冷机水路','hardware-lab'),
  coil:station('process','Coil duty','盘管温差','instruments','coil'),
  switch:station('process','Pressure switch','压力开关','instruments','switch'),
  pumpdown:station('process','Pump-down','抽空化霜','hardware-lab','pumpdown'),
};
export type Station = keyof typeof stations;
export const labs:LabEntry[]=Object.entries(stations).map(([id,s])=>{
  const rig=rigs.find(r=>r.id===id);
  return {id,title:rig?`${s.title} · ${rig.title}`:s.title,enTitle:s.en,task:`${s.en} ${s.task} ${rig?.task??''}`,target:s.target};
});
labs.push({id:'screw-model',title:'螺杆式实拍模型',enTitle:'Screw chiller in 3D',task:'螺杆机 screw CH-B1-04 Carrier 3D 啮合转子',target:{view:'field',item:'models/screw'}});
labs.push({id:'exam',title:'实战考场',enTitle:'Drills & exams',task:'Exam 笔试 错题本 盲考',target:{view:'exam'}});

export function stationFor(view:string,id:string,token:string):Station {
  if(view==='hardware-lab' && ['contactor','self-latch','latch-meter'].includes(id)) return 'contact';
  if(view==='real-plant') return 'plant';
  if(view==='thermo-lab') return id==='triage'?'split':token==='vacuum'?'process':'refrigerant';
  if(view==='instruments') return rigs.some(r=>r.id===id)?id as Station:'contact';
  return (Object.keys(stations) as Station[]).find(k=>stations[k].target.view===view && stations[k].target.item===id)
    ?? (view==='hardware-lab'?'water':'dispatch');
}

const domains:Record<string,Station>={mind:'dispatch',fund:'meter',draw:'contact',motor:'motor',comp:'meter',
  safe:'insulation',prot:'insulation',meter:'meter',ctrl:'contact',inv:'meter',sens:'signal',bas:'plant',
  ref:'refrigerant',craft:'process',coldchain:'pumpdown',chiller:'water',ts:'split'};
const topics:Record<string,Station>={
  'mind.half-split-search':'split','mind.five-senses-30s':'pipe','fund.three-phase':'phase','motor.starting':'star',
  'motor.soft-starter-bypass':'plant','meter.megger':'insulation','motor.insulation':'insulation','draw.control-circuit':'contact',
  'draw.typical-circuits':'star','ctrl.pressure-switch':'switch','ctrl.solenoid-valve':'pumpdown','ctrl.relay':'contact',
  'ref.txv-eev':'txv','inv.eev':'signal','ref.oil-return':'fluid','ref.discharge-temp':'pipe','bas.ahu':'dispatch',
  'bas.fcu':'coil','bas.vav':'dispatch','bas.chiller':'water','bas.pumps-towers':'water','chiller.vrf-diagnostics':'refrigerant',
  'coldchain.co2-booster-nz':'refrigerant','coldchain.field-interview-playbook':'dispatch',
};
export const topicStation=(id:string)=>stations[topics[id]??domains[id.split('.')[0]]??'dispatch'];
