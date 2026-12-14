---
title: Single-Phase Compressor C / S / R Identification
summary: Three zeroed ohm checks find Common (C) opposite the highest reading, Run (R) lowest, and Start (S) medium—verify R(RS) = R(CR) + R(CS) cleanly without mistaking an open internal overload for a burnt winding!
---
## In plain English

On any standard single-phase dual-winding compressor (`C / S / R`), three glass terminal pins connect inside like two resistors joined at one shared elbow (`C`): **`R(RS) = R(CR) + R(CS)`** when cold, disconnected, and internal thermal protection is closed! Always double-check OEM terminal diagrams—this math never applies to 3-phase or inverter compressors!

## How it works

Inside the shell, heavy **Run (`R`)** and fine **Start (`S`)** windings weld together inside **Common (`C`)** (often behind an internal bimetallic overload)[^1]:

```text
               C (Common: internal junction via overload)
              / \
  Run (R)    /   \ Start (S)
 (thick wire)     (thin wire)
            /     \
           R ───── S
       (R to S puts both windings in SERIES = largest total!)
```

Exact Ohm’s-Law relationship[^1][^2]:
1. **`C—R` (Run Winding):** Thick wire, fewer turns → **lowest ohms** (`0.8–3.5 Ω` typical).
2. **`C—S` (Start Winding):** Thinner wire, more turns → **medium ohms** (`2.0–8.0 Ω` typical).
3. **`R—S` (Series Loop):** **`R(RS) = R(CR) + R(CS)`** and **`R(CR) < R(CS) < R(RS)`**!

### What Happens When Someone Swaps Two Leads?[^2]

- **Swapping `R` and `S`:** Puts `230 V` straight onto the fine `S` winding and reverses rotation—no pressure, loud buzz, cooks `S` open inside 3–5 minutes!
- **Swapping `C` and `R` / `S`:** Mis-wires cap across full supply or both windings in series—stalls at LRA tripping overload in seconds!

## Key figures

| Terminal Pair | Internal Path | Example 1.5 HP Ohms | Ranking Rule | Source |
| --- | --- | --- | --- | --- |
| `C — R` | Run winding only | `1.6 Ω` | **Lowest** | Motor/compressor specs[^1][^2] |
| `C — S` | Start winding only | `3.5 Ω` | **Medium** | Same |
| `R — S` | Run + Start in series | `5.1 Ω` (`1.6 + 3.5`) | **Highest (`Small + Med`)** | Same |
| Pins to bare copper tube | Frame insulation | Test per OEM volts & criteria | DMM `OL` alone never certifies IR—verify [[meter.megger]] | Same |

## Testing on site

> [!DANGER]
> Apply [[safe.loto]], prove dead, and discharge capacitors cleanly (`0 V`, [[safe.capacitor-discharge]]) before pulling spades! If the dome is scorching hot, **let it cool naturally first**—internal overloads open hot, and yanking rusted spades on hot glass pins cracks seals!

### Four-Step "Triangle Sketch" Check

Draw three blank circles `①, ②, ③` matching the pin triangle:
1. **Zero your test leads first (`REL` or subtract `0.1–0.3 Ω`)!** Skipping lead resistance breaks small-ohm addition!
2. **Scratch clean brass oxidation & log all 3 pairs:**
   - `①—② = 2.1 Ω`
   - `②—③ = 5.4 Ω`
   - `①—③ = 3.3 Ω`
3. **Spot `C`, `R`, `S` in 5 seconds:**
   - Highest pair (`②—③ = 5.4 Ω`, check `2.1 + 3.3 = 5.4 Ω`!) connects **`R` & `S`** → the opposite single pin **`①` MUST be `C`**!
   - From **`①(C)`**, smaller value (`2.1 Ω`) → **`②` is `R`**; larger value (`3.3 Ω`) → **`③` is `S`**!
4. **Check to bare clean suction copper** (high ohms `OL`, then 500 V [[comp.winding-test|Megger]] off-line).

## Common faults

| Abnormal Ohm Pattern | Real Diagnosis | Rookie Trap to Avoid |
| --- | --- | --- |
| `R—S = 5.4 Ω`, while `C—R = OL` & `C—S = OL` | **Open Internal Overload** (or lead fault) | Stay locked off & let dome cool naturally 30–120 min—NEVER douse cold water or condemn hot! |
| `C—R = 2.1 Ω`, while `C—S = OL` & `R—S = OL` | **Open Start (`S`) winding** | Once verified stone-cold `OL`, compressor failed—replace + acid-check oil |
| All pairs `~0.2 Ω` or `C+R ≠ R—S` | Internal phase/turn short | Acidic burnt smell; replace + flush & burnout drier |
| Any pin shows continuity to bare copper pipe | Earth fault (`MΩ` test confirms) | Wipe dry condensate off glass pins FIRST before condemning! |

## Memory hooks

- *Zero leads first, take 3 readings: opposite the BIGGEST sits `C`; from `C`, smallest is `R`, middle is `S`!*
- *`R—S` alive while `C` reads `OL`? Wait for a hot internal overload to cool!*

[^1]: IEC 60335-2-34 / GB/T 4706.17 Motor-Compressors & Tang Yunqiu, *Electrical Machinery* (5th ed.).
[^2]: Copeland / GMCC / Landa Single-Phase Hermetic Compressor Service Standards.
