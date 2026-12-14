---
title: Compressor Electrical Systems Overview (1-Ph, 3-Ph & Inverter PM)
summary: Compare C/S/R 1-phase, U/V/W 3-phase DOL, and inverter PM/BLDC compressors—never put mains AC onto inverter U/V/W pins and NEVER Megger or energize under vacuum!
---
## In plain English

The compressor is the heart of the unit—a refrigerant-cooled motor sealed inside welded steel. Knowing the three electrical types (**1-Phase `C/S/R`**, **3-Phase DOL `U/V/W`**, and **Inverter PM `U/V/W`**) stops you feeding mains `400 V` into an inverter compressor or Meggering under vacuum!

## How it works

### Why Hermetic Compressors Differ From Open Water Pumps[^1]

1. **Suction-Gas Cooled:** Zero cooling fan! Returning cool refrigerant vapour cools the stator windings—a dry empty leak cooks windings even below rated amps!
2. **Glass-Sealed Fusite Pins:** High-pressure refrigerant inside, `230/400 V` outside across fragile glass insulators.
3. **Refrigerant- & Oil-Rated Enamel:** POE oil absorbs moisture avidly, forming corrosive acids if poorly evacuated ([[motor.insulation]]).

> [!DANGER]
> **Terminal Venting & Vacuum Arc Red Lines!**
> Arcing glass Fusite pins can blow high-pressure oil & gas out as a torch jet (especially R32/R290, [[safe.hazardous-areas]])!
> 1. Never smash breakers closed repeatedly on a hot tripped compressor;
> 2. Stand aside inspecting for oil/char before pulling terminal covers under [[safe.loto]];
> 3. **NEVER energize OR 500 V Megger a compressor under vacuum**—Paschen breakdown arcs inside pins!

### Three Electrical Compressor Families[^1][^2]

| Family | Terminal Stamp | Ohm Pattern | External Drive | Mains Direct-Start OK? | Source |
| --- | --- | --- | --- | --- | --- |
| **1-Phase Fixed** | **`C, S, R`** | Asymmetric (`R(RS) = R(CR)+R(CS)`) | Run cap (+ Start cap/relay) | Yes (correct `C/S/R` + cap) | IEC 60335-2-34[^1] |
| **3-Phase Fixed** | **`U, V, W`** (or 6-stud) | Symmetric (`UV = VW = WU`) | Contactor (+ Y–Δ / soft start) | Yes (**verify scroll rotation!**) | Compressor manuals[^2] |
| **Inverter PM / BLDC** | **`U, V, W`** | Symmetric (`0.3–3 Ω`) | **PCB IPM Inverter Module** | **NEVER! Demagnetizes magnets instantly!** | VRF manuals[^2] |

## Key figures

Identify before touching: big silver CBB65 cap = 1-Phase; 3-pole contactor straight to compressor = 3-Phase DOL; three thick leads plugged into an aluminum-heatsink PCB `U/V/W` block = **Inverter PM**!

## Testing on site

1. Confirm identity visually (`CBB65` vs `3P KM` vs `IPM PCB`).
2. Isolate, Prove–Test–Prove, bleed DC caps (`< 5 V`), photo pin colours, unclip all 3 terminals, and test ohms + 500 V IR ([[comp.csr]], [[comp.winding-test]]).
3. Check female flag-spade tightness—loose annealed spades overheat glass pins until they blow!

## Common faults

| Failure Area | 1-Phase Fixed | 3-Phase Fixed | Inverter PM |
| --- | --- | --- | --- |
| Won’t start | Weak cap, unequalized ΔP, brownout | Pitted contactor pole, reverse phase | Bad IPM gate drive, `15 V` dip, stall |
| Trips running | External/internal Klixon | Overload `FR`, INT69 PTC module | High Td, IPM overcurrent (`FO`) |
| Dead compressor | Open `S` winding, earth fault | Single-phased burn, acid earth fault | Shorted turns, magnet demagnetization |

## Memory hooks

- *Refrigerant gas cools the windings; NEVER bump-start or 500 V Megger under vacuum; NEVER put mains AC straight onto an inverter compressor!*

[^1]: IEC 60335-2-34 / GB/T 4706.17 Household & Commercial Motor-Compressors.
[^2]: Yan Qisen et al., *Refrigeration Technology for Air Conditioning* + Copeland / GMCC Application Engineering Bulletins.
