import { solveThermoCycle, THERMO_FAULT_PRESETS } from '../engines/thermoEngine.ts';
import type { Rig } from './schema';

const evidence = [[0, 1, 2, 3], [0, 1, 2, 3], [1, 4], [2, 5], [0, 1], [2, 3], [2, 5]];
export default {
  id: 'refrigerant', title: '冷媒盲诊', task: 'R410A 供冷异常。低压低不等于缺冷媒，先比对同点管温与压力。',
  model: '双表台同源的稳态训练模型，非现场充注依据。用露点算过热度、泡点算过冷度。若夹杂空气，高侧总压不等于冷媒分压。滤网读数为进出口温差。',
  controls: [['室外温度', '℃', 18, 44, 32]],
  points: [['吸气口', '低压表', 'barG', 2], ['吸气管', '温度夹', '℃', 1], ['冷凝侧', '高压表', 'barG', 2], ['液管', '温度夹', '℃', 1], ['过滤器', '双探头', 'K', 1], ['排气管', '温度夹', '℃', 1]],
  faults: THERMO_FAULT_PRESETS.map((p, i) => [p.label, evidence[i], p.masterVerdict]),
  solve([ambientTempC], fault) {
    const s = solveThermoCycle({ ...THERMO_FAULT_PRESETS[fault], fluid: 'R410A', ambientTempC });
    return [s.suctionBarG, s.suctionPipeTempC, s.dischargeBarG, s.liquidPipeTempC, s.drierDeltaTK, s.dischargePipeTempC];
  },
} satisfies Rig;
