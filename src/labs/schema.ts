export interface Rig {
  id: string;
  title: string;
  task: string;
  model: string;
  controls: [name: string, unit: string, min: number, max: number, initial: number][];
  points: [part: string, instrument: string, unit: string, decimals: number][];
  faults: [name: string, evidence: number[], explanation: string][];
  verification?: string;
  canVerify?: (inputs: number[], fault: number) => boolean;
  solve: (inputs: number[], fault: number) => number[];
}
