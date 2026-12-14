/**
 * Deterministic Commercial Refrigeration Thermodynamics & Fault Physics Engine
 * Pure TypeScript, zero external runtime dependencies.
 * Saturation pressures interpolated from paired CoolProp bubble/dew isobars
 * for R22, R410A, R134a, R404A, R32, and R744 (CO2, including transcritical gas-cooler region).
 */

import { gas, properties } from './properties.ts';
import { ptEdges } from './ptEdges.ts';

export type RefrigerantId = 'R22' | 'R410A' | 'R134a' | 'R404A' | 'R32' | 'R744';

export interface RefrigerantSpec {
  id: RefrigerantId;
  name: string;
  safetyClass: 'A1' | 'A2L';
  glideK: number;
  criticalTempC: number;
  criticalPressureBarA: number;
  typicalApp: string;
  oilType: string;
  color: string;
  // Typical liquid/vapor enthalpy baseline for visual lg P-h dome (kJ/kg)
  hCrit: number;
  hLatent0C: number;
}

export const REFRIGERANTS: Record<RefrigerantId, RefrigerantSpec> = {
  R22: {
    id: 'R22',
    name: 'R22（国内存量老水机 / 螺杆机 / 传统定频）',
    safetyClass: 'A1',
    glideK: 0.0,
    criticalTempC: 96.145,
    criticalPressureBarA: 49.9,
    typicalApp: '国内存量水冷螺杆机（约克/顿汉布什/汉钟/国祥）、风冷模块与老式工业冷水机',
    oilType: '矿物油（MO）/ 烷基苯油（AB，不强吸湿但忌混入 POE）',
    color: '#16A34A',
    hCrit: 305,
    hLatent0C: 205,
  },
  R410A: {
    id: 'R410A',
    name: 'R410A（商用 VRF / 模块机主力）',
    safetyClass: 'A1',
    glideK: 0.1,
    criticalTempC: 71.344,
    criticalPressureBarA: 49.012,
    typicalApp: '大金 VRV / 美的 MDV / 风冷热泵模块机',
    oilType: 'POE 酯类油（强吸湿）',
    color: '#D9468F',
    hCrit: 310,
    hLatent0C: 221,
  },
  R134a: {
    id: 'R134a',
    name: 'R134a（水冷螺杆 / 离心大冷机主力）',
    safetyClass: 'A1',
    glideK: 0.0,
    criticalTempC: 101.062,
    criticalPressureBarA: 40.59276,
    typicalApp: '开利 30XW/19XR / 约克 / 麦克维尔大型水冷机组',
    oilType: 'POE 酯类油',
    color: '#0EA5E9',
    hCrit: 300,
    hLatent0C: 199,
  },
  R404A: {
    id: 'R404A',
    name: 'R404A（商超低温冷库 / 并联机组）',
    safetyClass: 'A1',
    glideK: 0.7,
    criticalTempC: 72.12,
    criticalPressureBarA: 37.348,
    typicalApp: '比泽尔/谷轮商超并联机组、-18℃ 冷冻库',
    oilType: 'POE 酯类油',
    color: '#EA580C',
    hCrit: 295,
    hLatent0C: 166,
  },
  R32: {
    id: 'R32',
    name: 'R32（A2L 微燃 · 澳新新一代主流）',
    safetyClass: 'A2L',
    glideK: 0.0,
    criticalTempC: 78.105,
    criticalPressureBarA: 57.82645,
    typicalApp: '新西兰商用轻商分体、新一代 VRV 与热泵',
    oilType: 'POE / PVE 油（须防爆真空泵与回收机）',
    color: '#2563EB',
    hCrit: 350,
    hLatent0C: 315,
  },
  R744: {
    id: 'R744',
    name: 'R744 CO₂（新西兰商超跨临界杀手锏）',
    safetyClass: 'A1',
    glideK: 0.0,
    criticalTempC: 30.9782,
    criticalPressureBarA: 73.77298,
    typicalApp: 'McAlpine Hussmann / 新西兰 22%+ 超市 Booster 跨临界并联机',
    oilType: 'PAG / 高压专用 POE 油',
    color: '#10B981',
    hCrit: 335,
    hLatent0C: 231,
  },
};

const ATM_BAR = 1.01325;

function blend(a: number, b: number, fraction: number) {
  return a + (b - a) * Math.max(0, Math.min(1, fraction));
}

function interpolate(axis: number[], values: number[], x: number) {
  const upper = axis.findIndex(v => v >= x);
  if (upper < 0) return values[values.length - 1];
  if (!upper) return values[0];
  return blend(values[upper - 1], values[upper], (x - axis[upper - 1]) / (axis[upper] - axis[upper - 1]));
}

function saturation(fluid: RefrigerantId, t: number, col: 0 | 1) {
  const rows = properties[fluid];
  const i = rows.findIndex(row => row[col] >= t);
  if (i < 0) return rows[rows.length - 1];
  if (!i) return rows[0];
  const [a, b] = [rows[i - 1], rows[i]];
  return a.map((v, k) => blend(v, b[k], (t - a[col]) / (b[col] - a[col])));
}

const offsets = [0, 5, 10, 20, 40, 60, 80, 100, 140, 200, 260];
const enthalpies = (row: number[]) => [row[4], ...row.slice(9, 19)];

function gasRow(p: number, quantity: 0 | 1) {
  const row = Math.max(0, Math.min(22, Math.floor((p - 74) / 2)));
  return gas[row][quantity].map((v, i) => blend(v, gas[row + 1][quantity][i], (p - 74) / 2 - row));
}

const ptTables = Object.fromEntries((Object.keys(properties) as RefrigerantId[]).map(fluid =>
  [fluid, [...properties[fluid], ...ptEdges[fluid]].sort((a,b)=>a[2]-b[2])]
)) as Record<RefrigerantId, number[][]>;

// Do not extend the saturation line through a critical point or clip to an endpoint.
function ptValue(fluid: RefrigerantId, x: number, from: number, to: number) {
  const rows = ptTables[fluid];
  const i = rows.findIndex(row => row[from] >= x - 1e-9);
  if (i < 0 || x < rows[0][from] - 1e-9) return Number.NaN;
  if (i === 0) return rows[0][to];
  const a = rows[i-1], b = rows[i];
  return blend(a[to], b[to], (x-a[from])/(b[from]-a[from]));
}

export function satPressureBarG(fluid: RefrigerantId, tempC: number, side: 'bubble' | 'dew' = 'bubble'): number {
  return ptValue(fluid, tempC, side === 'dew' ? 1 : 0, 2) - ATM_BAR;
}

/** Inverse saturation temperature (°C) from gauge pressure (barG) */
export function satTempFromBarG(fluid: RefrigerantId, pBarG: number, side: 'bubble' | 'dew' = 'bubble'): number {
  return ptValue(fluid, pBarG + ATM_BAR, 2, side === 'dew' ? 1 : 0);
}

export function chillerEnthalpy(evap: number, cond: number) {
  // Synthetic R134a duty: 5 K suction superheat and 5 K liquid subcooling.
  return { h1: saturation('R134a', evap, 1)[9], h4: saturation('R134a', cond, 0)[5] };
}

export type ThermoFaultId =
  | 'normal'
  | 'undercharge'
  | 'overcharge'
  | 'restriction'
  | 'condenser-fouled'
  | 'evap-starved-air'
  | 'non-condensable';

export interface ThermoFaultPreset {
  id: ThermoFaultId;
  label: string;
  shortTag: string;
  description: string;
  chargePct: number;       // 100 = nominal
  condFoulingPct: number;  // 0 = clean, 100 = severe scaling/dirt
  evapFlowPct: number;     // 100 = nominal airflow/waterflow
  restrictionPct: number;  // 0 = open, 100 = heavily clogged filter-drier/TXV
  airContamPct: number;    // 0 = pure refrigerant, 100 = heavy air contamination
  masterVerdict: string;
  firstAction: string;
  linkedKp: string;
}

export const THERMO_FAULT_PRESETS: ThermoFaultPreset[] = [
  {
    id: 'normal',
    label: '正常设计工况',
    shortTag: 'HEALTHY',
    description: '充注量精准、换热器洁净、水/风流量达标，TXV 正常调节吸气过热度。',
    chargePct: 100,
    condFoulingPct: 8,
    evapFlowPct: 100,
    restrictionPct: 0,
    airContamPct: 0,
    masterVerdict: '过热度 5–8K、过冷度 4–7K、冷凝趋近温差 2–3K，视液镜满液透明无气泡，压缩机运行电流稳定在额定 RLA 的 80–90%。',
    firstAction: '记录基线运行台账（高低压、SH、SC、三相电流与进出水温差），作为下次 PM 对比基准。',
    linkedKp: 'ref.sh-sc-matrix',
  },
  {
    id: 'undercharge',
    label: '故障：冷媒泄漏缺氟 (-35%)',
    shortTag: 'UNDERCHARGE',
    description: '系统存在焊点或喇叭口慢漏，蒸发器后半段提前汽化，冷凝器底部存液不足。',
    chargePct: 65,
    condFoulingPct: 8,
    evapFlowPct: 100,
    restrictionPct: 0,
    airContamPct: 0,
    masterVerdict: '经典三特征：低压低 + 过热度飙高（>12K） + 过冷度塌陷（<2K）！视液镜出现连续翻滚气泡，压缩机电流偏低但排气过热。',
    firstAction: '不要凭低压直接补充冷媒。核对风水侧、历史充注量及泄漏证据；由授权人员按设备程序检漏、修复并复验。',
    linkedKp: 'ref.sh-sc-matrix',
  },
  {
    id: 'restriction',
    label: '故障：干燥过滤器脏堵/节流堵塞',
    shortTag: 'RESTRICTION',
    description: '未充氮钎焊掉落的氧化铜皮或吸湿酸泥堵死干燥过滤器或 TXV 入口滤网。',
    chargePct: 100,
    condFoulingPct: 10,
    evapFlowPct: 100,
    restrictionPct: 75,
    airContamPct: 0,
    masterVerdict: '本例吸气过热度高，但上游过冷度并未塌陷。对比过滤器两端温差与同负荷压差，区分局部节流、供液不足和测温误差。',
    firstAction: '用配对探头复测，交换探头排除偏差。对照压差与上游过冷度，避免仅按温差换件。不要徒手试温。',
    linkedKp: 'mind.five-senses-30s',
  },
  {
    id: 'condenser-fouled',
    label: '故障：冷凝器结垢 / 翅片油灰糊死',
    shortTag: 'FOULED COND',
    description: '冷却塔水垢附着壳管内壁或风冷翅片被柳絮油灰堵死，散热热阻暴增。',
    chargePct: 100,
    condFoulingPct: 82,
    evapFlowPct: 100,
    restrictionPct: 0,
    airContamPct: 0,
    masterVerdict: '同负荷下冷凝压力和趋近温差一起升高，支持散热受阻。水温差还受流量与负荷影响，不能单凭高压判定结垢。',
    firstAction: '对照冷却介质进出口温度、流量、负荷和探头偏差，再查换热面及不凝气。',
    linkedKp: 'chiller.approach-temp',
  },
  {
    id: 'evap-starved-air',
    label: '故障：蒸发器风量不足 / 盘管结冰',
    shortTag: 'LOW AIRFLOW',
    description: '空调滤网糊死、风机皮带打滑断带、或冷库化霜加热管断路导致盘管结冰阻风。',
    chargePct: 100,
    condFoulingPct: 8,
    evapFlowPct: 42,
    restrictionPct: 0,
    airContamPct: 0,
    masterVerdict: '吸气压力跌落，但因吸热不足导致液态冷媒蒸发不完冲向回气管——【过热度暴跌至 <2K】、吸气管结厚白霜，面临压缩机液击碎阀片致命危机！',
    firstAction: '先停压缩机防液击！执行三界铁律第一步：查滤网、风机电容/皮带与冷库化霜回路，严禁此时补加冷媒。',
    linkedKp: 'mind.three-realms-cut',
  },
  {
    id: 'overcharge',
    label: '故障：冷媒充注过量 (+30%)',
    shortTag: 'OVERCHARGE',
    description: '前任菜鸟“只看低压表盲目补氟”，把过多液态冷媒灌入冷凝器占据有效冷凝面积。',
    chargePct: 130,
    condFoulingPct: 10,
    evapFlowPct: 100,
    restrictionPct: 0,
    airContamPct: 0,
    masterVerdict: '排气高压飙高、压缩机电流偏高、【过冷度异常飙高（>11K）】而过热度偏低，系统在夏季高温午后极易跳高压保护。',
    firstAction: '不得排放或仅按过冷度调整充注量。核对原厂目标、管长、储液器和实际称重记录，排除换热异常。',
    linkedKp: 'craft.recovery-charging',
  },
  {
    id: 'non-condensable',
    label: '故障：抽真空偷懒混入不凝性气体（空气）',
    shortTag: 'AIR INSIDE',
    description: '维修时未用双级泵和微米表抽空，氮气/空气滞留冷凝器顶部占据分压。',
    chargePct: 100,
    condFoulingPct: 12,
    evapFlowPct: 100,
    restrictionPct: 0,
    airContamPct: 75,
    masterVerdict: '本题不凝气增加总压。高压偏高也可来自散热不足或过充，单靠运行读数不能唯一确定。',
    firstAction: '只有已知冷媒、气液共存、充分均温且测点连通时才可比较静态压力与实际冷媒温度。先核对表计、组分和温度梯度。',
    linkedKp: 'ref.non-condensables',
  },
];

export interface ThermoSimInput {
  fluid: RefrigerantId;
  ambientTempC: number;    // 20 .. 45 C (cooling water / outdoor air)
  chargePct: number;       // 50 .. 140
  condFoulingPct: number;  // 0 .. 100
  evapFlowPct: number;     // 30 .. 120
  restrictionPct: number;  // 0 .. 100
  airContamPct: number;    // 0 .. 100
}

export interface ThermoSimOutput {
  isTranscritical: boolean;
  sstC: number;
  sctC: number;
  suctionBarG: number;
  suctionKpaG: number;
  dischargeBarG: number;
  dischargeKpaG: number;
  suctionPipeTempC: number;
  liquidPipeTempC: number;
  dischargePipeTempC: number;
  superheatK: number;
  subcoolingK: number | null;
  condApproachK: number;
  drierDeltaTK: number;
  ampsPctRla: number;
  sightGlass: 'clear' | 'flashing' | 'heavy-bubbles';
  cop: number;
  statusLevel: 'ok' | 'warn' | 'alarm';
  diagnosisHeadline: string;
  // Specific enthalpy (kJ/kg), refrigerant partial pressure (barA).
  phPoints: {
    p1: [number, number]; // Evaporator outlet (suction)
    p2: [number, number]; // Compressor discharge
    p3: [number, number]; // Condenser outlet (liquid)
    p4: [number, number]; // Expansion outlet (evap inlet)
  };
}

export function solveThermoCycle(inp: ThermoSimInput): ThermoSimOutput {
  const limit = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(x) ? x : lo));
  inp = {
    fluid: inp.fluid, ambientTempC: limit(inp.ambientTempC, 18, 45),
    chargePct: limit(inp.chargePct, 50, 140), evapFlowPct: limit(inp.evapFlowPct, 30, 120),
    condFoulingPct: limit(inp.condFoulingPct, 0, 100), restrictionPct: limit(inp.restrictionPct, 0, 100),
    airContamPct: limit(inp.airContamPct, 0, 100),
  };
  const spec = REFRIGERANTS[inp.fluid];
  const chargeDelta = (inp.chargePct - 100) / 100; // -0.5 .. +0.4
  const foul = inp.condFoulingPct / 100;
  const flowDeficit = Math.max(0, (100 - inp.evapFlowPct) / 100);
  const flowExcess = Math.max(0, (inp.evapFlowPct - 100) / 100);
  const rest = inp.restrictionPct / 100;
  const air = inp.airContamPct / 100;

  // Base evaporator saturation temp (commercial AC/chiller ~4C; R404A/R744 commercial coolroom ~-8C)
  const baseSst = inp.fluid === 'R404A' || inp.fluid === 'R744' ? -8.0 : 4.5;
  const sstC = Number(
    (
      baseSst +
      chargeDelta * 6.5 -
      flowDeficit * 11.5 +
      flowExcess * 2.5 -
      rest * 12.0 +
      foul * 1.4
    ).toFixed(1)
  );

  // Condensing saturation temp / gas cooler pressure
  const baseCondRise = inp.fluid === 'R744' ? 4.5 : 10.5;
  const rawSct =
    inp.ambientTempC +
    baseCondRise +
    foul * 13.5 +
    Math.max(0, chargeDelta) * 14.0 -
    Math.max(0, -chargeDelta) * 5.0 -
    rest * 2.0 +
    air * 6.0;

  const isTranscritical = inp.fluid === 'R744' && rawSct >= spec.criticalTempC;
  const table = properties[inp.fluid];
  const upper = isTranscritical ? 60 : Math.min(spec.criticalTempC - 1, table[table.length - 1][0]);
  const sctC = Number(Math.min(rawSct, upper).toFixed(1));

  // Pressures
  const low = saturation(inp.fluid, sstC, 1);
  const high = saturation(inp.fluid, sctC, 0);
  const suctionBarG = Number((low[2] - ATM_BAR).toFixed(2));
  let dischargeBarG: number;
  if (isTranscritical) {
    // Transcritical CO2 optimal high-side pressure rises sharply with gas-cooler outlet temp (~78..108 barG)
    dischargeBarG = Number(Math.min(118, 76 + (rawSct - 31) * 2.4 + air * 5).toFixed(2));
  } else {
    // Non-condensable air adds Dalton partial pressure directly onto condenser gauge
    const airPartialBar = air * (inp.fluid === 'R410A' || inp.fluid === 'R32' ? 4.8 : 2.9);
    dischargeBarG = Number((high[2] - ATM_BAR + airPartialBar).toFixed(2));
  }

  // Superheat (SH): rises on undercharge/restriction, crashes on low evap airflow/overcharge
  const superheatK = Number(
    Math.max(
      0.5,
      6.5 +
        Math.max(0, -chargeDelta) * 24.0 +
        rest * 18.0 -
        flowDeficit * 9.5 -
        Math.max(0, chargeDelta) * 5.0
    ).toFixed(1)
  );

  // Subcooling (SC): drops on undercharge, rises sharply on restriction & overcharge
  const subcoolingK = Number(Math.min(Math.max(0, sctC - inp.ambientTempC),
    Math.max(
      0.4,
      5.5 -
        Math.max(0, -chargeDelta) * 14.0 +
        Math.max(0, chargeDelta) * 22.0 +
        rest * 11.5 -
        foul * 1.2 +
        air * 2.5
    )).toFixed(1)
  );

  const suctionPipeTempC = Number((sstC + superheatK).toFixed(1));
  const liquidPipeTempC = isTranscritical ? sctC : Number((sctC - subcoolingK).toFixed(1));

  // Condenser Approach = effective condensing temp - cooling medium exit temp
  const condApproachK = isTranscritical ? Number((sctC - inp.ambientTempC).toFixed(1)) : Number((2.2 + foul * 8.2 + air * 3.2).toFixed(1));
  const drierDeltaTK = Number((0.2 + rest * 9.5).toFixed(1));

  // Compressor Amps % RLA
  const ampsPctRla = Number(
    Math.max(
      42,
      Math.min(
        138,
        84 +
          foul * 26 +
          Math.max(0, chargeDelta) * 24 -
          Math.max(0, -chargeDelta) * 26 -
          rest * 18 -
          flowDeficit * 14 +
          air * 16
      )
    ).toFixed(0)
  );

  const sightGlass: ThermoSimOutput['sightGlass'] =
    subcoolingK < 2.2 ? 'heavy-bubbles' : subcoolingK < 3.6 || rest > 0.55 ? 'flashing' : 'clear';

  const pHigh = isTranscritical ? dischargeBarG + ATM_BAR : high[2];
  const h1 = interpolate(offsets, enthalpies(low), superheatK);
  const s1 = interpolate(offsets, low.slice(19), superheatK);
  const highH = isTranscritical ? gasRow(pHigh, 0) : enthalpies(high);
  const highS = isTranscritical ? gasRow(pHigh, 1) : high.slice(19);
  const highT = isTranscritical ? highH.map((_, i) => 30 + 2 * i) : offsets.map(x => high[1] + x);
  const idealH = interpolate(highS, highH, s1);
  const h2 = h1 + (idealH - h1) / 0.72;
  const dischargePipeTempC = Number(interpolate(highH, highT, h2).toFixed(1));
  const h3 = isTranscritical ? interpolate(highT, highH, sctC) :
    interpolate([0, 5, 10, 20, 30], [high[3], ...high.slice(5, 9)], subcoolingK);
  const cop = h2 > h1 ? Number(((h1 - h3) / (h2 - h1)).toFixed(2)) : 0;

  // Diagnosis headline & alert level
  let statusLevel: ThermoSimOutput['statusLevel'] = 'ok';
  let diagnosisHeadline = '本模型未触发偏差提示。设备是否可运行还要核对原厂工况范围与保护状态。';

  if (superheatK < 2.5) {
    statusLevel = 'alarm';
    diagnosisHeadline = '过热度偏低，有回液风险。先核实测点和风水侧，不能据此断言已发生液击。';
  } else if (drierDeltaTK > 3.0) {
    statusLevel = 'alarm';
    diagnosisHeadline = '过滤器两端温差增大。对照压差、过热度和上游供液状态，排除探头偏差后再判断是否局部节流。';
  } else if (air > 0.35) {
    statusLevel = 'alarm';
    diagnosisHeadline = '有不凝气分压，高侧总压不可直接反查泡点。显示的过冷度由模拟冷媒分压推算。';
  } else if (condApproachK > 5.5) {
    statusLevel = 'alarm';
    diagnosisHeadline = '冷凝趋近温差超过本题 5.5 K 参考线。检查散热条件，比较同一负荷和流量的基准。';
  } else if (superheatK > 11.5 && subcoolingK < 2.8) {
    statusLevel = 'alarm';
    diagnosisHeadline = '高过热度、低过冷度支持供液不足。核对负荷与泄漏证据，不凭这组读数直接补充冷媒。';
  } else if (subcoolingK > 9.5) {
    statusLevel = 'warn';
    diagnosisHeadline = '过冷度偏高。先区分过充、局部节流和测点偏差，不能据此直接减量。';
  } else if (superheatK > 9.5 || subcoolingK < 3.5 || condApproachK > 4.0) {
    statusLevel = 'warn';
    diagnosisHeadline = '参数轻度偏离基线：建议按“风/水 → 电 → 氟”三界顺序复测核查。';
  }

  if (isTranscritical) {
    diagnosisHeadline = '跨临界：高侧没有冷凝饱和温度或常规过冷度。核对气冷器出口温度、高侧控制目标与吸气过热度。';
    statusLevel = rawSct > 48 || superheatK < 3 || drierDeltaTK > 3 || air > 0.35 ? 'alarm' : 'warn';
  }
  if (rawSct > upper) {
    statusLevel = 'alarm';
    diagnosisHeadline = `高侧超出训练表范围，按 ${upper} ℃ 边界显示。此处不能继续外推或据此诊断。`;
  }

  return {
    isTranscritical,
    sstC,
    sctC,
    suctionBarG,
    suctionKpaG: Math.round(suctionBarG * 100),
    dischargeBarG,
    dischargeKpaG: Math.round(dischargeBarG * 100),
    suctionPipeTempC,
    liquidPipeTempC,
    dischargePipeTempC,
    superheatK,
    subcoolingK: isTranscritical ? null : subcoolingK,
    condApproachK,
    drierDeltaTK,
    ampsPctRla,
    sightGlass,
    cop,
    statusLevel,
    diagnosisHeadline,
    phPoints: {
      p1: [h1, low[2]], p2: [h2, pHigh], p3: [h3, pHigh], p4: [h3, low[2]],
    },
  };
}

/** 15-minute Isolation Vacuum Decay Curve (in Microns) for Craft Verification */
export type VacuumDecayCase = 'tight' | 'moisture' | 'leak';

export function getVacuumDecaySeries(mode: VacuumDecayCase): { min: number; microns: number }[] {
  // Fixed volume: exponentially decaying desorption plus constant ingress Q/V.
  const [start, released, tau, ingress] = {
    tight: [280, 118, 4, 0], moisture: [340, 1260, 4.2, 0], leak: [360, 0, 1, 196],
  }[mode];
  return Array.from({ length: 16 }, (_, min) => ({
    min, microns: Math.round(start + released * (1 - Math.exp(-min / tau)) + ingress * min),
  }));
}
