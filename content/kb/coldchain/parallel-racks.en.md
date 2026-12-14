---
title: Bitzer / Copeland Parallel Racks — Suction Staging & Active Oil Management
summary: Tune suction deadbands (0.25–0.4 bar) and load/unload delays, verify the 1.4 bar reservoir differential check valve, and separate whole-rack oil loss from single-compressor oil-regulator faults!
---
## In plain English

Commercial supermarket racks run 3–6 **Bitzer** or **Copeland** compressors off **common suction & discharge headers**, staging compressors cleanly by suction pressure while pumping oil through an **Active High-Pressure Oil Loop** (`Separator → Reservoir → 1.4 bar Check Valve → Electronic/Mechanical Oil Regulators`) so one compressor never floods while its neighbour seizes dry[^1]!

> [!DANGER]
> Multi-compressor racks combine `400 V` feeders with hot pressurized oil lines! Keep healthy compressors online while isolating ONLY the target compressor’s breaker under [[safe.loto]] PLUS shutting suction, discharge & oil stop valves and recovering its crankcase cleanly to `0 barG` before unbolting oil lines!

## How it works

### Suction Staging & Deadband Hysteresis[^1]

Display case solenoids cycle constantly—preventing 10-second contactor destruction requires:
- **Neutral Zone (Deadband):** Target `±0.25–0.4 bar` (e.g. `2.7–3.3 barG` around `3.0 barG` setpoint—zero staging inside band!).
- **Asymmetric Delays + VSD Trim:** **Load Delay `30–60 s`** (VSD lead trims smoothly across steps); **Unload Delay `15–30 s`**; **FIFO / Hour Rotation** evens bearing wear across heads!

### Active High-Pressure Oil Management (4 Stages)[^2]

Tiny `0.05 bar` suction branch skew drains passive equalizing headers quickly—so racks fit active high-pressure feeds:
1. **Coalescent Oil Separator:** Traps `95–99%` discharge oil, dropping it via float valve to the **Oil Reservoir** (`sight glass visible!`).
2. **Reservoir Differential Check Valve (`1.0–1.4 bar` / `15–20 psi`):** Vents reservoir top into **suction header**—maintaining steady **`~1.4 bar` positive oil push** above EVERY crankcase! *(Zero differential = whole rack stops feeding oil!)*
3. **Individual Oil Level Regulators (`TraxOil / OLC-K1 / Mechanical Float`):** Maintain `1/3–2/3` crankcase glass; if oil stays low past **`60–120 s`**, Delta-P / optical controller locks THAT compressor out safely!

> [!INTERVIEW]
> **Say it on site (20 s):**
> "On a rack Oil Fault, I check all sight glasses side-by-side plus the reservoir first to split system-wide vs single-compressor failure: if the reservoir AND all glasses are low, check separator return float or store oil traps; if the reservoir sits full at ~1.4 bar above suction and neighbours look normal (or flooded!), isolate and service that single compressor’s plugged regulator mesh or faulty regulator—after verifying the `1.4 bar` differential valve."

## Key figures

| Rack Parameter | Healthy Benchmark | Alarm / Fault Clue | Source |
| --- | --- | --- | --- |
| Suction Deadband | **`±0.25–0.4 bar`** | `< 0.15 bar` causes rapid short-cycling | Danfoss AK-PC[^1] |
| **Reservoir Diff Valve** | **`1.0–1.4 bar`** above suction | `~0 bar` stops oil reaching ANY regulator! | Bitzer / Alco[^2] |
| Crankcase Sight Glass | **`1/3–2/3` clear** | `< 1/4` starving; **100% foamy = passing regulator or floodback!** | Compressor Spec[^2] |
| Regulator Lockout Delay | **`60–120 s`** | NEVER jumper OPS/TraxOil lockouts! | Oil Regulator Spec[^2] |

## Testing on site

1. **The 3-Tier Parallel Waterfall:** Compare (1) Reservoir level (`40–75%`), (2) Separator drain line warmth (`warm = flowing!`), and (3) ALL compressor sight glasses together (`one dry + one flooded = faulty regulators!`).
2. **Gauge Reservoir vs Suction:** Verify steady **`1.0–1.4 bar`** OPR difference—and verify rack suction transducer matches calibrated manifold gauges!
3. **Power & Reset Rules:** Probe `24 V` / `230 V` TraxOil / OLC-K1 coils (allow OEM self-check reset intervals cleanly!).

## Common faults

| Symptom | Culprit | Action |
| --- | --- | --- |
| All compressors short of oil; reservoir dry | Stuck separator float OR oil trapped in long store suction risers | Check separator drain `ΔT` & riser P-traps / boost sweep! |
| Reservoir full yet Comp #3 trips low oil | Choked Comp #3 oil inlet mesh, dead coil, or fouled optical eye | Isolate #3 only, strip/clean mesh & swap regulator |
| Rapid rack cycling every few min | Tight deadband, zero load delay, or noisy suction transducer | Widen deadband, check transducer wiring/5 V rail |

## Memory hooks

- *Check Reservoir & ALL glasses together first: empty reservoir = separator/store oil trap; full reservoir + one dry head = that regulator mesh or coil!*

> [!NZ]
> NZ supermarket racks run **`400 V` 3-phase power paired with `24 V AC` SELV controls** ([[safe.selv]]), dedicated per-compressor lockable isolators, and dual mechanical **AS/NZS 5149** HP/LP cutouts[^3]!

[^1]: Danfoss AK-PC & Emerson E2 Supermarket Rack Suction Staging Manuals.
[^2]: Bitzer & Alco OMB / TraxOil / OLC-K1 Active Oil Management Guides.
[^3]: AS/NZS 5149 & AS/NZS 3000 Supermarket Plant Isolation Standards.
