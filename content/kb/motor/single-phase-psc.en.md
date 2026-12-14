---
title: Single-Phase PSC Motors & Multi-Speed FCU Fans
summary: Single-phase stator coils make zero starting torque until a series polypropylene run capacitor shifts Auxiliary winding current ~90° ahead of Main—never energize two FCU speed taps together!
---
## In plain English

One winding plugged into `230 V` single-phase creates an alternating tug-of-war—pushing forward and backward equally so the rotor hums dead still! **Permanent Split Capacitor (PSC)** motors place a **Start/Aux winding `90°` away in series with a continuous run capacitor**—turning FCU three-speed blowers, condenser fans, and capillary compressors into simple, reliable workhorses!

## How it works

### Pulsating Field = Zero Torque at Standstill

A single coil makes a stationary pulsating field equal to two counter-rotating fields cancelling cleanly at `0 RPM`[^1]. Flicking the blade starts whichever way you push—which is why a condenser fan with a dead capacitor hums at zero speed yet spins lazily if blown by a strong breeze!

### Main + Auxiliary + Continuous Run Capacitor (`Cr`)

- **Main (`Run`) Winding:** Thick wire, fewer turns, low DC ohms, inductive lag across `230 V` directly.
- **Auxiliary (`Start`) Winding:** Placed `90°` electrically away, thinner wire, more turns, wired **permanently in series with a `450 V` polypropylene CBB65 capacitor** (`XC > XL`) so aux current **leads** main current—creating steady rotation AND boosting `cosφ > 0.90`! Moderate starting torque (`0.5–0.8 Tn`) suits fans and pressure-equalized compressors cleanly (high back-pressure needs [[motor.cap-start]])[^1].

### Three-Speed Tap Control on FCU Blowers

Multi-speed FCU motors insert extra series stator turns to increase slip under fan drag[^2]:
- **High tap:** Direct to main winding → **lowest resistance**, strongest torque, top RPM.
- **Medium tap:** Adds tap section → medium ohms, medium RPM.
- **Low tap:** Adds full tap turns → **highest resistance**, slowest RPM!

> [!DANGER]
> **NEVER power two FCU speed taps simultaneously!** Landing High and Low to `230 V` together (or welded thermostat relays!) shorts the speed winding section like a dead transformer secondary—burning the motor out in under 5 minutes!

## Key figures

| PSC Motor Type | Typical Run Cap (`450 V AC`) | Typical 25 °C Winding Ohms | Diagnostic Rule | Source |
| --- | --- | --- | --- | --- |
| FCU / Split indoor blower (`30–80 W`) | `1.5–3.5 µF` | Tens to hundreds of Ω | Ohms climb stepwise High → Med → Low | FCU standards[^2] |
| Fixed split condenser fan (`40–150 W`) | `2.5–6 µF` | Tens to ~150 Ω | `<70%` rated µF runs slow & trips HP! | Same |
| PSC compressor (`1–3 HP`) | `25–60 µF` | `R(CR) 0.8–4 Ω`, `R(CS) 2–8 Ω` | Must verify `R(RS) = R(CR) + R(CS)` ([[comp.csr]]) | Motor theory[^1] |

## Testing on site

> [!DANGER]
> **NEVER push stalled blades with fingers or screwdrivers powered ON!** Apply [[safe.loto]], discharge run capacitors safely via bleed resistor (`<5 V DC`, [[safe.capacitor-discharge]]), then inspect!

1. **Spin shaft off-line:** Smooth free spin clears bearings; gritty binding condemns bearings.
2. **Pull one spade & measure µF:** A `3.0 µF` condenser fan cap degraded to `1.1 µF` STILL turns slowly—deceiving techs while tripping HP every hot afternoon! Replace with **exact rated µF** (oversizing burns aux windings!).
3. **Check open thermal fuse (`OL`):** Cold motor reading `OL` from Common to ALL taps usually means an embedded `130–135 °C` one-shot thermal fuse popped from long stalled overheating—replace both motor AND capacitor! *(To reverse generic PSC replacement motors safely, reverse one winding’s own leads per sticker—NEVER swap Main and Aux power!)*

## Common faults

| Symptom | Root Cause | Fix |
| --- | --- | --- |
| Hums still, runs scorching hot & trips | Open run cap or open aux winding | Isolate, bleed cap, test `µF` and winding sticker ohms |
| Fan spins sluggishly, unit trips afternoon HP | Weak run cap (`e.g. 1.8 µF` on `4 µF` cap) | Fit exact rated `450 V` P2 cap (never oversize!) |
| Cold motor reads `OL` from Common to every lead | Embedded `130 °C` thermal fuse popped | Fit new motor AND matching fresh cap |

## Memory hooks

- *Multi-speed FCU ohms rise High → Med → Low; power ONE speed tap ONLY!*
- *Slow spinning fan = degraded capacitor—swap exact µF, never oversize!*

[^1]: Tang Yunqiu, *Electrical Machinery* (5th ed.), Single-Phase PSC Motor Phase-Splitting.
[^2]: GB/T 19232 Fan Coil Units & HVAC Single-Phase PSC Motor Standards.
