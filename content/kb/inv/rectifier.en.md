---
title: Bridge Rectifiers & Capacitor Filtering (4-Diode vs 6-Diode)
summary: Four diodes (1-phase) or six diodes (3-phase) flip AC waves unidirectionally while bulk caps charge to √2 RMS peak—run the 4-step diode test safely off-line!
---
## In plain English

A **bridge rectifier** uses four check-valves (1-phase) or six check-valves (3-phase) to flip alternating AC halves into one-way DC, while bulk capacitors fill the valleys up to sine peak (`√2 × V_RMS` = **`~325 V` 1-ph / `~565 V DC` 3-ph in NZ**)!

## How it works

> [!DANGER]
> Bridge `+` and `−` legs wire directly to lethal DC bus capacitors (`325–395 V` / `540–565 V DC`)! Apply [[safe.loto]], bleed caps, and PROVE `+` to `−` reads `~0 V DC` BEFORE switching to Diode mode!

### 1-Phase 4-Diode Full-Wave Bridge[^1]

```text
   AC ~1 ──────┬───────────┐
               v D1 (+)    ^ D4 (-)
   DC (-) ◄────┼───────┬───┴──────► DC (+) ──► Bulk Caps / P Bus
               v D2 (+)    ^ D3 (-)
   AC ~2 ──────┴───────────┘
```

Every positive and negative AC half-cycle flows through two diagonal diodes, pulsing at `100 Hz` (`~0.9 × V_RMS` unloaded without cap = `~207 V`) until parallel capacitors charge smoothly to sine peak **`√2 × 230 V ≈ 325 V DC`** (`~311 V` @ `220 V`, [[fund.ac]])[^1][^2]!

### 3-Phase 6-Pulse Bridge (`~565 V DC` NZ)[^2][^3]

Six diodes route whichever phase sits highest out `+` and lowest back `−` (`300 Hz` smoother ripple, `1.35 × UL` average without cap), charging bulk caps to line peak **`√2 × 400 V ≈ 565 V DC`** (`~537 V` @ `380 V`, [[fund.three-phase]])! Empty capacitors demand a PTC/relay pre-charge limiter ([[inv.dc-bus]]) so initial surge doesn’t pop fuses or bridges[^3].

## Key figures

| Rectifier & Filter | DC Bus Equation | NZ `230/400 V` Typical | Ripple Freq | Source |
| --- | --- | --- | --- | --- |
| 1-Ph bridge (no cap) | `0.9 × U` | `~207 V DC` (`198 V` @ 220) | `100 Hz` | Theory[^1] |
| 1-Ph bridge + cap (idle) | `√2 × U` | **`~325 V DC`** (`311 V` @ 220) | Very low | Theory[^1][^2] |
| 3-Ph 6-pulse + cap | `~1.35×` load / `√2×` idle | **`~540–565 V DC`** | `300 Hz` | Drives[^2][^3]; AS/NZS 3000[^4] |
| Single bridge diode | Silicon forward drop | **`0.45–0.65 V`** symmetric | — | Bench test[^3] |

## Testing on site

### Four-Step Bridge Diode Check (`P–N` Proved `~0 V` First!)

1. **Upper diodes:** **Black on `+`**, Red on each AC pin (`~1, ~2` or `R, S, T`) → **`0.45–0.65 V`** matched within `0.03 V`!
2. **Lower diodes:** **Red on `−`**, Black on each AC pin → **`0.45–0.65 V`** matched!
3. **Reverse test:** Swap probe polarities across Steps 1 & 2 → **`OL`** off-circuit!
4. **Diagnosis:** `0.000 V` either way = shorted silicon; `OL` forward = open leg! *(Note: probing across `+` and `−` directly charges bulk caps upward on Red `+`/Black `−` until `OL`—don’t mistake cap charging for leakage! Unplug/lift downstream PFC/IPM if shorted before blaming the bridge!)*

## Common faults

| Symptom | Cause | Action |
| --- | --- | --- |
| Blows fuse black on switch-on | Shorted rectifier diode leg ([[ts.trip-on-power]]) | **Check downstream PFC/IPM shorts FIRST** + check dry heatsink paste! |
| `325 V` idle collapses shaking under load | One open bridge leg dropping into half-wave | Run 4-step diode check (`OL` forward = replace bridge) |
| Scorched bridge pins on PCB | Thermal vibration cracking solder joints | Clean black char, scrape pins bright, re-solder cleanly & torque mount |

## Memory hooks

- *Black on `+`, Red on `−`, probe AC legs = six crisp `~0.5 V` drops—if shorted, clear downstream PFC/IPM first!*

[^1]: Qin Zenghuang, *Electrical Engineering (Vol. 2)* (7th ed.), Single-Phase Bridge Rectifiers & Capacitive Filtering.
[^2]: Wang Zhaoan, *Power Electronics* (5th ed.), 1-Phase & 3-Phase Diode Bridges.
[^3]: Zhang Yanbin, *SPWM VFD Application Engineering* (4th ed.), Bridge Testing & Pre-Charge Protection.
[^4]: AS/NZS 3000 Electrical Installations (230/400 V Supply Basis).
