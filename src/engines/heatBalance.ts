import { solveThermoCycle, THERMO_FAULT_PRESETS, type ThermoFaultId, type ThermoSimOutput } from './thermoEngine.ts';

/** Independent mass flow assumption, not inferred from charge % or motor current. */
export function cycleBalance(sim: ThermoSimOutput, flowGs: number) {
  const {p1,p2,p3,p4}=sim.phPoints;
  if (![...p1,...p2,...p3,...p4,flowGs].every(Number.isFinite) ||
    flowGs<=0 || p1[1]<=0 || p1[1]>=p2[1] || p1[0]>=p2[0] || p1[0]<=p4[0] ||
    Math.abs(p4[0]-p3[0])>1e-6) return null;
  const m=flowGs/1000;
  return {
    cooling: m*(p1[0]-p4[0]), work:m*(p2[0]-p1[0]), rejected:m*(p2[0]-p3[0]),
    pressureRatio:p2[1]/p1[1],
  };
}

export const trials=['ambient','restriction','transcritical'] as const;
export type Trial = typeof trials[number];
export type Trend = 'higher'|'lower'|'unavailable';

export function compareTrial(id:Trial) {
  const fluid=id==='transcritical'?'R744':'R410A';
  function run(fault:ThermoFaultId,ambientTempC:number) {
    const preset=THERMO_FAULT_PRESETS.find(p=>p.id===fault);
    if (!preset) throw new Error(fault);
    return solveThermoCycle({...preset,fluid,ambientTempC});
  }
  const start=id==='restriction'?run('undercharge',32):run('normal',22);
  const end=run(id==='restriction'?'restriction':'normal',32);
  const key={ambient:'cop',restriction:'drierDeltaTK',transcritical:'subcoolingK'} as const;
  const before=start[key[id]],after=end[key[id]];
  const result:Trend=after===null||before===null?'unavailable':after>before?'higher':'lower';
  return {before,after,result,fluid};
}

export type Circuit='chilled'|'cooling';
export const flowUnits=['kg/s','L/s','m³/h'] as const;
export type FlowUnit=typeof flowUnits[number];

/** Training convention: positive for cooling delivered / condenser heat rejected.
 * Water only, rho ≈ 1 kg/L, cp ≈ 4.18 kJ/(kg K). No steady-flow estimate at zero flow. */
export function waterDuty(side:Circuit, entering:number, leaving:number, flow:number|null, unit:FlowUnit) {
  if (![entering,leaving].every(Number.isFinite) || (flow!==null && (!Number.isFinite(flow)||flow<0))) return null;
  const delta=side==='chilled'?entering-leaving:leaving-entering;
  const massFlow=flow===null?null:unit==='m³/h'?flow/3.6:flow;
  const duty=massFlow?massFlow*4.18*delta:null;
  if (!Number.isFinite(delta)||(duty!==null&&!Number.isFinite(duty))) return null;
  const status=flow===0?'noFlow':delta<0?'reverse':delta===0?'flat':flow===null?'missing':'positive';
  return {delta,massFlow,duty,status} as const;
}

/** Same gauge and a fixed orifice. Swap probes but preserve return minus supply. */
export function pairedReadings(values:{inlet:number;outlet:number;direct:number;swapped:number}) {
  const {inlet,outlet,direct,swapped}=values;
  if (![inlet,outlet,direct,swapped].every(Number.isFinite)||inlet<=outlet) return null;
  const dp=inlet-outlet;
  const massFlow=10*Math.sqrt(dp/40);
  const delta=(direct+swapped)/2;
  const bias=(direct-swapped)/2;
  return {massFlow,delta,bias,dp,duty:massFlow*4.18*delta};
}
