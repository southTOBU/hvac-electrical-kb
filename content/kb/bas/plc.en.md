---
title: PLCs, Ladder Logic & HMI Touchscreens (Sinking vs Sourcing 24 V Wiring)
summary: Understand PLC cyclic scans, why physical NC Stop buttons wire as NO symbols in Ladder Logic, Sink (PNP) vs Source (NPN) 24 V wiring, Relay vs Transistor outputs, and I/O LED diagnostics!
---
## In plain English

Where [[bas.ddc|DDCs]] handle office AHUs and VAVs out-of-the-box, **PLCs (Programmable Logic Controllers) + HMI touchscreens** provide rugged, millisecond-fast industrial control for chillers, cleanroom/pharma plants, and thermal-storage stations[^1]!

## How it works

### Cyclic Scan & Why Physical `NC` Stop Buttons Use `NO` Ladder Symbols![^1][^2]

Unlike relay panels acting in parallel instantaneously, PLCs repeat a millisecond **Read Inputs (`I`) → Execute Ladder (`top→bottom`) → Update Outputs (`Q`)** loop (`avoid double-coil writes!`).

**#1 Rookie Ladder Logic Trap:** A real cabinet Red Stop button (`SB1`) wires **Normally Closed (`NC`)** into PLC input `I0.0` so wire breaks fail safe (`24 V` flows continuously at idle → **`I0.0 = 1`**!). Therefore inside Ladder software, Stop MUST draw as an **XIC / NO contact `─┤ ├─`** (`1 = run permitted; pushing Stop drops I0.0 = 0 and breaks the rung`)—drawing `─┤/├─` opens the rung forever[^2]!

### DC 24 V Sinking vs Sourcing Inputs & Relay vs Transistor Outputs[^2]

1. **Sinking Input (`1M / COM = 0 V` — Euro/Siemens Standard):** Field switches & **PNP sensors** feed **`+24 V`** into `I0.x` (current sinks into `I0.x` → `0 V`).
2. **Sourcing Input (`COM = +24 V` — Asian/NPN Common):** Switches & **NPN sensors** pull `I0.x` down to `0 V`!
3. **Output Types (`DO`):**
   - **Relay (`Rly`):** Dry micro-contacts switching `24 V DC` OR `230 V AC` slowly (`~2 A` max).
   - **Transistor (`PNP +24 V` / `NPN 0 V`):** Ultra-fast solid-state for **`24 V DC` ONLY** (**NEVER apply `230 V AC`—explodes output!**), and fit reverse flyback diodes across external `24 V DC` relay coils!

### HMI Screen + PLC vs DDC Comparison[^1][^2]

Panel **HMIs** talk via Ethernet/Modbus to toggle PLC memory bits (`M10.0`)—even if an HMI dies or resets, the PLC keeps protecting the plant! Pick **DDC** for native NTC inputs + BACnet office zones; pick **PLC** for heavy industrial sequencing and custom interlocks!

## Key figures

| PLC Spec | Typical Standard | Commissioning Rule | Source |
| --- | --- | --- | --- |
| `DI` Logic Level | **`24 V DC`** (`15–30 V = 1`, `< 5 V = 0`) | Match `1M/COM` (`0 V` for PNP; `+24 V` for NPN) | IEC 61131-2[^2] |
| `DO` Protection | Relay = AC/DC; Transistor = **`24 V DC` only** | **NEVER drive big contactors directly—interpose `KA` relays!** | Licensing[^1]; IEC[^2] |
| Scan Time | `1–20 ms` cyclic | One output coil per address (last rung wins!) | IEC 61131[^2] |

## Testing on site

### PLC Panel Fault-Finding in 10 Seconds Using Onboard `I` & `Q` LEDs!

1. **Input LED `I0.x`:** Flow switch physically closed yet LED `I0.2` dark → field wire/switch/common `24 V` fault (**zero PLC program fault!**).
2. **`RUN` LED green, all inputs lit, `Q0.0` dark →** software interlock inside ladder (open HMI permit, preheat timer, un-cleared fault latch).
3. **`Q0.0` LED lit yet relay `KA1` stays dead →** blown output-rail common fuse (`1L`), broken terminal wire, or burnt internal PLC relay!

## Common faults

Output `Q` LED lit yet motor stopped? Trace output common supply `1L`, field coil voltage, run permits, and physical feedback rather than blindly forcing outputs!

## Memory hooks

- *Physical NC Stop = NO symbol in Ladder; Sinking `COM = 0 V` takes PNP (`+24 V`); Transistor outputs NEVER take `230 V AC`; LEDs `I` vs `Q` split field vs program in 5 seconds!*

[^1]: 2025 LV Electrical Training & Assessment Standard (PLC & HMI Basics).
[^2]: IEC 61131 / GB/T 15969 Programmable Controllers Standard & Industrial PLC Guides.
