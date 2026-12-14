---
title: Discharge Temperature — Drivers, Safe Red Lines & Discharge Superheat (DSH)
summary: Four factors govern discharge temperature (Suction Temp, Compression Ratio, Gas Exponent k, and Cooling); track DSH = Td - SCT across seasons (flagging fatal < 15 K floodback or > 55 K overheat!).
---
## In plain English

**Discharge temperature (`Td`)** is the compressor’s core thermometer—shaped by **suction gas temperature, compression ratio (`Pd/Ps`), refrigerant adiabatic exponent (`k`), and compressor cooling**! Running too hot carbonizes oil and cooks enamel, while **running too cold (`DSH < 15 K`) screams liquid floodback diluting sump oil!**[^1]

> [!DANGER]
> Hold plant OFF and review first-fault snapshots whenever High Discharge trips! Remember R32 naturally runs ~30 K hotter than R134a—and low `DSH` needs full suction/injection/probe checks rather than guessing off one number!

## How it works

### Four Thermodynamic Drivers[^1]

$$T_{\text{dis}} \approx T_{\text{suc}} \cdot \left(\frac{P_d}{P_s}\right)^{\frac{k-1}{k}} + \Delta T_{\text{motor/friction}}$$

1. **Suction Temp (`T_suc`):** Every `1 K` hotter suction adds **`1.5–2.0 K`** to discharge—starved gas also drops cooling mass flow over the windings!
2. **Absolute Compression Ratio (`Pd / Ps`):** Either high head (fouled tower/condenser, air) OR low suction (starved coil, restriction) lifts ratio and shoots `Td` skyward!
3. **Refrigerant Adiabatic Exponent (`k`):** At identical `SST = +2 °C / SCT = 40 °C / SH = 6 K`: **`R134a (~59 °C)` < `R410A (~72 °C)` < `R22 (~75 °C)` < `R32 (~89 °C!)`**[^2]—never judge R32 by R134a hand feel!
4. **Oil Cooling & Internal Bypass:** Oil-injected screws run 5–10 K cooler until oil cooling plugs; passing reed valves re-compress hot gas repeatedly spiking `Td` even at normal pressure!

### Seasonal Equalizer: Discharge Superheat (`DSH = Td − SCT`)

Absolute `Td` drifts ~15 K between winter and summer water—**`DSH = Td − SCT`** stays reliable year-round:
- **Healthy Zone:** `25–45 K` (`R22/R410A`); `20–35 K` (oil-cooled screw); `15–30 K` (`R134a`); `35–55 K` (`R32`).
- **Fatal Low Floor (`< 15 K` / `< 10 K`):** **Active liquid floodback** washing lube off bearings!
- **Overheat Ceiling (`> 55–60 K` R22/R410A):** Starved suction, high ratio, or valve leakage!

## Key figures

Standard water-cooled rating (`12/7 °C CHW`, `32/37 °C CW` → `SST ~+2 °C`, `SCT ~40 °C`, `SH 6 K`)[^1][^2]:

| Refrigerant / Machine Class | Healthy `Td` | Healthy `DSH` | Unload Warning | Trip Red Line |
| --- | --- | --- | --- | --- |
| **R22 Oil-Injected Screw** | `65–85 °C` | `25–42 K` | `95–100 °C` | `105–115 °C` |
| **R22 Scroll / Piston** | `75–95 °C` | `30–50 K` | `105–110 °C` | `115–125 °C` |
| **R134a Screw / Centrifugal** | `55–75 °C` | `15–32 K` | `85–90 °C` | `95–105 °C` |
| **R410A VRF / Modular** | `70–95 °C` | `28–48 K` | `105–110 °C` | `115–125 °C` |
| **R32 Commercial (`High k`)** | `85–105 °C` | `38–55 K` | `110–115 °C` | `120–130 °C` |

> [!TIP]
> Always read `Td` using calibrated pipe clamps insulated cleanly 10–15 cm past the discharge valve—NEVER shoot bright copper with IR guns (`15–25 K` emissivity error!) or test hot pipes bare-handed!

## Testing on site

1. **Clamp 10–15 cm past discharge stop valve** wrapped in Armaflex foam.
2. **Capture the full trio (`Td`, `SCT`, `SST`, `SH`):** Compute `DSH = Td − SCT` first!
3. **Suspect sensor lie?** If screen shouts `128 °C` while your clamp reads `76 °C`, unplug and ohm-check the `50 kΩ` discharge [[sens.ntc|NTC probe]] off-line!

## Common faults

### High `Td` (7 Culprits)

| Cause | Fingerprint | First Check |
| --- | --- | --- |
| **1. Condenser Fouling / Tower** | High head, big Approach `> 5 K` | [[chiller.cooling-tower-temps]], [[chiller.approach-temp]] |
| **2. Refrigerant Leak** | Low LP, `SH > 12 K`, `SC < 2 K`, low amps | Leak test first—no top-ups ([[ref.sh-sc-matrix]]) |
| **3. Starved TXV / Blocked Drier** | Low LP, high SH, **high `SC > 9 K`** | Drier ΔT, bulb clamp, EEV coil |
| **4. Low Evap Load** | Low LP stretching `Pd/Ps` | Choked filters/belts/CHW flow |
| **5. Non-Condensables** | Jittery HP, static `T_sat > T_amb + 2 K` | Standstill P–T test ([[ref.non-condensables]]) |
| **6. Screw Oil Cooling Loss** | Normal gauges yet oil & Td climb | Oil cooler scale, oil filter ΔP, solenoid |
| **7. Passing Reed / Valve Plate** | Low HP + high LP + hot head + low amps | Suction-valve pump-down test |

### Low `Td` / Low `DSH < 15 K` (Silent Bearing Killer!)

- **Running `DSH < 15 K`:** Liquid floodback! Check TXV oversized/bulb un-insulated, EEV stuck open, choked airflow/water!
- **Cold-start low `Td` + foaming oil glass:** Dead [[comp.crankcase-heater|crankcase heater]] (`8–12 h` preheat missed)!
- **Gross overcharge (`SC > 11 K` + high HP + cool Td):** Weigh out excess cleanly!

> [!INTERVIEW]
> **Say it on site (20 s):**
> "Discharge temperature depends on suction superheat, compression ratio, refrigerant `k` value—like R32 running way hotter than R134a—and oil/gas cooling. I convert `Td` into Discharge Superheat (`Td − SCT`): high `Td` splits into high-head rejection, high-SH starvation/undercharge, or passing compressor valves; while `DSH` dropping under 15–20 K flags dangerous liquid floodback washing oil off bearings."

## Memory hooks

- *Suction temp, compression ratio, gas `k`, and oil cooling steer `Td`; `DSH < 15–20 K` flags deadly floodback!*

| Jurisdiction | Field Standards |
| --- | --- |
| **New Zealand** | OEM commissioning logs track BOTH `Td` AND `DSH ≥ 20 K` floor; **R32 & R448A/R449A** LT racks use **Liquid Injection / Demand Cooling**—never bypass injection solenoids[^1][^3]! |

[^1]: Emerson Copeland / Bitzer Compressor Application Engineering (DSH ≥ 20 K Red Lines).
[^2]: NIST REFPROP / CoolProp Thermodynamic Simulations (`SST +2 °C / SCT 40 °C / SH 6 K`).
[^3]: ASHRAE Refrigeration Handbook & Carrier/York Screw Commissioning Manuals.
