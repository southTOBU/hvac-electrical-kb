---
title: Coolrooms (0 to +4 °C) vs Freezers (-18 to -25 °C) — TD, Compression Ratio & MOP/CPR
summary: Maintain 6–8 K coil TD on humid coolrooms (preventing produce shrinkage), guard CR > 9–10 freezers with liquid injection/two-stage racks, and fit MOP TXVs or CPR valves against pull-down overload!
---
## In plain English

A `-20 °C` freezer isn’t just a coolroom with its thermostat turned lower—between **`0 to +4 °C` Coolrooms** and **`-18 to -25 °C` Freezers** sit four physical cliffs: **water freezing, compression ratio (`CR > 9–10`), low-density oil return, and warm pull-down motor overload**[^1]!

## How it works

### Box Temp, Coil `TD` (`Box − SST`) & Humidity[^1]

- **Coolrooms (`0 to +4 °C`):** High-humidity fresh produce/meat needs tight **`TD = 6–8 K`** (`8–10 K` packaged drinks) giving **`SST = -6 to -10 °C`** (`too big a TD freezes moisture out, shrinking & drying stock!`). Above-freezing rooms can use **Off-Cycle Defrost**.
- **Freezers (`-18 to -25 °C`):** **`TD = 6–8 K`** gives **`SST = -25 to -32 °C`**—always below freezing, requiring **electric or hot-gas defrost** + heated drains!

### Compression Ratio Ceiling (`CR = P_d(abs) / P_s(abs)`)[^1][^2]

On R404A/R448A at `40 °C` SCT (`18.2 bar abs`):
- **Coolroom (`-8 °C SST`, `4.6 bar abs`):** `CR ≈ 4.0` → mild `70–85 °C` discharge.
- **Freezer (`-30 °C SST`, `2.0 bar abs`):** **`CR ≈ 9.1`!** Near `CR = 9–10`, volumetric efficiency plunges and discharge exceeds `110–125 °C` coking oil—requiring **Liquid Injection, EVI vapor injection, or 2-stage Booster racks**!

### Pull-Down Overload (`MOP TXV` & `CPR / KVL` Valves)[^2]

Loading hot stock raises box temp to `+15–20 °C`, spiking suction pressure & mass flow straight past compressor `MCC/RLA`! Fit **MOP TXVs** (Maximum Operating Pressure) or suction **`CPR / KVL` Crankcase Pressure Regulators** to cap maximum suction pressure during pull-down!

> [!INTERVIEW]
> **Say it on site (20 s):**
> "You can’t drop a medium-temp compressor onto a `-25 °C` freezer because compression ratio jumps past 9:1—overheating discharge and burning oil without liquid injection or two-stage compression—plus thinner suction vapour struggles to drag oil back, and warm pull-downs overload motors unless protected by MOP TXVs or CPR valves."

## Key figures

| Room Class | Box Target | Typical `TD` | Typical `SST` | Suction `SH` | Source |
| --- | --- | --- | --- | --- | --- |
| High-RH Coolroom (Produce/Meat) | `0 to +4 °C` | **`6–8 K`** | `-6 to -8 °C` | `5–8 K` | GB 50072[^1] |
| General Chiller (Dairy/Drinks) | `+2 to +6 °C` | `8–10 K` | `-6 to -10 °C` | `5–8 K` | ASHRAE[^1] |
| Commercial Freezer | **`-18 to -22 °C`** | `6–8 K` | `-25 to -30 °C` | `5–8 K` | GB 50072[^1] |
| Blast / Deep Freezer | `-30 to -35 °C` | `5–7 K` | `-38 to -42 °C` | `4–6 K` (2-stage/inj) | Bitzer/Copeland[^2] |

## Testing on site

1. **Check Coil `TD` (`Return Air − SST`):** Coolroom return `+2 °C` while `SST` drops `-18 °C` (**`TD = 20 K`!**) proves iced coil, dead fans, low gas, or pinched TXV!
2. **Clamp Pull-Down Amps:** Monitor 3-phase amps vs `RLA / MCC` during heavy warm restocking alongside `CPR` setting & discharge temp!
3. **Check OEM Envelope Software:** Verify `(SST, SCT, Return Temp)` inside Bitzer/Copeland safe limits[^2]!

## Common faults

| Symptom | Root Cause | Cure |
| --- | --- | --- |
| Wilted greens / dark dried meat in coolroom | Oversized **`TD > 12 K`** dehumidifying box | Fix iced/starved low suction ([[ts.txv-vs-charge]]), check airflow |
| Trips overload during warm restock | Missing `MOP` / `CPR` suction limit | Tune/fit `KVL/CPR` & verify rated amps |
| Burnt valve reeds 6 months into freezer life | `CR > 10` without working Demand Cooling / injection | Wash condenser, verify liquid-injection solenoid & SH |

## Memory hooks

- *Box minus `6–8 K` sets `SST`; `CR > 9–10` burns single-stage oil without liquid injection; `CPR / MOP` saves warm pull-downs!*

> [!NZ]
> NZ **MPI Food Safety** mandates **`≤ +4 °C` Chilled** (`+5 °C` ceiling) & **`≤ -18 °C` Frozen**, while **AS/NZS 5149** mandates internal **anti-entrapment push handles AND battery-backed audible/visual Trapped Person Alarms** inside walk-ins[^3]!

[^1]: GB 50072 Cold Store Design & ASHRAE Refrigeration Handbook (`TD` & Compression Ratios).
[^2]: Bitzer & Copeland Low-Temp Operating Envelope & Liquid Injection Guides.
[^3]: AS/NZS 5149 & NZ MPI Food Safety Cold-Chain Compliance Standards.
