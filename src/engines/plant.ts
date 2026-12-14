import { satPressureBarG } from './thermoEngine.ts';

export interface WaterInputs {
  load: number;
  tower: number;
  condenser: number;
  chilled: number;
  scale: number;
}

export const design: WaterInputs = {load:100,tower:32,condenser:100,chilled:100,scale:0};

// Constant phase-change temperature: effectiveness = 1-exp(-UA/C).
// Reference point: 10 kg/s, 12 -> 7 C; 12 kg/s, 32 -> 37 C; COP = 5.
const evaporatorUA = 41.8 * Math.log(7.2 / 2.2);
const condenserUA = 50.16 * Math.log(7.1 / 2.1);
const carnotFraction = 5 * (39.1 - 4.8) / (273.15 + 4.8);

export function solveWater(input:WaterInputs) {
  const coldFlow = input.chilled / 10;
  const hotFlow = input.condenser * 0.12;
  const coldC = 4.18 * coldFlow;
  const hotC = 4.18 * hotFlow;
  const cooling = 209 * input.load / 100;
  const ua = condenserUA * (1 - input.scale / 100);
  const idle = {
    coldFlow, hotFlow, ua, cooling:0, power:0, rejected:0, coldOut:12, hotOut:input.tower,
    evap:null, cond:null, low:null, high:null, approach:null, cop:null,
  };
  if (input.chilled < 55 || input.condenser < 55)
    return {...idle, trip:input.chilled < 55 ? '冷冻水失流' : '冷却水失流'};
  const coldOut = 12 - cooling/coldC;
  if (coldOut < 3.5) return {...idle,trip:'出水低温保护'};
  const evap = 12 - cooling / (-coldC * Math.expm1(-evaporatorUA/coldC));
  // Solve Qh = Qe + W and W = Qe * (Tc-Te)/(eta * Te_absolute) simultaneously.
  const transfer = -hotC * Math.expm1(-ua/hotC);
  const slope = cooling / (carnotFraction * (273.15+evap));
  const cond = (input.tower*transfer + cooling - slope*evap) / (transfer-slope);
  if (transfer<=slope || cond>55) return {...idle,trip:'冷凝温度保护'};
  const power = slope*(cond-evap);
  const rejected = cooling+power;
  const hotOut = input.tower + rejected/hotC;
  return {coldFlow,hotFlow,ua,cooling,power,rejected,coldOut,hotOut,evap,cond,
    low:satPressureBarG('R134a',evap),high:satPressureBarG('R134a',cond),
    approach:cond-hotOut,cop:cooling/power,trip:null};
}
export type WaterState = ReturnType<typeof solveWater>;

export function solveValve(bulb:number,evap:number,setting:number,lost:boolean) {
  const outlet = satPressureBarG('R22',evap);
  const spring = satPressureBarG('R22',evap+setting)-outlet;
  const drive = lost ? 0 : satPressureBarG('R22',bulb);
  const differential = drive - outlet - spring;
  return {drive,outlet,spring,differential,sh:bulb-evap,
    travel:Math.max(0,Math.min(100,differential*80))};
}

export function solvePole(request:boolean,tripped:boolean,pitted:boolean,load:number) {
  const pulled = request && !tripped;
  const contact = pitted ? 1 : 0.002;
  const amps = pulled ? 230/(230/load+contact) : 0;
  return {pulled,amps,drop:amps*contact,watts:amps*amps*contact,coil:pulled?230:0,fr:request&&tripped?230:0};
}

// One-second training samples, not an equipment timing specification.
export function pumpHistory(leak:number,defrost:boolean) {
  let pressure=2.6;
  let running=true;
  let starts=0;
  return Array.from({length:121},(_,t)=>{
    const feed=t<10;
    const heater=defrost && t>=31 && t<91;
    if(!feed) {
      if(running) pressure=Math.max(0.4,pressure-0.13);
      else pressure=Math.min(2.6,pressure+(heater?0.02:0.0007)+leak/1000);
      if(pressure<=0.4) running=false;
      if(!running && pressure>=1.8 && !defrost) {running=true;starts++;}
    }
    return {t,pressure,feed,running,starts,heater,fan:!defrost || t<31,
      stage:feed?'制冷':heater?'电热化霜':defrost&&t>=91?'滴水等待':running?'抽空运行':'低压停机'};
  });
}
