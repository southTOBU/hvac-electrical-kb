import type { Rig } from './schema';

// DOE Motor Systems Tip Sheet #7, Table 1. Rows: 50/75/100% load.
const efficiency = [[96.1,95.5,94.1],[95.2,95.1,93.9],[94.4,94.4,93]];
export function unbalance(a: number,b: number,c: number) {
  const mean = (a+b+c)/3;
  return 100*Math.max(Math.abs(a-mean),Math.abs(b-mean),Math.abs(c-mean))/mean;
}
export function sampleEfficiency(load: number, skew: number) {
  const row = load < 75 ? 0 : 1;
  const col = skew < 1 ? 0 : 1;
  const fraction = (skew-col)/(col ? 1.5 : 1);
  const at = (n: number) => efficiency[n][col]*(1-fraction)+efficiency[n][col+1]*fraction;
  return at(row)+(at(row+1)-at(row))*(load-50-row*25)/25;
}
export default {
  id: 'motor', title: '电机不平衡与损耗', task: '运行记录显示相同轴负载下的输入功率变化。区分上游与末端不平衡。',
  model: 'DOE 表 1 的 100 hp 样机，1 hp 取 0.746 kW。50–100% 负载和 0–2.5% 不平衡内双线性插值。电压组为合成对照，不模拟相量或保护时限。三组电压均为线电压。',
  controls: [['轴负载','%',50,100,75]],
  points: [['上游','电能记录','%',2],['T1–T2','电压记录','V',2],['T2–T3','电压记录','V',2],['T3–T1','电压记录','V',2],['电机输入','功率计','kW',2],['轴端','测功记录','kW',2],['效率','对照表','%',2],['热损','计算','kW',2]],
  faults: [
    ['正常',[4,5],'输入功率大于轴功率，差值为损耗。'],
    ['上游不平衡 1%',[0,1,2,3],'先核对上游，再看电机端。建议线不是保护动作点。'],
    ['末端不平衡 2.5%',[0,1,2,3],'上游平衡而末端偏差大，调查两点间配电；不能只凭电压判定具体接头。'],
    ['上游及末端叠加',[0,1,2,3],'上游已有 1%，末端达到 2.5%。必须分段复测，不把全部偏差归给电源。'],
  ],
  solve([load],fault) {
    const d = [0,4.6,11.5,11.5][fault];
    const volts = [460+d/2,460+d/2,460-d] as const;
    const eta = sampleEfficiency(load,unbalance(...volts));
    const shaft = 74.6*load/100;
    const input = shaft*100/eta;
    return [fault===1 || fault===3 ? 1 : 0,...volts,input,shaft,eta,input-shaft];
  },
} satisfies Rig;
