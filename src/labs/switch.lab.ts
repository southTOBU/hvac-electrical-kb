import type { Rig } from './schema';

export function lowContact(p: number, previous: boolean, start: number, diff: number) {
  if (p >= start) return true;
  if (p <= start - diff) return false;
  return previous;
}

export default {
  id: 'switch', title: '低压开关与事件时序', task: '冷库短周期。回放一次先降压再升压的记录，比较接点和控制器输入。',
  model: 'KP 1 自动型 060-110166，LP 切出 = 接通 − 回差。带内保持前态。合成压力从 6 降至 0 再升至 6 barG，步长 0.1 bar。边沿读数来自完整回放，1 表示闭合。不是现场整定建议。',
  controls: [['回放时刻','s',0,120,45],['接通','barG',3,5,3],['回差','bar',1,2,1]],
  points: [['低侧','压力记录','barG',1],['COM–NO','接点记录','位',0],['DI–COM','输入记录','位',0],
    ['下降沿','事件记录','barG',1],['上升沿','事件记录','barG',1]],
  faults: [
    ['正常',[1,2],'压差带内状态由上次越界决定。'],
    ['回差增大 0.5 bar',[3,4],'下降沿提前或推后要看压力方向。下降至更低压力才切出，上升接通值不变。'],
    ['接通刻度偏高 0.5 bar',[3,4],'两个边沿一起移高 0.5 bar，差值不变。'],
    ['DI 锁存为闭合',[1,2],'降至切出以下时接点已经断开，输入仍为 1；确认时标与输入映射，保持停机。'],
  ],
  canVerify: ([t,start,diff], fault) => fault !== 3 || (t >= 60 - 10*(start-diff) && t < 60 + 10*start),
  verification: '检查输入锁存时，取下降越过切出后、尚未回升到接通前的记录。',
  solve([t,start,diff],fault) {
    const on = start + (fault === 2 ? 0.5 : 0);
    const gap = diff + (fault === 1 ? 0.5 : 0);
    let state = true;
    for (let i=0; i<=t; i++) state = lowContact(Math.abs(i-60)/10,state,on,gap);
    return [Math.abs(t-60)/10,Number(state),Number(fault === 3 || state),on-gap,on];
  },
} satisfies Rig;
