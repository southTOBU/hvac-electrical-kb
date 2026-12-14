---
title: Slip (s) & Induction Motor Load / Stall Behaviour
summary: Rotors must trail synchronous speed slightly to cut flux and build torque; s = (n0 - n) / n0 gauges mechanical load, brownout overheating, and locked-rotor LRA burnouts.
---
## In plain English

Induction motors are called *asynchronous* because the rotor (`n`) can **never quite catch up to the rotating field (`n0`)**—hitting exact `n0` kills relative flux cutting, rotor current, and torque instantly! **Slip `s = (n0 − n) / n0`** tracks exactly how hard the shaft is working—right up to locked-rotor stall (`s = 1`, `5–7× LRA`)!

## How it works

Why can’t a 4-pole rotor ever reach `1,500 RPM` on `50 Hz` mains? At `1,500 RPM` zero relative motion yields zero induced rotor current and zero `F = BIL` torque—so load drags it back slightly until torque balances drag[^1]!

```text
s = (n0 − n) / n0 × 100%     |     n = n0 × (1 − s)     |     f2 = s × f1
```

Key slip operating points[^1][^2]:
1. **Standstill / Locked Rotor (`n = 0`):** **`s = 1` (`100%`)**, `f2 = 50 Hz`—like a dead-shorted transformer drawing **`5–7× FLC` (`LRA`)**!
2. **No-Load Idle (`n ≈ n0`):** `s ≈ 0.1–0.5%`, drawing mostly reactive magnetizing amps (`~25–40% FLC`, low `cosφ`).
3. **Rated Full Load:** **`sN ≈ 1.5–6%`** (e.g. `1,440 RPM` on `1,500 RPM` sync = **`4% slip`**, rotor current pulsing slowly at `f2 = 2 Hz`)!

### How Load & Supply Brownouts Hit Torque (`Tmax ∝ U²`)

- **Rising Cooling / Water Load:** Slows rotor slightly → raises `s` → induces higher rotor & stator amps to match torque.
- **Grid Brownout:** Maximum torque falls with **voltage SQUARED (`Tmax ∝ U²`)**! A 15% voltage drop slashes pull-out torque by `~28%`, dragging RPM down, ballooning slip/amps, and stalling motors hot[^1]!

> [!DANGER]
> **Locked Rotor (`s = 1`) Heats Copper 25–49× Faster (`I²R`)!** Stalled at `5–7× LRA`, windings bake insulation charred inside 10–20 seconds unless overloads trip!

## Key figures

| State | Speed (50 Hz 4-Pole) | Slip `s` | Rotor `f2` | Stator Amps | Source |
| --- | --- | --- | --- | --- | --- |
| Synchronous ideal | `1,500 RPM` | `0` | `0 Hz` | Zero rotor torque | Theory[^1] |
| Light / No-load | `1,495–1,499 RPM` | `0.1–0.5%` | `< 0.25 Hz` | `25–40% FLC` reactive | Same |
| Rated Full Load | `1,420–1,480 RPM` | **`1.5–6%`** | `0.75–3 Hz` | `1.0 × FLC` | Licensing[^2] |
| Locked Rotor (`LRA`) | `0 RPM` | **`1.0` (`100%`)** | `50 Hz` | **`5–7 × FLC`** | Theory[^1] |
| Overspeed Regen | `> 1,500 RPM` | `< 0` (negative) | Reverse cut | Feeds power back into bus | Same |

## Testing on site

Pair an optical tachometer cleanly outside guards with a [[meter.clamp|clamp meter]] against nameplate `1,460 RPM / 28.5 A` (`40 RPM / 2.67%` rated slip):
- Reads `1,482 RPM` at `14 A` → **Unloaded centrifugal pump** (shut valve or choked Y-strainer—near-zero slip!).
- Reads `1,410 RPM` at `35 A` → **Overloaded / seized bearing / brownout** (doubled slip screaming overload!).

## Common faults

Seeing `1,450 RPM` vs `1,500 RPM` is completely normal 4-pole rated slip—always compute synchronous `n0` from actual VSD output Hz first before diagnosing slip!

## Memory hooks

- *Catch the field and torque vanishes; `s = (n0 − n) / n0` puts synchronous `n0` on the bottom!*
- *Torque tracks `U²`—a brownout kills pull-out torque and stalls motors fast!*

[^1]: Tang Yunqiu, *Electrical Machinery* (5th ed.), Slip & Induction Motor Mechanical Characteristics.
[^2]: LV Electrical Licensing Theory Bank (B40, C30).
