---
title: Direct-On-Line (DOL) vs Reduced-Voltage Starting (Y–Δ, Autotransformer & Soft Start)
summary: DOL locked-rotor starts pull 5–7× FLC; Star–Delta cuts BOTH line amps and torque down to 1/3 (requiring 400 V Δ motors unloaded!), while autotransformers give k² scaling on 3 leads.
---
## In plain English

Locked at `0 RPM` (`s = 1`), squirrel-cage motors pull **`5–7 × FLC`**—collapsing switchboard voltage and tripping adjacent chiller PCBs! Small motors (`≤ 7.5 kW` or within grid volt-drop caps) start **Direct-On-Line (DOL)**; big pumps & unloaded screws reduce starting voltage via **Star–Delta (cutting BOTH amps & torque to `1/3`), Autotransformers, Soft Starters, or VSDs**!

## How it works

### Three Starting Rules & DOL Thresholds[^1][^2]

1. Minimize starting current while keeping enough breakaway torque;
2. Keep starter gear simple and reliable;
3. **Start UNLOADED!** (Screw slide valves backed to `0–25%`, centrifugal pumps started against shut discharge/light head, splits equalized ≥3–5 min!).
- **DOL limit:** Traditional rule of thumb `≤ 7–7.5 kW`[^2]; engineering standard checks **busbar dip ≤ 10% frequent / ≤ 15% infrequent**[^3].

### Why `≥ 4 kW` Motors Wind `400 V Δ`: Star–Delta (`Y–Δ`) Proof!

Standard motors `≤ 3 kW` wind `400 V Y`, while **`≥ 4 kW` wind `400 V Δ`[^4]** specifically to allow **Star–Delta reduced-voltage starting**[^1][^2]:
1. **In Star (`Y` for 5–10 s):** Each winding gets `230 V` (`1 / √3` of `400 V`)!
2. **Grid Line Current drops to `1/3` (`33.3%`):** `ILY = (UL/√3)/Z` vs `ILΔ = √3·(UL/Z)` → exact `1/3` ratio!
3. **Starting Torque ALSO drops to `1/3` (`33.3%`):** Because `T ∝ UP²` → `(1 / √3)² = 1/3`!

Hence **Star–Delta works ONLY on light/unloaded starts** (pumps, fans, unloaded screw chillers)—loaded piston compressors stall in Star!

### Other Reduced-Voltage Starters (All Lower **Stator** Volts Only!)

- **Stator Resistor / Reactor:** Voltage drops to `k` → grid current drops `k`, yet torque collapses **`k²`** (`wasting heat`)!
- **Autotransformer Starter (Tap `k` = 65% or 80%):** Works on ANY 3-lead motor (`Y` or `Δ` sealed!) and scales **BOTH torque AND grid line amps by `k²`** (`64%` torque for only `64%` grid amps on 80% tap!)[^1][^2].
- **SCR Soft Starter & VSD:** Smooth ramp on 3 wires cleanly without `Y–Δ` changeover spikes (`1.2–1.5×` start amps on VSDs!).

## Key figures

| Method | Winding Volts | Grid Start Amps (vs DOL) | Start Torque (vs DOL) | Motor & Load Fit | Source |
| --- | --- | --- | --- | --- | --- |
| **DOL** | `100%` | `100%` (`5–7×`) | `100%` | `≤ 7.5 kW` / grid dip check | Code[^3]; Licensing[^2] |
| **Star–Delta (`Y–Δ`)** | `1/√3` (`57.7%`) | **`1/3` (`33.3%`)** | **`1/3` (`33.3%`)** | **6 leads, `400 V Δ` rated, light/unloaded ONLY!** | Theory[^1]; Licensing[^2] |
| **Autotransformer (`k`)** | `k` (`65% / 80%`) | **`k²` (`42% / 64%`)** | **`k²` (`42% / 64%`)** | Any 3-lead motor; heavier loads | Same |
| **Stator Resistor/Reactor** | `k` | `k` | `k²` | Heavy torque penalty | Same |
| **Soft Starter** | Smooth ramp | `2.5–4×` limited | Smooth, zero changeover spike | 3 leads, large pumps/chillers | IEC 60947-4-2[^5] |

## Testing on site

1. **Star–Delta Timer (`KT`) Mistakes:** Too short (`2 s`) bangs Delta before speed builds—tripping MCCBs identically to DOL! Stuck in Star (`230 V` under load) bakes the motor tripping thermal overloads in minutes! Time steady acceleration (`5–10 s` typical) listening for clean pitch plateau before switchover.
2. **Swapped 6-Lead Phasing (`U1/V1/W1` vs `U2/V2/W2`):** Mis-numbered wires after motor swaps run cleanly in Star then flash-short at Delta transition—tag and ohm-pair every lead!

## Common faults

Trips ONLY at Y→Δ transition? Check event clocks, acceleration RPM, 6-lead phasing, mechanical interlocks, and 50–100 ms timer dead-time before ever lengthening timers or raising breaker settings!

## Memory hooks

- *Star–Delta cuts BOTH current AND torque down to `1/3`—light starts only on 6-lead `400 V Δ` motors; autotransformers take any 3-lead motor and scale BOTH by `k²`!*

[^1]: Tang Yunqiu, *Electrical Machinery* (5th ed.), Three-Phase Induction Motor Starting.
[^2]: LV Electrical Licensing Theory Bank (A25, B03, B07, B28, B35, B43, B44, B53, B54, C27, C52).
[^3]: GB 50055 General Motor Power Distribution Design Code.
[^4]: Standard 3-Phase Induction Motor Connection Conventions (`≤3 kW Y`, `≥4 kW Δ`).
[^5]: IEC 60947-4-2 / GB/T 14048.6 Semiconductor Soft Starters.
