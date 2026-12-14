---
title: NTC Thermistors (R25, B-Value, 5 V Dividers & Water-Logged Drift)
summary: NTC resistance drops exponentially as temp climbs; match BOTH R25 (5/10/15/50 kΩ) AND B-value, ALWAYS unplug from PCBs before reading ohms, and suspect wet parallel shunts for "reads falsely warm" defrost failures!
---
## In plain English

An **NTC thermistor** (Negative Temperature Coefficient probe) is the board’s thermometer: **hotter = lower ohms**! Swapping probes demands matching BOTH **25 °C resistance (`R25`) AND `B-value`**, checking resistance requires **unplugging off the PCB first**, and water-logged probes drop ohms silently—faking warm coil temps with **zero fault codes**!

## How it works

### Two Mandatory Identity Numbers: `R25` & `B-Value`[^1][^2][^3]

1. **Rated 25 °C Ohms (`R25`):** Ambient/coil air & pipe probes commonly use **`5 kΩ`, `10 kΩ`, `15 kΩ`, or `20 kΩ`**; hot **`70–115 °C` discharge probes** use glass-sealed **`50 kΩ` or `100 kΩ`**[^1][^3].
2. **Slope Constant (`B-Value`, Kelvin):** Common curves **`3380 K`, `3435 K`, `3470 K`, `3950 K`** (`RT ≈ R25 · exp[B·(1/T − 1/298.15)]`)[^1]!

> [!WARNING]
> **NEVER substitute wrong `R25` or wrong `B-value`!** Swapping `10 kΩ` for `15 kΩ` skews temp 10+ K; even mismatched `B-values` with identical `R25` drift yards off at freezing defrost (`-5 °C`) or hot discharge (`110 °C`)!

### 5 V / 3.3 V MCU Divider & Open/Short Fault Bands

MCU reads `Vad` across an onboard pull-up/pull-down `R0` (`0.3–4.7 V DC` normal; `~5.0 V` open wire / `~0.0 V` shorted probe triggers instant sensor alarm!)[^3].

## Key figures

| NTC Spec (`R25 / B`) | Typical Placement | `0 °C` Ohms | `25 °C` Ohms | `50 °C` Ohms | `80 °C` Ohms | Source |
| --- | --- | --- | --- | --- | --- | --- |
| `5 kΩ` (`3470 K`) | Domestic split air/coil | `~14.3 kΩ` | `5.00 kΩ` | `~1.97 kΩ` | `~0.76 kΩ` | IEC 60539-1[^1][^3] |
| **`10 kΩ` (`3950 K`)** | VRF / Chiller / BMS water & air | **`~32.6 kΩ`** | **`10.00 kΩ`** | `~3.60 kΩ` | `~1.25 kΩ` | Same |
| `15 kΩ` (`3950 K`) | Inverter outdoor/ambient | `~48.9 kΩ` | `15.00 kΩ` | `~5.40 kΩ` | `~1.88 kΩ` | Same |
| **`50 kΩ` (`3950 K`)** | **Discharge thermowell** | `~163 kΩ` | `50.0 kΩ` | `~18.0 kΩ` | `~6.28 kΩ` | Same |

## Testing on site

1. **UNPLUG from PCB FIRST!** Testing in-circuit reads parallel PCB divider resistance too low!
2. **Match real sensor temp (use 0.0 °C crushed ice-water slush!) & warm-in-hand drop:** Ohms MUST glide smoothly downward as your fingers warm the tip!
3. **Probe ohms clean yet board alarms?** Re-plug & read DC Volts at the connector (`~1.2–3.8 V` healthy; `0.0 V` = leaky SMD filter cap on PCB; stuck `5.0 V` = cracked solder joint on header!).

## Common faults

| Symptom | Root Cause | Field Catch |
| --- | --- | --- |
| Instant probe alarm on boot | Broken lead (`OL`) or pinched wire (`0 Ω`) | Unplug & ohm-test in 10 s |
| Outdoor coil turns into solid ice yet **NO defrost & NO fault code!** | Cracked epoxy **soaked in moisture shunting ohms lower** → reads `+6 to +12 °C` while coil sits `-9 °C`! | Check live screen vs calibrated K-clamp (`> 2 K` off) & slush test! ([[ts.no-heating]]) |
| Wild suction frost / floodback | Suction probe popped out of pocket / torn lagging | Reads hot outdoor cabinet air → drives [[inv.eev|EEV]] wide open! |

## Memory hooks

- *Hotter = lower ohms; match BOTH `R25` & `B`; unplug before ohming; moisture pulls ohms down to fake WARM temps with zero fault codes!*

[^1]: IEC 60539-1 / GB/T 6663.1 Directly Heated Negative Temperature Coefficient Thermistors.
[^2]: Kang Huaguang, *Analog Electronics* (6th ed.), Semiconductor Thermistor Characteristics.
[^3]: Zhang & Yan, *Automatic Control of HVAC Systems* & OEM NTC Resistance–Temperature Tables.
