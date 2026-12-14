---
title: Motor Insulation Structure & Thermal Classes (B, F & H)
summary: Three insulation barriers (to-earth, phase-to-phase, turn-to-turn) guard stator life; crossing thermal limits (B 130 °C, F 155 °C, H 180 °C) halves lifespan every 8–10 K.
---
## In plain English

Copper carries the current, yet insulation decides how many years the motor lives. Stators rely on three barriers—**to-earth, phase-to-phase, and turn-to-turn**—each tripping a different breaker when breached, while nameplate classes **B (`130 °C`), F (`155 °C`), and H (`180 °C`)** cap maximum safe winding heat!

## How it works

### Three Stator Insulation Barriers[^1][^2]

1. **Slot / Winding-to-Earth Insulation:** Polyester film liners (`DMD/NMN`) separating copper coils from the grounded steel stator core[^2].
   - **Failure:** Dead earth fault tripping **30 mA RCDs / earth fault** (`~0 MΩ` on a [[meter.megger|500 V Megger]]).
2. **Phase-to-Phase Insulation:** Separator sheets dividing `U`, `V`, and `W` end-turns carrying full `400 V` line potential[^2].
   - **Failure:** Violent phase-to-phase short popping **MCBs/fuses instantaneously**!
3. **Turn-to-Turn Enamel Insulation:** Thin varnish coating adjacent copper turns inside one phase—stressed brutally by fast-rising VSD PWM `dv/dt` spikes[^1]!
   - **Failure (Silent Killer):** Shorted turns act like a closed transformer secondary right inside the core—passing earth Meggers cleanly while spiking phase current, humming loud, and cooking the stator until it flashes to earth!

### Thermal Classes: Every Extra 8–10 °C Halves Insulation Life!

Per **IEC 60085 / GB/T 11021**[^3]:

| Class | Max Allowable Hot-Spot Temp | Common HVAC Equipment | Source |
| --- | --- | --- | --- |
| **A / E** | `105 °C / 120 °C` | Older oil-cooled transformers, micro-motors | IEC 60085[^3] |
| **B** | `130 °C` | Legacy standard fan & pump motors | Same |
| **F** | **`155 °C`** | **Modern high-efficiency pumps (YE3/IE3) & commercial compressors** | Same |
| **H** | **`180 °C`** | **Smoke-extract fire fans, inverter-duty motors, dry transformers** | Same |
| **C** | `> 180 °C` | Mica / ceramic extreme-duty coils | Same |

Per the Arrhenius aging rule, running windings **8–10 K hotter** than rated class cuts remaining insulation life in **HALF**[^1]! Quality pumps use **"Class F insulation with Class B temperature rise"**—leaving 25+ K thermal headroom!

### Refrigerant, POE Oil & VSD Spike Stress

- In sealed compressors, moisture left by sloppy evacuation hydrolyzes hygroscopic POE oil into **organic & hydrofluoric acids** that eat stator enamel off from inside ([[comp.winding-test]]).
- Putting ordinary fixed-speed motors onto long VSD cables without output chokes exposes first winding turns to reflected kV PWM peaks—choose **inverter-duty Class F/H corona-resistant motors**!

## Key figures

Log test voltage, duration, winding temp, ambient RH, disconnection boundaries, and MΩ together: two healthy `20 MΩ` paths (cable + motor) wired in parallel measure `10 MΩ` combined—never condemn a motor while its cable stays landed!

## Testing on site

Follow [[safe.loto]] and OEM Megger limits (authorised electrical test boundaries only):
1. **Winding-to-Earth:** Test disconnected leads at equal temp/time; never apply building-wiring minimums blindly to hermetic compressors.
2. **Phase-to-Phase:** Valid ONLY on 6-lead unlinked windings (`U1–V1–W1` disconnected from `U2–V2–W2`)! Permanently star-connected motors naturally bridge phases internally!
3. **Turn-to-Turn:** Suspect when one phase draws uneven amps or runs scalding hot despite >100 MΩ earth IR—verify balanced supply volts and shaft drag first, then micro-ohmmeter/LCR inductance balance or surge test! Discharge windings safely afterwards.

## Common faults

High earth IR (`>200 MΩ`) NEVER rules out a shorted turn-to-turn fault—compare temperature-matched phase resistances, inductance balance, and loaded phase currents before signing a hot motor clear.

## Memory hooks

- *To-earth trips RCD, phase-to-phase blows MCBs, turn-to-turn cooks hot while Meggering clean!*
- *B = 130 °C, F = 155 °C, H = 180 °C—every +10 K cuts motor life in half!*

[^1]: Tang Yunqiu, *Electrical Machinery* (5th ed.), Stator Winding Insulation & Thermal Rise.
[^2]: LV Electrical Licensing Theory Bank (B69, C25).
[^3]: IEC 60085 / GB/T 11021 Electrical Insulation — Thermal Evaluation and Designation.
