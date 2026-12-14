---
title: Four-Corner Energy Cross-Verification (Catching Lying Sensors)
summary: Cross-check gauges, independent pipe clamps, motor amps, and air/water ΔT together so drifted sensors never trick you.
---
## In plain English

Controller alarms and screen temperatures are just second-hand translations from electronic probes. Always cross-verify four independent physical corners—**calibrated gauges, independent pipe thermometers, true clamp amps, and air/water ΔT**—and a lying sensor exposes itself in 60 seconds[^1].

## How it works

Water-logged [[sens.ntc|NTC thermistors]], drifted [[sens.pressure-transducer|4–20 mA / 5 V transducers]], or a dragged-down 5 V rail feed garbage straight into the controller—triggering fake "High Discharge Temp", "High Pressure", or "Freeze" lockouts[^1]. Physics and [[ref.heat-pt|P–T saturation]] never lie across all four corners simultaneously:

```text
   [1. Mechanical Gauges: True HP / LP] <──────> [2. Pipe Clamps: Actual Copper Temps]
                 ^                                                ^
                 |         Thermodynamic Saturation & SH/SC       |
                 v                                                v
   [3. Clamp Meter: True Motor Amps]    <──────> [4. Air / Water ΔT: Real Heat Duty]
```

If a chiller truly sat at `2.8 MPa` over-pressure, condensing saturation would soar, discharge copper would scorch, motor amps would climb past `RLA`, and condenser water/air ΔT would reflect the heat. **When one alarm clashes with the other three physical corners, suspect the sensor or 5 V power rail first!**

## Key figures

| Cross-Check Pair | Physical Law | Impossible Lie |
| --- | --- | --- |
| **Pressure ↔ Two-Phase Coil Temp** | `P` locks `T_sat` cleanly | Mid-condenser copper cannot sit 5 K colder than gauge `SCT` |
| **Compression Ratio ↔ Motor Amps** | Shaft power ∝ mass flow × enthalpy lift | Full-Hz compressor cannot run high head at 40% `RLA` |
| **Discharge Temp ↔ Suction SH & Ratio** | Compression heat tracks suction + ratio | Cool suction at normal head cannot magically hit `130 °C` |
| **Water/Air ΔT ↔ Freeze Alarm** | `Q = 4.18 × ṁ × ΔT` | Full-flow barrel at `12 °C in / 7 °C out` isn’t freezing solid! |

## Testing on site

1. **Pull alarm snapshot logs first** (pressures, temps, EEV %, Hz/RLA right at trip).
2. **Audit suspicious sensors with independent calibrated gear:**
   - **Pressure alarms:** Fit a calibrated gauge—disagreement > `0.08–0.1 MPa` proves sensor/scaling/5 V error; check transducer `UB` volts!
   - **Temp alarms:** Tape/paste a calibrated K-type probe directly on copper under lagging—disagreement `> 2 K` fails the probe; ohm-check unplugged NTC vs OEM R–T table ([[sens.ntc]]).
3. **Verify clamp amps** alongside full/part-load operation.
4. **Measure real air/water ΔT** across the coil/barrel to confirm actual heat transfer.

## Common faults

| Screen Alarm | Physical Contradiction Found | True Culprit |
| --- | --- | --- |
| **Trips 2.9 MPa HP** | Gauge reads 1.6 MPa, amps 45%, condenser lukewarm | Wet shorted transducer, bad zero, or dragged-down 5 V rail |
| **Trips 128 °C Discharge** | Cool suction (6 K SH), normal head, pipe probe 76 °C | Aged high-temp NTC drifted low in ohms |
| **Trips Freeze while CHW is 6 °C** | Barrel un-frosted, 4.5 K ΔT, suction SST +2.5 °C | Freeze stat drift, dry thermowell paste, or EMC noise |
| **Zero alarms yet zero cooling** | Near-idle amps, low head/high suction, cool discharge | **All corners low:** stuck 0% slide valve or passing compressor valves ([[ref.compressor-mech]]) |

> [!TIP]
> When BOTH pressure transducers and thermistors read crazy numbers together, unplug external 3-wire transducers and check the PCB **`+5 V DC`** rail—one shorted outdoor transducer often drags the whole 5 V bus down to 3.2 V!

> [!INTERVIEW]
> **Say it on site (20 s):**
> "I never trust a single screen alarm without cross-checking all four physical corners—calibrated gauges, an independent pipe probe, clamp amps, and air or water ΔT. If the screen says 125 °C discharge while head pressure is normal, amps are steady, and my pipe clamp reads 76 °C, we’ve got a drifted NTC probe or 5 V rail issue, not a dying compressor."

## Memory hooks

- *Screens translate; gauges, clamps, amps, and ΔT prove.*
- *One corner screams while three stay calm? Check the probe and its 5 V supply first!*

| Jurisdiction | Sensor Verification Practice |
| --- | --- |
| **New Zealand** | MPI cold-chain food safety requires 0 °C ice-slush / IANZ-traceable sensor checks; BMS commissioning sheets log both `As Found` BMS screen and handheld calibrated meter readings[^2]. |
| **China** | ASHRAE Guideline 11 & commercial FDD workflows verify calibrated reference instruments against controller channels prior to swapping parts[^1]. |

[^1]: ASHRAE Guideline 11 / Fault Detection and Diagnostics (FDD) physical redundancy verification.
[^2]: NZ Ministry for Primary Industries (MPI) chilled-storage thermometer checks & BMS As-Found/As-Left verification logs.
