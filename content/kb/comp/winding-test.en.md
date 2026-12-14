---
title: Compressor Winding Balance & 500 V Megger Testing
summary: Verify U/V/W balance (≤ 2–5% spread), disconnect all PCB leads before 500 V Megger testing against bare copper (≥ 1–2 MΩ), never test under vacuum, and distinguish cold liquid refrigerant soak from genuine acid burnouts.
---
## In plain English

Declaring a compressor healthy takes **two meters working together**: zeroed **low Ohms** confirm balanced symmetric windings (catching turn-to-turn shorts), while a **500 V Megger** tests frame insulation to bare suction copper—strictly avoiding blowing connected IPM boards, vacuum arcing, or mistaking cold liquid refrigerant soak for a dead earth fault!

## How it works

### Gate 1: Winding Symmetry (`U–V`, `V–W`, `W–U`)

Both 3-phase DOL and inverter PM compressors have **100% symmetric `U, V, W` phases** (`0.8–3.5 Ω` small; `0.1–0.8 Ω` commercial)[^1][^2]. Zero probe resistance (`REL`): max–min spread MUST sit within **`2–5%`** (e.g. `1.5 / 1.5 / 1.1 Ω` = **turn-to-turn short** tripping [[inv.ipm|IPM overcurrent]], even at 200 MΩ IR!)[^2].

### Gate 2: 500 V DC Megger (`≥ 1.0–2.0 MΩ`, Ideally `> 20 MΩ`)

DMM ohms push just `1–3 V`—completely missing carbon cracks or acid pinholes that flash over at `325/565 V` peak! Test LV (`<500 V`) compressors strictly at **`500 V DC`** (NEVER `1000/2500 V`!)[^1][^3]:
- Minimum standard floor: **`0.5 MΩ`** hot / **`≥ 1.0–2.0 MΩ`** cold/commissioning (**`≥ 1.0 MΩ` AS/NZS 3000**; healthy dry compressors read `20–500+ MΩ`)[^3][^4].

### Don’t Condemn Cold Liquid-Soaked Compressors!

- **Off-cycle refrigerant migration** pools liquid R410A/R32 over bottom stator turns, lowering dielectric IR down to **`0.5–3 MΩ`**! Run the [[comp.crankcase-heater|crankcase heater]] (or gently warm the sump) to boil liquid off—healthy IR bounces straight back **`> 50 MΩ`**[^2]!
- **Acidic wet POE oil** steadily eats stator enamel down toward `0.0–0.2 MΩ` permanent dead short.

## Key figures

| Check | Meter & Range | Healthy Standard | Fault Verdict | Source |
| --- | --- | --- | --- | --- |
| 1-Ph `C/S/R` | Zeroed DMM `Ω` | `R(RS) = R(CR) + R(CS)` | `OL` open or zeroed short | IEC 60335-2-34[^1] |
| 3-Ph / Inverter Balance | Milliohm / 4.5-digit `REL` | Symmetric **`≤ 2–5%`** spread | One low pair = shorted turns | OEM Bulletins[^2] |
| Frame IR | **500 V DC Megger** | **`≥ 1.0–2.0 MΩ`** (`>20 MΩ` crisp) | `0 MΩ` = earth; `0.5–2 MΩ` check liquid soak | AS/NZS 3000[^4]; GB[^3] |

## Testing on site

> [!DANGER]
> **Three Non-Negotiable Compressor Megger Rules:**
> 1. **UNPLUG ALL THREE `U/V/W` LEADS COMPLETELY FROM PCBS** before pressing 500 V—leaving leads plugged onto an inverter PCB blasts the IPM immediately!
> 2. **NEVER Megger (or power) under negative pressure / vacuum!** Low-density gas arcs across Fusite pins!
> 3. **Clean & dry wet/oily Fusite glass bases first** (condensate surface tracking fakes `0.1 MΩ`!), and discharge capacitance afterwards!

**Clip Earth (`E`) onto clean, unpainted suction/discharge COPPER** (NEVER painted black steel paint—scraping paint or clamping bare copper checks real frame contact!).

## Common faults

| Evidence Pattern | Verdict | Essential Next Step |
| --- | --- | --- |
| Pops 30 mA RCBO instantly; clear when unplugged; `0.0–0.2 MΩ` to bare copper | **Dead stator earth fault** | Acid-test POE oil—if sour/black, OFN flush + suction burnout drier before new compressor! |
| Pops MCB cold; IR healthy; `U–V = 0.0 Ω` | **Phase-to-phase short** | Replace compressor & inspect pitted contactors |
| Trips IPM ramping up; IR `>100 MΩ`; `1.2 / 1.2 / 0.85 Ω` | **Turn short** (or demagnetized rotor) | Replace compressor & cure prior overheat/starvation cause |

## Memory hooks

- *Low ohms check turn balance; 500 V Megger catches frame leaks—unplug PCBs, clip bare copper, skip vacuum, and warm off liquid soak first!*

[^1]: IEC 60335-2-34 / GB/T 4706.17 Hermetic Motor-Compressors.
[^2]: Copeland & Daikin/Mitsubishi Electric Compressor Winding Balance & Refrigerant-Soak IR Bulletins.
[^3]: GB 50150 / LV Electrical Licensing Theory Bank (A14, B66, C14).
[^4]: AS/NZS 3000 Section 8 Verification & Testing (`≥ 1.0 MΩ` LV Minimum).
