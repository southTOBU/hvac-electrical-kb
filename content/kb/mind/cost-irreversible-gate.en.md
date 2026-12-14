---
title: Diagnostic Cost Gradient & Irreversible Red Lines
summary: Work strictly from zero-cost non-invasive checks up to invasive brazing—never tweak factory TXVs, jumper cutouts, or vent refrigerant.
---
## In plain English

Great troubleshooters aren’t faster because they rush with spanners—they obey a strict **diagnostic cost & risk ladder**, exhausting fast non-invasive checks first and refusing irreversible actions (cracking pipework, venting gas, turning OEM TXVs) until rock-solid evidence demands it[^1][^2].

> [!DANGER]
> **Four Non-Negotiable Red Lines:**
> 1. **NEVER leave flow, freeze, or HP safeties bridged/jumpered** (splits chiller barrels in seconds or bursts lines).
> 2. **NEVER vent HFC/HCFC refrigerants to atmosphere** (illegal under NZ climate laws + asphyxiation/frostbite hazard).
> 3. **NEVER braze copper without dry OFN purge** (copper-oxide flakes choke EEVs and scrolls).
> 4. **NEVER ohm-test or Megger without LOTO, proving dead & discharging caps** ([[safe.loto]]).

## How it works

Rank every diagnostic step into 5 escalating tiers:
1. **L1 Senses & Logs (30 s–1 min, zero risk):** Fault history, snapshot telemetry, 4-pipe temps, sight glass, and recent site work ([[mind.five-senses-30s]]).
2. **L2 Non-Invasive Instruments (2–5 min, low risk):** Clamp amps, independent surface probes, anemometer, and waterside ΔP/ΔT ([[mind.three-realms-cut]]).
3. **L3 Live Electrical & Low-Loss Gauges (10–15 min):** Single-hand [[mind.half-split-search|Half-Split]] control voltage checks and low-loss gauges for [[ref.sh-sc-matrix|SH/SC]].
4. **L4 Isolated Off-Line Testing (30 min, LOTO required):** Lock out, bleed DC caps to 0 V, unplug compressor leads for balanced winding ohms + 500 V [[meter.megger|Megger]], test EEV coils.
5. **L5 Invasive & Irreversible (2+ hours, high cost):** Recovery ([[craft.recovery-charging]]), cutting/brazing ([[craft.nitrogen-brazing]]), OFN pressure testing ([[craft.pressure-test]]), deep vacuum ([[craft.deep-vacuum]]), and weighed recharge. Never touch L5 without airtight proof from L1–L4!

## Key figures

| Forbidden Shortcut | Common Excuse | Real Consequence | Correct Action |
| --- | --- | --- | --- |
| **Winding OEM TXV stems** | "Superheat is high, open it up a turn" | Ruins factory calibration and masks real leaks/blockages | 95% of high SH comes from undercharge, blocked driers, or loose bulbs—never touch TXV first |
| **Jumpering flow/HP cutouts** | "Switch looks dodgy, wire round it tonight" | Frozen split chiller barrels flooding oil sumps or burst pipes | Keep unit off until replaced with tested OEM switch |
| **Topping up gas without leak hunt** | "Low suction—drop a jug in to keep running" | Moisture & acid ruin compressors while leak worsens | OFN pressure-test, repair leak, evacuate <500 µm, weigh in virgin charge |
| **Brazing dry without OFN** | "Quick coupling job, don’t need nitrogen" | Black oxide flakes plug TXV/EEV cones within days | Run regulated 0.2 bar OFN purge continuously on every silver braze |

## Testing on site

1. Step deliberately `L1 → L2 → L3 → L4 → L5`—don’t pull cutters or manifold gauges in minute two!
2. Photo existing `As Found` settings before changing ANY controller parameter; if an adjustable TXV genuinely requires trim after confirming valve/load, paint-mark the shaft first and adjust 1/4 turn at a time waiting 15–20 min to stabilize.
3. Temporary test links (strictly during live supervised commissioning only): attach bright tags and remove BEFORE closing cabinet doors.

## Common faults

| Resulting Failure | Diagnostic Clue | Proper Fix |
| --- | --- | --- |
| Hunts high SH by day & liquid-slugs at night | Clean drier/bulb/charge yet wild SH swings | Suspect previous tech wound the TXV—reset turns or fit sealed OEM TXV |
| Chiller barrel burst overnight | Flow switch bridged; water & oil emulsion in sump | Major rebuild or write-off after barrel isolation & compressor IR checks |
| EEV trips high discharge days after brazing | Black oxide flakes packed inside EEV inlet | Recover, flush with OFN + oversized drier, re-braze under OFN purge |

> [!INTERVIEW]
> **Say it on site (20 s):**
> "I never crack refrigerant lines, turn factory TXV screws, or bridge a cutout just to get out the gate. I work up the diagnostic ladder—airflow and water flow first, then clamp amps and half-split electrical checks—before putting gauges on to verify SH and SC. That way you fix the cause once without creating a second fault."

## Memory hooks

- *Senses and airflow cost nothing; unbrazing costs all day—climb L1 to L5 cleanly.*
- *Hands off factory TXVs, never jumper cutouts, never top up blind leaks, and never braze without OFN.*

| Jurisdiction | Key Refrigerant & Safety Constraints |
| --- | --- |
| **New Zealand** | Venting HFCs breaches the Climate Change Response / Ozone Layer Protection Acts; Approved Filler + HFC log tracking apply; bridging safety cutouts is an EWRB/WorkSafe critical breach; continuous OFN purge is standard on commercial brazes[^2]. |
| **China** | GB/T 9237 & GB 26860 prohibit intentional refrigerant venting and unsupervised jumpering of safety interlocks[^2]. |

[^1]: ASHRAE Standard 180 Commercial HVAC Maintenance & Structured Diagnostic Escalation.
[^2]: NZ Ozone Layer Protection Act 1996, AS/NZS 5149 & GB 26860 Electrical Work Safety Rules.
