import type { Rig } from './schema';

export const meterBound = (volts: number) => 0.0005 * Math.abs(volts) + 0.001;
export const pressure = (signal: number, supply: number, span = 13) =>
  (signal / supply - 0.1) * span / 0.8 - 1;

export default {
  id: 'signal', title: '比率信号与量程', task: '换表后控制室与独立压力记录不一致。区分供电、测量链和工程量程。',
  model: 'AKS 32R 060G1037：−1…12 bar，信号 = UB × (0.1 + 0.8 × 跨度比例)。DDC 应跟踪 UB。偏移为注入值；误差栏只含 87V MAX 直流档规格项。',
  controls: [['标准压力','barG',0,12,5], ['基准供电','mV',4500,5500,5000]],
  points: [['标准口','压力基准','barG',2],['UB–0V','直流表','V',3],['OUT–0V','直流表','V',3],
    ['控制室','DDC','barG',2],['输出误差限','规格计算','mV',2],['采样参考','ADC','V',3]],
  faults: [
    ['正常',[0,3],'改变供电后电压同步变化，比值不变。'],
    ['信号正偏',[0,1,2],'输出比额定多 0.02 UB。比率换算后仍多 0.325 bar，超过传感器 ±0.104 bar 的基本规格项。'],
    ['DDC 上限误设 34 bar',[0,2,3],'控制器按 35 bar 跨度换算，硬件跨度只有 13 bar；核对两个压力点的斜率。'],
    ['供电下陷且参考未跟踪',[0,1,2,5],'测量端供电比基准低，ADC 却仍取原参考。比率传感器的输出随供电下降，不等于压力下降。'],
    ['上限错误且参考未跟踪',[0,1,2,3,5],'先按实际供电复算压力，再用 ADC 参考反查控制器跨度。只改其中之一仍有偏差。'],
  ],
  verification: '基准供电至少 4.8 V，避免下陷被型号供电下限截断。',
  canVerify: ([,mv], fault) => fault < 3 || mv >= 4800,
  solve([p,mv], fault) {
    const reference = mv / 1000;
    const supply = fault >= 3 ? Math.max(4.5, reference - 0.3) : reference;
    const signal = supply * (0.1 + 0.8 * (p + 1) / 13 + (fault === 1 ? 0.02 : 0));
    return [p, supply, signal, pressure(signal, reference, fault === 2 || fault === 4 ? 35 : 13), meterBound(signal) * 1000, reference];
  },
} satisfies Rig;
