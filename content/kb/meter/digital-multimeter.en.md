---
title: Digital Multimeter (DMM)
summary: Master AC/DC volts, ohms, continuity, diode test, capacitance, True-RMS, and LoZ ghost-voltage checking without blowing HRC fuses.
---
## In plain English

Think of a multimeter as dropping an electrical tap into a live pipe—your range dial, input jacks, and internal meter impedance can all distort what you read. Before touching probes anywhere, ask two questions: **Exactly which two points am I bridging?** and **Can this circuit safely handle the meter I’ve dialled up?**

## How it works

### Seven DMM modes every HVAC/R tech must nail

1. **AC / DC Volts (`V~` / `V⎓`) — The 10 MΩ Double-Edged Sword**
   Standard digital voltmeters present ~10 MΩ input impedance—so tiny capacitive coupling across long parallel runs shows fake "ghost volts" (e.g. `85 V` at `8.5 μA`!). Switching to **LoZ (low impedance)** collapses high-impedance ghost volts—but **low LoZ readings never prove safe dead isolation**, because back-feeds or controller outputs may still bite, and LoZ loads down delicate circuits[^1].
2. **Capacitance (`┤├`, nF / μF) — Run/Start Cap Health Check**
   Digital DMMs time constant-current charge/discharge to display exact µF values[^2]—catching weak [[comp.capacitors|compressor & fan run caps]] before motors cook. Always discharge caps cleanly first!
3. **Diode Test (`─►|─`) vs Continuity Beep (`)))`) — NEVER Mix Them Up!**
   - **Continuity Beep:** Screams below `~30–70 Ω`! A healthy `1.5 Ω` compressor winding AND a dead-shorted `0.1 Ω` winding BOTH beep identically—always read actual **Ohms** on motor windings and contacts!
   - **Diode Mode:** Pushes `~0.5–1 mA` DC (Red = `+`, Black = `−`!). Screen reads **forward silicon drop in Volts (`~0.520 V`)**, NOT ohms—essential for checking bridges and [[inv.ipm|IPM IGBT legs]] off-line.
4. **Ohms (`Ω`) & `OL`:** Infinite/open circuits display **`OL` (Open Loop / Overload)**.
5. **True-RMS vs Average-Responding:** Only a **`True RMS`** DMM calculates distorted VSD PWM waveforms or switched-mode supplies accurately[^1]—cheap average meters miss by 20–40%!

## Key figures

| DMM Function | Input / Output Trait | Field Target | Never Do This | Source |
| --- | --- | --- | --- | --- |
| `V~` / `LoZ` | ~10 MΩ std; LoZ per OEM spec | Mains vs capacitive ghost check | Don’t use LoZ on sensitive logic; check [[meter.safety-cat]] | GB/T 13978[^1] |
| `V⎓` (DC V) | 10 MΩ, signed polarity | 325/565 V DC bus, 15/12/5 V rails, 0–10 V signals | Confirm 600/1000 V range on DC buses | Same |
| `Ω` Ohms | Low DC test voltage; open = `OL` | Unplugged motor windings, NTCs, heater elements | **NEVER probe ohms on live circuits!** | Same |
| `─►|─` Diode | `~2–3 V` open-circuit; shows Vf | Rectifier bridges & IPM freewheel diodes (`0.4–0.7 V`) | Bleed DC bus `< 5 V` first! | Same |
| `┤├` Cap | Timed charge µF check | Fan/compressor run & start caps, DC electrolytics | **Discharge caps cleanly first or fry meter!** | Licensing B25[^2] |
| `A / mA` Jacks | **Dead copper shunt (~0 Ω!)** | Low-current 4–20 mA loops ONLY (clamp mains!) | **NEVER touch Voltage with red lead in `A` jack!** | IEC 61010[^3] |

## Testing on site

> [!DANGER]
> **#1 Arc-Flash Meter Mistake:** Leaving the red lead parked in the `10 A` jack and probing `400 V` mains! Current jacks are dead copper shorts across the leads—arc blast injures hands & eyes even past HRC fuses! Use a [[meter.clamp|clamp meter]] for mains amps, and visually verify BOTH jack hole and dial BEFORE touching live terminals.

1. **Stop using any meter reading dimly, damaged, or erratic.** Prove known live → test dead → re-prove known live per [[safe.loto]] every single time.
2. **Intermittent voltage dips:** Match BMS/protection trip timestamps first; use properly rated recording instruments rather than leaving loose meter probes unattended.

## Common faults

| Odd DMM Reading | Real Cause | Proper Action |
| --- | --- | --- |
| `85 V AC` on an isolated load wire to earth | Induced coupling, back-feed, or wrong ref | Treat as LIVE! Re-check isolation & upstream feeds; never test dead with lightbulbs or trust LoZ alone as dead proof |
| Ohms jump erratically (`1.8` to `14 Ω`) on compressor pins | Broken copper inside lead plug or dirty probe tips | Rub red & black tips firmly together—if base resistance fails to settle `0.1–0.3 Ω`, bin damaged leads |
| `Ω` and `µF` read garbage while `V` works | Probed an un-discharged 325 V cap on `µF` blowing meter PTC protection | Send meter for repair; bleed caps safely first |

## Memory hooks

- *10 MΩ reads ghost volts cleanly; LoZ collapses ghosts but never replaces LOTO proving.*
- *Diode shows Volts, low Ohms need digits not beeps, and `A` jacks are dead shorts—move leads back to `VΩ` immediately.*

[^1]: GB/T 13978-2008 Digital Multimeters & Fluke 116 HVAC Technical Manual.
[^2]: LV Electrical Licensing Theory Bank (B25), capacitance measurements.
[^3]: IEC 61010-1 / GB/T 4793.1 Safety Requirements for Electrical Equipment for Measurement.
