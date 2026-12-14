---
title: Split & VRF Indoor–Outdoor Comms (`L/N/S`, `P/Q/E` & `F1/F2`)
summary: Contrast 1-phase L/N/S non-isolated current loops against VRF isolated P/Q (RS-485) and non-polarized F1/F2 (16 V HBS)—read pulsing N–S DC volts and check dead outdoor boards FIRST!
---
## In plain English

Fixed splits send raw `230 V` down switched wires (`COMP/FAN/4V`)—whereas **inverter splits and VRF** run smart MCUs at both ends talking over a serial link! When indoor displays shout **"Comms Fault"**, half the time the comms cable is spotless and the outdoor board simply lost power (`black LEDs`)!

## How it works

### Three HVAC Interconnect Generations[^1][^2][^3]

1. **Fixed Split (`N, COMP, FAN, 4V`):** Switched `230 V` feeds loads directly—zero comms fault codes[^1].
2. **1-Phase Inverter Split (`L, N, S / SI / 3` + `PE`):** Uses an **opto-coupler DC current loop** (~`24–56 V` OEM-specific pulse—NEVER mix brands!) cycling between outdoor & indoor opto-couplers sharing **`N` Neutral**[^1][^2]!
3. **Commercial VRF (`P/Q/E` or `F1/F2`):** Safety-isolated twisted-pair buses[^3]:
   - **Polarized RS-485 (`P/Q/E` / `H1/H2`):** Strict daisy-chain (`120 Ω` EOL at last IDU, [[sens.rs485]]).
   - **Non-Polarized Carrier (`F1/F2` / `M1/M2` HBS):** Superimposes HF data onto **`~16 V DC`**—wire either polarity freely[^3]!

> [!DANGER]
> **Two Deadly Comms Hazards:**
> 1. **1-phase inverter `N–S` loops are NOT isolated from `230 V` mains!** If `L & N` flip or Neutral opens, **`S` and `N` sit live at `230 V` to earth**—NEVER touch bare pins or ground a scope clip onto `N/S`!
> 2. **NEVER put `230 V` onto VRF `P/Q` or `F1/F2` buses!** One miswire blasts comms transceivers on EVERY indoor & outdoor board simultaneously!

## Key figures

| Topology | Terminal Labels | Isolated? | Healthy Live DC Meter Check | Source |
| --- | --- | --- | --- | --- |
| Fixed Split | `L, N, COMP, FAN, 4V` | NO (`230 V` mains) | `230 V AC` when relay calls | Split manuals[^1] |
| 1-Ph Inverter Split | `L, N, S` (`SI`) | **NO (Shares `N`!)** | `N–S` **bounces steadily `+6 to +48 V DC`** | Inverter guides[^1][^2] |
| VRF RS-485 | `P/Q/E`, `H1/H2` | **SELV Isolated** | `P–Q` pulses `~0.3–4 V DC` | VRF specs[^3] |
| VRF HBS Carrier | `F1/F2`, `M1/M2` | **SELV Isolated** | `F1–F2` steady **`~15–18 V DC`** | Same[^3] |

## Testing on site

### 1-Phase Split `N–S` DC Check

1. Check `L–N = 230 V AC` & correct `L/N` polarity first (zero-crossing sync trips reversed `L/N` immediately!).
2. Probe **`N` to `S` on DC Volts**:
   - **Steadily bouncing wide span (`+6 ↔ +28 V` / `+15 ↔ +48 V`):** Loop healthy! Inspect damp ceiling splices for intermittents!
   - **Frozen high (`e.g. steady 24/56 V`):** Open loop—check broken `S` wire, dead opto, OR **dead outdoor PSU (`LEDs dark`)**!
   - **Frozen `0.0 V`:** Isolate & lift `S` at outdoor block—if `S` source bounces back, shorted field wire or opposite PCB; if source stays `0 V` & LEDs dark, diagnose outdoor fuse/bridge/SMPS ([[ts.no-power]])!

### VRF Bus Check

- Measure `F1–F2 = 15–18 V DC` (`0 V` → unplug field bus to separate outdoor short vs bus short!).
- Check **every indoor unit breaker is ON** (one switched-off room IDU can drag down VRF polls or trigger system alarms!) and check duplicate addresses.

## Common faults

| Symptom | Most Likely Reality | Fast Check |
| --- | --- | --- |
| Trips Comms Error 2 min in; outdoor LEDs black | **Fake comms—dead outdoor PCB** (blown fuse/SMPS/5 V sensor short!) | Look at outdoor LEDs FIRST! |
| Drops comms in rain, clears dry | Damp wall-hole tape splice / copper–aluminium joint | Pull fresh continuous cable through wall sleeve |
| Alarms instantly on brand-new startup | Swapped `L & N` or `S` landed wrong terminal | Match `L, N, S, PE` end-to-end |

## Memory hooks

- *1-phase `N–S` shares live Neutral—watch `DC V` bounce smoothly; frozen high = open/dead ODU; `F1–F2` holds `16 V`!*

[^1]: Zhang & Yan, *Automatic Control of HVAC Systems*.
[^2]: IEC 60335-2-40 / Inverter Split Service Documentation.
[^3]: Commercial VRF System Bus & Commissioning Manuals.
