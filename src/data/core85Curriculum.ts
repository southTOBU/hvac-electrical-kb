import type { AppView } from '../types';
import { KP_BY_ID } from './contentStore';

export interface CoreStage {
  stage: number;
  tag: string;
  title: string;
  targetScore: string;
  why85: string;
  launchView: AppView;
  launchLabel: string;
  kpIds: string[];
}

const goals: CoreStage[] = [
  {
    stage: 1,
    tag: '阶段 1 · 安全与仪表',
    title: '停在哪一步？先认危险，再认表笔',
    targetScore: '指出异源供电、储能和误启动风险，讲清验电前后为什么要验证仪表。',
    why85: '第一轮只做屏幕练习。没有授权、隔离证据或适配仪表就停工上报，不用身体试温、试电或辨气。',
    launchView: 'hardware-lab',
    launchLabel: '进物理拆解 & 万用表舱',
    kpIds: [
      'mind.five-senses-30s',
      'meter.safety-cat',
      'safe.loto',
      'safe.capacitor-discharge',
      'meter.clamp',
    ],
  },
  {
    stage: 2,
    tag: '阶段 2 · 电与热',
    title: '从电位差到压差：读懂参考点、单位与能量',
    targetScore: '区分线电压与相电压、表压与绝压，算出一次温差与过热度。',
    why85: '同一个数换了参考点就会变。先画回路，再用能量平衡判断读数是否可能。',
    launchView: 'thermo-lab',
    launchLabel: '核对双表与管温',
    kpIds: ['fund.ohm', 'fund.three-phase', 'safe.earthing-systems', 'prot.rcd', 'ref.heat-pt', 'ref.ph-cycle', 'ref.sh-sc-matrix'],
  },
  {
    stage: 3,
    tag: '阶段 3 · 系统与部件',
    title: '沿一台冷机追踪电、水、冷媒与控制信号',
    targetScore: '从柜门找到实际电流路径，用流量和温差交叉核对换热。',
    why85: '把 11 张现场照片与原理图对照。命令不是反馈，旁路投入后启动器显示零电流也不代表泵已停。',
    launchView: 'real-plant',
    launchLabel: '进实景体验舱（4 关游戏）',
    kpIds: [
      'draw.control-circuit',
      'draw.vfd-pump-clone-law',
      'motor.soft-starter-bypass',
      'bas.chiller-plant-webctrl',
      'chiller.hydronics-flow',
      'chiller.approach-temp',
      'chiller.cooling-tower-temps',
      'chiller.oem-alarms',
      'ref.discharge-temp',
      'ref.txv-eev',
      'ref.non-condensables',
      'coldchain.pumpdown-cycle',
      'coldchain.defrost-sequence',
    ],
  },
  {
    stage: 4,
    tag: '阶段 4 · 测量练习',
    title: '缩小故障区间，再用第二个测点反证',
    targetScore: '指出一项足以推翻初判的读数，分清真空回升和检漏。',
    why85: '二分法先假定单断点。遇到矛盾就核对量程、参考点和复合故障，不能跳过许可与安全链。',
    launchView: 'thermo-lab',
    launchLabel: '练习二分法',
    kpIds: [
      'mind.cross-verify',
      'mind.three-realms-cut',
      'mind.half-split-search',
      'mind.murderer-vs-victim',
      'craft.nitrogen-brazing',
      'craft.deep-vacuum',
    ],
  },
  {
    stage: 5,
    tag: '阶段 5 · 现场交付',
    title: '陌生报修单：判断、复测与交接',
    targetScore: '不用答案提示说出根因证据、复测条件、残余风险及接班人。',
    why85: '能用大白话和标准英文关键词讲清 C/S/R 绕组、IPM 六管测量、CO₂ 跨临界安全线与 EWRB EST 规范，把前面 4 阶段转化为盲测排故与 15 秒脱口肌肉记忆。',
    launchView: 'triage-drills',
    launchLabel: '进盲测考场 & 40 题口述',
    kpIds: [
      'ts.method',
      'mind.cost-irreversible-gate',
      'comp.csr',
      'inv.ipm',
      'coldchain.co2-booster-nz',
      'coldchain.field-interview-playbook',
    ],
  },
];

// Introduce each prerequisite once, before the first goal that consumes it.
const introduced = new Set<string>();
function expand(id: string): string[] {
  if (introduced.has(id)) return [];
  introduced.add(id);
  return [...KP_BY_ID[id].prereqs.flatMap(expand), id];
}
export const CORE_85_STAGES = goals.map(stage => ({ ...stage, kpIds: stage.kpIds.flatMap(expand) }));

export const CORE_85_KP_IDS: Set<string> = new Set(
  CORE_85_STAGES.flatMap((s) => s.kpIds)
);
