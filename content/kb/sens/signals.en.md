---
title: Digital & Analogue BMS Signals (DI / DO / AI / AO, Dry vs Wet Contacts & 4–20 mA)
summary: Define DI/DO/AI/AO strictly from the controller’s viewpoint, NEVER land 230 V wet contacts onto dry DDC inputs, and use 4–20 mA live-zero loops for noisy long runs!
---
## In plain English

BMS controllers ([[bas.ddc|DDC]] / [[bas.plc|PLC]]) talk to field plant through four I/O ports: **Digital (`DI/DO`)** handles ON/OFF states while **Analogue (`AI/AO`)** handles `0–100%` modulating signals! Separating **volt-free dry contacts** from **live 230 V wet contacts** and checking `0–10 V` vs `4–20 mA` keeps I/O cards un-burnt!

## How it works

### Controller’s Point of View (`DI / DO / AI / AO`)[^1]

- **`DI` (Digital Input):** Field tells DDC ON/OFF (`flow switch`, `filter ΔP`, `contactor aux`, `FR 97–98`).
- **`DO` (Digital Output):** DDC commands field ON/OFF (`pilot relay KA`, `on/off valve`).
- **`AI` (Analogue Input):** Field feeds continuous value (`NTC/Pt1000`, `4–20 mA ΔP`, `0–10 V CO₂`).
- **`AO` (Analogue Output):** DDC drives continuous `0–100%` (`VSD speed`, `modulating CHW valve`, `EC fan`).

### #1 Smoke Test Disaster: Dry Contact vs Wet Contact!

- **Dry Contact (Volt-Free):** Isolated switch blade—DDC provides its own `12/24 V` wetting current!
- **Wet Contact:** Terminals already carry external `24 V` or `230 V AC` (common on pump panels tapping run lamps)!

> [!DANGER]
> **NEVER wire a `230 V AC` wet contact straight into a volt-free `DI` port!** You blow the entire DDC input bank on power-up! ALWAYS check AC & DC volts across unknown panel terminals first—interpose a `230 V` [[ctrl.relay|ice-cube relay KA]] to give the DDC a clean volt-free dry contact[^1]!

### `0–10 V DC` vs `4–20 mA` Live-Zero Loops[^2][^3]

- **`0–10 V` (`2–10 V`):** Simple for short runs to valves & [[motor.ec|EC fans]], yet suffers wire volt-drop over distance and `0 V` hides broken wires (`2–10 V` separates `0%` from `0 V` wire break!).
- **`4–20 mA` Current Loop:** Constant current ignores hundreds of metres of cable resistance AND **`4 mA` Live Zero** flags cut wires immediately (`0 mA` alarm!)[^2]. Run screened `RVVP` separate from VSD cables with **single-end shield earthing**[^1][^4]!

## Key figures

| Signal Standard | `0%` | `50%` | `100%` | Wire-Break Clue | Best Fit | Source |
| --- | --- | --- | --- | --- | --- | --- |
| Dry Contact `DI` | Open `OL` | — | Closed `< 1 Ω` | Stuck open (`Stop`) | Status, interlocks, alarms | BMS specs[^1] |
| `0–10 V DC` | `0.0 V` | `5.0 V` | `10.0 V` | Indistinguishable `0 V` | Short-run valves / EC fans | IEC 60381-2[^3] |
| `2–10 V DC` | `2.0 V` | `6.0 V` | `10.0 V` | **`0 V` wire-break alarm** | Fail-safe modulating dampers | Same[^3] |
| **`4–20 mA DC`** | **`4.0 mA`** | `12.0 mA` | `20.0 mA` | **`0 mA` instant alarm!** | Long-run water ΔP, flow, VSD | IEC 60381-1[^2] |

## Testing on site

1. **Three-Check Rule Ahead of Any `DI`:** Probe `AC V = 0 V`, `DC V = 0 V`, then continuity—confirming genuinely dry before terminating!
2. **Unplug `0–10 V` Field Load Split:** DDC commands 50% yet reads `0.9 V`? Unhook field cable—snaps to `5.0 V` = shorted field wire/actuator or left-in `250 Ω` current jumper inside DDC!
3. **Loop-Resistor `4–20 mA` Check:** Where a `250 Ω` resistor sits across input pins, read `1.00–5.00 V DC` across it without breaking the loop!

## Common faults

| Symptom | Cause | Fix |
| --- | --- | --- |
| Smoked DDC input module on start | Connected `230 V` wet contact straight to `DI` | Insert `230 V` coil isolation relay `KA` |
| `0–10 V` reads fraction of expected volts | DDC hardware jumper left on `mA (250 Ω)` | Power down & move jumper back to `V` |
| Two `24 V AC` valves short PSU when wired `0–10 V` | Half-wave rectifier polarity reversed (`24 V~` vs `G0` crossed!) | Align `24 V~ / G0` polarity strictly or fit separate transformers ([[safe.selv]]) |

## Memory hooks

- *Verify `0 V AC/DC` BEFORE landing any `DI`; `4 mA` live-zero spots broken wires at `0 mA` immediately!*

[^1]: JGJ 16 / GB 50339 Commercial Building Automation Wiring & Signal Standards.
[^2]: IEC 60381-1 / GB/T 3369.1 Process Control `4–20 mA` DC Signals.
[^3]: IEC 60381-2 / GB/T 3369.2 Process Control `0–10 V` DC Signals.
[^4]: GB 50054 Low-Voltage EMC Separation & Earthing Guidelines.
