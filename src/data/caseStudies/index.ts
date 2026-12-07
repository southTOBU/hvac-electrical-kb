import type { FieldCaseStudy, CaseMachineFamily, CaseJobType } from './types';
import { CHILLER_CASES } from './chillerCases';
import { COLDCHAIN_CASES } from './coldchainCases';
import { VRF_CASES } from './vrfCases';
import { RTU_AHU_CASES } from './rtuAhuCases';
import { ELEC_BMS_CASES } from './elecBmsCases';
import { NZ_WORK_CASES } from './nzWorkCases';

export * from './types';

export const ALL_FIELD_CASES: FieldCaseStudy[] = [
  ...CHILLER_CASES,
  ...COLDCHAIN_CASES,
  ...VRF_CASES,
  ...RTU_AHU_CASES,
  ...ELEC_BMS_CASES,
  ...NZ_WORK_CASES,
];

const FAMILY_LABELS: { id: 'all' | CaseMachineFamily; label: string; short: string }[] = [
  { id: 'all', label: '全部实战案例', short: '全部' },
  { id: 'nz-ops', label: 'NZ 日常 PPM · 安装调试 · 合规', short: 'PPM·安装·合规' },
  { id: 'chiller', label: '水冷大冷机与水系统', short: '大冷机/水站' },
  { id: 'coldchain', label: '商超冷链与跨临界 CO₂', short: '冷链/CO₂' },
  { id: 'vrf', label: '商业多联机 VRF / VRV', short: '多联机' },
  { id: 'rtu-ahu', label: '屋顶机 RTU / 热泵 / AHU', short: '屋顶机/AHU' },
  { id: 'elec-bms', label: '商业强电 / 变频 / BMS', short: '强电/BMS' },
];

export const CASE_FAMILY_META: {
  id: 'all' | CaseMachineFamily;
  label: string;
  short: string;
  count: number;
}[] = FAMILY_LABELS.map((f) => ({
  ...f,
  count: f.id === 'all' ? ALL_FIELD_CASES.length : ALL_FIELD_CASES.filter((c) => c.family === f.id).length,
}));

export const JOB_TYPE_LABEL: Record<CaseJobType, string> = {
  breakdown: '故障抢修',
  ppm: '计划保养 PPM',
  install: '安装调试',
  compliance: '合规检测',
};

export const jobTypeOf = (c: FieldCaseStudy): CaseJobType => c.jobType ?? 'breakdown';

export interface CanonicalSkillTrack {
  id: string;
  label: string;
  match: (c: FieldCaseStudy) => boolean;
}

export const CANONICAL_SKILL_TRACKS: CanonicalSkillTrack[] = [
  {
    id: 'loto-safety',
    label: 'LOTO 验电与高压放电',
    match: (c) =>
      c.linkedKps.some((k) => ['safe.loto', 'safe.capacitor-discharge', 'safe.earthing-systems'].includes(k)) ||
      c.skillTags.some((t) => /LOTO|验电|放电|隔离/.test(t)),
  },
  {
    id: 'sh-sc-thermo',
    label: 'SH/SC 热力与双表判诊',
    match: (c) =>
      c.linkedKps.some((k) => ['ref.sh-sc-matrix', 'ref.txv-eev', 'ref.non-condensables', 'ref.refrigerants-co2'].includes(k)) ||
      c.skillTags.some((t) => /热力|PT|过热|冷媒/.test(t)),
  },
  {
    id: 'brazing-vacuum',
    label: '充氮焊与 500μm 深抽加氟',
    match: (c) =>
      c.linkedKps.some((k) => ['craft.nitrogen-brazing', 'craft.deep-vacuum', 'craft.recovery-charging'].includes(k)) ||
      c.skillTags.some((t) => /充氮|抽真空|500|钎焊/.test(t)),
  },
  {
    id: 'air-water-first',
    label: '风/水优先与 Approach 结垢',
    match: (c) =>
      c.linkedKps.some((k) => ['chiller.hydronics-flow', 'chiller.approach-temp', 'mind.three-realms-cut', 'chiller.air-modular-freeze', 'bas.pumps-towers'].includes(k)) ||
      c.skillTags.some((t) => /水侧|风\/水|趋近温差|水力/.test(t)),
  },
  {
    id: 'power-contactor',
    label: '接触器压降 / 电容 / 星三角',
    match: (c) =>
      c.linkedKps.some((k) => ['ctrl.contactor', 'ctrl.thermal-relay', 'comp.capacitors', 'comp.csr', 'motor.starting', 'motor.soft-starter-bypass', 'draw.typical-circuits'].includes(k)),
  },
  {
    id: 'vfd-megger-rcd',
    label: '变频母线 / 摇表绝缘 / RCD',
    match: (c) =>
      c.linkedKps.some((k) => ['inv.dc-bus', 'inv.ipm', 'meter.megger', 'prot.rcd', 'draw.vfd-pump-clone-law'].includes(k)) ||
      c.skillTags.some((t) => /摇表|绝缘|RCD|MEN|母线/.test(t)),
  },
  {
    id: 'coldchain-co2',
    label: '冷库抽空 / 化霜 / CO₂',
    match: (c) =>
      c.family === 'coldchain' ||
      c.linkedKps.some((k) => k.startsWith('coldchain.') || k === 'ref.oil-return'),
  },
  {
    id: 'bms-sensors',
    label: 'BMS / 蝶阀 / 传感与 485 通讯',
    match: (c) =>
      c.linkedKps.some((k) => ['bas.chiller-plant-webctrl', 'bas.ahu', 'sens.pressure-transducer', 'sens.unit-comm', 'sens.ntc', 'sens.signals', 'sens.rs485', 'sens.modbus', 'inv.eev'].includes(k)),
  },
  {
    id: 'master-mind',
    label: '二分法与真凶/替罪羊追凶',
    match: (c) =>
      c.linkedKps.some((k) => k.startsWith('mind.')) ||
      c.skillTags.some((t) => /二分法|真凶|凶手|替罪羊/.test(t)),
  },
  {
    id: 'nz-workflow',
    label: 'PPM 基线 / 安装调试 / 合规记录',
    match: (c) =>
      (c.jobType ?? 'breakdown') !== 'breakdown' ||
      c.skillTags.some((t) => /PPM|调试|合规|报价|Do-and-Charge|BWoF/.test(t)),
  },
];
