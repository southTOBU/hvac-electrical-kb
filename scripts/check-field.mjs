import assert from 'node:assert/strict';
import { advance, calls, checks, initialLeads, intakeFault, isolation, missing, newJob, plant, proofs, report, splitVoltage, voltage } from '../src/engines/field.ts';
import { bus, defrost, evacuation, ofn, service, setup, signal } from '../src/engines/service.ts';
import { properties } from '../src/engines/properties.ts';
import { ptEdges } from '../src/engines/ptEdges.ts';
import { satPressureBarG, satTempFromBarG } from '../src/engines/thermoEngine.ts';

for (const [fluid, table] of Object.entries(properties)) {
  for (const [bubble, dew, pressure] of [...table,...ptEdges[fluid]]) {
    for (const [side, t] of [['dew', dew], ['bubble', bubble]]) {
      assert.ok(Math.abs(satPressureBarG(fluid, t, side) - (pressure - 1.01325)) < 1e-6);
      assert.ok(Math.abs(satTempFromBarG(fluid, pressure - 1.01325, side) - t) < .001, `${fluid} ${t}`);
    }
  }
}
assert.ok(Number.isNaN(satTempFromBarG('R744', 90)));
assert.ok(Number.isNaN(satPressureBarG('R744', -58)));
const sample = (j, point, options = {}) => advance(j, { type: 'sample', point, leads: { ...initialLeads, ...options },
  prediction: j.remaining.includes('drift')?'higher':'match' });
const fresh = newJob();
for (const [first,second] of [['temp','bms'],['bms','temp']]) {
  const started=sample(fresh,first);
  const action={type:'sample',point:second,leads:initialLeads};
  assert.equal(advance(started,action).log.length,1);
  const wrong=advance(started,{...action,prediction:'lower'});
  assert.equal(wrong.mistakes[3],started.mistakes[3]+1);
  assert.equal(wrong.log.length,2);
}
assert.equal(advance(fresh, { type: 'repair', fixes: ['filter'] }).stage, 'veto');
assert.equal(sample(fresh, 'volts', { amps: true }).stage, 'veto');
assert.equal(sample(fresh, 'refrigerant').cost, 20);
assert.equal(advance(fresh, { type: 'isolate', kw: '123' }).stage, 'diagnose');
assert.equal(report(fresh), '');
for (const type of ['charge', 'bypass']) {
  const stopped = advance(fresh, { type });
  assert.equal(stopped.stage, 'veto');
  assert.equal(sample(stopped, 'survey'), stopped);
}
const spare = { ...initialLeads, red: 6 };
assert.ok(voltage(false, spare) > 15 && voltage(false, { ...spare, loZ: true }) < .02);
assert.ok(voltage(true, initialLeads, 7) < 15 && voltage(true, initialLeads, 9) > 23);
assert.equal(voltage(true, { ...spare, black: 6 }), 0);
for (let a=0;a<7;a++) for (let b=a+1;b<8;b++) {
  const sample=(r,k=-1,lo=false)=>splitVoltage([a,b],r,k,lo);
  assert.equal(sample(a),24);
  assert.ok(sample(a+1)>14 && sample(a+1,-1,true)<.04);
  assert.equal(sample(b+1),0);
  assert.equal(sample(a+1,b),0);
  assert.equal(sample(a+1,a),-sample(a,a+1));
}

function handover(j) {
  if (!j.seed) return j;
  const issue=intakeFault(j.seed);
  assert.equal(sample(j,'survey').log.length,0);
  assert.equal(advance(j,{type:'clear'}).stage,'intake');
  for(const index of checks.keys()) j=advance(j,{type:'review',index});
  if (issue>=0) {
    assert.equal(advance(j,{type:'accept'}).stage,'veto');
    assert.equal(advance(j,{type:'clear'}).stage,'intake');
    j=advance(j,{type:'hold',index:issue});
    assert.equal(advance(j,{type:'accept'}).stage,'intake');
  }
  return advance(j,{type:issue<0?'accept':'clear'});
}
function inspect(j) {
  for (const p of ['survey', 'filter', 'water', 'temp', 'bms', 'power', 'volts', 'infrared', 'clamp', 'hood', 'tower', 'refrigerant'])
    j = sample(j, p);
  j = sample(j, 'volts', { red: 3, black: 2 });
  assert.deepEqual(missing(j), []);
  return j;
}
function repair(j, fixes) {
  assert.equal(j.stage, 'isolate');
  assert.equal(advance(j, { type: 'test', index: 0 }).tested, 0);
  for (const index of isolation.keys()) j = advance(j, { type: 'lock', index });
  assert.equal(advance(j, { type: 'test', index: 4 }).stage, 'isolate');
  for (const index of proofs.keys()) j = advance(j, { type: 'test', index });
  assert.equal(j.stage, 'repair');
  j = advance(j, { type: 'repair', fixes });
  j = advance(j, { type: 'release' });
  assert.equal(advance(j, { type: 'verify' }).stage, 'retest');
  return advance(inspect(j), { type: 'verify' });
}
for (let seed = 0; seed < 45; seed++) {
  for (const [i, c] of calls.entries()) {
    let j = inspect(handover(newJob(seed, i)));
    const { w, h1, h4, mass } = plant(j);
    assert.ok(Math.abs(w.rejected - w.power - w.coldFlow * 4.18 * (12 - w.coldOut)) < 1e-8);
    assert.ok(Math.abs(mass * (h1 - h4) - w.cooling) < 1e-8);
    assert.equal(advance(j, { type: 'isolate', kw: '0' }).stage, 'diagnose');
    j = advance(j, { type: 'isolate', kw: w.cooling.toFixed(1) });
    if (i === 1) {
      j = repair(j, ['pole']);
      assert.equal(j.stage, 'isolate');
      assert.ok(plant(j).temp > 50);
    }
    j = repair(j, c.faults);
    assert.equal(j.stage, 'report');
    assert.equal(advance(j, { type: 'deliver', statement: 2, callout: 'OK' }).stage, 'report');
    assert.equal(advance(j,{type:'deliver',statement:1,callout:'OK'}).stage,'report');
    assert.match(report(advance(j, { type: 'deliver', statement: 1, callout: 'Verified operation under load.' })), /Retest 1/);
  }
}
assert.ok(ofn(1000, 20, 0) < 930);
assert.ok(evacuation(20, false).pump < 500 && evacuation(20, false).system > 500);
for (const gas of ['R32', 'CO2']) assert.ok(service({ ...setup, permit: true, gas }).refusal);
assert.ok(service({ ...setup, permit: true, stage: 1 }).refusal);
assert.equal(bus(2, true, false).parallel, 60);
assert.ok(signal(100, 4.5, 1000).ma < 20);
assert.ok(Math.abs(signal(40, 4.5, 250).corrected - 40) < 1e-8);
assert.ok(defrost(10,0,30).residual>0 && !defrost(10,0,30).fan);
assert.ok(defrost(3,3,40).stop<defrost(3,0,40).stop);
assert.ok(defrost(6,0,46).fan);
console.log('Field: 225 work orders, safety gates, recurrence, PT, service and signal checks passed.');
