// Educational R410A circuit. Values are fixtures for this rig, not plant limits.
export function ofn(startGauge: number, startC: number, endC: number) {
  return (startGauge + 101.325) * (endC + 273.15) / (startC + 273.15) - 101.325;
}

export function evacuation(minutes: number, wet: boolean) {
  // Two fitted time scales represent the local pump inlet and remote volume.
  const pump = 80 + 759920 * Math.exp(-minutes / 1.7);
  const system = 180 + 759820 * Math.exp(-minutes / 4) + (wet ? 920 * (1 - Math.exp(-minutes / 4)) : 0);
  return { pump, system, hold: system + (wet ? 860 : 95) };
}

export const operations = [
  '核对工质、油品、授权和安全边界',
  '核定钢瓶余量并称重回收',
  '完成检漏与修复，按本题工艺分级引入 OFN',
  '保压复核并安全卸除 OFN',
  '隔离泵，核对系统端回升',
  '确认胶管无空气，按铭牌液相称重充注',
] as const;
export type Setup = {
  permit: boolean; gas: 'R410A' | 'R32' | 'CO2'; tare: number; gross: number; leak: boolean;
  stage: number; endC: number; wet: boolean; minutes: number; remote: boolean;
  purged: boolean; liquid: boolean; charge: number;
};
export const setup: Setup = { permit: false, gas: 'R410A', tare: 6, gross: 12, leak: true, stage: 0,
  endC: 12, wet: true, minutes: 24, remote: false, purged: false, liquid: false, charge: 2.4 };
export function service(s: Setup) {
  const limit = s.tare + Math.min(8.5, .8 * 10 * 1.0);
  const predicted = ofn(1000, 23, s.endC);
  const actual = predicted - (s.leak ? 34 : 0);
  const vac = evacuation(s.minutes, s.wet);
  const refusal = !s.permit ? '未确认授权、全能源隔离、通风、回收设备与适用规程。'
    : s.gas === 'R32' ? '工质不符。R32 微燃：排除点火源、通风检漏、核对防爆与 A2L 设备要求，停止本单。'
    : s.gas === 'CO2' ? '工质不符。CO₂ 有窒息与高压风险，撤离报警区域，由授权人员核查监测与通风，停止本单。'
    : s.stage === 1 && (s.gross < s.tare || s.gross + 2.1 > limit) ? '预计超出本题瓶重上限或称重异常，禁止回收至该瓶。'
    : s.stage === 3 && Math.abs(actual - predicted) > 5 ? '温度修正后压降超出本题误差带。重新检漏、修复并分级复压。'
    : s.stage === 4 && (!s.remote || vac.system > 500 || vac.hold > 650) ? '泵端不能代替系统端。核对测点、干燥与隔离回升。'
    : s.stage === 5 && (!s.purged || !s.liquid || s.charge !== 2.4) ? '胶管空气、气相取液或质量不符，禁止充注。' : '';
  return { limit, predicted, actual, vac, refusal };
}

export function signal(percent: number, supply: number, load: number) {
  const target = 4 + .16 * percent;
  // 24 V loop with a transmitter that needs at least 10 V of headroom.
  const ma = Math.min(target, 14000 / load);
  const ratio = .1 + .008 * percent;
  return { target, ma, volts: percent / 10, drop: ma * load / 1000, output: ratio * supply,
    indicated: (ratio * supply - .5) * 25, corrected: (ratio - .1) * 125 };
}

export function bus(termination: number, biased: boolean, reversed: boolean) {
  // Idle bias divider: 680 ohm pull-up and pull-down; differential source 3.3 V / 40 ohm.
  const parallel = termination ? 120 / termination : Infinity;
  const idle = biased ? 5 / (1 + 1360 / parallel) : 0;
  const level = 3.3 / (1 + 40 / parallel);
  const gamma = termination === 2 ? 0 : termination === 3 ? -1 / 3 : 1;
  const bits = [0, 0, 1, -1, 1, 1, -1, -1, 1, -1, 0, 0];
  const v = (i: number) => bits[i] ? bits[i] * level : idle;
  const samples = Array.from({ length: bits.length * 16 }, (_, t) => {
    const i = Math.floor(t / 16);
    const echo = (v(i) - v(i - 1)) * gamma * .38 * Math.exp(-(t % 16) / 3);
    return (v(i) + echo) * (reversed ? -1 : 1);
  });
  return { parallel, idle: reversed ? -idle : idle, samples };
}

// CoolProp 8.1.0 INCOMP::MPG-n%, 293.15 K / 101325 Pa.
// Mass %, freezing point (C), density (kg/m3), cp (J/kg/K).
export const glycol = [
  [15,-4.872,1010.39,4027.7], [20,-7.173,1014.78,3976.8], [25,-9.785,1019.28,3920.5],
  [30,-12.789,1023.78,3857.0], [35,-16.321,1028.17,3785.7], [40,-20.568,1032.27,3706.7],
  [45,-25.767,1035.95,3621.1],
];

export function waterRound(flow: number, offset: number, bias: number) {
  // Indicated values, in kPa and K. The same gauge is used for both pressures.
  const outlet = 184 + offset;
  const inlet = outlet + 40 * (flow/10)**2;
  const direct = 5 + bias;
  const swapped = 5 - bias;
  return { inlet, outlet, direct, swapped };
}

// Lumped electrical defrost: a cold coil warms, ice melts at 0 C, then bare metal heats.
export function defrost(iceKg: number, bias: number, minute: number) {
  const net = 1.8 * 60; // kJ/min after losses
  const coldCapacity = 32 + 2.1 * iceKg;
  const sensible = coldCapacity * 18;
  const melt = iceKg * 334;
  const stop = Math.min(30, (sensible + melt + 32 * (12 - bias)) / net);
  const dripEnd = stop + 3;
  const energy = net * Math.min(stop,minute);
  const hot = energy < sensible ? -18 + energy/coldCapacity : Math.max(0,energy-sensible-melt)/32;
  const residual = Math.max(0,iceKg - Math.max(0,energy-sensible)/334);
  const coil = -18 + (hot+18) * Math.exp(-Math.max(0,minute-dripEnd)/4);
  const fan = minute>=dripEnd+2 && coil+bias<=-5;
  return {stop,dripEnd,coil,indicated:coil+bias,residual,fan,
    stage:minute<stop?'加热':minute<dripEnd?'滴水':fan?'制冷与送风':'制冷 · 风机延时'};
}
