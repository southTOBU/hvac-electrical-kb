---
title: AC Contactors (A1–A2 Coils, Shaded Poles, Single-Pole Traps & Volt-Drops)
summary: Match A1–A2 coil volts (24/230/400 V), respect shading rings preventing 100 Hz chatter, watch single-pole straight-through live shunts, and catch burnt silver poles via loaded volt-drops (never file!).
---
## In plain English

A **contactor (`KM`)** is the panel’s heavy-duty electromagnetic muscle: `0.2 A` on coil `A1–A2` slams three wide silver-alloy poles shut, handling tens or hundreds of amps across compressors, pumps, and heaters safely every hour.

## How it works

### Four Parts & Standardized IEC Numbers[^1][^2]

- **Coil (`A1–A2`) & Core:** `A1/A2` magnetizes laminated E-core; twin `A2` lugs loop cleanly across wiring.
- **Main Poles (`1/L1–2/T1`, `3/L2–4/T2`, `5/L3–6/T3`):** Odd numbers IN (top), even numbers OUT (bottom).
- **Auxiliary Contacts (`.3–.4` NO / `.1–.2` NC):** First digit = position, last digit = function (`13–14` NO seal-in latch; `21–22` NC interlock, [[draw.control-circuit]]).
- **Arc Chutes:** Copper-plated splitter plates extinguish heavy motor inductive arcs—NEVER run with arc chutes removed!

### Coil Voltage Trap (`24 V` vs `230 V` vs `400 V`) & Pull-In Range

ALWAYS verify **coil voltage `Us`** (`24 V`, `110 V`, `230 V`, `400 V AC`), NOT just main amp rating! Coils pull cleanly across **`85–110% Us`** and drop out cleanly across **`20–75% Us`** (providing automatic brownout/no-volt safety!)[^1].

### Shading Ring (Copper Shorting Ring Preventing 100 Hz Buzz)

50 Hz AC hits zero **100 times/second**, letting springs hammer cores at 100 Hz! A heavy copper **shading ring** embedded in the stationary core poles lags local flux by a phase angle via Lenz’s Law so net pull NEVER hits zero[^3]. Cracked rings or oily/rusty faces trigger deafening chatter and welded tips ([[ts.contactor-chatter]])!

### NZ / AU / US "Single-Pole" Definite-Purpose Contactor Danger!

Light-commercial 1-phase condensers frequently use **1-pole + straight shunt bar contactors**—one side switches, the **other side is a solid riveted brass bridge LIVE 24/7!**

> [!DANGER]
> **Single-Pole Live Hazard:** Even with the wall stat OFF and contactor popped open, the shunted pole keeps **live 230 V AC** sitting right on compressor/capacitor terminals! ALWAYS throw the outdoor weatherproof isolator, apply [[safe.loto]], and Prove–Test–Prove all conductors dead before reaching in!

### Utilization Categories (`AC-1` / `AC-3` / `AC-4`)[^1]

- **`AC-1`:** Resistive duct heaters (`cosφ ≥ 0.95`).
- **`AC-3`:** Squirrel-cage compressor/pump normal starts (`6×` make, `1×` break).
- **`AC-4`:** Heavy plugging/inching breaking full locked-rotor current (severe arc wear).

## Key figures

| Parameter | Spec / Rule | Field Value | Source |
| --- | --- | --- | --- |
| Coil Pull-In / Drop-Out | `85–110%` pull / `20–75%` release | Drops out below 75–85% brownout | IEC 60947-4-1[^1] |
| Coil Volts (`A1–A2`) | `24 / 110 / 230 / 400 V AC` | Match exact coil, NOT mains volts! | Same[^1] |
| Aux Contact Digits | `.3–.4` = NO; `.1–.2` = NC | `13–14` latch; `21–22` interlock | IEC 60947-5-1[^2] |
| Loaded Main Pole Drop | Healthy `< 0.1–0.2 V` | `> 0.3–0.5 V` (up to `26 V`) = burnt pole! | Ohm’s Law[^3] |
| Selection Class | `AC-1` heat / **`AC-3` motors** | Size compressor poles by `AC-3` amps! | IEC 60947-4-1[^1] |

## Testing on site

1. **Loaded Pole Volt-Drop (Gold Standard):** With motor running wearing [[meter.safety-cat|CAT III]] PPE, measure AC Volts line-to-load across **each pole (`L1–T1`, `L2–T2`, `L3–T3`)**: healthy reads `< 0.1 V`; `> 0.3–0.5 V` demands replacement!
2. **Live Coil `A1–A2`:** `0 V` → trace upstream chain; `< 85% Us` → check control xfmr; full `Us` yet silent → isolate & ohm-test open coil.
3. **Off-Line Coil & Aux:** Isolate cleanly, lift `A1`, verify coil ohms & crisp `13–14`/`21–22` toggle on test button.

> [!WARNING]
> **NEVER file or sandpaper modern silver-tin-oxide (`AgSnO2`) contactor tips!** Black silver oxide still conducts cleanly—filing strips the thin welded silver alloy down to bare copper, causing rapid oxidation and welded freeze-ups days later! Replace burnt contactors whole!

## Common faults

| Symptom | Cause | Check |
| --- | --- | --- |
| Won’t pull in | Open safety chain, blown coil, wrong higher coil volts | Check `A1–A2` live; ohm-test off-line |
| Loud 100 Hz buzz/chatter | Cracked copper shading ring, oily/rusty poles, sagging coil volts | Check coil `Us`, inspect poles under LOTO ([[ts.contactor-chatter]]) |
| Pulls while held, drops on release | Dirty/loose `13–14` seal-in latch | Tighten/clean or shift to `43–44` |
| Runs continuously with `A1–A2 = 0 V` | Welded silver poles (short-cycling / low coil volts) | Replace contactor AND fix short-cycling root cause! |

## Memory hooks

- *Odd top IN, even bottom OUT; `.3–.4` NO latch, `.1–.2` NC interlock; NEVER file silver contacts!*

> [!NZ]
> NZ commercial units almost universally use **24 V AC coils** off control transformers—and residential/light commercial splits often carry 1-pole shunted contactors behind an adjacent **IP66 weatherproof isolator** per AS/NZS 3000!

[^1]: IEC 60947-4-1 / GB/T 14048.4 Electromechanical Contactors and Motor-Starters.
[^2]: IEC 60947-5-1 / GB/T 14048.5 Control Circuit Devices & Terminal Numbering.
[^3]: Qin Zenghuang, *Electrical Engineering (Vol. 1)* (7th ed.), Shading Rings & Contact Resistance.
