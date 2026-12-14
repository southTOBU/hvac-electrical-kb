---
title: R, L & C Behaviour in AC vs DC Circuits
summary: Inductors pass DC easily while choking AC (I lags 90°); capacitors block steady DC while passing AC (I leads 90°)—driving motor phase shift and V/f drives.
---
## In plain English

Passive components come in three flavours: **Resistors (`R`)** treat AC & DC alike turning volts into heat; **Inductors (`L`)** act like heavy iron flywheels—passing steady DC easily while opposing AC changes (`I` lags `90°`); **Capacitors (`C`)** act like rubber diaphragms across a pipe—blocking steady DC flat while oscillating AC cleanly (`I` leads `90°`)!

## How it works

### Inductor `L`: Passes DC (`XL = 0`), Opposes AC (`I` Lags `90°`)

Coils (motor stators, contactor coils, solenoids) fight current changes via Lenz’s Law[^1][^2]:
- **Steady DC (`f = 0`):** `XL = 2πfL = 0 Ω`! Only wire copper ohms remain—putting `230 V DC` onto an `AC 230 V` contactor coil burns it to ash in minutes!
- **AC (`f > 0`):** Inductive reactance **`XL = 2πfL` (`Ω`)** climbs linearly with frequency, and **current lags voltage by `90°`**. Doubling VSD Hz doubles stator `XL`, which is why VSDs must scale voltage up alongside frequency (`V/f` control, [[motor.speed-control]])!

### Capacitor `C`: Blocks DC (`XC = ∞`), Passes AC (`I` Leads `90°`)

Insulating dielectric plates block steady DC flow once charged (`XC = ∞` open-circuit)[^2], yet pulse charging current back and forth across AC (`XC = 1 / (2πfC)`) with **current leading voltage by `90°`**[^1]:
- Putting a CBB65 capacitor in series with a [[motor.single-phase-psc|PSC fan/compressor]] auxiliary winding shifts its current forward nearly `90°` ahead of main current—creating rotating starting torque! When `C` dries out low, `XC` balloons and the compressor hums dead still ([[comp.capacitors]])!

### Series RLC Tug-of-War

Because `XL` pulls `+90°` and `XC` pulls `-90°`, net reactance `X = XL − XC`, and impedance **`Z = √[ R² + (XL − XC)² ]`** (`XL > XC` = inductive lag; `XL < XC` = capacitive lead; `XL = XC` = series resonance minimum `Z = R`!)[^1][^2].

## Key figures

| Part | Steady DC (`f = 0`) | AC Reactance | Phase Angle | HVAC Example | Source |
| --- | --- | --- | --- | --- | --- |
| **`R`** | Unchanged | `R` | In phase (`0°`) | Duct heaters, sump belts | Circuit theory[^1] |
| **`L`** | `XL = 0` (copper ohms only) | `XL = 2πfL` | `I` **lags `90°`** | Motor windings, contactor coils | Licensing[^2] |
| **`C`** | `XC = ∞` (open circuit) | `XC = 1/(2πfC)` | `I` **leads `90°`** | Run/start caps, bus electrolytics | Licensing[^2] |

## Testing on site

1. **DMM Ohms use DC (`f = 0`):** Reading `Ω` across an AC contactor checks copper continuity only, NOT AC holding impedance; reading `Ω` across a good capacitor climbs straight to `OL` once charged—switch to **`µF`** mode to measure real capacitance!
2. **Live Capacitive Reactance Check:** A healthy `35 µF` run cap at `50 Hz` has `XC = 1/(2π × 50 × 35×10⁻⁶) ≈ 91 Ω`. At `270 V AC` across `C`, healthy `S`-leg clamp amps ≈ `3.0 A`—reading `0.5 A` flags a dead run cap without even unclipping leads!

## Common faults

Loud 100 Hz chatter with normal DC coil ohms points to core air-gap changes lowering AC inductance (not burnt copper)—verify mechanical faces, coil rating, and control supply volts under LOTO!

## Memory hooks

- *Capacitor blocks DC, AC current leads 90°; Inductor passes DC, AC current lags 90°!*

[^1]: Qin Zenghuang, *Electrical Engineering (Vol. 1)* (7th ed.), Single-Parameter & Series RLC AC Circuits.
[^2]: LV Electrical Licensing Theory Bank (A06, A07, A12, B50, B51).
