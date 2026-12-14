---
title: Staged OFN Pressure Testing & Temperature Compensation
summary: Never pressurize with oxygen or air; step OFN cleanly 0.5 → 1.5 → Design Pressure, remove leaky rubber hoses leaving one calibrated gauge for 24 h, and adjust for ambient swings (~0.014 MPa / °C at 4 MPa)!
---
## In plain English

Pressure-testing refrigerant pipework MUST use dry **Oxygen-Free Nitrogen (OFN)** only, climbing in three calm stages (`0.5 → 1.5 → Design Test Pressure`), removing hoses onto one dedicated digital gauge for 24 hours, and correcting pressure for day–night temperature swings (`~0.014 MPa / °C` at `4 MPa`)!

> [!DANGER]
> **#1 FATAL REFRIGERATION RULE: NEVER use Oxygen or Compressed Air to pressure-test systems!** High-pressure oxygen mixed with trace POE/mineral oil fog explodes violently like a diesel bomb—shattering manifolds and copper pipework into lethal shrapnel!

## How it works

### Three-Stage Pressurization (`Staged Pressurization`)[^1][^2]

Never slam 4.0 MPa straight into untested repairs:
1. **Stage 1 (`0.5 MPa` / `5 bar`, 5 min):** Non-ammonia soap spray catches missing brazes & split flares safely.
2. **Stage 2 (`1.5 MPa` / `15 bar`, 5 min):** Audible hiss + soap sweep catches medium leaks.
3. **Stage 3 (Design Strength/Leak Pressure, `24 h` hold — NEVER exceed lowest component PS rating like LP switches/transducers! Isolate or valve separately if needed!)**[^1][^2]:
   - **R410A / R32:** `3.8–4.2 MPa` (`38–42 bar`)
   - **R22 / R407C / R404A:** `2.5–2.8 MPa` (`25–28 bar`)
   - **R134a Chillers:** HP `1.6–2.0 MPa`, LP `≤ 1.2–1.5 MPa`
   - **R744 ($\text{CO}_2$):** High-side gas cooler **`12.0–14.0 MPa`** (`120–140 bar` specialist gear ONLY!)

### Charles’s / Gay-Lussac Temp Compensation (`~0.014 MPa / °C` @ `4 MPa`)

$$P_2 = P_1 \times \frac{t_2 + 273.15}{t_1 + 273.15}$$

At `4.00 MPa`, **every `1 °C` change shifts static nitrogen `~0.014 MPa` (`0.14 bar` / `2 psi`)**[^3]!
- **Classic trap:** Test `4.00 MPa` on a sunny `35 °C` afternoon; return at chilly `15 °C` dawn (`-20 °C`) reading `3.73 MPa` (`-0.27 MPa`). Do the math (`20 × 0.014 = 0.28 MPa`)—zero leak! Conversely, rising from morning `15 °C` to hot `35 °C` hides slow leaks unless temperature-corrected!

## Key figures

| System Gas | Test Pressure | Pass Criteria (Temp-Corrected) | Component Trap | Source |
| --- | --- | --- | --- | --- |
| **R410A / R32 VRF** | **`3.8–4.2 MPa`** | **`≤ 0.02 MPa` 24 h drop** | Protect `LP` transducers if low-rated | GB 50243[^1] |
| **R22 / R407C / R404A** | **`2.5–2.8 MPa`** | Same (`~0.01 MPa / °C` adj) | Don’t pop old LP bellows | GB 50274[^2] |
| **R134a Water Chiller** | LP `1.0–1.2` / HP `1.8–2.0 MPa` | Zero corrected drop over 24 h | Watch waterbox relief settings | OEM manuals[^2] |
| **CO₂ (`R744`) Rack** | HP **`12.0–14.0 MPa`** | Precision gauge + two-stage HP regulator | Ordinary 40 bar gauges burst! | AS/NZS 5149[^4] |

## Testing on site

1. **Valved-Off Single Digital Gauge (NEVER Leave Rubber Hoses Connected!):** Rubber manifold hoses weep `0.1 bar` overnight on O-rings! Once stabilized for 10 min, shut the isolation ball valve and leave ONE calibrated `0.001 MPa` digital gauge mounted directly via brass!
2. **Measure Shaded Pipe Temp:** Tape sensor in shade directly on copper for `t₁` & `t₂`—never read phone weather apps!
3. **Trace-Gas Electronic Sniff (`95% N₂ + 5% H₂`):** For microscopic `0.05 MPa` leaks invisible to soap, depressurize, inject trace hydrogen/nitrogen mix (`NOT pure refrigerant in NZ!`), boost to `2.5–3.0 MPa`, and scan seams slowly (`≤ 25 mm/s`).

## Common faults

- **Gauge drops right away while every braze soaps clean:** Check **closed EEV / 4WV trapping zones**, Schrader stem seals, or leaky manifold hose O-rings!
- **Pressure climbed `0.1 MPa` overnight:** Morning-to-afternoon warming masked a `0.15 MPa` leak—always compute `P₂`!
- **Over-pressurized LP transducers:** Always check `PS` rating on `LP` sensors (`~2.0 MPa` max on some chillers!) before linking HP & LP!

> [!INTERVIEW]
> **Say it on site (20 s):**
> "I pressure-test exclusively with dry OFN—never oxygen or compressed air—stepping `0.5 → 1.5 → 4.0 MPa` (staying within LP component limits), removing rubber hoses to isolate one calibrated digital gauge for 24 hours, and adjusting for shaded pipe temperature (`~0.014 MPa / °C` at 4 MPa) so solar heating never masks a micro-leak."

## Memory hooks

- *Oxygen + oil explodes; step `0.5 → 1.5 → Design` OFN; pull rubber hoses off; `0.014 MPa per °C` at `4 MPa`!*

> [!NZ]
> **AS/NZS 5149.2 & .4** bans venting HFCs as trace leak gas (`use 95% N₂ / 5% H₂ trace gas instead`) and mandates a signed **Strength & Leak Test Certificate** logging test pressures, start/stop timestamps, shaded pipe temps, and calibrated gauge IDs[^4]!

[^1]: GB 50243 Commercial VRF & Refrigerant Pipework Testing Standards.
[^2]: GB 50274 Industrial Refrigeration Strength & Tightness Testing Code.
[^3]: ASHRAE Refrigeration Handbook (Charles’s Law Pressure-Test Temperature Compensation).
[^4]: AS/NZS 5149.2 / .4 Testing, Trace-Gas Compliance & Strength Certification (NZ).
