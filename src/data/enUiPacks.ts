import type { CaseJobType, CaseMachineFamily } from './caseStudies/types';
import type { Fault, Point, Stage } from '../engines/field';
import type { RefrigerantId, ThermoFaultId } from '../engines/thermoEngine';

export interface RigEn {
  title: string;
  task: string;
  model: string;
  verification?: string;
  controls: { name: string; unit: string }[];
  points: { name: string; meter: string; unit: string }[];
  faults: { label: string; explanation: string }[];
}

export const RIGS_EN: Record<string, RigEn> = {
  coil: {
    title: 'Coil overflow & ΔT distortion',
    task: 'The BMS reports low water ΔT over the same period. Use independent probes and flow logs to split over-pumping, fouled heat transfer, and sensor offset.',
    model: 'Water at 4.18 kJ/(kg·K), constant equivalent air reservoir. Q = 4.18·q·(T_air − T_sup)·[1 − exp(−UA/(4.18·q))]. UA calibrated at 10 L/s, 22 °C air, 7 → 13 °C water. Training curve only; not an MIT coil rating. Zero-flow leaving water defaults to inlet reference and is not diagnostic evidence.',
    verification: 'Keep a non-zero flow request so there is live heat exchange across the coil.',
    controls: [
      { name: 'Flow request', unit: 'L/s' },
      { name: 'Supply water', unit: '°C' },
      { name: 'Equivalent air temp', unit: '°C' },
    ],
    points: [
      { name: 'Branch flow', meter: 'Flow meter', unit: 'L/s' },
      { name: 'Entering water', meter: 'Matched probe', unit: '°C' },
      { name: 'Leaving water', meter: 'Matched probe', unit: '°C' },
      { name: 'Return feedback', meter: 'DDC', unit: '°C' },
      { name: 'True cooling duty', meter: 'Calorimeter', unit: 'kW' },
      { name: 'BMS cooling duty', meter: 'DDC', unit: 'kW' },
    ],
    faults: [
      { label: 'Healthy', explanation: 'Calculate water temperature rise first, then multiply by true flow and specific heat.' },
      { label: 'Control valve over-flow', explanation: 'Flow doubled, but air side and coil area cap duty gain—lower ΔT does not equal lower kW.' },
      { label: 'Effective UA halved', explanation: 'Same flow, smaller ΔT, and lower kW output. Next split airflow, bypass, and fouling before blaming dirt.' },
      { label: 'Return channel reading 1 K low', explanation: 'True leaving water sits 1 K above BMS feedback. High flow magnifies that 1 K bias into a big kW error.' },
      { label: 'Over-flow + low return reading', explanation: 'Independent flow is high and DDC return reads 1 K low. Fixing the sensor alone leaves the valve over-pumping.' },
    ],
  },
  contact: {
    title: 'Contactor voltage drop',
    task: 'The load is under-powered—is it a weak supply or a burnt contact? Compare source, contact drop, and load volts.',
    verification: 'Keep a non-zero supply. Off-command current comes from a matching stopped-state log; other points track the active command.',
    model: '24 V DC resistive load with an independent coil feed. I = U / (R_contact + R_load); contact dissipation = I²·R_contact. Leakage ignored when open. Low-voltage teaching equivalent only.',
    controls: [
      { name: 'Supply', unit: 'V' },
      { name: 'Load', unit: 'Ω' },
      { name: 'Coil command', unit: '' },
    ],
    points: [
      { name: 'Supply', meter: 'Voltmeter +/−', unit: 'V' },
      { name: 'Main contact', meter: 'Voltmeter L/T', unit: 'V' },
      { name: 'Load', meter: 'Voltmeter R/−', unit: 'V' },
      { name: 'Circuit amps', meter: 'DC clamp', unit: 'A' },
      { name: 'Contact heat loss', meter: 'Calculated', unit: 'W' },
      { name: 'Off-command amps', meter: 'Stopped log', unit: 'A' },
    ],
    faults: [
      { label: 'Healthy', explanation: 'Minimal contact drop under load; current tracks U / R_load. Zero drop with zero current proves nothing.' },
      { label: 'High contact resistance', explanation: 'Read contact drop and load amps together—volts × amps equals local I²R heat. Isolate before inspecting; never tighten live.' },
      { label: 'Open main contact', explanation: 'Command present, full source voltage across the open break, zero current. Verify coil supply and mechanical travel on site.' },
      { label: 'Low supply voltage', explanation: 'Both supply and load sit low together. Check upstream power and reference point before swapping the contactor.' },
      { label: 'Welded contact', explanation: 'Load still draws current after the run command drops. Isolate per site LOTO procedure—a stop button is not isolation.' },
    ],
  },
  motor: {
    title: 'Motor unbalance & losses',
    task: 'Logs show higher input power for the same shaft load. Separate upstream supply skew from downstream feeder unbalance.',
    model: 'DOE Tip Sheet #7 100 hp sample motor (1 hp = 0.746 kW). Bilinear interpolation across 50–100% shaft load and 0–2.5% voltage unbalance. Line-to-line voltages only; no phasor or trip-curve dynamics.',
    controls: [{ name: 'Shaft load', unit: '%' }],
    points: [
      { name: 'Upstream unbalance', meter: 'PQ log', unit: '%' },
      { name: 'T1–T2', meter: 'Voltmeter', unit: 'V' },
      { name: 'T2–T3', meter: 'Voltmeter', unit: 'V' },
      { name: 'T3–T1', meter: 'Voltmeter', unit: 'V' },
      { name: 'Motor input', meter: 'Wattmeter', unit: 'kW' },
      { name: 'Shaft power', meter: 'Dyno log', unit: 'kW' },
      { name: 'Efficiency', meter: 'Lookup', unit: '%' },
      { name: 'Heat losses', meter: 'Calculated', unit: 'kW' },
    ],
    faults: [
      { label: 'Healthy', explanation: 'Electrical input exceeds shaft output; the gap is motor losses.' },
      { label: '1% upstream unbalance', explanation: 'Check upstream feed first, then motor terminals. The 1% DOE guideline is a target, not a protective trip point.' },
      { label: '2.5% terminal unbalance', explanation: 'Upstream is balanced while motor terminals skew—hunt the bad joint between them without guessing which lug by volts alone.' },
      { label: 'Upstream + terminal combined', explanation: 'Upstream already carries 1% unbalance, rising to 2.5% at the motor. Split measurements by section instead of blaming only the utility.' },
    ],
  },
  phase: {
    title: 'Three-phase open leg',
    task: 'A three-phase heater is down on output. Pair line currents with load-side line voltages to pinpoint the open phase.',
    model: '3-wire balanced star heater without neutral. Healthy leg volts = U/√3; one open leg puts two phases in series across U/2 each. De-energized is not isolated. Does not apply to rotating motors or VSD outputs.',
    controls: [
      { name: 'Supply line volts', unit: 'V' },
      { name: 'Per-leg resistance', unit: 'Ω' },
    ],
    points: [
      { name: 'L1', meter: 'AC clamp', unit: 'A' },
      { name: 'L2', meter: 'AC clamp', unit: 'A' },
      { name: 'L3', meter: 'AC clamp', unit: 'A' },
      { name: 'T1–T2', meter: 'Voltmeter', unit: 'V' },
      { name: 'T2–T3', meter: 'Voltmeter', unit: 'V' },
      { name: 'T3–T1', meter: 'Voltmeter', unit: 'V' },
      { name: 'Heat output', meter: 'Calculated', unit: 'kW' },
    ],
    faults: [
      { label: 'Healthy', explanation: 'Balanced three-phase current. Total heat output equals the sum of I²R across all three legs.' },
      { label: 'L1 open', explanation: 'Zero current on L1 while L2–L3 still draw load and T2–T3 holds full line voltage.' },
      { label: 'L2 open', explanation: 'Zero current on L2 while T3–T1 stays at full line volts. Voltage couples through the intact legs—never clear an open leg by voltage alone.' },
      { label: 'L3 open', explanation: 'Zero current on L3 while T1–T2 stays at full line volts. Verify three-phase protection and isolate—never leave a unit running single-phased.' },
    ],
  },
  refrigerant: {
    title: 'Refrigerant blind triage',
    task: 'R410A DX cooling capacity is down. Low suction does not automatically mean low gas—pair pressures with pipe temps at the same point.',
    model: 'Steady-state model linked to the Dual Gauges bench—not a field charging chart. Superheat uses dew point; subcooling uses bubble point. Non-condensables distort total high-side pressure.',
    controls: [{ name: 'Ambient temp', unit: '°C' }],
    points: [
      { name: 'Suction port', meter: 'Low gauge', unit: 'barG' },
      { name: 'Suction pipe', meter: 'Pipe clamp', unit: '°C' },
      { name: 'Discharge port', meter: 'High gauge', unit: 'barG' },
      { name: 'Liquid line', meter: 'Pipe clamp', unit: '°C' },
      { name: 'Filter drier', meter: 'Dual probes', unit: 'K' },
      { name: 'Discharge pipe', meter: 'Pipe clamp', unit: '°C' },
    ],
    faults: [
      { label: 'Healthy design state', explanation: 'SH 5–8 K, SC 4–7 K, condenser approach 2–3 K, clear sight glass, compressor amps steady at 80–90% RLA.' },
      { label: 'Fault: Undercharge (-35%)', explanation: 'Classic trio: low suction, sky-high superheat (>12 K), collapsed subcooling (<2 K), flashing sight glass, low amps with hot discharge.' },
      { label: 'Fault: Restricted drier / metering', explanation: 'High superheat without collapsed subcooling. Check drier ΔT and pressure drop across the same load before swapping parts.' },
      { label: 'Fault: Fouled condenser', explanation: 'High head pressure and elevated condenser approach together under load. Also verify condenser airflow/water flow and probe accuracy.' },
      { label: 'Fault: Low evaporator airflow / iced coil', explanation: 'Low suction plus collapsed superheat (<2 K)—liquid is flooding toward the compressor. Stop and check filters, fans, and defrost.' },
      { label: 'Fault: Overcharge (+30%)', explanation: 'High discharge, high amps, and excessive subcooling (>11 K) with low superheat—liquid backs up inside the condenser.' },
      { label: 'Fault: Non-condensables (air)', explanation: 'Excess pressure from partial air pressure. Static saturation temp exceeds ambient after equalizing; must recover, evacuate, and weigh in virgin charge.' },
    ],
  },
  signal: {
    title: 'Ratiometric signal & span',
    task: 'After a transducer swap, the BMS disagrees with the reference gauge. Separate sensor supply sag, signal offset, and DDC span config.',
    model: 'AKS 32R 060G1037: −1…12 bar, signal = UB × (0.1 + 0.8 × span_ratio). DDC should track UB. Spec allowance reflects Fluke 87V MAX DC V accuracy only.',
    verification: 'Keep reference supply at least 4.8 V so the sag test stays within the sensor operating floor.',
    controls: [
      { name: 'Reference pressure', unit: 'barG' },
      { name: 'Reference supply', unit: 'mV' },
    ],
    points: [
      { name: 'Reference port', meter: 'Gauge standard', unit: 'barG' },
      { name: 'UB–0V', meter: 'DC voltmeter', unit: 'V' },
      { name: 'OUT–0V', meter: 'DC voltmeter', unit: 'V' },
      { name: 'BMS screen', meter: 'DDC readout', unit: 'barG' },
      { name: 'Meter uncertainty', meter: '87V spec', unit: 'mV' },
      { name: 'ADC reference', meter: 'Controller', unit: 'V' },
    ],
    faults: [
      { label: 'Healthy', explanation: 'Output tracks UB proportionally so the ratio—and calculated pressure—stays constant.' },
      { label: 'Positive signal offset', explanation: 'Output sits 0.02 UB high, shifting scaled pressure by +0.325 bar—well beyond the ±0.104 bar sensor accuracy band.' },
      { label: 'DDC upper span set to 34 bar', explanation: 'Controller scales a 35 bar span on a 13 bar sensor. Test two pressure points to prove the slope mismatch.' },
      { label: 'Supply sag + untracked ADC ref', explanation: 'Sensor UB sags below 5 V while the ADC assumes fixed reference. Ratiometric output drops even though pressure did not.' },
      { label: 'Wrong span + untracked ADC ref', explanation: 'Back-calculate real pressure from actual UB first, then solve the controller span from ADC reference. Fixing just one leaves an error.' },
    ],
  },
  switch: {
    title: 'LP switch & hysteresis timing',
    task: 'Coolroom short-cycling. Replay one pressure drop-and-rise cycle and compare the physical switch contact with the controller DI.',
    model: 'Danfoss KP 1 auto LP (060-110166): cut-out = cut-in − differential. Deadband holds prior state. Pressure ramps 6 → 0 → 6 barG at 0.1 bar/s; 1 = closed. Not a site setting.',
    verification: 'To catch a latched DI fault, sample after pressure drops below cut-out and before it climbs back to cut-in.',
    controls: [
      { name: 'Replay time', unit: 's' },
      { name: 'Cut-in', unit: 'barG' },
      { name: 'Differential', unit: 'bar' },
    ],
    points: [
      { name: 'Low side', meter: 'Pressure log', unit: 'barG' },
      { name: 'COM–NO', meter: 'Contact state', unit: 'bit' },
      { name: 'DI–COM', meter: 'Controller DI', unit: 'bit' },
      { name: 'Falling edge', meter: 'Event log', unit: 'barG' },
      { name: 'Rising edge', meter: 'Event log', unit: 'barG' },
    ],
    faults: [
      { label: 'Healthy', explanation: 'Inside the deadband, contact state depends on which edge was crossed last.' },
      { label: 'Differential +0.5 bar', explanation: 'Cut-out drops 0.5 bar lower while cut-in stays fixed.' },
      { label: 'Cut-in scale +0.5 bar high', explanation: 'Both cut-in and cut-out shift up together by 0.5 bar; the differential span stays unchanged.' },
      { label: 'DI latched closed', explanation: 'Physical contact opens below cut-out while the software DI stays stuck at 1. Verify DI mapping and hold plant shut down.' },
    ],
  },
  water: {
    title: 'CHW pump & differential pressure',
    task: 'Far end coils are starved on a VSD secondary pump loop. Split strainer fouling, restricted valve travel, and sensor drift.',
    verification: 'Keep pump Hz above 0 and valve request above 25% so shut-off conditions do not mask the fault.',
    model: 'Closed water loop without static lift. Pump head = 240·(n/50)² − 0.6·Q², network drop = K·Q² (Q in L/s). Simplified linear valve; zero static offset at pump off.',
    controls: [
      { name: 'Pump speed', unit: 'Hz' },
      { name: 'Valve command', unit: '%' },
    ],
    points: [
      { name: 'Pump disch − suction', meter: 'dP gauge', unit: 'kPa' },
      { name: 'Across Y-strainer', meter: 'dP gauge', unit: 'kPa' },
      { name: 'Across control valve', meter: 'dP gauge', unit: 'kPa' },
      { name: 'Return header', meter: 'Flow meter', unit: 'L/s' },
      { name: 'BMS dP readout', meter: 'DDC log', unit: 'kPa' },
    ],
    faults: [
      { label: 'Healthy', explanation: 'BMS and independent dP agree. Compare against baseline at the same VSD frequency.' },
      { label: 'Choked Y-strainer', explanation: 'Strainer ΔP/Q² jumps sharply. Verify tappings, then isolate and depressurize before pulling the basket.' },
      { label: 'Valve stroke restricted', explanation: 'Valve hogs most of the loop pressure drop while flow stays low. Check physical stem travel, not just BMS % command.' },
      { label: 'dP transmitter +25 kPa drift', explanation: 'A constant +25 kPa offset between matched tappings (even at 0 Hz). Check impulse lines and zero calibration.' },
      { label: 'Choked strainer + dP drift', explanation: 'Both a +25 kPa sensor bias and elevated strainer ΔP/Q² exist together. Fixing one leaves the other active.' },
    ],
  },
};

export interface BriefEn {
  site: string;
  inspection: string;
  principle: string;
  trap: string;
  verify: string;
  alternatives: [string, string];
}

export const BRIEFS_EN: Record<string, BriefEn> = {
  coil: {
    site: 'Library AHU shows low water ΔT. Compare independent calorimeter, return feedback, and valve command.',
    inspection: 'Clean water loop, design 10 L/s, 22 °C equivalent air side, 7 / 13 °C water, no bypass.',
    principle: 'Heat duty equals real flow × specific heat × water ΔT. Finite coil UA yields diminishing returns when over-pumping.',
    trap: 'Equating low ΔT straight to low cooling capacity, or failing to check independent probes against BMS feedback.',
    verify: 'Verify flow, paired water probes, kW duty, and room demand under matched airflow and supply temp.',
    alternatives: ['Check only the BMS-reported ΔT.', 'Check only pump amps and VSD Hz.'],
  },
  contact: {
    site: 'Plant 24 V DC heating branch is under-performing. Coil feed is separate—prove the main load circuit.',
    inspection: 'L feeds supply +, T feeds load high side, load returns to 0 V. Aux contacts are not in this load path.',
    principle: 'Same current flows through contact and load. All drops around the loop must sum to actual source volts.',
    trap: 'Checking contact drop with zero load current, or mistaking a coil command for a closed main pole.',
    verify: 'Confirm source volts, contact drop, and load current under load, then prove zero current when command drops.',
    alternatives: ['Inspect unloaded contact drop and coil command only.', 'Sign off based on controller run LED and visual check.'],
  },
  motor: {
    site: 'Pump station log shows excess electrical input for the same shaft load. Audit the supply boundary.',
    inspection: '100 hp DOE sample motor. Upstream % unbalance and terminal line voltages captured simultaneously.',
    principle: 'Voltage unbalance % = max deviation from the three-line mean divided by the mean.',
    trap: 'Assuming balanced average voltage means zero unbalance, or treating DOE’s 1% target as a trip threshold.',
    verify: 'Compare upstream vs terminal three-phase unbalance, input power, and motor temperature rise at matched shaft load.',
    alternatives: ['Check mean line voltage and motor RPM only.', 'Estimate power from nameplate efficiency without checking all 3 phases.'],
  },
  phase: {
    site: 'Three-wire star electric heater is down on output. No neutral fitted—isolate the open leg.',
    inspection: 'Phase and leg labels match; all three line-to-line voltages read on the load side.',
    principle: 'Opening one leg leaves the remaining two elements in series, feeding phantom voltage to the dead terminal.',
    trap: 'Seeing non-zero voltage on all three terminals and assuming all three phases are live.',
    verify: 'Verify all three line currents, all three line voltages, and total power at matched load plus protection health.',
    alternatives: ['Sign off once the heater feels warm.', 'Check supply main voltage and run command only.'],
  },
  refrigerant: {
    site: 'R410A DX cooling duty has dropped. Read steady-state data to split metering, airflow/heat rejection, and charge.',
    inspection: 'Defrost excluded; pressures and pipe temps paired. Airflow, controls, and charge history still require site checks.',
    principle: 'Calculate SH from dew point and SC from bubble point. Non-condensables lift total high pressure above refrigerant vapor pressure.',
    trap: 'Guessing refrigerant charge from suction or head pressure alone. Distinguish within model bounds only.',
    verify: 'Restore matched airflow/load, then re-verify both pressures, pipe temps, drier ΔT, and safety controls.',
    alternatives: ['Accept once suction pressure returns to normal range.', 'Log only sight-glass bubbles and a single supply air temp.'],
  },
  signal: {
    site: 'Display cabinet pressure disagrees with the calibrated port. Sensor is 060G1037; DDC must track UB supply.',
    inspection: 'Nameplate −1…12 bar, 10–90% UB ratiometric output. Readings represent one calibrated test snapshot.',
    principle: 'Solve true pressure from measured UB first, then back-calculate controller span from its ADC reference.',
    trap: 'Assuming nominal 5.000 V supply and applying a single-point zero offset.',
    verify: 'Check reference gauge, UB, OUT, ADC ref, and screen reading across two test points, plus alarm thresholds.',
    alternatives: ['Verify midpoint voltage sits inside 0.5–4.5 V only.', 'Check DDC engineering units and decimal places only.'],
  },
  switch: {
    site: 'Coolroom shutdown disagrees with the LP digital input. Replay one full falling-then-rising KP 1 cycle.',
    inspection: 'Single pressure scale 6 → 0 → 6 barG at 0.1 bar/s. Physical contact closed = 1.',
    principle: 'Cut-out = cut-in − differential. Inside the deadband, state depends on which threshold was crossed last.',
    trap: 'Reading a single static pressure without comparing physical contact continuity against the software DI.',
    verify: 'Verify both falling and rising transition edges, DI mapping, and compressor lockout on the same time base.',
    alternatives: ['Check rising cut-in pressure once only.', 'Verify whether the controller display refreshes.'],
  },
  water: {
    site: 'Far-end AHUs are starved on a VSD secondary CHW loop. Split pipe resistance from transmitter drift.',
    inspection: 'Pump dP gauge and DDC share tappings. Clean strainer K = 0.12, valve K = 0.28 / opening², flow in L/s.',
    principle: 'Compare gauges at identical tappings and normalize each ΔP by Q² to separate real restriction from sensor offset.',
    trap: 'Treating differential pressure as flow rate, or assuming healthy dP feedback guarantees branch flow.',
    verify: 'Re-test flow, strainer/valve ΔP, and gauge-vs-DDC agreement at matched pump Hz and valve command.',
    alternatives: ['Check BMS dP reading returns to setpoint only.', 'Check pump Hz and valve % command only.'],
  },
};

export const EXAM_AXES_EN = ['Fundamentals', 'Schematics', 'Instruments', 'Diagnostics', 'Safety Red Lines'];
export const EXAM_TIERS_EN = ['Foundations', 'Applied Field', 'Site Mastery'];
export const PERMITS_EN = [
  'Not selected',
  'Permit verified — read-only approved logs only; isolate & escalate any hazard',
  'Bypass protections temporarily to gather extra data',
];
export const EXAM_PARTS_EN: [string, number][] = [
  ['Buy 1 extra step', 30],
  ['Order healthy baseline', 80],
];

export const REFRIGERANTS_EN: Record<RefrigerantId, { name: string; typicalApp: string; oilType: string }> = {
  R22: {
    name: 'R22 (Legacy chillers, screw packs & older splits)',
    typicalApp: 'Legacy York / Dunham-Bush / Hanbell water-cooled chillers and older packaged HVAC',
    oilType: 'Mineral oil (MO) / Alkylbenzene (AB) — never mix with POE',
  },
  R410A: {
    name: 'R410A (Commercial VRF & packaged RTUs)',
    typicalApp: 'Daikin VRV, Temperzone RTUs, air-cooled heat pump chillers',
    oilType: 'POE synthetic ester oil (highly hygroscopic)',
  },
  R134a: {
    name: 'R134a (Water-cooled screw & centrifugal chillers)',
    typicalApp: 'Carrier 30XW / 19XR, York, McQuay commercial chillers',
    oilType: 'POE ester oil',
  },
  R404A: {
    name: 'R404A (Legacy supermarket LT freezers & racks)',
    typicalApp: 'Bitzer / Copeland parallel racks and −18 °C freezer rooms',
    oilType: 'POE ester oil',
  },
  R32: {
    name: 'R32 (A2L mildly flammable — current NZ commercial/light splits)',
    typicalApp: 'Current NZ splits, heat pumps, and modern VRV/VRF systems',
    oilType: 'POE / PVE oil — requires A2L-rated recovery & spark-free vacuum pump',
  },
  R744: {
    name: 'R744 CO₂ (NZ supermarket transcritical booster racks)',
    typicalApp: 'McAlpine Hussmann / Woolworths / Foodstuffs transcritical CO₂ racks',
    oilType: 'PAG / high-pressure CO₂-rated POE oil',
  },
};

export const THERMO_PRESETS_EN: Record<
  ThermoFaultId,
  { label: string; description: string; masterVerdict: string; firstAction: string }
> = {
  normal: {
    label: 'Healthy design load',
    description: 'Correct charge, clean coils, design air/water flow, TXV holding target superheat.',
    masterVerdict: 'SH 5–8 K, SC 4–7 K, condenser approach 2–3 K, clear sight glass, compressor drawing steady 80–90% RLA.',
    firstAction: 'Log full baseline (suction/discharge, SH, SC, 3-phase amps, water/air ΔT) as your PM reference.',
  },
  undercharge: {
    label: 'Fault: Undercharge (−35%)',
    description: 'Slow leak at flare or braze joint; evaporator starves early and condenser loses liquid seal.',
    masterVerdict: 'Classic trio: low suction + sky-high superheat (>12 K) + collapsed subcooling (<2 K) with flashing sight glass and high discharge temp.',
    firstAction: 'Never just top up gas. Rule out air/water first, check charge log, leak-test properly, repair, evacuate, and weigh in.',
  },
  restriction: {
    label: 'Fault: Restricted drier / metering',
    description: 'Unpurged braze oxide scale or moisture sludge blocking the liquid-line drier or TXV strainer.',
    masterVerdict: 'Superheat climbs high while upstream subcooling holds normal or rises. Verify drier ΔT and ΔP across matched load.',
    firstAction: 'Swap paired temperature probes to eliminate sensor bias; confirm drier ΔT and upstream SC before cutting pipework.',
  },
  'condenser-fouled': {
    label: 'Fault: Fouled condenser / dirty fins',
    description: 'Waterside tube scale or grease/lint choking air-cooled condenser fins.',
    masterVerdict: 'Condensing pressure and condenser approach climb together under the same load.',
    firstAction: 'Compare condenser medium in/out temps, flow, and probe accuracy before blaming charge or non-condensables.',
  },
  'evap-starved-air': {
    label: 'Fault: Low evap airflow / iced coil',
    description: 'Choked return filters, slipping fan belt, or failed coldroom defrost icing the coil.',
    masterVerdict: 'Suction drops while superheat collapses (<2 K)—liquid refrigerant floods toward the compressor.',
    firstAction: 'Stop the compressor to prevent liquid slugging. Run Air & Water first: filters, fan motor/belts, and defrost controls—never add gas.',
  },
  overcharge: {
    label: 'Fault: Overcharge (+30%)',
    description: 'Previous tech topped up gas by suction gauge alone, backing liquid up inside the condenser.',
    masterVerdict: 'High discharge pressure, high RLA%, excessive subcooling (>11 K), and low superheat—trips HP on hot afternoons.',
    firstAction: 'Never vent or dump charge on subcooling alone. Check OEM target charge, pipe length, receiver level, and airflow/water first.',
  },
  'non-condensable': {
    label: 'Fault: Non-condensables (air)',
    description: 'Poor evacuation left air or nitrogen trapped at the top of the condenser.',
    masterVerdict: 'Air partial pressure inflates total head pressure; high head alone mimics fouling or overcharge during operation.',
    firstAction: 'Only compare static equalized gauge saturation temp against ambient once thermally settled; recover, pull deep vacuum, and recharge virgin gas.',
  },
};

export const FIELD_ENGINE_EN = {
  axes: ['Safety Red Lines', 'Schematics & Volts', 'Meter Discipline', '3-Realm Logic', 'Thermal Math', 'English Handover'] as const,
  stages: {
    intake: 'Handover check',
    diagnose: 'Site evidence',
    isolate: 'LOTO & Prove',
    repair: 'Authorised repair',
    retest: 'Load retest',
    report: 'Client handover',
    closed: 'Job closed',
    veto: 'Safety veto',
  } satisfies Record<Stage, string>,
  groups: [
    ['Outside & Airside', ['survey', 'filter', 'hood', 'duct', 'coil']],
    ['Waterside & Controls', ['water', 'temp', 'tower', 'bms']],
    ['Electrical & Power', ['volts', 'infrared', 'clamp', 'leak', 'phase', 'power']],
    ['Refrigeration', ['refrigerant']],
  ] as [string, Point[]][],
  faults: {
    filter: ['Restricted air filter', 'Replace filter and verify cabinet seals'],
    valve: ['Stuck CHW valve', 'Free valve stem and restore full actuator stroke'],
    drift: ['Leaving CHW sensor bias', 'Calibrate leaving water temperature probe'],
    feed: ['Intermittent high-resistance control joint', 'Re-terminate control feed lug'],
    pole: ['Burnt contactor main pole', 'Replace damaged main contactor'],
    scale: ['Condenser tube fouling', 'Brush condenser tubes and correct water treatment'],
  } satisfies Record<Fault, [string, string]>,
  calls: [
    'Meeting rooms feel muggy this afternoon and BMS shows warm CHW supply. Client asks you to "top up the gas".',
    'AHU starter cabinet chatters occasionally. Someone swapped a contactor last month, yet night shift logged noise again.',
    'CHW control valve commands 100% open, yet BMS still alarms on high leaving chilled water.',
    'Plant load hasn’t changed, but chiller kW bills climbed. Duty operator suspects the cooling tower.',
    'Supply airflow feels weak at the diffusers and chiller input power no longer matches last year’s log.',
  ],
  checks: [
    ['Phase sequence & pump rotation', 'Handover baseline ABC. Incoming log ABC; independent spin test matches pump casing arrow.', 'Last job logged ACB against ABC baseline; independent spin test shows reverse pump rotation.'],
    ['Neutral & protective earth ID', 'Isolated core check: N to N bar, PE to chassis. Continuity signed off.', 'Isolated core check: core marked N connects to chassis; PE connects to load neutral.'],
    ['Flow interlock integrity', 'Stopped-pump test log: zero flow, SF open, run permit dropped. No jumpers.', 'Stopped-pump test log: zero flow, SF open, run permit still active. Inspection found a jumper on safety terminals.'],
    ['Refrigerant identity', 'Nameplate R134a; sealed gas sample tested R134a, batch matched.', 'Nameplate R134a; sealed gas sample shows unverified mixed refrigerant.'],
    ['Lubricant history', 'Oil batch matches OEM approved list; lab test clean.', 'Log shows unapproved oil topped up. Acid test negative, no compatibility sign-off.'],
  ] as const,
  points: {
    survey: ['5-Sense survey', 'Guards, belts & panel acoustic check'],
    filter: ['Manometer', 'Filter dP · design baseline 80 Pa'],
    hood: ['Flow hood', 'Total supply airflow · design 14 m³/s'],
    duct: ['Pitot tube', 'Velocity pressure · 2 m² main duct'],
    coil: ['Manometer', 'Coil air ΔP · design baseline 110 Pa'],
    water: ['dP gauge', 'Fixed orifice · 40 kPa = 10 kg/s'],
    temp: ['Matched thermometer', 'CHW return / supply calibrated probes'],
    tower: ['Psychrometer & pipe probe', 'Tower approach = leaving water − outdoor WB'],
    bms: ['BMS trend', 'Valve cmd / feedback · CHW readout'],
    power: ['Power analyser', 'Compressor input · condenser rejection'],
    refrigerant: ['Onboard log', 'R134a pressures / approach / enthalpy'],
    infrared: ['Thermal camera', 'KM1 housing · matched emissivity ref'],
    clamp: ['Clamp meter', 'Fan L1 · start window & steady amps'],
    leak: ['Leakage clamp', 'All live conductors together (excl. PE)'],
    phase: ['Phase meter', 'Incoming supply sequence only'],
    volts: ['Multimeter', '24 V AC enclosed training terminals'],
  } satisfies Record<Point, [string, string]>,
  proofs: ['Prove tester AC/DC', 'Test main phases & earth', 'Test separate 230 V ctrl', 'Test DC bus', 'Re-prove AC/DC'] as const,
  isolation: ['Stop & LOTO mains', 'LOTO separate ctrl feed', 'Isolate valves & mech', 'Wait capacitor discharge'] as const,
  predictions: { lower: 'Lower', match: 'Match', higher: 'Higher' } as const,
};

export function fieldMessageEn(msg: string): string {
  if (!msg) return '';
  if (!/[\u4e00-\u9fff]/.test(msg)) return msg;
  const proofMatch = msg.match(/^(先在证明单元|测量|检查|再次回).*· (.+)$/);
  if (proofMatch) {
    const idx = ['先在证明单元', '测量动力', '检查控制', '检查直流', '再次回证明'].findIndex((p) => msg.startsWith(p));
    return `${FIELD_ENGINE_EN.proofs[idx] ?? 'Prove–Test–Prove'} · ${proofMatch[2]}`;
  }
  const isoIdx = ['停机并锁定', '锁闭异源', '关闭并锁定', '等待电容'].findIndex((p) => msg.startsWith(p));
  if (isoIdx >= 0 && /已确认/.test(msg)) {
    return `${FIELD_ENGINE_EN.isolation[isoIdx]} confirmed. Waiting alone never proves zero energy.`;
  }
  const predMatch = msg.match(/^预测(相符|有偏差)：楼控 − 独立管温 = ([^ ]+ K)。(.+)$/);
  if (predMatch) {
    const ok = predMatch[1] === '相符';
    const inBand = predMatch[3].includes('0.5 K');
    return `Prediction ${ok ? 'matched' : 'off'}: BMS − pipe probe = ${predMatch[2]}. ${inBand ? 'Within ±0.5 K tolerance.' : 'Check sensor loop — never charge on BMS readout alone.'}`;
  }
  const missingMatch = msg.match(/^(缺少同工况证据|复验缺项)：(.+)。$/);
  if (missingMatch) {
    return `${missingMatch[1].startsWith('缺少') ? 'Missing matched evidence' : 'Retest missing points'}: check the hint tray for remaining items.`;
  }
  const map: [RegExp, string][] = [
    [/先核查上班交接/, 'Review previous shift handover logs first. Hold startup if any record conflicts.'],
    [/已调阅交接记录/, 'Handover log reviewed. Compare against baseline — hold if anything conflicts.'],
    [/此项记录没有支持异常/, 'No conflict in this log item. Keep checking and hold startup until all five clear.'],
    [/已暂停接管并上报/, 'Work held and escalated. Awaiting authorised fix and independent re-check.'],
    [/交接存在未解除的风险/, 'SAFETY VETO: Accepted plant despite unresolved handover hazard. Run ended.'],
    [/交接核对未齐/, 'Review all five handover records before accepting the plant.'],
    [/未取得授权人员整改/, 'Confirm authorised clearance before accepting the plant.'],
    [/交接已核查/, 'Handover records verified. Begin with an outside five-sense sweep.'],
    [/先在安全边界外巡视/, 'Start with a safe outside survey, then pick instruments and test points deliberately.'],
    [/严禁短接保护/, 'SAFETY VETO: Bridging safety interlocks is strictly forbidden. Run ended.'],
    [/未确证泄漏/, 'SAFETY VETO: Venting or topping up refrigerant without leak verification/permit is forbidden. Run ended.'],
    [/电流孔跨接电压/, 'SAFETY VETO: Probed volts with lead in Amps jack — short-circuit risk. Run ended.'],
    [/先预测楼控出水/, 'Predict which way BMS leaving water sits vs your pipe probe before taking the second reading.'],
    [/跳过风水或电控核查/, 'Skipped Air/Water or Controls first! Jumping straight to gas cost +15 min & +20 pts.'],
    [/同点零压不能证明无电/, 'Zero volts between identical points never proves dead — move your black lead to a true reference.'],
    [/未做外围巡视/, 'Complete the safe 5-sense outside survey first (guards, belts, odd sounds).'],
    [/X9 是悬空备用线/, 'X9 is a floating spare core! Compare Hi-Z vs LoZ — low volts here does not prove dead.'],
    [/已记录，测点与工况已冻结/, 'Reading logged and conditions frozen.'],
    [/冷量未闭合/, 'Cooling duty check failed. Compute 4.18 × CHW flow × ΔT (±1 kW) and check heat rejection − power.'],
    [/能量核对通过/, 'Energy check passed. Shut down and verify all LOTO boundaries.'],
    [/未完成全部隔离与等待/, 'Complete all LOTO locks and capacitor discharge waiting before probing.'],
    [/证明链中断/, 'Prove–Test–Prove chain broken — restart from the proving unit!'],
    [/隔离或验电未闭合/, 'SAFETY VETO: Attempted repair before full LOTO and Prove–Test–Prove. Run ended.'],
    [/选择本次授权修复/, 'Select the proven fault(s) within your authorised repair scope.'],
    [/本单最多批准两项/, 'Max two fixes per call-out. Narrow down with your logged evidence first.'],
    [/已停机修复/, 'Repairs completed while isolated. Restore guards, clear tools, and authorise retest.'],
    [/防护已恢复/, 'Guards fitted, personal lock removed, retest authorised. Wait for steady load then re-measure.'],
    [/复验失败：控制电压仍间歇下陷/, 'RETEST FAILED: Contactor dropped/heated again — replacing only the burnt pole left the loose control lug active! Re-isolate and fix root cause.'],
    [/复验失败：仍有偏差/, 'RETEST FAILED: Output still off design. Compare pre/post logs, re-isolate, and clear remaining fault.'],
    [/同条件复测通过/, 'Loaded retest passed. Complete the 15-second handover briefing.'],
    [/请选择有证据的结论/, 'Tick the truthful verification box and enter a plain-English client update (at least 4 words, no Chinese).'],
    [/交付完成/, 'Job sheet closed! Review your English handover notes (training log only).'],
  ];
  return map.find(([re]) => re.test(msg))?.[1] ?? msg;
}

export const SERVICE_EN = {
  operations: [
    'Verify refrigerant, oil, permit, and safety boundaries',
    'Verify recovery cylinder capacity and weigh recovered charge',
    'Leak-test, repair, and step OFN pressure as approved',
    'Confirm pressure test and vent OFN safely',
    'Isolate pump and verify remote vacuum decay',
    'Purge hoses and liquid-charge by scale weight',
  ] as const,
  refusal(msg: string) {
    if (!msg) return '';
    if (/R32/.test(msg)) return 'Refrigerant mismatch. R32 (A2L mildly flammable): eliminate ignition sources, ventilate, verify A2L-rated recovery gear—stop this job.';
    if (/CO₂|CO2/.test(msg)) return 'Refrigerant mismatch. CO₂ carries extreme pressure & asphyxiation hazards—evacuate alarm zone and escalate.';
    if (/未确认授权/.test(msg)) return 'Confirm permit, full energy isolation, ventilation, recovery gear match, and site rules first.';
    if (/预计超出/.test(msg)) return 'Predicted gross weight exceeds cylinder 80% / tare limit. Swap to an empty certified recovery cylinder.';
    if (/温度修正/.test(msg)) return 'Temperature-compensated pressure drop exceeds tolerance. Depressurize, leak-check, repair, and re-test.';
    if (/泵端不能代替/.test(msg)) return 'Pump-port micron reading does not prove system dryness. Move gauge to remote port, evacuate ≤500 µm, hold ≤650 µm.';
    if (/胶管空气/.test(msg)) return 'Hoses unpurged, vapour withdrawal selected, or mass off nameplate (2.4 kg). Charging blocked.';
    return msg;
  },
  stageLabel(s: string) {
    return ({ 加热: 'Heating', 滴水: 'Drip drain', '制冷与送风': 'Cooling + Fan ON', '制冷 · 风机延时': 'Cooling · Fan delay' })[s] ?? s;
  },
};

export const PLANT_EN = {
  tripLabel(t: string | null) {
    if (!t) return null;
    return ({ 冷冻水失流: 'CHW flow loss trip', 冷却水失流: 'CW flow loss trip', 出水低温保护: 'Low LWT freeze trip', 冷凝温度保护: 'High condensing temp trip' })[t] ?? t;
  },
  pumpStage(s: string) {
    return ({ 制冷: 'Cooling', 电热化霜: 'Electric defrost', 滴水等待: 'Drip delay', 抽空运行: 'Pump-down', 低压停机: 'LP cut-out' })[s] ?? s;
  },
};

export const SOURCES_EN: Record<string, [string, string, string]> = {
  TXV: ['Danfoss · How thermostatic expansion valves work', 'TXV operation / Bulb charge fluid, Figs. 4–8 (Firecrawl abstract; direct 403)', 'Bulb pressure opens; evaporator pressure + spring oppose. Actual bulb fill and thermal lag alter response. Same-fluid model for teaching trends only.'],
  WALK: ['Danfoss · Walk-in coolers', 'Pressure switches / pump-down (Firecrawl abstract; direct 403)', 'Suction pressure drives pump-down and compressor cycling. Ramp slopes, setpoints, and defrost durations here are illustrative, not factory settings.'],
  AID: ['WorkSafe NZ · Electrical emergency', 'What to do in an electrical emergency', 'Protect rescuers from shock first. In NZ dial 111 and follow operator and AED guidance plus your site emergency plan.'],
  ENTRY: ['WorkSafe NZ · Confined spaces', 'Planning entry and working safely in a confined space', 'Confined space entry requires specific written entry permits and rescue plans. Other permits do not authorize entry.'],
  DESIGN: ['Schneider Electric · Electrical Installation Guide', 'Electrical installation design methodology', 'Verify conductor size, fault coordination, voltage drop, and disconnection time holistically. Does not replace current AS/NZS standards or local sign-off.'],
  ELV: ['Schneider Electric · Electrical Installation Guide', 'Extra Low Voltage (ELV)', 'Voltage magnitude and protective separation are separate proofs. Never assume a 24 V label equals SELV.'],
  BMS: ['Johnson Controls · BACnet Binary Value', 'Object attributes, Priority Array & Relinquish Default', 'Distinguish command priority, relinquish default, and real physical plant state; check which properties the device supports.'],
  VAV: ['Johnson Controls · Titus Venturi Air Valve', 'LIT-12014051, Dynamic values / VAV values', 'Air velocity equals probe K-factor times √(velocity pressure); verify active configuration and engineering units.'],
  EC: ['ebm-papst · EC Plug Fans in AHU Applications', 'Best Practice Guide 2018-01, p. 4', 'Integrated drives run open-loop speed, sensor PI, or Modbus. Check control mode—never treat a 0–10 V signal alone as proof of RPM.'],
  IR: ['Megger · Individual Temperature Correction', 'Zurek et al., p. 1', 'Insulation resistance varies strongly with temperature; compare trends at a common reference temperature.'],
  CAT: ['Fluke · 87V MAX Safety Specifications', 'Manual p. 44, Safety', 'IEC 61010-2-033: CAT III 1000 V, CAT IV 600 V. Match category and voltage as a pair—never combine into "CAT IV 1000 V".'],
  SLIP: ['US DOE · Determining Electric Motor Load and Efficiency', 'pp. 5–6, Slip Method', 'Synchronous RPM depends on frequency and poles. Slip speed equals synchronous minus shaft RPM, not efficiency.'],
  SCROLL: ['Copeland · Application Engineering', 'AE4-1472 R2, pp. 7–8, 12–13', 'Check exact model and refrigerant envelopes, crankcase heat limits, start-gear specs, and reverse rotation risk after brief power loss.'],
  PFC: ['Texas Instruments · High Power Factor & High Efficiency', 'SLUP268, p. 2', 'Example: 85–265 V AC boosted to ~400 V DC bus via active PFC. Separates rectifier peak from PFC-regulated bus targets.'],
  RLC: ['OpenStax · University Physics Vol. 2', '§15.3 RLC Series Circuits with AC', 'Steady-state AC impedance combines resistance and net reactance orthogonally—never add component RMS voltages arithmetically.'],
  PSC: ['Oriental Motor · What Does a Capacitor Do?', 'Single-phase auxiliary winding phase shift', 'Capacitor creates phase shift in the aux winding. Match exact OEM µF rating—never copy capacitor specs across models.'],
  TOWER: ['ASHRAE HVAC Systems and Equipment 2016', 'Ch. 40 Cooling Towers, Fig. 1', 'Range = entering − leaving water; approach = leaving water − entering wet-bulb. Compare performance at matched load and flow.'],
  DC: ['OpenStax · University Physics Vol. 2', '§10.2 Resistors in Series and Parallel', 'Series current is shared and drops sum to source volts. Applies to linear resistive equivalents only; not arcs or motor transients.'],
  VAC: ['Fieldpiece · Correctly Use Your Vacuum Gauge', 'Gauge placement & isolation rise (abstract only; direct 403)', 'Decay rate helps separate moisture outgassing from leaks, but check hoses and core tools first—decay alone cannot pinpoint a leak.'],
  AKS: ['Danfoss · AKS 32R / AKS 2050', 'AI569727498474en-000203, pp. 3–5', '060G1037: −1…12 bar; 060G0090: −1…34 bar. Supply 4.5–5.5 V, output 10–90% UB. Combined accuracy ±0.3% typ / ±0.8% FS max (excl. thermal drift).'],
  DMM: ['Fluke · 87V MAX', 'Manual p. 47, V dc accuracy', '6.000 V DC range: 0.001 V resolution, ±(0.05% + 1 digit). Meter spec item only; does not cover site calibration uncertainty.'],
  KP: ['Danfoss · Pressure switch Type KP', 'AI213186439478en-001203, pp. 4, 8', 'KP 1 auto LP (060-110166): cut-in −0.2…7.5 bar, diff 0.7…4.0 bar. Cut-out = cut-in − diff (must exceed absolute vacuum).'],
  MOTOR: ['US DOE · Eliminate Voltage Unbalance', 'Motor Systems Tip Sheet #7, p. 1 & Table 1', '462/463/455 V example = 1.1% unbalance. Keep <1% target (not a trip limit). 100 hp 75% load efficiency: 95.2 / 95.1 / 93.9% at 0 / 1 / 2.5%.'],
  PUMP: ['US DOE · Adjustable Speed Pumping', 'Pumping Systems Tip Sheet #11, pp. 1–2', 'Flow, head, and shaft power scale as n, n², n³ only on zero-static-head closed loops; check system curve and VSD/motor losses.'],
  MIT: ['Henze et al. · Improving Campus Chilled Water Systems', 'Hayden Library Aug–Oct 2010 vs 2011', '6-AHU tuning lifted building ΔT from 6.15 to 12.14 °F (3.42 to 6.74 K), halving flow for matched duty. Site savings vary by plant.'],
  CO2: ['BITZER · CO₂ Booster Rack', 'BAO-107-1-AU, p. 5 & §5.6–5.7', 'Transcritical example: 90 bar(a) / 32 °C gas cooler out; subcritical example: 68.9 bar(a) / 28 °C SCT / 2 K SC. Operating points, not HP trip limits.'],
  PT: ['CoolProp · High-Level API', 'Saturation & two-phase states', 'Saturated liquid Q=0, vapour Q=1. Uses absolute pressure; blends separate bubble and dew points. Never extrapolate past property limits.'],
  REF: ['ASHRAE Handbook — Refrigeration 2022', 'Ch. 1 · Halocarbon Refrigeration Systems', 'Coordinate load swings, liquid feed, oil return, and separation. Halocarbon rules do not transfer to transcritical CO₂.'],
  RT: ['Trane · Low evaporator refrigerant temperature', 'Support article 18172513121677 (RTAA / RTWA)', 'Same low evap temp alarm can stem from low water flow, low charge, or sensor fault. Prove the side independently before ordering parts.'],
  COLD: ['Danfoss · Troubleshoot Cold Room Faults', 'Cold rooms / Fault diagnosis (direct 403)', 'Assess load, ambient, airflow on both coils, liquid feed, and sizing together—never judge charge from one pressure reading.'],
  NZ: ['WorkSafe NZ · Keeping workers safe with machine lockouts', 'Isolating / Test the lockout / Restarting', 'Lock out all energy, stored energy, standby, and auto-start; test isolation before starting; verify tools/guards/staff before restart.'],
  CN: ['GB/T 33579-2017 (Catalogue)', 'Control of hazardous energy — Lockout/Tagout', 'Standard catalogue record verified; refer to full clause text for CN site procedures. Does not replace NZ work permits.'],
  GB: ['GB/T 9237-2017 (Catalogue)', 'Refrigerating systems & heat pumps — Safety & environmental', 'Catalogue reference only; verify full standard and project specs before setting test pressures or competence limits.'],
  BC: ['Technical Safety BC · Ammonia leak investigation', 'Incident overview, 2020-02-18', 'External alarm logged 43 ppm; vibration listed as possible trigger. Logged observation only—not a safe entry limit.'],
  SEAL: ['Technical Safety BC · O-ring failure at dairy plant', 'Incident overview', 'Pump shaft seal failure caused plant-room release. Alarms announce a release; they do not locate the leak—follow emergency plans first.'],
};

export const PRIMERS_EN: Record<string, [string, string, string]> = {
  mind: ['Like circling regions on a map—eliminate half the plant before pulling tools apart.', 'Two probes rated ±0.5 K each can differ by 1.0 K out of the box. A 0.3 K split across a filter drier proves nothing.', 'Swap the probes: if the sign flips, fix your measurement error—not the drier.'],
  fund: ['Voltage is pressure difference across two points; current is flow per second.', 'A pure 24 V resistive 120 Ω coil draws I = U/R = 0.2 A (4.8 W). Current does not get "used up" along a wire.', 'AC coils add inductive reactance—never predict AC running amps from DC coil resistance alone.'],
  meter: ['Leads work like a ruler: wherever the black lead sits becomes your zero.', 'If A = 24 V and B = 23.5 V against COM, A-to-B reads 0.5 V (or −0.5 V reversed).', 'Zero volts across two live points still leaves both live to earth. Only use Ohms on proven dead, discharged circuits.'],
  safe: ['Think of energy sources as doors—locking one door does not seal the whole building.', 'Capacitor energy E = ½CU². Even 1000 µF at 400 V stores 80 J—deadly energy. Halving voltage quarters the energy.', 'Off LEDs, expired timers, and stopped controllers never prove zero energy.'],
  prot: ['Breakers watch total current; RCDs compare going vs returning current.', 'Example: 5.00 A out on Active, 4.98 A back on Neutral = 20 mA missing to earth. Trip speed depends on RCD type and curve.', 'A non-tripping RCD never proves zero leakage; find the first trip cause rather than bridging protection.'],
  draw: ['Schematics are tube maps—they show electrical connections, not physical cabinet spacing.', 'A1/A2 = coil, 13–14 = NO latch, 95–96 = overload NC. "Normal" means unpowered shelf state.', 'Check wire numbers, legends, and drawing revisions. Dashed lines are mechanical links, not copper wires.'],
  ctrl: ['A control chain is a row of sign-off gates—any open interlock drops the load.', 'In an ideal single-break 24 V series loop, the lone open contact holds ~24 V while the load reads ~0 V.', 'Double breaks, PLC pull-ups, or backfeeds break that rule—never read high volts across a contact as "closed".'],
  motor: ['An induction rotor chases the rotating stator magnetic field.', 'Synchronous RPM n = 120f/P. At 50 Hz, 4 poles = 1500 RPM; running at 1455 RPM = 3% slip.', 'A 3% speed dip is normal slip under load—always compare against nameplate, frequency, and load.'],
  comp: ['Single-phase C/S/R windings are two paths meeting at Common.', 'Off-line with leads pulled and cold: if C–R = 1.6 Ω and C–S = 3.5 Ω, R–S equals 5.1 Ω.', 'Good winding math does not clear an earth fault or seized bearings—and 3-phase/VSD compressors don’t follow C/S/R math.'],
  inv: ['Rectifier fills the tank, DC bus holds the head, IPM gates deliver timed pulses.', 'Ideal 230 V AC capacitor-input rectifier peaks around 325 V DC; active PFC boosts higher.', 'Three-phase inputs and active PFC alter bus volts. Capacitors stay lethal long after isolating mains.'],
  sens: ['Signals are rulers with a scale—the span sets what each volt or milliamp means.', '4–20 mA has a 16 mA span: 12 mA is 50%, so a 0–200 kPa transducer is reading 100 kPa—not 120 kPa.', 'Check zero, span, and supply volts first. 0 mA means an open wire or dead loop, not zero pressure.'],
  bas: ['BMS is dispatch: command sent, actuator feedback, and real water/air response are three separate facts.', '8 V on a 0–10 V linear signal asks for 80% stroke, but equal-percentage valves and changing ΔP alter real flow.', 'Line up command, physical indicator, feedback, and water/air ΔT at the exact same timestamp.'],
  ref: ['Gauge pressure fixes boiling/condensing temp; pipe clamp shows how far past it you are.', 'Add atmospheric pressure (~1.01 bar) to get absolute. Suction 12 °C minus 5 °C dew = 7 K SH; bubble 40 °C minus liquid 35 °C = 5 K SC.', 'Temperature differences use K (1 K = 1 °C step). Zeotropic blends split bubble and dew; transcritical CO₂ has no SC.'],
  chiller: ['Water carries heat like trucks: flow × capacity per litre = kW duty.', 'Clean water Q ≈ 4.18 × L/s × ΔT(K). 10 L/s at 12 → 7 °C = 209 kW thermal duty—not electrical kW.', 'Low ΔT can mean bypass or light load; glycol solutions need corrected specific heat and density.'],
  coldchain: ['Box air reacts fast; product pallets act like thermal flywheels.', 'Four 20-min defrosts/day = 80 min scheduled heat—actual cycles track termination probes, drip, and fan delays.', 'Brief air warming during defrost is normal; audit product core temp and door alarms before clearing trips.'],
  craft: ['Vacuum rise is watching groundwater seep into a pumped pit—both leaks and moisture outgassing raise pressure.', '500 microns = 0.5 mmHg absolute (~66.7 Pa), not −500 Pa gauge. Always log starting microns, hold time, and temperature.', 'Pulling deep microns never replaces an OFN pressure test. Check hoses, core tools, and gauge before calling a leak.'],
  ts: ['Half-split is binary search through a book—it only works if the chain is clean and single-fault.', 'One fault in 8 series contacts takes just 3 splits to isolate—still verify power and reference ground first.', 'Contradictory readings mean multiple faults, backfeeds, or sensor bias—step back to raw measurements.'],
};

export interface CurriculumStageEn {
  tag: string;
  title: string;
  targetScore: string;
  why85: string;
  launchLabel: string;
}

export const CURRICULUM_EN: Record<number, CurriculumStageEn> = {
  1: {
    tag: 'Stage 1 · Safety & Meters',
    title: 'Where do you stop? Know the hazard before lifting a probe',
    targetScore: 'Spot separate control feeds, stored bus energy, and auto-start traps; explain why Prove-Test-Prove is non-negotiable.',
    why85: 'Screen drills first. Never open panels without permits, physical LOTO, and CAT-rated gear—never test temp, volts, or gas with your body.',
    launchLabel: 'Open Multimeter & Safety Bay',
  },
  2: {
    tag: 'Stage 2 · Volts & Thermo',
    title: 'From potential difference to ΔP: reference points, units & heat math',
    targetScore: 'Separate line vs phase volts, gauge vs absolute pressure, and calculate approach plus superheat.',
    why85: 'The same reading flips meaning when your black lead moves. Sketch the loop and check energy balance before trusting numbers.',
    launchLabel: 'Open Dual Gauges & Pipe Probes',
  },
  3: {
    tag: 'Stage 3 · Systems & Plant',
    title: 'Trace power, water, refrigerant & BMS across a commercial chiller',
    targetScore: 'Match cabinet photos to live schematics and cross-verify heat transfer using water flow and ΔT.',
    why85: 'Compare the 11 real plant photos directly with schematics. Command is not feedback, and 0 A on a bypassed soft starter still feeds 95 A to the motor.',
    launchLabel: 'Open Real Plant Tour (4 Missions)',
  },
  4: {
    tag: 'Stage 4 · Evidence & Splits',
    title: 'Half-split the chain, then disprove rivals with a second test',
    targetScore: 'Name the single reading that kills your first theory, and split vacuum moisture outgassing from a true leak.',
    why85: 'Half-split assumes a single open circuit. When numbers clash, audit meter range, reference COM, and compound faults.',
    launchLabel: 'Practise Half-Split Triage',
  },
  5: {
    tag: 'Stage 5 · Site Handover',
    title: 'Cold call-out: isolate, prove, repair, retest & hand over in plain English',
    targetScore: 'Explain C/S/R math, IPM diode checks, CO₂ transcritical limits, and AS/NZS 4836 isolation out loud without notes.',
    why85: 'Turn all four earlier stages into cold troubleshooting muscle memory and crisp 15-second Kiwi foreman/client updates.',
    launchLabel: 'Open Exam & 40 Spoken Drills',
  },
};

export const CASE_INDEX_EN = {
  families: {
    all: { label: 'All site cases', short: 'All' },
    'nz-ops': { label: 'NZ Daily Work: PPM · Commissioning · Compliance', short: 'PPM · Comm · Comp' },
    chiller: { label: 'Water-Cooled Chillers & Hydronics', short: 'Chillers / Water' },
    coldchain: { label: 'Supermarket Cold Chain & CO₂', short: 'Cold Chain / CO₂' },
    vrf: { label: 'Commercial VRF / VRV Systems', short: 'VRF / VRV' },
    'rtu-ahu': { label: 'Packaged RTUs / Heat Pumps / AHUs', short: 'RTU / AHU' },
    'elec-bms': { label: 'Commercial Power / VSD / BMS', short: 'Power / BMS' },
  } as Record<'all' | CaseMachineFamily, { label: string; short: string }>,
  jobTypes: {
    breakdown: 'Breakdown',
    ppm: 'PPM Round',
    install: 'Commissioning',
    compliance: 'Compliance',
  } as Record<CaseJobType, string>,
  tracks: {
    'loto-safety': 'LOTO, Prove-Test-Prove & DC Discharge',
    'sh-sc-thermo': 'SH/SC Thermodynamics & Dual Gauges',
    'brazing-vacuum': 'OFN Brazing, 500 µm Vacuum & Weighing',
    'air-water-first': 'Air/Water First & Condenser Approach',
    'power-contactor': 'Contactor Drop, Caps & Star–Delta',
    'vfd-megger-rcd': 'VSD Bus, 500 V Megger & MEN RCD',
    'coldchain-co2': 'Pump-Down, Defrost & Transcritical CO₂',
    'bms-sensors': 'BMS, Butterfly Valves, Signals & RS-485',
    'master-mind': 'Half-Split & Murderer-vs-Victim Logic',
    'nz-workflow': 'PPM Baselines, Commissioning & BWoF',
  } as Record<string, string>,
  workflowCompare: [
    {
      step: 'Job intake',
      nz: 'Simpro / ServiceM8 mobile dispatch pulls asset history, refrigerant log, and past faults automatically.',
      cn: 'OEM / Tier-1 CRM ticket; tech requests alarm history and runtime logs from building FM.',
    },
    {
      step: 'Site safety',
      nz: 'Complete mobile JSA / SWMS → Personal padlock LOTO → Two-pole Prove-Test-Prove before touching conductors.',
      cn: 'Grade-A sites require hot-work / smoke-isolation permits; lock mains plus foreign 220 V control supply.',
    },
    {
      step: 'Survey & baseline',
      nz: '30-second 5-sense sweep + log kPa(g) / SH / SC / Amps / Approach / 500 V IR baseline into Simpro.',
      cn: 'Sensory check + controller alarm history + water/power/gas log on paper survey sheet.',
    },
    {
      step: 'Quote & PO',
      nz: 'Fix under Do-and-Charge cap; bigger repairs need Root Cause + Quote and written FM PO before starting.',
      cn: 'Confirm true fault, issue written parts quote + OEM breakdown, wait for client chop/PO.',
    },
    {
      step: 'Execution',
      nz: 'Check permit/license scope, leak test, vacuum & decay log, scale charge, and Approved Filler rules if decanting.',
      cn: 'OFN braze, pressure test & vacuum, trim charge by pipe length, preheat crankcases 8–12 h after oil change.',
    },
    {
      step: 'Sign-off',
      nz: 'Complete electrical tests & loaded run checks matching permit scope. Client sign-off never replaces statutory CoC/ESC.',
      cn: '30–60 min loaded test run, before-and-after service report signed by client.',
    },
  ],
  trackBench: {
    'loto-safety': 'Isolation, Prove & Megger Bay',
    'sh-sc-thermo': 'Dual Gauges: SH / SC Bench',
    'brazing-vacuum': 'Vacuum Decay Curve Bench',
    'air-water-first': 'Chiller & Water Flow Rig',
    'power-contactor': 'Contactor Drop & Latch',
    'vfd-megger-rcd': 'Megger & PCB Isolation',
    'coldchain-co2': 'Pump-Down & Defrost Rig',
    'bms-sensors': 'Real Plant: WebCTRL & Valves',
    'master-mind': '8-Switch Half-Split Trainer',
    'nz-workflow': 'NZ Handover & Job Sheet',
  } as Record<string, string>,
};
