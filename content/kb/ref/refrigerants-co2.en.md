---
title: Zeotropic Glide Blends, R32 A2L Safety & Transcritical CO₂ Boundaries
summary: Always liquid-charge glide blends (re-weighing full charge after major leaks!), enforce spark-free A2L R32 procedures, and respect R744 (CO₂) 31.0 °C / 7.38 MPa critical & 0.518 MPa dry-ice triple points!
---
## In plain English

Single-component gases behave identically everywhere—while **zeotropic glide blends (`R407C / R448A`) MUST enter liquid**, **A2L `R32` demands spark-free gear**, and **transcritical `R744` ($\text{CO}_2$)** crosses **`31.0 °C / 7.38 MPa`** into 80–110 bar supercritical gas-cooling AND freezes solid dry ice below **`0.518 MPa(a)`**[^1][^2]!

> [!DANGER]
> 1. **R32 (A2L) / R290 (A3):** Use spark-free A2L-rated recovery/vacuum pumps and purge dry OFN cleanly before hot work!
> 2. **R744 ($\text{CO}_2$) Pressure & Dry-Ice Red Lines:** Transcritical racks run **8–12 MPa (80–120 bar!)**—standard 40 bar HFC gauges burst! ALWAYS vapour-charge $\text{CO}_2$ past **0.518 MPa abs (`-56.6 °C` triple point)** BEFORE liquid charging or dry ice plugs pipework!

## How it works

1. **Temperature Glide (`4–7 K`) & Liquid Charging:** Light volatile fractions boil out of cylinder vapour space first—charging vapour ruins blend composition! Always weigh LIQUID cleanly (`inverted cylinder or dip-tube`), use **Dew** for SH & **Bubble** for SC, and recover + weigh full fresh charges after >50% leaks (`R407C/R448A`).
2. **R744 ($\text{CO}_2$) Subcritical vs Transcritical:** Above **`30.98 °C` (`7.38 MPa`)**, CO₂ cannot condense—the roof coil acts as a **Gas Cooler** while an electronic **High-Pressure Valve (HPV)** holds optimal 8–11 MPa pressure decoupled from temperature ([[coldchain.co2-booster-nz]])[^1]! Dropping below `0.518 MPa abs` turns liquid CO₂ into solid dry-ice plugs!

## Key figures

| Refrigerant | Safety Class | Glide | GWP | Critical Site Rule |
| --- | --- | --- | --- | --- |
| **R134a** | A1 | `0 K` | `1,430` | Centrifugals/screws; watch negative suction leaks |
| **R410A** | A1 | `< 0.2 K` | `2,088` | High pressure `23–30 bar`; **liquid-charge inverted** |
| **R407C** | A1 | **`5–7 K`** | `1,774` | Dew SH / Bubble SC; **recover/re-weigh on major leaks** |
| **R448A / R449A** | A1 | **`4–5 K`** | `~1,390` | Supermarket R404A drop-in; watch higher `Td` (liquid injection) |
| **R32** | **`A2L`** | `0 K` | `675` | Mildly flammable; spark-free tools & room charge limits |
| **R744 ($\text{CO}_2$)** | A1 | `0 K` | **`1`** | **Crit `31.0 °C / 7.38 MPa`**; **Triple `0.518 MPa abs / -56.6 °C`**; 150 bar gear! |

## Testing on site

1. Switch digital manifolds to exact `Dew` (SH) vs `Bubble` (SC) readouts on glide blends.
2. When liquid-charging into running suction ports, throttle smoothly through a liquid-charging valve (`never dump raw liquid slugs directly into cylinder heads!`).
3. Sweep A2L units at floor level with an intrinsically safe A2L leak detector before energizing tools.

## Common faults

| Failure | Cause | Fix |
| --- | --- | --- |
| `R407C` loses capacity & runs high head after 2 vapour top-ups | Blend composition skewed | Recover whole charge, leak-test, `< 500 µm` vac, weigh fresh liquid |
| Liquid CO₂ freezes gauge solid during vacuum charge | Flashed below `0.518 MPa` triple point into dry ice! | Pre-pressurize with **vapour CO₂ to `0.7–1.0 MPa`** first, THEN liquid-charge! |
| R32 flash ignition during torch repair | Residual A2L vapour in pipe | Recover, purge continuously with dry OFN before brazing ([[craft.nitrogen-brazing]]) |

> [!INTERVIEW]
> **Say it on site (20 s):**
> "Glide blends like R407C or R448A fractionate as vapour, so we always charge liquid, read SH off Dew and SC off Bubble, and fully re-weigh after big leaks. R32 is A2L requiring spark-free tools and OFN purging; while CO₂ needs 150-bar gauges, vapour pre-charging above 0.52 MPa to prevent dry ice, and transitions into transcritical gas cooling above 31 °C."

## Memory hooks

- *Glide blends charge liquid ONLY (`Dew SH / Bubble SC`); R32 demands A2L spark-free & OFN; CO₂ needs vapour past 0.52 MPa before liquid!*

> [!NZ]
> Under **AS/NZS 5149** and NZ ETS carbon pricing, R404A is nearly phased out—supermarkets run **R744 ($\text{CO}_2$ Booster)** & **R448A/R449A**, requiring valid **NZ Approved Filler / Refrigerant Handler** training & cylinder weight logs[^2].

[^1]: NIST REFPROP / CoolProp Properties & Danfoss *CO₂ Transcritical Refrigeration Systems*.
[^2]: AS/NZS 5149 & GB/T 7778 / GB/T 9237 Refrigerant Classification & Safety Standards.
