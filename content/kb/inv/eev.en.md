---
title: Electronic Expansion Valves (5-Wire & 6-Wire Stepper EEVs)
summary: A 4-phase 12 V DC stepper turns needle position via micro-steps—find Common (1× vs 2× ohms) on 5/6-wire plugs, verify 500-step boot-zeroing, and NEVER dent the thin stainless stator sleeve!
---
## In plain English

Fixed-speed capillary tubes can’t keep up when an inverter compressor ramps 5× capacity! An **Electronic Expansion Valve (EEV)** uses an external **4-phase permanent-magnet stepper coil** wrapped cleanly around a sealed stainless sleeve—stepping a threaded needle up and down by microns to lock superheat and discharge temps across every Hz!

## How it works

### Two-Piece Non-Invasive Design[^1]

1. **Clip-On Stator Coil (Outside):** Snaps via spring clip with 5 or 6 coloured leads back to the PCB (`+12 V DC`)—never touches refrigerant! Burnt coils swap in 60 seconds with ZERO gas recovery!
2. **Hermetic Valve Body (Brazed In):** Permanent-magnet rotor + leadscrew needle sealed inside thin non-magnetic stainless tubing—zero shaft seals to leak!

### Five-Wire vs Six-Wire Unipolar Stepper Wiring[^1][^2]

```text
  [5-Wire EEV Coil]                          [6-Wire EEV Coil]
          ┌── [Phase A (R)] ──► Pin 1                    ┌── [Phase A (R)] ──► Pin 1
          ├── [Phase B (R)] ──► Pin 2        COM1 ───────┴── [Phase C (R)] ──► Pin 3
  COM ────┼── [Phase C (R)] ──► Pin 3        (Both COM1 & COM2 feed +12 V DC on PCB)
  (+12 V) └── [Phase D (R)] ──► Pin 4        COM2 ───────┬── [Phase B (R)] ──► Pin 2
  (COM–Phase = 1×R; Phase–Phase = 2×R)                   └── [Phase D (R)] ──► Pin 4
```

- **Stepping:** MCU switches `A → AB → B → BC → C → CD → D → DA` to ground via `ULN2003` drivers (`+12 V` on COM)—cutting power self-locks the leadscrew steadily (`0–480` or `0–500` steps typical; geared industrial EEVs `2,000–3,000` steps!)[^1][^3].
- **Boot Reset ("Click-Click-Click"):** Open-loop steppers have no encoders—so every power-up blasts **`520–700` closing pulses** slamming the needle cleanly onto `0` stop, then backs off to standby start position[^2]!
- **Closed-Loop Control:** Opens wider on rising superheat / high Td; closes down as SH nears `0 K` to prevent liquid slugging ([[sens.ntc]], [[sens.pressure-transducer]])[^1].

## Key figures

| Parameter | Typical Value | Diagnostic Meaning | Source |
| --- | --- | --- | --- |
| Coil Drive | **`12 V DC`** unipolar pulse | Zero `+12 V` on COM = totally dead valve | Manuals[^1][^2] |
| COM-to-Phase Ohms | **`~40–50 Ω`** (`40–150 Ω` across series) | All 4 legs MUST match `±2 Ω`! | OEM Datasheets[^2][^3] |
| Phase-to-Phase Ohms | **Exact `2 ×` single leg (`~80–100 Ω`)** | Spots Common instantly without colour charts! | Ohm’s Law[^2] |
| Full Stroke | `480` or `500` steps (direct) | Over-pulsed closed on every boot | Manuals[^1][^3] |
| Coil-to-Body IR | `OL` (Multi-MΩ) | Wet shorted coil blows `ULN2003` PCB chips | Safety norms[^2] |

## Testing on site

> [!WARNING]
> **NEVER unplug/plug EEV leads live!** Even though EEVs run `12 V DC`, sockets sit inches beside `325/565 V DC` hot ground ([[inv.architecture]])! Isolate & verify safe before pulling plugs!

1. **Check Boot Logs & Trends:** Clicking alone proves rotor impulse—NOT free needle travel or clean seat flow!
2. **Find Common & Check All 4 Phases (`Unplugged!`):**
   - **5-wire:** One pin reads **`1 × R`** (`~46 Ω`) to ALL 4 others → that pin is **`COM`**; any two phase pins read **`2 × R`** (`~92 Ω`)!
   - **6-wire:** Two separate 3-wire groups (`COM1` + 2 phases; `COM2` + 2 phases) following exact `1× / 2×` symmetry! Any `OL` leg = dead coil!
3. **Coil Healthy Yet Stuck?** Probe live carefully for **`+12 V DC`** on `COM` and pulsing drops across phases on boot—stuck pins flag a blown `ULN2003` driver chip!

## Common faults

| Symptom | Culprit | Fix |
| --- | --- | --- |
| Faint buzzing, zero stepping | Open coil winding (`OL`) OR dead PCB `ULN2003` driver leg | Ohm-test coil unplugged; check PCB driver if coil symmetric |
| Coil clicks yet flow stays dead flat | **Loose coil clip not seated flush!** | Snap spring clip squarely onto indexing dimple until it clicks tight |
| Suction pulls vacuum, frosted outlet, trips Td | **Jammed shut valve needle** (ice or OFN-less braze scale) | Warm towel melts ice; test **manual EEV magnet ring** to free/confirm before changing body |
| Standby room IDU hisses cold & frosts | EEV jammed partially open | Spin manual magnet ring shut checking downstream temp drop |

> [!WARNING]
> **NEVER tap or hit an EEV stainless top sleeve with spanners or hammers!** Thin non-magnetic steel dents effortlessly—locking the permanent-magnet rotor inside forever!

## Memory hooks

- *1× to Common, 2× between phases; 500 closing pulses zero-stop every boot; snap coil clip flush and NEVER dent the stainless sleeve!*

[^1]: Wu Yezheng et al., *Automatic Control of Refrigeration Systems* (Stepper EEV Theory).
[^2]: VRF & Inverter Split Service Manuals (12 V Unipolar Drive & Coil Resistance Checks).
[^3]: Sanhua / DunAn / Saginomiya Direct-Acting EEV Engineering Catalogues.
