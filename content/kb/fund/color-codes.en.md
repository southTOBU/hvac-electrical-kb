---
title: Conductor Colour Codes (NZ AS/NZS 3000 vs IEC & GB)
summary: Spot deadly colour reversals between NZ/AU (Blue = Phase L3, Black = Neutral!) vs European/GB wiring—treat every colour as a clue until proved dead!
---
## In plain English

Wiring colour codes are an electrician’s shorthand, yet **crossing borders reverses two lethal colours**! Inside New Zealand switchboards, **Black is Neutral while BLUE is often a live 400 V Phase**—and **solid Green is Earth, NEVER a live phase**! Treat every wire colour strictly as a clue until verified with a meter under [[safe.loto]]!

## How it works

### New Zealand AS/NZS 3000 vs IEC Harmonized vs Chinese Wiring

| Conductor | NZ AS/NZS 3000 (Traditional TPS / Circular) | NZ Modern IEC / Euro Plant | China GB Legacy | Source |
| --- | --- | --- | --- | --- |
| **3-Phase L1 / L2 / L3** | **Red / White / Blue (BLUE IS LIVE!)** | **Brown / Black / Grey** | Yellow / Green / Red | AS/NZS 3000[^4]; GB/IEC[^1][^3] |
| **Single-Phase Active (L)** | **Red** or **Brown** | Brown | Red / Brown | Same |
| **Neutral (N)** | **Black** (classic NZ TPS/flex!) or Light Blue | **Blue** | Light Blue | Same |
| **Protective Earth (PE)** | **Green/Yellow** (legacy solid **Green**) | **Green/Yellow** | **Green/Yellow** | Same |
| **DC Controls (`+` / `−`)** | Brown / Red (`+`), Blue / Black (`−`) | **Brown (`+`) / Blue (`−`)** (Black = Signal) | **Brown (`+`) / Blue (`−`)** | IEC 60947-5-2[^1][^2] |

> [!DANGER]
> **Deadly Cross-Border Traps on Imported & Retrofitted NZ Plant:**
> 1. **Blue Wire:** In European units and Chinese panels, Blue is **Neutral**. In standard NZ Red/White/Blue 3-phase feeds, **Blue is LIVE L3 (230 V to earth / 400 V phase-to-phase)**!
> 2. **Green Wire:** Never mistake legacy solid-Green NZ Earth for a Phase—and NEVER land anything except Earth onto Green/Yellow!
> 3. **NZ Split Flex Connection:** Building TPS feeds to heat pumps use **Red (Active) + Black (Neutral) + Green/Yellow (Earth)**, landing inside the isolator onto OEM unit tails using **Brown (Active) + Blue (Neutral) + Green/Yellow (Earth)**—matching Red→Brown and Black→Blue is completely normal!

### Industrial 24 V DC 3-Wire Sensors (Global Standard)

Following IEC 60947-5-2 across pressure transmitters, proximity sensors, and optical switches[^1][^2]:
- **Brown (`BN`):** `+24 V DC` supply
- **Blue (`BU`):** `0 V / GND` negative
- **Black (`BK`):** Signal output (`4–20 mA`, `0–10 V`, or switched output) — NOT negative!

## Key figures

| Check Item | NZ Rule | Why It Matters | Source |
| --- | --- | --- | --- |
| Green/Yellow band coverage | 30%–70% per colour over any 15–100 mm | Dedicated strictly to PE—never repurpose for comms or switched active! | IEC 60445[^1] |
| Mixed colour retrofits | Verify by LOTO + proving, then sleeve/label both ends | Sunlight bleaches red/blue outdoor flexes identical grey within years | AS/NZS 3000[^4] |

## Testing on site

1. **Test to a proved earth/reference:** Probe unknown cores against verified earth (`~230 V` = Active, `~0 V` = N, PE, or open wire).
2. **Split `N` vs `PE` off-line:** Trace upstream under LOTO—Neutral lands on the insulated N bar downstream of the RCBO; PE bonds straight to Earth bar! Swapping them trips 30 mA RCBOs instantaneously!
3. **Sleeve faded or legacy conductors:** Fit permanent colour tape or heat-shrink sleeves at both ends once verified.

## Common faults

Multi-era panel retrofits often mix Red/White/Blue with Brown/Black/Grey on the same bus—verify as-built schedules and wire ferrules by instrument, NEVER guess off colour alone!

## Memory hooks

- *NZ traditional 3-phase: Red, White, BLUE = all LIVE; BLACK = Neutral; Green/Yellow = Earth!*
- *Industrial 3-wire sensors: Brown `+24 V`, Blue `0 V`, Black = Signal!*

> [!NZ]
> Memorize **AS/NZS 3000 Table 3.4**: old NZ TPS uses **Red/Black/G-Y** and 3-phase uses **Red/White/Blue + Black Neutral**, while modern Euro/Asian appliances inside the isolator use **Brown/Blue/G-Y** and **Brown/Black/Grey**[^4]. Never touch Blue assuming it’s Neutral!

[^1]: IEC 60445 / GB/T 6995.2 Conductor Identification Colours.
[^2]: LV Electrical Licensing Theory Bank (B29, C41).
[^3]: GB 50254 / GB 50303 Electrical Installation Acceptance Codes.
[^4]: AS/NZS 3000 Electrical Installations (Wiring Rules) Table 3.4 Conductor Colours.
