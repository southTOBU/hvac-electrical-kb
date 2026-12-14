import type { Rig } from './schema';

export default {
  id: 'water', title: '冷冻水泵与压差', task: '末端供冷不足。区分滤网堵塞、阀门行程不足和反馈漂移。',
  verification: '设定非零泵频率、阀门请求高于 25%，避免关阀或停泵掩盖故障。',
  canVerify: ([hz, opening]) => hz > 0 && opening > 25,
  model: '无静扬程的闭式清水环路。泵扬程压差 = 240(n/50)² − 0.6Q²，管网压降 = KQ²，交点决定 Q（L/s）。阀按线性流量特性简化；停泵时残余静压不计入压差。',
  controls: [['泵频率', 'Hz', 0, 50, 45], ['阀门请求', '%', 0, 100, 90]],
  points: [['泵出口−入口', '差压表', 'kPa', 1], ['滤网两端', '差压表', 'kPa', 1], ['阀门两端', '差压表', 'kPa', 1], ['回水总管', '流量计', 'L/s', 2], ['楼控压差', 'DDC 记录', 'kPa', 1]],
  faults: [
    ['正常', [0, 4], '楼控与独立压差一致。变频改变流量，比较相同频率下的基线。'],
    ['滤网堵塞', [1, 3], '滤网单位流量平方的压降显著增大。核对取压点，按许可隔离卸压后检查。'],
    ['阀门卡限', [2, 3], '阀压降占比升高而流量偏低。对照实际阀杆位置，不能只看请求百分比。'],
    ['压差零漂', [0, 4], '两套压差相差固定 25 kPa，停泵仍偏高。先查引压与调零记录。'],
    ['滤网堵塞与反馈正偏', [0, 1, 3, 4], '先对比同取压点读数，再用滤网压降除以流量平方。偏差 25 kPa 和滤网阻力增大同时存在。'],
  ],
  solve([hz, request], fault) {
    const opening = Math.min(request, fault === 2 ? 25 : 100) / 100;
    const filterK = fault === 1 || fault === 4 ? 2 : 0.12;
    const head = 240 * (hz / 50) ** 2;
    const q2 = opening ? head / (0.6 + 0.8 + filterK + 0.28 / opening ** 2) : 0;
    const pump = head - 0.6 * q2;
    return [pump, filterK * q2, pump - (0.8 + filterK) * q2, Math.sqrt(q2), pump + (fault >= 3 ? 25 : 0)];
  },
} satisfies Rig;
