---
title: Meter Safety Categories (CAT II–IV) & Proving Units
summary: Decode IEC 61010 CAT II/III/IV transient impulse ratings, HRC ceramic fuses, 4 mm probe guards, and mandatory Prove-Test-Prove checks.
---
## In plain English

Two meters can both print `1000 V` on the dial yet cost NZ$20 vs NZ$800. The life-or-death difference sits printed beside the jacks: **`CAT III 600 V / CAT IV 300 V`**. Standing inside a commercial chiller plantroom fed straight from a 1600 kVA transformer with 30,000+ amps of fault current behind it, a cheap non-CAT meter or unshielded long probe tip can explode into a plasma arc ball on a single switching spike!

> [!DANGER]
> NEVER probe commercial switchboards or HVAC plant panels with anything below **CAT III 600 V**—and NEVER substitute glass fuses or wire strands for genuine high-rupture-capacity (HRC) ceramic meter fuses!

## How it works

### Why "1000 V Range" Isn’t Enough: Impulse Transients Across CAT I–IV

Beside steady 230/400 V AC, lightning surges and big motor contactors throw microsecond **6,000–8,000 V transient spikes** onto power buses! Closer to the transformer, fault energy explodes exponentially[^1]:

| Category | Electrical Location | Commercial HVAC Site Examples | Transient Peak (600 V Rated) | Source |
| --- | --- | --- | --- | --- |
| **CAT I** | Protected low-energy electronics | Isolated battery/5 V PCB boards | `~2,500 V` | IEC 61010-1[^1] |
| **CAT II** | Plug-in appliance & single-phase socket loads | Wall-plugged split cords, power tools | **`4,000 V`** | Same |
| **CAT III** | **Fixed building distribution & 3-phase plant** | **Plantroom DBs, chiller cabinets, VSDs, RTUs, pumps** | **`6,000 V`** | Same |
| **CAT IV** | **Origin of installation / outdoor main feeders** | **Main MSB incomers, utility meters, overhead drops** | **`8,000 V`** | Same |

**Rule:** CAT level and Voltage work ONLY as a matched pair (`CAT III 600 V` beats `CAT II 1000 V`!). Your entire chain—meter, leads, and clips—must match the task (`CAT III 600 V` minimum; `CAT III 1000 V / CAT IV 600 V` preferred)[^1][^2].

### Two Hardware Lifelines: 4 mm Shrouded Tips & HRC Fuses

1. **≤ 4 mm Exposed Metal Tips (GS38 / CAT III Shrouds):** Keep protective tip caps twisted onto probes inside dense 400 V starter panels so only 2–4 mm of tip shows—long bare tips slip straight across adjacent phases into an arc flash! Hold fingers behind the **finger guards**[^2].
2. **Sand-Filled Ceramic HRC Fuses:** Real CAT III/IV meters carry 10–30 kA breaking-capacity sand-filled ceramic fuses. Fitting a 250 V glass fuse blows the meter apart in your hand if you probe volts on Amps!

## Key figures

Every component in the measurement chain limits the whole setup: putting `CAT II 1000 V` probes onto a `CAT III 600 V` meter downgrades the assembly to CAT II!

## Testing on site

### Mandatory 10-Second Pre-Touch Routine: Prove–Test–Prove

1. **Inspect meter & jacks:** Check intact lead insulation, 4 mm shrouds fitted, leads firmly in **`VΩ`** & **`COM`** (NEVER in Amps!).
2. **Verify dial & screen:** Correct V AC/DC mode, good battery, and **`HOLD` NOT stuck ON** (countless techs have been shocked after freezing `0.0 V` via `HOLD`!).
3. **Execute Prove–Test–Prove** ([[safe.loto]]):
   - **PROVE** tester reads true volts on a known live proving unit/source;
   - **TEST** every phase-to-phase, phase-to-neutral, phase-to-earth, and DC bus conductor at the work point (`0.0 V`);
   - **RE-PROVE** immediately back on the known live source (confirming leads didn’t break mid-test!)[^2].

## Common faults

| Bad Practice | Consequence | Fix |
| --- | --- | --- |
| `HOLD` frozen at `0.0 V` while probing live | False "dead" readout on live 400 V busbars | Verify live numbers moving; always Prove–Test–Prove |
| Probing mains on `Ω` / `µF` | Pops meter PTC or flashes cheap non-CAT bodies | Check dial BEFORE touching conductors |
| Bare 19 mm probe slips inside VSD | Shorts 325 V DC to 15 V logic—explodes PCB | Fit 4 mm CAT III shrouds or insulated grabber clips |

## Memory hooks

- *Outlets CAT II, plantrooms CAT III, MSB incomers CAT IV—never mix ratings across the chain.*
- *Prove live → Test dead → Re-prove live, every single isolation!*

> [!NZ]
> Check the location, transient category and working voltage for the meter, leads and accessories. The lowest rating limits the assembly. CAT III 600 V is an example. Confirm the site isolation procedure, proving sequence and actual assessment requirements separately.[^2]

[^1]: IEC 61010-1 / AS/NZS 61010.1 Measurement Categories II / III / IV.
[^2]: AS/NZS 4836 Safe Working on Low-Voltage Electrical Installations & Fluke Safety ABCs.
