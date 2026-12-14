import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { getVacuumDecaySeries, REFRIGERANTS, solveThermoCycle, THERMO_FAULT_PRESETS } from '../src/engines/thermoEngine.ts';
import { properties } from '../src/engines/properties.ts';
import { design, solveWater, solveValve, solvePole, pumpHistory } from '../src/engines/plant.ts';

const grid = (...axes) => axes.reduce((rows, axis) => rows.flatMap(r => axis.map(v => [...r, v])), [[]]);
const close = (a, b, tolerance = 1e-6) => assert.ok(Math.abs(a - b) < tolerance, `${a} != ${b}`);
const nominal=solveWater(design);
close(nominal.approach,2.1);
close(nominal.evap,4.8);
close(nominal.cop,5);
const scaleFault=solveWater({...design,scale:60});
const hotTower=solveWater({...design,tower:38});
assert.ok(Math.abs(scaleFault.high-hotTower.high)<0.2 && scaleFault.approach>hotTower.approach+5);
let waterCases=0;
for(const [load,tower,condenser,chilled,scale] of grid([25,100,110],[22,32,38],[0,54,55,100,125],[0,54,55,100,125],[0,60,75])){
  const s=solveWater({load,tower,condenser,chilled,scale});
  if(s.trip) {
    assert.equal(s.cop,null);
    assert.equal(s.power,0);
  } else {
    assert.ok(s.evap<s.coldOut && s.hotOut<s.cond && s.cop>0);
    close(s.rejected,s.cooling+s.power);
    close(s.cooling,4.18*s.coldFlow*(12-s.coldOut));
    close(s.rejected,4.18*s.hotFlow*(s.hotOut-tower));
  }
  waterCases++;
}
for(let t=-10;t<=10;t++){
  close(solveValve(t+5,t,5,false).travel,0);
  assert.ok(solveValve(t+7,t,5,false).travel>0);
  close(solveValve(28,t,5,true).travel,0);
}
close(solvePole(true,true,true,40).watts,0);
assert.ok(solvePole(true,false,true,20).watts>solvePole(true,false,false,20).watts);
assert.equal(pumpHistory(0,false).at(-1).starts,0);
assert.ok(pumpHistory(80,false).at(-1).starts>1);
assert.ok(pumpHistory(0,true).every(s=>!s.heater || !s.running&&!s.fan));
console.log({waterCases,plant:'valve, contactor, pump-down passed'});
let cycles = 0;
for (const fluid of Object.keys(REFRIGERANTS)) {
  for (const [ambientTempC, chargePct, condFoulingPct, evapFlowPct, restrictionPct, airContamPct] of
    grid([0, 18, 26, 32, 45], [0, 50, 100, 140], [0, 100], [0, 30, 100, 120], [0, 100], [0, 100])) {
    const s = solveThermoCycle({ fluid, ambientTempC, chargePct, condFoulingPct, evapFlowPct, restrictionPct, airContamPct });
    const { p1, p2, p3, p4 } = s.phPoints;
    assert.ok(s.sstC >= properties[fluid][0][1], `suction table too short for ${fluid}`);
    assert.ok(Object.values(s).filter(x => typeof x === 'number').every(Number.isFinite));
    assert.ok(Object.values(s.phPoints).flat().every(Number.isFinite));
    assert.ok(p2[0] > p1[0] && p1[0] > p4[0] && p2[1] > p1[1] && p1[1] > 0);
    close(p3[0], p4[0]);
    close(p2[1], p3[1]);
    close(p1[1], p4[1]);
    close(s.superheatK, s.suctionPipeTempC - s.sstC);
    assert.ok(s.cop > 0 && s.cop < 12);
    if (s.isTranscritical) {
      assert.equal(s.subcoolingK, null);
      assert.ok(p2[1] > REFRIGERANTS[fluid].criticalPressureBarA);
    } else close(s.subcoolingK, s.sctC - s.liquidPipeTempC);
    cycles++;
  }
  const presets = THERMO_FAULT_PRESETS.map(p => solveThermoCycle({ ...p, fluid, ambientTempC: 20 }));
  assert.ok(presets[1].superheatK > presets[0].superheatK);
  assert.ok(presets[2].drierDeltaTK > presets[0].drierDeltaTK);
  assert.ok(presets[3].dischargeBarG > presets[0].dischargeBarG);
  assert.ok(presets.slice(1).every(s => s.statusLevel !== 'ok'), `missed fault in ${fluid}`);
}
const boundary = ambientTempC => solveThermoCycle({
  ...THERMO_FAULT_PRESETS[0], fluid: 'R744', condFoulingPct: 0, ambientTempC,
});
const switchAt = REFRIGERANTS.R744.criticalTempC - 4.5;
for (const offset of [-0.01, 0, 0.01]) {
  const s = boundary(switchAt + offset);
  assert.equal(s.isTranscritical, offset >= 0);
  assert.equal(s.subcoolingK === null, offset >= 0);
  assert.ok(s.cop > 0 && Number.isFinite(s.cop));
}
for (const mode of ['moisture', 'tight', 'leak']) {
  const series = getVacuumDecaySeries(mode);
  assert.ok(series.every((p, i) => p.microns <= 3500 && p.microns >= (series[i - 1]?.microns ?? 0)));
  assert.equal(series[15].microns < 500, mode === 'tight');
}
const directory = new URL('../src/labs/', import.meta.url);
const ids = new Set();
let states = 0;
for (const file of readdirSync(directory).filter(name => name.endsWith('.lab.ts'))) {
  const { default: rig } = await import(new URL(file, directory));
  assert.ok(!ids.has(rig.id));
  ids.add(rig.id);
  assert.ok(rig.faults.length > 1);
  const defaults = rig.controls.map(([, , , , initial]) => initial);
  for (const [i, [, evidence]] of rig.faults.entries()) {
    assert.ok(new Set(evidence).size >= 2);
    if (!i) continue;
    const test = [...defaults];
    assert.ok(rig.canVerify?.(test, i) ?? true);
    assert.notDeepEqual(rig.solve(test, i), rig.solve(test, 0));
  }
  const axes = rig.controls.map(([, , min, max]) => Array.from({ length: max - min + 1 }, (_, i) => i + min));
  for (const inputs of grid(...axes)) {
    for (const [i, [, evidence]] of rig.faults.entries()) {
      const out = rig.solve(inputs, i);
      assert.ok(out.every(Number.isFinite) && out.length === rig.points.length && evidence.every(j => j in out));
      if (rig.id === 'contact') {
        close(out[0], out[1] + out[2]);
        close(out[4], out[1] * out[3]);
        close(out[5], rig.solve([inputs[0],inputs[1],0],i)[3]);
      }
      if (rig.id === 'water') close(out[0], out[1] + out[2] + 0.8 * out[3] ** 2);
      if (rig.id === 'phase') {
        const [u, r] = inputs;
        close(out[6], u ** 2 / r / (i ? 2000 : 1000));
        if (i) {
          close(out[i - 1], 0);
          close(out[(i % 3) + 3], u);
          close(out[i % 3], out[(i + 1) % 3]);
        }
      }
      states++;
    }
  }
}
console.log({ cycles, rigs: [...ids], states });
