export type StarTier = 3 | 2 | 1;

export type QuestionType = 'choice' | 'judge';

export type BatchId = 'A' | 'B' | 'C';

export type NavTab =
  | 'atlas'
  | 'reader'
  | 'labs'
  | 'qbank'
  | 'appliances'
  | 'nz-hub';

export type LabId =
  | 'ac-phasor'
  | 'rlc-pfc'
  | 'star-delta'
  | 'self-latch'
  | 'megger-est';

export interface ExamQuestion {
  id: string; // 'A01'..'A27', 'B01'..'B74', 'C01'..'C52'
  sourceRef: string; // e.g. '早间 5/27' or '题库 417/1382'
  batch: BatchId;
  questionType?: QuestionType; // defaults to 'choice'
  stem: string;
  options: {
    A: string;
    B: string;
    C?: string;
  };
  answer: 'A' | 'B' | 'C';
  starTier: StarTier;
  volumeId: string;
  sectionCode: string; // e.g. '1.2', '3.4'
  tags: string[];
  mnemonic: string;
  derivation: string;
  hvacApplication: string;
  examTrap?: string; // 面向应试的防坑审题心法与错因拆解
  relatedIds?: string[]; // 同源衍射与互推双胞胎题号
  isDuplicateConcept?: boolean; // true = 已有核心概念的变体/判断衍生题
}

export interface AxiomStep {
  stage: string;
  formulaOrRule: string;
  insight: string;
  questionIds: string[];
}

export interface AxiomCluster {
  id: string;
  code: string;
  title: string;
  rootLaw: string;
  rootFormula: string;
  summary: string;
  examHeuristic: string;
  sectionCodes: string[];
  linkedLab?: LabId;
  steps: AxiomStep[];
  choiceFoundationIds: string[];
  judgeVariantIds: string[];
}

export interface JudgeTrapArchetype {
  id: string;
  code: string;
  patternName: string;
  mechanism: string;
  counterRule: string;
  examplePairs: {
    wrongTrap: string;
    truthAnchor: string;
    questionIds: string[];
  }[];
}

export interface SyllabusPillar {
  id: string;
  code: string;
  name: string;
  examWeightPct: number;
  coveragePct: number;
  choiceCovered: string;
  remainingWatchout: string;
  sectionCodes: string[];
}

export interface FsrsCardState {
  questionId: string;
  reps: number;
  lapses: number;
  stability: number; // days
  difficulty: number; // 1..10
  dueAt: number; // timestamp ms
  lastReviewedAt?: number;
  lastGrade?: 'again' | 'hard' | 'good' | 'easy';
}

export interface ApplianceEntry {
  id: string;
  nameZh: string;
  nameEn: string;
  symbolCode: string; // IEC symbol like KM, QF, FR, KA, SQ, NTC, IPM
  category: '配电与保护' | '电机与驱动' | '二次控制与传感' | '变频主板电子';
  voltageDomain: string;
  corePrinciple: string;
  hvacRole: string;
  fieldCheckSpec: string;
  commonFaults: string[];
  linkedQuestions: string[];
  linkedSection: string;
  linkedLab?: LabId;
}

export interface TopologyNode {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  layer: number; // 0..4 Sugiyama left-to-right column
  slot: number; // vertical rank within column
  sectionCode: string;
  labId?: LabId;
  questionCount: number;
  accentRole: 'source' | 'theory' | 'switchgear' | 'motor' | 'safety';
}

export interface TopologyEdge {
  from: string;
  to: string;
  label: string;
}

export interface ParsedSection {
  id: string; // e.g. '1.1', '2.4', 'intro'
  code: string;
  title: string;
  volumeId: string;
  volumeTitle: string;
  questionIds: string[];
  linkedLab?: LabId;
  rawMarkdown: string;
}

export interface ParsedVolume {
  id: string;
  shortLabel: string;
  title: string;
  leadQuote: string;
  sections: ParsedSection[];
}
