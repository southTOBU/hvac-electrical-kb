---
title: Commercial Compressors — Scroll, Semi-Hermetic Piston, Twin-Screw & Maglev
summary: Know each compressor’s mechanical weak spot—backwards scrolls screech dry, pistons shatter reed valves on liquid slugging, twin-screws rely on oil slide valves, and oil-free maglevs MUST NOT suffer hot mains drops!
---
## In plain English

Four major compressor families dominate commercial HVAC/R, each with its own fatal trap: **Scrolls hate running backwards, Reciprocating pistons hate liquid slugging, Twin-screws live on oil slide valves & oil differential, and Oil-Free Maglev centrifugals hate losing power at high load**[^1][^2]!

> [!DANGER]
> 1. **NEVER tape or repeatedly press Oil-Pressure Reset on pistons/screws**—2 minutes without lube seizes bearings!
> 2. **NEVER smash E-stop or throw the main MCCB on a loaded Oil-Free Maglev** (except life emergencies)—overloading ride-through capacitors drops a `40,000 RPM` rotor straight onto ceramic touchdown bearings!

## How it works

1. **Scroll (VRF / RTUs):** Involute mating scrolls flex slightly axially/radially to survive trace droplets—yet compress **one direction ONLY**! Swapping two phases runs backwards with screaming rattle, zero pressure split, and seized thrust surfaces within minutes ([[motor.reversing]])[^1].
2. **Semi-Hermetic Piston (Bitzer / Rack Workhorse):** Crankshaft + steel **reed valves** + gear oil pump (`1.5–3.5 bar` net lube ΔP). Zero clearance for incompressible liquid—floodback snaps steel reeds and bends rods immediately!
3. **Twin-Screw (Large Water Chillers):** 5-lobe male + 6-lobe female rotors with NO reed valves—heavy oil floods seal gaps, cool gas, and push the hydraulic **Slide Valve** (`25–100%` load, [[chiller.screw-capacity-oil]])[^1].
4. **Oil-Free Maglev Centrifugal (Danfoss Turbocor):** Direct-drive permanent magnet (`18,000–48,000 RPM`) hovering on 5-axis active magnetic bearings with **ZERO oil**! Ride-through regen slows the rotor onto ceramic touchdown bearings during brief outages[^2].

## Key figures

| Compressor | Capacity Control | Slugging Tolerance | Lube Rule | #1 Mechanical Killer | Source |
| --- | --- | --- | --- | --- | --- |
| **Scroll** | Cycling / VSD / Digital | Fair (compliant scroll) | Splash / centrifugal pick-up | **Reverse phase**, dead check valve, oil trap loss | OEM Manuals[^1] |
| **Semi-Hermetic Piston** | Head unloader / VSD | **Very Poor (NEVER slug!)** | **`1.5–3.5 bar` net oil ΔP** (`90–120 s` cutout) | **Shattered reed valves**, dry crank seizure | Bitzer Guide[^1] |
| **Twin-Screw** | **Oil slide valve (`25–100%`)** / VSD | Moderate (oil wash risk) | Differential / oil pump + separator | Blocked oil filter, jammed slide solenoid | Chiller Manuals[^1] |
| **Oil-Free Maglev** | VSD + Inlet Guide Vanes (IGV) | Sensitive to wet surge | **ZERO oil** (micron air gap) | **Uncontrolled power drops** & violent surge | Turbocor Guide[^2] |

## Testing on site

1. **Instant Scroll Reverse Check:** Hand on amps on commissioning—shrill rattle + flat gauges + half amps = **HIT STOP WITHIN 3 SECONDS** and swap two incoming phases under LOTO!
2. **Piston Valve-Plate Pump-Down Check:** Briefly close suction service valve—healthy cylinders pull clean steady vacuum and hold; unable to pull down + HP/LP equalize within seconds off-cycle = **blown head gasket / shattered reeds**!
3. **Screw Lube & Slide Check:** Listen for load/unload solenoid clicks + stepped clamp-amp climb; compare oil cooler & return pipe temps ([[chiller.screw-capacity-oil]]).
4. **Maglev Audit:** Read OEM service software **Touchdown Counter** & bearing clearance calibration—never crack casings!

## Common faults

| Symptom | Machine & Root Cause | Action |
| --- | --- | --- |
| Groans 2 s at LRA & trips | **Seized crank / rotor** (oil loss or broken reed wedge) | Isolate, Ohm/IR test, hand-bar shaft to confirm before teardown |
| Frosted head, loud knocking, white foam in glass | **Heavy slugging / oil foaming** | Stop immediately; fix TXV/defrost/heater **AND pull cylinder head to check reeds!** |
| Screw stuck at 25% unloaded amps | Jammed slide valve or leaking unload solenoid | Test solenoid coils, clean pilot oil strainer |

> [!INTERVIEW]
> **Say it on site (20 s):**
> "Scrolls tolerate light compliance yet seize backwards within minutes—so first startup checks phase rotation immediately. Pistons can’t compress liquid at all, snapping reed valves and starving at `< 1.5 bar` oil ΔP. Twin-screws live on clean oil injection and slide-valve oil pressure, while Maglevs eliminate oil completely yet need clean power ride-through to save touchdown bearings."

## Memory hooks

- *Scrolls hate backwards; pistons shatter reeds on liquid; screws steer capacity by oil; Maglevs float zero-oil on capacitors!*

> [!NZ]
> NZ towers increasingly upgrade old screws to **Danfoss Turbocor Maglevs**, while supermarkets still run **Bitzer semi-hermetic racks** (HFC & transcritical $\text{CO}_2$)—where high local labour favours **OEM Exchange Compressors** for major crank/winding failures while valve-plate repairs happen on site[^2].

[^1]: Bitzer *Reciprocating & Screw Compressors Manual* & Emerson Copeland Scroll Engineering Guides.
[^2]: Danfoss Turbocor *Oil-Free Magnetic Bearing Service Manual* & ASHRAE Compressors Handbook.
