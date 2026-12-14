---
title: Sensible vs Latent Heat & Saturated Pressure–Temperature (P–T) Law
summary: Cooling relies 100× more on boiling latent heat than sensible rise; inside two-phase coils, Pressure locks Saturation Temperature 1-to-1 (SST / SCT)—always read gauges in °C saturation, not just raw MPa!
---
## In plain English

HVAC/R doesn’t cool buildings by warming up liquid refrigerant—it rides **latent phase-change heat**, absorbing ~145× more energy per kilo boiling in the evaporator than liquid warming `1 K`! Inside every wet coil, **Pressure and Saturation Temperature lock 1-to-1**, letting calibrated gauges look straight inside sealed copper tubes[^1]!

## How it works

1. **Sensible vs Latent Heat:** Warming 1 kg liquid R410A by `1 K` absorbs just `~1.52 kJ`, whereas boiling 1 kg at `0 °C` sucks up **`221.4 kJ` latent heat** (`Q = m · h_fg`)—equal to warming liquid 145 °C[^1]!
2. **Two-Phase P–T Law:** Wherever liquid and vapour coexist (evaporator & condenser), pressure uniquely pins temperature: Low gauge → **Evaporating Saturation Temp (`SST`)**; High gauge → **Condensing Saturation Temp (`SCT`)**.
3. **Gauge vs Absolute (`P_abs = P_gauge + 0.1013 MPa`):** Manifolds zero out atmospheric `1.013 bar` (`14.7 psi`)—anything below `0 barG` pulls moist air inward through leaks!

## Key figures

Common HVAC/R **Gauge Pressures (`MPaG` / `barG`, `1 MPaG = 10 barG`)**[^2]:

| Saturated Temp | **R22** | **R134a** | **R404A** | **R410A** | Engineering Reference |
| --- | --- | --- | --- | --- | --- |
| **`-20 °C`** | `0.14 MPa` | `0.03 MPa` | `0.20 MPa` | `0.30 MPa` | LT coolroom freezing (R134a nears vac!) |
| **`0 °C`** | `0.40 MPa` | `0.19 MPa` | `0.50 MPa` | **`0.70 MPa`** | Water freeze threshold on chillers |
| **`+2 °C`** | `0.43 MPa` | `0.21 MPa` | `0.54 MPa` | `0.75 MPa` | Chiller `7 °C` CHW leaving lower band |
| **`+5 °C`** | `0.48 MPa` | `0.25 MPa` | `0.60 MPa` | `0.83 MPa` | Comfort AC / light chiller `SST` |
| **`+25 °C`** | `0.94 MPa` | `0.56 MPa` | `1.14 MPa` | **`1.55 MPa`** | Static room-temp equilibrium check |
| **`+38 °C`** | `1.36 MPa` | `0.86 MPa` | `1.64 MPa` | `2.20 MPa` | Clean `30/35 °C` CW water-cooled `SCT` |
| **`+40 °C`** | `1.43 MPa` | `0.92 MPa` | `1.72 MPa` | `2.32 MPa` | Peak summer `32/37 °C` CW `SCT` |
| **`+45 °C`** | `1.63 MPa` | `1.06 MPa` | `1.95 MPa` | `2.63 MPa` | Standard `35 °C` air-cooled summer `SCT` |

### Typical Water-Cooled Chiller Envelope (`12/7 °C CHW` · `32/37 °C CW`)

| Chiller Gas | Normal Suction (`barG`) | `SST` | Normal Head (`barG`) | `SCT` | Freeze / HP Cutout Band |
| --- | --- | --- | --- | --- | --- |
| **R22** | `4.2–5.0 barG` | `+1.5 to +6 °C` | `13.0–16.0 barG` | `36–44 °C` | LP `< 3.5 barG`; HP `≥ 18.5–20 barG` |
| **R134a** | `2.0–2.6 barG` | `+1.0 to +6 °C` | `8.2–10.2 barG` | `36–44 °C` | LP `< 1.7 barG`; HP `≥ 12.5–14 barG` |
| **R410A** | `7.3–8.6 barG` | `+1.5 to +6 °C` | `21.5–26.5 barG` | `37–45 °C` | LP `< 6.5 barG`; HP `≥ 33–36 barG` |

> [!TIP]
> Always remember: **Suction tracks CHW/room load; Head tracks outdoor/CW temp!** In cool `20 °C` Auckland weather, seeing R134a at `6.0 barG` (`~26 °C SCT`) is completely healthy—never overcharge trying to hit summer head pressures!

## Testing on site

1. Match gauge/manifold refrigerant setting (`R410A` runs 2.5× higher than `R134a`!).
2. Convert pressure immediately to **`SST` and `SCT` °C**—raw bar numbers alone lie across seasons!
3. On glide blends (`R407C / R448A`), ALWAYS compute SH from **Dew** and SC from **Bubble** ([[ref.refrigerants-co2]])!

## Common faults

| Gauge Anomaly | Rookie Impulse | True Physics |
| --- | --- | --- |
| Chiller `SST` drops `-2 °C` (`R134a < 1.7 barG`) | Add gas | Starved CHW flow or scaled barrel ([[mind.three-realms-cut]]) |
| Summer `SCT` hits `58 °C` (`R410A > 35.5 barG`) | Dump gas | Choked condenser coil / dead fan |
| Static off-cycle `T_sat > T_amb + 4 K` | Dump gas thinking overcharged | Trapped **non-condensable air** ([[ref.non-condensables]])! |

> [!INTERVIEW]
> **Say it on site (20 s):**
> "Because phase-change latent heat moves over 100× more heat per kilo than sensible warming, pressure locks saturation temperature 1-to-1 inside two-phase coils. Whenever I fit gauges, I read `SST` and `SCT` straight in degrees Celsius—not just bar or kPa—and combine them with insulated pipe-clamp temps to get true superheat and subcooling."

## Memory hooks

- *Read `SST` and `SCT` in Celsius, not raw bar; suction follows load, head follows ambient/water!*

| Region | Manifold Units |
| --- | --- |
| **New Zealand** | Field digital manifolds (`Testo / Fieldpiece`) run **`kPa` / `barG` + °C** with built-in NIST P–T tables (`psi` still heard verbally on older racks)[^2]. |
| **China** | Primarily **`MPa` / `bar` + °C** across mechanical and digital sets. |

[^1]: ASHRAE Handbook — Fundamentals (Thermodynamic Properties, Latent Heat & Saturation Relations).
[^2]: NIST REFPROP / CoolProp Thermodynamic Properties & GB/T 7778 Refrigerant Designations.
