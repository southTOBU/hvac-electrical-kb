---
title: Chiller Electrical Controls & Plant Sequencing Interlocks
summary: Compare modular scrolls, Y–Δ / soft-started twin-screws, and HV/Maglev centrifugals; enforce Valve → Tower/CW/CHW Pumps → Flow Proof → Chiller startup and 3–5 min pump overrun!
---
## In plain English

Commercial chillers are a building’s single most expensive mechanical assets—starting smoothly via **Star–Delta, Soft Starters, or VSDs**, unloading down to `7 °C` CHW cleanly, and surviving ONLY if you obey the sacred interlock rule: **Open Valves → Run Pumps → Prove Real Flow → Start Chiller** (and NEVER bridge flow or freeze cutouts!)[^1][^2]!

> [!DANGER]
> **#1 Million-Dollar Plant Destroyer: NEVER bridge a paddle or ΔP flow switch!** Running a chiller barrel with stalled CHW freezes tubes solid inside **10–30 seconds**—bursting copper, flooding oil sumps with muddy water, and writing off the entire machine!

## How it works

### Three Commercial Chiller Power Architectures[^1][^2]

1. **Air-Cooled Modular Heat Pumps (`65–130 kW`):** Rooftop banks of scrolls + axial fans + EEVs linked via [[sens.rs485|RS-485]] staging modules on water temp.
2. **Water-Cooled Twin-Screw (`300–1,800 kW`):** `400 V` cage motors (`75–350 kW`) on Star–Delta, Soft-Start, or VSD; hydraulic oil **Slide Valve (`25–100%`)** MUST return to `0–25%` unloaded before every start!
3. **Centrifugal & Oil-Free Maglev (`1,000–7,000+ kW`):** Conventional `400 V–10 kV` IGV centrifugals watch low-load Surge; Maglevs use PM high-speed drives + active magnetic bearings requiring soft-stop rundown ([[chiller.centrifugal-maglev]]).

### Ironclad Start / Stop Sequencing ([[draw.typical-circuits]])[^1][^3]

- **Startup:** Open CHW & CW butterfly valves (`Limit DI`) → Run CW pump + Tower fan + CHW pump → **Flow Switches close cleanly** → Chiller confirms **`8–12 h` oil sump preheat** (`≥ 10 K` over ambient) & zero alarms → Compressor starts unloaded!
- **Shutdown:** Unload & stop Chiller FIRST → **Keep CHW/CW pumps running `3–5 minutes`** flushing cold spots → Stop pumps → Close valves!

### Seven Hard-Line Chiller Safeties[^2]

1. Instant **Flow-Loss Cutout (`1–3 s`)** on CHW & CW!
2. **Freeze Cutout (`≤ 3–4 °C` CHW out / `≤ 1–2 °C SST`)**.
3. Dual **Electronic + Mechanical HP/LP Switches**.
4. **Phase Loss / Reversal / Overload / INT69 PTC (`T1–T2`)**.
5. **Oil ΔP / Oil Level** protection.
6. **High Discharge Temp (`Td`)**.
7. **Anti-Short-Cycle Timer (`10–15 min` between starts)**!

## Key figures

| Chiller Spec | Design Rating | Field Check | Source |
| --- | --- | --- | --- |
| CHW Return / Supply | **`12.0 °C` in / `7.0 °C` out** | Modulates capacity off `7.0 °C` LWT | GB/T 18430.1[^2] |
| CW Enter / Leave | **`32.0 °C` in / `37.0 °C` out** | Too hot = HP; `< 18 °C` = low oil ΔP | Same[^2] |
| Barrel Freeze Cutout | **`~3.0–4.0 °C`** LWT | Never adjust lower or jumper! | Chiller specs[^2] |
| Oil Preheat Window | **`8–12 h`** (`≥ 10 K` sump SH) | Wait patiently post-outage ([[comp.crankcase-heater]]) | GB 50274[^3] |

## Testing on site

1. **Chiller Locked on "Water Flow Fault":** Pump running with `9 K` CHW split = real starvation (clean pump **Y-strainer**, check broken butterfly shaft pins!). Loud rushing water yet flow open = pull switch & check microswitch/snapped paddle ([[chiller.hydronics-flow]]).
2. **Chiller Trips "High Condenser Pressure":** Compare matched probes across CW in/out—cool `30 → 33 °C` CW (`small 3 K ΔT`) + huge `SCT − CWT` = **scaled tubes or air** ([[chiller.approach-temp]]), NOT overcharge!

## Common faults

Chiller receives Start command yet stays idle? Inspect Flow permit, Freeze status, Anti-short-cycle countdown, Oil preheat status, and First-Fault memory—never force outputs past missing permits!

## Memory hooks

- *Valves → Pumps → Flow Switch → Chiller; Stop Chiller first, keep pumps 5 min last; cool CW + HP trip = scaled tubes!*

[^1]: GB 50736 Commercial Chiller Sequencing & Hydronic Interlocks.
[^2]: GB/T 18430.1 / ASHRAE Standard Water-Cooled Chiller Safety & Rating Envelope.
[^3]: GB 50274 Chiller Oil Preheat & Commissioning Requirements.
