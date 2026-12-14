---
title: Electrical Graphic & Letter Symbols (IEC 60617 / GB/T 4728)
summary: Decode QF, QS, FU, KM, KA, KT, FR, SB, and SA—remembering every diagram draws contacts in their un-energized, resting, no-flow state!
---
## In plain English

Schematics are an electrician’s universal language: master standard **IEC 60617 graphic symbols**, **legacy vs IEC letter tags (`QF/QS/FU/KM/KA/KT/FR/SB/SA`)**, and **Rule Zero ("every switch is drawn un-energized at rest!")**, and no chiller panel blueprint can confuse you!

## How it works

### Rule Zero: All Contacts Are Drawn Un-Energized & At Rest!

Why does a flow switch look OPEN on the drawing when the pump needs it CLOSED to run[^1]?
Because **every electrical diagram draws contacts in their shelf/rest state** (`no voltage, no hand, no flow`):
- **Contactors / Relays:** Coil completely dead (`NO` = open, `NC` = closed).
- **Pushbuttons / Limit Switches:** Unpressed & untouched.
- **Flow / Airflow Switches (`SF / AFS`):** Stationary zero-flow pipe/duct (`NO` hanging open; water/air flow pushes it CLOSED!).
- **Pressure Switches (`HPS / LPS`):** Atmospheric shelf state (watch arrow triangles showing rising/falling trip!).

**Contact Orientation Rule:** Vertical lines open LEFT / close RIGHT ("Left Open, Right Closed"); horizontal lines close UP / open DOWN ("Up Closed, Down Open"). Half-moon umbrellas mark delayed `KT` contacts!

### Legacy Two-Letter vs Modern IEC 81346 Single-Letter Codes

| Device | Classic / Most NZ & CN Panels | Modern IEC 81346 | Visual Graphic Clues | HVAC Role | Source |
| --- | --- | --- | --- | --- | --- |
| **Circuit Breaker** | **`QF`** (or `CB`) | `QA` / `Q` | Stem carries small **`×`** + thermal arc + mag bend | Overload & short guard | IEC 60617[^1]; IEC 81346[^2] |
| **Isolator** | **`QS`** | `QB` / `Q` | Stem meets flat **`┬`** bar (NO `×`!) | Padlockable LOTO point | Same |
| **RCBO** | `QF` (`IΔn`) | `QA` | Breaker inside oval zero-sequence CT ring | Earth-leakage shock guard | Same |
| **Fuse** | **`FU`** (or `F`) | `FC` / `F` | Hollow rectangle with full line straight through | High-fault protection | Same |
| **Contactor** | **`KM`** (or `C`) | `QA` / `K` | Rectangle coil + arc-chute main poles | Compressor / pump / fan switch | Same |
| **Control Relay** | **`KA`** (or `R`) | `KF` | Rectangle coil + multi small aux contacts | BMS / safety interface | Same |
| **Timer Relay** | **`KT`** | `KT` / `KF` | Box marked `×` (on-delay) or solid (off-delay) + umbrella | Star–Delta / anti-short-cycle | Same |
| **Thermal Overload** | **`FR`** (or `OL`) | `FC` / `F` | Three square-wave heaters + `95–96` NC contact | Motor overload & phase-loss | Same |
| **Pushbutton** | **`SB`** (or `PB`) | `SF` / `S` | Dashed line + flat cap (mushroom = E-Stop) | Start / Stop / Emergency | Same |
| **HOA Selector** | **`SA`** | `SF` / `S` | Rotary knob dashed across cam table | Hand–Off–Auto selector | Same |
| **Limit / Press / Temp / Flow** | **`SQ / SP / ST / SF`** | `BG / BL / BT` | Roller, `P`, `θ`, or paddle flag | HP/LP, freeze, paddle flow | Same |
| **Motor / Compressor** | **`M`** (`COMP / MC`) | `MA` / `M` | Circle `M 3~` or `M 1~` | Pumps, fans, compressors | Same |
| **Control Xfmr / CT** | **`TC` / `TA` (CT)** | `TA` / `TB` | Overlapping twin coils / core loop | `400→24 V` supply, amps | Same |
| **Solenoid / 4WV** | **`YV / SV / 4V`** | `MB` / `YV` | Box coil linked to double-triangle valve | LLSV, 4-way reversing | Same |

## Key figures

Terminal `A1/A2` always marks the coil, `13–14` marks `NO` aux, and `21–22` marks `NC` aux—numbers identify **contact function**, NEVER voltage!

## Testing on site

1. **Unfolded Schematic Rule:** `KM1` splits into main poles (power page), `A1–A2` coil (bottom rung), `13–14` latch, and `21–22` interlock—all tied ONLY by the shared label **`KM1`**!
2. **Follow Coil Cross-Reference Tables:** Look right under each coil on commercial prints—little `NO | NC` page-zone indexes (`3.4`) point straight to every contact across the book!
3. **Verify `QS` vs `QF` Isolation:** Check that an upstream disconnect shows the flat `┬` isolator symbol (`QS` or withdrawable rack) before locking out ([[safe.loto]]).

## Common faults

Dashed lines linking symbols usually show mechanical coupling, and crossing wires NEVER connect unless dotted! Verify missing legends via terminal schedules and ferrule numbers rather than guessing.

## Memory hooks

- *Drawings always sit dead and dry at rest; `×` = breaker, `┬` = isolator; split pieces belong to the same `KM1` tag!*

[^1]: IEC 60617 / GB/T 4728 Graphical Symbols for Diagrams.
[^2]: IEC 81346 / GB/T 20939 Industrial Reference Designations.
