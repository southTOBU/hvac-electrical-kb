---
title: Sinusoidal AC — Amplitude, Frequency, Phase, RMS & Peak
summary: A sine wave is locked by Amplitude, Frequency/Angular Freq, and Initial Phase; 230 V / 400 V RMS mains charge inverter DC buses up to √2 peak (325 V / 566 V DC).
---
## In plain English

Alternating current reverses direction smoothly on a **sine wave** defined by **Peak Amplitude (`Um`), Frequency (`f` or `ω`), and Phase (`φ₀`)**. Utility ratings like `230 V` and `400 V` are **RMS** (heating-equivalent) values—once rectified into a VSD bulk capacitor, that capacitor charges right up to **`√2` times higher (Peak = `~325 V` or `~566 V DC`)**!

## How it works

Spinning alternators naturally generate smooth sine waves—the only wave shape that keeps its pure frequency through transformers, motor windings, and power-factor capacitors without creating motor-baking harmonics[^1].

### Three Defining Elements of a Sine Wave

```text
u(t) = Um × sin(ωt + φ₀)
```

1. **Peak Amplitude (`Um`):** Wave peak height.
2. **Angular Frequency (`ω`, rad/s) or Frequency (`f`, Hz):** Rate of cycling (`50 Hz` in NZ & China → period `T = 1 / 50 = 0.02 s = 20 ms`, crossing zero twice every 20 ms—helping AC contactors extinguish arcs every 10 ms!).
3. **Initial Phase (`φ₀`):** Angle position at `t = 0`[^1][^2].

```text
f = 1 / T              (Frequency & period are exact reciprocals)
ω = 2π × f = 2π / T    (At 50 Hz, ω ≈ 314 rad/s)
```

### RMS vs Peak: Why 230 V AC Becomes 325 V DC Inside Inverters

RMS (Root Mean Square) equals the DC value producing the exact same heat in a resistor. For any clean sine wave[^1]:

```text
Um = √2 × U ≈ 1.414 × U
U  = Um / √2 ≈ 0.707 × Um
```

Why that `1.414` factor catches techs off guard daily:
- **NZ 1-Phase `230 V` AC → `230 × 1.414 ≈ 325 V DC` passive DC bus!** (Active Boost [[inv.pfc|PFC]] boosts running buses up to ~380–400 V DC; China `220 V → ~311 V DC`.)
- **NZ 3-Phase `400 V` AC → `400 × 1.414 ≈ 566 V DC` passive DC bus!** (`380 V → ~537 V DC`; under load ~510–565 V DC.)

> [!NZ]
> Under **AS/NZS 3000**, New Zealand & Australian supplies run **230 V / 400 V @ 50 Hz**[^4]—so healthy standby VSD DC buses read `~325 V DC` (1-phase) or `~565 V DC` (3-phase), ~20–30 V higher than older Chinese figures. Don’t mistake normal NZ bus volts for over-voltage!

## Key figures

| Supply System | RMS (DMM AC V) | Sine Peak `Um = √2 × U` | 50 Hz Period & `ω` | Source |
| --- | --- | --- | --- | --- |
| NZ 1-Phase / 3-Phase | **230 V / 400 V AC** | **~325 V / 566 V** | `20 ms`, `314 rad/s` | AS/NZS 3000[^4] |
| China 1-Phase / 3-Phase | 220 V / 380 V AC | ~311 V / 537 V | `20 ms`, `314 rad/s` | GB/T 156[^3] |
| 60 Hz North America / Marine | 120 / 208 / 460 V AC | `1.414 × RMS` | `16.7 ms`, `377 rad/s` | Circuit theory[^1] |

## Testing on site

1. **Mains RMS:** Probe `L–N` or `L1–L2–L3` directly on AC Volts (`230 V` / `400 V`).
2. **Use True-RMS on VSDs & Inverters:** Cheap average-responding meters assume pure sine shapes (`×1.11`) and under-read PWM drive outputs and harmonic SMPS draws by 20–40%! Always carry a **`True RMS`** DMM & clamp ([[meter.digital-multimeter]]).
3. **Check Generator Hz:** On backup diesel generators, switch DMM to `Hz`—governor drift (`46 Hz` or `54 Hz`) upsets fixed pump flows and control transformers!

## Common faults

Two True-RMS meters can disagree on a VSD output due to bandwidth limits, crest factor, and low-pass filtering—check meter specs and NEVER multiply PWM RMS outputs by `1.414`!

## Memory hooks

- *Three sine traits: Peak, Frequency/ω, and Phase—period derives from `1/f`.*
- *NZ `230 V × 1.414 = 325 V` DC bus; `400 V × 1.414 = 566 V` 3-phase DC bus!*

[^1]: Qin Zenghuang, *Electrical Engineering (Vol. 1)* (7th ed.), Sinusoidal AC Circuits.
[^2]: LV Electrical Licensing Theory Bank (A05, B37, C40).
[^3]: GB/T 156-2017 Standard Voltages.
[^4]: AS/NZS 3000 Electrical Installations (Wiring Rules).
