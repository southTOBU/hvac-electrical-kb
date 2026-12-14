---
title: Safe Isolation, LOTO & Prove–Test–Prove
summary: Isolate physical lockable disconnect points, apply personal padlocks and tags, bleed stored energy, and execute Prove–Test–Prove before touching conductors.
---
## In plain English

The most common tragic shock in HVAC isn’t lightning—it’s **"I was up on the roof fixing the unit when someone downstairs thought the office felt warm and flipped the breaker back ON!"** **Lockout/Tagout (LOTO)** plus **Prove–Test–Prove** puts your life safely inside your own pocket key!

> [!DANGER]
> **NEVER trust a paper tag alone, a wall thermostat OFF screen, or an HMI STOP button!** Tags don’t stop fingers flipping switches, and standby/single-pole units keep lethal 230/400 V or 325/565 V DC sitting live inside outdoor cabinets!

## How it works

### Six-Step Standard LOTO Sequence

Follow this exact sequence in every plantroom globally[^1][^2]:
1. **Notify & Normal Stop:** Alert the FM/control desk and stop plant smoothly via controls so contactors drop load first.
2. **Isolate Physical Energy:** Throw the dedicated lockable [[prot.isolator|rotary isolator]] or fit an MCB lockout device onto every supply—NOT control fuses, E-stops, or BMS software commands! Check drawings for dual/foreign 230 V control supplies too!
3. **One Person, One Padlock, One Key:**
   - Snap YOUR personal red safety padlock + signed Danger Tag onto the isolator/hasp—and put the **ONLY key in your own pocket**!
   - Multiple techs working together MUST use a **multi-lockout hasp** so power stays locked off until the last person removes their own lock.
4. **Release Stored Energy:** Bleed DC bus and motor capacitors down `< 5 V DC` per [[safe.capacitor-discharge]]; lock spinning blades/pulleys and relieve trapped pressure.
5. **Prove–Test–Prove Dead:** Verify zero potential using a [[meter.safety-cat|CAT III]] two-pole tester or multimeter!
6. **Verify Handback:** Account for all crew, guards, tools, personal locks, and clear remote auto calls before formal return-to-service.

### The Lifeline: Prove–Test–Prove (NEVER Skip Step 3!)

Why isn’t reading `0.0 V` once enough? What if a lead snapped inside its strain relief, or you hit `HOLD` at `0.0 V`?! Execute **all three steps** every time[^2]:
1. **PROVE:** Test your meter/two-pole tester on a known live proving unit or verified live mains (checking BOTH AC and DC if testing DC buses!).
2. **TEST:** Probe EVERY phase-to-phase, phase-to-neutral, phase-to-earth, and DC bus terminal at your work point—confirm `0.0 V` everywhere! Never trust pipework or unverified Neutral as "zero volts"!
3. **RE-PROVE:** Immediately return straight to the known live proving source—if it fails to read full volts now, your earlier `0.0 V` check is INVALID! Keep locked off and get a healthy tester!

### Why NCV "Volt-Sticks" Never Prove Dead

Never trust non-contact beep-pens (NCVs) for safe isolation! Screened cables, metal conduit, damp jackets, or weak batteries mute volt-sticks silently even on live `400 V` conductors! Always test metallic contact with a two-pole tester or shrouded CAT III DMM. (For HV switchrooms, capacitive testers must illuminate at `≤ 25%` rated voltage[^3][^4].)

## Key figures

| Control Item | Mandatory Requirement | Risk if Violated | Source |
| --- | --- | --- | --- |
| Personal Lock | **1 Lock + 1 Tag + 1 Key per worker** (hasp for teams) | Shared keys or tags alone invite accidental re-energization | GB/T 33579[^1]; AS/NZS 4836[^2] |
| Test Matrix | `L–L`, `L–N`, **`L–E`, `N–E`** + DC Bus | Checking `L–N` alone misses live open-neutral shock faults | Same |
| HV Tester Threshold | Illuminates `≤ 25%` of rated voltage | Misses low induced / residual HV charges | Licensing B58[^3]; DL/T 740[^4] |

## Testing on site

What if an outdoor unit has NO lockable local isolator? **STOP WORK**, log the missing/defective isolation in the job sheet, and trace back with an authorised supervisor to the lockable upstream DB breaker/as-built drawing—never use a "mate standing watch by the board" in place of physical LOTO!

## Common faults

Mechanical crew locked the 400 V main isolator while BMS still runs actuators off a live foreign 230 V UPS! Map EVERY energy source (power, foreign control, pneumatic/hydraulic, capacitor, thermal) by asset tag before touching plant.

## Memory hooks

- *Stop load, throw isolator, lock with YOUR pocket key, bleed stored energy.*
- *Prove live → Test every pair dead → Re-prove live; volt-sticks never prove safe!*

> [!NZ]
> Under New Zealand **AS/NZS 4836** and EWRB practical exams, strict **LOTO + Prove–Test–Prove** across all conductors (including foreign feeds & DC buses) is a non-negotiable pass/fail gate[^2].

[^1]: GB/T 33579 Mechanical Safety — Lockout/Tagout Hazardous Energy Control.
[^2]: AS/NZS 4836 Safe Working on or Near Low-Voltage Electrical Installations.
[^3]: LV Electrical Licensing Theory Bank (B58).
[^4]: DL/T 740 Capacitive HV Voltage Testers.
