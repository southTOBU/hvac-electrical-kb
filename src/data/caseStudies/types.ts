import type { SourceId } from '../fieldSources';

export type CaseMachineFamily =
  | 'chiller'
  | 'coldchain'
  | 'vrf'
  | 'rtu-ahu'
  | 'elec-bms'
  | 'nz-ops';

/** What kind of job the case trains: breakdown call-out, planned maintenance, install, compliance */
export type CaseJobType = 'breakdown' | 'ppm' | 'install' | 'compliance';

export type CaseRegion = 'CN' | 'NZ';
export type CompanyTier = 'Tier 1 原厂/大型承包商' | 'Tier 2 优质区域工程商' | 'Tier 3 专业维保商';
export type CaseDifficulty = '中级实战 (85分必会)' | '大型综合 (100%+ 进阶)';

export interface SiteTelemetryItem {
  label: string;
  value: string;
  normalRef: string;
  status: 'normal' | 'warn' | 'alarm';
}

export interface HypothesisOption {
  id: string;
  text: string;
  isBestFirstMove: boolean;
  bossFeedback: string;
}

export interface VerificationStep {
  stepNo: number;
  instrument: string;
  action: string;
  observedReading: string;
  deduction: string;
}

export interface FieldCaseStudy {
  id: string;
  caseNo: string;
  title: string;
  subtitle: string;
  family: CaseMachineFamily;
  familyLabel: string;
  /** Defaults to 'breakdown' when omitted */
  jobType?: CaseJobType;
  region: CaseRegion;
  tier: CompanyTier;
  difficulty: CaseDifficulty;
  /** Honest provenance tag per Harness Core Rules */
  provenance: string;
  sources?: SourceId[];
  equipment: string;
  siteContext: string;
  /** Tags mapped to core skills so each skill repeats across 3+ cases */
  skillTags: string[];
  /** Valid KP IDs in content/taxonomy.json */
  linkedKps: string[];

  /** Stage 1: 甲方报修原话（充满噪音与误导） */
  stage1ClientCall: {
    callerRole: string;
    rawComplaint: string;
    hiddenNoiseWarning: string;
  };

  /** Stage 2: 到场首轮勘察与实测数据 */
  stage2SiteSurvey: {
    safetyFirst: string;
    fiveSenses30s: string;
    telemetry: SiteTelemetryItem[];
  };

  /** Stage 3: 鬼脑推理 + 游戏盲推互动题 */
  stage3Hypothesis: {
    promptQuestion: string;
    options: HypothesisOption[];
    bossMasterLogic: string;
  };

  /** Stage 4: 步步实测验证（排除替罪羊，一锤定音） */
  stage4Verification: VerificationStep[];

  /** Stage 5: 落地实操维修、工艺手法与验收（含 NZ 英文工单示范） */
  stage5RepairAndSignOff: {
    rootCauseFinal: string;
    partsAndTools: string[];
    repairSteps: string[];
    acceptanceData: string[];
    nzJobSheetEn: string;
  };

  /** Stage 6: 老板深度复盘 & 没经历过的新手避坑反思 */
  stage6PostMortem: {
    whatYouLearn: string[];
    rookieTrapToAvoid: string;
    gameRuleTakeaway: string;
  };
}
