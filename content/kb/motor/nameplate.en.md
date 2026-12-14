---
title: Motor Nameplates, 6-Stud Terminal Boxes & Compressor RLA / LRA
summary: Read shaft kW vs FLC, wire Star horizontally or Delta vertically across 6 staggered studs (removing all links for Y–Δ!), and use RLA / MCC / LRA on compressor tags.
---
## In plain English

A motor’s nameplate is its factory medical chart, while the three little brass links inside its 6-stud terminal box decide whether windings see `230 V` or `400 V`. Read **shaft kW, `FLC`, `IP` rating**, **Star vs Delta brass-bar orientation**, and compressor **`RLA` / `LRA` / `MCC`** in 10 seconds on any unknown plantroom asset!

## How it works

### Seven Vital Specs on Commercial Pump & Fan Nameplates (IEC 60034-1)[^1]

1. **Rated Power `PN` (kW):** **Shaft mechanical output ONLY—NOT electrical input!** Input kW divides shaft kW by efficiency `η` (`P_in = PN / η`).
2. **Rated Voltage & Winding Connection (`Y` or `Δ`):** Small motors (`≤ 3 kW`) often stamp `230 V Δ / 400 V Y` (**MUST wire Star `Y` on 400 V mains!**); medium/large motors (`≥ 4 kW`) stamp `400 V Δ / 690 V Y` (**MUST wire Delta `Δ` on 400 V**, enabling [[motor.starting|Star–Delta starting]]!).
3. **Full-Load Current (`FLC` / `IN`):** Stator line amps at full shaft duty (`IN = PN(W) / (√3 · UN · cosφ · η)`). Use THIS number—NEVER guessed kW—to set [[ctrl.thermal-relay|thermal overload dials]]!
4. **Frequency & Speed (`50 Hz`, `1460 RPM`):** Immediately tells pole count (`1460 RPM` = 4-pole, 2.7% rated slip).
5. **Power Factor (`cosφ`) & Efficiency Class (`IE2 / IE3 / IE4`).**
6. **Insulation Thermal Class (`F` / `H`) & Duty (`S1` continuous)** ([[motor.insulation]]).
7. **Ingress Protection (`IPXX`, IEC 60529):** Digit 1 = dust (`5` dust-protected / `6` dust-tight); Digit 2 = water (`5` water jets / `6` heavy sea/hose jets)—keep high-pressure hoses off pump shaft seals (`IP54/55`)[^2]!

### The Clever 6-Stud Box: Horizontal = Star (`Y`), Vertical = Delta (`Δ`)

Open a 6-stud motor terminal box and look closely at the staggered top row (`W2 — U2 — V2`!)[^1]:

```text
Top Row (Tails):   W2      U2      V2
                   |       |       |
Bottom (Starts):   U1      V1      W1
```

Because `W2` sits on the far left above `U1`, three straight brass links configure either topology with zero cross-wires:
- **Star (`Y` — Horizontal Bar):** Bolt all 3 brass links **horizontally across top `W2—U2—V2`**; land `L1, L2, L3` on `U1, V1, W1`.
- **Delta (`Δ` — 3 Vertical Bars):** Bolt the 3 brass links **vertically** (`U1–W2`, `V1–U2`, `W1–V2`); land `L1, L2, L3` on `U1, V1, W1`.
- **Wired to a Star–Delta Starter Panel?** **REMOVE ALL THREE BRASS LINKS COMPLETELY!** Run **6 leads** back to the starter panel—leaving vertical links inside when `KM3` Star closes shorts 400 V straight across the box!

### Decoding Compressor Tags: `RLA`, `MCC` & `LRA`[^3]

- **`RLA` (Rated Load Amps):** Normal full-load running current benchmark (cool weather runs ~70–85% RLA).
- **`MCC` (Maximum Continuous Current):** Thermal cutout ceiling under worst-case high ambient (`RLA` often derives from `MCC / 1.4` to `1.56`).
- **`LRA` (Locked-Rotor Amps):** Peak draw with rotor stalled at `0 RPM` (`5–7 × RLA`). Clamp **`Inrush` / `MAX`** on a humming startup failure: hitting exact nameplate `LRA` for 2–4 s proves supply + windings are continuous and the rotor simply isn’t turning ([[ts.compressor-hum]])!

## Key figures

| Stamp | Meaning | Field Check | Source |
| --- | --- | --- | --- |
| `PN` (kW) | Shaft mechanical output | Divide by `η` for electrical input kW | IEC 60034-1[^1] |
| `400 V Δ / 690 V Y` | Winding rating per grid | Vertical bars for `400 V` DOL; **no bars** for Y–Δ | Same |
| `IP55 / IP66` | Dust / Water sealing | Keep pressure washers off pump seals & glands | IEC 60529[^2] |
| `RLA / LRA` | Run / Locked-rotor amps | Running > `RLA` = heavy load; pinned at `LRA` = stall! | Compressor codes[^3] |

## Testing on site

1. **Photo nameplate AND original brass-bar layout** before undoing a single nut!
2. **Check WHICH voltage matches `Y` vs `Δ`:** Putting vertical Delta links onto a small `230 V Δ / 400 V Y` motor fed with `400 V` roasts every winding in 3 minutes!
3. **Remove links for isolated ohm & IR tests:** Confirm `U1–U2 = V1–V2 = W1–W2` and `≥ 1 MΩ` phase-to-phase & to earth before refitting.
4. **Fit flat + spring washers cleanly** on top of copper links (never slip insulating washers inside the current path!) and tighten cable glands for `IP55`.

## Common faults

Dual-voltage nameplates (`230/400 V`) list two amp ratings on the same tag—always match current, frequency, and connection (`Y` vs `Δ`) across the exact same row before setting thermal overloads!

## Memory hooks

- *Top row shifts `W2-U2-V2` left: Horizontal = Star, Vertical = Delta, and Pull All Three Links for Y–Δ starters!*
- *Daily check tracks `RLA`; stalled rotor slams straight onto `LRA`!*

[^1]: IEC 60034-1 / GB/T 755 Rotating Electrical Machines Rating & GB/T 1971 Terminal Markings.
[^2]: IEC 60529 / GB/T 4208 Degrees of Protection Provided by Enclosures (IP Code).
[^3]: IEC 60335-2-34 / GB/T 4706.17 Motor-Compressors & Commercial Compressor Application Guides.
