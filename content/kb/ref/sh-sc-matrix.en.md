---
title: Superheat (SH) × Subcooling (SC) 9-Cell Diagnostic Matrix
summary: Pair Suction Superheat (evaporator feed) with Liquid Subcooling (condenser charge) in the 3×3 matrix to split undercharge, restriction, floodback, and overcharge cleanly!
---
## In plain English

Gauges alone guess blind—**Suction Superheat (`SH`) proves whether the evaporator is full or starving**, while **Liquid Subcooling (`SC`) proves whether the condenser holds enough liquid**! Drop both numbers into the **3×3 Matrix**, and undercharge, blocked driers, floodback, and overcharge separate cleanly in two minutes[^1]!

## How it works

After verifying Air, Water & Electrics first ([[mind.three-realms-cut]]):
1. **`SH = T_suction − SST`:** `< 3 K` = floodback / liquid slugging risk; `> 10–12 K` = starved evaporator & hot compressor!
2. **`SC = SCT − T_liquid`:** `< 2 K` = flash gas starving expansion valve; `> 10 K` = backed-up liquid in condenser (overcharge or liquid restriction)!

> [!NOTE]
> **Throttling Type Dictates What to Charge By:**
> - **TXV / EEV systems:** Hold `SH` constant even during mild leaks—ALWAYS verify charge by **Subcooling (`SC`)**!
> - **Capillary / Fixed Orifice:** Adjust/check charge by **Target Superheat (`SH`)**!

## Key figures

| Metric | Commercial AC / Chillers | Coolrooms / Freezers | System Exceptions |
| --- | --- | --- | --- |
| **Total `SH`** | **`5–8 K`** (`4–6 K` coil out) | **`5–8 K`** (`≥ 5 K` safety) | Long suction runs reach `8–12 K` at compressor |
| **Liquid `SC`** | Air `4–7 K` / Water `5–8 K` | Air `4–7 K` | **High-pressure Receiver racks naturally sit `1–3 K`**—NEVER chase 6 K SC on receiver units[^1]! |

### The 3 × 3 `SH × SC` Diagnostic Matrix

| `SH \ SC` | **`SC` Low (`< 3 K`)** | **`SC` Normal (`4–7 K`)** | **`SC` High (`> 9 K`)** |
| --- | --- | --- | --- |
| **`SH` High (`> 10 K`)** | **1. TRUE UNDERCHARGE** (low head, low suction, low amps, bubbles) | **2. Pinched TXV / dead bulb** (or receiver unit short on gas) | **3. LIQUID RESTRICTION / BLOCKED DRIER** (liquid backed in condenser, drier ΔT, low LP!) |
| **`SH` Normal (`5–8 K`)** | **4. Early slight leak (TXV holding SH)** OR normal receiver system | **5. HEALTHY STEADY** (still warm? check unloader or passing valves) | **6. Slight overcharge / air / dirty condenser** |
| **`SH` Low (`< 3 K`)** | **7. STARVED EVAP LOAD** (blocked filter/fan/water flow) or blown reeds! | **8. TXV stuck wide / loose un-lagged bulb** (high LP, cool Td) | **9. SEVERE OVERCHARGE** (capillary unit, sky-high head + frosted suction) |

## Testing on site

1. Stabilize steady load **≥ 15 min** before reading.
2. **Emery-clean bare copper, apply thermal paste, clamp `4` or `8 o’clock` under lagging** (15 cm ahead of suction valve; after condenser/receiver ahead of drier)—NEVER aim IR guns at bare copper!
3. Read simultaneous gauges + clamps (**Dew for SH, Bubble for SC** on glide blends!).

## Common faults

| Classic Rookie Mistake | Why It Fools Techs | One-Second Breaker |
| --- | --- | --- |
| **Calling Cell 3 (Plugged Drier) → Cell 1 (Low Gas)** | Both show low LP + high SH + flashing sight glass! | Check **`SC` & Drier ΔT**: undercharge has **low SC**; blocked drier has **high SC + `> 2 K` frost/drop across drier**! |
| **Calling Cell 7 (Blocked Air/Water) → Low Gas** | Both drop LP gauges! | Check **`SH`**: low gas runs high dry `SH`; dead airflow crashes **`SH` near `0 K` with frosted suction**! |
| **Charging Receiver Systems to `6 K SC`** | Receiver bleeds condenser subcooling cleanly | Check **full clear sight glass + receiver level** instead! |

> [!INTERVIEW]
> **Say it on site (20 s):**
> "Using `SH = T_suction − SST` and `SC = SCT − T_liquid`, High SH + Low SC proves true undercharge; High SH + High SC (with a temperature drop across the drier) proves a liquid-line restriction; and Low LP with near-zero SH proves poor evaporator airflow or water flow flooding back—NOT low gas."

## Memory hooks

- *High SH + Low SC = Undercharge; High SH + High SC = Blocked Drier; Low SH + Low LP = Airflow/Water Failure!*

| Region | Measurement Standards |
| --- | --- |
| **New Zealand** | NZ practical assessments strictly reject bare-copper IR shooting—insulated pipe-clamp thermocouples + digital Dew/Bubble P–T manifolds are mandatory[^2]. |

[^1]: Emerson / Sporlan *TXV Superheat, Subcooling & 9-Cell Matrix Diagnostics*.
[^2]: ASHRAE Handbook — Refrigeration & Testo/Fieldpiece Digital Commissioning Standards.
