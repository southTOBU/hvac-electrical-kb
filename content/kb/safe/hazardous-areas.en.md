---
title: Hazardous Areas, Ex Ratings & Flammable Refrigerants (R32 / R290)
summary: Require TN-S 5-wire feeds in explosive zones, decode Ex markings, and enforce spark-free + deep-vacuum discipline on A2L/A3 refrigerants.
---
## In plain English

Hazardous-area wiring used to belong only to refineries and gas boiler rooms—today, **R32 (A2L mildly flammable)** and **R290 propane (A3 highly flammable)** heat pumps and chillers sit everywhere! Understanding why explosive zones mandate **TN-S 5-wire feeds**, reading **`Ex` flameproof nameplates**, and preventing spark/air explosions keeps buildings standing[^1][^4]!

> [!DANGER]
> **R32 / R290 Fire & Explosion Red Line:** Both R32 and R290 are heavier than air and pool invisibly along floors and electrical enclosures. Opening unsealed relays, arcing probes, or compressing trapped air ("Diesel Effect") inside a flammable refrigerant compressor can detonate steel compressor shells!

## How it works

### Why Explosive Zones Mandate 5-Wire TN-S (Never TN-C!)

In boiler houses, ammonia (R717) plants, spray booths, and A3 charging bays, standards forbid 4-wire `TN-C` and mandate **5-wire `TN-S` (`L1/L2/L3/N/PE`)**[^1][^2]:
- In 4-wire `TN-C`, the `PEN` conductor carries steady load unbalance currents right across bonded pipe racks and motor housings—loose joints draw stray sparks into flammable vapour!
- `TN-S` separates `N` from `PE` so the protective earth carries **zero normal load current**, shutting down stray sparking across steelwork[^1][^2].

### Decoding an Equipment Ex Badge (`Ex db IIB T4 Gb`)

Under **IEC 60079 / AS/NZS 60079 / GB/T 3836**[^3]:
- **`d` (`db`) Flameproof Enclosure:** Heavy cast housing with precision machined flame paths—if gas ignites inside, escaping flames cool below ignition temp across the narrow flange gap. **NEVER nick flanges, paint mating surfaces, or leave out a single cover bolt!**
- **`i` (`ia/ib`) Intrinsically Safe:** Energy-limited circuits incapable of sparking even under dead short.
- **`IIA / IIB / IIC`:** Gas group (`IIC` Hydrogen/Acetylene most severe → `IIB` → `IIA` **Propane R290, Ammonia**).
- **`T1–T6` Temperature Class:** Max safe surface temperature (`T4 ≤ 135 °C`, `T6 ≤ 85 °C`).

### Servicing R32 (A2L) & R290 (A3) HVAC/R Equipment

Per **ISO 817 & AS/NZS 60335.2.40 / GB 4706.32**[^4]:
1. **A1** (`R22, R410A, R134a`): Non-flammable. **A2L** (`R32, R454B`): Mildly flammable (slow flame speed, yet flammable in enclosed spaces!). **A3** (`R290, R600a`): Highly flammable (~2.1% LEL!).
2. **Use ONLY OEM sealed spark-free relays, solid-state PTCs, and EC motors**—NEVER fit open-frame mechanical contactors or generic thermostats inside A3 equipment!
3. **Forced floor-level ventilation & A2L/A3 electronic leak checks** before picking up tools, meters, or brazing gear.
4. **NEVER run a compressor pulling air or un-purged refrigerant!** Compressing trapped air with flammable gas or atomized oil ignites inside the cylinder like a diesel engine!

## Key figures

| Classification | Electrical & Service Mandatory Standard | Typical Plant | Source |
| --- | --- | --- | --- |
| **Explosive Zones** | **TN-S 3-wire (1-ph) / 5-wire (3-ph)** — NO TN-C! | Boiler rooms, NH₃ plants, spray booths | Licensing A08/C48[^2]; AQ 3009[^3] |
| **`A2L` Mildly Flammable** | Leak detectors + fan interlocks on large charges; A2L tools | **R32**, R454B splits & VRF | ISO 817 / IEC 60335-2-40[^4] |
| **`A3` Highly Flammable** | Strict charge caps; 100% sealed spark-free electrics | **R290** monoblocs, R600a cabinets | Same[^4] |

## Testing on site

1. Inside classified Zone 0/1/2 hazardous spaces, carry ONLY **Ex-certified intrinsically safe meters** (no regular phones or uncertified meters!), and never open flameproof covers live[^3].
2. On R32/R290 units, verify electrical-box vapour gaskets seat tightly between refrigerant piping bays and switchboards, with zero loose arcing spades.

## Common faults

A quiet remote gas alarm never proves safe re-entry—verify detector calibration, gas type, airflow, and formal permit clearance from outside before crossing the boundary!

## Memory hooks

- *Hazardous zones demand 5-wire TN-S; guard flameproof flange gaps and never miss a bolt; never compress air inside R32/R290!*

[^1]: GB 50058 Electrical Design in Explosive Atmospheres.
[^2]: LV Electrical Licensing Theory Bank (A08, C48).
[^3]: IEC 60079 / AS/NZS 60079 / AQ 3009 Explosive Atmospheres Standards.
[^4]: ISO 817 & AS/NZS 60335.2.40 / GB 4706.32 Safety of Flammable Refrigerants.
