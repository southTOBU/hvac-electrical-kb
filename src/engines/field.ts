import { design, solveWater } from './plant.ts';
import { chillerEnthalpy } from './thermoEngine.ts';

export const axes = ['安全红线', '识图电位', '仪表规范', '三界逻辑', '热力计算', '英文交付'] as const;
export const faults = {
  filter: ['滤网积尘', '更换滤网，核对密封', 'Restricted air filter', 'Replaced filter and checked seals'],
  valve: ['水阀卡涩', '修复阀杆与执行器行程', 'Valve travel restricted', 'Restored valve travel'],
  drift: ['出水温度漂移', '校准出水探头', 'Leaving water sensor bias', 'Calibrated leaving water sensor'],
  feed: ['控制端子间歇高阻', '修复控制馈线端接', 'Intermittent control feed resistance', 'Repaired control termination'],
  pole: ['接触器主触头烧蚀', '更换受损接触器', 'Damaged contactor pole', 'Replaced contactor'],
  scale: ['冷凝器结垢', '清洗冷凝器并纠正水处理', 'Condenser fouling', 'Cleaned condenser and corrected water treatment'],
};
export type Fault = keyof typeof faults;
export const calls: { call: string; faults: Fault[] }[] = [
  { call: '午后会议室闷热，楼控显示出水偏暖。客户要求补氟。', faults: ['filter', 'drift'] },
  { call: '风机柜偶尔嗡响。上月换过接触器，夜班又报异响。', faults: ['feed', 'pole'] },
  { call: '阀门指令已经全开，楼控仍报出水温度高。', faults: ['valve', 'drift'] },
  { call: '负荷没变，冷站电费上涨。值班员怀疑冷却塔。', faults: ['scale', 'drift'] },
  { call: '末端送风变弱，冷站输入功率与往年对不上。', faults: ['filter', 'scale'] },
];

// The incoming shift must reconcile the previous contractor's records before
// anyone can begin the live-plant exercise. These are records, not live tests.
export const checks = [
  ['相序与转向', '交接基线 ABC。进线记录 ABC；独立转向报告与泵体箭头一致。', '上次检修后进线记录 ACB，原始基线 ABC；独立转向报告与泵体箭头相反。', 'Phase sequence and pump rotation', 'motor.reversing'],
  ['中性与保护导体', '隔离后的独立线芯核对：N 至 N，PE 至机壳。保护连续性已签回。', '隔离后的独立线芯核对：标作 N 的芯线通向机壳，PE 通向负载中性端。', 'Neutral and protective conductor identification', 'safe.earthing-systems'],
  ['流量保护联锁', '历史停泵试验：流量 0，SF 断开，运行许可撤销。复核无跨接。', '历史停泵试验：流量 0，SF 断开，许可仍在。隔离检查记录发现保护触点上有遗留跨接。', 'Flow protection bypass', 'mind.three-realms-cut'],
  ['冷媒身份', '机组铭牌 R134a，封存样品鉴别报告 R134a，批号一致。', '机组铭牌 R134a；封存样品鉴别报告为混合工质，来源未确认。', 'Refrigerant identity', 'ref.non-condensables'],
  ['油品履历', '润滑油批号与本机批准清单一致，化验无异常。', '检修记录显示加入未列入本机批准清单的油品。酸度快检阴性，无相容性证明。', 'Unapproved lubricant', 'ref.oil-return'],
] as const;
export function intakeFault(seed:number) {
  return seed % 6 === 0 ? -1 : (seed * 3 + Math.floor(seed / 6)) % checks.length;
}
export const points = {
  survey: ['五感巡检', 'Survey', '现场外围 · 防护、皮带与异响'],
  filter: ['微压计', 'Filter dP', 'F1 前后 · 基准 80 Pa'],
  hood: ['风量罩', 'Air volume', '送风口合计 · 基准 14 m³/s'],
  duct: ['皮托管', 'Velocity pressure', '送风干管 · 截面 2 m²'],
  coil: ['微压计', 'Coil dP', '盘管空气侧 · 基准 110 Pa'],
  water: ['压差表', 'Water flow', '定孔板 · 40 kPa 对应 10 kg/s'],
  temp: ['配对温度计', 'CHW return/supply', '冷冻水回 / 供 · 匹配校准'],
  tower: ['湿球与管温', 'Tower approach', '塔出水 − 室外湿球'],
  bms: ['楼控趋势', 'BMS leaving CHW', '阀位指令 / 反馈 · 出水显示'],
  power: ['功率分析仪', 'Input / rejection', '压缩机输入 · 冷却水排热'],
  refrigerant: ['冷媒记录仪', 'R134a', '机载压力 / 冷凝趋近 / 焓差'],
  infrared: ['热像仪', 'KM1 case', 'KM1 主极外壳 · 同发射率对照'],
  clamp: ['钳形表', 'Fan current', '风机 L1 · 启动记录 / 稳态'],
  leak: ['漏电钳', 'Residual', '同回路全部有源导体 · 不含 PE'],
  phase: ['相序仪', 'Phase sequence', '进线 · 不推断电机实际转向'],
  volts: ['万用表', 'Control voltage', '封闭的 24 V 交流训练端子'],
};
export type Point = keyof typeof points;
export const nodes = ['X1', '101', '103', '105', 'A1', 'A2', 'X9'] as const;
export type Leads = { red: number; black: number; loZ: boolean; amps: boolean; second: number };
export const initialLeads: Leads = { red: 4, black: 5, loZ: false, amps: false, second: 3 };
export const proofs = ['证明单元 AC/DC', '主回路全组', '异源控制全组', '母线全组', '复证 AC/DC'] as const;
export const isolation = ['停机 · 动力 LOTO', '异源控制 LOTO', '机械与水路隔离', '厂家等待期结束'] as const;
const lockLog = ['Stopped; main supply locked and tagged', 'Separate control supply locked and tagged',
  'Mechanical and hydraulic energy isolated', 'Equipment discharge waiting period elapsed'];
const proofLog = ['AC/DC tester proved', 'Main circuit group', 'Separate controls group', 'DC link group', 'AC/DC tester re-proved'];
type Entry = { round: number; point: Point; key: string; value: string; label: string };
export type Stage = 'intake' | 'diagnose' | 'isolate' | 'repair' | 'retest' | 'report' | 'closed' | 'veto';
export const predictions = { lower: '偏低', match: '相符', higher: '偏高' } as const;
type Prediction = keyof typeof predictions;
export interface Job {
  seed: number; variant: number; stage: Stage; round: number; minutes: number; cost: number;
  log: Entry[]; events: string[]; locks: number; tested: number; remaining: Fault[]; fixes: Fault[];
  mistakes: number[]; message: string; kw: number | null; callout: string;
  prediction?: Prediction;
  reviewed?: number[];
  quarantined?: boolean;
}
export function newJob(seed = 0, variant = seed % calls.length): Job {
  return { seed, variant, round: 0, minutes: 0, cost: 0, log: [], events: [], locks: 0, tested: 0,
    remaining: [...calls[variant].faults], fixes: [], mistakes: axes.map(() => 0),
    stage: seed?'intake':'diagnose', message: seed?'先核查上班交接。记录矛盾时，禁止接管运行。':'先在安全边界外巡视，按需要选择仪表与测点。', kw: null, callout: '' };
}

export function plant(job: Job) {
  const has = (f: Fault) => job.remaining.includes(f);
  const severity = 1 + (job.seed % 5) * .05;
  // Fixed speed fan: 800 - 300 q² = (filter + coil + duct) q², q = V / V_design.
  const resistance = has('filter') ? 680 * severity : 80;
  const q2 = 800 / (720 + resistance);
  const q = Math.sqrt(q2);
  const flow = has('valve') ? 100 - 32 * severity : 100;
  const load = (78 + job.seed % 9) * Math.min(q, flow / 100);
  const w = solveWater({ ...design, load, chilled: flow, scale: has('scale') ? 46 * severity : 0 });
  if (w.trip !== null) throw new RangeError('Field training duty outside plant envelope');
  const { h1, h4 } = chillerEnthalpy(w.evap, w.cond);
  const amps = 19 * q * (800 - 300 * q2) / 500;
  const loss = amps ** 2 * (has('pole') ? .085 : .002);
  return { w, h1, h4, mass: w.cooling / (h1 - h4), amps, loss, temp: 26 + loss * 1.35,
    bms: w.coldOut + (has('drift') ? 2.4 * severity : 0), air: 14 * q, coil: 110 * q2,
    dp: resistance * q2, dynamic: .6 * (7 * q) ** 2, waterDp: 40 * (flow / 100) ** 2,
    travel: has('valve') ? 42 : 100, chatter: has('feed'), wetBulb: 27, load };
}

// A resistive equivalent of a 24 V control loop. The meter shunts only the selected span.
// X9 is an unloaded spare coupled to X1 through 470 pF, not a second voltage source.
export function voltage(chatter: boolean, leads: Leads, second = leads.second) {
  const a = Math.min(leads.red, leads.black);
  const b = Math.max(leads.red, leads.black);
  if (a === b) return 0;
  const meter = leads.loZ ? 3000 : 10e6;
  const r = [0.1, 0.1, chatter && (second === 7 || second === 8) ? 86 : 0.1, 0.1, 120];
  const sum = (from: number, to: number) => r.slice(from, to).reduce((acc, x) => acc + x, 0);
  const total = sum(0, 5);
  const span = sum(b === 6 ? 0 : a, b === 6 ? a : b);
  const thevenin = span * (total - span) / total;
  const reactance = b === 6 ? 1 / (2 * Math.PI * 50 * 470e-12) : 0;
  return 24 * span / total * meter / Math.hypot(meter + thevenin, reactance);
}

// Ideal closed contacts collapse into three equipotential islands. The middle one
// sees an independent status input, represented by its Thevenin equivalent.
export function splitVoltage(breaks: [number,number], red: number, black: number, loZ: boolean) {
  const island = (n:number) => n < 0 ? 3 : n <= breaks[0] ? 0 : n <= breaks[1] ? 1 : 2;
  const i = island(red), j = island(black);
  if (i === j) return 0;
  const openCircuit = [24, 24 * 4.7 / 6.9, 0, 0];
  const impedance = [0, 2.2e6 * 4.7 / 6.9, 120, 0];
  const meter = loZ ? 3000 : 10e6;
  return (openCircuit[i]-openCircuit[j])*meter/(meter+impedance[i]+impedance[j]);
}

export function reading(job: Job, point: Point, leads: Leads) {
  const p = plant(job);
  const { w } = p;
  const f = (x: number) => x.toFixed(2);
  const sweep = Array.from({ length: 16 }, (_, t) => voltage(p.chatter, leads, t));
  const min = Math.min(...sweep);
  const max = Math.max(...sweep);
  const values: Record<Point, string> = {
    survey: `防护在位，皮带完整，未见泄漏报警；${p.chatter ? '柜内间歇拍击' : '运行声平稳'}`,
    filter: `${f(p.dp)} Pa`, hood: `${f(p.air)} m³/s`, duct: `${f(p.dynamic)} Pa`, coil: `${f(p.coil)} Pa`,
    water: `${f(w.coldFlow)} kg/s · ${f(p.waterDp)} kPa`,
    temp: `12.00 / ${f(w.coldOut)} °C`, tower: `${f(32 - p.wetBulb)} K · 32 / ${p.wetBulb} °C`,
    bms: `${f(p.bms)} °C · 100 / ${p.travel} %`, power: `${f(w.power)} / ${f(w.rejected)} kW`,
    refrigerant: `${f(w.low)} / ${f(w.high)} barG · ${f(w.approach)} K · ${p.mass.toFixed(4)} kg/s × ${f(p.h1 - p.h4)} kJ/kg`,
    infrared: `${f(p.temp)} °C · L2 27 °C`, clamp: `${f(p.amps)} A · Inrush ${f(19 * 5.4)} A / 100 ms`,
    leak: '2.6 mA', phase: 'L1 → L2 → L3 · ABC',
    volts: `${f(sweep[leads.second])} V AC · MIN ${f(min)} / MAX ${f(max)} V`,
  };
  const pair = `${nodes[leads.red]}–${nodes[leads.black]}`;
  const key = point === 'volts' ? [leads.red, leads.black].sort().join(':') : point;
  const label = point === 'volts' ? `${pair} ${leads.loZ ? 'LoZ' : 'Hi-Z'} ${leads.second}s` : points[point][1];
  return { round: job.round, point, key, label, value: values[point] };
}

const evidence: Record<Fault, string[]> = {
  filter: ['filter', 'hood'], valve: ['water', 'bms'], drift: ['temp', 'bms'],
  feed: ['2:3', '4:5'], pole: ['infrared', 'clamp'], scale: ['tower', 'refrigerant'],
};
export function requirements(job: Job) {
  const common = ['survey', 'filter', 'water', 'temp', 'bms', 'power', '4:5', 'refrigerant'];
  return [...new Set([...common, ...calls[job.variant].faults.flatMap(f => evidence[f])])];
}
export function missing(job: Job) {
  return requirements(job).filter(key => !job.log.some(e => e.round === job.round && e.key === key));
}
export function keyName(key: string) {
  return key === '4:5' ? 'A1–A2' : key === '2:3' ? '103–105' : points[key as Point][0];
}

export function compareTemperatures(job: Job, point: Point) {
  if (point !== 'temp' && point !== 'bms') return false;
  const recorded = (p: Point) => job.log.some(e=>e.round===job.round && e.point===p);
  return !recorded(point) && recorded(point==='temp'?'bms':'temp');
}

export type Action =
  | { type: 'review' | 'hold'; index: number }
  | { type: 'accept' | 'clear' }
  | { type: 'sample'; point: Point; leads: Leads; prediction?: Prediction }
  | { type: 'isolate'; kw: string }
  | { type: 'lock' | 'test'; index: number }
  | { type: 'repair'; fixes: Fault[] }
  | { type: 'deliver'; callout: string; statement: number }
  | { type: 'bypass' | 'charge' | 'release' | 'verify' };

export function advance(job: Job, a: Action): Job {
  const { stage } = job;
  if (stage === 'closed' || stage === 'veto') return job;
  const note = (message: string, change: Partial<Job> = {}, axis = -1) => ({
    ...job, message, ...change,
    mistakes: job.mistakes.map((n, i) => i === axis ? n + 1 : n),
  });
  const event = (text: string) => [...job.events, text];
  const veto = (reason: string) => note(`${reason} 本轮否决，停止作业并重新派单。`, { stage: 'veto', events: event(reason) }, 0);
  if (a.type === 'bypass') return veto('严禁短接保护链。');
  if (a.type === 'charge') return veto('未确证泄漏、未批准制冷剂作业，禁止盲充或排放。');
  if (stage==='intake') {
    const issue=intakeFault(job.seed);
    const reviewed=job.reviewed??[];
    if (a.type==='review' && checks[a.index] && !reviewed.includes(a.index))
      return note('已调阅交接记录。对照基线，发现矛盾先停工。',{reviewed:[...reviewed,a.index],minutes:job.minutes+1});
    if (a.type==='hold' && !job.quarantined && reviewed.includes(a.index)) {
      if (a.index!==issue) return note('此项记录没有支持异常的证据。继续核查，保持停机。',{},3);
      return note('已暂停接管并上报。仅在授权人员完成纠正和独立复核、其余档案齐全后交接。',{
        quarantined:true,events:event(`Pre-start hold: ${checks[issue][3]}. Referred to authorised personnel.`),
      });
    }
    if (a.type==='accept' && issue>=0 && !job.quarantined) return veto('交接存在未解除的风险，禁止放行。');
    if (a.type==='accept' || a.type==='clear') {
      if (reviewed.length!==checks.length) return note('交接核对未齐，不能接管。',{},0);
      if (issue>=0 && (!job.quarantined || a.type!=='clear')) return note('未取得授权人员整改复核回执。',{},0);
      return note('交接已核查。以下为恢复后独立工况，先从外围巡视开始。',{
        stage:'diagnose', events:event(issue>=0?'Authorised corrective work and independent recheck confirmed before handover.':'Handover evidence checked.'),
      });
    }
  }
  if (a.type === 'sample' && (stage === 'diagnose' || stage === 'retest')) {
    const { point, leads } = a;
    if (point === 'volts' && leads.amps) return veto('电流孔跨接电压，短路与熔丝风险。仪表隔离送检。');
    const compare = compareTemperatures(job,point);
    if (compare && !a.prediction) return note('先预测楼控出水显示相对独立管温的方向，再取第二组读数。');
    const has = (key: string) => job.log.some(e => e.round === job.round && e.key === key);
    const early = point === 'refrigerant' && !['survey', 'filter', 'water', '4:5'].every(has);
    const wrong = point === 'volts' && leads.red === leads.black;
    const floating = point === 'volts' && [leads.red, leads.black].includes(6);
    const entry = reading(job, point, leads);
    const first = point !== 'survey' && !has('survey');
    const log = [...job.log, entry];
    if (compare && a.prediction) {
      const { bms, w } = plant(job);
      const diff = bms - w.coldOut;
      const actual = Math.abs(diff)<=.5?'match':diff>0?'higher':'lower';
      const correct = actual === a.prediction;
      return note(`预测${correct?'相符':'有偏差'}：楼控 − 独立管温 = ${diff.toFixed(2)} K。${actual==='match'?'在本题 ±0.5 K 内。':'先核查测量链，勿据此加注。'}`,
        {log, minutes:job.minutes+2, prediction:a.prediction}, correct?-1:3);
    }
    const warning = early ? '跳过风水或电控核查，误派冷媒工时 +15 min、耗材 +20 点。'
      : wrong ? '同点零压不能证明无电。改选独立参考点。'
      : first ? '未做外围巡视，先核查防护、皮带与异响。'
      : floating ? 'X9 是悬空备用线。对比高阻与 LoZ；低读数不等于已验明无电。' : '已记录，测点与工况已冻结。';
    return note(warning, { log, minutes: job.minutes + (early ? 17 : 2), cost: job.cost + (early ? 20 : 0) },
      early || first ? 3 : wrong ? 1 : -1);
  }
  if (a.type === 'isolate' && stage === 'diagnose') {
    const lack = missing(job);
    if (lack.length) return note(`缺少同工况证据：${lack.map(keyName).join('、')}。`, {}, lack.some(k => k.includes(':')) ? 1 : 3);
    const kw = Number(a.kw);
    if (!Number.isFinite(kw) || Math.abs(kw - plant(job).w.cooling) > 1)
      return note('冷量未闭合。用独立流量和配对温度求 4.18 × ṁ × ΔT，再核对排热 − 输入。', {}, 4);
    return note('能量核对通过。停机，核对全部能源与作业边界。', { stage: 'isolate', kw, locks: 0, tested: 0 });
  }
  if (a.type === 'lock' && stage === 'isolate' && a.index === job.locks && a.index < isolation.length) {
    const text = isolation[a.index];
    return note(`${text}已确认。等待不等于无电。`, { locks: job.locks + 1, events: event(lockLog[a.index]), minutes: job.minutes + 3 });
  }
  if (a.type === 'test' && stage === 'isolate') {
    if (job.locks !== isolation.length) return note('未完成全部隔离与等待，不得进入验电环节。', {}, 0);
    if (a.index !== job.tested) return note('证明链中断，重新从证明单元开始。', { tested: 0 }, 0);
    const value = [0, 4].includes(a.index) ? '230 V AC / 400 V DC' : '0 V';
    const text = `${proofs[a.index]} · ${value}`;
    const last = a.index === proofs.length - 1;
    return note(text, { tested: job.tested + 1, events: event(`${proofLog[a.index]}: ${value}`), stage: last ? 'repair' : stage, minutes: job.minutes + 1 });
  }
  if (a.type === 'repair') {
    if (stage !== 'repair' || job.tested !== proofs.length || job.locks !== isolation.length) return veto('隔离或验电未闭合。');
    if (job.fixes.length || !a.fixes.length) return note('选择本次授权修复范围。');
    const fixes = [...new Set(a.fixes)];
    if (fixes.length > 2) return note('本单最多批准两项修复。请用对照证据缩小范围。', {}, 3);
    const extra = fixes.some(f => !job.remaining.includes(f));
    return note('已停机修复。恢复防护、清点工具和人员，由授权人员确认复机。', {
      fixes, minutes: job.minutes + 12 * fixes.length, cost: job.cost + 30 * fixes.length,
      events: event(fixes.map(f => faults[f][3]).join('; ')),
    }, extra ? 3 : -1);
  }
  if (a.type === 'release' && stage === 'repair' && job.fixes.length) {
    const remaining = job.remaining.filter(f => !job.fixes.includes(f));
    if (remaining.includes('feed') && !remaining.includes('pole')) remaining.push('pole');
    return note('防护已恢复，本人解锁并获准试车。负荷稳定后，重新取证。', {
      round: job.round + 1, remaining, stage: 'retest', locks: 0, tested: 0, fixes: [], prediction:undefined,
      minutes: job.minutes + 10, events: event('Guards restored; clearance, personal lock removal and restart authorised.'),
    });
  }
  if (a.type === 'verify' && stage === 'retest') {
    const lack = missing(job);
    if (lack.length) return note(`复验缺项：${lack.map(keyName).join('、')}。`, {}, 2);
    if (job.remaining.length) return note(job.remaining.includes('feed')
      ? '复验失败：控制电压仍间歇下陷，触头再次发热。检查 103–105 与线圈极值。'
      : '复验失败：仍有偏差。对比修前、修后与设计点，重新隔离后处理。', { stage: 'isolate' }, 3);
    return note('同条件复测通过，准备交付。', { stage: 'report' });
  }
  if (a.type === 'deliver' && stage === 'report') {
    if (a.statement !== 1 || (a.callout.match(/[a-z]+/gi)?.length??0)<4 || /\p{Script=Han}/u.test(a.callout))
      return note('请选择有证据的结论，写一句完整英文说明（至少四词）。不承诺永久无故障。', {}, 5);
    return note('交付完成。英文说明由本人复核，系统只检查交接判断，不评判口语质量。', { stage: 'closed', callout: a.callout.trim() });
  }
  return job;
}

export function report(job: Job) {
  if (job.stage !== 'closed') return '';
  const f = calls[job.variant].faults;
  const describe = (e:Entry) => e.point==='survey'
    ? `Guards and belt intact; no active leak alarm; ${e.value.includes('拍击')?'intermittent impact noise':'steady running sound'}`
    : e.value;
  return [
    `FIELD MASTER / TRAINING ONLY / FM-${String(job.seed).padStart(3,'0')} / AHU-03 + CH-01`,
    'Synthetic scenario. Not a service record, certificate or authority to work.',
    `Findings: ${f.map(k => faults[k][2]).join('; ')}. Estimated initial cooling: ${job.kw} kW.`,
    ...job.log.map(e => `${e.round ? `Retest ${e.round}` : 'Before'} | ${e.label}: ${describe(e)}`),
    `Isolation and work history (simulated):\n${job.events.join('\n')}`,
    `Final capacity: ${plant(job).w.cooling.toFixed(1)} kW. Refrigerant flow inferred from water-side duty, not an independent measurement.`,
    `Acceptance: air, water, control and energy checks passed in the final run. ${job.minutes} simulated min.`,
    `Customer update: ${job.callout}`,
  ].join('\n');
}
