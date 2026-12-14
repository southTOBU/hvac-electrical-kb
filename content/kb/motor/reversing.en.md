---
title: Phase Rotation, Reversing & Anti-Reverse Rules
summary: Swap ANY TWO supply phases to reverse a 3-phase motor (rolling all three keeps direction identical!), lock phase rotation on scroll compressors, and wait for 0 RPM before reversing!
---
## In plain English

Reversing any 3-phase induction motor takes swapping **ANY TWO phase leads** (rolling all three keeps the exact same direction!). Yet while reversing opens useful dampers, **running a scroll compressor backwards cooks it dry inside minutes**, and slamming reverse power onto a spinning impeller pulls **10–14× inrush arcs**!

## How it works

### Swap Two Phases ONLY (Don’t Roll All Three!)

Rotating fields march toward whichever winding peaks next (`L1 → L2 → L3`)[^1]:
- Hold `L1` fixed and swap **`L2 ↔ L3`**: sequence flips `U → W → V` and direction reverses immediately!
- Shifting all three leads one slot right (`L3→U, L1→V, L2→W`) stays forward `1-2-3`—nothing reverses!

### Why Reversing Before Full Stop Blasts 10–14× Inrush (`s ≈ 2`)

Reversing a 4-pole motor spinning at `+1450 RPM` instantly throws the magnetic field backward at `-1500 RPM`—crashing relative slip speed up to `2,950 RPM` (`s ≈ 2`, **double standstill!**)[^1][^2]. Current spikes **10–14× FLC**, flashing arcs across switches and twisting motor shafts! Wait for `0 RPM` first!

> [!TIP]
> **High-Rise Windmilling Condenser Fans:** Coastal gusts spin unpowered rooftop fans backwards. Modern inverter PCBs brake or sense windmilling RPM cleanly before driving forward so start spikes don’t blow fan IPMs!

### Reverse-Phase Fingerprints Across HVAC Equipment

1. **3-Phase Scroll Compressors (VRF / RTUs):** Scroll pockets ONLY compress in one direction! Running backwards causes metallic rattle, **zero suction/head pressure split**, low amps, and starved centrifugal oil pumps seizing the scroll inside minutes! Protect scrolls with **Phase Sequence Relays** ([[ctrl.relay]])—and after utility/switchboard cable works trip Phase Fault across a roof, swap two incomer mains leads, NEVER internal compressor factory wiring!
2. **Centrifugal Pumps & Fans (Deceptive Trap!):** Even running backwards, curved centrifugal impellers STILL sling water/air out the normal discharge outlet—**delivering just 30–50% flow/head at strange amps!** Always check coupling/sheave spin direction against the cast housing arrow on every commissioning job!
3. **Axial Propeller Fans:** Running backwards sucks hot condenser air back down across coils, tripping HP cutouts.

## Key figures

| Condition | Slip `s` | Current Surge | Critical Protection | Source |
| --- | --- | --- | --- | --- |
| Normal forward start | `s = 1.0` | `5–7 × In` | Properly rated DOL / Y–Δ / VSD | Motor theory[^1] |
| Reverse-plugging while spinning | **`s ≈ 2.0`** | **`10–14 × In`!** | Wait for `0 RPM` stop first! | Theory[^1]; Licensing[^2] |
| Dual-interlock reversing | Electrical + Mech | Blocks shorting `KM1/KM2` | Button NC + `KM(21–22)` NC | GB 50055[^3] |
| Phase sequence relay | `L1–L2–L3` + phase-loss | Blocks backward/single-phased scroll | Swap incomer pair (after LOTO!) | Commercial OEMs |

## Testing on site

> [!DANGER]
> **ALWAYS LOTO, Prove–Test–Prove dead across all 3 phases before swapping phase leads**—and NEVER jumper a tripped Phase Sequence Relay to test-bump a scroll compressor!

1. **Phase Rotation Meter:** Clip `L1/L2/L3` on incoming mains ahead of commissioning to confirm clockwise sequence (`R`).
2. **0.5-Second Jog Test (Pumps & Fans ONLY—NEVER Scroll Compressors!):** Watch shaft/sheave coast against the cast casing arrow during a brief 0.5 s bump before full run.

## Common faults

Low pump head after maintenance: verify spin arrow, valve positions, AND trapped air together; on VSD-driven pumps remember supply phase rotation never alters VSD output phase order—swap two leads ONLY on the VSD motor output!

## Memory hooks

- *Hold one phase and swap two; rolling all three accomplishes zero!*
- *Backwards scroll = flat gauges & screech; backwards centrifugal pump = STILL pumps forward at half head!*

[^1]: Tang Yunqiu, *Electrical Machinery* (5th ed.), Induction Motor Reversing & Plugging.
[^2]: LV Electrical Licensing Theory Bank (A01).
[^3]: GB 50055 General Motor Power Distribution Design Code.
