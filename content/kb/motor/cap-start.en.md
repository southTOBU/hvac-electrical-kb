---
title: Capacitor-Start Motors (CSIR & CSCR)
summary: High-µF electrolytic start capacitors deliver ~3× breakaway torque and MUST drop out inside 1–3 seconds via relay or centrifugal switch before exploding—CSCR combines start + run caps.
---
## In plain English

[[motor.single-phase-psc|PSC motors]] stay reliable yet start gently (~0.5–0.8× rated torque), stalling against unequalized capillary/TXV pressures in commercial freezers or heavy single-phase compressors. **CSIR (Capacitor-Start Induction-Run)** and **CSCR (Capacitor-Start Capacitor-Run)** wire a temporary `100–300 µF` electrolytic **start capacitor** across the auxiliary winding for the first second—then snap it out at ~75–80% speed before it boils and pops!

## How it works

### Why Start Capacitors Never Stay In Circuit Past ~3 Seconds

Generating `2.5–3.5 ×` rated breakaway torque takes `100–300+ µF`[^1]—packed into compact black non-polarized **aluminium electrolytic start caps** (`CD60`). High internal dielectric losses make them **strictly intermittent duty (`1–3 s` max per start!)**[^2]:
- Around **75–80% synchronous speed**, a relay or centrifugal switch MUST snap the start cap completely open!
- **If the relay welds shut:** 10+ amps boil electrolyte inside seconds—blowing the vent plug with choking white smoke and burning out the thin Start (`S`) winding!

### CSIR vs CSCR Topologies[^1]

1. **CSIR (Capacitor-Start Induction-Run):** Black start cap `Cs` + switch ONLY (`no run cap`). Once up to speed, the entire Start winding drops out and Run carries load alone—common on `1/3–3/4 HP` commercial beverage/display freezers (lower running `cosφ` & higher amps).
2. **CSCR (Capacitor-Start Capacitor-Run — Heavy Single-Phase Flagship):** Both branches sit in parallel off `S`:
   - Continuous metallic-polypropylene **run cap `Cr`** (`30–60 µF / 450 V AC`);
   - Momentary black **electrolytic start cap `Cs`** (`100–300 µF / 250–330 V AC`) wired through NC contacts `1–2` of a **1–2–5 Potential Relay** ([[comp.start-devices]]).
   At `t = 0`, `Cr + Cs` (`~225 µF`) pull big 2–5 HP TXV compressors cleanly past high head; inside `0.5–1 s`, rising Start back-EMF opens `1–2` cleanly, leaving efficient `Cr` running!

### Three Start Cut-Out Devices & Hard-Start Warning

1. **Mechanical Centrifugal Switch:** Shaft flyweights open contacts at 75% speed (open-frame fans/compressors ONLY—NEVER inside sealed refrigerant domes!).
2. **Current Relay / PTC Pill:** Used on light CSIR freezer compressors ([[comp.start-devices]]).
3. **Voltage / Potential Relay (`1–2–5`):** Standard on heavy CSCR commercial condensers.

> [!WARNING]
> **Hard Start Kits NEVER cure seized rotors or dead run caps!** Always confirm healthy `Cr` µF, C/S/R continuity, and 500 V IR first—adding a hard-start pack onto a missing run cap or seized scroll blows start windings or terminal pins!

## Key figures

| Motor Type | Start Cap `Cs` (Electrolytic) | Run Cap `Cr` (Film) | Breakaway Torque | Typical HVAC/R Plant | Source |
| --- | --- | --- | --- | --- | --- |
| PSC | None | `1.5–60 µF` (`450 V`) | `0.5–0.8 Tn` | Fans, capillary splits | Motor theory[^1] |
| CSIR | `60–200 µF` (`250/330 V`) | None | `2.2–3.0 Tn` | Commercial bar/display freezers | Same[^1] |
| CSCR | `100–300 µF` (`250/330 V`) | `30–60 µF` (`450 V`) | **`2.5–3.5 Tn`** | 2–5 HP TXV single-phase coolrooms & heat pumps | IEC/GB 3667[^2] |

## Testing on site

> [!DANGER]
> **200+ µF Start Electrolytics Hold Lethal Charge!** Opening the relay at peak locks mains peak volts across `Cs`! Under [[safe.loto]], discharge cleanly through an insulated `2–20 kΩ / 5 W` bleed resistor and verify `0 V DC` before touching spades ([[safe.capacitor-discharge]])! *(Lift one leg of any parallel bleed resistor ahead of reading µF!)*

1. **Tell `Cs` vs `Cr` apart instantly:** Black phenolic/plastic case + vent plug + `145–174 µF / 250–330 V` + shunt bleed resistor = **Start `Cs`**; metallic/white polypropylene case + `30–60 µF / 450 V` = **Run `Cr`**. NEVER swap them!
2. **1-Second Inrush Clamp Proof:** Clamp ONLY the black start-cap wire on startup: amps MUST surge briefly then **drop cleanly to `0.0 A` inside 1 second**! If amps stay flowing after 2 seconds, KILL POWER IMMEDIATELY—stuck relay!

## Common faults

| Symptom | Root Cause | Field Fix |
| --- | --- | --- |
| Start cap burst & venting smelly white smoke | Welded potential relay `1–2`, wrong pickup voltage, or short-cycling | Swap **BOTH** capacitor AND matched potential relay; clamp-prove `< 1 s` dropout |
| Heavy single-phase coolroom groans LRA then trips | Dried-out start cap `Cs` (`µF` collapsed) or burnt `1–2` contacts | Discharge cleanly; check `Cs` µF AND relay `1–2` (`< 0.5 Ω` static) |
| Starts fine yet runs loud/hot tripping overload | Start kit works while silver **Run cap `Cr`** failed open | Test BOTH `Cs` and `Cr` separately on every CSCR job! |

## Memory hooks

- *Black electrolytic kicks 1 second then drops cleanly; silver film stays running all day—clamp the start leg for instant 0.0 A proof!*

[^1]: Tang Yunqiu, *Electrical Machinery* (5th ed.), Capacitor-Start & Dual-Capacitor Motors.
[^2]: GB/T 3667.1 / GB/T 3667.2 (IEC 60252) AC Motor & Motor-Start Capacitors.
