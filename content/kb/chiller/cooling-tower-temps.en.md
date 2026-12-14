---
title: Cooling Tower Temps, Wet-Bulb Approach & 5-Fault Diagnosis Table
summary: Lock down Tower In (37 °C) vs Tower Out (32 °C) vs Wet-Bulb (Range = 5 K, Approach = 3–5 K), diagnose 5 temperature anomalies in 30 seconds, and obey NZ AS/NZS 3666 Legionella rules!
---
## In plain English

Cooling towers don’t cool water like radiator fans—they reject heat by evaporating ~1% water, meaning **outdoor Wet-Bulb Temp (`WB`) is the physical floor**! Read three numbers together—**Water Into Tower (`37 °C`), Water Out to Chiller (`32 °C`), and Outdoor Wet-Bulb**—and 30 seconds tells you whether to blame the **tower, the pump/strainers, or a scaled chiller**[^1][^2]!

> [!DANGER]
> **Local Tower LOTO + Legionella Aerosol Protection!** ALWAYS lock the local waterproof isolator outside the tower cell under [[safe.loto]] before touching belts or sprays—automated BMS starts don’t wait for techs! Wear P2+ masks around mist/fill per AS/NZS 3666[^3]!

## How it works

### Don’t Flip Tower vs Chiller Direction!

- **Hot Water UP to Tower:** Chiller Condenser Out = Tower In (`37.0 °C` design).
- **Cool Water BACK to Chiller:** Tower Basin Out = Chiller In (`32.0 °C` design). Both CHW (`12→7 °C`) and CW (`32→37 °C`) run nominal **`5.0 K ΔT`**!

### Two Metrics That Cut Through Seasonal Lies[^1][^2]

1. **`Tower Range = T_tower_in − T_tower_out` (`5.0 K` full load):** Shows Heat Rejected ÷ Water Flow (`> 7–8 K` = starved CW flow; `< 3 K` at high HP = scaled chiller tubes or bypass!).
2. **`Tower Approach = T_tower_out − T_wet_bulb` (`3.0–5.0 K` clean):** Never cools below Wet-Bulb! If `Approach > 6–8 K` with fans spinning, **the cooling tower itself failed** (fouled fill, blocked spray nozzles, slipping fan belts, backwards fan, hot-air recirculation)!

## Key figures

| Hydronic Temp Metric | Standard Rating | Healthy Field Window | Alert Threshold |
| --- | --- | --- | --- |
| Tower Entering (`Chiller Out`) | `37.0 °C` | `35–38 °C` summer peak | `≥ 40 °C` threatens chiller HP |
| Tower Leaving (`Chiller In`) | `32.0 °C` | `30–33 °C` summer / `20–28 °C` mild | `≥ 35 °C` check tower; **`< 18 °C` risks low oil/head!** |
| **`Range` (`In − Out`)** | **`5.0 K`** | `4.5–5.5 K` full load | `> 7.5 K` low flow; `< 3 K` + HP = chiller scale |
| **`Approach` (`Out − WB`)** | **`4.0 K`** | **`3.0–5.0 K`** | **`> 6.0 K` = tower heat-rejection failure!** |
| CHW Reference | `12.0 °C` / `7.0 °C` | `4.5–5.5 K ΔT` | `< 4 °C` freeze risk; `> 7.5 K` starved CHW |

## Testing on site

1. **Read THREE true temps:** Calibrated pipe/basin immersion probe PLUS digital psychrometer **1.5 m upwind in shade outside intake louvres** (NEVER stand in wet exhaust plumes on the fan deck!).
2. **60-Second Tower Walk (LOTO Fans Before Entry):** Verify fan spin/amps/belts, nozzle spray pattern & dry fill strips, anti-vortex basin level (cavitation swirl), drift eliminator alignment, and shut isolation valves on standby cells!

## Common faults

### Five-Scenario Cooling Tower Matrix

| Measured Temps (`WB = 28 °C` ex.) | Range | Approach | Root Fault | First Move |
| --- | --- | --- | --- | --- |
| **1. `41 °C` in / `36 °C` out** | `5.0 K` | **`8.0 K`!** | **Tower Rejection Failure** | Check fan trip, slipping belts, plugged nozzles, dry fill, recirculation |
| **2. `42 °C` in / `33 °C` out** | **`9.0 K`!** | `5.0 K` | **Starved CW Flow** | Clean CW pump **Y-strainer**, check broken butterfly pins / reverse pump |
| **3. `34 °C` in / `32 °C` out + HP trip** | **`2.0 K`!** | `4.0 K` | **Chiller Condenser Scale / Air** | Check chiller `Approach = SCT − 34 °C` (`> 5 K` → air check / tube brush!) |
| **4. Winter `20 °C` in / `15 °C` out → LP/Oil trip** | `5.0 K` | Normal | **CW Too Cold!** | Slow/stage tower fans off, open **CW bypass valve** holding `≥ 18–20 °C` |
| **5. `39 °C` in / `36 °C` out + overflowing/cavitating** | `3.0 K` | `8.0 K` | **Unbalanced Twin Towers** | Shut valves on idle cells, open equalizer line, fix low makeup float! |

> [!INTERVIEW]
> **Say it on site (20 s):**
> "Cooling towers work on evaporation down toward outdoor Wet-Bulb—not dry-bulb. Nominal CW runs `37 °C` in / `32 °C` out (`5 K Range`), with clean `Tower Approach = Out − WB` around `3–5 K`. On high-head calls: big Approach means blocked nozzles, slipping belts, or dry fill; wide Range (`9 K`) means choked strainers/pumps; narrow Range (`2 K`) with hot refrigerant head means scaled chiller tubes."

## Memory hooks

- *Tower Approach subtracts shaded upwind Wet-Bulb (`3–5 K` good); Range tells water flow (`5 K` good); lock local tower isolators ALWAYS!*

> [!NZ]
> Because Auckland’s humid summer Wet-Bulb sits around **`22–23 °C`** (cooler than tropical 28 °C!), NZ towers typically design around `32 °C → 27 °C` (`3–5 K` Approach!). Crucially, **AS/NZS 3666 & Building Act SS 9** mandate monthly Legionella sampling—counts **`≥ 1,000 cfu/mL`** require immediate shock disinfection and statutory Health NZ notification within **48 hours**[^3]!

[^1]: GB/T 7190.1 / GB/T 18430.1 Open Cooling Towers & Nominal CW Conditions.
[^2]: ASHRAE Handbook & Cooling Technology Institute (CTI) STD-201 Tower Acceptance Testing.
[^3]: AS/NZS 3666 Microbial Control & NZ MBIE Specified System 9 (Cooling Towers) Compliance.
