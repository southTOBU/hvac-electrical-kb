/**
 * Deterministic Commercial Refrigeration Thermodynamics & Fault Physics Engine
 * Pure TypeScript, zero external runtime dependencies.
 * Saturation pressures fitted via Antoine/Wagner correlations to ASHRAE/CoolProp tables
 * for R410A, R134a, R404A, R32, and R744 (CO2, including transcritical gas-cooler region).
 */

export type RefrigerantId = 'R410A' | 'R134a' | 'R404A' | 'R32' | 'R744';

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
  // Antoine constants for log10(P_bar_abs) = A - B / (T_C + C)
  antoine: [number, number, number];
  // Typical liquid/vapor enthalpy baseline for visual lg P-h dome (kJ/kg)
  hCrit: number;
  hLatent0C: number;
}

export const REFRIGERANTS: Record<RefrigerantId, RefrigerantSpec> = {
  R410A: {
    id: 'R410A',
    name: 'R410A（商用 VRF / 模块机主力）',
    safetyClass: 'A1',
    glideK: 0.1,
    criticalTempC: 71.4,
    criticalPressureBarA: 49.0,
    typicalApp: '大金 VRV / 美的 MDV / 风冷热泵模块机',
    oilType: 'POE 酯类油（强吸湿）',
    color: '#D9468F',
    antoine: [4.5511, 957.88, 262.54],
    hCrit: 310,
    hLatent0C: 221,
  },
  R134a: {
    id: 'R134a',
    name: 'R134a（水冷螺杆 / 离心大冷机主力）',
    safetyClass: 'A1',
    glideK: 0.0,
    criticalTempC: 101.1,
    criticalPressureBarA: 40.6,
    typicalApp: '开利 30XW/19XR / 约克 / 麦克维尔大型水冷机组',
    oilType: 'POE 酯类油',
    color: '#0EA5E9',
    antoine: [4.3133, 941.29, 244.73],
    hCrit: 300,
    hLatent0C: 199,
  },
  R404A: {
    id: 'R404A',
    name: 'R404A（商超低温冷库 / 并联机组）',
    safetyClass: 'A1',
    glideK: 0.7,
    criticalTempC: 72.1,
    criticalPressureBarA: 37.3,
    typicalApp: '比泽尔/谷轮商超并联机组、-18℃ 冷冻库',
    oilType: 'POE 酯类油',
    color: '#EA580C',
    antoine: [3.9645, 721.19, 226.80],
    hCrit: 295,
    hLatent0C: 166,
  },
  R32: {
    id: 'R32',
    name: 'R32（A2L 微燃 · 澳新新一代主流）',
    safetyClass: 'A2L',
    glideK: 0.0,
    criticalTempC: 78.1,
    criticalPressureBarA: 57.8,
    typicalApp: '新西兰商用轻商分体、新一代 VRV 与热泵',
    oilType: 'POE / PVE 油（须防爆真空泵与回收机）',
    color: '#2563EB',
    antoine: [4.6250, 991.14, 266.82],
    hCrit: 350,
    hLatent0C: 315,
  },
  R744: {
    id: 'R744',
    name: 'R744 CO₂（新西兰商超跨临界杀手锏）',
    safetyClass: 'A1',
    glideK: 0.0,
    criticalTempC: 31.1,
    criticalPressureBarA: 73.8,
    typicalApp: 'McAlpine Hussmann / 新西兰 22%+ 超市 Booster 跨临界并联机',
    oilType: 'PAG / 高压专用 POE 油',
    color: '#10B981',
    antoine: [4.8833, 966.10, 289.19],
    hCrit: 335,
    hLatent0C: 231,
  },
};

const ATM_BAR = 1.01325;

/** Saturation pressure in bar gauge (barG) at temperature T (°C) */
export function satPressureBarG(fluid: RefrigerantId, tempC: number): number {
  const spec = REFRIGERANTS[fluid];
  const clampedT = Math.min(tempC, spec.criticalTempC - 0.1);
  const [A, B, C] = spec.antoine;
  const pAbs = Math.pow(10, A - B / (clampedT + C));
  return Math.max(-0.95, pAbs - ATM_BAR);
}

/** Inverse saturation temperature (°C) from gauge pressure (barG) */
export function satTempFromBarG(fluid: RefrigerantId, pBarG: number): number {
  const spec = REFRIGERANTS[fluid];
  const pAbs = Math.max(0.15, pBarG + ATM_BAR);
  if (pAbs >= spec.criticalPressureBarA) return spec.criticalTempC;
  const [A, B, C] = spec.antoine;
  const logP = Math.log10(pAbs);
  return B / (A - logP) - C;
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
    firstAction: '严禁直接补氟！先用氮气保压 + 电子检漏查油迹找漏点，补焊抽真空至 <500 microns 后电子秤定量充注。',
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
    masterVerdict: '与缺氟的生死分水岭：同样是低压低 + 过热度极高，但冷媒全憋在冷凝器里导致【过冷度飙高（>10K）】！手摸干燥过滤器进温出凉（甚至结霜）一秒实锤！',
    firstAction: '用点温枪/手摸干燥过滤器前后温差（>2K 即判脏堵），回收冷媒更换干燥过滤器与清洗 TXV 滤网。',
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
    masterVerdict: '排气高压狂飙、压缩机电流飙升、冷却水进出水温差反而变小，但【冷凝趋近温差 Approach 暴涨至 >7℃】——热量被水垢挡在铜管里传不出去！',
    firstAction: '先确认冷却塔风机皮带与水泵 Y 滤正常，再用冷凝趋近温差锁定壳管结垢，安排机械通炮清洗。',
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
    firstAction: '切勿对空排放！接回收机回收多余冷媒至带秤回收钢瓶，逐步回调至铭牌标准过冷度 4–7K。',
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
    masterVerdict: '高压表针高频微颤、排气温度偏高；最铁证据是【停机彻底冷透后，实测高压对应饱和温度仍高出环境温度 >3℃】！',
    firstAction: '整机停机冷透做静态饱和温差验真，确认后彻底回收旧冷媒、换干燥过滤器并双级泵抽至 <500 microns 重充。',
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
  subcoolingK: number;
  condApproachK: number;
  drierDeltaTK: number;
  ampsPctRla: number;
  sightGlass: 'clear' | 'flashing' | 'heavy-bubbles';
  cop: number;
  statusLevel: 'ok' | 'warn' | 'alarm';
  diagnosisHeadline: string;
  // Normalized P-H polygon coordinates (0..100 X enthalpy, 0..100 Y log-pressure from bottom)
  phPoints: {
    p1: [number, number]; // Evaporator outlet (suction)
    p2: [number, number]; // Compressor discharge
    p3: [number, number]; // Condenser outlet (liquid)
    p4: [number, number]; // Expansion outlet (evap inlet)
  };
}

export function solveThermoCycle(inp: ThermoSimInput): ThermoSimOutput {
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
  const sctC = Number(Math.min(rawSct, isTranscritical ? 46 : spec.criticalTempC - 2.5).toFixed(1));

  // Pressures
  const suctionBarG = Number(satPressureBarG(inp.fluid, sstC).toFixed(2));
  let dischargeBarG: number;
  if (isTranscritical) {
    // Transcritical CO2 optimal high-side pressure rises sharply with gas-cooler outlet temp (~78..108 barG)
    dischargeBarG = Number((73.0 + (rawSct - 31.0) * 2.4 + air * 5.0).toFixed(2));
  } else {
    // Non-condensable air adds Dalton partial pressure directly onto condenser gauge
    const airPartialBar = air * (inp.fluid === 'R410A' || inp.fluid === 'R32' ? 4.8 : 2.9);
    dischargeBarG = Number((satPressureBarG(inp.fluid, sctC) + airPartialBar).toFixed(2));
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
  const subcoolingK = Number(
    Math.max(
      0.4,
      5.5 -
        Math.max(0, -chargeDelta) * 14.0 +
        Math.max(0, chargeDelta) * 22.0 +
        rest * 11.5 -
        foul * 1.2 +
        air * 2.5
    ).toFixed(1)
  );

  const suctionPipeTempC = Number((sstC + superheatK).toFixed(1));
  const liquidPipeTempC = Number((sctC - subcoolingK).toFixed(1));
  const compressionRatio = (dischargeBarG + ATM_BAR) / Math.max(0.5, suctionBarG + ATM_BAR);
  const dischargePipeTempC = Number(
    (sctC + 22 + (compressionRatio - 3) * 7.5 + Math.max(0, superheatK - 6.5) * 1.4 + air * 12).toFixed(1)
  );

  // Condenser Approach = effective condensing temp - cooling medium exit temp
  const condApproachK = Number((2.2 + foul * 8.2 + air * 3.2).toFixed(1));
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

  const cop = Number(
    Math.max(1.4, Math.min(5.6, 4.3 - foul * 1.2 - Math.abs(chargeDelta) * 1.4 - rest * 1.5 - flowDeficit * 1.1 - air * 0.9)).toFixed(2)
  );

  // Diagnosis headline & alert level
  let statusLevel: ThermoSimOutput['statusLevel'] = 'ok';
  let diagnosisHeadline = '工况健康：SH (5–8K)、SC (4–7K)、冷凝趋近温差与电流均落在设计红线内。';

  if (superheatK < 2.5) {
    statusLevel = 'alarm';
    diagnosisHeadline = '高危液击风险：吸气过热度过低（<2.5K），液态冷媒正冲回压缩机！立即查风量/化霜！';
  } else if (drierDeltaTK > 3.0) {
    statusLevel = 'alarm';
    diagnosisHeadline = '节流/过滤器脏堵：低压低 + 高过热度，但过冷度反而偏高，干燥过滤器前后出现明显冷热温差！';
  } else if (air > 0.35) {
    statusLevel = 'alarm';
    diagnosisHeadline = '疑似不凝性气体（混入空气）：排气压与排气温度双高，建议停机冷透做静态 P-T 温差验真！';
  } else if (condApproachK > 5.5) {
    statusLevel = 'alarm';
    diagnosisHeadline = '冷凝器结垢/散热极差：趋近温差 Approach 突破 5.5K 红线，高压与电流飙升！';
  } else if (superheatK > 11.5 && subcoolingK < 2.8) {
    statusLevel = 'alarm';
    diagnosisHeadline = '典型缺冷媒泄漏：高过热度 + 低过冷度 + 视液镜冒泡 + 电流偏低，先查漏严禁直接补氟！';
  } else if (subcoolingK > 9.5 && ampsPctRla > 96) {
    statusLevel = 'warn';
    diagnosisHeadline = '疑似冷媒过量充注：过冷度偏高、冷凝压力与电流偏大，需称重回收多余冷媒。';
  } else if (superheatK > 9.5 || subcoolingK < 3.5 || condApproachK > 4.0) {
    statusLevel = 'warn';
    diagnosisHeadline = '参数轻度偏离基线：建议按“风/水 → 电 → 氟”三界顺序复测核查。';
  }

  // Visual normalized P-H loop coordinates (X: 10..92 enthalpy, Y: 14..88 log pressure)
  const yLow = Math.max(16, Math.min(46, 30 + (sstC - baseSst) * 0.9));
  const yHigh = Math.max(54, Math.min(88, 66 + (sctC - (inp.ambientTempC + baseCondRise)) * 1.1 + air * 6));
  const x3 = Math.max(18, Math.min(40, 32 - (subcoolingK - 5.5) * 0.85));
  const x4 = x3; // Isenthalpic expansion (vertical drop!)
  const x1 = Math.max(60, Math.min(84, 72 + (superheatK - 6.5) * 0.85));
  const x2 = Math.min(93, x1 + 9 + (yHigh - yLow) * 0.14 + air * 3);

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
    subcoolingK,
    condApproachK,
    drierDeltaTK,
    ampsPctRla,
    sightGlass,
    cop,
    statusLevel,
    diagnosisHeadline,
    phPoints: {
      p1: [Number(x1.toFixed(1)), Number(yLow.toFixed(1))],
      p2: [Number(x2.toFixed(1)), Number(yHigh.toFixed(1))],
      p3: [Number(x3.toFixed(1)), Number(yHigh.toFixed(1))],
      p4: [Number(x4.toFixed(1)), Number(yLow.toFixed(1))],
    },
  };
}

/** 15-minute Isolation Vacuum Decay Curve (in Microns) for Craft Verification */
export type VacuumDecayCase = 'tight' | 'moisture' | 'leak';

export function getVacuumDecaySeries(mode: VacuumDecayCase): { min: number; microns: number }[] {
  const mins = [0, 2, 4, 6, 8, 10, 12, 15];
  if (mode === 'tight') {
    const vals = [280, 325, 355, 372, 382, 388, 392, 395];
    return mins.map((m, i) => ({ min: m, microns: vals[i] }));
  }
  if (mode === 'moisture') {
    // Rises quickly then plateaus at water vapor pressure (~1200-1800 microns)
    const vals = [340, 720, 1080, 1320, 1460, 1520, 1550, 1565];
    return mins.map((m, i) => ({ min: m, microns: vals[i] }));
  }
  // Leak: keeps rising linearly toward atmosphere with no plateau
  const vals = [360, 680, 1040, 1420, 1810, 2220, 2650, 3300];
  return mins.map((m, i) => ({ min: m, microns: vals[i] }));
}
