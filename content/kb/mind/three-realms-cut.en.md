---
title: Air/Water → Electrical → Gas Three-Realms Order
summary: Keep Air & Water first, Electrical & Controls second, and Gas last—ending the bad habit of blindly adding refrigerant.
---
## In plain English

Roughly 80% of "poor cooling", "HP trip", or "LP trip" call-outs aren’t refrigerant faults at all. Always cut the problem cleanly in order: **Air & Water first → Electrical & Controls second → Refrigerant last**[^1]!

## How it works

A cooling machine is simply a heat conveyor: evaporator absorbs heat from air or chilled water, compressor pumps pressure up using electricity, and condenser dumps heat into outdoor air or tower water. **Whenever Air or Water stalls, pressure gauges imitate low or excess gas:**

1. **Realm 1: Air & Water (Heat Exchanger Load & Rejection)**
   - **Evaporator starvation** (choked filters, slipping blower belts, shut dampers, cavitating CHW pump, blocked Y-strainer, scaled barrel): low heat pickup drops suction pressure into **LP / Freeze alarms** and coats suction headers in white frost. Dumping gas in now causes liquid slugging!
   - **Condenser starvation** (tripped tower fan, dead CW pump, lint-matted fins, hot-air recirculation): trapped heat rockets head pressure and motor amps into **HP lockout**. Bleeding gas out ruins a healthy charge!
2. **Realm 2: Electrical & Controls**
   - Once air/water flows and ΔT pass cleanly, verify balanced 3-phase supply, phase rotation, safety chain continuity ([[mind.half-split-search]]), VSD frequency caps, and accurate probes ([[mind.cross-verify]]).
3. **Realm 3: Refrigerant & Oil**
   - ONLY after Realms 1 and 2 pass cleanly should manifold gauges leave the van ([[mind.cost-irreversible-gate]]) to calculate SH, SC, and charge weight.

> [!TIP]
> Every time you connect gauges, you risk refrigerant loss, air entry, or loose Schrader cores. If you haven’t cleared Air, Water, and Electrics, keep your gauges in the bag!

## Key figures

| Realm | Fast Field Metric | Healthy Benchmark | Classic Misdiagnosis Trap |
| --- | --- | --- | --- |
| **Airside** | Supply/return air ΔT & coil face velocity | `8–14 K` across cooling coil; clear un-frosted fins | Half airflow drops LP straight into "low-gas" lookalike |
| **Waterside** | Barrel / condenser water ΔT | Standard `4–6 K` (check `Q = 4.18 × ṁ × ΔT`) | `>7 K` = choked water flow; `<2 K` = scale or bypass |
| **Electrical** | 3-phase voltage & RLA clamp balance | Volts `< ±5%`; amp unbalance `< 5%` | Half amps at normal head = unloaded/bypassing compressor |
| **Refrigerant** | Suction SH & liquid SC | SH `5–8 K`, SC `4–7 K` ([[ref.sh-sc-matrix]]) | SH/SC only speak truthfully once Air/Water/Power are healthy! |

## Testing on site

1. **Air Check (1 min):** Inspect return filters & coil clarity, check vane airflow, flashlight belts for glaze/slip, and prove fan spin direction (backwards centrifugal wheels move ~30% air at low amps!).
2. **Water Check (1 min):** Read pump head ΔP vs pump curve, measure CHW/CW in/out ΔT with matched probes, and check Y-strainer ΔP + flow-switch proof ([[chiller.hydronics-flow]]).
3. **Electrical Check (2 min):** Read 3-phase line volts, clamp compressor/pump/fan running amps vs `RLA`, read fault history and drive Hz ([[ts.method]]).
4. **Gas Check (Last 10 min):** Fit low-loss gauges + pipe clamps cleanly to compute SH & SC.

## Common faults

| Symptom | Rookie Mistake | Three-Realms Fix |
| --- | --- | --- |
| RTU trips LP with frosted suction | Weigh in 2 kg R410A | Realm 1: **Blocked return filter or snapped fan belt** — swap & clean in 10 min |
| Water chiller trips afternoon HP | Vent refrigerant | Realm 1: **Blocked CW Y-strainer or tower belt slip** (CW ΔT `9 K`) |
| Coolroom iced solid & warm | Wind TXV open | Realm 1: **Dead defrost heater or drifted Pb2 probe** icing airflow shut |
| VRF trips HP in 30 s | Recover charge thinking overcharged | Realm 2: **Dead outdoor BLDC fan** — zero condenser airflow |

> [!INTERVIEW]
> **Say it on site (20 s):**
> "I always stick strictly to Air & Water → Power & Controls → Gas. If suction pressure looks low, I verify clean filters, fan belts, airflow, water ΔT, and compressor load current first—never touching refrigerant gauges until heat transfer and electrical drive both check out clean."

## Memory hooks

- *Blocked air and starved water make gauges tell lies—clear Realms 1 & 2 before touching gas.*

| Jurisdiction | Workflow & Regulatory Expectations |
| --- | --- |
| **New Zealand** | Commercial PM & breakdown sheets require filter, belt, airflow, and water ΔP/ΔT checks logged BEFORE opening refrigerant circuits; topping up leaking systems without finding/fixing leaks breaches NZ refrigerant compliance[^2]. |
| **China** | GB 50243 requires balancing air and water flow ahead of chiller refrigeration commissioning[^2]. |

[^1]: ASHRAE Guideline 0 Commissioning & Commercial HVAC "Airside–Waterside First" Diagnostic Standard.
[^2]: NZ AS/NZS 5149 Refrigerant Compliance & GB 50243 HVAC Acceptance Code.
