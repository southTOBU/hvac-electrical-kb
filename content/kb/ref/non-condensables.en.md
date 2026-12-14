---
title: Non-Condensable Gases (Air/N₂) — Static Equilibrium P–T Proof
summary: After equalizing coils/water off-cycle to ambient temp, any gauge saturation temp sitting > 2–3 K above true ambient proves non-condensable air/nitrogen—recover to Contaminated cylinder and triple-evacuate!
---
## In plain English

Trapped air or nitrogen **never condenses inside HVAC condensers**—sending head pressure needles jittering violently (`flutter`) and spiking discharge temps! Let the plant equalize completely off-cycle: **if gauge saturation temp sits `> 2–3 K` above ambient/water temp, Dalton’s Law proves trapped non-condensables 100%!**[^1]

> [!WARNING]
> **NEVER "top-purge air" off condenser service valves straight into the atmosphere!** It fails to clear all air, ruins zeotropic blend ratios, and breaches strict NZ & national refrigerant venting laws ([[mind.cost-irreversible-gate]])!

## How it works

1. **Dalton’s Partial-Pressure Pile-Up:** `P_total = P_refrigerant + P_air` traps `2–6 bar` of uncondensable air in top condenser tubes, insulating heat transfer (`high Approach`) and driving amps/Td through the roof[^1]!
2. **The Fake High-Subcooling Trap:** Elevated `P_total` inflates apparent `SCT`, making `SC = SCT − T_liq` read `10–14 K`—fooling techs into venting refrigerant out of a starving circuit!
3. **Standstill Proof:** Off-cycle, refrigerant settles cleanly at ambient P–T (`15.9 barG` @ `26 °C` R410A)—ONLY trapped non-condensable air keeps pushing static pressure higher (`e.g. 21.8 barG`)[^1][^2]!

## Key figures

| Metric | Pure Refrigerant | Non-Condensables Present | Note |
| --- | --- | --- | --- |
| **Standstill Offset (`T_sat − T_amb`)** | **`≤ 1.0 K`** | **`> 2–3 K`** (`often +8–12 K!`) | Use **Bubble Point** on glide blends (`R407C / R448A`) |
| **Running Head Needle** | Smooth micro-drift | **Violent high-frequency flutter** | Air pockets slamming condenser header |
| **Water Condenser Approach** | `1.5–3.0 K` | **`> 5 K` despite freshly brushed tubes!** | Check P–T before re-brushing ([[chiller.approach-temp]]) |
| **Target Vacuum** | **`< 500 µm` (`67 Pa`)** | Hold decay `< 800 µm` over 15 min | Mechanical dials NEVER see 500 µm! |

## Testing on site

1. **Running screen:** Watch fluttering HP needle, hot discharge, cool top/hot mid condenser thermal gradient.
2. **Equalized Standstill P–T Test (Conclusive Proof):**
   - Stop compressor ONLY; keep CW pump/tower fan OR outdoor fan blowing **15–30 min** (or sit idle 2+ hours completely uniform!).
   - Measure water/ambient temp cleanly (`T_amb`), read static HP (`T_sat` via Bubble curve), and compare: **`T_sat − T_amb > 2–3 K` proves non-condensables 100%!**
3. **Clean Fix:** Recover tainted charge completely into a labelled **`CONTAMINATED`** bottle → OFN test leaks (check Schrader cores!) → deep vacuum `< 500 µm` ([[craft.deep-vacuum]]) → weigh in virgin liquid charge ([[craft.recovery-charging]])!

## Common faults

| How Air Entered | Mistake | Prevention |
| --- | --- | --- |
| Didn’t bleed hoses hooking up | Pushed hose-full of air straight in | Use low-loss hoses & purge/evac manifold |
| Timed 10 min vacuum without micron gauge | Moisture & air left inside | Fresh oil + remote BluVac/Testo 552 `< 500 µm` |
| Vacuum suction leak | Negative pressure sucked plantroom air in | 1.5× OFN standing test after every repair ([[craft.pressure-test]]) |

> [!INTERVIEW]
> **Say it on site (20 s):**
> "To prove non-condensables without guessing, I stop the compressor while leaving fans or condenser pumps running for 20–30 minutes until everything reaches uniform temperature. Then I match static head pressure against the Bubble P–T table: if saturation reads more than 2–3 K above ambient or water temperature, that excess partial pressure proves trapped air—requiring full contaminated recovery, leak-check, deep vacuum under 500 microns, and weighed virgin charge."

## Memory hooks

- *Equalize temperature off-cycle: sat temp `> 2–3 K` above ambient = trapped air—recover contaminated, leak test, pull `< 500 µm`, weigh fresh liquid!*

| Region | Purge & Recovery Compliance |
| --- | --- |
| **New Zealand** | Strictly forbids atmospheric purging—recover into labelled **`Contaminated / Mixed`** cylinders; low-pressure R123/R514A centrifugal chillers log automatic Purge Unit run-hours on monthly PM sheets[^1][^2]. |

[^1]: ASHRAE Handbook — Refrigeration (Non-Condensable Gas Effects & Purge Unit Diagnostics).
[^2]: AS/NZS 5149 & GB/T 9237 Refrigerant Recovery & Non-Atmospheric-Venting Standards.
