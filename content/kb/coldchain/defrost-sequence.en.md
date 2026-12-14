---
title: Freezer Defrost 4-Step Sequence, Pb2 Termination & Drip Delay
summary: Execute Pump-Down & Fan Stop → Heat until +10–15 °C Pb2 (or 35–45 min fail-safe) → 2–5 min Drip Delay → Refrig ON before Fan Delay (-2 °C), and 500 V Megger wet coil heaters under LOTO!
---
## In plain English

Freezer defrosting isn’t just "turning heaters on"—it’s an exact **four-step dance**: **1. Pump-Down & Fans OFF → 2. Heat until `Pb2` hits `+10 to +15 °C` (`or fail-safe timer`) → 3. Drip Delay (`2–5 min` all OFF) → 4. Cooling ON FIRST, Fans LAST (`-2 °C / 2 min`)**! Skipping Step 3 sprays meltwater straight onto spinning fan blades into solid glacier ice[^1]!

> [!DANGER]
> Defrost elements sit soaked in `230/400 V` wet frost trays—leading to deadly earth leakage tripping `30 mA` RCBOs! Apply [[safe.loto]], disconnect ALL leads clear of controllers BEFORE pressing `500 V` [[meter.megger|Megger]], watch scalds, and verify `~65–75 °C` Klixon thermal fuses protect trays against dry-burn fires[^2]!

## How it works

Whether controlled by mechanical Paragon timers or Dixell/Carel boards, enforce all 4 stages[^1]:
1. **Stage 1 — Pump-Down & Fans Stop:** Close `LLSV`, pump evaporator empty ([[coldchain.pumpdown-cycle]]), and **cut evaporator fans immediately** so steam never blasts stock!
2. **Stage 2 — Defrost Heat (Electric or Hot-Gas) With Dual Exit:** Terminates **Temperature-First** when **`Pb2`** (pinned in the LAST-to-clear upper-back fin spot!) hits **`+8 to +15 °C`**—with a **Fail-Safe Max Timer (`30–45 min`)** backup if `Pb2` breaks!
3. **Stage 3 — Drip Delay (`2–5 min`):** Compressors AND fans stay completely stationary so warm trays drain cleanly out heated drains!
4. **Stage 4 — Cooling First, Fan Delay (`1–3 min` or coil `≤ -2 °C`):** Refrigerant freezes residual surface sheen cleanly onto fins *before* fans spin up—eliminating snow-blow icicles on fan guards!

> [!INTERVIEW]
> **Say it on site (20 s):**
> "The 4 defrost stages are: (1) Pump down and stop fans; (2) Heat until `Pb2` hits ~+10 °C (with a 35–45 min fail-safe); (3) Drip Delay with everything stopped for 3–5 minutes so water drains out; and (4) Restart cooling BEFORE fans (`Fan Delay` until ~`-2 °C`). Setting Drip Time to `0` spins meltwater right onto fan guards and builds solid coil ice."

## Key figures

| Parameter | Freezer Target | Failure if Wrong | Source |
| --- | --- | --- | --- |
| Defrost Interval | **`4–8 h`** (door traffic) | Too long = choked airflow; too short = warm box | Controller guides[^1] |
| **Termination (`Pb2`)** | **`+8 to +15 °C`** | Too low leaves un-melted corner ice | Same[^1] |
| Fail-Safe Max Time | **`30–45 min`** | Prevents dry-fire if `Pb2` fails | Safety code[^2] |
| **Drip Time** | **`2–5 min`** (`set 4 min`) | **`0 min` freezes trays & fans solid!** | Service guides[^1] |
| Fan Delay | **`1–3 min` / `≤ -2 °C`** | Too early blows steam onto stock & blades | Same[^1] |

## Testing on site

1. **Trigger Manual Defrost (3–5 s Snow/Drip Key):** Clamp heater phase amps against rated kW (`0 A` = blown element/contactor)!
2. **Verify Outdoor Drain Flow & `Pb2` Ice-Slush Accuracy:** No drain trickle = dead drain-line heater! `Pb2` reading `+16 °C` inside `-2 °C` ice = water-logged drifted NTC ending defrost in 30 seconds ([[sens.ntc]])!
3. **Isolated 500 V Megger (`< 1–2 MΩ` = Bin It!):** Unhook all heaters clear of electronics before Meggering to earth—replace cracked-seal elements with IP68 stainless units ([[prot.rcd]])!

## Common faults

| Symptom | Root Cause | Fix |
| --- | --- | --- |
| Defrost quits 10 s after start; coil solid ice | Water-logged `Pb2` reads warm OR failed Klixon open | Ice-slush test `Pb2`; replace & anchor in coldest fin |
| Pops 30 mA RCBO instantly entering defrost | Moisture inside cracked heater seal / pan box | Unplug heaters, 500 V Megger individually, IP68 splice |
| Ice blocks bottom fins & icicles coat fan guards | Dead drain heater, **`Drip = 0 min`**, or missing **Fan Delay** | Clear drain, restore `0.2 A` drain tape, set Drip `4 min` + Fan Delay `-2 °C` |

## Memory hooks

- *1. Pump-down & fans off; 2. Heat to `Pb2`; 3. Drip 4 min dry; 4. Cool BEFORE fans spin!*

> [!NZ]
> Under NZ **AS/NZS 3000**, wet commercial freezer defrost banks MUST sit on **`30 mA` RCD/RCBOs** (`use IP68 vulcanized stainless elements to stop nuisance tripping!`), with heated drains insulated out into warm external spaces[^2][^3].

[^1]: Dixell XR / Carel Refrigeration Defrost Sequencing & Delay Manuals.
[^2]: GB 50072 Cold Store Safety & Thermal Cutout Heater Rules.
[^3]: AS/NZS 3000 Damp Location Heating & 30 mA RCD Compliance.
