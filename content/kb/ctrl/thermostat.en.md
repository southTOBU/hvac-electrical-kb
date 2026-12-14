---
title: Thermostats (230 V FCU Multi-Speed, 24 V R-C-Y-G-W-O/B & Freeze Stats)
summary: Wire 24 V AC heat-pump stats cleanly (R active, C common, Y comp, G fan, W aux heat, O cool-energized vs B heat-energized), keep deadbands ≥ 0.5–2 K, and seal wall cutouts!
---
## In plain English

A **thermostat** compares room or coil temperature against setpoint plus a smart **deadband/differential**, switching relays or BMS signals to sequence fans, water valves, compressors, and reversing valves without rapid short-cycling!

## How it works

### Capillary Freeze Stats vs Digital NTC Thermostats

- **Mechanical Capillary Freeze Stat (AHU / Chiller coils):** Vapour-filled copper tube drops pressure instantly if **ANY 150 mm cold spot** drops below `+2 to +4 °C`, popping NC contacts open to stop fans, close outside air, and open heating coils fail-safe (broken tubes also drop to `0 bar` fail-safe!)[^1].
- **Digital NTC Wall Stats:** Sense temperature via [[sens.ntc|NTC]] switching board relays or [[sens.rs485|RS-485]].

### 230 V FCU Thermostats (Hotel / Office FCUs)

Seven classic backplate terminals: **`L, N`** (`230 V` power), mutually interlocked **`Hi / Med / Lo`** (NEVER tie two speeds together!), and **`Val`** (`230 V` chilled-water 2-way actuator, [[bas.fcu]])!

### Universal ANZ / US `24 V AC` Ducted Heat Pump Terminal Colours[^1][^2]

Powered by an indoor `24 V AC` ELV transformer ([[safe.selv]]):
- **`R` (Red):** `24 V AC` hot feed (`Rc/Rh`).
- **`C` (Blue/Black):** `24 V AC` Common return (**essential for smart stats**—skipping `C` causes power-stealing contactor chatter!).
- **`Y` (Yellow):** Compressor call (energized in **BOTH** Cool and Heat!).
- **`G` (Green):** Indoor blower fan relay.
- **`W` (White):** Auxiliary / emergency electric duct heater.
- **`O` vs `B` (Orange/Blue Reversing Valve):** Most NZ/AU 24 V ducted units use **`O` (energized `24 V` in COOLING; `0 V` fail-safe Heating)**; rare brands (Rheem/Ruud) use **`B` (energized in HEATING)**! (Compare Asian `230 V` splits energized in Heating, [[ctrl.reversing-valve]]!)

### Deadband & 3–5 Min Compressor Delay

Proper **`0.5–2 K` deadband**, **`1.5–3 K` heat/cool auto deadband**, and **`3–5 min` off-delay** stop rapid compressor short-cycling ([[ts.short-cycling]])[^1]!

## Key figures

| Terminal / Setting | Standard Spec | Commissioning Check | Source |
| --- | --- | --- | --- |
| FCU `L/N/Hi/Med/Lo/Val` | `230 V AC` interlocked taps | Only ONE speed wire live at a time! | Commercial practice |
| `R` & `C` | `24–28 V AC` supply & return | Must read steady `24–28 V AC` ahead of smart stats | Heat pump standards[^1][^2] |
| `Y`, `G`, `W` | Comp, Fan, Aux Heat | `Y` fires in BOTH Heat & Cool on heat pumps! | Same[^1][^2] |
| `O` vs `B` | **`O` = Cool ON** (std ANZ/US); `B` = Heat ON | Verify Installer Menu `O/B` matches outdoor schematic! | OEM Manuals[^2] |
| Differential / Delay | `0.5–2 K` diff; `3–5 min` off delay | Avoid supply-grille drafts & open wall cable holes | ASHRAE[^1] |

## Testing on site

1. **`24 V` Fused Jumper Split:** Pull stat off subbase, prove `R–C = 24–28 V AC` (`0 V` → check indoor 3 A blade fuse & transformer). Using a **3 A inline-fused test jumper** (**NEVER touch `R` straight to `C`!**), jump `R→G` (fan runs) and `R→Y` (wait 3–5 min timer → outdoor starts) cleanly to condemn the stat!
2. **FCU `230 V` Output:** Demand Cool High: black probe on `N`, prove `230 V` at `Hi` & `Val` while `Med` & `Lo` remain strictly `0 V`.

## Common faults

| Symptom | Cause | Cure |
| --- | --- | --- |
| Brand-new stat blows hot air on Cool & cold on Heat | Reversed **`O` / `B`** option in installer setup | Flip `O ↔ B` in Installer Menu |
| Short-cycles every 3 min | Placed under cold ceiling diffuser OR unsealed hollow wall hole pouring hot ceiling air onto back NTC! | Relocate / plug rear cable hole cleanly with putty |
| Screen blacks out right during jumper test | Jumper grazed `C`, blowing `24 V` PCB blade fuse | Verify coil shorts cleared, fit exact `3 A/5 A` blade fuse |

## Memory hooks

- *Red `R` feeds, Common `C` returns, Yellow `Y` compresses, Green `G` blows, White `W` heats, and Orange `O` cools on 24 V ducted units!*

> [!NZ]
> While Asian hi-wall splits use proprietary comms buses and NZ hotels use `230 V` FCU stats, almost all ANZ **24 V ducted RTUs & heat pumps** standardize on `R/C/Y/G/W/O-B` (`O` energized for Cooling—always check door sticker!).

[^1]: ASHRAE Handbook — HVAC Systems and Equipment (Thermostats, Deadbands & 24 V Controls).
[^2]: Honeywell Home / White-Rodgers 24 V Heat Pump Thermostat Installation & `O/B` Guides.
