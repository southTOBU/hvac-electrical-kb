---
title: Air Handling Unit (AHU) Controls & Safety Interlocks
summary: Master modulating CHW valve PI loops, OA/RA/EA economizer dampers, inverted filter-vs-fan DPS logic, hardwired coil freeze stats, and zero-airflow duct heater trips!
---
## In plain English

An **AHU (Air Handling Unit)** is the giant commercial lung serving hotel lobbies, theatres, and office floors—mixing outside and return air, filtering dust, heating/cooling across hydronic coils, and pushing air via VSD blowers. One AHU drawing demonstrates every [[bas.ddc|DDC]] I/O point plus hardwired coil freeze protection[^1][^2]!

> [!DANGER]
> Large negative-pressure AHU blower doors slam or suck operators onto spinning belts & wheels! Isolate, apply [[safe.loto]] on the local panel, and WAIT for heavy centrifugal wheels to coast completely to `0 RPM` BEFORE unlatching plenum doors!

## How it works

Trace air left-to-right across standard AHU instrumentation ([[sens.signals]])[^1][^2]:

```text
Outside Air ──► [OA Damper (AO/DO)] ──┐
                                      ├──► [Pre/Bag Filters + Filter DPS1 (DI)] ──► [Freeze Stat FS (Hardwire+DI)]
Return Air  ──► [RA Damper] + [RA T/RH/CO2 (AI)] ┘                                         │
                (Exhaust EA Damper)                                                        v
To Zones    ◄── [Supply T/RH (AI)] ◄── [Supply Fan VSD (DO/AO) + Proof DPS2 (DI)] ◄── [CHW Coil + Mod Valve (AO)]
```

### Five Core AHU Loops & Hardwired Interlocks[^1][^2]

1. **Supply/Return Temp PI Loop (`0–10 V` Modulating Valve):** CAV units track Return Air `T_RA`; VAV units hold constant `~13–14 °C` Supply Air `T_SA`, opening 2-way CHW valves wider via `0–10 V` as cooling demand climbs.
2. **Damper Sequence, CO₂ Demand & Economy Cycle:** **MUST prove OA/RA dampers open BEFORE starting the blower** (starting against shut dampers collapses sheetmetal plenums!). Above `800–1,000 ppm CO₂`, DDC cracks OA wider; in cool `16 °C` spring/autumn weather, **Economizer** swings OA to `100%` for free cooling!
3. **Two Opposite Air Differential Switches (`DPS1` vs `DPS2`):**
   - **Filter Dirty `DPS1` (across filter):** Clean = open; clogged past `150/250 Pa` = **CLOSED (`Alarm ONLY`)**—keeps fan running!
   - **Fan Airflow Proof `DPS2` (across fan):** Stopped = open; spinning fan builds pressure = **CLOSED (`Healthy Proof`)**—catches snapped fan V-belts while motor still spins!
4. **Hardwired Freeze Stat (`FS`, `2–5 °C`):** Serpentine capillary across coil face trips hardwired NC contacts dropping supply fan, snapping spring-return OA shut, and driving HHW valve **100% OPEN** independently of DDC!
5. **Duct Electric Heater Interlocks:** Series chain requires Fan Run Aux + **Airflow Proof `DPS2`** + Auto High Limit (`70 °C`) + Manual High Limit (`95–120 °C`) + **60–120 s Fan Off-Delay Post-Purge** ([[ctrl.relay]])!

## Key figures

| AHU Device | Point Type | Typical Site Spec | Source |
| --- | --- | --- | --- |
| Supply / Return T, RH | `AI` (`NTC/Pt1000/4–20 mA`) | Comfort RA `22–24 °C`, `40–65% RH` | Design stds[^1] |
| Modulating CHW/HHW Valve | `AO (0–10 V)` + `AI (fb)` | Spring-return close / hold on power loss | BMS stds[^2] |
| Filter `DPS1` | Dry `DI` | Pre `120–180 Pa`; Bag `200–300 Pa` (close = dirty) | Ops practice |
| Coil Capillary `FS` | Hardwired NC + `DI` | **`2–5 °C`** (stops fan, closes OA, opens HHW) | Design stds[^1] |

## Testing on site

1. **Silicone Tube Polarity Check on `DPS` Switches:** Air flows HIGH → LOW pressure! Filter `DPS1` puts `+ (High)` UPSTREAM & `− (Low)` DOWNSTREAM; Fan proof `DPS2` puts `+` at **fan discharge** & `−` at **fan suction**! Reversing tubes pins the diaphragm backwards forever!
2. **CHW Valve Leaks Past `0 V` Shut Command:** Confirm `0.0 V` at actuator AND actuator shaft on `0%`—if downstream coil pipe still sweats cold `7 °C` water, brass seat erosion/slag prevents closing; isolate valves to repair body!

## Common faults

Airflow alarm active? Check physical fan rotation, belts, AND `DPS` hose alignment before trusting BMS—stopped blowers naturally show `0 Pa` clean filter ΔP! Re-test at full design airflow confirming Freeze & Fire/Smoke interlocks afterwards.

## Memory hooks

- *Open dampers BEFORE starting fans; Filter `DPS` closes dirty while Fan `DPS` closes healthy; `+` goes UPSTREAM on filters and DISCHARGE on blowers!*

[^1]: GB 50736 / ASHRAE Commercial AHU Instrumentation, Freeze & Heater Safety Interlocks.
[^2]: GB 50314 / Smart Building Automation AHU Point Schedules.
