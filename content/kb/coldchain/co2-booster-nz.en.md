---
title: New Zealand Transcritical CO₂ (R744) Booster Racks & High-Pressure Safety
summary: Trace NZ supermarket R744 Booster architecture (LT → MT → 90–105 bar Gas Cooler → HPV → Flash Tank → FGBV), respect 31.1 °C transcritical decoupling & 5.18 bar dry-ice triple points, and enforce CO₂ plantroom alarms!
---
## In plain English

Driven by NZ ETS carbon pricing, supermarkets across New Zealand run **R744 ($\text{CO}_2$) Transcritical Booster Racks**—pushing `90–105 bar` supercritical gas through roof **Gas Coolers**, throttling via **HPVs** into **Flash Tanks**, venting flash gas through **FGBVs**, and linking `-30 °C` LT with `-8 °C` MT cases cleanly on one rack[^1]!

> [!DANGER]
> **Three Lethal CO₂ Rules:**
> 1. **Standing R744 sits at `~57 barG` at just `20 °C`!** NEVER crack valves or fittings under pressure—use `140–160 bar`-rated CO₂ gauges ONLY!
> 2. **NEVER liquid-charge below the `5.18 bar abs` (`~4.2 barG` / `-56.6 °C`) Triple Point!** Instant **solid dry ice** blocks pipes and explodes trapped liquid sections!
> 3. **Fixed CO₂ Gas Detection & Mechanical Exhaust:** CO₂ is odourless and `1.5×` heavier than air—verify gas alarms clear from outside BEFORE entering plantrooms or walk-in boxes[^2][^3]!

## How it works

### Why Condensers Become "Gas Coolers" Above `31.1 °C` (`73.8 bar`)[^1]

- **Cool / Night Subcritical (`< 20 °C` ambient):** R744 condenses normally into liquid below `73.8 bar`.
- **Warm Summer Transcritical (`> 25–30 °C` ambient):** Above critical `31.1 °C / 73.8 bar`, CO₂ NEVER condenses! Temperature decouples from pressure inside the **Gas Cooler**—so the electronic **High-Pressure Valve (`HPV`, e.g. Danfoss CCMT)** modulates `75–105 bar` dynamically against `T_gc_out` to hold peak COP (`NOT subcooling!`)[^1]!

### Four-Stage R744 Supermarket Booster Flow[^1]

1. **LT Compressors (`-30 to -32 °C` / `~14 bar`):** Pump freezer loads into the **MT suction header (`-8 °C` / `~27 bar`)** via a desuperheater.
2. **MT Compressors (`27 bar` → `50–105 bar`):** Pump combined `LT discharge + MT cases + flash bypass` up to the roof Gas Cooler.
3. **HPV & Flash Tank (`~35–40 bar` / `0 to +5 °C`):** Throttles supercritical CO₂ into liquid + flash vapour.
4. **Flash-Gas Bypass Valve (`FGBV`):** Bleeds top vapour smoothly back to MT suction holding Flash Tank pressure steady while bottom 100% liquid feeds every MT & LT case [[inv.eev|EEV]]!

> [!INTERVIEW]
> **Say it on site (20 s):**
> "Above 31.1 °C, CO₂ runs transcritical—no condensing happens in the roof Gas Cooler, so the HPV tracks gas-cooler outlet temperature to optimize COP pressure while the Flash Tank separates pure liquid for store cases and the FGBV regulates tank pressure back to MT suction. Below 5.18 bar abs CO₂ turns straight into dry ice—so always vapour-charge above ~7 bar before adding liquid, and respect plantroom CO₂ alarms!"

## Key figures

| R744 Rack Zone | Normal Operating Envelope | Max Design (`PS/MAWP`) | Control / Safety Feature | Source |
| --- | --- | --- | --- | --- |
| LT Suction | `~13–15 barG` (`-30 °C`) | `30–45 bar` | Desuperheater ahead of MT | Bitzer CO₂[^1] |
| MT Suction | `~25–28 barG` (`-8 °C`) | `45–60 bar` | Receives LT & FGBV flow | Danfoss CO₂[^1] |
| **Flash Tank** | `~35–40 barG` (`0 to +5 °C`) | `45–60 bar` (`PSV ~48 bar`) | Twin PRVs + UPS Backup Condensing Unit | AS/NZS 5149[^2] |
| **Roof Gas Cooler** | **`50–105 barG`** | **`120–130 bar`** | Optimal `P_gc` governed by **`HPV` + `Sgc`** | Danfoss CO₂[^1] |

## Testing on site

1. **Read R744-Rated Sensors / 150-Bar Gauges ONLY:** Standard 40 bar HFC manifolds burst cleanly on CO₂ high sides! Compare screen `T_gc_out` against calibrated pipe clamps (dried thermowell paste lags `Sgc`, spiking Flash Tank pressure!).
2. **Audit `HPV` & `FGBV` Tracking:** Rising Flash Tank approaching `48 bar` PSV with `HPV` hunting? Inspect dirty roof Gas Cooler fins (Approach `> 3 K`), `Sgc` lag, and high-pressure strainer `ΔT` BEFORE blaming CCMT coils!
3. **Check Outage Backup Unit (`Aux Condensing Unit + UPS`):** Ensures blackouts don’t blow `45–60 bar` Flash Tank PRVs losing store gas overnight!

## Common faults

| Symptom | Cause | Fix |
| --- | --- | --- |
| Gas cooler races to `115 bar` afternoon trip | Dust-matted Gas Cooler, failed EC fan, dry `Sgc` thermal paste, pinched `HPV` | Clean fins, re-paste `Sgc`, verify `HPV` pulses & strainer |
| Gauge freezes zero adding liquid after vacuum | Charged liquid below `5.18 bar abs` triple point → **solid dry ice plug!** | Warm & wait to sublimate; **vapour-charge cleanly `> 7 barG` FIRST!** |
| Flash Tank PRV pops white plume | Dead blackout Backup CU or stuck shut `FGBV` | Test UPS/Backup CU, check `FGBV` stepper, replace popped PRV |

## Memory hooks

- *`31.1 °C` crosses transcritical; `HPV` tunes Gas Cooler pressure, `FGBV` holds Flash Tank steady; NEVER liquid-charge below `5.18 bar abs` dry-ice triple point!*

> [!NZ]
> Always match NZ site zoning, rated pipe pressure classes (`LT/MT/HP`), calibrated CO₂ gas alarms, and emergency muster rules per **AS/NZS 5149**[^2][^3]—NEVER enter alarming CO₂ plantrooms without breathing clearance!

[^1]: Danfoss *CO₂ Transcritical Booster Application Guide* & Bitzer CO₂ Engineering Manuals.
[^2]: AS/NZS 5149 Refrigerating Systems & Heat Pumps (CO₂ Gas Detection & Pressure Relief).
[^3]: GB/T 9237 / ISO 5149 Safety and Environmental Requirements for Refrigerating Systems.
