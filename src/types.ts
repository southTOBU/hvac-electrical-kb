export type SafetyLevel = 'none' | 'low' | 'high';

export type QuestionType = 'choice' | 'judge';

export type AppView = 'atlas' | 'reader' | 'circuit-lab' | 'ts-sim' | 'qbank';

export interface DomainSpec {
  id: string;
  title: string;
  summary: string;
  order: number;
}

export interface KbSection {
  heading: string;
  content: string;
}

export interface KnowledgePoint {
  id: string;
  domain: string;
  domainTitle: string;
  slug: string;
  title: string;
  summary: string;
  level: 1 | 2 | 3;
  prereqs: string[];
  dependents: string[];
  related: string[];
  questions: string[];
  troubleshootingIds: string[];
  tags: string[];
  safety: SafetyLevel;
  body: string;
  sections: KbSection[];
  footnotes: Record<string, string>;
  dagLayer: number;
  dagRow: number;
}

export interface KbQuestion {
  id: string;
  kp: string;
  domain: string;
  type: QuestionType;
  source: string;
  tier: 1 | 2 | 3;
  stem: string;
  options: Record<string, string>;
  answer: string;
  explanation: string;
  mnemonic: string;
  fieldUse: string;
  trap: string;
  standardNote: string;
  related: string[];
}

export interface TsFault {
  id: string;
  title: string;
  likelihood: 'high' | 'medium' | 'low';
  explanation: string;
  fix: string;
  kps: string[];
}

export interface TsTest {
  id: string;
  title: string;
  instrument: 'multimeter' | 'clamp' | 'megger' | 'visual' | 'listen' | 'touch' | 'gauge' | 'other';
  mode?: string;
  live: boolean;
  how: string;
  safety: string;
  cost: 1 | 2 | 3;
  normal: string;
  outcomes: Record<string, string>;
}

export interface TsBranch {
  when: string;
  next: string; // node id or "f:<faultId>"
}

export interface TsTreeNode {
  test: string;
  why: string;
  branches: TsBranch[];
}

export interface TroubleshootingTree {
  id: string;
  title: string;
  summary: string;
  appliesTo: string;
  level: 1 | 2 | 3;
  kps: string[];
  symptoms: string;
  safety: string[];
  faults: TsFault[];
  tests: TsTest[];
  tree: {
    start: string;
    nodes: Record<string, TsTreeNode>;
  };
  sources: string[];
}

export interface FsrsCardState {
  questionId: string;
  reps: number;
  lapses: number;
  stability: number;
  difficulty: number;
  dueAt: number;
  lastReviewedAt?: number;
  lastGrade?: 'again' | 'hard' | 'good' | 'easy';
}

export interface WrongBookEntry {
  questionId: string;
  wrongCount: number;
  correctStreak: number;
  lastWrongChoice: string;
  lastWrongAt: number;
  mastered: boolean;
}

export interface SearchHit {
  kind: 'kp' | 'ts' | 'question';
  id: string;
  title: string;
  subtitle: string;
  snippet: string;
  domain?: string;
  score: number;
}

/* Legacy v1 compatibility types */
export type StarTier = 3 | 2 | 1;
export type BatchId = 'A' | 'B' | 'C';
export type NavTab = 'atlas' | 'reader' | 'labs' | 'qbank' | 'appliances' | 'nz-hub';
export type LabId = 'ac-phasor' | 'rlc-pfc' | 'star-delta' | 'self-latch' | 'megger-est';

export interface ExamQuestion {
  id: string;
  sourceRef: string;
  batch: BatchId;
  questionType?: QuestionType;
  stem: string;
  options: { A: string; B: string; C?: string };
  answer: 'A' | 'B' | 'C';
  starTier: StarTier;
  volumeId: string;
  sectionCode: string;
  tags: string[];
  mnemonic: string;
  derivation: string;
  hvacApplication: string;
  examTrap?: string;
  relatedIds?: string[];
  isDuplicateConcept?: boolean;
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
  examplePairs: { wrongTrap: string; truthAnchor: string; questionIds: string[] }[];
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

export interface ApplianceEntry {
  id: string;
  nameZh: string;
  nameEn: string;
  symbolCode: string;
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
  layer: number;
  slot: number;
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
  id: string;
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
