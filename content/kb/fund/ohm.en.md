---
title: Ohm’s Law & Loaded Volt-Drop Diagnostics
summary: Use I = U/R off-line to check heaters & shorts, and P = I²R loaded volt-drop across closed switches to nail burnt lugs & contactors fast.
---
## In plain English

`I = U / R` and heating power `P = I² × R` are your sharpest diagnostic scalpels: off-line, Ohms catch open heaters and dead shorts; **live under load, measuring tiny volt-drops across closed switches catches burnt lugs and pitted contactors that fool continuity beepers every single time!**

## How it works

### Pipe-Loop Intuition & Series/Parallel Rules

Think voltage `U` as pump pressure difference, resistance `R` as pipe valve restriction, and current `I` as water flow[^1]:
- **Pure resistive heating loads** obey **`I = U / R`** directly (`R = U² / P`).
- **Series circuits:** Same current flows everywhere; **whichever element has the highest resistance hogs the voltage!** Closed safety switches drop `~0 V`; whichever switch pops open holds full `24 V / 230 V` across its pins!
- **Parallel circuits:** Equal voltage sits across every branch (`24 V` across `120 Ω` = `0.2 A`; across `240 Ω` = `0.1 A`). Adding an earth path NEVER makes touching another parallel path safe ([[safe.protective-earthing]]).

### Why Loose Lugs Burn Switchboards Down (`P = I² × R`)

At a tight copper lug (`0.5 mΩ`) carrying `30 A`, heat is tiny (`30² × 0.0005 = 0.45 W`). Once loose strands or oxidation lift contact resistance to just **`0.2 Ω`**:
- Total compressor draw barely changes, so the `32 A` MCB never trips!
- Yet right inside that single pea-sized lug, **`30² × 0.2 = 180 W` of red-hot soldering-iron heat** bakes insulation black until it single-phases or catches fire[^2]!

## Key figures

| Tested Item | Cold DC Ohms | Loaded Behaviour | Source |
| --- | --- | --- | --- |
| Tight lug / healthy closed pole | `< 5 mΩ` | Loaded drop `< 50–100 mV` (`0.01–0.08 V`) | Switchgear specs[^2] |
| `3 kW / 230 V` duct heater element | `R = 230² / 3000 ≈ 17.6 Ω` | Runs `~13.0 A` steady | Ohm’s Law[^1] |
| `40 W / 230 V` crankcase belt | `R ≈ 1,323 Ω` (PTC climbs warm) | Draws `~0.17 A` standby | [[comp.crankcase-heater]] |
| `230 V` AC contactor coil | Hundreds to ~1 kΩ copper | Operating amps governed by AC impedance ([[fund.rlc]]) | OEM coil spec |

## Testing on site

### Method 1: Loaded Voltage-Drop Test (Senior Tech Secret!)

1. Keep plant running under real load wearing CAT III PPE ([[meter.safety-cat]]).
2. Switch DMM to **AC Volts (`V~` / `mV`)** and probe across **line-to-load of ONE single phase** (`L1–T1` across contactor/isolator).
3. Healthy closed poles drop **`0.01–0.08 V`**; anything **`> 0.3–0.5 V`** (often `3–26 V`!) proves pitted silver contacts or burnt lugs—schedule immediate replacement!

### Method 2: Off-Line Resistance Check

LOTO, prove dead, bleed capacitors, and **lift at least one leg off the circuit** to prevent back-feed loops! Subtract shorted test-lead resistance (`0.1–0.3 Ω`) before logging low-ohm compressor windings ([[comp.csr]]), and verify element wattage via `P = U² / R`.

> [!WARNING]
> NEVER plug motor or AC contactor coil DC copper resistance (`e.g. 2 Ω`) into `I = 230 / 2 = 115 A`! Running AC motors develop counter-EMF and inductive reactance (`XL`) limiting current down to `6–10 A` once spinning ([[fund.rlc]], [[motor.slip]]).

## Common faults

| Fault Clues | Ohm’s Law Cause | Fastest Proof |
| --- | --- | --- |
| 3-phase pump unbalanced & hot yet incoming volts clean | One contactor pole pitted to high `R` | Loaded drop across `L1–T1`, `L2–T2`, `L3–T3` nails high-V pole instantly |
| Burnt N bar in switchboard without tripping MCB | Loose screw / mixed wire sizes (`I²R` thermal runaway) | Thermal camera scan + cut/re-lug bright copper |
| 5-switch safety chain open | Open switch holds full `24 V / 230 V` across itself | Probe series switches across pins or half-split to Common |

## Memory hooks

- *In series, whoever opens eats full supply volts; under load, > 0.3 V across a closed pole proves it burnt!*
- *Don’t trust continuity beepers—milliamp DMMs buzz right across burnt 0.5 Ω lugs that drop 15 V at 30 A!*

[^1]: Qin Zenghuang, *Electrical Engineering (Vol. 1)* (7th ed.), Ohm’s Law & Joule Heating.
[^2]: IEC 60947-1 / GB/T 14048.1 Switchgear Terminal Rise & Contact Drop Criteria.
