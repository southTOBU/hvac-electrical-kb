---
title: Half-Split Method (Catch 16 Series Cutouts in 4 Probes)
summary: Clip black lead firmly to Common (0 V/N) and split series control chains at midpoint—4 probes isolate any break cleanly in 30 seconds.
---
## In plain English

Commercial chillers and racks daisy-chain a dozen or more safety cutouts in series ahead of the compressor contactor. **Clip your black lead to Common (`0 V / N`), probe the exact midpoint, and cut your search space in half each touch**—finding any break across 16 switches in just **4 probes and 30 seconds**[^1]!

> [!DANGER]
> Half-splitting tests **LIVE control circuits**! Distinguish 24 V AC ELV from 230/400 V AC controls before poking in; wear PPE, keep black lead clipped for safe single-hand probing, and fit 4 mm CAT III shrouded tips!

## How it works

To prevent compressors running whenever ANY protection trips, HVAC controls wire safeties purely in series ([[draw.control-circuit]]):

```text
Control Supply ──► [1. E-Stop] ──► [2. Phase] ──► [3. Flow] ──► [4. Freeze] ──► [5. HP] ──► ... ──► [16. FR] ──► Coil A1 ──► A2(N/0V)
```

Probing switch 1 through 16 sequentially wastes time and invites probe slips. Using **Binary Half-Split (`log2 N`)**[^1]:
- Probe #1 splits 16 switches into 8 + 8; **4 probes isolate 16 switches** (`8 → 4 → 2 → 1`), and 5 probes isolate 32!
- **Watch out for unloaded ghost voltage / high resistance!** An oxidized microswitch can pass 24 V cleanly into a 10 MΩ DMM at 0 mA, then collapse to `0 V` the millisecond coil pull-in draws amps! Always double-check loaded volt-drop across suspect contacts while commanded ON.

## Key figures

| Check | Healthy Reading | Hidden Trap |
| --- | --- | --- |
| **Control Supply (R–C / L–N)** | Within `±10%` rated (`21.6–26.4 V` / `207–253 V`) | Check supply fuse & thermostat call FIRST! |
| **Point-to-Common Volts** | Live = all upstream closed; `0 V` = break upstream (or demand OFF) | Verify demand exists at terminal #1 before hunting |
| **Loaded Volt-Drop Across Closed Switch** | `< 0.5 V` across terminals (ideally `0.0 V`) | `> 1 V` across a closed switch exposes pitted/burnt contacts |
| **Coupled Ghost Volts** | `0 V` when checked appropriately | Parallel control looms induce false volts on open wires—check carefully ([[meter.digital-multimeter]]) |

## Testing on site

1. **Anchor Common & Prove Source (Step 0):** Locate `N` or `24 V COM` on the door ladder diagram ([[draw.hvac-schematic]]), clip the **black probe firmly onto Common** (freeing your other hand safely!), and check full supply volts at switch #1.
2. **Cut Halfway (e.g. Node 8 of 16):**
   - **Live volts present:** Switches 1–8 all closed! Ignore 1–8 completely; cut midpoint **Node 12**.
   - **0 V read:** Break sits inside 1–8! Ignore 9–16 completely; cut midpoint **Node 4**.
3. **Narrow to One Switch:** `8 → 4 → 2 → 1` isolates the exact cutout with voltage IN and `0 V` OUT inside **4 probes**!
4. **Catch High-Resistance Contacts:** If A1 sees 24 V unloaded yet KM drops/chatters, switch probes across BOTH terminals of suspect closed switches under load—anything `> 1 V` fails immediately!

## Common faults

| Half-Split Finding | Real Fault | Safe Action |
| --- | --- | --- |
| `0 V` at Node #1 | Demand OFF (BMS schedule/stat) or blown control fuse | Check controller demand & fuse first |
| Open [[ctrl.pressure-switch|Manual HP Cutout]] | True high-head trip popped the red button | **NEVER push reset blind!** Hunt condenser/fan cause first ([[mind.murderer-vs-victim]]) |
| Open motor PTC or oil ΔP | Overheated stator or oil loss | Keep off; verify dome cool / lube pressure |
| `18 V` drop across closed relay | Burnt contact passing DMM idle volts only | Isolate & fit rated replacement relay ([[ctrl.contactor]]) |

> [!INTERVIEW]
> **Say it on site (20 s):**
> "To trace a long series safety chain fast and safely, I check supply at node one first, clip my black lead onto 24 V Common so I’m working single-handed, and half-split straight down the middle. Sixteen switches take four probes max—30 seconds to find voltage in, zero volts out. And if the coil chatters, I read volt-drop directly across closed switches under load."

## Memory hooks

- *Black clipped on Common keeps one hand free; red hits the middle to cut half the tree.*
- *Dead at idle? Half-split to Common. Chatters under load? Measure volt-drop across the pole!*

| Jurisdiction | Control Voltage & Wiring Conventions |
| --- | --- |
| **New Zealand** | Commercial plant predominantly uses **24 V AC ELV** safety chains with numbered wire ferrules matching door diagrams; AS/NZS 4836 strictly forbids leaving jumper links installed[^2]. |
| **China** | Frequently mixes 220 V AC and 24 V AC interlocks inside chiller cabinets—confirm coil voltage before probing. |

[^1]: Divide-and-Conquer Voltage Troubleshooting for HVAC Control Circuits.
[^2]: AS/NZS 4836 & GB 26860 Electrical Work Safety Requirements.
