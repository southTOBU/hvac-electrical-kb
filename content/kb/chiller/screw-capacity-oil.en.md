---
title: Twin-Screw Capacity Slide Valves & Differential Oil Circuits
summary: Trace 25%–100% hydraulic slide-valve load/unload solenoids, separate differential-pressure lubrication from oil-pump designs, change oil filters > 0.20 MPa ΔP, and enforce 12 h preheat!
---
## In plain English

Commercial twin-screw chillers start lightly and survive decades on two hydraulic oil systems: **25–100% Slide Valves** steered by load/unload solenoids, and **Differential or Pumped Oil Lubrication** sealing rotor clearances—keep oil filters **`< 0.20 MPa` (`2 bar`) ΔP**, keep winter head up on differential machines, and enforce **8–12 h oil preheat**[^1][^2]!

> [!WARNING]
> **NEVER cold-start a screw chiller without 8–12 h sump heating!** Off-cycle refrigerant dilutes cold sump oil; starting drops suction pressure, boiling refrigerant into white champagne foam and stripping oil pressure to zero within seconds—seizing twin rotors dead! Hold oil **`≥ 10–15 K` warmer than ambient / SST** before enabling!

## How it works

### Hydraulic Slide Valve (`25–100%`) & Solenoid Truth Table[^1][^2]

At rest (`25%` unloaded), bypass ports vent suction gas so [[motor.starting|Star–Delta or soft starters]] accelerate smoothly unloaded; load solenoids pulse separator HP oil against the piston sliding forward `50% → 75% → 100%`!

| Capacity Demand | Load Solenoid (`SV_L`) | Unload Solenoid (`SV_U`) | Hydraulic Slide Action |
| --- | --- | --- | --- |
| **Pre-Start / Fast Unload** | `OFF` | **`ON`** (or spring-return all off) | Vents piston to suction → locks at **`25%`** light start |
| **Step Up (`25% → 75%`)** | **`Pulse ON (1–3 s)`** | `OFF` | Drives HP separator oil into cylinder → loads up |
| **Hold Steady Capacity** | `OFF` | `OFF` | Hydraulic trap locks slide steady at current `%` |
| **Step Down / Pre-Stop** | `OFF` | **`Pulse ON (1–3 s)`** | Bleeds oil pressure → slides smoothly toward `25%` |

*(4-step semi-hermetics like Bitzer/Hanbell energize stepped NC solenoids: all off `25%`, `SV1 = 50%`, `SV1+2 = 75%`, all on `100%`—verify terminal diagram!)*

### Differential-Pressure vs Pumped Oil Lubrication[^2]

1. **Differential-Pressure (`Bitzer CSH / Carrier 30XW` — NO oil pump!):** Relies on `(P_disch − P_suct) ≥ 0.35–0.50 MPa` pushing separator oil into bearings! **Winter trap:** Cold tower water (`< 18 °C`) drops head pressure until net oil `ΔP` trips! Maintain minimum tower CWS `≥ 18–20 °C`!
2. **External / Internal Oil Pump (`York YS / McQuay PFS`):** Independent gear pump builds **`+0.15–0.30 MPa` above discharge** pre-lube prior to compressor start—watch pump spin direction & inlet mesh!

## Key figures

| Spec | Healthy Benchmark | Fault / Trip Ceiling | Source |
| --- | --- | --- | --- |
| Unloaded Start Position | **`≤ 25%`** | Stuck `100%` trips startup overcurrent | Bitzer/Hanbell[^1] |
| Net Oil Differential | Diff `≥ 0.35–0.50 MPa`; Pump `+0.15–0.25 MPa` | Drops below spec **`5–15 s`** = lockout | GB/T 18430.1[^3] |
| **Oil Filter `ΔP`** | Clean **`< 0.05 MPa` (`0.5 bar`)** | **`≥ 0.15–0.25 MPa` (`1.5–2.5 bar`)** change cartridge! | Chiller Manuals[^2] |
| **Sump Preheat Time** | **`8–12 h`** (`Oil ≥ Ambient + 10–15 K`) | `Oil Temp Low` blocks start | GB 50274[^4] |
| Oil Operating Temp | `55–75 °C` typical | `> 85–95 °C` check oil cooler / injection | OEM Manuals[^2] |

## Testing on site

1. **Slide Valve Check:** Match HMI `Load/Unload` pulse outputs, coil drive, and step-up motor amps cleanly (isolate & verify off-line coil ohms under [[safe.loto]]!).
2. **Gauge Oil Filter `ΔP`:** Read pre- vs post-filter gauge differential—`> 0.20 MPa` demands recovery of filter cavity and fresh cartridge!
3. **Separator Sight Glass:** Healthy clear level sits `1/2–2/3`; foaming milky cloud = cold preheat failure or suction floodback!

## Common faults

- **Trips thermal overload at 2× amps right on startup:** Slide jammed at `75–100%` (burnt unload coil, metal grit jamming spool, broken return spring)!
- **Trips `Low Oil ΔP` 30 s into startup:** (1) Winter CW `< 16 °C` starved differential; (2) cold un-preheated foaming oil after power outage; (3) `2.5 bar` plugged oil filter!
- **Loads to 100% yet won’t unload → trips Freeze:** Dead unload solenoid or blown piston O-rings!

> [!INTERVIEW]
> **Say it on site (20 s):**
> "Screw chillers move hydraulic slide valves between 25% and 100% using load/unload solenoids so motors start unloaded at 25%—holding steady hydraulically when both solenoids sit off. For lube diagnostics I check differential vs pumped oil architecture, keep winter condenser water warm enough for ΔP lube, swap oil cartridges above 1.5–2.0 bar ΔP, and enforce 12-hour sump preheat so cold refrigerant doesn’t foam oil off the bearings."

## Memory hooks

- *Start unloaded at 25%; differential lube needs warm winter CW head; change oil filters past 2 bar ΔP; 12-hour preheat prevents foaming!*

> [!NZ]
> After any main breaker isolation (including LOTO) on NZ dairy, cold-store, or hospital screw chillers, service reports explicitly sign off **`Crankcase / Oil Sump Heater 12-Hour Energization Verified`** ahead of restart[^2][^4]!

[^1]: Bitzer / Hanbell Semi-Hermetic Screw Capacity Slide Valve & Solenoid Logic Manuals.
[^2]: Carrier 30XW / McQuay PFS Screw Chiller Oil Circuit & Filter `ΔP` Service Guides.
[^3]: GB/T 18430.1 Chiller Oil Protection & Safety Interlocks.
[^4]: GB 50274 & AS/NZS 5149 Chiller Startup Preheating Compliance.
