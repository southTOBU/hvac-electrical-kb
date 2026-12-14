---
title: Four-Way Reversing Valve & Heat-Pump Changeover Logic
summary: Pilot solenoids borrow ≥ 0.15–0.3 MPa system ΔP to slide the main nylon shuttle; read the 4-pipe split (2-Hot / 2-Cold vs hot suction S bypass), watch NZ O-vs-B cooling/heating polarity, and braze with Cool-Gel + OFN!
---
## In plain English

Heat-pump compressors only pump one direction—so a **four-way reversing valve (`4WV`)** acts as the railway points flipping indoor and outdoor coils between summer cooling and winter heating! Diagnosing "blows cold in Heating" cleanly splits missing `230/24 V` drive, open coils, low `ΔP`, and mid-stroke hot-gas bypass!

## How it works

### Four Copper Stubs & Pilot Differential Shift

- **Top Single Stub (`D`):** Always hot **Discharge** (`hot running`).
- **Bottom Centre Stub (`S`):** Always cool **Suction** back to compressor (`cold/sweating running`).
- **Bottom Left & Right (`E` / `C`):** Connect to Outdoor vs Indoor coils—sliding the internal nylon shuttle couples `S` to whichever coil acts as Evaporator while feeding hot `D` into the other[^1]!

A tiny `5–10 W` solenoid can’t yank a shuttle pinned under 25 bar—so it flips a miniature **pilot slider** venting one end to `S` and pressurizing the other from `D`. It needs **`≥ 0.15–0.3 MPa` ΔP** to shift (**empty systems won’t shift even with good coils!**), and AC coils burn out within minutes if energized off the brass stem[^1]!

### Energized for Heat vs Cool (`O` vs `B` Split!)

- **Asian Splits / VRF (Daikin, Mitsubishi, Midea, Gree):** Almost all energize **`230 V` in Heating** (de-energized in Cooling & Defrost).
- **NZ / US 24 V Ducted RTUs & Heat Pumps:** Most follow **`O` logic (`24 V` energized in COOLING; de-energized in Heating)** so broken wires fail safe to winter heating! *(Rheem/Ruud exceptions use `B` heating-energized—[[ctrl.thermostat]]!)*[^2]

## Key figures

| Parameter | Typical Values | Diagnostic Clue | Source |
| --- | --- | --- | --- |
| Asian/Euro Coil Supply | `220–240 V AC` (`4.5–10 W`) | Heating = ON; Cooling & Defrost = OFF | Sanhua / Saginomiya[^1] |
| NZ/US 24 V RTU Supply | `24 V AC` | `O` = Cooling ON; `B` = Heating ON | 24 V HP Specs[^2] |
| `230 V` Coil Ohms (Ref) | `~1.0–2.2 kΩ` off-line | `OL` = open coil; few Ω = shorted | OEM Specs[^1] |
| Min Shift `ΔP` | `≥ 0.15–0.3 MPa` | Flat charge refuses changeover | Same[^1] |

## Testing on site

> [!DANGER]
> `4V` terminals sit at live `230 V` right beside **80–100 °C discharge pipes** and spinning fans! Use calibrated pipe clamps—NEVER bare hands—to check temperatures!

1. **Verify Mode + Drive Volts First:** Check controller Heating demand, defrost status, and `230/24 V` at `4V` coil (`0 V` = PCB/thermostat `O/B` setting; full volts yet quiet = isolate under [[safe.loto]] & ohm-check unplugged coil!).
2. **Check the 4-Pipe Temp Split (`2-Hot / 2-Cold`):**
   - **Healthy:** `D` ≈ Condenser stub (`hot`, within ~2–3 K); `S` ≈ Evaporator stub (`cold`).
   - **Not shifting despite drive:** Verify `ΔP ≥ 0.3 MPa` & pilot coil pull—NEVER hammer pressurized brass valves!
   - **Internal mid-stroke bypass:** Suction **`S` runs scalding hot** (hotter than coils!), low head + unusually high suction, zero heating/cooling split!

> [!WARNING]
> Before brazing a new reversing valve, **remove the coil, pack Cool-Gel + dripping wet cotton rags tightly around the brass barrel, and purge dry OFN continuously**—cooking the nylon shuttle ruins the new valve before startup!

## Common faults

| Symptom | Cause | Fix |
| --- | --- | --- |
| Cool air in Heat, `0 V` at `4V` | Dead PCB relay, broken interconnect, wrong `O/B` DIP | Check PCB `12 V` relay drive & `O/B` setup |
| Cool air in Heat, `230 V` at `4V`, silent | Open coil (`OL`) | Swap coil ONLY—no recovery needed! |
| Loud click, zero changeover | Empty refrigerant (`<0.2 MPa ΔP`), bent pilot capillary, wedged shuttle | Check gauges & pilot lines first |
| Weak both modes, low head, high suction, **scalding `S` pipe** | **Mid-stroke hot-gas bypass** | Recover & braze new valve under wet rags + Cool-Gel + OFN |

## Memory hooks

- *Healthy 4-way valves stay strictly 2-Hot / 2-Cold; scalding centre suction `S` proves bypass!*
- *Pack wet cloth + Cool-Gel + OFN on every changeover braze!*

> [!NZ]
> Always check the outdoor door schematic in New Zealand: Japanese splits/VRF energize 4WV in Heating, whereas 24 V ducted heat pumps usually energize `O` in **Cooling**!

[^1]: Sanhua SHF & Saginomiya STF Four-Way Reversing Valve Technical Manuals.
[^2]: ASHRAE Handbook & ANZ 24 V Heat Pump Control Specifications.
