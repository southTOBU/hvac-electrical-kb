---
title: Low-Voltage Circuit Breakers (MCB, MCCB & ACB)
summary: Thermal inverse-time bimetal guards overload while magnetic instantaneous trip clears shorts—size Type D / 8–15× FLC past compressor inrush and check Zs sensitivity.
---
## In plain English

A circuit breaker (`QF`, covering **MCB**, **MCCB**, and **ACB**[^2]) packs TWO independent trip elements inside one moulded shell: a **slow-bending thermal bimetal** that trips warm on sustained overloads, and a **fast electromagnetic trip coil** that snaps cold in milliseconds on dead shorts—and resets cleanly once cleared!

## How it works

### Thermal Trip (Overload) vs Magnetic Trip (Short-Circuit)

- **Thermal Overload Trip:** Current heats a bimetal strip bending toward release—time-to-trip depends inversely on overload multiple, ambient heat, and prior load history (check the OEM time-current curve!)[^3].
- **Magnetic Instantaneous Trip:** Huge currents slam the trip latch open in milliseconds—triggered by true bolted shorts OR excessive motor locked-rotor spikes (casing warmth never tells which!).
- **Large Breakers With Closing Resistors:** High-capacity breakers fitted with pre-insertion closing resistors tolerate milliseconds only—NEVER crank manual handles slowly! Always snap closed via charged spring/motor mechanisms[^3]!

### MCB Curves (B / C / D) & Motor MCCB Settings

Under **IEC 60898-1 / AS/NZS 60898.1**:
- **Curve B (`3–5 × In`):** Pure resistive heaters & long weak feeders.
- **Curve C (`5–10 × In`):** Lighting, general power, VSDs & soft-started loads.
- **Curve D (`10–20 × In`):** **DOL fixed-speed compressors, large pumps & control transformers** clearing startup surges!

For industrial **MCCB** motor protection, instantaneous magnetic settings must exceed locked-rotor spikes: **`8–15 × FLC`** for squirrel-cage DOL motors (`3–6 ×` for gentler wound-rotor starts)[^3][^4].

### Maximum Ceiling Check: End-of-Run Earth Fault Loop Sensitivity

Never oversize magnetic trip curves blindly! At the far end of a long feeder cable, line resistance drops earth-fault current (`Ik.min`). If magnetic threshold exceeds `Ik.min`, a dead short at the rooftop unit won’t trip instantaneously and cooks the cable!
- Keep **`Iset ≤ Ik.min ÷ 1.3`** (legacy threshold `1.25×`)[^3][^5]—if long runs fail fault-loop speed, upsize cable copper or fit RCD protection!

## Key figures

| Curve / Setting | Trip Range / Rule | Best HVAC Fit | Source |
| --- | --- | --- | --- |
| MCB Curves B / C / D | B `3–5 In`; C `5–10 In`; D `10–20 In` | Curve D handles DOL compressor inrush | IEC 60898-1[^1] |
| MCB Thermal Band | Holds `1.13 In` (`≥1 h`), trips `1.45 In` (`<1 h`) | Coarse wire guard—motors still need thermal overload relays | Same[^1] |
| MCCB Motor Mag Setting | Cage `8–15 In`; Wound `3–6 In` | Clears motor start surges cleanly | GB 50055[^4]; Licensing[^3] |
| End-of-Line Sensitivity | `Ik.min ≥ 1.3 × Iset` (`1.25×` licensing) | Guarantees fast disconnection at furthest load | AS/NZS 3000 / GB 50054[^5] |

## Testing on site

When a breaker trips ([[ts.trip-on-power]]), leave it OFF! From the safe zone, record first-fault indicator, breaker type, and trip timing—never slap breakers back ON blindly to test faults!
1. **Instant Trip:** Audit fault log, scorch marks, and startup surge vs short; LOTO & 500 V Megger per [[meter.megger]] (high IR doesn’t prove correct curve coordination!).
2. **Delayed Thermal Trip:** Compare logged 3-phase amps vs nameplate, dial settings, and panel ambient; burnt lugs often trip breakers thermally even below rated amps!

> [!WARNING]
> NEVER re-close repeatedly onto suspected short circuits! After clearing a major fault, inspect breaking-capacity condition and downstream damage per OEM rules before re-energizing.

## Common faults

| Symptom | Root Possibility | Verification |
| --- | --- | --- |
| Hot-afternoon startup nuisance trips | Prolonged ramp, peak load, or tight curve/loop | Compare start curve, fault loop `Zs`, and cable volt-drop before swapping curves |
| Delayed trip below rated current | Burnt lug heating breaker shell OR hot enclosure | Thermal scan + loaded pole volt-drop check |
| ACB refuses to close | Lockout flag not reset, discharged spring, or active interlock | Check protection flag & upstream lockouts—never force latch |

## Memory hooks

- *Check first-fault timing first; never re-close onto bolted shorts.*
- *Cage motors need `8–15×` / Type D instantaneous headroom—always prove `Zs` trips within `0.4 s`!*

> [!NZ]
> Under **AS/NZS 3000 Section 8**, every new HVAC circuit must pass a **Fault-Loop Impedance (`Zs`)** test proving earth faults clear within **0.4 s** (or 5 s on sub-mains). Note Type D MCBs allow only HALF the `Zs` of Type C—long roof runs often need bigger cable copper or RCBO protection[^5]!

[^1]: IEC 60898-1 / GB/T 10963.1 Miniature Circuit Breakers.
[^2]: IEC 60947-2 / GB/T 14048.2 Industrial MCCBs.
[^3]: LV Electrical Licensing Theory Bank (A23, B68, C06, C08, C34).
[^4]: GB 50055 / AS/NZS 3000 Motor Circuit Protection.
[^5]: AS/NZS 3000 & GB 50054 Fault-Loop Sensitivity Requirements.
