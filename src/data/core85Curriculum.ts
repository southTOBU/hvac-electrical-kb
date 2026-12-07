import { AppView } from '../types';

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

/**
 * Curated 85-Point Practical Field Curriculum (28 Essential KPs across 5 Stages).
 * Strictly excludes textbook theory (phasor math, RLC resonance, slip derivations,
 * hazardous-area legal boilerplate, first-aid prose) so you reach 85/100 interview &
 * trial-shift readiness in minimum time.
 */
export const CORE_85_STAGES: CoreStage[] = [
  {
    stage: 1,
    tag: '阶段 1 · 保命与电控底盘',
    title: '断电挂锁、表笔手法与二次回路一眼看穿',
    targetScore: '安全不犯低级红线（NZ 试工一票否决项）',
    why85: '新西兰和国内优质雇主第一天只看两件事：会不会 LOTO + Prove-Test-Prove 三步验电，以及拆线前能不能认出 220V 异源电和 400V/565V 直流母线。',
    launchView: 'hardware-lab',
    launchLabel: '进物理拆解 & 万用表舱',
    kpIds: [
      'safe.loto',
      'safe.capacitor-discharge',
      'safe.earthing-systems',
      'meter.safety-cat',
      'draw.control-circuit',
      'prot.rcd',
    ],
  },
  {
    stage: 2,
    tag: '阶段 2 · 吃透你的真实冷水机房',
    title: '1 泵 4 继电器克隆定律、旁路软启 0A/95A 与 WebCTRL',
    targetScore: '走进 90% 商业冷站 30 秒看透水泵配电与群控',
    why85: '直接基于你亲手拍的 11 张现场照片：摸清门板→柜内→矢量电流三屏联动、软启外置旁路 KM1+FR 真相，以及 300s 泵延时 / 360s 阀延时与假死蝶阀排故。',
    launchView: 'real-plant',
    launchLabel: '进实景体验舱（4 关游戏）',
    kpIds: [
      'draw.vfd-pump-clone-law',
      'motor.soft-starter-bypass',
      'bas.chiller-plant-webctrl',
      'chiller.hydronics-flow',
      'chiller.approach-temp',
      'chiller.oem-alarms',
    ],
  },
  {
    stage: 3,
    tag: '阶段 3 · 核心制冷直觉与四大件解剖',
    title: '冷媒压焓、SH/SC 九宫格、TXV 三力平衡与冷库抽空化霜',
    targetScore: '挂上双表 1 分钟区分缺氟 / 脏堵 / 结垢 / 回液',
    why85: '商业空调与新西兰超市冷链的核心底层就这四块：用热力直觉看懂 SH/SC、亲手调 TXV 膜片三力、跑通冷库 Pump-down 抽空与 4 步化霜，远比背公式管用 100 倍。',
    launchView: 'thermo-lab',
    launchLabel: '进双表热力 & 摸管心法舱',
    kpIds: [
      'ref.heat-pt',
      'ref.sh-sc-matrix',
      'ref.txv-eev',
      'ref.non-condensables',
      'coldchain.pumpdown-cycle',
      'coldchain.defrost-sequence',
    ],
  },
  {
    stage: 4,
    tag: '阶段 4 · 老师傅排故算法与硬工艺',
    title: '五感 30 秒、三界切割、二分法、充氮焊与 500μm 深抽',
    targetScore: '不盲目换件，按老师傅顺序 4 笔抓断口 + 一次焊牢不漏',
    why85: '把 10 年师傅的直觉降维成 4 条死规矩：先五感再挂表、先切风/水再切电再切氟、8 开关对半切 4 笔抓凶，加上 OFN 充氮焊和 500 microns 衰减验收。',
    launchView: 'thermo-lab',
    launchLabel: '进二分法 & 五感摸管台',
    kpIds: [
      'mind.five-senses-30s',
      'mind.three-realms-cut',
      'mind.half-split-search',
      'mind.murderer-vs-victim',
      'craft.nitrogen-brazing',
      'craft.deep-vacuum',
    ],
  },
  {
    stage: 5,
    tag: '阶段 5 · 面试 15 秒脱口与 NZ 342111 实战',
    title: '压缩机绕组/变频主板诊断、CO₂ 边界与中英口述过关',
    targetScore: '面试技术追问 15 秒脱口答出核心判据（85 分稳过！）',
    why85: '能用大白话和标准英文关键词讲清 C/S/R 绕组、IPM 六管测量、CO₂ 跨临界安全线与 EWRB EST 规范，把前面 4 阶段转化为盲测排故与 15 秒脱口肌肉记忆。',
    launchView: 'triage-drills',
    launchLabel: '进盲测考场 & 40 题口述',
    kpIds: [
      'comp.csr',
      'inv.ipm',
      'coldchain.co2-booster-nz',
      'coldchain.field-interview-playbook',
    ],
  },
];

export const CORE_85_KP_IDS: Set<string> = new Set(
  CORE_85_STAGES.flatMap((s) => s.kpIds)
);
