---
title: Real Power (kW), Reactive Power (kvar), Apparent Power (kVA) & Power Factor
summary: Real power P (W) does cooling work, Reactive power Q (var) sustains magnetic fields, Apparent power S (VA) sizes feeders, and cosφ = P/S tracks efficiency of capacity use.
---
## In plain English

Think of AC power like pouring a cold pint of beer: **Real Power (`P`, Watts/kW)** is the liquid beer doing actual work (moving heat & spinning fans), **Reactive Power (`Q`, var/kvar)** is the frothy foam (magnetizing energy sloshing back and forth), **Apparent Power (`S`, VA/kVA)** is total glass volume sizing cables and transformers, and **Power Factor (`cosφ = P / S`)** is how much real beer fills the glass!

## How it works

- **Resistors (`R`)** consume **Real Power `P`** continuously (`W / kW`)—turning electricity irreversibly into heat or shaft work[^1][^2].
- **Ideal Inductors (`L`) & Capacitors (`C`)** are lossless **energy banks**: borrowing energy each quarter-cycle to build magnetic/electric fields and handing 100% back next quarter-cycle (`net P = 0`)! Yet **Reactive Power `Q` (`var`)** still drives heavy current through supply cables and transformers (`I²R` copper heating)[^1]!

### The Right-Angle Power Triangle & `cosφ`

```text
Apparent Power (Hypotenuse): S = U × I                   (VA / kVA)
Real Power     (Adjacent):   P = U × I × cosφ = S × cosφ (W / kW)
Reactive Power (Opposite):   Q = U × I × sinφ = S × sinφ (var / kvar)
Pythagoras:                  S² = P² + Q²
Power Factor:                cosφ = P / S
```

- **Pure resistive load (`φ = 0°`):** `cosφ = 1`, `P = S` (zero reactive foam).
- **Pure L or C (`φ = 90°`):** `cosφ = 0`, `P = 0`, and **`Q = U × I`** (all reactive current)[^2].
- **Induction motors / chillers:** `cosφ` sits around `0.80–0.88` full load, yet plummets to `0.2–0.4` lightly loaded because magnetizing reactive draw stays flat even with tiny shaft load[^1]! (Old magnetic-ballast fluorescents also sat around `cosφ ≈ 0.5`, whereas modern active-[[inv.pfc|PFC]] inverters reach `0.95–0.99`!)

## Key figures

| HVAC/R Load | Load Nature | Typical `cosφ` | Notes | Source |
| --- | --- | --- | --- | --- |
| Duct heaters / resistive | Pure resistive | `~1.0` | `P = U × I` | Circuit theory[^1] |
| 3-phase compressor / pump (full load) | Inductive | `0.80–0.89` | Falls to `0.2–0.4` unloaded—avoid oversizing! | Motor specs[^1] |
| Old magnetic-ballast lighting | Heavy inductive | `~0.45–0.55` | Largely replaced by high-PF LEDs / electronic drives | Licensing[^2] |
| Active-PFC inverter outdoor unit | Power-corrected | `0.95–0.99` | Boost inductor shapes clean sinusoidal current draw | [[inv.pfc]] |
| Plantroom utility threshold | Target lagged | `≥ 0.90–0.95` | Switched capacitor banks compensate inductive draw locally | GB 50052[^3] |

## Testing on site

NEVER clamp `30 A` on `400 V` mains and tell the FM `1.732 × 400 × 30 = 20.8 kW`—that’s **`20.8 kVA` Apparent Power `S`**! Multiply by real `cosφ` (`~0.85`) to get **`~17.7 kW` Real Power `P`**! At main switchboards, check the PFC controller reads `0.92–0.98` lagging; drops below `0.75` flag blown PFC fuses, welded contactors, or bulged capacitors.

## Common faults

Raising `cosφ` from `0.75` to `0.95` reduces `kVA` from `40` to `31.6 kVA` at steady `30 kW` load—yet never claims a flat `21%` kWh bill cut! Energy savings depend on reduced feeder losses, kVA peak demand charges, and tariffs; also distinguish displacement PF from total PF under VSD harmonics.

## Memory hooks

- *Real power in kW does the cooling; Reactive kvar builds motor flux; Apparent kVA sizes transformers; `cosφ = P/S`!*

[^1]: Qin Zenghuang, *Electrical Engineering (Vol. 1)* (7th ed.), AC Power & Power Factor Correction.
[^2]: LV Electrical Licensing Theory Bank (A11, A13, A16, A17, B74, C02, C44).
[^3]: GB 50052 Power Supply Design Code (Reactive Compensation).
