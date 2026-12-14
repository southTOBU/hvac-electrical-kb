export type SafetyLevel = 'none' | 'low' | 'high';

export type TrackFilter = 'all' | 'cn-2027' | 'nz-2028';

export type AppView =
  | 'library'
  | 'field'
  | 'exam'
  | 'roadmap'
  | 'reference'
  | 'instruments'
  | 'casebook'
  | 'real-plant'
  | 'hardware-lab'
  | 'thermo-lab'
  | 'triage-drills'
  | 'studio';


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
  troubleshootingIds: string[];
  tags: string[];
  safety: SafetyLevel;
  tracks: ('cn-2027' | 'nz-2028')[];
  priority: 'S' | 'A' | 'B';
  bilingualTerms: string[];
  body: string;
  sections: KbSection[];
  footnotes: Record<string, string>;
  dagLayer: number;
  dagRow: number;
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

export interface SearchHit {
  kind: 'kp' | 'ts' | 'case' | 'alarm' | 'drill' | 'lab' | 'photo';
  id: string;
  title: string;
  enTitle?: string;
  subtitle: string;
  enSubtitle?: string;
  snippet: string;
  domain?: string;
  score: number;
}

export type LabId = 'ac-phasor' | 'rlc-pfc' | 'star-delta' | 'self-latch' | 'megger-est';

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
  linkedKp: string;
  linkedLab?: LabId;
}
