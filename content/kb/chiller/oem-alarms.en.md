---
title: Carrier TouchPilot, McQuay & OEM Chiller Alarms & Reset Discipline
summary: Decode Carrier 30XA/XW codes (10001 Freeze, 10008 High SH, 10014 Safety Loop, 10037 High Condenser, 10067 Oil ΔP, 15001 NTC), snapshot before clearing, and NEVER spam Manual Reset!
---
## In plain English

When a commercial chiller locks out, it just saved a six-figure asset—**NEVER hit Manual Reset repeatedly without pulling the Alarm Snapshot first**! Decode **Carrier TouchPilot (`10001 / 10008 / 10014 / 10037 / 10067 / 15001`)**, **McQuay**, and standard OEM codes cleanly, locate the exact physical culprit, and reset ONCE after proving safe!

> [!DANGER]
> **#1 Chiller Destroyer: Blindly Spamming Manual Reset!** Freeze lockouts (`10001`), Low Oil ΔP (`10067`), and Safety Chain trips (`10014`) lock out deliberately—slamming Reset twice onto a cracked barrel or cold foaming screw sump hydro-locks or seizes bearings permanently! **NEVER reset any critical lockout without physical proof!**

## How it works

### Warning (Auto-Reset) vs Hard Lockout (Manual Reset)[^1][^2]

- **Auto-Reset:** Minor transient retries (up to OEM limit inside 30 min before escalating to Lockout).
- **Manual Lockout:** High condenser, evaporator freeze, low oil ΔP, INT69 PTC overheat, phase loss, VSD fault—requires root-cause inspection & password reset!

### Carrier 30XA / 30XW (`TouchPilot / Pro-Dialog`) High-Frequency Codes[^1]

| Carrier Code | Meaning | First Physical Checks |
| --- | --- | --- |
| **`10001 / 10002`** | **Circuit A/B Freeze / Low SST** | **CRITICAL!** Check barrel ΔP flow ([[chiller.hydronics-flow]]), LWT NTC calibration, pinched EEV, low charge! |
| **`10008`** | **High Superheat** | EEV stepper wiring ([[inv.eev]]), shut LLSV, plugged drier, low gas |
| **`10014`** | **Customer Safety Loop Open** | Series E-stop, **manual mechanical HP button**, aux flow, phase relay ([[ctrl.pressure-switch]]) |
| **`10037`** | **High Condenser Pressure** | Run **Condenser Approach** ([[chiller.approach-temp]])—tower/CW flow vs tube scale / shut valve! |
| **`10067 / 10068`** | **Low Oil Pressure Diff** | Oil filter `ΔP`, optical level, cold winter CW head, **12 h sump preheat** ([[chiller.screw-capacity-oil]]) |
| **`15001 / 15002`** | **CHW Enter / Leave NTC Fault** | Unplug & ohm-test NTC vs chart ([[sens.ntc]]), check rodent bites / damp pins |

### Quick Cross-Reference (`McQuay MicroTech / Generic PLC`)

- **Water Flow Loss (`E06/E07`):** Check pump Y-strainer, snapped paddle, butterfly actuator proof.
- **Phase Fault (`E01/E02`):** Balanced 400 V phase check & rotation (NEVER jumper phase relay!).
- **HP / LP (`E03/E04`):** Check green/red **mechanical reset button** right on the compressor switch!
- **Oil ΔP / Overload:** Oil filter ΔP, floodback, INT69 `T1–T2`, Y–Δ timer!

## Key figures

| Discipline Gate | Site Standard | Mistake Consequence | Source |
| --- | --- | --- | --- |
| **Alarm Snapshot** | Photo pre-trip `HP/LP/Oil ΔP/Amps/EXV%` **BEFORE Reset** | Clearing logs erases crucial failure proof | Carrier Manual[^1] |
| Mechanical HP Button | Physically press green/red button on body | HMI Reset clears software ONLY while hardware stays latched open! | [[ctrl.pressure-switch]] |
| NTC Offline Test | `5 kΩ / 10 kΩ @ 25 °C` per OEM curve | Condemns innocent display boards | [[sens.ntc]] |
| **Hard Lockout Reset Cap** | **NEVER blind-reset `> 1×` without proving root cause** | Seizes screw rotors or floods barrels | Safety code[^3] |

## Testing on site

1. **3-Minute Snapshot Audit:** Snap phone photos of `Alarm History → Snapshot` BEFORE clearing anything (`10037` trip with cool `30 °C` leaving CW + `55 °C SCT` instantly convicts scaled tubes or shut discharge valve!).
2. **`10014` Series Loop Voltage Walk:** Clip black lead on `24 V COM`; step red lead cleanly across E-stop → CHW flow → CW flow → Mechanical HP → `INT69` (`24 V IN / 0 V OUT` nails the open device in 60 s!).

## Common faults

- **Chiller stays stuck on `10014` even after clearing touch screen & fixing towers:** Mechanical **Manual-Reset HP Switch** beside the compressor terminal box popped open too—press its red/green reset pin until it clicks cleanly!
- **`15001` probe intermittent:** Rodent-nicked sheath in wet pump-room trench or green corroded PCB plug.
- **Bridging `10014` overnight "to save hotel event":** Guarantees burst chiller barrels on unattended pump trips!

> [!INTERVIEW]
> **Say it on site (20 s):**
> "First rule on OEM chiller alarms is NEVER mash Manual Reset blindly—photograph the Alarm Snapshot first. Carrier `10001` Freeze checks real barrel ΔP flow and low SST; `10014` walks the 24 V safety chain plus the mechanical HP reset button; `10037` runs Condenser Approach; `10067` checks oil filter ΔP, level, cold CW head, and 12-hour preheat; `15001` ohm-tests the CHW thermistor off-line."

## Memory hooks

- *Snapshot before Reset; `10001` Freeze, `10014` Safety Chain (+ mechanical pin!), `10037` Approach, `10067` Oil ΔP, `15001` NTC!*

> [!NZ]
> Never bridge a safety interlock to keep the plant running or reset a lockout blindly. Record controller model, event time, readings and verification. Follow site procedures for isolation and verification before maintenance.[^1][^4]

[^1]: Carrier 30XA / 30XW *TouchPilot & Pro-Dialog IV Controls Alarm Codes Manual* (`10001–15002`).
[^2]: McQuay *MicroTech II / III Chiller Controller Alarm Reference*.
[^3]: GB/T 18430.1 Safety Lockout & Reset Requirements.
[^4]: WorkSafe NZ, Keeping workers safe with machine lockouts. https://www.worksafe.govt.nz/topic-and-industry/machinery/keeping-workers-safe-with-machine-lockouts/
