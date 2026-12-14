---
title: POE Oil Moisture Acidification, Suction Riser Oil Traps & Oil-Loss Prevention
summary: Never mix MO vs POE/PVE oils, seal hygroscopic POE cans within 2 hours (moisture hydrolyzes to acid copper-plating!), build compact P-traps every 5–6 m rise, and enforce 6–12 h preheat!
---
## In plain English

Refrigerant isn’t the only fluid circulating—compressor oil rides out on discharge gas and relies on suction gas velocity to haul it home! **Hygroscopic POE oil turns wet air into acid that copper-plates bearings dead**, vertical suction risers over **5–6 m** need compact **P-traps**, and cold startups need preheat + pump-down[^1][^2]!

## How it works

### Oil Compatibility[^1]

- **Mineral Oil (MO):** R22 / Ammonia ONLY (**immiscible with HFCs**—coats R410A evaporators!).
- **POE / PVE:** Mandatory for R410A, R134a, R404A, R448A, R32 (heavy POE/PAG for CO₂).

### POE’s Fatal Flaw: Moisture → Hydrolysis → Acid → Copper Plating

POE absorbs moisture **10–20× faster** than mineral oil! Half an hour open in humid plantrooms triggers irreversible **ester hydrolysis** (vacuum pumps CANNOT pull hydrolyzed acid out!). Organic acids dissolve pipe copper and electroplate a shiny red copper film onto hot valves, bearings, and windings (**Copper Plating**) until compressors seize!

### Oil Return Velocity, P-Traps & Cold Migration

Suction risers need `≥ 6.0–8.0 m/s` upward velocity (`≥ 3.5–4.0 m/s` horizontal sloping 1% toward compressor)[^2]. When evaporators sit `> 5–6 m` below compressors, fit **compact P-traps** at bottom and every 5–6 m so gas velocity lifts oil slugs smoothly without flooding!

## Key figures

| Parameter | Compliance Standard | Failure Risk |
| --- | --- | --- |
| **Fresh POE Moisture** | `< 50 ppm` sealed (`< 100 ppm` running) | Hydrolysis → strong acid → copper plating |
| **Min Gas Velocity** | Horizontal `≥ 3.5–4.0 m/s`; Riser `≥ 6.0–8.0 m/s` | Oil pools in evaporator; sump drops empty |
| **Suction Riser Traps** | Compact P-trap at base + **every `5–6 m` rise** | Oversized deep traps cause periodic oil slugging |
| **Horizontal Slope** | `1%` (`10 mm/m`) pitching toward compressor | Prevents reverse drain-back off-cycle |
| **Crankcase Preheat** | Oil `≥ 10 K` warmer than ambient (`6–12 h`) | Cold-start violent oil foaming ([[comp.crankcase-heater]]) |

## Testing on site

1. **Three-Check Oil Sample:** Clear pale straw = healthy; dark brown/burnt = overheated; milky = water; **Acid Test Kit turns yellow/red = strong acid** (MUST flush + fit suction burnout drier + re-test at 48 h!).
2. **Watch Sight Glass on Cold Start:** Violent white champagne foam dropping glass to zero proves dead sump heater or skipped preheat!

## Common faults

| Symptom | True Cause | Fix |
| --- | --- | --- |
| Trips oil ΔP early then sight glass refills slowly later | Oversized vertical riser lacking P-traps / low VSD gas speed | Size double-riser or fit compact P-traps every 5–6 m |
| Piston compressor seizes 6 months post-swap with shiny copper plates | Left POE drum uncapped overnight or weak vacuum | Scrap old oil/driers, use sealed 1 L cans, `< 500 µm` deep vac |
| Morning oil trip or broken reeds | Open crankcase heater without Pump-Down | Replace [[comp.crankcase-heater]] & enable [[coldchain.pumpdown-cycle]] |

> [!INTERVIEW]
> **Say it on site (20 s):**
> "POE oil sucks up humidity 10–20× faster than mineral oil, hydrolyzing into acid you can’t vacuum out—which copper-plates valves and windings until burnout. I use sealed 1 L oil cans, acid-test any suspect system, fit compact P-traps every 5–6 m on vertical suction risers, and keep sump heaters energized 6–12 h ahead of startups."

## Memory hooks

- *Seal POE tight or bin it; compact P-traps every 5–6 m upward; slope horizontal suction 1% toward compressor; heat sump +10 K!*

> [!NZ]
> NZ supermarkets widely fit **Double Suction Risers** for part-load rack oil velocity and enforce **small 1 L sealed POE cans** (scrapping any bottle left un-blanketed > 2 hours) alongside mandatory Acid Test Kit proof on warranty swaps[^2].

[^1]: Emerson Copeland *Lubricants for HFC Refrigerants* & Bitzer Oil Compatibility Guides.
[^2]: ASHRAE Handbook — Refrigeration (Oil Traps, Double Risers & Velocities).
