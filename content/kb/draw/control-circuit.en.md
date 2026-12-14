---
title: Control Loops — Seal-In Latching, Interlocks & Under-Voltage Drop-Out
summary: Master the classic Start–Hold–Stop circuit: KM(13–14) latches the coil and automatically drops out on outages (no-volt protection) while NC aux contacts interlock opposing contactors.
---
## In plain English

Ninety percent of industrial pumps, fans, and compressor starters are built on one identical **Start–Hold–Stop latching circuit**: wiring the contactor’s own `13–14` NO auxiliary contact in parallel across `Start` latches the coil (`Seal-In`), drops out safely when mains vanish (`No-Volt / Zero-Volt Protection`), releases during brownouts (`Under-Voltage Protection`), and wires NC contacts in series with opposing coils (`Interlocking`)!

## How it works

Trace this single control path from Active (`L` / `24 V`) to Neutral (`N` / `0 V`)[^1]:

```text
Control L ──[FU Fuse]──[FR 95-96 NC]──[SB1 Stop NC]──┬──[SB2 Start NO]──┬──[KM Coil A1-A2]── Control N
                                                      │                   │
                                                      └──[KM 13-14 NO]────┘
```

1. **Jogging (Without `KM 13–14`):** Press `SB2` → coil pulls in; release `SB2` → pump stops immediately.
2. **Start & Seal-In Latch:** Press `SB2` → `KM` pulls in main poles AND snaps aux **`KM(13–14)`** shut in parallel → release `SB2`, current keeps feeding through `13–14` cleanly[^1]!
3. **Normal Stop & Overload Trip:** Pressing `SB1` NC—or `FR 95–96` tripping—breaks the main line, drops `KM`, and snaps `13–14` back open!
   - **Rule of Thumb:** Wire ALL **Stops, E-Stops & Safety Cutouts (`FR 95–96`, HP, Freeze) in SERIES (NC)** so any fault or snapped wire fails SAFE; wire ALL **Starts & Latching in PARALLEL (NO)**!

### Built-In No-Volt (Zero-Volt) & Under-Voltage Protection

- **No-Volt Protection (Zero-Volt Protection) — Prevents Unexpected Restart After Outage!** If mains drop while a tech cleans belts inside an un-isolated panel (don’t forget [[safe.loto]]!), `KM` drops out and `13–14` snaps open—so when street power returns 5 minutes later, **the motor CANNOT restart by itself until someone deliberately presses `Start`**[^1][^2]! *(Auto-restart controls must carry clear "Automatic Start" warning labels + staggered restart timers.)*
- **Under-Voltage Protection:** During grid brownouts (contactors drop at `20%–75%` rated coil volts; dedicated UV relays trip `<75–85%`), induction motor torque collapses with `U²`—automatic drop-out stops windings burning out stalled[^1][^2]!

### Interlocking: Never Both Contactors At Once!

On reversing fans or Star–Delta starters, pulling `KM1` + `KM2` together shorts 400 V across busbars! Always wire **`KM2(21–22)` NC** inside `KM1`’s coil branch and **`KM1(21–22)` NC** inside `KM2`’s coil branch—plus mechanical interlock blocks and dual-contact buttons where fitted ([[draw.typical-circuits]])[^1]!

## Key figures

| Circuit Element | Wiring Pattern | Safety Function | Source |
| --- | --- | --- | --- |
| Seal-In Latch | `KM(13–14)` NO **parallel** across `SB2` | Keeps motor latched after button release | Control circuits[^1] |
| Stop / Safety Chain | `SB1`, `FR(95–96)`, cutouts **series** NC | Fail-safe stop on trip or wire break | Same[^1] |
| **No-Volt Protection** | `KM(13–14)` drops open on power loss | **Blocks auto-restart when power restores** | Licensing C28/C46[^2] |
| **Under-Voltage** | Drops coil below `~70–85% Un` | Prevents brownout stall burnouts | Licensing C47[^2] |
| Electrical Interlock | Opposing `21–22` NC **series** in coil | Prevents simultaneous phase-shorting pull-in | GB 50055[^3] |

## Testing on site

1. **"Runs while holding Start, stops the instant I let go" (Won’t Latch):** Mains, safety chain, button, and coil are 100% healthy! Fault sits strictly in the parallel **`KM(13–14)`** branch—loose `13/14` wire or dirty aux pad (swap onto spare NO `43–44` cleanly!).
2. **"Dead silence pressing Start":** Clip black lead to `N / 0 V`, walk red lead across `FU → FR 95 → FR 96 → SB1 → A1` to catch exact open element!

## Common faults

Seeing a coil and its contacts drawn on different schematic pages NEVER means two separate relays—follow the shared tag (`KM1`) and page cross-references, and remember single-break logic fails when parallel branches or double faults exist.

## Memory hooks

- *Stops & safeties wire series NC; starts & latches wire parallel NO.*
- *Runs while held then drops on release? Check `13–14` seal-in straight away!*

[^1]: Qin Zenghuang, *Electrical Engineering (Vol. 1)* (7th ed.), Contactor Latching, Interlocking & No-Volt Protection.
[^2]: LV Electrical Licensing Theory Bank (C28, C46, C47).
[^3]: GB 50055 General Motor Power Distribution Design Code.
