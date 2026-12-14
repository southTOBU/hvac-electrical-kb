---
title: Rotating Magnetic Field, Poles & Synchronous Speed (n0 = 60f/p)
summary: Balanced 3-phase currents create a steady rotating air-gap field turning at n0 = 60f/p (3000/1500/1000/750 RPM @ 50 Hz)—watch pole count (4) vs pole pairs (p = 2)!
---
## In plain English

A 3-phase induction motor’s outer stator never moves—yet balanced 3-phase currents generate a smooth **rotating magnetic field** circling the tiny air gap like a stadium Mexican wave, dragging the squirrel-cage rotor along behind it at **`n0 = 60 × f / p`**!

## How it works

### Three Elements: Stator, Rotor & Tight Air Gap

- **Stator:** Stationary outer laminated steel core wound with `U, V, W` coils spaced `120°` apart.
- **Rotor:** Aluminium-cast squirrel-cage rotor (or slip-ring wound rotor) spinning inside.
- **Air Gap (`0.2–2 mm`):** Tiny gap between stator & rotor—accounts for most magnetic reluctance, so wide gaps demand huge magnetizing current (low `cosφ`) while worn bearings let the rotor rub steel ("rotor rub")[^2]!

### How Phase Currents Rotate the Field (`3/2×` Single-Phase Amplitude)

Because 3 phases peak `120°` apart across coils placed `120°` apart, magnetic North moves seamlessly `U → V → W` at constant amplitude (`3/2` of one phase’s pulsating peak)[^2]. Swapping any two phases reverses field rotation immediately ([[motor.reversing]]).

### Right-Hand Generator + Left-Hand Motor Rule

Spinning flux sweeps rotor bars → **Right-Hand Rule** induces rotor currents → current-carrying bars sitting in flux experience force **`F = BIL`** via **Left-Hand Rule** → rotor spins following the field[^3]! (Always slightly slower than `n0`—[[motor.slip]].)

### Poles vs Pole Pairs (`p`) & Synchronous Speed

Every magnet has N + S (`1 pair = 2 poles`, `2 pairs = 4 poles`, `3 pairs = 6 poles`)[^1]:

```text
n0 = 60 × f / p     (n0 in RPM; f in Hz; p = pole PAIRS, NOT total poles!)
```

At `50 Hz`: `60 × 50 = 3,000` ÷ pole pairs `p` → **2-pole = 3,000 RPM, 4-pole = 1,500 RPM, 6-pole = 1,000 RPM, 8-pole = 750 RPM**! (To change speed, vary **`f`** via VSD or switch **`p`**—[[motor.speed-control]]!)

## Key figures

| Total Poles | Pole Pairs `p` | 50 Hz `n0` | 60 Hz `n0` | Typical 50 Hz Loaded RPM | Source |
| --- | --- | --- | --- | --- | --- |
| 2 | `1` | **`3,000 RPM`** | `3,600 RPM` | `~2,800–2,970 RPM` | Formula[^1]; IEC specs[^4] |
| **4** | **`2`** | **`1,500 RPM`** | `1,800 RPM` | **`~1,390–1,480 RPM`** | Same |
| **6** | **`3`** | **`1,000 RPM`** | `1,200 RPM` | **`~910–990 RPM`** | Same |
| 8 | `4` | `750 RPM` | `900 RPM` | `~700–740 RPM` | Same |

*(Watch imported 60 Hz equipment wired onto 50 Hz NZ grids—speed drops to `5/6`, cutting pump head and fan airflow unless approved by OEM!)*

## Testing on site

1. **Read nameplate first:** `1450 RPM` immediately identifies a 4-pole (`1500 RPM` sync) motor.
2. **Optical Tachometer Safely Outside Guards:** Isolate under [[safe.loto]] to stick reflective tape on the shaft/coupling, refit ALL guards, then read RPM safely from outside guards! On VSDs compute `n0 = 60 × f_out / p` first!

> [!WARNING]
> NEVER pull off belt or coupling guards while running to poke contact tachometers against spinning steel! Keep sleeves, hair, and tools clear of rotating shafts.

## Common faults

| Symptom | Cause | Check |
| --- | --- | --- |
| Harsh scraping screech + hot spot + high amps | **Rotor rub** from worn bearings / loose end-shield | Isolate & bar shaft over by hand feeling gritty binding |
| Heavy hum + vibration + high amps | Eccentric uneven air gap | Check bearing clearance & bent shaft |

## Memory hooks

- *`n0 = 60f/p`: divide total poles by TWO to get `p` (`50 Hz`: 2P=3000, 4P=1500, 6P=1000, 8P=750)!*
- *Right hand induces rotor current; Left hand pushes the rotor round!*

[^1]: LV Electrical Licensing Theory Bank (A09, A21, B55, B62, B64, C51).
[^2]: Tang Yunqiu, *Electrical Machinery* (5th ed.), Air-Gap Reluctance & Rotating MMF.
[^3]: Qin Zenghuang, *Electrical Engineering (Vol. 1)* (7th ed.), Right-Hand & Left-Hand Electromagnetic Rules.
[^4]: GB/T 28575 / IEC 60034 High-Efficiency Three-Phase Induction Motor RPM Schedules.
