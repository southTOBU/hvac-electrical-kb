---
title: Solenoid Valves & Coils (Direct vs Pilot-Operated & AC Air-Gap Burnout)
summary: Match flow arrows, respect minimum ΔP on pilot pistons, and NEVER energize an AC solenoid coil pulled off its steel valve stem—air gap kills inductive reactance and cooks coils in minutes!
---
## In plain English

A **solenoid valve (`SV / YV`)** is a pipework electrically controlled tap: energizing an external coil lifts an internal plunger to open refrigerant or water flow. Two habits kill valves fast: brazing arrows backwards, and **leaving an AC coil powered while pulled off its steel stem**!

## How it works

### Normally Closed vs Flow Arrow (`→`)[^1]

Ninety percent of HVAC solenoids are **Normally Closed (NC)** (springs + inlet pressure seal shut until energized). **ALWAYS point the cast body arrow (`→`) in flow direction**—installing backwards lets high-pressure inlet push under the piston lifting it open off-cycle, wrecking pump-down!

### Direct-Acting vs Pilot-Operated (Servo Diaphragm)

1. **Direct-Acting:** Coil lifts needle straight off seat—works cleanly even at **`0 MPa ΔP`** (small capillary/oil lines).
2. **Pilot-Operated:** Coil opens a pinhole pilot bleed above the main diaphragm/piston, letting high inlet pressure shove the big piston open! Requires **`≥ 0.005–0.05 MPa` minimum `ΔP`** to lift (won’t open on empty vacuum lines!) and never above rated **MOPD**[^1].

### Why AC Coils Smoke Within Minutes Off the Valve Stem!

- **DC Coils (`12/24 V`):** Current limited purely by copper ohms (`XL = 0`)—cool either on or off stem.
- **AC Coils (`24/110/230 V`):** Low copper resistance relies heavily on steel-core **inductive reactance (`XL = 2πfL`)** to choke current! Pulling a live AC coil into open air destroys magnetic flux, collapsing `XL` and surging amps **4–8×** until smoke pours out within minutes[^2]!

> [!WARNING]
> **NEVER energize an AC coil pulled off its brass/steel stem!** Unplug the DIN connector BEFORE dropping a permanent magnet opener onto valves for recovery/evac! And ALWAYS remove plastic coils + wrap wet rags before silver brazing!

## Key figures

| Check | Spec Range | Diagnostic Value | Source |
| --- | --- | --- | --- |
| Coil Supply Volts | `24/110/230 V AC`; `12/24 V DC` | NEVER mix AC & DC coils! | Danfoss EVR[^1] |
| Cold Coil Ohms | `230 V AC`: ~hundreds Ω to `2 kΩ`; `24 V`: `~15–80 Ω` | `OL` = open; near `0 Ω` = shorted | Same[^1] |
| Min Open `ΔP` | `~0.005–0.05 MPa` pilot (`0 MPa` direct) | Closed on zero-pressure empty lines | Same[^1] |

## Testing on site

1. **Keep coil seated on stem:** Test click & magnet detector spin / screwdriver pull at top nut live.
2. **Probe plug voltage + off-line ohms** under [[safe.loto]].
3. **Inlet-to-Outlet Pipe Clamps:** Open LLSV runs identical temperature across both sides (`ΔT < 1 K`); warm inlet + cold frosted outlet while powered = partially clogged strainer/pilot! Cold frosted outlet when de-energized = braze grit stuck on seat passing liquid!

## Common faults

| Clue | Cause | Action |
| --- | --- | --- |
| Coil hot & energized yet zero flow | Exceeded MOPD, bent stem, or clogged pilot hole | Test temporary service magnet; recover & strip/replace if jammed |
| New AC coil smokes in 10 min | Energized off stem, wrong AC/DC coil, jammed plunger | Match volts/frequency & inspect straight stem |
| Pump-down keeps restarting | Backwards arrow or oxide grit wedged on PTFE seat | Verify arrow; replace seat/body under OFN purge |

## Memory hooks

- *Direct opens at zero ΔP; pilot needs pressure differential; pulling a live AC coil off its steel stem cooks it inside minutes!*

[^1]: Danfoss EVR / EVRA Refrigeration Solenoid Valve Application Manuals.
[^2]: Qin Zenghuang, *Electrical Engineering (Vol. 1)* (7th ed.), AC Solenoid Air-Gap Inductance & Inrush.
