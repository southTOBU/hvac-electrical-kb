---
title: Run Capacitors (CBB65), Start Capacitors (CD60) & Dual C/HERM/FAN Cans
summary: Distinguish continuous polypropylene CBB65 run caps from 1–3 s electrolytic CD60 start caps, wire Dual C/HERM/FAN cans properly, discharge before testing µF, and estimate µF live via 3183 × I / U.
---
## In plain English

In single-phase fixed-speed HVAC units, over **60% of "not cooling / humming" breakdowns trace straight back to a NZ$25 capacitor**: silver **Run caps (`CBB65`)** stay in circuit all day, black **Start caps (`CD60`)** kick for 1 second then drop out, and 3-terminal **Dual Run cans (`C / HERM / FAN`)** feed both compressor and condenser fan!

## How it works

### Run Capacitor (`CBB65`) vs Start Capacitor (`CD60`)[^1][^2]

1. **Run Capacitor (`CBB65` Silver Can / `CBB61` Fan Box):** Self-healing metallized polypropylene film with **S2/P2 anti-explosion pull-apart lid** (when internal heat bulges the aluminum top dome, an internal wire snaps open safely rather than bursting!). Low µF (`1.5–8 µF` fans; `20–70 µF` compressors), tight **`±5%`** tolerance, high **`400/450 V AC`** continuous rating (series resonance drives `260–350 V AC` across `C` on `230 V` mains!)[^1].
2. **Start Capacitor (`CD60` Black Phenolic Barrel):** Non-polarized dual electrolytic cells packing huge **`80–340 µF`** inside a small cylinder at `165/250/330 V AC` (`+20%/-0%`), strictly rated for **1–3 s starts only**—cut out cleanly by a [[comp.start-devices|start relay]] ([[motor.cap-start]])[^2].

### Wiring the Classic 3-Terminal Dual Capacitor (`C / HERM / FAN`)

- **`C` (Common, 4 spades):** Incoming contactor active + feeds Run `R` & Fan common.
- **`HERM` (3 spades):** Large capacitor section (`e.g. 45 µF`) → wires straight to Compressor **`S` (Start)**!
- **`FAN` (2 spades):** Small capacitor section (`e.g. 5 µF`) → wires straight to Condenser Fan capacitor lead!

> [!WARNING]
> **Voltage Can Go UP (`370 V → 450 V`), Microfarads MUST Stay `±5%`!** Fitting a `60 µF` run cap onto a `35 µF` compressor drops `XC`, overheats the thin Start winding (`S`), and cooks the compressor! (Emergency pairing in **parallel** adds cleanly: `30 µF || 5 µF = 35 µF`!)

## Key figures

| Capacitor Type | Package | Capacitance & Tol | Voltage Rating | Reject Threshold | Source |
| --- | --- | --- | --- | --- | --- |
| Fan Run Cap | CBB61 / small can | `1.2–8 µF`, `±5%` | `400/450 V AC` | `> 10%` loss, bulged/cracked | IEC 60252-1[^1] |
| Compressor Run Cap | Silver CBB65 S2/P2 | `20–70 µF`, `±5%` | `370–450 V AC` | Domed lid, oil weep, `> 10%` drop | Same[^1] |
| Dual Run Can | 3-stud `C/HERM/FAN` | `e.g. 45/5 µF ±5%` | `370–450 V AC` | Reject whole can if either half fails/bulges | IEC 60252-1[^1] |
| Start Cap | Black CD60 barrel | `80–340 µF` (`1–3 s` max) | `165–330 V AC` | Popped plug, low µF, overheating | IEC 60252-2[^2] |

## Testing on site

> [!DANGER]
> **NEVER connect DMM `µF` leads onto an un-discharged capacitor!** Capacitors lock up to `300+ V DC` on disconnect! Under [[safe.loto]], discharge safely via a rated resistor bleed tool (especially big black start caps & VSD buses, [[safe.capacitor-discharge]]) and prove `0 V DC` first!

### Method 1: Isolated `µF` Check (Off-Line)

1. Unclip `HERM` and `FAN` spades cleanly after discharging.
2. **Spin/flat-surface dome check FIRST:** Any domed top lid or oily weeping terminal fails **immediately** regardless of µF!
3. Set DMM to **`┤├` (`µF`)**: black probe on **`C`**, red probe on **`HERM`** (`38–42 µF` for `40/5`), then **`FAN`** (`4.75–5.25 µF`). *(NEVER probe `HERM` to `FAN`—that puts BOTH halves in series, reading `~4.4 µF` and tricking rookies!)*

### Method 2: Live Non-Invasive Run-Cap Formula (Commercial PM Secret!)

Without stopping a busy rooftop unit at 50 Hz (`C = I / (2πfU)`):

```text
50 Hz Field Formula:  C (μF) = 3183 × I_cap (A) ÷ U_cap (V)
(On 60 Hz marine/US gear use factor 2653: C = 2653 × I ÷ U)
```

Clamp ONLY the `HERM → S` wire (`e.g. 3.20 A`) and read `C–HERM` AC volts (`290 V`): `3183 × 3.20 ÷ 290 = 35.1 µF`! If it calculates `21 µF` on a `35 µF` can, schedule replacement before Saturday’s 35 °C peak!

## Common faults

| Symptom | Root Cause | Field Fix |
| --- | --- | --- |
| Compressor hums 3 s then clicks out while outdoor fan spins normally | Open `HERM` side of dual cap (or single compressor run cap) | Bleed & measure `C–HERM` µF; fit fresh `450 V` S2/P2 cap |
| `FAN` section (`5 µF`) dead while `HERM` (`45 µF`) healthy (only single `5 µF` on van) | Open small half of dual can | Unhook `FAN`, fit standalone `5 µF` cap across **`C`** & fan cap wire—100% equivalent! |
| Plastic burnt around spade lugs with flat aluminum lid | Loose female spade overheating `I²R` | Trim blued wire back to bright copper, crimp heavy locked brass spades |

## Memory hooks

- *Silver polypropylene stays running; black electrolytic kicks 1 second—volts can go up (`450 V`), `µF` must stay `±5%`!*
- *Always probe from `C` to `HERM` and `C` to `FAN`—and `3183 × I ÷ U` checks µF live without stopping cooling!*

[^1]: IEC 60252-1 / GB/T 3667.1 AC Motor Run Capacitors (Safety Class S2/P2).
[^2]: IEC 60252-2 / GB/T 3667.2 AC Motor-Start Electrolytic Capacitors.
