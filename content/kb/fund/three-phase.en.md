---
title: Three-Phase Power — Star (Y), Delta (Δ) & √3 Line Power
summary: Balanced 120° phases cancel to zero at the star point (why 3-ph motors skip Neutral!); line volts lead phase volts by 30° (√3 × UP), and P = √3·UL·IL·cosφ holds for both Y and Δ.
---
## In plain English

Commercial compressors, chillers, and big pumps run on balanced **3-phase power**—three identical sine waves spaced `120°` apart whose instantaneous sum cancels cleanly to **ZERO** (that’s why 3-phase motors wire straight into `U/V/W + PE` with NO Neutral!). Switching **Star (`Y`) vs Delta (`Δ`)** shifts winding voltage by `√3`, while **`P = √3 × UL × IL × cosφ`** rules every motor on site!

## How it works

Three identical stator windings spaced `120°` generate equal voltages offset by `120°` (`eA`, `eB = -120°`, `eC = +120°`), whose phasor sum equals **zero at every instant**[^1][^2]!

```text
eA = Em · sin(ωt)
eB = Em · sin(ωt − 120°)
eC = Em · sin(ωt + 120°)
```

### Star (`Y`) Supply: Why 230 V + 230 V = 400 V (`√3`, NOT 460 V!)

Tie winding tails (`X–Y–Z`) into a grounded **Neutral (`N`)** star point[^1]:
- **Phase Voltage (`UP`):** Line-to-Neutral (`230 V` NZ / `220 V` CN).
- **Line Voltage (`UL`):** Line-to-Line (`400 V` NZ / `380 V` CN—utility ratings ALWAYS mean Line voltage[^2][^3]!).
- Because `120°` phases subtract as vectors (`UAB = UA − UB`), **`UL = √3 × UP ≈ 1.732 × 230 V = 398.4 V` (`400 V`)**, and **Line voltage leads Phase voltage by `30°`**[^1][^2][^4]!

### Balanced Loads: Star (`Y`) vs Delta (`Δ`)

1. **Star (`Y`):** `IL = IP`, `UL = √3 × UP` (each winding gets `230 V`); balanced star-point current **`IN = 0`**, so balanced 3-phase motors & heaters need **NO Neutral**!
2. **Delta (`Δ`):** `UP = UL` (each winding gets full `400 V`), **`IL = √3 × IP`**!
   - **Element trap:** Wiring `400 V`-rated duct heater elements in **Star (`Y`)** instead of **Delta (`Δ`)** cuts power by **1/3** (`1/√3` volts squared!)—blowing cold air! Conversely wiring `230 V` elements in Delta cooks them!
   - **Star–Delta Motor Starting:** Starts windings in Star (`230 V`), cutting grid inrush & torque down to **1/3** of DOL before switching to Delta (`400 V`, [[motor.starting]])!

### Universal 3-Phase Power Equation (`P = √3 × UL × IL × cosφ`)

Whether wired Y or Δ inside the terminal box, line measurements always obey[^1][^2]:

```text
Real Power:     P = √3 × UL × IL × cosφ   (ALWAYS √3 ≈ 1.732, NEVER 3!)
Reactive Power: Q = √3 × UL × IL × sinφ
Apparent Power: S = √3 × UL × IL
```

**Handy NZ Field Rule:** `400 V` 3-phase motors draw roughly **`~1.8–2.0 A per kW`** (`1000 / (1.732 × 400 × 0.85 × 0.88) ≈ 1.93 A/kW`)—spot a `7.5 kW` chiller pump FLC (`~14.5–15 A`) instantly!

## Key figures

| Connection | Voltage | Current | HVAC Application | Source |
| --- | --- | --- | --- | --- |
| **Balanced Star (`Y`)** | `UL = √3·UP` (leads `30°`) | `IL = IP`; `IN = 0` | Small 3-ph motors, `230 V` heaters on `400 V`, transformer secondaries | Theory[^1]; Licensing[^2] |
| **Balanced Delta (`Δ`)** | `UL = UP` | `IL = √3·IP` | `≥ 4 kW` motors running, `400 V` heaters, PFC cap banks | Same |
| **Voltage Unbalance Limit** | Check max dev from mean | Drives 6–10× amp unbalance! | Keep supply unbalance `≤ 2%` steady (`≤ 4%` brief) | GB/T 15543[^5] |

## Testing on site

1. **Test all 3 line-to-line pairs (`L1–L2`, `L2–L3`, `L3–L1`):** Never check only phase-to-earth off-load—a blown upstream fuse back-feeds phantom voltage right through motor windings!
2. **Clamp all 3 phases (`U`, `V`, `W`):** Healthy balance sits `< 5%` spread; two high phases + one `0.0 A` phase screams **single-phasing—kill power immediately!**

## Common faults

Line volts `400 / 395 / 405 V` yield `400 V` mean and `1.25%` max deviation (`5 / 400`)—a quick screening metric only (distinct from true negative-sequence %; pair with loaded phase currents!).

## Memory hooks

- *120° balanced vectors sum to zero—that’s why 3-phase motors drop Neutral!*
- *Line equals `√3 × Phase` and leads by `30°`; `P = √3 × UL × IL × cosφ` covers Y and Δ!*

[^1]: Qin Zenghuang, *Electrical Engineering (Vol. 1)* (7th ed.), Three-Phase Circuits.
[^2]: LV Electrical Licensing Theory Bank (A10, B23, B30, B52, B67, C42, C43).
[^3]: GB/T 156-2017 Standard Voltages.
[^4]: AS/NZS 3000 Electrical Installations (400/230 V Nominal Supply).
[^5]: GB/T 15543 Three-Phase Voltage Unbalance Quality Standard.
