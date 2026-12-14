---
title: Pressure–Enthalpy (lg P–h) Cycle & Energy Ledger
summary: Map the 4-process cycle (Compression → Condensation → Isenthalpic Expansion → Evaporation) on lg P–h charts to quantify subcooling gains and flash-gas capacity losses!
---
## In plain English

The **Pressure–Enthalpy (`lg P–h`) diagram** is a refrigeration system’s balance sheet: horizontal enthalpy (`h`, kJ/kg) tracks every kilojoule of cooling and compressor work, while vertical pressure (`lg P`) shows lift—proving instantly how **1 K of extra liquid subcooling buys ~0.8–1.0% free cooling** by cutting flash gas[^1]!

## How it works

The bell-shaped saturation dome divides three zones[^1]: **Subcooled Liquid** (left of `x = 0`), **Two-Phase Mixture** (inside dome—flat horizontal constant-pressure/constant-temp lines, [[ref.heat-pt]]), and **Superheated Vapour** (right of `x = 1`):

```text
  P ^
    |      3 (Subcooled Liq) <──[Isobaric Condense qk = h2-h3]──< 2 (Hot Discharge)
    |      |                                                      ^
    |      | Isenthalpic Expansion (h3=h4)                        | Work w = h2-h1
    |      v (Makes 15%–25% Flash Gas!)                           |
    |      4 (Two-Phase Coil) ──[Isobaric Evap q0 = h1-h4]──> 1 (Cool Suction)
    +──────────────────────────────────────────────────────────────────> h (kJ/kg)
```

1. **`1 → 2` Compression:** Consumes work `w = h₂ − h₁`. Higher head OR lower suction balloons `w` and drives `T₂` red-hot!
2. **`2 → 3` Condensation (`qk = h₂ − h₃`):** Desuperheats → condenses → subcools (`SC`).
3. **`3 → 4` Isenthalpic Expansion (`h₃ = h₄`):** Liquid flashes ~**15–25%** instantly into **Flash Gas** just cooling itself down to `SST`!
4. **`4 → 1` Evaporation (`q₀ = h₁ − h₄`):** Only segment `4 → 1` cools the building!

**First-Law Balance:** `qk = q₀ + w` and **`COP = q₀ / w`**—condenser heat rejection ALWAYS equals Cooling + Compressor Power!

## Key figures

| `lg P–h` Shift | Thermodynamic Impact | Field Payoff |
| --- | --- | --- |
| **`+1 K` Subcooling (`SC`)** | Shifts Point 3 & 4 left at zero extra `w` | **`~0.8–1.0%` extra cooling & COP per K**[^1]! |
| **Zero Subcooling / Flash Gas** | Point 3 enters dome (`x > 0`), flooding sight glass | TXV/EEV mass flow collapses, starving evaporator |
| **Excessive Suction Superheat** | Point 1 moves far right into thinner vapour | Slashes mass flow & rockets discharge `T₂` |
| **High Compression Ratio** | Tall vertical lift cuts volumetric efficiency | Needs 2-stage, liquid injection, or economizer (`ECO`) |

## Testing on site

Pin all 4 points on site with manifolds + dual pipe clamps:
1. Lock horizontal `SST` & `SCT` lines via calibrated gauges.
2. Clamp Suction (`T₁` → `SH`) & Condenser Liquid Out (`T₃` → `SC`).
3. Log Discharge (`T₂` → `DSH`) plus CHW/CW water heat balance `Qk ≈ Q₀ + P_elec` ([[chiller.approach-temp]]).

## Common faults

| Symptom | Chart Distortion | Cause |
| --- | --- | --- |
| Flashing glass + low cooling | Point 3 sits inside dome; Point 4 shifted right | Undercharge, poor condenser rejection, vertical riser static drop |
| High `Td > 115 °C` | Point 1 far right or high Head line | Undercharge, stripped suction lagging, fouled tower, passing reeds |
| Economizer screw boosts capacity | `ECO` intermediate injection drags Point 3 further left | Verify ECO EEV open & BPHE clean ([[chiller.screw-capacity-oil]]) |

> [!INTERVIEW]
> **Say it on site (20 s):**
> "On a `lg P–h` chart, condenser rejection `qk` always equals cooling `q₀` plus compressor work `w`. Subcooling moves Point 3 further left before expansion, which drops straight down to Point 4 with less useless flash gas—widening the `4-to-1` cooling section and boosting COP without extra compressor power."

## Memory hooks

- *Subcooling left cuts flash gas right, widening `4-to-1` free; condenser heat ALWAYS equals cooling + compressor kW!*

| Region | Chart & Efficiency Standards |
| --- | --- |
| **New Zealand** | Competenz Level 4 NZQA teaches SI `lg P–h` charts (`kPa/bar` vs `kJ/kg`) including transcritical $\text{CO}_2$; NABERSNZ / AS/NZS 4776 push Floating Head Pressure to shrink `w`[^2]. |

[^1]: Yan Qisen et al., *Refrigeration Technology for Air Conditioning* (5th ed.), Single-Stage `lg P–h` Cycle.
[^2]: GB 19577 Chiller Energy Efficiency & ASHRAE Fundamentals (`Thermodynamics and Refrigeration Cycles`).
