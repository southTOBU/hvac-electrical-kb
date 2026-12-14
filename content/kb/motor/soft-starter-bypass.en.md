---
title: External-Bypass Soft Starters — Why LCD Reads "Bypass 0 A" While Door Meters Read 95 A
summary: Understand why external-bypass soft starters (KM + FR) shunt steady current past internal CTs so LCDs show 0 A—move your clamp meter below FR1 and NEVER dial FR up!
---
## In plain English

Large commercial condenser water pumps (`30–75 kW`) frequently use **external-bypass soft starters** (NOKE, ABB, AuCom): SCR thyristors ramp speed gently for 10–15 seconds to eliminate water hammer, then pull in an external **bypass contactor (`KM`)** routing steady `95 A` power AROUND the soft starter—meaning **"Bypass | IA: 0 A / IB: 0 A / IC: 0 A"** on the LCD alongside **`95 A`** on the panel door meter is 100% normal!

> [!WARNING]
> **Deadly Burnout Hazard if Bypass Fails to Close:** If the bypass relay wire loosens or `KM` coil opens, full `95 A` load stays trapped running through tiny startup SCR heatsinks—blasting silicon apart within minutes! Kill power immediately if you hear the pump at full speed with `KM` un-latched or sizzling hot SCR fins[^1]!

## How it works

### Why CHW Pumps Get VSDs While CW Pumps Often Use Soft Starters[^2]

1. **Chilled-Water Pumps → VSD:** Varying building cooling loads exploit pump affinity cube savings (`P ∝ n³` — 80% flow draws ~51% kW), paying drives back fast!
2. **Condenser-Water Pumps → Soft Starter:** Chillers need steady design CW flow—running near 100% full speed constantly—where soft starters prevent 6× DOL surge & pipe water hammer without VSD cost/harmonics!

### Two-Stage Relay Architecture & The "0 A" Secret

1. **Stage 1 (10–15 s Ramp):** SCR phase-angle fires smoothly at `2.5–3.5× Ie` limit; internal CTs display real ramp amps on the LCD.
2. **Stage 2 (Bypass Run):** At full speed, internal bypass relay closes external **`KM`**. Load current travels straight through **`KM → FR thermal overload → external door CT → motor`**—completely bypassing internal soft-starter CTs!
   - Therefore **`Bypass 0 A` on LCD = normal**!
   - And **running overload & phase-loss protection transfers 100% to `FR` below `KM`**—NEVER wind `FR` up chasing trips!

## Key figures

| Check Item (45 kW CW Pump Example) | Healthy Baseline | Hidden Fault Signal | Source |
| --- | --- | --- | --- |
| Soft Starter `Ie` vs Door Meter | `≤ 1.0× Ie` (`75–88 A` vs `90 A`) | Door `95 A > 90 A Ie` → check wide-open butterfly throttling or high 403 V mains | Pump curves[^2] |
| Bypass Transfer | LCD `Bypass` + `KM` pulled tight | `Bypass` shown yet `KM` open / SCRs scorching hot! | IEC 60947-4-2[^1] |
| Door Ammeter vs Below-`FR` Clamp | Balanced within `±5%` | `0 A` on LCD + `95 A` door meter is **normal**—clamp below `FR` for phase balance! | IEC 60947-4-2[^3] |
| Thermal Overload `FR` Dial | **`1.0–1.05×` FLC** | Never wind `FR` past motor FLC chasing trips! | IEC 60947-4-1[^3] |

## Testing on site

1. **Confirm bypass transfer live:** See `Bypass` on LCD → visually confirm `KM` mechanical flag pulled in → clamp `L1/L2/L3` **below `FR`** (`94 / 95 / 96 A` balanced) and check pole drops/IR temp (`< 65 °C`).
2. **Soft-start timeout / over-limit:** Never crank current limits up blindly—bar shaft manually off-line for jammed impellers or stuck non-return valves and verify line volt sag `< 10%`.
3. **Motor hums slightly when stopped:** Suspect shorted SCR thyristor! LOTO and ohm-test line-to-load across each SCR pole (`MΩ` healthy; few Ohms = blown SCR!).

> [!INTERVIEW]
> **Say it on site (20 s):**
> "On an external-bypass soft starter, once the 12-second ramp finishes, `KM` shunts steady pump current past the starter’s internal CTs—so `Bypass 0 A` on the LCD with `95 A` on the door ammeter is completely normal. All steady overload protection transfers down to `FR`, so I clamp all three phases below `FR` and check `KM` pole volt-drops rather than touching the `FR` dial."

## Common faults

- **Single-phasing right on bypass shift:** Smooth 12 s SCR start followed immediately by `FR` trip 3 min later = burnt `KM` pole!
- **Left in HAND:** CW pump humming `95 A` continuously while chiller sits off—check door H-O-A knob!

## Memory hooks

- *Ramp uses SCRs (LCD shows amps); bypass shifts load through `KM + FR` (`0 A` on LCD is normal—clamp below `FR` and leave `FR` set at FLC!)*

> [!NZ]
> In New Zealand chiller plantrooms you’ll frequently work on **AuCom** (Christchurch-born world leader in soft starters!) alongside ABB PSTX and Schneider Altistart—modern internal-bypass units keep line CTs live, while legacy cabinets still run the classic `KM + FR` external bypass!

[^1]: IEC 60947-4-2 / GB/T 14048.6 AC Semiconductor Motor Controllers & Soft-Starters.
[^2]: ASHRAE Handbook — HVAC Systems and Equipment (Variable CHW vs Constant CW Pump Selection & Affinity Laws).
[^3]: IEC 60947-4-1 / GB/T 14048.4 Thermal Overload & Contactor Coordination.
