---
title: TXV Three-Force Balance, Sensing Bulbs & EEV Upgrade Diagnostics
summary: Balance P_bulb = P_evap + P_spring cleanly; fit external equalizers on distributor coils, clamp bulbs at 4/8 o’clock under insulation, and know when TXVs hunt vs EEVs!
---
## In plain English

A mechanical **TXV (Thermostatic Expansion Valve)** balances **three forces** across its diaphragm to hold superheat steady automatically—whereas an **EEV** uses stepper motors breaking past minimum pressure limits! Multi-circuit coils ALWAYS require an **External Equalizer**, and sensing bulbs MUST clamp tightly at **4 or 8 o’clock** on clean horizontal suction copper[^1][^2]!

## How it works

### 1. Three Forces on the TXV Diaphragm[^1]

$$P_{\text{bulb}} = P_{\text{evap}} + P_{\text{spring}}$$

- **Opening (`top`):** Sensing bulb vapour pressure (`P_bulb`) rises whenever suction warms, pushing the needle open.
- **Closing (`bottom`):** Evaporator outlet pressure (`P_evap`) + factory superheat spring (`P_spring`, typically `4–6 K`).

### 2. Why Commercial Coils MUST Use External Equalizers!

Multi-pass evaporator distributors & coil tubes drop `0.05–0.15 MPa` (`3–8 K`) from inlet to outlet! An internal-equalizer TXV senses high distributor inlet pressure underneath its diaphragm—shutting early and starving the coil (`SH > 15 K`)! Routing a thin **External Equalizer tube `10–15 cm` DOWNSTREAM of the sensing bulb** feeds true outlet pressure cleanly[^1].

### 3. Mechanical TXV vs Stepper EEV ([[inv.eev]])[^2]

| Feature | Mechanical TXV | Electronic EEV |
| --- | --- | --- |
| Control | Mechanical bellows/spring (zero power) | MCU + [[sens.ntc]] + [[sens.pressure-transducer]] PID |
| Low Load (< 40%) | Prone to **superheat hunting** | Holds smooth `3–5 K` down to 10% load |
| Floating Head Winter COP | Needs minimum ΔP; starves at low head | Opens wide cleanly for low winter head savings |
| Main Failures | Lost bulb charge, plugged inlet screen, wrong MOP | Wet open coil leg, loose clip, jammed needle |

## Key figures

| Check / Install Spec | Standard Practice | Failure if Ignored |
| --- | --- | --- |
| **Sensing Bulb Position** | **Horizontal suction at `4` or `8 o’clock`** (`2/10` if `< 22 mm`) | `6 o’clock` reads cold oil pool (starves); `12 o’clock` reads gas pockets (hunts!) |
| **Equalizer Braze Point** | **`10–15 cm` downstream of bulb**, pointing UP | Upstream brazing lets capillary leakage skew bulb temp |
| **Spring Stem Trim** | Leave factory setting alone (`1/4` turn max wait 15 min) | Winding 1 turn shifts SH 1.5–3 K causing night slugging |
| **EEV Stepper Ohms** | `~40–150 Ω` COM-to-phase (`2×` phase-to-phase) | `OL` = open phase; continuity to body = dead driver |

## Testing on site

1. Verify bulb orientation, stainless strap grip, clean copper contact, and tight insulation against OEM drawing.
2. Track natural load response with logged pressure & temp together (`never hold torches/lighters to bulbs live!` — if suction rises alongside changing pressure, recalculate true SH cleanly; compare SC & drier ΔT to separate undercharge vs plugged inlet cone vs dead bulb!).
3. On EEVs, match commanded pulses & thermodynamic ΔT alongside off-line ohm checks (clicking alone never proves flow!).

## Common faults

| Symptom | Root Cause | Cure |
| --- | --- | --- |
| Wild 3-minute `SH` hunting swings | Oversized valve/orifice, loose un-insulated bulb, mounted at `12 o’clock` | Sand copper clean, strap tightly at `4/8 o’clock` + insulate; size correct orifice |
| Vacuum LP, `SH > 20 K`, bulb unresponsive | Broken bulb capillary lost charge OR clogged TXV inlet strainer | Clean inlet cone; confirm dead power element & replace head/valve |
| Runs 30 min then suddenly starves into vacuum | **Moisture ice-plug** freezing inside orifice below `0 °C` | Warm towel melts ice briefly confirming moisture—replace drier & pull `< 500 µm`! |

> [!INTERVIEW]
> **Say it on site (20 s):**
> "Distributor evaporators drop significant pressure across circuits, so external equalizers tapped 10–15 cm downstream of the bulb let the TXV sense true outlet pressure instead of starving the coil. Sensing bulbs go on clean horizontal pipe at 4 or 8 o’clock under tight stainless clamps and insulation—avoiding bottom oil pools and top gas pockets."

## Memory hooks

- *Bulb pushes open, evaporator + spring push shut; external equalizer sits downstream; clamp bulbs tight at 4 or 8 o’clock!*

> [!NZ]
> NZ supermarket specs strictly require **stainless or copper dual-bolt bulb clamps** (no plastic zip ties that snap brittle below `0 °C`!) and coiled supported capillaries, with modern racks adopting stepper/pulse EEVs (`Danfoss AKV / Carel E²V`) to maximize winter floating-head savings[^2].

[^1]: Danfoss / Sporlan *TXV Selection, Installation & Troubleshooting Handbook*.
[^2]: ASHRAE Handbook — Refrigeration (Expansion Valves & EEV Controls).
