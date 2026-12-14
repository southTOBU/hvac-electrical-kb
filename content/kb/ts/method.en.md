---
title: Structured Troubleshooting Methodology
summary: Build an airtight Ask → Inspect → Half-Split → Measure routine, keeping live Volts/Amps tests strictly separate from dead Ohms/IR tests.
---
## In plain English

Parts-swappers play expensive roulette—changing caps, boards, and compressors until money runs out. Pro technicians run a surgical **Ask → Look/Listen → Schematic Half-Split → Clean Verification** routine, never crossing the line between live testing and dead isolation[^1][^2]!

> [!DANGER]
> **Dead vs Live Safety Wall:** Before switching to Ohms (`Ω`), Diode, Capacitance (`µF`), or Megger (`MΩ`)—or touching any terminal—complete full LOTO ([[safe.loto]]), Prove–Test–Prove, and bleed capacitors to `< 5 V DC`!

## How it works

### Step 1: Three Questions & Five-Sense Recon Before Pulling Tools

1. **Three Diagnostic Questions:**[^1]
   - *"What changed right before it failed?"* (Power shutdown yesterday → check 3-phase rotation/missing phase [[motor.reversing]]; stat swapped → check `O/B` setting [[ctrl.thermostat]]; storm/wash yesterday → check water ingress!).
   - *"Instant trip on switch-on, or runs 15 min then stops?"* (Instant = hard short/earth [[ts.trip-on-power]]; 15 min run/cool/restart = thermal trip, weak cap, or airflow [[ts.short-cycling]]!).
   - *"What fault code or blink count sits in memory?"* (Codes report the **effect**, never blindly the cause—"IPM fault" is often a dry heatsink or open fan; "Comms fault" is half the time a dead outdoor PCB!).
2. **Safe-Zone Inspection:** Check breaker vs RCD flag, domed caps, blackened fuses (NEVER swap a black fuse without hunting shorts!), burnt contactors, clogged coils, smells, and startup vs steady sounds.

### Step 2: Divide-and-Conquer Half-Split (Outside-In)

Cut big systems in half every step instead of crawling terminal-by-terminal[^1]:
- **Instant RCBO Trip ([[ts.trip-on-power]]):** Lift load cable off RCBO → reset bare breaker (tests breaker) → unhook at outdoor unit (isolates feeder cable vs outdoor plant!) → unplug compressor/heaters/fans off PCB to pinpoint the exact leaking component!
- **Series Safety Chain Open ([[draw.hvac-schematic]]):** Clip black lead on `COM/N`, probe midpoint first—16 series interlocks take 4 probes max!

### Step 3: Live vs Dead Testing Matrix

| Method | Required Isolation State | Modes / Tools | What It Catches | Critical Rules | Source |
| --- | --- | --- | --- | --- | --- |
| **Voltage Checks** | **LIVE** (PPE, [[meter.safety-cat]], 4 mm shrouds) | `AC V`, `DC V`, `LoZ` | Supply, half-split breaks, **loaded pole volt-drops**, N–S comms, 5/15/325 V rails | Single-hand safe clip; watch hot-ground VSD PCBs | Ohm’s Law[^1] |
| **Current Clamps** | **LIVE non-contact** | [[meter.clamp]] `AC/DC A`, `Inrush`, `mA` | Load vs `RLA`, `LRA` stall, 3-ph skew, `L+N` residual mA | One core for load; `L+N` (NO earth) for leakage | Measuring Rules[^2] |
| **Ohms / Diode / Cap / IR** | **DEAD (`LOTO` + Proved + Bled `<5 V`!)** | `Ω`, `─►|─`, `µF`, **500 V [[meter.megger]]** | Motor windings, NTCs, µF caps, IPM diodes, chassis IR | **Lift one leg off circuit; unplug ALL electronics before Megger!** | Safety Rules[^2] |

### Step 4: Verify Root Cause & Retest at Matched Load

Never finish when the swap clicks on!
- New start cap → clamp start leg to confirm drop-out `< 1 s`!
- New contactor → log balanced loaded pole drops (`< 0.2 V`) & check cycle timing!
- New BLDC fan → confirm PCB `+15 V` rail survived first!
- Strip ALL temporary test leads, set HOA back to Auto, refit guards, and log 15–30 min loaded steady parameters!

## Key figures

Log at least 6 essentials on every reading: **Asset, operating load, timestamp, meter ID, reference node, value + units**. Remember two probes each carrying `±0.5 K` tolerance give `1.0 K` worst-case uncertainty—never diagnose blockages off a `0.3 K` ΔT!

## Testing on site

Write down upfront **what observation disproves your guess**: e.g., if CHW supply temp is suspected hot, check adjacent healthy branches on the same riser first; change ONE controlled variable at a time and note stop criteria.

## Common faults

Don’t fixate on the last alarm ("Room Warm") when the first-fault timestamp reads `Low Flow Trip → Chiller Lockout`. Build a clean event timeline, verify flow & interlocks, repair, and retest under comparable peak load.

## Memory hooks

- *Ask what changed, check first-fault logs, half-split from the outside in, never ohm/Megger live, and stay 20 minutes loaded to verify!*

[^1]: Zhang & Yan, *Automatic Control of Refrigeration & Air Conditioning* + Industrial Fault Diagnostics.
[^2]: LV Electrical Safety Training Standards & GB 26860 Electrical Safety Work Rules.
