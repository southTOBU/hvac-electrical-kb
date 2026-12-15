import assert from 'node:assert/strict';
import { REFRIGERANTS, solveThermoCycle, THERMO_FAULT_PRESETS } from '../src/engines/thermoEngine.ts';
import { waterRound } from '../src/engines/service.ts';
import { cycleBalance, pairedReadings, waterDuty, compareTrial } from '../src/engines/heatBalance.ts';

function close(actual, expected) {
  assert.ok(Number.isFinite(actual) && Math.abs(actual - expected) < 1e-7, `${actual} ≠ ${expected}`);
}

let cycles=0;
for (const fluid of Object.keys(REFRIGERANTS)) {
  for (const ambientTempC of [18, 26, 32, 45]) {
    for (const preset of THERMO_FAULT_PRESETS) {
      const sim=solveThermoCycle({...preset,fluid,ambientTempC});
      const flow=cycleBalance(sim,100);
      assert.ok(flow);
      close(flow.cooling + flow.work,flow.rejected);
      close(flow.rejected, (sim.phPoints.p2[0]-sim.phPoints.p3[0]) * 0.1);
      close(Number((flow.cooling/flow.work).toFixed(2)),sim.cop);
      close(flow.pressureRatio, sim.phPoints.p2[1]/sim.phPoints.p1[1]);
      close(cycleBalance(sim,200).cooling,flow.cooling*2);
      if (sim.isTranscritical) assert.equal(sim.subcoolingK,null);
      cycles++;
    }
  }
}

const design=solveThermoCycle({...THERMO_FAULT_PRESETS[0],fluid:'R410A',ambientTempC:32});
for(const value of [0,-1,Number.NaN,Number.POSITIVE_INFINITY]) assert.equal(cycleBalance(design,value),null);
assert.equal(cycleBalance({...design,phPoints:{...design.phPoints,p4:[10,1]}},100),null);
assert.equal(compareTrial('ambient').result,'lower');
assert.equal(compareTrial('restriction').result,'higher');
assert.equal(compareTrial('transcritical').result,'unavailable');

let pairs=0;
for (let flow=5;flow<=12;flow++) {
  for(const offset of [-12,0,12]) for(const bias of [-3,0,1.5,3]) {
    const pair=pairedReadings(waterRound(flow,offset,bias));
    close(pair.massFlow, flow);
    close(pair.delta,5);
    close(pair.bias,bias);
    close(pair.duty,flow*5*4.18);
    pairs++;
  }
}
const sample=waterRound(8,8,1.5);
assert.equal(pairedReadings({...sample,inlet:0}),null);
assert.equal(pairedReadings({...sample,swapped:NaN}),null);
assert.equal(pairedReadings({...sample,inlet:sample.outlet}),null);

close(waterDuty('chilled',12,7,8,'kg/s').duty,167.2);
close(waterDuty('cooling',30,35,28.8,'m³/h').duty,167.2);
close(waterDuty('chilled',7,12,8,'L/s').duty,-167.2);
close(waterDuty('cooling',29.5,25.7,10,'kg/s').delta,-3.8);
close(waterDuty('chilled',7,7,8,'L/s').duty,0);
assert.equal(waterDuty('chilled',12,7,null,'L/s').duty,null);
assert.equal(waterDuty('chilled',12,7,0,'L/s').status,'noFlow');
assert.equal(waterDuty('chilled',12,7,0,'L/s').duty,null);
assert.equal(waterDuty('cooling',35,30,null,'L/s').status,'reverse');
assert.equal(waterDuty('chilled',12,7,NaN,'L/s'),null);
assert.equal(waterDuty('chilled',12,7,-1,'L/s'),null);
assert.equal(waterDuty('chilled',NaN,7,8,'L/s'),null);
console.log(`PASS · ${cycles} refrigerant states · ${pairs} paired readings · 3 predictions · water direction, units & missing data`);
