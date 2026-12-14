---
title: Fuses (Time-Current Curve, M-Effect & Neutral Prohibition)
summary: Fuses melt on I²Rt overcurrent, quench arcs via voltage-rated sand cartridges, protect motors ONLY against shorts (1.5–2.5× In), and NEVER go in Neutral/PEN lines!
---
## In plain English

A **fuse** (`FU`) is a one-shot short-circuit sacrificial guard: when thousands of fault amps hit, `I²Rt` melts its calibrated element inside milliseconds while silica sand snuffs the plasma arc—protecting cables and VSD power stages before fire breaks out.

## How it works

### Inverse Time–Current Curve vs Breaking Voltage Rating

- **Time-to-melt tracks Current ONLY (`I²Rt`):** Higher amps melt exponentially faster—independent of circuit voltage[^1][^2]!
- **Voltage rating governs ARC QUENCHING:** Putting a tiny `250 V` glass fuse into a `400 V` panel or `565 V DC` VSD bus lets plasma arc straight across the blown cartridge and explode! Rated fuse volts MUST meet or exceed max working AC/DC voltage[^1][^2]!

### Element Metallurgy: Zinc/Lead vs Copper/Silver M-Effect

Low-melting lead/zinc wires need thick cross-sections that spit heavy metal vapour on faults; thin silver/copper strips quench cleanly in sand yet melt too hot (`>960 °C`) on moderate overloads—so modern HRC fuses solder a tiny **tin bead (M-effect / Metallurgical Effect, 232 °C)** onto silver ribbon to merge clean arc quenching with prompt overload melt[^1][^2][^3]!

### Motor Sizing Formula (Short-Circuit Guard ONLY!)

- **Pure resistive (`heaters`):** `I_FU ≥ 1.0 × In`
- **Single squirrel-cage DOL motor:** `I_FU = (1.5 to 2.5) × In` (smaller than 5–7× locked-rotor current, surviving brief starts via inverse-time delay!)[^2][^4]
- **Multi-motor feeder:** `(1.5 to 2.5) × In(largest) + ΣIn(remaining)`

Because motor fuses sit ~2× full-load current, **fuses guard motors against SHORT CIRCUITS ONLY**—overload protection stays on the [[ctrl.thermal-relay|thermal overload relay]]!

### Discrimination & Absolute Neutral Ban

- **Upstream : Downstream ratio:** Keep upstream gG fuse ratings **`≥ 1.6 : 1`** above downstream branches so minor faults clear locally[^1].
- **Bottle/Screw Fuses (RL1):** ALWAYS wire live incoming supply to the **centre bottom contact** so changing fuses leaves the threaded collar dead[^2]!
- **NEVER fuse Neutral (`N`) or `PEN` conductors!** Blowing a 3-phase Neutral cooks single-phase boards across unbalanced phases (`400 V` surge!), and fusing a `PEN` puts `230 V` onto every appliance frame downstream[^2][^5]!

> [!DANGER]
> NEVER install fuses or switches inside Neutral (`N`) or `PEN` conductors! NEVER bridge blown HRC cartridges with wire strands—always prove downstream shorts cleared before fitting an exact slow/fast match!

## Key figures

| Application | Fuse Sizing Rule | Engineering Role | Source |
| --- | --- | --- | --- |
| Resistive heaters | `I_FU ≥ 1.0 × In` | Overload + short circuit | Sizing code[^2][^4] |
| Single cage motor | `I_FU = (1.5–2.5) × In` | **Short-circuit ONLY** (overload via FR) | GB 50055[^4]; Licensing[^2] |
| Multi-motor feeder | `(1.5–2.5)×In_max + ΣIn_rest` | Short-circuit feeder backup | Same |
| Discrimination ratio | `Upstream / Downstream ≥ 1.6` | Prevents total building blackout | IEC 60269-1[^1] |

## Testing on site

1. **Pull cartridges completely off-line to ohm-test:** Checking fuses in-situ reads fake continuity backward through motor windings or transformers! Good = `~0 Ω`; blown = `OL`.
2. **Live single-phase across-fuse drop:** Probe line-to-load of ONE fuse—`0 V` = good; `230/400 V` = blown!
3. **Blackened glass PCB fuse:** Copper-plated glass proves a dead MOV, rectifier, or [[inv.ipm|IPM short]] downstream—test power semiconductors before replacing!

## Common faults

| Clue | Cause | Fix |
| --- | --- | --- |
| New PCB fuse blows black immediately | Shorted MOV, bridge rectifier, PFC, or compressor | Diode/Megger test off-line before re-fusing |
| Blade fuse carrier scorched & slow-melted | Loose spring jaws overheating holder | Replace damaged carrier + matching HRC link together |

## Memory hooks

- *Current melts the fuse, Voltage quenches the arc; motor fuses size 1.5–2.5× In for shorts ONLY—and NEVER fuse Neutral or PEN!*

[^1]: IEC 60269-1 / GB/T 13539.1 Low-Voltage Fuses.
[^2]: LV Electrical Licensing Theory Bank (B05, B06, B14, B18, B31–B34, B39, B41, C07, C49, C50).
[^3]: Xu Zhihong, *Electrical Apparatus*, HRC M-effect & silica sand arc quenching.
[^4]: GB 50055 General Motor Power Distribution Design Code.
[^5]: GB 50054 / AS/NZS 3000 Earthing & Neutral Switching Prohibitions.
