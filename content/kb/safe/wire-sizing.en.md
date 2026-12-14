---
title: Cable Sizing, Derating, Volt-Drop & Ib ≤ In ≤ Iz Coordination
summary: Apply insulation/grouping derating, check ≤ 5% voltage drop on long rooftop runs, and obey Ib ≤ In ≤ Iz protection coordination (plus NZ AS/NZS 3008 thermal insulation rule).
---
## In plain English

Sizing cable and breakers for a roof VRF or chiller pump isn’t pub-rule guesswork: **undersized cable behind an oversized breaker cooks insulation into a ceiling fire without ever tripping the breaker; a 120 m roof run sized without volt-drop math crashes compressor voltage below 350 V every hot afternoon!** Master **Derating + Volt-Drop + `Ib ≤ In ≤ Iz`**[^1][^2]!

> [!WARNING]
> **#1 Switchboard Fire Hazard:** Putting a large breaker onto small cable (`In > Iz`)! A circuit breaker’s primary job is protecting cable insulation from melting—putting a `32 A` MCB on buried `2.5 mm²` cable lets `28 A` bake the wall indefinitely!

## How it works

### Gate 1: Cable Rating `Iz` Drops With Heat & Grouping!

Per **IEC 60364-5-52 / AS/NZS 3008.1.2**, actual continuous rating `Iz` depends on[^1][^3]:
1. **Insulation Temp Rating:** Standard PVC (`70 °C`) vs commercial **XLPE (`90 °C`)**—XLPE carries ~20–25% higher amps at the same mm².
2. **Installation Method:** Open ventilated tray runs coolest; enclosed conduit/wall runs drop capacity (`~14–15 A` for `1.5 mm²`, `19.5–21 A` for `2.5 mm²`, `26–27 A` for `4 mm²`, `34 A` for `6 mm²`, `46 A` for `10 mm²` enclosed 1-phase PVC @ 30 °C; 3-phase lower by ~10–15%).
3. **Ambient Temp & Grouping Derating:** A `45 °C` sun-baked roof tray (`×0.79`) packed with 4 grouped circuits (`×0.65`) cuts effective cable capacity in **HALF** (`0.51×`)!

### Gate 2: The Protection Triangle `Ib ≤ In ≤ Iz` (and `MCA / MOP`)

Every branch circuit MUST obey[^2]:

```text
Ib (Design Load Current)  ≤  In (Breaker / Fuse Rating)  ≤  Iz (Derated Cable Ampacity)
(Standard MCB trips reliably within I2 = 1.45 × In ≤ 1.45 × Iz whenever In ≤ Iz holds!)
```

Where OEM nameplates list **`MCA` (Minimum Circuit Ampacity)** and **`MOP` (Maximum Overcurrent Protection)** ([[motor.nameplate]]): size derated cable **`Iz ≥ MCA`** and pick breaker `In` up to **`MOP`** max[^3]!

### Gate 3: Long-Run Voltage Drop (`Δu% ≤ 5%`)

Running 120 m up to a roof VRF adds resistance! Keep total voltage drop **`≤ 5%`** (AS/NZS 3000 / GB 50052) using hot copper resistivity `ρ ≈ 0.02 Ω·mm²/m`[^1][^2]:

```text
• 1-Phase 230 V (2-way L + N):   ΔU = 2 × I × L × 0.02 ÷ S = 0.04 × I × L ÷ S  (≤ 11.5 V max)
• 3-Phase 400 V (√3 × 1-way):   ΔU = √3 × I × L × 0.02 ÷ S ≈ 0.035 × I × L ÷ S (≤ 20 V max)
```

### Worked Example: 12HP 3-Phase Rooftop VRF (`26 A`, `L = 120 m`)

With derated XLPE ratings (`6 mm² = 36 A`, `10 mm² = 50 A`):
1. `Ib = 26 A` → pick `In = 32 A` MCB (`26 ≤ 32 ≤ 36 A` passes `6 mm²` thermally!).
2. Check 120 m volt-drop on `6 mm²`: `ΔU = 0.035 × 26 × 120 ÷ 6 = 18.2 V` (`4.55%`—dangerously close to 5% on a sagging summer grid plus starting dip!).
3. **Upsize to `10 mm²` (`5×10 mm²` XLPE):** `ΔU = 0.035 × 26 × 120 ÷ 10 = 10.9 V` (`2.73%`), cutting cable loss by 40% cleanly (`26 ≤ 32 ≤ 50 A`)!

## Key figures

| Enclosed Copper TPS/PVC (1-Ph) | Typical Max MCB | Common HVAC Load | Source |
| --- | --- | --- | --- |
| `2.5 mm²` (`~19–21 A`) | **`16 A`** (`20 A` clipped free air) | Small wall splits / FCU sub-circuits | AS/NZS 3008[^3]; IEC[^1] |
| `4 mm²` (`~26–28 A`) | **`20 A` or `25 A`** (NO 32 A!) | 2–3HP single-phase heat pumps | Same |
| `6 mm²` (`~33–36 A`) | **`32 A`** | Heavy single-phase ducted units | Same |
| `10 mm²` (`~45–50 A`) | **`40 A`** | 5–12HP 3-phase VRF / RTUs | Same |

## Testing on site

1. **Crimp bootlace ferrules onto fine-stranded flex** entering screw cages—bare splayed strands halve contact area and cook terminals!
2. **NEVER twist copper onto aluminium wire directly:** Galvanic corrosion builds powdery insulating oxide and catches fire—use friction-welded **bi-metallic lugs**[^4]!
3. **Verify loaded source-to-unit volt-drop:** Run unit at full load; compare DB outgoing vs unit terminal volts (`398 V → 390 V = 2.0%` great; a `30 V` drop over 50 m flags a burnt isolator or loose junction lug!).

## Common faults

Pump amps sit below rated cable chart yet terminals blister? Inspect actual grouping, ambient heat, thermal insulation derating, loose lug crimps, and fault-loop `Zs`—NEVER fit a bigger breaker!

## Memory hooks

- *Load ≤ Breaker ≤ Derated Cable—never wrap 20 A TPS in pink batts behind a 20 A breaker!*
- *Over 50 m? Run volt-drop math; crimp ferrules on flex; bi-metallic lugs for Cu–Al!*

> [!NZ]
> Under **AS/NZS 3000 & AS/NZS 3008.1.2**, pulling standard `2.5 mm²` TPS cable completely buried inside ceiling fibreglass batts (**Completely Surrounded by Thermal Insulation**) slashes ampacity roughly in **HALF (`×0.5` derating)**—dropping a 20 A cable down to ~10–13 A! Clip clear above batts or upsize cable and coordinate properly[^3]!

[^1]: IEC 60364-5-52 / GB/T 16895.6 Cable Current-Carrying Capacities & Derating Factors.
[^2]: GB 50054 / GB 50052 Overload Coordination (`Ib ≤ In ≤ Iz`) & Voltage Drop Limits.
[^3]: AS/NZS 3000 & AS/NZS 3008.1.2 Selection of Cables (New Zealand Conditions) + OEM MCA/MOP Specs.
[^4]: GB 50303 / AS/NZS 3000 Conductor Termination & Bi-Metallic Joint Standards.
