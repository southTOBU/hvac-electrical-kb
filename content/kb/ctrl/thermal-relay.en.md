---
title: Thermal Overload Relays (FR 95–96, Differential Phase-Loss & 1.0× Setting)
summary: Bimetallic heaters guard motors against sustained 1.2× overloads and Delta phase loss (95–96 opens KM coil); dial strictly to 1.0× nameplate FLC (0.58× inside Y–Δ loops!) and keep reset on Manual (H)!
---
## In plain English

Breakers clear multi-kA shorts yet yawn past a steady `19 A` chronic overload baking a `15 A` pump! A **Thermal Overload Relay (`FR`)** mounts right below [[ctrl.contactor|the contactor]]—letting motor current bend matched **bimetallic strips** slowly to pop **`95–96` NC** open and drop the contactor coil safely!

## How it works

### Inverse-Time Curve & Aux Terminals (`95–96` / `97–98`)

- **Inverse-Time Action:** Bigger overloads bend bimetal strips faster (`7.2×` trips in seconds), yet brief `5–7×` 1-second normal starts pass right through without nuisance trips[^2][^3].
- **Breaks ONLY Control Logic (Zero Main Poles!):** Main copper busbars pass straight through heating elements with NO arc chutes—tripping snaps **aux contacts**[^3][^4]:
  - **`95–96` (NC):** Opens `KM` coil so the contactor breaks main current safely!
  - **`97–98` (NO):** Closes amber Fault lamp / BMS Overload DI!

### Dial Calibration Rule (`1.0×` FLC)

Set the adjustment dial strictly to **`1.0×` motor nameplate `FLC`** (`0.95–1.05×` fine trim max)[^1][^2]—**UNLESS mounted inside a Star–Delta motor loop** (where it sees phase current, so set **`0.58 × FLC`**!). At `1.0×`: holds `1.05×` 2 h cold; trips `1.20×` cleanly hot; trips `1.50×` in minutes; trips `7.2×` in seconds[^2][^3]!

### Differential Phase-Loss Linkage (Suffix `D`)

In **Delta-connected motors (`≥ 4 kW`)**, dropping one incoming phase over-stresses one internal winding severely while line amps sit only `~1.7×`! **Differential phase-loss sliders** magnify mechanical travel the instant one phase cools while two run hot—tripping Delta motors before they burn[^2]!

### Keep on Manual Reset (`H`) & Short-Circuit Backup

Always leave commercial pump/chiller overloads on **Manual (`H`)** reset—Auto (`A`) re-closes blindly into stalled rotors until motors ignite! Never rely on `FR` for short circuits—upstream [[prot.fuse|fuses]] / [[prot.breaker|MCCBs]] handle kA shorts[^2]!

## Key figures

| Parameter | Standard Setting / Code | Field Impact | Source |
| --- | --- | --- | --- |
| Dial Target | **`1.0 ×` FLC** (`0.58×` inside Δ loop) | NEVER wind dial up to hide hot faults! | Licensing[^1]; Theory[^2] |
| Aux Contacts | **`95–96` NC** (stop) / **`97–98` NO** (alarm) | `95–96` breaks `KM` coil | IEC 60947-4-1[^3][^4] |
| Trip Band | `1.05×` holds ≥2 h; `1.20×` trips | Protects Class B/F insulation cleanly | Same[^3] |
| Phase-Loss Mechanism | Differential double slide (`D`) | Mandatory on Delta-wired commercial motors | Licensing[^1][^2] |

## Testing on site

1. **Verify dial vs nameplate FLC** and **Manual `H`** mode first!
2. **Cool 1–3 min before pressing `RESET`**, bar shaft by hand to verify free spin, and clamp 3 phases on restart.
3. **Off-line test (`TEST` lever):** `95–96` must read `0 Ω` normal → `OL` tripped; `97–98` `OL` → `0 Ω`; main heating bars `< 0.2 Ω`.

> [!WARNING]
> NEVER wind an overload dial past nameplate FLC, jam the `RESET` button with tape, or jumper `95–96`—the next single-phased compressor or seized bearing goes up in smoke!

## Common faults

| Clue | Cause | Check |
| --- | --- | --- |
| Trips during initial spin-up | Dial set too low, jammed shaft, missing phase, or heavy inertia fan | Clamp start peak; pick higher Trip Class (`Class 20/30`) for big centrifugal wheels |
| Trips in summer at healthy clamp amps | **Loose hot terminal screw** (`I²R`) conducting fake heat straight into bimetal! | Isolate, inspect burnt lugs, trim & re-crimp clean |
| Motor cooked while `FR` stayed shut | Dial cranked max, oversized frame, non-differential old unit on Δ, or bridged `95–96` | Fit exact differential `FR` & restore `95–96` chain |

## Memory hooks

- *Set `FR` 1:1 to nameplate FLC (`0.58×` inside Delta!); `95–96` cuts the contactor coil; loose lugs cook fake trips!*

[^1]: LV Electrical Licensing Theory Bank (A22, B36).
[^2]: Qin Zenghuang, *Electrical Engineering (Vol. 1)* (7th ed.), Thermal Overload Relays & Differential Phase Protection.
[^3]: IEC 60947-4-1 / GB/T 14048.4 Electromechanical Contactors & Thermal Overload Relays.
[^4]: IEC 60947-5-1 / GB/T 14048.5 Auxiliary Terminal Numbering.
