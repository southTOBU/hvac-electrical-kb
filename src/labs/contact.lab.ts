import type { Rig } from './schema';

export default {
  id: 'contact', title: '接触器压降', task: '负载带不动，电源还是触点？比较输入、触点与负载端。',
  verification: '保持非零电源。撤令后电流来自同负载停机记录，其余测点跟随当前命令。',
  canVerify: ([source, , command], fault) => source > 0 && (fault === 4 || command === 1),
  model: '24 V 直流纯阻负载，控制线圈独立供电。I = U / (R触 + R负)，触点热功率 = I²R触。断开时忽略漏电。仅为低压等效模型。',
  controls: [['电源', 'V', 0, 30, 24], ['负载', 'Ω', 2, 30, 6], ['线圈命令', '', 0, 1, 1]],
  points: [['电源', '电压表 +/−', 'V', 2], ['主触点', '电压表 L/T', 'V', 3], ['负载', '电压表 R/−', 'V', 2],
    ['回路', '直流钳表', 'A', 2], ['触点发热', '计算值', 'W', 2], ['撤令后电流', '停机记录', 'A', 2]],
  faults: [
    ['正常', [1, 3], '带载时压降低，电流接近 U/R负。无负荷时零压降不能证明触点完好。'],
    ['触点高阻', [1, 3], '带载压降和电流一起看，压降乘电流就是局部发热功率。先隔离再检查，不带电紧固。'],
    ['主触点断路', [1, 3], '有吸合请求但断口承担电源电压，电流为零；实机还需核对线圈与机械动作。'],
    ['供电偏低', [0, 2], '源端和负载端一起偏低。先核实电源与参考点，不要只换接触器。'],
    ['触点粘连', [3, 5], '对照回路电流和撤销命令后的停机记录，负载仍有电流。立即按现场程序隔离，不能用停止按钮代替隔离。'],
  ],
  solve([u, load, command], fault) {
    const source = fault === 3 ? u * 0.7 : u;
    const contact = fault === 1 ? 0.8 : 0.01;
    const closed = fault === 4 || (command && fault !== 2);
    const amps = closed ? source / (contact + load) : 0;
    return [source, source - amps * load, amps * load, amps, amps ** 2 * contact, fault === 4 ? amps : 0];
  },
} satisfies Rig;
