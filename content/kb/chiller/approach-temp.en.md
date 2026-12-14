---
title: Condenser & Evaporator Approach ΔT (2×2 Fouling vs Low-Flow Matrix)
summary: Compute Condenser Approach (SCT − T_cw_out) and Evap Approach (T_chw_out − SST); pair with water ΔT in the 2×2 matrix to separate tube scale/air from starved water flow—never subtract backwards!
---
## In plain English

When a water-cooled chiller trips High Condenser Pressure, rookies wash condenser tubes blindly—only for it to trip again tomorrow! Spend three minutes calculating **Water `ΔT`** and **Condenser `Approach = SCT − T_cw_out`**, and the **2×2 Matrix** separates **starved flow / bad tower** from **fouled tubes / trapped air** with 100% precision!

> [!TIP]
> **NEVER Subtract Approach Backwards!** Heat flows hot-to-cold: **`Condenser Approach = SCT − T_cw_out`**; **`Evaporator Approach = T_chw_out − SST`**! Healthy values sit strictly positive (**`1.0–3.0 K`**)—any negative Approach proves a drifted probe or transducer!

## How it works

Inside clean shell-and-tube barrels, water exits closely *approaching* refrigerant saturation temp ([[ref.heat-pt]])[^1]:
- **Condenser Approach (`SCT − T_cw_out`):** Clean full-load **`1.5–3.0 K`** (`0.8–1.8 K` enhanced tubes). **`≥ 4.5–5.0 K`** proves insulating scale/biofilm OR trapped [[ref.non-condensables|non-condensable air]]!
- **Evaporator Approach (`T_chw_out − SST`):** Clean flooded **`1.0–2.5 K`** (`2.0–4.0 K` DX); **`> 4.5 K`** flags tube fouling, oil logging, or undercharge!

### The 2 × 2 Chiller Heat-Transfer Matrix[^2][^3]

| Quadrant | Water `ΔT` (`Out − In`) | Approach `ΔT` | Diagnosis & Immediate Action |
| --- | --- | --- | --- |
| **1. Clean & Healthy** | `4.5–5.5 K` | `1.5–3.0 K` | Barrel clean & full flow—if HP still high, check hot tower `T_cw_in`! |
| **2. Starved Water Flow** | **Wide `7–11 K`!** | **Normal/Low (`1.0–2.5 K`)** | Tubes clean, water moving slow—**DON’T brush tubes!** Clean Y-strainers & valves ([[chiller.hydronics-flow]])! |
| **3. Scaled Tubes / Trapped Air** | **Narrow/Normal (`2.0–4.0 K`)** | **Huge (`5.0–12+ K`)!** | Heat blocked from entering cool water (`30→32.5 °C` while `SCT = 45 °C`)—**brush/descale tubes OR purge air!** |
| **4. Double Neglect** | Wide `> 8 K` | Huge `> 6 K` | Restore flow FIRST, then descale tubes! |

## Key figures

| Parameter | Clean Full-Load Benchmark | Service Action Line | Note | Source |
| --- | --- | --- | --- | --- |
| Condenser Water `ΔT` | **`4.5–5.5 K`** (`32→37 °C`) | `> 7 K` low flow; `< 3 K` scale/low load | Sample `≥ 70%` steady load for 15 min | GB/T 18430.1[^1] |
| **Condenser Approach** | **`1.5–3.0 K`** | **`≥ 4.5 K` schedule brush; `≥ 6 K` urgent** | Part-load shrinks Approach naturally—check near full load! | Carrier/Trane[^2] |
| Evaporator Approach | `1.0–2.5 K` (flooded) | `≥ 4.0 K` oil/charge/scale | Negative value = bad sensor calibration | ASHRAE[^3] |
| Non-Condensables Check | Match standstill P–T | `T_sat > T_water + 1–2 K` after 2 h pump run | Rules out air BEFORE rigging heavy end-bells! | [[ref.non-condensables]] |

## Testing on site

1. **Cross-verify with ONE calibrated thermometer + digital manifold:** Built-in chiller RTDs drift `2–4 K`! Check port temps with ONE single probe so meter offsets cancel cleanly!
2. **Eliminate Air Ahead of Tube Brushing:** Before unbolting heavy steel water-box heads on a `7 K` Approach, circulate CW pump off-cycle for 2 hours and match static gauge `SCT` against uniform CW temp—exact match condemns scale 100%; `> 2 K` offset exposes trapped air!

## Common faults

- **Cool `31.5 °C` leaving CW yet trips HP daily at 2 pm:** `10 K` Condenser Approach caused by calcium scale & algae after empty chemical dosing tanks!
- **Calling `1.5 K` midnight Approach "dirty/clean":** Light 25% load narrows BOTH `ΔT` and `Approach`—always trend at `≥ 70%` load!
- **Negative Approach (`7.0 °C` CHW vs `8.5 °C SST`):** Impossible physics—proves drifted sensor!

> [!INTERVIEW]
> **Say it on site (20 s):**
> "Condenser Approach equals `SCT − Leaving CW Temp` (clean 1.5–3.0 K); Evaporator Approach equals `Leaving CHW Temp − SST` (clean 1.0–2.5 K). Pairing Approach with water `ΔT` separates low flow from tube fouling fast: wide water `ΔT` + normal Approach means choked strainers or valves; narrow water `ΔT` + massive Approach means tube scale or non-condensables."

## Memory hooks

- *Condenser: `SCT − CW Out`; Evaporator: `CHW Out − SST`; Wide `ΔT` = starved water, Huge `Approach` = scale or air!*

> [!NZ]
> Every **`+1 K` rise in Condenser Approach wastes ~2.5–3.5% annual chiller kWh**—so NZ facility logbooks (`AIRAH / NABERSNZ / CIBSE`) trigger preventive tube brushing at just `+1.5 K` above commissioning baseline long before afternoon HP trips hit[^2][^4]!

[^1]: GB/T 18430.1 Water Chilling Packages Nominal Performance & Fouling Standards.
[^2]: Carrier / Trane / York *Chiller Plant Diagnostics & Approach Temperature Trending Guides*.
[^3]: ASHRAE Handbook — HVAC Applications (Chiller Heat Exchanger Fouling Diagnostics).
[^4]: AIRAH *Chiller Efficiency & Logbook Best Practice Guide*.
