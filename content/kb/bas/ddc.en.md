---
title: DDC Controllers, Point Schedules & PI Tuning
summary: Read AI/DI/AO/DO point schedules cleanly, tune HVAC PI loops (D = 0, freeze I when OFF or in Hand!), spot forgotten BMS Overrides, and verify point-to-point strokes physically!
---
## In plain English

A **DDC (Direct Digital Controller)** is the field computer sitting inside mechanical switchboards: reading temps, ΔPs & status via **AI/DI**, running schedules, interlocks & **PI loops**, and driving valves, dampers & VSDs via **AO/DO**—completely autonomously even if the main BMS PC goes offline!

## How it works

### Three-Minute Point Schedule (`AI / DI / AO / DO`)[^1]

Example commercial VSD AHU point list ([[sens.signals]]):

| Equipment | `AI` | `DI` | `AO` | `DO` | Commissioning Purpose |
| --- | --- | --- | --- | --- | --- |
| Air Temps, RH, CO₂ | `5` | — | — | — | Supply, return, outdoor, off-coil, room feedback |
| Supply Fan VSD | `1` (Hz fb) | `3` (Run/Fault/**HOA Auto**) | `1` (0–10 V Hz) | `1` (Enable) | **Track `HOA Auto DI`** so Hand stops PID windup! |
| CHW / HHW 2-Way Valves | `1` (fb) | — | `1` (0–10 V) | — | Modulating coil temperature control |
| Outside Air Damper | — | `1` (Open fb) | — | `1` (Open/Shut) | Opens cleanly ahead of fan start |
| Filter ΔP & Freeze Stat | — | `3` | — | — | Dirty filter alarm & hardwire freeze lockout |

**Design rule:** Leave **`10–15%` spare I/O channels** per panel so blown channels re-map cleanly in 5 minutes[^1]!

### HVAC PI Control Without Calculus (Shower-Tap Intuition!)[^2]

Why do AHU CHW valves slam `0 ↔ 100%` hunting all day? Usually mis-tuned PID loops:
1. **`P` (Proportional Band `PB` / Gain `Kp`):** Reacts to **present error**! Narrow `PB` (`e.g. 0.5 K`) sends valves slamming `0 → 100%` every 0.3 K nudge, wearing actuator gears out fast—while P-only control leaves steady **offset** (`e.g. holds 24.6 °C vs 24.0 °C setpoint`).
2. **`I` (Integral `Ti`):** Sums **past accumulated error** gently pushing valves the final 3% to lock `24.0 °C` with zero offset! **Rule:** Because water coils lag 2–3 minutes before return air shifts, set `Ti` slow (`120–300 s` air coils; `10–45 s` fast pump/duct ΔP), AND **reset/freeze Integral whenever fan stops or HOA flips to HAND** to stop **Integral Windup**!
3. **`D` (Derivative):** Amplifies sensor noise on windy ducts and pulsing pipes—**turn `D = 0` (`PI` control ONLY)** across >90% of HVAC loops[^2]!

### Schedules, Lead/Lag Rotation & Hidden `Override` Flags

DDCs manage holiday calendars, Lead/Lag pump rotation (auto-switching on `Command Failure` when DO holds 10 s without DI proof!), and priority overrides—always inspect BMS points for purple **`Manual Override / Out-of-Service`** hand icons left behind months earlier!

## Key figures

| Loop Type | Recommended Mode | Dynamic Speed | Typical Tuning Feel | Source |
| --- | --- | --- | --- | --- |
| AHU / Heat-Exchanger Temp | **`PI` (`D = 0`)** | Slow lag (minutes) | Wide `PB` (`4–10 K`) + slow `Ti` (mins) | Control eng[^2] |
| Pump ΔP / Duct Static | **`PI` (`D = 0`)** | Fast (seconds) | Mild `P` + shorter `Ti` (`10–45 s`) | Same[^2] |
| `HOA` Status `DI` | Dry contact | Freezes PID & BMS alarms | Eliminates fake PM fault floods | BMS stds[^1] |

## Testing on site

Execute proper **Point-to-Point Commissioning**:
1. **`DI` Check:** Physically push flow paddles or trip cutouts in the field (NEVER jumper right inside the DDC box!) confirming BMS flips inside 1–2 s.
2. **`AI` Check:** Compare BMS screen directly against calibrated pocket reference meters.
3. **`DO / AO` Check:** Step **`0% → 50% → 100%`** checking **BOTH** `0/5/10 V` AND **physical brass stem/damper blade motion** (catches slipped clamps & reversed Direct/Reverse DIP switches immediately!).

## Common faults

Program says `80%` while physical valve stays shut? Separate calculated target, priority arbitration (`Override`), raw voltage at terminals, and physical stem alignment—release overrides properly under approval and verify live coil ΔT responds!

## Memory hooks

- *Keep 10–15% spare I/O; use `PI` with `D = 0` (`freeze I` in Hand/Off!); always prove `0–50–100%` physically on the shaft!*

[^1]: GB 50314 / GB 50339 Smart Building Design & Acceptance Standards (BMS Point Schedules).
[^2]: Zhang & Yan, *Automatic Control of HVAC Systems* (PID Loop Tuning).
