---
title: Seasonal Chiller Plant PM & Compliant Bilingual Service Reporting
summary: Execute Winter Drain-Down/Glycol protection and Spring 6-Step Startup (12 h preheat, unplugged 500 V Megger, torque + FLIR, strainer flush, PRV tags & 30-min baseline log) with auditable NZ job sheets!
---
## In plain English

Proper seasonal **Preventative Maintenance (PM)** isn’t blowing dust off control panels and ticking *"All OK"*—it’s a disciplined engineering loop: **drain or refractometer-glycol protect for winter; preheat 12 h, unplug electronics before 500 V Meggering, torque & IR-scan switchgear, flush Y-strainers, test flow switches, and record a 30-min full-load Baseline** on auditable service reports!

> [!DANGER]
> **SPRING MEGGER RED LINE: NEVER apply `500/1000 V DC` onto connected VSDs, IPMs, soft-starter SCRs, DDCs, or EEVs!** Disconnect main motor/compressor leads COMPLETELY clear of drives & electronics under [[safe.loto]] before pressing Test ([[meter.megger]]), and discharge windings afterwards!

## How it works

### Spring Startup Six-Step Engineering Checklist[^1][^2]

1. **12-Hour Sump Preheat:** Energize heaters ONLY for **`8–12 h`** (`Oil ≥ Ambient + 10 K`, [[chiller.screw-capacity-oil]]).
2. **Unplugged 500 V Motor & Compressor IR:** Isolate VSDs/PCBs completely; test `≥ 2 MΩ` min (**`≥ 20 MΩ` crisp**, [[comp.winding-test]]), then discharge cleanly!
3. **Switchgear Torque & 30-Min Thermal Scan:** Torque main contactor/isolator lugs dead; scan loaded phases after 30 min (`> 10–15 K` phase skew = immediate lug repair!).
4. **Waterside Flush & Flow-Switch Trip Test:** Clean towers & all **Y-strainers**, log barrel `ΔP`, and **physically throttle flow to prove switch opens `< 3 s`** ([[chiller.hydronics-flow]])!
5. **PRVs & Safety Calibrations:** Verify annual relief-valve tags/seals (`1–5 yr` per code), mechanical HP cut-outs, and probe ice-slush/comparator accuracy!
6. **30-Minute Steady Baseline Log:** Record `Approach ΔT`, `SH/SC`, water `ΔT/ΔP`, `RLA`, and oil `ΔP` as next summer’s benchmark!

### Winter Shutdown Layup (Cold Regions)[^1][^3]

- **Full Drain & Air Blow-Down:** Shut isolation butterflies, pull ALL lowest evaporator/condenser head drain plugs & top air vents, blow tubes dry with clean air, drain tower basins, slacken V-belts, **hang all pulled drain plugs onto panel handles + tag `"SYSTEM DRAINED — DO NOT START"`**!
- **Glycol Alternative:** If live standby required, dose inhibited glycol verified on a **refractometer** + keep trace heating active!
- **Positive-Pressure Gas Check:** Pump down into condensers/receivers leaving positive standby pressure and sweep seals with an electronic leak detector before locking main breakers!

## Key figures

| Seasonal PM Gate | Site Standard | Pass / Action Rule | Source |
| --- | --- | --- | --- |
| Sump Preheat | **`≥ 12 h`** ahead of start | Oil **`≥ +10 K`** over ambient/SST | GB 50274[^2] |
| `400 V` Unplugged IR | **`500 V DC`** (`1000 V` @ 690 V+) | `≥ 2 MΩ` floor (`≥ 20 MΩ` ideal); drives disconnected! | AS/NZS 3000[^4] |
| Panel Thermal Spread | Phase lugs `< 5 K` spread | **`> 15 K` hot lug** → isolate, trim & re-lug! | Preventive specs[^2] |
| PRV Relief Valves | **Annual seal/date audit** | Damaged lead seal or weeping → replace | AS/NZS 5149[^3] |
| Spring Baseline | **30 min steady load** | `Approach`, `SH/SC`, `ΔT/ΔP`, `RLA`, `Oil ΔP` | ASHRAE 180[^1] |

## Testing on site

### Auditable Commercial Service Report Fields (ANZSCO 342111 / Simpro Standard)[^3][^4]

Never write `"Unit running fine"`—log hard numbers every time:

| Service Report Field | Actual Quantified Entry Example |
| --- | --- |
| **`LOTO & Isolation / Prove-Test-Prove`** | Personal padlock #14 on MSB isolator; Fluke T6 proved `232/402 V` → `0.0 V` → `232/402 V` |
| **`Pre-Start Crankcase Heater & Oil Level`** | Energized 12 h (`Sump 38 °C` vs `19 °C` amb); sight glass clear `2/3` |
| **`Insulation Resistance (500 V DC)`** | Disconnected from VSD: Comp `L1/L2/L3–E = 185 MΩ`; CHWP-1 `92 MΩ` (PASS) |
| **`Terminal Torque & Thermal Scan`** | Main lugs torqued to spec; 30-min peak thermal `39 °C` balanced |
| **`Baseline Thermal & Hydronic Log`** | CHW `11.8→7.0 °C` (`ΔP 52 kPa`); CW `30.5→35.2 °C`; `Cond Approach 2.1 K`; `SH 6.2 K / SC 5.4 K`; `142/140/143 A` |
| **`Refrigerant Log (AS/NZS 5149)`** | Electronic leak sweep negative; `Added / Recovered: 0.0 kg` |

## Common faults

- **Spring startup flood:** Forgot to refit winter drain plugs (why tying plugs onto panel door handles saves flooding plantrooms!).
- **Blown VSD on Spring Megger:** Tech Meggered motor terminals straight into a connected drive!
- **Blank `"OK"` tick-sheets:** Leave zero baseline `Approach` data to diagnose July afternoon HP trips!

> [!INTERVIEW]
> **Say it on site (20 s):**
> "Seasonal PM isn’t wiping panels—in autumn we drain barrels completely and hang plugs on the starter handle (or refractometer-test glycol); in spring we run 12-hour sump preheat, isolate VSDs completely before 500 V Meggering motors, torque & thermal-scan lugs, flush Y-strainers, trip-test flow switches, and record full 30-minute baseline Approach, SH/SC, ΔP, and RLA figures on the job sheet."

## Memory hooks

- *Hang winter drain plugs on the door handle; preheat 12 h; unplug VSDs BEFORE 500 V Meggering; log real numbers, NEVER just "OK"!*

> [!NZ]
> For NZ sites check the building’s compliance schedule, specified systems, contract and OEM instructions. Use ASHRAE 180 as a maintenance reference. Verify scope, licensing, supervision, suitability and record requirements before disconnection or insulation testing. A trade title alone gives no permission.[^3][^4]

[^1]: ASHRAE Standard 180 Inspection and Maintenance of Commercial Building HVAC Systems.
[^2]: GB 50274 / GB 50736 Chiller Seasonal Commissioning & Maintenance Rules.
[^3]: AS/NZS 5149.4 Annual Safety & Refrigerant Logbook Requirements.
[^4]: EWRB, Supervision. https://www.ewrb.govt.nz/licences/licence-information/supervision/
