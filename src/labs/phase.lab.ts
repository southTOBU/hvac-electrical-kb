import type { Rig } from './schema';

export default {
  id: 'phase', title: '三相缺相定位', task: '三相加热器出力减半。对照三根线的电流和负载侧线电压，找出开路相。',
  model: '三线制等阻星形电加热器，无中性线。正常每支路电压 U/√3；断一相后两支路串联，各分得 U/2。停电不等于已隔离。此模型不适用于旋转电机或变频输出。',
  controls: [['电源线电压', 'V', 360, 440, 400], ['每相电阻', 'Ω', 20, 40, 30]],
  points: [
    ['L1', '交流钳表', 'A', 2], ['L2', '交流钳表', 'A', 2], ['L3', '交流钳表', 'A', 2],
    ['T1–T2', '电压表', 'V', 1], ['T2–T3', '电压表', 'V', 1], ['T3–T1', '电压表', 'V', 1],
    ['加热功率', '计算值', 'kW', 2],
  ],
  faults: [
    ['正常', [0, 1, 2], '三相电流相等。总功率为三支路 I²R 之和。'],
    ['L1 开路', [0, 1, 4], 'L1 无流，L2 与 L3 仍有电流，T2–T3 保留全线电压。'],
    ['L2 开路', [1, 2, 5], 'L2 无流，T3–T1 保留全线电压。缺相端通过负载耦合，不能凭非零电压排除开路。'],
    ['L3 开路', [2, 0, 3], 'L3 无流，T1–T2 保留全线电压。核对三相保护与供电记录，不能因仍有热量就继续运行。'],
  ],
  solve([u, r], fault) {
    const current = u / ((fault ? 2 : Math.sqrt(3)) * r);
    const amps = [1, 2, 3].map(i => i === fault ? 0 : current);
    const volts = [3, 1, 2].map(opposite => !fault || fault === opposite ? u : u / 2);
    return [...amps, ...volts, amps.reduce((p, i) => p + i * i * r, 0) / 1000];
  },
} satisfies Rig;
