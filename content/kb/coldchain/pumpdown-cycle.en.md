---
title: Pump-Down Control Chains & Rebound Short-Cycling Diagnostics
summary: Thermostat cuts ONLY the LLSV while the LP switch shuts down the compressor; NEVER pull pump-down into negative vacuum, compare Automatic vs Non-Recycling latch wiring, and use the King Valve to split LLSV leak vs compressor reeds!
---
## In plain English

**Pump-down** rests on one brilliant rule: **the thermostat turns OFF ONLY the Liquid Line Solenoid Valve (`LLSV`)—leaving the compressor running until the Low-Pressure Switch (`LPS`) empties the coil cleanly and shuts the compressor OFF**! Locking refrigerant in the condenser & receiver prevents off-cycle oil migration and cold-start liquid slugging[^1]!

> [!WARNING]
> **NEVER set Pump-Down LP cut-out below `0 barG` vacuum!** Sub-atmospheric pump-downs suck wet room air straight past shaft seals & flares—causing ice plugs and acid burnouts! Always follow CAT III PPE when probing live controls[^2]!

## How it works

### Automatic vs Non-Recycling Pump-Down (`[[draw.control-circuit]]`)[^1][^3]

1. **Automatic Pump-Down:** Thermostat `TC` wires directly to `LLSV`; `LPS` (plus `HPS`) directly drives compressor `KM`! **Strength:** Re-pumps any minor off-cycle evaporation cleanly. **Trap:** Any passing `LLSV` or compressor discharge reed rebounds suction back to `Cut-In`, short-cycling the compressor **60–80 times/hr** until contacts weld or motors burn!
2. **Non-Recycling (Single) Pump-Down:** Adds a latching relay `KA` so after pumping dry once, `KM` stays locked OFF until `TC` calls cooling again—protecting compressors from destructive rebound cycling!

> [!INTERVIEW]
> **Say it on site (20 s):**
> "In automatic pump-down, the thermostat cuts the LLSV and the LP switch cuts the compressor (`positive pressure > 0.1–0.5 barG, never vacuum!`). If a satisfied coolroom rebounds and short-cycles every minute, I confirm 0 V at the LLSV coil, check downstream pipe frost/hiss, and front-seat the receiver King Valve right at cut-out: if suction holds steady, the LLSV seat is passing (`front door`); if suction still climbs fast, compressor discharge reeds are leaking (`back door`)."

## Key figures

| Control Setting | Healthy Target | Fault Hazard | Source |
| --- | --- | --- | --- |
| **LP Cut-Out** | Coolroom **`0.5–1.0 barG`**; Freezer **`0.1–0.3 barG`** | **NEVER `< 0 barG` vacuum!** | Cold-store code[^1] |
| **LP Cut-In** | Above box saturation (`1.2–2.0 bar` diff) | Tiny `Diff` causes immediate bounce cycling | Danfoss KP[^3] |
| Pump-Down Duration | **`10–35 s`** typical | `> 60 s` flags passing `LLSV` or compressor reeds | Field benchmark[^1] |

## Testing on site

Diagnosing **post-pump-down short-cycling** ([[ts.pumpdown-short-cycle]]):
1. **Verify `0.0 V AC` at `LLSV` coil** when box is satisfied—and pull DIN plug off! Watch downstream pipe ΔT (`20 K` frost/hiss downstream = active liquid passing!).
2. **King Valve Half-Split:** Right as `LPS` cuts compressor OFF, **front-seat the receiver King Valve** for 5 minutes:
   - **Suction stays flat (`~0.8 barG`):** **Front Door = Passing `LLSV`!** (Often OFN-free braze oxide wedged on PTFE seat!)
   - **Suction climbs fast anyway:** **Back Door = Leaking compressor discharge valves / check valve!**
3. **Verify `LPS` Diff vs Calibrated Gauges:** Check clean snap-action cut-out/cut-in against [[ctrl.pressure-switch]].

## Common faults

| Symptom | Culprit | Action |
| --- | --- | --- |
| Pulls into vacuum without stopping | `LPS` set too low, pinched capillary, welded contacts, or jumpered `LPS`! | Clear capillary, set positive cut-out, NEVER bridge `LPS`! |
| Re-starts every 45 s while box sits cold | Scale/grit on `LLSV` seat, reversed `LLSV` arrow, or blown compressor reeds | Run **King Valve cut** first to pinpoint before recovering! |
| Pulls down immediately into `LP` alarm on box call | Open `LLSV` coil (`OL`), dead `TC` output, blown control fuse | Ohm coil & probe `24/230 V` at DIN plug |

## Memory hooks

- *Thermostat cuts `LLSV`, `LPS` cuts compressor above `0 barG`; rebound short-cycling = shut King Valve: holds = `LLSV`, climbs = reeds!*

> [!NZ]
> Under **AS/NZS 3000**, damp coolroom `LLSV` plugs require sealed IP65 DIN gaskets (`check those tiny black rubber gaskets!`!), and NZ racks increasingly pair **Non-Recycling Pump-Down timers** inside Dixell/Carel boards to save contactors[^3].

[^1]: Yan Qisen, *Refrigeration Technology* (4th ed.), Automatic Pump-Down Control Loops.
[^2]: GB 50274 Tightness & Positive-Pressure Suction Safety Standards.
[^3]: Danfoss KP Pressure Switches & EVR Solenoids in Pump-Down Circuits.
