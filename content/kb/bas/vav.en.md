---
title: VAV Systems (Pressure-Independent Boxes, Pitot Sensors & Static Pressure Reset)
summary: Contrast pressure-independent cascade control (outer room temp → inner Pitot ΔP airflow loop!) against oscillating pressure-dependent boxes, check reversed Pitot tubes, and trim AHU duct static reset!
---
## In plain English

Constant-volume AHUs force one air temperature onto sunny glass boardrooms and cold interior offices alike! **VAV (Variable Air Volume)** delivers steady **`13–14 °C` primary air** down the riser while ceiling **VAV Boxes** modulate zone airflow cleanly to match each room—then signal the AHU VSD to dial back static pressure for massive fan savings[^1][^2]!

## How it works

### Inside a Ceiling VAV Box[^1][^2]

1. **Inlet Pitot Cross + Micro-ΔP Sensor (`0–250 Pa`):** Reads `P_total − P_static` velocity pressure so `Q = K · A · √ΔP`!
2. **24 V AC Integrated Damper Actuator + DDC:** Modulates butterfly blade `0–90°` cleanly ([[safe.selv]]).
3. **Reheat Coil / Electric Stage:** Never turns airflow below **`V_min`** (`20–35%` fresh air & safe electric heat interlock!).
4. **Wall Stat + [[bas.bacnet|BACnet MS/TP]] Trunk:** Reports live zone temps, CFM/L·s, and damper `%` upstairs!

### Pressure-Independent Cascade Control (Why Boxes Stop Fighting!)

- **Obsolete Pressure-Dependent:** Opens damper directly from room temp—so closing one boss’s office pushes duct static higher, over-cooling neighbours into hunting chaos!
- **Modern Pressure-Independent Dual-Loop:**[^1][^2]
  - **Outer Slow Temp Loop:** Outputs **Target Airflow `Q_set`** clamped safely within `[V_min, V_max]`;
  - **Inner Fast Airflow Loop:** Compares live Pitot **`Q_actual`** vs `Q_set`—instantly pinching the damper if corridor static surges, decoupling every room cleanly!

### Duct Static Control & Static Pressure Reset (`Trim & Respond`)

1. **2/3 Duct Static Sensor (`250–350 Pa` typical):** Slows AHU VSD as VAV dampers close[^1].
2. **Static Pressure Reset:** Every 2 minutes BMS polls every VAV damper `%`—if the busiest box sits at only `65%`, BMS trims duct static setpoint down (`e.g. 250 → 150 Pa`) until the busiest box opens to **`90–95%`**, eliminating damper throttling losses and cutting fan energy 20%+[^2]!

## Key figures

| VAV Spec | Typical Value | Commissioning Watch-Out | Source |
| --- | --- | --- | --- |
| `24 V AC` Supply | `~100 VA` transformer per 4–8 boxes | Check sagging `< 19 V` at trunk end & align `24 V~ / COM` polarity! | Controls practice[^2] |
| Pitot Micro-`ΔP` | `0–125 / 250 Pa` | **Reversed `+ / −` hoses read `0 L/s` forever → slams damper 100% open!** | ASHRAE G36[^2] |
| `V_min` Floor | `20–35% V_max` | Protects ventilation & electric reheat safety | Design stds[^1] |

## Testing on site

1. **VAV Slammed 100% Freezing Room While BMS Reads `0 L/s`:** Pop ceiling tiles—80% of the time installers reversed clear Pitot `+ (High)` & `− (Low)` tubes or kinked tubing! Swap cleanly & zero-calibrate at `0 flow`!
2. **Whole Floor of VAVs Drops Offline / Reboots Together:** Probe `24 V AC` at furthest box during damper strokes (`< 19 V AC` = overloaded xfmr!) and verify matched `COM` polarity ([[sens.signals]])!

## Common faults

Hot room with damper at `100%`? Check upstream duct static (`2/3` sensor) and neighbouring boxes first; if only one box falls short at high command, check Pitot tubing, K-factor, and loose shaft clamp!

## Memory hooks

- *Outer temp picks target `L/s`; inner Pitot holds `L/s` steady; reversed Pitot tubes read `0 L/s` and freeze the room at 100%!*

[^1]: GB 50736 Commercial VAV System Design & Minimum Ventilation Controls.
[^2]: ASHRAE Guideline 36 High-Performance Sequences of Operation (Pressure-Independent VAV & Trim/Respond Static Reset).
