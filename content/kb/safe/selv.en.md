---
title: Extra-Low Voltage Safety (SELV, PELV & FELV)
summary: Understand ELV safety ceilings, 36 V / 24 V / 12 V inspection-lamp limits, and why isolated double-wound 24 V HVAC control differs from hazardous FELV PCB rails.
---
## In plain English

Why do BMS valve actuators, wall stats, and duct sensors run almost universally on **24 V**, while crawling inside a steel chiller water box drops inspection lamp voltage straight down to **12 V**? Standards cap maximum touchable voltage using true **double-wound safety isolating transformers** so even wet skin can’t pull lethal heart current!

## How it works

### ELV Limit Definition & Inspection-Voltage Ceilings

Under **IEC 61140 / GB/T 3805**, the **Extra-Low Voltage (ELV) Limit** is the **maximum voltage permitted between ANY two conductors, or any conductor and earth, under BOTH normal AND single-fault conditions**[^1][^2] (typically `≤ 50 V AC RMS` or `120 V ripple-free DC`).

In damp or conductive HVAC spaces where sweat slashes body resistance (`~500–800 Ω`), standards tighten portable lighting & tool limits further[^2][^3]:

| Environment Hazard | HVAC/R Site Equivalent | Max Safe Lamp Volts | Source |
| --- | --- | --- | --- |
| Dry hazardous plant | Dry plantroom floor inspection | `≤ 36 V` (42 V tools) | GB 50034[^3] |
| **Damp & conductive contact** | **Wet ceiling FCU voids, underground tunnels, beside towers** | **`≤ 24 V`** | Licensing B04[^2]; GB 50034[^3] |
| **Confined metallic / soaked** | **Inside steel chiller water-boxes, tanks, boilers, steel ducts!** | **`≤ 12 V`!** (6 V submerged) | **Licensing B04**[^2]; GB 50034[^3] |

### Never Trust Autotransformers or Resistor Dividers!

Reading `24 V` between two wires NEVER proves safety! An **autotransformer** shares primary copper—if Active and Neutral flip, both "24 V" wires sit at **230 V to earth**! Genuine **SELV** requires two rules[^1][^4]:
1. **True Safety Isolating Transformer (IEC 61558-2-6):** Physically separated primary & secondary windings with double insulation or an earthed screen.
2. **Floating Secondary (SELV):** Neither leg of a 12 V/24 V SELV secondary touches earth or any other circuit—touching one bare leg completes zero circuit to your boots!

### HVAC 24 V Controls: SELV vs PELV vs Deadly FELV

- **SELV (Safety ELV):** Safety-isolated AND secondary completely ungrounded (12 V vessel lamps, isolated stats).
- **PELV (Protective ELV):** Safety-isolated with ONE secondary point (`0 V / COM`) deliberately earthed at a single point for noise-free BMS analog references ([[sens.signals]] / [[bas.ddc]])[^1][^4].
- **FELV (Functional ELV — DANGER!):** Low voltage WITHOUT safety isolation! **The `+5 V` and `+15 V` rails on an inverter PCB sit directly on a hot mains-referenced DC bus!** Touching them bare-handed shocks straight to 230/325 V!

## Key figures

| System | Isolation Source | Earth Connection | HVAC/R Example | Source |
| --- | --- | --- | --- | --- |
| **SELV** | Safety isolating xfmr / battery | **Floating (NO earth!)** | Inside-vessel 12 V lamps, Class III tools | IEC 61140 / IEC 60364-4-41[^1][^4] |
| **PELV** | Safety isolating xfmr / PSU | **One point earthed (`COM–PE`)** | Commercial BMS 24 V DDC & actuator buses | IEC 60364-4-41[^4] |
| **FELV** | Non-isolated (autoxfmr / SMPS hot-gnd) | **NOT shock-safe!** | **Inverter outdoor PCB +5 V / +15 V rails!** | Same[^4] |

## Testing on site

To prove a portable lamp or control transformer is genuinely safety-isolated: isolate both sides, pull all leads clear, and **500 V Megger primary-to-secondary** plus **windings-to-frame** ([[meter.megger]]): true isolating transformers read **tens/hundreds of MΩ** between primary and secondary! Any direct Ohms continuity marks a dangerous autotransformer—bin it immediately!

## Common faults

Reading `5 V` across two unknown PCB pins only shows potential *between those two pins*—never whether both sit at 325 V DC to earth! Check schematics for isolation barriers before touching or hooking earthed oscilloscope probes onto inverter boards!

## Memory hooks

- *General dry 36 V, damp voids 24 V, inside steel chiller water-boxes 12 V!*
- *SELV floats cleanly, PELV earths one `0 V` ref cleanly, and FELV (inverter 5 V/15 V) bites at mains potential!*

[^1]: IEC 61140 / GB/T 3805 Extra-Low Voltage (ELV) Safety Limits.
[^2]: LV Electrical Licensing Theory Bank (B04, B22).
[^3]: GB 50034 / GB/T 13869 Confined & Wet Portable Lighting Voltages.
[^4]: IEC 60364-4-41 / GB/T 16895.21 SELV, PELV & FELV Protection Standards.
