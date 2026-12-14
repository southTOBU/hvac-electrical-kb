---
title: How to Read HVAC/R Electrical Schematics
summary: Peel any schematic systematically in 4 steps—Power Tree, Heavy Loads, Series Safety Chain, and PCB Inputs/Outputs—covering split units and commercial ladders.
---
## In plain English

Whether it’s a vinyl sticker inside a split outdoor lid or a four-page commercial chiller schematic, EVERY HVAC drawing yields to the exact same four-step dissection: **1. Power Voltage Levels → 2. Heavy Power Loads → 3. Series Safety Chain → 4. PCB Inputs (Eyes) & Outputs (Hands)**!

## How it works

### Universal Four-Step Reading Order (Thick Wires to Thin Wires)

Snap a crisp photo of the cabinet door sticker FIRST before pulling a single wire[^1]:
1. **Power Tree & Voltage Zones:** Check `L/N/E` (`230 V`) vs `L1/L2/L3/N/E` (`400 V`); find step-down transformer `TC` or SMPS dividing the panel into **400 V Power**, **24/230 V AC Control**, and **5/12 V PCB Logic**!
2. **Heavy Power Loads (Thick Lines):** Count compressors (`COMP1/2`, DOL vs IPM), condenser fans (`OFM`), indoor fans (`IFM`), electric heaters (`EH`), and crankcase heaters (`CH`).
3. **Series Safety Chain (Goldmine for Call-Outs!):** Trace the thin wire feeding `KM` coil or controller `Enable DI`—note every NC safety switch in series!
4. **PCB Inputs vs Outputs:** Treat the PCB as a clean black box: one side collects sensor eyes (`NTC`, pressure transducers, DIs), the other switches outputs (`COMP`, `4WV`, fan taps, `EEV`).

### Example 1: Fixed-Speed Split Heat Pump Schematic

```text
[INDOOR PCB]                              [INTERCONNECT]          [OUTDOOR LOADS]
230 V L ──┬─[Main Relay RY1]────────────► [ 1 / COMP ] ──► OLP ──► Compressor C (Run Cap C–HERM to S)
          ├─[Fan Relay RY2]─────────────► [ 2 / FAN  ] ──────────► Outdoor PSC Fan (aux cap to N)
          ├─[4WV Relay RY3]─────────────► [ 3 / 4V   ] ──────────► Reversing Solenoid (230 V Heat)
230 V N ──┴─────────────────────────────► [ N Neutral] ──────────► Common Returns
Earth PE ───────────────────────────────► [ PE Earth ] ──────────► Sheetmetal Chassis
```

Instant half-split: if indoor fan blows while entire outdoor sits quiet, probe `1(COMP)` to `N` outside—`0 V` = indoor PCB/cable fault; `230 V` = outdoor cap/OLP/compressor fault! (Large commercial fixed splits use `1(COMP)` to pull an outdoor contactor `KM` coil fed by dedicated outdoor mains!)

### Example 2: 3-Phase Commercial RTU / Chiller Ladder Diagram

Standard horizontal **Ladder Diagrams** put hot rail (`24 V R` or `230 V L`) down the left rung edge, return rail (`0 V C` or `N`) down the right, numbered row-by-row[^2]:

```text
24V(R)                                                                         0V(C)
  ├──[Phase KV]──[Flow SF]──[HPS]──[LPS]──[DLT]──[Overload FR 95-96]──( KM1 )──┤
  │
  ├──[ KM1 21-22 NC ]─────────────────────────────────────────────────( CH  )──┤
```

Two classic takeaways jump right off the page: (1) Clip black probe on `0 V(C)` and half-split the 6 safeties ahead of `KM1` in 3 probes; (2) `KM1(21–22)` NC powers crankcase heat `CH` ONLY while `KM1` is off (actual power often switched on 230 V mains)!

## Key figures

| Schematic Code | Meaning | Reading Check | Source |
| --- | --- | --- | --- |
| `COMP / CM`, `OFM`, `IFM` | Compressor, Condenser Fan, Indoor Blower | Split 1-ph (`CAP`) vs 3-ph vs BLDC | OEM schematics[^1][^2] |
| `HPS`, `LPS`, `DLT`, `FS` | High/Low Pressure, Discharge Temp, Flow | Drawn NC in series chain (`FS` shown NO dry) | Same |
| `RV / 4WV`, `LLSV`, `EEV` | Reversing Valve, Liquid Solenoid, EEV | Check Heating vs Cooling (`O/B`) logic! | Same |
| `CCH / CH`, `TB`, `TR / TC` | Crankcase Heater, Terminal Block, Control Xfmr | **`CCH` stays live 230 V when unit OFF!** | Same |

## Testing on site

1. **Always check inside the cabinet lid first:** OEM diagrams, blink codes, and DIP tables live right on the inside sheetmetal!
2. **Watch dotted Factory Jumpers:** Terminal blocks often show dashed factory links (`REM` remote enable, Fire Trip interlock)—removing them for BMS ties leaves the unit silent in standby unless BMS closes that dry contact!

## Common faults

Confusing a **Flow Switch** input with a **Pump Run** aux contact hides real clogged-strainer or snapped-paddle pump failures! Always separate Command, Pump Run, Flow Proof, and Chiller Permit on separate timeline rows.

## Memory hooks

- *Power tree → Thick loads → Series safety chain → Black-box PCB eyes & hands!*
- *Always photo the lid sticker and check dotted BMS jumper links first!*

[^1]: Zhang & Yan, *Automatic Control of Refrigeration & Air Conditioning*.
[^2]: ASHRAE & Carrier / Trane / Daikin Commercial Ladder Schematic Conventions.
