---
title: Hydronic ΔP Flow Calculation, Y-Strainers & Pump Cavitation
summary: Calculate true barrel flow from one single ΔP gauge (Q = Q₀ × √(ΔP/ΔP₀)), spot choked Y-strainers & snapped butterfly pins, diagnose gravel-sound pump cavitation, and set loop bypasses!
---
## In plain English

Half of commercial chiller call-outs stall trying to prove whether water is actually moving! Using a chiller’s OEM **Design Flow (`Q₀`) & Pressure Drop (`ΔP₀`)** with ONE calibrated differential gauge reveals true barrel flow in three minutes—catching choked **Y-strainers**, broken butterfly stem pins, and crackling **pump cavitation** before seals blow[^1][^2]!

> [!TIP]
> **NEVER subtract two rusty fixed Bourdon gauges!** Dial gauges carry `±15–30 kPa` errors (or seize rusted shut!). Always use **ONE calibrated digital differential manometer** across Binder ports (or move ONE gauge between in/out ports adjusting `9.8 kPa/m` height difference!).

## How it works

### Affinity Square-Root Flow Check (`ΔP → % Flow`)[^1]

Across fixed barrel tubes, flow scales strictly as the square root of measured waterside drop (`ΔP₀` typically `35–75 kPa` clean):

$$Q_{\text{actual}} = Q_0 \times \sqrt{\frac{\Delta P_{\text{measured}}}{\Delta P_0}}$$

- **Example:** `Q₀ = 100 m³/h` at `ΔP₀ = 60 kPa`. Measuring `ΔP = 15 kPa` gives `√(15/60) = 0.50` → **50% flow (`50 m³/h`)**—right on the freeze trip!
- Conversely, reading `110 kPa` across the barrel with hot `ΔT` points downstream to fouled condenser tubes or a shut outlet butterfly!

### Choked Y-Strainers & Snapped Butterfly Shafts

- **Choked Y-Strainer (`16–20 mesh` pumps; `60–80 mesh` BPHEs):** High `ΔP` across the strainer, vacuum/low pump suction, quiet low amps!
- **Sheared Butterfly Pin:** Handle looks 100% open outside while the steel disc rests sideways inside—sharp whistling noise + temp drop across valve!

### Pump Cavitation (`NPSHa < NPSHr`)[^2]

When pump inlet pressure drops (choked suction Y-strainer, low cooling-tower basin sucking vortex air, boiling water, or runout flow), water flashes into micro-bubbles at the eye and **implodes violently** against impeller bronze (**sounding like gravel rolling in concrete!**), shaking gauges wildly with low unsteady clamp amps until seals crack and impellers pit!

### Primary Loop ΔP Bypass Valve (`100–180 kPa`)[^1][^3]

In constant-flow primary chiller loops feeding modulating 2-way zone AHUs/FCUs, a **Differential Pressure Bypass Valve** opens smoothly whenever closed zones starve chiller minimum flow (`< 50%`), protecting barrels against freeze lockouts!

## Key figures

| Metric | Healthy Benchmark | Fault Indication | Source |
| --- | --- | --- | --- |
| Barrel Clean `ΔP₀` | `35–75 kPa` per datasheet | `< 0.36 × ΔP₀` (`< 60% flow` → strainers/valve/reverse pump!) | ASHRAE / OEM[^1] |
| Design Water `ΔT` | **`5.0 K`** (`7/12 °C` CHW; `32/37 °C` CW) | `> 7–8 K` low flow; `< 2 K` open bypass or light load | Design code[^3] |
| Pump Suction Gauge | Positive **`≥ +20–50 kPa`** | Drops near `0` or vacuum → isolate & pull Y-strainer! | Pump manuals[^2] |
| Clamp Amps vs FLC | `~80–100%` | Low & swinging = **cavitation / closed valve / reverse**! | Commissioning[^2] |
| Bypass ΔP Setting | **`100–180 kPa`** | Jammed partially open = "low-ΔT syndrome" stealing cooling | Design code[^3] |

## Testing on site

1. **5-Minute Flow Split:** Read barrel `ΔP` via single gauge → if low, measure Y-strainer `ΔP` (`> 20–30 kPa` = pull & clean!) → check pump amps & spin direction (backwards pumps move ~35% flow at ~60% amps, [[motor.reversing]]!).
2. **Cavitation vs Bad Bearings:** Hear "gravel cracking" on a screwdriver handle pressed to volute? **Slightly pinch the discharge butterfly shut**—if noise smooths right down and amps settle, **100% cavitation**; grinding bearings ignore valve throttling!
3. **Bypass Short-Circuit Check:** Compare pipe probe across the loop bypass line at peak afternoon load—must sit warm/idle (`ambient`), NEVER running `7 °C` chilled water straight back to the chiller!

## Common faults

- **Post-retrofit chiller trips Flow Fault in 10 s:** Pipe slag & PTFE scraps pack pump Y-strainers solid within minutes!
- **Backwards 3-phase pump post-shutdown:** Centrifugal pumps still push ~35% water forwards at quiet amps—fooling techs into adjusting paddle flow switches!
- **Missing tower anti-vortex baffle:** Slight basin drop draws air vortexes straight into CW pump seals!

> [!INTERVIEW]
> **Say it on site (20 s):**
> "To verify true chiller flow without guessing off rusty dial gauges, I measure barrel `ΔP` with one calibrated digital manometer across Binder plugs and calculate `Q = Q₀ × √(ΔP/ΔP₀)`. From there I check pump suction pressure and strainer `ΔP`, verify pump rotation, and if I hear gravel-like cavitation noise with low bouncing amps, pinching the discharge valve briefly confirms cavitation immediately."

## Memory hooks

- *One calibrated gauge across Binder ports—square-root ΔP proves true flow; pinch discharge slightly to prove cavitation!*

> [!NZ]
> NZ commissioning per **CIBSE Code W** & **AS/NZS 3666** mandates calibrated digital **Binder test-plug** differential reports logged cleanly across balancing valves rather than fixed Bourdon dials[^1][^4]!

[^1]: ASHRAE Handbook — HVAC Systems and Equipment (Hydronic Systems & Evaporator Pressure Drop).
[^2]: Grundfos / KSB Centrifugal Pump Installation & Cavitation Diagnostics.
[^3]: GB 50736 Commercial Chilled-Water ΔP Bypass & Flow Standards.
[^4]: CIBSE Commissioning Code W & AS/NZS 3666 Water Systems Compliance.
