---
title: Compressor Overload Protectors (External, Internal IOL & INT69 PTC)
summary: Klixon bimetallic discs trip fast on high current (3–10 s) and slowly on hot shells (105–140 °C)—wait 30–120 min for hot internal overloads to reset and NEVER Megger INT69 T1–T2 PTC chains!
---
## In plain English

A compressor overload protector (`OLP`) watches **BOTH over-current AND shell/winding heat**: panel overloads miss an empty dry compressor overheating at low amps, so Klixon bimetallic discs sit right on the dome (`external`) or inside the windings (`internal IOL`)—taking up to **30–120 minutes to cool & reset** (`#1` trap causing rookies to condemn healthy compressors)!

## How it works

### Dual Sensing: Current-Sensitive + Temp-Sensitive[^1][^2]

A bimetallic disc wired in series with `C` (or the 3-phase star point) heats up two ways:
1. **Fast Current Trip (`3–10 s`):** Locked rotor (`5–7× LRA`) heats internal series resistance wire instantly snapping the disc open!
2. **Slow Thermal Trip (`undercharge / choked coil`):** Even at low amps, hot shell/winding heat (`~105–125 °C` external disc; `~125–140 °C` internal IOL) bends the disc open before varnish melts[^2]!

### Three Generations in the Field[^2]

1. **External Klixon Disc:** Black puck clipped onto bare steel beside `C` (`3–15 min` cool reset; individually replaceable).
2. **Internal Winding Overload (`IOL`):** Sealed inside 2.5–5 HP single- & 3-phase scrolls directly on the star point / `C` wire. **Very slow heat dissipation inside heavy sealed steel—resets take `30–120 minutes`!**
3. **Commercial Electronic Motor Protection (`Kriwan INT69` + Embedded PTCs):** Large semi-hermetic screws/scrolls embed 3–6 series PTC beads (`T1–T2` / `M1–M2`, `< 1 kΩ` cold jumping to multi-kΩ hot), switching `11–14` relay contacts cleanly inside the terminal box!

## Key figures

| Protector Style | Location | Trip Range (Ref) | Natural Reset Window | Field Replaceable? | Source |
| --- | --- | --- | --- | --- | --- |
| External Klixon | Dome pocket next to `C` | `~105–125 °C` dome | `~3–15 min` | **Yes** (exact OEM match) | IEC 60335-2-34[^1] |
| Internal IOL | Inside stator winding/star | `~125–140 °C` winding | **`~30–120 min`** | **No** (permanent open = replace comp) | OEM Manuals[^2] |
| PTC Chain + INT69 | Stator beads + terminal module | Per insulation class | Auto or power-reset | Module YES (**NEVER 500 V Megger `T1–T2`!**) | Screw Manuals[^2] |

## Testing on site

### Stop Condemning Healthy Compressors When Hot!

Condenser fan runs while compressor reads open: under [[safe.loto]], isolated & discharged:
- **Single-phase:** `R—S = 4.8 Ω` while `C—R = OL` & `C—S = OL`!
- **3-phase scroll:** `U—V`, `V—W`, `W—U` ALL read `OL`!

**Proper Protocol:**
1. Check schematic to confirm internal IOL sits on `C` or star point; test IR to copper separately.
2. **Keep LOTO locked ON & let dome cool naturally** (NEVER pour cold water over hot cast shells!). Remember hot resets can auto-close later!
3. Once continuity returns cleanly, **hunt WHY it tripped hot** (weak run cap, filthy condenser, low gas / high SH, failed fan) before clearing LOTO ([[ts.short-cycling]], [[ts.compressor-hum]])!

> [!WARNING]
> NEVER jumper external overloads or INT69 `11–14` contacts to force operation—and **NEVER touch a 500 V Megger onto semi-hermetic `T1–T2` / `M1–M2` PTC thermistor pins** (500 V blows embedded stator beads permanently—use DMM low-voltage Ohms only!).

## Common faults

| Symptom | Cause | Check |
| --- | --- | --- |
| Stone-cold external puck still reads `OL` | Charred puck contacts or loose blistered spade | Ohm-check cold removed puck (`< 0.5 Ω` good) |
| Cools great for 30 min, stops 1 h, repeats | **High-temp slow IOL cycling** (weak fan cap, dirty coil, micro-leak) | Check pre-trip amps, suction temp, airflow & head |

## Memory hooks

- *Bimetallic disc guards BOTH locked-rotor amps and hot dry domes; wait 1–2 hours on hot `OL` stars, and NEVER 500 V Megger `T1–T2` PTC pins!*

[^1]: IEC 60335-2-34 / GB/T 4706.17 & GB/T 14536 Thermal Motor Protectors.
[^2]: Copeland Internal Inherent Protection & Bitzer / Hanbell Kriwan INT69 PTC Protection Guides.
