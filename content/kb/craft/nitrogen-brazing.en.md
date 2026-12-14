---
title: Oxygen-Free Nitrogen (OFN) Purging & Silver Brazing
summary: Displace air completely, hold 0.02–0.05 MPa gentle open-ended OFN flow during brazing (zero sealed pressure traps!), pick 0–5% Ag for Cu–Cu vs 35–45% Ag + flux for Cu–steel/brass, and cool valves properly!
---
## In plain English

Brazing copper open to air at `700 °C` coats the inside wall with flaky black **copper oxide scale**—and POE oil scrubs those flakes straight into [[inv.eev|EEVs]] and scroll ports within days! Proper commercial brazing keeps **`0.02–0.05 MPa` (`2–5 L/min`) dry OFN flowing gently through an OPEN end**, matching cadmium-free silver rods and wet-rag cooling!

> [!DANGER]
> **Three Brazing Red Lines:**
> 1. **ALWAYS stand OFN cylinders strapped upright with a proper two-stage regulator**—NEVER hook straight to bottle pressure!
> 2. **NEVER braze a sealed/capped pipe!** Keep the far end open—trapped pressure blows molten filler out and punches pinholes!
> 3. **NEVER torch pipes still holding R32/R290 or oil vapour**—recover cleanly and purge triple-OFN before lighting torches!

## How it works

### Why Un-Purged Brazes Kill Commercial Systems[^1][^2]

Hot copper oxidizes instantly in oxygen; hygroscopic POE oil detaches internal black oxide scale on startup, jamming EEV needles, plugging TXV inlet cones, and scoring compressor scrolls within weeks!

### Two-Stage OFN Flow Control (`≥ 99.99%` Pure Dry Nitrogen)

1. **Air Displacement Purge:** Once hot-work permits, recovery, zero pressure, and ventilation are verified, sweep oxygen cleanly out of the run (`confirm clear open vent path safely!`).
2. **Brazing Hold (`0.02–0.05 MPa` / `3–7 psi` / `2–5 L/min`):** Drop regulator gently to a whisper-light trickle—high blasts suck air in via Venturi effect or blow solder holes open!

### Matching Rods: Cu-to-Cu vs Cu-to-Steel / Brass[^3]

- **Copper-to-Copper (`Cu–Cu`):** **`0–5%` Silver Phosphor-Copper (`BCuP-2 / BCuP-3`, `710–810 °C`)**—phosphorus acts as self-flux (**NEVER apply paste flux on pure copper!**).
- **Copper-to-Steel / Stainless / Brass (`Cu–Steel/Brass`):** **NEVER use plain phosphor rods on steel/iron**—phosphorus forms brittle iron-phosphide that cracks off under vibration! Always use **`35–45%` Cadmium-Free High-Silver rods (`BAg-7` / `45% Ag`) + Silver Brazing Flux**, wiping external flux clean once cool!

## Key figures

| Control Parameter | Site Spec | Consequence if Missed | Source |
| --- | --- | --- | --- |
| Gas Purity | **OFN `≥ 99.99%`** (`≤ -50 °C` dew point) | Wet industrial gas oxidizes copper inside | GB 50274[^1] |
| Brazing Purge Flow | **`0.02–0.05 MPa`** (`2–5 L/min`, open vent!) | High blasts blow holes; zero flow flakes black oxide | VRF manuals[^2] |
| `Cu–Cu` Rod | **`0–5% Ag` BCuP** (NO flux) | Poor capillary flow | AWS A5.8[^3] |
| `Cu–Steel / Brass` Rod | **`35–45% Ag` cadmium-free + Silver Flux** | BCuP on steel cracks from brittle phosphide | Same[^3] |
| Valve Heat Protection | **Dripping wet rags + Heat-Sink / Cool-Gel** | `> 120–150 °C` warps 4WV sliders & EEV seats | OEM specs[^2] |

## Testing on site

1. **Verify flowmeter + clear exhaust outlet** (never seal pipes or test flow near open flames / bare hands!).
2. **Cut open a scrap practice joint:** Outside shows a smooth concave fillet; **inside copper MUST stay bright salmon-pink copper** with ZERO black flaky scale!
3. **Probe valve temperatures against OEM ceilings** ([[ctrl.reversing-valve]])—replace valves if thermal indicators exceed limits rather than crossing fingers!

## Common faults

- **Multi-VRF EEV failures 6 months post-install:** Black oxide flakes dumped out of clogged driers—installer skipped carrying an OFN bottle!
- **Cracked compressor suction stub months later:** Lazy BCuP phos-copper used on steel compressor stubs instead of 45% silver + flux!
- **Cold solder lap joints leaking under test:** Heated filler rod instead of evenly warming the thick inner male tube first so capillary pull draws alloy deep!

> [!INTERVIEW]
> **Say it on site (20 s):**
> "Un-purged brazing leaves black copper oxide flakes that POE oil washes straight into EEVs and compressors. I purge air out first, then drop OFN to a steady open-ended `2–5 L/min` (`0.02–0.05 MPa`) trickle—never sealed! I use 0–5% silver phos-copper on Cu-to-Cu with no flux, switch to cadmium-free 45% silver plus flux on copper-to-steel or brass, pack valves with wet rags/Cool-Gel, and verify bright clean interiors on scrap joints."

## Memory hooks

- *Whisper `2–5 L/min` open-ended OFN; `Cu–Cu` takes phos-copper dry, `Cu–Steel/Brass` demands 45% cadmium-free silver + flux!*

> [!NZ]
> Under **AS/NZS 5149.2** & NZ distributor warranty rules, **no OFN flowmeter photo/log = ZERO OEM warranty** if EEVs or compressors fail—and **cadmium-bearing silver solder is strictly banned** on NZ worksites[^3][^4]!

[^1]: GB 50274 Refrigeration Pipework Inert-Gas Brazing Code.
[^2]: Daikin / Mitsubishi Electric Commercial VRF Brazing & OFN Purge Manuals.
[^3]: AWS A5.8 / ISO 17672 Cadmium-Free Brazing Filler Metals.
[^4]: AS/NZS 5149.2 Piping Construction & OEM Compliance Standards.
