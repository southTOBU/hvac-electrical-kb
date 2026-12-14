---
title: Electric Potential, Voltage & EMF
summary: Potential depends on your chosen 0 V reference, Voltage is the invariant difference between two points, and EMF lifts charge inside the power source.
---
## In plain English

Think of **electric potential** like floor elevation (change what floor you call "Ground 0 m" and every elevation changes), **voltage** as the height difference between two floors (always identical regardless of reference), and **EMF** as the lift motor inside the source pushing charge uphill. Keeping references crystal clear prevents hot-ground PCB blowups and wandering BMS 0–10 V readings!

## How it works

### Potential Uses `+1 C` Reference Scale

Electricians measure potential relative to an arbitrary `0 V` node (`COM`, `GND`, or `Earth`)[^1]:
- Calling Ground Floor `0 m` puts Level 3 at `+6 m` and Basement at `-3 m`.
- Calling Level 3 `0 m` flips Ground Floor to `-6 m` and Basement to `-9 m`.

Hence a node’s **potential value and sign shift whenever you move your black probe**[^2].

### Voltage (`U_AB = V_A − V_B`) Is Reference-Independent

Whether measured relative to Earth or relative to Level 3, Level 3 minus Ground stays `+6 m` (`24 V` across a coil stays `24 V`!). Outside the source, current flows from high `+` potential toward low `−` potential. On site, **"voltage to earth"** simply parks the black lead on verified PE (`~230 V` Active, `~0–3 V` Neutral under normal load)[^3].

### EMF (`E`): The Internal Lift Pump

Inside batteries, generator stators, or transformer secondaries, non-electrostatic forces push positive charge **uphill from `−` to `+`** (opposite to external terminal voltage!). Under load current `I` with internal resistance `r`, terminal voltage drops slightly: `U = E − I·r` (matching `E` only when unloaded `I = 0`)[^1][^2].

## Key figures

| Concept | Core Definition | HVAC Field Example | Source |
| --- | --- | --- | --- |
| **Potential (`V`)** | Energy/charge vs chosen `0 V` node | DDC `COM` bus defined as `0 V` ref | Circuit fundamentals[^1][^2] |
| **Voltage (`U`)** | `V_A − V_B` independent of reference | `230 V` 1-ph / `400 V` 3-ph; `24 V` controls | AS/NZS 3000 / GB/T 156[^3] |
| **EMF (`E`)** | Source work lifting `−` to `+` internally | Unloaded `24 V` DC PSU reads `24.2 V` | Circuit fundamentals[^1][^2] |
| **Loaded `N–PE` Potential** | Neutral current drop back to MSB | Typically `0.2–3 V AC`; higher flags loose N or heavy unbalance | GB 50054[^4] |

## Testing on site

1. **Always verify your reference first:** Two dead-looking points both sitting at `230 V` to earth read `0 V` between each other! Never treat refrigerant pipes, unverified Neutrals, or painted panels as `0 V` earth without proving per [[safe.loto]].
2. **Prove load terminals directly:** Probe `A1` to `A2` across a contactor coil—if `A1` reads `230 V` to earth AND `A2` reads `230 V` to earth, Neutral return is broken (`U = 0 V` across coil)!
3. **Trace floating BMS `0–10 V` signals:** If a damper actuator uses an isolated 24 V transformer without linking `0 V/COM` to DDC `COM`, common-mode voltage wanders wildly. Measure DC volts between the two `COM` terminals (`~0 V` healthy—check OEM half-wave vs full-wave rectifier compatibility before bonding!).

> [!WARNING]
> Single-phase inverter outdoor PCBs run **non-isolated "hot ground"** buses (`N−` / `GND` sits ~115–230 V AC above chassis earth!). NEVER clip an earthed oscilloscope ground lead or BMS ground onto an outdoor inverter PCB rail! (See [[inv.dc-bus]].)

## Common faults

| Symptom | Potential Explanation | Check |
| --- | --- | --- |
| Neon screwdriver glows on BOTH `A1` & `A2`, yet coil doesn’t pull | Open Neutral downstream leaves `A2` tied to `230 V` through coil | Black lead on verified PE checks `230 V` both sides; `A1–A2 = 0 V` catches open `N` |
| 0–10 V actuator tracks erratically | Two floating `24 V` transformers lack shared `COM` ref | Measure between `COM` rails; link per OEM full/half-wave guide |
| Tingly unit chassis (`50–120 V` to copper pipe) | Broken PE lets EMC Y-caps float chassis halfway up mains | **Isolate immediately!** Verify PE continuity & 500 V Megger ([[meter.megger]]) |

## Memory hooks

- *Potential tracks your black probe; voltage is the true difference between two points.*
- *If `A1–Earth = 230 V` AND `A2–Earth = 230 V`, Neutral is broken!*

[^1]: Qin Zenghuang, *Electrical Engineering (Vol. 1)* (7th ed.), Chapter 1: Circuit Concepts.
[^2]: LV Electrical Licensing Theory Bank (B56, C03, C05).
[^3]: GB/T 156-2017 / AS/NZS 3000 Standard Voltages.
[^4]: GB 50054 Low-Voltage Distribution Code.
