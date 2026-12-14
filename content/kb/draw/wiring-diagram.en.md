---
title: Schematics, Wiring Diagrams, Terminal Schedules & Equipotential Ferrules
summary: Use schematics for troubleshooting logic, wiring layouts for locating parts, terminal strips for isolating field cables, and numbered ferrules to trace nodes without pulling duct lids!
---
## In plain English

Every proper HVAC cabinet manual carries three distinct drawings: **Schematics** show *how logic flows* (for diagnostics), **Layout/Wiring Diagrams** show *where hardware bolts physically* (for finding relays), and **Terminal Schedules** show *where internal wires hand over to field cables* (for splitting cabinet vs site faults). Read **equipotential wire ferrules**, and you trace circuits cleanly without tearing open cable trunking!

## How it works

### Pick the Right Drawing for the Job[^1][^2]

1. **Electrical Schematic:** Ignores physical layout; splits `KM1` coils and contacts neatly across straight rungs left-to-right / top-to-bottom—**open this FIRST on breakdowns**[^1]!
2. **Physical Layout & Wiring Diagram:** Shows exact cabinet positions (puts `KM1` parts back in one box, tracks trunking & door looms)—open when relay labels fell off!
3. **Terminal Strip Schedule (`XT / X1 / X2`):** Customs checkpoint at the bottom rail! Field sensors, flow switches, and BMS leads land on the field side; panel wires land inside—NEVER fly loose field cables straight onto contactor coils[^2]!

### The Wire-Ferrule Secret: Equipotential Numbering

Every core sharing a direct copper connection carries the **exact same plastic ferrule number** at BOTH ends—numbers jump ONLY after crossing a switch, fuse, or coil[^1][^2]:

```text
L1 ──[FU2]──(101)──[FR 95-96]──(103)──[SB1 Stop]──(105)──┬──[SB2 Start]──┬──(107)──[KM1 A1-A2]──(102)── N
                                                        └──[KM1 13-14]──┘
```

Odd numbers step down the Active chain (`101 → 103 → 105 → 107`); even `102` / `N` marks return! Every wire touching `SB1` out, `SB2` in, `KM1:13`, and terminal blocks wears **`105`**—locate it immediately without yanking wires! *(Some Euro/PLC panels print "Destination Address" ferrules like `KA2:14` telling you exactly where the far end lands!)*

## Key figures

| Document / Tag | Typical Format | Key Data | Diagnostic Value | Source |
| --- | --- | --- | --- | --- |
| Schematic | Rung/zone indexed | Power tree, series interlocks | Splits logic & live volt test points | IEC 61082-1[^1] |
| Terminal Schedule | `XT` / `X1:15` | Panel side ↔ Field cable ID | **One-cut split: Cabinet vs Field!** | GB 50254[^2] |
| Power Wire Tags | `U11, V11, W11` | Phase + branch index | Verifies motor rotation & Y–Δ pairing | Practice[^1] |
| Control Ferrules | `101, 103...` (odd/even) | Same node = same ferrule | Trace endpoints without opening trunking | Practice[^1] |

## Testing on site

### Terminal-Strip Half-Split (Separating Cabinet vs Field Faults)

Chiller reports "Cooling Tower Interlock Open" or pops a `24 V` control fuse on power-up:
1. Find the field pair (`X2:7`, `X2:8`) on the terminal schedule.
2. Check for foreign supplies & auto-start feeds; under [[safe.loto]] with authorised personnel, log wire tags and unhook the external pair.
3. **Field side check:** Test independent flow/continuity (unplugging electronics ahead of any Megger test!).
4. **Cabinet side check:** Verify DI status & sequence logs—never leave cutouts bridged, and prove trip protection cleanly on reinstatement.

> [!WARNING]
> Land strictly **1 core per screw cage** (2 matched cores max, or fit factory jumper bars)—NEVER jam thick & thin wires under one cage screw where thin control strands wiggle loose and spark[^2]!

## Common faults

| Bad Site Habit | Hazard | Proper Fix |
| --- | --- | --- |
| Unhooked 4 wires unlabelled; ferrules fell off | Mis-wired restart turns latches into dead shorts | LOTO buzzer-trace every wire cleanly back to schematic and re-ferrule |
| Cage screw tightened onto PVC sleeve ("jacket bite") | Looks tight physically yet sits open-circuit electrically | Strip exact ferrule tube length so copper barrel clamps squarely |

## Memory hooks

- *Schematic for logic, Layout for hardware locations, Terminal Strip to split cabinet vs field!*
- *Same wire = same ferrule number; cross a contact = bump to next ferrule!*

[^1]: IEC 61082-1 / GB/T 6988.1 Preparation of Documents Used in Electrotechnology.
[^2]: GB 50254 Low-Voltage Switchgear Installation & Terminal Wiring Rules.
