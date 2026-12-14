---
title: First 30 Seconds on Site (Safe Reconnaissance)
summary: Clear safety boundaries from the safe zone first; log observations separate from guesses, never sniff leaks or judge pipe temps by bare hand.
---
## In plain English

Think of the first 30 seconds on site like checking a road map before turning the key: **spot the closed hazards first, then pick your cleanest diagnostic path**. Keep raw observations ("what I saw") strictly separate from your theories ("what I think failed").

> [!DANGER]
> If gas alarms sound, smoke appears, arcing crackles, or ventilation is unknown—**DO NOT enter, switch electrics, or sniff for leaks!** Evacuate, cordon perimeter, and escalate per emergency plan. Zero smell never proves breathable air!

## How it works

**Clear boundaries first.** From the safe zone verify plant ID, permit scope, escape routes, gas status, and recent maintenance notes. Hazards include electricity, spinning belts, high pressure, cryogenic/hot surfaces, and oxygen displacement—an HMI `STOP` never means [[safe.loto]]![^1]

**Log marks, not assumptions.** Oil drips can come from old repairs or fresh leaks—and dry joints can still leak gas. Flashing sight glasses happen during startup transients and high liquid-line drops too, not only low charge. Match timestamps, mode, and load before concluding anything.

**Listen for transitions, not fault names.** Note whether odd noises happen at start surge, steady load, or off-cycle. Chatter on a contactor needs coil voltage aligned with controller demand to tell sagging power from rapid thermostat cycling. Never restart hammering compressors just to listen again!

**Use calibrated instruments—NEVER bare skin!** Discharge copper scalds; frosted lines freeze skin; bright copper tricks IR guns via emissivity! Verify installed probes against calibrated contact thermocouples under lagging rather than guessing by hand[^2].

## Key figures

| Observation | Training Example (Not a Universal Pass Limit) | Counter-Check & Next Step |
| --- | --- | --- |
| CHW In / Out | 7 °C in, 12 °C out → ΔT 5 K | Low ΔT can be light load or over-pumping—verify flow & valve % |
| Filter Drier | 30.2 °C in vs 30.0 °C out | With ±0.5 K probe tolerance, 0.2 K ΔT proves nothing either way |
| Suction Line | 11 °C pipe, 5 °C dew point at port → SH 6 K | Pipe sweat tracks ambient humidity—never charge by sweat! |
| Starter Panel | BMS run command ON while motor feedback OFF | Check timestamps, interlocks, HOA position & real shaft rotation |

## Testing on site

Client says "Someone gassed it yesterday and it’s warm again today." Ask cleanly: **one room or whole floor? Continuous or afternoon peaks? What changed recently?** If one room warms up, compare neighbours and check local valves/dampers; if a whole floor fails, start at shared plant and schedules. Keep conditions comparable and change one variable at a time—always asking what reading would disprove your hunch!

## Common faults

Never treat a tripped cutout as a faulty switch. Save the first-fault timestamp and pre-trip trends first! If cause or safety protection remains unverified, leave the plant locked off and escalate. Post-repair testing must match original fault load conditions and log every open check honestly.

## Memory hooks

- *Check if it’s safe to enter; ask where, when, and what changed; decide upfront what proof disproves your guess.*

[^1]: AS/NZS 5149 Refrigerating Systems and Heat Pumps — Safety and Environmental Requirements.
[^2]: ASHRAE Handbook — Refrigeration (Maintenance & Field Instrumentation Principles).
